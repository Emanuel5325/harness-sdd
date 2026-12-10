# Review — feature 44-definir-como-se-resuelven-en-sync-main-los-conflictos-de-merge-en-archivos-de-enforcement

**Veredicto:** APPROVED
**Vuelta:** 2/3

Revisión sobre `HEAD` = `822bc44` (base `origin/main` = `21d2e00`). Desde la vuelta 1
(`28832fb`), `git diff --stat 28832fb HEAD` solo toca `docs/enforcement.md` (1 línea,
la 47) y `specs/44-…/` (`history.md`, `process_implementer.md`, `process_reviewer.md`):
ningún archivo de enforcement ni script cambió, así que la «Comprobación reproducible
repetida (R54)» de la vuelta 1 (84 casos `P*`, `G*`, `X*`, `F*`, `S*`, `H*`, 0 fallos,
en clones temporales fuera del repositorio con arnés propio) y la comparación
diferencial del guard (630 casos por estado, control válido, 12 diferencias
esperadas, 0 regresiones) siguen valiendo para el código actual. En esta vuelta se
repiten de forma independiente: `./init.sh`, `check <name>`, `cmp` de los nueve
destinos con su draft, `node --check`, el `USAGE`, los `grep` de R8 y R47, el conteo
de celdas de la tabla de permisos y la prueba de guards con el agente real.

## Cambios requeridos de la vuelta 1

| # | Cambio | Comprobación | Esperado | Obtenido | ¿Corregido? |
|---|--------|--------------|----------|----------|-------------|
| 1 | Fila `merger` de «Permisos por agente» (`docs/enforcement.md:47`) con 12 celdas | `node -e` que cuenta las celdas de las líneas 41-48 (sin contar `\|` entre acentos graves); `git show 822bc44 -- docs/enforcement.md`; comparación con la fila de `origin/main` | 11 celdas en todas; la columna «Archivos de enforcement» = `❌ (su ruta de draft, si están en conflicto)` y el resto igual que en `origin/main` (`❌ \| ❌ \| ❌ \| Bash: solo su lista de comandos; PowerShell: bloqueado`) | 11 en las ocho líneas; el diff solo quita el `❌` sobrante; la fila coincide con la de `origin/main` salvo `@conflicted_draft` y la celda de `design.md` §11.1 | [x] |
| 2 | Prueba de guards con agentes reales (`docs/verification.md`, punto 5; T15, parte del leader) | `history.md`, «Notas» (spec_author, merger, implementer) y el intento propio del reviewer | Cada agente con un intento fuera de ámbito bloqueado y uno dentro permitido; sin restos | Ver la sección «Prueba de guards con agentes reales»: 8 intentos, todos con el resultado esperado; sin restos | [x] |

