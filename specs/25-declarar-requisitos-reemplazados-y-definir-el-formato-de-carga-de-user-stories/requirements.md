# Requirements — 25-declarar-requisitos-reemplazados-y-definir-el-formato-de-carga-de-user-stories

> **Ámbito: harness.** El humano decidió el 2026-12-09 que esta feature desarrolla el
> harness, no el código del sistema. La evidencia de cada `R<n>` es una comprobación
> reproducible (`docs/verification.md`, «Verificación del harness»), no un test.
>
> **Términos.**
>
> - **El importador:** `scripts/issue_import.mjs` (lo ejecuta `/import-issue`).
> - **Body:** el body del issue tal como lo devuelve `gh`. **Línea `<k>`:** la línea
>   número `<k>` del body, empezando en 1, al partirlo por `\r\n`, `\r` o `\n`.
> - **Encabezado:** un encabezado ATX (`#` a `######`) o una línea completa en
>   negrita, con los niveles de R5 de `202612052042-fix-issue-import-acceptance`
>   (ATX = número de `#`, negrita = 7).
> - **Texto normalizado** de un encabezado: su texto sin acentos, en minúsculas, con
>   los espacios internos colapsados, sin espacios en los extremos y sin `:` final.
> - **Sección de criterios:** las líneas posteriores al primer encabezado cuyo texto
>   normalizado contiene «criterios de aceptacion» o «acceptance criteria», hasta el
>   siguiente encabezado de nivel igual o superior o el final del body (R3-R6 de
>   `202612052042-fix-issue-import-acceptance`, que siguen vigentes).
> - **Criterio válido:** una línea que empieza, sin indentación, por `- [ ]`, seguida
>   de uno o más espacios o tabs y de al menos un carácter que no es espacio.
> - **Feature con spec aprobado:** una feature cuyo `status` es `in_progress` o
>   `done`.
> - **Archivos de enforcement:** los de `ENFORCEMENT_PATHS`
>   (`docs/enforcement.md`, «Draft de enforcement»).
> - **Sección «Orden y dependencias»:** las líneas posteriores al primer encabezado
>   cuyo texto normalizado es igual a «orden y dependencias», hasta el siguiente
>   encabezado de nivel igual o superior o el final del body.
> - **Línea «Depende de»:** la primera línea de la sección «Orden y dependencias»
>   que, tras quitarle una viñeta inicial `-` o `*` seguida de espacios o tabs y todos
>   los `**`, empieza, sin distinguir mayúsculas ni acentos, por «depende de» seguido
>   de espacios o tabs opcionales y `:`. Su **valor** es el texto que sigue a ese `:`, sin espacios en los
>   extremos.
> - **Referencia de dependencia:** cada `#<n>` del valor de la línea «Depende de»,
>   con `<n>` un entero positivo sin ceros a la izquierda, no precedido de letra,
>   dígito, `_` ni `/` y no seguido de letra, dígito ni `_`. Las **dependencias** de un
>   issue son los `<n>` distintos de sus referencias, en el orden del body.
> - **Issue importado:** un número que figura en el campo `issue` de algún
>   `specs/*/feature.json` de la raíz, con cualquier `status`.
> - **Issue cerrado:** un issue cuyo campo `state` en `gh issue view --json` es
>   `CLOSED`.
> - **Lote** de `import <id>`: el issue `<id>` más, de forma transitiva, las
>   dependencias de cada issue del lote que no son issues importados ni issues
>   cerrados.
> - **Error del entorno:** `git` o `gh` no instalados o no ejecutables, `gh` sin
>   autenticar o repositorio sin remoto `origin` en GitHub.
>
> Q1-Q7 las decidió el humano el 2026-12-09: Q1, opción A más la importación de las
> dependencias; Q2-Q5, según la propuesta; Q6, `order` = mayor `order` + 10 en toda
> importación (también la de un solo issue), de 10 en 10 dentro del lote, para dejar
> huecos; Q7, según la propuesta y, además, todo error de la importación se muestra
> al humano, con todos los problemas a la vez. Las marcas «(Q<n>)» indican la
> decisión de la que sale cada requisito.

## Cobertura de los criterios de aceptación

