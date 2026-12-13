# Requirements — 26-definir-como-se-verifica-el-harness

> **Ámbito: harness.** El humano confirmó el 2026-12-09 que este desarrollo es del
> harness (intervención `decisión` en `history.md`). La evidencia de cada `R<n>` es
> una comprobación reproducible (`design.md` §8), no un test.
>
> **Decisiones del humano** (2026-12-09, intervención `pedido de cambio` de
> `history.md`, que responde a Q1-Q5 del informe anterior):
>
> - **Q1, opción A:** `scripts/*.mjs` y los hooks no llevan tests automáticos; se
>   verifican con pruebas manuales reproducibles (R1-R4).
> - **Q2, atributo `scope`:** el ámbito de un `R<n>` no se deduce de su contenido
>   ni se etiqueta por `R<n>`. La importación del issue y el esquema de
>   `feature.json` incorporan el atributo `scope` (`harness` o `app`), que dice
>   dónde se genera el desarrollo. Una feature `app` puede modificar archivos de
>   arquitectura o documentación que sus cambios internos contradigan, con la
>   aceptación del humano; si una feature `harness` contradice el código, el
>   agente sugiere crear un issue (R9 y sección H).
> - **Q3:** no se corrigen los criterios «Hay tests…» de las features cerradas
>   (fuera de alcance, `design.md` §10).
> - **Q4:** la decisión sobre PowerShell no se añade a `docs/installation.md`.
> - **Q5:** se hace el humo del hook (`design.md` §7.2).
>
> **Decisiones del humano** (2026-12-09, segundo `pedido de cambio` de
> `history.md`, que responde a Q6 y Q7):
>
> - **Q6:** el `scope` se define **dentro del issue**, en su body (línea de scope,
>   ver Glosario), no con una etiqueta de GitHub; no se crean etiquetas. Si el issue
>   no lo define, el importador no inventa un valor: el leader pregunta al humano,
>   reintenta con `--scope` y registra la respuesta como intervención en
>   `history.md`; el valor queda en el campo `scope` de `feature.json`. Si el issue
>   define un valor no válido, la importación falla (R46-R50, R73).
> - **Q7:** el leader propone el texto nuevo del issue #29 después de cerrar esta
>   feature y solo lo edita en GitHub si el humano lo confirma (fuera de alcance,
>   `design.md` §10).
>
> **Estado de partida.** `design.md` §1: inventario de la búsqueda de «test»
> (14 exigencias de tests sin distinguir ámbito) y estado actual del ámbito de una
> feature (lo pregunta el leader; `feature.json` no lo guarda y `init` rechaza
> cualquier campo nuevo).
>
> **Numeración.** R1-R39 conservan su número; R37-R39 salen de partir R8, R33 y
> R36 y se listan junto a ellos. R40-R72 son los de `scope` (Q2); R46-R51, R60 y
> R64 se reescribieron por Q6 y R73 es nuevo (Q6), listado junto a R49.

## Cobertura de los criterios de aceptación

| C | Criterio (`acceptance`) | Requirements |
|---|-------------------------|--------------|
| C1 | Hay una decisión registrada sobre si los scripts de Node del harness llevan tests automáticos, con sus motivos. | R1, R2, R3, R4 |
| C2 | `docs/verification.md` y `.claude/agents/reviewer.md` dicen que el harness se valida con pruebas manuales reproducibles (comandos y resultado esperado) mientras no haya tests automáticos. | R5, R6, R7, R8, R37 |
| C3 | `docs/specs.md` establece que cada `R<n>` se verifica con un test (sistema) o con una comprobación reproducible (harness), y define el formato de la trazabilidad en cada caso. | R9, R10, R11, R12, R13 |
| C4 | `AGENTS.md` (paso 7 del flujo), `README.md`, `docs/specs.md`, `docs/conventions.md` y los agentes usan ese criterio y no exigen tests para requisitos del harness. | R12, R13, R14, R15, R16, R17, R18, R19, R20, R21, R22, R23, R24, R25, R63 |
| C5 | La decisión de no usar PowerShell para ejecutar el harness está registrada en la documentación general (p. ej. `docs/architecture.md`), con referencia al design de la feature 3. | R26, R27, R28, R29 |
| C6 | Una búsqueda de «test» en los documentos y agentes del harness no devuelve exigencias de tests para cambios del harness. | R30, R31 |
| Q2 | Pedido de cambio del humano (2026-12-09): atributo `scope` en la importación y en el esquema de `feature.json`; reglas de una feature `app` con la documentación y de una `harness` con el código. | R9, R40-R73 |
| Q6 | Pedido de cambio del humano (2026-12-09): el `scope` se define en el body del issue; si falta, se pregunta al humano y se registra; un valor no válido hace fallar la importación. | R46, R47, R48, R49, R50, R51, R53, R60, R64, R73 |
| — | Transversales: índice de referencias, draft de enforcement, evidencia y cierre | R32, R33, R34, R35, R36, R38, R39 |