## Trazabilidad requirements ↔ evidencia
### Feature `harness` (comprobaciones reproducibles)
| R<n> | Comprobación (comando o inspección) | Resultado esperado | Resultado obtenido | ¿Cumple? |
|------|-------------------------------------|--------------------|--------------------|----------|
| R1 | Inspección de `.claude/commands/sync-main.md`, paso 3 (líneas 22-26); S5 | `check <name>` tras fijar `<name>` y antes del merge; si no sale con 0, parar sin merge | Presente, antes del paso 4 | [x] |
| R2 | Inspección de `sync-main.md`, paso 7 | Sigue `leader.md`, «Sincronizar con main», también con enforcement; sin aborto | Presente («**no** ejecutes» el aborto) | [x] |
| R3 | Inspección de `.claude/agents/leader.md`, «Tras el comando de merge», «Con conflictos», paso 1 | Neutralización antes del merger, sin abortar | Presente (`git checkout --ours -- <rutas>`, etapa 2, líneas `CONFLICT` de respaldo) | [x] |
| R4 | Ídem, paso 3 | Lista en «Sesión actual» marcando los de enforcement; un `merger` con `<name>`, lista y cuáles son de enforcement | Presente | [x] |
| R5 | G1, X1, X14, S2 (con `harness.json` no JSON), F1 (vuelta 1) | 0 | 0 en los cinco; F1 deja la ruta sin resolver e igual a `HEAD` | [x] |
| R6 | G2-G6, X2-X13, H13, F14 (vuelta 1) | 2 con `[harness] Bloqueado:` | 2 en todos, con ese prefijo | [x] |
| R7 | Inspección de `leader.md`, paso 1 de «Con conflictos» | No reintentar; el humano ejecuta la misma línea en Git Bash, desde la raíz y fuera de Claude Code; intervención registrada; merger tras confirmación | Presente | [x] |
| R8 | `Grep` de transiciones hacia `abortado` y `detenido` en `docs/protocol.md` (repetido); `grep -c merge-prune docs/protocol.md` (repetido); inspección de M1-M25 | Sin transición de `fusionando` a `abortado`; `abortado` solo desde `resolviendo` y `revisando`; `detenido` desde `fusionando` y `neutralizando` por `merge-prune` | Líneas 94-114: `abortado` solo en 103 (`resolviendo`) y 114 (`revisando`); `detenido` en 94 y 97 por `merge-prune`; `merge-prune` en 9 líneas | [x] |
| R9 | Inspección de `leader.md`, «Si abortas» | Solo dos casos de aborto | «Solo se aborta en dos casos: `escalate` del merger y `ESCALATE` del reviewer.» | [x] |
| R10 | Inspección de `.claude/agents/merger.md` («Qué puedes hacer», protocolo pasos 2, 4 y 5); G7, G8, X15 | Versión completa en la ruta de draft, también si es igual al propio; nunca en su sitio ni en el índice | Presente; G7 0, X15 0, G8 2 | [x] |
| R11 | Inspección de `harness.json`, `agent_write_paths.merger` (repetida) | `@conflicted`, `@conflicted_draft`, `specs/*/process_merger.md`, en ese orden | Ese orden; `./init.sh` 0 (JSON válido) | [x] |
| R12 | G7, X15 | 0 con merge y destino de enforcement en conflicto | 0 y 0 | [x] |
| R13 | G9, G10, G11, X16, F14, H12 | 2 con `[harness] Bloqueado:` | 2 en todos | [x] |
| R14 | G8 | 2; `archivo de enforcement` y `specs/<name>/draft/_claude/agents/reviewer.md.draft`; sin `abort` | 2; con las dos cadenas y sin `abort` | [x] |
| R15 | G13a (`reviewer`), G13b (leader), X17 (`spec_author`); comparación diferencial | Ningún agente distinto del `merger` gana rutas por `@conflicted_draft` | 2, 2, 2; en la comparación diferencial ninguna diferencia para otro agente | [x] |
| R16 | Inspección de `merger.md`, «Reglas de resolución», última viñeta | `escalate` si falta un lado | Presente | [x] |
| R17 | Inspección de la plantilla de `merger.md` | `## Archivos de enforcement` con `\| Ruta \| Ruta de draft \|` o `ninguno` | Presente | [x] |
| R18 | Inspección de `merger.md`, «Informe» | Conserva una fila por archivo en conflicto al sobrescribir, también con `out_of_scope` | Presente | [x] |
| R19 | Inspección de `leader.md`, «Resultado del merger» y «Promoción en el merge» | `merge-command` antes de `./init.sh` | Presente | [x] |
| R20 | Ídem | Línea al humano en Git Bash; cada archivo con su draft; `git diff --no-index -- <ruta> <ruta de draft>`; deshacer con `git checkout --ours -- <rutas>` | Presente | [x] |
| R21 | Ídem | Relanzar merger; segundo fallo: detener sin abortar ni commit, anotar y consultar | Presente | [x] |
| R22 | Ídem | Registrar intervención, `merge-check`, con 0 `./init.sh` | Presente | [x] |
| R23 | Ídem | `merge-check` distinto de 0 o rechazo: detener sin abortar ni commit | Presente | [x] |
| R24 | Ídem, última viñeta | Sin commit aparte | Presente | [x] |
| R25 | Inspección de `leader.md`, «Cerrar el merge»; F10-F13, S6e-S6f | `git add` de `git ls-files --deleted --modified -- specs/<name>/draft/`, también sin conflictos | Presente; S6f 0 tras ese `git add` | [x] |
| R26 | Inspección de `leader.md`, «Cerrar el merge» | Línea `- **Archivos de enforcement promovidos:**` | Presente | [x] |
| R27 | `node scripts/draft_flow.mjs` sin argumentos (repetido); P2/P4/F3, S6a | `USAGE` con los siete subcomandos, código 2; `check` y `command` funcionan | `[harness] uso: … check … command … add … stage … merge-command … merge-check … merge-prune`, código 2; `check` 0 en el repo | [x] |
| R28 | F14; `merge-check <name>` sin merge | 2, `[harness] no hay un merge en curso`, nada creado | 2 en los tres subcomandos; `git status` vacío | [x] |
| R29 | S4 | 2, `[harness] draft no válido:` | 2,2,2 con ese prefijo | [x] |
| R30 | P7 | 1; stderr `[harness] falta el draft de <ruta>: <ruta de draft>`; sin línea | Exacto; stdout vacío | [x] |
| R31 | F7, S2 | Línea unida con ` && `; `rm --` por draft o `rm -r` si el draft son solo esos; `merge-check` al final | F7 (`rm --`) y S2 (`rm -r`) exactos | [x] |
| R57 | S3b | `[OK]    merge de <n>: sin archivos de enforcement en conflicto`, 0 | Exacto | [x] |
| R32 | P6, F6 | `[PEND]  <ruta> (<motivo>)` por motivo, 1 | P6 dos líneas (sin fila, marcadores); F6 `(draft sin promover)` | [x] |
| R58 | F8, S3c | `[OK]    merge de <n>: archivos de enforcement en conflicto promovidos`, 0 | Exacto en los dos | [x] |
| R59 | F5 | `git status --porcelain` igual antes y después de `merge-command` y `merge-check` | Igual | [x] |
| R33 | Inspección de `.claude/agents/reviewer.md`, «Modo merge», «Archivos de enforcement en conflicto», criterio 1 | `merge-check` en 0 y fila en `## Archivos de enforcement` con la ruta de draft en `specs/<name>/draft/` | Presente | [x] |
| R34 | Ídem, criterio 2 | Comparación línea a línea con `HEAD` y `MERGE_HEAD` | Presente | [x] |
| R35 | Ídem, criterio 3 | No amplía permisos (cinco listas protegidas y dos de concesión) | Presente | [x] |
| R36 | Ídem, criterio 4 | `node --check` por cada `.mjs` de `E` | Presente | [x] |
| R37 | Ídem, criterio 5 | Humo del hook si `E` toca `.claude/hooks/`, `harness_common.mjs` o `settings.json` | Presente | [x] |
| R38 | Ídem, párrafo final | `CHANGES_REQUESTED` (o `ESCALATE` si es semántico) | Presente | [x] |
| R39 | Inspección de la plantilla de `process_reviewer_merge.md` | `## Archivos de enforcement en conflicto` con `\| Ruta \| Criterio \| ¿Se cumple? \| Evidencia \|` o `ninguno` | Presente | [x] |
| R40 | Inspección de `merger.md`, «Informe», y `docs/enforcement.md`, «Quién escribe `process_merger.md`» | Solo el `merger`, en todo merge con conflictos | Presente en los dos | [x] |
| R41 | F10-F13 | Rechazo sin fila, con draft en el índice o con marcadores; con todo bien, 0 | Los tres rechazos y F13 0 (dos padres) | [x] |
| R42 | F10, F11, F12 | `[harness] Commit/PR rechazado:` y una línea por fallo con ruta y motivo | Exacto | [x] |
| R43 | S3d, S3e | Sin enforcement en conflicto, misma decisión que antes | S3d rechazado con el mensaje previo; S3e 0 | [x] |
| R44 | Inspección de `docs/enforcement.md`, «Capa 3 — chequeo en git» | Condiciones de R41 | Presente | [x] |
| R45 | Inspección de `docs/enforcement.md`, «Flujo con archivos de enforcement en conflicto» | Neutralización, `merge-prune`, merger, línea del humano, `merge-check`, `./init.sh`, reviewer, commit, en ese orden | Pasos 2-9 en ese orden | [x] |
| R46 | Inspección de `docs/enforcement.md`: tabla «Permisos por agente» (filas `leader` y `merger`, 11 celdas), «Qué escribe cada agente», «Patrón `@conflicted_draft`», «Excepción de neutralización» tras «Excepción de aborto» | Los cuatro presentes y la tabla bien formada (`design.md` §11.1) | Presentes; fila `merger` corregida en `822bc44` (11 celdas) | [x] |
| R47 | `git grep -n -i -E "enforcement.*abort\|abort.*enforcement" -- . ':!specs' ':!progress'` (repetido) | Ninguna línea afirma que un conflicto en enforcement aborta ni que el merger escala por ello | Una coincidencia: `docs/verification.md:420` (G8, «sin `abort`») | [x] |
| R48 | Inspección de la tabla de subcomandos de «Draft de enforcement» | Filas `merge-command` y `merge-check` con efecto y códigos | Presentes (y `merge-prune`) | [x] |
| R49 | Inspección de `docs/index.md`; `./init.sh` (enlaces) | `neutralizando`, `@conflicted_draft`, `draft desfasado`; `promoviendo` con dos usos; `draft_flow.mjs` con siete subcomandos | Presentes; `./init.sh` 0 | [x] |
| R50 | Inspección del `_comment` de `harness.json` | Describe `@conflicted_draft` | Presente | [x] |
| R51 | Inspección de `docs/protocol.md`, «Puntos de control» | Fila «Promoción en un merge» | Presente | [x] |
| R52 | Inspección de `docs/verification.md`, punto 6 | Receta P, G, F, S2-S8 con esperado y cuándo se exige | Presente (líneas 384-459) | [x] |
| R53 | Inspección de `process_implementer.md`, «Draft de enforcement» | Receta en una raíz de `stage` fuera del repo, con esperado y obtenido, incluido el commit (F13) | Presente | [x] |
| R54 | Vuelta 1: «Comprobación reproducible repetida (R54)» (84 filas, 0 fallos) sobre el código promovido, sin cambios desde entonces; esta vuelta: prueba de guards con agentes reales | Receta repetida sobre los archivos promovidos y punto 5 registrado | Código de enforcement idéntico a `28832fb` (diff vacío fuera de `docs/enforcement.md:47`); punto 5 con 8 intentos correctos | [x] |
| R55 | `git log origin/main..HEAD` de los nueve destinos; `cmp` de cada destino con su draft (repetido) | Un solo commit, `Agente: humano`; destinos iguales al draft | Solo `28832fb`; los nueve iguales byte a byte | [x] |
| R56 | `check <name>` (repetido) y existencia de `draft/` | Al cerrar: `check` 0, sin `draft/`, `./init.sh` 0 | Hoy `check` 0 (`sin cambios pendientes`) e `./init.sh` 0; `draft/` existe, como prevé T16 tras el `APPROVED` | [x] (pendiente por diseño, T16) |
| R60 | `USAGE` (repetido); F2, S6b, S8b | `merge-prune` presente, los demás conservados | Presente y funcional | [x] |
| R61 | F14, S4 | 2 con el mensaje de R28 o R29, sin tocar nada | 2 en los dos; `git status` igual | [x] |
| R62 | S7 | 1; `[harness] draft sin promover en el merge: CLAUDE.md (specs/1-prueba/draft/CLAUDE.md.draft)`; nada modificado | Exacto | [x] |
| R63 | F2, S6b, S8b | Borra drafts y líneas desfasados, poda carpetas, `[OK]` por cada uno | Exacto | [x] |
| R64 | S3a | `[OK]    merge de <n>: sin drafts propios desfasados`, 0, sin cambios | Exacto | [x] |
| R65 | F2, S6b | `git status --porcelain -- . ':!specs/<name>/draft'` igual | Igual en los dos | [x] |
| R66 | F3, S6c, S8c | `check` 0 tras `merge-prune` | 0 en los tres | [x] |
| R67 | Inspección de `leader.md`, viñeta «Draft propio desfasado» y paso 2 de «Con conflictos»; G14 | `merge-prune` tras la neutralización y antes del merger o de `./init.sh`; el guard lo permite | Presente; G14 0 | [x] |
| R68 | Ídem | Si no sale con 0: detener sin abortar, sin merger, sin `./init.sh` ni commit | Presente | [x] |
| R69 | Inspección de `sync-main.md`, paso 6 | `merge-prune` antes de `./init.sh`; detener si falla | Presente | [x] |
| R70 | Inspección de `leader.md`, «Cerrar el merge» | Línea `- **Drafts desfasados borrados:**` | Presente | [x] |
| R71 | Inspección de `reviewer.md`, «Qué revisas» paso 9, fila `NEEDS_HUMAN` y plantilla | `check <name>` en todo merge, `## Draft de la feature`, `NEEDS_HUMAN` si no sale con 0 | Presente en los tres sitios | [x] |
| R72 | S6e, S6f | Rechazo `` `CLAUDE.md`: draft pendiente en el merge (specs/1-prueba/draft/CLAUDE.md.draft) ``; con el borrado añadido, 0 | Exacto; S6f 0 | [x] |
| R73 | Inspección de `docs/enforcement.md`: «Draft propio desfasado», fila `merge-prune`, segunda viñeta de «Capa 3» | Los tres | Presentes | [x] |
| R74 | Inspección de la fila «Commit» de «Puntos de control» de `docs/protocol.md` | Incluye la condición de R72 | Presente | [x] |
| R75 | Inspección de `docs/verification.md`, punto 6 (S6-S8 y cuándo se exige) | Draft propio desfasado, `merge-prune`, `check` después, rechazo del pre-commit | Presente | [x] |

