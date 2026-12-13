# Review — feature 26-definir-como-se-verifica-el-harness

**Veredicto:** APPROVED
**Vuelta:** 1/3

Feature `harness` (decisión del humano en `history.md`, l.32; el campo `scope` se
escribe en T19, `design.md` §4.6). Evidencia de cada `R<n>`: comprobación
reproducible repetida por el reviewer sobre el repositorio **tras la promoción**
(commit `d203647`, cuerpo con `Agente: humano`). No se piden tests para ningún `R<n>`.

Arneses propios, fuera del repositorio (directorio de `mktemp -d`, borrado al
terminar, sin versionar):

- **Humo del hook** (`docs/verification.md`, punto 3): `sh -c` con el `command` real
  de `.claude/settings.json`, `CLAUDE_PROJECT_DIR` y el payload por stdin. El guard,
  contra la raíz real. `protocol.mjs`, en una copia de `HEAD` (`git archive`) con un
  repositorio git temporal sin commits, rama `26_definir-como-se-verifica-el-harness`
  y `.git/info/exclude` que solo deja visibles `sucio.txt` y el `process_reviewer.md`
  de la copia. 19 casos, todos coinciden.
- **Arnés de `scope`** (`design.md` §7.3): importa `scripts/issue_import.mjs` del
  repositorio con `pathToFileURL`, raíces de `fs.mkdtempSync`, sin llamadas a `gh`.
  L13 y L14 con `node scripts/init.mjs` en la copia temporal, nunca en el
  repositorio. 22 casos, todos coinciden.

