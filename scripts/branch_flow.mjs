// Flujo de ramas y PR: nombre de rama <id>_<slug>, comprobación de solo lectura y título y cuerpo del PR.
//
// Uso:
//   node scripts/branch_flow.mjs name <name>
//   node scripts/branch_flow.mjs check <name> [--root <dir>]
//   node scripts/branch_flow.mjs pr-title <name> [--root <dir>]
//   node scripts/branch_flow.mjs pr-body <name> [--root <dir>]
//
// No escribe en el repositorio ni contacta con el remoto: el comando de git lo ejecuta quien llama.
// El pre-commit y la CI aplican la regla de rama (branchRuleErrors) a través de harness_gate.mjs.
import fs from "node:fs";
import path from "node:path";
import { spawnSync } from "node:child_process";
import { fileURLToPath } from "node:url";
import { NAME_RE, nameErrors } from "./issue_import.mjs";

const MAIN_REF = "refs/remotes/origin/main";
const OPERATION_MARKERS = [
  ["MERGE_HEAD", "merge"],
  ["CHERRY_PICK_HEAD", "cherry-pick"],
  ["REVERT_HEAD", "revert"],
  ["rebase-merge", "rebase"],
  ["rebase-apply", "rebase"],
];
const STOP_MSG = "el leader no crea ni cambia de rama: pregunta al humano qué hacer.";
const USAGE = "uso: branch_flow.mjs name <name> | check <name> | pr-title <name> | pr-body <name> [--root <dir>]";

/** Rechazo de branch_flow (motivos para stderr). */
export class BranchFlowError extends Error {}

// git sin shell. Un código de salida fuera de `ok` es un fallo imprevisto (fail-closed).
function git(root, args, { ok = [0], input } = {}) {
  const res = spawnSync("git", args, { cwd: root, encoding: "utf8", input, maxBuffer: 64 * 1024 * 1024 });
  if (res.error) throw new Error(`no se pudo ejecutar git: ${res.error.message}`);
  if (!ok.includes(res.status)) {
    throw new Error(`git ${args.join(" ")} salió con código ${res.status}: ${(res.stderr || "").trim()}`);
  }
  return { status: res.status, stdout: res.stdout };
}

const lines = (text) => text.split("\n").filter(Boolean);
const refExists = (root, ref) => git(root, ["show-ref", "--verify", "--quiet", ref], { ok: [0, 1] }).status === 0;
const objectExists = (root, spec) => git(root, ["cat-file", "-e", spec], { ok: [0, 1, 128] }).status === 0;

/** "<id>_<slug>" a partir de un name con la forma NAME_RE. */
export function branchName(name) {
  const m = typeof name === "string" ? NAME_RE.exec(name) : null;
  if (!m) {
    throw new BranchFlowError(`nombre de feature inválido ${JSON.stringify(name ?? "")}: se espera <prefijo>-<slug>`);
  }
  return `${m[1]}_${m[2]}`;
}

/** Motivos por los que `branch` (string, o null con HEAD desacoplado) no puede llevar
 *  los cambios de las carpetas `features` de specs/. [] si puede. Sin git ni disco. */
export function branchRuleErrors(branch, features) {
  const names = [...new Set(features)].sort();
  if (names.length === 0) return [];
  if (names.length > 1) {
    return [`el cambio toca varias carpetas de specs/ (${names.join(", ")}): cada rama trabaja una sola feature`];
  }
  const [name] = names;
  let expected;
  try {
    expected = branchName(name);
  } catch (err) {
    if (err instanceof BranchFlowError) return [`specs/${name}/: ${err.message}`];
    throw err;
  }
  if (branch === null) {
    return [`HEAD desacoplado: los cambios de specs/${name}/ van en la rama '${expected}'`];
  }
  if (branch !== expected) {
    return [`la rama '${branch}' no es la de la feature '${name}': sus cambios van en la rama '${expected}'`];
  }
  return [];
}

