// Hook de protocolo: worktree limpio al lanzar y al terminar agentes y límite de 3
// vueltas implementer ↔ reviewer. Ver docs/protocol.md y docs/enforcement.md.
//
// Eventos (por `hook_event_name`): PreToolUse (Agent/Task), SubagentStop y Stop.
// Código 0 permite; 2 bloquea (o hace seguir al agente); 1 solo avisa al humano.
//
// Bootstrap como guard.mjs: solo módulos `node:*` estáticos; los del harness se
// cargan con import() dinámico después de comprobar la versión de Node.
import fs from "node:fs";
import path from "node:path";
import { spawnSync } from "node:child_process";
import { pathToFileURL } from "node:url";

const nodeMajor = parseInt(String(process.versions.node).split(".")[0], 10);
if (!(nodeMajor >= 20)) {
  process.stderr.write(
    "[harness] Bloqueado: se requiere Node.js >= 20 (detectado " + process.versions.node + "). " +
      "Instala Node.js >= 20 y vuelve a intentarlo (ver README.md).\n"
  );
  process.exit(2);
}

const common = await import(new URL("../../scripts/harness_common.mjs", import.meta.url).href);
const {
  CODE_WRITERS, agentAllows, bypassEnabled, isProtected, loadAgentWritePaths,
  loadProtectedPaths, mergeInProgress,
} = common;
export const reviewVerdict = common.reviewVerdict;

const LAUNCH_TOOLS = new Set(["Agent", "Task"]);
const DEFAULT_SUBAGENT = "general-purpose";
const LOCAL_SETTINGS = ".claude/settings.local.json";
const MAX_LISTED = 10;
const MAX_ROUNDS = 3;

/** Salida de git en `root`; lanza si no se puede ejecutar o sale con error. */
function git(args, root) {
  const res = spawnSync("git", args, { cwd: root, encoding: "utf8", maxBuffer: 64 * 1024 * 1024 });
  if (res.error) throw new Error("no se pudo ejecutar git: " + res.error.message);
  if (res.status !== 0) throw new Error("git " + args[0] + " falló: " + String(res.stderr || "").trim());
  return res.stdout;
}

/** Cambios del worktree: rutas relativas con '/', sin `.claude/settings.local.json`. Lanza si git falla. */
export function worktreeChanges(root) {
  const out = git(["status", "--porcelain=v1", "-z", "--untracked-files=all", "--no-renames"], root);
  return out
    .split("\0")
    .filter(Boolean)
    .map((record) => record.slice(3).replaceAll("\\", "/"))
    .filter((rel) => rel !== LOCAL_SETTINGS);
}

/** ¿`rel` está en la lista de escritura de `agent`? Las protegidas, solo para el implementer. */
export function ownsPath(agent, rel, map, protectedPaths) {
  const key = agent || "*";
  const protectedOk = !isProtected(rel, protectedPaths) || CODE_WRITERS.has(key);
  if (!map) return protectedOk;
  return protectedOk && agentAllows(key, rel, map, protectedPaths);
}

/** ¿El tipo de subagente usa la lista `"*"`? false si no hay agent_write_paths. */
export function isExplorer(subagentType, map) {
  return Boolean(map) && !Object.prototype.hasOwnProperty.call(map, subagentType);
}

/** ¿La rama actual es `<id>_<slug>` y existe `specs/<id>-<slug>/feature.json`? */
export function onFeatureBranch(root) {
  const res = spawnSync("git", ["symbolic-ref", "--short", "-q", "HEAD"], { cwd: root, encoding: "utf8" });
  if (res.error || res.status !== 0) return false;
  const match = /^(\d+)_(.+)$/.exec(res.stdout.trim());
  return match !== null && fs.existsSync(path.join(root, "specs", match[1] + "-" + match[2], "feature.json"));
}

