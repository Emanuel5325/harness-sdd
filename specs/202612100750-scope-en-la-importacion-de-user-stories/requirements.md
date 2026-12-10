# Requirements — 202612100750-scope-en-la-importacion-de-user-stories

> **Ámbito: harness** (`scope` de `feature.json`). La evidencia de cada `R<n>` es una
> comprobación reproducible (`docs/specs.md`, «Trazabilidad (regla dura)»), no un
> test. Las comprobaciones están en `design.md` §7 (arnés del importador) y §9
> (matriz `V<n>`).
>
> **Decisiones del humano** (2026-12-10, intervención `decisión` de `history.md`):
>
> - **D1.** El `scope` es parte del `feature.json` de la user story: forma parte del
>   formato de user story (plantilla, `docs/user-stories.md`, `docs/specs.md`). La
>   plantilla sin scope deja de ser válida.
> - **D2.** `--scope <harness|app>` vale solo para el issue pedido, no para el lote.
>   Si una dependencia del lote no define su scope, el leader lo notifica al humano
>   por cada una y el humano confirma el scope de cada una antes de importarla.
> - **D3.** «El issue no define su scope» es una excepción a la conducta de no
>   reintentar de R59/R60 de la feature 25: el leader pregunta y reintenta con el
>   scope confirmado. Se registra como requisito reemplazado.
>
> **Árbol de referencia.** Los `R<n>` describen el estado del **árbol fusionado**: la
> rama `26_definir-como-se-verifica-el-harness` con `origin/main` (`ac26ce1` o
> posterior) fusionado. La secuencia de entrega (merge incluido) está en `design.md`
> §8 y es la pregunta abierta Q1 del informe.
>
> **Términos.**
>
> - **Feature 25:** `25-declarar-requisitos-reemplazados-y-definir-el-formato-de-carga-de-user-stories`
>   (en `origin/main`). **Feature 26:** `26-definir-como-se-verifica-el-harness`.
>   **Feature 5:** `5-normalizar-el-esquema-de-feature-json`.
> - **El importador:** `scripts/issue_import.mjs`. **`<id>`:** el issue pedido en
>   `import <id>`. **Lote**, **dependencia**, **issue importado**, **issue cerrado**,
>   **sección «Orden y dependencias»** y **texto normalizado:** como en los términos
>   de `requirements.md` de la feature 25.
> - **Línea de scope:** como en el glosario de la feature 26, pero buscada solo en la
>   sección «Orden y dependencias» de la feature 25 (texto normalizado **igual** a
>   «orden y dependencias»). Un issue **define su scope** si esa sección tiene al
>   menos una línea de scope.
> - **Dependencia sin scope:** un issue del lote distinto de `<id>` que no define su
>   scope.
> - **Mensajes `M1`-`M6`:** los textos exactos de `design.md` §5.2. `M1` = «no define
>   su scope» del issue pedido; `M2` = «no define su scope» de una dependencia;
>   `M3` = línea «dependencias sin scope, en el orden en que se importan»; `M4` =
>   scope no válido; `M5` = scope repetido; `M6` = `--scope` que no coincide.
> - **Archivos de enforcement de esta feature:** `scripts/issue_import.mjs`,
>   `.claude/agents/leader.md`, `.claude/commands/import-issue.md` y
>   `.github/ISSUE_TEMPLATE/user-story.md`.
> - **Arnés:** la comprobación reproducible de `design.md` §7 (casos `L1`-`L16`), que
>   ejecuta el importador con un `gh` simulado y un repositorio temporal fuera del
>   repo. No se versiona como test.

## Cobertura de los criterios de aceptación

