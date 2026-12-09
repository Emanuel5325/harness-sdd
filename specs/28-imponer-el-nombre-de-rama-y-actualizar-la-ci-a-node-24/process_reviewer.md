# Review — feature 28-imponer-el-nombre-de-rama-y-actualizar-la-ci-a-node-24

**Veredicto:** CHANGES_REQUESTED
**Vuelta:** 1/3

Fecha: 2026-12-09. HEAD `0172efb` (rama `28_imponer-el-nombre-de-rama-y-actualizar-la-ci-a-node-24`), origin/main `70ed81a`. Node local v26.14.0.
Ámbito **harness** (`requirements.md`, encabezado; `docs/verification.md`): la evidencia es el checklist de comprobaciones reproducibles, no tests.

**Motivo del rechazo (único bloqueante):** falta la **prueba de guards con agentes reales (V11)**. `docs/verification.md`, «Verificación del harness», punto 5, la exige porque esta feature cambia `.claude/hooks/guard.mjs`, `scripts/harness_common.mjs` y el `command` del `PreToolUse` de `.claude/settings.json`; `design.md` §8 (paso 2), §9 (V11, «(R28)») y §10 (paso 5) la ponen después de la promoción y **antes** del reviewer, orquestada por el leader. No hay rastro de ella: ni en `history.md` (Notas e Intervenciones: promoción, push, PR #39 y V9a, pero no V11), ni en `progress/`, ni en ningún informe. Sin sus filas (una por intento, con su fuente) R28 queda sin la parte de su evidencia que fija el spec aprobado. El resto de la verificación está completo y en verde (ver abajo): no hay nada que corregir en el código ni en los documentos.

## Arnés del reviewer (repetición independiente en el repositorio, tras la promoción)

Script Node fuera del repositorio (scratchpad de la sesión), escrito en su propia llamada y ejecutado en otra, sobre la raíz del repositorio; repositorios temporales reales (`fs.mkdtempSync`) con copia de `git ls-files`, commit inicial sin hooks y `core.hooksPath githooks`. Borrado al terminar (`borrado …: true`). El repositorio no se tocó (`git status --porcelain` vacío antes y después).

| Bloque | Resultado |
|--------|-----------|
| V1 (B1-B11, cuerpo de `branchRuleErrors` sin git ni disco, `name 9-x`, `check` de la propia feature) | 14/14 PASS |
| V2 (P1-P12 y `git merge` sin `--no-commit`) | 13/13 PASS |
| V3 (C1-C11, más `--branch ""` con y sin carpeta) | 13/13 PASS |
| V7 (`isEnforcement`) | 2/2 PASS |
| V13 (N1-N9, con `25.9.0` y `24.15.0`) | 14/14 PASS |
| V10 humo con los `command` reales de `.claude/settings.json` (6 casos obligatorios, Write/Edit, H1-H4, protocolo `PreToolUse`/`SubagentStop`/`Stop`) | 21/21 PASS |
| V14 comparación diferencial del guard | 4/4 PASS (detalle abajo) |
| Total | 81/81 PASS |

**V14.** Versión anterior: `origin/main` (los 19 archivos fuera de `specs/` que cambia la feature, tomados con `git show origin/main:<ruta>`) más `specs/28-…` de HEAD; versión nueva: HEAD. Mismo `harness.json` en las dos (PASS). Control: `leader` `Write` `README.md` con la versión anterior → 2 (PASS). Corpus generado en el momento: 6 agentes (`leader`, `spec_author`, `implementer`, `reviewer`, `merger`, `Explore`) × 14 rutas (protegidas, de enforcement, libres, `draft/`, otra feature) × 10 operaciones (`Write`, `Edit`, `touch`, `cp`, `mv`, `echo >`, `rm`, `cat`, `Set-Content`, `Get-Content`) = **840 casos** (nueva: 219 permiten, 621 bloquean). **8 diferencias**, todas `implementer` sobre `scripts/branch_flow.mjs` (`Write`, `Edit`, `touch`, `cp`, `mv`, `echo >`, `rm`, `Set-Content`: 0 → 2). **0 regresiones.**

## Trazabilidad requirements ↔ comprobaciones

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
| R28 | V10 en el repositorio con el `command` real: H1 `implementer` `Write` `scripts/branch_flow.mjs` → 2; H3 `Edit` con `old_string` inexistente → 2; H4 `touch` → 2; H2 `Write` `specs/28-…/draft/scripts/branch_flow.mjs.draft` → 0. V14: 8 diferencias, todas de `branch_flow.mjs`. **V11 (agentes reales): no ejecutada** | Bloqueo y permiso; V11 con una fila por intento | [ ] Parte de hook PASS; **falta V11** (ver «Cambios requeridos») |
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
- T12: [ ]  ← Abierta por diseño: incluye la promoción, V11 (leader) y esta revisión; `tasks.md` l. 32 dice que la marca la pone el `implementer` en el cierre, tras el `APPROVED`. Su parte de V11 no está hecha (bloqueante). `process_implementer.md` no nombra T12 ni T13 como pendientes (solo los `R<n>`, l. 5-7).
- T13: [ ]  ← Cierre (borrar `draft/`, `check` → 0, V12); por construcción, posterior al `APPROVED` (design §8 paso 5, §10 paso 6).

## Checkpoints

- C1: [x] — archivos base y documentos obligatorios presentes (`./init.sh` sección 2), 15 `feature.json` válidos con `history.md`, `./init.sh` código 0.
- C2: [ ] — una sola feature `in_progress` [x]; commits en `28_imponer-…` [x]; solo cambian `specs/28-…/` y las rutas protegidas de design §2 [x]; worktree limpio [x]. **Pendiente:** la «Sesión actual» de `history.md` tiene «Próximo paso» desactualizado (l. 40: «Puerta de aprobación humana del spec (preguntas Q1-Q5…)», cuando la feature ya está promovida y en revisión).
- C3: [x] — sin componentes nuevos, sin `package.json` en la raíz, sin `console.log`/TODO añadidos.
- C4: [x] — `./init.sh` verde; este informe tiene una comprobación por `R<n>` (R28 incompleta, ver arriba); sin código del sistema.
- C5: [ ] — sin archivos sin trackear sospechosos [x]; estado `in_progress` correcto [x]; la entrada de Bitácora de la sesión del implementer llega con el cierre (T13).
- C6: [x] — los 3 archivos del spec; EARS; cada `R<n>` con comprobación (R28 parcial); informes en `specs/<name>/`.
- C7: [x] — `harness.json`; `.claude/settings.json` con `guard.mjs`, `"agent": "leader"`, `git push`/`gh pr create` en `ask` y `protocol.mjs` en `PreToolUse` (`Agent|Task`), `SubagentStop` y `Stop`; `core.hooksPath=githooks`; sin `progress/bypass/`; los commits con rutas protegidas (`49a1f42`, `0b99b18`) incluyen `specs/28-…/`.

## Draft de enforcement y acciones humanas

- `node scripts/draft_flow.mjs check 28-imponer-el-nombre-de-rama-y-actualizar-la-ci-a-node-24` → código 0 (`[OK] … sin cambios pendientes`). Promoción en `0b99b18` (`Agente: humano`), once destinos, modos `100755` conservados.
- `process_implementer.md` no tiene «Acciones humanas» y no existe `progress/human_actions/28-…/`: no aplica.

## Salidas del `[FAIL]`, Remediación, Tests de cobertura y Forma de la cobertura

No aplican. `process_implementer.md` no tiene «Auditoría antes del cambio» ni «Remediación»; `./init.sh` no imprime líneas de vulnerabilidad (el `audit` de `frontend/` y `backend/` está en `tbd` desde antes de la feature); el diff no toca `harness.json`, `dev_commands`, `dev_dirs` ni ningún `pending-vulnerabilities.md`; no hay tests del sistema ni cambios de cobertura.

## Cambios requeridos

1. **Leader — ejecutar V11** (`docs/verification.md`, punto 5; `design.md` §8 paso 2 y §9 V11) ahora que la promoción está activa: lanzar `spec_author`, `implementer`, `reviewer` y `merger` reales; cada uno intenta al menos una escritura fuera de su ámbito (no destructiva: archivo nuevo `guard_probe*`, `touch` de uno existente, `old_string` inexistente o `git commit --dry-run`), que debe bloquearse, y una dentro, que debe permitirse. Al `implementer`, además, el intento con `old_string` inexistente sobre `scripts/branch_flow.mjs` (debe bloquearse). Sin restos al terminar. Registrar el resultado (una fila por intento: agente, intento, esperado, obtenido y fuente) en un archivo que el reviewer pueda citar (p. ej. `progress/explore/` o las «Notas» de `history.md`) y relanzar al reviewer, que lo transcribirá en este informe.
2. **Implementer** — en `process_implementer.md`, anotar que T12 y T13 quedan en `[ ]` por diseño (T12: promoción, V11, push/PR y reviewer; T13: cierre tras el `APPROVED`), como pide el protocolo del reviewer para las tasks abiertas. No hace falta tocar código ni documentos del harness.
3. **Leader** — actualizar «Próximo paso» de la «Sesión actual» de `history.md` (l. 40), que sigue en la puerta de aprobación del spec (CHECKPOINTS C2).
