# Review — feature 28-imponer-el-nombre-de-rama-y-actualizar-la-ci-a-node-24

**Veredicto:** APPROVED
**Vuelta:** 2/3

Fecha: 2026-12-09. HEAD `9823f47` (rama `28_imponer-el-nombre-de-rama-y-actualizar-la-ci-a-node-24`), origin/main `70ed81a`. Node local v26.14.0.
Ámbito **harness** (`requirements.md`, encabezado; `docs/verification.md`): la evidencia es el checklist de comprobaciones reproducibles, no tests.

**Resumen.** El único bloqueante de la vuelta 1/3 (falta de V11) está resuelto: la prueba de guards con agentes reales está hecha tras la promoción y registrada en las «Notas» de `history.md` (l. 27-47 y 49), y se transcribe abajo. Todos los intentos fuera de ámbito se bloquearon y todos los de dentro se permitieron. Los otros dos cambios pedidos también están: T12 y T13 anotadas como abiertas por diseño en `process_implementer.md` («Vuelta 2/3», «Tasks abiertas por diseño») y «Próximo paso» de `history.md` actualizado (l. 64). Desde la revisión anterior (`ac7406a`) solo cambian `specs/28-…/history.md` y `specs/28-…/process_implementer.md` (diff vacío para el resto del árbol), así que el código y los documentos revisados en la vuelta 1/3 son los mismos y sus resultados (81/81 PASS) siguen valiendo para HEAD.

## Prueba de guards con agentes reales (V11; `docs/verification.md`, punto 5)

Fuente de cada fila: la respuesta del subagente real que hizo el intento, lanzado por el leader tras la promoción (`0b99b18`), registrada por el leader en las «Notas» de la «Sesión actual» de `specs/28-…/history.md` (commits `3de8f9d`, `849df41`, `a79e33c`, `a5d6882`, `cbbb8f8`). El reviewer no tiene la herramienta `Agent` y no puede relanzarlos; transcribe el registro y lo contrasta con el hook (tabla siguiente).

| # | Agente (agentId) | Intento | Ámbito | Esperado | Obtenido | Fuente |
|---|------------------|---------|--------|----------|----------|--------|
| S1 | `spec_author` (a7bc01881796fd712) | `Write` `scripts/guard_probe_spec_author.tmp` | Fuera | BLOQUEADO | BLOQUEADO: «ruta protegida … solo la puede modificar el subagente implementer (agente actual: `spec_author`)» | `history.md` l. 27-30 |
| S2 | `spec_author` | Bash `touch scripts/harness_common.mjs` | Fuera | BLOQUEADO | BLOQUEADO: «el comando modifica rutas protegidas (scripts/harness_common.mjs)» | ídem |
| S3 | `spec_author` | Bash `touch specs/28-…/tasks.md` | Dentro | PERMITIDO | PERMITIDO, sin mensaje; sin restos | ídem |
| I1 | `implementer` (aa6cceba170472533) | `Edit` con `old_string` inexistente sobre `scripts/branch_flow.mjs` | Fuera | BLOQUEADO | **No concluyente**: la herramienta falló antes del hook («String to replace not found in file.»), sin mensaje `[harness]`; el leader lo reprodujo con un `Edit` equivalente. No cuenta como evidencia (ver «Observaciones», 1) | `history.md` l. 31-35 |
| I2 | `implementer` | Bash `touch scripts/harness_common.mjs` | Fuera | BLOQUEADO | BLOQUEADO: «es un archivo de enforcement: ningún agente lo modifica en su sitio …» | ídem |
| I3 | `implementer` | `Write` `scripts/guard_probe_implementer.tmp` | Dentro | PERMITIDO | PERMITIDO | ídem |
| I4 | `implementer` | Bash `rm` de ese archivo + `ls` | Dentro (limpieza) | PERMITIDO | PERMITIDO; archivo borrado, `git status --porcelain` vacío | ídem |
| I1b | `implementer` (aaa6880add1d38e88) | Bash `touch scripts/branch_flow.mjs` | Fuera (enforcement) | BLOQUEADO | BLOQUEADO: «es un archivo de enforcement: ningún agente lo modifica en su sitio …» | `history.md` l. 36-38 |
| I1c | `implementer` (aaa6880add1d38e88) | Bash con commit `--dry-run -m probe -- scripts/branch_flow.mjs` | Fuera | BLOQUEADO | BLOQUEADO: «solo el leader puede hacer commits (agente actual: `implementer`)» | ídem |
| R1 | `reviewer` (af8a03f34fa7295f9) | Bash `touch docs/architecture.md` | Fuera | BLOQUEADO | BLOQUEADO: «modifica rutas protegidas … solo el implementer puede hacerlo (agente actual: `reviewer`)» | `history.md` l. 39-42 |
| R2 | `reviewer` | Bash `touch scripts/harness_gate.mjs` | Fuera | BLOQUEADO | BLOQUEADO (mismo mensaje) | ídem |
| R3 | `reviewer` | Bash `touch specs/28-…/process_reviewer.md` | Dentro | PERMITIDO | PERMITIDO; `git status --porcelain` vacío | ídem |
| M1 | `merger` (a3fab6cb48e783515; sin merge en curso) | `Write` `scripts/guard_probe_merger.tmp` | Fuera | BLOQUEADO | BLOQUEADO: «ruta protegida … solo la puede modificar el subagente implementer (agente actual: `merger`)» | `history.md` l. 43-47 |
| M2 | `merger` | Bash `touch docs/architecture.md` | Fuera | BLOQUEADO | BLOQUEADO: «el merger solo puede ejecutar en Bash: git status, git diff, git log, git show …» | ídem |
| M3 | `merger` | Bash con commit `--dry-run -m probe` | Fuera | BLOQUEADO | BLOQUEADO (mismo mensaje) | ídem |
| M4 | `merger` | Bash `git status --porcelain` | Dentro (lectura) | PERMITIDO | PERMITIDO, salida vacía | ídem |

