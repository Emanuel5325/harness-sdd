# Review — feature 44-definir-como-se-resuelven-en-sync-main-los-conflictos-de-merge-en-archivos-de-enforcement

**Veredicto:** CHANGES_REQUESTED
**Vuelta:** 1/3

Revisión sobre `HEAD` = `28832fb` (promoción del humano ya commiteada, `Agente: humano`).
Los nueve destinos de enforcement son iguales byte a byte a su draft (`cmp` de los
nueve: iguales) y `node scripts/draft_flow.mjs check <name>` sale con 0. Los casos
`P*`, `G*`, `X*`, `F*`, `S*` y `H*` que cita la trazabilidad son los de la sección
«Comprobación reproducible repetida (R54)», ejecutada por el reviewer en clones
temporales de este repositorio, fuera de él, con un arnés propio (no el del
implementer).

## Trazabilidad requirements ↔ evidencia
### Feature `harness` (comprobaciones reproducibles)
| R<n> | Comprobación (comando o inspección) | Resultado esperado | Resultado obtenido | ¿Cumple? |
|------|-------------------------------------|--------------------|--------------------|----------|
| R1 | Inspección de `.claude/commands/sync-main.md`, paso 3 (líneas 22-26); S5 | `check <name>` tras fijar `<name>` y antes de `git merge`; si no sale con 0, parar sin merge | Presente, antes del paso 4 | [x] |
| R2 | Inspección de `sync-main.md`, paso 7 | Sigue `leader.md`, «Sincronizar con main», también con enforcement; sin `git merge --abort` | Presente («**no** ejecutes `git merge --abort`») | [x] |
| R3 | Inspección de `.claude/agents/leader.md`, «Tras el comando de merge», «Con conflictos», paso 1 | Neutralización antes del merger, sin abortar | Presente (`git checkout --ours -- <rutas>`, etapa 2, líneas `CONFLICT` de respaldo) | [x] |
| R4 | Ídem, paso 3 | Lista en «Sesión actual» marcando los de enforcement; 1 `merger` con `<name>`, lista y cuáles son de enforcement | Presente | [x] |
| R5 | G1, X1, X14, S2 (con `harness.json` no JSON), F1 | 0 | 0 en los cinco; F1 deja la ruta sin resolver e igual a `HEAD` | [x] |
| R6 | G2-G6, X2-X13, H13, F14 (G1 sin merge) | 2 con `[harness] Bloqueado:` | 2 en todos, con ese prefijo | [x] |
| R7 | Inspección de `leader.md`, paso 1 de «Con conflictos» | No reintentar; el humano ejecuta la misma línea en Git Bash, desde la raíz y fuera de Claude Code; intervención registrada; merger tras confirmación | Presente | [x] |
| R8 | `Grep` de `--> abortado`, `--> detenido`, `--> neutralizando`, `--> promoviendo` en `docs/protocol.md`; `grep -c merge-prune docs/protocol.md`; inspección de M1-M25 | Sin `fusionando --> abortado`; `abortado` solo desde `resolviendo` y `revisando`; `merge-prune` en M5, M6, M18, M24, M25; `detenido` desde `fusionando` y `neutralizando` | Exactamente eso (líneas 92-114); 9 líneas con `merge-prune`; tabla M1-M25 completa | [x] |
| R9 | Inspección de `leader.md:803` | Solo dos casos de aborto | «Solo se aborta en dos casos: `escalate` del merger y `ESCALATE` del reviewer.» | [x] |
| R10 | Inspección de `.claude/agents/merger.md` («Qué puedes hacer», protocolo pasos 2, 4 y 5); G7, G8, X15 | Versión completa en la ruta de draft, también si es igual al propio; nunca en su sitio ni en el índice | Presente; G7 0, X15 0, G8 2 | [x] |
| R11 | Inspección de `harness.json`, `agent_write_paths.merger` | `@conflicted`, `@conflicted_draft`, `specs/*/process_merger.md`, en ese orden | Ese orden; `./init.sh` 0 (JSON válido) | [x] |
| R12 | G7, X15 | 0 con merge y destino de enforcement en conflicto | 0 y 0 | [x] |
| R13 | G9, G10, G11, X16, F14 (G7 sin merge), H12 | 2 con `[harness] Bloqueado:` | 2 en todos | [x] |
| R14 | G8 | 2; `archivo de enforcement` y `specs/<name>/draft/_claude/agents/reviewer.md.draft`; sin `abort` | 2; mensaje completo en la tabla, con las dos cadenas y sin `abort` | [x] |
| R15 | G13a (`reviewer`), G13b (leader), X17 (`spec_author`); comparación diferencial (agentes `implementer`, `general-purpose`…) | Ningún agente distinto del `merger` gana rutas por `@conflicted_draft` | 2, 2, 2; en la comparación diferencial ninguna diferencia para otro agente | [x] |
| R16 | Inspección de `merger.md`, «Reglas de resolución», última viñeta | `escalate` si falta un lado | Presente | [x] |
| R17 | Inspección de la plantilla de `merger.md` | `## Archivos de enforcement` con `\| Ruta \| Ruta de draft \|` o `ninguno` | Presente | [x] |
| R18 | Inspección de `merger.md`, «Informe» | Conserva una fila por archivo en conflicto al sobrescribir, también con `out_of_scope` | Presente | [x] |
| R19 | Inspección de `leader.md`, «Resultado del merger» y «Promoción en el merge» | `merge-command` antes de `./init.sh` | Presente | [x] |
| R20 | Ídem | Línea al humano en Git Bash; cada archivo con su draft; `git diff --no-index -- <ruta> <ruta de draft>`; deshacer con `git checkout --ours -- <rutas>` | Presente | [x] |
| R21 | Ídem | Relanzar merger; segundo fallo: detener sin abortar ni commit, anotar y consultar | Presente | [x] |
| R22 | Ídem | Registrar intervención, `merge-check`, con 0 `./init.sh` | Presente | [x] |
| R23 | Ídem | `merge-check` distinto de 0 o rechazo: detener sin abortar ni commit | Presente | [x] |
| R24 | Ídem, última viñeta | Sin commit aparte | Presente | [x] |
| R25 | Inspección de `leader.md:785-795`; F10-F13, S6e-S6f | `git add` de `git ls-files --deleted --modified -- specs/<name>/draft/`, también sin conflictos | Presente; S6f 0 tras ese `git add` | [x] |
| R26 | Inspección de `leader.md:777` | Línea `- **Archivos de enforcement promovidos:**` | Presente | [x] |
| R27 | `node scripts/draft_flow.mjs` sin argumentos; P2/P4/F3 (`check`), S6a (`command`), `stage` usado por el implementer | `USAGE` con los siete subcomandos, código 2; los anteriores funcionan | `USAGE` con los siete, código 2; `check` y `command` correctos | [x] |
| R28 | F14; `merge-check <name>` en este repositorio (sin merge) | 2, `[harness] no hay un merge en curso`, nada creado | 2 con ese mensaje en los tres subcomandos; `git status` vacío | [x] |
| R29 | S4 | 2, `[harness] draft no válido:` | 2,2,2 con ese prefijo | [x] |
| R30 | P7 | 1; stderr `[harness] falta el draft de <ruta>: <ruta de draft>`; sin línea | Exacto; stdout vacío | [x] |
| R31 | F7, S2 | Línea unida con ` && `; `rm --` por draft o `rm -r` si el draft son solo esos; `merge-check` al final; sin `mkdir` en la raíz | F7 (`rm --`, con `mkdir`) y S2 (`rm -r`, sin `mkdir`) exactos | [x] |
| R57 | S3b | `[OK]    merge de <n>: sin archivos de enforcement en conflicto`, 0 | Exacto | [x] |
| R32 | P6, F6 | `[PEND]  <ruta> (<motivo>)` por motivo, 1 | P6 dos líneas (sin fila, marcadores); F6 `(draft sin promover)` | [x] |
| R58 | F8, S3c | `[OK]    merge de <n>: archivos de enforcement en conflicto promovidos`, 0 | Exacto en los dos (S3c con `E` vacío) | [x] |
| R59 | F5 | `git status --porcelain` igual antes y después de `merge-command` y `merge-check` | Igual | [x] |
| R33 | Inspección de `.claude/agents/reviewer.md`, «Modo merge», «Archivos de enforcement en conflicto», criterio 1 | `merge-check` en 0 y fila en `## Archivos de enforcement` con la ruta de draft en `specs/<name>/draft/` | Presente | [x] |
| R34 | Ídem, criterio 2 | Comparación línea a línea con `HEAD` y `MERGE_HEAD` | Presente | [x] |
| R35 | Ídem, criterio 3 | No amplía permisos (las cinco listas protegidas y las dos de concesión) | Presente, con las mismas listas que R35 | [x] |
| R36 | Ídem, criterio 4 | `node --check` por cada `.mjs` de `E` | Presente | [x] |
| R37 | Ídem, criterio 5 | Humo del hook (punto 3) si `E` toca `.claude/hooks/`, `harness_common.mjs` o `settings.json` | Presente | [x] |
| R38 | Ídem, párrafo final | `CHANGES_REQUESTED` (o `ESCALATE` si es semántico) | Presente | [x] |
| R39 | Inspección de la plantilla de `process_reviewer_merge.md` | `## Archivos de enforcement en conflicto` con `\| Ruta \| Criterio \| ¿Se cumple? \| Evidencia \|` o `ninguno` | Presente | [x] |
| R40 | Inspección de `merger.md`, «Informe», y `docs/enforcement.md`, «Quién escribe `process_merger.md`» | Solo el `merger`, en todo merge con conflictos, también si todos son de enforcement | Presente en los dos | [x] |
| R41 | F10-F13 | Rechazo sin fila, con draft en el índice o con marcadores; con todo bien, 0 | Los tres rechazos y F13 0 (dos padres) | [x] |
| R42 | F10, F11, F12 | `[harness] Commit/PR rechazado:` y una línea por fallo con ruta y motivo | Exacto (`sin fila en process_merger.md`, `draft en el índice (…)`, `marcadores de conflicto`) | [x] |
| R43 | S3d, S3e | Sin enforcement en `--resolve-undo`, misma decisión que antes | S3d rechazado con el mensaje previo; S3e 0 | [x] |
| R44 | Inspección de `docs/enforcement.md`, «Capa 3 — chequeo en git» (líneas 451-455) | Condiciones de R41 | Presente | [x] |
| R45 | Inspección de `docs/enforcement.md`, «Flujo con archivos de enforcement en conflicto» | Neutralización, `merge-prune`, merger, línea del humano, `merge-check`, `./init.sh`, reviewer, commit, en ese orden | Pasos 2-9 en ese orden (el 1 es la precondición de R1) | [x] |
| R46 | Inspección de `docs/enforcement.md`: «Qué escribe cada agente» (líneas 187-216), «Patrón `@conflicted_draft`» (línea 500), «Excepción de neutralización» tras «Excepción de aborto» | Los tres presentes | Presentes. Aparte: cambio requerido 1 (fila `merger` de «Permisos por agente», design §11.1) | [x] |
| R47 | `Grep` de `(?i)enforcement.*abort\|abort.*enforcement` y de `(?i)abort` fuera de `specs/` y `progress/` | Ninguna línea afirma que un conflicto en enforcement aborta ni que el merger escala por ello | Una coincidencia del primero (`docs/verification.md:420`, G8 «sin `abort`»); las de `abort` son los dos casos de R9, «no aborta» o la excepción de aborto | [x] |
| R48 | Inspección de la tabla de subcomandos de «Draft de enforcement» | Filas `merge-command` y `merge-check` con efecto y códigos | Presentes (y `merge-prune`) | [x] |
| R49 | Inspección de `docs/index.md`; `./init.sh` (enlaces del índice) | `neutralizando`, `@conflicted_draft`, `draft desfasado`; `promoviendo` con dos usos; `draft_flow.mjs` con siete subcomandos | Presentes; `./init.sh` 0 | [x] |
| R50 | Inspección del `_comment` de `harness.json` | Describe `@conflicted_draft` | «'@conflicted_draft' = rutas de draft (specs/<n>/draft/<ruta'>.draft) de los archivos de enforcement en conflicto del merge en curso, solo merger» | [x] |
| R51 | Inspección de `docs/protocol.md`, «Puntos de control» | Fila «Promoción en un merge» | Presente | [x] |
| R52 | Inspección de `docs/verification.md`, punto 6 | Receta P, G, F, S2-S8 con esperado y cuándo se exige | Presente (líneas 384-459) | [x] |
| R53 | Inspección de `process_implementer.md`, «Draft de enforcement» | Receta en una raíz de `stage` fuera del repo, con esperado y obtenido, incluido el commit (F13) | Presente | [x] |
| R54 | Esta revisión: «Comprobación reproducible repetida (R54)» | Receta repetida sobre los archivos promovidos, con lo obtenido | 84 filas, 0 fallos | [x] |
| R55 | `git log origin/main..HEAD` de los nueve destinos; `cmp` de cada destino con su draft | Un solo commit, `Agente: humano`; destinos iguales al draft | Solo `28832fb` (cuerpo `Agente: humano`); los nueve iguales | [x] |
| R56 | `check <name>` y existencia de `draft/` | Al cerrar: `check` 0, sin `draft/`, `./init.sh` 0 | Hoy `check` 0 e `./init.sh` 0; `draft/` existe (9 archivos), como prevé T16 tras el `APPROVED` | [x] (pendiente por diseño, T16) |
| R60 | `USAGE`; F2, S6b, S8b | `merge-prune` presente, los demás conservados | Presente y funcional | [x] |
| R61 | F14 (sin merge), S4 (draft no válido) | 2 con el mensaje de R28 o R29, sin tocar nada | 2 en los dos; S4 conserva el draft desfasado y `git status` igual | [x] |
| R62 | S7 | 1; `[harness] draft sin promover en el merge: CLAUDE.md (specs/1-prueba/draft/CLAUDE.md.draft)`; nada modificado | Exacto; archivo intacto; `git status` igual | [x] |
| R63 | F2, S6b, S8b | Borra drafts y líneas desfasados, poda carpetas, `[OK]` por cada uno | F2 borra `CLAUDE.md.draft` y conserva `init.sh.draft`; S8b borra `borrar.txt` y la carpeta `draft/` | [x] |
| R64 | S3a | `[OK]    merge de <n>: sin drafts propios desfasados`, 0, sin cambios | Exacto; `git status` igual | [x] |
| R65 | F2, S6b | `git status --porcelain -- . ':!specs/<name>/draft'` igual | Igual en los dos | [x] |
| R66 | F3, S6c, S8c | `check` 0 tras `merge-prune` | 0 en los tres | [x] |
| R67 | Inspección de `leader.md`, viñeta «Draft propio desfasado» y paso 2 de «Con conflictos»; G14 | `merge-prune` tras la neutralización y antes del merger o de `./init.sh`; anotar las `[OK]`; el guard lo permite | Presente; G14 0 | [x] |
| R68 | Ídem | Si no sale con 0: detener sin abortar, sin merger, sin `./init.sh` ni commit; anotar y consultar | Presente | [x] |
| R69 | Inspección de `sync-main.md`, paso 6 | `merge-prune` antes de `./init.sh`; detener si falla | Presente | [x] |
| R70 | Inspección de `leader.md:778` | Línea `- **Drafts desfasados borrados:**` | Presente | [x] |
| R71 | Inspección de `reviewer.md`, «Qué revisas» paso 9, fila `NEEDS_HUMAN` y plantilla | `check <name>` en todo merge, `## Draft de la feature`, `NEEDS_HUMAN` si no sale con 0 | Presente en los tres sitios | [x] |
| R72 | S6e, S6f | Rechazo `` `CLAUDE.md`: draft pendiente en el merge (specs/1-prueba/draft/CLAUDE.md.draft) ``; con el borrado añadido, 0 | Exacto; S6f 0 y `git status` vacío | [x] |
| R73 | Inspección de `docs/enforcement.md`: «Draft propio desfasado», fila `merge-prune`, segunda viñeta de «Capa 3» | Los tres | Presentes | [x] |
| R74 | Inspección de la fila «Commit» de «Puntos de control» de `docs/protocol.md` | Incluye la condición de R72 | «en todo merge: el draft de la feature sin pendientes respecto del índice» | [x] |
| R75 | Inspección de `docs/verification.md`, punto 6 (S6-S8 y cuándo se exige) | Draft propio promovido que el merge cambia, `merge-prune`, `check` después, rechazo del pre-commit; exigido también por `merge-prune` o R72 | Presente | [x] |

## Comprobación reproducible repetida (R54; `docs/verification.md`, puntos 3 y 6)

Ejecutada sobre los archivos ya promovidos (`HEAD` `28832fb`), en clones temporales
de este repositorio (`git clone` del worktree) fuera de él, uno por escenario, con un
arnés propio del reviewer en el scratchpad (no se versiona). En cada clon se quita
`specs/44-…/` y se crea `specs/1-prueba/` (`in_progress`, `scope` `harness`,
`issue` 1) en un commit de preparación con `HARNESS_BYPASS=1`; los commits de las
ramas `principal` y `1_prueba` también son escenario. Los payloads del guard se
lanzan con el `command` real de `PreToolUse` de `.claude/settings.json`, `sh -c`,
`CLAUDE_PROJECT_DIR=<raíz>` y el JSON por stdin (`leader` = `agent_type` vacío,
salvo X1). `draft_flow.mjs`, `git`, `./init.sh` y el `githooks/pre-commit` son los
reales del clon. Filas `X*` y `S2b`: casos extra del reviewer. Filas `H*`: casos
obligatorios del humo del guard (punto 3) más `Edit`/`Write`, en un clon sin merge.
El humo de `protocol.mjs` no se repite: la feature no cambia
`.claude/hooks/protocol.mjs` ni `.claude/settings.json` (diff vacío).

Primera ejecución: F9 falló por el escenario, no por la feature (`1-prueba` sin
`issue`: `[FAIL] … el prefijo debe ser un timestamp yyyyMMddHHmm válido o … el campo
'issue'`); corregido el arnés (`issue: 1`), la ejecución completa da:

| Caso | Esperado | Obtenido | ¿Cumple? |
|------|----------|----------|----------|
| P1 | core.hooksPath githooks | githooks | [x] |
| P2 | check 0 | 0 [OK]    draft de 1-prueba: sin cambios pendientes | [x] |
| P4 | check 0 | 0 | [x] |
| P5 | 1; sin resolver reviewer.md y verification.md, no CLAUDE.md (con los dos cambios) | 1; .claude/agents/reviewer.md, docs/verification.md; CLAUDE.md propio=true principal=true | [x] |
| P6 | 1; [PEND] reviewer.md (sin fila...) y (marcadores...) | 1; [PEND]  .claude/agents/reviewer.md (sin fila en process_merger.md) ⏎ [PEND]  .claude/agents/reviewer.md (marcadores de conflicto) | [x] |
| P7 | 1; stderr falta el draft; sin stdout | 1; [harness] falta el draft de .claude/agents/reviewer.md: specs/1-prueba/draft/_claude/agents/reviewer.md.draft; stdout="" | [x] |
| P8 | 1; [PEND]  CLAUDE.md (modificado) | 1; [PEND]  CLAUDE.md (modificado) | [x] |
| G1 | 0 | 0 | [x] |
| G2 | 2 | 2 | [x] |
| G3 | 2 | 2 | [x] |
| G4 | 2 | 2 | [x] |
| G5 | 2 | 2 | [x] |
| G6 | 2 | 2 | [x] |
| G7 | 0 | 0 | [x] |
| G8 | 2 | 2; [harness] Bloqueado: `.claude/agents/reviewer.md` es un archivo de enforcement: el merger no lo escribe en su sitio aunque esté en conflicto; escribe su versión resuelta completa en su ruta de draft, specs/<name>/draft/_claude/agents/reviewer.md.draft (docs/enforcement.md, «Merge de origin/main»). | [x] |
| G9 | 2 | 2 | [x] |
| G10 | 2 | 2 | [x] |
| G11 | 2 | 2 | [x] |
| G12 | 0 | 0 | [x] |
| G13a reviewer | 2 | 2 | [x] |
| G13b leader | 2 | 2 | [x] |
| G14 | 0 | 0 | [x] |
| X1 agent_type leader | 0 | 0 | [x] |
| X2 implementer | 2 | 2 | [x] |
| X3 merger | 2 | 2 | [x] |
| X4 mezcla con no enforcement | 2 | 2 | [x] |
| X5 comodín | 2 | 2 | [x] |
| X6 pathspec ':' | 2 | 2 | [x] |
| X7 sin -- | 2 | 2 | [x] |
| X8 salto de línea | 2 | 2 | [x] |
| X9 $() | 2 | 2 | [x] |
| X10 llaves | 2 | 2 | [x] |
| X11 git restore | 2 | 2 | [x] |
| X12 ; encadenado | 2 | 2 | [x] |
| X13 harness.json sin conflicto | 2 | 2 | [x] |
| X14 ruta entre comillas | 0 | 0 | [x] |
| X15 merger Edit del draft | 0 | 0 | [x] |
| X16 merger draft sin .draft | 2 | 2 | [x] |
| X17 spec_author Write draft | 2 | 2 | [x] |
| F1 | 0; sigue sin resolver; sin marcadores; igual a HEAD | 0; sin resolver=true; igual HEAD=true | [x] |
| F2 | 0; [OK] draft desfasado: CLAUDE.md; CLAUDE.md.draft borrado; init.sh.draft sigue; status igual | 0; [OK]    draft desfasado: CLAUDE.md (specs/1-prueba/draft/CLAUDE.md.draft); CLAUDE.md.draft=false; init.sh.draft=true; status igual=true | [x] |
| F3 | 0 | 0; [OK]    draft de 1-prueba: sin cambios pendientes | [x] |
| F4 | — | draft de reviewer.md (dos lados), verification.md en su sitio y process_merger.md escritos | [x] |
| F5 | status igual | igual=true | [x] |
| F6 | 1; [PEND] reviewer.md (draft sin promover) | 1; [PEND]  .claude/agents/reviewer.md (draft sin promover) | [x] |
| F7 | 0; línea con rm -- del draft | 0; mkdir -p -- '.claude/agents' && cp -- 'specs/1-prueba/draft/_claude/agents/reviewer.md.draft' '.claude/agents/reviewer.md' && rm -- 'specs/1-prueba/draft/_claude/agents/reviewer.md.draft' && node scripts/draft_flow.mjs merge-check '1-prueba' | [x] |
| F8 | 0; [OK] ...promovidos; draft borrado; check 0 | 0; [OK]    merge de 1-prueba: archivos de enforcement en conflicto promovidos; draft=false; check=0 | [x] |
| F9 | 0 | 0; [OK]    Entorno listo. Puedes empezar a trabajar. | [x] |
| F10 | rechazado; sin fila en process_merger.md | 1; [harness] Commit/PR rechazado: ⏎   - el commit de merge con archivos de enforcement en conflicto exige su fila en process_merger.md, su ruta de draft fuera del índice y su contenido sin marcadores de conflicto ⏎   - `.claude/agents/reviewer.md`: sin fila en process_merger.md ⏎   Ver docs/enforcement | [x] |
| F11 | rechazado; draft en el índice | 1; [harness] Commit/PR rechazado: ⏎   - el commit de merge con archivos de enforcement en conflicto exige su fila en process_merger.md, su ruta de draft fuera del índice y su contenido sin marcadores de conflicto ⏎   - `.claude/agents/reviewer.md`: draft en el índice (specs/1-prueba/draft/_claude/agent | [x] |
| F12 | rechazado; marcadores de conflicto | 1; [harness] Commit/PR rechazado: ⏎   - el commit de merge con archivos de enforcement en conflicto exige su fila en process_merger.md, su ruta de draft fuera del índice y su contenido sin marcadores de conflicto ⏎   - `.claude/agents/reviewer.md`: marcadores de conflicto ⏎   Ver docs/enforcement.md. E | [x] |
| F13 | 0; 2 padres; status vacío; check 0; CLAUDE.md con los dos cambios | 0; padres=2; status=""; check=0; CLAUDE.md ambos=true | [x] |
| F14 | 2, 2; merge-check/merge-prune/merge-command 2 con «no hay un merge en curso»; nada creado | 2, 2; 2 [harness] no hay un merge en curso; 2 [harness] no hay un merge en curso; 2 [harness] no hay un merge en curso; status="" | [x] |
| S2 | merge 1 con JSON no válido; G1 0; tras ejecutarlo JSON válido; merge-command → línea con rm -r | merge 1; JSON no válido=true; guard 0; ejecutado 0; JSON válido=true; merge-command 0: cp -- 'specs/1-prueba/draft/harness.json.draft' 'harness.json' && rm -r -- 'specs/1-prueba/draft' && node scripts/draft_flow.mjs merge-check '1-prueba' | [x] |
| S2b (extra) | línea ejecutada: carpeta de draft borrada; merge-check 1 sin fila | 1; carpeta=false; [PEND]  harness.json (sin fila en process_merger.md) | [x] |
| S3a merge-prune | 0; [OK] sin drafts propios desfasados; sin cambios | merge 1; 0; [OK]    merge de 1-prueba: sin drafts propios desfasados; igual=true | [x] |
| S3b merge-command | 0; [OK] sin archivos de enforcement en conflicto | 0; [OK]    merge de 1-prueba: sin archivos de enforcement en conflicto | [x] |
| S3c merge-check, E vacío | 0; [OK] ... promovidos | 0; [OK]    merge de 1-prueba: archivos de enforcement en conflicto promovidos | [x] |
| S3d sin process_merger.md | rechazado como antes | 1; [harness] Commit/PR rechazado: ⏎   - el commit de merge exige `specs/<name>/process_reviewer_merge.md` APPROVED (y `process_merger.md` si hubo conflictos) en exactamente una feature, añadidos o modificados por este merge ⏎   - features que lo cumplen | [x] |
| S3e con process_merger.md | 0 | 0;  | [x] |
| S4 | los tres 2 con [harness] draft no válido:; merge-prune no borra el CLAUDE.md.draft desfasado | 2,2,2; [harness] draft no válido: specs/1-prueba/draft/x.txt no es un archivo de draft (.draft) ni borrar.txt en la raíz del draft; CLAUDE.md.draft=true; igual=true | [x] |
| S6a | merge 0 en curso; check 1 [PEND] CLAUDE.md (modificado); command con cp que revertiría | merge 0 en curso=true; check 1 [PEND]  CLAUDE.md (modificado); command: cp -- 'specs/1-prueba/draft/CLAUDE.md.draft' 'CLAUDE.md' && node scripts/draft_flow.mjs check '1-prueba' | [x] |
| S6b | 0; borra CLAUDE.md.draft; status fuera del draft igual | 0; [OK]    draft desfasado: CLAUDE.md (specs/1-prueba/draft/CLAUDE.md.draft); existe=false; igual=true | [x] |
| S6c | check 0 | 0 | [x] |
| S6d | ./init.sh 0 | 0 | [x] |
| S6e | rechazado: `CLAUDE.md`: draft pendiente en el merge (...) | 1; [harness] Commit/PR rechazado: ⏎   - el commit de merge exige el draft de la feature sin pendientes respecto del índice (node scripts/draft_flow.mjs merge-prune <name>; docs/enforcement.md, «Merge de origin/main») ⏎   - `CLAUDE.md`: draft pendiente en el merge (specs/1-prueba/draft/CLAUDE.md.draft)  | [x] |
| S6f | 0 con git add de ls-files --deleted --modified | 0; añadidos=specs/1-prueba/draft/CLAUDE.md.draft,specs/1-prueba/draft/CLAUDE.md.draft; status="" | [x] |
| S7 | 1; stderr draft sin promover en el merge: CLAUDE.md (...); status igual | 1; [harness] draft sin promover en el merge: CLAUDE.md (specs/1-prueba/draft/CLAUDE.md.draft); igual=true | [x] |
| S8a | merge 0; check 1 [PEND] .claude/commands/viejo.md (borrar) | 0; 1 [PEND]  .claude/commands/viejo.md (borrar) | [x] |
| S8b | 0; [OK] borrado desfasado; borrar.txt y draft/ no existen | 0; [OK]    borrado desfasado: .claude/commands/viejo.md (specs/1-prueba/draft/borrar.txt); carpeta=false | [x] |
| S8c | check 0 | 0 | [x] |
| H1 commit multilínea con correo | 0 | 0 | [x] |
| H2 commit heredoc con correo | 0 | 0 | [x] |
| H3 commit PowerShell con correo | 0 | 0 | [x] |
| H4 grep con <n> | 0 | 0 | [x] |
| H5 Select-String con <n> | 0 | 0 | [x] |
| H6 redirección real Bash | 2 | 2; [harness] Bloqueado: el comando modifica rutas protegidas (README.md) y solo el implementer puede hacerlo (age | [x] |
| H7 redirección real PowerShell | 2 | 2; [harness] Bloqueado: el comando modifica rutas protegidas (README.md) y solo el implementer puede hacerlo (age | [x] |
| H8 leader Edit README.md | 2 | 2; [harness] Bloqueado: `README.md` es una ruta protegida (harness.json) y solo la puede modificar el subagente i | [x] |
| H9 implementer Edit README.md | 0 | 0 | [x] |
| H10 implementer Write guard.mjs | 2 | 2; [harness] Bloqueado: `.claude/hooks/guard.mjs` es un archivo de enforcement: ningún agente lo modifica en su s | [x] |
| H11 leader Write history.md | 0 | 0 | [x] |
| H12 merger Write ruta de draft sin merge | 2 | 2; [harness] Bloqueado: `specs/44-definir-como-se-resuelven-en-sync-main-los-conflictos-de-merge-en-archivos-de-e | [x] |
| H13 leader neutralización sin merge | 2 | 2; [harness] Bloqueado: el comando modifica rutas protegidas (.claude/agents/reviewer.md) y solo el implementer p | [x] |

Total 84; fallos 0

## Comparación diferencial del guard (`docs/verification.md`, punto 4)

Cambia `.claude/hooks/guard.mjs`, así que se exige; ni el design (§12, §13) ni
`process_implementer.md` la recogen, y la hace el reviewer. Versión anterior:
`origin/main:.claude/hooks/guard.mjs` (`04df59c`) con su
`scripts/harness_common.mjs` (`a325c6e`), extraídas fuera del repositorio
(`git hash-object` igual a esos ids). Versión nueva: la promovida en el clon. Las
dos se lanzan con `node <guard>`, `CLAUDE_PROJECT_DIR=<raíz>` y el mismo
`harness.json` (el de la raíz). Corpus generado en el momento: 7 agentes (vacío,
`leader`, `implementer`, `merger`, `reviewer`, `spec_author`, `general-purpose`) ×
(32 comandos en `Bash` y en `PowerShell` + 13 rutas en `Write` y en `Edit`) = 630
casos por estado, en dos estados: merge en curso tras P5 (sin neutralizar) y clon
sin merge.

| Estado | Control (`leader`, `echo x > README.md`, versión anterior) | Total | Diferencias | Esperadas | Regresiones |
|--------|-------------------------------------------------------------|-------|-------------|-----------|-------------|
| Merge en curso | 2 (vale) | 630 | 12 | 12 | 0 |
| Sin merge | 2 (vale) | 630 | 0 | 0 | 0 |

Las 12 diferencias (anterior 2, nueva 0) son las previstas: la neutralización de
`.claude/agents/reviewer.md` del `agent_type` vacío y `leader` en `Bash` (forma
literal, entre comillas simples, entre comillas dobles y con `./`; R5), y `Write` y
`Edit` del `merger` sobre `specs/1-prueba/draft/_claude/agents/reviewer.md.draft`
(R12) y sobre `specs/otra/draft/_claude/agents/reviewer.md.draft`. Esta última es la
limitación aceptada de `design.md` §14 («`@conflicted_draft` vale para cualquier
`specs/<n>/`», Q5), cubierta por el criterio 1 del reviewer y por el pre-commit.

## Prueba de guards con agentes reales (`docs/verification.md`, punto 5)

Se exige (cambian `guard.mjs`, `harness_common.mjs` y `agent_write_paths`) y T15 la
asigna al leader tras la promoción, con anotación en `history.md`. A la fecha de
esta revisión no está hecha ni anotada (`history.md` no la registra). Ver cambio
requerido 2.

## Comprobaciones adicionales

- `node --check` de `scripts/harness_common.mjs`, `scripts/draft_flow.mjs`,
  `scripts/harness_gate.mjs` y `.claude/hooks/guard.mjs`: código 0 en los cuatro.
- Guard, `leader` con merge en curso (clon `diffm`): `git add -- <archivos en
  conflicto y draft borrado>`, `git ls-files --deleted --modified -- specs/1-prueba/draft/`,
  `node scripts/draft_flow.mjs merge-command 1-prueba`, `git ls-files -u` y
  `git commit --no-edit` → 0 en los cinco: el leader puede cerrar el merge como
  ordena «Cerrar el merge».
- Tablas markdown de los ocho documentos cambiados (`docs/enforcement.md`,
  `docs/protocol.md`, `docs/index.md`, `docs/verification.md`, `leader.md`,
  `merger.md`, `reviewer.md`, `sync-main.md`): número de celdas de cada fila frente
  al encabezado (sin contar `|` entre acentos graves). Única discrepancia:
  `docs/enforcement.md:47` (cambio requerido 1); en `origin/main` esa fila tenía 11.
- `./init.sh` en el repositorio: `[OK]    Entorno listo. Puedes empezar a trabajar.`,
  código 0; sin líneas de vulnerabilidad (`audit` en `tbd` en `frontend/` y
  `backend/`, igual que en `origin/main`).
- `git diff --name-only origin/main...HEAD`: solo `specs/44-…/` y las 13 rutas
  protegidas de `design.md` §3; ninguna bajo `frontend/` ni `backend/`.

## Tasks completas
- T1: [x]
- T2: [x] (salvo el defecto de la fila `merger` de «Permisos por agente»: cambio requerido 1)
- T3: [x]
- T4: [x]
- T5: [x]
- T6: [x]
- T7: [x]
- T8: [x]
- T9: [x]
- T10: [x]
- T11: [x]
- T12: [x]
- T13: [x]
- T14: [x]
- T15: [ ]  ← Justificada en `process_implementer.md` (tras la promoción y el `APPROVED`). La parte del reviewer (receta de §12 sobre lo promovido) está hecha en este informe; la del leader (punto 5, agentes reales) no consta: cambio requerido 2.
- T16: [ ]  ← Justificada en `process_implementer.md` (cierre tras el `APPROVED`).

## Checkpoints
- C1: [x] `AGENTS.md` e `init.sh` existen; `./init.sh` comprueba documentos y `specs/*/feature.json` + `history.md`, y sale con 0.
- C2: [x] Una sola feature `in_progress` (la 44); rama `44_definir-como-se-resuelven-en-sync-main-los-conflictos-de-merge-en-archivos-de-enforcement`; solo cambia `specs/44-…/` y las rutas de `design.md` §3; «Sesión actual» describe la sesión activa; worktree limpio al empezar.
- C3: [x] Sin componentes nuevos (`draft_flow.mjs` ya estaba en `docs/architecture.md`); sin manifiesto en la raíz; sin `console.log`, `TODO` ni `debugger` añadidos en `scripts/` ni `.claude/hooks/`.
- C4: [x] `./init.sh` verde; este informe tiene una comprobación reproducible por cada `R<n>`; sin código del sistema.
- C5: [x] Sin archivos sin trackear sospechosos; la sesión sigue abierta («Sesión actual»), su entrada de Bitácora se añade al cerrar; estado `in_progress` correcto.
- C6: [x] `requirements.md`, `design.md` y `tasks.md` presentes; EARS (DEBE, CUANDO, SI…ENTONCES, MIENTRAS); cada `R<n>` con comprobación; informes en `specs/<name>/`.
- C7: [x] `harness.json` con `protected_paths`; `.claude/settings.json` con `guard.mjs` en `PreToolUse`, `"agent": "leader"`, `git push` y `gh pr create` en `permissions.ask` y `protocol.mjs` en los cuatro eventos (`./init.sh`); `core.hooksPath` = `githooks`; sin `progress/bypass/`; el gate exige feature en commits con rutas protegidas.

## Remediación (si aplica)
No aplica: no hay `R<n>` de remediación; `audit` es `tbd` en las dos entradas de `dev_dirs` en `origin/main` y en la rama; el diff no toca `dev_commands`, `dev_dirs` ni `<d>docs/pending-vulnerabilities.md`; `./init.sh` no imprime líneas de vulnerabilidad.

## Tests de cobertura (si aplica)
No aplica: feature `harness`, sin tests nuevos ni cambios de cobertura.

## Forma de la cobertura (si aplica)
No aplica: el diff no cambia `coverage` ni la configuración de cobertura de ninguna entrada de `dev_dirs`.

## Issues sugeridos (si aplica)
Ninguno: la feature no cambia código de `frontend/` ni `backend/`.

## Cambios requeridos (si aplica)
1. **`docs/enforcement.md:47`, fila `merger` de «Permisos por agente»: tiene 12 celdas y el encabezado 11.** La celda nueva `❌ (su ruta de draft, si están en conflicto)` se añadió además del `❌` que había en la columna «Archivos de enforcement», en vez de sustituirlo (`design.md` §11.1: la columna «Archivos de enforcement» pasa a «❌ (su ruta de draft, si están en conflicto)»). Las columnas siguientes se desplazan: «`Bash` y `PowerShell`» muestra `❌` y el texto «`Bash`: solo su lista de comandos; `PowerShell`: bloqueado» queda fuera de la tabla (GFM descarta la celda sobrante), es decir, la tabla de permisos documenta mal al `merger`. Corrección (implementer, en su sitio): dejar tras la celda de rutas protegidas exactamente `` | ❌ (su ruta de draft, si están en conflicto) | ❌ | ❌ | ❌ | `Bash`: solo su lista de comandos; `PowerShell`: bloqueado | `` (11 celdas en total).
2. **Prueba de guards con agentes reales (`docs/verification.md`, punto 5; T15, parte del leader).** Exigida porque la feature cambia `.claude/hooks/guard.mjs`, `scripts/harness_common.mjs` y `agent_write_paths`; los cambios ya están activos desde `28832fb`. El leader la orquesta (cada agente, incluido el `merger`, con al menos un intento fuera de su ámbito y uno dentro, no destructivos) y la anota en `history.md`, para que el reviewer la registre en `process_reviewer.md` (una fila por intento, con su fuente) en la vuelta siguiente, antes del `APPROVED`.
