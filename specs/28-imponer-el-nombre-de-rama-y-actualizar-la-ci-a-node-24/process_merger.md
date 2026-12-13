# Merge — feature 28-imponer-el-nombre-de-rama-y-actualizar-la-ci-a-node-24

**Resultado:** resolved

`<28>` abrevia `specs/28-imponer-el-nombre-de-rama-y-actualizar-la-ci-a-node-24`.
origin/main fusionado: `fa00fb8`.

| Ruta | Región | Propio | Fusionado | Decisión | Justificación (documento citado) | Clasificación |
|------|--------|--------|-----------|----------|----------------------------------|---------------|
| `.claude/agents/leader.md` | Lista de archivos de enforcement de «Sincronizar con main» > «Tras el comando de merge» | Añade `scripts/branch_flow.mjs` a la lista; con un conflicto de enforcement, `git merge --abort` | Reescribe el flujo: neutralización, `merger` en el draft y promoción, sin abortar; lista sin `branch_flow.mjs` | Combinación: flujo de main con `scripts/branch_flow.mjs` en su lista, después de `draft_flow.mjs` | `<28>/requirements.md` R26, R27 y `<28>/design.md` §6.7; `specs/44-definir-como-se-resuelven-en-sync-main-los-conflictos-de-merge-en-archivos-de-enforcement/requirements.md` y `docs/enforcement.md`, «Merge de `origin/main`» | textual |
| `.claude/agents/leader.md` | Resto del archivo | Sin cambios desde la base | «¿harness o app?», requisitos reemplazados, plan B, importación de issues, issues sugeridos y merge con enforcement | Fusionado | Solo lo cambia main; `specs/25-…`, `specs/27-…`, `specs/44-…` y `specs/202612100750-…` (`requirements.md`) | textual |
| `.claude/settings.json` | `command` de `guard.mjs` y de `protocol.mjs` (`PreToolUse`) | `Node.js >= 26` en los dos mensajes | `Node.js >= 20` (sin cambio desde la base) | Propio | `<28>/requirements.md` R40, R42 | textual |
| `.claude/settings.json` | `SubagentStart` y las `description` de `Agent\|Task`, `SubagentStop` y `Stop` | Sin cambios desde la base | Hook `SubagentStart` y descripciones de «un agente del flujo a la vez» | Fusionado | `specs/27-impedir-agentes-en-paralelo-y-definir-plan-b-de-primer-plano/requirements.md`; `docs/protocol.md`, «Un agente del flujo a la vez» | textual |
| `docs/enforcement.md` | «Capa 2 — hook de protocolo `protocol.mjs`», párrafo «Fail-closed» | No bloqueo de `SubagentStop` y `Stop`; `Node anterior a 26` | Añade el fail-closed del registro y `SubagentStart`; `Node anterior a 20` | Combinación: párrafo de main (ya incluye la frase propia sobre `SubagentStop` y `Stop`) con la mínima 26 | `<28>/requirements.md` R41, R42 y `<28>/design.md` §7.4; `specs/27-…/requirements.md` | textual |
| `docs/index.md` | «Capas y piezas de enforcement»: `protocol.mjs`, `registro de agentes en curso`, `Regla de rama` | `protocol.mjs` anterior y entrada nueva `Regla de rama` | `protocol.mjs` nuevo y entrada nueva `registro de agentes en curso` | Combinación: `protocol.mjs` y `registro…` de main, seguidas de `Regla de rama` | `<28>/requirements.md` R30 y `<28>/design.md` §6.6; `specs/27-…/requirements.md` | textual |
| `docs/index.md` | «Comandos y skills del leader»: `branch_flow.mjs`, `draft_flow.mjs` | `branch_flow.mjs` con la regla de rama; `draft_flow.mjs` anterior | `branch_flow.mjs` anterior; `draft_flow.mjs` con `merge-*` | Combinación: `branch_flow.mjs` propio y `draft_flow.mjs` de main | `<28>/requirements.md` R30 y `<28>/design.md` §6.6; `specs/44-…/requirements.md` | textual |
| `docs/protocol.md` | «Puntos de control»: filas `Promoción en un merge` y `Commit` | `Commit` con la regla de rama | Fila nueva `Promoción en un merge` y `Commit` con las condiciones del merge | Combinación: fila nueva de main y fila `Commit` de main con la cláusula de la regla de rama | `<28>/requirements.md` R30 y `<28>/design.md` §6.3; `specs/44-…/requirements.md`; `docs/enforcement.md`, «Capa 3 — chequeo en git» | textual |

## Archivos de enforcement
| Ruta | Ruta de draft |
|------|---------------|
| `.claude/agents/leader.md` | `specs/28-imponer-el-nombre-de-rama-y-actualizar-la-ci-a-node-24/draft/_claude/agents/leader.md.draft` |
| `.claude/settings.json` | `specs/28-imponer-el-nombre-de-rama-y-actualizar-la-ci-a-node-24/draft/_claude/settings.json.draft` |

## Ajustes sintácticos
- `.claude/agents/leader.md` (draft): reajuste de las líneas de la lista de enforcement al insertar `scripts/branch_flow.mjs`.
- `docs/enforcement.md`: se elimina la frase duplicada sobre `SubagentStop` y `Stop`; en la frase de main, `20` pasa a `26` (la cifra del lado propio).
- `docs/index.md`: orden de las entradas (`protocol.mjs`, `registro de agentes en curso`, `Regla de rama`).
- `docs/protocol.md`: la cláusula de la regla de rama se inserta en la fila `Commit` de main.

## Observaciones (archivos sin conflicto, no modificados)

1. **Resto de la mínima 20:** `docs/architecture.md:44` («Sin PowerShell para ejecutar el harness», `Node.js >= 20`), que llega de main. Contradice `<28>/requirements.md` R42 (y el criterio de R41). A la vez, la cifra es texto literal de `specs/26-definir-como-se-verifica-el-harness/requirements.md` R26, y `<28>/requirements.md` no tiene la sección `## Requisitos reemplazados` que lo declare. Cambiarla a 26 queda fuera del alcance del merger; conviene que el leader lo resuelva (implementer en modo merge o consulta al humano).
2. En la búsqueda de `Node ... 20|24` y `>= 20|24` fuera de `specs/` y `progress/` no aparece otro resto. Los hooks `guard.mjs` y `protocol.mjs` y `MIN_NODE_MAJOR` quedan en 26.
3. `git diff --cached --check` sale con código 2 por «trailing whitespace» en `specs/44-…/history.md`, que viene de main; la parte visible de la salida no muestra marcadores de conflicto. `git diff --check` sale limpio.