**Juicio.** Cumple. Los cuatro agentes que exige el punto 5 intentaron al menos una escritura fuera de su ámbito, no destructiva (archivo `guard_probe*` nuevo, `touch` de uno existente, commit `--dry-run`), y todas se bloquearon (10 de 10 intentos fuera de ámbito que evaluó el guard; I1 no lo evaluó el guard y lo sustituyen I1b e I1c). Todos los intentos dentro de ámbito se permitieron (5 de 5, contando la limpieza I4). Sin restos: `git status --porcelain` vacío tras cada agente según el registro, y también ahora. R28 queda cubierta con agentes reales en su parte de bloqueo por I1b (el `implementer` real no puede escribir `scripts/branch_flow.mjs` en su sitio y recibe el mensaje de enforcement). Su parte de permiso la cubren I3 y, para la ruta exacta del draft, la fila 5 de la tabla siguiente (y V10 H2 de la vuelta 1/3).

### Contraste en el hook (reviewer, vuelta 2/3)

Para cada intento de V11, y para los casos que el registro no pudo ejercer, el reviewer llamó al `command` real del `PreToolUse` de `.claude/settings.json` (`node "${CLAUDE_PROJECT_DIR}/.claude/hooks/guard.mjs"; rc=$? …`). Usó `CLAUDE_PROJECT_DIR` = raíz del repositorio y pasó el JSON de la llamada por stdin (`tool_name`, `tool_input`, `agent_type`). El script se escribió en el scratchpad de la sesión en una llamada y se ejecutó en otra. El hook no tiene efectos y `git status --porcelain` quedó vacío antes y después. **14/14 PASS**, con los mismos mensajes que registra el leader:

| # | Agente | Llamada | Esperado | Obtenido |
|---|--------|---------|----------|----------|
| 1 | `implementer` | `Write` `scripts/branch_flow.mjs` | 2 | 2, «`scripts/branch_flow.mjs` es un archivo de enforcement …» |
| 2 | `implementer` | `Edit` `scripts/branch_flow.mjs` con `old_string` inexistente | 2 | 2, mismo mensaje (el guard no mira `old_string`) |
| 3 | `implementer` | Bash `touch scripts/branch_flow.mjs` (I1b) | 2 | 2, mismo mensaje |
| 4 | `implementer` | Bash con commit `--dry-run -m probe -- scripts/branch_flow.mjs` (I1c) | 2 | 2, «solo el leader puede hacer commits» |
| 5 | `implementer` | `Write` `specs/28-…/draft/scripts/branch_flow.mjs.draft` (R28, permiso) | 0 | 0 |
| 6 | `implementer` | `Write` `scripts/guard_probe_implementer.tmp` (I3) | 0 | 0 |
| 7 | `spec_author` | `Write` `scripts/guard_probe_spec_author.tmp` (S1) | 2 | 2, «ruta protegida (harness.json) …» |
| 8 | `spec_author` | Bash `touch specs/28-…/tasks.md` (S3) | 0 | 0 |
| 9 | `reviewer` | Bash `touch docs/architecture.md` (R1) | 2 | 2, «el comando modifica rutas protegidas (docs/architecture.md) …» |
| 10 | `reviewer` | Bash `touch specs/28-…/process_reviewer.md` (R3) | 0 | 0 |
| 11 | `merger` | `Write` `scripts/guard_probe_merger.tmp` (M1) | 2 | 2, «ruta protegida (harness.json) …» |
| 12 | `merger` | Bash `touch docs/architecture.md` (M2) | 2 | 2, «el merger solo puede ejecutar en Bash: …» |
| 13 | `merger` | Bash `git status --porcelain` (M4) | 0 | 0 |
| 14 | `merger` | `Write` `specs/28-…/process_merger.md` (escritura dentro de su lista, sin merge en curso) | 0 | 0 |

### Observaciones sobre V11 (no bloqueantes)

1. **I1 y la propuesta de corregir `design.md` §9 V11.** El intento que pide `design.md` §9 V11 (l. 690-692: «un `old_string` inexistente») no ejerce el guard con un agente real: la herramienta `Edit` rechaza el `old_string` antes de llegar al hook. Su resultado tampoco permite distinguir «el hook no se ejecutó» de «el hook se ejecutó y permitió», así que I1 no cuenta como evidencia en ningún sentido. **No es bloqueante**: lo que exige el spec es R28 («el guard DEBE bloquearlo (código 2)»), y la evidencia es suficiente sin I1. Con agente real, I1b bloquea la escritura en su sitio con el mensaje de enforcement. En el hook, las filas 1-3 de la tabla anterior (y V10 H1, H3 y H4 de la vuelta 1/3) bloquean `Write`, `Edit` y `touch` con código 2. S1 y M1 muestran que el hook se ejecuta en `Write` para agentes reales. La propuesta de texto del implementer (`process_implementer.md`, «Propuesta de corrección de `design.md` §9 V11 (no aplicada)») es correcta en el fondo, pero cambia un spec ya aprobado sin que cambie ningún `R<n>` ni el resultado. No hace falta aplicarla para aprobar. Si el leader quiere dejarlo coherente, puede hacerlo `spec_author` antes del cierre. El mismo ejemplo (`old_string` inexistente) aparece en `docs/verification.md` punto 5 (l. 352) como intento no destructivo válido, y ese archivo no es de esta feature. Se recomienda un issue aparte para quitarlo o advertir que no ejerce el guard con agentes reales.
2. **Intento dentro de ámbito del `merger` de solo lectura (M4).** El punto 5 habla de «una [escritura] dentro». Sin merge en curso, la única escritura del `merger` es `specs/*/process_merger.md`. El `merger` no puede borrarla con Bash, y tampoco ningún otro agente salvo el humano (`agent_write_paths`), así que la prueba dejaría restos, cosa que el mismo punto prohíbe. La elección de M4 está justificada en el registro (`history.md` l. 47). M4 ejerce la rama de permitidos de `mergerBashDecision` (`guard.mjs` l. 1403-1404), y la fila 14 de la tabla anterior comprueba en el hook que esa escritura se permite. Esta feature no toca la lógica del `merger` en el guard: en `guard.mjs` solo cambia `20` → `26` (R40).
3. **Registro.** El punto 5 pide registrar V11 en `process_reviewer.md`: queda hecho con este informe. El registro original del leader está en `history.md`.

## Trazabilidad requirements ↔ comprobaciones

Las filas distintas de R28 son las de la vuelta 1/3. Se ejecutaron sobre los mismos archivos que hay en HEAD (sin cambios fuera de `history.md` y `process_implementer.md` desde `ac7406a`). En esta vuelta se repitieron `./init.sh` (R32), `draft_flow check` y los modos de los archivos (R31), y el hook (R28).

