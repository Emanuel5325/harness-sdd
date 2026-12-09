# Spec Driven Development (SDD)

> Este proyecto sigue un flujo Kiro-style: requirements → design → tasks → code.
> El código no se escribe hasta que el spec está aprobado por un humano.

## Reglas fijas del harness

Estas reglas valen para todas las features y no se configuran por feature:

| Regla                                | Valor                                                                 |
|--------------------------------------|-----------------------------------------------------------------------|
| Una feature a la vez                 | Como mucho **una** feature `in_progress` por rama/sesión, y cada rama trabaja una sola feature. Excepción: una remediación de vulnerabilidades iniciada con una feature en curso se incorpora al spec de esa feature, en su rama (`docs/protocol.md`, «Remediación de vulnerabilidades»). |
| Tests verdes para cerrar             | Ninguna feature pasa a `done` sin `./init.sh` verde.                  |
| Spec aprobado para implementar       | Ninguna feature pasa a `in_progress` sin aprobación humana del spec.  |
| Estados válidos                      | `pending`, `spec_ready`, `in_progress`, `done`, `blocked`.            |
| Cuándo aplica SDD                    | A todas las features.                                                 |

## Estructura: una carpeta por feature

Todo lo que pertenece a una feature vive en **una sola carpeta**
`specs/<name>/`. No hay archivos de estado compartidos entre features: cada
rama solo toca la carpeta de la feature que trabaja, así que dos ramas que
trabajan features distintas no generan conflictos de merge en el harness.

```
specs/<name>/
├── feature.json              # Definición y estado de la feature (lo crea quien da de alta la feature)
├── history.md                # Sesión actual + bitácora append-only de la feature
├── requirements.md           # QUÉ se necesita (EARS notation)        ┐
├── design.md                 # CÓMO se construirá (decisiones)        │ desde spec_ready
├── tasks.md                  # PASOS concretos a implementar          ┘
├── process_spec_author.md    # Informe del spec_author (siempre: resultado, archivos y preguntas abiertas)
├── process_implementer.md    # Informe del implementer (cambios + trazabilidad)
├── process_reviewer.md       # Veredicto del reviewer
├── process_merger.md         # Decisiones del merger al resolver conflictos (opcional)
├── process_reviewer_merge.md # Veredicto del reviewer sobre un merge (opcional)
├── process_implementer_merge.md # Corrección del implementer durante un merge (opcional)
├── process_explorer_<tema>.md # Informes de exploración ligados a esta feature (opcional)
└── draft/                    # Versiones propuestas de archivos de enforcement (temporal, opcional)
```

`draft/` lo escribe el `implementer`, lo gestiona `scripts/draft_flow.mjs`, lo
promueve el humano y se borra al cerrar la feature (`docs/enforcement.md`, «Draft
de enforcement»).

Fuera de `specs/` solo quedan:

```
progress/
├── explore/<tema>.md         # Exploraciones que no pertenecen a ninguna feature
└── history/_bootstrap.md     # Bitácora de cambios del propio harness (no de features)
```

### Convenciones de nombres

- `<name>` es el **identificador único** de la feature: `<prefijo>-<slug>`,
  estable, igual al nombre de la carpeta y al campo `name` de `feature.json`.
  `init.sh` falla si no coinciden o si el nombre incumple la forma siguiente.
  - `<name>` solo admite minúsculas, números y `-` (`[a-z0-9-]`), porque se usa
    en nombres de carpeta y archivo, y en la rama derivada.
  - `<prefijo>` son solo dígitos y `<slug>` es uno o más grupos de `[a-z0-9]`
    separados por un único `-` (kebab-case, sin `_`).
  - Si la feature tiene el campo `issue`, `<prefijo>` es ese número (el
    importador antepone `<n>-` al slug derivado del título; con `--name <slug>`
    elige otro slug).
  - Si no tiene `issue` (alta a mano), `<prefijo>` es la fecha y hora local del
    alta en formato `yyyyMMddHHmm` (24 h, fecha y hora reales; p. ej.
    `202612052042-fix-issue-import-acceptance`).
