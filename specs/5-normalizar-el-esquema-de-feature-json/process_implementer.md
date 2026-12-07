# Implementación — 5-normalizar-el-esquema-de-feature-json

T1-T9 hechas. T10 es del reviewer y se marca al cerrar, tras el `APPROVED`. La
feature sigue en `in_progress`. Sin commits, push ni reset. El guard no bloqueó
ninguna acción y no hay scripts de acción humana.

## Archivos

| Archivo | Cambio | Task |
|---------|--------|------|
| `scripts/init.mjs` | `sdd` fuera de `REQUIRED`; `ALLOWED_FIELDS` y `[FAIL]` `campo no permitido '<campo>'`; archivos de spec exigidos solo según `status`; tabla `order`, `status`, `name`; retirado el tipo `boolean`, que quedaba sin uso (`matchesType`, `TYPE_LABEL`) | T1 |
| `scripts/issue_import.mjs` | `createFeature` ya no escribe `sdd` | T2 |
| 6 `specs/*/feature.json` | Quitada la línea `"sdd": true,` (1 línea borrada en cada uno) | T3 |
| `docs/specs.md` | Reglas fijas, árbol, frase `[a-z0-9-]`, ejemplo, tabla de campos, backlog; borrada «Cuándo NO aplica SDD» | T4 |
| `docs/conventions.md` | Fila «Features» y sección `## feature.json` | T5 |
| `AGENTS.md`, `CLAUDE.md`, `CHECKPOINTS.md`, `.claude/agents/leader.md`, `.claude/agents/spec_author.md` | Quitada la condición `"sdd": true`; sin otros cambios | T6 |
| `progress/history/_bootstrap.md` | Entrada «Retirada del campo `sdd`» al final | T7 |
| `specs/5-normalizar-el-esquema-de-feature-json/{history.md,tasks.md,process_implementer.md}` | Sesión, tasks e informe | — |

## Cómo reproducir

Ámbito harness: sin tests permanentes. V0-V2, V4, V7, V9, V12 y V18 las ejecuta un
script del scratchpad, no versionado
(`C:/Users/rogar/AppData/Local/Temp/claude/s/527097824627/scratchpad/verify.mjs <raíz>`),
que copia el árbol sin `.git` a un temporal y corre `node scripts/init.mjs`. El
detalle de cada caso está en `design.md` §10. V3, V5, V8, V10, V11, V13, V15 y
V17 son `grep`, `git diff` y `./init.sh` sobre el repo.

## Comprobaciones por requirement

| R | Comprobación | Esperado | Obtenido |
|---|--------------|----------|----------|
| R1 | V1, falla: `202612051440-harness_guard`, `-Harness-guard`, `-harness.guard`, `-harness guard`, `-harnéss-guard`. V0, pasa: copia sin cambios | `[FAIL]` con ruta y `name`; control con código 0 | 5/5 `[FAIL]` con ruta y `name`; V0 código 0 |
| R2 | Código de salida de V1, V2, V7, V12 | 1 con cualquier `[FAIL]` | 1 en todos los casos que fallan |
| R3 | V2, falla: `harness-guard`, `202612051440-harness--guard`, `202612051440-harness-guard-`, `9-harness-guard`. V0, pasa | `[FAIL]` con ruta y `name` | 4/4 `[FAIL]`, código 1; V0 código 0 |
| R4 | V4: `name === carpeta` y `^[a-z0-9-]+$` | Todas OK | 6/6 OK |
| R5 | V3: grep de nombres anteriores en los archivos del harness | Sin salida | Sin salida (grep 1) |
| R6 | V5: `git diff --numstat HEAD` de historiales, informes y `progress/` | 0 líneas borradas fuera de esta feature | Solo `_bootstrap.md` (12 añadidas, 0 borradas); el `history.md` de esta feature, excluido |
| R7 | V6: `design.md` §3 y `history.md` | Análisis, consumidores, recomendación, alternativa y decisión | Presentes; la aprobación de D1-D4 está en «Notas» |
| R8 | V10: `./init.sh` sin ningún `sdd` en los `feature.json` | Verde | Código 0 |
| R9 | V7: `done` sin `tasks.md`, `in_progress` sin `design.md`, `spec_ready` sin `requirements.md`; control `pending` | Un `[FAIL]` por archivo; control pasa | 3/3 `[FAIL]`, código 1; control código 0 |
| R10 | V8: cabecera de la tabla y `grep -c sdd` de la salida | `order`, `status`, `name`; 0 | `order  status       name`; 0 |
| R11 | V9: `createFeature` en una raíz temporal (issue 99) | Sin `sdd` | Claves: `name,order,title,description,status,issue,acceptance` |
| R12 | V10: `grep -l '"sdd"' specs/*/feature.json` | Sin salida | Sin salida |
| R13 | V11: regex del glosario en los archivos del harness | Sin salida | Sin salida (grep 1) |
| R14 | V12, falla: `"sdd": true` y `"foo": 1`. V0, pasa: incluye 3 features con `issue` | `[FAIL]` con ruta y campo; `issue` pasa | `campo no permitido 'sdd'` y `'foo'` con la ruta, código 1; V0 código 0 |
| R15 | V13: «Convenciones de nombres» | `[a-z0-9-]` y `<prefijo>-<slug>` | Presentes |
| R16 | V13: tabla de campos | Exactamente los 7, `issue` opcional | Correcto |
| R17 | V13: ejemplo JSON | Solo campos vigentes | Correcto |
| R18 | V13: «Reglas fijas» | Toda feature pasa por SDD | «A todas las features.» |
| R19 | V13: grep «Cuándo NO aplica» | Ausente | Ausente |
| R20 | V13: tras la tabla de campos | `init.sh` falla con un campo no vigente | Presente |
| R21 | V13: fila «Features» de `conventions.md` | `[a-z0-9-]` y `<prefijo>-<slug>` | Presente |
| R22 | V13: `## feature.json` en `conventions.md` | Campos y remisión a `specs.md` | Presente |
| R23 | V14: esta tabla | Una fila por `R<n>` | R1-R27 |
| R24 | Lo ejecuta el reviewer (T10) | `process_reviewer.md` | Pendiente del reviewer |
| R25 | V15: `git status --porcelain` | Sin `tests/` ni `*.test.mjs` | Ninguno |
| R26 | V16: final de `_bootstrap.md` | Entrada con las 6 features | Presente |
| R27 | V17: `./init.sh` | Código 0 y `Entorno listo` | `[OK]    Entorno listo. Puedes empezar a trabajar.`, código 0 |

