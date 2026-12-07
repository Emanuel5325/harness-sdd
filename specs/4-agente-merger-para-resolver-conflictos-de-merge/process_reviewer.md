# Review — feature 4-agente-merger-para-resolver-conflictos-de-merge

**Veredicto:** APPROVED

Ronda 2. Ámbito harness: la evidencia son comprobaciones reproducibles, no tests
permanentes (`docs/verification.md`, "Verificación del harness"). Cambios sin
commitear sobre `97a18c0`. Spec en revisión 4, aprobada por el humano
(`history.md`, «Sesión actual» > «Notas»).

## Qué cambió desde la ronda 1

- Spec, revisión 4: nota de «Metacaracteres», R61 y R63 (llaves); glosario
  «Informe del merge en curso»; R14, R28, R29, R33, R41 y R49; R85 nuevo; `design.md`
  §2 (con `docs/conventions.md`), §5.6, A25-A28, §8.1 G15/G18/G19 y §8.3; T20-T22.
- Implementación: solo `.claude/agents/leader.md` (subsección «Informes del merge en
  curso», «Resultado de `./init.sh`», «Cerrar el merge», «Si abortas») y
  `.claude/agents/reviewer.md` («Modo merge», paso 1 y título de la plantilla).
- Ningún archivo de código cambió desde la ronda 1: `guard.mjs`, `harness_common.mjs`,
  `harness_gate.mjs`, `init.mjs`, `harness.json` y `githooks/*` tienen fecha de
  modificación entre 16:55 y 16:58, antes de la ronda 1 (17:20). `merger.md`,
  `sync-main.md`, `implementer.md` y los `docs/` tampoco cambiaron.

## Cambios pedidos en la ronda 1

| # | Cambio pedido | Estado | Evidencia |
|---|---------------|--------|-----------|
| 1 | El spec recoge el bloqueo de `{` salvo `@{`/`^{` (R61, nota, R63, §8.1) | **Resuelto** | `requirements.md` líneas 320-337: la nota define como metacaracter toda `{` que no siga a `@`/`^`; R61 lo repite; R63 pone de ejemplo `git diff {--output=x,HEAD}` y `git diff {a,b}`. `design.md` §8.1 G15, G18 y G19 tienen los casos nuevos. `MERGER_BRACE` sin cambios: el código cumple R61 tal como está escrito ahora |
| 2 | Solo cuentan los informes del merge en curso (R28, R29, R33, R41, R49) | **Resuelto** | Glosario (`requirements.md` líneas 77-87) y `design.md` §5.6. `leader.md` líneas 155-162 (definición), 199-203 (R28), 237-254 (R49, R33), 262-269 (R41, comprobado antes de abortar); `reviewer.md` líneas 97-103 (R29). Ninguna de esas secciones dice «si existe» |
| 2b | Recomendado: aborto bloqueado por el hook; `docs/conventions.md` en §2 | **Resuelto** | R85 y `leader.md` líneas 271-276; `design.md` línea 127 |
| 3 | Marcar T15 y copiar la tabla de la prueba | **Resuelto** | `tasks.md` T15 `[x]`; tabla en `process_implementer.md`, «Prueba de guards con agentes reales». El borrado de `process_merger.md` queda para el humano (ver C5) |

## Cómo se verificó en esta ronda

Todo lanzado por mí, en repos temporales (scripts en el scratchpad, fuera del repo):