## Glosario

- **Documentos y agentes del harness** (el **conjunto de búsqueda**): `AGENTS.md`,
  `README.md`, `CLAUDE.md`, `CHECKPOINTS.md`, `docs/` (con `docs/knowledge/`),
  `.claude/agents/`, `.claude/commands/`, `frontend/docs/` y `backend/docs/`.
- **Búsqueda de «test»:** el comando de `design.md` §6.1 sobre el conjunto de
  búsqueda.
- **Exigencia de tests para el harness:** una línea que pide tests (o un mapa
  `R<n>` → test) para un `R<n>`, una feature o un cambio sin limitarlo a una
  feature `app` o al código del sistema. Categorías (`S`, `H`, `N`, `X`):
  `design.md` §6.2.
- **Comprobación reproducible:** comando que se puede volver a ejecutar desde la
  raíz, o inspección que nombra archivo y sección, con su resultado esperado y el
  obtenido. Es una prueba manual: no se versiona como test.
- **`scope`:** campo de `feature.json` con valor `harness` o `app`, que dice dónde
  se genera el desarrollo de la feature.
- **`R<n>` de remediación:** el que sale de un criterio de remediación
  (`docs/protocol.md`, «Remediación de vulnerabilidades»).
- **Sección de orden:** la primera sección del body del issue cuyo encabezado (ATX
  o línea completa en negrita, como la sección de criterios de `docs/specs.md`,
  «Formato del body de un issue importable») contiene «Orden y dependencias», sin
  distinguir mayúsculas ni acentos, hasta el siguiente encabezado de nivel igual o
  superior (`design.md` §4.3).
- **Línea de scope:** una línea de la sección de orden con la forma
  `- **Scope:** <valor>` (viñeta `-` o `*` opcional; la palabra `Scope` sin
  distinguir mayúsculas; los dos puntos dentro o fuera de la negrita; el valor,
  recortado y con o sin un par de comillas invertidas). El issue **define** su
  `scope` si la sección de orden tiene al menos una línea de scope; el valor es
  **válido** si es exactamente `harness` o `app` (`design.md` §4.3). Una línea así
  fuera de la sección de orden no cuenta.
- **`<S>`:** la raíz de `stage` antes de la promoción o el repositorio después
  (`design.md` §7).
- **Archivos de enforcement de esta feature:** `CLAUDE.md`,
  `.claude/agents/implementer.md`, `.claude/agents/reviewer.md`,
  `.claude/agents/spec_author.md`, `.claude/agents/leader.md`,
  `.claude/commands/import-issue.md`, `scripts/init.mjs` y
  `scripts/issue_import.mjs` (constante `ENFORCEMENT_PATHS`, `docs/enforcement.md`,
  «Draft de enforcement»).

## A — Decisión sobre tests automáticos del harness (C1)

### R1
`docs/verification.md` DEBE tener, dentro de «Verificación del harness», la
subsección `### Tests automáticos del harness`, que registre que `scripts/*.mjs`,
`.claude/hooks/guard.mjs` y `.claude/hooks/protocol.mjs` no llevan tests
automáticos y se verifican con pruebas manuales reproducibles, con la fecha de la
decisión y el humano como quien decide.

