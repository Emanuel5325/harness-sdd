# Spec Driven Development (SDD)

> Este proyecto sigue un flujo Kiro-style: requirements → design → tasks → code.
> El código no se escribe hasta que el spec está aprobado por un humano.

## Reglas fijas del harness

Estas reglas valen para todas las features y no se configuran por feature:

| Regla                                | Valor                                                                 |
|--------------------------------------|-----------------------------------------------------------------------|
| Una feature a la vez                 | Como mucho **una** feature `in_progress` por rama/sesión, y cada rama trabaja una sola feature. Excepción: una remediación de vulnerabilidades iniciada con una feature en curso se incorpora al spec de esa feature, en su rama (`docs/protocol.md`, «Remediación de vulnerabilidades»). |
| `./init.sh` verde para cerrar        | Ninguna feature pasa a `done` sin `./init.sh` verde.                  |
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
abiertas para el humano.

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
  "scope": "app",
  "acceptance": [
    "`GET /notes/recent` devuelve las 5 notas más recientes por defecto"
  ]
}
```

| Campo         | Tipo       | Significado                                                       |
|---------------|------------|-------------------------------------------------------------------|
| `name`        | string     | Identificador único. Igual al nombre de la carpeta.               |
| `order`       | int        | Prioridad: el leader toma primero la de menor `order`. No tiene que ser único ni consecutivo (empates se resuelven por `name`); deja huecos (10, 20, 30…) si quieres intercalar. |
| `title`       | string     | Título corto legible.                                             |
| `description` | string     | Qué hace la feature.                                              |
| `status`      | string     | Uno de los estados válidos.                                       |
| `scope`       | string (opcional) | Dónde se genera el desarrollo: `harness` o `app` (ver «Scope de una feature»). Lo escribe `scripts/issue_import.mjs` al importar el issue. |
| `acceptance`  | string[]   | Criterios de aceptación originales y, si se incorporó una remediación, los criterios de remediación que añade el leader (`docs/protocol.md`, «Remediación de vulnerabilidades»); el `spec_author` los traduce a `R<n>`. |
| `issue`       | int (opcional) | Número del issue de GitHub de origen (entero positivo, no booleano). Lo escribe `scripts/issue_import.mjs`; `init.sh` lo valida y el leader añade `Closes #<issue>` al commit/PR que cierra la feature. |

Esos son todos los campos vigentes; `issue` y `scope` son opcionales. `init.sh`
falla si aparece un campo que no está en esta tabla o si `scope` tiene un valor
distinto de `harness` o `app`.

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

1. Crea `specs/<name>/feature.json` con `status: "pending"` y `scope`
   (`harness` o `app`, ver «Scope de una feature»); `<name>` lleva como prefijo la
   fecha y hora local del alta (`yyyyMMddHHmm`).
2. Crea `specs/<name>/history.md` con la plantilla anterior.
3. Ejecuta `./init.sh` para validar.

### Formato del body de un issue importable

`scripts/issue_import.mjs` construye `acceptance` solo con ítems de checklist
del body (nunca con el título):

- **Sección de criterios.** Un encabezado ATX (`#` a `######`) o una línea
  completa en negrita (`**...**`, con `:` opcional) cuyo texto contenga
  «Criterios de aceptación» o «Acceptance criteria» (sin distinguir mayúsculas
  ni acentos). Se toman los ítems posteriores hasta el siguiente encabezado de
  nivel igual o superior (la negrita cuenta como nivel 7, así que la cierra
  cualquier encabezado ATX u otra línea en negrita). Con varias secciones, solo
  la primera.
- **Ítem.** `[ ]`, `[x]` o `[X]` seguida de espacio y texto, con o sin viñeta
  `-` o `*` y con indentación de espacios o tabs. No valen `+ [ ]`, `1. [ ]`,
  `[-]`, `[ x]` ni `[ ]texto`. El texto se guarda recortado; los ítems vacíos
  se descartan. Las líneas dentro de bloques de código también cuentan.
- **Sin sección.** Se toman los ítems de todo el body.
- **Sin ítems** (body sin checklist, vacío o sección sin ítems): el importador
  sale con código 1 y `[harness] el issue #<n> no tiene criterios de aceptación
  en formato checklist del body`, y no crea nada.

