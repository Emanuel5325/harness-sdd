// init.mjs — Verificación e inicialización del entorno (sustituye la lógica de init.sh).
//
// Lo ejecuta el agente al COMENZAR una sesión y antes de declarar cualquier
// tarea como `done`. Si falla, la sesión no debe avanzar.
//
// Uso:
//   node scripts/init.mjs            # verificación completa
//   node scripts/init.mjs --tests    # hook PostToolUse: sin salida y código 0 (tests del sistema pendientes)
//   node scripts/init.mjs --summary  # salida reducida (hook Stop)
//
// Valida los archivos y la estructura del harness; no ejecuta tests del harness, no lanza
// procesos de Python y no lee `examples/` (R76, R109). Lee `dev_dirs` de harness.json (R103).
//
// Salida: bloques marcados con [OK]/[WARN]/[FAIL]; código 0 si todo está bien.
import fs from "node:fs";
import path from "node:path";
import { spawnSync } from "node:child_process";
import { pathToFileURL } from "node:url";

// `harness_common.mjs` e `issue_import.mjs` son archivos del harness (R77): si falta alguno, init
// debe informarlo con `[FAIL]  Falta archivo base: <ruta>` en vez de caerse al importarlo.
async function optionalImport(file) {
  try {
    return { mod: await import(file), error: null };
  } catch (err) {
    return { mod: null, error: err };
  }
}
const COMMON = await optionalImport("./harness_common.mjs");
const ISSUES = await optionalImport("./issue_import.mjs");
const common = COMMON.mod;
const checkIssues = ISSUES.mod ? ISSUES.mod.checkIssues : () => [];
const checkNames = ISSUES.mod ? ISSUES.mod.checkNames : () => [];

function checkNodeVersion() {
  if (common) return common.checkNodeVersion();
  const major = parseInt(String(process.versions.node).split(".")[0], 10);
  return major >= 20
    ? { ok: true, message: `Node.js ${process.versions.node}` }
    : { ok: false, message: `se requiere Node.js >= 20 (detectado ${process.versions.node})` };
}

const VALID_STATUS = new Set(["pending", "spec_ready", "in_progress", "done", "blocked"]);
const REQUIRED = {
  name: "string",
  order: "int",
  title: "string",
  description: "string",
  status: "string",
  acceptance: "list",
};
// Campos vigentes de feature.json: los obligatorios más el opcional `issue`.
const ALLOWED_FIELDS = new Set([...Object.keys(REQUIRED), "issue"]);
const TYPE_LABEL = { string: "str", int: "int", list: "list" };
const REQUIRES_SPEC = new Set(["spec_ready", "in_progress", "done"]);
const SPEC_FILES = ["requirements.md", "design.md", "tasks.md"];
// Archivos del harness (R77); su presencia se comprueba en la sección 2.
const BASE_FILES = [
  "AGENTS.md",
  "CLAUDE.md",
  "README.md",
  "CHECKPOINTS.md",
  "harness.json",
  "init.sh",
  "docs/architecture.md",
  "docs/conventions.md",
  "docs/specs.md",
  "docs/verification.md",
  "docs/enforcement.md",
  "docs/structure.md",
  "docs/installation.md",
  "docs/knowledge/index.md",
  "docs/protocol.md",
  ".claude/settings.json",
  ".claude/agents/leader.md",
  ".claude/agents/spec_author.md",
  ".claude/agents/implementer.md",
  ".claude/agents/reviewer.md",
  ".claude/agents/merger.md",
  ".claude/commands/import-issue.md",
  ".claude/commands/sync-main.md",
  ".claude/hooks/guard.mjs",
  ".claude/hooks/protocol.mjs",
  "scripts/harness_common.mjs",
  "scripts/harness_gate.mjs",
  "scripts/init.mjs",
  "scripts/issue_import.mjs",
  "scripts/branch_flow.mjs",
  "githooks/pre-commit",
  "githooks/pre-merge-commit",
  ".github/workflows/harness.yml",
  "progress/history/_bootstrap.md",
];

