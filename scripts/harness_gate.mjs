// Chequeo de git: todo cambio en rutas protegidas debe venir acompañado de
// una feature del harness. Ver docs/enforcement.md.
//
// Uso:
//   node scripts/harness_gate.mjs --staged          # pre-commit
//   node scripts/harness_gate.mjs --range BASE HEAD # CI (pull request)
import path from "node:path";
import { spawnSync } from "node:child_process";
import { pathToFileURL } from "node:url";
import { BYPASS_ENV, bypassEnabled, checkNodeVersion, isProtected, loadProtectedPaths } from "./harness_common.mjs";

const STAGED_OK_STATUS = new Set(["in_progress", "done"]);
const APPROVED = /Veredicto:\**\s*APPROVED/;
const BYPASS_TRAILER = /^Harness-Bypass:\s*\S/m;
const SPEC_PATH = /^specs\/([^/]+)\//;

function runGit(args, cwd) {
  const res = spawnSync("git", args, { encoding: "utf8", cwd, maxBuffer: 64 * 1024 * 1024 });
  if (res.error) throw new Error("no se pudo ejecutar git: " + res.error.message);
  if (res.status !== 0) throw new Error("git " + args.join(" ") + " falló: " + (res.stderr || "").trim());
  return res.stdout;
}

function gitShow(revPath, cwd) {
  const res = spawnSync("git", ["show", revPath], { encoding: "utf8", cwd, maxBuffer: 64 * 1024 * 1024 });
  return !res.error && res.status === 0 ? res.stdout : null;
}

function lines(text) {
  return text.split("\n").map((l) => l.replace(/\r$/, "")).filter(Boolean);
}

function featuresIn(files) {
  const set = new Set();
  for (const f of files) {
    const m = SPEC_PATH.exec(f);
    if (m) set.add(m[1]);
  }
  return [...set].sort();
}

function featureStatus(rev, name, cwd) {
  const raw = gitShow(`${rev}:specs/${name}/feature.json`, cwd);
  if (raw === null) return null;
  try {
    return JSON.parse(raw).status ?? null;
  } catch {
    return null;
  }
}

function fail(messages) {
  const err = ["[harness] Commit/PR rechazado:"];
  for (const l of messages) err.push(`  - ${l}`);
  err.push(
    "  Ver docs/enforcement.md. Emergencia: " +
      `${BYPASS_ENV}=1 (local) o trailer 'Harness-Bypass: <razón>' (CI).`
  );
  process.stderr.write(err.join("\n") + "\n");
  return 1;
}

export function checkStaged(root) {
  if (bypassEnabled()) {
    process.stderr.write(
      `[harness] ${BYPASS_ENV}=1: chequeo omitido. Registra el motivo en progress/history/_bootstrap.md.\n`
    );
    return 0;
  }
  const protectedPaths = loadProtectedPaths(root);
  const files = lines(runGit(["diff", "--cached", "--name-only", "--no-renames"], root));
  const touched = files.filter((f) => isProtected(f, protectedPaths));
  if (!touched.length) return 0;
  const valid = featuresIn(files).filter((n) => STAGED_OK_STATUS.has(featureStatus("", n, root)));
  if (valid.length !== 1) {
    return fail([
      `el commit modifica rutas protegidas (${touched.slice(0, 5).join(", ")}${touched.length > 5 ? "…" : ""})`,
      "debe incluir cambios en exactamente una feature `specs/<name>/` con status " +
        `\`in_progress\` o \`done\` (encontradas: ${valid.join(", ") || "ninguna"})`,
    ]);
  }
  return 0;
}

export function checkRange(root, base, head) {
  const log = runGit(["log", "--format=%B", `${base}..${head}`], root);
  if (BYPASS_TRAILER.test(log)) {
    process.stderr.write("[harness] Trailer Harness-Bypass presente: chequeo omitido.\n");
    return 0;
  }
  const protectedPaths = loadProtectedPaths(root);
  const files = lines(runGit(["diff", "--name-only", "--no-renames", `${base}...${head}`], root));
  const touched = files.filter((f) => isProtected(f, protectedPaths));
  if (!touched.length) return 0;
  const problems = [];
  const approved = [];
  for (const name of featuresIn(files)) {
    if (featureStatus(head, name, root) !== "done") continue;
    const review = gitShow(`${head}:specs/${name}/process_reviewer.md`, root) || "";
    if (APPROVED.test(review)) approved.push(name);
    else problems.push(`\`${name}\` está en done pero su process_reviewer.md no dice APPROVED`);
  }
  if (!approved.length) {
    return fail([
      `el PR modifica rutas protegidas (${touched.slice(0, 5).join(", ")})`,
      "debe incluir una feature `specs/<name>/` en `done` con `process_reviewer.md` APPROVED",
      ...problems,
    ]);
  }
  return 0;
}

export function main(argv) {
  const node = checkNodeVersion();
  if (!node.ok) {
    process.stderr.write(`[harness] ${node.message}\n`);
    return 1;
  }
  const usage = "uso: node scripts/harness_gate.mjs --staged | --range BASE HEAD";
  try {
    if (argv.length === 1 && argv[0] === "--staged") {
      const root = runGit(["rev-parse", "--show-toplevel"], process.cwd()).trim();
      return checkStaged(root);
    }
    if (argv.length === 3 && argv[0] === "--range") {
      const root = runGit(["rev-parse", "--show-toplevel"], process.cwd()).trim();
      return checkRange(root, argv[1], argv[2]);
    }
  } catch (err) {
    process.stderr.write(`[harness] ${err.message}\n`);
    return 1;
  }
  process.stderr.write(`[harness] ${usage}\n`);
  return 2;
}

if (process.argv[1] && import.meta.url === pathToFileURL(path.resolve(process.argv[1])).href) {
  process.exitCode = main(process.argv.slice(2));
}
