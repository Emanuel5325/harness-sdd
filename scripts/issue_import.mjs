// Importa issues de GitHub como features pendientes en specs/<name>/ y valida el campo `issue`.
//
// Uso:
//   node scripts/issue_import.mjs import <id> [--name <slug>] [--scope harness|app] [--root <dir>]
//   node scripts/issue_import.mjs slug <título>
//   node scripts/issue_import.mjs check-issues [--root <dir>]
import fs from "node:fs";
import path from "node:path";
import { spawnSync } from "node:child_process";
import { pathToFileURL } from "node:url";

const CHECKBOX_RE = /^[ \t]*(?:[-*][ \t]+)?\[[ xX]\](?:[ \t]+(.*))?$/; // R1, R2
const ATX_RE = /^[ \t]{0,3}(#{1,6})[ \t]+(.*?)[ \t#]*$/; // R3, R5
const BOLD_RE = /^[ \t]*\*\*(.+?):?\*\*:?[ \t]*$/; // R3, R5
const SLUG_RE = /^[a-z0-9]+(?:-[a-z0-9]+)*$/; // R20, R25
export const NAME_RE = /^(\d+)-([a-z0-9]+(?:-[a-z0-9]+)*)$/; // R20
export const NO_CRITERIA_MSG = "no tiene criterios de aceptación en formato checklist"; // R13
export const SCOPES = ["harness", "app"]; // R46-R50
const SCOPE_LINE_RE = /^[ \t]*(?:[-*][ \t]+)?\*\*scope(?::\*\*|\*\*:)[ \t]*(.*?)[ \t]*$/i; // R46

const HISTORY_TEMPLATE = `# Historia — {name}

> Bitácora de la feature \`{name}\`. La sección **Sesión actual** refleja el
> trabajo en curso y se vacía (vuelve a esta plantilla) al cerrar la sesión.
> La sección **Bitácora** es append-only: solo se añaden entradas al final.

## Sesión actual

- **Agente:** _—_
- **Inicio:** _—_

### Plan

_—_

### Notas

_—_

### Intervenciones del humano

_—_

### Próximo paso

_—_

## Bitácora

### {today} — {name} (importada del issue #{number})
- **Agente:** leader (import-issue).
- **Cambios:** alta de la feature en \`pending\` importada del issue #{number}.
- **Próximo:** el leader lanza el \`spec_author\`.
`;

/** Condición de rechazo del importador. */
export class IssueImportError extends Error {}

/** Deriva un nombre [a-z0-9-]+ del título. */
export function slugify(title) {
  const norm = title.normalize("NFKD").replace(/\p{M}/gu, "").toLowerCase();
  const slug = norm.replace(/[^a-z0-9]+/g, "-").replace(/^-+|-+$/g, "");
  if (!slug) throw new IssueImportError("el título del issue no produce un nombre válido (a-z, 0-9, -)");
  return slug;
}

// Localiza un ejecutable en el PATH (con PATHEXT en Windows). Devuelve null si no está.
function which(cmd) {
  const dirs = (process.env.PATH || process.env.Path || "").split(path.delimiter).filter(Boolean);
  const exts =
    process.platform === "win32"
      ? ["", ...(process.env.PATHEXT || ".COM;.EXE;.BAT;.CMD").split(";").filter(Boolean)]
      : [""];
  for (const dir of dirs) {
    for (const ext of exts) {
      const full = path.join(dir, cmd + ext);
      try {
        if (fs.statSync(full).isFile()) return full;
      } catch {
        // sigue buscando
      }
    }
  }
  return null;
}

function run(file, args, cwd) {
  // En Windows los .cmd/.bat solo se pueden lanzar con shell; los argumentos
  // aquí son literales fijos (el id está validado como entero), nunca texto del issue.
  if (process.platform === "win32" && /\.(cmd|bat)$/i.test(file)) {
    return spawnSync(`"${file}" ${args.join(" ")}`, { cwd, encoding: "utf8", shell: true });
  }
  return spawnSync(file, args, { cwd, encoding: "utf8" });
}

/** Verifica que exista el remoto origin. */
export function checkOrigin(root) {
  const git = which("git");
  if (git === null) throw new IssueImportError("git no está instalado");
  const res = run(git, ["remote", "get-url", "origin"], root);
  if (res.error || res.status !== 0 || !(res.stdout || "").trim()) {
    throw new IssueImportError("el repositorio no tiene un remoto 'origin' en GitHub");
  }
}

/** Consulta el issue con gh, sin shell para el contenido del issue. */
export function fetchIssue(number, root = ".") {
  number = Number(number);
  if (!Number.isInteger(number)) throw new IssueImportError("el id del issue debe ser un entero positivo");
  checkOrigin(root);
  const gh = which("gh");
  if (gh === null) throw new IssueImportError("gh no está instalado");
  const res = run(gh, ["issue", "view", String(number), "--json", "number,title,body"], root);
  if (res.error) {
    throw new IssueImportError(`gh no está instalado o no se puede ejecutar (${res.error.message})`);
  }
  if (res.status !== 0) {
    const err = (res.stderr || "").trim();
    const low = err.toLowerCase();
    if (low.includes("auth") || low.includes("log in") || low.includes("logged")) {
      throw new IssueImportError(`gh no está autenticado: ${err}`);
    }
    if (low.includes("could not resolve") || low.includes("not found") || low.includes("no issue")) {
      throw new IssueImportError(`el issue #${number} no existe: ${err}`);
    }
    if (low.includes("remote") || low.includes("git repository")) {
      throw new IssueImportError(`no hay remoto en GitHub: ${err}`);
    }
    throw new IssueImportError(`gh falló: ${err}`);
  }
  let title;
  let body;
  try {
    const data = JSON.parse(res.stdout);
    title = data.title;
    body = data.body ?? "";
  } catch {
    throw new IssueImportError("respuesta de gh no válida");
  }
  if (typeof title !== "string" || typeof body !== "string") {
    throw new IssueImportError("respuesta de gh no válida");
  }
  return { number, title, body };
}

/** Nivel de encabezado de una línea (1-6 ATX, 7 negrita) y su texto, o null. R3, R5 */
export function headingOf(line) {
  const atx = ATX_RE.exec(line);
  if (atx) return { level: atx[1].length, text: atx[2] };
  const bold = BOLD_RE.exec(line);
  if (bold) return { level: 7, text: bold[1] };
  return null;
}

/** true si el texto (sin acentos ni mayúsculas) contiene el nombre de la sección de criterios. R3 */
export function isCriteriaHeading(text) {
  const norm = text.normalize("NFKD").replace(/\p{M}/gu, "").toLowerCase().replace(/\s+/g, " ");
  return norm.includes("criterios de aceptacion") || norm.includes("acceptance criteria");
}

/** true si el texto (sin acentos ni mayúsculas) contiene «orden y dependencias». R46 */
export function isOrderHeading(text) {
  const norm = text.normalize("NFKD").replace(/\p{M}/gu, "").toLowerCase().replace(/\s+/g, " ");
  return norm.includes("orden y dependencias");
}

/**
 * Valores (recortados y sin un par de comillas invertidas) de las líneas de scope de la
 * primera sección «Orden y dependencias» del body, sin validar. [] si no hay. Pura, sin E/S. R46-R49
 */
export function scopeLinesOf(body) {
  const lines = (body || "").split(/\r\n|\r|\n/);
  const i = lines.findIndex((l) => {
    const h = headingOf(l);
    return h !== null && isOrderHeading(h.text);
  });
  if (i < 0) return [];
  const level = headingOf(lines[i]).level;
  const values = [];
  for (let j = i + 1; j < lines.length; j++) {
    const h = headingOf(lines[j]);
    if (h !== null && h.level <= level) break;
    const m = SCOPE_LINE_RE.exec(lines[j]);
    if (!m) continue;
    const quoted = /^`([^`]*)`$/.exec(m[1]);
    values.push(quoted ? quoted[1] : m[1]);
  }
  return values;
}

/** Scope final a partir del body y de --scope (null si no se pasó). Lanza IssueImportError. R46-R49, R73 */
export function resolveScope(number, body, option) {
  const values = scopeLinesOf(body);
  if (values.length > 1) {
    throw new IssueImportError(
      `el issue #${number} define el scope más de una vez en «Orden y dependencias»: deja una sola línea **Scope:**`
    );
  }
  if (values.length === 1) {
    const [w] = values;
    if (!SCOPES.includes(w)) {
      throw new IssueImportError(
        `el issue #${number} define un scope no válido en el body (valor: ${JSON.stringify(w)}): debe ser harness o app`
      );
    }
    if (option !== null && option !== undefined && option !== w) {
      throw new IssueImportError(
        `--scope ${option} no coincide con el scope "${w}" del body del issue #${number}`
      );
    }
    return w;
  }
  if (option !== null && option !== undefined) return option;
  throw new IssueImportError(
    `el issue #${number} no define su scope (línea "- **Scope:** harness|app" en «Orden y dependencias»): pregunta al humano y reintenta con --scope harness|app`
  );
}