| C | Criterio (`acceptance`, resumido) | Requirements |
|---|-----------------------------------|--------------|
| C1 | `docs/specs.md` define la sección obligatoria de requisitos reemplazados (feature de origen, `R<n>` reemplazado, `R<n>` que lo sustituye, motivo) o dice que no reemplaza nada | R1-R6 |
| C2 | El `spec_author` la completa; el `reviewer` y el `merger` la usan en `/sync-main`: listado → sin `NEEDS_HUMAN`; no listado → `NEEDS_HUMAN` | R7, R10-R15 |
| C3 | Los agentes y `docs/protocol.md` reflejan la regla | R7-R16 |
| C4 | `docs/specs.md` define el formato de una user story y cómo se vuelca a `feature.json` | R17-R24, R64 |
| C5 | Guía para cargar una user story como issue, enlazada desde `README.md` y `docs/knowledge/index.md`, con un ejemplo completo | R29-R42 |
| C6 | Decisión registrada sobre el orden y las dependencias, y el importador ajustado a ella | R26-R28, R67-R80 (Q1, Q6) |
| C7 | `/import-issue` rechaza con un mensaje claro un body fuera de formato | R43-R50, R59, R60, R65, R66, R73, R81 (Q2, Q3, Q7) |
| C8 | Plantilla de issue en `.github/ISSUE_TEMPLATE/` con ese formato | R52-R54 |
| C9 | Un issue de la plantilla, completado, se importa sin errores, con `title`, `description` y `acceptance` correctos y sin el título duplicado | R51, R55-R57 |
| C10 | `README.md` o `docs/specs.md` mencionan la plantilla | R25, R58 |
| — | Transversales: draft de enforcement, comprobaciones y cierre | R61-R63 |

## Requisitos reemplazados: la regla (`docs/specs.md`)

### R1
`docs/specs.md` DEBE establecer, en una sección «Requisitos reemplazados», que todo
`requirements.md` termina con una sección de nivel 2 titulada exactamente
`## Requisitos reemplazados`.

### R2
`docs/specs.md` DEBE establecer que esa sección contiene una tabla con exactamente
las columnas `Feature de origen`, `R<n> reemplazado`, `R<n> que lo sustituye` y
`Motivo`, en ese orden, con una fila por cada requisito reemplazado, en la que
`R<n> que lo sustituye` es uno o más `R<n>` de la propia feature o `ninguno`, e
incluir un ejemplo de la tabla con al menos una fila.

### R3
`docs/specs.md` DEBE establecer que, si la feature no reemplaza ningún requisito, la
sección contiene, en lugar de la tabla, la frase exacta
«Esta feature no reemplaza requisitos de features anteriores.».

### R4
`docs/specs.md` DEBE definir **requisito reemplazado** como un `R<n>` de otra
feature que, con los cambios de la feature, deja de cumplirse tal como está escrito,
total o parcialmente (en una fila parcial, la columna `R<n> reemplazado` lo acota
con «(solo …)»), y establecer que los `R<n>` no listados siguen vigentes.

### R5
`docs/specs.md` DEBE establecer que la aprobación humana del spec aprueba también los
reemplazos de su sección, y que solo cuentan como aprobados los reemplazos de una
feature con spec aprobado.

### R6
`docs/specs.md` DEBE establecer que, en los `requirements.md` de features anteriores
a esta regla, una sección titulada
`## Requisitos de features anteriores que esta feature reemplaza`,
`## Requisitos de features anteriores que esta feature reemplaza o modifica` o
`## Requisitos anteriores sustituidos o modificados` equivale, con sus propias
columnas, a la sección `## Requisitos reemplazados`.

## Requisitos reemplazados: agentes y protocolo

### R7
`.claude/agents/spec_author.md` DEBE ordenar al `spec_author`, al redactar o
modificar `requirements.md` (incluidos los relanzamientos por pedido de cambio o por
remediación), buscar en los `requirements.md` de las demás features los `R<n>` que
la feature deja de cumplir y completar la sección `## Requisitos reemplazados`
según R1-R4.

### R8
`.claude/agents/spec_author.md` y `docs/specs.md` («Informes de los agentes») DEBEN
establecer que `process_spec_author.md` incluye una sección
`## Requisitos reemplazados` con cada `<feature> R<n>` reemplazado o la palabra
`ninguno`.