| C | Criterio (`acceptance`, resumido) | Requirements |
|---|-----------------------------------|--------------|
| C1 | `docs/user-stories.md` y `docs/specs.md` definen `scope` como parte obligatoria del formato de user story y de `feature.json`; la plantilla incluye `- **Scope:** harness\|app` | R1-R14, R30, R31 |
| C2 | El importador carga sin errores; `prepareFeature`, `createFeature`, `main` e `importIssue` usan solo variables definidas; el scope sale del body o de `--scope` y se escribe en `feature.json` | R19-R22, R28, R29 |
| C3 | `--scope` solo para el issue pedido; las dependencias usan el scope de su body | R16, R21, R23 |
| C4 | Dependencia sin scope: error que indica qué issues no lo definen, sin crear nada; el leader lo comunica por cada uno y reintenta con el scope confirmado | R4, R14, R17, R18, R24-R27, R32, R34-R36 |
| C5 | `import-issue.md` y `leader.md` describen el flujo, coherente con el lote y con la excepción a no reintentar | R33-R41 |
| C6 | Los `R` reemplazados de la 25 (incluidos R59/R60) y de la 26 quedan declarados en este `requirements.md` | R42 |
| C7 | Comprobación reproducible que ejecuta el importador con issue con scope, issue sin scope con `--scope` y lote con una dependencia sin scope | R20, R44 |
| C8 | `./init.sh` en verde y el merge de `origin/main` en la rama de la 26 se rehace sin contradicciones | R43, R46-R50 |
| — | Transversal: evidencia por `R<n>` | R45 |

## A — Formato de user story y `feature.json` (C1)

### R1
`docs/specs.md`, «Formato de una user story», DEBE enumerar como líneas de la sección
obligatoria «Orden y dependencias» **Scope**, **Orden de carga**, **Depende de** y
**Bloquea a**, en ese orden.

### R2
`docs/specs.md`, «Formato de una user story», DEBE establecer que la línea **Scope** es
obligatoria, con valor `harness` o `app`, y remitir a «Scope de un issue importado»
para su formato y sus errores.

### R3
La tabla de volcado a `feature.json` de «Formato de una user story» DEBE incluir una
fila para la línea **Scope**, con destino `scope` y la indicación de que `--scope`
solo se aplica al issue pedido cuyo body no la define.

### R4
La lista «Errores del importador» de «Formato de una user story» DEBE incluir `M1`,
`M2`, `M3`, `M4`, `M5` y `M6` y establecer que, si los únicos errores son `M1`, `M2` y
`M3`, el issue no se corrige en GitHub: el leader pregunta el scope al humano.

### R5
`docs/specs.md`, «`feature.json`», DEBE establecer que `scope` es obligatorio en toda
feature nueva (importada, de remediación o dada de alta a mano) y que solo las
features anteriores a este campo pueden no tenerlo, sin migrarlas.

### R6
`docs/specs.md`, «`feature.json`», DEBE establecer que `init.sh` falla si `scope`
tiene un valor distinto de `harness` o `app` y que no falla si una feature no tiene
`scope`.

### R7
La sección «feature.json» de `docs/conventions.md` DEBE listar `scope` como obligatorio
en las features nuevas, sin la marca «(opcional)».

### R8
La sección «Orden y dependencias» de `.github/ISSUE_TEMPLATE/user-story.md` DEBE tener
como primera línea `- **Scope:** harness|app`.

### R9
`docs/user-stories.md`, «Secciones», DEBE enumerar **Scope** como línea obligatoria de
«Orden y dependencias», con el significado de `harness` y de `app` y la referencia a
`docs/specs.md`, «Scope de una feature».

### R10
`docs/user-stories.md`, «Crear el issue», DEBE indicar que en la línea
`- **Scope:** harness|app` de la plantilla se deja uno de los dos valores y que, sin
cambiarla, el importador rechaza el issue con `M4`.

### R11
El body del «Ejemplo completo» de `docs/user-stories.md` DEBE tener
`- **Scope:** app` como primera línea de «Orden y dependencias».

### R12
El `feature.json` resultante del «Ejemplo completo» de `docs/user-stories.md` DEBE
mostrar el campo `"scope": "app"`.

### R13
`docs/user-stories.md`, «Importar», DEBE explicar que `--scope`, como `--name`, se
aplica solo al issue pedido y que cada issue del lote necesita su propia línea
**Scope**.

### R14
`docs/user-stories.md`, «Importar», DEBE explicar que, si algún issue del lote no
define su scope, el leader pregunta «¿harness o app?» por cada uno y, con las
respuestas, importa primero las dependencias sin scope (cada una con su `--scope`) y
después el issue pedido, sin pedir que se corrija el issue en GitHub.

## B — «Scope de un issue importado» en `docs/specs.md` (C3, C4)

### R15
`docs/specs.md`, «Scope de un issue importado», DEBE establecer que la línea de scope
se lee en la sección «Orden y dependencias» tal como la reconoce «Formato de una user
story» (texto normalizado igual a «orden y dependencias»).