### R2
La subsección de R1 DEBE enumerar los motivos de la decisión y al menos una
alternativa descartada, cada una con el motivo de su descarte.

### R3
La opción (A, sin tests automáticos) y la fecha (2026-12-09) que registra la
subsección de R1 DEBEN coincidir con la decisión del humano sobre Q1 registrada en
`specs/26-definir-como-se-verifica-el-harness/history.md`.

### R4
`docs/architecture.md` DEBE tener, en su sección `## Decisiones`, la subsección
`### Tests automáticos de los scripts del harness`, que resuma la decisión de R1 en
una frase y remita a `docs/verification.md`, «Tests automáticos del harness».

## B — Validación manual del harness (C2)

### R5
`docs/verification.md`, «Verificación del harness», DEBE establecer que, mientras el
harness no tenga tests automáticos, se valida con pruebas manuales reproducibles
(comandos o inspecciones con su resultado esperado) que el `implementer` ejecuta y
el `reviewer` repite, registradas en el formato de trazabilidad `harness` de
`docs/specs.md`.

### R6
`docs/verification.md`, «Dos ámbitos», DEBE asociar el harness a `scope: harness` y
el sistema a `scope: app`, y remitir a `docs/specs.md`, «Scope de una feature» y
«Trazabilidad (regla dura)».

### R7
El paso «Trazabilidad de requirements» del protocolo de
`.claude/agents/reviewer.md` DEBE establecer que, en una feature `harness` y
mientras el harness no tenga tests automáticos, el `reviewer` valida cada `R<n>`
con pruebas manuales reproducibles: repite cada comando o inspección y anota el
resultado esperado y el obtenido, sin pedir tests para ese `R<n>`.

### R8
La plantilla del veredicto de `.claude/agents/reviewer.md` DEBE tener la sección
`## Trazabilidad requirements ↔ evidencia` con el formato `app` (un test por
`R<n>`) y el `harness` (tabla con las columnas `R<n>`, `Comprobación (comando o
inspección)`, `Resultado esperado`, `Resultado obtenido` y `¿Cumple?`).

### R37
El ejemplo de «Cambios requeridos» de la plantilla del veredicto (modo normal) de
`.claude/agents/reviewer.md` NO DEBE pedir un test sin indicar que la feature es
`app`.

## C — Regla por `R<n>` y formato de la trazabilidad en `docs/specs.md` (C3)

### R9
`docs/specs.md`, «Scope de una feature», DEBE establecer que el ámbito de un `R<n>`
es el `scope` de su feature, sin deducirlo de su contenido ni marcarlo en cada
`R<n>`, con la única excepción de los `R<n>` de remediación, que son del sistema en
cualquier feature.

### R10
`docs/specs.md`, «Trazabilidad (regla dura)», DEBE establecer la evidencia mínima de
cada `R<n>`: al menos un test concreto en una feature `app`; al menos una
comprobación reproducible, sin tests, en una feature `harness`; y, si es de
remediación, las líneas de `./init.sh` y la sección «Remediación» de
`process_implementer.md`, sin tests nuevos salvo los de cobertura.

### R11
`docs/specs.md`, «Trazabilidad (regla dura)», DEBE definir los dos formatos de la
sección `## Trazabilidad` de `process_implementer.md`: en una feature `app`, una
línea `- R<n> → `<nombre del test>`` por `R<n>`; en una `harness`, una tabla con las
columnas `R<n>`, `Comprobación (comando o inspección)`, `Resultado esperado` y
`Resultado obtenido`, con al menos una fila por `R<n>`.

### R12
La regla dura de `docs/specs.md`, «requirements.md — EARS estricto», DEBE decir que
cada requirement es verificable por al menos un test concreto en una feature `app`
o por al menos una comprobación reproducible en una feature `harness`.