### R9
CUANDO el leader pide al humano la aprobación de un spec, `.claude/agents/leader.md`
DEBE ordenarle transmitir, junto con las preguntas abiertas, la sección
`## Requisitos reemplazados` del informe del `spec_author`.

### R10
CUANDO, en modo merge, una comprobación de «Reglas del harness» encuentra un `R<n>`
de una feature que no se cumple en el árbol fusionado y ese `R<n>` figura en la
sección de requisitos reemplazados de una feature con spec aprobado del árbol
fusionado, `.claude/agents/reviewer.md` DEBE ordenar al reviewer registrar la fila
con `reemplazado por <feature> <R<m>>` en la columna `¿Se cumple?` y no emitir
`NEEDS_HUMAN` por ese `R<n>`.

### R11
SI, en modo merge, un `R<n>` de una feature no se cumple en el árbol fusionado y no
figura en la sección de requisitos reemplazados de ninguna feature con spec aprobado
del árbol fusionado ENTONCES `.claude/agents/reviewer.md` DEBE ordenar al reviewer
emitir `NEEDS_HUMAN`.

### R12
CUANDO, en modo merge, los cambios contradicen un `R<n>` de un `requirements.md` que
figura en la sección de requisitos reemplazados de una feature con spec aprobado del
árbol fusionado, `.claude/agents/reviewer.md` DEBE ordenar al reviewer no contar esa
contradicción como motivo de `ESCALATE`.

### R13
CUANDO una resolución del `merger` contradice un `R<n>` que figura en la sección de
requisitos reemplazados de una feature con spec aprobado (en el lado propio o en el
fusionado), `.claude/agents/merger.md` DEBE ordenar al merger no terminar con
`escalate` por ese `R<n>` y citar en la justificación la feature y la fila que lo
reemplazan.

### R14
SI una resolución del `merger` contradice un `R<n>` del `requirements.md` de alguna
feature con cambios en cualquiera de los dos lados y ese `R<n>` no figura en la
sección de requisitos reemplazados de ninguna feature con spec aprobado ENTONCES
`.claude/agents/merger.md` DEBE ordenar al merger no aplicar la resolución,
registrar el `R<n>` y terminar con `escalate`.

### R15
`docs/protocol.md`, `.claude/agents/reviewer.md` y `.claude/agents/merger.md` DEBEN
establecer que, cuando la fila acota la parte reemplazada («(solo …)»), lo que
disponen R10, R12 y R13 se aplica solo a esa parte del `R<n>`.

### R16
`docs/protocol.md` DEBE incluir una sección «Requisitos reemplazados» que indique
quién completa la sección (`spec_author`), quién la aprueba (el humano en la puerta,
con la sección que le transmite el leader), quién la usa (`reviewer` en modo merge y
`merger`) y el efecto de un `R<n>` que no se cumple: listado en una feature con spec
aprobado, sin `NEEDS_HUMAN`, `ESCALATE` ni `escalate` por él; no listado,
`NEEDS_HUMAN` (reviewer) o `escalate` (merger).

## Formato de una user story (`docs/specs.md`)

### R17
`docs/specs.md` DEBE sustituir la sección «Formato del body de un issue importable»
por una sección «Formato de una user story».

### R18
La sección «Formato de una user story» DEBE establecer que el título de la user story
va en el título del issue y que el body no lo repite.

### R19
La sección «Formato de una user story» DEBE enumerar como secciones obligatorias del
body, en este orden recomendado, «Historia» (**Como** / **quiero** / **para**),
«Contexto», «Criterios de aceptación» (un criterio válido por línea) y «Orden y
dependencias» (líneas **Orden de carga**, **Depende de** y **Bloquea a**).

### R20
La sección «Formato de una user story» DEBE establecer que una sección obligatoria se
reconoce por un encabezado cuyo texto normalizado es igual a «historia», «contexto»
u «orden y dependencias», o, para la de criterios, contiene «criterios de aceptacion»
o «acceptance criteria».

### R21
La sección «Formato de una user story» DEBE establecer que se admiten secciones
opcionales con cualquier otro título (p. ej. «Notas para el spec») y que quedan solo
como texto en `description`.

