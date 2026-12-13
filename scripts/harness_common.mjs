// Utilidades compartidas por el hook de Claude Code y el chequeo de git.
import fs from "node:fs";
import path from "node:path";
import { spawnSync } from "node:child_process";

export const CONFIG_FILE = "harness.json";
export const CODE_WRITERS = new Set(["implementer"]);
export const COMMITTERS = new Set(["", "leader"]);
export const BYPASS_ENV = "HARNESS_BYPASS";
export const MIN_NODE_MAJOR = 26;

export function loadProtectedPaths(root) {
  const file = path.join(root, CONFIG_FILE);
  if (!fs.existsSync(file) || !fs.statSync(file).isFile()) return [];
  const data = JSON.parse(fs.readFileSync(file, "utf8"));
  return (data.protected_paths || []).map((p) => p.replaceAll("\\", "/"));
}

// Resuelve la parte existente más larga con realpath y añade el resto, para
// imitar os.path.realpath de Python con rutas que todavía no existen.
function realpathLoose(p) {
  const resolved = path.resolve(p);
  const pending = [];
  let current = resolved;
  for (;;) {
    try {
      const real = fs.realpathSync.native(current);
      return pending.length ? path.join(real, ...pending.reverse()) : real;
    } catch {
      const parent = path.dirname(current);
      if (parent === current) return resolved;
      pending.push(path.basename(current));
      current = parent;
    }
  }
}

/** Devuelve `p` relativo a `root` con '/' o null si queda fuera del repo. */
export function relativeToRoot(p, root) {
  if (!p) return null;
  const normalized = String(p).replaceAll("\\", "/");
  const rootAbs = realpathLoose(root);
  const isAbs = path.isAbsolute(normalized) || /^[A-Za-z]:\//.test(normalized);
  const full = realpathLoose(isAbs ? normalized : path.join(rootAbs, normalized));
  const rel = path.relative(rootAbs, full).replaceAll("\\", "/");
  if (path.isAbsolute(rel) || /^[A-Za-z]:/.test(rel)) return null;
  if (rel === ".." || rel.startsWith("../")) return null;
  return rel === "" ? "." : rel;
}

export function isProtected(rel, protectedPaths) {
  if (rel === null || rel === undefined) return false;
  for (const entry of protectedPaths) {
    if (entry.endsWith("/")) {
      if (rel === entry.slice(0, -1) || rel.startsWith(entry)) return true;
    } else if (rel === entry) {
      return true;
    }
  }
  return false;
}

export const DEV_DIRS_KEY = "dev_dirs";

/** Motivos por los que `value` no es un `dev_dirs` válido (vacío si lo es, R104). No lanza. */
export function validateDevDirs(value) {
  if (!Array.isArray(value)) return ["no es un array"];
  const reasons = [];
  const seen = new Set();
  value.forEach((entry, i) => {
    if (typeof entry !== "string" || entry === "") {
      reasons.push(`la entrada ${i} no es una cadena no vacía`);
      return;
    }
    if (!entry.endsWith("/")) reasons.push(`'${entry}' debe terminar en '/'`);
    if (entry.startsWith("/") || /^[A-Za-z]:/.test(entry)) reasons.push(`'${entry}' es absoluta`);
    if (entry.includes("\\")) reasons.push(`'${entry}' contiene '\\'`);
    if (entry.split("/").includes("..")) reasons.push(`'${entry}' contiene un segmento '..'`);
    if (entry.includes("*")) reasons.push(`'${entry}' contiene '*'`);
    if (seen.has(entry)) reasons.push(`'${entry}' está repetida`);
    seen.add(entry);
  });
  return reasons;
}

/**
 * Lee `dev_dirs` de harness.json (R102-R105). No lanza.
 * status: "missing-file" | "invalid-json" | "undefined" | "invalid" | "ok".
 */
export function loadDevDirs(root) {
  const file = path.join(root, CONFIG_FILE);
  let data;
  try {
    if (!fs.existsSync(file) || !fs.statSync(file).isFile()) return { status: "missing-file", dirs: [], errors: [] };
    data = JSON.parse(fs.readFileSync(file, "utf8"));
  } catch (err) {
    return {
      status: "invalid-json",
      dirs: [],
      errors: [`harness.json no es JSON válido (${err && err.message ? err.message : err})`],
    };
  }
  if (data === null || typeof data !== "object" || data[DEV_DIRS_KEY] === undefined) {
    return { status: "undefined", dirs: [], errors: [] };
  }
  const errors = validateDevDirs(data[DEV_DIRS_KEY]);
  if (errors.length) return { status: "invalid", dirs: [], errors };
  return { status: "ok", dirs: [...data[DEV_DIRS_KEY]], errors: [] };
}

/**
 * Entradas de `dirs` no cubiertas por `protectedPaths`, en el orden de `dirs` (R126). Cubierta =
 * existe en `protectedPaths` una cadena terminada en '/' igual a la entrada o prefijo de ella.
 * Pura; no lanza.
 */