### R16
`docs/specs.md`, «Scope de un issue importado», DEBE establecer que `--scope` se
aplica solo al issue pedido y que cada dependencia del lote toma el scope de la línea
de scope de su propio body.

### R17
La tabla de «Scope de un issue importado» DEBE incluir la fila de una dependencia del
lote que no define su scope, con resultado código 1, `M2` y la línea `M3`.

### R18
`docs/specs.md`, «Scope de un issue importado», DEBE describir la conducta del leader
ante `M1` y `M2` (una pregunta «¿harness o app?» por issue, importación previa de las
dependencias en el orden de `M3` con su `--scope`, reintento del issue pedido y
registro de cada respuesta) como excepción a la conducta ante errores del importador.

## C — Importador (C2, C3, C4, C7)

### R19
La carga del módulo
(`node --input-type=module -e "await import('./scripts/issue_import.mjs')"`, desde la
raíz) DEBE terminar con código 0 y sin salida en stderr.

### R20
CUANDO el arnés ejecuta `prepareFeature`, `createFeature`, `importIssue` y `main`
(`import`), ninguna de esas funciones DEBE lanzar ni dejar escapar un error que no sea
`IssueImportError` (en particular, ningún `ReferenceError`).

### R21
CUANDO se ejecuta `node scripts/issue_import.mjs import <id>` sin `--scope` y el lote es
válido, el importador DEBE escribir en el `feature.json` de cada feature creada el
campo `scope` con el valor de la línea de scope del body de su issue.

### R22
CUANDO se ejecuta `node scripts/issue_import.mjs import <id> --scope <v>`, con `<v>`
`harness` o `app`, `<id>` no define su scope y el resto del lote es válido, el
importador DEBE escribir `"scope": "<v>"` en el `feature.json` de `<id>`.

### R23
El importador NO DEBE usar el valor de `--scope` para ninguna dependencia del lote: ni
para escribir su `scope` ni para compararlo con el de su body.

### R24
SI una dependencia del lote no define su scope ENTONCES el importador DEBE terminar con
código 1 sin crear la carpeta ni ningún archivo de ningún issue del lote, también
cuando se pasa `--scope`.

### R25
SI una dependencia `#<d>` del lote no define su scope ENTONCES el importador DEBE
escribir `M2` en stderr, en el grupo de errores de `#<d>`.

### R26
CUANDO el importador rechaza el lote, una o más dependencias del lote no definen su
scope y las dependencias no forman un ciclo, el importador DEBE escribir como última
línea de stderr `M3` con esas dependencias en el orden topológico de R70 de la
feature 25.

### R27
CUANDO un issue del lote tiene un error de scope (`M1`, `M2`, `M4`, `M5` o `M6`), el
importador DEBE escribirlo en el grupo de errores de ese issue (R73 de la feature 25)
después del error de R48 de la feature 25 y antes del de su carpeta existente, en la
misma ejecución que los demás errores del lote.

### R28
El importador DEBE buscar la línea de scope solo en la sección «Orden y dependencias»
cuyo texto normalizado es igual a «orden y dependencias» (R20 de la feature 25).

### R29
El importador NO DEBE escribir en `feature.json` ningún campo distinto de `name`,
`order`, `title`, `description`, `status`, `scope`, `issue` y `acceptance`.

### R30
CUANDO se llama a `createFeature` con el body de `.github/ISSUE_TEMPLATE/user-story.md`
sin modificar, el importador DEBE lanzar `IssueImportError` cuyo único error es `M4`
con el valor `"harness|app"`, sin crear nada.

### R31
CUANDO se llama a `createFeature` con el body de la plantilla con `harness|app`
sustituido por `harness`, el importador DEBE crear la feature sin error y con
`"scope": "harness"`.

### R32
CUANDO, tras un rechazo con `M2`, se importan con `import <d> --scope <v>` las
dependencias sin scope en el orden de `M3` y después `<id>`, cada una de esas
importaciones DEBE terminar con código 0.

## D — Leader y skill (C4, C5)

### R33
La sección «Importar issues» de `.claude/agents/leader.md` DEBE decir que el `scope`
de cada feature del lote sale de la línea de scope del body de su propio issue y que
`--scope` se aplica solo a `<id>`.

### R34
CUANDO todas las líneas de stderr del importador son `M1`, `M2` o `M3`,
`.claude/agents/leader.md`, «Importar issues», DEBE ordenar preguntar al humano
«¿harness o app?» por cada issue que no define su scope (una pregunta por issue), sin
deducirlo del contenido del issue ni aplicar la respuesta de un issue a otro.

