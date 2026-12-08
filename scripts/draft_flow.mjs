// Draft de los archivos de enforcement: lo valida, genera la línea de promoción y arma la raíz de verificación.
//
// Uso (desde la raíz del repositorio):
//   node scripts/draft_flow.mjs check   <name>          0 sin pendientes · 1 pendientes · 2 draft no válido
//   node scripts/draft_flow.mjs command <name>          0 (línea de Git Bash o «sin cambios pendientes») · 2
//   node scripts/draft_flow.mjs add     <name> <ruta>   0 copiado · 1 ya existe · 2 ruta no válida
//   node scripts/draft_flow.mjs stage   <name> <dir>    0 raíz creada · 2 <dir> no válido · 1 fallo de git
//
// Ningún subcomando escribe en un destino: la promoción la ejecuta el humano (docs/enforcement.md,
// «Draft de enforcement»).
import fs from "node:fs";
import path from "node:path";
import { spawnSync } from "node:child_process";
import { pathToFileURL } from "node:url";
import { isEnforcement, relativeToRoot } from "./harness_common.mjs";

const SUFFIX = ".draft";
const DELETE_LIST = "borrar.txt";
const DEST_CHARS = /^[A-Za-z0-9._/-]+$/;
const FEATURE_NAME = /^[a-z0-9-]+$/;
const EXECUTABLE_DIR = "githooks/";
const USAGE = "uso: node scripts/draft_flow.mjs check <name> | command <name> | add <name> <ruta> | stage <name> <dir>";

class DraftError extends Error {
  constructor(message, code = 2) {
    super(message);
    this.code = code;
  }
}

const invalid = (reason) => new DraftError(`draft no válido: ${reason}`);
const draftDir = (name) => `specs/${name}/draft`;
const byPath = (a, b) => (a < b ? -1 : a > b ? 1 : 0);

/** Ruta de draft de un destino: `.` inicial de cada segmento como `_` y sufijo `.draft`. */
export function draftPathFor(name, rel) {
  const encoded = rel.split("/").map((segment) => segment.replace(/^\./, "_")).join("/");
  return `${draftDir(name)}/${encoded}${SUFFIX}`;
}

/** Destino de un archivo de draft, o null si `draftRel` no lo es. */
export function draftDestination(name, draftRel) {
  const prefix = `${draftDir(name)}/`;
  if (!draftRel.startsWith(prefix) || !draftRel.endsWith(SUFFIX)) return null;
  const encoded = draftRel.slice(prefix.length, -SUFFIX.length);
  return encoded.split("/").map((segment) => segment.replace(/^_/, ".")).join("/");
}

/** Motivo por el que `dest` no puede ser un destino del draft, o null si puede. */
function destinationError(dest) {
  if (!DEST_CHARS.test(dest)) return "tiene caracteres fuera de [A-Za-z0-9._/-]";
  const segments = dest.split("/");
  if (segments.includes("")) return "tiene un segmento vacío";
  if (segments.includes(".") || segments.includes("..")) return "tiene un segmento '.' o '..'";
  if (segments.some((segment) => segment.startsWith("_"))) return "tiene un segmento que empieza por '_'";
  if (!isEnforcement(dest)) return "no es un archivo de enforcement";
  return null;
}

function lstatOrNull(file) {
  try {
    return fs.lstatSync(file);
  } catch (err) {
    if (err.code === "ENOENT" || err.code === "ENOTDIR") return null;
    throw err;
  }
}

/** Archivos bajo `dir` (relativos a la raíz); rechaza enlaces simbólicos y segmentos ocultos. */
function walkDraft(root, dir, errors) {
  const files = [];
  for (const entry of fs.readdirSync(path.join(root, dir)).sort()) {
    const rel = `${dir}/${entry}`;
    const stat = fs.lstatSync(path.join(root, rel));
    if (stat.isSymbolicLink()) errors.push(`${rel} es un enlace simbólico`);
    else if (entry.startsWith(".")) errors.push(`${rel} tiene un segmento que empieza por '.'`);
    else if (stat.isDirectory()) files.push(...walkDraft(root, rel, errors));
    else files.push(rel);
  }
  return files;
}

