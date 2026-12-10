# Implementación — feature 26-definir-como-se-verifica-el-harness

**Resultado:** done

Vuelta 1/3. Feature `harness` (sin tests: la evidencia de cada `R<n>` es una
comprobación reproducible, `design.md` §8). T1-T18 hechas; T19 queda para el cierre,
tras la promoción del draft por el humano y el `APPROVED` del reviewer. El draft queda
pendiente de promoción (`node scripts/draft_flow.mjs check` sale con 1, ocho destinos
`modificado`); no se ejecutó la línea de promoción.

## Archivos tocados

| Archivo | Cambio | Task |
|---------|--------|------|
| `docs/specs.md` | Regla fija «`./init.sh` verde para cerrar»; `scope` en el ejemplo, la tabla y el párrafo de campos de `feature.json`; paso 1 de «Dar de alta»; subsección «Scope de un issue importado»; regla EARS por `scope`; sección «Scope de una feature»; «Trazabilidad (regla dura)» reescrita | T2 |
| `docs/verification.md` | «Dos ámbitos» (scope y párrafo), «Verificación del harness» (entrada y punto 2), subsección «Tests automáticos del harness» | T3 |
| `docs/architecture.md` | Sección `## Decisiones` (sin PowerShell; tests automáticos) | T4 |
| `docs/conventions.md` | Viñeta sin `.ps1`, `scope` en «feature.json», primera viñeta de «Tests» | T5 |
| `docs/protocol.md` | Dos frases de «Remediación de vulnerabilidades» | T6 |
| `AGENTS.md` | Regla dura de cierre y primera frase del paso 7 | T7 |
| `README.md` | Fila de `process_implementer.md` | T8 |
| `docs/index.md` | Filas `comprobación reproducible` y `scope` | T9 |
| `specs/26-…/draft/scripts/init.mjs.draft` | `VALID_SCOPE`, `scope` en `ALLOWED_FIELDS`, validación en `sectionFeatures` | T10 |
| `specs/26-…/draft/scripts/issue_import.mjs.draft` | `SCOPES`, `SCOPE_LINE_RE`, `isOrderHeading`, `scopeLinesOf`, `resolveScope`, `scope` en `createFeature`, `--scope` en `main`, usos | T11 |
| `specs/26-…/draft/CLAUDE.md.draft` | Línea del `implementer` | T12 |
| `specs/26-…/draft/_claude/agents/implementer.md.draft` | `description`, paso 6, tres viñetas de reglas duras | T13 |
| `specs/26-…/draft/_claude/agents/reviewer.md.draft` | Paso 3, subviñetas del paso 6, plantilla del veredicto, «Issues sugeridos», ejemplo 1, párrafo nuevo | T14 |
| `specs/26-…/draft/_claude/agents/spec_author.md.draft` | Cuatro viñetas de verificabilidad y `scope` | T15 |
| `specs/26-…/draft/_claude/agents/leader.md.draft` | «¿Harness o app?», línea de intervenciones, pasos 5 de los Casos A y B, remediación, viñeta `scope`, «Importar issues» (pasos 1-5), sección «Issues sugeridos» | T16 |
| `specs/26-…/draft/_claude/commands/import-issue.md.draft` | `argument-hint` y paso 3 nuevo (renumera 4-6) | T17 |
| `specs/26-…/tasks.md`, `history.md`, `process_implementer.md` | Tasks marcadas, Sesión actual, este informe | — |

No se tocó ningún archivo de enforcement en su sitio: solo sus `.draft`.

## Draft de enforcement

Salida de `node scripts/draft_flow.mjs check 26-definir-como-se-verifica-el-harness`
(código 1, antes de la promoción):

```
[PEND]  .claude/agents/implementer.md (modificado)
[PEND]  .claude/agents/leader.md (modificado)
[PEND]  .claude/agents/reviewer.md (modificado)
[PEND]  .claude/agents/spec_author.md (modificado)
[PEND]  .claude/commands/import-issue.md (modificado)
[PEND]  CLAUDE.md (modificado)
[PEND]  scripts/init.mjs (modificado)
[PEND]  scripts/issue_import.mjs (modificado)
```

Ocho destinos, todos de tipo `modificado`.