### R35
`.claude/agents/leader.md`, «Importar issues», DEBE ordenar que, con todas las
respuestas, el leader importe cada dependencia sin scope en el orden de `M3` con
`node scripts/issue_import.mjs import <d> --scope <valor>` y después reintente `<id>`
con sus opciones y, si `<id>` no define su scope, con `--scope <valor>`.

### R36
`.claude/agents/leader.md`, «Importar issues», DEBE ordenar registrar cada respuesta
como intervención `decisión` en la «Sesión actual» del `history.md` creado para ese
issue.

### R37
`.claude/agents/leader.md`, «Importar issues», DEBE establecer que el caso de R34-R36 es
la única excepción a la conducta ante errores del importador y que, si stderr tiene
algún otro error, esa conducta se aplica a todos y el mismo mensaje al humano incluye
la pregunta de scope de cada issue sin scope.

### R38
`.claude/commands/import-issue.md` DEBE decir que el `scope` de cada feature del lote
sale de la línea de scope de su propio issue y que `--scope` se aplica solo al issue
pedido.

### R39
`.claude/commands/import-issue.md` DEBE describir la conducta de R34-R36: una pregunta
por issue sin scope, importación previa de las dependencias en el orden de `M3` con su
`--scope`, reintento del issue pedido y registro de cada respuesta.

### R40
`.claude/commands/import-issue.md` DEBE establecer la excepción de R37: solo `M1`, `M2`
y `M3` permiten reintentar sin que el humano corrija el issue; con cualquier otro
error se aplica la conducta ante errores a todos.

### R41
`.claude/agents/leader.md` DEBE contener una sola vez la frase «Si el humano pide
cambios, regístralo, commitea» (Caso A, paso 5, sin la duplicación de la resolución
manual del merge).

## E — Requisitos reemplazados (C6)

### R42
Este `requirements.md` DEBE terminar con la sección `## Requisitos reemplazados`, con
las columnas de `docs/specs.md`, «Requisitos reemplazados», y una fila por cada
`R<n>` de las features 25 (incluidos R59 y R60), 26 y 5 que esta feature deja de
cumplir, total o parcialmente.

## F — Entrega, merge y cierre (C7, C8)

### R43
Los cambios de esta feature en sus archivos de enforcement DEBEN llegar a su destino
solo por la promoción, hecha por el humano, del draft
`specs/202612100750-scope-en-la-importacion-de-user-stories/draft/`.

### R44
`process_implementer.md` y `process_reviewer.md` DEBEN incluir la ejecución del arnés
(`design.md` §7) con el resultado esperado y el obtenido de cada caso, incluidos un
issue con scope (`L1`), un issue sin scope con `--scope` (`L3`) y un lote con una
dependencia sin scope (`L6`, `L7`).

### R45
`process_implementer.md` y `process_reviewer.md` DEBEN incluir al menos una
comprobación reproducible por cada `R<n>` de este documento, en el formato de
trazabilidad `harness`.

### R46
CUANDO la feature se cierra, `git merge-base --is-ancestor ac26ce1 HEAD` DEBE terminar
con código 0.

### R47
El commit del merge de `origin/main` DEBE incluir
`specs/202612100750-scope-en-la-importacion-de-user-stories/process_reviewer_merge.md`
con `**Veredicto:** APPROVED`.

### R48
CUANDO la feature se cierra, `git diff --name-only origin/main...HEAD` DEBE listar solo
archivos de `design.md` §2 de la feature 26, de `design.md` §2 de esta feature,
`specs/26-definir-como-se-verifica-el-harness/` y
`specs/202612100750-scope-en-la-importacion-de-user-stories/`.

### R49
CUANDO la feature se cierra, `./init.sh` DEBE terminar con código 0.

### R50
CUANDO la feature se cierra,
`specs/202612100750-scope-en-la-importacion-de-user-stories/draft/` NO DEBE existir.

## Requisitos reemplazados

