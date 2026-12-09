# Design — 25-declarar-requisitos-reemplazados-y-definir-el-formato-de-carga-de-user-stories

Dos cambios del **harness** (decisión del humano, 2026-12-09), sin tests
permanentes; la evidencia de cada `R<n>` es una comprobación reproducible
(`docs/verification.md`, «Verificación del harness»):

1. **Requisitos reemplazados** (R1-R16): regla en `docs/specs.md`, sección en
   `docs/protocol.md` y conducta del `spec_author`, el `leader`, el `reviewer` (modo
   merge) y el `merger`.
2. **Formato de carga de user stories** (R17-R60): formato en `docs/specs.md`, guía
   `docs/user-stories.md`, plantilla de issue y validación en el importador.

Las decisiones que dependen de una pregunta abierta (Q1-Q4 de
`process_spec_author.md`) se diseñan con la propuesta por defecto.

## 1. Estado de partida

Medido sobre `HEAD` `83c1fed`:

- `scripts/issue_import.mjs`: `createFeature` toma `acceptance` de
  `extractAcceptance(body)` (cualquier casilla `[ ]`/`[x]`/`[X]`, con o sin viñeta e
  indentación, de la primera sección de criterios o de todo el body), rechaza solo si
  no hay ítems (`NO_CRITERIA_MSG`), escribe `description = body.trim() || title` y
  `order = max + 10` (`nextOrder`). No mira ninguna otra sección.
- `docs/specs.md` > «Formato del body de un issue importable» documenta solo esa
  extracción (R18 de `202612052042-fix-issue-import-acceptance`).
- Los bodies de los issues importados desde el #5 ya usan `## Historia`,
  `## Contexto`, `## Criterios de aceptación` y `## Orden y dependencias`; los #3 y
  #4 usaban líneas en negrita y el #4 no tenía «Contexto»; el #13 no tiene
  encabezados. No se reimportan: la validación nueva solo afecta a importaciones
  futuras.
- Seis features ya declaran reemplazos, con títulos y columnas distintos: «…que esta
  feature reemplaza» (9), «…reemplaza o modifica» (11, 12, 24) y «Requisitos
  anteriores sustituidos o modificados» (10, 13). R6 los hace equivalentes sin
  editarlos (cada rama toca solo su carpeta).
- `.claude/agents/reviewer.md` («Si el merge afecta al harness») emite
  `NEEDS_HUMAN` ante cualquier `R<n>` que no se cumple, y su tabla de veredictos
  da `ESCALATE` ante una contradicción con un `requirements.md`;
  `.claude/agents/merger.md` («Contradicción con un requirement») termina con
  `escalate`. Ninguno consulta reemplazos.

## 2. Archivos

| Archivo | Acción | Enforcement (va por `draft/`) | `R<n>` |
|---------|--------|-------------------------------|--------|
| `docs/specs.md` | modificar | no | R1-R6, R8, R17-R26 |
| `docs/protocol.md` | modificar | no | R15, R16 |
| `docs/user-stories.md` | crear | no | R29-R37 |
| `docs/index.md` | modificar | no | R40 |
| `docs/knowledge/index.md` | modificar | no | R39 |
| `docs/structure.md` | modificar | no | R42 |
| `AGENTS.md` | modificar | no | R41 |
| `README.md` | modificar | no | R38, R58 |
| `scripts/issue_import.mjs` | modificar | **sí** | R27, R28, R43-R51 (y R55-R57) |
| `.github/ISSUE_TEMPLATE/user-story.md` | crear | **sí** | R52-R54 (y R55) |
| `.claude/agents/spec_author.md` | modificar | **sí** | R7, R8 |
| `.claude/agents/leader.md` | modificar | **sí** | R9, R60 |
| `.claude/agents/reviewer.md` | modificar | **sí** | R10-R12, R15 |
| `.claude/agents/merger.md` | modificar | **sí** | R13-R15 |
| `.claude/commands/import-issue.md` | modificar | **sí** | R59 |

Rutas de draft (`docs/enforcement.md`, «Draft de enforcement»), bajo
`specs/25-declarar-requisitos-reemplazados-y-definir-el-formato-de-carga-de-user-stories/draft/`:

```text
scripts/issue_import.mjs.draft
_github/ISSUE_TEMPLATE/user-story.md.draft
_claude/agents/spec_author.md.draft
_claude/agents/leader.md.draft
_claude/agents/reviewer.md.draft
_claude/agents/merger.md.draft
_claude/commands/import-issue.md.draft
```

Los existentes se copian con `node scripts/draft_flow.mjs add <name> <ruta>` y se
editan en el draft; la plantilla, que es nueva, se escribe directamente en su ruta
de draft. Sin `borrar.txt`. No se tocan `harness.json`, `init.sh`,
`scripts/init.mjs`, `scripts/harness_common.mjs`, los hooks ni `CLAUDE.md`.

## 3. Requisitos reemplazados (R1-R16)

### 3.1 `docs/specs.md`

Sección nueva «Requisitos reemplazados» detrás de «requirements.md — EARS
estricto», con:

- La obligación de terminar `requirements.md` con `## Requisitos reemplazados` (R1).
- La tabla y su ejemplo (R2):

  ```markdown
  ## Requisitos reemplazados

  | Feature de origen | R<n> reemplazado | R<n> que lo sustituye | Motivo |
  |-------------------|------------------|-----------------------|--------|
  | `202612052042-fix-issue-import-acceptance` | R7 | R43 | Sin sección de criterios el issue se rechaza |
  ```

- La frase exacta para «no reemplaza nada» (R3), la definición de requisito
  reemplazado y de fila parcial «(solo …)», y que lo no listado sigue vigente (R4).
- Que la aprobación del spec aprueba los reemplazos y que solo cuentan los de una
  feature `in_progress` o `done` (R5). Una feature en `pending`, `spec_ready` o
  `blocked` en otra rama no ha pasado la puerta: sus reemplazos no cuentan.
- La equivalencia de los tres títulos históricos (R6).

En «Informes de los agentes», una frase: `process_spec_author.md` incluye
`## Requisitos reemplazados` (R8).

### 3.2 Agentes (draft)

- **`spec_author.md`** (R7, R8): un paso nuevo del «Protocolo» entre el 3 y el 4
  («Busca en los `requirements.md` de las demás features los `R<n>` que la feature
  deja de cumplir y completa `## Requisitos reemplazados` (`docs/specs.md`)»), una
  línea en «Relanzamiento por pedido de cambio» y en «Remediación» diciendo que la
  sección se revisa también entonces, y la sección `## Requisitos reemplazados` en
  la plantilla del informe (lista `<feature> R<n>` o `ninguno`).
- **`leader.md`** (R9): en el Caso A, paso 5, «Transmite las preguntas abiertas y
  la sección `## Requisitos reemplazados` del informe».
- **`reviewer.md`** (R10-R12, R15): en «Si el merge afecta al harness», tras
  «Comprueba sobre el árbol fusionado…»: antes de emitir `NEEDS_HUMAN` por un
  `R<n>` que no se cumple, busca el `R<n>` en la sección de requisitos reemplazados
  (o equivalente, R6) de los `requirements.md` del árbol fusionado cuyas features
  tienen `status` `in_progress` o `done` en el árbol fusionado; si figura, la fila
  lleva `reemplazado por <feature> <R<m>>` y no hay `NEEDS_HUMAN` por él; si no,
  `NEEDS_HUMAN`. En la tabla de veredictos, `ESCALATE` excluye la contradicción con
  un `R<n>` listado. Una frase para las filas parciales.
- **`merger.md`** (R13-R15): «Contradicción con un requirement» se parte en dos
  viñetas (listado → resuelve y cita la fila; no listado → `escalate`) y una frase
  para las filas parciales. El merger ya lee los `requirements.md`; se añade que
  mira las secciones de reemplazos y el `status` de `feature.json` en ambos lados
  (`git show HEAD:` / `git show MERGE_HEAD:`), sin comandos nuevos.

### 3.3 `docs/protocol.md`

Sección nueva «Requisitos reemplazados» detrás de «Merge de origin/main» con una
tabla Quién / Qué (completa, aprueba, usa) y el efecto (R16), más la regla de filas
parciales (R15).