export function unprotectedDevDirs(dirs, protectedPaths) {
  const covers = (Array.isArray(protectedPaths) ? protectedPaths : []).filter(
    (p) => typeof p === "string" && p.endsWith("/")
  );
  return (Array.isArray(dirs) ? dirs : []).filter(
    (d) => !covers.some((p) => d === p || String(d).startsWith(p))
  );
}

export function bypassEnabled(env = process.env) {
  return env[BYPASS_ENV] === "1";
}

export function checkNodeVersion(version = process.versions.node) {
  const major = parseInt(String(version).split(".")[0], 10);
  if (Number.isNaN(major) || major < MIN_NODE_MAJOR) {
    return {
      ok: false,
      message: `se requiere Node.js >= ${MIN_NODE_MAJOR} (detectado ${version})`,
    };
  }
  return { ok: true, message: `Node.js ${version}` };
}

/** Devuelve el mapa `agent_write_paths` de harness.json o null si no existe (R61, R69). */
export function loadAgentWritePaths(root) {
  const file = path.join(root, CONFIG_FILE);
  if (!fs.existsSync(file) || !fs.statSync(file).isFile()) return null;
  const data = JSON.parse(fs.readFileSync(file, "utf8"));
  const map = data.agent_write_paths;
  if (map === undefined || map === null || typeof map !== "object" || Array.isArray(map)) return null;
  return map;
}

function patternRegex(pattern) {
  const body = pattern
    .split("*")
    .map((part) => part.replace(/[.+?^${}()|[\]\\]/g, "\\$&"))
    .join("[^/]*");
  return body;
}

/** Agentes que pueden escribir archivos en conflicto (patrón `@conflicted`). */
export const CONFLICT_WRITERS = new Set(["merger"]);

/**
 * Archivos de enforcement: capas 1-3 de docs/enforcement.md, su configuración y
 * todo lo que `./init.sh` ejecuta o importa (si `init` pasa a ejecutar o importar
 * otro archivo del harness, añádelo aquí). Ningún agente los escribe en su sitio:
 * el implementer propone su versión en el draft de la feature y la promueve el humano.
 * Misma semántica que protected_paths. Es una constante y no una clave de
 * harness.json porque ese archivo puede estar en conflicto.
 */
export const ENFORCEMENT_PATHS = [
  ".claude/", // agentes, skills, settings.json y hooks (capas 1 y 2)
  ".github/", // CI (capa 3)
  "githooks/", // pre-commit y pre-merge-commit (capa 3)
  "scripts/harness_common.mjs", // guard y gate; también lo importa init.mjs
  "scripts/harness_gate.mjs",
  "scripts/init.mjs", // lo ejecuta ./init.sh
  "scripts/issue_import.mjs", // lo importa scripts/init.mjs
  "scripts/draft_flow.mjs", // genera y comprueba la promoción del draft
  "scripts/branch_flow.mjs", // lo importa scripts/harness_gate.mjs (regla de rama)
  "init.sh", // lo puede ejecutar el merger
  "harness.json",
  "CLAUDE.md",
];

export function isEnforcement(rel) {
  return isProtected(rel, ENFORCEMENT_PATHS);
}

function gitResult(args, root) {
  try {
    const res = spawnSync("git", args, { cwd: root, encoding: "utf8", maxBuffer: 64 * 1024 * 1024 });
    return !res.error && res.status === 0 ? res.stdout : null;
  } catch {
    return null;
  }
}

/** ¿Hay un merge en curso en `root`? false ante cualquier error (fail-closed). No lanza. */
export function mergeInProgress(root) {
  return gitResult(["rev-parse", "-q", "--verify", "MERGE_HEAD"], root) !== null;
}

/**
 * Rutas (relativas a `root`, con '/') en conflicto del merge en curso: las sin
 * resolver (`ls-files -u`) y las ya resueltas con `git add` (`--resolve-undo`).
 * [] si no hay merge en curso o si git falla. No lanza.
 */
export function conflictedFiles(root) {
  if (!mergeInProgress(root)) return [];
  const found = new Set();
  for (const option of ["-u", "--resolve-undo"]) {
    const out = gitResult(["ls-files", option, "-z"], root);
    if (out === null) return [];
    // Registro: `<modo> <sha> <etapa>\t<ruta>`, separado por NUL.
    for (const record of out.split("\0")) {
      const tab = record.indexOf("\t");
      if (tab >= 0) found.add(record.slice(tab + 1).replaceAll("\\", "/"));
    }
  }
  return [...found].sort();
}

/**
 * Rutas (relativas a `root`, con '/') sin resolver del merge en curso (`git ls-files -u`).
 * [] si no hay merge en curso o si git falla. No lanza.
 */
export function unmergedFiles(root) {
  if (!mergeInProgress(root)) return [];
  const out = gitResult(["ls-files", "-u", "-z"], root);
  if (out === null) return [];
  const found = new Set();
  for (const record of out.split("\0")) {
    const tab = record.indexOf("\t");
    if (tab >= 0) found.add(record.slice(tab + 1).replaceAll("\\", "/"));
  }
  return [...found].sort();
}