### R22
La sección «Formato de una user story» DEBE establecer que cada línea no vacía de la
sección de criterios es un criterio válido, con ejemplos de líneas que no lo son
(`* [ ] a`, `[ ] a`, `- [x] a`, `  - [ ] a`, `- [ ]`). (Q3)

### R23
La sección «Formato de una user story» DEBE incluir una tabla que indique cómo se
vuelca cada parte a `feature.json`: título del issue → `title` (y el slug de `name`);
body → `description`; criterios → `acceptance`; número del issue → `issue`;
referencias de «Depende de» → issues que se importan en el mismo lote; y que
`order` no sale del body (R26, R27).

### R24
La sección «Formato de una user story» DEBE documentar los errores del importador
(sección obligatoria que falta, línea «Depende de» que falta o sin referencias ni
«ninguna», línea de la sección de criterios que no es un criterio válido, sección de
criterios sin criterios, ciclo de dependencias), que, con cualquiera de ellos en
cualquier issue del lote, no crea nada, y que informa en una sola ejecución todos los
errores del lote (R73, R81).

### R25
La sección «Formato de una user story» DEBE mencionar la plantilla
`.github/ISSUE_TEMPLATE/user-story.md` y enlazar la guía `docs/user-stories.md`.

### R64
La sección «Formato de una user story» DEBE establecer que la línea **Depende de**
cita cada dependencia como `#<n>` (un issue del mismo repositorio) o dice «ninguna»,
que el texto que acompaña a las referencias es libre y no se interpreta, y que solo
las referencias de esa línea se siguen al importar (no las de **Bloquea a**, **Orden
de carga** ni el resto del body).

## Orden y dependencias (Q1, Q6)

### R26
`docs/specs.md` DEBE registrar la decisión sobre el orden y las dependencias de la
user story: **Orden de carga**, **Depende de** y **Bloquea a** quedan como texto en
`description`, sin campo nuevo en `feature.json`; `/import-issue <id>` importa el
issue y su lote (las dependencias de «Depende de», transitivas, que no son issues
importados ni issues cerrados); «Bloquea a» y «Orden de carga» no se leen; y las
features creadas reciben `order` de 10 en 10 desde el mayor `order` existente más 10,
cada una después de sus dependencias. (Q1, Q6)

### R27
CUANDO el importador crea las features de un lote (también un lote de un solo
issue), DEBE asignar a la primera, en el orden de R70, `order` igual al mayor `order`
de los `specs/*/feature.json` existentes más 10 (10 si no hay ninguno), y a cada una
de las siguientes el `order` de la anterior más 10, sin usar el valor de **Orden de
carga**. (Q1, Q6)

### R80
`docs/specs.md` («Formato de una user story») y `docs/user-stories.md` DEBEN explicar
que el importador asigna `order` de 10 en 10 para dejar huecos donde intercalar a
mano una feature entre dos importadas sin renumerar las demás. (Q6)

### R28
El importador NO DEBE escribir en `feature.json` ningún campo distinto de `name`,
`order`, `title`, `description`, `status`, `issue` y `acceptance`. (Q1)

### R67
CUANDO se ejecuta `node scripts/issue_import.mjs import <id>`, el importador DEBE
consultar con `gh issue view <n> --json number,title,body,state` cada issue del lote,
empezando por `<id>`, y NO DEBE consultar los issues importados. (Q1)

### R68
CUANDO una dependencia de un issue del lote `#<m>` es un issue importado `#<d>`, el
importador NO DEBE crear una feature para él ni seguir sus dependencias, y DEBE
escribir en stdout `[SKIP]  #<d> ya importado en specs/<name>/ (dependencia de #<m>)`,
con `<name>` la carpeta de la feature que lo tiene. (Q1)

### R69
CUANDO una dependencia `#<d>` de un issue del lote `#<m>` no es un issue importado y
es un issue cerrado, el importador NO DEBE crear una feature para él ni seguir sus
dependencias, y DEBE escribir en stdout
`[SKIP]  #<d> está cerrado: no se importa (dependencia de #<m>)`. (Q5)

### R70
CUANDO el importador crea las features de un lote, DEBE crearlas en orden
topológico: cada feature después de las de sus dependencias que están en el lote y,
entre las que pueden ir a continuación, primero la de menor número de issue. (Q1)

