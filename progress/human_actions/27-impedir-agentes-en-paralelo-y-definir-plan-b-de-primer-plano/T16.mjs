// Acción humana — feature 27-impedir-agentes-en-paralelo-y-definir-plan-b-de-primer-plano, task T16 (cubre R11 y las notas de design.md §4.4, §9.1, §9.2, §10 y §11).
// Motivo: el guard bloqueó al implementer: "[harness] Bloqueado: `specs/27-impedir-agentes-en-paralelo-y-definir-plan-b-de-primer-plano/requirements.md` no está en agent_write_paths de `implementer`".
// requirements.md y design.md son archivos del spec_author: no están en agent_write_paths del implementer.
// Lo ejecuta el HUMANO, en su terminal, fuera de Claude Code:
//   node progress/human_actions/27-impedir-agentes-en-paralelo-y-definir-plan-b-de-primer-plano/T16.mjs           # prueba: muestra qué haría, no cambia nada
//   node progress/human_actions/27-impedir-agentes-en-paralelo-y-definir-plan-b-de-primer-plano/T16.mjs --apply   # aplica
// Códigos de salida: 0 = todo aplicado u omitido; 1 = alguna operación falló/fallaría; 2 = uso o validación (no cambia nada).
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const REQ = "specs/27-impedir-agentes-en-paralelo-y-definir-plan-b-de-primer-plano/requirements.md";
const DES = "specs/27-impedir-agentes-en-paralelo-y-definir-plan-b-de-primer-plano/design.md";

const OPERATIONS = [
  {
    op: "replace",
    path: REQ,
    find: "payload o, si no hay ninguna, la entrada pendiente más antigua de ese `agent_type`.",
    replace:
      "payload o, si no hay ninguna, la entrada pendiente (`agent_id` `null`) o sin\n" +
      "identificador (`agent_id` `\"sin-id\"`, la que crea un `SubagentStart` sin\n" +
      "`agent_id`) más antigua de ese `agent_type`.",
  },
  {
    op: "replace",
    path: DES,
    find:
      "quita la entrada con `agent_id === data.agent_id`; si no hay, la pendiente más\n" +
      "   antigua del mismo `agent_type`.",
    replace:
      "quita la entrada con `agent_id === data.agent_id`; si no hay, la pendiente o la\n" +
      "   `\"sin-id\"` (la que crea un `SubagentStart` sin `agent_id`) más antigua del mismo\n" +
      "   `agent_type`.",
  },
  {
    op: "replace",
    path: DES,
    find: "el `[OK]` de §6 | R31, R32 |",
    replace:
      "el `[OK]` de §6 | R31, R32 |\n" +
      "| H29 | Registro vacío | `SubagentStart` `implementer` sin `agent_id`; luego `SubagentStop` `implementer` sin `agent_id` | 0 y una iniciada `sin-id`; 0 y registro vacío | R9, R11 |\n" +
      "| H30 | Registro vacío | `SubagentStart` `implementer` sin `agent_id`; luego `SubagentStop` `implementer` `Z9` | 0 y una iniciada `sin-id`; 0 y registro vacío | R11 |\n" +
      "| H31 | Registro vacío, worktree limpio | `PreToolUse` `implementer`; `SubagentStart` `A1`; `SubagentStop` `A1` (el agente para esperando trabajo en segundo plano); `PreToolUse` `reviewer` (ventana); registro vacío; `SubagentStart` `A1` (reanudación); `PreToolUse` `reviewer`; `SubagentStop` `A1` | 0, 0, 0 y registro vacío; 0 (limitación de §11: el hook no ve al agente parado); 0 y una iniciada `A1`; 2; 0 y registro vacío | R9, R11, §11 |\n" +
      "| H32 | Una iniciada `implementer` `A1` | `SubagentStop` `implementer` `Z9` | 0; `A1` sigue (solo se quita por coincidencia, la pendiente o `sin-id`) | R11 |",
  },
  {
    op: "replace",
    path: DES,
    find: "`agent_id`, misma sesión en `PreToolUse` y `Stop`).",
    replace:
      "`agent_id`, misma sesión en `PreToolUse` y `Stop`). La sesión de la prueba se abre\n" +
      "**después** de promover y se comprueba con `/hooks` que `SubagentStart` lista\n" +
      "`protocol.mjs`: un evento de hook nuevo no se activa en la sesión en curso (§10).",
  },
  {
    op: "replace",
    path: DES,
    find:
      "desde la sesión siguiente a la promoción. Los hooks se activan en la sesión en curso\n" +
      "(feature 9, Q18; comprobable con `/hooks`).",
    replace:
      "desde la sesión siguiente a la promoción. Los cambios de un hook que ya estaba\n" +
      "registrado (`PreToolUse`, `SubagentStop`, `Stop`) rigen en la sesión en curso; un\n" +
      "evento **nuevo** en `settings.json` (`SubagentStart`) no se activa hasta abrir una\n" +
      "sesión nueva (comprobable con `/hooks`; observado en la vuelta 1 de esta feature,\n" +
      "con Claude Code 2.1.341).",
  },
  {
    op: "replace",
    path: DES,
    find: "- **Evasión del comando de limpieza:** un agente podría ejecutarlo quitando",
    replace:
      "- **Agente que para esperando trabajo en segundo plano.** `SubagentStop` se dispara\n" +
      "  cada vez que el subagente deja de responder, no solo al terminar. Un agente del\n" +
      "  flujo que lanza un comando en segundo plano (p. ej. un `sleep`, que Claude Code\n" +
      "  bloquea en primer plano) y para esperándolo sale del registro; al reanudarse,\n" +
      "  `SubagentStart` se dispara de nuevo con el mismo `agent_id` y crea otra iniciada\n" +
      "  (R9). El payload documentado (`agent_id`, `agent_type`, `stop_hook_active`,\n" +
      "  `agent_transcript_path`, `last_assistant_message`) no distingue esa parada de la\n" +
      "  final y inferirlo de la transcripción dejaría entradas huérfanas. En esa ventana el\n" +
      "  hook no bloquea: la protege el plan B (esperar el aviso de fin real).\n" +
      "- **`SubagentStart` sin `agent_id`:** se guarda `\"sin-id\"` y `SubagentStop` la quita\n" +
      "  (R11).\n" +
      "- **Evasión del comando de limpieza:** un agente podría ejecutarlo quitando",
  },
];

