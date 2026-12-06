# Review — feature 202612052042-fix-issue-import-acceptance

**Veredicto:** APPROVED

Ámbito: **harness** (sin tests; `docs/verification.md`, "Dos ámbitos"). Cada `R<n>` tiene una comprobación reproducible que **repetí yo**, con scripts efímeros fuera del repo (`C:\Users\rogar\AppData\Local\Temp\claude\s\476690210223\scratchpad\rev_check.mjs`, `rev_cli.mjs`, `rev_rename.mjs`, `rev_smoke.mjs`, que se invocan con `node <script> G:/proyectos/github/3_node`). No modifiqué código ni hice commits.

## Trazabilidad requirements ↔ comprobaciones

| R | Comprobación (comando o inspección) | Esperado | Obtenido |
|---|---|---|---|
| R1 | `rev_check.mjs`: `extractAcceptance` con `- [ ] a`, `* [ ] a`, `[ ] a`, `- [x] a`, `- [X] a`, `"  - [ ] a"`, `"\t[ ] a"`, `"\t- [ ]\ta"`, `"    [x]   a   "` | `["a"]` en las 9 | [x] 9/9 `["a"]` |
| R2 | ídem con `+ [ ] a`, `1. [ ] a`, `[-] a`, `[ x] a`, `[ ]a`, `-[ ] a` | `[]` | [x] 6/6 `[]` |
| R3 | `headingOf` + `isCriteriaHeading` con `## Criterios de aceptación`, `### ACCEPTANCE CRITERIA`, `**Criterios de aceptacion**`, `**Criterios de aceptación:**`, `# Criterios de Aceptación`, `Criterios de aceptación` (sin marca), `**Criterios de aceptación**:`, `####### ...` | niveles `[2,3,7,7,1,null,7,null]` | [x] idéntico |
| R4 | body con ítem fuera + `## Criterios de aceptación` + ítems + `**negrita**` + `### Sub` + `## Otra`; y sección hasta el final del body | `["in","trasbold","sub"]`; `["si"]` | [x] idéntico |
| R5 | `**Criterios de aceptación**` cerrada por `**Notas**` y `**Acceptance criteria:**` cerrada por `### X`; en ATX la negrita y el `###` no cierran (fila R4) | `["uno"]` / `["uno"]` | [x] idéntico |
| R6 | dos secciones de criterios | solo `["a1"]` | [x] `["a1"]` |
| R7 | body sin sección con ítems dispersos (con `## Otra`) | `["a","b","c"]` | [x] idéntico |
| R8 | variantes con indentación, tab y espacios finales (fila R1) | texto recortado sin viñeta ni casilla | [x] `["a"]` |
| R9 | `- [ ]   \n[x]\n- [ ] b` | `["b"]` | [x] `["b"]` |
| R10 | `- [ ] 1\r\n- [x] 2\r\n[ ] 3` (CRLF) | `["1","2","3"]` | [x] idéntico |
| R11 | body `Mi título\n- [ ] x` y body sin ítems; inspección de `scripts/issue_import.mjs` l.155-183: `extractAcceptance(body)` sin `title` | `["x"]`, `[]`; sin fallback | [x] idéntico; no hay referencia al título |
| R12 | (a) `createFeature(tmp, {number:99, title:"T", body:"sin checklist"})`; sección sin ítems con ítems fuera; body `""`/`null` | error y `specs/` vacío; `[]` | [x] `IssueImportError`, `specs/` = `[]`; `[]`, `[[],[]]` |
| R13 | (a) mensaje del error anterior; (b) `rev_cli.mjs`: `issue_import.mjs import 99 --root <tmp>` con `gh.cmd` falso en `PATH` temporal y repo git temporal con `origin` (body con sección vacía e ítem fuera) | `#99` + `NO_CRITERIA_MSG`; código 1, stderr `[harness] ... #99 ... no tiene criterios de aceptación en formato checklist`, sin carpeta | [x] (a) `[true,true,true]`; (b) código 1, `[harness] el issue #99 no tiene criterios de aceptación en formato checklist del body`, `specs=[]` |
| R14 | `grep -n "spawnSync\|run(" scripts/issue_import.mjs` | solo literales y `String(number)` | [x] l.94 `["remote","get-url","origin"]`, l.107 `["issue","view",String(number),"--json","number,title,body"]`; `title`/`body` nunca llegan a `run` |
| R15 | ítem ``- [ ] `code` **b** «q» $(...)  `` | texto idéntico tras R8 | [x] idéntico (sin interpretar `$(`) |
| R16 | `extractAcceptance(description)` de `specs/3-migrar-los-scripts-del-harness-de-python-a-node-js/feature.json` (`"issue": 3`) comparado con los ítems del body extraídos con otra regex | 7 entradas, iguales y en orden, sin el título | [x] 7 entradas (de «El hook guard, el gate de commits…» a «No queda ningún script Python…»), iguales y en orden; título ausente |
| R17 | `process_implementer.md` (tabla «Comprobaciones reproducibles hechas») y este informe registran: cada variante de R1, negativos de R2, sección con checklists fuera, sin sección y sin checklist | presentes en ambos | [x] implementer filas R1/R8, R2, R4/R5/R17, R7/R17, R12/R13 (a)(b); aquí filas R1, R2, R4, R7, R12, R13 |
| R18 | lectura de `docs/specs.md` l.148-167 «Formato del body de un issue importable» | encabezado (R3, R5), casillas (R1, R2), sin sección (R7), error (R12, R13) | [x] las cuatro partes presentes |
| R19 | `grep -n -B5 "^## R13" specs/202612051515-github-issue-import/requirements.md` | nota inmediatamente antes de `## R13` | [x] l.43-45 nota, l.46 vacía, l.47 `## R13` |
| R20 | `rev_cli.mjs`: `node scripts/init.mjs` en una copia temporal del repo con `name` `a_b_c`, `sinprefijo`; `nameErrors` con `3-a--b`, `3-A`, `3-a-`, `202612051440-harness_guard` | `[FAIL]` «no cumple `<prefijo>-<slug>`»; 1 error cada uno | [x] 2 `[FAIL]` con archivo y motivo; nameErrors `1,1,1,1` |
| R21 | copia temporal con `4-otro`/`issue: 3` y `202612052042-con-issue`/`issue: 7`; `nameErrors("3-a",3)` | `[FAIL]` «el prefijo debe ser el número de issue»; 0 errores | [x] 2 `[FAIL]` (`... issue 3`, `... issue 7`); 0 |
| R22 | copia temporal con `202602301200-x`, `202612052460-x`; `isValidTimestamp` con `202402291200`, `202602291200`, `202602301200`, `202612052460`, `202612052400`, `202612052042`, `202613011200`, `20261205204`, `202612310000` | `[FAIL]`; `[T,F,F,F,F,T,F,F,T]` | [x] 2 `[FAIL]`; idéntico |
| R23 | `init.mjs` en la copia temporal con los 6 nombres inválidos | un `[FAIL]` por `feature.json` con archivo y motivo, código 1 | [x] 6 `[FAIL]` (`specs\<carpeta>\feature.json: 'name' (...) <motivo>`), código 1 |
| R24 | `createFeature(tmp, {number:99, title:"Mi Título", body:"- [ ] a"})` | `99-mi-titulo`, `issue: 99`, `acceptance: ["a"]` | [x] idéntico |
| R25 | `createFeature(..., "foo-bar")`; slugs `Foo`, `-x`, `a_b`, `a--b`, `x-`, `101-a/b`; CLI `import 99 --name Bad_Name` y `--name otro-slug` con gh falso | `101-foo-bar`; errores sin crear nada; CLI código 1 `[harness]` / código 0 `99-otro-slug` | [x] idéntico en los 9 casos |
| R26 | lectura de `docs/specs.md` l.48-58 y l.141-146 | forma `<prefijo>-<slug>`, prefijo de issue, alta manual con `yyyyMMddHHmm` local | [x] presente |
| R27 | `git diff docs/conventions.md` | fila «Features» `<prefijo>-<slug>` con ejemplo válido | [x] l.24, ejemplo `specs/202612051440-harness-guard/` (válido según R20-R22) |
| R28 | `git diff .claude/agents/leader.md .claude/commands/import-issue.md` | `<n>-<slug>` y `--name <slug>` (solo el slug) | [x] ambos actualizados (leader l.123-132, import-issue l.8-13) |
| R29 | `ls specs`; `rev_rename.mjs` | `specs/harness_guard/` → `specs/202612051440-harness-guard/` | [x] carpeta nueva con los 7 archivos de HEAD; la antigua no existe |
| R30 | ídem | `specs/github-issue-import/` → `specs/202612051515-github-issue-import/` | [x] 8 archivos; la antigua no existe |
| R31 | ídem | `specs/migrar-...` → `specs/3-migrar-...` | [x] 8 archivos; la antigua no existe |
| R32 | `rev_rename.mjs` (diff de `feature.json` contra `HEAD:specs/<antiguo>/feature.json`) | solo cambia `name` al nombre nuevo de la carpeta | [x] solo la l.2 `name` en los 3; `./init.sh` valida carpeta = `name` |
| R33 | `rev_rename.mjs`: `git hash-object` de cada archivo nuevo frente a `git rev-parse HEAD:specs/<antiguo>/<archivo>` | iguales salvo `feature.json` (R32), `history.md` (R34) y el `requirements.md` de R19 | [x] 17 archivos idénticos byte a byte; solo difieren esos 7 |
| R34 | `rev_rename.mjs`: el `history.md` nuevo empieza por el contenido íntegro de HEAD y añade solo al final | entrada con nombre anterior, nuevo y origen del prefijo | [x] entrada «Renombrado de la feature» con `40b3cb9 (202612051440)`, `4274add (202612051515)` y «número de issue (#3)» |
| R35 | `git diff --stat -- progress/explore progress/history`; `git diff -U0 progress/history/_bootstrap.md` líneas borradas; `process_*.md` y entradas previas de Bitácora por hash (R33) | sin cambios en lo histórico | [x] `progress/explore` sin cambios; `_bootstrap.md` +12 / 0 líneas borradas; `process_*.md` idénticos; las Bitácoras solo crecen al final |
| R36 | lectura del final de `progress/history/_bootstrap.md` | entrada con la tabla anterior → nuevo | [x] entrada «2026-12-06 — Renombrado de carpetas de features» con las 3 filas |
| R37 | `git log --diff-filter=A --format="%h %ad" --date=format:%Y%m%d%H%M -- specs/<antiguo>/feature.json \| tail -1` (y `%ai` para ver la zona) | coincide con el prefijo | [x] `40b3cb9 202612051440` (2026-12-05 14:40:14 -0300); `4274add 202612051515` (15:15:40 -0300); la tercera tiene `"issue": 3` |
| R38 | `git diff docs/enforcement.md` | operación `move`: rutas validadas igual, `[SKIP]` si solo existe `to`, código 1 si existen ambas o ninguna | [x] l.233-236 lo describen tal cual |
| R39 | `./init.sh` | código 0 y `[OK]    Entorno listo. Puedes empezar a trabajar.` | [x] código 0, 4 features válidas con los nombres nuevos, línea `[OK]` presente |

**Humo del hook** (`docs/verification.md`, punto 3), `rev_smoke.mjs`: `command` real de `PreToolUse` con `sh -c`, `CLAUDE_PROJECT_DIR` y payload por stdin. 8/8: Edit `scripts/issue_import.mjs` (leader) → 2; Write `specs/.../history.md` (leader) → 0; Bash `rm scripts/init.mjs` → 2; Bash `git status` → 0; PowerShell `Remove-Item docs/specs.md` → 2; PowerShell `Get-Content` → 0; Write del implementer en `specs/202612051440-harness-guard/design.md` → 2; Write del reviewer en `process_reviewer.md` → 0. Los puntos 4 y 5 no aplican: `git status` confirma que no cambian `.claude/hooks/guard.mjs`, `scripts/harness_common.mjs`, `harness.json` ni `.claude/settings.json`.

## Acciones humanas

- **Ruta:** `progress/human_actions/202612052042-fix-issue-import-acceptance/T8.mjs`
- **Hash:** `git hash-object` → `bfa5b74fe88cd13a9aa3d7b30eb2a55da351bbb7`. Coincide con el de `history.md` (Sesión actual, Notas, l.19) y con el de `process_implementer.md` l.22.
- **`OPERATIONS` transcrita** (l.20-34):
  1. `{ op: "move", from: "specs/harness_guard", to: "specs/202612051440-harness-guard" }`
  2. `{ op: "move", from: "specs/github-issue-import", to: "specs/202612051515-github-issue-import" }`
  3. `{ op: "move", from: "specs/migrar-los-scripts-del-harness-de-python-a-node-js", to: "specs/3-migrar-los-scripts-del-harness-de-python-a-node-js" }`
  4. `{ op: "replace", file: "specs/202612051515-github-issue-import/requirements.md", search: "## R13\n", replacement: NOTE + "## R13\n" }`, con `NOTE` = la nota de `design.md` §6.

  Coincide con lo declarado en `process_implementer.md` l.23-27 y en `design.md` §6 (3 `move` + 1 `replace`). Sin operaciones ni rutas de más.
- **Contrato (`docs/enforcement.md`), leído antes de ejecutarlo:** solo importa `node:fs`, `node:path` y `node:url`; no lanza procesos hijos ni usa red. `invalidPath` rechaza vacías, absolutas (también `X:`), `\`, `*`, `..`, `.git` y lo que cae fuera de la raíz, y valida `from` y `to` de cada `move`. Sin argumentos no escribe; `--apply` ejecuta solo `OPERATIONS`. Es idempotente: `[SKIP]` si `from` no existe y `to` sí, o si el texto ya está reemplazado. Salidas: código 1 con `[FAIL]` y se detiene (destino existente, ninguno de los dos, aparición distinta de 1); código 2 con argumentos desconocidos o rutas inválidas, antes de cambiar nada; rechaza `--apply` con `CLAUDECODE` definida. En modo prueba, `doReplace` lee del origen de un `move` aún no hecho: es solo lectura y no infringe el contrato. Cumple.
- **Ejecución sin argumentos** (`node progress/human_actions/202612052042-fix-issue-import-acceptance/T8.mjs`): `Modo prueba`, 4 líneas `[SKIP]` (3 «ya renombrado», 1 «ya reemplazado»), código 0. Nunca se lanzó con `--apply`.
- **Postcondiciones en el repo:** las carpetas antiguas no existen y las tres nuevas sí, con el mismo contenido que HEAD salvo lo previsto (R29-R33). La nota de R19 está justo antes de `## R13` (l.43-47).
- **Registro de la ejecución humana en `history.md`:** Sesión actual, Notas, l.22: «T8 aplicada por el humano (carpetas renombradas)». Ver la observación 2.

## Tasks completas

- T1: [x]
- T2: [x]
- T3: [x]
- T4: [x]
- T5: [x]
- T6: [x]
- T7: [x]
- T8: [x] (script generado y aplicado por el humano; verificado arriba)
- T9: [x]
- T10: [x]
- T11: [x]
- T12: [x]. Está justificado que `progress/human_actions/202612052042-fix-issue-import-acceptance/` siga existiendo: `process_implementer.md` l.82 explica que se conserva hasta este veredicto para verificar hash y operaciones, y que se borra al cerrar.

## Checkpoints

- C1: [x] `AGENTS.md`, `init.sh` y los 4 docs existen. Las 4 carpetas `specs/<name>/` tienen `feature.json` (con `name` = carpeta) e `history.md`. `./init.sh` → código 0.
- C2: [x] Una sola feature `in_progress` (esta). Las 3 `done` conservan su `process_reviewer.md` `APPROVED`, idéntico al de HEAD. La Sesión actual describe la sesión activa (observación 1). Esta feature toca carpetas de otras tres, pero lo pide su spec (C11, R19, R29-R34, `design.md` §6, excepción documentada) y se limita a eso, como confirma R33.
- C3: [x] Solo los componentes de `docs/architecture.md`; ningún archivo nuevo en el harness salvo el script de acción humana temporal en `progress/`. No existe `requirements.txt`. El diff de `scripts/` no añade `console.log` de depuración ni TODOs.
- C4: [x] `./init.sh` verde. Este informe tiene una comprobación reproducible por cada `R1`-`R39`. No hay código del sistema (`frontend/` y `backend/` no existen).
- C5: [x] Ningún archivo sin trackear sospechoso (`git status --untracked-files=all`: solo las carpetas renombradas, los archivos de esta spec y `T8.mjs`). La feature está en `in_progress` a la espera de este veredicto; el implementer vuelca la sesión a la Bitácora y borra `progress/human_actions/...` al cerrar (mismo criterio que el review de `3-migrar-...`).
- C6: [x] `requirements.md`, `design.md` y `tasks.md` presentes. EARS: `R1`-`R39` con un solo `DEBE`/`NO DEBE` cada uno. Cada `R<n>` está cubierto por el checklist anterior. Informes en `specs/<name>/process_<agente>.md`.
- C7: [x] `harness.json` con `protected_paths`. `.claude/settings.json` con `guard.mjs` en `PreToolUse`, `"agent": "leader"` y `git push` en `ask` (sin cambios). `git config core.hooksPath` → `githooks`. `progress/bypass/` no existe. El gate sigue en el pre-commit y en la CI; el leader debe seguir el plan de dos commits de `design.md` §6 / `process_implementer.md` l.69-74.

## Cambios requeridos

Ninguno bloqueante. Observaciones para el cierre (implementer/leader):

1. `specs/202612052042-fix-issue-import-acceptance/history.md` l.26 («Próximo paso»): queda un resto de la sesión anterior con un paréntesis sin cerrar («(Antiguo: el humano ejecuta ... T8.mjs --apply; ...»). Limpiarlo al vaciar la Sesión actual.
2. La ejecución humana de T8 solo consta en Notas (l.22), sin fecha ni salida. Al cerrar, la entrada de Bitácora debe registrar la ruta, el hash `bfa5b74fe88cd13a9aa3d7b30eb2a55da351bbb7`, T8, la fecha de ejecución por el humano y el borrado de `progress/human_actions/202612052042-fix-issue-import-acceptance/`, como prevé `process_implementer.md` l.82.
3. `process_implementer.md` l.3 («Estado: ... T9-T12 pendientes») y la fila R39 («Pendiente») están desactualizadas respecto de la sección «Segunda invocación». Además, R18/R26/R27/R28/R38 quedaron «por verificar por el reviewer» sin su comprobación del implementer (`docs/verification.md`, punto 2). Están cubiertas en este informe; para próximas features, el implementer debe anotarlas él.
4. Menor, de redacción: `docs/specs.md` l.160 dice «seguida de espacio y texto», pero R1 y `CHECKBOX_RE` también aceptan tab entre la casilla y el texto. No incumple R18; se puede precisar en una feature futura.
5. Limitaciones aceptadas por diseño (Q14 y `design.md` §3): los checklists dentro de bloques de código cuentan como ítems (documentado en `docs/specs.md`), y una línea como `**a** y **b**` cuenta como encabezado de nivel 7.