/** Lee y valida el draft de `name`. Devuelve `{ files: [{draft, dest}], deletions, errors }`. */
function validateDraft(root, name) {
  const result = { files: [], deletions: [], errors: [] };
  const { errors } = result;
  if (!FEATURE_NAME.test(name) || !fs.existsSync(path.join(root, "specs", name, "feature.json"))) {
    errors.push(`'${name}' no es una feature existente (specs/<name>/feature.json)`);
    return result;
  }
  const dir = draftDir(name);
  const stat = lstatOrNull(path.join(root, dir));
  if (stat === null) return result;
  if (stat.isSymbolicLink() || !stat.isDirectory()) {
    errors.push(`${dir} no es una carpeta (o es un enlace simbólico)`);
    return result;
  }
  const check = (dest, source) => {
    const reason = destinationError(dest);
    if (reason) errors.push(`${source}: el destino '${dest}' ${reason}`);
    else if (lstatOrNull(path.join(root, dest))?.isDirectory()) errors.push(`${source}: el destino '${dest}' es una carpeta`);
    else return true;
    return false;
  };
  const deletions = new Set();
  for (const file of walkDraft(root, dir, errors)) {
    if (file === `${dir}/${DELETE_LIST}`) {
      for (const line of fs.readFileSync(path.join(root, file), "utf8").split(/\r?\n/)) {
        if (line.trim() !== "" && check(line, file)) deletions.add(line);
      }
      continue;
    }
    const dest = draftDestination(name, file);
    if (dest === null) errors.push(`${file} no es un archivo de draft (${SUFFIX}) ni ${DELETE_LIST} en la raíz del draft`);
    else if (check(dest, file)) result.files.push({ draft: file, dest });
  }
  for (const { dest } of result.files) {
    if (deletions.has(dest)) errors.push(`'${dest}' está como archivo de draft y en ${DELETE_LIST}`);
  }
  result.deletions = [...deletions];
  return result;
}

function loadDraft(root, name) {
  const draft = validateDraft(root, name);
  if (draft.errors.length) throw invalid(draft.errors.join("; "));
  return draft;
}

/** Destinos pendientes, ordenados por ruta. La comparación es byte a byte. */
function pending(root, draft) {
  const out = [];
  for (const { draft: source, dest } of draft.files) {
    const target = path.join(root, dest);
    if (!fs.existsSync(target)) out.push({ dest, source, kind: "nuevo" });
    else if (!fs.readFileSync(path.join(root, source)).equals(fs.readFileSync(target))) {
      out.push({ dest, source, kind: "modificado" });
    }
  }
  for (const dest of draft.deletions) {
    if (fs.existsSync(path.join(root, dest))) out.push({ dest, kind: "borrar" });
  }
  return out.sort((a, b) => byPath(a.dest, b.dest));
}

/** Línea de Git Bash que promueve `items`. Las rutas ya están validadas: no contienen comillas. */
function promotionCommand(name, items) {
  const steps = items.map(({ dest, source, kind }) => {
    if (kind === "borrar") return `rm -- '${dest}'`;
    const folder = path.posix.dirname(dest);
    const copy = `cp -- '${source}' '${dest}'`;
    return folder === "." ? copy : `mkdir -p -- '${folder}' && ${copy}`;
  });
  steps.push(`node scripts/draft_flow.mjs check '${name}'`);
  return steps.join(" && ");
}

function nothingPending(name) {
  process.stdout.write(`[OK]    draft de ${name}: sin cambios pendientes\n`);
  return 0;
}

function check(root, name) {
  const items = pending(root, loadDraft(root, name));
  if (!items.length) return nothingPending(name);
  for (const { dest, kind } of items) process.stdout.write(`[PEND]  ${dest} (${kind})\n`);
  return 1;
}

function command(root, name) {
  const items = pending(root, loadDraft(root, name));
  if (!items.length) return nothingPending(name);
  process.stdout.write(promotionCommand(name, items) + "\n");
  return 0;
}

function add(root, name, rel) {
  const draft = loadDraft(root, name);
  const reason = destinationError(rel);
  if (reason) throw new DraftError(`'${rel}' ${reason}`);
  const source = path.join(root, rel);
  if (!fs.existsSync(source) || !fs.statSync(source).isFile()) throw new DraftError(`'${rel}' no existe como archivo`);
  if (draft.deletions.includes(rel)) throw invalid(`'${rel}' está en ${DELETE_LIST}`);
  const target = draftPathFor(name, rel);
  if (lstatOrNull(path.join(root, target))) throw new DraftError(`${target} ya existe: no se modifica`, 1);
  fs.mkdirSync(path.dirname(path.join(root, target)), { recursive: true });
  fs.copyFileSync(source, path.join(root, target), fs.constants.COPYFILE_EXCL);
  process.stdout.write(`[OK]    ${rel} -> ${target}\n`);
  return 0;
}

