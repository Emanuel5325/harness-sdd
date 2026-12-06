// Importa issues de GitHub como features pendientes en specs/<name>/ y valida el campo `issue`.
//
// Uso:
//   node scripts/issue_import.mjs import <id> [--name <nombre>] [--root <dir>]
//   node scripts/issue_import.mjs slug <título>
//   node scripts/issue_import.mjs check-issues [--root <dir>]
import fs from "node:fs";
import path from "node:path";
import { spawnSync } from "node:child_process";
import { pathToFileURL } from "node:url";

const NAME_RE = /^[a-z0-9-]+$/;
const CHECKLIST_RE = /^\s*[-*] \[[ xX]\] (.+)$/gm;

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

/** Items de checklist del body como texto; si no hay, el título. */
export function extractAcceptance(body, title) {
  const items = [...(body || "").matchAll(CHECKLIST_RE)].map((m) => m[1].trim()).filter(Boolean);
  return items.length ? items : [title];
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
export function createFeature(root, issue, name = null) {
  const specsDir = path.join(root, "specs");
  name = name !== null && name !== undefined ? name : slugify(issue.title);
  if (!NAME_RE.test(name)) {
    throw new IssueImportError(`nombre inválido '${name}': solo minúsculas, números y '-'`);
  }
  const dup = findDuplicate(specsDir, issue.number);
  if (dup) throw new IssueImportError(`el issue #${issue.number} ya fue importado: lo tiene la feature '${dup}'`);
  const folder = path.join(specsDir, name);
  if (fs.existsSync(folder)) {
    throw new IssueImportError(
      `ya existe specs/${name}: el leader debe pedir otro nombre al humano y reintentar con --name`
    );
  }
  const feature = {
    name,
    order: nextOrder(specsDir),
    title: issue.title,
    description: issue.body.trim() || issue.title,
    sdd: true,
    status: "pending",
    issue: issue.number,
    acceptance: extractAcceptance(issue.body, issue.title),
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
      const { opts, positional } = parseOptions(rest, ["name", "root"]);
      if (positional.length !== 1 || !/^-?\d+$/.test(positional[0])) {
        throw new IssueImportError("uso: issue_import.mjs import <id> [--name <nombre>] [--root <dir>]");
      }
      const id = Number(positional[0]);
      if (id <= 0) throw new IssueImportError("el id del issue debe ser un entero positivo");
      const root = opts.root || ".";
      const issue = fetchIssue(id, root);
      const name = createFeature(root, issue, opts.name ?? null);
      console.log(`[OK]    feature specs/${name}/ creada desde el issue #${id} (pending)`);
    } else {
      throw new IssueImportError("uso: issue_import.mjs import <id> | slug <título> | check-issues");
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
