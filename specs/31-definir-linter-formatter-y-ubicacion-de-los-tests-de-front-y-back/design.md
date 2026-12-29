# Design — 31-definir-linter-formatter-y-ubicacion-de-los-tests-de-front-y-back

> Feature `harness`. En las órdenes,
> `N=31-definir-linter-formatter-y-ubicacion-de-los-tests-de-front-y-back`. Todos los
> comandos se ejecutan en Git Bash desde la raíz del repositorio. `<d>` es `frontend/` o
> `backend/`.

## 1. Decisiones

| Q | Decisión propuesta | Motivo |
|---|--------------------|--------|
| Q1 | `init` **solo comprueba** el formato y el linter; no corrige | `init` corre en la CI y en el hook `Stop`. Si corrigiera, modificaría código fuera del `implementer`, dejaría cambios sin commitear a agentes que no pueden escribir código, y la CI daría por bueno un commit mal formateado, porque corregiría su propia copia |
| Q2 | Los tests viven en **`<d>tests/`** | Vale para cualquier stack, es la ruta que ya usan los ejemplos de `docs/specs.md` y deja una sola regla para los dos proyectos. Revisa la decisión D3 de la feature 7 (dejarla pendiente). Si la herramienta que se elija exige otra, la primera feature `app` lo propone al humano (R25) |
| Q3 | `lint` y `format` son **obligatorias** en cada entrada; el valor por definir es `tbd` | Es la regla de `test`, `coverage` y `audit`: una clave olvidada falla en lugar de pasar inadvertida. Un proyecto que ya usa el harness las añade al actualizarlo |

Otras decisiones:

- **Dos claves.** `lint` y `format` son comandos separados, con su propia línea. Un proyecto
  cuya herramienta hace las dos cosas declara el subcomando de cada una.
- **Orden `test`, `coverage`, `lint`, `format`, `audit`.** Los comandos actuales conservan su
  orden relativo, y el linter y el formatter encuentran instaladas las dependencias que instala
  `test`.
- **Avisos del linter.** `init` solo mira el código de salida: si los avisos cuentan como error
  lo decide la configuración del linter de cada proyecto.
- **Herramientas.** No se elige ninguna: dependen del stack, que sigue en `TBD`. Las define la
  primera feature de desarrollo de la app.

## 2. Archivos

| Archivo | Cambio | Cómo | R<n> |
|---------|--------|------|------|
| `scripts/init.mjs` | Dos tipos de comando, línea de proyecto inexistente y comentarios (§3) | Draft de enforcement | R4-R17, R30, R33 |
| `harness.json` | `dev_commands` y `_comment` (§4.1) | Draft de enforcement | R1, R2, R33 |
| `.github/workflows/harness.yml` | Nombre y comentario del paso (§4.2) | Draft de enforcement | R18, R33 |
| `docs/verification.md` | §5.1 | Edit en su sitio | R3, R19, R20, R21, R24 |
| `docs/structure.md` | §5.2 | Edit en su sitio | R22, R25 |
| `docs/specs.md` | §5.3 | Edit en su sitio | R26 |
| `frontend/docs/conventions.md`, `backend/docs/conventions.md` | §5.4 | Edit en su sitio | R23, R27, R28, R29, R34 |
| `docs/architecture.md`, `README.md`, `docs/index.md` | §5.5 | Edit en su sitio | R31, R32 |

La promoción tiene que ser conjunta: con el `init.mjs` nuevo y el `harness.json` actual, `init`
falla por claves no declaradas (R5). La línea de `draft_flow.mjs command` ya copia los tres
archivos a la vez.

## 3. `scripts/init.mjs`

**Constantes.** `DEV_COMMAND_KINDS` gana dos filas y los textos de resultado pasan a una tabla:

```js
const DEV_COMMAND_KINDS = [
  ["test", "tests"],
  ["coverage", "cobertura"],
  ["lint", "linter"],
  ["format", "formato"],
  ["audit", "auditoría"],
];
// Textos de [OK] y de [FAIL] de los comandos que se evalúan solo por su código de salida.
const DEV_COMMAND_RESULTS = {
  test: ["tests en verde", "los tests fallaron"],
  coverage: ["cobertura al 100%", "la cobertura no llega al 100% o no se pudo medir"],
  lint: ["linter sin errores", "el linter encontró errores o no se pudo completar"],
  format: ["formato correcto", "hay archivos sin formatear o no se pudo comprobar el formato"],
};
const COVERAGE_IN_TEST_RESULTS = [
  "tests en verde y cobertura al 100%",
  "los tests fallaron o la cobertura no llega al 100%",
];
```