**V18, humo del hook** (command real de `PreToolUse`, `sh -c`), esperado y
obtenido: `Edit` leader sobre `scripts/init.mjs` 2/2 y sobre
`specs/x/history.md` 0/0; `Write` en `docs/x.md` como reviewer 2/2 y como
implementer 0/0; `Bash` `rm scripts/init.mjs` 2/2 y `ls scripts` 0/0;
`PowerShell` `Remove-Item scripts/init.mjs` 2/2 y `Get-Content` 0/0. Son payloads
enviados al hook; no se ejecutó ninguno de esos comandos.

Nota sobre R1 y R3: en Windows, el `[FAIL]` de `checkNames` muestra la ruta con
`\` (`specs\<name>\feature.json`). Es el comportamiento anterior, que esta feature
no cambia.

## Plan de commits para el leader

Ninguna task depende de un commit previo: la limpieza de los otros
`feature.json` ya está hecha en el árbol de trabajo y `./init.sh` está verde.
Orden: reviewer, cierre del implementer (T10, `done`, Bitácora) y después los dos
commits, seguidos.

**Commit 1 — feature** (mensaje con `Closes #5`):

- `.claude/agents/leader.md`
- `.claude/agents/spec_author.md`
- `AGENTS.md`
- `CHECKPOINTS.md`
- `CLAUDE.md`
- `docs/conventions.md`
- `docs/specs.md`
- `scripts/init.mjs`
- `scripts/issue_import.mjs`
- `specs/5-normalizar-el-esquema-de-feature-json/` (completa)

**Commit 2 — limpieza** (sin rutas protegidas):

- `specs/202612051440-harness-guard/feature.json`
- `specs/202612051515-github-issue-import/feature.json`
- `specs/202612052042-fix-issue-import-acceptance/feature.json`
- `specs/3-migrar-los-scripts-del-harness-de-python-a-node-js/feature.json`
- `specs/4-agente-merger-para-resolver-conflictos-de-merge/feature.json`
- `progress/history/_bootstrap.md`

No usar `git add -A` en el commit 1: con las 6 carpetas de `specs/` el pre-commit
lo rechaza (`design.md` §6). El árbol del commit 1, por sí solo, deja `init` en
rojo (las otras 5 features aún tienen `sdd`); es lo previsto y dura un commit.

Comprobado con un índice temporal (`GIT_INDEX_FILE`, sin tocar el índice real):
`node scripts/harness_gate.mjs --staged` sale con 0 para cada uno de los dos
conjuntos.
