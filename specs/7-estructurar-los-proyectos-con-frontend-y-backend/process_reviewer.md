# Review — feature 7-estructurar-los-proyectos-con-frontend-y-backend

**Veredicto:** APPROVED

Revisión del 2026-12-07 sobre el árbol sin commitear encima de `b928e2f` (spec
aprobado), en la rama `7_estructurar-los-proyectos-con-frontend-y-backend`
(`origin/main` en `2ebb8c7`). Ámbito **harness** (decisión del humano en
`history.md`): según `docs/verification.md` («Dos ámbitos» y «Verificación del
harness»), la evidencia de cada requirement es una comprobación reproducible, no
un test. R5, R6 y R7 están retirados por D2 (y con ellos V4 y V5) y no se
verifican. Notación: `{d}` es cada entrada de `dev_dirs` (`frontend/`, `backend/`).

## Cómo se verificó (independiente del implementer)

No reutilicé `verify7.mjs` del implementer. Escribí mis propios scripts, fuera
del repo y sin versionar, en
`C:\Users\rogar\AppData\Local\Temp\claude\s\218311871123\scratchpad\rev7\`:

| Script | Qué hace | Resultado |
|--------|----------|-----------|
| `verify.mjs REPO TMP` | Copias del árbol de trabajo sin `.git` (`fs.cpSync` con filtro por nombre exacto `.git`) y `node scripts/init.mjs` con `cwd` en la copia: V0, V6, V7 (y harness.json no JSON), V20-V24; además V9, V14 y V25 sobre el repo. Borra las copias al terminar | Todo lo esperado (detalle en la tabla) |
| `hook.mjs REPO .claude/settings.json frontend/docs/x.md specs/7-…/history.md` | V27: `command` real de `PreToolUse` con `sh -c`, `CLAUDE_PROJECT_DIR` y payload por stdin, agente `leader`, para `Edit`, `Write`, `Bash` y `PowerShell` | Bloquea 2 / permite 0 en las cuatro herramientas |

El resto (V1-V3, V8, V10-V13, V15-V19, V26, V28) con `git`, `grep` e inspección
directa en el worktree. Entorno: Windows 11, git 2.51.1, Node v26.14.0. Tras las
comprobaciones, `git status --porcelain --untracked-files=all` es el mismo que al
empezar (sin `frontend/docs/x.md` ni `progress/bypass/`).

## Comprobaciones V0-V28 (repetición independiente, R56)

| V | Comando o inspección | Esperado | Obtenido |
|---|----------------------|----------|----------|
| V0 | Copia sin cambios: `node scripts/init.mjs` | Código 0 | [x] Código 0, `Entorno listo`; único `[WARN]`: «No es un repositorio git» |
| V1 | `git ls-files frontend backend` | Los 8 documentos | [x] con condición: hoy sin salida porque los 8 están sin trackear (el leader hace `git add`). `git ls-files --cached --others --exclude-standard frontend backend` lista exactamente los 8 (`{backend,frontend}/docs/{architecture,configuration,conventions,installation}.md`) y ninguno está ignorado |
| V2 | `README.md:40-58` («Adoptarlo en un proyecto») | Regla de R2 | [x] `README.md:56-58`: «Los directorios `src/` y `tests/` de la raíz no se usan: si el proyecto los tiene, su contenido pasa a la entrada de `dev_dirs` que corresponda y se eliminan.» |
| V3 | Inspección de `docs/structure.md` | R3, R4, R8, R24, R25, R27 | [x] `:34-35` (R3), `:37-39` (R4, regla documental), `:41-50` sección «Tests» con `Decisión pendiente`, el momento y el registro en la sección «Tests» de `{d}docs/conventions.md` (R8), `:80-81` (R24), `:83-104` organización kebab-case y plantilla con las 5 secciones (R25), `:75-78` (R27) |
| V6 | Copia con `dev_dirs: "x"` | `[FAIL]` de `dev_dirs`; 0 `Falta documento obligatorio` | [x] Código 1; `[FAIL]  harness.json: dev_dirs inválido: no es un array`; 0 líneas |
| V7 | Copia sin la clave `dev_dirs` | `[WARN]`; 0 `Falta documento obligatorio` | [x] Código 0; `[WARN]  harness.json no define dev_dirs…`; 0 líneas. Extra: `harness.json` no JSON, código 1 y 0 líneas |
| V8 | Inspección de `docs/verification.md`, `docs/conventions.md`, `docs/specs.md` | Textos de `design.md` §7 | [x] `verification.md:31-32` (R9) y `:55-57` (R45); `conventions.md` sin la fila `Tests` en «Nombres» y sin reglas de tests del harness (R10), sección «Tests» `:35-39` con las dos remisiones (R11); `specs.md:91`, `:234-240`, `:263-266` con `GET /notes/recent` y rutas `backend/` (R12) y `:274-275` «Cada test del sistema (dentro de una entrada de `dev_dirs`)» (R13) |
| V9 | `verify.mjs`: título exacto, secciones `##` en orden, `TBD` en cada cuerpo, tabla de R17, frase y marca de R16, remisión de R21 | 8 correctos | [x] 8 `OK` |
| V10 | `docs/installation.md`; `grep -c TBD docs/installation.md` | Tabla de R18, pasos de R19, `0` | [x] Tabla `:5-11` con las 5 herramientas y columnas exactas; `:15-22` cuatro pasos; `grep -c` imprime `0` |
| V11 | `README.md`: «Requisitos de instalación», «Para empezar», «Adoptarlo», «Estructura» | R22, R32-R34 | [x] `:26-28` tres enlaces sin lista (R22); `:33` comentario sin «tests» (R34); `:43-52` pasos 1 y 3 (R33); `:93-100` árbol con `frontend/`, `backend/` y los docs nuevos (R32) |
| V12 | `docs/knowledge/index.md`; `git ls-files --cached --others --exclude-standard -- '*docs/knowledge/index.md'` | Contenido de R23; un solo índice | [x] Propósito `:3-6` (agentes y humanos, antes de inventar), remisión `:8`, tabla `## Módulos` `:15-19` con filas `transversal`, `frontend/`, `backend/`; el listado imprime solo `docs/knowledge/index.md` |
| V13 | `design.md` §4 | Alternativas, criterios y decisión | [x] A/B/C, 5 criterios, decisión D1 = B y tabla de índice D10 |
| V14 | `verify.mjs`: `isProtected` con `loadProtectedPaths(REPO)` | `true` los 11 | [x] 11 `true` |
| V15 | `git diff --name-only origin/main...HEAD`; `git status --porcelain --untracked-files=all` filtrado por los archivos de R29 | Ninguno | [x] Rama: solo `specs/7-…/` (6 archivos); árbol: ninguna coincidencia con `harness.json`, `.claude/settings.json`, `guard.mjs`, `harness_common.mjs`, `harness_gate.mjs`, `githooks/`, `.github/`, `init.sh` |
| V16 | Inspección de `AGENTS.md` | R30, R31 | [x] Filas `:35-38` con «Cuándo leerlo» (R30); `:69-71` regla de consulta (R31) |
| V17 | `grep -n` en `.claude/agents/` | R35-R40 | [x] Paso 1: `spec_author.md:25`, `implementer.md:22`, `reviewer.md:17` (R35); regla de consulta: `spec_author.md:49`, `implementer.md:96`, `reviewer.md:209` (R36); `reviewer.md:43-44` (R37); `merger.md:58` y `:77` (R38); `leader.md:114-115` (R39); `implementer.md:37` `ls` y `git status` sobre la ruta genérica (R40) |
| V18 | Inspección de `docs/architecture.md` y `CHECKPOINTS.md` | R41-R44 | [x] `architecture.md:13` fila «Estructura de proyectos» (R41), `:23-26` principio 1 (R42); `CHECKPOINTS.md:10` C1 (R43), `:33-34` C3 con el texto exacto de R44 |
| V19 | Los dos `git grep` de §12 con `--untracked`, más uno amplio `(src\|tests)/\|src\.` | Solo la regla de R2/R4, ejemplos `backend/` o rutas internas | [x] Patrón 1: `README.md:56`, `docs/structure.md:37`, `{frontend,backend}/docs/conventions.md:15` (regla). Patrón 2: sin coincidencias. Amplio: además `docs/specs.md:263-266` (`backend/src/…`, `backend/tests/…`, ejemplo) |
| V20 | Copia sin cada documento nuevo de la raíz | `Falta archivo base`, código 1 | [x] Los tres: código 1 y `[FAIL]  Falta archivo base: docs/installation.md` / `docs/structure.md` / `docs/knowledge/index.md` |
| V21 | Copia sin `frontend/docs/configuration.md` | `Falta documento obligatorio`, código 1 | [x] Código 1; exactamente esa línea |
| V22 | Copia sin `backend/` | 4 líneas, código 1 | [x] Código 1; `backend/ (no existe todavía)` y 4 `Falta documento obligatorio: backend/docs/…` |
| V23 | `./init.sh` en el repo | `[OK]    Existe` para los 8 | [x] Los 8, código 0 |
| V24 | Copia con `dev_dirs: ["web/"]` y `web/` en `protected_paths` | 4 faltantes `web/docs/…`; 0 `frontend/docs/` en la sección 5 | [x] 4 líneas `web/docs/{architecture,conventions,configuration,installation}.md`; 0 líneas con `frontend/docs/` en la sección 5; código 1 |
| V25 | `verify.mjs`: filas de la tabla de `docs/structure.md` frente a `BASE_FILES` (`docs/*`) + `DEV_DIR_DOCS` | Coinciden | [x] 12 y 12, mismo orden |
| V26 | `git ls-files --cached --others --exclude-standard '*.test.*' '*_test.*' '**/test_*' 'test_*'` | Sin salida | [x] Sin salida |
| V27 | `hook.mjs` (humo del hook) | 2 al bloquear, 0 al permitir | [x] `Edit` 2/0, `Write` 2/0, `Bash` 2/0, `PowerShell` 2/0; mensajes `[harness] Bloqueado: …frontend/docs/x.md…` |
| V28 | `./init.sh` | Código 0, `Entorno listo` | [x] Código 0, `[OK]    Entorno listo. Puedes empezar a trabajar.` |