- **Rama:** `<id>_<slug>`, donde `<id>` es el `<prefijo>` y `<slug>` el resto del
  `<name>`. El `_` separa sin ambigüedad (un `<name>` nunca lo contiene) y el id
  no se repite. La calcula `node scripts/branch_flow.mjs name <name>`.
  - Con issue: `6-definir-el-flujo-de-ramas-push-y-pr-del-harness` →
    `6_definir-el-flujo-de-ramas-push-y-pr-del-harness`.
  - Dada de alta a mano: `202612052042-fix-issue-import-acceptance` →
    `202612052042_fix-issue-import-acceptance`.
- Los informes de agentes se llaman `process_<nombre-del-agente>.md`, con el
  nombre tal cual aparece en `.claude/agents/` (`spec_author`, `implementer`,
  `reviewer`, `merger`). Durante un merge, el reviewer y el implementer usan
  `process_reviewer_merge.md` y `process_implementer_merge.md` para no pisar los
  informes de la feature. Si un agente vuelve a ejecutarse (p. ej. un segundo review tras
  `CHANGES_REQUESTED`), **sobrescribe** su informe; las versiones anteriores
  quedan en git.

### Informes de los agentes

Los agentes se comunican solo por sus informes y responden por consola únicamente
con la ruta del informe (`docs/protocol.md`, «Informes y respuestas»). El
`spec_author` escribe siempre `specs/<name>/process_spec_author.md` (no solo al
bloquearse), con la línea de resultado, los archivos escritos y las preguntas
abiertas para el humano. Incluye también una sección `## Requisitos reemplazados`
con cada `<feature> R<n>` reemplazado o la palabra `ninguno` (el leader se la
transmite al humano al pedir la aprobación).

| Agente | Modo | Informe | Línea de resultado | Valores |
|--------|------|---------|--------------------|---------|
| `spec_author` | — | `specs/<name>/process_spec_author.md` | `**Resultado:**` | `spec_ready`, `blocked` |
| `implementer` | normal | `specs/<name>/process_implementer.md` | `**Resultado:**` | `done`, `blocked`, `human_action` |
| `implementer` | merge | `specs/<name>/process_implementer_merge.md` | `**Resultado:**` | `done`, `blocked` |
| `reviewer` | normal | `specs/<name>/process_reviewer.md` | `**Veredicto:**` (+ `**Vuelta:** <k>/3`) | `APPROVED`, `CHANGES_REQUESTED` |
| `reviewer` | merge | `specs/<name>/process_reviewer_merge.md` | `**Veredicto:**` | `APPROVED`, `CHANGES_REQUESTED`, `ESCALATE`, `NEEDS_HUMAN` |
| `merger` | merge | `specs/<name>/process_merger.md` | `**Resultado:**` | `resolved`, `escalate`, `out_of_scope` |
| explorer | — | `specs/<name>/process_explorer_<tema>.md` o, sin feature, `progress/explore/<tema>.md` | `**Resultado:**` | `done` |

### `feature.json`

Contiene solo el objeto de la feature:

```json
{
  "name": "202612051030-notes-recent",
  "order": 7,
  "title": "Notas recientes",
  "description": "Lista las N notas más recientes, ordenadas por created_at descendente.",
  "status": "pending",
  "acceptance": [
    "`GET /notes/recent` devuelve las 5 notas más recientes por defecto"
  ]
}
```