## Trazabilidad requirements ↔ evidencia
### Feature `harness` (comprobaciones reproducibles)
| R<n> | Comprobación (comando o inspección) | Resultado esperado | Resultado obtenido | ¿Cumple? |
|------|-------------------------------------|--------------------|--------------------|----------|
| R1 | V1: lectura de `docs/verification.md`, `### Tests automáticos del harness` | Dentro de «Verificación del harness»; texto de `design.md` §3 (sin tests automáticos de `scripts/*.mjs`, `guard.mjs`, `protocol.mjs`; 2026-12-09; «del humano») | l.386, dentro de `## Verificación del harness` (l.285), tras «Scripts de acción humana» y antes de `## Anti-patrones` (l.422); texto igual a §3 | [x] |
| R2 | V2: misma subsección | Motivos numerados y al menos una alternativa descartada con su motivo | «Motivos» (l.394) con 3 numerados; «Alternativas descartadas» (l.412) con 2, cada una con motivo | [x] |
| R3 | V3: `grep -n "Q1: opción A" specs/26-definir-como-se-verifica-el-harness/history.md` y V1 | Intervención de 2026-12-09; V1 dice opción A y esa fecha | l.35 `2026-12-09 — pedido de cambio — … Q1: opción A (sin tests automáticos…)`; V1: «2026-12-09», «no llevan tests automáticos» | [x] |
| R4 | V4: lectura de `docs/architecture.md`, `## Decisiones` | `### Tests automáticos de los scripts del harness` con frase y remisión | l.63-67, frase de §5.3 y remisión a «Tests automáticos del harness» | [x] |
| R5 | V5: lectura de «Verificación del harness», entrada y punto 2 | Texto de `design.md` §5.2 | l.287-291 y l.298-303, iguales a §5.2 | [x] |
| R6 | V6: lectura de «Dos ámbitos» | `scope: harness`, `scope: app` y párrafo con las dos remisiones | l.9-18, presentes | [x] |
| R7 | V7: lectura de `.claude/agents/reviewer.md`, paso 3 | Texto de §5.13 | l.24-32, igual a §5.13 | [x] |
| R8 | V8: `grep -n "Trazabilidad requirements" .claude/agents/reviewer.md` y lectura de la plantilla | Solo el encabezado nuevo y el párrafo nuevo; tabla de cinco columnas | `157:## Trazabilidad requirements ↔ evidencia` y `194:En «Trazabilidad requirements ↔ evidencia»…`; subsecciones `app` y `harness`; tabla de cinco columnas con fila separadora | [x] |
| R37 | V37: `grep -n "Añadir test para R3" .claude/agents/reviewer.md`; `grep -n "Añadir un test para R2" .claude/agents/reviewer.md` | Primero sin salida (1); segundo con «(feature `app`)» | Primero: sin salida, código 1. Segundo: `190:1. Añadir un test para R2 (feature \`app\`).` | [x] |
| R9 | V9: lectura de `docs/specs.md`, «Scope de una feature», «Ámbito de un `R<n>`» | Ámbito = `scope`; ni deducido ni marcado; excepción de remediación | l.364-367 | [x] |
| R10 | V10: lectura de «Trazabilidad (regla dura)» | Tabla de tres filas | l.403-407 | [x] |
| R11 | V11: misma sección | Formato `app` (lista) y `harness` (tabla de cuatro columnas) | l.427-443 | [x] |
| R12 | V12: `grep -n "verificable" docs/specs.md` | Viñeta por `scope`; ninguna frase antigua | `306:- Cada requirement DEBE ser verificable: por al menos un test concreto en una` (sigue con `app`/`harness`) y `417:`; ninguna frase antigua | [x] |
| R13 | V13: `grep -n "Tests verdes" docs/specs.md`; `grep -n "verde para cerrar" docs/specs.md`; además `grep -n "^\| Tests verdes" docs/specs.md` y `grep -n "Tests verdes para cerrar" docs/specs.md` | La regla fija se llama «`./init.sh` verde para cerrar», sin «Tests verdes» | El primer grep devuelve **solo** `442:`, el ejemplo del formato `harness` que `design.md` §5.1 manda copiar literalmente (no es la regla fija). El segundo da `13:` con «`./init.sh` verde para cerrar». Los dos adicionales: sin salida, código 1. R13 se cumple; V13 tal como está escrita es defectuosa (Observación 1) | [x] |
| R14 | V14: lectura de «Trazabilidad (regla dura)» | Viñeta del criterio `harness` que pide tests | l.416-419 | [x] |
| R15 | V15: lectura de `AGENTS.md`, paso 7 | Primera frase de §5.6; resto igual | l.99-101 igual a §5.6; resto intacto (diff) | [x] |
| R16 | V16: `grep -n -i "pruebas verdes\|bloque de tests" AGENTS.md` y lectura | Sin salida (1); regla de §5.6 | Sin salida, código 1; regla en l.65-67 | [x] |
| R17 | V17: `grep -n "process_implementer.md" README.md` | Fila de §5.7 | `74:` con la fila de §5.7 | [x] |
| R18 | V18: lectura de `docs/conventions.md`, «Tests» | Viñeta de §5.4 con las dos remisiones | l.46-49 | [x] |
| R19 | V19: lectura de `.claude/agents/implementer.md`, paso 6; `grep -n "mapa" .claude/agents/implementer.md`; `grep -n -E "R.n. .{1,4}test" .claude/agents/implementer.md` (en lugar del `-F` con `→`, que el guard toma por redirección) | Texto de §5.12; greps sin salida | Paso 6 en l.58-65 igual a §5.12; ambos greps sin salida, código 1 | [x] |
| R20 | V20: `grep -n "acompañad" .claude/agents/implementer.md` | Solo la regla por `scope` | Única línea: `279:- ✅ En una feature \`app\`, todo código va acompañado de su test, y en una` | [x] |
| R21 | V21: `grep -n "^description:" .claude/agents/implementer.md` | Línea de §5.12 | `3:description: … Escribe código, los tests de las features app y se autoverifica.` | [x] |
| R22 | V22: `grep -n -A4 "DEBE ser verificable" .claude/agents/spec_author.md` | Regla de §5.14 por `scope` | l.115-118 | [x] |
| R23 | V23: lectura de «Reglas duras» de `spec_author.md` | Viñeta del criterio `harness` que pide tests | l.119-121 | [x] |
| R24 | V24: `grep -n -A1 'implementer"' CLAUDE.md` | Texto de §5.11 | l.32-33 con el texto de §5.11 | [x] |
| R25 | V25: frontmatter (líneas entre `---`) de `git show origin/main:<f>` frente al archivo, con `diff`, para los cinco archivos | Solo cambian `description` de `implementer.md` y `argument-hint` de `import-issue.md` | Exactamente esas dos; `reviewer.md`, `spec_author.md` y `leader.md`: `diff` código 0 | [x] |
| R26 | V26: lectura de `docs/architecture.md`, `### Sin PowerShell para ejecutar el harness` | Decisión (Node >= 20, `sh` POSIX; sin `.ps1`, sin dobles, sin hooks bajo PowerShell) y motivos | l.42-61, igual a §5.3 | [x] |
| R27 | V27: misma subsección | Viñeta «Alcance» sobre la herramienta `PowerShell` | l.56-57 | [x] |
| R28 | V28: misma subsección; `ls specs/3-migrar-los-scripts-del-harness-de-python-a-node-js/design.md`; `grep -n "D2 \|D4 \|Alternativas descartadas (v8)" <ese archivo>` | Ruta, D2, D4 y alternativa 3 citadas; archivo y anclas existen | Citadas (l.58-61); archivo existe; anclas en l.375 (D2), l.377 (D4) y l.1190; la alternativa 3 de (v8) es «Script bash/PowerShell o envoltorio `.sh` + `.ps1`» | [x] |
| R29 | V29: lectura de `docs/conventions.md`, «Scripts» | Viñeta sin `.ps1` | l.14 | [x] |
| R30 | V30: `grep -rn -i "test" AGENTS.md README.md CLAUDE.md CHECKPOINTS.md docs .claude/agents .claude/commands frontend/docs backend/docs` en el repositorio | Ninguna línea `X` | 149 líneas; X = 0 (tabla abajo) | [x] |
| R31 | V31: tabla de `process_implementer.md` (sobre `stage`) y la de este informe (sobre el repositorio) | Clasificación de cada línea y totales | Implementer: S=99, H=29, N=21, X=0. Reviewer: las mismas 149 líneas con los mismos números; clasificación propia con los mismos totales | [x] |
| R32 | V32: lectura de `docs/index.md`, «Flujo y configuración»; `./init.sh` | Dos filas de §5.8 en su sitio; sin `[FAIL]` de enlaces | `comprobación reproducible` (l.136) entre `Closes #<issue>` y `coverage`; `scope` (l.155) entre `ronda` y `serie`; `./init.sh` código 0, sin `[FAIL]` | [x] |
| R33 | V33: `git log --format='%h\|%B' origin/main..HEAD -- CLAUDE.md .claude/ scripts/init.mjs scripts/issue_import.mjs`; `git show --stat 355077f`; `ls -R specs/26-definir-como-se-verifica-el-harness/draft/` | Un solo commit, con `Agente: humano`; ningún agente modifica los destinos; los ocho `.draft` | Un único commit, `d203647`, con la línea `Agente: humano`; `355077f` (implementer) no toca ninguno de los ocho destinos, solo los `.draft`; los ocho `.draft` existen. El `%(trailers:key=Agente,valueonly)` de V33 sale vacío para **todos** los commits del repo (Observación 2) | [x] |
| R38 | V38: `node scripts/draft_flow.mjs check 26-definir-como-se-verifica-el-harness` | Código 0, sin `[PEND]` | `[OK] draft de 26-…: sin cambios pendientes`, código 0 | [x] |
| R34 | V34: tablas de trazabilidad de `process_implementer.md` y de este informe | Formato `harness`, al menos una fila por `R<n>` | Ambas con una fila por cada `R<n>` de R1 a R73 | [x] |
| R35 | V35: `git diff --name-only origin/main...HEAD` (merge-base = `origin/main` = `70ed81a`) | Solo archivos de `design.md` §2 y `specs/26-…/` | 16 archivos de §2 (8 en su sitio + 8 de enforcement) y 15 bajo `specs/26-…/`; nada más, nada de `frontend/` ni `backend/`. **De cierre:** se repite en T19 | [x] (hoy) |
| R36 | V36: `./init.sh` | Código 0 | Código 0, 0 líneas `[FAIL]`, `[OK] Entorno listo`. **De cierre:** se repite en T19 | [x] (hoy) |
| R39 | V39: `ls specs/26-definir-como-se-verifica-el-harness/draft` al cerrar | `ls` falla | **Pendiente de cierre (T19):** hoy existe con los ocho `.draft`, como prevé `design.md` §7.1, paso 5 | pendiente T19 |
| R40 | V40: lectura de `docs/specs.md`, «`feature.json`» | Fila `scope` y `"scope": "app"` en el ejemplo | l.113 (ejemplo) y l.127 (fila) | [x] |
| R41 | V41: misma sección | «`issue` y `scope` son opcionales» y fallo de `init` por valor | l.131-133 | [x] |
| R42 | V42: lectura de «Dar de alta una feature» | Paso 1 con `scope` | l.197-199 | [x] |
| R43 | V43: `grep -n "scope" docs/conventions.md` | Línea de campos vigentes | `41:` «`acceptance`, `issue` (opcional) y `scope` (opcional)…» | [x] |
| R44 | V44: arnés L13 (copia temporal, `node scripts/init.mjs`) | Código 1 y `[FAIL]` con el archivo y `'scope' debe ser "harness" o "app"` para `"otro"`, `"Harness"`, `null` y `1` | Los cuatro: código 1 y `[FAIL]  specs/202612091200-prueba-scope/feature.json: 'scope' debe ser "harness" o "app" (valor: …)` | [x] |
| R45 | V45: arnés L14; `./init.sh` en el repositorio | Sin `[FAIL]` con `scope`; código 0 | `"harness"`, `"app"` y sin `scope`: código 0, 0 `[FAIL]`; `./init.sh` del repo código 0 | [x] |
| R46 | V46: arnés L1, L2 y L11 | `scope` del body; `acceptance`/`description` como antes; orden de claves | L1: `app`, `["a"]`, `description` = body recortado; L2: `harness` (negrita, `*`, `**scope**:`, comillas invertidas); L11: `name, order, title, description, status, scope, issue, acceptance` | [x] |
| R47 | V47: arnés L3, L4 y L5 | Valor de `--scope` | L3 `harness`, L4 `app`, L5 `app` | [x] |
| R48 | V48: arnés L6 y L7 | «no define su scope»; no se crea nada | Ambos `IssueImportError` con el mensaje de §5.1; `specs/900-prueba` no existe | [x] |
| R49 | V49: arnés L8a-L8d y L9 | «define un scope no válido» con el valor, con y sin `--scope`; «más de una vez»; nada creado | L8a `"Harness"`, L8b `"sistema"`, L8c `""` (con `--scope harness`), L8d `"Harness"` (sin `--scope`); L9 «más de una vez»; nada creado | [x] |
| R73 | V73: arnés L10 | «no coincide con el scope "app"»; nada creado | `--scope harness no coincide con el scope "app" del body del issue #900`; nada creado | [x] |
| R50 | V50: arnés L12, `node scripts/issue_import.mjs import 900 --scope otro --root <tmp>` | Código 1; stderr exacto; sin `specs/` | Código 1; `[harness] --scope debe ser harness o app (valor: "otro")`; `<tmp>/specs` no existe | [x] |
| R51 | V51: lectura de `docs/specs.md`, `### Scope de un issue importado` (l.224) | Formato de la línea, `--scope`, tabla de siete filas, mensajes iguales a `resolveScope` | Presente; siete filas; los mensajes coinciden con los obtenidos en L6-L10 y L12 | [x] |
| R52 | V52: lectura de `## Scope de una feature` (l.354) | Tabla `harness`/`app` | l.359-362 | [x] |
| R53 | V53: misma sección | «Quién lo escribe» y «Features sin `scope`» | l.368-376 | [x] |
| R54 | V54: misma sección | «Una feature `app` y la documentación» con tres subviñetas | l.377-389 | [x] |
| R55 | V55: misma sección | «Una feature `harness` y el código» | l.390-396 | [x] |
| R56 | V56: `grep -n "scope" docs/protocol.md` | Las dos frases de §5.5 | `307:` (`scope: "app"`) y `397:` (`scope: "harness"`); las otras tres son `out_of_scope` | [x] |
| R57 | V57: `grep -rn "harness o sistema" AGENTS.md README.md CLAUDE.md CHECKPOINTS.md docs .claude/agents .claude/commands frontend/docs backend/docs`; además búsqueda multilínea `harness\s+o\s+sistema` en el repo fuera de `specs/` | Sin salida (1) | grep: sin salida, código 1. Multilínea: solo `progress/history/_bootstrap.md:30`, bitácora histórica fuera del conjunto de búsqueda | [x] |
| R58 | V58: lectura de `.claude/agents/leader.md`, «¿Harness o app?» | Texto de §5.15 | l.34-42, igual a §5.15 | [x] |
| R59 | V59: «Feature de remediación» | Viñeta `scope`: `app` | l.302 | [x] |
| R60 | V60: lectura de «Importar issues»; `grep -n -i "etiqueta" .claude/agents/leader.md .claude/commands/import-issue.md scripts/issue_import.mjs` | Pasos 1 y 2 de §5.15; grep sin salida | Pasos 1 (l.435) y 2 (l.443) iguales a §5.15, siguientes renumerados 3-5; grep sin salida, código 1 | [x] |
| R61 | V61: `grep -n "^## Issues sugeridos" .claude/agents/leader.md` y lectura | Sección de §5.15 | `466:`, entre «Importar issues» (l.431) y «Ramas, push y PR» (l.478); texto de §5.15 | [x] |
| R62 | V62: lectura del Caso A, paso 5 | Párrafo sobre «Documentación que se corrige» | l.160-162 | [x] |
| R63 | V63: lectura del Caso B, paso 5 | `scope` y regla de evidencia de `docs/specs.md` | l.186-190 | [x] |
| R64 | V64: lectura de `.claude/commands/import-issue.md` | Paso 3 de §5.16; siguientes renumerados | Paso 3 en l.14-21; pasos 4-6 renumerados | [x] |
| R65 | V65: `grep -n "^argument-hint:" .claude/commands/import-issue.md` | `argument-hint: <id del issue> [--scope harness\|app]` | `3:argument-hint: <id del issue> [--scope harness\|app]` | [x] |
| R66 | V66: lectura de «Reglas duras» de `spec_author.md` | Viñeta `app` y documentación | l.122-126 | [x] |
| R67 | V67: misma sección | Viñeta `harness` y código | l.127-129 | [x] |
| R68 | V68: lectura de «Reglas duras» de `implementer.md` | Viñeta `app` y documentación | l.282-286 | [x] |
| R69 | V69: misma sección | Viñeta `harness` y código | l.287-291 | [x] |
| R70 | V70: lectura de `.claude/agents/reviewer.md`, paso 6 | Subviñeta `app` | l.56-58 | [x] |
| R71 | V71: misma lectura y plantilla | Subviñeta `harness`; «Issues sugeridos (si aplica)» | l.59-63; l.186-187 | [x] |
| R72 | V72: `node -e "console.log(require('./specs/26-definir-como-se-verifica-el-harness/feature.json').scope)"` al cerrar | `harness` | **Pendiente de cierre (T19):** hoy `undefined`, como prevé `design.md` §4.6 (el `init` promovido ya admite el campo) | pendiente T19 |

