# Implementación — feature 25-declarar-requisitos-reemplazados-y-definir-el-formato-de-carga-de-user-stories

**Resultado:** done

Vuelta 2/3 (corrección de R51/R57 con CRLF: ver «Vuelta 2/3» al final). Vuelta 1/3:
feature del **harness**: la evidencia de cada `R<n>` es una comprobación
reproducible (`docs/verification.md`, «Verificación del harness»), no un test.

## Archivos tocados

| Archivo | Acción | Enforcement | Tasks |
|---------|--------|-------------|-------|
| `docs/specs.md` | modificado (sección «Requisitos reemplazados», informes del `spec_author`, «Formato de una user story» con «Orden y dependencias» y «¿Por qué de 10 en 10?», fila `order`) | no | T1, T2, T19 |
| `docs/protocol.md` | modificado (sección «Requisitos reemplazados») | no | T3 |
| `docs/user-stories.md` | creado | no | T4, T19 |
| `README.md`, `docs/knowledge/index.md`, `docs/index.md`, `AGENTS.md`, `docs/structure.md` | modificados | no | T5 |
| `specs/<name>/draft/scripts/issue_import.mjs.draft` | draft (copia de `add` + importador nuevo) | sí | T6, T7, T18 |
| `specs/<name>/draft/_github/ISSUE_TEMPLATE/user-story.md.draft` | draft (nuevo) | sí | T8 |
| `specs/<name>/draft/_claude/agents/{spec_author,leader,reviewer,merger}.md.draft` | draft | sí | T6, T9-T12 |
| `specs/<name>/draft/_claude/commands/import-issue.md.draft` | draft | sí | T6, T13 |
| `specs/<name>/tasks.md`, `history.md`, `process_implementer.md` | marcas, sesión y este informe | no | — |

Ningún archivo de enforcement se modificó en su sitio (`git status` solo muestra los
destinos del draft sin tocar). No hubo bloqueos del guard sobre rutas de mi lista.

## Tasks

T1-T15 y T18-T19 marcadas `[x]`. **T16 y T17 quedan sin marcar, con justificación:**
T16 exige la promoción del draft por el humano y que `node scripts/draft_flow.mjs
check <name>` salga 0 y los destinos queden en un commit `Agente: humano` (el
leader la pide tras este informe); T17 se hace al cerrar la feature, tras el
`APPROVED` del reviewer (borrar `draft/` y `./init.sh` en 0).

## Draft de enforcement

`node scripts/draft_flow.mjs check 25-declarar-requisitos-reemplazados-y-definir-el-formato-de-carga-de-user-stories`
(salida 1, destinos pendientes):

```text
[PEND]  .claude/agents/leader.md (modificado)
[PEND]  .claude/agents/merger.md (modificado)
[PEND]  .claude/agents/reviewer.md (modificado)
[PEND]  .claude/agents/spec_author.md (modificado)
[PEND]  .claude/commands/import-issue.md (modificado)
[PEND]  .github/ISSUE_TEMPLATE/user-story.md (nuevo)
[PEND]  scripts/issue_import.mjs (modificado)
```

Raíz de verificación (`node scripts/draft_flow.mjs stage <name> <dir>`):
`C:\Users\rogar\AppData\Local\Temp\claude\s\822639626762\scratchpad\stage2`
(creada tras el último cambio del draft; se rehace con el mismo comando, con otro
`<dir>` inexistente o vacío, fuera del repo). Resultado de cada comprobación en esa
raíz:

| Comprobación | Resultado |
|--------------|-----------|
| `./init.sh` en la raíz de `stage` | código 0 (solo `[WARN]` de `tbd` de `dev_commands`) |
| Script de casos del importador (`verif.mjs`, fuera del repo; `import`ado el `scripts/issue_import.mjs` de la raíz; raíces temporales con `specs/`; `fetch` falso para los lotes) | **86/86** correctas (tabla «Importador» siguiente) |
| Script de inspección de documentación y agentes (`rcheck.mjs`, fuera del repo) sobre la raíz | PASS de R1-R60 y R64-R81 (lista en «Checklist por R<n>») |
| Importación real con `gh` y `main`, `--root` sobre una copia de los `feature.json` sin el del #25 | `exit 0`; stdout `[SKIP]  #13 ya importado en specs/13-remediacion-.../ (dependencia de #25)` y `[OK]    feature specs/25-.../ creada desde el issue #25 (pending, order 130)`; `feature.json` con 10 criterios y `description` que empieza por `## Historia` |
| Importación real de issues fuera de formato (#4, #3) e inexistente (#99999) con `gh` | `exit 1` cada una; stderr `[harness] el issue #4 no sigue el formato de user story (ver docs/user-stories.md):` + `  - falta la sección obligatoria «Contexto»` + `  - falta la sección obligatoria «Orden y dependencias»` + una línea `  - línea <k>: «[ ] …» no es un criterio con la forma «- [ ] <texto>»` por cada ítem; #99999: `el issue #99999 no existe: …`; `specs/` quedó vacío |

## Importador: casos de design §8 (T14)

Comando: `node verif.mjs <raíz de stage>` (script propio, fuera del repo). Cada fila
fue `PASS`; «obtenido» resume la salida real.

| Caso | Esperado | Obtenido | `R<n>` |
|------|----------|----------|--------|
| Body sin «Contexto» ni «Orden y dependencias» | cabecera + 2 líneas en el orden de R44, sin carpeta | exacto, `specs/` vacío | R43, R44 |
| Criterios `* [ ] a`, `[ ] a`, `- [x] a`, `  - [ ] a`, `- [ ]` y un párrafo | una línea por cada una con su `<k>`, sin carpeta | seis líneas `  - línea 13…18: «…» no es un criterio con la forma «- [ ] <texto>»`, sin carpeta | R22, R45, R46 |
| Sección que falta + sin línea «Depende de» + línea inválida | secciones, luego «Depende de», luego líneas | en ese orden | R47, R65 |
| Cuatro secciones, criterios vacíos | mensaje de R13 de `202612052042-…` | `el issue #8 no tiene criterios de aceptación en formato checklist del body` | R48 |
| Sin «Contexto», criterios vacíos | bloque de R44 y después el de R48, cada uno con `[harness] ` | `…«Contexto»\n[harness] el issue #8 no tiene criterios…` | R48, R73 |
| Secciones en otro orden + «Notas para el spec» | crea la feature | creada, 2 criterios | R49 |
| Body válido con «Orden de carga: 1», backlog máximo 130 | `order` 140; claves exactas; `acceptance` según R50 | `order` 140; `name,order,title,description,status,issue,acceptance`; `["Primero","Segundo","Tercero"]` | R27, R28, R50 |
| Raíz sin features | `order` 10 | 10 | R27 |
| Sin línea «Depende de»; «Depende de: la feature del guard»; «ninguna», «Ninguno.», «NINGUNA.» | línea de R65; línea de R66; las tres válidas | exacto; nada creado | R65, R66, R47 |
| `dependencies` de «#13 integrado en `main`», «#3, #4 y #3», «owner/repo#12», «abc#12», «#012», «ninguna.» | `[13]`, `[3, 4]`, `[]`×4 | idéntico | R64, R78 |
| Lote C → B → A, backlog máximo 130 | A 140, B 150, C 160, en ese orden; `fetch` 3, 2, 1 | idéntico, carpetas y `feature.json` con esos `order` | R27, R67, R70, R76 |
| C depende de #9 y #4 | orden 4, 9, C; `order` 10, 20, 30 sin backlog | idéntico | R70, R27 |
| Dependencia ya importada | `[SKIP]` de R68; `fetch` no la pide | `[SKIP]  #4 ya importado en specs/4-cuatro/ (dependencia de #20)`; `fetch` solo `[20]` | R67, R68 |
| Dependencia `CLOSED` con sus propias dependencias | `[SKIP]` de R69; no se recorren; el `<id>` cerrado sí se importa | `[SKIP]  #5 está cerrado: no se importa (dependencia de #20)`; `fetch` `[20, 5]` | R69 |
| A ↔ B; A que se cita a sí mismo; ciclo que no incluye al `<id>` | R71, nada creado | `#1 → #2 → #1`; `#1 → #1`; `#6 → #7 → #6` | R71 |
| Dependencia inexistente; dependencia con formato inválido | código 1, nada creado de ningún issue | mensajes exactos, `specs/` vacío | R72 |
| Dos issues del lote con formato inválido | dos bloques con cabecera, por número creciente | #2 y luego #3, cada uno con su `[harness] ` | R73 |
| Lote con dependencia inexistente (#2), otra con formato inválido y criterios vacíos (#3), otra con carpeta ocupada (#6) y un ciclo entre otras dos (#5, #8) | una ejecución, todos los errores en el orden de R73, ciclo al final, `fetch` pidió todo lo alcanzable, nada creado | 5 errores en ese orden; `fetch` `1,2,3,4,5,6,8`; solo existe la carpeta previa | R73, R81 |
| `fetch` lanza `IssueEnvError` en una dependencia | solo ese error, nada creado | `gh no está autenticado: x`, nada creado | R81 |
| `<id>` ya importado; `fetch(<id>)` lanza | solo ese error; no pide dependencias | idéntico | R81 |
| `--name x` con una dependencia; slug inválido | solo `<id>` usa `x`; el inválido se rechaza | `1-uno-dep`, `2-x`; `nombre inválido 'X!'` | R74 |
| Carpeta `specs/<d>-<slug>/` existente de una dependencia | R75, nada creado | `ya existe specs/1-uno-dep: importa primero la dependencia #1 con \`node scripts/issue_import.mjs import 1 --name <otro-slug>\` y reintenta` | R75 |
| `#77` en «Bloquea a», «Orden de carga» y «Contexto» | `fetch` no pide 77 | `fetch` solo `[1]` | R77 |
| Dependencia con `#2; rm -rf / #3 \`x\` $(y)` | a `fetch` solo llegan enteros | `[1, 2, 3]` | R78 |
| Body con `# <título>` inicial (LF y CRLF, con espacios) | `description` sin esa línea; con título distinto se conserva (esta fila no comprobaba que el resto del body conserve sus `\r\n`; lo comprueba «Vuelta 2/3») | idéntico | R51 |
| Plantilla sin front matter | crea sin error | creada | R55 |
| Ejemplo de `docs/user-stories.md` (título, un bloque `markdown`, bloque `json`) | `title`, `acceptance`, `description` y `order` según R56; precedido de `# <título>`, igual (R57); mismas secciones y rótulos que la plantilla (R37) | idénticos | R56, R57, R37 |
| `topoOrder` simple, con desempate y con ciclo | `[1,2,3]`, `[4,9,20]`, `{cycle:[1,2,1]}` | idénticos | R70, R71 |

La limpieza ante un fallo de E/S durante la escritura (borrado de las carpetas creadas
en la llamada) no se pudo simular de forma portable; queda cubierta por inspección
del código (`importIssue`, bloque `try`/`catch` de escritura con `fs.rmSync`).

## Checklist por R<n> (T15, R62)

«Inspección» = `node rcheck.mjs <raíz de stage>` (script propio fuera del repo; cada
comprobación busca en el archivo indicado las frases/estructuras que pide el `R<n>`,
tras colapsar espacios). «Importador» = fila de la tabla anterior. Obtenido: `PASS`
en todas.

| R | Comprobación | Esperado | Obtenido |
|---|--------------|----------|----------|
| R1 | Inspección `docs/specs.md`, sección «Requisitos reemplazados» | `## Requisitos reemplazados` como sección de nivel 2 al final de todo `requirements.md` | PASS |
| R2 | Inspección `docs/specs.md` | columnas `Feature de origen`, `R<n> reemplazado`, `R<n> que lo sustituye`, `Motivo`; `ninguno`; ejemplo con filas | PASS |
| R3 | Inspección `docs/specs.md` | frase «Esta feature no reemplaza requisitos de features anteriores.» | PASS |
| R4 | Inspección `docs/specs.md` | definición, «(solo …)», «siguen vigentes» | PASS |
| R5 | Inspección `docs/specs.md` | aprobación del spec aprueba reemplazos; solo `in_progress`/`done` | PASS |
| R6 | Inspección `docs/specs.md` | los tres títulos históricos equivalentes | PASS |
| R7 | Inspección `.claude/agents/spec_author.md` (promovido) | paso 4 del Protocolo y relanzamientos | PASS |
| R8 | Inspección `spec_author.md` y `docs/specs.md` | sección `## Requisitos reemplazados` del informe | PASS |
| R9 | Inspección `.claude/agents/leader.md`, Caso A | transmite la sección del informe | PASS |
| R10 | Inspección `reviewer.md` | `reemplazado por <feature> <R<m>>` y sin `NEEDS_HUMAN` | PASS |
| R11 | Inspección `reviewer.md` | no figura → `NEEDS_HUMAN` | PASS |
| R12 | Inspección `reviewer.md` | contradicción con listado no es `ESCALATE` | PASS |
| R13 | Inspección `merger.md` | listado → sin `escalate`, cita feature y fila | PASS |
| R14 | Inspección `merger.md` | no listado → no aplica y `escalate` | PASS |
| R15 | Inspección `docs/protocol.md`, `reviewer.md`, `merger.md` | regla de filas parciales en los tres | PASS |
| R16 | Inspección `docs/protocol.md`, sección «Requisitos reemplazados» | quién completa, aprueba, usa; efecto | PASS |
| R17 | Inspección `docs/specs.md` | existe «Formato de una user story»; ya no existe «Formato del body de un issue importable» | PASS |
| R18 | Inspección `docs/specs.md` | título en el título del issue | PASS |
| R19 | Inspección `docs/specs.md` | cuatro secciones en orden y rótulos de «Orden y dependencias» | PASS |
| R20 | Inspección `docs/specs.md` | reconocimiento por texto normalizado | PASS |
| R21 | Inspección `docs/specs.md` | secciones opcionales | PASS |
| R22 | Inspección `docs/specs.md` + importador (fila «líneas inválidas») | cinco ejemplos de línea no válida | PASS |
| R23 | Inspección `docs/specs.md` | tabla de volcado | PASS |
| R24 | Inspección `docs/specs.md` | errores documentados, atomicidad y todos a la vez | PASS |
| R25 | Inspección `docs/specs.md` | plantilla y guía | PASS |
| R26 | Inspección `docs/specs.md`, «Orden y dependencias» | decisión registrada | PASS |
| R27 | Importador (lote, backlog 130 → 140/150/160; raíz vacía → 10) + inspección del código | `order` mayor + 10, de 10 en 10 | PASS |
| R28 | Importador («claves exactas») + inspección del código | claves exactas | PASS |
| R29 | `ls docs/user-stories.md` | existe | PASS |
| R30 | Inspección `docs/user-stories.md` | título y body | PASS |
| R31 | Inspección `docs/user-stories.md` | secciones, opcionales, remite a `docs/specs.md` | PASS |
| R32 | Inspección `docs/user-stories.md` | 1 aceptada y 5 rechazadas | PASS |
| R33 | Inspección `docs/user-stories.md` | crear con la plantilla | PASS |
| R34 | Inspección `docs/user-stories.md` | orden de carga de varios issues | PASS |
| R35 | Inspección `docs/user-stories.md` | importar y reintentar, todos los errores | PASS |
| R36 | Inspección + importador (ejemplo completo) | un único bloque `markdown`, `json` con `title`, `acceptance`, `order` | PASS |
| R37 | Importador (misma estructura que la plantilla) | mismas secciones y rótulos | PASS |
| R38 | `grep -n "docs/user-stories.md" README.md` | enlace | PASS |
| R39 | Inspección `docs/knowledge/index.md` | enlace antes de «## Módulos» | PASS |
| R40 | Inspección `docs/index.md` | `user story`, `Requisitos reemplazados`, `user-story.md`, `issue_import.mjs` → «Formato de una user story» | PASS |
| R41 | Inspección `AGENTS.md` | fila de `docs/user-stories.md` | PASS |
| R42 | Inspección `docs/structure.md` | árbol con `user-stories.md` | PASS |
| R43 | Importador (sin «Contexto»…) | código 1, sin carpeta | PASS |
| R44 | Importador + inspección | cabecera y líneas `falta la sección obligatoria` | PASS |
| R45 | Importador (líneas inválidas) | código 1, sin carpeta | PASS |
| R46 | Importador + inspección | `línea <k>: «<texto>» no es un criterio…` | PASS |
| R47 | Importador (orden de problemas) | secciones, «Depende de», líneas | PASS |
| R48 | Importador (criterios vacíos y con bloque de formato) | mensaje de R13 | PASS |
| R49 | Importador (otro orden + opcional) | crea | PASS |
| R50 | Importador (`acceptance`) | texto tras `- [ ]`, sin espacios | PASS |
| R51 | Importador (`# <título>` inicial) y «Vuelta 2/3» (CRLF, resto del body byte a byte) | `description` sin la línea; resto intacto | PASS (vuelta 2, en `stage3`) |
| R52 | Inspección de la plantilla | front matter con `name`, `about`, `title`, `labels` | PASS |
| R53 | Inspección de la plantilla | `##` en orden, sin título, un criterio | PASS |
| R54 | Inspección de la plantilla | sin `<!--` ni `<…>` | PASS |
| R55 | Importador (plantilla sin modificar) | crea sin error | PASS |
| R56 | Importador (ejemplo) | `title`, `acceptance`, `description` | PASS |
| R57 | Importador (ejemplo con `# <título>`) y «Vuelta 2/3» (ejemplo en CRLF) | `description` igual a R56, también en CRLF | PASS (vuelta 2, en `stage3`) |
| R58 | Inspección `README.md` | plantilla mencionada y en «Adoptarlo» | PASS |
| R59 | Inspección `.claude/commands/import-issue.md` | todo stderr, no tocar `specs/`, no reintentar, un pedido | PASS |
| R60 | Inspección `.claude/agents/leader.md`, «Importar issues» | misma conducta | PASS |
| R61 | `node scripts/draft_flow.mjs check <name>` (salida 1, siete destinos) | cambios solo en `draft/`; destinos sin tocar | PASS (la promoción y su commit `Agente: humano` son del humano y el leader) |
| R62 | Este informe | una comprobación por `R<n>` | PASS |
| R63 | — | `draft/` se borra al cerrar (T17) y `./init.sh` en 0 | **Pendiente** al cierre; `./init.sh` hoy: código 0 |
| R64 | Inspección `docs/specs.md`, importador (`dependencies`) | `#<n>` o «ninguna», texto libre, solo «Depende de» | PASS |
| R65 | Importador (sin línea «Depende de») | línea de R65 | PASS |
| R66 | Importador («Depende de» sin referencias) | línea de R66; «ninguna/o» válidas | PASS |
| R67 | Importador (lote C → B → A; dependencia importada) | `fetch` 3, 2, 1; no pide importadas | PASS |
| R68 | Importador (dependencia ya importada) | `[SKIP]` de R68 | PASS |
| R69 | Importador (dependencia `CLOSED`) | `[SKIP]` de R69 | PASS |
| R70 | Importador (lote, 4 y 9, `topoOrder`) | orden topológico con desempate | PASS |
| R71 | Importador (ciclos) | mensaje de R71 | PASS |
| R72 | Importador (inexistente, formato, nada creado) | código 1, nada creado | PASS |
| R73 | Importador (dos bloques, lote mixto) | agrupado por issue, ciclo al final | PASS |
| R74 | Importador (`--name`) | solo `<id>` usa el slug | PASS |
| R75 | Importador (carpeta de dependencia ocupada) | mensaje de R75 | PASS |
| R76 | `main` con `gh` real (#25) + inspección | `[OK]    feature specs/<name>/ creada desde el issue #<n> (pending, order <order>)` | PASS |
| R77 | Importador (`#77` fuera de «Depende de») | no se consulta | PASS |
| R78 | Importador (`#2; rm -rf / …`) | solo enteros a `fetch` | PASS |
| R79 | Inspección `import-issue.md` y `leader.md` | lote, `[SKIP]`, atomicidad, carpeta de dependencia, informe | PASS |
| R80 | Inspección `docs/specs.md` y `docs/user-stories.md` | motivo del + 10 con el ejemplo 145 | PASS |
| R81 | Importador (lote mixto, `IssueEnvError`, `<id>` ya importado, `fetch(<id>)` lanza) | acumula; corta solo ante entorno o `<id>` | PASS |

## `./init.sh`

`./init.sh` en el repo (con los destinos de enforcement aún sin promover) y en la
raíz de `stage`: código 0.

## Vuelta 2/3

Causa (reviewer, «Cambios requeridos» 1): `stripTitleLine` devolvía
`lines.slice(i + 1).join("\n")` tras partir por `\r\n|\r|\n`, y convertía en `\n` todos
los saltos del resto del body al quitar la línea `# <título>`.

### Cambio

- `scripts/issue_import.mjs` (enforcement): editado **solo** en su draft,
  `specs/<name>/draft/scripts/issue_import.mjs.draft`. `stripTitleLine` conserva la
  detección (primera línea no vacía = `# <título>` de nivel 1 igual al título) y
  ahora corta el string original justo después del terminador de esa línea
  (`\r\n`, `\r` o `\n`, el que tenga), sin reconstruir el resto. Nada más del draft
  cambia. `node scripts/draft_flow.mjs check <name>` sale 1 con un único destino
  pendiente: `[PEND]  scripts/issue_import.mjs (modificado)` (los otros seis destinos
  ya están promovidos y no cambian). Hace falta una nueva promoción humana de ese
  destino (`node scripts/draft_flow.mjs command <name>`).
- `docs/index.md` (no enforcement): entrada `lote` en «Flujo y configuración» con
  enlace a `docs/specs.md`, «Formato de una user story», y a `docs/user-stories.md`,
  «Varios issues» (observación no bloqueante del reviewer). No exige otro cambio de
  enforcement.

### Draft de enforcement

`check`: `[PEND]  scripts/issue_import.mjs (modificado)`, tipo «modificado». Raíz de
`stage`: `C:\Users\rogar\AppData\Local\Temp\claude\s\822639626762\scratchpad\stage3`
(creada tras el último cambio del draft).

### Comprobación con CRLF (R51, R57)

Comando: `node crlf25.mjs <raíz>` (script propio, fuera del repo, en el
`scratchpad`; importa el `scripts/issue_import.mjs` de la raíz). Se ejecutó sobre el
repo **sin** el cambio (promoción anterior) y sobre `stage3` (con el draft):

| Caso | Esperado | Repo anterior | `stage3` | `R<n>` |
|------|----------|---------------|----------|--------|
| `stripTitleLine("# T\r\n## Historia\r\n\r\n- a\r\n- b\r\n", "T")` | exactamente `"## Historia\r\n\r\n- a\r\n- b\r\n"` (resto byte a byte) | FAIL | PASS | R51 |
| Líneas en blanco antes del título, título con espacios finales, CRLF | resto intacto | FAIL | PASS | R51 |
| Terminador `\r` solo; mezcla `\r\n`/`\n`/`\r` | resto intacto, cada terminador conservado | FAIL | PASS | R51 |
| LF; título sin terminador (`# T` → `""`); título distinto, nivel 2 y body sin texto | LF intacto; `""`; body devuelto sin cambios | PASS | PASS | R51 |
| Ejemplo de `docs/user-stories.md` en CRLF con `createFeature` (R56 en CRLF) | `description` contiene `\r\n` | PASS | PASS | R56 |
| El mismo ejemplo precedido de `# <título>\r\n\r\n` | `description` contiene `\r\n`, es **igual** a la de R56 en CRLF, sin la línea del título; `acceptance` igual a R56 | FAIL (`false`) | PASS | R51, R57 |
| Ejemplo en LF con y sin `# <título>` | `description` igual | PASS | PASS | R57 |

Salida en `stage3`: 15 líneas `PASS` y `TODO PASS` (código 0). En el repo anterior:
`6 FAIL` (los cuatro primeros de la tabla y `R57 CRLF: description contiene \r\n` e
`igual a R56 CRLF`), lo que confirma que la comprobación detecta el defecto.

Regresión: `node verif.mjs stage3` (los 86 casos de design §8): `86/86
comprobaciones correctas`.

### `./init.sh`

En el repo: código 0 (solo los seis `[WARN]` de `tbd` de `dev_commands`). En la raíz
de `stage3`: código 0.

### Tasks

Sin cambio: T16 y T17 siguen sin marcar. T16 pasa a esperar una segunda
promoción (el destino `scripts/issue_import.mjs`); T17, al `APPROVED`.

## Cierre (tras APPROVED de la vuelta 2/3)

- `node scripts/draft_flow.mjs check <name>`: código 0 («sin cambios pendientes»).
- `progress/human_actions/<name>/` no existe (sin scripts de acción humana que borrar).
- `specs/<name>/draft/` borrado (T17, R63); T16 y T17 marcadas `[x]`.
- `feature.json`: `status` = `done`. `history.md`: resumen movido a la Bitácora (con
  las intervenciones del humano copiadas literalmente) y «Sesión actual» en la plantilla.
- `./init.sh` en primer plano: código 0 (solo los seis `[WARN]` de `tbd` de
  `dev_commands`); la tabla de features muestra la 25 en `done`.