## 4. Formato de una user story (R17-R28)

### 4.1 `docs/specs.md` > «Formato de una user story»

Sustituye a «Formato del body de un issue importable» (R17). Contenido:

1. Título en el título del issue, no en el body (R18).
2. Secciones obligatorias y orden recomendado (R19), cómo se reconocen (R20),
   secciones opcionales (R21).
3. Criterio válido y ejemplos de líneas que no lo son (R22).
4. Tabla de volcado a `feature.json` (R23):

   | Parte de la user story | Campo de `feature.json` |
   |------------------------|-------------------------|
   | Título del issue | `title`; su slug forma `name` (`<n>-<slug>`) |
   | Body (sin la línea `# <título>` inicial, R51) | `description` |
   | Criterios de aceptación | `acceptance` |
   | Número del issue | `issue` |
   | Orden y dependencias | no se vuelca: `order` = mayor `order` + 10 (R26) |

5. Errores (R24) con el formato exacto de R44 y R46, y el de R48.
6. Decisión de orden y dependencias (R26).
7. Plantilla y guía (R25).

### 4.2 Orden y dependencias (Q1, propuesta por defecto A)

| Opción | Qué hace | Coste | Decisión |
|--------|----------|-------|----------|
| **A. Solo texto** | `order` = mayor + 10; «Orden de carga», «Depende de» y «Bloquea a» quedan en `description` | Ninguno en el importador; la guía pide importar en orden de carga | **Propuesta** |
| B. Leer «Orden de carga» para `order` | `order` = base del lote + 10 × orden de carga | Hay que definir la base del lote (no hay concepto de lote) y resolver choques con el backlog existente; un issue importado solo rompe el cálculo | Descartada |
| C. Campo nuevo (`depends_on`) | El importador guarda los issues de «Depende de» | Cambia el esquema de `feature.json` (feature 5), `scripts/init.mjs` y el leader tendría que respetar dependencias al elegir feature: un cambio de protocolo fuera del alcance | Descartada |

Con A el importador no cambia en `order` (R27 es comprobable con el código actual)
y R28 deja fijado que no aparecen campos nuevos.

## 5. Importador (draft de `scripts/issue_import.mjs`)

Firmas nuevas (exportadas, puras, sin E/S):