### Humo del hook (reviewer, repositorio tras la promoción)

| Caso | Esperado | Obtenido |
|------|----------|----------|
| guard · commit multilínea con correo (`Bash`, `-m`), leader | 0 | 0 |
| guard · commit multilínea con correo (`Bash`, heredoc), leader | 0 | 0 |
| guard · commit multilínea con correo (`PowerShell`), leader | 0 | 0 |
| guard · `grep -n '<n>' docs/specs.md` (implementer, `Bash`) | 0 | 0 |
| guard · `Select-String -Pattern '<n>' docs/specs.md` (leader, `PowerShell`) | 0 | 0 |
| guard · `echo x > README.md` (leader, `Bash`) | 2 | 2 («modifica rutas protegidas (README.md)») |
| guard · `'x' > README.md` (leader, `PowerShell`) | 2 | 2 |
| guard · `Edit` de `docs/specs.md` por el leader | 2 | 2 |
| guard · `Edit` de `docs/specs.md` por el implementer | 0 | 0 |
| guard · `Write` de `.claude/agents/reviewer.md` por el implementer | 2 | 2 («archivo de enforcement») |
| guard · `Write` de `scripts/issue_import.mjs` por el implementer | 2 | 2 («archivo de enforcement») |
| guard · `Write` del `process_reviewer.md` de la feature por el reviewer | 0 | 0 |
| guard · `Write` de `docs/specs.md` por el reviewer | 2 | 2 |
| protocol · `PreToolUse` `Agent` implementer, worktree limpio | 0 | 0 |
| protocol · `PreToolUse` `Agent` implementer, worktree sucio | 2 | 2 |
| protocol · `SubagentStop` reviewer con un cambio ajeno | 2 | 2 |
| protocol · `SubagentStop` reviewer con solo su informe | 0 | 0 |
| protocol · `Stop` en rama de feature con cambios | 2 | 2 |
| protocol · `Stop` en rama de feature sin cambios | 0 | 0 |

