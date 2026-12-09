# Spec author — feature 27-impedir-agentes-en-paralelo-y-definir-plan-b-de-primer-plano

**Resultado:** spec_ready

## Archivos escritos

- `specs/27-impedir-agentes-en-paralelo-y-definir-plan-b-de-primer-plano/requirements.md`:
  R1-R52 en EARS (ámbito harness), tabla de cobertura C1-C6, glosario y tabla de
  requisitos de la feature 9 que se modifican (R44, R46, R51, R58, R61).
- `specs/27-impedir-agentes-en-paralelo-y-definir-plan-b-de-primer-plano/design.md`:
  registro de agentes en curso en `<git dir>/harness/agentes_en_curso.json`
  (pendiente al lanzar, iniciada en `SubagentStart`, borrada en `SubagentStop`),
  bloqueo por `mkdir`, lógica de cada evento de `protocol.mjs`, mensajes exactos,
  comando de limpieza `--limpiar-registro` (solo el humano), cambios en
  `settings.json`, `init.mjs` y `leader.md` (texto del plan B), documentación, humo
  H1-H28, prueba en una sesión real, V1-V15, riesgos y 11 alternativas descartadas.
- `specs/27-impedir-agentes-en-paralelo-y-definir-plan-b-de-primer-plano/tasks.md`:
  T1-T14 (T6-T11 solo en el draft de enforcement).
- `specs/27-impedir-agentes-en-paralelo-y-definir-plan-b-de-primer-plano/feature.json`:
  `status` → `spec_ready`.
- `specs/27-impedir-agentes-en-paralelo-y-definir-plan-b-de-primer-plano/history.md`:
  entrada de la Bitácora.

## Preguntas abiertas para el humano

| Q | Pregunta | Propuesta por defecto |
|---|----------|-----------------------|
| Q1 | Una entrada pendiente (lanzamiento permitido, todavía sin `SubagentStart`) deja de contar a los 120 s. Sirve para que un lanzamiento denegado o cancelado no bloquee para siempre. ¿Te parece bien el plazo? | 120 s (R13, R15). |
| Q2 | Si un agente se interrumpe sin `SubagentStop`, su entrada queda huérfana: bloquea los agentes del flujo de esa sesión y deja `Stop` sin avisar hasta que se limpie. ¿Basta con el comando `node .claude/hooks/protocol.mjs --limpiar-registro`, que ejecutas tú fuera de Claude Code (rechaza ejecutarse con `CLAUDECODE` definida), o quieres además limpieza automática al abrir una sesión (`SessionStart`)? | Solo el comando. Una sesión nueva ya no cuenta las entradas de la anterior (R14, R26, R27; alternativa 6). |
| Q3 | Para que un explorer se lance mientras corre un agente del flujo que ya escribió (criterio C2), la regla del worktree limpio de los explorers se amplía: valen los cambios de la lista `"*"` y los de la lista de escritura del agente del flujo en curso. ¿De acuerdo? | Sí (R18, R19; modifica R46 de la feature 9). |
| Q4 | El criterio C4 admite dos opciones. El spec hace las dos: `Stop` no avisa mientras hay un agente del flujo en curso, y su mensaje remite al plan B para los casos que el registro no ve (p. ej. explorers en curso). ¿De acuerdo? | Las dos (R28-R30). |
| Q5 | Además del humo por comando (criterio C6), se pide una prueba en una sesión real tras la promoción: el leader lanza en un mismo mensaje dos `reviewer` (que solo ejecutan `sleep 20`) y un `general-purpose`, y se comprueba que un `reviewer` queda bloqueado y el explorer se ejecuta. ¿La incluimos? | Sí (R50, `design.md` §9.2). Confirma en Claude Code lo que el humo supone del payload de `SubagentStart`. |
| Q6 | Para cumplir «imponer, no pedir», el spec también cambia lo que los criterios no nombran: `scripts/init.mjs` exige el evento `SubagentStart`, `CHECKPOINTS.md` (C7), `docs/verification.md`, `docs/index.md` y `README.md`. ¿Los incluimos? | Sí (R31-R33, R45-R47). |

## Motivo del bloqueo (si aplica)

No aplica.