// Documentos obligatorios de cada entrada de dev_dirs, relativos a la entrada (R48-R50).
const DEV_DIR_DOCS = [
  "docs/architecture.md",
  "docs/conventions.md",
  "docs/configuration.md",
  "docs/installation.md",
];

function matchesType(value, type) {
  if (type === "int") return typeof value === "number" && Number.isInteger(value);
  if (type === "list") return Array.isArray(value);
  return typeof value === "string";
}

class Reporter {
  constructor({ color, capture }) {
    this.color = color;
    this.capture = capture;
    this.lines = [];
    this.failed = false;
  }
  emit(text) {
    this.lines.push(text);
    if (!this.capture) process.stdout.write(text + "\n");
  }
  tag(code, name, message) {
    const label = `[${name}]`;
    const pad = name === "OK" ? "    " : "  ";
    const colored = this.color ? `\x1b[${code}m${label}\x1b[0m` : label;
    this.emit(`${colored}${pad}${message}`);
  }
  ok(m) { this.tag("0;32", "OK", m); }
  warn(m) { this.tag("0;33", "WARN", m); }
  fail(m) { this.failed = true; this.tag("0;31", "FAIL", m); }
}

function sectionEnvironment(r) {
  r.emit("── 1. Verificando entorno ─────────────────────────────");
  const node = checkNodeVersion();
  if (!node.ok) {
    r.fail(`Node.js: ${node.message}`);
    return false;
  }
  r.ok(`node -> v${process.versions.node}`);
  r.ok("Versión de Node.js compatible (>= 20)");
  const git = spawnSync("git", ["--version"], { encoding: "utf8" });
  if (git.error || git.status !== 0) r.warn("git no está instalado: se omiten los chequeos de git");
  else r.ok(`git -> ${git.stdout.trim()}`);
  return true;
}

function sectionBaseFiles(r) {
  r.emit("");
  r.emit("── 2. Verificando archivos base del arnés ──────────────");
  for (const f of BASE_FILES) {
    if (!fs.existsSync(f) || !fs.statSync(f).isFile()) r.fail(`Falta archivo base: ${f}`);
    else r.ok(`Existe ${f}`);
  }
  // Un módulo que existe pero no se puede cargar (p. ej. error de sintaxis) también es un fallo.
  for (const [file, loaded] of [["scripts/harness_common.mjs", COMMON], ["scripts/issue_import.mjs", ISSUES]]) {
    if (loaded.error && fs.existsSync(file)) r.fail(`No se pudo cargar ${file}: ${loaded.error.message}`);
  }
}

function sectionFeatures(r) {
  r.emit("");
  r.emit("── 3. Validando features (specs/<name>/feature.json) ──");
  const errors = [];
  const features = [];
  const specsDir = "specs";
  const folders = fs.existsSync(specsDir)
    ? fs.readdirSync(specsDir).filter((d) => fs.statSync(path.join(specsDir, d)).isDirectory()).sort()
    : [];
  for (const folder of folders) {
    const file = path.join(specsDir, folder, "feature.json");
    if (!fs.existsSync(file)) {
      errors.push(`${specsDir}/${folder}/ no tiene feature.json`);
      continue;
    }
    const shown = `${specsDir}/${folder}/feature.json`;
    let f;
    try {
      f = JSON.parse(fs.readFileSync(file, "utf8"));
    } catch (e) {
      errors.push(`${shown}: JSON inválido (${e.message})`);
      continue;
    }
    if (f === null || typeof f !== "object" || Array.isArray(f)) {
      errors.push(`${shown}: debe ser un objeto JSON`);
      continue;
    }
    for (const [key, type] of Object.entries(REQUIRED)) {
      if (!matchesType(f[key], type)) errors.push(`${shown}: falta '${key}' o no es ${TYPE_LABEL[type]}`);
    }
    for (const key of Object.keys(f)) {
      if (!ALLOWED_FIELDS.has(key)) {
        errors.push(`${shown}: campo no permitido '${key}' (campos vigentes: ${[...ALLOWED_FIELDS].join(", ")})`);
      }
    }
    if (f.name !== folder) errors.push(`${shown}: 'name' (${f.name}) no coincide con la carpeta (${folder})`);
    if (!VALID_STATUS.has(f.status)) errors.push(`${shown}: estado inválido '${f.status}'`);
    if (!fs.existsSync(path.join(specsDir, folder, "history.md"))) {
      errors.push(`specs/${folder}/history.md no existe`);
    }
    if (REQUIRES_SPEC.has(f.status)) {
      for (const fname of SPEC_FILES) {
        if (!fs.existsSync(path.join(specsDir, folder, fname))) {
          errors.push(`feature ${folder} en ${f.status} sin specs/${folder}/${fname}`);
        }
      }
    }
    features.push(f);
  }
  const inProgress = features.filter((f) => f.status === "in_progress").map((f) => f.name);
  if (inProgress.length > 1) {
    errors.push(
      `Hay ${inProgress.length} features en in_progress en esta rama (máximo 1): ${inProgress.join(", ")}`
    );
  }
  errors.push(...checkIssues("."));
  errors.push(...checkNames("."));
  if (errors.length) {
    for (const e of errors) r.fail(e);
    return;
  }
  r.ok(`${features.length} features válidas en specs/*/feature.json`);
  r.emit("");
  r.emit(`        ${"order".padStart(5)}  ${"status".padEnd(12)} name`);
  const sorted = [...features].sort((a, b) => a.order - b.order || (a.name < b.name ? -1 : a.name > b.name ? 1 : 0));
  for (const f of sorted) {
    r.emit(`        ${String(f.order).padStart(5)}  ${f.status.padEnd(12)} ${f.name}`);
  }
}

