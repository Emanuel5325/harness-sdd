// Hook de protocolo: un agente del flujo a la vez, worktree limpio al lanzar y al terminar
// agentes y límite de 3 vueltas implementer ↔ reviewer. Ver docs/protocol.md y
// docs/enforcement.md.
//
// Eventos (por `hook_event_name`): PreToolUse (Agent/Task), SubagentStart, SubagentStop y Stop.
// Código 0 permite; 2 bloquea (o hace seguir al agente); 1 solo avisa al humano.
//
// Comando de limpieza (solo el humano, fuera de Claude Code):
//   node .claude/hooks/protocol.mjs --limpiar-registro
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

const REGISTRY_DIR = "harness";
const REGISTRY_FILE = "agentes_en_curso.json";
const REGISTRY_LOCK = "agentes_en_curso.lock";
const PENDING_TTL_MS = 120_000;
const LOCK_TIMEOUT_MS = 10_000;
const LOCK_STALE_MS = 30_000;
const LOCK_RETRY_MS = 50;
const RENAME_RETRIES = 5;
const RENAME_RETRY_MS = 20;
const RENAME_RETRYABLE = new Set(["EPERM", "EBUSY", "EACCES"]);
const CLEAR_FLAG = "--limpiar-registro";
const CLEAR_COMMAND = "node .claude/hooks/protocol.mjs --limpiar-registro";
const NO_ID = "sin-id";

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

