// Draft de los archivos de enforcement: lo valida, genera la línea de promoción y arma la raíz de verificación.
//
// Uso (desde la raíz del repositorio):
//   node scripts/draft_flow.mjs check   <name>          0 sin pendientes · 1 pendientes · 2 draft no válido
//   node scripts/draft_flow.mjs command <name>          0 (línea de Git Bash o «sin cambios pendientes») · 1 sin revisión aprobada, con marcadores o desfasado · 2
//   node scripts/draft_flow.mjs add     <name> <ruta>   0 copiado · 1 ya existe · 2 ruta no válida
//   node scripts/draft_flow.mjs stage   <name> <dir>    0 raíz creada · 2 <dir> no válido · 1 fallo de git
//   node scripts/draft_flow.mjs stale   <name>          0 al día con origin/main · 1 desfasado · 2 merge en curso, draft no válido o sin origin/main
//   node scripts/draft_flow.mjs park    <name>          0 apartado · 1 draft no pendiente o con cambios sin commitear · 2 merge en curso o draft no válido
//   node scripts/draft_flow.mjs rebase  <name> <commit> 0 rebasado · 1 con conflictos, o el draft ya existe · 2 merge en curso o <commit> no válido
//   node scripts/draft_flow.mjs merge-stage   <name> <dir>   0 raíz del merge creada (o [OK] sin conflictos de enforcement) · 1 draft del merge incompleto o fallo de git · 2 sin merge, draft o <dir> no válidos
//   node scripts/draft_flow.mjs merge-command <name>    0 línea de promoción del merge (o [OK] sin conflictos de enforcement) · 1 draft del merge incompleto o sin revisión aprobada · 2 sin merge o draft no válido
//   node scripts/draft_flow.mjs merge-check   <name>    0 archivos de enforcement en conflicto promovidos · 1 pendientes · 2 sin merge o draft no válido
//   node scripts/draft_flow.mjs merge-prune   <name>    0 borrado o nada que borrar · 1 draft sin promover en el merge o fallo de git · 2 sin merge o draft no válido
//
// Ningún subcomando escribe en un destino: la promoción la ejecuta el humano (docs/enforcement.md,
// «Draft de enforcement»). `add`, `park`, `rebase` y `merge-prune` solo escriben en `specs/<name>/draft/`.
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { createHash } from "node:crypto";
import { spawnSync } from "node:child_process";
import { pathToFileURL } from "node:url";
import {
  conflictedFiles, draftPathFor, hasConflictMarker, hasReportRow, isEnforcement, mergeInProgress, relativeToRoot,
  reviewVerdict,
} from "./harness_common.mjs";

export { draftPathFor };

const SUFFIX = ".draft";
const DELETE_LIST = "borrar.txt";
const DEST_CHARS = /^[A-Za-z0-9._/-]+$/;
const FEATURE_NAME = /^[a-z0-9-]+$/;
const EXECUTABLE_DIR = "githooks/";
const USAGE =
  "uso: node scripts/draft_flow.mjs check <name> | command <name> | add <name> <ruta> | stage <name> <dir> | " +
  "stale <name> | park <name> | rebase <name> <commit> | " +
  "merge-stage <name> <dir> | merge-command <name> | merge-check <name> | merge-prune <name>";
const UPSTREAM = "refs/remotes/origin/main";
const COMMIT_HASH = /^[0-9a-f]{7,64}$/i;

class DraftError extends Error {
  constructor(message, code = 2) {
    super(message);
    this.code = code;
  }
}

const invalid = (reason) => new DraftError(`draft no válido: ${reason}`);
const draftDir = (name) => `specs/${name}/draft`;
const byPath = (a, b) => (a < b ? -1 : a > b ? 1 : 0);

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

const unapproved = (reason) => new DraftError(`promoción sin revisión aprobada: ${reason}`, 1);

/** Valor de la línea `**Draft:**` de un informe del reviewer, o null si no la tiene. */
function reviewedDraft(report) {
  const label = "**Draft:**";
  const line = String(report).split(/\r?\n/).find((l) => l.startsWith(label));
  return line === undefined ? null : line.slice(label.length).trim();
}

