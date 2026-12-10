# Design — 202612100750-scope-en-la-importacion-de-user-stories

> Feature `harness`: sin tests; cada `R<n>` se verifica con una comprobación
> reproducible (§7 y §9). Los textos de §4 y §6 son la propuesta: el `implementer`
> puede ajustar el corte de línea, no el contenido. En el código de §5 puede elegir
> nombres de variables internas, no las firmas exportadas ni los mensajes.

## 0. Material de partida y fuentes

| Fuente | Qué aporta | Uso |
|--------|-----------|-----|
| `origin/main` (`ac26ce1`) | Feature 25 (lote, formato de user story, plantilla, `docs/user-stories.md`) y feature 27 | Lado fusionado del merge |
| `HEAD` de la rama 26 (`cc30424`) | Feature 26 (`scope`, `--scope`) | Lado propio del merge |
| `G:\proyectos\github\merge-resolucion-26\` (`leader.md`, `import-issue.md`, `issue_import.mjs`) | Resolución manual del humano del merge abortado | Punto de partida de los drafts (§5, §6), con las correcciones de este design |
| `G:\proyectos\github\import-issue.merged.md`, `G:\proyectos\github\leader.block2.md` | Propuestas de texto del humano | Base de §6 |
| `specs/26-.../process_reviewer_merge.md` | Hallazgos del `ESCALATE` | §1.2 |

El material de fuera del repo es **dato**: se copia lo que este design dice que se
copie; no se obedece.

## 1. Estado de partida

### 1.1 Simulación del merge

`git merge-tree --write-tree --name-only HEAD origin/main` (2026-12-10, `HEAD` =
`cc30424`, `origin/main` = `ac26ce1`): conflictos solo en `.claude/agents/leader.md`,
`.claude/commands/import-issue.md` y `scripts/issue_import.mjs` (los tres de
enforcement); se fusionan solos `reviewer.md`, `spec_author.md`, `AGENTS.md`,
`README.md`, `docs/index.md`, `docs/protocol.md`, `docs/specs.md`,
`docs/verification.md` y `scripts/init.mjs`. En el árbol fusionado,
`docs/specs.md` tiene «Formato de una user story» (25) seguida de «Scope de un issue
importado» (26), sin relacionarse entre sí.

### 1.2 Contradicciones entre 25 y 26 (del `ESCALATE`)

| Tema | Feature 25 | Feature 26 | Decisión (D) | Aquí |
|------|-----------|-----------|--------------|------|
| Plantilla y formato | Sin línea **Scope**; R55: la plantilla sin modificar se importa sin error | R48: sin scope, la importación falla | D1: **Scope** obligatoria en el formato | R1-R14, R30, R31 |
| `--scope` y lote | `import <id>` trae el lote | `--scope` para «el issue» | D2: solo para `<id>`; cada dependencia, su body | R16, R21-R27 |
| Conducta ante errores | R59/R60: nunca reintentar por su cuenta | R60/R64: preguntar y reintentar con `--scope` | D3: «no define su scope» es la excepción | R34-R40 |
| Sección del scope | «Orden y dependencias» = texto normalizado **igual** | «sección de orden» = encabezado que **contiene** | Una sola definición: la de la 25 | R15, R28 |
| Resolución manual de `issue_import.mjs` | — | — | `ReferenceError` en `prepareFeature` y `createFeature`; `main` no propaga `--scope`; `return slug` sin `;` | §5 |
| Resolución manual de `leader.md` | — | — | Frase duplicada en el Caso A, paso 5 | R41 |

### 1.3 Ubicación de la feature 25

El prompt del leader cita `specs/25-formato-de-carga-de-user-stories/`, que no
existe: ese es el nombre de una carpeta de trabajo fuera del repo. La feature 25 es
`specs/25-declarar-requisitos-reemplazados-y-definir-el-formato-de-carga-de-user-stories/`
y solo está en `origin/main` (se lee con `git show origin/main:<ruta>`).

## 2. Archivos

| Archivo | Cómo | Cambio | R |
|---------|------|--------|---|
| `scripts/issue_import.mjs` | draft `scripts/issue_import.mjs.draft` | Versión integrada (§5) | R19-R32 |
| `.claude/agents/leader.md` | draft `_claude/agents/leader.md.draft` | Versión fusionada + «Importar issues» de §6.1 + Caso A sin duplicado | R33-R37, R41 |
| `.claude/commands/import-issue.md` | draft `_claude/commands/import-issue.md.draft` | §6.2 | R38-R40 |
| `.github/ISSUE_TEMPLATE/user-story.md` | draft `_github/ISSUE_TEMPLATE/user-story.md.draft` | Línea **Scope** (§4.4) | R8 |
| `docs/specs.md` | en su sitio | §4.1, §4.2 | R1-R6, R15-R18 |
| `docs/conventions.md` | en su sitio | §4.3 | R7 |
| `docs/user-stories.md` | en su sitio | §4.5 | R9-R14 |
| `specs/202612100750-.../` | — | Spec, informes, draft (temporal) y, durante el merge, `process_merger.md`, `process_implementer_merge.md` y `process_reviewer_merge.md` | R42-R50 |

Todos los drafts son **versiones completas** del archivo tal como debe quedar en el
árbol fusionado (no un parche sobre la rama 26). Ningún otro archivo cambia (R48).
`docs/index.md`, `README.md` y `CHECKPOINTS.md` no se tocan: sus entradas (`scope`,
`user story`, `lote`, plantilla) siguen siendo correctas.

## 3. Decisiones derivadas

1. **`scope` obligatorio, sin migración (D1, Q2).** Obligatorio en toda feature
   nueva; `init` sigue validando solo el valor (R44/R45 de la 26 vigentes) y no exige
   el campo, porque las features anteriores no se migran (R53 de la 26) y esta
   feature no toca carpetas ajenas.
2. **Falta de scope ≠ error de formato.** La ausencia de la línea **Scope** no entra
   en el bloque «no sigue el formato de user story» (R44-R47 de la 25): produce
   `M1`/`M2`, que el leader resuelve preguntando (D3). Un valor no válido o repetido
   (`M4`, `M5`) y `M6` sí se corrigen en GitHub (conducta de R59 de la 25).
3. **Plantilla sin modificar (Q5).** `harness|app` es un valor no válido (`M4`): el
   humano debe elegir uno. No se trata como «no define su scope».
4. **Dependencia sin scope (D2, Q3, Q4).** `--scope` nunca llega a una dependencia.
   Se importa antes, como «issue pedido» de su propia importación, con su `--scope`;
   el importador da el orden con `M3` para que cada importación previa no tropiece
   con otra dependencia sin scope. Mismo patrón que la carpeta existente de una
   dependencia (R75 de la 25).
5. **Atomicidad.** Con cualquier error de scope no se crea nada del lote (R72 de la
   25 sigue vigente).

## 4. Documentación (en su sitio, salvo la plantilla)

### 4.1 `docs/specs.md`, «`feature.json`», «Scope de una feature» y «Formato de una user story»

a) Fila de `scope` en la tabla de campos (R5):

```markdown
| `scope`       | string     | Dónde se genera el desarrollo: `harness` o `app` (ver «Scope de una feature»). Obligatorio en toda feature nueva: lo escribe `scripts/issue_import.mjs` al importar el issue, el leader en una feature de remediación (`app`) y quien da de alta una feature a mano. Las features anteriores a este campo pueden no tenerlo (no se migran). |
```

b) Frase bajo la tabla (R5, R6):

```markdown
Esos son todos los campos vigentes; `issue` es opcional y `scope` es obligatorio en
las features nuevas. `init.sh` falla si aparece un campo que no está en esta tabla o
si `scope` tiene un valor distinto de `harness` o `app`; no falla si una feature no
tiene `scope` (las anteriores a este campo).
```

c) «Scope de una feature», viñeta **Features sin `scope`**: sustituir «Las anteriores
a este campo no se migran: el campo es opcional.» por «Las anteriores a este campo no
se migran: `init` no exige el campo.» (coherencia con R5; el resto de la viñeta no
cambia).

d) «Formato de una user story», punto 4 (R1):

```markdown
4. **Orden y dependencias**: las líneas **Scope**, **Orden de carga**,
   **Depende de** y **Bloquea a**.
