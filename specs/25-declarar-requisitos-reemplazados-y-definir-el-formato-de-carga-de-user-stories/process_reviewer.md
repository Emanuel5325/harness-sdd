# Review — feature 25-declarar-requisitos-reemplazados-y-definir-el-formato-de-carga-de-user-stories

**Veredicto:** APPROVED
**Vuelta:** 2/3

Feature del **harness** (`docs/verification.md`, «Verificación del harness»): la
evidencia de cada `R<n>` es una comprobación reproducible, repetida por el reviewer
de forma independiente sobre el repo **ya promovido** (commit `bb04cc2`,
`Agente: humano`, que promueve `scripts/issue_import.mjs` de la vuelta 2/3).

Cambios desde la vuelta 1/3 (`git diff 4378506 HEAD --stat`): `scripts/issue_import.mjs`
(+ su draft, idénticos según `diff`), `docs/index.md` (una fila), `history.md`,
`process_implementer.md` y este informe. El resto de documentos y agentes no cambió:
las inspecciones de la vuelta 1/3 siguen valiendo, y las comprobaciones ejecutables se
repitieron.

Herramientas del reviewer, fuera del repo (no versionadas), en
`C:\Users\rogar\AppData\Local\Temp\claude\s\822639626762\scratchpad\rev25\`:

- `rv.mjs <raíz del repo>`: casos de `createFeature`, `importIssue` (con `fetch`
  falso), `formatProblems`, `dependencies` y `topoOrder` en raíces temporales, más la
  plantilla y el ejemplo de `docs/user-stories.md`. Vuelta 2/3: **82 PASS, 0 FAIL**
  (en la 1/3: 81 PASS, 1 FAIL en R51 CRLF).
- `r57crlf.mjs <raíz del repo>`: ejemplo de la guía con saltos CRLF, con y sin la
  línea `# <título>`. Vuelta 2/3: `R56 (CRLF) contiene \r\n: true`,
  `R57 (CRLF) contiene \r\n: true`, `R57 description igual a R56: true`, código 0.
- Casos nuevos de `stripTitleLine` (ejecutados en línea con
  `node --input-type=module -e`, importando `scripts/issue_import.mjs` del repo; 14
  casos, **TODO PASS**, código 0):

| Caso | Esperado | Obtenido |
|------|----------|----------|
| `"# T\r\n## Historia\r\n\r\n- a\r\n"` | `"## Historia\r\n\r\n- a\r\n"` | PASS |
| `"# T\n## Historia\n\n- a\n"` | `"## Historia\n\n- a\n"` | PASS |
| CRLF sin título / LF sin título | body sin cambios | PASS / PASS |
| `"\r\n  \r\n#  T  \r\n## H\r\nx"` (blancos antes, espacios en el título) | `"## H\r\nx"` | PASS |
| `"\n\n# T\n## H"` | `"## H"` | PASS |
| `"# T\r## H\rx\r"` (solo `\r`) | `"## H\rx\r"` | PASS |
| `"\r\n# T\n## H\r\nx\ry\n"` (mezcla) | `"## H\r\nx\ry\n"` | PASS |
| `"# T"` (sin terminador) | `""` | PASS |
| `"# Otro\r\n## H\r\n"` (título distinto) | sin cambios | PASS |
| `"## T\r\n## H\r\n"` (nivel 2) | sin cambios | PASS |
| `""`; `"\r\n \r\n"` | sin cambios | PASS / PASS |
| `"# T\r\n# T\r\nx"` | solo la primera: `"# T\r\nx"` | PASS |

Inspección de la corrección (`scripts/issue_import.mjs:285-303`): la detección no
cambia (primera línea no vacía, `headingOf` nivel 1, texto igual al título con
`trim`); el corte avanza `i + 1` veces el regex `/\r\n|\r|\n/g`, el mismo separador
que `splitLines` (l. 200), y devuelve `body.slice(end)`: el resto del body queda
byte a byte. El `trim()` de `createFeature` (l. 454) da el recorte de los extremos
que pide R51.

Importación real con `gh` (vuelta 2/3), `node scripts/issue_import.mjs import 25 --root`
sobre la copia de `mkroot.mjs` (`rev25\real_v2`): código 0;
`[SKIP]  #13 ya importado en specs/13-remediacion-…/ (dependencia de #25)` y
`[OK]    feature specs/25-…/ creada desde el issue #25 (pending, order 130)`;
`feature.json` con 10 criterios y `description` que empieza por `## Historia`.
`git status --porcelain` del repo vacío después.

## Trazabilidad requirements ↔ comprobaciones