**`reportDevCommand`.** La cadena de `if` que elige `passed` y `failed` se sustituye por:

```js
const [passed, failed] =
  kind === "test" && coverageInTest ? COVERAGE_IN_TEST_RESULTS : DEV_COMMAND_RESULTS[kind];
```

**`checkDevCommands`.** Solo cambia la línea del proyecto inexistente:
`${dir}: el proyecto no existe todavía: no se ejecuta ninguno de sus comandos`.

**Comentarios** que pasan a incluir el linter y el formato: la cabecera («Lee `dev_dirs`…»), el
de «Tests, cobertura y auditoría de cada entrada de dev_dirs», el de `reportDevCommand` y el de
la sección 5 (orden de los cinco comandos y una viñeta: «Linter y formato: terminan con 0 si no
hay errores o todo está formateado. Solo comprueban: init no corrige»).

**Lo que no cambia y por qué basta.** `validateDevCommands`, el bucle de claves no declaradas,
el de `tbd`, `reportLaunchFailure` (127, tiempo máximo, `sh`), la cola de 20 líneas y
`--summary` recorren `DEV_COMMAND_KINDS` o reciben la etiqueta. No hay excepciones ni funciones
nuevas, y el script sigue sin nombrar herramientas de un stack (R20 de la feature 10).

## 4. Configuración y CI

### 4.1 `harness.json`

En cada entrada de `dev_commands`, `"lint": "tbd"` y `"format": "tbd"` entre `coverage` y
`audit`. En `_comment`:

| Texto actual | Texto nuevo |
|--------------|-------------|
| `'coverage' (cobertura) y 'audit' (comando de auditoría de dependencias) que init ejecuta` | `'coverage' (cobertura), 'lint' (linter), 'format' (comprobación de formato) y 'audit' (comando de auditoría de dependencias) que init ejecuta` |
| `Contrato de auditoría: 'audit' escribe` | `Contrato de linter y de formato: 'lint' termina con código 0 si no hay errores y 'format' con código 0 si todo está formateado, y con un código distinto de 0 si no, o si no se pudo completar; ninguno modifica archivos (init comprueba, no corrige). Contrato de auditoría: 'audit' escribe` |

### 4.2 `.github/workflows/harness.yml`

El paso sigue ejecutando `node scripts/init.mjs`. Cambian su comentario y su nombre:

```yaml
      # init corre los tests, la cobertura (100%), el linter, la comprobación de formato y la
      # auditoría de cada entrada de dev_dirs con los comandos de harness.json > dev_commands;
      # falla si la cobertura baja del 100%, el linter encuentra errores, hay archivos sin
      # formatear o hay vulnerabilidades altas o críticas sin excepción. Si el stack de un
      # proyecto necesita herramientas que el runner no trae, el proyecto que adopta el harness
      # añade su instalación (p. ej. actions/setup-python) antes de este paso.
      - name: init (harness, tests, cobertura, linter, formato y auditoría de cada proyecto)
```

## 5. Textos de los documentos

En todos se ajustan los saltos de línea al ancho del archivo.

### 5.1 `docs/verification.md`

**a) Título.** `### Tests, cobertura y auditoría desde `init`` pasa a
`### Comandos de cada proyecto desde `init``. Se actualizan sus referencias: la de «Directorios
de desarrollo del sistema» y las tres de `docs/index.md` (§5.5).

**b) «Tests del sistema».** La viñeta «Viven dentro de su entrada de `dev_dirs`» pasa a:

> - **Viven en `<entrada de dev_dirs>tests/`** (`docs/structure.md`, «Tests»).

**c) Enumeraciones.** Pasan a incluir el linter y el formato:

| Lugar | Texto nuevo |
|-------|-------------|
| «Directorios de desarrollo del sistema» | «Los comandos de tests, de cobertura, de linter, de formato y de auditoría de cada entrada se declaran en `dev_commands` (ver «Comandos de cada proyecto desde `init`»).» |
| Primer párrafo de la sección | «…ejecuta, en este orden, su comando de tests (`test`), el de cobertura (`coverage`), el de linter (`lint`), el de comprobación de formato (`format`) y el de auditoría de dependencias (`audit`).» |
| «Configuración» | «…con las claves `test`, `coverage`, `lint`, `format` y `audit`, cada una con una cadena no vacía. Cada entrada de `dev_dirs` debe declarar las cinco.» |
| Ejemplo JSON | `frontend/`: `"lint": "npm run lint"` y `"format": "npm run format:check"`; `backend/`: las cinco en `tbd` |
| «Casos y mensajes» | `<etiqueta>` es `tests`, `cobertura`, `linter`, `formato` o `auditoría`; `<t>` es `test`, `lint`, `format` o `audit` |
| «Dónde se ejecutan» | «…los mismos tests, la misma cobertura, el mismo linter, la misma comprobación de formato y la misma auditoría…» |
| «Verificación del harness», punto 1 | «…y los tests, la cobertura, el linter, el formato y la auditoría de cada entrada de `dev_dirs` según `dev_commands`» |

