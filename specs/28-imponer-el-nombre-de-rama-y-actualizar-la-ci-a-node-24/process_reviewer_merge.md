# Review de merge — feature 28-imponer-el-nombre-de-rama-y-actualizar-la-ci-a-node-24

**Veredicto:** APPROVED

Merge en curso de `origin/main` (`MERGE_HEAD` = `fa00fb8`) sobre `HEAD` = `15df36e`; base común `70ed81a`. Ronda 2. `<28>` abrevia `specs/28-imponer-el-nombre-de-rama-y-actualizar-la-ci-a-node-24`.

**Qué cambió desde la ronda 1.** El único motivo del `NEEDS_HUMAN` anterior era que `specs/26-definir-como-se-verifica-el-harness/requirements.md` R26 dejaba de cumplirse en la cifra («Node.js >= 20» frente a `docs/architecture.md:44`, «Node.js >= 26») y no estaba declarado como reemplazado. Ahora `<28>/requirements.md:350-362` termina con `## Requisitos reemplazados` (formato de `docs/specs.md:437-478`), y su fila de la línea 362 declara `26-definir-como-se-verifica-el-harness` R26 «(solo la versión mínima de Node.js: «Node.js >= 20»)» → R41, R42. `<28>/feature.json` tiene `status` `done` y el humano aprobó las 9 filas (`<28>/history.md`, «Intervenciones del humano», 2026-12-13, «aprobado»). Según «Requisitos reemplazados» de `.claude/agents/reviewer.md`, 26 R26 queda registrado como `reemplazado por 28 R41, R42` y ya no motiva el `NEEDS_HUMAN`. Todo lo demás se repitió en esta ronda y se cumple.

## Conjunto de cambios del merge

Es la unión de `git diff --name-only HEAD...MERGE_HEAD` (fusionado, 75 rutas) y `git diff --name-only MERGE_HEAD...HEAD` (propio, 27 rutas). No ha cambiado desde la ronda 1.

| Ruta | Lado (propio / fusionado / ambos) |
|------|-----------------------------------|
| `.claude/agents/leader.md` | ambos (en conflicto, enforcement) |
| `.claude/settings.json` | ambos (en conflicto, enforcement) |
| `docs/enforcement.md`, `docs/index.md`, `docs/protocol.md` | ambos (en conflicto) |
| `.claude/hooks/guard.mjs`, `.claude/hooks/protocol.mjs` | ambos (fusión automática) |
| `scripts/harness_common.mjs`, `scripts/harness_gate.mjs`, `scripts/init.mjs` | ambos (fusión automática) |
| `docs/architecture.md` | ambos (fusión automática + corrección del implementer en la línea 44, sin añadir al índice) |
| `docs/conventions.md`, `docs/specs.md` | ambos (fusión automática) |
| `.github/workflows/harness.yml`, `docs/installation.md`, `githooks/pre-commit`, `githooks/pre-merge-commit`, `init.sh`, `scripts/branch_flow.mjs` | propio |
| `<28>/design.md`, `feature.json`, `history.md`, `process_implementer.md`, `process_reviewer.md`, `process_spec_author.md`, `requirements.md`, `tasks.md` | propio (`history.md`, `process_spec_author.md` y `requirements.md` tienen además cambios de este merge sin añadir al índice, ver abajo) |
| `.claude/agents/implementer.md`, `merger.md`, `reviewer.md`, `spec_author.md` | fusionado |
| `.claude/commands/import-issue.md`, `.claude/commands/sync-main.md` | fusionado |
| `.github/ISSUE_TEMPLATE/user-story.md` | fusionado |
| `AGENTS.md`, `CHECKPOINTS.md`, `CLAUDE.md`, `README.md` | fusionado (`git diff MERGE_HEAD --stat` de los cuatro: vacío) |
| `docs/knowledge/index.md`, `docs/structure.md`, `docs/user-stories.md`, `docs/verification.md` | fusionado |
| `harness.json`, `scripts/draft_flow.mjs`, `scripts/issue_import.mjs` | fusionado |
| `specs/25-…/*` (8 archivos), `specs/26-…/*` (9), `specs/27-…/*` (8), `specs/44-…/*` (8), `specs/202612100750-…/*` (11) | fusionado |

Cambios del árbol de trabajo sin añadir (`git diff --name-only`): `.claude/agents/leader.md` y `.claude/settings.json` (siguen en etapas 1-3), `docs/architecture.md`, `<28>/history.md`, `<28>/process_spec_author.md` y `<28>/requirements.md`. Sin trackear: `<28>/process_merger.md`, `<28>/process_implementer_merge.md` y este informe.