/** Motivo por el que el informe `rel` no aprueba el draft de id `current`, o null si lo aprueba. */
function reportProblem(root, rel, current) {
  const report = readOrEmpty(path.join(root, rel));
  if (reviewVerdict(report) !== "APPROVED") return `${rel} no dice **Veredicto:** APPROVED`;
  const reviewed = reviewedDraft(report);
  if (reviewed === null) return `${rel} no tiene la línea **Draft:**`;
  if (reviewed !== current) return `el draft cambió desde la revisión (revisado ${reviewed}, actual ${current})`;
  return null;
}

/** Motivo por el que el draft de `name` no está aprobado por el reviewer, o null si lo está. */
function approvalProblem(root, name) {
  const dir = draftDir(name);
  const dirty = git(["--no-optional-locks", "status", "--porcelain=v1", "--untracked-files=all", "--", dir], root);
  if (dirty.trim() !== "") return "el draft tiene cambios sin commitear";
  const current = git(["rev-parse", "--verify", `HEAD:${dir}`], root).trim();
  return reportProblem(root, `specs/${name}/process_reviewer.md`, current);
}

/** Id del objeto `<rev>:<file>`, o null si no existe en `rev`. */
function objectId(root, rev, file) {
  const res = gitStatus(["rev-parse", "-q", "--verify", `${rev}:${file}`], root);
  if (res.status === 0) return res.stdout;
  if (res.status === 1) return null;
  throw new DraftError(`git rev-parse ${rev}:${file} falló: ${res.stderr}`, 1);
}

function hasUpstream(root) {
  return gitStatus(["rev-parse", "-q", "--verify", UPSTREAM], root).status === 0;
}

/**
 * Destinos pendientes desfasados: los que origin/main cambió desde el punto en que se separó la rama
 * y cuya versión de origin/main no es la de HEAD (que un archivo no exista cuenta como un valor más).
 */
function staleItems(root, items) {
  const res = gitStatus(["merge-base", "HEAD", UPSTREAM], root);
  if (res.status !== 0) throw new DraftError(`no hay un antecesor común de HEAD y ${UPSTREAM}`);
  return items.filter(({ dest }) => {
    const upstream = objectId(root, UPSTREAM, dest);
    return upstream !== objectId(root, res.stdout, dest) && upstream !== objectId(root, "HEAD", dest);
  });
}

function command(root, name) {
  const items = pending(root, loadDraft(root, name));
  if (!items.length) return nothingPending(name);
  const problem = approvalProblem(root, name);
  if (problem) throw unapproved(problem);
  const marked = items.filter(({ source }) => source && hasConflictMarker(readOrEmpty(path.join(root, source))));
  if (marked.length) {
    throw new DraftError(`draft con marcadores de conflicto: ${marked.map(({ source }) => source).join(", ")}`, 1);
  }
  // Una raíz de `stage` o un proyecto sin remoto no tienen origin/main: se avisa y se sigue.
  if (!hasUpstream(root)) {
    process.stderr.write(`[harness] aviso: no existe ${UPSTREAM}: no se comprueba si el draft está desfasado\n`);
  } else {
    const behind = staleItems(root, items);
    if (behind.length) {
      const dests = behind.map(({ dest }) => dest).join(", ");
      throw new DraftError(`draft desfasado respecto de origin/main: ${dests}`, 1);
    }
  }
  process.stdout.write(promotionCommand(name, items) + "\n");
  return 0;
}

function requireNoMerge(root) {
  if (mergeInProgress(root)) throw new DraftError("hay un merge en curso");
}

function stale(root, name) {
  requireNoMerge(root);
  const draft = loadDraft(root, name);
  if (!hasUpstream(root)) throw new DraftError(`no existe ${UPSTREAM}`);
  const behind = staleItems(root, pending(root, draft));
  if (!behind.length) {
    process.stdout.write(`[OK]    draft de ${name}: al día con origin/main\n`);
    return 0;
  }
  for (const { dest, kind } of behind) process.stdout.write(`[PEND]  ${dest} (${kind}; cambió en origin/main)\n`);
  return 1;
}