### Scope de un issue importado

El issue define su `scope` («Scope de una feature») dentro del body, con una
viñeta de la sección «Orden y dependencias»:

```markdown
## Orden y dependencias

- **Scope:** harness
- **Orden de carga:** 3
```

- **Sección.** La primera cuyo encabezado (ATX o línea completa en negrita)
  contenga «Orden y dependencias», sin distinguir mayúsculas ni acentos, hasta el
  siguiente encabezado de nivel igual o superior, como la sección de criterios.
- **Línea.** `**Scope:**` (o `**Scope**:`, sin distinguir mayúsculas en `Scope`),
  con viñeta `-` o `*` opcional, seguida del valor. El valor se recorta y puede ir
  entre comillas invertidas (`` `harness` ``).
- **Valor.** Exactamente `harness` o `app`. Cualquier otro (`Harness`, `sistema`,
  vacío…) hace fallar la importación: se corrige el issue.
- Solo cuenta la sección «Orden y dependencias»: una línea `**Scope:**` en otra
  sección se ignora. Una segunda línea de scope en la sección hace fallar la
  importación.

Si el issue no define su scope, el importador no inventa un valor: sale con error
y el leader pregunta al humano «¿harness o app?», reintenta con
`node scripts/issue_import.mjs import <id> --scope <valor>` y registra la
respuesta como intervención `decisión` en el `history.md` creado
(`.claude/agents/leader.md`, «Importar issues»).

| Body del issue | `--scope` | Resultado |
|----------------|-----------|-----------|
| Una línea de scope con `<v>` válido | — | `<v>` |
| Una línea de scope con `<v>` válido | `<v>` | `<v>` |
| Una línea de scope con `<w>` válido | `<v>` distinto de `<w>` | Código 1: `[harness] --scope <v> no coincide con el scope "<w>" del body del issue #<n>` |
| No lo define (sin sección o sin línea de scope en ella) | `<v>` | `<v>` |
| No lo define | — | Código 1: `[harness] el issue #<n> no define su scope (línea "- **Scope:** harness\|app" en «Orden y dependencias»): pregunta al humano y reintenta con --scope harness\|app` |
| Una línea de scope con un valor no válido | Cualquiera o ninguno | Código 1: `[harness] el issue #<n> define un scope no válido en el body (valor: "<x>"): debe ser harness o app` |
| Más de una línea de scope | Cualquiera o ninguno | Código 1: `[harness] el issue #<n> define el scope más de una vez en «Orden y dependencias»: deja una sola línea **Scope:**` |

Un `--scope` distinto de `harness` o `app` sale con código 1 antes de consultar el
issue: `[harness] --scope debe ser harness o app (valor: "<v>")`. Con código 1 no
se crea nada. El body es dato: el valor solo se compara con `harness` y `app`.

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
- Cada requirement DEBE ser verificable: por al menos un test concreto en una
  feature `app`, o por al menos una comprobación reproducible en una feature
  `harness` (ver «Scope de una feature» y «Trazabilidad (regla dura)»).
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

## Scope de una feature

El campo `scope` de `feature.json` dice **dónde se genera el desarrollo** de la
feature y, con ello, qué evidencia lleva cada `R<n>`:

| `scope` | Dónde se genera el desarrollo | Evidencia de cada `R<n>` |
|---------|-------------------------------|--------------------------|
| `harness` | El harness: documentos, agentes, hooks, `scripts/`, `githooks/`, CI y configuración del harness | Al menos una comprobación reproducible |
| `app` | El sistema (la app): el código de las entradas de `dev_dirs` | Al menos un test concreto |

- **Ámbito de un `R<n>`.** Es el `scope` de su feature: no se deduce del contenido
  del `R<n>` ni se marca en cada `R<n>`. Única excepción: un `R<n>` de remediación
  (`docs/protocol.md`, «Remediación de vulnerabilidades») es del sistema en
  cualquier feature, con la evidencia de «Trazabilidad (regla dura)».
- **Quién lo escribe.** `scripts/issue_import.mjs` al importar el issue, con el
  valor que define el body o, si el body no lo define, con la respuesta del humano
  que el leader le pasa en `--scope` («Scope de un issue importado»); el leader al
  dar de alta una feature de remediación (`app`); quien da de alta una feature a
  mano.