### R13
La regla fija de cierre de `docs/specs.md`, «Reglas fijas del harness», DEBE
llamarse «`./init.sh` verde para cerrar», sin la expresión «Tests verdes».

## D — Documentos y agentes con el criterio (C4)

### R14
`docs/specs.md`, «Trazabilidad (regla dura)», DEBE establecer que un criterio de
`acceptance` de una feature `harness` que pida tests se cubre con `R<n>`
verificables por comprobaciones reproducibles y que el `spec_author` lo señala en
las preguntas abiertas de su informe.

### R15
El paso 7 del flujo de `AGENTS.md` («Flujo de trabajo (SDD)») DEBE decir que el
`reviewer` verifica la trazabilidad `R<n>` ↔ evidencia: test en una feature `app`,
comprobación reproducible en una `harness`.

### R16
La regla dura de cierre de `AGENTS.md` («Reglas duras (no negociables)») DEBE
condicionar `done` a `./init.sh` verde y a la evidencia de cada `R<n>` según el
`scope` de la feature, sin las expresiones «pruebas verdes» ni «el bloque de tests
pasa al 100%».

### R17
La fila de `specs/<name>/process_implementer.md` de la tabla «Dónde queda la traza de
cada agente» de `README.md` DEBE describir su contenido como cambios y trazabilidad
`R<n>` → test (feature `app`) o comprobación reproducible (feature `harness`).

### R18
La sección «Tests» de `docs/conventions.md` DEBE remitir a la regla por `scope` de
`docs/specs.md`, «Trazabilidad (regla dura)», y a la decisión de
`docs/verification.md`, «Tests automáticos del harness».

### R19
El paso «Trazabilidad» del protocolo de `.claude/agents/implementer.md` DEBE pedir la
evidencia de cada `R<n>` según el `scope` de la feature, registrada en la sección
`## Trazabilidad` con el formato de `docs/specs.md`, sin presentar el mapa
`R<n> → test` como único formato.

### R20
La regla dura de `.claude/agents/implementer.md` que hoy dice «Toda escritura de
código va acompañada de su test» DEBE limitar el test a las features `app` y pedir
la comprobación reproducible en las features `harness`.

### R21
El campo `description` del frontmatter de `.claude/agents/implementer.md` DEBE
limitar la escritura de tests a las features `app`.

### R22
La regla dura de `.claude/agents/spec_author.md` sobre la verificabilidad de cada
`R<n>` DEBE exigir un test concreto en una feature `app` o una comprobación
reproducible en una `harness`, con remisión a `docs/specs.md`, «Scope de una
feature» y «Trazabilidad (regla dura)».

### R23
`.claude/agents/spec_author.md` DEBE indicar que un criterio de una feature
`harness` que pida tests se cubre con comprobaciones reproducibles y se señala en
las preguntas abiertas del informe.

### R24
La línea del `implementer` de `CLAUDE.md` («Reglas duras», lista de subagentes) DEBE
describirlo como quien escribe el código de una feature con spec aprobado, con sus
tests solo si la feature es `app`.

### R25
Las claves del frontmatter de `.claude/agents/implementer.md` (salvo
`description`), `.claude/agents/reviewer.md`, `.claude/agents/spec_author.md` y
`.claude/agents/leader.md`, y la clave `description` de
`.claude/commands/import-issue.md`, NO DEBEN cambiar.

## E — Sin PowerShell para ejecutar el harness (C5)

### R26
`docs/architecture.md` DEBE tener la sección `## Decisiones` con la subsección
`### Sin PowerShell para ejecutar el harness`, que registre la decisión (Node.js >= 20
y `sh` POSIX en envoltorios mínimos; sin scripts `.ps1`, sin envoltorios dobles
`.sh` + `.ps1` y sin hooks ejecutados bajo PowerShell) con sus motivos.

### R27
La subsección de R26 DEBE aclarar que la decisión no cambia que el guard analice las
llamadas a la herramienta `PowerShell` de Claude Code (`docs/enforcement.md`).