const DRAFT_SUFFIX = ".draft";
const DRAFT_TARGET = /^specs\/([a-z0-9-]+)\/draft\/(.+)\.draft$/;

/** Ruta de draft de `rel` en la feature `name`: `.` inicial de cada segmento como `_` y sufijo `.draft`. */
export function draftPathFor(name, rel) {
  const encoded = rel.split("/").map((segment) => segment.replace(/^\./, "_")).join("/");
  return `specs/${name}/draft/${encoded}${DRAFT_SUFFIX}`;
}

/** { name, dest } si `rel` es `specs/<name>/draft/<x>.draft` con `name` en [a-z0-9-]+; si no, null. */
export function draftTarget(rel) {
  if (typeof rel !== "string") return null;
  const m = DRAFT_TARGET.exec(rel);
  if (!m) return null;
  const segments = m[2].split("/").map((segment) => segment.replace(/^_/, "."));
  if (segments.some((segment) => segment === "" || segment === "." || segment === "..")) return null;
  return { name: m[1], dest: segments.join("/") };
}

/** ¿Puede `agent` escribir `rel` por estar en conflicto? Nunca un archivo de enforcement. */
export function conflictAllows(agent, rel, conflicted) {
  return CONFLICT_WRITERS.has(agent) && conflicted.includes(rel) && !isEnforcement(rel);
}

/** ¿Puede `agent` escribir `rel` como ruta de draft de un archivo de enforcement en conflicto? */
export function conflictDraftAllows(agent, rel, conflicted) {
  const t = draftTarget(rel);
  return CONFLICT_WRITERS.has(agent) && t !== null && conflicted.includes(t.dest) && isEnforcement(t.dest);
}

/** ¿El texto tiene un marcador de conflicto? Línea con 7 `<` o 7 `>` y un espacio o el fin de línea. */
export function hasConflictMarker(text) {
  return /^(<{7}|>{7})( |\r?$)/m.test(String(text));
}

/** ¿El informe tiene una fila de `rel`? Línea que empieza por "| `rel` |". */
export function hasReportRow(text, rel) {
  const prefix = `| \`${rel}\` |`;
  return String(text).split(/\r?\n/).some((line) => line.startsWith(prefix));
}

/**
 * ¿`rel` coincide con `pattern`? Un patrón terminado en `/` es un prefijo de
 * carpeta, `*` es un único segmento, `@protected` equivale a `protected_paths`
 * y cualquier otro patrón es una ruta exacta (R61). `@conflicted` y `@conflicted_draft`
 * no casan aquí: los resuelve `agentAllows`.
 */
export function matchesPattern(rel, pattern, protectedPaths = []) {
  if (rel === null || rel === undefined || typeof pattern !== "string") return false;
  if (pattern === "@conflicted" || pattern === "@conflicted_draft") return false;
  if (pattern === "@protected") return isProtected(rel, protectedPaths);
  if (pattern.endsWith("/")) {
    return new RegExp("^" + patternRegex(pattern.slice(0, -1)) + "(/.*)?$").test(rel);
  }
  return new RegExp("^" + patternRegex(pattern) + "$").test(rel);
}

/**
 * Valor de la línea de resultado `**Veredicto:**` de un informe del reviewer (la primera que
 * empieza así; ninguna otra línea cuenta), o null si no la tiene. La usan el hook de
 * protocolo y el gate.
 */
export function reviewVerdict(text) {
  const label = "**Veredicto:**";
  const line = String(text).split(/\r?\n/).find((l) => l.startsWith(label));
  return line === undefined ? null : line.slice(label.length).trim();
}

/** Lista de patrones del agente: entrada propia, `"*"` o vacía (R62). */
export function agentPatterns(agent, map) {
  const key = agent || "leader";
  const own = (name) => Object.prototype.hasOwnProperty.call(map, name) && Array.isArray(map[name]);
  if (own(key)) return map[key];
  if (own("*")) return map["*"];
  return [];
}

/**
 * ¿Puede `agent` escribir `rel` según `agent_write_paths`? `@protected` solo vale para el
 * implementer (R69) y no incluye los archivos de enforcement; `@conflicted` y `@conflicted_draft`
 * solo valen para `CONFLICT_WRITERS` sobre `conflicted` (el segundo, para las rutas de draft de
 * los archivos de enforcement en conflicto).
 */
export function agentAllows(agent, rel, map, protectedPaths = [], conflicted = []) {
  if (rel === null || rel === undefined) return true;
  const key = agent || "leader";
  const canUseProtected = CODE_WRITERS.has(key);
  return agentPatterns(agent, map).some((pattern) => {
    if (pattern === "@conflicted") return conflictAllows(key, rel, conflicted);
    if (pattern === "@conflicted_draft") return conflictDraftAllows(key, rel, conflicted);
    if (pattern === "@protected" && (!canUseProtected || isEnforcement(rel))) return false;
    return matchesPattern(rel, pattern, protectedPaths);
  });
}