/** Quita del árbol el draft pendiente y commiteado: queda en HEAD, el commit de apartado. */
function park(root, name) {
  requireNoMerge(root);
  const items = pending(root, loadDraft(root, name));
  if (!items.length) throw new DraftError(`el draft de ${name} no está pendiente: no se aparta`, 1);
  const dir = draftDir(name);
  const dirty = git(
    ["--no-optional-locks", "status", "--porcelain=v1", "--untracked-files=all", "--ignored", "--", dir],
    root
  );
  if (dirty.trim() !== "") throw new DraftError("el draft tiene cambios sin commitear: no se aparta", 1);
  const head = git(["rev-parse", "--verify", "HEAD"], root).trim();
  fs.rmSync(path.join(root, dir), { recursive: true });
  process.stdout.write(`[OK]    draft de ${name} apartado en ${head}\n`);
  return 0;
}

/** Bytes del blob `id`. */
function blobBytes(root, id) {
  const res = spawnSync("git", ["cat-file", "blob", id], { cwd: root, maxBuffer: 64 * 1024 * 1024 });
  if (res.error || res.status !== 0) throw new DraftError(`git cat-file blob ${id} falló`, 1);
  return res.stdout;
}

/**
 * Fusión de tres vías de la propuesta del draft y lo de origin/main sobre la base (buffers).
 * Devuelve `{ content, conflicted }`; con `conflicted`, `content` lleva los marcadores.
 */
function mergeThree(draft, base, upstream) {
  const folder = fs.mkdtempSync(path.join(os.tmpdir(), "harness-rebase-"));
  try {
    const files = [["draft", draft], ["base", base], ["upstream", upstream]].map(([label, content]) => {
      const file = path.join(folder, label);
      fs.writeFileSync(file, content);
      return file;
    });
    const res = spawnSync(
      "git",
      ["-c", "merge.conflictStyle=merge", "merge-file", "-p", "-L", "draft", "-L", "base", "-L", "origin/main", ...files],
      { cwd: folder, maxBuffer: 64 * 1024 * 1024 }
    );
    // El código es el número de conflictos (hasta 127); cualquier otro es un fallo.
    if (res.error || res.status === null || res.status < 0 || res.status > 127) {
      throw new DraftError(`git merge-file falló: ${res.error?.message ?? String(res.stderr).trim()}`, 1);
    }
    return { content: res.stdout, conflicted: res.status > 0 };
  } finally {
    fs.rmSync(folder, { recursive: true, force: true });
  }
}

/** Qué hace `rebase` con un archivo de draft: `{ content, tag, note }` (`content` null: no se restaura). */
function rebaseFile(root, { commit, file, id, dest }) {
  const base = objectId(root, commit, dest);
  const upstream = objectId(root, "HEAD", dest);
  const restore = () => blobBytes(root, id);
  if (upstream === base) return { content: restore(), tag: "OK", note: "sin cambios" };
  if (id === base) return { content: null, tag: "OK", note: "ya promovido: no se restaura" };
  const same = { content: null, tag: "OK", note: "igual en origin/main: no se restaura" };
  if (id === upstream) return same;
  if (upstream === null) return { content: restore(), tag: "PEND", note: "conflicto: origin/main lo borró" };
  const theirs = blobBytes(root, upstream);
  const merged = mergeThree(restore(), base === null ? Buffer.alloc(0) : blobBytes(root, base), theirs);
  if (merged.conflicted) {
    return { content: merged.content, tag: "PEND", note: `conflicto: marcadores en ${file}` };
  }
  if (merged.content.equals(theirs)) return same;
  return { content: merged.content, tag: "OK", note: "rebasado" };
}