| Script | Total | Fallos | Qué cubre |
|--------|-------|--------|-----------|
| `verify_braces.mjs` (del implementer, leído antes de lanzarlo) | 8 | 0 | T20: G15, G18, G19 de la revisión 4 |
| `verify_rev4.mjs` (del implementer, leído antes de lanzarlo) | 25 | 0 | T21, T22: inspección de §8.3 y el criterio de §5.6 en un merge real (vacío, `??`, ` M`, `M `, `A `) |
| `verify_guard.mjs` | 129 | 0 | G1-G24, humo del hook, `LIM` |
| `verify_gate.mjs` | 30 | 0 | M1-M16 |
| `verify_diff_init.mjs` | 7 | 0 | diferencial del implementer, T9 |
| `verify_inspect.mjs` | 68 | 0 | §8.3 |
| `rev_check.mjs` (mío, de la ronda 1) | 10954 + 90 + 10 + 10 | 0 regresiones | Diferencial con merge en curso: 10954 casos, 6706 bloqueados por la anterior, controles válidos, 0 errores, **0 regresiones**. Evasión: 89/90 bloqueados; pasa `git diff @{--output=out.txt,HEAD}`, no explotable (expande a `@--output=...`). Permitidos: 0 bloqueos indebidos. Archivo: la única discrepancia es `docs/A.md` en Windows (mismo archivo que el conflictivo) |
| `rev_gate.mjs` (mío, de la ronda 1) | 4 | 0 | G-a a G-d: pre-commit y pre-merge-commit reales |
| `rev2_braces.mjs` (mío, nuevo) | 10 | 0 | llaves fuera del corpus del implementer (abajo) |

Llaves, casos propios (`rev2_braces.mjs`, merge en curso con conflicto en `docs/a.md`):

| Agente | Comando Bash | Esperado | Obtenido |
|--------|--------------|----------|----------|
| merger | `git log @{u}` | 0 (R61) | 0 |
| merger | `git show HEAD^{/base}` | 0 (R61) | 0 |
| merger | `git log main@{0}..HEAD` | 0 (R61) | 0 |
| merger | `git diff a{b` | 2 (R63) | 2 |
| merger | `git log HEAD@{1}{,x}` (la segunda `{` sigue a `}`) | 2 (R63) | 2 |
| merger | `git show "{a,b}"` (entre comillas) | 2 (la nota cuenta también entre comillas) | 2 |
| merger | `git diff -- {docs/a.md,x}` | 2 (R63) | 2 |
| merger | `git add docs/a.md` (control) | 0 (R62) | 0 |
| implementer | `git diff {a,b}` | 0 (R26: no cambia para otros agentes) | 0 |
| reviewer | `git log {a,b}` | 0 (R26) | 0 |

Además:
- `./init.sh`: código 0, `[OK]    Entorno listo. Puedes empezar a trabajar.`
- `git diff --check` y `git diff --cached --check`: código 0.
- `git ls-files -s githooks/`: `100755` en `pre-commit` y `pre-merge-commit`.
- `ls guard_probe*` en la raíz: no existe ninguno.
- Lectura de la revisión 4 del spec y de las secciones nuevas de `leader.md` y `reviewer.md`.

## Trazabilidad requirements ↔ evidencia

Inspección = lectura del archivo con lo esperado. G/M = casos del implementer
(`process_implementer.md`), repetidos con 0 fallos. RC = `rev_check.mjs`, RG =
`rev_gate.mjs`, RB = `rev2_braces.mjs`, V4 = `verify_rev4.mjs`, VB = `verify_braces.mjs`.