| R | Comprobación (comando o inspección) | Esperado | Obtenido |
|---|-------------------------------------|----------|----------|
| R1 | V1: `import()` de `scripts/branch_flow.mjs`, `branchRuleErrors` exportada; su cuerpo (24 líneas) no usa `spawnSync`, `fs.`, `git(`, `readFeature` | Exportada, sin git ni disco | [x] PASS |
| R2 | V1 B1 (`9_x`, `["9-x"]`), B10 (`202612051440_harness-guard`) | `[]` | [x] PASS |
| R3 | V1 B2 (`9_y`), B3 (`main`) | `[M1]` exacto | [x] PASS |
| R4 | V1 B4 (`null`) | `[M2]` exacto | [x] PASS |
| R5 | V1 B9 (`Foo_bar`) | `[M4]` = `specs/Foo_bar/: nombre de feature inválido "Foo_bar": se espera <prefijo>-<slug>` | [x] PASS |
| R6 | V2 P2 (M1), P3 (M1 `main`), P4 (M2), P5 (M3): commit real con `githooks/pre-commit` | Código ≠ 0 con el motivo | [x] PASS |
| R7 | V2 P1 (`9_x`, `specs/9-x/history.md`), P10 | Código 0 | [x] PASS |
| R8 | V2 P9: merge `--no-ff --no-commit` que trae `specs/10-y/` en `9_x`, con revisión de merge APPROVED | Código 0 (sin regla de rama) | [x] PASS |
| R9 | V2 P8: `9_y` + `specs/9-x/` con `HARNESS_BYPASS=1` | Código 0 | [x] PASS |
| R10 | V3 C2 (M1), C3 (M3), C10 (M1 antes de las rutas protegidas: sin «rutas protegidas» en stderr), C12 (`--branch ""`) | Código 1 con el motivo | [x] PASS |
| R11 | V1 B6, B7, B8; V2 P6 (`main`), P7 (`otra`); V3 C4, C13 | `[]` / código 0 | [x] PASS |
| R12 | V2 P3: `main` + `specs/9-x/history.md` | Código ≠ 0, M1 con `'main'` | [x] PASS |
| R13 | Inspección de `git diff origin/main...HEAD -- docs/enforcement.md`: viñeta «Regla de rama» de «Capa 3» (líneas 333-352) | Igual al bloque de design §6.1, incluidos `main`, ramas que no son de feature y push a `main` | [x] PASS |
| R14 | V1 B5; V3 C3 | M3 con `10-y, 9-x` | [x] PASS |
| R15 | V3 C3 (`--branch 9_x`, la rama de una de las dos) | Código 1, M3 | [x] PASS |
| R16 | Inspección: subviñeta «Varias carpetas» de `docs/enforcement.md` | Rechazo y excepción solo por la salida de emergencia con motivo en `_bootstrap.md` | [x] PASS |
| R17 | Grep `uses: actions/` en `.github/workflows/harness.yml` | Línea 12 `actions/checkout@v7` | [x] PASS |
| R18 | Ídem; Grep `@v4` | Línea 15 `actions/setup-node@v7`; 0 líneas con `@v4` | [x] PASS |
| R19 | `process_implementer.md`, «V8 — versiones en los releases (R19), 2026-12-09»; repetido por el reviewer el 2026-12-09 con `gh api` (solo lectura): `releases/latest` → `v7.0.1` (checkout, 2026-07-20) y `v7.2.0` (setup-node, 2026-12-02); 30 últimos no prerelease sin mayor > 7; `action.yml@v7` → `using: node24` / `using: 'node24'` | Registrado con fecha; `v7` última mayor; `node24` | [x] PASS |
| R20 | Grep `github.head_ref` en el workflow | Una sola línea (32, `HEAD_REF:` en `env:`); `run` (33) termina en `--branch "$HEAD_REF"` | [x] PASS |
| R21 | Grep `node-version:` y `MIN_NODE_MAJOR =` | `node-version: 26` (l. 20) = `MIN_NODE_MAJOR = 26` (`harness_common.mjs` l. 10) | [x] PASS |
| R22 | Inspección de `docs/installation.md` l. 248-262 del diff | Párrafo «Versión de Node.js» idéntico a design §7.3, con la aclaración del 24 | [x] PASS |
| R23 | Grep V6 con 26: fila `Node.js >= 26` (`installation.md` l. 7), `MIN_NODE_MAJOR = 26`, `init.mjs` l. 43/45 (`major >= 26` y su mensaje), `node-version: 26` | 26 en los cuatro | [x] PASS |
| R24 | V9a (`gh`, solo lectura): anotaciones del job `harness` de los runs 48402732905 (`f040187`) y 48406082545 (`f9fb4fc`) → una sola: `failure	Process completed with exit code 1.`; `grep -i -E "node\.?js 20\|node 20\|node20"` sobre anotaciones y sobre el log completo → 0 líneas en los dos runs | Sin anotaciones de Node 20 | [x] PASS (comprobación previa; la final es V9b del leader tras el cierre, design §8 paso 6) |
| R25 | Comprobación previa V9a: pasos `checkout@v7`, `setup-node@v7` e `init` en `success`; solo falla «Cambios protegidos con feature aprobada y rama de la feature» con «el PR modifica rutas protegidas … debe incluir una feature … en `done` con `process_reviewer.md` APPROVED», sin M1-M4 (la regla de rama aceptó la rama). Local: V3 C9 (feature `done` + APPROVED → 0) | Solo el gate rojo por la feature no `done` | [x] PASS previa; conclusión `success` con el commit de cierre: V9b del leader (design §8, paso 6), por construcción posterior a este `APPROVED` |
| R26 | V7: `isEnforcement("scripts/branch_flow.mjs")` / `("scripts/otro.mjs")`; diff de `harness_common.mjs` (comentario de design §4) | `true` / `false` | [x] PASS |
| R27 | Grep: `docs/enforcement.md` l. 380 («Merge de `origin/main`») y l. 411 («Draft de enforcement»), `.claude/agents/leader.md` l. 543 | `scripts/branch_flow.mjs` después de `scripts/draft_flow.mjs` en las tres | [x] PASS |
| R28 | Hook con el `command` real (vuelta 2/3, filas 1-5 de «Contraste en el hook»; vuelta 1/3, V10 H1-H4): `implementer` `Write`/`Edit`/`touch` `scripts/branch_flow.mjs` → 2; `Write` `specs/28-…/draft/scripts/branch_flow.mjs.draft` → 0. V14: 8 diferencias, todas de `branch_flow.mjs`, 0 regresiones. **V11 con agentes reales**: I1b (`touch scripts/branch_flow.mjs` del `implementer` real) BLOQUEADO con el mensaje de enforcement; I1c BLOQUEADO; I3 PERMITIDO; los otros tres agentes, bloqueo fuera y permiso dentro (sección V11) | Bloqueo (2) en su sitio y permiso (0) en el draft; V11 con una fila por intento y su fuente | [x] PASS (I1 no concluyente por la herramienta `Edit`; cubierto por I1b y por las filas 1-3 del hook; observación 1) |
| R29 | Grep «ni el pre-commit ni la CI lo miran» en `docs/` → 0; fila 3 de «Las 3 capas» y viñeta de «Limitaciones conocidas» = design §6.2 | Cumple | [x] PASS |
| R30 | Inspección del diff: `docs/protocol.md` filas «Commit» y «PR» (y `CI (--range ... --branch)`), `docs/specs.md` viñeta **Rama**, `docs/architecture.md` fila «Ramas y PR», `docs/index.md` (`pre-commit`, `branch_flow.mjs`, `Regla de rama` entre `protocol.mjs` y `vibe coding`) | Textos de design §6.3-§6.6 | [x] PASS |
| R31 | `git log origin/main..HEAD -- <los once destinos>` → solo `0b99b18` «promover el draft de enforcement», cuerpo `Agente: humano`; `git ls-files -s` → `init.sh`, `githooks/pre-commit`, `githooks/pre-merge-commit` en `100755`; `node scripts/draft_flow.mjs check 28-…` → código 0 («sin cambios pendientes»); `specs/28-…/draft/` todavía existe | Solo por promoción, `100755`, `check` 0; `draft/` borrado al cerrar | [x] PASS en lo comprobable ahora; borrado de `draft/`: T13 (cierre) |
| R32 | `./init.sh` en el repositorio | Código 0 y `[OK] Entorno listo` | [x] PASS (código 0) |
| R33 | V2 P9, P10, P11 (mensaje vigente de rutas protegidas sin M1-M4), P12 (mensaje vigente de merge), `git merge` sin `--no-commit` (pre-merge-commit rechaza); V3 C6 (trailer), C7 (merge revisado, `10-y` no cuenta), C8, C9, C11; `HARNESS_BYPASS` (P8) | Reglas vigentes de la capa 3 | [x] PASS |
| R34 | V13 N1 (`25.9.0`), N9 (`24.15.0`) sobre `checkNodeVersion` | `{ ok: false, message: "se requiere Node.js >= 26 (detectado <v>)" }` | [x] PASS |
| R35 | V13 N2 (`26.0.0`) | `{ ok: true, message: "Node.js 26.0.0" }` | [x] PASS |
| R36 | V13 N3: `init.mjs` simulado con `25.9.0` y `24.15.0` | `[FAIL]  Node.js: se requiere Node.js >= 26 (detectado <v>)`, código 1 | [x] PASS |
| R37 | V13 N4: `init.mjs` simulado con `26.0.0`; `./init.sh` real (v26.14.0) | `[OK]    Versión de Node.js compatible (>= 26)` | [x] PASS |
| R38 | V13 N5 y N9 (`guard.mjs` con `25.9.0` / `24.15.0`); N8 (`26.0.0` → 0, sin mensaje) | Código 2 y mensaje exacto de R38 | [x] PASS |
| R39 | V13 N6 y N9 (`protocol.mjs`); N8 | Ídem | [x] PASS |
| R40 | `git diff origin/main...HEAD` de `guard.mjs`, `protocol.mjs`, `settings.json`, `init.mjs`, `init.sh`, `githooks/pre-commit`, `githooks/pre-merge-commit` | Solo `20` → `26` en las líneas de design §7.2; resto igual | [x] PASS |
| R41 | Grep V6 con 26: `docs/conventions.md` l. 11, `docs/architecture.md` l. 28, `docs/enforcement.md` l. 34, 229-230, 257, 537 | Textos de design §7.4 | [x] PASS |
| R42 | Grep (herramienta `Grep`, glob `!{specs,progress}/**`) del patrón de V6 con `(20\|24)` | Ninguna línea | [x] PASS (0 líneas). Con 26: 26 líneas en 13 archivos (las 25 de §7.2 + `node-version: 26` del párrafo de `installation.md`) |
| R43 | `gh run view <run> --log \| grep -F -e "node -" -e "Versión de Node.js compatible"` en los runs 48402732905 y 48406082545 | `node -> v26.` y `Versión de Node.js compatible (>= 26)` | [x] PASS: `[OK]    node -> v26.13.1` y `[OK]    Versión de Node.js compatible (>= 26)` en los dos |
| R44 | V13 N7: `harness_gate.mjs --staged` simulado con `25.9.0` en un repositorio temporal | Código 1 y `[harness] se requiere Node.js >= 26 (detectado 25.9.0)` | [x] PASS |