Comparación diferencial y prueba con agentes reales: no aplican (`design.md` §7.2;
el diff no toca `guard.mjs`, `harness_common.mjs`, `settings.json` ni `harness.json`).

### Búsqueda de «test» (R30, R31), repositorio tras la promoción

Comando de `design.md` §6.1; 149 líneas, las mismas y con los mismos números que la
tabla de `process_implementer.md`. Clasificación propia, línea a línea, con las
categorías de `design.md` §6.2. **Total: S=99, H=29, N=21, X=0.**

| Archivo:línea | Categoría | Motivo |
|---------------|-----------|--------|
| `AGENTS.md:66, 99` | `S` | Test solo en feature `app`; `harness` con comprobación |
| `README.md:36, 60` | `N` | Lo que ejecuta `init`; `tests/` de la raíz no se usa |
| `README.md:74` | `S` | Fila del informe por `scope` |
| `CLAUDE.md:33` | `S` | Tests del implementer solo si la feature es `app` |
| `CHECKPOINTS.md:20, 45, 64` | `S` | Por ámbito: tests del sistema, checklist del harness |
| `docs/architecture.md:19` | `N` | Lo que ejecuta `init` |
| `docs/architecture.md:34` | `H` | Principio 5 |
| `docs/architecture.md:38` | `S` | Tests del código de `dev_dirs` |
| `docs/architecture.md:63, 65, 67` | `H` | Decisión sin tests automáticos del harness |
| `docs/conventions.md:44` | `N` | Título «Tests» |
| `docs/conventions.md:47` | `S` | Test en feature `app` |
| `docs/conventions.md:48-49` | `H` | Scripts y hooks sin tests automáticos |
| `docs/conventions.md:50-51` | `S` | Tests del sistema |
| `docs/enforcement.md:126, 139` | `N` | `test` y `Test-Path` como comandos de lectura |
| `docs/index.md:25, 137-139` | `S` | `tbd`, `coverage`, `dev_commands` del sistema |
| `docs/index.md:158-159` | `H` | Trazabilidad y verificación del harness por ámbito |
| `docs/specs.md:306, 362, 405, 414, 427` | `S` | Evidencia `app`: test; tests del sistema ↔ `R<n>` |
| `docs/specs.md:342, 347-348` | `S` | Ejemplo de `tasks.md` con tests de `backend/` |
| `docs/specs.md:407` | `S` | Remediación (sistema) |
| `docs/specs.md:406, 411, 416-417, 442` | `H` | Feature `harness` sin tests; ejemplo del formato `harness` |
| `docs/structure.md:39, 41, 45, 47, 52, 76` | `S` | Ubicación de los tests del sistema |
| `docs/verification.md:10, 16, 287-288, 291, 386, 391, 398, 403, 414, 418` | `H` | Harness sin tests; decisión de tests automáticos |
| `docs/verification.md:13, 27-28, 34, 39, 41, 51, 53-54, 59, 68, 72, 79, 93, 118, 247-248, 266-269, 277-278, 296, 404, 428, 430, 434-435` | `S` | Tests, cobertura y auditoría del sistema (l.41: «de una feature del sistema») |
| `docs/verification.md:63, 94, 98-99, 238-240, 252-254, 365` | `N` | Clave o valor `test` de `dev_commands`; «no se versiona como test» |
| `.claude/agents/implementer.md:3, 59, 63, 279` | `S` | Tests solo en feature `app` |
| `.claude/agents/implementer.md:185-187, 191-193, 196-197, 205` | `S` | Cobertura del 100% de `<d>` |
| `.claude/agents/implementer.md:41` | `N` | Condicional «si la task incluye un test» |
| `.claude/agents/leader.md:189` | `H` | Regla de evidencia al lanzar al reviewer |
| `.claude/agents/reviewer.md:26, 55, 158-160, 190, 326` | `S` | Test en feature `app` o código del sistema |
| `.claude/agents/reviewer.md:49, 123, 125-126, 128, 131, 133, 140, 180-181` | `S` | Tests y forma de la cobertura de `<d>` |
| `.claude/agents/reviewer.md:28, 31, 164` | `H` | Feature `harness`: pruebas manuales, sin tests |
| `.claude/agents/reviewer.md:324` | `N` | «Nunca apruebes con tests rojos» |
| `.claude/agents/spec_author.md:3, 19` | `N` | Prohíbe al spec_author escribir tests |
| `.claude/agents/spec_author.md:76, 117` | `S` | Remediación; test en feature `app` |
| `.claude/agents/spec_author.md:119` | `H` | Criterio `harness` que pide tests |
| `frontend/docs/conventions.md:13, 15, 23, 29` | `S` | Tests de `frontend/` |
| `backend/docs/conventions.md:13, 15, 23, 29` | `S` | Tests de `backend/` |