/** Contenido de `file` en el commit `rev`, o null si el commit no lo tiene. */
function fileAt(root, rev, file) {
  if (git(["ls-tree", "--name-only", rev, "--", file], root).trim() === "") return null;
  return git(["show", rev + ":" + file], root);
}

/** Vueltas CHANGES_REQUESTED de la serie actual de `name` y veredicto de HEAD. */
export function reviewRounds(root, name) {
  const head = spawnSync("git", ["rev-parse", "-q", "--verify", "HEAD"], { cwd: root, encoding: "utf8" });
  if (head.error) throw new Error("no se pudo ejecutar git: " + head.error.message);
  if (head.status !== 0) return { count: 0, headChangesRequested: false };
  const trailer = "Harness-Vueltas: reinicio " + name;
  let reset = null;
  for (const record of git(["log", "--format=%H%x1f%B%x1e", "HEAD"], root).split("\x1e")) {
    const [hash, body = ""] = record.split("\x1f");
    if (body.split(/\r?\n/).includes(trailer)) {
      reset = hash.trim();
      break;
    }
  }
  const report = "specs/" + name + "/process_reviewer.md";
  const range = reset ? reset + "..HEAD" : "HEAD";
  const commits = git(["log", "--format=%H", range, "--", report], root).split("\n").map((l) => l.trim()).filter(Boolean);
  const rejected = (rev) => reviewVerdict(fileAt(root, rev, report) || "") === "CHANGES_REQUESTED";
  const count = commits.filter(rejected).length;
  return { count, headChangesRequested: rejected("HEAD") };
}

/** Nombres de las features en `in_progress`. */
function inProgressFeatures(root) {
  const dir = path.join(root, "specs");
  if (!fs.existsSync(dir)) return [];
  return fs
    .readdirSync(dir)
    .sort()
    .filter((name) => {
      const file = path.join(dir, name, "feature.json");
      return fs.existsSync(file) && JSON.parse(fs.readFileSync(file, "utf8")).status === "in_progress";
    });
}

function listPaths(paths, max = MAX_LISTED) {
  const shown = paths.slice(0, max).join(", ");
  return paths.length > max ? shown + " y " + (paths.length - max) + " más" : shown;
}

const blocked = (message) => ({ code: 2, message: "[harness] Bloqueado: " + message + "\n" });

/** PreToolUse: lanzamiento de un agente. */
export function decidePreToolUse(data, root) {
  if (!LAUNCH_TOOLS.has(data.tool_name)) return { code: 0 };
  const type = (data.tool_input || {}).subagent_type || DEFAULT_SUBAGENT;
  const merging = mergeInProgress(root);
  if (!merging) {
    let changes;
    try {
      changes = worktreeChanges(root);
    } catch (err) {
      return blocked("no se pudo comprobar el worktree (" + err.message + "). Se bloquea por seguridad (fail-closed).");
    }
    if (changes.length) {
      const map = loadAgentWritePaths(root);
      const protectedPaths = loadProtectedPaths(root);
      const onlyExplorers = isExplorer(type, map) && changes.every((rel) => ownsPath(type, rel, map, protectedPaths));
      if (!onlyExplorers) {
        return blocked(
          "el worktree tiene cambios sin commitear (" + listPaths(changes) + "). Commitea los cambios del agente " +
            "anterior o los tuyos antes de lanzar " + type + " (docs/protocol.md, «Worktree limpio»)."
        );
      }
    }
  }
  if (type === "implementer" && !merging) {
    for (const name of inProgressFeatures(root)) {
      const { count, headChangesRequested } = reviewRounds(root, name);
      if (count >= MAX_ROUNDS && headChangesRequested) {
        return blocked(
          "la feature " + name + " agotó las 3 vueltas implementer ↔ reviewer (" + count + " CHANGES_REQUESTED " +
            "desde el último reinicio). Pásala a blocked y consulta al humano; solo se reanuda con su " +
            "autorización de otra serie, registrada en el commit con el trailer Harness-Vueltas: reinicio " +
            name + " (docs/protocol.md, «Vueltas»)."
        );
      }
    }
  }
  return { code: 0 };
}

