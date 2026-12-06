# Informe del implementer — 202612052042-fix-issue-import-acceptance

**Estado:** T1-T7 hechas; T8 hecha a medias (script generado, pendiente de acción humana). T9-T12 pendientes de esa acción.
Ámbito harness: sin tests; evidencia = comprobaciones reproducibles.

## Archivos tocados

- `scripts/issue_import.mjs` (T1-T5): `CHECKBOX_RE`, `ATX_RE`, `BOLD_RE`, `SLUG_RE`, `NAME_RE`, `NO_CRITERIA_MSG`, `headingOf`, `isCriteriaHeading`, `extractAcceptance(body)`, `featureName`, `isValidTimestamp`, `nameErrors`, `checkNames`; `createFeature(root, issue, slug)` con orden slug → duplicado → acceptance no vacío → carpeta; uso de `--name <slug>`. Eliminados `CHECKLIST_RE` y el fallback al título.
- `scripts/init.mjs` (T5): carga `checkNames` con fallback y lo añade en la sección 3.
- `docs/specs.md`, `docs/conventions.md`, `.claude/agents/leader.md`, `.claude/commands/import-issue.md` (T6); `docs/enforcement.md` (T7, operación `move`).
- `progress/human_actions/202612052042-fix-issue-import-acceptance/T8.mjs` (T8).
- `specs/202612052042-fix-issue-import-acceptance/{tasks.md,history.md,process_implementer.md}`.
- No tocados: `guard.mjs`, `harness_common.mjs`, `harness.json`, `.claude/settings.json`.

## Acciones humanas

### T8 — renombrar 3 carpetas de otras features y añadir la nota de R19

- **Operación intentada:** `git mv`/mover `specs/harness_guard`, `specs/github-issue-import` y `specs/migrar-los-...` (el leader indicó que el guard lo bloquea y no se esquiva). No se intentó ninguna escritura sobre esas carpetas: se pasó directamente al script.
- **Mensaje esperado del guard:** `[harness] Bloqueado: ... no está en agent_write_paths de implementer ...` (archivos como `requirements.md`, `design.md`, `process_reviewer.md` de otras features no están en mi lista).
- **Script:** `progress/human_actions/202612052042-fix-issue-import-acceptance/T8.mjs`
- **`git hash-object`:** `bfa5b74fe88cd13a9aa3d7b30eb2a55da351bbb7`
- **`OPERATIONS`:**
  1. `move` `specs/harness_guard` -> `specs/202612051440-harness-guard`
  2. `move` `specs/github-issue-import` -> `specs/202612051515-github-issue-import`
  3. `move` `specs/migrar-los-scripts-del-harness-de-python-a-node-js` -> `specs/3-migrar-los-scripts-del-harness-de-python-a-node-js`
  4. `replace` en `specs/202612051515-github-issue-import/requirements.md`: `"## R13\n"` -> nota de R19 + `"## R13\n"` (una aparición)
- **Prefijos recalculados (R37)** con `git log --diff-filter=A --format="%h %ad" --date=format:%Y%m%d%H%M -- specs/<nombre>/feature.json | tail -1`: `harness_guard` -> `40b3cb9 202612051440`; `github-issue-import` -> `4274add 202612051515`. La tercera usa `"issue": 3`.
- **Prueba (sin argumentos):** `node progress/human_actions/202612052042-fix-issue-import-acceptance/T8.mjs` -> 4 líneas `[DRY]`, código 0.
- **Aplicar (humano, en su terminal, fuera de Claude Code):** `node progress/human_actions/202612052042-fix-issue-import-acceptance/T8.mjs --apply`
- **Postcondiciones:** `specs/harness_guard`, `specs/github-issue-import` y `specs/migrar-los-...` no existen; existen las tres carpetas nuevas; en `specs/202612051515-github-issue-import/requirements.md` la nota de R19 está inmediatamente antes de `## R13`; una segunda ejecución con `--apply` sale todo `[SKIP]`.
- **Estado de `./init.sh`:** en rojo hasta aplicar el script, con 3 `[FAIL]` de `name` (efecto esperado de R23; se resuelve con T9, que cambia los `name`).

### Pasos para el leader tras `--apply` (T9-T12 las hace el implementer en segunda invocación)

1. Comprobar postcondiciones (arriba).
2. Relanzar al implementer: T9 (`name` en 3 `feature.json` + entrada de Bitácora R34), T10 (`_bootstrap.md`), T11 (comprobaciones restantes + humo del hook), T12 (`./init.sh` verde, plan de commits, borrar `progress/human_actions/202612052042-fix-issue-import-acceptance/`).

## Comprobaciones reproducibles hechas (T1-T5; parte de T11)

Scripts efímeros fuera del repo: `C:\Users\rogar\AppData\Local\Temp\claude\s\476690210223\scratchpad\check1.mjs` (llamar con `node <script> <raíz-repo>`) y `check2.mjs` (gh falso).