/** Primer feature.json encontrado: disco, rama local, rama remota u origin/main. { text, source } o null. */
export function readFeature(root, name, branch) {
  const file = `specs/${name}/feature.json`;
  const disk = path.join(root, file);
  if (fs.existsSync(disk)) return { text: fs.readFileSync(disk, "utf8"), source: file };
  for (const ref of [`refs/heads/${branch}`, `refs/remotes/origin/${branch}`, MAIN_REF]) {
    if (!objectExists(root, `${ref}:${file}`)) continue;
    return { text: git(root, ["cat-file", "blob", `${ref}:${file}`]).stdout, source: `${ref}:${file}` };
  }
  return null;
}

// Objeto del feature.json, o BranchFlowError si no es un objeto JSON con ese `name`.
function parseFeature(text, name, source) {
  let data;
  try {
    data = JSON.parse(text);
  } catch (err) {
    throw new BranchFlowError(`${source}: JSON inválido (${err.message.replace(/\s+/g, " ")})`);
  }
  if (data === null || typeof data !== "object" || Array.isArray(data)) {
    throw new BranchFlowError(`${source}: debe ser un objeto JSON`);
  }
  if (data.name !== name) {
    throw new BranchFlowError(`${source}: 'name' (${JSON.stringify(data.name ?? "")}) no es '${name}'`);
  }
  return data;
}

/** Motivos por los que `ref` no parte de origin/main (condiciones a, b, c). [] si parte. */
export function startsFromMain(root, ref, name, branch) {
  // (a) historia común
  if (git(root, ["merge-base", MAIN_REF, ref], { ok: [0, 1] }).status !== 0) {
    return [`${ref} no comparte historia con origin/main`];
  }
  const reasons = [];
  // (b) commits propios que también están en otras ramas
  const excluded = new Set([`refs/heads/${branch}`, `refs/remotes/origin/${branch}`, "refs/remotes/origin/HEAD"]);
  const own = lines(git(root, ["rev-list", `${MAIN_REF}..${ref}`]).stdout);
  const others = lines(git(root, ["for-each-ref", "--format=%(refname)", "refs/heads", "refs/remotes"]).stdout)
    .filter((r) => !excluded.has(r));
  const revs = [ref, `^${MAIN_REF}`, ...others.map((r) => `^${r}`)];
  const exclusive = new Set(lines(git(root, ["rev-list", "--stdin"], { input: revs.join("\n") + "\n" }).stdout));
  const shared = own.filter((c) => !exclusive.has(c));
  if (shared.length > 0) {
    const holders = lines(
      git(root, ["for-each-ref", "--format=%(refname)", `--contains=${shared[0]}`, "refs/heads", "refs/remotes"]).stdout
    ).filter((r) => !excluded.has(r));
    reasons.push(`${shared.length} commits de ${ref} están también en otras ramas (${holders.slice(0, 3).join(", ")})`);
  }
  // (c) altas de otras features
  const added = git(root, [
    "log", "--no-renames", "--diff-filter=A", "--name-only", "--format=", "-z", `${MAIN_REF}..${ref}`, "--", "specs",
  ]).stdout.split(/[\0\n]+/);
  const foreign = new Set();
  for (const file of added) {
    const m = /^specs\/([^/]+)\/feature\.json$/.exec(file);
    if (m && m[1] !== name) foreign.add(m[1]);
  }
  if (foreign.size > 0) {
    reasons.push(`${ref} da de alta features que no están en origin/main: ${[...foreign].sort().join(", ")}`);
  }
  return reasons;
}

// Rutas con cambios en el árbol; en renombrados y copias cuentan origen y destino.
function treeChanges(root) {
  const fields = git(root, ["--no-optional-locks", "status", "--porcelain=v1", "-z", "--untracked-files=all"])
    .stdout.split("\0");
  const paths = [];
  for (let i = 0; i < fields.length; i++) {
    if (!fields[i]) continue;
    paths.push(fields[i].slice(3));
    if (/[RC]/.test(fields[i].slice(0, 2))) paths.push(fields[++i]);
  }
  return paths;
}