## Tasks completas
- T1: [x]
- T2: [x]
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
- T15: [x]
- T16: [x]
- T17: [x]
- T18: [x]
- T19: [ ]  ← Justificada: es la ejecución de cierre «tras la promoción por el humano y el `APPROVED` del reviewer» (`tasks.md` l.12-14 y l.38; `process_implementer.md` l.5-9). Cubre R33, R35, R36, R38, R39 y R72: R33 y R38 ya se cumplen; R35 y R36 se cumplen hoy y se repiten al cerrar; R39 y R72 quedan para T19.

Contenido frente a cada task (lectura de `git diff origin/main...HEAD`): los textos
de `docs/`, `AGENTS.md` y `README.md` (T2-T9) y de los ocho archivos promovidos
(T10-T17) coinciden con `design.md` §3 y §5.1-§5.16. Sin cambios en `fetchIssue`,
`extractAcceptance` ni `HISTORY_TEMPLATE`. Ningún archivo de `dev_dirs`.

## Checkpoints
- C1: [x] `AGENTS.md` e `init.sh` existen; `./init.sh` código 0 (documentos obligatorios y cada `specs/<name>/` con `feature.json` e `history.md`).
- C2: [x] Una sola feature `in_progress` (la 26); commits en `26_definir-como-se-verifica-el-harness`; la Sesión actual describe la sesión activa; el diff solo toca `specs/26-…/` y las rutas de `design.md` §2; worktree limpio antes de este informe.
- C3: [x] Sin componentes nuevos; sin `package.json` ni `requirements.txt` en la raíz; sin `TODO` ni trazas de depuración en el diff.
- C4: [x] `./init.sh` verde; este informe tiene una comprobación reproducible por cada `R<n>`; sin código del sistema.
- C5: [x] Sin archivos sin trackear; la Bitácora tiene la entrada de la última sesión cerrada (spec, Q6-Q7); la del implementer se añade al cerrar en T19 (paso 8 de `implementer.md`); estado `in_progress` correcto.
- C6: [x] `requirements.md`, `design.md` y `tasks.md` presentes; EARS con `R<n>` estables; cada `R<n>` con comprobación reproducible; informes en `specs/26-…/`.
- C7: [x] `harness.json` con `protected_paths`; `settings.json` con guard, `protocol.mjs` y `agent: leader` (validado por `init`); `core.hooksPath` = `githooks`; no existe `progress/bypass/`; los commits que tocan rutas protegidas incluyen `specs/26-…/`.