| Campo         | Tipo       | Significado                                                       |
|---------------|------------|-------------------------------------------------------------------|
| `name`        | string     | Identificador único. Igual al nombre de la carpeta.               |
| `order`       | int        | Prioridad: el leader toma primero la de menor `order`. No tiene que ser único ni consecutivo (empates se resuelven por `name`); deja huecos (10, 20, 30…) si quieres intercalar; el importador asigna `order` de 10 en 10 por ese motivo (ver [«¿Por qué de 10 en 10?»](#por-qué-de-10-en-10)). |
| `title`       | string     | Título corto legible.                                             |
| `description` | string     | Qué hace la feature.                                              |
| `status`      | string     | Uno de los estados válidos.                                       |
| `acceptance`  | string[]   | Criterios de aceptación originales y, si se incorporó una remediación, los criterios de remediación que añade el leader (`docs/protocol.md`, «Remediación de vulnerabilidades»); el `spec_author` los traduce a `R<n>`. |
| `issue`       | int (opcional) | Número del issue de GitHub de origen (entero positivo, no booleano). Lo escribe `scripts/issue_import.mjs`; `init.sh` lo valida y el leader añade `Closes #<issue>` al commit/PR que cierra la feature. |

Esos son todos los campos vigentes; solo `issue` es opcional. `init.sh` falla si
aparece un campo que no está en esta tabla.

No hay un campo de id: el `<id>` de una feature es el `<prefijo>` de su `name`
(número del issue de GitHub o timestamp `yyyyMMddHHmm`). No es un contador, así
que dos ramas que dan de alta features a la vez no pueden chocar mientras usen
nombres distintos.

Para ver el backlog completo, ejecuta `./init.sh`: imprime una tabla con
`order`, `status` y `name` de todas las features.

### `history.md`

Tiene dos secciones:

- **Sesión actual** — estado vivo de la sesión que trabaja la feature
  (agente, inicio, plan, notas, intervenciones del humano, próximo paso). Se
  actualiza **mientras** se trabaja y se vacía (vuelve a la plantilla) al cerrar
  la sesión.
- **Bitácora** — append-only. Al cerrar cada sesión se añade una entrada al
  final (`### <fecha> — <name>`). No se editan entradas anteriores.

Cuando un agente cierra una sesión, la entrada de la Bitácora incluye
`- **Intervenciones del humano:**` seguida de cada línea de la subsección
`### Intervenciones del humano` copiada literalmente como sub-viñeta (o
`ninguna`), antes de devolver la «Sesión actual» a la plantilla. Formato de cada
línea y quién la registra: `docs/protocol.md`, «Intervenciones del humano».

Plantilla para una feature nueva:

```markdown
# Historia — <name>

> Bitácora de la feature `<name>`. La sección **Sesión actual** refleja el
> trabajo en curso y se vacía (vuelve a esta plantilla) al cerrar la sesión.
> La sección **Bitácora** es append-only: solo se añaden entradas al final.

## Sesión actual

- **Agente:** _—_
- **Inicio:** _—_

### Plan

_—_

### Notas

_—_

### Intervenciones del humano

_—_

### Próximo paso

_—_

## Bitácora

_Sin entradas todavía._
```

### Dar de alta una feature

1. Crea `specs/<name>/feature.json` con `status: "pending"`; `<name>` lleva
   como prefijo la fecha y hora local del alta (`yyyyMMddHHmm`).
2. Crea `specs/<name>/history.md` con la plantilla anterior.
3. Ejecuta `./init.sh` para validar.

### Formato de una user story

Una user story se carga como issue de GitHub y `/import-issue`
(`scripts/issue_import.mjs`) la vuelca a `feature.json`. Esta sección define el
formato; la guía paso a paso, con un ejemplo completo, es
[`docs/user-stories.md`](user-stories.md) y la plantilla de issue es
`.github/ISSUE_TEMPLATE/user-story.md`.

**Título.** El título de la user story va en el **título del issue**; el body no lo
repite (si el body empieza por `# <título del issue>`, el importador quita esa
línea).

**Secciones obligatorias del body**, en este orden recomendado:

1. **Historia**: **Como** / **quiero** / **para**.
2. **Contexto**: situación actual, problema y referencias.
3. **Criterios de aceptación**: un criterio válido por línea.
4. **Orden y dependencias**: las líneas **Orden de carga**, **Depende de** y
   **Bloquea a**.

Una sección se reconoce por su encabezado: un encabezado ATX (`#` a `######`) o una
línea completa en negrita (`**...**`, con `:` opcional; la negrita cuenta como nivel
7). El **texto normalizado** del encabezado (sin acentos, en minúsculas, con los
espacios internos colapsados, sin espacios en los extremos y sin `:` final) debe ser
igual a «historia», «contexto» u «orden y dependencias»; el de la sección de criterios
debe contener «criterios de aceptacion» o «acceptance criteria». Cada sección llega
hasta el siguiente encabezado de nivel igual o superior o el final del body; con
varias secciones de criterios, solo cuenta la primera. El orden de las secciones no
se exige.

**Secciones opcionales.** Se admiten secciones con cualquier otro título (p. ej.
«Notas para el spec»); quedan solo como texto en `description`.

**Criterio válido.** Cada línea no vacía de la sección de criterios es un criterio
y tiene que ser válido: empieza, sin indentación, por `- [ ]` seguido de uno o más
espacios o tabs y de al menos un carácter que no es espacio:
`- [ ] El importador rechaza el body sin Contexto`. No son criterios válidos, y hacen
rechazar el issue: `* [ ] a` (otra
viñeta), `[ ] a` (sin viñeta), `- [x] a` (casilla marcada), `  - [ ] a`
(indentada), `- [ ]` (sin texto) ni un párrafo de texto. Las líneas vacías se ignoran.

**Línea «Depende de».** En «Orden y dependencias», la línea **Depende de** cita cada
dependencia como `#<n>` (un issue del mismo repositorio) o dice «ninguna». El texto
que acompaña a las referencias es libre y no se interpreta
(`**Depende de:** #13 integrado en main`). Solo las referencias de esa línea se
siguen al importar: ni **Bloquea a**, ni **Orden de carga**, ni el resto del body.
`owner/repo#12`, `abc#12`, `#012` y las URL no cuentan como referencias.

**Volcado a `feature.json`:**

| Parte de la user story | Campo de `feature.json` |
|------------------------|-------------------------|
| Título del issue | `title`; su slug forma `name` (`<n>-<slug>`) |
| Body (sin la línea `# <título>` inicial) | `description` |
| Criterios de aceptación | `acceptance` (el texto que sigue a `- [ ]` de cada criterio, en orden y sin espacios en los extremos) |
| Número del issue | `issue` |
| Orden y dependencias | queda como texto en `description`; las referencias `#<n>` de **Depende de** traen sus issues al mismo lote; `order` no sale del body: es el mayor `order` existente + 10, de 10 en 10 dentro del lote (ver «Orden y dependencias» abajo) |

**Errores del importador.** Si el body no sigue el formato, `import` termina con
código 1, escribe los errores en stderr y **no crea nada** (ni carpeta ni archivos).
Errores, cada uno en una línea que empieza por `[harness] `:

- Cabecera `[harness] el issue #<n> no sigue el formato de user story (ver docs/user-stories.md):`
  seguida de líneas `  - …`, en este orden:
  - `  - falta la sección obligatoria «<Sección>»` por cada sección que falta
    (`Historia`, `Contexto`, `Criterios de aceptación`, `Orden y dependencias`);
  - `  - falta la línea «Depende de» en «Orden y dependencias»`;
  - `  - «Depende de» no cita issues con la forma «#<n>» ni dice «ninguna»`;
  - `  - línea <k>: «<texto>» no es un criterio con la forma «- [ ] <texto>»` por cada
    línea no vacía de la sección de criterios que no es un criterio válido.
- `[harness] el issue #<n> no tiene criterios de aceptación en formato checklist del body`
  cuando la sección de criterios no tiene ninguna línea no vacía.
- `[harness] las dependencias forman un ciclo: #<a> → #<b> → … → #<a>; no se importa ningún issue`.
- Una carpeta `specs/<n>-<slug>/` ya existente: el leader pide otro slug al humano.

Con cualquiera de ellos en cualquier issue del lote, no se crea nada. El importador
informa **todos los errores del lote en una sola ejecución**, agrupados por issue en
orden creciente de número, y el del ciclo al final; solo un error del entorno (`git`
o `gh` ausentes o sin autenticar, sin remoto `origin`) o un error del issue pedido
que impide formar el lote (ya importado, no se puede consultar) corta la ejecución y
se informa solo. Se corrigen todos en GitHub y se vuelve a importar.

#### Orden y dependencias

Decisión: **Orden de carga**, **Depende de** y **Bloquea a** quedan como texto en
`description`, sin campo nuevo en `feature.json`. `/import-issue <id>` importa el
issue y su **lote**: las dependencias de **Depende de**, de forma transitiva, que no
son issues ya importados (cualquier `status`) ni issues cerrados. Las importadas y
las cerradas se omiten con `[SKIP]`; **Bloquea a** y **Orden de carga** no se leen.
Las features del lote se crean en orden topológico (cada una después de sus
dependencias; entre las posibles, primero el menor número de issue), todas en una
sola ejecución y sin crear nada si algún issue del lote falla (atomicidad). Cada
feature recibe `order` de 10 en 10, empezando en el mayor `order` de
`specs/*/feature.json` + 10 (10 si no hay ninguna), también en la importación de un
solo issue. Con `--name <slug>`, el slug se aplica solo al issue pedido; las
dependencias usan el slug de su título.

#### ¿Por qué de 10 en 10?

Los huecos entre `order` permiten intercalar a mano una feature entre dos importadas
sin renumerar las demás: con features de `order` 140 y 150, una feature nueva con
`order` 145 queda entre ambas. Con valores consecutivos habría que renumerar. Dos
ramas que importan en paralelo pueden repetir `order`; `init` lo admite (desempate
por `name`).

## Estados de una feature

| Estado         | Significado                                                    |
|----------------|----------------------------------------------------------------|
| `pending`      | Sin spec. El `spec_author` es el primero en actuar.            |
| `spec_ready`   | Spec drafted. Esperando aprobación humana. NO se toca código.  |
| `in_progress`  | Spec aprobado. `implementer` trabajando.                       |
| `done`         | Código verde, `reviewer` aprobó, sesión cerrada.               |
| `blocked`      | Atascado. Razón en la Sesión actual de `specs/<name>/history.md`. |

## La puerta de aprobación humana

El flujo automático se detiene en `spec_ready`: cuando el `spec_author` termina
sus tres archivos, marca la feature así y para. El humano lee `specs/<name>/` y
dice "aprobado" (o pide cambios). Solo entonces el `leader` transiciona
`spec_ready → in_progress` y lanza el `implementer`.

También se detiene en los demás puntos de escalado del protocolo (p. ej. `blocked`
o al agotar las 3 vueltas). El flujo sigue el diagrama de estados de
`docs/protocol.md`.

## requirements.md — EARS estricto

Las requirements se redactan en **EARS** (Easy Approach to Requirements
Syntax). Cada requirement es un párrafo numerado con uno de estos cinco
patrones:

| Patrón         | Plantilla                                                   |
|----------------|-------------------------------------------------------------|
| **Ubicuo**     | `El sistema DEBE <acción>.`                                 |
| **Evento**     | `CUANDO <disparador>, el sistema DEBE <acción>.`            |
| **Estado**     | `MIENTRAS <estado>, el sistema DEBE <acción>.`              |
| **Opcional**   | `DONDE <feature opcional>, el sistema DEBE <acción>.`       |
| **No deseado** | `SI <evento no deseado> ENTONCES el sistema DEBE <acción>.` |

Reglas duras:

- Cada requirement tiene un id estable: `R1`, `R2`, ...
- Cada requirement DEBE ser verificable por al menos un test concreto.
- No mezcles varios `DEBE` en un mismo requirement. Si hay más de uno, parte.
- No uses verbos blandos ("podría", "puede", "soporta"). Solo `DEBE` / `NO DEBE`.

Ejemplo:

```markdown
## R1
CUANDO el cliente pide `GET /notes/recent` sin parámetros, el sistema DEBE
responder con hasta 5 notas ordenadas por `created_at` descendente.

## R2
SI el parámetro `limit` recibe un valor <= 0 ENTONCES el sistema DEBE
responder con estado 400 y un mensaje de error.
```

## Requisitos reemplazados

Una feature puede dejar sin efecto, total o parcialmente, requisitos de features
anteriores. Para que el merge (`reviewer` y `merger`, `docs/protocol.md`,
«Requisitos reemplazados») no lo trate como una contradicción inesperada, el spec
lo declara.

**Obligación.** Todo `requirements.md` termina con una sección de nivel 2 titulada
exactamente `## Requisitos reemplazados`. La completa el `spec_author` buscando en
los `requirements.md` de las demás features los `R<n>` que la feature deja de
cumplir.

**Qué es un requisito reemplazado.** Un `R<n>` de **otra** feature que, con los
cambios de la feature, deja de cumplirse tal como está escrito, total o
parcialmente. Si es parcial, la columna `R<n> reemplazado` acota la parte con
«(solo …)» (p. ej. `R2 (solo description)`). Los `R<n>` que no figuran en la
sección siguen vigentes.

**Tabla.** La sección contiene una tabla con exactamente estas columnas, en este
orden, y una fila por cada requisito reemplazado. `R<n> que lo sustituye` es uno o
más `R<n>` de la propia feature o `ninguno`:

```markdown
## Requisitos reemplazados

| Feature de origen | R<n> reemplazado | R<n> que lo sustituye | Motivo |
|-------------------|------------------|-----------------------|--------|
| `202612052042-fix-issue-import-acceptance` | R7 | R43 | Sin sección de criterios el issue se rechaza |
| `202612051515-github-issue-import` | R2 (solo `description`) | R51 | Se quita la línea `# <título>` inicial |
```

**Si no reemplaza nada**, la sección contiene, en lugar de la tabla, la frase exacta:

```markdown
Esta feature no reemplaza requisitos de features anteriores.
```

**Aprobación.** La aprobación humana del spec (puerta de aprobación humana)
aprueba también los reemplazos de su sección. Solo cuentan como aprobados los
reemplazos de una feature con spec aprobado, es decir, con `status` `in_progress`
o `done`; los de una feature en `pending`, `spec_ready` o `blocked` no han pasado la
puerta y no cuentan.

**Features anteriores a esta regla.** En sus `requirements.md`, una sección titulada
`## Requisitos de features anteriores que esta feature reemplaza`,
`## Requisitos de features anteriores que esta feature reemplaza o modifica` o
`## Requisitos anteriores sustituidos o modificados` equivale, con sus propias
columnas, a la sección `## Requisitos reemplazados`. No se editan las features
anteriores para renombrarla (cada rama toca solo su carpeta).

## design.md — decisiones técnicas

Captura **antes** de tocar código:

- Qué archivos se crean / modifican.
- Qué firmas nuevas aparecen (funciones, clases, comandos).
- Qué excepciones se reutilizan o se añaden.
- Qué alternativa se descartó y por qué (mínimo una).

NO es ingeniería desde primeros principios — apóyate en
`docs/architecture.md` y `docs/conventions.md`. El `design.md` documenta los
puntos donde tu feature roza la frontera de esas reglas.

## tasks.md — checklist ejecutable

Pasos discretos en orden, cada uno con checkbox. Cada task referencia al
menos un `R<n>` que cubre.

Ejemplo (rutas de ejemplo: ver `docs/structure.md` > «Tests»):

```markdown
- [ ] T1 — Añadir `listRecent` en `backend/src/notes.mjs`. Cubre: R1, R3.
- [ ] T2 — Registrar la ruta `GET /notes/recent` con el parámetro `limit` en `backend/src/notes.mjs`. Cubre: R1, R2.
- [ ] T3 — Añadir el test `usa el límite por defecto` en `backend/tests/notes.test.mjs`. Cubre: R1.
- [ ] T4 — Añadir el test `rechaza un límite no válido` en `backend/tests/notes.test.mjs`. Cubre: R2.
```

El `implementer` marca `[x]` cada task al completarla. El `reviewer`
rechaza si queda alguna `[ ]` sin justificación documentada.

## Trazabilidad (regla dura)

- Cada test del sistema (dentro de una entrada de `dev_dirs`) debe poder
  mapearse a un `R<n>` de su spec.
- Cada `R<n>` debe tener al menos un test concreto.
- El `reviewer` comprueba esta correspondencia explícitamente y rechaza
  si falta.

El `implementer` documenta el mapa en `specs/<name>/process_implementer.md`:

```markdown
## Trazabilidad
- R1 → `usa el límite por defecto`
- R2 → `rechaza un límite no válido`
- R3 → `respeta un límite indicado`
```