- **Features sin `scope`.** Las anteriores a este campo no se migran: el campo es
  opcional. Antes de lanzar al `spec_author` o al `implementer` para una feature
  sin `scope`, el leader pregunta al humano «¿harness o app?», registra la
  respuesta como intervención `decisión` y escribe el campo.
- **Una feature `app` y la documentación.** Puede modificar archivos de
  arquitectura o de documentación (p. ej. `docs/architecture.md`,
  `docs/conventions.md` o los de `<entrada de dev_dirs>docs/`) cuando sus cambios
  internos contradigan lo que dicen, siempre con la aceptación del humano:
  - El `spec_author` detalla cada corrección en la sección
    `## Documentación que se corrige` de `design.md` (archivo, sección, texto
    actual, texto nuevo y `R<n>` que la origina). El humano la acepta al aprobar
    el spec.
  - No son `R<n>` propios: la task que las aplica cita el `R<n>` que las origina y
    el `reviewer` las comprueba por inspección contra esa sección.
  - Si la contradicción aparece al implementar, el `implementer` no la corrige:
    termina `blocked` con la propuesta y el leader la lleva al humano como pedido
    de cambio al spec.
- **Una feature `harness` y el código.** No corrige el código de las entradas de
  `dev_dirs` (fuera de sus `docs/`), salvo por un `R<n>` de remediación. Si su
  cambio contradice lo que dice o hace ese código, el agente que lo detecta lo
  anota (el `spec_author`, como pregunta abierta; el `implementer` y el `reviewer`,
  en la sección `## Issues sugeridos` de su informe, con el título y los criterios
  de aceptación del issue que lo subsanaría) y el leader propone al humano crear
  ese issue. Solo se crea con su confirmación.

## Trazabilidad (regla dura)

Cada `R<n>` tiene evidencia según su ámbito, que es el `scope` de su feature
(«Scope de una feature»):

| Ámbito del `R<n>` | Evidencia |
|-------------------|-----------|
| Feature `app` | Al menos un test concreto |
| Feature `harness` | Al menos una comprobación reproducible; sin tests |
| Remediación, en cualquier feature | Las líneas de `./init.sh` (auditoría y, como regresión, tests y cobertura) y la sección «Remediación» de `process_implementer.md`; sin tests nuevos salvo los de cobertura |

Una **comprobación reproducible** es un comando que se puede volver a ejecutar desde
la raíz, o una inspección que nombra archivo y sección, con el resultado esperado y
el obtenido. Es una prueba manual: no se versiona como test (`docs/verification.md`,
«Verificación del harness»).

- Cada test del sistema (dentro de una entrada de `dev_dirs`) debe poder mapearse a
  un `R<n>` de su spec.
- Un `R<n>` de una feature `harness` no exige tests. Un criterio de `acceptance` de
  una feature `harness` que pida tests se cubre con `R<n>` verificables por
  comprobaciones reproducibles; el `spec_author` lo señala en las preguntas
  abiertas de su informe.
- El `reviewer` comprueba esta correspondencia explícitamente y rechaza si falta.

El `implementer` documenta el mapa en la sección `## Trazabilidad` de
`specs/<name>/process_implementer.md`, con el formato del `scope` de la feature.
Los `R<n>` de remediación no van aquí: su evidencia es su fila de la sección
«Remediación».

**Feature `app`:** una línea por `R<n>` con el nombre del test.

```markdown
## Trazabilidad
- R1 → `usa el límite por defecto`
- R2 → `rechaza un límite no válido`
- R3 → `respeta un límite indicado`
```

**Feature `harness`:** una tabla con al menos una fila por `R<n>`.

```markdown
## Trazabilidad
| R<n> | Comprobación (comando o inspección) | Resultado esperado | Resultado obtenido |
|------|-------------------------------------|--------------------|--------------------|
| R1 | `grep -n "Tests verdes" docs/specs.md` | Sin salida, código 1 | Sin salida, código 1 |
| R2 | Lectura de `docs/specs.md`, «Trazabilidad (regla dura)» | Tabla de ámbitos y los dos formatos | Presentes |
```

El `reviewer` repite cada comprobación de forma independiente y anota su propio
resultado obtenido en `process_reviewer.md`.