Además: `git diff --check` código 0; `ls -d src tests` y `git ls-files src tests`
sin resultado (no existen).

## Trazabilidad requirements ↔ comprobaciones

- R1: [x] V1 (con condición, ver «Observaciones», 1)
- R2: [x] V2
- R3: [x] V3
- R4: [x] V3
- R5, R6, R7: retirados (D2), sin comprobación
- R8: [x] V3
- R9: [x] V8
- R10: [x] V8
- R11: [x] V8
- R12: [x] V8
- R13: [x] V8
- R14: [x] V9
- R15: [x] V9
- R16: [x] V9
- R17: [x] V9
- R18: [x] V10
- R19: [x] V10
- R20: [x] V10
- R21: [x] V9
- R22: [x] V11
- R23: [x] V12
- R24: [x] V3, V12
- R25: [x] V3
- R26: [x] V13
- R27: [x] V3
- R28: [x] V14
- R29: [x] V15, V27
- R30: [x] V16
- R31: [x] V16
- R32: [x] V11
- R33: [x] V11
- R34: [x] V11
- R35: [x] V17
- R36: [x] V17
- R37: [x] V17
- R38: [x] V17
- R39: [x] V17
- R40: [x] V17
- R41: [x] V18
- R42: [x] V18
- R43: [x] V18
- R44: [x] V18
- R45: [x] V8
- R46: [x] V19
- R47: [x] V20
- R48: [x] V21, V22
- R49: [x] V23
- R50: [x] V24
- R51: [x] V6, V7
- R52: [x] V25
- R53: [x] V26
- R54: [x] V28
- R55: [x] V29: `process_implementer.md`, sección «Trazabilidad», una fila por cada requirement no retirado (R1-R4, R8-R56), cada una con su V; tabla «Comprobaciones ejecutadas» con comando, esperado y obtenido
- R56: [x] V30: este informe repite V0-V28 (salvo V4 y V5) de forma independiente