### R71
SI las dependencias entre los issues del lote forman un ciclo (incluido un issue
cuya línea «Depende de» se cita a sí mismo) ENTONCES el importador DEBE terminar con
código 1, sin crear nada, y escribir en stderr
`[harness] las dependencias forman un ciclo: #<a> → #<b> → … → #<a>; no se importa ningún issue`,
con los issues del ciclo empezando y terminando por el de menor número. (Q1)

### R72
SI algún issue del lote no se puede consultar (no existe, `gh` falla), incumple el
formato (R43-R47, R65, R66), no tiene criterios (R48) o tiene un nombre o una carpeta
que impiden crearlo (R74, R75) ENTONCES el importador DEBE terminar con código 1 sin
crear la carpeta ni ningún archivo de ningún issue del lote. (Q1)

### R73
CUANDO el importador rechaza el lote por errores de uno o más de sus issues, DEBE
escribir en stderr los errores agrupados por issue, en orden creciente de número de
issue; dentro de cada issue, en este orden: el de su consulta (R72), el de su slug,
el bloque de R44-R47 con su propia línea de cabecera, el de R48 y el de su carpeta
existente (R75 o, para `<id>`, el de `--name`); y, por último, el del ciclo (R71).
Cada error DEBE empezar en una línea con el prefijo `[harness] `. (Q1, Q7)

### R81
SI el importador encuentra en un issue del lote un error que no es un error del
entorno ENTONCES NO DEBE detenerse en él: DEBE seguir consultando y validando el
resto del lote (sin seguir las dependencias de un issue que no se pudo consultar),
comprobar el ciclo sobre las dependencias conocidas y escribir todos los errores
encontrados en la misma ejecución, según R73. Un error del entorno y los errores del
issue `<id>` que impiden formar el lote (ya importado, no se puede consultar) se
escriben solos y terminan la ejecución con código 1. (Q7)

### R74
El importador DEBE aplicar `--name <slug>` solo al issue `<id>` y nombrar cada
dependencia del lote `<n>-<slug>`, con `<slug>` derivado de su título mediante
`slugify`. (Q1)

### R75
SI ya existe la carpeta `specs/<n>-<slug>/` de una dependencia `#<n>` del lote
ENTONCES el importador DEBE terminar con código 1 sin crear nada y escribir en stderr
un mensaje `[harness]` que indique importar primero esa dependencia con
`node scripts/issue_import.mjs import <n> --name <otro-slug>` y reintentar. (Q1)

### R76
CUANDO el importador crea las features de un lote, DEBE escribir en stdout, por cada
una y en el orden de R70, la línea
`[OK]    feature specs/<name>/ creada desde el issue #<n> (pending, order <order>)`. (Q1)

### R77
El importador NO DEBE consultar con `gh` ningún issue que no sea `<id>` o una
referencia de dependencia de un issue del lote: ni los citados en **Bloquea a** u
**Orden de carga**, ni los citados en otras partes del body. (Q1)

### R78
El importador DEBE pasar a `gh` cada dependencia solo como la representación
decimal de un entero positivo y NO DEBE pasar a procesos hijos ninguna otra parte
del body. (Q1)

### R79
`.claude/commands/import-issue.md` y la sección «Importar issues» de
`.claude/agents/leader.md` DEBEN describir la importación del lote (R67-R70), los
`[SKIP]` de R68 y R69, la atomicidad de R72, la conducta ante R75 (pedir al humano
otro slug para la dependencia, importarla primero con `--name` y reintentar) y que
el leader informa todas las features creadas y omitidas. (Q1)

## Guía para cargar una user story

### R29
El sistema DEBE incluir el documento `docs/user-stories.md`, guía para cargar una
user story como issue en GitHub. (Q4)

### R30
`docs/user-stories.md` DEBE explicar qué va en el título del issue y qué en el body.

### R31
`docs/user-stories.md` DEBE enumerar las secciones obligatorias, indicar que se
admiten secciones opcionales y remitir a `docs/specs.md`, «Formato de una user
story», para las reglas.

### R32
`docs/user-stories.md` DEBE explicar el formato `- [ ] <texto>` de los criterios con
al menos un ejemplo de línea aceptada y tres de líneas rechazadas.