**d) Subsección nueva**, entre «Cobertura» y «Auditoría: contrato e informe»:

> #### Linter y formato
>
> **Contrato.** El comando `lint` termina con código 0 si el linter no encuentra errores en el
> código del proyecto, y el comando `format`, con código 0 si todo el código está formateado.
> Los dos terminan con un código distinto de 0 en otro caso o si no se pudieron completar. Si
> los avisos del linter cuentan como errores lo decide la configuración de cada proyecto.
>
> **`init` comprueba, no corrige.** Ninguno de los dos comandos modifica archivos: se declaran
> en su modo de comprobación, sin opciones de corrección automática (p. ej. `--check`, no
> `--write`; sin `--fix`). La regla vale igual en `./init.sh`, en `init --summary` y en la CI.
> Motivos: solo el `implementer` escribe código del sistema; una corrección desde `init`
> dejaría cambios sin commitear al agente que lo ejecuta; y la CI corregiría su propia copia y
> daría por bueno un commit mal formateado.
>
> **Quién corrige.** El `implementer`, con el comando de corrección que registra
> `<entrada de dev_dirs>docs/conventions.md` > «Estilo»; después vuelve a ejecutar
> `./init.sh`. `init` no detecta que un comando modifique archivos: que el declarado cumpla el
> contrato lo comprueban el `implementer` y el `reviewer`.

**e) Tabla de casos.** Se cambia la fila «Proyecto inexistente» (línea de R15), la fila de
`tbd` pasa a «Comando `tbd` (`tests`, `linter`, `formato` o `auditoría`)», la de no declarado a
«Comando `test`, `lint`, `format` o `audit` no declarado», y se añaden, tras las de cobertura:

| Caso | Línea que imprime `init` | Código de salida |
|------|--------------------------|------------------|
| Linter en verde | `[OK]    <d>: linter sin errores (<comando>)` | No cambia |
| Linter con errores | `[FAIL]  <d>: el linter encontró errores o no se pudo completar (<estado>): <comando>` | 1 |
| Formato correcto | `[OK]    <d>: formato correcto (<comando>)` | No cambia |
| Archivos sin formatear | `[FAIL]  <d>: hay archivos sin formatear o no se pudo comprobar el formato (<estado>): <comando>` | 1 |

La fila de `dev_commands` inválido ya cubre R4.

### 5.2 `docs/structure.md`

**Árbol.** Dentro de `<entrada de dev_dirs>/`, antes de `docs/`:

```text
    ├── tests/                     # Tests del sistema (aparece con el primer test)
```

**`## Tests`** pasa a:

> Los tests del sistema viven en `<entrada de dev_dirs>tests/` (en este repositorio,
> `frontend/tests/` y `backend/tests/`).
>
> El framework, los nombres de los archivos y el comando se definen en la primera feature de
> desarrollo de la app y se registran en `<entrada de dev_dirs>docs/conventions.md` > «Tests».
> Si la herramienta elegida exige otra ubicación, esa feature la propone al humano como
> corrección de la documentación (`docs/specs.md`, «Scope de una feature»).
>
> `init` los ejecuta con el comando declarado en `harness.json` > `dev_commands`
> (`docs/verification.md`).

### 5.3 `docs/specs.md`, «tasks.md — checklist ejecutable»

Las rutas del ejemplo (`backend/tests/notes.test.mjs`) ya cumplen la ubicación definida. Cambia
la frase que lo presenta como provisional:

| Texto actual | Texto nuevo |
|--------------|-------------|
| «Ejemplo (rutas de ejemplo: ver `docs/structure.md` > «Tests»):» | «Ejemplo (los tests van en `<entrada de dev_dirs>tests/`: `docs/structure.md`, «Tests»):» |

### 5.4 `<d>docs/conventions.md`

Igual en los dos proyectos, con su propio `<d>`. «Nombres» y «Errores» no cambian.

**`## Estilo`** (sustituye al `TBD` actual):