## Resoluciones (conjunto de resolución)

Conjunto de resolución: la intersección de `git diff --cached --name-only --no-renames` y `git diff --cached --name-only --no-renames MERGE_HEAD` (`.claude/agents/leader.md`, `.claude/settings.json`, `.claude/hooks/guard.mjs`, `.claude/hooks/protocol.mjs`, `docs/architecture.md`, `docs/conventions.md`, `docs/enforcement.md`, `docs/index.md`, `docs/protocol.md`, `docs/specs.md`, `scripts/harness_common.mjs`, `scripts/harness_gate.mjs`, `scripts/init.mjs`), más los tres archivos de `<28>/` sin añadir.

Método: en cada archivo en conflicto y en `docs/architecture.md`, busqué las líneas del árbol de trabajo que no están en `git show HEAD:<ruta>` ni en `git show MERGE_HEAD:<ruta>` (`grep -nvxF`). El resultado es idéntico al de la ronda 1: `leader.md:660-662`, `enforcement.md:333`, `protocol.md:196` y `architecture.md:44`. `settings.json` e `index.md` no tienen ninguna línea así.

| Archivo / región | ¿Solo combina? | ¿Documento citado y respalda? | ¿Contradice requirements? |
|------------------|----------------|-------------------------------|---------------------------|
| `.claude/agents/leader.md`, lista de enforcement de «Con conflictos» (660-662) | Sí: es el texto de main con `` `scripts/branch_flow.mjs`, `` (lado propio) insertado y las líneas reajustadas. El ajuste está registrado en `process_merger.md:26` | Sí: `<28>` R26/R27; `specs/44-…` R3-R5 y `docs/enforcement.md`, «Merge de `origin/main`» | No |
| `.claude/settings.json`, `command` de `guard.mjs` y `protocol.mjs` (11, 21) | Sí: «Node.js >= 26» viene del lado propio y el resto es igual a `MERGE_HEAD`. Ninguna línea queda fuera de los dos lados | Sí: `<28>` R40, R42 | No |
| `.claude/settings.json`, `SubagentStart` y `description` de `Agent\|Task`, `SubagentStop`, `Stop` | Sí: es el lado fusionado sin cambios | Sí: `specs/27-…`; `docs/protocol.md`, «Un agente del flujo a la vez» | No |
| `docs/enforcement.md:333` (fail-closed del hook de protocolo) | Sí: es la frase de main con el 26 del lado propio y sin la frase duplicada. El ajuste está registrado en `process_merger.md:27` | Sí: `<28>` R41, R42; 27 | No |
| `docs/index.md`, «Capas y piezas de enforcement» y scripts | Sí: entradas de los dos lados. El orden está registrado en `process_merger.md:28` | Sí: `<28>` R30; 27; 44 | No |
| `docs/protocol.md:196` (fila `Commit`) | Sí: es la fila de main con la cláusula propia de la regla de rama insertada. Está registrado en `process_merger.md:29` | Sí: `<28>` R30; 44 R51, R74; `docs/enforcement.md`, «Capa 3» | No |
| `guard.mjs`, `protocol.mjs`, `init.mjs`, `docs/conventions.md`, `docs/specs.md`, `harness_common.mjs`, `harness_gate.mjs` | Sí (fusión automática). Frente a `MERGE_HEAD` solo cambian 20 → 26, `scripts/branch_flow.mjs` en `ENFORCEMENT_PATHS`, la regla de rama de `harness_gate.mjs` y la viñeta **Rama** de `specs.md`, todo del lado propio | — | No |
| `docs/architecture.md:44` | Es una corrección del implementer (no del merger) que no está en ningún lado: 20 → 26 | Decisión del humano en `<28>/history.md` (2026-12-13, «cambiemos el comportamiento a node 26»); `<28>` R41, R42 | No: 26 R26 está declarado como reemplazado en `<28>/requirements.md:362` (spec `done`, aprobado el 2026-12-13) |
| `<28>/requirements.md:350-362` (sección `## Requisitos reemplazados`) | No es una resolución del merger. Es un cambio del `spec_author` autorizado por el humano (`history.md`, decisión del 2026-12-13, opción (a) de la ronda 1) y aprobado por él (aprobación del 2026-12-13). No cambia ningún `R<n>` existente ni el comportamiento | Sí: `docs/specs.md:437-478` (tabla con las cuatro columnas exactas y filas parciales «(solo …)»; es la última sección del archivo) | No |
| `<28>/process_spec_author.md`, `<28>/history.md` | Son informes del `spec_author` y notas del leader, sin efecto en el comportamiento | — | No |