/** Ítems de checklist del body (R1-R11). Puede devolver []. Pura, sin E/S. */
export function extractAcceptance(body) {
  const lines = (body || "").split(/\r\n|\r|\n/);
  let start = 0;
  let end = lines.length;
  const i = lines.findIndex((l) => {
    const h = headingOf(l);
    return h !== null && isCriteriaHeading(h.text);
  });
  if (i >= 0) {
    const level = headingOf(lines[i]).level;
    start = i + 1;
    for (let j = start; j < lines.length; j++) {
      const h = headingOf(lines[j]);
      if (h !== null && h.level <= level) {
        end = j;
        break;
      }
    }
  }
  const items = [];
  for (const line of lines.slice(start, end)) {
    const m = CHECKBOX_RE.exec(line);
    if (!m) continue;
    const text = (m[1] ?? "").trim();
    if (text !== "") items.push(text);
  }
  return items;
}

/** "<n>-<slug>". R24, R25 */
export function featureName(number, slug) {
  return `${number}-${slug}`;
}

/** true si s es yyyyMMddHHmm válido (12 dígitos, fecha y hora reales). R22 */
export function isValidTimestamp(s) {
  if (!/^\d{12}$/.test(s)) return false;
  const [y, M, d, H, m] = [s.slice(0, 4), s.slice(4, 6), s.slice(6, 8), s.slice(8, 10), s.slice(10, 12)].map(Number);
  const dt = new Date(Date.UTC(y, M - 1, d, H, m));
  return (
    dt.getUTCFullYear() === y &&
    dt.getUTCMonth() === M - 1 &&
    dt.getUTCDate() === d &&
    dt.getUTCHours() === H &&
    dt.getUTCMinutes() === m
  );
}