> El estilo lo imponen el linter y el formatter de `<d>`. Sus comandos se declaran en
> `harness.json` > `dev_commands` > `<d>` > `lint` y `format` (hoy `tbd`). `init` falla si el
> linter encuentra errores o si hay archivos sin formatear; solo comprueba, no corrige
> (`docs/verification.md`, «Linter y formato»).
>
> Las herramientas y su configuración se definen en la primera feature de desarrollo de la app
> y se registran aquí.
>
> - Linter: TBD
> - Formatter: TBD
> - Comando para corregir (lo ejecuta el `implementer`): TBD

**`## Tests`.** Los dos primeros párrafos (ubicación y «Decisión pendiente») pasan a:

> Los tests de `<d>` viven en `<d>tests/`, nunca en un `tests/` de la raíz.

«Framework y comando: TBD», el párrafo de los comandos y el de «Cobertura» quedan igual.

**`## Vulnerabilidades pendientes`**, sección nueva al final:

> Una vulnerabilidad alta o crítica de una dependencia hace fallar `init`. Se resuelve
> subiendo a una versión que no la tenga. Solo si no hay ninguna versión parcheada, y con la
> autorización del humano, se registra en `<d>docs/pending-vulnerabilities.md` hasta que salga
> el parche (`docs/verification.md`, «Listado de vulnerabilidades pendientes»).

### 5.5 Otros documentos

| Archivo | Lugar | Cambio |
|---------|-------|--------|
| `docs/architecture.md` | «Componentes», fila «Verificación» | «…y corre los tests, la cobertura, el linter, la comprobación de formato y la auditoría de cada entrada de `dev_dirs`» |
| `README.md` | «Para empezar», comentario de `./init.sh` | «…corre los tests, la cobertura, el linter, el formato y la auditoría de cada proyecto e instala el pre-commit» |
| `docs/index.md` | `TBD` | «Valor `tbd` de `dev_commands` (tests, cobertura, linter, formato o auditoría)» y el título nuevo de la sección |
| `docs/index.md` | `dev_command_timeout_seconds` | El título nuevo de la sección |
| `docs/index.md` | `dev_commands` | «…con los comandos de tests, de cobertura, de linter, de formato y de auditoría…» y el título nuevo de la sección |
| `docs/index.md` | «Flujo y configuración», `format` y `lint`, en orden alfabético | `format`: «Clave de `dev_commands`: comando que comprueba el formato del código, sin corregirlo, o `tbd`.» `lint`: «Clave de `dev_commands`: comando del linter, sin corrección automática, o `tbd`.» Las dos remiten a `docs/verification.md`, «Linter y formato» |

## 6. Verificación

`<S>` es la raíz de `node scripts/draft_flow.mjs stage $N <dir>` antes de la promoción
(`implementer`) y un clon temporal del repositorio después (`reviewer`), siempre fuera del
repositorio.

**V1 — `init` por casos.** Un script fuera del repositorio cambia `dev_commands` de `frontend/`
en `<S>/harness.json` (`backend/` queda en `tbd`), ejecuta `node scripts/init.mjs` con `<S>` como
directorio de trabajo, compara y restaura el archivo. Las claves que no se citan valen `tbd`.

| Caso | `dev_commands` de `frontend/` | Esperado | R<n> |
|------|-------------------------------|----------|------|
| L1 | Todo `tbd` | 0; los `[WARN]` de `linter` y de `formato` en los dos proyectos | R13, R16 |
| L2 | `lint` y `format`: `true` | 0; las líneas `[OK]` de R8 y R10 | R6, R8, R10 |
| L3 | `lint`: `echo a.js: error; exit 1` | 1; la línea de R9 con `código 1`, seguida de `        \| a.js: error` | R9, R12 |
| L4 | `format`: `echo b.js; exit 2` | 1; la línea de R11 con `código 2`, seguida de `        \| b.js` | R11, R12 |
| L5 | Cada comando añade su nombre a `../orden.txt` y sale con 1 | 1; `orden.txt` contiene `test coverage lint format audit`, en ese orden | R6, R7 |
| L6 | `lint`: `no-existe-31` | 1; `[FAIL]  frontend/: herramienta no disponible para linter (código 127): no-existe-31` | R14 |
| L7 | `format`: `sleep 5`, con `dev_command_timeout_seconds` 1 | 1; `[FAIL]  frontend/: tiempo máximo agotado para formato (1 s): sleep 5` | R6, R14 |
| L8 | Sin la clave `lint` | 1; la línea de R5 con `lint` | R5 |
| L9 | Sin la clave `format` | 1; la línea de R5 con `format` | R5 |
| L10 | `lint` que escribe en `../orden.txt` y una clave `fix` | 1; la línea de R4 con `fix`; `orden.txt` no existe | R4 |
| L11 | `test`: `true`, `coverage`: `test`, `lint`: `true` | 0; `tests en verde y cobertura al 100%` y `linter sin errores` | R7, R8 |
| L12 | `lint` y `format` escriben en `../orden.txt` | `--tests`: 0, sin salida ni `orden.txt`. `--summary`: 0, `[harness] init OK` y `orden.txt` con `lint format` | R17 |
| L13 | Como L12, con `frontend/` renombrado | Una sola línea con `frontend/: `, la de R15; `orden.txt` no existe | R15 |