const FIELDS = { remove: ["path"], replace: ["path", "find", "replace"] };
const here = path.dirname(fileURLToPath(import.meta.url));
const root = path.resolve(here, "..", "..", "..");
const exists = (p) => {
  try {
    fs.lstatSync(p);
    return true;
  } catch {
    return false;
  }
};
const usage = (problems) => {
  for (const p of problems) console.error("[ERROR] " + p);
  process.exit(2);
};

const args = process.argv.slice(2);
const bad = args.filter((a) => a !== "--apply");
if (bad.length) usage(bad.map((a) => "argumento desconocido: " + a));
const apply = args.includes("--apply");
const where = path.relative(root, here).split(path.sep);
if (where.length !== 3 || where[0] !== "progress" || where[1] !== "human_actions" || !exists(path.join(root, "harness.json")))
  usage(["el script debe estar en progress/human_actions/<feature>/ de un repositorio con harness.json"]);
if (apply && process.env.CLAUDECODE)
  usage(["--apply lo ejecuta el humano en su propia terminal, fuera de Claude Code (CLAUDECODE está definida)"]);

const realRoot = fs.realpathSync(root);
function insideRoot(abs) {
  let c = path.dirname(abs);
  while (!exists(c)) c = path.dirname(c);
  const rel = path.relative(realRoot, fs.realpathSync(c));
  return rel === "" || (rel !== ".." && !rel.startsWith(".." + path.sep) && !path.isAbsolute(rel));
}
function validate(o, i) {
  if (!o || !FIELDS[o.op]) return `operación ${i}: tipo desconocido`;
  for (const k of FIELDS[o.op]) if (typeof o[k] !== "string" || o[k] === "") return `operación ${i}: falta '${k}'`;
  const p = o.path;
  const segs = p.split("/");
  if (/^[\/]|^[A-Za-z]:|[\\*]/.test(p) || segs.some((s) => s === "" || s === "." || s === "..") || segs[0] === ".git")
    return `operación ${i}: ruta no permitida: ${p}`;
  if (!insideRoot(path.resolve(root, p))) return `operación ${i}: ruta fuera del repositorio: ${p}`;
  return null;
}
function state(o) {
  const abs = path.resolve(root, o.path);
  let st = null;
  try {
    st = fs.lstatSync(abs);
  } catch {
    st = null;
  }
  if (!st || !st.isFile()) return ["fail", `${o.path} no es un archivo regular`];
  const body = fs.readFileSync(abs, "utf8");
  if (body.includes(o.replace)) return ["skip", `${o.path} ya tiene el cambio`];
  const n = body.split(o.find).length - 1;
  return n === 1 ? ["do", `sustituiría 1 aparición en ${o.path}`] : ["fail", `${o.path}: el texto a sustituir aparece ${n} veces (se esperaba 1)`];
}
function run(o) {
  const abs = path.resolve(root, o.path);
  const body = fs.readFileSync(abs, "utf8");
  fs.writeFileSync(abs, body.replace(o.find, () => o.replace), "utf8");
  return fs.readFileSync(abs, "utf8").includes(o.replace);
}

const problems = OPERATIONS.length ? OPERATIONS.map(validate).filter(Boolean) : ["OPERATIONS está vacía"];
if (problems.length) usage(problems);
const tag = apply ? "" : "[DRY-RUN] ";
let done = 0;
let skipped = 0;
let failed = 0;
for (const o of OPERATIONS) {
  if (failed) {
    console.log(`${tag}[NO EJECUTADA] ${o.op} ${o.path}`);
    continue;
  }
  const [kind, text] = state(o);
  if (kind === "skip") {
    console.log(`${tag}[SKIP] ${text}`);
    skipped++;
    continue;
  }
  if (kind === "fail") {
    console.log(`${tag}[FAIL] ${o.op} ${o.path}: ${text}`);
    failed++;
    continue;
  }
  if (!apply) {
    console.log(`${tag}${text}`);
    done++;
    continue;
  }
  try {
    if (run(o)) {
      console.log(`[OK] ${o.op} ${o.path}`);
      done++;
    } else {
      console.log(`[FAIL] ${o.op} ${o.path}: la postcondición no se cumple`);
      failed++;
    }
  } catch (e) {
    console.log(`[FAIL] ${o.op} ${o.path}: ${e.message}`);
    failed++;
  }
}
console.log(`Resumen${apply ? "" : " (prueba, sin cambios)"}: ${done} ${apply ? "aplicadas" : "por aplicar"}, ${skipped} omitidas, ${failed} fallidas`);
process.exit(failed ? 1 : 0);