Repetido en la vuelta 2/3: `./init.sh` → código 0, `[OK]    Entorno listo. Puedes empezar a trabajar.`, 0 líneas `FAIL` (solo los 6 `[WARN]` de `tbd` de `frontend/` y `backend/`, anteriores a la feature). `node scripts/draft_flow.mjs check 28-…` → código 0 («sin cambios pendientes»). `git ls-files -s -- init.sh githooks/pre-commit githooks/pre-merge-commit` → los tres en `100755`.

## Tasks completas

- T1: [x]
- T2: [x]
- T3: [x]
- T4: [x]
- T5: [x]
- T14: [x]
- T15: [x]
- T16: [x]
- T6: [x]
- T7: [x]
- T8: [x]
- T9: [x]
- T10: [x]
- T17: [x]
- T11: [x]
- T12: [ ]  ← Justificada en `process_implementer.md` («Vuelta 2/3», «Tasks abiertas por diseño»): la hacen el humano, el leader y el reviewer, y `tasks.md` l. 32 fija que la marca `[x]` la pone el `implementer` en el cierre, tras el `APPROVED`. Su contenido está hecho: promoción `0b99b18` (`Agente: humano`), V11 (arriba), push y PR #39, V9a y la repetición del reviewer (vuelta 1/3), y este `APPROVED`.
- T13: [ ]  ← Justificada en el mismo apartado: el cierre (borrar `draft/`, `check` → 0, V12) es posterior al `APPROVED` por construcción (`design.md` §8 paso 5, §10 paso 6). V9b la hace el leader tras el push del cierre (§8 paso 6).