/** ¿El tipo es agente del flujo (clave propia en agent_write_paths)? Sin `map`, true (fail-closed). */
export function isFlowAgent(subagentType, map) {
  return !isExplorer(subagentType, map);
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

const sessionOf = (data) => String(data.session_id || "");

// ── Registro de agentes en curso ────────────────────────────────────────────────────────────

/** { dir, file, lock } del registro bajo el directorio git de `root`; lanza si git falla. */
export function registryPaths(root) {
  const gitDir = git(["rev-parse", "--absolute-git-dir"], root).trim();
  if (!gitDir) throw new Error("git no devolvió el directorio git");
  const dir = path.join(gitDir, REGISTRY_DIR);
  return { dir, file: path.join(dir, REGISTRY_FILE), lock: path.join(dir, REGISTRY_LOCK) };
}

const isIso = (value) => typeof value === "string" && Number.isFinite(Date.parse(value));

function validEntry(entry) {
  return (
    entry !== null && typeof entry === "object" && !Array.isArray(entry) &&
    typeof entry.agent_type === "string" && typeof entry.session_id === "string" &&
    (entry.agent_id === null || (typeof entry.agent_id === "string" && entry.agent_id !== "")) &&
    isIso(entry.lanzado) && (entry.iniciado === null || isIso(entry.iniciado))
  );
}

/** Entradas del registro en `file` ([] si no existe); lanza si no es válido. */
export function readRegistry(file) {
  let text;
  try {
    text = fs.readFileSync(file, "utf8");
  } catch (err) {
    if (err && err.code === "ENOENT") return [];
    throw err;
  }
  let data;
  try {
    data = JSON.parse(text);
  } catch {
    throw new Error("el registro no es JSON válido");
  }
  if (data === null || typeof data !== "object" || !Array.isArray(data.agentes)) {
    throw new Error("el registro no tiene la lista `agentes`");
  }
  const bad = data.agentes.findIndex((entry) => !validEntry(entry));
  if (bad >= 0) throw new Error("la entrada " + bad + " del registro no es válida");
  return data.agentes;
}

const launchedAt = (entry) => Date.parse(entry.lanzado);
const byLaunched = (a, b) => launchedAt(a) - launchedAt(b);

/** Entradas en curso de la sesión `session` en el instante `now` (ms), la más antigua primero. Pura. */
export function liveEntries(entries, session, now) {
  return entries
    .filter((e) => e.session_id === session && (e.agent_id !== null || now - launchedAt(e) < PENDING_TTL_MS))
    .sort(byLaunched);
}

/** Entrada pendiente más antigua de `type` (de cualquier sesión y antigüedad), o undefined. */
function oldestPending(entries, type) {
  return entries.filter((e) => e.agent_id === null && e.agent_type === type).sort(byLaunched)[0];
}

/**
 * Entrada que un SubagentStop sin coincidencia por `agent_id` puede quitar: la pendiente (`agent_id` null) o la
 * creada por un SubagentStart sin `agent_id` (`"sin-id"`) más antigua de `type`, o undefined.
 */
function oldestUnmatched(entries, type) {
  return entries
    .filter((e) => (e.agent_id === null || e.agent_id === NO_ID) && e.agent_type === type)
    .sort(byLaunched)[0];
}

/** Descarta las pendientes caducadas y, si `session` no es null, las entradas de otras sesiones. */
function pruneEntries(entries, now, session) {
  return entries.filter(
    (e) => (session === null || e.session_id === session) && (e.agent_id !== null || now - launchedAt(e) < PENDING_TTL_MS)
  );
}

function sleepMs(ms) {
  Atomics.wait(new Int32Array(new SharedArrayBuffer(4)), 0, 0, ms);
}

/** Toma el bloqueo del registro (directorio creado con mkdir); lanza si no puede en 10 s. */
function acquireLock(paths) {
  const deadline = Date.now() + LOCK_TIMEOUT_MS;
  for (;;) {
    try {
      fs.mkdirSync(paths.lock);
      return;
    } catch (err) {
      if (!err || err.code !== "EEXIST") throw err;
    }
    let age;
    try {
      age = Date.now() - fs.statSync(paths.lock).mtimeMs;
    } catch (err) {
      if (err && err.code === "ENOENT") continue;
      throw err;
    }
    if (age >= LOCK_STALE_MS) {
      fs.rmSync(paths.lock, { recursive: true, force: true });
      continue;
    }
    if (Date.now() >= deadline) {
      throw new Error("no se pudo tomar el bloqueo del registro en " + LOCK_TIMEOUT_MS / 1000 + " segundos");
    }
    sleepMs(LOCK_RETRY_MS);
  }
}

/** Escribe el registro a un temporal y lo renombra sobre el destino (reintenta en Windows). */
function writeRegistry(paths, entries) {
  const tmp = paths.file + "." + process.pid + ".tmp";
  fs.writeFileSync(tmp, JSON.stringify({ version: 1, agentes: entries }, null, 2) + "\n", "utf8");
  for (let attempt = 0; ; attempt++) {
    try {
      fs.renameSync(tmp, paths.file);
      return;
    } catch (err) {
      if (attempt < RENAME_RETRIES && err && RENAME_RETRYABLE.has(err.code)) {
        sleepMs(RENAME_RETRY_MS);
        continue;
      }
      fs.rmSync(tmp, { force: true });
      throw err;
    }
  }
}

/**
 * Toma el bloqueo, lee el registro, llama a fn(entries) → { entries, result }, escribe `entries`
 * si es distinto del leído (null = no escribir) y suelta el bloqueo. Devuelve `result`.
 */
export function withRegistry(root, fn) {
  const paths = registryPaths(root);
  fs.mkdirSync(paths.dir, { recursive: true });
  acquireLock(paths);
  try {
    const entries = readRegistry(paths.file);
    const before = JSON.stringify(entries);
    const { entries: next, result } = fn(entries);
    if (next && JSON.stringify(next) !== before) writeRegistry(paths, next);
    return result;
  } finally {
    fs.rmSync(paths.lock, { recursive: true, force: true });
  }
}

/** Tipos de los agentes del flujo en curso de `session` (lectura sin bloqueo); [] si el registro no se lee. */
function runningTypes(root, session) {
  try {
    return liveEntries(readRegistry(registryPaths(root).file), session, Date.now()).map((e) => e.agent_type);
  } catch {
    return [];
  }
}

/** ¿La sesión tiene un agente del flujo en curso? false si el registro no se puede leer o no es válido. */
function hasFlowAgentRunning(root, session) {
  return runningTypes(root, session).length > 0;
}

// ── Eventos ─────────────────────────────────────────────────────────────────────────────────

const dirtyMessage = (changes, type) =>
  blocked(
    "el worktree tiene cambios sin commitear (" + listPaths(changes) + "). Commitea los cambios del agente " +
      "anterior o los tuyos antes de lanzar " + type + " (docs/protocol.md, «Worktree limpio»)."
  );

/** Bloqueo por el límite de vueltas de alguna feature `in_progress`, o null. Lanza si git falla. */
function roundsBlock(root) {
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
  return null;
}

const runningMessage = (type, running) =>
  blocked(
    "no se puede lanzar " + type + " mientras " + running.agent_type + " sigue en curso (lanzado " + running.lanzado +
      "). Los agentes del flujo se lanzan de uno en uno para que sus cambios no se mezclen en un mismo commit: " +
      "espera el aviso de fin de " + running.agent_type + ", haz su commit y vuelve a lanzar " + type +
      " (docs/protocol.md, «Un agente del flujo a la vez»). Si " + running.agent_type + " ya no está en curso " +
      "(p. ej. se interrumpió), pide al humano que ejecute en su terminal, fuera de Claude Code: " + CLEAR_COMMAND
  );

const registryFailure = (cause) =>
  blocked(
    "no se pudo comprobar el registro de agentes en curso (" + cause + "). Se bloquea por seguridad " +
      "(fail-closed). Si el registro está dañado o quedó bloqueado, pide al humano que ejecute en su terminal, " +
      "fuera de Claude Code: " + CLEAR_COMMAND
  );

/** Lanzamiento de un agente del flujo: registro, worktree, vueltas y entrada pendiente, bajo el bloqueo. */
function launchFlowAgent(type, session, root) {
  const now = Date.now();
  const merging = mergeInProgress(root);
  let inner = null;
  try {
    return withRegistry(root, (entries) => {
      try {
        const [running] = liveEntries(entries, session, now);
        if (running) return { entries: null, result: runningMessage(type, running) };
        if (!merging) {
          let changes;
          try {
            changes = worktreeChanges(root);
          } catch (err) {
            return {
              entries: null,
              result: blocked("no se pudo comprobar el worktree (" + err.message + "). Se bloquea por seguridad (fail-closed)."),
            };
          }
          if (changes.length) return { entries: null, result: dirtyMessage(changes, type) };
          if (type === "implementer") {
            const rounds = roundsBlock(root);
            if (rounds) return { entries: null, result: rounds };
          }
        }
        const next = pruneEntries(entries, now, session);
        next.push({
          agent_type: type,
          session_id: session,
          agent_id: null,
          lanzado: new Date(now).toISOString(),
          iniciado: null,
        });
        return { entries: next, result: { code: 0 } };
      } catch (err) {
        inner = err;
        throw err;
      }
    });
  } catch (err) {
    if (inner) throw inner;
    return registryFailure(err && err.message ? err.message : String(err));
  }
}

/** Lanzamiento de un explorer: solo el worktree; no toca el registro. */
function launchExplorer(type, session, root, map) {
  if (mergeInProgress(root)) return { code: 0 };
  let changes;
  try {
    changes = worktreeChanges(root);
  } catch (err) {
    return blocked("no se pudo comprobar el worktree (" + err.message + "). Se bloquea por seguridad (fail-closed).");
  }
  if (!changes.length) return { code: 0 };
  const protectedPaths = loadProtectedPaths(root);
  const running = runningTypes(root, session);
  const allowed = changes.every(
    (rel) => ownsPath(type, rel, map, protectedPaths) || running.some((t) => ownsPath(t, rel, map, protectedPaths))
  );
  return allowed ? { code: 0 } : dirtyMessage(changes, type);
}

/** PreToolUse: lanzamiento de un agente. */
export function decidePreToolUse(data, root) {
  if (!LAUNCH_TOOLS.has(data.tool_name)) return { code: 0 };
  const type = (data.tool_input || {}).subagent_type || DEFAULT_SUBAGENT;
  const map = loadAgentWritePaths(root);
  const session = sessionOf(data);
  if (isFlowAgent(type, map)) return launchFlowAgent(type, session, root);
  return launchExplorer(type, session, root, map);
}

/** SubagentStart: anota el inicio de un agente del flujo en el registro. */
export function decideSubagentStart(data, root) {
  const type = String(data.agent_type || "");
  if (!type || !isFlowAgent(type, loadAgentWritePaths(root))) return { code: 0 };
  const now = Date.now();
  const stamp = new Date(now).toISOString();
  try {
    withRegistry(root, (entries) => {
      const pending = oldestPending(entries, type);
      if (pending) {
        pending.agent_id = String(data.agent_id || NO_ID);
        pending.iniciado = stamp;
      } else {
        entries.push({
          agent_type: type,
          session_id: sessionOf(data),
          agent_id: String(data.agent_id || NO_ID),
          lanzado: stamp,
          iniciado: stamp,
        });
      }
      return { entries: pruneEntries(entries, now, null), result: null };
    });
  } catch (err) {
    return {
      code: 1,
      message:
        "[harness] Protocolo: no se pudo registrar el inicio de " + type + " en el registro de agentes en curso (" +
        (err && err.message ? err.message : err) + ").\n",
    };
  }
  return { code: 0 };
}

/** Cambios fuera de la lista de escritura del subagente que termina (la comprobación vigente). */
function subagentStopCheck(data, root, map) {
  if (mergeInProgress(root)) return { code: 0 };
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

/**
 * Quita del registro la entrada del subagente: por `agent_id` o, si no hay coincidencia, la pendiente o `"sin-id"`
 * más antigua del tipo.
 */
function removeFromRegistry(data, root) {
  const now = Date.now();
  withRegistry(root, (entries) => {
    let index = data.agent_id ? entries.findIndex((e) => e.agent_id === String(data.agent_id)) : -1;
    if (index < 0) {
      const unmatched = oldestUnmatched(entries, data.agent_type);
      index = unmatched ? entries.indexOf(unmatched) : -1;
    }
    const rest = entries.filter((_, i) => i !== index);
    return { entries: pruneEntries(rest, now, null), result: null };
  });
}

/** SubagentStop: al terminar, el subagente solo deja cambios de su lista de escritura y sale del registro. */
export function decideSubagentStop(data, root) {
  const map = loadAgentWritePaths(root);
  let result = { code: 0 };
  let failure = null;
  try {
    result = subagentStopCheck(data, root, map);
  } catch (err) {
    failure = err;
  }
  const exitCode = failure ? 1 : result.code;
  let notice = "";
  if (exitCode !== 2 && isFlowAgent(data.agent_type, map)) {
    try {
      removeFromRegistry(data, root);
    } catch (err) {
      notice =
        "[harness] Protocolo: no se pudo quitar " + data.agent_type + " del registro de agentes en curso (" +
        (err && err.message ? err.message : err) + "). Si el leader queda bloqueado al lanzar, el humano " +
        "ejecuta el comando de limpieza.\n";
    }
  }
  if (!failure && !notice) return result;
  const message =
    (failure
      ? "[harness] Protocolo: error inesperado en el hook de protocolo (" + (failure.message || failure) + ").\n"
      : result.message || "") + notice;
  return { code: 1, message };
}

/** Stop: el leader no termina el turno con cambios sin commitear en una rama de feature. */
export function decideStop(data, root) {
  if (mergeInProgress(root) || !onFeatureBranch(root)) return { code: 0 };
  const changes = worktreeChanges(root);
  if (!changes.length) return { code: 0 };
  if (hasFlowAgentRunning(root, sessionOf(data))) return { code: 0 };
  return {
    code: data.stop_hook_active ? 1 : 2,
    message:
      "[harness] Protocolo: el worktree tiene cambios sin commitear (" + listPaths(changes) + "). Si un " +
      "subagente sigue en curso, no commitees sus cambios: espera su aviso de fin (.claude/agents/leader.md, " +
      "«Plan B: Agent sin run_in_background»). Si no, antes de terminar el turno commitea los cambios del " +
      "último agente o los tuyos (docs/protocol.md); si no son de ningún agente, pregúntale al humano.\n",
  };
}

const DECIDERS = {
  PreToolUse: decidePreToolUse,
  SubagentStart: decideSubagentStart,
  SubagentStop: decideSubagentStop,
  Stop: decideStop,
};

// ── Comando de limpieza ─────────────────────────────────────────────────────────────────────

/** Borra el registro y su bloqueo. Solo lo ejecuta el humano: con `CLAUDECODE` definida se niega. */
export function clearRegistry(root, env) {
  if (env.CLAUDECODE !== undefined) {
    return {
      code: 2,
      message:
        "[harness] Bloqueado: " + CLEAR_FLAG + " lo ejecuta el humano en su terminal, fuera de Claude Code " +
        "(la variable CLAUDECODE está definida).\n",
    };
  }
  let paths;
  try {
    paths = registryPaths(root);
  } catch (err) {
    return { code: 1, message: "[harness] no se pudo localizar el directorio git: " + err.message + "\n" };
  }
  try {
    const existed = fs.existsSync(paths.file) || fs.existsSync(paths.lock);
    fs.rmSync(paths.file, { force: true });
    fs.rmSync(paths.lock, { recursive: true, force: true });
    return {
      code: 0,
      out: existed
        ? "[OK]    Registro de agentes en curso borrado (" + paths.file + ")\n"
        : "[OK]    No había registro de agentes en curso\n",
    };
  } catch (err) {
    return { code: 1, message: "[harness] no se pudo borrar el registro de agentes en curso: " + err.message + "\n" };
  }
}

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
  if (process.argv[2] === CLEAR_FLAG) {
    const res = clearRegistry(root, process.env);
    if (res.out) process.stdout.write(res.out);
    if (res.message) process.stderr.write(res.message);
    return res.code;
  }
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
    // Fail-closed solo al lanzar: en SubagentStart, SubagentStop y Stop un bloqueo crearía un bucle.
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