```js
export const REQUIRED_SECTIONS = ["Historia", "Contexto", "Criterios de aceptación", "Orden y dependencias"]; // R19, R44
export const FORMAT_MSG = "no sigue el formato de user story (ver docs/user-stories.md):"; // R44
const CRITERION_RE = /^- \[ \][ \t]+\S/; // R22: criterio válido

/** Texto normalizado de un encabezado: sin acentos, minúsculas, espacios colapsados, sin extremos ni ':' final. R20 */
export function normalizeHeading(text) {}

/** Problemas de formato del body, en el orden de R47. [] si sigue el formato. R43-R47 */
export function formatProblems(body) {}

/** Body sin la línea `# <título>` inicial (R51). Si no la tiene, el body tal cual. */
export function stripTitleLine(body, title) {}
```

- `normalizeHeading`: `NFKD` + quitar marcas, minúsculas, `\s+` → espacio, `trim`,
  quitar un `:` final y volver a recortar. `isCriteriaHeading` pasa a usarla (mismo
  resultado para los casos de R3 de `202612052042-fix-issue-import-acceptance`).
- `formatProblems(body)`:
  1. Parte el body por `\r\n|\r|\n` (línea `k` = índice + 1).
  2. Recorre los encabezados (`headingOf`) y marca presentes `historia`,
     `contexto` y `orden y dependencias` (igualdad) y la de criterios
     (`isCriteriaHeading`).
  3. Por cada sección de `REQUIRED_SECTIONS` ausente, en ese orden:
     `  - falta la sección obligatoria «<Sección>»`.
  4. Si hay sección de criterios, delimita la primera como `extractAcceptance`
     (hasta el siguiente encabezado de nivel igual o superior) y, por cada línea no
     vacía (`trim() !== ""`) que no cumple `CRITERION_RE`:
     `  - línea <k>: «<línea.trimEnd()>» no es un criterio con la forma «- [ ] <texto>»`.
- `createFeature`: tras el chequeo de duplicado y antes de `extractAcceptance`:

  ```js
  const problems = formatProblems(issue.body);
  if (problems.length) throw new IssueImportError([`el issue #${issue.number} ${FORMAT_MSG}`, ...problems].join("\n"));
  ```

  `main` ya escribe `[harness] <mensaje>` en stderr y devuelve 1, así que la
  cabecera queda como en R44 y las líneas debajo. Con el formato correcto,
  `extractAcceptance` devuelve exactamente los criterios válidos (R50: su regex
  admite `- [ ] texto` y recorta); si devuelve `[]` (sección de criterios sin
  líneas no vacías) sigue el error `NO_CRITERIA_MSG` (R48).
- `description: stripTitleLine(issue.body, issue.title).trim() || issue.title`
  (R51). `stripTitleLine` busca la primera línea con `trim() !== ""`; si
  `headingOf` le da nivel 1 por ATX (no negrita) y su texto, recortado, es igual a
  `issue.title.trim()`, devuelve las líneas restantes unidas con `\n`.
- No cambian `nextOrder` (R27), los campos del objeto `feature` (R28),
  `extractAcceptance` (R16 de `202612052042-fix-issue-import-acceptance` sigue
  cumpliéndose al llamarla directamente), la consulta a `gh` ni el resto de
  subcomandos. El body sigue sin pasarse a procesos hijos.
- Excepciones: se reutiliza `IssueImportError`; no se añade ninguna.

Orden de las comprobaciones de `createFeature`: slug → duplicado → formato
(R43-R47) → criterios vacíos (R48) → carpeta existente → escritura. Ningún error
crea nada porque todos ocurren antes de `mkdirSync`.

## 6. Plantilla `.github/ISSUE_TEMPLATE/user-story.md` (R52-R54)

Plantilla Markdown (no formulario YAML, §9):

```markdown
---
name: User story
about: Trabajo nuevo para el harness, con el formato de docs/user-stories.md
title: ''
labels: ''
---

## Historia

**Como** rol de quien pide el cambio,
**quiero** lo que necesita,
**para** el beneficio que obtiene.

## Contexto

Situación actual, problema y referencias (issues, features, documentos).

## Criterios de aceptación

- [ ] Un criterio verificable por línea, con la forma «- [ ] texto».

## Orden y dependencias

- **Orden de carga:** 1
- **Depende de:** ninguna.
- **Bloquea a:** ninguna.
```

Sin comentarios HTML ni marcadores `<...>` (R54): quedarían en `description`. Las
líneas `**Como** …` y `- **Orden de carga:** …` no son encabezados (`BOLD_RE` exige
la línea completa en negrita).

## 7. Guía `docs/user-stories.md` (R29-R37)

Secciones: «Título y body» (R30), «Secciones» (R31, remite a `docs/specs.md`),
«Criterios» (R32: `- [ ] El importador rechaza…` aceptada; `* [ ] a`, `- [x] a`,
`  - [ ] a` y `- [ ]` rechazadas), «Crear el issue» (R33: *New issue* → plantilla
«User story»), «Varios issues» (R34), «Importar» (R35) y «Ejemplo completo» (R36,
R37).

El ejemplo usa una línea `**Título del issue:** \`<texto>\`` seguida de **un único**
bloque ```` ```markdown ```` con el body (cuatro secciones obligatorias en el orden
de la plantilla y una «Notas para el spec»), y un bloque ```` ```json ```` con
`title`, `acceptance` y `order` resultantes. Así la comprobación de R56/R57 extrae
título y body sin ambigüedad.