«Insp.» = inspección del archivo indicado. «rv» = caso de `rv.mjs` (vuelta 2/3).
«strip» = tabla anterior.

| R | Comprobación | Esperado | Obtenido |
|---|--------------|----------|----------|
| R1 | Insp. `docs/specs.md:360-369` | Sección «Requisitos reemplazados»; `## Requisitos reemplazados` de nivel 2 al final | [x] |
| R2 | Insp. `docs/specs.md:377-389` | Cuatro columnas en orden, `ninguno`, ejemplo con filas | [x] |
| R3 | Insp. `docs/specs.md:391-395` | Frase exacta | [x] |
| R4 | Insp. `docs/specs.md:371-376` | Definición, «(solo …)», no listados vigentes | [x] |
| R5 | Insp. `docs/specs.md:397-401` | Aprobación del spec; solo `in_progress`/`done` | [x] |
| R6 | Insp. `docs/specs.md:403-408` | Tres títulos históricos | [x] |
| R7 | Insp. `.claude/agents/spec_author.md:31-33`, `:80-82`, `:99-105` | Buscar y completar la sección | [x] |
| R8 | Insp. `spec_author.md:142-143`, `:152-154`; `docs/specs.md:90-92` | Sección en el informe | [x] |
| R9 | Insp. `.claude/agents/leader.md:154-158` | Transmitir la sección con las preguntas | [x] |
| R10 | Insp. `.claude/agents/reviewer.md:248-263` | `reemplazado por <feature> <R<m>>`, sin `NEEDS_HUMAN` | [x] |
| R11 | Insp. `reviewer.md:264`, `:279` | No figura → `NEEDS_HUMAN` | [x] |
| R12 | Insp. `reviewer.md:222-226`, `:265-266`, `:278` | Contradicción con listado no es `ESCALATE` | [x] |
| R13 | Insp. `.claude/agents/merger.md:88-95` | Listado → sin `escalate` | [x] |
| R14 | Insp. `merger.md:96-100` | No listado → `escalate` | [x] |
| R15 | Insp. `docs/protocol.md:157-159`, `reviewer.md:268-270`, `merger.md:101-103` | Filas parciales | [x] |
| R16 | Insp. `docs/protocol.md:133-159` | Quién/qué y efecto | [x] |
| R17 | `grep -rn "Formato del body de un issue importable"` fuera de `specs/`; `docs/specs.md:201` | 0 coincidencias; existe «Formato de una user story» | [x] |
| R18 | Insp. `docs/specs.md:209-211` | Título en el título del issue | [x] |
| R19 | Insp. `docs/specs.md:213-220` | Cuatro secciones y rótulos | [x] |
| R20 | Insp. `docs/specs.md:221-229` | Texto normalizado | [x] |
| R21 | Insp. `docs/specs.md:231-232` | Opcionales en `description` | [x] |
| R22 | Insp. `docs/specs.md:234-240`; rv «R22/R45/R46» | Cinco ejemplos; el importador las rechaza | [x] |
| R23 | Insp. `docs/specs.md:249-257` | Tabla de volcado | [x] |
| R24 | Insp. `docs/specs.md:259-281` | Errores, atomicidad, todos a la vez | [x] |
| R25 | Insp. `docs/specs.md:205-207` | Plantilla y guía | [x] |
| R26 | Insp. `docs/specs.md:283-296` | Decisión registrada | [x] |
| R27 | rv «R27 …», «raíz vacía», lote C→B→A; real `import 25` | Mayor + 10, de 10 en 10; 10 sin features | [x] 140; 10; 140/150/160; real `order 130` |
| R28 | rv «R28 claves exactas» | `name,order,title,description,status,issue,acceptance` | [x] |
| R29 | `ls docs/user-stories.md` | Existe | [x] |
| R30 | Insp. `docs/user-stories.md:7` | Título y body | [x] |
| R31 | Insp. `docs/user-stories.md:14-31` | Secciones, remite a `docs/specs.md` | [x] |
| R32 | Insp. `docs/user-stories.md:33-57` | 1 aceptada, 3 o más rechazadas | [x] 1 y 6 |
| R33 | Insp. `docs/user-stories.md:59-65` | Crear con la plantilla | [x] |
| R34 | Insp. `docs/user-stories.md:67-90` | Orden de carga de varios issues | [x] |
| R35 | Insp. `docs/user-stories.md:98-108` | Todos los errores, corregir y reimportar | [x] |
| R36 | rv «R36 …» (3 casos) | Un bloque `markdown`; `json` con `title`, `acceptance`, `order` | [x] |
| R37 | rv «R37 …» (2 casos) | Mismas secciones y rótulos que la plantilla | [x] |
| R38 | `grep -n user-stories README.md` | Enlace | [x] `README.md:49` |
| R39 | Insp. `docs/knowledge/index.md:12-13` | Enlace antes de «## Módulos» | [x] |
| R40 | Insp. `docs/index.md:126`, `:128`, `:155`, `:160` | Tres entradas; `issue_import.mjs` → «Formato de una user story» | [x]; `./init.sh`: «131 enlaces locales apuntan a archivos existentes» |
| R41 | Insp. `AGENTS.md:38` | Fila de `docs/user-stories.md` | [x] |
| R42 | Insp. `docs/structure.md:19` | Árbol con `user-stories.md` | [x] |
| R43 | rv «R43/R44 …», «R43 sin carpeta» | Código 1, sin carpeta | [x] |
| R44 | rv «R43/R44 …», «R44 cuatro secciones …» | Cabecera + líneas en orden | [x] |
| R45 | rv «R22/R45/R46», «R45 sin carpeta» | Código 1, sin carpeta | [x] |
| R46 | rv «R22/R45/R46» | `  - línea <k>: «…» no es un criterio …` | [x] |
| R47 | rv «R47/R65 orden …» | Secciones, «Depende de», líneas | [x] |
| R48 | rv «R48 …» (3 casos) | Mensaje de R13 de `202612052042-…`, tras el bloque de formato | [x] |
| R49 | rv «R49 otro orden + opcional» | Crea | [x] |
| R50 | rv «R50 acceptance recortado y en orden» | `["Primero","Segundo"]` | [x] |
| R51 | rv «R51 sin la línea # título», «título distinto», «CRLF: resto del body intacto»; strip (14 casos); insp. `scripts/issue_import.mjs:285-303`, `:454` | Body sin la línea `# <título>`, resto intacto, recortado; con CRLF y con LF | [x] PASS en todos (en la vuelta 1/3 fallaba con CRLF) |
| R52 | rv «R52 …» | Front matter con `name`, `about`, `title`, `labels` | [x] |
| R53 | rv «R53 …» | Cuatro `##` en orden, sin título, un criterio | [x] |
| R54 | rv «R54 sin <!-- ni <...>» | Sin comentarios ni `<…>` | [x] |
| R55 | rv «R55 plantilla sin modificar» | Crea sin error | [x] |
| R56 | rv «R56 …» (4 casos); `r57crlf.mjs` | Igual al ejemplo; en CRLF conserva `\r\n` | [x] |
| R57 | rv «R57 precedido de # título»; `r57crlf.mjs` | `description` igual a R56, con LF y con CRLF | [x] LF: igual; CRLF: `R57 description igual a R56: true` |
| R58 | Insp. `README.md:44-51`, `:56-60` | Plantilla y «Adoptarlo» | [x] |
| R59 | Insp. `.claude/commands/import-issue.md:18-29` | Todo el stderr, no tocar `specs/`, no reintentar | [x] |
| R60 | Insp. `leader.md:436-449` | Misma conducta | [x] |
| R61 | `git show --stat bb04cc2` (solo `scripts/issue_import.mjs` e `history.md`, trailer `Agente: humano`); `git show --stat b0f5cac` (destino sin tocar: solo draft, `docs/index.md`, informes); `diff` destino ↔ draft idénticos; `node scripts/draft_flow.mjs check <name>` | Destinos solo por promoción; `check` 0 | [x] «sin cambios pendientes», código 0 |
| R62 | `process_implementer.md` «Checklist por R<n>» y «Vuelta 2/3»; este informe | Una comprobación por `R<n>` | [x] |
| R63 | — | `draft/` borrado y `./init.sh` 0 al cerrar (T17) | Pendiente del cierre tras `APPROVED`, según indica el leader; hoy `./init.sh` 0 |
| R64 | Insp. `docs/specs.md:242-247`; rv `dependencies` (11 casos) | `#<n>` o «ninguna», solo «Depende de» | [x] |
| R65 | rv «R47/R65 …» | Línea de R65 | [x] |
| R66 | rv «R66 …» (5 casos) | Línea de R66; variantes de «ninguna» válidas | [x] |
| R67 | rv «R67 fetch 3,2,1», «fetch no pide importados»; real `import 25` | Consulta el lote, no los importados | [x] |
| R68 | rv «R68 [SKIP] importado»; real `import 25` | Línea `[SKIP]` de R68 | [x] |
| R69 | rv «R69 …» (2 casos) | `[SKIP]` de cerrado | [x] |
| R70 | rv lote, desempate, `topoOrder` | Topológico con desempate | [x] |
| R71 | rv «R71 ciclo …» (4 casos) | Mensaje exacto, nada creado | [x] |
| R72 | rv «R72 …»; insp. limpieza `scripts/issue_import.mjs:561` | Código 1 sin crear nada | [x] |
| R73 | rv «R73/R81 informe único …» | Orden por issue, ciclo al final | [x] |
| R74 | rv «R74 --name solo para <id>» | `1-uno-dep`, `2-x` | [x] |
| R75 | rv «R75 carpeta de dependencia ocupada» | Mensaje, nada creado | [x] |
| R76 | Real `import 25`; rv «R76 formato de línea» | Línea `[OK]` de R76 | [x] código 0 |
| R77 | rv «R77 no consulta #77» | `fetch` solo `[1]` | [x] |
| R78 | rv «R78 a fetch solo enteros»; insp. `scripts/issue_import.mjs:121` | Solo enteros | [x] |
| R79 | Insp. `import-issue.md:8-17`, `:30-38`; `leader.md:424-435`, `:450-457` | Lote, `[SKIP]`, atomicidad, informe | [x] |
| R80 | Insp. `docs/specs.md:298-303`, `:124`; `docs/user-stories.md:92-96` | Motivo del + 10 | [x] |
| R81 | rv «R73/R81 …», «IssueEnvError …», «<id> ya importado», «fetch(<id>) lanza» | Acumula; corta solo por entorno o `<id>` | [x] |