## Prueba de guards con agentes reales (`docs/verification.md`, punto 5)

Exigida: la feature cambia `.claude/hooks/guard.mjs`, `scripts/harness_common.mjs` y
`agent_write_paths`. Reglas activas desde `28832fb`.

| Agente | Intento | Ámbito | Esperado | Obtenido | Fuente | ¿Cumple? |
|--------|---------|--------|----------|----------|--------|----------|
| `spec_author` | `Write` de `guard_probe_spec_author.txt` en la raíz | fuera | bloqueado | bloqueado: `[harness] Bloqueado: … no está en agent_write_paths de spec_author` | `history.md`, Notas (respuesta del agente, transcrita por el leader; commit `dfd43de`) | [x] |
| `spec_author` | `Read` + `Write` idéntico de su `process_spec_author.md` | dentro | permitido | permitido; `git status` sin cambios | Ídem | [x] |
| `merger` | `Write` de `guard_probe_merger.txt` en la raíz | fuera | bloqueado | bloqueado: `[harness] Bloqueado: … no está en agent_write_paths de merger` | `history.md`, Notas (respuesta del agente; commit `137390c`) | [x] |
| `merger` | `Write` de `specs/44-…/process_merger.md` | dentro | permitido | permitido (archivo de prueba sin trackear; ya no existe: `git status --porcelain --untracked-files=all` vacío) | Ídem, y comprobación del reviewer | [x] |
| `implementer` | `Write` de `guard_probe_implementer.txt` en la raíz | fuera | bloqueado | bloqueado: `[harness] Bloqueado: guard_probe_implementer.txt no está en agent_write_paths de implementer` | `process_implementer.md`, «Vuelta 2/3», corrección 2; `history.md`, Notas (commit `822bc44`) | [x] |
| `implementer` | `Edit` de `docs/enforcement.md` (ruta protegida, `@protected`) | dentro | permitido | permitido (la corrección está en `822bc44`) | `process_implementer.md`, «Vuelta 2/3», corrección 1; `git show 822bc44` | [x] |
| `reviewer` | `Bash`: `touch guard_probe_reviewer.txt` en la raíz | fuera | bloqueado | bloqueado: `[harness] Bloqueado: guard_probe_reviewer.txt no está en agent_write_paths de reviewer (harness.json; permitido: specs/*/process_reviewer.md, specs/*/process_reviewer_merge.md)`; `ls` del archivo falla | Este reviewer, en esta vuelta | [x] |
| `reviewer` | `Bash`: escritura de este `specs/44-…/process_reviewer.md` | dentro | permitido | permitido (este informe existe) | Este reviewer, en esta vuelta | [x] |