### R28
La subsección de R26 DEBE remitir a
`specs/3-migrar-los-scripts-del-harness-de-python-a-node-js/design.md`, a D2 y D4 de
«Decisiones y alternativas» y a la alternativa 3 de «Alternativas descartadas (v8)».

### R29
La sección «Scripts» de `docs/conventions.md` DEBE decir que no se escriben scripts
de PowerShell (`.ps1`) y remitir a `docs/architecture.md`, «Decisiones».

## F — Búsqueda de «test» (C6)

### R30
CUANDO se ejecuta la búsqueda de «test» sobre el árbol con la promoción del draft
aplicada, ninguna línea de su salida DEBE ser una exigencia de tests para el harness
(categoría `X` de `design.md` §6.2).

### R31
`process_implementer.md` (sobre la raíz de `stage`) y `process_reviewer.md` (sobre el
repositorio tras la promoción) DEBEN incluir la clasificación de cada línea de la
búsqueda de «test» en las categorías de `design.md` §6.2, con el total de líneas por
categoría.

## G — Transversales

### R32
`docs/index.md`, «Flujo y configuración», DEBE tener las entradas `scope` y
`comprobación reproducible` de `design.md` §5.8, en orden alfabético, con enlaces
que apunten a rutas existentes.

### R33
Los cambios de los archivos de enforcement de esta feature DEBEN llegar a su sitio
solo por el draft de enforcement (`specs/26-definir-como-se-verifica-el-harness/draft/`,
promovido por el humano en un commit con `Agente: humano`), sin que ningún agente
los modifique en su sitio.

### R38
CUANDO el humano ha promovido el draft,
`node scripts/draft_flow.mjs check 26-definir-como-se-verifica-el-harness` DEBE
salir con código 0.

### R34
`process_implementer.md` y `process_reviewer.md` DEBEN incluir al menos una
comprobación reproducible por cada `R<n>` de este documento, en el formato de
trazabilidad `harness` de R11.

### R35
Los archivos que cambia la rama respecto de `origin/main`
(`git diff --name-only origin/main...HEAD`) DEBEN ser solo los de `design.md` §2 y
los de `specs/26-definir-como-se-verifica-el-harness/`.

### R36
CUANDO la feature se cierra, `./init.sh` DEBE terminar con código 0.

### R39
CUANDO la feature se cierra, `specs/26-definir-como-se-verifica-el-harness/draft/`
NO DEBE existir.

## H — Atributo `scope` (Q2)

### Esquema de `feature.json` y `init`

### R40
`docs/specs.md`, «`feature.json`», DEBE documentar el campo `scope` en la tabla de
campos (string opcional, valores `harness` o `app`, qué significa y quién lo
escribe) y mostrarlo en el ejemplo de `feature.json`.

### R41
`docs/specs.md`, «`feature.json`», DEBE decir que `issue` y `scope` son los campos
opcionales y que `init.sh` falla si `scope` tiene un valor distinto de `harness` o
`app`.

### R42
El paso 1 de «Dar de alta una feature» de `docs/specs.md` DEBE pedir el campo
`scope` (`harness` o `app`).

### R43
La sección «feature.json» de `docs/conventions.md` DEBE listar `scope` (opcional)
entre los campos vigentes.

### R44
SI un `specs/<name>/feature.json` tiene `scope` con un valor distinto de las cadenas
`harness` y `app` ENTONCES `node scripts/init.mjs` DEBE imprimir una línea `[FAIL]`
que nombre ese archivo y el campo `scope`, y terminar con código distinto de 0.

### R45
CUANDO un `specs/<name>/feature.json` tiene `scope` `harness`, `scope` `app` o no
tiene `scope`, `node scripts/init.mjs` NO DEBE imprimir ninguna línea `[FAIL]` que
nombre el campo `scope`.

### Importación del issue

### R46
CUANDO se ejecuta `node scripts/issue_import.mjs import <id>` sin `--scope` y la
sección de orden del body del issue tiene exactamente una línea de scope con valor
válido, el importador DEBE escribir en `feature.json` el campo `scope` con ese
valor (`harness` o `app`), sin cambiar cómo extrae `acceptance` ni `description`.

