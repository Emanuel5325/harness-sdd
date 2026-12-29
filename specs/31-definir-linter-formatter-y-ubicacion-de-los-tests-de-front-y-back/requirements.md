# Requirements — 31-definir-linter-formatter-y-ubicacion-de-los-tests-de-front-y-back

> **Ámbito: harness** (`scope` de `feature.json`). La evidencia de cada `R<n>` es una
> comprobación reproducible (`design.md` §6), no un test.
>
> **Decisiones propuestas, a confirmar por el humano** (`process_spec_author.md`): Q1,
> `init` solo comprueba el formato (R19-R21); Q2, los tests van en `<d>tests/` (R22-R26);
> Q3, falta de `lint` o `format` en `harness.json` como `[FAIL]` (R5).
>
> **Términos.**
>
> - **`<d>`:** cada entrada de `dev_dirs` de `harness.json` (hoy `frontend/` y `backend/`).
> - **`init`:** `./init.sh` o `node scripts/init.mjs` sin argumentos.
> - **`lint` y `format`:** claves nuevas de cada entrada de `dev_commands`: el comando del
>   linter y el de la comprobación de formato. Sus etiquetas en los mensajes son `linter` y
>   `formato`.
> - **Comando `tbd`**, **comando ejecutable** (declarado y distinto de `tbd`),
>   **`<comando>`**, **`<estado>`**, **`<etiqueta>`** y **`<N>`:** como en
>   `docs/verification.md`, en la sección de los comandos de `init`.
> - Los requisitos que citan `dev_commands` suponen un `dev_dirs` válido y, salvo R4, un
>   `dev_commands` y un `dev_command_timeout_seconds` válidos.

## Cobertura de los criterios de aceptación

| C | Criterio (`acceptance`, resumido) | Requirements |
|---|-----------------------------------|--------------|
| C1 | `dev_commands` admite linter y formatter por entrada, con `tbd`, documentados en `docs/verification.md` y en el `_comment` | R1, R2, R3, R4, R5 |
| C2 | `init` ejecuta el linter y la comprobación de formato y falla si hay errores; con `tbd` avisa y no ejecuta nada | R6, R7, R8, R9, R10, R11, R12, R13, R14, R15, R16, R17 |
| C3 | La CI corre las mismas comprobaciones | R18 |
| C4 | Regla documentada: `init` solo comprueba o también corrige | R19, R20, R21 |
| C5 | Ubicación de los tests definida; `docs/structure.md` deja de marcarla como pendiente | R22, R23, R24, R25 |
| C6 | Los ejemplos de `docs/specs.md` usan la ubicación definida | R26 |
| C7 | Los `docs/conventions.md` de `frontend/` y `backend/` reflejan linter, formatter, cobertura y vulnerabilidades pendientes | R23, R27, R28, R29 |
| — | Transversal: coherencia, alcance y cierre | R30, R31, R32, R33, R34, R35 |

## A — Comandos de linter y de formato en `dev_commands` (C1)

### R1
`harness.json` DEBE declarar en `dev_commands`, para cada `<d>`, las claves `lint` y
`format` con el valor `"tbd"`, sin cambiar los valores de `test`, `coverage` y `audit`.

### R2
El campo `_comment` de `harness.json` DEBE describir las claves `lint` y `format`, su
contrato (código 0 si no hay errores o todo está formateado; distinto de 0 si no, o si no se
pudo completar) y que ninguna modifica archivos.

### R3
`docs/verification.md`, en la sección de los comandos de `init`, DEBE documentar `lint` y
`format`: su declaración con un ejemplo, el valor `tbd`, su contrato, el orden de R7 y, en la
tabla de casos, cada línea de R4, R5, R8-R11 y R13-R15.

### R4
SI una entrada de `dev_commands` tiene una clave distinta de `test`, `coverage`, `lint`,
`format` y `audit` ENTONCES `init` DEBE imprimir
`[FAIL]  harness.json: dev_commands inválido: '<d>' tiene la clave no permitida '<clave>'` y
salir con código 1 sin ejecutar ningún comando de `dev_commands`.

### R5
SI `<d>` no declara `lint` o no declara `format` ENTONCES `init` DEBE imprimir, por cada
clave que falta,
`[FAIL]  harness.json: dev_commands no declara '<clave>' para '<d>' (declara un comando o "tbd")`
y salir con código 1.

## B — Ejecución desde `init` (C2)