### R33
`docs/user-stories.md` DEBE explicar cómo crear el issue en GitHub con la plantilla
`.github/ISSUE_TEMPLATE/user-story.md`.

### R34
`docs/user-stories.md` DEBE indicar en qué orden cargar varios issues: crear en
GitHub primero los issues de los que otros dependen, para citarlos como `#<n>` en
**Depende de**, e importar con `/import-issue` el que depende de los demás, que trae
su lote con `order` de 10 en 10 (R26, R27); y que las dependencias ya importadas o
cerradas no se importan y **Bloquea a** no se sigue.

### R35
`docs/user-stories.md` DEBE explicar cómo importar un issue con `/import-issue <id>`
y que, si el importador lo rechaza, el leader muestra todos los errores a la vez, se
corrigen todos en GitHub (completando cada sección que falta) y se vuelve a importar.

### R36
`docs/user-stories.md` DEBE incluir un ejemplo completo con el título del issue, el
body (en un único bloque de código `markdown`, con las cuatro secciones obligatorias
y una opcional) y los campos `title`, `acceptance` y `order` del `feature.json` que
resulta.

### R37
El body del ejemplo completo de `docs/user-stories.md` DEBE tener las mismas
secciones obligatorias que la plantilla, en el mismo orden, y los mismos rótulos de
«Orden y dependencias».

### R38
`README.md` DEBE enlazar `docs/user-stories.md`.

### R39
`docs/knowledge/index.md` DEBE enlazar `docs/user-stories.md`, fuera de la tabla de
módulos.

### R40
`docs/index.md` DEBE incluir entradas para `user story`, `Requisitos reemplazados` y
`user-story.md` (la plantilla de issue), y la entrada de `issue_import.mjs` DEBE
citar en «Dónde se define» la sección «Formato de una user story» de
`docs/specs.md`.

### R41
La tabla «Mapa del repositorio» de `AGENTS.md` DEBE incluir una fila para
`docs/user-stories.md`.

### R42
El árbol de `docs/structure.md` DEBE incluir `docs/user-stories.md`.

## Validación del importador (Q2, Q3)

### R43
SI el body no tiene alguna de las cuatro secciones obligatorias ENTONCES el
importador DEBE terminar con código 1 sin crear la carpeta `specs/<name>/` ni ningún
archivo. (Q2)

### R44
SI el body no tiene alguna de las cuatro secciones obligatorias ENTONCES el
importador DEBE escribir en stderr la línea
`[harness] el issue #<n> no sigue el formato de user story (ver docs/user-stories.md):`
seguida de una línea `  - falta la sección obligatoria «<Sección>»` por cada sección
que falta, con `<Sección>` igual a `Historia`, `Contexto`, `Criterios de aceptación`
u `Orden y dependencias`.

### R45
SI una línea no vacía de la sección de criterios no es un criterio válido ENTONCES
el importador DEBE terminar con código 1 sin crear la carpeta `specs/<name>/` ni
ningún archivo. (Q2, Q3)

### R46
SI una línea `<k>` no vacía de la sección de criterios no es un criterio válido
ENTONCES el importador DEBE escribir en stderr, bajo la línea de cabecera de R44,
una línea `  - línea <k>: «<texto>» no es un criterio con la forma «- [ ] <texto>»`,
con `<texto>` igual a la línea sin espacios finales.

### R47
CUANDO el body tiene varios problemas de R43, R45, R65 y R66, el importador DEBE
listarlos todos en un único mensaje: primero las secciones que faltan, en el orden de
R44; después el problema de la línea «Depende de» (R65 o R66), y por último las
líneas de la sección de criterios, en el orden del body.

### R65
SI el body tiene sección «Orden y dependencias» y esta no tiene línea «Depende de»
ENTONCES el importador DEBE terminar con código 1 sin crear nada y escribir, bajo la
línea de cabecera de R44, la línea
`  - falta la línea «Depende de» en «Orden y dependencias»`. (Q7)

### R66
SI el valor de la línea «Depende de» no tiene ninguna referencia de dependencia y,
en minúsculas, sin acentos y sin un `.` final, no es igual a «ninguna» ni a
«ninguno» ENTONCES el importador DEBE terminar con código 1 sin crear nada y
escribir, bajo la línea de cabecera de R44, la línea
`  - «Depende de» no cita issues con la forma «#<n>» ni dice «ninguna»`. (Q7)