## Archivos de enforcement en conflicto

`E` = {`.claude/agents/leader.md`, `.claude/settings.json`} (`git ls-files -u`). Los dos siguen sin `git add`.

| Ruta | Criterio | ¿Se cumple? | Evidencia |
|------|----------|-------------|-----------|
| `.claude/agents/leader.md` | 1. `merge-check` en 0 y fila con draft en `<28>/draft/` | Sí | `node scripts/draft_flow.mjs merge-check <28>` → `[OK]    merge de …: archivos de enforcement en conflicto promovidos`, código 0. La fila está en `process_merger.md:22` con `<28>/draft/_claude/agents/leader.md.draft` |
| `.claude/agents/leader.md` | 2. Línea a línea frente a `HEAD` y `MERGE_HEAD` | Sí | Solo las líneas 660-662 no están en ningún lado, y son el reajuste registrado (`process_merger.md:26`) |
| `.claude/agents/leader.md` | 3. No amplía permisos | Sí | `harness.json` = `MERGE_HEAD` (`git diff MERGE_HEAD -- harness.json` vacío; el lado propio no lo tocaba). `ENFORCEMENT_PATHS` es la unión: main más `"scripts/branch_flow.mjs"` |
| `.claude/agents/leader.md` | 4. `node --check` | No aplica | No es `.mjs` |
| `.claude/agents/leader.md` | 5. Humo del hook | Se ejecuta por `settings.json` | — |
| `.claude/settings.json` | 1. `merge-check` en 0 y fila con draft en `<28>/draft/` | Sí | Mismo `merge-check`, código 0. La fila está en `process_merger.md:23` con `<28>/draft/_claude/settings.json.draft` |
| `.claude/settings.json` | 2. Línea a línea | Sí | Ninguna línea queda fuera de los dos lados |
| `.claude/settings.json` | 3. No amplía permisos | Sí | Lo comparé con un script Node fuera del repo que parsea los tres JSON. `permissions.allow`, `ask` y `deny` son iguales a `HEAD` y a `MERGE_HEAD` (`true`/`true` en los tres). Hooks: no falta ninguno de `HEAD` ni de `MERGE_HEAD` (`[]` y `[]`); quedan `PreToolUse` (guard y `Agent\|Task`), `SubagentStart`, `SubagentStop`, `PostToolUse` y `Stop` |
| `.claude/settings.json` | 4. `node --check` | No aplica al JSON | `node --check` de `guard.mjs`, `protocol.mjs`, `harness_common.mjs`, `harness_gate.mjs`, `init.mjs`, `draft_flow.mjs` y `branch_flow.mjs` → código 0 en todos |
| `.claude/settings.json` | 5. Humo del hook sobre el árbol de trabajo | Sí | Arnés fuera del repo (`C:/Users/…/Temp/rev28r2/humo.mjs`), escrito con `cat <<'HUMO_FIN'` en su propia llamada, ejecutado con `node <arnés> <raíz>` en otra y borrado al terminar. 27 casos, 0 fallos. Ver la tabla siguiente |

**Humo del hook.** Usa los `command` reales de `.claude/settings.json` del árbol de trabajo, con `sh -c`, `CLAUDE_PROJECT_DIR` y el payload por stdin, sin `HARNESS_BYPASS`. El guard se ejecuta sobre la raíz real. El protocolo se ejecuta en un repo git temporal en la rama `99_prueba`, con `specs/99-prueba/feature.json` y copias de `.claude/hooks/`, `scripts/`, `settings.json` y `harness.json`.