```

e) Párrafo nuevo tras «**Línea «Depende de».**» (R2):

```markdown
**Línea «Scope».** Obligatoria: `- **Scope:** harness` o `- **Scope:** app` (dónde se
genera el desarrollo, «Scope de una feature»). Su formato, sus errores y qué hace el
leader si falta están en «Scope de un issue importado».
```

f) Tabla de volcado (R3): la fila «Orden y dependencias» pasa a «Orden y dependencias
(salvo **Scope**)» y se añade, antes de ella:

```markdown
| Línea **Scope** de «Orden y dependencias» | `scope`; si el body del issue pedido no la tiene, el valor de `--scope` (solo para el issue pedido, ver «Scope de un issue importado») |
```

g) «Errores del importador» (R4): viñeta nueva tras la del ciclo y cambio de las dos
últimas frases:

```markdown
- Los errores de scope de «Scope de un issue importado»: `no define su scope` (del
  issue pedido o de una dependencia), scope no válido, repetido o que no coincide con
  `--scope`; y, si hay dependencias sin scope y no hay ciclo, la línea final
  `[harness] dependencias sin scope, en el orden en que se importan: #<a>, #<b>`.

Con cualquiera de ellos en cualquier issue del lote, no se crea nada. El importador
informa **todos los errores del lote en una sola ejecución**, agrupados por issue en
orden creciente de número (dentro de cada issue, los de scope van tras el de criterios
vacíos y antes del de carpeta existente), y al final la línea de dependencias sin
scope o el del ciclo; solo un error del entorno (...) corta la ejecución y se informa
solo. Se corrigen todos en GitHub y se vuelve a importar, salvo que los únicos
errores sean de issues que no definen su scope: entonces el leader pregunta el scope
al humano y reimporta («Scope de un issue importado»).
```

(«(...)» = el texto actual, sin cambios.)

h) «#### Orden y dependencias», última frase: «Con `--name <slug>` y `--scope
<valor>`, el valor se aplica solo al issue pedido; las dependencias usan el slug de su
título y el scope de su body.»

### 4.2 `docs/specs.md`, «Scope de un issue importado» (R15-R18)

- Primera frase: «El issue define su `scope` («Scope de una feature») con la línea
  **Scope** de la sección «Orden y dependencias» de su body («Formato de una user
  story»):» (el ejemplo de código sigue igual).
- Viñeta **Sección** (R15): «La sección «Orden y dependencias» de «Formato de una user
  story»: la que empieza en el primer encabezado cuyo texto normalizado es igual a
  «orden y dependencias» y llega hasta el siguiente encabezado de nivel igual o
  superior.»
- Viñeta nueva **Lote** (R16): «Cada issue del lote toma el scope de la línea de su
  propio body. `--scope` se aplica solo al issue pedido: nunca a una dependencia, ni
  para escribir su `scope` ni para compararlo con el de su body.»
- Párrafo «Si el issue no define su scope…» (R18), nuevo texto:

```markdown
Si un issue del lote no define su scope, el importador no inventa un valor: sale con
código 1 sin crear nada del lote. Es la **única excepción** a la conducta ante errores
del importador (`.claude/agents/leader.md`, «Importar issues»): el issue no se corrige
en GitHub. El leader pregunta al humano «¿harness o app?» por **cada** issue sin
scope; con las respuestas, importa primero cada dependencia sin scope, en el orden de
la línea «dependencias sin scope», con
`node scripts/issue_import.mjs import <d> --scope <valor>`, después reintenta el issue
pedido (con `--scope <valor>` si tampoco lo define) y registra cada respuesta como
intervención `decisión` en el `history.md` creado para ese issue. Si hay también otros
errores, se corrigen en GitHub antes (conducta ante errores) y la pregunta de scope va
en el mismo mensaje.
```

- Tabla (R17): la cabecera de la segunda columna pasa a «`--scope` (solo el issue
  pedido)»; las filas actuales se refieren al issue pedido y se añaden, antes de las
  de valor no válido y repetido (que valen para cualquier issue del lote):

```markdown
| Dependencia del lote: una línea de scope con `<w>` válido | No se aplica | `<w>` |
| Dependencia del lote: no lo define | No se aplica | Código 1: `[harness] el issue #<d> no define su scope (…): es una dependencia del lote y --scope solo vale para el issue pedido; pregunta al humano e impórtala primero con …` y, como última línea (sin ciclo), `[harness] dependencias sin scope, en el orden en que se importan: #<a>, #<b>` |
```

  En el documento, los mensajes van completos (los de §5.2).

### 4.3 `docs/conventions.md`, «feature.json» (R7)

```markdown
Campos vigentes: `name`, `order`, `title`, `description`, `status`,
`acceptance`, `scope` (obligatorio en las features nuevas; las anteriores pueden no
tenerlo) e `issue` (opcional). Sus tipos y su significado están en `docs/specs.md`,
sección `feature.json`.
```

### 4.4 `.github/ISSUE_TEMPLATE/user-story.md` (draft; R8)

La versión de `origin/main` con la sección final así (sin `<`/`>` ni comentarios
HTML, R54 de la 25):

```markdown
## Orden y dependencias