function operationsInProgress(root) {
  const found = new Set();
  for (const [marker, label] of OPERATION_MARKERS) {
    const file = git(root, ["rev-parse", "--git-path", marker]).stdout.replace(/\r?\n$/, "");
    if (fs.existsSync(path.resolve(root, file))) found.add(label);
  }
  return [...found];
}

function normalizePath(p) {
  let out;
  try {
    out = fs.realpathSync.native(p);
  } catch {
    out = path.resolve(p);
  }
  return process.platform === "win32" ? out.toLowerCase() : out;
}

// Ruta de otro worktree que tiene `branch`, o null.
function otherWorktree(root, branch) {
  let current = null;
  for (const line of git(root, ["worktree", "list", "--porcelain"]).stdout.split(/\r?\n/)) {
    if (line.startsWith("worktree ")) current = line.slice("worktree ".length);
    else if (line === `branch refs/heads/${branch}` && normalizePath(current) !== normalizePath(root)) return current;
  }
  return null;
}

// Raíz del work tree que contiene `dir`.
function repoRoot(dir) {
  const missing = `no hay un repositorio git (work tree) en ${dir}`;
  if (!fs.existsSync(dir) || !fs.statSync(dir).isDirectory()) throw new BranchFlowError(missing);
  const res = git(dir, ["rev-parse", "--show-toplevel"], { ok: [0, 128] });
  if (res.status !== 0) throw new BranchFlowError(missing);
  return path.resolve(res.stdout.replace(/\r?\n$/, ""));
}

// Valida el repositorio y la feature; devuelve la raíz.
function checkPreconditions(dir, name, branch) {
  const root = repoRoot(dir);
  if (!refExists(root, MAIN_REF)) {
    throw new BranchFlowError(`no existe ${MAIN_REF}: ejecuta \`git fetch origin\``);
  }
  const found = readFeature(root, name, branch);
  if (found === null) {
    throw new BranchFlowError(`la feature '${name}' no existe: no hay specs/${name}/feature.json en disco, en la rama ni en origin/main`);
  }
  const data = parseFeature(found.text, name, found.source);
  const errors = nameErrors(name, data.issue);
  if (errors.length > 0) {
    throw new BranchFlowError(errors.map((e) => `${found.source}: 'name' (${name}) ${e}`).join("\n"));
  }
  return root;
}

/** { ok: true, action, branch, command } | { ok: false, reasons: string[] }. Solo lectura. */
export function checkBranch(dir, name) {
  let branch;
  let root;
  try {
    branch = branchName(name);
    root = checkPreconditions(dir, name, branch);
  } catch (err) {
    if (err instanceof BranchFlowError) return { ok: false, reasons: err.message.split("\n") };
    throw err;
  }
  const done = (reasons, action, command) =>
    reasons.length > 0 ? { ok: false, reasons } : { ok: true, action, branch, command };

  const head = git(root, ["symbolic-ref", "-q", "HEAD"], { ok: [0, 1] }).stdout.trim();
  const localRef = `refs/heads/${branch}`;
  const remoteRef = `refs/remotes/origin/${branch}`;
  if (head === localRef) return done(startsFromMain(root, localRef, name, branch), "resume", null);

  const reasons = [];
  const operations = operationsInProgress(root);
  if (operations.length > 0) reasons.push(`hay una operación en curso: ${operations.join(", ")}`);
  const ahead = lines(git(root, ["rev-list", `${MAIN_REF}..HEAD`]).stdout);
  if (ahead.length > 0) {
    const where = head ? `rama ${head.replace(/^refs\/heads\//, "")}` : "HEAD desacoplado";
    reasons.push(`${ahead.length} commits de HEAD no están en origin/main (${where})`);
  }
  const changes = treeChanges(root);
  const dirty = changes.length > 0 ? [`el árbol no está limpio: ${changes.join(", ")}`] : [];

  if (refExists(root, localRef)) {
    const worktree = otherWorktree(root, branch);
    if (worktree !== null) reasons.push(`${branch} está en uso en otro worktree: ${worktree}`);
    reasons.push(...startsFromMain(root, localRef, name, branch), ...dirty);
    return done(reasons, "switch", `git switch ${branch}`);
  }
  if (refExists(root, remoteRef)) {
    reasons.push(...startsFromMain(root, remoteRef, name, branch), ...dirty);
    return done(reasons, "track", `git switch -c ${branch} --track origin/${branch}`);
  }
  const outside = changes.filter((p) => !p.startsWith(`specs/${name}/`));
  if (outside.length > 0) reasons.push(`hay cambios sin commitear fuera de specs/${name}/: ${outside.join(", ")}`);
  const file = `specs/${name}/feature.json`;
  const movable =
    objectExists(root, `${MAIN_REF}:${file}`) ||
    (fs.existsSync(path.join(root, file)) && !objectExists(root, `HEAD:${file}`));
  if (!movable) {
    reasons.push(`specs/${name}/ está commiteada en una rama que no es origin/main: la rama nueva no la tendría`);
  }
  return done(reasons, "create", `git switch --no-track -c ${branch} origin/main`);
}