## Tasks completas

- T1-T17: [x]
- T18: [ ] justificada. Es la task del reviewer (repetir V0-V28), hecha en este
  informe; su propio texto en `tasks.md:29` y `process_implementer.md`
  («Estado») dicen que la marca el implementer al cerrar, tras el `APPROVED`.

No hay «Acciones humanas»: `process_implementer.md` («Para el reviewer», 2)
declara que no hay script y no existe `progress/human_actions/`.

## Revisión por archivo

- `scripts/init.mjs`: cumple `design.md` §6 (tres rutas en `BASE_FILES`
  `:70-72`, `DEV_DIR_DOCS` `:92-98`, `checkDevDirDocs` `:253-262` llamada solo con
  `status === "ok"` en `:296`); solo módulos `node:*`; sin `src/` ni `tests/`.
  Respeta `docs/architecture.md` (principios 1-3) y `docs/conventions.md`.
- `docs/*`, `AGENTS.md`, `README.md`, `CHECKPOINTS.md`, `.claude/agents/*.md`:
  cambios limitados a los de `design.md` §7; español, Markdown con tablas.
- `frontend/docs/*` y `backend/docs/*`: plantillas de `design.md` §5 exactas
  (V9). Son documentos del harness: no hay código bajo `{d}` que revisar contra
  `{d}docs/architecture.md` ni `{d}docs/conventions.md` (están en TBD).