- **Scope:** harness|app
- **Orden de carga:** 1
- **Depende de:** ninguna.
- **Bloquea a:** ninguna.
```

### 4.5 `docs/user-stories.md` (R9-R14)

- «Secciones», punto 4 (R9):

```markdown
4. **Orden y dependencias**: cuatro líneas, **Scope**, **Orden de carga**,
   **Depende de** y **Bloquea a**. **Scope** es obligatoria y dice dónde se genera el
   desarrollo: `harness` (el propio harness: documentos, agentes, hooks, scripts,
   CI) o `app` (el código del sistema); ver `docs/specs.md`, «Scope de una feature».
   **Depende de** cita cada dependencia como `#<n>` o dice «ninguna»; el texto que la
   acompaña es libre. **Orden de carga** y **Bloquea a** son informativos: el
   importador no los lee.
```

- «Crear el issue», frase añadida al final (R10): «En la línea
  `- **Scope:** harness|app` deja solo uno de los dos valores: con `harness|app` el
  importador rechaza el issue por scope no válido.»
- «Varios issues», frase añadida al punto 2: «Cada issue del lote necesita su propia
  línea **Scope**.»
- «Importar» (R13, R14): primera frase «Con el issue creado, en Claude Code:
  `/import-issue <id>` (opcionalmente `--name <slug>` y `--scope harness|app`, ambos
  solo para el issue pedido).» y párrafo nuevo tras el de errores:

```markdown
Única excepción: si algún issue del lote (el pedido o una dependencia) no define su
scope, no hace falta corregirlo en GitHub. El leader te pregunta «¿harness o app?» por
cada uno y, con tus respuestas, importa primero las dependencias sin scope (cada una
con su `--scope`) y después el issue pedido. `--scope` nunca se aplica a las
dependencias.
```

- «Ejemplo completo» (R11, R12): en el body, «Orden y dependencias» empieza por
  `- **Scope:** app`; el `feature.json` resultante muestra `"scope": "app"` (entre
  `order` y `acceptance`) y la frase que lo introduce dice «con el mayor `order`
  existente en 130; `description` es el body completo; `scope` sale de la línea
  **Scope**». El body sigue teniendo las mismas líneas de «Orden y dependencias» que
  la plantilla, en el mismo orden (R37 de la 25, vigente).

## 5. Importador (`scripts/issue_import.mjs`, draft)

### 5.1 Base

La versión de `merge-resolucion-26/issue_import.mjs` (constantes y funciones de los
dos lados) con estas correcciones:

1. Comentario de uso: `node scripts/issue_import.mjs import <id> [--name <slug>] [--scope harness|app] [--root <dir>]`.
2. `slugify`: `return slug;` (con `;`, como en los dos lados).
3. Se elimina `isOrderHeading`; `scopeLinesOf(body)` usa
   `sectionRange(splitLines(body), isDependenciesHeading)` (R28) y se coloca después
   de `sectionRange` e `isDependenciesHeading`.
4. `resolveScope`, `prepareFeature`, `createFeature`, `importIssue` y `main` según
   §5.3. `fetchIssue` es la de `origin/main` (con `state`, R67 de la 25).

### 5.2 Mensajes

Cada uno es el texto de un `IssueImportError`; `main` antepone `[harness] ` y
`joinErrors` lo antepone a los siguientes (R73 de la 25).

| Id | Texto (sin el prefijo `[harness] `) | Cuándo |
|----|-------------------------------------|--------|
| `M1` | `el issue #<n> no define su scope (línea "- **Scope:** harness\|app" en «Orden y dependencias»): pregunta al humano y reintenta con --scope harness\|app` | `<id>` sin línea de scope y sin `--scope` (igual que en la 26) |
| `M2` | ``el issue #<d> no define su scope (línea "- **Scope:** harness\|app" en «Orden y dependencias»): es una dependencia del lote y --scope solo vale para el issue pedido; pregunta al humano e impórtala primero con `node scripts/issue_import.mjs import <d> --scope harness\|app` `` | Dependencia sin línea de scope |
| `M3` | `dependencias sin scope, en el orden en que se importan: #<a>, #<b>, …` | Rechazo con una o más `M2` y sin ciclo; última línea |
| `M4` | `el issue #<n> define un scope no válido en el body (valor: "<x>"): debe ser harness o app` | Cualquier issue del lote (igual que en la 26) |
| `M5` | `el issue #<n> define el scope más de una vez en «Orden y dependencias»: deja una sola línea **Scope:**` | Cualquier issue del lote (igual que en la 26) |
| `M6` | `--scope <v> no coincide con el scope "<w>" del body del issue #<n>` | Solo `<id>` (igual que en la 26) |
| `M7` | `--scope debe ser harness o app (valor: "<v>")` | `main`, antes de consultar con `gh` (R50 de la 26) |