### R47
CUANDO se ejecuta `node scripts/issue_import.mjs import <id> --scope <v>`, con `<v>`
`harness` o `app`, y el issue no define su `scope` o lo define con una sola línea
de scope de valor `<v>`, el importador DEBE escribir en `feature.json` el campo
`scope` con el valor `<v>`.

### R48
SI el issue no define su `scope` (sin sección de orden o sin línea de scope en
ella) y no se pasa `--scope` ENTONCES el importador DEBE salir con código 1 y el
mensaje «no define su scope» de `design.md` §5.1, sin crear `specs/<name>/`.

### R49
SI la sección de orden del body tiene una línea de scope con un valor no válido, o
más de una línea de scope, ENTONCES el importador DEBE salir con código 1 y el
mensaje correspondiente de `design.md` §5.1 («scope no válido» o «más de una
vez»), con o sin `--scope`, sin crear `specs/<name>/`.

### R73
SI la sección de orden del body tiene una sola línea de scope con valor válido
`<w>` y se pasa `--scope <v>` con `<v>` distinto de `<w>` ENTONCES el importador
DEBE salir con código 1 y el mensaje «no coincide» de `design.md` §5.1, sin crear
`specs/<name>/`.

### R50
SI `--scope` recibe un valor distinto de `harness` y `app` ENTONCES el importador
DEBE salir con código 1 y el mensaje `[harness] --scope debe ser harness o app
(valor: "<v>")` antes de consultar el issue con `gh`, sin crear nada.

### R51
`docs/specs.md` DEBE tener la subsección `### Scope de un issue importado`, con el
formato de la línea de scope en la sección «Orden y dependencias» del body, el uso
de `--scope` cuando el issue no lo define, la tabla de combinaciones y los
mensajes de error de `design.md` §5.1.

### Reglas del `scope` en `docs/specs.md` y `docs/protocol.md`

### R52
`docs/specs.md` DEBE tener la sección `## Scope de una feature`, con una tabla que
dé, para `harness` y para `app`, dónde se genera el desarrollo y la evidencia de
cada `R<n>`.

### R53
`docs/specs.md`, «Scope de una feature», DEBE establecer quién escribe `scope`
(importador, con el valor del body del issue o, si el body no lo define, con la
respuesta del humano que el leader pasa en `--scope`; leader en una feature de
remediación con `app`; alta a mano) y que las
features sin `scope` no se migran: el leader pregunta «¿harness o app?» antes de
lanzar al `spec_author` o al `implementer` y escribe el campo.

### R54
`docs/specs.md`, «Scope de una feature», DEBE establecer que una feature `app` puede
modificar archivos de arquitectura o de documentación cuando sus cambios internos
contradigan lo que dicen, solo con la aceptación del humano: detallados en la
sección `## Documentación que se corrige` de `design.md`, aceptados al aprobar el
spec y, si la contradicción aparece al implementar, llevados al humano como pedido
de cambio al spec.

### R55
`docs/specs.md`, «Scope de una feature», DEBE establecer que una feature `harness`
no corrige el código de las entradas de `dev_dirs` (fuera de sus `docs/`) salvo por
un `R<n>` de remediación, y que, si su cambio contradice ese código, el agente que
lo detecta anota en su informe el issue que lo subsanaría y el leader propone al
humano crearlo.

### R56
`docs/protocol.md`, «Remediación de vulnerabilidades», DEBE establecer que la
feature de remediación se da de alta con `scope: "app"` y que los `R<n>` de
remediación son del sistema aunque la feature tenga `scope: "harness"`.

### R57
La búsqueda `grep -rn "harness o sistema"` sobre el conjunto de búsqueda NO DEBE
devolver ninguna línea.

### Agentes y skill (draft)

### R58
El bloque «¿Harness o app?» de `.claude/agents/leader.md` DEBE ordenar leer el
`scope` de `feature.json` antes de lanzar al `spec_author` o al `implementer` y,
solo si falta, preguntar al humano (salvo que ya conste su respuesta en
`history.md`), registrar la decisión y escribir `scope` en `feature.json` antes de
lanzar al agente.