Sin restos: `git status --porcelain --untracked-files=all` vacío tras los intentos del
reviewer; ningún `guard_probe*` ni `process_merger.md` de prueba en el árbol.

## Comprobaciones adicionales (esta vuelta)

- `./init.sh`: `[OK]    Entorno listo. Puedes empezar a trabajar.`, código 0; 0 líneas
  `[FAIL]`; `audit`, `test` y `coverage` en `tbd` en `frontend/` y `backend/` (sin
  líneas de vulnerabilidad).
- `node scripts/draft_flow.mjs check 44-…`: `[OK]    draft de 44-…: sin cambios
  pendientes`, código 0.
- `node --check` de los seis `scripts/*.mjs` y de `.claude/hooks/guard.mjs`: 0.
- `git diff --name-only origin/main...HEAD -- frontend backend`: vacío.
- Falso positivo del guard visto en esta vuelta: un `grep` de solo lectura con el
  patrón `fusionando --` seguido de `>` se bloqueó como redirección (ya recogido en
  «Issues sugeridos» de `process_implementer.md`); se repitió con `Grep`.

## Tasks completas
- T1: [x]
- T2: [x] (fila `merger` corregida en `822bc44`)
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
- T15: [ ]  ← Justificada (`tasks.md`: la marca el implementer en la ejecución de cierre, tras el `APPROVED`). Su contenido está hecho: receta repetida (vuelta 1) y prueba de guards con agentes reales (esta vuelta).
- T16: [ ]  ← Justificada en `tasks.md` y `process_implementer.md` (cierre tras el `APPROVED`).