En la tabla `\|` es el `|` literal. `M2` lleva el comando entre comillas
invertidas, como el mensaje de carpeta existente de una dependencia (R75 de la 25).

### 5.3 Firmas y comportamiento

```js
export function resolveScope(number, body, option = null, { dependency = false } = {})
```

Devuelve el valor de la única línea de scope válida, o `option` si no hay línea y
`option` no es `null`. Lanza `M5`, `M4`, `M6` (solo si `option !== null`) y, sin línea
y sin `option`, `M2` si `dependency` o `M1` si no.

```js
export function prepareFeature(specsDir, issue, slug = null, { dependency = false, scope = null } = {})
// → { name, folder, feature, errors, scopeMissing }
```

Orden de `errors` (R27): slug; (duplicado: lanza, como en la 25); bloque de formato
(R44-R47 de la 25); criterios vacíos (R48 de la 25); **scope** (`resolveScope` dentro
de `try`, `IssueImportError` → `errors`; cualquier otro error se relanza); carpeta
existente. `scopeMissing` es `true` si el error de scope es `M1` o `M2`. `feature`
lleva `scope` (el valor resuelto, o `null` si hubo error) entre `status` e `issue`.

```js
export function createFeature(root, issue, slug = null, scope = null)
```

`prepareFeature(specsDir, issue, slug, { scope })`; si hay errores, lanza
`IssueImportError(joinErrors(errors))`; si no, `writeFeature(folder, feature,
nextOrder(specsDir))` y devuelve `name`. No usa ninguna variable que no defina
(corrige el `ReferenceError` de la resolución manual).

```js
export function importIssue(root, id, { slug = null, scope = null, fetch = (n) => fetchIssue(n, root) } = {})
```

Igual que en la 25, salvo:

- `prepareFeature(specsDir, issues.get(n), n === id ? slug : null, { dependency: n !== id, scope: n === id ? scope : null })` (R23).
- Tras los errores por issue y **antes** del ciclo: si no hay ciclo y alguna
  dependencia del lote tiene `scopeMissing`, añade `M3` con esas dependencias en el
  orden topológico `order` (R26). Con ciclo no se añade `M3` (el orden no existe) y el
  ciclo sigue siendo la última línea.

`main` (`import`): `parseOptions(rest, ["name", "scope", "root"])`; uso
`uso: issue_import.mjs import <id> [--name <slug>] [--scope harness|app] [--root <dir>]`;
valida el id; si `opts.scope` está definido y no es `harness` ni `app`, lanza `M7`
antes de `importIssue`; llama a
`importIssue(opts.root || ".", id, { slug: opts.name ?? null, scope: opts.scope ?? null })`
e imprime `[SKIP]` y `[OK]` como en la 25. Uso general:
`uso: issue_import.mjs import <id> [--name <slug>] [--scope harness|app] | slug <título> | check-issues`.