| R | Comprobación | Esperado | Obtenido |
|---|--------------|----------|----------|
| R1, R8 | variantes `- [ ] a`, `* [ ] a`, `[ ] a`, `- [x] a`, `- [X] a`, `"  - [ ] a"`, `"\t[ ] a"`, `"\t- [ ]\ta"` | `["a"]` | OK (8/8) |
| R2 | `+ [ ] a`, `1. [ ] a`, `[-] a`, `[ x] a`, `[ ]a` | `[]` | OK (5/5) |
| R9 | `- [ ]   \n- [ ] b` | `["b"]` | OK |
| R10 | `- [ ] 1\r\n- [x] 2\r\n[ ] 3` (CRLF) | `["1","2","3"]` | OK |
| R3, R5 | `headingOf`+`isCriteriaHeading` sobre 6 líneas | niveles `[2,3,7,7,1,null]` | OK |
| R4, R5, R17 | checklist fuera + `## Criterios` + `### Sub` + `## Otra` | solo `["in","sub"]` | OK |
| R4, R5 | `**Criterios de aceptacion**` ... `**Notas**` | solo el primer ítem | OK |
| R6 | dos secciones | solo la primera | OK |
| R7, R17 | sin sección | todos, en orden | OK |
| R12 | sección sin ítems con ítems fuera | `[]` (error de R13) | OK |
| R15 | ``- [ ] `code` **b** «q»  `` | ``["`code` **b** «q»"]`` | OK |
| R16 | `extractAcceptance(description)` del `feature.json` con `"issue": 3` | 7 entradas del body, sin el título | OK: 7 entradas (de «El hook guard, el gate…» a «No queda ningún script Python…»), título no incluido |
| R12, R13 (a) | `createFeature(tmp, {number:99, title:"T", body:"sin checklist"})` | `IssueImportError` con `#99` y `NO_CRITERIA_MSG`; sin carpetas | OK |
| R12, R13 (b) | `check2.mjs`: `issue_import.mjs import 99 --root <tmp>` con `gh.cmd` falso y repo git temporal con `origin` | código 1, stderr con `[harness]`, `#99`, texto exigido; sin carpeta | código 1; stderr `[harness] el issue #99 no tiene criterios de aceptación en formato checklist del body`; carpetas `[]` |
| R14 | `grep -n "run(" scripts/issue_import.mjs` | `run` solo con literales y el id | 3 apariciones: definición, `["remote","get-url","origin"]` y `["issue","view",String(number),"--json","number,title,body"]` |
| R20-R22 | `isValidTimestamp`: `202402291200` ok, `202602291200` no, `202602301200` no, `202612052460` no, `202612052400` no, `202612052042` ok | `[T,F,F,F,F,T]` | OK |
| R21, R22 | `nameErrors`: `3-a`/3, `4-a`/3, `a_b`, `harness_guard`, `202612052042-x`, `202612052042-x`/3, `x` | 0,1,1,1,0,1,1 errores | OK |
| R23 | `node scripts/init.mjs` con los 3 nombres antiguos | `[FAIL]` por cada `feature.json` con motivo; código 1 | OK: 3 `[FAIL]` `specs\<carpeta>\feature.json: 'name' (...) no cumple <prefijo>-<slug> ...` |
| R24 | `createFeature(tmp, {number:99,title:"Mi Título",body:"- [ ] a"})` | `99-mi-titulo` | OK |
| R25 | con slug `foo-bar` / `Foo`, `-x`, `a_b`, `a--b` | `101-foo-bar` / error sin crear nada | OK |
| R39 | `./init.sh` | verde | **Pendiente**: rojo hasta T8 (3 `[FAIL]` esperados) y T9 |

Pendientes: R18/R26/R27/R28/R38 (lectura de docs: aplicadas en T6/T7, por verificar por el reviewer), R19, R29-R37, humo del hook (T11), `./init.sh` (T12).

## Plan de dos commits para el leader (T12, `design.md` §6)

1. **Renombrado** (solo `specs/` y `progress/history/_bootstrap.md`, sin rutas protegidas): los tres `move`, la nota de R19, los `name` de R32 y las entradas de R34/R36.
2. **Feature** (rutas protegidas + `specs/202612052042-fix-issue-import-acceptance/`): `scripts/`, `docs/`, `.claude/` y la carpeta de esta feature.

Primero el 1 y luego el 2.

## Segunda invocación (T8 aplicada; T9-T12)

- **T8 postcondiciones:** `ls specs` solo muestra las tres carpetas nuevas + esta feature; `node T8.mjs` (prueba) da 4 `[SKIP]` (ya aplicado); la nota de R19 está justo antes de `## R13` en `specs/202612051515-github-issue-import/requirements.md`.
- **T9 (R32-R34):** `name` cambiado en los tres `feature.json` (`202612051440-harness-guard`, `202612051515-github-issue-import`, `3-migrar-los-scripts-del-harness-de-python-a-node-js`); entrada «Renombrado de la feature» añadida al final de la Bitácora de cada `history.md` (nombre anterior, nuevo, origen del prefijo: 40b3cb9, 4274add, issue #3).
- **T10 (R35, R36):** entrada con la tabla anterior → nuevo al final de `progress/history/_bootstrap.md`. `git diff -M -- progress/history`: solo 12 inserciones, 0 borrados; ninguna referencia histórica modificada.
- **T11 (R16, R17):** las comprobaciones de la tabla anterior cubren R16/R17 (issue #3 con 7 entradas, sin título; sin sección → todos). Humo del hook: `guard.mjs` con `agent_type: implementer` escribiendo `specs/202612051440-harness-guard/design.md` → código 2 («no está en agent_write_paths»); escribiendo `process_implementer.md` de esta feature → código 0.
- **T12 (R39):** `./init.sh` verde (4 features válidas, tabla con los nombres nuevos). Plan de dos commits: ver sección anterior. `progress/human_actions/202612052042-fix-issue-import-acceptance/` se conserva hasta la aprobación del reviewer (necesaria para que compruebe hash y operaciones); se borra al cerrar (paso 8 del protocolo) listando ruta, hash `bfa5b74fe88cd13a9aa3d7b30eb2a55da351bbb7`, T8 y fecha de ejecución.
- **Nota:** un `printf >>` por Bash con varias rutas fue bloqueado por falso positivo del guard (palabra `nombre` en el texto); se usó Edit con ruta literal.

## Notas

- El guard dio falsos positivos con rutas relativas tras `cd` y con `{` dentro de un heredoc; se usaron Edit/Write con ruta literal, sin eludir nada.