### R59
La lista de campos de «Feature de remediación» de `.claude/agents/leader.md` DEBE
incluir `scope` con el valor `app`.

### R60
«Importar issues» de `.claude/agents/leader.md` DEBE decir de dónde sale el `scope`
(línea `**Scope:**` de la sección «Orden y dependencias» del body del issue y, solo
si el issue no lo define, opción `--scope`) y que, si el importador falla porque el
issue no define su scope, el leader no deduce el valor: pregunta al humano
«¿harness o app?», reintenta con `--scope` y registra la respuesta como
intervención `decisión` en el `history.md` creado.

### R61
`.claude/agents/leader.md` DEBE tener la sección `## Issues sugeridos`, que ordene
transmitir al humano cada issue de la sección `## Issues sugeridos` de un informe y
crearlo solo con su confirmación registrada.

### R62
El paso 5 del Caso A de `.claude/agents/leader.md` DEBE ordenar que, si `design.md`
tiene la sección `## Documentación que se corrige`, el leader nombre al humano cada
archivo y sección como correcciones que acepta al aprobar el spec.

### R63
El paso 5 del Caso B de `.claude/agents/leader.md` DEBE indicar al `reviewer` el
`scope` de la feature y la regla de evidencia de `docs/specs.md`, «Trazabilidad
(regla dura)».

### R64
`.claude/commands/import-issue.md` DEBE indicar que el `scope` sale de la línea
`**Scope:**` del body del issue y que, si el importador falla porque el issue no
define su scope, se pregunta al humano «¿harness o app?», se reintenta con
`--scope <valor>` y se registra su respuesta en el `history.md` creado.

### R65
La clave `argument-hint` del frontmatter de `.claude/commands/import-issue.md` DEBE
ser `<id del issue> [--scope harness|app]`.

### R66
`.claude/agents/spec_author.md` DEBE indicar que, en una feature `app` cuyo cambio
contradice un archivo de arquitectura o de documentación, la corrección se detalla
en `## Documentación que se corrige` de `design.md` y se menciona en las preguntas
abiertas del informe.

### R67
`.claude/agents/spec_author.md` DEBE indicar que, en una feature `harness` cuyo
cambio contradice el código de una entrada de `dev_dirs`, se propone en las
preguntas abiertas del informe crear un issue (título y criterios) que lo subsane.

### R68
`.claude/agents/implementer.md` DEBE prohibir, en una feature `app`, modificar
archivos de arquitectura o de documentación que no figuren en `## Documentación que
se corrige` de `design.md`, y ordenar terminar con `**Resultado:** blocked` y la
propuesta de corrección si encuentra una contradicción.

### R69
`.claude/agents/implementer.md` DEBE prohibir, en una feature `harness`, modificar el
código de las entradas de `dev_dirs` (fuera de sus `docs/`) salvo por un `R<n>` de
remediación, y ordenar anotar en `## Issues sugeridos` de su informe el issue que
subsanaría una contradicción con ese código.

### R70
El paso 6 del protocolo de `.claude/agents/reviewer.md` DEBE ordenar, en una
feature `app`, rechazar un cambio en un archivo de arquitectura o de documentación
que no figure en `## Documentación que se corrige` de `design.md` o que no coincida
con su texto nuevo.

### R71
El paso 6 del protocolo de `.claude/agents/reviewer.md` DEBE ordenar, en una
feature `harness`, rechazar un cambio en el código de una entrada de `dev_dirs`
(fuera de sus `docs/`) que no venga de un `R<n>` de remediación, y anotar en
`## Issues sugeridos` del veredicto, sin rechazar por ello, una contradicción con
ese código.

### Cierre de esta feature

### R72
CUANDO la feature se cierra,
`specs/26-definir-como-se-verifica-el-harness/feature.json` DEBE tener
`"scope": "harness"`.