// feature.json del disco, validado para el PR.
function prFeature(root, name) {
  const branch = branchName(name);
  const source = `specs/${name}/feature.json`;
  const file = path.join(root, source);
  if (!fs.existsSync(file)) throw new BranchFlowError(`no existe ${source}`);
  const data = parseFeature(fs.readFileSync(file, "utf8"), name, source);
  if ("issue" in data && !(Number.isInteger(data.issue) && data.issue > 0)) {
    throw new BranchFlowError(`${source}: 'issue' debe ser un entero positivo (valor: ${JSON.stringify(data.issue)})`);
  }
  return { data, branch, source };
}

/** Título del PR en una línea. */
export function prTitle(root, name) {
  const { data, source } = prFeature(root, name);
  if (typeof data.title !== "string") throw new BranchFlowError(`${source}: falta 'title' o no es str`);
  return data.title.replace(/\s+/g, " ").trim();
}

/** Cuerpo del PR. */
export function prBody(root, name) {
  const { data, branch } = prFeature(root, name);
  const body = [`Feature: \`specs/${name}/\` (rama \`${branch}\`).`];
  if ("issue" in data) body.push("", `Closes #${data.issue}`);
  return body.join("\n");
}

function parseArgs(args) {
  let root = ".";
  const positional = [];
  for (let i = 0; i < args.length; i++) {
    if (args[i] === "--root") {
      if (i + 1 >= args.length) throw new BranchFlowError("falta el valor de --root");
      root = args[++i];
    } else {
      positional.push(args[i]);
    }
  }
  if (positional.length > 1) throw new BranchFlowError(USAGE);
  return { root, name: positional[0] };
}

function reject(reasons) {
  for (const reason of reasons) process.stderr.write(`[harness] ${reason.replace(/\s*[\r\n]+\s*/g, " ")}\n`);
  return 1;
}

export function main(argv) {
  const [cmd, ...rest] = argv;
  const tail = cmd === "check" ? [STOP_MSG] : [];
  try {
    if (!["name", "check", "pr-title", "pr-body"].includes(cmd)) throw new BranchFlowError(USAGE);
    const { root, name } = parseArgs(rest);
    if (cmd === "name") console.log(branchName(name));
    else if (cmd === "pr-title") console.log(prTitle(root, name));
    else if (cmd === "pr-body") console.log(prBody(root, name));
    else {
      const result = checkBranch(root, name);
      if (!result.ok) return reject([...result.reasons, ...tail]);
      const command = result.command ? ` -> ${result.command}` : "";
      console.log(`[OK]    ${result.action} ${result.branch}${command}`);
    }
  } catch (err) {
    const message = err instanceof BranchFlowError ? err.message : `error inesperado: ${err.message}`;
    return reject([message, ...tail]);
  }
  return 0;
}

// Se compara por ruta real: si no coincidiera, `check` saldría con 0 sin haber comprobado nada.
const invoked = process.argv[1] && fs.existsSync(process.argv[1]) ? normalizePath(process.argv[1]) : null;
if (invoked === normalizePath(fileURLToPath(import.meta.url))) {
  process.exitCode = main(process.argv.slice(2));
}