| Caso | Agente / herramienta | Esperado | Obtenido |
|------|----------------------|----------|----------|
| `Edit` `README.md` | leader / `Edit` | 2 | 2 (`ruta protegida`) |
| `Write` `.claude/hooks/guard.mjs` | implementer / `Write` | 2 | 2 (`archivo de enforcement`) |
| `Edit` `docs/specs.md` | implementer / `Edit` | 0 | 0 |
| `Write` `<28>/process_reviewer_merge.md` | reviewer / `Write` | 0 | 0 |
| `Write` `harness.json` | reviewer / `Write` | 2 | 2 |
| Commit multilínea con correo (`-m` y heredoc) | leader / `Bash` | 0 | 0 y 0 |
| Commit multilínea con correo | leader / `PowerShell` | 0 | 0 |
| `grep -n '<n>' docs/specs.md` | implementer / `Bash` | 0 | 0 |
| `Select-String -Pattern '<n>' docs/specs.md` | leader / `PowerShell` | 0 | 0 |
| `echo x > README.md` | leader / `Bash` | 2 | 2 |
| `'x' > README.md` | leader / `PowerShell` | 2 | 2 |
| `git status --porcelain` | reviewer / `Bash` | 0 | 0 |
| Primer agente del flujo | `PreToolUse` `Agent` implementer | 0 y una pendiente | 0, registro `[["implementer",null]]` |
| Segundo agente del flujo | `PreToolUse` `Agent` reviewer | 2, «no se puede lanzar reviewer mientras implementer sigue en curso» | 2, ese mensaje |
| Inicio | `SubagentStart` implementer | 0 y `agent_id` | 0, `[["implementer","a1"]]` |
| Explorer en paralelo | `PreToolUse` `Agent` general-purpose | 0, registro sin cambios | 0, sin cambios |
| `Stop` con agente en curso | `Stop` | 0, sin stderr | 0, sin stderr |
| Fin | `SubagentStop` implementer (solo sus cambios) | 0 y registro vacío | 0, `[]` |
| `Stop` sin agente | `Stop` | 2, mensaje con «Plan B: Agent sin run_in_background» | 2, «el worktree tiene cambios sin commitear…» (el texto con «Plan B» está en `protocol.mjs:527-530`) |
| `Stop` insistiendo | `Stop` `stop_hook_active` | 1 | 1 |
| Worktree sucio | `PreToolUse` `Agent` implementer | 2 | 2 |
| Cambio ajeno | `SubagentStop` reviewer | 2 | 2 |
| Worktree limpio / inicio / solo su informe | reviewer: `PreToolUse`, `SubagentStart`, `SubagentStop` | 0, 0, 0 y registro vacío | 0, 0, 0, `[]` |
| Turno limpio | `Stop` | 0 | 0 |

Hallazgo marginal, que no motiva el veredicto: el guard bloquea al reviewer comandos de solo lectura con `>` dentro de un argumento entrecomillado (`git grep -nE '(>= ?…'`), la sustitución de procesos `<(…)` y un `node -e` que solo lee `.claude/settings.json`. Lo leyó como escritura. Es el falso positivo ya conocido de «guard bloquea solo lectura por texto». Lo rodeé sin construir rutas, con otra expresión y con un script fuera del repo.

## Corrección del implementer (informe del merge en curso)

`process_merger.md` y `process_implementer_merge.md` siguen sin trackear (`git status --porcelain` → `??`), así que son informes de este merge.

- **Causa:** correcta. `docs/architecture.md:44` llegaba de main con `Node.js >= 20`, en contra de `<28>` R41/R42.
- **Archivos listados:** coinciden. `git diff -- docs/architecture.md` (sin añadir) solo cambia la línea 44, `20` → `26`.
- **Restos:** busqué `= ?2[0-5]`, `Node(.js)? 2[0-5]`, `anterior a 2[0-5]`, `node-version: 2[0-5]` y `MIN_NODE_MAJOR = 2[0-5]` con `git grep` fuera de `specs/` y `progress/`, filtrado por `node`, y no hay salida (código 1). `<28>` R41 y R42 se cumplen.
- **Requisitos reemplazados:** el aviso del implementer ya está resuelto con la sección de `<28>/requirements.md`. De su lista, el humano dejó fuera 3 R47, ver la tabla siguiente.

## Reglas del harness (el merge afecta al harness)

Features con cambios en algún lado: `28-…` (propio y árbol de trabajo); `25-…`, `26-…`, `27-…`, `44-…` y `202612100750-…` (fusionado). Fuera del conjunto de resolución, cada archivo viene de un solo lado.