/** Motivos por los que `name` incumple R20-R22 dado `issue` (undefined si no hay). [] si es válido. */
export function nameErrors(name, issue) {
  const m = NAME_RE.exec(name);
  if (!m) return ["no cumple <prefijo>-<slug> (prefijo numérico y slug en minúsculas, números y '-')"];
  const prefix = m[1];
  if (isInt(issue)) {
    return prefix === String(issue) ? [] : [`el prefijo debe ser el número de issue ${issue}`];
  }
  return isValidTimestamp(prefix)
    ? []
    : ["el prefijo debe ser un timestamp yyyyMMddHHmm válido o, si viene de un issue, el campo 'issue'"];
}

function readFeatures(specsDir) {
  const out = [];
  let entries = [];
  try {
    entries = fs.readdirSync(specsDir).sort();
  } catch {
    return out;
  }
  for (const entry of entries) {
    const file = path.join(specsDir, entry, "feature.json");
    try {
      out.push([file, JSON.parse(fs.readFileSync(file, "utf8"))]);
    } catch {
      // sin feature.json o JSON inválido: lo reporta init
    }
  }
  return out;
}

const isInt = (v) => typeof v === "number" && Number.isInteger(v);

/** Nombre de la feature que ya tiene este issue, o null. */
export function findDuplicate(specsDir, number) {
  for (const [file, data] of readFeatures(specsDir)) {
    if (data && typeof data === "object" && data.issue === number) return path.basename(path.dirname(file));
  }
  return null;
}

function nextOrder(specsDir) {
  const orders = readFeatures(specsDir)
    .map(([, d]) => (d && typeof d === "object" ? d.order : undefined))
    .filter(isInt);
  return orders.length ? Math.max(...orders) + 10 : 10;
}

function today() {
  const d = new Date();
  const p = (n) => String(n).padStart(2, "0");
  return `${d.getFullYear()}-${p(d.getMonth() + 1)}-${p(d.getDate())}`;
}