## Remediación (si aplica)
No aplica: sin `R<n>` de remediación; `dev_commands` en `tbd`; `./init.sh` sin líneas de vulnerabilidad.

## Tests de cobertura (si aplica)
No aplica: feature `harness`, sin tests nuevos.

## Forma de la cobertura (si aplica)
No aplica: no cambia `coverage` ni la configuración de cobertura de ninguna `<d>`.

## Issues sugeridos (si aplica)
No aplica: el cambio no contradice el código de ninguna entrada de `dev_dirs`.

## Observaciones (no bloquean)

1. **V13 (R13) es autocontradictoria.** `design.md` §5.1 manda copiar en
   `docs/specs.md` (l.442) un ejemplo del formato `harness` cuya fila contiene
   literalmente `grep -n "Tests verdes" docs/specs.md` con «Sin salida»; ese ejemplo
   hace que el propio comando devuelva la l.442. Igual en la plantilla de
   `.claude/agents/reviewer.md` (l.164). El implementer copió el texto aprobado tal
   cual (correcto) y lo anotó. R13 se cumple: la fila de la regla fija (l.13) se
   llama «`./init.sh` verde para cerrar» y `grep -n "^| Tests verdes" docs/specs.md`
   no da salida. Si el humano quiere un ejemplo coherente consigo mismo, basta
   cambiar la cadena del ejemplo en los dos documentos en una feature posterior.
2. **V33 usa `%(trailers:key=Agente,valueonly)`**, que sale vacío para todos los
   commits del repositorio: la línea `Agente:` va en un párrafo aparte de los
   `Co-Authored-By`, fuera del bloque de trailers de git. Buscar la línea
   `Agente: humano` en `%B` confirma R33.
3. **Guard (ajeno a esta feature):** un `grep -F` con `→` se toma por redirección (lo
   anotó el implementer); y un heredoc cuyo cuerpo nombra rutas protegidas se bloquea
   si va encadenado con otros comandos en la misma llamada, mientras que como único
   comando pasa, tal como documenta `docs/verification.md`, punto 3.
4. **Cierre (T19):** escribir `"scope": "harness"` en `feature.json` (el `init`
   promovido ya lo admite), borrar `draft/` con `check` en 0 y repetir V35 y V36 antes
   de pasar a `done`.