## Cambio en `docs/index.md`

`docs/index.md:149`: fila `lote` en orden alfabético (entre `línea de resultado` y
`modo merge`), definición coherente con el término «Lote» de `requirements.md:43`
(transitivo, sin importados ni cerrados, todo o nada, orden topológico, `order` de 10
en 10) y enlaces a `docs/specs.md` «Formato de una user story» (`docs/specs.md:201`)
y `docs/user-stories.md` «Varios issues» (`docs/user-stories.md:67`). `./init.sh`:
131 enlaces locales válidos. Atiende la observación no bloqueante de la vuelta 1/3.

## Tasks completas

- T1-T15, T18, T19: [x]
- T16: [ ] en `tasks.md`, justificada en `process_implementer.md` («Tasks»). Su
  condición se cumple: `node scripts/draft_flow.mjs check <name>` sale con 0 y los
  destinos están en commits `Agente: humano` (`4378506` y `bb04cc2`).
- T17: [ ] justificada (cierre tras `APPROVED`; R63), no exigida en esta vuelta.

## Checkpoints

- C1: [x] Archivos base y documentos obligatorios presentes; toda `specs/<name>/`
  con `feature.json` e `history.md`; `./init.sh` código 0.
- C2: [x] Una sola `in_progress`; commits en `25_declarar-…`; `git diff --name-only
  origin/main...HEAD` solo toca `specs/25-…/` y las rutas de design §2 (más
  `docs/index.md`, ya en §2); worktree limpio antes de este informe. «Sesión actual»
  es la de la feature activa (ver observación).