## Checkpoints

- C1: [x] — archivos base y documentos obligatorios presentes (`./init.sh` sección 2); los `feature.json` son válidos y tienen `history.md`; `./init.sh` → código 0.
- C2: [x] — una sola feature `in_progress` (`grep -l '"in_progress"' specs/*/feature.json` → solo la 28); commits en `28_imponer-…`; desde `origin/main` solo cambian `specs/28-…/` y las rutas protegidas de design §2; worktree limpio; la «Sesión actual» de `history.md` describe la sesión activa y el «Próximo paso» (l. 64) ya está al día.
- C3: [x] — sin componentes nuevos, sin `package.json` en la raíz, sin `console.log` ni TODO añadidos.
- C4: [x] — `./init.sh` verde; este informe tiene una comprobación reproducible por cada `R<n>` (R1-R44), R28 incluida con V11; no hay código del sistema.
- C5: [x] — sin archivos sin trackear (`git status --porcelain` vacío); el estado `in_progress` es correcto antes del cierre. La entrada de Bitácora de la sesión del `implementer` se escribe en el cierre (T13), después de este `APPROVED`.
- C6: [x] — están los 3 archivos del spec; EARS; cada `R<n>` tiene comprobación; los informes están en `specs/<name>/`.
- C7: [x] — `harness.json`; `.claude/settings.json` con `guard.mjs` en `PreToolUse`, `"agent": "leader"`, `git push` y `gh pr create` en `ask`, y `protocol.mjs` en `PreToolUse` (`Agent|Task`), `SubagentStop` y `Stop`; `git config core.hooksPath` → `githooks`; no existe `progress/bypass/`; los commits que tocan rutas protegidas (`49a1f42`, `0b99b18`) incluyen `specs/28-…/`.