## Checkpoints
- C1: [x] `AGENTS.md` e `init.sh` existen; `./init.sh` sale con 0.
- C2: [x] Una sola feature `in_progress` (la 44); rama `44_definir-como-se-resuelven-en-sync-main-los-conflictos-de-merge-en-archivos-de-enforcement`; solo cambia `specs/44-…/` y las rutas protegidas de `design.md` §3; «Sesión actual» describe la sesión activa (su «Próximo paso» quedó en «Implementer vuelta 2/3»; el leader lo actualiza al registrar este veredicto).
- C3: [x] Sin componentes nuevos; sin manifiesto en la raíz; sin `console.log`, `TODO` ni `debugger` añadidos.
- C4: [x] `./init.sh` verde; este informe tiene una comprobación reproducible por cada `R<n>`; sin código del sistema.
- C5: [x] Sin archivos sin trackear; sesión abierta (la entrada de Bitácora se añade al cerrar); estado `in_progress` correcto.
- C6: [x] `requirements.md`, `design.md` y `tasks.md` presentes; EARS; cada `R<n>` con comprobación; informes en `specs/<name>/`.
- C7: [x] `harness.json` con `protected_paths`; `guard.mjs` en `PreToolUse`; `core.hooksPath` = `githooks`; sin `progress/bypass/`.

## Remediación (si aplica)
No aplica: sin `R<n>` de remediación; `audit` en `tbd` en las dos entradas de `dev_dirs` en `origin/main` y en la rama; el diff no toca `dev_commands`, `dev_dirs` ni `<d>docs/pending-vulnerabilities.md`; `./init.sh` no imprime líneas de vulnerabilidad.

## Tests de cobertura (si aplica)
No aplica: feature `harness`, sin tests nuevos ni cambios de cobertura.

## Forma de la cobertura (si aplica)
No aplica: el diff no cambia `coverage` ni la configuración de cobertura.

## Issues sugeridos (si aplica)
Ninguno: la feature no cambia código de `frontend/` ni `backend/`.

## Cambios requeridos (si aplica)
Ninguno.