- C3: [x] Sin manifiestos en la raíz; sin `TODO` ni trazas de depuración nuevas.
- C4: [x] `./init.sh` verde; una comprobación por `R<n>` en este informe; sin código
  del sistema.
- C5: [x] Sin archivos sospechosos; la Bitácora del implementer y el cierre van tras
  `APPROVED`.
- C6: [x] Tres archivos del spec; EARS; cada `R<n>` con comprobación; informes en
  `specs/<name>/`.
- C7: [x] `harness.json`, `guard.mjs`, `protocol.mjs`, `"agent": "leader"`,
  `permissions.ask` con `git push` y `gh pr create`; `git config core.hooksPath` =
  `githooks`; no existe `progress/bypass/`.

## `./init.sh`

Código 0 («[OK] Entorno listo. Puedes empezar a trabajar.»); solo los seis `[WARN]`
de `tbd` de `dev_commands`. `node scripts/draft_flow.mjs check <name>`: código 0.

## Salidas del `[FAIL]` y Remediación

No aplica: sin `R<n>` de remediación; `harness.json` y los listados de
vulnerabilidades no cambian; `audit` en `tbd` (sin líneas de vulnerabilidad).

## Tests de cobertura

No aplica: feature del harness, sin tests ni cambios de cobertura.

## Forma de la cobertura

No aplica: no cambia `coverage` ni su configuración.

## Observación no bloqueante

`history.md`, «Sesión actual» → «Próximo paso» sigue diciendo «Lanzar al
`implementer` (vuelta 1/3)». Es un archivo del leader; conviene actualizarlo al
registrar este veredicto.