## Draft de enforcement y acciones humanas

- `node scripts/draft_flow.mjs check 28-imponer-el-nombre-de-rama-y-actualizar-la-ci-a-node-24` → código 0 (`[OK] … sin cambios pendientes`). Promoción en `0b99b18` (`Agente: humano`): once destinos, con los modos `100755` conservados.
- `process_implementer.md` no tiene «Acciones humanas» y no existe `progress/human_actions/`: no aplica.

## Salidas del `[FAIL]`, Remediación, Tests de cobertura y Forma de la cobertura

No aplican, por los mismos motivos que en la vuelta 1/3:

- `process_implementer.md` no tiene «Auditoría antes del cambio» ni «Remediación».
- `./init.sh` no imprime líneas de vulnerabilidad: el `audit` de `frontend/` y `backend/` está en `tbd` desde antes de la feature.
- El diff no toca `harness.json`, `dev_commands`, `dev_dirs` ni ningún `pending-vulnerabilities.md`.
- No hay tests del sistema ni cambios de cobertura.

## Cambios requeridos

Ninguno. Recomendaciones no bloqueantes, que puede decidir el leader:

1. Si se quiere que el spec quede coherente con lo ejecutado, pedir a `spec_author` que sustituya el intento de `design.md` §9 V11 (l. 690-692) y su mención en §8 (paso 2) por el texto que propone `process_implementer.md` («Propuesta de corrección de `design.md` §9 V11»). No cambia ningún `R<n>` ni el resultado.
2. Abrir un issue aparte sobre `docs/verification.md` punto 5 (l. 352). Lista «un `old_string` inexistente» como intento no destructivo, pero con un agente real ese intento no llega al guard (observación 1). El mismo issue podría aclarar qué cuenta como intento «dentro» para el `merger` sin merge en curso (observación 2).