Enlaces: `README.md` (R38, R58: sección «Cargar trabajo» o la lista de
documentación, y la lista de «Adoptarlo en un proyecto» con
`docs/user-stories.md` y `.github/ISSUE_TEMPLATE/user-story.md`),
`docs/knowledge/index.md` (R39: un párrafo antes de «## Módulos», no una fila),
`docs/index.md` (R40: filas `user story`, `Requisitos reemplazados`,
`user-story.md`; «Dónde se define» de `issue_import.mjs` pasa a «Formato de una
user story»; los enlaces se validan con `./init.sh`), `AGENTS.md` (R41) y el árbol
de `docs/structure.md` (R42). No se añade a «Documentos obligatorios»: `./init.sh`
no cambia.

## 8. Verificación

Sin tests permanentes. Antes de la promoción, el implementer crea una raíz con
`node scripts/draft_flow.mjs stage <name> <dir>` (fuera del repo) y ejecuta en ella
un script de comprobación propio, fuera del repo, que importa `createFeature`,
`formatProblems` y `main` del `scripts/issue_import.mjs` de esa raíz y usa una raíz
temporal con `specs/` vacía para cada caso. Tras la promoción, el reviewer lo
repite sobre el repo. Casos mínimos:

| Caso | Esperado | `R<n>` |
|------|----------|--------|
| Body sin «Contexto» ni «Orden y dependencias» | código 1, cabecera + 2 líneas en el orden de R44, sin carpeta | R43, R44 |
| Criterios con `* [ ] a`, `[ ] a`, `- [x] a`, `  - [ ] a`, `- [ ]` y un párrafo | código 1, una línea por cada una con su `<k>`, sin carpeta | R22, R45, R46 |
| Sección que falta + línea inválida | secciones primero, luego líneas | R47 |
| Cuatro secciones, criterios vacíos | código 1, mensaje de R13 de la feature `202612052042-…` | R48 |
| Secciones en otro orden + «Notas para el spec» | crea la feature | R49 |
| Body válido con «Orden de carga: 1» y backlog con `order` máximo 130 | `order` 140; claves exactas de R28; `acceptance` según R50 | R27, R28, R50 |
| Body con `# <título>` inicial | `description` sin esa línea | R51 |
| Plantilla sin modificar (sin front matter) | crea sin error | R55 |
| Ejemplo de `docs/user-stories.md` | `title`, `acceptance`, `description` según R56 | R56 |
| Ejemplo precedido de `# <título>` | `description` igual a R56 | R57 |

Los `R<n>` de documentación y agentes se comprueban por inspección (`grep -n` de
la frase o sección, con el resultado esperado), y R61 y R63 con
`node scripts/draft_flow.mjs check <name>` (0), `git log` del commit de promoción
(`Agente: humano`) y `./init.sh`.

## 9. Alternativas descartadas

- **Avisar sin rechazar** (Q2): crear la feature con un aviso deja en `specs/` una
  feature con `acceptance` incompleto, que el `spec_author` traduciría sin saberlo;
  corregir el issue y reimportar es barato porque no se creó nada.
- **Ignorar las líneas de la sección de criterios que no son criterios** (Q3):
  tolera párrafos explicativos, pero un criterio mal escrito (`* [ ]`, partido en
  dos líneas) se perdería en silencio, que es justo lo que el criterio C7 quiere
  evitar.
- **Formulario de issue YAML** (`.github/ISSUE_TEMPLATE/*.yml`): genera encabezados
  `###` y `_No response_` en campos vacíos, y el campo de criterios seguiría
  siendo texto libre donde hay que escribir `- [ ]`. La plantilla Markdown produce
  exactamente el body documentado.
- **Guía dentro de `docs/specs.md`** (Q4): `docs/specs.md` es el documento del
  proceso SDD para agentes; la guía es para el humano y tiene un ejemplo largo.
  Documento propio, enlazado.
- **Anotar los `requirements.md` de las features reemplazadas**: rompería «cada
  rama toca solo su carpeta» (`docs/specs.md`) y generaría conflictos; la fuente es
  la tabla de la feature nueva.
- **Validar en `./init.sh` que todo `requirements.md` tenga la sección**: haría
  fallar las features anteriores que no la tienen o la tienen con otro título; queda
  como regla documental que revisa el reviewer.
- **Cambiar `extractAcceptance` para que solo acepte `- [ ]`**: rompería R16 de
  `202612052042-fix-issue-import-acceptance` (extracción del body del #3) sin
  necesidad; la validación previa ya garantiza que solo entran criterios válidos.
  Los reemplazos de esta feature están en `requirements.md`, «Requisitos
  reemplazados».