**Control:** sobre el `init.mjs` y el `harness.json` anteriores fallan todos menos L10, que es de
regresión. Medido el 2026-12-29 con un prototipo de §3 y §4.1 en un clon temporal: los 13 casos
pasan, y en el control pasa solo L10.

| V | Comprobación | Esperado | R<n> |
|---|--------------|----------|------|
| V2 | `./init.sh` en `<S>` y, tras la promoción, en el repositorio | 0; diez líneas `por definir (tbd)` | R1, R16 |
| V3 | Lectura de `_comment` y de `git diff origin/main -- harness.json` | Textos de §4.1; solo cambian `_comment` y las claves nuevas | R1, R2 |
| V4 | Lectura de `git diff origin/main -- .github/workflows/harness.yml` | Solo el comentario y el nombre de §4.2; el `run` no cambia | R18 |
| V5 | Lectura de `docs/verification.md`: la sección renombrada, «Linter y formato» y «Tests del sistema» | Textos de §5.1 | R3, R19, R20, R21, R24 |
| V6 | `grep -rn "Tests, cobertura y auditoría" docs README.md` | Sin salida, código 1 | R3, R32 |
| V7 | `grep -n "Decisión pendiente" docs/structure.md frontend/docs/conventions.md backend/docs/conventions.md` | Sin salida, código 1 | R22, R23 |
| V8 | `grep -n "tests/" docs/structure.md docs/specs.md frontend/docs/conventions.md backend/docs/conventions.md` y lectura de `docs/structure.md`, «Tests» | Todas las rutas de tests del sistema son `<d>tests/`; textos de §5.2 y §5.3 | R22, R23, R25, R26 |
| V9 | Lectura de `git diff origin/main -- frontend/docs/conventions.md backend/docs/conventions.md` | Textos de §5.4; el párrafo «Cobertura» no aparece como cambiado | R23, R27, R28, R29 |
| V10 | Lectura de los comentarios de `scripts/init.mjs`, de los lugares de §5.5 y `./init.sh` | Textos de §3 y §5.5; enlaces de `docs/index.md` correctos | R30, R31, R32 |
| V11 | `git diff --name-only origin/main...HEAD -- frontend backend` | Solo los dos `docs/conventions.md` | R34 |
| V12 | `node scripts/draft_flow.mjs check $N`: antes de la promoción y después | Antes, 1 con los tres archivos de §2; después, 0 | R33 |
| V13 | Al cerrar: `ls specs/$N/draft` y `./init.sh` | `ls` falla; `init` termina con 0 | R35 |

No aplican el humo del hook ni la prueba con agentes reales: no cambian el guard, las reglas de
escritura ni los hooks.

## 7. Alternativas descartadas

| Alternativa | Por qué no |
|-------------|------------|
| A1. `init` corrige el formato | Motivos de Q1 |
| A2. `init` corrige en local y la CI solo comprueba | La CI y `./init.sh` dejarían de ser la misma verificación, y siguen los dos primeros motivos de Q1 |
| A3. Una sola clave (`lint`) que incluye el formato | El criterio C1 pide los dos comandos y se perdería qué falló |
| A4. Un valor `lint` para `format`, como el `test` de `coverage` | Aquel evita ejecutar dos veces los tests, que es caro. Aquí no compensa otra forma especial |
| A5. Tests junto al código que prueban | Habitual en frontend, pero depende del stack y daría una regla distinta por proyecto |
| A6. Dejar la ubicación para la primera feature de la app | El issue lo admite, pero C5 y C6 quedarían sin cumplir en esta feature. Es la opción B de Q2 |
| A7. Detectar en `init` que un comando modificó archivos, comparando `git status` antes y después | No ve cambios sobre un archivo ya modificado y confunde los artefactos de otros comandos. Se deja como regla documentada |
| A8. `lint` y `format` ausentes como `[WARN]` | Rompe la regla de los demás comandos y deja pasar un olvido |