/** Crea specs/<name>/ desde el issue; devuelve el nombre. */
export function createFeature(root, issue, slug = null, scope = null) {
  const specsDir = path.join(root, "specs");
  slug = slug !== null && slug !== undefined ? slug : slugify(issue.title);
  if (!SLUG_RE.test(slug)) {
    throw new IssueImportError(`nombre inválido '${slug}': solo minúsculas, números y '-' (sin '-' al inicio, al final ni repetidos)`);
  }
  const name = featureName(issue.number, slug);
  const dup = findDuplicate(specsDir, issue.number);
  if (dup) throw new IssueImportError(`el issue #${issue.number} ya fue importado: lo tiene la feature '${dup}'`);
  const acceptance = extractAcceptance(issue.body);
  if (acceptance.length === 0) {
    throw new IssueImportError(`el issue #${issue.number} ${NO_CRITERIA_MSG} del body`);
  }
  const resolvedScope = resolveScope(issue.number, issue.body, scope);
  const folder = path.join(specsDir, name);
  if (fs.existsSync(folder)) {
    throw new IssueImportError(
      `ya existe specs/${name}: el leader debe pedir otro slug al humano y reintentar con --name`
    );
  }
  const feature = {
    name,
    order: nextOrder(specsDir),
    title: issue.title,
    description: issue.body.trim() || issue.title,
    status: "pending",
    scope: resolvedScope,
    issue: issue.number,
    acceptance,
  };
  fs.mkdirSync(folder, { recursive: true });
  fs.writeFileSync(path.join(folder, "feature.json"), JSON.stringify(feature, null, 2) + "\n", "utf8");
  const history = HISTORY_TEMPLATE.replaceAll("{name}", name)
    .replaceAll("{today}", today())
    .replaceAll("{number}", String(issue.number));
  fs.writeFileSync(path.join(folder, "history.md"), history, "utf8");
  return name;
}

// Errores de `issue` inválido en los feature.json de specs/.
export function checkIssues(root = ".") {
  const errors = [];
  for (const [file, data] of readFeatures(path.join(root, "specs"))) {
    if (data && typeof data === "object" && !Array.isArray(data) && "issue" in data) {
      const val = data.issue;
      if (!isInt(val) || val <= 0) {
        errors.push(`${file}: 'issue' debe ser un entero positivo (valor: ${JSON.stringify(val)})`);
      }
    }
  }
  return errors;
}

// Errores de `name` inválido (R20-R22) en los feature.json de specs/.
export function checkNames(root = ".") {
  const errors = [];
  for (const [file, data] of readFeatures(path.join(root, "specs"))) {
    if (data && typeof data === "object" && !Array.isArray(data) && typeof data.name === "string") {
      for (const reason of nameErrors(data.name, data.issue)) {
        errors.push(`${file}: 'name' (${data.name}) ${reason}`);
      }
    }
  }
  return errors;
}

function parseOptions(args, allowed) {
  const opts = {};
  const positional = [];
  for (let i = 0; i < args.length; i++) {
    const a = args[i];
    if (a.startsWith("--") && allowed.includes(a.slice(2))) {
      if (i + 1 >= args.length) throw new IssueImportError(`falta el valor de ${a}`);
      opts[a.slice(2)] = args[++i];
    } else {
      positional.push(a);
    }
  }
  return { opts, positional };
}

export function main(argv) {
  const [cmd, ...rest] = argv;
  try {
    if (cmd === "slug") {
      if (rest.length !== 1) throw new IssueImportError("uso: issue_import.mjs slug <título>");
      console.log(slugify(rest[0]));
    } else if (cmd === "check-issues") {
      const { opts } = parseOptions(rest, ["root"]);
      const errors = checkIssues(opts.root || ".");
      for (const e of errors) console.log(`[FAIL]  ${e}`);
      return errors.length ? 1 : 0;
    } else if (cmd === "import") {
      const { opts, positional } = parseOptions(rest, ["name", "scope", "root"]);
      if (positional.length !== 1 || !/^-?\d+$/.test(positional[0])) {
        throw new IssueImportError("uso: issue_import.mjs import <id> [--name <slug>] [--scope harness|app] [--root <dir>]");
      }
      const id = Number(positional[0]);
      if (id <= 0) throw new IssueImportError("el id del issue debe ser un entero positivo");
      if (opts.scope !== undefined && !SCOPES.includes(opts.scope)) {
        throw new IssueImportError(`--scope debe ser harness o app (valor: ${JSON.stringify(opts.scope)})`);
      }
      const root = opts.root || ".";
      const issue = fetchIssue(id, root);
      const name = createFeature(root, issue, opts.name ?? null, opts.scope ?? null);
      console.log(`[OK]    feature specs/${name}/ creada desde el issue #${id} (pending)`);
    } else {
      throw new IssueImportError("uso: issue_import.mjs import <id> [--scope harness|app] | slug <título> | check-issues");
    }
  } catch (err) {
    if (err instanceof IssueImportError) {
      process.stderr.write(`[harness] ${err.message}\n`);
      return 1;
    }
    throw err;
  }
  return 0;
}

if (process.argv[1] && import.meta.url === pathToFileURL(path.resolve(process.argv[1])).href) {
  process.exitCode = main(process.argv.slice(2));
}