### R6
CUANDO se ejecuta `init`, `<d>` existe como directorio y su comando `lint` o `format` es
ejecutable, el sistema DEBE ejecutarlo como los demás comandos de `dev_commands`: con
`sh -c`, el directorio de trabajo en `<d>`, sin entrada estándar y con su propio tiempo
máximo.

### R7
El sistema DEBE ejecutar los comandos ejecutables de cada `<d>` en el orden `test`,
`coverage`, `lint`, `format`, `audit` (sin `coverage` cuando su valor es `test`), cada uno
aunque el anterior haya fallado.

### R8
CUANDO el comando `lint` de `<d>` termina con código 0, `init` DEBE imprimir
`[OK]    <d>: linter sin errores (<comando>)`.

### R9
SI el comando `lint` de `<d>` termina con un código distinto de 0 y de 127, o lo termina una
señal, ENTONCES `init` DEBE imprimir
`[FAIL]  <d>: el linter encontró errores o no se pudo completar (<estado>): <comando>` y salir
con código 1.

### R10
CUANDO el comando `format` de `<d>` termina con código 0, `init` DEBE imprimir
`[OK]    <d>: formato correcto (<comando>)`.

### R11
SI el comando `format` de `<d>` termina con un código distinto de 0 y de 127, o lo termina
una señal, ENTONCES `init` DEBE imprimir
`[FAIL]  <d>: hay archivos sin formatear o no se pudo comprobar el formato (<estado>): <comando>`
y salir con código 1.

### R12
CUANDO `init` imprime un `[FAIL]` de R9 o de R11, el sistema DEBE imprimir justo después las
últimas 20 líneas, como máximo, de la salida del comando, cada una precedida de `        | `.

### R13
CUANDO `<d>` existe como directorio y su comando `lint` o `format` es `tbd`, `init` DEBE
imprimir `[WARN]  <d>: comando de <etiqueta> por definir (tbd): no se ejecuta`, sin ejecutar
nada por él ni cambiar su código de salida por él.

### R14
SI el comando `lint` o `format` de `<d>` termina con código 127, agota el tiempo máximo o no
se puede lanzar con `sh` ENTONCES `init` DEBE imprimir la misma línea `[FAIL]` que para los
demás comandos, con la etiqueta `linter` o `formato`, y salir con código 1.

### R15
CUANDO `<d>` no existe como directorio, `init` DEBE imprimir una sola línea
`[WARN]  <d>: el proyecto no existe todavía: no se ejecuta ninguno de sus comandos` en lugar
de las líneas de sus comandos.

### R16
CUANDO se ejecuta `init` en este repositorio, el sistema DEBE imprimir las diez líneas
`[WARN]` de comando `tbd` (`frontend/` y `backend/`; `tests`, `cobertura`, `linter`,
`formato` y `auditoría`) y terminar con código 0.

### R17
CUANDO se ejecuta `init --summary`, el sistema DEBE ejecutar también los comandos `lint` y
`format` ejecutables, con el mismo efecto en el código de salida que `init`.

## C — CI (C3)

### R18
`.github/workflows/harness.yml` DEBE ejecutar `node scripts/init.mjs` sin argumentos en un
paso cuyo nombre y cuyo comentario mencionen los tests, la cobertura, el linter, el formato y
la auditoría de cada proyecto, sin pasos propios de los proyectos de `dev_dirs`.

## D — `init` comprueba, no corrige (C4)

### R19
`docs/verification.md` DEBE establecer, con su motivo, que `init` solo comprueba el formato y
los errores del linter, y nunca los corrige, tampoco en la CI ni con `--summary`.

### R20
`docs/verification.md` DEBE establecer, como parte del contrato de `lint` y `format`, que
estos comandos no modifican archivos (sin opciones de corrección automática).

### R21
`docs/verification.md` DEBE establecer que la corrección la hace el `implementer`, con el
comando de corrección que registra `<d>docs/conventions.md` > «Estilo», y que después vuelve
a ejecutar `./init.sh`.

## E — Ubicación de los tests (C5, C6)

### R22
`docs/structure.md` DEBE establecer, en su sección `## Tests` y en el árbol, que los tests del
sistema viven en `<entrada de dev_dirs>tests/`, sin la marca `Decisión pendiente`.

### R23
La sección `## Tests` de cada `<d>docs/conventions.md` DEBE establecer que los tests de `<d>`
viven en `<d>tests/`, nunca en un `tests/` de la raíz, sin la marca `Decisión pendiente`.