/** Vuelve a crear el draft apartado en `commit`, rebasado sobre HEAD. Calcula todo antes de escribir. */
function rebase(root, name, commit) {
  if (!FEATURE_NAME.test(name) || !fs.existsSync(path.join(root, "specs", name, "feature.json"))) {
    throw invalid(`'${name}' no es una feature existente (specs/<name>/feature.json)`);
  }
  requireNoMerge(root);
  const dir = draftDir(name);
  const notFound = () => new DraftError(`'${commit}' no es un antecesor de HEAD con ${dir}/`);
  if (!COMMIT_HASH.test(commit)) throw notFound();
  const resolved = gitStatus(["rev-parse", "-q", "--verify", `${commit}^{commit}`], root);
  if (resolved.status !== 0) throw notFound();
  const parked = resolved.stdout;
  if (gitStatus(["merge-base", "--is-ancestor", parked, "HEAD"], root).status !== 0) throw notFound();
  // Registro de `ls-tree`: `<modo> <tipo> <sha>\t<ruta>`.
  const records = git(["ls-tree", "-r", "-z", "--full-tree", parked, "--", `${dir}/`], root).split("\0").filter(Boolean);
  if (!records.length) throw notFound();
  if (lstatOrNull(path.join(root, dir))) throw new DraftError(`${dir} ya existe: no se modifica`, 1);

  const writes = []; // `[ruta, contenido]`
  const report = []; // `{ dest, tag, note }`
  const deleteList = `${dir}/${DELETE_LIST}`;
  for (const record of records) {
    const file = record.slice(record.indexOf("\t") + 1);
    const [mode, , id] = record.slice(0, record.indexOf("\t")).split(" ");
    if (mode === "120000") throw invalid(`${file} es un enlace simbólico`);
    if (file === deleteList) {
      const original = blobBytes(root, id);
      const lines = original.toString("utf8").split(/\r?\n/).filter((line) => line.trim() !== "");
      const keep = [];
      for (const dest of lines) {
        const reason = destinationError(dest);
        if (reason) throw invalid(`${file}: el destino '${dest}' ${reason}`);
        const base = objectId(root, parked, dest);
        const upstream = objectId(root, "HEAD", dest);
        if (upstream !== base && upstream === null) {
          report.push({ dest, tag: "OK", note: "borrado también en origin/main: no se restaura" });
          continue;
        }
        keep.push(dest);
        if (upstream === base) report.push({ dest, tag: "OK", note: "borrar: sin cambios" });
        else report.push({ dest, tag: "PEND", note: "conflicto: el draft lo borra y origin/main lo cambió" });
      }
      if (keep.length) writes.push([file, keep.length === lines.length ? original : keep.join("\n") + "\n"]);
      continue;
    }
    const dest = draftDestination(name, file);
    if (dest === null) throw invalid(`${file} no es un archivo de draft (${SUFFIX}) ni ${DELETE_LIST} en la raíz del draft`);
    const reason = destinationError(dest);
    if (reason) throw invalid(`${file}: el destino '${dest}' ${reason}`);
    const { content, tag, note } = rebaseFile(root, { commit: parked, file, id, dest });
    if (content !== null) writes.push([file, content]);
    report.push({ dest, tag, note });
  }

  for (const [file, content] of writes) {
    fs.mkdirSync(path.dirname(path.join(root, file)), { recursive: true });
    fs.writeFileSync(path.join(root, file), content, { flag: "wx" });
  }
  report.sort((a, b) => byPath(a.dest, b.dest));
  for (const { dest, tag, note } of report) {
    process.stdout.write(`${tag === "OK" ? "[OK]    " : "[PEND]  "}${dest} (${note})\n`);
  }
  return report.some(({ tag }) => tag === "PEND") ? 1 : 0;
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

/** Ruta absoluta de `dir`, que tiene que estar fuera del repositorio y no existir o ser una carpeta vacía. */
function emptyTarget(root, dir) {
  const target = path.resolve(root, dir);
  if (relativeToRoot(target, root) !== null) throw new DraftError(`'${dir}' está dentro del repositorio`);
  if (fs.existsSync(target) && (!fs.statSync(target).isDirectory() || fs.readdirSync(target).length)) {
    throw new DraftError(`'${dir}' existe y no es una carpeta vacía`);
  }
  return target;
}

/** Crea en `dir` un repositorio git con un commit: el worktree con `files` y `deletions` aplicados y sin `omit`. */
function buildRoot(root, name, dir, { files, deletions = [], omit = [] }) {
  const target = emptyTarget(root, dir);
  const listed = git(["ls-files", "-z", "--cached", "--others", "--exclude-standard"], root);
  const index = git(["ls-files", "-s", "-z"], root).split("\0").filter(Boolean);
  fs.mkdirSync(target, { recursive: true });
  for (const rel of new Set(listed.split("\0").filter(Boolean))) {
    const stat = lstatOrNull(path.join(root, rel));
    if (stat && !stat.isDirectory()) copyEntry(path.join(root, rel), path.join(target, rel));
  }
  for (const { file, dest } of files) copyEntry(path.join(root, file), path.join(target, dest));
  for (const dest of deletions) fs.rmSync(path.join(target, dest), { force: true });
  for (const file of omit) {
    fs.rmSync(path.join(target, file), { force: true });
    pruneEmptyFolders(target, path.posix.dirname(file), draftDir(name));
  }

  git(["init", "-q"], target);
  git(["config", "core.autocrlf", "false"], target);
  git(["add", "-A", "-f"], target);
  // Registro de `ls-files -s`: `<modo> <sha> <etapa>\t<ruta>`.
  const tracked = new Map(index.map((record) => [record.slice(record.indexOf("\t") + 1), record.slice(0, 6)]));
  const executables = [...tracked].filter(([, mode]) => mode === "100755").map(([rel]) => rel);
  for (const { dest } of files) {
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
  return target;
}

function stage(root, name, dir) {
  const draft = loadDraft(root, name);
  const files = draft.files.map(({ draft: file, dest }) => ({ file, dest }));
  const target = buildRoot(root, name, dir, { files, deletions: draft.deletions });
  process.stdout.write(`[OK]    raíz de verificación de ${name}: ${target}\n`);
  return 0;
}

/** E: archivos en conflicto que son de enforcement, ordenados. Código 2 sin merge en curso. */
function mergeEnforcementConflicts(root) {
  if (!mergeInProgress(root)) throw new DraftError("no hay un merge en curso");
  return conflictedFiles(root).filter(isEnforcement).sort(byPath);
}

/** Línea de Git Bash que promueve los drafts de `conflicts` dentro de un merge y los borra. */
function mergePromotionCommand(root, name, conflicts) {
  const sources = conflicts.map((rel) => draftPathFor(name, rel));
  const steps = [];
  conflicts.forEach((dest, i) => {
    const folder = path.posix.dirname(dest);
    const copy = `cp -- '${sources[i]}' '${dest}'`;
    steps.push(folder === "." ? copy : `mkdir -p -- '${folder}' && ${copy}`);
  });
  const all = walkDraft(root, draftDir(name), []);
  const onlyThese = all.length === sources.length && sources.every((s) => all.includes(s));
  if (onlyThese) steps.push(`rm -r -- '${draftDir(name)}'`);
  else for (const source of sources) steps.push(`rm -- '${source}'`);
  steps.push(`node scripts/draft_flow.mjs merge-check '${name}'`);
  return steps.join(" && ");
}

/** Id de los archivos de enforcement de un merge: depende de cada destino y de sus bytes. */
function mergeDraftId(root, items) {
  const sha256 = (data) => createHash("sha256").update(data).digest("hex");
  return sha256(items.map(({ dest, file }) => `${sha256(fs.readFileSync(path.join(root, file)))}  ${dest}\n`).join(""));
}

/** Drafts `{ dest, file }` de `conflicts`; DraftError 1 si alguno falta, no tiene fila o tiene marcadores. */
function mergeDrafts(root, name, conflicts) {
  const report = readOrEmpty(path.join(root, "specs", name, "process_merger.md"));
  const items = conflicts.map((dest) => ({ dest, file: draftPathFor(name, dest) }));
  const problems = [];
  for (const { dest, file } of items) {
    const exists = lstatOrNull(path.join(root, file)) !== null;
    if (!exists) problems.push(`falta el draft de ${dest}: ${file}`);
    if (!hasReportRow(report, dest)) problems.push(`${dest}: sin fila en process_merger.md`);
    if (exists && hasConflictMarker(readOrEmpty(path.join(root, file)))) {
      problems.push(`${dest}: marcadores de conflicto en ${file}`);
    }
  }
  if (problems.length) throw new DraftError(problems.join("\n[harness] "), 1);
  return items;
}

function noEnforcementConflicts(name) {
  process.stdout.write(`[OK]    merge de ${name}: sin archivos de enforcement en conflicto\n`);
  return 0;
}

/** Crea en `dir` la raíz del merge: el árbol del merge con los drafts de E en su destino. */
function mergeStage(root, name, dir) {
  const conflicts = mergeEnforcementConflicts(root);
  loadDraft(root, name);
  emptyTarget(root, dir);
  if (!conflicts.length) return noEnforcementConflicts(name);
  const items = mergeDrafts(root, name, conflicts);
  const id = mergeDraftId(root, items);
  const target = buildRoot(root, name, dir, { files: items, omit: items.map(({ file }) => file) });
  process.stdout.write(`[OK]    raíz del merge de ${name}: ${target}\n`);
  process.stdout.write(`[OK]    id del draft del merge: ${id}\n`);
  return 0;
}

function mergeCommand(root, name) {
  const conflicts = mergeEnforcementConflicts(root);
  loadDraft(root, name);
  if (!conflicts.length) return noEnforcementConflicts(name);
  const id = mergeDraftId(root, mergeDrafts(root, name, conflicts));
  const problem = reportProblem(root, `specs/${name}/process_reviewer_merge.md`, id);
  if (problem) throw unapproved(problem);
  process.stdout.write(mergePromotionCommand(root, name, conflicts) + "\n");
  return 0;
}

function readOrEmpty(file) {
  try {
    return fs.readFileSync(file, "utf8");
  } catch {
    return "";
  }
}

function mergeCheck(root, name) {
  const conflicts = mergeEnforcementConflicts(root);
  loadDraft(root, name);
  const report = readOrEmpty(path.join(root, "specs", name, "process_merger.md"));
  let pendingCount = 0;
  for (const rel of conflicts) {
    const reasons = [];
    if (lstatOrNull(path.join(root, draftPathFor(name, rel)))) reasons.push("draft sin promover");
    if (!hasReportRow(report, rel)) reasons.push("sin fila en process_merger.md");
    if (hasConflictMarker(readOrEmpty(path.join(root, rel)))) reasons.push("marcadores de conflicto");
    for (const reason of reasons) process.stdout.write(`[PEND]  ${rel} (${reason})\n`);
    pendingCount += reasons.length;
  }
  if (pendingCount) return 1;
  if (conflicts.length) {
    const rel = `specs/${name}/process_reviewer_merge.md`;
    const promoted = mergeDraftId(root, conflicts.map((dest) => ({ dest, file: dest })));
    if (reportProblem(root, rel, promoted)) {
      process.stdout.write(`[PEND]  ${rel} (lo promovido no es el draft aprobado)\n`);
      return 1;
    }
  }
  process.stdout.write(`[OK]    merge de ${name}: archivos de enforcement en conflicto promovidos\n`);
  return 0;
}

/** Ejecuta git en `cwd`; devuelve { status, stdout }. Un fallo de ejecución es un DraftError de código 1. */
function gitStatus(args, cwd) {
  const res = spawnSync("git", args, { cwd, encoding: "utf8", maxBuffer: 64 * 1024 * 1024 });
  if (res.error) throw new DraftError(`no se pudo ejecutar git: ${res.error.message}`, 1);
  return { status: res.status, stdout: String(res.stdout).trim(), stderr: String(res.stderr).trim() };
}

/** Id del blob de `dest` en HEAD, o null si no existe en HEAD. */
function headBlobId(root, dest) {
  const res = gitStatus(["rev-parse", "-q", "--verify", `HEAD:${dest}`], root);
  if (res.status === 0) return res.stdout;
  if (res.status === 1) return null;
  throw new DraftError(`git rev-parse HEAD:${dest} falló: ${res.stderr}`, 1);
}

function sameBytes(root, source, dest) {
  const target = path.join(root, dest);
  return fs.existsSync(target) && fs.readFileSync(path.join(root, source)).equals(fs.readFileSync(target));
}

/** ¿`source` es el destino de `dest` en HEAD (aplicando los atributos de `dest`)? */
function promotedInHead(root, source, dest) {
  const head = headBlobId(root, dest);
  if (head === null) return false;
  const res = gitStatus(["hash-object", `--path=${dest}`, "--", source], root);
  if (res.status !== 0) throw new DraftError(`git hash-object ${source} falló: ${res.stderr}`, 1);
  return res.stdout === head;
}

/** Borra las carpetas vacías desde `folder` hasta `stop` (incluida). */
function pruneEmptyFolders(root, folder, stop) {
  let current = folder;
  for (;;) {
    const abs = path.join(root, current);
    if (!fs.existsSync(abs) || fs.readdirSync(abs).length) return;
    fs.rmdirSync(abs);
    if (current === stop) return;
    current = path.posix.dirname(current);
  }
}

/** Borra el draft propio que el merge dejó desfasado. Solo escribe bajo specs/<name>/draft/. */
function mergePrune(root, name) {
  const conflicts = new Set(mergeEnforcementConflicts(root));
  const draft = loadDraft(root, name);
  const stale = [];
  const unpromoted = [];
  const staleLines = [];
  const deleteList = `${draftDir(name)}/${DELETE_LIST}`;
  for (const { draft: source, dest } of draft.files) {
    if (conflicts.has(dest) || sameBytes(root, source, dest)) continue;
    if (promotedInHead(root, source, dest)) stale.push({ dest, source });
    else unpromoted.push({ dest, source });
  }
  for (const dest of draft.deletions) {
    if (conflicts.has(dest) || !fs.existsSync(path.join(root, dest))) continue;
    if (headBlobId(root, dest) !== null) unpromoted.push({ dest, source: deleteList });
    else staleLines.push(dest);
  }
  if (unpromoted.length) {
    unpromoted.sort((a, b) => byPath(a.dest, b.dest));
    const lines = unpromoted.map(({ dest, source }) => `draft sin promover en el merge: ${dest} (${source})`);
    throw new DraftError(lines.join("\n[harness] "), 1);
  }
  if (!stale.length && !staleLines.length) {
    process.stdout.write(`[OK]    merge de ${name}: sin drafts propios desfasados\n`);
    return 0;
  }
  const out = [];
  for (const { dest, source } of stale) {
    fs.rmSync(path.join(root, source));
    pruneEmptyFolders(root, path.posix.dirname(source), draftDir(name));
    out.push({ dest, text: `[OK]    draft desfasado: ${dest} (${source})` });
  }
  if (staleLines.length) {
    const file = path.join(root, deleteList);
    const keep = fs.readFileSync(file, "utf8").split(/\r?\n/).filter((line) => line.trim() !== "" && !staleLines.includes(line));
    if (keep.length) fs.writeFileSync(file, keep.join("\n") + "\n");
    else fs.rmSync(file);
    pruneEmptyFolders(root, draftDir(name), draftDir(name));
    for (const dest of staleLines) out.push({ dest, text: `[OK]    borrado desfasado: ${dest} (${deleteList})` });
  }
  out.sort((a, b) => byPath(a.dest, b.dest));
  for (const { text } of out) process.stdout.write(text + "\n");
  return 0;
}

const SUBCOMMANDS = {
  check: [check, 1], command: [command, 1], add: [add, 2], stage: [stage, 2],
  stale: [stale, 1], park: [park, 1], rebase: [rebase, 2],
  "merge-stage": [mergeStage, 2],
  "merge-command": [mergeCommand, 1], "merge-check": [mergeCheck, 1], "merge-prune": [mergePrune, 1],
};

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