### R48
CUANDO el body tiene sección de criterios y esta no tiene ninguna línea no vacía, el
importador DEBE terminar con código 1, sin crear nada, con el mensaje «no tiene
criterios de aceptación en formato checklist» de R13 de
`202612052042-fix-issue-import-acceptance`, además de los problemas de R44-R47 que
tenga el body (R73).

### R49
El importador NO DEBE rechazar un body por tener secciones opcionales ni por el orden
de sus secciones.

### R50
CUANDO el body tiene las cuatro secciones obligatorias y todas las líneas no vacías
de su sección de criterios son criterios válidos, el importador DEBE escribir en
`acceptance`, en el orden del body, el texto que sigue a `- [ ]` de cada criterio,
sin espacios en los extremos.

### R51
CUANDO la primera línea no vacía del body es un encabezado ATX de nivel 1 cuyo texto
es igual al título del issue (ambos sin espacios en los extremos), el importador DEBE
escribir en `description` el body sin esa línea y sin espacios ni saltos de línea en
los extremos.

## Plantilla de issue

### R52
El sistema DEBE incluir la plantilla de issue `.github/ISSUE_TEMPLATE/user-story.md`
con un front matter delimitado por `---` que declare `name`, `about`, `title` y
`labels`.

### R53
El body de la plantilla (lo que sigue al front matter) DEBE contener las cuatro
secciones obligatorias como encabezados `##`, en el orden de R19, sin línea de
título y con un único criterio válido de ejemplo en la sección de criterios.

### R54
El body de la plantilla NO DEBE contener comentarios HTML (`<!--`) ni marcadores
entre `<` y `>`.

### R55
CUANDO se crea una feature con la función `createFeature` del importador a partir
del body de la plantilla sin modificar, el importador DEBE crearla sin error.

### R56
CUANDO se crea una feature con la función `createFeature` del importador con el
título y el body del ejemplo completo de `docs/user-stories.md` (la plantilla
completada), el `feature.json` resultante DEBE tener `title` igual a ese título,
`acceptance` igual a los criterios del ejemplo en su orden y `description` igual al
body sin espacios ni saltos de línea en los extremos.

### R57
CUANDO se crea una feature con la función `createFeature` del importador con el
body del ejemplo completo precedido por la línea `# <título del ejemplo>`, el
`description` resultante NO DEBE contener esa línea y DEBE ser igual al de R56.

### R58
`README.md` DEBE mencionar la plantilla `.github/ISSUE_TEMPLATE/user-story.md` e
incluir en la lista de archivos de «Adoptarlo en un proyecto» la plantilla y
`docs/user-stories.md`.

## Skill y leader

### R59
`.claude/commands/import-issue.md` DEBE ordenar que, si el importador termina con un
código distinto de 0 por cualquier error, el leader muestre al humano todas las
líneas de stderr tal cual, sin resumir ni omitir ninguna; no cree ni edite nada en
`specs/`; no reintente la importación ni intente resolver el error por su cuenta; y
pida al humano, en un único pedido que enumere todos los problemas, que complete en
GitHub cada sección que falta y corrija cada problema listado según
`docs/user-stories.md` (o, para una carpeta existente, que elija otro slug, R79)
antes de reintentar. (Q7)

### R60
La sección «Importar issues» de `.claude/agents/leader.md` DEBE describir ante
cualquier error del importador (incluidos los de R43-R48, R65, R66 y R71-R75) la
misma conducta de R59. (Q7)

## Draft, verificación y cierre

### R61
Los cambios de esta feature en archivos de enforcement (`scripts/issue_import.mjs`,
`.claude/agents/spec_author.md`, `.claude/agents/reviewer.md`,
`.claude/agents/merger.md`, `.claude/agents/leader.md`,
`.claude/commands/import-issue.md` y `.github/ISSUE_TEMPLATE/user-story.md`) DEBEN
llegar a su destino solo por la promoción del draft
`specs/25-declarar-requisitos-reemplazados-y-definir-el-formato-de-carga-de-user-stories/draft/`,
en un commit con `Agente: humano`.

