# Spec author — feature 11-definir-permisos-modelo-y-effort-de-cada-agente

**Resultado:** spec_ready

## Archivos escritos

- `specs/11-definir-permisos-modelo-y-effort-de-cada-agente/requirements.md` — R1-R60 en
  seis bloques (A permisos, B modelo/effort, C PowerShell, D draft, E tabla,
  F verificación) y la tabla de requisitos de features anteriores que se reemplazan
  o modifican.
- `specs/11-definir-permisos-modelo-y-effort-de-cada-agente/design.md` — estado de
  partida, campos de Claude Code verificados y no verificados, análisis de modelos,
  cambios en guard/`harness_common`/`init`, análisis y propuesta del draft (comparado
  con las acciones humanas por script), arranque, alternativas descartadas y checklist.
- `specs/11-definir-permisos-modelo-y-effort-de-cada-agente/tasks.md` — T1-T16.
- `specs/11-definir-permisos-modelo-y-effort-de-cada-agente/feature.json` — `status` → `spec_ready`.
- `specs/11-definir-permisos-modelo-y-effort-de-cada-agente/history.md` — entrada en la Bitácora.

### Hallazgos para el humano

- **PowerShell (C3): ya resuelto en node-migration** (feature 3, R11-R16, R58, R65-R67).
  `PowerShell` está en el `matcher` del guard y en `permissions.ask`. Solo se extiende la
  regla nueva (R6) y se verifica (R55). Los huecos conocidos (`Start-Process`,
  `iex $var`, `-EncodedCommand`) siguen documentados y no entran en esta feature.
- **C1 ya existía en gran parte** (`agent_write_paths` desde la feature 3). El hueco
  real es que el `implementer` puede reescribir en caliente el guard, `harness_common.mjs`,
  `settings.json` y su propia lista en `harness.json`. Lo cierra el draft.
- **Frontmatter verificado** con el changelog local de Claude Code 2.1.339
  (`~/.claude/cache/changelog.md`): `model` (alias o id completo) y `effort` (`low`,
  `medium`, `high`, `xhigh`, `max`) en subagentes. No verificado: si el leader (hilo
  principal vía `"agent": "leader"`) aplica `effort:`; la precedencia de los parámetros
  `model`/`effort` de `Agent` frente al frontmatter; la recarga en caliente de
  `.claude/agents/*.md`. Detalle en `design.md` §2.
- **Modelos:** de acuerdo con la sugerencia del issue (leader sonnet/medium
  recomendado y no fijado; spec_author y reviewer opus/high, ya fijados; implementer
  sonnet/high; merger sonnet/medium). Motivos en `design.md` §3.
- **Leader y parámetros de `Agent`:** con `model`/`effort` en el frontmatter de los
  cuatro subagentes, el leader no necesita pasarlos al lanzarlos (R21). Hoy hay una
  instrucción de memoria de pasar opus/high al `spec_author` y al `reviewer`; quedaría
  sustituida por el frontmatter.
- **Arranque:** el primer cambio que bloquea el enforcement impide al implementer
  escribir el segundo, así que `harness_common.mjs` y `guard.mjs` de esta feature se
  escriben en el draft y tú los promueves (la feature usa su propio mecanismo).

## Preguntas abiertas para el humano

| Q | Pregunta | Propuesta por defecto |
|---|----------|-----------------------|
| Q1 | ¿Adoptas el draft de enforcement y en qué momento se promueve? (a) **antes del reviewer**: el implementer termina, tú ejecutas la línea de Git Bash y el reviewer revisa lo ya activo; (b) **tras `APPROVED`**, como dice el criterio: hace falta otra revisión después de copiar (la prueba con agentes reales y el humo con el `command` real solo valen con el guard activo); (c) sin draft. | (a). Mantiene tu propuesta (copia manual con un comando de Git Bash, que genera `node scripts/draft_flow.mjs command <name>` y termina con una comprobación `check`) y no añade un segundo review. Coste: las reglas se activan antes del veredicto; se deshacen con `git checkout -- <rutas>`. Con (c) se retiran el bloque D y R3-R12. |
| Q2 | Alcance del draft: ¿todo `ENFORCEMENT_PATHS` o solo `.claude/`, `harness.json` y `githooks/` del criterio? | Todo `ENFORCEMENT_PATHS` (+ `scripts/draft_flow.mjs`): `harness_common.mjs` lo importa el guard e `init.mjs` corre en los hooks `PostToolUse` y `Stop`, así que también se aplican en caliente. `docs/`, `AGENTS.md`, `README.md` y el sistema se siguen editando in situ. |
| Q3 | C6 pide «tests»; el harness no tiene tests desde la feature 3 (R74). ¿Se sustituye por el checklist reproducible (humo por agente con `Write`/`Bash`/`PowerShell`, agentes reales, `draft_flow.mjs` e `init` en repos temporales, comparación diferencial)? | Sí, como se hizo con C7 en la feature 10 (R55-R60). |
| Q4 | Implementer `sonnet`/`high`: ¿fijo, o `opus` para las features que cambian el guard o `harness_common.mjs`? | Fijo `sonnet`/`high`. Revisarlo si las vueltas implementer ↔ reviewer suben en features del guard. |
| Q5 | ¿Fijar `model`/`effort` del leader en su frontmatter? (El ajuste `agent` aplica el `model` del agente al hilo principal; el `effort` no está verificado.) | No: el criterio dice que hereda los del chat. Se documenta `sonnet`/`medium` (`/model sonnet`, `/effort medium`) y `init` falla si `leader.md` los declara (R19). |
| Q6 | Forma de la ruta de draft: `specs/<name>/draft/_claude/hooks/guard.mjs.draft` (`_` por el `.` inicial y sufijo `.draft`) en lugar del espejo literal `specs/<name>/draft/.claude/hooks/guard.mjs`. | La forma con `_` y `.draft`: `Grep` no ve carpetas ocultas y Claude Code carga los `CLAUDE.md` anidados al leer su subárbol (`design.md` §5.3). |
| Q7 | La línea de promoción es una sola línea encadenada con `&&` (`mkdir -p`, `cp`, `rm` y al final `node scripts/draft_flow.mjs check`). ¿Te sirve así o prefieres un comando por línea? | Una sola línea: se pega de una vez y se detiene en el primer error. |

## Motivo del bloqueo (si aplica)

No aplica.