### R24
`docs/verification.md`, en «Tests del sistema», DEBE decir que los tests viven en
`<entrada de dev_dirs>tests/`, con remisión a `docs/structure.md`, sin decir que su ubicación
es una decisión pendiente.

### R25
`docs/structure.md`, en `## Tests`, DEBE establecer que, si la herramienta de tests que elija
la primera feature de desarrollo de la app exige otra ubicación, esa feature la propone al
humano como corrección de la documentación.

### R26
Los ejemplos de `docs/specs.md` que citan la ruta de un test DEBEN usar `<d>tests/`, con
remisión a `docs/structure.md`, «Tests», como ubicación definida.

## F — Convenciones de cada proyecto (C7)

### R27
La sección `## Estilo` de cada `<d>docs/conventions.md` DEBE indicar que el linter y la
comprobación de formato se declaran en `harness.json` > `dev_commands` > `<d>` > `lint` y
`format` (hoy `tbd`), que `init` falla si hay errores y no los corrige, y, con la marca
`TBD`, qué herramientas se usan y con qué comando se corrige.

### R28
La sección `## Tests` de cada `<d>docs/conventions.md` DEBE conservar sin cambios el párrafo
«Cobertura» (100% en cada métrica).

### R29
Cada `<d>docs/conventions.md` DEBE tener una sección `## Vulnerabilidades pendientes` que
indique que las altas o críticas sin versión parcheada se registran en
`<d>docs/pending-vulnerabilities.md` solo con la autorización del humano y que, sin
registrar, hacen fallar `init`.

## G — Coherencia, alcance y cierre

### R30
Los comentarios de `scripts/init.mjs` (cabecera, constantes y sección 5) DEBEN describir la
ejecución del linter y de la comprobación de formato y el orden de R7.

### R31
La fila «Verificación» de la tabla «Componentes» de `docs/architecture.md` y el comentario de
`./init.sh` en «Para empezar» de `README.md` DEBEN mencionar los tests, la cobertura, el
linter, el formato y la auditoría de cada proyecto.

### R32
`docs/index.md` DEBE tener entradas para `format` y `lint`, y sus entradas de `dev_commands` y
`TBD` DEBEN mencionar el linter y el formato.

### R33
Los cambios de `scripts/init.mjs`, `harness.json` y `.github/workflows/harness.yml` DEBEN
llegar a su destino por el draft de enforcement, promovidos por el humano en una sola línea de
promoción.

### R34
La feature NO DEBE modificar, dentro de las entradas de `dev_dirs`, ningún archivo distinto de
`frontend/docs/conventions.md` y `backend/docs/conventions.md`.

### R35
CUANDO la feature se cierra, `./init.sh` DEBE terminar con código 0 sin que exista
`specs/31-definir-linter-formatter-y-ubicacion-de-los-tests-de-front-y-back/draft/`.

## Requisitos reemplazados

| Feature de origen | R<n> reemplazado | R<n> que lo sustituye | Motivo |
|-------------------|------------------|-----------------------|--------|
| `7-estructurar-los-proyectos-con-frontend-y-backend` | R8 (solo la marca `Decisión pendiente` y que la ubicación se decide en la primera feature de la app) | R22, R25 | La ubicación queda definida: `<d>tests/` |
| `7-estructurar-los-proyectos-con-frontend-y-backend` | R16 (solo la marca `Decisión pendiente` y que la ubicación se decide en la primera feature de la app) | R23 | Ídem, en cada `<d>docs/conventions.md` |
| `13-remediacion-automatica-de-vulnerabilidades-y-cobertura-100-de-tests` | R3 (solo la lista de claves permitidas) | R4 | Se admiten también `lint` y `format` |
| `13-remediacion-automatica-de-vulnerabilidades-y-cobertura-100-de-tests` | R6 (solo el orden `test`, `coverage`, `audit`) | R7 | `lint` y `format` se ejecutan entre `coverage` y `audit` |
| `13-remediacion-automatica-de-vulnerabilidades-y-cobertura-100-de-tests` | R11 | R15 | La línea del proyecto inexistente ya no enumera los comandos |
| `13-remediacion-automatica-de-vulnerabilidades-y-cobertura-100-de-tests` | R12 (solo las seis líneas `[WARN]`) | R16 | Son diez, con linter y formato |