### R62
`process_implementer.md` y `process_reviewer.md` DEBEN incluir una comprobación
reproducible (comando o inspección, resultado esperado y obtenido) por cada `R<n>` de
este documento.

### R63
CUANDO la feature se cierra, `./init.sh` DEBE terminar con código 0 y
`specs/25-declarar-requisitos-reemplazados-y-definir-el-formato-de-carga-de-user-stories/draft/`
NO DEBE existir.

## Requisitos reemplazados

| Feature de origen | R<n> reemplazado | R<n> que lo sustituye | Motivo |
|-------------------|------------------|-----------------------|--------|
| `202612051515-github-issue-import` | R2 (solo `description`) | R51 | `description` ya no es siempre el body completo: se quita la línea `# <título>` inicial que repite el título del issue |
| `202612051515-github-issue-import` | R9 (solo para las dependencias del lote) | R68 | Una dependencia que ya es un issue importado no hace fallar la importación: se omite con `[SKIP]`. Para el issue `<id>` pedido R9 sigue vigente |
| `202612051515-github-issue-import` | R15 (solo «sin usarlo como argumento de comandos», para las referencias de «Depende de») | R77, R78 | Los números de las referencias de «Depende de» se pasan a `gh` como enteros validados para consultar las dependencias; el resto del body sigue sin usarse como argumento |
| `3-migrar-los-scripts-del-harness-de-python-a-node-js` | R39 (solo `acceptance`) | R22, R43, R45, R50 | `acceptance` ya no sale de cualquier checklist del body: solo de los criterios válidos de la sección de criterios, y el body fuera de formato se rechaza. `order` = máximo + 10 sigue vigente (R27): cada feature del lote recibe el máximo existente al crearla más 10 |
| `3-migrar-los-scripts-del-harness-de-python-a-node-js` | R41 (solo «el issue ya fue importado», para las dependencias del lote) | R68 | Una dependencia que ya es un issue importado se omite con `[SKIP]` en lugar de hacer salir con código 1 |
| `202612052042-fix-issue-import-acceptance` | R1 | R22, R45 | En la sección de criterios, `* [ ]`, `[ ]` sin viñeta, `[x]`, `[X]` y las líneas indentadas dejan de ser ítems aceptados: hacen rechazar el issue |
| `202612052042-fix-issue-import-acceptance` | R7 | R43 | Sin sección de criterios ya no se toman los ítems de todo el body: el issue se rechaza por la sección obligatoria que falta |
| `202612052042-fix-issue-import-acceptance` | R9 | R45 | Un ítem sin texto (`- [ ]`) ya no se descarta: es una línea que no es un criterio válido y rechaza el issue |
| `202612052042-fix-issue-import-acceptance` | R13 (solo cuándo se emite) | R44, R48 | El mensaje «no tiene criterios de aceptación en formato checklist» queda para una sección de criterios vacía, junto con los demás problemas de formato del body; sin sección de criterios sale el mensaje de R44 |
| `202612052042-fix-issue-import-acceptance` | R14 (solo las referencias de «Depende de») | R78 | El número de cada referencia de dependencia, validado como entero positivo, se pasa a `gh issue view`; ninguna otra parte del body llega a procesos hijos |
| `202612052042-fix-issue-import-acceptance` | R18 | R17-R24 | `docs/specs.md` deja de documentar como aceptadas las variantes de casilla y el alcance sin sección: documenta el formato de una user story |
| `4-agente-merger-para-resolver-conflictos-de-merge` | R7 | R13, R14, R15 | La contradicción con un `R<n>` listado como reemplazado en una feature con spec aprobado ya no hace terminar al merger con `escalate` |
| `4-agente-merger-para-resolver-conflictos-de-merge` | R30 (solo `ESCALATE` por contradicción con un `requirements.md`) | R12, R15 | La contradicción con un `R<n>` listado como reemplazado en una feature con spec aprobado ya no es motivo de `ESCALATE` |
| `4-agente-merger-para-resolver-conflictos-de-merge` | R66 | R10, R11, R15 | Un `R<n>` que no se cumple y está listado como reemplazado en una feature con spec aprobado ya no produce `NEEDS_HUMAN` |