/** SubagentStop: al terminar, el subagente solo deja cambios de su lista de escritura. */
export function decideSubagentStop(data, root) {
  if (mergeInProgress(root)) return { code: 0 };
  const map = loadAgentWritePaths(root);
  const protectedPaths = loadProtectedPaths(root);
  const foreign = worktreeChanges(root).filter((rel) => !ownsPath(data.agent_type, rel, map, protectedPaths));
  if (!foreign.length) return { code: 0 };
  return {
    code: data.stop_hook_active ? 1 : 2,
    message:
      "[harness] Protocolo: al terminar, el worktree tiene cambios fuera de tu lista de escritura (" +
      foreign.join(", ") + "). Si los creaste tú y tu lista lo permite, deshazlos; si no, anótalos en tu informe " +
      "y termina: el leader no los commiteará.\n",
  };
}

/** Stop: el leader no termina el turno con cambios sin commitear en una rama de feature. */
export function decideStop(data, root) {
  if (mergeInProgress(root) || !onFeatureBranch(root)) return { code: 0 };
  const changes = worktreeChanges(root);
  if (!changes.length) return { code: 0 };
  return {
    code: data.stop_hook_active ? 1 : 2,
    message:
      "[harness] Protocolo: el worktree tiene cambios sin commitear (" + listPaths(changes) + "). Si un " +
      "subagente sigue en curso, no commitees sus cambios: espera a que termine. Si no, antes de terminar el " +
      "turno commitea los cambios del último agente o los tuyos (docs/protocol.md); si no son de ningún agente, " +
      "pregúntale al humano.\n",
  };
}

const DECIDERS = {
  PreToolUse: decidePreToolUse,
  SubagentStop: decideSubagentStop,
  Stop: decideStop,
};

function logBypass(data, root) {
  const session = String(data.session_id || "sin-sesion").replace(/[^A-Za-z0-9_-]/g, "_");
  const folder = path.join(root, "progress", "bypass");
  fs.mkdirSync(folder, { recursive: true });
  const now = new Date().toISOString().replace(/\.\d+Z$/, "+00:00");
  fs.appendFileSync(
    path.join(folder, session + ".md"),
    "- " + now + " · agente `" + (data.agent_type || "principal") + "` · `" + data.hook_event_name +
      "` · protocol.mjs\n",
    "utf8"
  );
}

function readStdin() {
  try {
    return fs.readFileSync(0, "utf8");
  } catch {
    return "";
  }
}

export function main() {
  const root = process.env.CLAUDE_PROJECT_DIR || process.cwd();
  let data;
  try {
    data = JSON.parse(readStdin());
  } catch {
    return 0;
  }
  if (data === null || typeof data !== "object") return 0;
  const event = data.hook_event_name;
  if (!Object.prototype.hasOwnProperty.call(DECIDERS, event)) return 0;
  if (event === "PreToolUse" && !LAUNCH_TOOLS.has(data.tool_name)) return 0;
  try {
    if (bypassEnabled()) {
      logBypass(data, root);
      return 0;
    }
    const result = DECIDERS[event](data, root);
    if (result.message) process.stderr.write(result.message);
    return result.code;
  } catch (err) {
    // Fail-closed solo al lanzar: en SubagentStop y Stop un bloqueo crearía un bucle.
    const failClosed = event === "PreToolUse";
    process.stderr.write(
      "[harness] " + (failClosed ? "Bloqueado" : "Protocolo") + ": error inesperado en el hook de protocolo (" +
        (err && err.message ? err.message : err) + ")" + (failClosed ? ". Se bloquea por seguridad (fail-closed)." : ".") +
        "\n"
    );
    return failClosed ? 2 : 1;
  }
}

if (process.argv[1] && import.meta.url === pathToFileURL(path.resolve(process.argv[1])).href) {
  process.exitCode = main();
}