- R1: [x] Inspección: frontmatter de `merger.md` (`name: merger`, description, `tools: Read, Edit, Write, Glob, Grep, Bash`, sin `Agent`).
- R2: [x] Inspección: `merger.md` «Pre-condiciones» y «Respuesta final» (`resolved`/`escalate`/`out_of_scope`).
- R3: [x] Inspección: `merger.md` «Reglas de resolución», «No añades comportamiento».
- R4: [x] Inspección: `merger.md` «Informe».
- R5: [x] Inspección: `merger.md` «Qué puedes hacer».
- R6, R7, R67, R68: [x] Inspección: `merger.md` «Reglas de resolución».
- R8: [x] Inspección: `sync-main.md` con `description` y sin `argument-hint`.
- R9, R10, R11, R13, R59: [x] Inspección: pasos 1-6 de `sync-main.md`.
- R12: [x] Inspección: «Prohibiciones» de `sync-main.md` y «Prohibido» de `leader.md`.
- R14: [x] Inspección: `leader.md` «Sincronizar con main» remite a `/sync-main`, lista al `merger` y describe el flujo, incluida R85 en «Si abortas»; V4 (caso R14).
- R15, R27, R31, R32, R36-R40, R60, R71, R72, R79, R81, R84: [x] Inspección: `leader.md` «Sincronizar con main» (sin cambios de comportamiento en esta ronda).
- R28: [x] Inspección: `leader.md` líneas 199-203 (referencia a `process_implementer_merge.md` solo si `git status --porcelain` imprime algo); V4.
- R29: [x] Inspección: `reviewer.md` «Qué revisas», paso 1 (líneas 97-103): solo los informes del merge en curso; V4.
- R30, R65, R66, R69, R70: [x] Inspección: `reviewer.md` «Modo merge» (veredictos, plantilla, harness, citas, sin conflictos ⇒ implementer).
- R33: [x] Inspección: `leader.md` líneas 249-254 («los que lista uno de un merge anterior no se añaden»); V4 (caso R33).
- R41: [x] Inspección: `leader.md` líneas 262-269 (comprobación en el paso 1, antes del aborto del paso 2); V4 (caso R41).
- R49: [x] Inspección: `leader.md` líneas 237-248 (links a `process_merger.md` y `process_implementer_merge.md` solo si son informes del merge en curso); V4.
- R16: [x] G1, G17; RC.
- R17: [x] G4, G5; RC.
- R18: [x] G7, G23; RC.
- R19: [x] G8; prueba real T15.
- R20: [x] G9.
- R21: [x] G10.
- R22, R23, R80: [x] Inspección de `harness.json`; G6, G24, caso R23; T15 (escritura de este archivo).
- R24: [x] G11, G24; RC; T15.
- R25: [x] G12, G14.
- R26: [x] RC: diferencial repetido en esta ronda, 10954 casos, 0 regresiones; RB (llaves de `implementer` y `reviewer` siguen permitidas).
- R34: [x] Inspección: `sync-main.md` y `leader.md` «Prohibido».
- R35: [x] Inspección: `.claude/settings.json` sin cambios (`git status` no lo lista), `permissions.ask` con las tres entradas de `git push`.
- R42, R44, R45: [x] M1-M6, M15, M16; RG.
- R43: [x] Retirado (revisión 2); anotado en T18.
- R46: [x] M7.
- R47: [x] M8.
- R48: [x] M9, M10.
- R50: [x] Inspección del diff de `docs/enforcement.md` (incluida la línea 244: llaves fuera de `@{...}`/`^{...}`).
- R51: [x] Inspección: `docs/specs.md` y tabla de informes de `README.md`.
- R52: [x] Inspección: `AGENTS.md`, `CLAUDE.md`, `README.md`, `docs/architecture.md`.
- R53: [x] Inspección: `AGENTS.md` y C2 de `CHECKPOINTS.md`.
- R54: [x] Inspección de `BASE_FILES`; T9 (3 × `[FAIL]  Falta archivo base`).
- R55: [x] G1-G24 y VB en `process_implementer.md` (repetidos), más RC y RB de este informe.
- R56: [x] M1-M16 en `process_implementer.md` (repetidos), más RG.
- R57: [x] Inspección: `docs/verification.md` punto 5 incluye `merger`; tabla T15 en los dos informes.
- R58: [x] `./init.sh` código 0 (ejecutado por mí).
- R61: [x] G15, VB (`HEAD@{1}`, `HEAD^{tree}` ⇒ 0), RB (`@{u}`, `HEAD^{/base}`, `main@{0}..HEAD` ⇒ 0); RC (10 permitidos, 0 bloqueos indebidos). Con la nota revisada, `git diff {a,b}` ya no es un caso que R61 obligue a permitir.
- R62: [x] G16, G17; RB (control); RC.
- R63: [x] G2, G13, G18, G19, VB (5 expansiones de llaves y `git add {…}` ⇒ 2), RB (4 casos más ⇒ 2); RC (89/90; el que pasa no se puede explotar).
- R64: [x] G3, G20.
- R73, R74: [x] M12, M13; RG G-d.
- R75: [x] M11.
- R76: [x] Inspección: `docs/architecture.md`, fila «Enforcement».
- R77: [x] `git ls-files -s githooks/` ⇒ `100755` los dos.
- R78: [x] Inspección: `merger.md` «Relanzamientos».
- R82: [x] Inspección: `implementer.md` «Modo merge».
- R83: [x] Inspección de `ENFORCEMENT_PATHS`; G23; RC.
- R85: [x] Inspección: `leader.md` líneas 271-276 (no reintentar con otra forma ni herramienta, el humano aborta en su terminal, Bitácora solo tras su confirmación); V4 (4 literales). El caso `LIM` del humo (con marcadores en `harness_common.mjs` el hook bloquea el aborto del leader) confirma que la situación es real.