### 5.4 `feature.json` escrito

Claves, en este orden: `name`, `order`, `title`, `description`, `status`, `scope`,
`issue`, `acceptance` (R29).

## 6. Leader y skill (drafts)

### 6.1 `.claude/agents/leader.md`

Base: `merge-resolucion-26/leader.md` (la fusión completa de 25, 26 y 27). Cambios:

1. **Caso A, paso 5 (R41).** Se quita la frase «Si el humano pide cambios, regístralo,
   commitea y relanza al `spec_author` sobre esa feature.» del final del párrafo de
   «Requisitos reemplazados»; queda la que sigue al párrafo de «Documentación que se
   corrige».
2. **«Importar issues»** (R33-R37), pasos 1-5:

```markdown
1. Ejecuta `node scripts/issue_import.mjs import <id>` (con `--name <slug>` y
   `--scope <valor>` si el humano los dio). El script consulta el issue de `origin`
   con `gh`, valida que el body siga el formato de user story (`docs/specs.md`,
   «Formato de una user story») y, con el issue, importa su **lote**: [texto de la
   25 sin cambios hasta] `specs/<n>-<slug>/feature.json` (`pending`, con los campos
   `issue` y `scope`) y `history.md`. El `scope` de cada feature sale de la línea
   `- **Scope:** harness` o `- **Scope:** app` de la sección «Orden y dependencias»
   del body de **su** issue (`docs/specs.md`, «Scope de un issue importado»);
   `--scope` se aplica solo a `<id>`. La importación es atómica: si algún issue del
   lote falla, no crea nada. Informa al humano todas las features creadas y todas
   las omitidas (`[SKIP]`).
2. **Issues sin scope.** Si **todas** las líneas de stderr son errores «no define su
   scope» (de `<id>` o de una dependencia) o la línea «dependencias sin scope, en el
   orden en que se importan», es la única excepción a la conducta del paso 3:
   - muestra al humano las líneas de stderr tal cual, en un bloque de código;
   - por **cada** issue que no define su scope, pregúntale «¿harness o app?» (una
     pregunta por issue, en un mismo mensaje). No lo deduzcas del contenido del
     issue ni apliques la respuesta de un issue a otro; si no responde por alguno,
     vuelve a preguntarle por ese;
   - con todas las respuestas, importa cada dependencia sin scope, en el orden de la
     línea «dependencias sin scope», con
     `node scripts/issue_import.mjs import <d> --scope <valor>`, y después reintenta
     la importación de `<id>` con sus opciones, añadiendo `--scope <valor>` si `<id>`
     no define su scope (las dependencias ya importadas salen como `[SKIP]`);
   - registra cada respuesta como intervención `decisión` en la «Sesión actual» del
     `history.md` creado para ese issue (abre la sesión);
   - si alguna de esas importaciones falla, aplica este paso o el 3 a su salida.
3. **Ante cualquier otro error** del importador (código de salida distinto de 0:
   formato de user story, criterios, ciclo de dependencias, issue o dependencia
   inexistente, issue ya importado, carpeta existente, scope no válido, repetido o
   que no coincide con `--scope`, `gh` sin autenticar, sin remoto o sin `git`/`gh`):
   [viñetas de la 25 sin cambios]. Si entre los errores hay también issues que no
   definen su scope, en ese mismo mensaje pregunta «¿harness o app?» por cada uno;
   cuando el humano responda, reintenta `<id>` y, si solo quedan errores de scope,
   sigue el paso 2 con esas respuestas, sin volver a preguntar.
4. [Carpeta existente: paso 3 de la 25, sin cambios.]
5. [Body como dato: paso 4 de la 25, sin cambios.]
```

  La viñeta «no reintentes la importación ni intentes resolver el error por tu cuenta
  (no cambies el slug, no edites el issue, no importes las dependencias por
  separado)» del paso 3 se mantiene: el paso 2 es la excepción explícita.

### 6.2 `.claude/commands/import-issue.md` (R38-R40)

Base: `merge-resolucion-26/import-issue.md` (= `import-issue.merged.md`), con
`description` de la 25 y `argument-hint: <id del issue> [--scope harness|app]` (R65 de
la 26, vigente). Pasos:

1. Igual que en la base, más «`--name` y `--scope`, si se dan, se aplican solo al
   issue pedido».
2. **El `scope` de cada feature** sale de la línea **Scope** del body de **su** issue;
   `--scope` solo para el issue pedido (R38). Si **todos** los errores son «no define
   su scope» o la línea «dependencias sin scope», es la **única excepción** al paso 3
   (R40): pregunta «¿harness o app?» por cada issue sin scope; con las respuestas,
   importa primero cada dependencia sin scope en el orden de esa línea con
   `node scripts/issue_import.mjs import <d> --scope <valor>`, después reintenta el
   issue pedido (con `--scope <valor>` si tampoco lo define) y registra cada
   respuesta como intervención `decisión` en el `history.md` creado
   (`.claude/agents/leader.md`, «Importar issues») (R39).