function git(args, cwd) {
  const res = spawnSync("git", args, { cwd, encoding: "utf8", maxBuffer: 64 * 1024 * 1024 });
  if (res.error) throw new DraftError(`no se pudo ejecutar git: ${res.error.message}`, 1);
  if (res.status !== 0) throw new DraftError(`git ${args.join(" ")} falló: ${String(res.stderr).trim()}`, 1);
  return res.stdout;
}

/** Copia `source` (archivo o enlace) a `target`, creando las carpetas. */
function copyEntry(source, target) {
  fs.mkdirSync(path.dirname(target), { recursive: true });
  if (fs.lstatSync(source).isSymbolicLink()) fs.symlinkSync(fs.readlinkSync(source), target);
  else fs.copyFileSync(source, target);
}

/** Crea en `dir` un repositorio git con un commit: el worktree con la promoción aplicada. */
function stage(root, name, dir) {
  const draft = loadDraft(root, name);
  const target = path.resolve(root, dir);
  if (relativeToRoot(target, root) !== null) throw new DraftError(`'${dir}' está dentro del repositorio`);
  if (fs.existsSync(target) && (!fs.statSync(target).isDirectory() || fs.readdirSync(target).length)) {
    throw new DraftError(`'${dir}' existe y no es una carpeta vacía`);
  }
  const listed = git(["ls-files", "-z", "--cached", "--others", "--exclude-standard"], root);
  const index = git(["ls-files", "-s", "-z"], root).split("\0").filter(Boolean);
  fs.mkdirSync(target, { recursive: true });
  for (const rel of new Set(listed.split("\0").filter(Boolean))) {
    const stat = lstatOrNull(path.join(root, rel));
    if (stat && !stat.isDirectory()) copyEntry(path.join(root, rel), path.join(target, rel));
  }
  for (const { draft: source, dest } of draft.files) copyEntry(path.join(root, source), path.join(target, dest));
  for (const dest of draft.deletions) fs.rmSync(path.join(target, dest), { force: true });

  git(["init", "-q"], target);
  git(["config", "core.autocrlf", "false"], target);
  git(["add", "-A", "-f"], target);
  // Registro de `ls-files -s`: `<modo> <sha> <etapa>\t<ruta>`.
  const tracked = new Map(index.map((record) => [record.slice(record.indexOf("\t") + 1), record.slice(0, 6)]));
  const executables = [...tracked].filter(([, mode]) => mode === "100755").map(([rel]) => rel);
  for (const { dest } of draft.files) {
    if (dest.startsWith(EXECUTABLE_DIR) && !tracked.has(dest)) executables.push(dest);
  }
  for (const rel of executables) {
    if (fs.existsSync(path.join(target, rel))) git(["update-index", "--chmod=+x", "--", rel], target);
  }
  git(
    ["-c", "user.name=harness", "-c", "user.email=harness@localhost", "-c", "commit.gpgsign=false",
      "commit", "-q", "--no-verify", "-m", `stage de ${name}`],
    target
  );
  process.stdout.write(`[OK]    raíz de verificación de ${name}: ${target}\n`);
  return 0;
}

const SUBCOMMANDS = { check: [check, 1], command: [command, 1], add: [add, 2], stage: [stage, 2] };

export function main(argv, root = process.cwd()) {
  const [sub, ...args] = argv;
  try {
    if (!Object.hasOwn(SUBCOMMANDS, sub ?? "") || args.length !== SUBCOMMANDS[sub][1]) throw new DraftError(USAGE);
    return SUBCOMMANDS[sub][0](root, ...args);
  } catch (err) {
    process.stderr.write(`[harness] ${err.message}\n`);
    return err.code === 2 ? 2 : 1;
  }
}

if (process.argv[1] && import.meta.url === pathToFileURL(path.resolve(process.argv[1])).href) {
  process.exitCode = main(process.argv.slice(2));
}