Raíz de `stage` (fuera del repositorio):
`C:\Users\rogar\AppData\Local\Temp\claude\s\410258508596\scratchpad\stage`
(`node scripts/draft_flow.mjs stage 26-definir-como-se-verifica-el-harness <dir>`).
Los arneses (`humo.mjs`, `scope.mjs`, `clasif.mjs`) están en
`…\scratchpad\harness\`, también fuera del repositorio y sin versionar. La raíz y
los arneses se borran al terminar (ver «Limpieza»).

| Comprobación | Dónde | Resultado |
|--------------|-------|-----------|
| `./init.sh` | `stage` | Código 0; `[OK] Entorno listo`; 0 líneas `[FAIL]`; `docs/index.md: 127 enlaces locales apuntan a archivos existentes` |
| `node scripts/init.mjs` | `stage` | Código 0 |
| `./init.sh` | repositorio (con el draft sin promover) | Código 0 |
| Humo del hook (`docs/verification.md`, punto 3) | `stage` | 19 casos, todos coinciden (ver abajo) |
| Arnés de `scope` (`design.md` §7.3, L1-L14, sin `gh`) | `stage` | 24 casos, todos coinciden (ver abajo) |
| Búsqueda de «test» (`design.md` §6.1) | `stage` | 149 líneas: S=99, H=29, N=21, X=0 (ver abajo) |
| Comprobaciones de `design.md` §8 que no son de cierre | `stage` / repo | Ver «Trazabilidad» |
| Comparación diferencial y prueba con agentes reales | — | No aplican (`design.md` §7.2: no cambian `guard.mjs`, `harness_common.mjs`, `settings.json` ni `harness.json`) |

### Humo del hook

`sh -c` con el `command` real de `PreToolUse` de `.claude/settings.json`,
`CLAUDE_PROJECT_DIR=<stage>` y el payload por stdin. Los casos de `protocol.mjs` van
en un repositorio git temporal (rama `901_prueba`). Salida:

```
== guard.mjs ==
OK   | commit multilínea con correo (Bash, -m) | esperado 0 | obtenido 0
OK   | commit multilínea con correo (Bash, heredoc) | esperado 0 | obtenido 0
OK   | commit multilínea con correo (PowerShell) | esperado 0 | obtenido 0
OK   | grep con <n> (implementer, Bash) | esperado 0 | obtenido 0
OK   | Select-String con <n> (leader, PowerShell) | esperado 0 | obtenido 0
OK   | redirección real (leader, Bash) | esperado 2 | obtenido 2 | [harness] Bloqueado: el comando modifica rutas protegidas (README.md) …
OK   | redirección real (leader, PowerShell) | esperado 2 | obtenido 2 | [harness] Bloqueado: el comando modifica rutas protegidas (README.md) …
OK   | Edit de ruta protegida por el leader | esperado 2 | obtenido 2 | [harness] Bloqueado: `docs/specs.md` es una ruta protegida …
OK   | Edit de ruta protegida por el implementer | esperado 0 | obtenido 0
OK   | Write de enforcement en su sitio por el implementer | esperado 2 | obtenido 2 | … es un archivo de enforcement: ningún agente lo modifica en su sitio
OK   | Write de un draft por el implementer | esperado 0 | obtenido 0
OK   | Write de history.md por el leader | esperado 0 | obtenido 0
OK   | Write de script por el leader | esperado 2 | obtenido 2 | [harness] Bloqueado: `scripts/init.mjs` es una ruta protegida …
== protocol.mjs ==
OK   | lanzar implementer con worktree limpio | esperado 0 | obtenido 0
OK   | lanzar implementer con worktree sucio | esperado 2 | obtenido 2 | [harness] Bloqueado: el worktree tiene cambios sin commitear (sucio.txt) …
OK   | terminar un reviewer con un cambio ajeno | esperado 2 | obtenido 2 | [harness] Protocolo: al terminar, el worktree tiene cambios fuera de tu lista de escritura (ajeno.txt) …
OK   | terminar un reviewer con solo su informe | esperado 0 | obtenido 0
OK   | terminar el turno en rama de feature con cambios | esperado 2 | obtenido 2 | [harness] Protocolo: el worktree tiene cambios sin commitear (…) …
OK   | terminar el turno en rama de feature sin cambios | esperado 0 | obtenido 0
RESULTADO: todos los casos coinciden
```

Los seis casos obligatorios del guard (commit multilínea con correo en `Bash` y
`PowerShell`, `grep`/`Select-String` con `<n>`, redirección real en ambos) coinciden
con la tabla de `docs/verification.md`. `protocol.mjs`: un caso que bloquea y uno que
permite por cada evento (`PreToolUse` `Agent`, `SubagentStop`, `Stop`).

### Arnés de `scope` (L1-L14)

`createFeature(<tmp>, {number: 900, title: "Prueba", body}, null, <scope>)` sobre las
funciones del `issue_import.mjs` de `stage`; L12 con el `main` real; L13 y L14 con
`node scripts/init.mjs` en `stage` (carpeta de prueba
`specs/202612091200-prueba-scope/`, borrada al terminar). Ninguna llamada a `gh`.

```
OK | L1 | scope app, acceptance ["a"], description = body recortado
OK | L2 | scope harness (encabezado en negrita, viñeta `*`, `**scope**:` y comillas invertidas)
OK | L3 | scope harness (sin sección, --scope harness)
OK | L4 | scope app (sección sin línea de scope, --scope app)
OK | L5 | scope app (body app, --scope app)
OK | L6 | IssueImportError «no define su scope» (línea fuera de la sección); no existe
OK | L7 | IssueImportError «no define su scope» (sin sección); no existe
OK | L8a/L8b/L8c | «define un scope no válido» con "Harness", "sistema" y "" (con --scope harness); no existe
OK | L8d | «define un scope no válido» con "Harness" sin --scope; no existe
OK | L9 | «define el scope más de una vez»; no existe
OK | L10 | «--scope harness no coincide con el scope "app" del body del issue #900»; no existe
OK | L11 | claves: name, order, title, description, status, scope, issue, acceptance
OK | L12 | código 1; stderr `[harness] --scope debe ser harness o app (valor: "otro")`; sin specs/
OK | L13 "otro" / "Harness" / null / 1 | código 1 y una línea [FAIL] con `specs/202612091200-prueba-scope/feature.json: 'scope' debe ser "harness" o "app" (valor: …)` en cada valor
OK | L14 "harness" / "app" / ausente | código 0; ningún [FAIL] con scope
RESULTADO: todos los casos coinciden
```

### Búsqueda de «test» (R30, R31)

Comando (`design.md` §6.1), en la raíz de `stage`:
`grep -rn -i "test" AGENTS.md README.md CLAUDE.md CHECKPOINTS.md docs .claude/agents .claude/commands frontend/docs backend/docs`.
149 líneas, clasificadas con `design.md` §6.2. **Total: S=99, H=29, N=21, X=0.**

| Archivo:línea | Categoría | Motivo |
|---------------|-----------|--------|
| `AGENTS.md:66, 99` | `S` | Evidencia por scope: test solo en feature `app` |
| `README.md:36, 60` | `N` | Qué ejecuta init / `tests/` de la raíz no se usa |
| `README.md:74` | `S` | Fila del informe: test solo en feature `app`; comprobación reproducible en `harness` |
| `CLAUDE.md:33` | `S` | Tests del implementer solo si la feature es `app` |
| `CHECKPOINTS.md:20, 45, 64` | `S` | Ya por ámbito: tests del sistema; checklist para el harness |
| `docs/architecture.md:19` | `N` | Describe lo que ejecuta `init` |
| `docs/architecture.md:34` | `H` | Principio 5: el harness se verifica, el sistema se testea |
| `docs/architecture.md:38` | `S` | Tests automáticos del código del sistema |
| `docs/architecture.md:63, 65, 67` | `H` | Decisión: scripts y hooks sin tests automáticos |
| `docs/conventions.md:44` | `N` | Título de la sección «Tests» |
| `docs/conventions.md:47` | `S` | Test solo en feature `app` |
| `docs/conventions.md:48-49` | `H` | Scripts y hooks del harness sin tests automáticos |
| `docs/conventions.md:50-51` | `S` | Tests del sistema: conventions de `<d>` |
| `docs/enforcement.md:126, 139` | `N` | Comando `test` y cmdlet `Test-Path` en listas de comandos inertes |
| `docs/index.md:25, 137-139` | `S` | `tbd`, `coverage`, `dev_commands`: tests del sistema |
| `docs/index.md:158-159` | `H` | `trazabilidad` y `verificación del harness` por ámbito |
| `docs/specs.md:306` | `S` | Verificable por test solo en feature `app` (o comprobación en `harness`) |
| `docs/specs.md:342, 347-348` | `S` | Ejemplo de `tasks.md` con tests de `backend/` |
| `docs/specs.md:362, 405` | `S` | Evidencia de la feature `app`: test |
| `docs/specs.md:406, 411, 416-417` | `H` | Feature `harness`: sin tests, comprobación reproducible |
| `docs/specs.md:407` | `S` | Remediación (sistema): regresión con tests y cobertura de `init` |
| `docs/specs.md:414, 427` | `S` | Tests del sistema ↔ `R<n>` (feature `app`) |
| `docs/specs.md:442` | `H` | Ejemplo del formato `harness`: comprobación que busca un texto |
| `docs/structure.md:39, 41, 45, 47, 52, 76` | `S` | Ubicación de los tests del sistema |
| `docs/verification.md:10, 16, 287-288, 291` | `H` | El desarrollo del harness no lleva tests / comprobaciones reproducibles |
| `docs/verification.md:13, 27-28, 34, 39, 41, 51, 53-54, 59, 68, 72, 79, 93, 118, 247-248, 266-269, 277-278, 296, 404, 428, 430, 434-435` | `S` | Tests, cobertura y auditoría del sistema; anti-patrones de tests del sistema |
| `docs/verification.md:63, 94, 98-99, 238-240, 252-254` | `N` | Valor `test` de `coverage` / nombre de la clave `test` en `dev_commands` |
| `docs/verification.md:365` | `N` | «No se versiona como test» (prueba con agentes reales) |
| `docs/verification.md:386, 391, 398, 403, 414, 418` | `H` | Decisión: sin tests automáticos del harness |
| `.claude/agents/implementer.md:3` | `S` | `description`: tests solo de las features `app` |
| `.claude/agents/implementer.md:41` | `N` | Condicional: «si la task incluye un test» |
| `.claude/agents/implementer.md:59, 63, 279` | `S` | Test solo en feature `app` (o comprobación en `harness`) |
| `.claude/agents/implementer.md:185-187, 191-193, 196-197, 205` | `S` | Cobertura del 100% de `<d>` |
| `.claude/agents/leader.md:189` | `H` | Regla de evidencia al lanzar al reviewer: `harness` sin tests |
| `.claude/agents/reviewer.md:26, 55, 158-160, 190` | `S` | Test solo en feature `app` |
| `.claude/agents/reviewer.md:28, 31, 164` | `H` | Feature `harness`: sin tests, pruebas manuales; ejemplo de comprobación |
| `.claude/agents/reviewer.md:49, 123, 125-126, 128, 131, 133, 140, 180-181` | `S` | Tests de cobertura y forma de la cobertura de `<d>` |
| `.claude/agents/reviewer.md:324` | `N` | «Nunca apruebes con tests rojos»: prohíbe, no exige |
| `.claude/agents/reviewer.md:326` | `S` | Evidencia por ámbito: test para el código del sistema |
| `.claude/agents/spec_author.md:3, 19` | `N` | Prohíbe al `spec_author` escribir tests |
| `.claude/agents/spec_author.md:76, 117` | `S` | Remediación (sistema) y test en feature `app` |
| `.claude/agents/spec_author.md:119` | `H` | Criterio `harness` que pide tests: se cubre con comprobaciones reproducibles |
| `frontend/docs/conventions.md:13, 15, 23, 29` | `S` | Tests de `frontend/` |
| `backend/docs/conventions.md:13, 15, 23, 29` | `S` | Tests de `backend/` |

Las líneas son las de la raíz de `stage` (el draft aplicado), no las del repositorio
actual.

## Trazabilidad

`<S>` = raíz de `stage` para los archivos de enforcement (agentes, skill, `CLAUDE.md`,
scripts); el repositorio para el resto. Las filas de R33, R35, R36, R38, R39 y R72
quedan «pendientes de promoción/cierre» con lo que ya se puede comprobar.

| R<n> | Comprobación (comando o inspección) | Resultado esperado | Resultado obtenido |
|------|-------------------------------------|--------------------|--------------------|
| R1 | V1: lectura de `docs/verification.md`, «Tests automáticos del harness» | Existe dentro de «Verificación del harness» con el texto de §3 (sin tests automáticos, 2026-12-09, «del humano») | Presente, tras «Scripts de acción humana» y antes de «Anti-patrones» |
| R2 | V2: misma subsección | Motivos numerados y alternativas descartadas con su motivo | 3 motivos numerados; 2 alternativas descartadas con motivo |
| R3 | V3: `grep -n "Q1: opción A" specs/26-…/history.md` y V1 | Intervención con fecha 2026-12-09; V1 dice opción A y esa fecha | La intervención existe (línea 32, 2026-12-09, `pedido de cambio`); V1 dice 2026-12-09 y «no llevan tests automáticos» |
| R4 | V4: lectura de `docs/architecture.md`, «Decisiones» | Subsección «Tests automáticos de los scripts del harness» con frase y remisión | Presente con la frase y la remisión a `docs/verification.md` |
| R5 | V5: lectura de `docs/verification.md`, «Verificación del harness» (entrada y punto 2) | Texto de §5.2 | Presente |
| R6 | V6: lectura de «Dos ámbitos» | `scope: harness` y `scope: app` y párrafo con las dos remisiones | Presentes |
| R7 | V7: lectura de `<S>/.claude/agents/reviewer.md`, paso 3 | Texto de §5.13 | Presente («Mientras el harness no tenga tests automáticos…», «No pidas tests…») |
| R8 | V8: plantilla del veredicto; `grep -n "Trazabilidad requirements" <S>/.claude/agents/reviewer.md` | Sección y formatos de §5.13; grep: encabezado y párrafo nuevo | Líneas 157 (`## Trazabilidad requirements ↔ evidencia`) y 194 (párrafo nuevo); tabla de cinco columnas presente |
| R37 | V37: `grep -n "Añadir test para R3" <S>/.claude/agents/reviewer.md`; `grep -n "Añadir un test para R2" …` | El primero sin salida (1); el segundo, la línea con «(feature `app`)» | Primero: sin salida, código 1; segundo: `190:1. Añadir un test para R2 (feature `app`).` |
| R9 | V9: lectura de `docs/specs.md`, «Scope de una feature», «Ámbito de un `R<n>`» | Ámbito = `scope`; ni deducido ni marcado; excepción de remediación | Presente |
| R10 | V10: lectura de «Trazabilidad (regla dura)» | Tabla de tres filas (`app`, `harness`, remediación) | Presente |
| R11 | V11: misma sección | Los dos formatos (lista y tabla de cuatro columnas) | Presentes |
| R12 | V12: `grep -n "verificable" docs/specs.md` | Viñeta por `scope`; ninguna «verificable por al menos un test concreto.» sola | Líneas 306 (viñeta por `scope`) y 417; ninguna frase antigua |
| R13 | V13: `grep -n "Tests verdes" docs/specs.md`; `grep -n "verde para cerrar" docs/specs.md` | Sin salida (código 1); el segundo da la fila | **Discrepancia del spec:** el primero devuelve la línea 442 (`\| R1 \| \`grep -n "Tests verdes" docs/specs.md\` \| …`), que es el ejemplo literal del formato `harness` copiado de `design.md` §5.1; la fila de la regla fija (línea 13, «`./init.sh` verde para cerrar») no contiene «Tests verdes». El segundo grep da la línea 13. Ver «Observaciones» |
| R14 | V14: lectura de «Trazabilidad (regla dura)» | Viñeta del criterio que pide tests en una feature `harness` | Presente |
| R15 | V15: lectura de `AGENTS.md`, paso 7 | Texto de §5.6 | Presente (líneas 99-101) |
| R16 | V16: `grep -n -i "pruebas verdes\|bloque de tests" AGENTS.md` y lectura | Sin salida (1); regla de §5.6 | Sin salida, código 1; regla presente (líneas 65-67) |
| R17 | V17: `grep -n "process_implementer.md" README.md` | Fila de §5.7 | Línea 74 con la fila de §5.7 |
| R18 | V18: lectura de `docs/conventions.md`, «Tests» | Viñeta de §5.4 con las dos remisiones | Presente |
| R19 | V19: lectura de `<S>/.claude/agents/implementer.md`, paso 6; `grep -n "mapa" …` y `grep -n "R<n>.*test" …` (equivalente al `-F 'R<n> → test'`, ver «Observaciones») | Texto de §5.12; greps sin salida | Paso 6 presente; ambos greps sin salida, código 1 |
| R20 | V20: `grep -n "acompañad" <S>/.claude/agents/implementer.md` | Solo la regla de §5.12 | `279:- ✅ En una feature `app`, todo código va acompañado de su test, y en una` |
| R21 | V21: `grep -n "^description:" <S>/.claude/agents/implementer.md` | Línea de §5.12 | `3:description: Trabajador. … Escribe código, los tests de las features app y se autoverifica.` |
| R22 | V22: `grep -n -A4 "DEBE ser verificable" <S>/.claude/agents/spec_author.md` | Regla de §5.14 por `scope` | Líneas 115-119 con la regla por `scope` |
| R23 | V23: lectura de `<S>/.claude/agents/spec_author.md`, «Reglas duras» | Viñeta del criterio que pide tests | Línea 119 |
| R24 | V24: `grep -n -A1 'implementer"' <S>/CLAUDE.md` | Texto de §5.11 | Líneas 32-33 con el texto de §5.11 |
| R25 | V25: comparación del frontmatter de los cinco archivos entre repo y `<S>` (`diff` de las líneas entre `---`) | Solo cambian `description` de `implementer.md` y `argument-hint` de `import-issue.md` | Solo esas dos claves difieren; `reviewer`, `spec_author` y `leader`: sin diferencias |
| R26 | V26: lectura de `docs/architecture.md`, «Decisiones» | Subsección con decisión y motivos | Presente |
| R27 | V27: misma subsección | Viñeta «Alcance» sobre la herramienta `PowerShell` | Presente |
| R28 | V28: misma subsección; `ls specs/3-…/design.md`; `grep -n "D2 \|D4 \|Alternativas descartadas (v8)" specs/3-…/design.md` | Ruta, D2, D4 y alternativa 3 citadas; archivo y anclas existen | Citadas; el archivo existe; anclas en las líneas 375 (D2), 377 (D4) y 1190 («Alternativas descartadas (v8)») |
| R29 | V29: lectura de `docs/conventions.md`, «Scripts» | Viñeta de §5.4 | Presente |
| R30 | V30: búsqueda de «test» (§6.1) en `<S>` | Ninguna línea `X` | 149 líneas; X=0 |
| R31 | V31: tabla de «Búsqueda de «test»» de este informe | Clasificación de cada línea y totales | Tabla completa; S=99, H=29, N=21, X=0 (el reviewer debe repetirla sobre el repo tras la promoción) |
| R32 | V32: lectura de `docs/index.md`, «Flujo y configuración»; `./init.sh` en `<S>` | Dos filas de §5.8 en su sitio; sin `[FAIL]` de enlaces | `comprobación reproducible` entre `Closes #<issue>` y `coverage`; `scope` entre `ronda` y `serie`; `init`: 127 enlaces válidos, código 0 |
| R33 | V33: `git log --format='%h %(trailers:key=Agente,valueonly)' origin/main..HEAD -- CLAUDE.md .claude/ scripts/init.mjs scripts/issue_import.mjs`; `ls -R specs/26-…/draft/` | Un solo commit con `humano`; los ocho `.draft` | **Pendiente de promoción.** Hoy: los ocho `.draft` existen (`ls -R draft/`) y `git status` no muestra cambios en los ocho destinos |
| R34 | V34: tablas de trazabilidad de este informe y de `process_reviewer.md` | Formato `harness` de §5.1, al menos una fila por `R<n>` | Esta tabla tiene al menos una fila por cada `R<n>` de R1 a R73 (el reviewer debe añadir la suya) |
| R35 | V35: `git diff --name-only origin/main...HEAD` | Solo los archivos de `design.md` §2 y `specs/26-…/` | **Pendiente de cierre.** Hoy (con el worktree, `git diff --name-only origin/main`): `AGENTS.md`, `README.md`, `docs/{architecture,conventions,index,protocol,specs,verification}.md` y `specs/26-…/*`; el `draft/` sin versionar; sin otros archivos |
| R36 | V36: `./init.sh` al cerrar | Código 0 | **Pendiente de cierre.** Hoy: `./init.sh` código 0 (con el draft sin promover) y en `stage` código 0 |
| R38 | V38: `node scripts/draft_flow.mjs check 26-…` tras la promoción | Código 0 sin `[PEND]` | **Pendiente de promoción.** Hoy: código 1 con los ocho destinos `modificado` |
| R39 | V39: `ls specs/26-…/draft` al cerrar | `ls` falla | **Pendiente de cierre (T19).** Hoy el `draft/` existe con ocho `.draft` |
| R40 | V40: lectura de `docs/specs.md`, «`feature.json`» | Fila `scope` y `"scope"` en el ejemplo | Presentes |
| R41 | V41: misma sección | Párrafo de §5.1 | Presente |
| R42 | V42: lectura de «Dar de alta una feature» | Paso 1 con `scope` | Presente |
| R43 | V43: `grep -n "scope" docs/conventions.md` | Línea de campos vigentes de §5.4 | `41:`acceptance`, `issue` (opcional) y `scope` (opcional). …` |
| R44 | V44: arnés L13 | Código 1 y [FAIL] con archivo y `scope` por cada valor | Cumple con "otro", "Harness", null y 1 (ver arriba) |
| R45 | V45: arnés L14; `./init.sh` en `<S>` | Sin [FAIL] con `scope`; `init` verde | Cumple con "harness", "app" y sin `scope`; `init` código 0 |
| R46 | V46: arnés L1, L2 y L11 | Lo de esos casos | Cumple (scope app/harness; claves en el orden esperado) |
| R47 | V47: arnés L3, L4 y L5 | Lo de esos casos | Cumple |
| R48 | V48: arnés L6 y L7 | Lo de esos casos | Cumple («no define su scope»; no se crea nada) |
| R49 | V49: arnés L8 y L9 | Lo de esos casos | Cumple («define un scope no válido» con el valor; «más de una vez») |
| R73 | V73: arnés L10 | Lo de L10 | Cumple («no coincide con el scope "app"») |
| R50 | V50: arnés L12 | Lo de L12 | Cumple (código 1, mensaje exacto, sin `specs/`) |
| R51 | V51: lectura de `docs/specs.md`, «Scope de un issue importado» | Formato de la línea, `--scope`, tabla de siete filas y mensajes iguales a `resolveScope` | Presente; los siete mensajes coinciden con las salidas del arnés (L6-L10, L12) |
| R52 | V52: lectura de «Scope de una feature» | Tabla con `harness` y `app` | Presente |
| R53 | V53: misma sección | Viñetas «Quién lo escribe» y «Features sin `scope`» | Presentes |
| R54 | V54: misma sección | Viñeta «Una feature `app` y la documentación» con tres subviñetas | Presente |
| R55 | V55: misma sección | Viñeta «Una feature `harness` y el código» | Presente |
| R56 | V56: `grep -n "scope" docs/protocol.md` | Las dos frases de §5.5 | Líneas 307 (`scope: "app"`) y 397 (`scope: "harness"`) (más tres coincidencias previas de `out_of_scope`) |
| R57 | V57: `grep -rn "harness o sistema" AGENTS.md README.md CLAUDE.md CHECKPOINTS.md docs .claude/agents .claude/commands frontend/docs backend/docs` en `<S>` | Sin salida (1) | Sin salida, código 1 |
| R58 | V58: lectura de `<S>/.claude/agents/leader.md`, «¿Harness o app?» | Texto de §5.15 | Presente |
| R59 | V59: «Feature de remediación» | Viñeta `scope`: `app` | Presente |
| R60 | V60: lectura de «Importar issues»; `grep -n -i "etiqueta" <S>/.claude/agents/leader.md <S>/.claude/commands/import-issue.md <S>/scripts/issue_import.mjs` | Pasos 1 y 2 de §5.15; grep sin salida (1) | Presentes; grep sin salida, código 1 |
| R61 | V61: `grep -n "^## Issues sugeridos" <S>/.claude/agents/leader.md` y lectura | Sección de §5.15 | Línea 466, con el texto de §5.15 |
| R62 | V62: Caso A, paso 5 | Párrafo sobre «Documentación que se corrige» | Presente |
| R63 | V63: Caso B, paso 5 | Texto con el `scope` y la regla de evidencia | Presente |
| R64 | V64: lectura de `<S>/.claude/commands/import-issue.md` | Paso 3 de §5.16 | Presente |
| R65 | V65: `grep -n "^argument-hint:" <S>/.claude/commands/import-issue.md` | `argument-hint: <id del issue> [--scope harness\|app]` | `3:argument-hint: <id del issue> [--scope harness|app]` |
| R66 | V66: `<S>/.claude/agents/spec_author.md`, «Reglas duras» | Viñeta sobre `app` y documentación | Presente |
| R67 | V67: misma sección | Viñeta sobre `harness` y código | Presente |
| R68 | V68: `<S>/.claude/agents/implementer.md`, «Reglas duras» | Viñeta sobre `app` y documentación | Presente |
| R69 | V69: misma sección | Viñeta sobre `harness` y código | Presente |
| R70 | V70: `<S>/.claude/agents/reviewer.md`, paso 6 | Subviñeta sobre `app` | Presente |
| R71 | V71: misma lectura; plantilla del veredicto | Subviñeta sobre `harness`; sección «Issues sugeridos (si aplica)» | Presentes |
| R72 | V72: `node -e "console.log(require('./specs/26-…/feature.json').scope)"` al cerrar | `harness` | **Pendiente de cierre (T19).** `feature.json` aún no lleva `scope` (el `init` vigente lo rechazaría antes de la promoción, `design.md` §4.6) |