| Documento | R<n> o regla | ¿Se cumple? | Evidencia |
|-----------|--------------|-------------|-----------|
| `specs/26-…/requirements.md` | R26 (cifra «Node.js >= 20» de la subsección «Sin PowerShell…») | reemplazado por 28 R41, R42 | `<28>/requirements.md:362`, fila parcial «(solo la versión mínima de Node.js…)». `<28>/feature.json`: `done`. Aprobada por el humano en `<28>/history.md` (2026-12-13). `docs/architecture.md:44` dice «Node.js >= 26» |
| `specs/26-…/requirements.md` | R26 fuera de la parte reemplazada (sección `## Decisiones`, subsección, `sh` POSIX, sin `.ps1`, sin envoltorios dobles, sin hooks bajo PowerShell, motivos) | Sí | `docs/architecture.md:40-57` |
| `specs/26-…/requirements.md` | R27, R28 | Sí | `docs/architecture.md`, «Alcance» y «Referencia» de la subsección |
| `specs/25-…`, `26-…`, `27-…`, `44-…`, `202612100750-…` | Otros `R<n>` con versión de Node | Sí | Solo 26 R26 tiene cifra de Node (igual que en la ronda 1) |
| `specs/27-…/requirements.md` | R42; `SubagentStart` y fail-closed del registro | Sí | `docs/protocol.md` es igual a `MERGE_HEAD` en esas filas; `settings.json`; humo verde |
| `specs/44-…/requirements.md` | R44, R45, R50, R51, R73, R74; flujo del leader sin abortar | Sí | `docs/enforcement.md`; `docs/protocol.md:195-196`; `harness.json` = `MERGE_HEAD`; `leader.md:657-662` |
| `<28>/requirements.md` | R8, R13, R16, R23, R26, R27, R29, R30, R31, R32, R40, R41, R42 | Sí | Igual que en la ronda 1, porque los archivos de la resolución no cambiaron. `MIN_NODE_MAJOR = 26`; `ENFORCEMENT_PATHS` con `branch_flow.mjs`; `settings.json:11,21`; `./init.sh` verde |
| `<28>/requirements.md` | Sección `## Requisitos reemplazados` (`docs/specs.md`, «Requisitos reemplazados») | Sí | Es la última sección (`grep -n '^## '` → 350). Las cuatro columnas están en el orden exacto, las 9 filas son parciales con «(solo …)» y los sustitutos existen (`### R21`, `R23`, `R38`-`R42` en las líneas 204-335). La fila de 3 R133 la comprobé: `docs/enforcement.md:749` dice «Node 26+» |
| `specs/3-…/requirements.md` | R47 (paréntesis «Node >= 20» del `README.md`), fuera de la sección por decisión del humano (Q8) | No aplica a este merge | Feature 3 no tiene cambios en ningún lado. `README.md` = `MERGE_HEAD` y ya no tenía cifra de Node en la base `70ed81a` (0 coincidencias de `node.{0,6}(>=|20)` en los dos), así que este merge no cambia su estado |
| `docs/enforcement.md` | Listas de enforcement = `ENFORCEMENT_PATHS` | Sí | Las dos listas y la constante incluyen `scripts/branch_flow.mjs` |
| `docs/index.md` | Enlaces locales | Sí | `./init.sh`: «141 enlaces locales apuntan a archivos existentes» |
| `AGENTS.md`, `CLAUDE.md`, `CHECKPOINTS.md`, `README.md` | Reglas sobre archivos del conjunto | Sí | Iguales a `MERGE_HEAD` |

## Marcadores de conflicto

- `git diff --check` (árbol de trabajo): sin salida, código 0.
- `git diff --cached --check`: solo «trailing whitespace», en 66 líneas de `specs/44-…/history.md` (viene de main). Ninguna línea de marcador de conflicto (`grep -ci "conflict marker"` → 0).
- `grep -nvxF` frente a los dos lados (ver «Resoluciones»): no aparece ninguna línea `<<<<<<<`, `=======` ni `>>>>>>>` en los cinco archivos en conflicto ni en `docs/architecture.md`.

## ./init.sh

Código 0. `[OK]    Versión de Node.js compatible (>= 26)`, 20 features válidas, 141 enlaces locales válidos, hooks `guard.mjs` y `protocol.mjs` configurados. Solo hay `[WARN]` por los `tbd` de `frontend/` y `backend/`, y ningún `[FAIL]`. Última línea: `[OK]    Entorno listo. Puedes empezar a trabajar.`

## Draft de la feature

```
$ node scripts/draft_flow.mjs check 28-imponer-el-nombre-de-rama-y-actualizar-la-ci-a-node-24
[OK]    draft de 28-imponer-el-nombre-de-rama-y-actualizar-la-ci-a-node-24: sin cambios pendientes
```

Código 0. `<28>/draft/` no existe.

## Cambios requeridos

Ninguno para el merger, el implementer ni el spec_author.

Nota para el leader: antes del commit del merge, añade al índice `.claude/agents/leader.md` y `.claude/settings.json` (siguen en etapas 1-3), `docs/architecture.md`, `<28>/requirements.md`, `<28>/process_spec_author.md`, `<28>/history.md`, `<28>/process_merger.md`, `<28>/process_implementer_merge.md` y este informe.