| Feature de origen | R<n> reemplazado | R<n> que lo sustituye | Motivo |
|-------------------|------------------|-----------------------|--------|
| `25-declarar-requisitos-reemplazados-y-definir-el-formato-de-carga-de-user-stories` | R19 (solo las líneas de «Orden y dependencias») | R1, R2 | La sección tiene también la línea obligatoria **Scope** (D1) |
| `25-declarar-requisitos-reemplazados-y-definir-el-formato-de-carga-de-user-stories` | R28 | R29 | El importador escribe también `scope` en `feature.json` (D1) |
| `25-declarar-requisitos-reemplazados-y-definir-el-formato-de-carga-de-user-stories` | R35 (solo el error «no define su scope») | R14 | Un issue sin scope no se corrige en GitHub: el leader pregunta el scope y reimporta (D3) |
| `25-declarar-requisitos-reemplazados-y-definir-el-formato-de-carga-de-user-stories` | R55 | R30, R31 | La plantilla trae `- **Scope:** harness\|app`: sin modificar se rechaza por scope no válido; con un valor elegido, se importa sin error (D1) |
| `25-declarar-requisitos-reemplazados-y-definir-el-formato-de-carga-de-user-stories` | R59 (solo los errores «no define su scope» del issue pedido o de una dependencia) | R39, R40 | Excepción a la conducta de no reintentar: el leader pregunta por cada issue sin scope e importa con el scope confirmado, primero las dependencias (D2, D3) |
| `25-declarar-requisitos-reemplazados-y-definir-el-formato-de-carga-de-user-stories` | R60 (solo los errores «no define su scope») | R34, R35, R36, R37 | La misma excepción en `leader.md` (D2, D3) |
| `25-declarar-requisitos-reemplazados-y-definir-el-formato-de-carga-de-user-stories` | R73 (solo el orden dentro de cada issue y la última línea) | R26, R27 | Los errores de scope van tras el de R48 y antes del de la carpeta existente; sin ciclo, la última línea es `M3` si hay dependencias sin scope |
| `26-definir-como-se-verifica-el-harness` | R35 (solo la lista de archivos) | R48 | La rama de la 26 aloja también esta feature y su merge de `origin/main` (decisión del humano del 2026-12-10) |
| `26-definir-como-se-verifica-el-harness` | R40 (solo «string opcional») | R5 | `scope` pasa a ser obligatorio en las features nuevas (D1) |
| `26-definir-como-se-verifica-el-harness` | R41 (solo «`issue` y `scope` son los campos opcionales») | R5, R6 | `scope` es obligatorio en las features nuevas; `init` sigue sin exigirlo en las anteriores (D1) |
| `26-definir-como-se-verifica-el-harness` | R43 (solo «(opcional)» de `scope`) | R7 | `scope` es obligatorio en las features nuevas (D1) |
| `26-definir-como-se-verifica-el-harness` | R46 (solo la sección donde se busca la línea de scope) | R15, R28 | La «sección de orden» pasa de «encabezado que contiene "Orden y dependencias"» a la sección «Orden y dependencias» de la feature 25 (texto normalizado igual) |
| `26-definir-como-se-verifica-el-harness` | R47 (solo la sección donde se busca la línea de scope) | R28 | Ídem |
| `26-definir-como-se-verifica-el-harness` | R48 (solo la sección donde se busca la línea de scope y, para una dependencia del lote, el texto del mensaje) | R25, R28 | Ídem; una dependencia sin scope sale con `M2` (importarla primero con su `--scope`), no con `M1` (D2) |
| `26-definir-como-se-verifica-el-harness` | R49 (solo la sección donde se busca la línea de scope) | R28 | Ídem |
| `26-definir-como-se-verifica-el-harness` | R73 (solo la sección donde se busca la línea de scope) | R28 | Ídem |
| `26-definir-como-se-verifica-el-harness` | R60 (solo para las dependencias del lote) | R33, R35, R36 | Una dependencia sin scope no se reintenta con `--scope` en la importación de `<id>`: se importa antes con su propio `--scope` (D2) |
| `26-definir-como-se-verifica-el-harness` | R64 (solo para las dependencias del lote) | R38, R39 | Ídem en `/import-issue` (D2) |
| `5-normalizar-el-esquema-de-feature-json` | R16 (solo `scope`) | R5 | La tabla de campos incluye `scope` (lo añadió la 26, anterior a la regla de requisitos reemplazados) y ahora lo marca obligatorio en las features nuevas |
| `5-normalizar-el-esquema-de-feature-json` | R22 (solo `scope`) | R7 | `docs/conventions.md` lista `scope`, obligatorio en las features nuevas |