## Observaciones

- **V13 / R13 (inconsistencia del spec).** `design.md` §5.1 manda copiar, en el formato
  `harness` de «Trazabilidad (regla dura)», un ejemplo cuya fila R1 contiene
  literalmente `grep -n "Tests verdes" docs/specs.md`. Eso hace que la comprobación V13
  (`grep -n "Tests verdes" docs/specs.md`, esperado «sin salida») devuelva esa línea
  (442). Se mantuvo el texto del design tal cual, porque la regla dura no permite
  cambiar su contenido, y se dejó constancia aquí. La regla fija de cierre cumple R13.
  Si el humano o el reviewer quieren que V13 dé código 1 literal, basta cambiar el
  ejemplo (p. ej. por otra cadena) en `design.md` §5.1 y en `docs/specs.md` (un pedido
  de cambio al spec).
- **Guard, falso positivo de lectura.** Un `grep -n -F 'R<n> → test' …` (V19) fue
  bloqueado por el guard («`→` no está en agent_write_paths»): lo interpretó como una
  redirección. No se esquivó con codificaciones; la comprobación se hizo con
  `grep -n "mapa"` y `grep -n "R<n>.*test"`, sin salida. Conviene que el reviewer use
  esa forma o lo anote como hallazgo del guard (no es de esta feature).