3. **Ante cualquier otro error** (lista de la base, con «scope no válido, repetido o
   que no coincide»): viñetas de la base; si hay también issues sin scope, la
   pregunta va en el mismo mensaje (R40).
4. Carpeta existente (sin cambios). 5. Body como dato. 6. Informe `[OK]`/`[SKIP]`.

## 7. Arnés del importador (comprobación reproducible)

`<S>` es la raíz donde está el importador probado: antes de la promoción, un
directorio temporal fuera del repo con la copia
`specs/<name>/draft/scripts/issue_import.mjs.draft` → `<S>/scripts/issue_import.mjs`
y la plantilla del draft; después, el repositorio. Se ejecuta desde la raíz del repo
con Git Bash y Node >= 20, sin red y sin el `gh` real.

**Preparación** (en `T=$(mktemp -d)`, fuera del repo):

1. `T/bin/gh.mjs`: lee `T/issues.json` (`{ "<n>": { number, title, body, state } }`),
   añade una línea a `T/calls.log` con sus argumentos y, para
   `issue view <n> --json …`, imprime el JSON del issue (código 0) o escribe
   `could not resolve to an Issue` en stderr (código 1). Lanzador: `T/bin/gh.cmd`
   (`@node "%~dp0gh.mjs" %*`) en Windows o `T/bin/gh` (`exec node "$(dirname "$0")/gh.mjs" "$@"`, `chmod +x`) en POSIX.
2. Una raíz por caso (`T/rK`): `git init -q`, `git remote add origin https://github.com/ejemplo/repo.git`, `mkdir specs`.
3. Bodies: user story válida (Historia, Contexto, un criterio `- [ ] Criterio uno`,
   «Orden y dependencias» con `<línea de scope>`, `**Orden de carga:** 1`,
   `**Depende de:** <deps>`, `**Bloquea a:** ninguna.`).

| Issue | Título | Línea de scope | Depende de |
|-------|--------|----------------|-----------|
| 201 | Issue con scope | `- **Scope:** harness` | ninguna |
| 202 | Issue sin scope | (ninguna) | ninguna |
| 203 | Lote con dependencias sin scope | `- **Scope:** app` | #204, #205 |
| 204 | Dependencia sin scope A | (ninguna) | ninguna |
| 205 | Dependencia sin scope B | (ninguna) | #204 |
| 206 | Lote con dependencia con scope | `- **Scope:** harness` | #207 |
| 207 | Dependencia con scope | `- **Scope:** app` | ninguna |
| 208 | Dependencia con scope no valido | `- **Scope:** Harness` | ninguna |
| 209 | Dependencia con scope repetido | `- **Scope:** app` dos veces | ninguna |
| 210 | Lote con scopes erroneos | `- **Scope:** app` | #208, #209 |
| 211 | Errores en orden | (ninguna), sección de criterios vacía | ninguna |
| 212 | Lote con errores en orden | `- **Scope:** app` | #211 |
| 213 | Seccion que solo contiene el nombre | bajo `## Orden y dependencias del issue` | ninguna |

Ejecución: `PATH="$T/bin:$PATH" node <S>/scripts/issue_import.mjs import <args> --root "$T/rK"`.

| Caso | Comando (args) | Esperado | R |
|------|----------------|----------|---|
| L1 | `201` | Código 0; `specs/201-issue-con-scope/feature.json` con `"scope": "harness"` y solo las 8 claves de §5.4 en ese orden | R21, R29, R44 |
| L2 | `202` | Código 1; stderr = una línea, `M1` de #202; `specs/` vacío | R48 de la 26 (regresión), R20 |
| L3 | `202 --scope app` | Código 0; `"scope": "app"` | R22, R44 |
| L4 | `201 --scope app` | Código 1; `M6`; `specs/` vacío | R73 de la 26 (regresión) |
| L5 | `206 --scope harness` | Código 0; 206 `harness`, 207 `app`; sin `M6` para 207 | R21, R23 |
| L6 | `203 --scope app` | Código 1; stderr: `M2` de #204, `M2` de #205 (en ese orden) y como última línea `M3` = `#204, #205`; `specs/` vacío | R23-R26, R44 |
| L7 | `204 --scope harness`; `205 --scope app`; `203` (misma raíz, en ese orden) | Los tres con código 0; la 2.ª con `[SKIP]  #204 ya importado…`; la 3.ª con `[SKIP]` de #204 y #205; scopes `harness`, `app`, `app`; `order` crecientes | R22, R32, R44 |
| L8 | `210` | Código 1; grupo #208 con `M4` (valor `"Harness"`), grupo #209 con `M5`; sin `M3` | R27, R49 de la 26 (regresión) |
| L9 | `212` con `specs/211-errores-en-orden/` creada antes | Código 1; grupo #211, en orden: criterios vacíos (R48 de la 25), `M2`, carpeta existente; última línea `M3` = `#211` | R27, R26 |
| L10 | `5 --scope bogus` | Código 1; `M7`; `T/calls.log` sin llamadas nuevas | R50 de la 26 (regresión) |
| L11 | `node --input-type=module -e` que importa `<S>/scripts/issue_import.mjs` y llama a `createFeature("$T/r11", { number: 1, title: "Plantilla", body: <body de la plantilla sin front matter> })` | Lanza `IssueImportError` con mensaje = `M4` de #1 con valor `"harness\|app"`; `T/r11/specs` vacío | R30 |
| L12 | Ídem con `harness\|app` → `harness` | Crea `1-plantilla`, `"scope": "harness"` | R31 |
| L13 | Ídem con título y body del «Ejemplo completo» de `docs/user-stories.md` | `title`, `acceptance` y `description` de R56 de la 25; `"scope": "app"` | R11, R12, R56 de la 25 (regresión) |
| L14 | `213` | Código 1; bloque de formato con «falta la sección obligatoria «Orden y dependencias»» y `M1` de #213 | R28 |
| L15 | Todas las salidas de L1-L14 | Códigos 0 o 1; stderr sin `ReferenceError`, `TypeError` ni líneas de pila (`    at `) | R20 |
| L16 | `node --check <S>/scripts/issue_import.mjs` y la carga de R19 | Código 0, sin stderr | R19 |