- Ningún archivo nuevo o modificado necesita test (ámbito harness); todos tienen
  su comprobación en la tabla.

## Checkpoints

- C1: [x] `AGENTS.md`, `init.sh` y los 12 documentos obligatorios de
  `docs/structure.md` presentes (V23, V25); las 8 carpetas de `specs/` con
  `feature.json` (validado por `init`) e `history.md`; `./init.sh` código 0.
- C2: [x] Una sola feature `in_progress`; el commit `b928e2f` está en
  `7_estructurar-los-proyectos-con-frontend-y-backend`; las 7 features `done`
  tienen `process_reviewer.md` con `APPROVED`; «Sesión actual» describe la sesión
  activa; los cambios solo tocan `specs/7-…/` y las rutas de `design.md` §8.
- C3: [x] El componente nuevo está en la tabla de `docs/architecture.md:13`; no
  existen `requirements.txt` ni `package.json` en la raíz; sin `print()` ni TODOs
  en el código nuevo.
- C4: [x] `./init.sh` verde; este informe tiene una comprobación reproducible
  por cada requirement; no hay código del sistema en `dev_dirs`.
- C5: [x] Sin trackear solo los 11 documentos nuevos y `process_implementer.md`
  (esperados, entran en el commit de la feature); la Bitácora tiene entrada de
  la última sesión cerrada (spec, cambios del humano) y la de implementación
  está en «Sesión actual» hasta el cierre; estado `in_progress` correcto.
- C6: [x] `requirements.md`, `design.md` y `tasks.md` presentes; EARS
  (DEBE / NO DEBE / CUANDO / MIENTRAS); cada requirement no retirado con su
  comprobación; informes en `specs/7-…/process_{agente}.md`. Las features `done`
  tienen sus tasks en `[x]` salvo las 5 `SUPERSEDED` de la feature 3
  (`tasks.md:36-57`), preexistentes y justificadas en su propio texto.
- C7: [x] `harness.json` presente; `.claude/settings.json` con `guard.mjs` en
  `PreToolUse`, `"agent": "leader"` y push y `gh pr create` en
  `permissions.ask`; `core.hooksPath` = `githooks`; no existe
  `progress/bypass/`; el pre-commit (`harness_gate.mjs`) impondrá la feature en
  el commit.

## Observaciones (no bloquean)

1. **R1 depende del `git add` del leader.** Antes del commit de la feature, el
   leader debe comprobar que `git ls-files frontend backend` lista exactamente
   los 8 documentos.
2. `scripts/init.mjs:91-92`: falta una línea en blanco entre el cierre de
   `BASE_FILES` y el comentario de `DEV_DIR_DOCS` (cosmético).
3. `docs/specs.md:85-87` (`name` y `title` del ejemplo) y `:284-286` (nombres de
   tests del ejemplo de trazabilidad) van más allá de lo listado en `design.md`
   §7. Son ajustes de coherencia declarados en `process_implementer.md` («Para el
   reviewer», 3) y no contradicen ningún requirement.
4. Preexistente y fuera de alcance (`design.md` §9): `AGENTS.md:56` sigue diciendo
   «el bloque de tests pasa al 100%».

## Cambios requeridos

Ninguno.
