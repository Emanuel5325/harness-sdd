# Design — 25-declarar-requisitos-reemplazados-y-definir-el-formato-de-carga-de-user-stories

Dos cambios del **harness** (decisión del humano, 2026-12-09), sin tests
permanentes; la evidencia de cada `R<n>` es una comprobación reproducible
(`docs/verification.md`, «Verificación del harness»):

1. **Requisitos reemplazados** (R1-R16): regla en `docs/specs.md`, sección en
   `docs/protocol.md` y conducta del `spec_author`, el `leader`, el `reviewer` (modo
   merge) y el `merger`.
2. **Formato de carga de user stories** (R17-R60): formato en `docs/specs.md`, guía
   `docs/user-stories.md`, plantilla de issue y validación en el importador.

Q1-Q7 las decidió el humano el 2026-12-09 (Q1: opción A más la importación de las
dependencias, §4.2; Q6: `order` de 10 en 10 desde el mayor + 10 en toda
importación, para dejar huecos; Q7: rechazo de «Depende de» sin `#<n>` ni
«ninguna» y todos los errores de la importación mostrados al humano a la vez, §5 y
§5.1).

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
| `docs/specs.md` | modificar | no | R1-R6, R8, R17-R26, R64, R80 |
| `docs/protocol.md` | modificar | no | R15, R16 |
| `docs/user-stories.md` | crear | no | R29-R37, R80 |
| `docs/index.md` | modificar | no | R40 |
| `docs/knowledge/index.md` | modificar | no | R39 |
| `docs/structure.md` | modificar | no | R42 |
| `AGENTS.md` | modificar | no | R41 |
| `README.md` | modificar | no | R38, R58 |
| `scripts/issue_import.mjs` | modificar | **sí** | R27, R28, R43-R51, R65-R78, R81 (y R55-R57) |
| `.github/ISSUE_TEMPLATE/user-story.md` | crear | **sí** | R52-R54 (y R55) |
| `.claude/agents/spec_author.md` | modificar | **sí** | R7, R8 |
| `.claude/agents/leader.md` | modificar | **sí** | R9, R60, R79 |
| `.claude/agents/reviewer.md` | modificar | **sí** | R10-R12, R15 |
| `.claude/agents/merger.md` | modificar | **sí** | R13-R15 |
| `.claude/commands/import-issue.md` | modificar | **sí** | R59, R79 |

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
   | Orden y dependencias | queda como texto en `description`; las referencias `#<n>` de **Depende de** traen sus issues al mismo lote (R64); `order` = mayor `order` + 10, de 10 en 10 en el lote (R26, R27) |

5. Formato de **Depende de**: `#<n>` o «ninguna», texto libre alrededor (R64).
6. Errores (R24) con el formato exacto de R44, R46, R65, R66, R71, y el de R48, y que
   se informan todos a la vez en el orden de R73 (R81).
7. Decisión de orden y dependencias (R26) y motivo del + 10 (R80): un párrafo
   «¿Por qué de 10 en 10?» que dice que los huecos permiten intercalar a mano una
   feature entre dos importadas (p. ej. `order` 145 entre 140 y 150) sin renumerar
   las demás. La fila `order` de la tabla de campos de `feature.json` ya habla de
   huecos; se le añade el enlace a ese párrafo.
8. Plantilla y guía (R25).

### 4.2 Orden y dependencias (Q1, decidida)

Decisión del humano: opción A (texto en `description`, sin campo nuevo) **más**
importar con el issue pedido todas sus dependencias, con `order` de 10 en 10 desde
el mayor + 10 (Q6: el humano descartó el + 1 de la segunda ronda para conservar los
huecos). Opciones, para la traza:

| Opción | Qué hace | Decisión |
|--------|----------|----------|
| A. Solo texto | `order` = mayor + 10; todo queda en `description` | Base de la decisión |
| **A + lote** | A, y `/import-issue <id>` trae las dependencias de «Depende de», en orden topológico, con `order` mayor + 10, + 20, … | **Decidida** |
| A + lote con + 1 | Igual, con `order` mayor + 1, + 2, … | Descartada (Q6): sin huecos, intercalar una feature a mano obliga a renumerar |
| B. Leer «Orden de carga» para `order` | `order` = base del lote + 10 × orden de carga | Descartada: el orden topológico de las dependencias ya da el orden; «Orden de carga» sería una segunda fuente que puede contradecirlo |
| C. Campo nuevo (`depends_on`) | Guarda los issues de «Depende de» en `feature.json` | Descartada: cambia el esquema (feature 5), `scripts/init.mjs` y el protocolo de elección de feature |