function sectionHooks(r) {
  r.emit("");
  r.emit("── 4. Bloqueo del vibe coding ──────────────────────────");
  const inside = spawnSync("git", ["rev-parse", "--is-inside-work-tree"], { encoding: "utf8" });
  if (!inside.error && inside.status === 0) {
    const cur = spawnSync("git", ["config", "--get", "core.hooksPath"], { encoding: "utf8" });
    if ((cur.stdout || "").trim() !== "githooks") {
      spawnSync("git", ["config", "core.hooksPath", "githooks"], { encoding: "utf8" });
      r.ok("Instalado el pre-commit del harness (core.hooksPath=githooks)");
    } else {
      r.ok("Pre-commit del harness activo (core.hooksPath=githooks)");
    }
  } else {
    r.warn("No es un repositorio git: el pre-commit del harness no se instala");
  }
  let settings = {};
  try {
    settings = JSON.parse(fs.readFileSync(path.join(".claude", "settings.json"), "utf8")) || {};
  } catch {
    settings = {};
  }
  const preToolUse = JSON.stringify((settings.hooks || {}).PreToolUse || []);
  if (preToolUse.includes("guard.mjs") && settings.agent === "leader") {
    r.ok('Hook guard.mjs y agente leader configurados en .claude/settings.json');
  } else {
    r.fail('Falta el hook guard.mjs o "agent": "leader" en .claude/settings.json');
  }
  const missing = missingProtocolHooks(settings);
  if (!missing.length) r.ok("Hook protocol.mjs configurado en PreToolUse (Agent), SubagentStop y Stop");
  else r.fail(`Falta el hook protocol.mjs en .claude/settings.json: ${missing.join(", ")}`);
}

// Eventos en los que `settings.json` no registra protocol.mjs (en PreToolUse, con matcher `Agent`).
function missingProtocolHooks(settings) {
  const hooks = settings.hooks || {};
  const runsProtocol = (entry) =>
    Array.isArray(entry && entry.hooks) && entry.hooks.some((h) => String(h && h.command).includes("protocol.mjs"));
  const registered = (event, filter = () => true) =>
    Array.isArray(hooks[event]) && hooks[event].some((entry) => runsProtocol(entry) && filter(entry));
  const missing = [];
  if (!registered("PreToolUse", (e) => String(e.matcher || "").split("|").includes("Agent"))) missing.push("PreToolUse (Agent)");
  if (!registered("SubagentStop")) missing.push("SubagentStop");
  if (!registered("Stop")) missing.push("Stop");
  return missing;
}