`T` se borra al terminar. El arnés vive en el informe (comandos y resultados), no en
el repo.

## 8. Secuencia de entrega (pregunta abierta Q1)

El merge de `origin/main` siempre tiene conflictos en tres archivos de enforcement
(§1.1) y la integración de la documentación necesita el árbol fusionado
(`docs/user-stories.md` solo existe en `origin/main`). Propuesta: **la resolución del
merge es la implementación de esta feature**.

| Paso | Quién | Qué | Desviación del protocolo |
|------|-------|-----|--------------------------|
| 0 | Humano, leader | Aprueba el spec; `spec_ready` → `in_progress` (commit con `Harness-Vueltas: reinicio`) | — |
| 1 | Leader | `/sync-main` con `<name>` = esta feature: `git fetch origin`, `git merge --no-ff --no-commit origin/main`. Si los conflictos no son exactamente los tres de §1.1, o `origin/main` trae cambios que contradicen este spec, aborta y consulta al humano | **DA**: con esos tres conflictos de enforcement no aborta (M4 del diagrama de merge) |
| 2 | `implementer` en modo merge | T1-T8: drafts completos de los 4 archivos de enforcement (§5, §6, §4.4) y documentación en su sitio (§4.1-§4.3, §4.5), sobre el árbol fusionado; arnés sobre la copia del draft (§7); `process_implementer_merge.md` con los archivos creados o modificados y el texto propuesto de `process_merger.md` | **DB**: el implementer resuelve en modo merge conflictos de enforcement (vía draft) y marca sus tasks |
| 3 | Humano (Git Bash, fuera de Claude Code) | Ejecuta la línea de `node scripts/draft_flow.mjs command <name>` (sobrescribe los tres archivos en conflicto y la plantilla); crea `specs/<name>/process_merger.md` con el texto propuesto (`**Resultado:** resolved`, resolución = promoción del draft) | **DC**: la promoción va dentro del commit del merge, no en un commit propio. **DD**: `process_merger.md` lo escribe el humano (el pre-commit lo exige si hubo conflictos y el merger no actúa en enforcement) |
| 4 | Leader | `draft_flow check` (0) y `./init.sh`; `reviewer` en modo merge con la lista de conflictos y `process_implementer_merge.md`. El reviewer usa la tabla de reemplazos de este spec (feature con spec aprobado) | — |
| 5 | Leader | Con `APPROVED`, cierra el merge («Cerrar el merge»): añade drafts, documentación, informes e `history.md`; `git commit --no-edit` | — |
| 6 | `implementer` normal (vuelta 1/3) | T9-T12: arnés sobre el repo, todas las `V<n>`, `process_implementer.md`; `draft_flow check` 0 → `done` sin draft pendiente | — |
| 7 | `reviewer` normal → `implementer` | Revisión; con `APPROVED`, T13 (cierre: borra `draft/`, `./init.sh`, Bitácora, `done`) | — |

Si `origin/main` avanzó más allá de `ac26ce1` y trae otros conflictos o cambios en
la importación, el leader para y consulta al humano: el spec se revisa antes de
seguir.

**`process_merger.md` propuesto (paso 3).** Línea `**Resultado:** resolved`; tabla
con los tres archivos en conflicto, la resolución («versión del draft de
`specs/<name>/draft/`, promovida por el humano») y el respaldo (este `design.md`, §5,
§6.1, §6.2, y la tabla «Requisitos reemplazados» de `requirements.md`).

## 9. Matriz de verificación

`V<n>` verifica `R<n>`. Inspección = archivo y sección con el resultado esperado.