## Tasks completas
- T1-T22: [x] (todas marcadas en `tasks.md`; T15 con la tabla copiada en `process_implementer.md`).

## Revisión por archivo (arquitectura, convenciones, evidencia)

- `.claude/agents/leader.md`: la subsección nueva «Informes del merge en curso» y los
  cambios de «Resultado de `./init.sh`», «Cerrar el merge» y «Si abortas» siguen
  `design.md` §5.3 y §5.6; los comandos van entre acentos graves. Evidencia: V4 e inspección.
- `.claude/agents/reviewer.md`: paso 1 de «Qué revisas» y título de la plantilla
  («si es un informe del merge en curso»), según §5.4 y §5.6. Evidencia: V4 e inspección.
- Resto de archivos: sin cambios desde la ronda 1. La revisión de la ronda 1 sigue
  valiendo y los scripts se repitieron con 0 fallos.

## Checkpoints
- C1: [x] Archivos base y los 4 docs; cada `specs/<name>/` con `feature.json` e `history.md`; `./init.sh` sale con 0.
- C2: [x] Una sola feature `in_progress`; las `done` tienen evidencia; la «Sesión actual» describe la sesión activa; los cambios solo tocan `specs/4-.../` y las rutas protegidas que pide el spec.
- C3: [x] Componentes previstos; no hay `requirements.txt`; no hay prints de depuración ni TODOs sin contexto.
- C4: [x] `./init.sh` verde; cada `R<n>` tiene una comprobación reproducible en este informe.
- C5: [ ] No bloquea la aprobación porque se completa después de ella:
  `specs/4-.../process_merger.md` (resto de la prueba T15, 33 bytes) sigue sin trackear
  y lo borra el humano antes del commit (lo indicó el leader). La entrada de la
  Bitácora de la sesión se añade al cerrar (`implementer.md`, paso 8, tras `APPROVED`).
  No hay `guard_probe*` ni otros temporales.
- C6: [x] Están los 3 archivos; EARS correcto; T1-T22 en `[x]`; cada `R<n>` cubierto; los informes están en `specs/<name>/process_<agente>.md`.
- C7: [x] `harness.json` presente; `settings.json` con el guard, `"agent": "leader"` y `git push` en `ask`; `core.hooksPath=githooks`; no existe `progress/bypass/`; el gate cubre las rutas protegidas.

## Cambios requeridos
Ninguno para aprobar. Antes del commit de cierre (no son cambios de código):
1. El humano borra `specs/4-agente-merger-para-resolver-conflictos-de-merge/process_merger.md`; después `git status` no debe listarlo.
2. El implementer cierra la sesión (`done`, entrada en la Bitácora, «Sesión actual» en plantilla) sin `git reset` (los modos `100755` de `githooks/` ya están en el índice).

Fuera de esta feature sigue en pie la recomendación de la ronda 1: anclar
`APPROVED = /Veredicto:\**\s*APPROVED/` (`scripts/harness_gate.mjs:15`) para que no
acepte la línea de plantilla con todas las opciones.