// Los documentos obligatorios se exigen aunque la entrada de dev_dirs todavía no exista (R48).
function checkDevDirDocs(r, dirs) {
  for (const dir of dirs) {
    for (const doc of DEV_DIR_DOCS) {
      const file = dir + doc;
      if (fs.existsSync(file) && fs.statSync(file).isFile()) r.ok(`Existe ${file}`);
      else r.fail(`Falta documento obligatorio: ${file}`);
    }
  }
}

// Directorios de desarrollo y tests del sistema (R80-R82, R103-R105, R126). Esta sección no
// ejecuta ningún proceso ni lee `examples/` (R109).
//
// Tests del sistema (PENDIENTE, no implementado; ver docs/verification.md).
// Los directorios de desarrollo del sistema son las entradas de `dev_dirs`
// de harness.json (leídas arriba con loadDevDirs).
// Por cada entrada de dev_dirs que exista, init ejecutará sus tests y
// marcará [FAIL] si alguno falla.
// Por cada entrada de dev_dirs que exista, init verificará también las
// vulnerabilidades conocidas de sus dependencias (p. ej. `npm audit` o el
// equivalente de su gestor) y marcará [FAIL] si hay alguna sin resolver.
// Mientras no se implemente, init no ejecuta nada dentro de esos directorios.
function sectionSystem(r) {
  r.emit("");
  r.emit("── 5. Directorios de desarrollo y tests del sistema ────");
  if (!common) return; // la sección 2 ya marca la falta o el error de harness_common.mjs
  const { loadDevDirs, loadProtectedPaths, unprotectedDevDirs } = common;
  const dev = loadDevDirs(process.cwd());
  if (dev.status === "ok") {
    for (const dir of dev.dirs) {
      const exists = fs.existsSync(dir) && fs.statSync(dir).isDirectory();
      r.ok(`Directorio de desarrollo del sistema: ${dir} (${exists ? "existe" : "no existe todavía"})`);
    }
    let protectedPaths;
    try {
      protectedPaths = loadProtectedPaths(process.cwd());
    } catch {
      protectedPaths = [];
    }
    for (const dir of unprotectedDevDirs(dev.dirs, protectedPaths)) {
      r.fail(`harness.json: dev_dirs '${dir}' no está cubierta por protected_paths`);
    }
    checkDevDirDocs(r, dev.dirs);
  } else if (dev.status === "undefined") {
    r.warn("harness.json no define dev_dirs: no hay directorios de desarrollo del sistema");
  } else if (dev.status === "invalid" || dev.status === "invalid-json") {
    for (const reason of dev.errors) r.fail(`harness.json: dev_dirs inválido: ${reason}`);
  }
  // `missing-file`: nada (la sección 2 ya marca la falta de harness.json).
}

function sectionSummary(r) {
  r.emit("");
  r.emit("── 6. Resumen ──────────────────────────────────────────");
  if (!r.failed) r.ok("Entorno listo. Puedes empezar a trabajar.");
  else r.fail("Entorno NO está listo. Resuelve los errores antes de avanzar.");
}

export function main(argv) {
  const testsOnly = argv.includes("--tests");
  const summary = argv.includes("--summary");
  const r = new Reporter({ color: Boolean(process.stdout.isTTY) && !summary, capture: summary });

  // Hook PostToolUse (R110): los tests del sistema aún no están implementados; no escribe
  // nada, no lee harness.json y sale con 0.
  if (testsOnly) return 0;

  if (sectionEnvironment(r)) {
    sectionBaseFiles(r);
    sectionFeatures(r);
    sectionHooks(r);
    sectionSystem(r);
    sectionSummary(r);
  }
  if (summary) {
    const text = r.lines.join("\n");
    if (r.failed) {
      process.stdout.write(
        `[harness] init FALLÓ — revisa los errores antes de cerrar\n${text.split("\n").slice(-20).join("\n")}\n`
      );
    } else {
      process.stdout.write("[harness] init OK\n");
    }
  }
  return r.failed ? 1 : 0;
}

if (process.argv[1] && import.meta.url === pathToFileURL(path.resolve(process.argv[1])).href) {
  process.exitCode = main(process.argv.slice(2));
}