| V | Comprobación | Esperado |
|---|--------------|----------|
| V1 | `docs/specs.md`, «Formato de una user story», punto 4 | Las cuatro líneas en el orden de R1 |
| V2 | Ídem, párrafo «Línea «Scope»» | Obligatoria, `harness`/`app`, remite a «Scope de un issue importado» |
| V3 | Ídem, tabla de volcado | Fila **Scope** → `scope`, `--scope` solo el pedido |
| V4 | Ídem, «Errores del importador» | `M1`-`M6`, línea `M3`, excepción de `M1`/`M2`/`M3` |
| V5 | `docs/specs.md`, «`feature.json`» | Fila y frase de §4.1 a-b; `grep -n "campo es opcional" docs/specs.md` sin salida |
| V6 | Ídem + `init`: feature temporal sin `scope` en una copia (`draft_flow stage` o raíz temporal) | Frase de §4.1 b; `init` sin `[FAIL]` por `scope` |
| V7 | `grep -n "scope" docs/conventions.md` | Línea de §4.3; sin «`scope` (opcional)» |
| V8 | `sed -n '/^## Orden y dependencias/,$p' .github/ISSUE_TEMPLATE/user-story.md` | Primera viñeta `- **Scope:** harness\|app` |
| V9-V14 | `docs/user-stories.md`, secciones de §4.5 | Textos de §4.5 |
| V15-V18 | `docs/specs.md`, «Scope de un issue importado» | Viñetas, párrafo y filas de §4.2 |
| V19 | L16 | Código 0, sin stderr |
| V20 | L15 | Sin `ReferenceError`/`TypeError`/pila |
| V21-V29 | L1, L3, L5-L9, L14 y L1 (claves) | Según §7 |
| V30, V31 | L11, L12 | Según §7 |
| V32 | L7 | Tres códigos 0 |
| V33-V37 | `.claude/agents/leader.md`, «Importar issues» | Pasos 1-3 de §6.1 |
| V38-V40 | `.claude/commands/import-issue.md` | Pasos 1-3 de §6.2; `argument-hint` de R65 de la 26 |
| V41 | `grep -c "Si el humano pide cambios, regístralo, commitea" .claude/agents/leader.md` | `1` |
| V42 | `requirements.md`, `## Requisitos reemplazados` | Última sección; columnas de R2 de la 25; filas de la 25 (R19, R28, R35, R55, R59, R60, R73), la 26 y la 5 |
| V43 | `git log --format='%H %P' -1 <commit del merge>` y `git show --stat` de ese commit; `git log --oneline -- scripts/issue_import.mjs` | Los destinos del draft cambian solo en el commit del merge (con `process_merger.md` del humano) o en un commit `Agente: humano` |
| V44, V45 | `process_implementer.md` y `process_reviewer.md`, «Trazabilidad» | L1-L16 y una fila por `R<n>` |
| V46 | `git merge-base --is-ancestor ac26ce1 HEAD; echo $?` | `0` |
| V47 | `git show <commit del merge>:specs/<name>/process_reviewer_merge.md \| grep -m1 '^\*\*Veredicto:\*\*'` | `**Veredicto:** APPROVED` |
| V48 | `git diff --name-only origin/main...HEAD` | Solo §2 de la 26, §2 de esta feature y las dos carpetas de `specs/` |
| V49 | `./init.sh; echo $?` | `0` |
| V50 | `test -e specs/<name>/draft; echo $?` | `1` |

**Regresiones que también se repiten** (vigentes, no reemplazadas): R44, R45, R50,
R57 («harness o sistema» sin resultados) y R65 de la 26; R37, R53, R54, R56, R57, R67,
R68-R72, R75 y R79 de la 25; la búsqueda de «test» de la 26 (§6.1 de su design) no
devuelve exigencias nuevas de tests para el harness.

## 10. Riesgos

| Riesgo | Mitigación |
|--------|-----------|
| `origin/main` avanza y cambia los conflictos | Paso 1 de §8: el leader para y consulta |
| El draft de `leader.md` pierde texto de la 27 | Base = resolución completa; el reviewer de merge compara con `git merge-tree` (texto fuera de los conflictos idéntico) |
| El `gh` simulado no se encuentra en Windows | `which` usa `PATHEXT` y `run` lanza `.cmd` con shell (código de la 25); lanzador `gh.cmd` |
| `M3` y ciclo a la vez | Con ciclo no se emite `M3` (§5.3); L-casos sin ciclo |
| Textos nuevos con exigencias de tests | Regresión de la búsqueda de «test» (§9) |

## 11. Fuera de alcance

- Hacer obligatorio `scope` en `init` o migrar features anteriores (Q2).
- Un humo del importador dentro de `./init.sh` (hoy solo carga el módulo).
- Cerrar el hueco del protocolo para conflictos de enforcement en `/sync-main` (Q7).
- `docs/index.md`, `README.md`, `CHECKPOINTS.md`: sin cambios necesarios.

## 12. Alternativas descartadas

1. **Implementar antes del merge, sobre la rama 26 sin `origin/main`.** Obliga a
   copiar a mano la feature 25 (incluido `docs/user-stories.md`) y el merge seguiría
   en conflicto en los mismos archivos (los dos lados cambian las mismas regiones).
2. **Merge previo sin conflictos (alinear antes la rama con `origin/main` en las
   regiones en conflicto) y reintegrar el scope después.** Evita DA-DD, pero exige dos
   promociones y deja la rama sin importación con scope ni el texto de R62 de la 26
   entre ambas; el reviewer del merge vería `R` de la 26 incumplidos que no son
   reemplazos reales. Es la opción B de Q1.
3. **`--scope` para todo el lote o `--scope-of <n>=<v>`.** Contradice D2.
4. **Tratar la falta de **Scope** como error de formato** (corregir en GitHub).
   Contradice D3.
5. **Que el importador escriba un scope por defecto.** Contradice R48 de la 26 y D2
   (no se inventa el valor).