- Ningún `[FAIL]` ni acción humana pendiente. Todo el contenido de los ocho archivos
  de enforcement está solo en el draft.
- Cada paso `T<n>` de `tasks.md` está marcado `[x]` salvo T18 y T19, que se cierran
  al entregar este informe y tras la promoción respectivamente.

## Limpieza

La raíz de `stage` (`…\scratchpad\stage`) y los arneses (`…\scratchpad\harness\`) están
fuera del repositorio y no se versionan; se borran al entregar este informe.

## Cierre (T19, tras el `APPROVED` de la vuelta 1/3)

**Resultado del cierre:** done. Ejecución de cierre según `design.md` §4.6 y
`.claude/agents/implementer.md` (paso 8). Sin scripts de acción humana: el guard no
bloqueó ninguna acción y `progress/human_actions/26-definir-como-se-verifica-el-harness/`
no existe.

| Comprobación | Comando | Esperado | Obtenido |
|--------------|---------|----------|----------|
| V72 / R72 | `node -e "console.log(require('./specs/26-definir-como-se-verifica-el-harness/feature.json').scope)"` | `harness` | `harness` (escrito tras `status`, antes de `issue`) |
| V38 / R38 | `node scripts/draft_flow.mjs check 26-definir-como-se-verifica-el-harness` (antes de borrar) | código 0, sin `[PEND]` | `[OK] … sin cambios pendientes`, código 0 |
| V39 / R39 | `rm -r specs/26-definir-como-se-verifica-el-harness/draft` y `ls specs/26-definir-como-se-verifica-el-harness/draft` | borrado sin bloqueo del guard; `ls` falla | `rm` con código 0; `ls`: «No such file or directory» |
| V35 / R35 | `git diff --name-only origin/main...HEAD` (`origin/main` = `70ed81a`) | solo archivos de `design.md` §2 y `specs/26-…/` | 16 archivos de §2 (`.claude/agents/{implementer,leader,reviewer,spec_author}.md`, `.claude/commands/import-issue.md`, `AGENTS.md`, `CLAUDE.md`, `README.md`, `docs/{architecture,conventions,index,protocol,specs,verification}.md`, `scripts/init.mjs`, `scripts/issue_import.mjs`) y el resto bajo `specs/26-…/`; nada más |
| V36 / R36 | `./init.sh` (con `scope: harness`, `status: done` y sin `draft/`) | código 0 | código 0, 0 líneas `[FAIL]`, `[OK] Entorno listo` |
| V33 / R33 | confirmado por el reviewer (commit `d203647` con `Agente: humano`, único sobre los ocho destinos) | un commit del humano | sin cambios desde entonces |

Cierre de la sesión: `tasks.md` con T1-T19 en `[x]`; `feature.json` con
`"status": "done"` y `"scope": "harness"`; resumen en la Bitácora de `history.md`
con las intervenciones del humano copiadas literalmente; Sesión actual vuelta a la
plantilla; `specs/26-…/draft/` borrado. Observaciones no bloqueantes del reviewer
(V13 autocontradictoria por el ejemplo con «Tests verdes»; V33 con `%(trailers…)`;
falsos positivos del guard con `→` y heredocs encadenados) anotadas en la Bitácora.
No hay `## Issues sugeridos` nuevos.