**Análisis de viabilidad** (el veredicto está en `process_spec_author.md`):

| Punto | Resolución en este spec |
|-------|-------------------------|
| Extraer dependencias del texto | Solo las referencias `#<n>` de la línea «Depende de» (definición en `requirements.md`); el texto que las rodea («integrado en `main`») es libre. `owner/repo#12`, `abc#12` y URLs no cuentan. «Depende de» sin referencias ni «ninguna» se rechaza (R66, Q7) para que una dependencia escrita en prosa no se pierda en silencio |
| Transitivas, ciclos, orden | Recorrido en anchura desde `<id>`; ciclo → rechazo sin crear nada (R71); orden de Kahn con desempate por número de issue (R70), determinista |
| Ya importadas o `done` | Cualquier issue importado (cualquier `status`) se omite con `[SKIP]` y no se recorre (R68): no se vuelven a consultar bodies antiguos sin el formato (#3, #4, #13). Como el lote recibe `order` mayores que todos los existentes, siguen yendo detrás de sus dependencias ya importadas |
| Inexistentes o cerradas | Inexistente → rechazo atómico (R72). Cerrada y no importada → `[SKIP]` y no se recorre (R69, Q5): un issue cerrado está hecho o descartado. El issue `<id>` pedido se importa aunque esté cerrado, como hoy |
| «Bloquea a» | No se lee ni se sigue (R64, R77): importar #25 no trae #32; importar #32, que depende de #25, sí trae #25 |
| `order` de 10 en 10 | Cada feature del lote recibe el `order` de la anterior + 10 (la primera, mayor + 10; 10 con el backlog vacío), igual que si se importaran una a una en orden topológico: R39 de `3-…` sigue vigente. Los huecos permiten intercalar a mano (R80). Dos ramas o worktrees que importan en paralelo pueden repetir `order` (hoy hay dos features con `order` 80); `init` lo admite (desempate por `name`). Igual que hoy, un issue importado solo en otra rama no se ve y puede importarse dos veces; esta feature no lo cambia |
| «Orden de carga» | Solo texto (R26, R77); la guía lo presenta como informativo |
| Formato y atomicidad | Se consultan y validan todos los issues del lote antes de crear nada (R72); se informan todos los errores de todos los issues en una sola ejecución (R73, R81). Una carpeta ocupada de una dependencia no admite `--name` en la misma orden: se importa primero la dependencia con `--name` y se reintenta, y entonces queda omitida como importada (R75) |
| Seguridad | Los números de dependencia salen del body: se pasan a `gh` como `String(entero)` validado (R78), igual que hoy `<id>`. Requiere declarar el reemplazo parcial de R14 de `202612052042-…` y R15 de `202612051515-…` |
| Criterios del issue | C6 queda cubierto con R26-R28 y R67-R79; C9 no cambia (la plantilla dice «ninguna»); C5 cambia el «en qué orden cargar varios issues» (R34) |

Conclusión: la propuesta es viable sin cambiar el esquema de `feature.json` ni
`scripts/init.mjs`; no hace falta una alternativa. R28 deja fijado que no aparecen
campos nuevos.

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

/** Valor de la línea «Depende de» de la sección «Orden y dependencias», o null si no hay línea. R65 */
export function dependsOnValue(body) {}

/** Dependencias del body: enteros distintos de las referencias `#<n>`, en orden. [] si no hay línea. R64, R78 */
export function dependencies(body) {}

/** Error del entorno (R81): corta la importación y se informa solo. */
export class IssueEnvError extends IssueImportError {}

/** Une errores para un único IssueImportError: cada uno en su línea `[harness] ` (R73). */
export function joinErrors(list) {}

/** Orden topológico (R70) o { cycle: [a, b, …, a] } (R71). graph: Map<n, n[]> solo con aristas dentro del lote. */
export function topoOrder(graph) {}

/**
 * Importa `<id>` y su lote (R67-R78). Consulta con `fetch(n)` (por defecto fetchIssue),
 * valida todo antes de escribir y devuelve { created: [{ name, number, order }], skipped: [línea] }.
 * Lanza IssueImportError sin haber creado nada.
 */
export function importIssue(root, id, { slug = null, fetch = (n) => fetchIssue(n, root) } = {}) {}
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
  4. Si hay sección «Orden y dependencias»: si `dependsOnValue` es `null`, la línea de
     R65; si no lo es, `dependencies` da `[]` y el valor normalizado (`normalizeHeading`
     sin el `.` final) no es `ninguna` ni `ninguno`, la línea de R66.
  5. Si hay sección de criterios, delimita la primera como `extractAcceptance`
     (hasta el siguiente encabezado de nivel igual o superior) y, por cada línea no
     vacía (`trim() !== ""`) que no cumple `CRITERION_RE`:
     `  - línea <k>: «<línea.trimEnd()>» no es un criterio con la forma «- [ ] <texto>»`.
- Errores acumulados (R73, R81): `prepareFeature` no lanza al primer error de
  validación; junta en una lista, en el orden de R73, el del slug, el bloque de
  formato (`[`el issue #${n} ${FORMAT_MSG}`, ...problems].join("\n")`), el de
  `NO_CRITERIA_MSG` si la sección de criterios existe y `extractAcceptance` da `[]`
  (R48; con el formato correcto `extractAcceptance` devuelve exactamente los
  criterios válidos, R50) y el de la carpeta existente. Solo el duplicado del issue
  lanza en el acto (R81). `joinErrors(list)` los une con `"\n[harness] "`: `main` ya
  antepone `[harness] ` al primero y devuelve 1, así que cada error empieza en su
  línea `[harness] ` y las líneas `  - …` del bloque quedan debajo de su cabecera
  (R44). `createFeature` lanza `IssueImportError(joinErrors(errors))` si la lista no
  está vacía.
- Errores del entorno (R81): clase nueva `IssueEnvError extends IssueImportError`,
  que `checkOrigin` y `fetchIssue` usan para git/gh no instalados o no ejecutables,
  `gh` sin autenticar y sin remoto. «El issue #n no existe», «gh falló» y «respuesta
  de gh no válida» siguen siendo `IssueImportError` (errores de un issue).
- `description: stripTitleLine(issue.body, issue.title).trim() || issue.title`
  (R51). `stripTitleLine` busca la primera línea con `trim() !== ""`; si
  `headingOf` le da nivel 1 por ATX (no negrita) y su texto, recortado, es igual a
  `issue.title.trim()`, devuelve las líneas restantes unidas con `\n`.
- `dependsOnValue(body)`: delimita la sección «Orden y dependencias» como la de
  criterios; en cada línea quita `^[ \t]*[-*][ \t]+` y todos los `**`, y la primera
  cuyo texto, sin acentos y en minúsculas, casa con `/^[ \t]*depende de[ \t]*:/` da
  el valor (lo que sigue al primer `:`, recortado).
- `dependencies(body)`: `DEP_RE = /(?<![\p{L}\p{N}_\/])#([1-9]\d*)(?![\p{L}\p{N}_])/gu`
  sobre el valor; `Number(m[1])`, sin repetir. Solo estos enteros, como `String(n)`,
  llegan a `gh` (R78); el `run` existente ya los trata como literales.
- `fetchIssue` pide `number,title,body,state` y devuelve también `state` (cadena; si
  falta, `"OPEN"`). Mismos errores que hoy.
- `nextOrder` no cambia: `max + 10` (`10` sin features) (R27).
- `createFeature(root, issue, slug)` conserva su firma y su conducta para un issue
  (la usan R55-R57 y la verificación), con `order` = `nextOrder`. Se parte en
  `prepareFeature(specsDir, issue, slug, { dependency = false })` (todas las
  comprobaciones, sin E/S de escritura; devuelve `{ name, folder, feature, errors }`
  sin `order`) y `writeFeature(folder, feature)` (`feature.json` + `history.md`),
  que reutiliza `importIssue`.
- `importIssue(root, id, { slug, fetch })`:
  1. Duplicado de `<id>` o error al consultar `<id>` → se lanza solo (R81; R9 de
     `202612051515-…` sigue vigente para `<id>`).
  2. Cola desde `<id>`. Por cada issue consultado, sus dependencias `d`: si es
     importada (`findDuplicate`) → línea `[SKIP]` de R68; si no, si ya está en el
     lote → solo arista; si no, `fetch(d)`; si `state === "CLOSED"` → `[SKIP]` de
     R69; si no, se añade al lote y a la cola. Si `fetch(d)` lanza `IssueEnvError`,
     se relanza en el acto (nada creado); si lanza otro `IssueImportError`, se
     guarda como error de `#d` (con la arista), no se recorre y se sigue (R81).
  3. `topoOrder` sobre las aristas entre issues consultados (Kahn; la siguiente es
     la de menor número entre las de grado de entrada 0). Si sobran nodos: se parte
     del menor restante, se sigue su menor dependencia restante hasta repetir un
     nodo, y el ciclo se rota para empezar en su menor número → error de R71, que se
     guarda.
  4. `prepareFeature` de cada issue consultado (en orden topológico, o por número si
     hay ciclo), con `slug` solo para `<id>` (R74) y `dependency: true` para el
     resto, que cambia el mensaje de carpeta existente por el de R75.
  5. Si hay algún error guardado: un único `IssueImportError(joinErrors(...))` con
     los errores de cada issue en orden creciente de número (consulta, o los de
     `prepareFeature`) y al final el del ciclo (R73). Nada creado.
  6. Solo entonces escribe: `order` = `nextOrder` para la primera y la anterior + 10
     para cada siguiente (R27), `writeFeature` en orden. Si una escritura falla
     (E/S), borra las carpetas creadas en esta llamada antes de relanzar.
- `main` (`import`): llama a `importIssue`, imprime las líneas `[SKIP]` en el orden
  en que se produjeron y luego una línea `[OK]` de R76 por feature creada.
- No cambian los campos del objeto `feature` (R28), `extractAcceptance` (R16 de
  `202612052042-fix-issue-import-acceptance` sigue cumpliéndose al llamarla
  directamente), `HISTORY_TEMPLATE`, los exports que usa `scripts/branch_flow.mjs`
  ni los subcomandos `slug` y `check-issues`.
- Excepciones: se reutiliza `IssueImportError` y se añade `IssueEnvError` (subclase,
  para los errores del entorno de R81).

Orden de las comprobaciones de `prepareFeature`: slug → duplicado (lanza) → formato
(R43-R47, R65, R66) → criterios vacíos (R48) → carpeta existente, acumulando todo
salvo el duplicado. En `importIssue`, consultas de todo el lote → ciclo →
`prepareFeature` de todos → informe único de errores → escritura. Ningún error de
validación crea nada porque todos ocurren antes del primer `mkdirSync`.

### 5.1 Skill y leader ante un error (R59, R60, R79)

`.claude/commands/import-issue.md` y «Importar issues» de `.claude/agents/leader.md`
dicen lo mismo: si `import` termina con código distinto de 0, el leader copia al
humano el stderr completo en un bloque de código, sin resumir; no toca `specs/`; no
reintenta ni prueba otra vía (otro slug, editar el issue, importar las dependencias
por separado) por su cuenta; y le pide en un único mensaje que complete en GitHub
cada sección que falta y corrija cada línea listada (`docs/user-stories.md`), o que
elija otro slug para una carpeta existente (R75, R79). Reintenta solo cuando el
humano responde.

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
«User story»), «Varios issues» (R34: crear en GitHub primero los issues de los que
otros dependen, citarlos como `#<n>` en **Depende de** e importar el último, que
trae el lote; un ejemplo de tres issues A ← B ← C con los `order` resultantes, de 10
en 10; las dependencias ya importadas o cerradas se omiten; **Bloquea a** y **Orden
de carga** son informativos), «Por qué de 10 en 10» (R80: intercalar a mano una
feature, p. ej. con `order` 145 entre 140 y 150, sin renumerar), «Importar» (R35:
ante un rechazo el leader muestra todos los errores a la vez; se corrigen todos en
GitHub y se reimporta) y «Ejemplo completo» (R36, R37).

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
`importIssue`, `formatProblems`, `dependencies` y `main` del
`scripts/issue_import.mjs` de esa raíz y usa una raíz temporal con `specs/` vacía
(o con los `feature.json` del caso) para cada caso. Los casos de lote pasan a
`importIssue` un `fetch` falso que devuelve issues de un mapa y registra los
números pedidos, sin red ni `gh`. Tras la promoción, el reviewer lo repite sobre el
repo y añade una importación real con `gh` de un issue de prueba (o, si no se crea
ninguno, la del issue #25 sobre una copia del repo sin su carpeta: #13 sale como
`[SKIP]`). Casos mínimos:

| Caso | Esperado | `R<n>` |
|------|----------|--------|
| Body sin «Contexto» ni «Orden y dependencias» | código 1, cabecera + 2 líneas en el orden de R44, sin carpeta | R43, R44 |
| Criterios con `* [ ] a`, `[ ] a`, `- [x] a`, `  - [ ] a`, `- [ ]` y un párrafo | código 1, una línea por cada una con su `<k>`, sin carpeta | R22, R45, R46 |
| Sección que falta + línea inválida | secciones primero, luego líneas | R47 |
| Cuatro secciones, criterios vacíos | código 1, mensaje de R13 de la feature `202612052042-…` | R48 |
| Sin «Contexto», criterios vacíos | código 1, bloque de R44 y después el mensaje de R48, cada uno con su `[harness] ` | R48, R73 |
| Secciones en otro orden + «Notas para el spec» | crea la feature | R49 |
| Body válido con «Orden de carga: 1» y backlog con `order` máximo 130 | `order` 140; claves exactas de R28; `acceptance` según R50 | R27, R28, R50 |
| Raíz sin features | `order` 10 | R27 |
| Sin línea «Depende de»; «Depende de: la feature del guard» | línea de R65; línea de R66; nada creado | R65, R66, R47 |
| `dependencies` de «#13 integrado en `main`», «#3, #4 y #3», «owner/repo#12», «abc#12», «#012», «ninguna.» | `[13]`, `[3, 4]`, `[]`, `[]`, `[]`, `[]` | R64, R78 |
| Lote C → B → A (C depende de B, B de A), backlog máximo 130 | creadas A 140, B 150, C 160, en ese orden; tres `[OK]` de R76 | R27, R67, R70, R76 |
| C depende de #9 y #4 (ambas sin dependencias) | orden 4, 9, C | R70 |
| Dependencia ya importada (con `feature.json` en la raíz) | `[SKIP]` de R68; `fetch` no la pide | R67, R68 |
| Dependencia con `state` `CLOSED` | `[SKIP]` de R69; no se recorren sus dependencias | R69 |
| A ↔ B; A que se cita a sí mismo | código 1, mensaje de R71 (`#A → #B → #A`; `#A → #A`), nada creado | R71 |
| Dependencia inexistente (`fetch` lanza); dependencia con formato inválido | código 1, nada creado de ningún issue | R72 |
| Dos issues del lote con formato inválido | dos bloques con su cabecera, por número creciente | R73 |
| Lote con una dependencia inexistente, otra con formato inválido y criterios vacíos, otra con carpeta ocupada, y un ciclo entre otras dos | código 1, una sola ejecución con todos los errores en el orden de R73 (por número de issue, el ciclo al final), `fetch` pidió todos los issues alcanzables, nada creado | R73, R81 |
| `fetch` lanza `IssueEnvError` en una dependencia | código 1, solo ese error, nada creado | R81 |
| `<id>` ya importado; `fetch(<id>)` lanza | código 1, solo ese error; `fetch` no pide dependencias | R81 |
| `--name x` con una dependencia | solo `<id>` usa `x` | R74 |
| Carpeta `specs/<d>-<slug>/` ya existente para una dependencia | código 1, mensaje de R75, nada creado | R75 |
| Body con `#77` en «Bloquea a», «Orden de carga» y «Contexto» | `fetch` no pide 77 | R77 |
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
- **Importar las dependencias en procesos separados** (el leader llama a
  `import` una vez por issue en orden topológico): pierde la atomicidad (un fallo a
  mitad deja parte del lote creado) y obliga al leader a leer el body para encontrar
  las dependencias, que es dato. El importador resuelve el lote en una sola llamada.
- **Seguir también «Bloquea a»**: traería trabajo que el humano no pidió y, como
  cada issue bloqueado depende a su vez de otros, podría arrastrar medio backlog.
- **Leer dependencias de cualquier `#<n>` del body**: el «Contexto» cita issues
  como referencia («feature del issue #5»), que no son dependencias.
- **`order` + 1, consecutivo** (propuesta de la segunda ronda de Q1): sin huecos,
  intercalar a mano una feature entre dos importadas obliga a renumerar. El humano
  lo descartó (Q6): + 10 en toda importación, de 10 en 10 en el lote.
- **Detenerse en el primer error** (conducta actual del importador): obliga al humano
  a corregir el issue y reintentar una vez por problema. Se acumulan todos (R81);
  solo los errores del entorno, que impiden consultar el resto, cortan.
- **Que el leader reintente o arregle solo un rechazo** (p. ej. otro slug, importar
  las dependencias por separado): decide por el humano sobre datos que son suyos y
  oculta el problema. Se le muestra todo y se espera su respuesta (R59, R60).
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
