# Design — 10-ampliar-init-sh-con-tests-de-front-y-back-y-auditoria-de-vulnerabilidades

## 1. Ámbito y verificación

- **Harness** (decisión del humano, 2026-12-07). Se cambian `scripts/init.mjs`,
  `harness.json`, la CI y documentos. No hay código del sistema: `frontend/` y
  `backend/` solo tienen sus documentos TBD; se les añade
  `docs/infrastructure.md`, también documental (D3).
- **Sin tests.** El criterio «Hay tests de la lógica de verificación» se
  **sustituye** (decisión del humano, 2026-12-07) por el checklist de §14: una
  comprobación reproducible por `R<n>` y por cada caso de decisión, con builtins de
  `sh` en una raíz temporal, sin necesitar código de frontend ni de backend.
- Verificación del harness (`docs/verification.md`): punto 1 (`./init.sh` en
  verde), punto 2 (checklist §14 en `process_implementer.md` y
  `process_reviewer.md`) y punto 3 (humo del hook, V27, como regresión: el guard lee
  `harness.json`, que cambia).
- **No aplican** el punto 4 (comparación diferencial: `guard.mjs` no cambia) ni el
  punto 5 (prueba con agentes reales: no cambian `guard.mjs`,
  `harness_common.mjs`, `protected_paths`, `agent_write_paths` ni el
  `PreToolUse`). R50 lo garantiza.

## 2. Estado actual

- `scripts/init.mjs`, sección 5 (`sectionSystem`): lee `dev_dirs`, comprueba que
  estén en `protected_paths` y exige los documentos de cada `<d>`. Un comentario
  dice que los tests y la auditoría están **pendientes** (R80, R81 y R107 de la
  feature 3) y no se ejecuta nada en `<d>` (R82).
- `--tests` (hook `PostToolUse`) sale con 0 sin escribir nada (R110). `--summary`
  (hook `Stop`) captura toda la salida e imprime `[harness] init OK` o las últimas
  20 líneas.
- `.github/workflows/harness.yml` ya ejecuta `node scripts/init.mjs` sin
  argumentos, con un comentario que dice que tests y auditoría se ejecutarán
  «cuando se implementen» (R85).
- Dicen «pendiente» sobre esto: `docs/verification.md` («Tests del sistema»),
  `docs/structure.md` (`## Tests`), `harness.json` (`_comment`), `scripts/init.mjs`
  y el comentario de la CI. También la `description` del `PostToolUse` de
  `.claude/settings.json`, que se refiere a `--tests` y no cambia (D7).
- `docs/knowledge/index.md` no tiene módulos (todo `TBD`): no hay conocimiento
  previo que aplicar.
- No existe ningún `infrastructure.md` (el humano lo llamó `infraestructure.md`;
  se crea con la grafía inglesa del resto de nombres de documento). Enumeran los
  documentos de cada proyecto: el árbol y la tabla de `docs/structure.md`, la fila
  `<entrada de dev_dirs>docs/` de `AGENTS.md`, el árbol de `README.md` y
  `DEV_DIR_DOCS` de `scripts/init.mjs` (este último, solo los obligatorios: no
  cambia).
- `.claude/settings.json` no fija `timeout` en ningún hook. Dato verificado por el
  leader en la documentación de Claude Code: un hook `command` tiene por defecto un
  tiempo máximo de 600 s, y `Stop` no figura entre las excepciones.

## 3. Configuración: `dev_commands` en `harness.json` (D2)

Clave nueva, al lado de `dev_dirs`. Valor en este repositorio (R14):

```json
"dev_commands": {
  "frontend/": { "test": "tbd", "audit": "tbd" },
  "backend/": { "test": "tbd", "audit": "tbd" }
}
```

Ejemplo con comandos reales (para `docs/verification.md`, R30):

```json
"dev_commands": {
  "frontend/": { "test": "npm ci && npm test", "audit": "npm audit --audit-level=high" },
  "backend/": { "test": "tbd", "audit": "tbd" }
}
```

El comando `audit` es la auditoría del **gestor de paquetes** del proyecto (npm,
Yarn, NuGet…), que es quien facilita los datos de severidad. Cuál es depende de la
tecnología y se decide en el kick off del proyecto; hasta entonces queda como
`Decisión pendiente` en `<d>docs/infrastructure.md` (§6.1). El harness sigue
agnóstico: contrato por código de salida, sin leer la salida (D3). Si el gestor no
cumple el contrato tal cual (no filtra por severidad, o sale con 0 aunque haya
vulnerabilidades), el proyecto declara una opción del gestor que aplique el umbral
o un script propio dentro de `<d>`.

### Tiempo máximo: `dev_command_timeout_seconds` (D8)

Clave **opcional** de primer nivel, al lado de `dev_commands` (no dentro: sus claves
deben ser entradas de `dev_dirs`). Valor: segundos por comando. Ausente → 600
(10 minutos, criterio del leader: suficiente para tests unitarios y de integración
más la instalación de dependencias). En este repositorio **no se declara** (R57).
Existe para poder ampliar el tiempo en un proyecto lento sin tocar código y para
comprobar el caso de decisión sin esperar 10 minutos (V32-V34, con 2 s).

Válida si es un número entero (`Number.isInteger`) entre 1 y 86400. Cualquier otro
valor presente (incluido `null`) → una línea
`[FAIL]  harness.json: dev_command_timeout_seconds inválido: debe ser un entero entre 1 y 86400`
(R54) y no se ejecuta ningún comando (R55). Solo se lee con `dev_dirs` válido
(R19).

### Validación (R16)

Solo se valida si `dev_dirs` es válido (`loadDevDirs` → `ok`); si no, no se lee
`dev_commands` (R19). `dev_commands` ausente no es inválido: todos sus comandos
están «no declarados» (R17, D4).

| Problema | `<motivo>` exacto |
|----------|-------------------|
| No es un objeto (incluye `null` y arrays) | `no es un objeto` |
| Clave que no es una entrada de `dev_dirs` | `'<clave>' no es una entrada de dev_dirs` |
| El valor de una entrada no es un objeto (incluye `null` y arrays) | `'<d>' no es un objeto` |
| Clave distinta de `test` y `audit` en una entrada | `'<d>' tiene la clave no permitida '<k>'` |
| `test` o `audit` presente pero no es una cadena con algún carácter que no sea espacio | `'<d>'.<t> no es una cadena no vacía` |

Se informan todos los problemas, en el orden de las claves del objeto. Con
cualquier problema no se ejecuta nada (R18).

## 4. `scripts/init.mjs` (D1)

Toda la lógica nueva va en `scripts/init.mjs`, en la sección 5, **después** de
`checkDevDirDocs` y solo con `dev.status === "ok"`. No se toca
`scripts/harness_common.mjs` (lo carga el guard; ver §11).

### Constantes y funciones nuevas

```js
const DEV_COMMANDS_KEY = "dev_commands";
const DEV_COMMAND_KINDS = [["test", "tests"], ["audit", "auditoría"]]; // [tipo, etiqueta], en este orden (R7)
const OUTPUT_TAIL_LINES = 20;   // R6
const NOT_FOUND_EXIT = 127;     // código de sh para «comando no encontrado» (R10)
const DEV_COMMAND_TIMEOUT_KEY = "dev_command_timeout_seconds";
const DEFAULT_DEV_COMMAND_TIMEOUT_S = 600;  // 10 minutos por comando (R51, D8)
const MAX_DEV_COMMAND_TIMEOUT_S = 86400;    // R54

/** Motivos por los que `value` no es un dev_commands válido para `dirs` (vacío si lo es). Pura; no lanza. */
function validateDevCommands(value, dirs) -> string[]

/** Segundos del tiempo máximo según `config` (harness.json parseado): 600 si falta la clave,
 *  su valor si es válida, null si es inválida (R51, R54). Pura; no lanza. */
function devCommandTimeout(config) -> number|null

/** ¿El comando es `tbd` (sin espacios al principio ni al final, sin distinguir mayúsculas)? */
function isTbd(command) -> boolean

/** Ejecuta `command` con sh -c en `dir`, con `timeoutS` segundos como máximo. No lanza. */
function runDevCommand(dir, command, timeoutS) -> { launched: boolean, timedOut: boolean, status: number|null, signal: string|null, error: Error|null, output: string }

/** Emite las líneas de los comandos de dev_dirs (R1-R26, R51-R55). */
function checkDevCommands(r, dirs, config) -> void
```

`checkDevCommands` recibe el `harness.json` ya parseado (si `loadDevDirs` devolvió
`ok`, el JSON es válido; se vuelve a leer con `JSON.parse` dentro de un `try` por
robustez) y toma de él `dev_commands` y `dev_command_timeout_seconds`.

### Algoritmo

```text
raw = config.dev_commands
errores = validateDevCommands(raw, dirs)
timeoutS = devCommandTimeout(config)
si errores: [FAIL] por cada uno (R16)
si timeoutS es null: [FAIL] tiempo máximo inválido (R54)
si errores o timeoutS es null: terminar (R18, R55)
por cada <d> de dirs, en orden (R7):
  entrada = raw?.[<d>] ?? {}
  por cada (t, etiqueta) de DEV_COMMAND_KINDS:
    si entrada[t] no está declarado: [FAIL] no declara (R17)
  si <d> no es un directorio: [WARN] proyecto no existe (R24); siguiente <d> (R25)
  por cada (t, etiqueta) de DEV_COMMAND_KINDS:
    si no declarado: continuar
    si isTbd(entrada[t]): [WARN] por definir (R22); continuar (R23)
    res = runDevCommand(<d>, entrada[t], timeoutS)
    informar según la tabla de mensajes (R3, R4, R9, R10, R11, R13, R52) y, si
    es un [FAIL] de un comando lanzado, la cola de la salida (R6)
```

### Ejecución (R2, R51, D6, D8)

```js
spawnSync("sh", ["-c", "exec 2>&1\n" + command], {
  cwd: dir,
  stdio: ["ignore", "pipe", "pipe"],
  encoding: "utf8",
  maxBuffer: 64 * 1024 * 1024,
  timeout: timeoutS * 1000,
  killSignal: "SIGKILL",
});
```

- `exec 2>&1` en la primera línea combina stderr con stdout en orden (salida de
  R6); no añade argumentos (`$#` es 0). `output` = `stdout` + `stderr` (el
  segundo queda vacío salvo errores de `sh` previos al `exec`).
- `stdin` ignorado: un comando que lee recibe fin de archivo y no cuelga `init`.
- Entorno heredado de `process.env`.
- Orden de clasificación del resultado:
  1. `timedOut` = `res.error?.code === "ETIMEDOUT"` → R52, **aunque** `status` sea
     un número (incluido 0): `sh` terminó pero un proceso lanzado por el comando
     heredó la salida y la mantuvo abierta. La cola (R6) es la salida recogida
     hasta entonces.
  2. `launched` es `false` si `res.error` y el proceso no llegó a lanzarse
     (`res.pid` es 0 o no está definido): caso R13.
  3. Si no, mandan `status` y `signal` (si la salida supera 64 MiB, Node termina el
     proceso con `killSignal` y se informa como un fallo con `<estado>`
     `señal SIGKILL`).

#### Tiempo máximo y procesos descendientes (R51-R53)

- `timeout` se aplica a **cada** `spawnSync` por separado (R51). Al agotarse, Node
  envía `killSignal` a `sh` (si sigue vivo), **cierra sus extremos de las tuberías
  de stdout/stderr** y devuelve el control con `error.code === "ETIMEDOUT"`: `init`
  no se queda esperando a que los procesos que lanzó el comando (nietos de `init`)
  suelten la salida (R53).
- `SIGKILL` y no `SIGTERM` (el valor por defecto): un comando con
  `trap '' TERM` mantendría vivo a `sh`. En Windows cualquier señal termina el
  proceso (`TerminateProcess`).
- **Comprobado por el spec_author** (Node v26.14.0, Windows 11, Git `sh`, `timeout`
  de 2000 ms): `echo antes; while :; do :; done` vuelve a los ~2 s con `status`
  `null`, `signal` `SIGKILL`, `error.code` `ETIMEDOUT` y `stdout` `antes\n`;
  `echo antes; (bucle) & exit 0` (un nieto hereda la salida) vuelve a los ~2 s con
  `status` 0, `error.code` `ETIMEDOUT` y `stdout` `antes\n`. Sin `timeout`, en el
  segundo caso `spawnSync` esperaría a que el nieto cerrara la salida (no
  comprobado aquí; es lo que motiva R53). En
  Linux/macOS se espera lo mismo (misma implementación en Node/libuv); V33 lo
  comprueba donde se ejecute.
- **Limitación (se documenta, R58):** `init` solo termina `sh`. Los procesos que
  lanzó el comando no se terminan: quedan huérfanos hasta que acaban o fallan al
  escribir en la tubería cerrada. Tampoco se espera a un proceso en segundo plano
  que no herede la salida (p. ej. redirigida a un archivo): si `sh` termina, el
  comando cuenta como terminado. Matar el árbol de procesos se descarta (§10.9).

### Mensajes exactos

`<estado>` = `código <n>` si `status` no es `null`; si no, `señal <signal>`.
`<comando>` = comando declarado sin espacios al principio ni al final.

| Caso | Línea | Código de salida |
|------|-------|------------------|
| `dev_commands` inválido | `[FAIL]  harness.json: dev_commands inválido: <motivo>` | 1 |
| `dev_command_timeout_seconds` inválida | `[FAIL]  harness.json: dev_command_timeout_seconds inválido: debe ser un entero entre 1 y 86400` | 1 |
| Comando no declarado | `[FAIL]  harness.json: dev_commands no declara '<t>' para '<d>' (declara un comando o "tbd")` | 1 |
| Proyecto inexistente | `[WARN]  <d>: el proyecto no existe todavía: no se ejecutan sus tests ni su auditoría` | no cambia |
| Comando `tbd` | `[WARN]  <d>: comando de <etiqueta> por definir (tbd): no se ejecuta` | no cambia |
| `test` con código 0 | `[OK]    <d>: tests en verde (<comando>)` | no cambia |
| `test` con otro código o señal | `[FAIL]  <d>: los tests fallaron (<estado>): <comando>` + cola | 1 |
| `audit` con código 0 (aunque informe severidades menores) | `[OK]    <d>: auditoría sin vulnerabilidades altas ni críticas (<comando>)` | no cambia |
| `audit` con otro código o señal | `[FAIL]  <d>: la auditoría falló (<estado>): vulnerabilidades altas o críticas, o error de la herramienta: <comando>` + cola | 1 |
| Código 127 (`test` o `audit`) | `[FAIL]  <d>: herramienta no disponible para <etiqueta> (código 127): <comando>` + cola | 1 |
| `sh` no se puede lanzar | `[FAIL]  <d>: no se pudo ejecutar sh para <etiqueta>: <error.message>` | 1 |
| Agota el tiempo máximo (`test` o `audit`) | `[FAIL]  <d>: tiempo máximo agotado para <etiqueta> (<N> s): <comando>` + cola | 1 |

**Cola (R6):** `output` partido por `\n`, sin `\r` final de cada línea, sin las
líneas vacías (o solo de espacios) del final; las últimas `OUTPUT_TAIL_LINES`, cada
una emitida con `r.emit("        | " + línea)`. Si no queda ninguna, no se emite
nada. Con código 0 no se emite la salida (R5).

Todo pasa por el `Reporter`: en `--summary` queda capturado (R42) y el resumen
muestra las últimas 20 líneas de lo capturado, como hoy.

### Modos

- **`--summary`** (R41, R42, D8): ejecuta lo mismo que `init`, con el mismo tiempo
  máximo por comando; la salida de los comandos solo llega a `r.lines`. Con hasta
  4 comandos de hasta 600 s cada uno puede superar los 600 s por defecto del hook
  `Stop` de Claude Code, que se cancela (riesgo de §11; R59). `.claude/settings.json`
  no cambia (R50).
- **`--tests`** (R43, R44, D7): sin cambios: `return 0` antes de cualquier sección.

### Comentarios (R39, R20)

- Cabecera: la línea de uso de `--tests` pasa a «hook PostToolUse: sin salida y
  código 0 (no ejecuta los tests del sistema)»; la frase de R76/R109 pasa a decir
  que `init` no ejecuta tests del harness ni lanza por sí mismo procesos de Python,
  y que por cada entrada de `dev_dirs` ejecuta los comandos de `dev_commands`.
- Sección 5: se sustituye el bloque «PENDIENTE» por la descripción de lo
  implementado (validación, `tbd`, proyecto inexistente, ejecución con `sh -c` en
  `<d>`, contrato de auditoría, 127, tiempo máximo por comando y su limitación con
  los procesos descendientes), sin nombres de herramientas de un stack
  (el ejemplo `npm audit` del comentario actual se quita: R20).

## 5. CI (R27-R29)

`.github/workflows/harness.yml` sigue con los mismos pasos (checkout,
`setup-node` 20, `node scripts/init.mjs`, `harness_gate.mjs --range`). Cambia:

- el nombre del paso: `init (harness, tests y auditoría de cada proyecto)`;
- el comentario anterior al paso (R29): `init` corre los tests y la auditoría de
  cada entrada de `dev_dirs` con los comandos de `harness.json` > `dev_commands`;
  si el stack de un proyecto necesita herramientas que el runner no trae, el
  proyecto que adopta el harness añade su instalación (p. ej. `actions/setup-python`)
  antes de este paso.

Ningún paso propio de los proyectos (R28). En este repositorio, con todo `tbd`,
la CI no ejecuta nada en `frontend/` ni `backend/`.

## 6. Documentos

| Archivo | Cambio | R |
|---------|--------|---|
| `docs/verification.md` | «Directorios de desarrollo del sistema»: mención de `dev_commands`. «Tests del sistema»: la viñeta «pendientes de implementar» se sustituye por una subsección «Tests y auditoría desde `init`» con: ubicación y forma de `dev_commands` (§3, con el ejemplo); `tbd`; claves = entradas de `dev_dirs`; ejecución con `sh -c`, cwd `<d>`, sin stdin; comando válido en un checkout limpio (incluida la instalación de dependencias); contrato de auditoría con `npm audit --audit-level=high`; la auditoría es la del gestor de paquetes de cada proyecto, que se define en el kick off y se registra en `<d>docs/infrastructure.md`, y el harness solo mira el código de salida (R60); tiempo máximo por comando: `dev_command_timeout_seconds` (opcional, 600 por defecto, de 1 a 86400), su línea `[FAIL]` y la limitación de los procesos descendientes (R58); aviso del hook `Stop`: Claude Code aplica 600 s por defecto a los hooks `command`, con varios comandos `init --summary` puede superarlo y cancelarse, y la verificación de referencia es entonces `./init.sh` o la CI (R59); tabla de mensajes de §4 (los 12 casos de decisión, línea y efecto en el código); CI, `./init.sh` e `init --summary` ejecutan lo mismo y `init --tests` no; los artefactos que generen los comandos dentro de `<d>` deben estar en el `.gitignore` del proyecto. «Verificación del harness», punto 1: añade «tests y auditoría de cada entrada de `dev_dirs` según `dev_commands`» | R12, R30-R34, R58-R60 |
| `docs/structure.md` | `## Tests`: se mantiene la `Decisión pendiente` (R8 de la feature 7) y su ejemplo pasa a «p. ej. el comando que se declara en `dev_commands`»; la frase «Su ejecución desde `init` sigue pendiente» se sustituye por «`init` los ejecuta con el comando declarado en `harness.json` > `dev_commands` (`docs/verification.md`)». Árbol: `infrastructure.md` tras `installation.md` en `<entrada de dev_dirs>/docs/`, con el comentario `# Gestor de paquetes y auditoría (no obligatorio)`. Tras la tabla «Documentos obligatorios» (sin fila nueva): «`<entrada de dev_dirs>docs/infrastructure.md` (gestor de paquetes y auditoría de dependencias) no es obligatorio: `init` no lo exige. En este repo existe en `frontend/` y `backend/`, con la decisión pendiente.» | R35, R40, R64 |
| `frontend/docs/conventions.md`, `backend/docs/conventions.md` | `## Tests`: línea «Comandos de tests y de auditoría: `harness.json` > `dev_commands` > `<d>` (hoy `tbd`); gestor de paquetes y comando de auditoría: `docs/infrastructure.md`». Se mantienen la `Decisión pendiente` y «Framework y comando: TBD» | R36 |
| `frontend/docs/infrastructure.md`, `backend/docs/infrastructure.md` | **Nuevos** (§6.1) | R61, R62 |
| `docs/architecture.md` | Fila «Verificación»: «Valida archivos y estructura del harness, instala hooks y corre los tests y la auditoría de cada entrada de `dev_dirs`» | R37 |
| `README.md` | Comentario de `./init.sh` en «Para empezar»: «valida la estructura y los documentos obligatorios, corre los tests y la auditoría de cada proyecto e instala el pre-commit». Árbol de «Estructura»: el comentario de `frontend/docs/` y `backend/docs/` pasa a `# architecture, conventions, configuration, installation, infrastructure` | R38, R65 |
| `AGENTS.md` | Fila `<entrada de dev_dirs>docs/` del «Mapa del repositorio»: «`architecture.md`, `conventions.md`, `configuration.md` e `installation.md` del proyecto (obligatorios), `infrastructure.md` (gestor de paquetes y auditoría); en `knowledge/`, sus módulos» | R65 |
| `harness.json` | `dev_commands` (§3) y `_comment`: se sustituye «sus tests y la verificación de vulnerabilidades están pendientes de implementar» por la descripción de `dev_commands` (una entrada por cada entrada de `dev_dirs`, con `test` y `audit`; `tbd` = por definir, advertencia; `audit` debe salir con código distinto de 0 si hay vulnerabilidades altas o críticas; ver `docs/verification.md`) y de `dev_command_timeout_seconds` (opcional; segundos por comando; 600 por defecto; de 1 a 86400). La clave `dev_command_timeout_seconds` no se declara | R14, R15, R40, R56, R57 |

### 6.1 `<d>docs/infrastructure.md` (R61, R62, D3)

Mismo estilo que los documentos TBD de cada proyecto (título con `—`, cita de
ámbito, secciones `##`, `Decisión pendiente` en negrita como en
`<d>docs/conventions.md` > «Tests», y `TBD`). Contenido para `frontend/`
(`backend/` igual, cambiando el nombre):

```markdown
# Infraestructura — frontend

> Gestor de paquetes y auditoría de dependencias del proyecto `frontend/`. No es un
> documento obligatorio: `init` no lo exige (`docs/structure.md`).

## Gestor de paquetes

**Decisión pendiente:** el gestor de paquetes de `frontend/` (p. ej. npm, Yarn o
NuGet) depende de la tecnología del proyecto. Se define en el kick off y se
registra aquí.

Gestor: TBD

## Auditoría de dependencias

**Decisión pendiente:** el comando de auditoría sale del gestor de paquetes
elegido. Se define en el kick off y se declara en `harness.json` > `dev_commands` >
`frontend/` > `audit` (hoy `tbd`). Debe cumplir el contrato de auditoría de
`docs/verification.md`: código de salida 0 si no hay vulnerabilidades altas ni
críticas, y distinto de 0 si las hay o si la auditoría no se pudo completar. El
harness no lee la salida del comando.

Ejemplo que cumple el contrato: `npm audit --audit-level=high`.

**Atención:** no todo gestor cumple el contrato tal cual. Según la información
disponible al redactar este documento (verificarla en la versión que se adopte):

- `yarn audit` (Yarn clásico, 1.x): el código de salida refleja todas las
  severidades encontradas, también las menores; `--level` filtra lo que se
  imprime.
- `dotnet list package --vulnerable` (NuGet): informa de los paquetes vulnerables,
  pero termina con código 0 aunque los haya.

En esos casos se declara en `audit` una opción del gestor que aplique el umbral,
si la hay, o un script propio dentro de `frontend/` que lo aplique.

Comando: TBD
```

Base de las advertencias (verificación parcial, por eso el texto es cauto): la
ayuda local de Yarn 1.22.22 (`yarn audit --help`) describe `--level` como «Only
print advisories with severity greater than or equal to…», coherente con un código
de salida que no filtra; que ese código sea una máscara de todas las severidades
es conocimiento previo (del leader y del spec_author), no comprobado aquí. La ayuda
local de `dotnet list package` (SDK 8.0.428) no documenta su código de salida; el
0 con vulnerabilidades también es conocimiento previo no comprobado (comprobarlo
exige red y un paquete vulnerable). V31 (opcional) puede ampliarse a esos gestores
si el entorno lo permite; no bloquea.

**Sin cambios:** `.claude/settings.json` (D7, D8, R50), `.claude/hooks/guard.mjs`,
`scripts/harness_common.mjs`, `docs/enforcement.md` (`ENFORCEMENT_PATHS` lista los
archivos **del harness** que `init` ejecuta o importa; `dev_commands` vive en
`harness.json`, que ya está en la lista, y lo que ejecutan sus comandos es código
del sistema; ver D11), `CHECKPOINTS.md` (C4 ya exige tests verdes del
sistema), `docs/installation.md` (los requisitos de cada proyecto van en
`<d>docs/installation.md`), `docs/specs.md`, `docs/conventions.md`,
`DEV_DIR_DOCS` de `scripts/init.mjs` (`infrastructure.md` no es obligatorio, R63).

## 7. Firmas, excepciones y errores

- Firmas nuevas: las cinco funciones y siete constantes de §4, locales a
  `scripts/init.mjs` (no se exportan).
- No se añaden excepciones. `validateDevCommands`, `devCommandTimeout`, `isTbd` y
  `runDevCommand` no lanzan: los errores de `spawnSync` (incluido `ETIMEDOUT`) se
  devuelven en `error` y se informan con `[FAIL]` (R13, R52). Errores por stdout
  con el formato del `Reporter` (`[FAIL]`/`[WARN]`), como el resto de `init`; código de salida 1 si hay algún
  `[FAIL]`.

## 8. Archivos

### Modificar (rutas protegidas, implementer)

`scripts/init.mjs`, `harness.json`, `.github/workflows/harness.yml`,
`docs/verification.md`, `docs/structure.md`, `docs/architecture.md`,
`frontend/docs/conventions.md`, `backend/docs/conventions.md`, `README.md`,
`AGENTS.md`.

### Crear (rutas protegidas, implementer)

`frontend/docs/infrastructure.md`, `backend/docs/infrastructure.md` (§6.1).

### Borrar

Nada.

### Plan de commits del leader

En la rama `10_ampliar-init-sh-con-tests-de-front-y-back-y-auditoria-de-vulnerabilidades`:
un commit del spec aprobado y un commit de la implementación con `Closes #10`.
Push y PR solo con confirmación del humano.

## 9. Fuera de alcance

- Ejecutar tests desde `--tests` (hook `PostToolUse`) (D7).
- Terminar el árbol de procesos de un comando que agota el tiempo máximo (§10.9).
- Fijar `timeout` en los hooks de `.claude/settings.json` (R50); el riesgo se
  documenta (R59).
- Instalar herramientas o dependencias de los proyectos desde el harness (D9).
- Parsear la salida de herramientas de auditoría (D3).
- Elegir el gestor de paquetes y los comandos reales de `frontend/` y `backend/`:
  se deciden en el kick off de cada proyecto (pendiente en
  `<d>docs/infrastructure.md`) y se declaran con su primera feature de desarrollo
  (hoy `tbd`).
- Añadir `infrastructure.md` a los documentos obligatorios de `init` (R63).

## 10. Alternativas descartadas

1. **Script nuevo `scripts/system_checks.mjs` importado por `init`.** Separa la
   lógica, pero obliga a añadirlo a `BASE_FILES`, a `ENFORCEMENT_PATHS` (en
   `harness_common.mjs`, que carga el guard), a `docs/enforcement.md`,
   `docs/architecture.md` y `README.md`, y a importarlo de forma opcional. Son
   ~100 líneas: no compensa (D1).
2. **Lógica en `scripts/harness_common.mjs`.** Lo carga el guard: un error ahí
   bloquea todas las herramientas (fail-closed) y exigiría la prueba con agentes
   reales. Descartada.
3. **Cambiar `dev_dirs` a un array de objetos con sus comandos.** Rompe la forma de
   R102/R104 de la feature 3 y a todos sus lectores. Descartada (D2).
4. **Comandos dentro de cada proyecto** (p. ej. `scripts` de `package.json` o un
   `<d>harness.project.json`). Lo primero acopla el harness a npm; lo segundo
   añade un archivo por proyecto. Además, en `harness.json` (ruta protegida y de
   enforcement) un agente no puede desactivar la auditoría fuera del flujo SDD.
   Descartada (D2).
5. **Parsear la salida de las herramientas** (p. ej. `npm audit --json`) para
   contar severidades. Acopla el harness a cada herramienta. Descartada: contrato
   por código de salida (D3).
6. **Shell de la plataforma** (`spawnSync(cmd, { shell: true })`). En Windows es
   `cmd.exe`: otra sintaxis y código 9009 para «no encontrado». `sh` ya es
   requisito del harness (`docs/installation.md`). Descartada (D6).
7. **Comando no declarado → `[WARN]`.** Una omisión silenciosa dejaría la CI verde
   sin tests ni auditoría; `tbd` ya es la forma explícita de aplazarlo. Descartada
   (D4).
8. **Saltar la auditoría si fallan los tests.** Oculta información útil.
   Descartada (R7).
9. **Terminar todo el árbol de procesos al agotar el tiempo** (`detached` y
   `process.kill(-pid)` en POSIX, `taskkill /T` en Windows). Evitaría huérfanos,
   pero exige código distinto por plataforma, lanzar `taskkill` (otro proceso que
   puede faltar) y no cubre procesos que crean su propia sesión. Para que `init`
   no se cuelgue basta con que Node cierre las tuberías (§4). Descartada: la
   limitación se documenta (R58).
10. **Tiempo máximo global (para todos los comandos) o por variable de entorno.**
    El global penaliza a un proyecto por la lentitud de otro y no es lo que pidió
    el humano (10 minutos por comando, criterio del leader). Una variable de
    entorno la podría cambiar cualquier agente fuera del flujo SDD; `harness.json`
    es ruta protegida. Descartadas (D8).
11. **`dev_command_timeout_seconds` dentro de `dev_commands`** (p. ej. por
    proyecto). Rompe la regla de que sus claves son entradas de `dev_dirs` (R16).
    Descartada: clave de primer nivel, común a todos (D8).
12. **Fijar `timeout` en el hook `Stop` de `.claude/settings.json`.** Lo pediría el
    peor caso (4 × 600 s), pero R50 prohíbe tocar `.claude/settings.json` en esta
    feature. Descartada aquí: riesgo documentado (R59); puede abordarse en otra
    feature.
13. **Añadir `infrastructure.md` a los documentos obligatorios.** Lo descartó el
    leader al trasladar el cambio de D3: obligaría a crearlo en cada proyecto
    adoptante y a modificar `DEV_DIR_DOCS` y R48/R51 de la feature 7.

## 11. Riesgos y limitaciones

- **Hook `Stop` cancelado.** `init --summary` corre tests y auditoría (D8). Claude
  Code aplica por defecto 600 s a un hook `command` (dato verificado por el leader;
  `Stop` no es excepción), el mismo valor que el tiempo máximo de **un** comando:
  con hasta 4 comandos (o con uno que use casi todo su tiempo) el hook puede
  cancelarse antes de terminar y la sesión cerrarse sin su verificación. No se
  toca `.claude/settings.json` (R50); se documenta en `docs/verification.md`
  (R59): la verificación de referencia es `./init.sh` o la CI. Hoy, con todo
  `tbd`, no ejecuta nada.
- **Tiempo máximo (10 minutos por comando).** Un comando colgado retrasa `init`
  hasta 10 minutos y da `[FAIL]` (R52). Si un proyecto necesita más, se sube
  `dev_command_timeout_seconds` por el flujo SDD. Peor caso de `init` con 2
  proyectos: 4 × 600 s = 40 minutos (por debajo del límite por defecto de un job
  de GitHub Actions, 360 minutos).
- **Procesos huérfanos.** Al agotarse el tiempo solo se termina `sh` (R53): lo que
  lanzó el comando puede seguir vivo (en la CI, hasta que acaba el job; en local,
  hasta que acaba por sí mismo). Se documenta (R58).
- **Código 127 ambiguo.** Un runner que termina con 127 por otro motivo se informa
  como «herramienta no disponible» (sigue siendo `[FAIL]`).
- **Windows sin `sh` en el `PATH`.** `./init.sh` corre bajo `sh`, así que lo
  tiene; `node scripts/init.mjs` lanzado desde PowerShell puede no tenerlo: cada
  comando ejecutable da `[FAIL]` (R13). Con `tbd` no se lanza nada.
- **`init` ejecuta código de los proyectos.** Cualquier agente que corre
  `./init.sh` ejecuta los comandos de `dev_commands` y lo que lancen; el guard no
  analiza lo que hace un script (limitación ya documentada en
  `docs/enforcement.md`). Artefactos en `<d>` (`node_modules/`, cobertura) deben
  estar en el `.gitignore` del proyecto; la capa 3 cubre commits de cambios no
  autorizados (D11).
- **CI en PRs.** El workflow ejecuta los `dev_commands` del `harness.json` del PR;
  igual que hoy ejecuta su `scripts/init.mjs`.
- **Feature 9 en paralelo.** Puede tocar `README.md` o `docs/`; los conflictos se
  resuelven con `/sync-main`.
- **Señales en Windows.** Git `sh` puede informar una señal como código (p. ej.
  `kill -TERM $$` da código 3840); V4 lo registra tal cual.

## 12. Trazabilidad de casos de decisión

| Caso de decisión | R | V |
|------------------|---|---|
| Tests en verde | R1, R3, R5 | V1 |
| Tests que fallan | R4, R6 | V3, V4, V5 |
| Vulnerabilidades altas o críticas | R9, R6 | V6 |
| Solo severidades menores | R11, R5 | V7 |
| Comando `tbd` | R22, R23, R26 | V0, V10, V28 |
| Proyecto inexistente | R24, R25 | V14 |
| Comando no declarado | R17 | V11 |
| `dev_commands` inválido | R16, R18 | V12 |
| Herramienta no disponible (127) | R10 | V8 |
| `sh` no disponible | R13 | V9 |
| Comando que agota el tiempo máximo | R51, R52, R53, R6 | V32, V33, V35 |
| `dev_command_timeout_seconds` inválida | R54, R55 | V34 |

## 13. Requisitos anteriores

Ver la última sección de `requirements.md` (features 3 y 7). En resumen: R80, R81,
R82, R85, R107 y R110 de la feature 3 y R34 de la feature 7 quedan sustituidos;
R88 y R109 de la feature 3 y R1 de la feature 7 (diez archivos en `frontend/` y
`backend/`), modificados; el resto se mantiene (R30 y R32 de la feature 7 se
amplían con `infrastructure.md`).

## 14. Verificación reproducible

**Preparación.** `<raíz-tmp>`: copia del árbol de trabajo **sin** la carpeta `.git`
(p. ej. `fs.cpSync` con un filtro por nombre exacto `.git`, que conserve `.github` y
`.gitignore`), en el scratchpad. `<cfg>`: script del scratchpad que lee
`<raíz-tmp>/harness.json`, asigna o borra las claves indicadas y lo reescribe;
antes de cada V se restaura el `harness.json` del repositorio. `<marca>`: ruta
absoluta de un archivo del scratchpad, borrado antes de cada V; los comandos
`touch <marca>` prueban si algo se ejecutó. `<parada>`: ruta absoluta (con `/`)
de otro archivo del scratchpad, borrado antes de V33; crearlo termina el proceso
nieto de V33. `T` = `dev_command_timeout_seconds` (por defecto, ausente). Salvo
indicación, se ejecuta
`node scripts/init.mjs` con `cwd = <raíz-tmp>` y se registran código de salida y
líneas de la sección 5. En «Config», `F` = `dev_commands["frontend/"]` y
`B` = `dev_commands["backend/"]`; lo no indicado queda `tbd`. Los scripts
auxiliares y la raíz temporal no se versionan y se borran al terminar. Solo se usan
builtins de `sh` (`echo`, `printf`, `test`/`[`, `read`, `exit`, `kill`, `true`,
`:`, `while`) y `touch`: no hace falta código de frontend ni de backend.

| V | Config / comando | Esperado | R |
|---|------------------|----------|---|
| V0 | Sin cambios | Código 0; exactamente 4 líneas `[WARN]  <d>: comando de <etiqueta> por definir (tbd): no se ejecuta` (`frontend/` y `backend/`, `tests` y `auditoría`); ningún `[OK]`/`[FAIL]` de comandos | R22, R23, R26 |
| V1 | `F.test = "printf 'RUIDO-%s\n' H10"` | `[OK]    frontend/: tests en verde (printf 'RUIDO-%s\n' H10)`; ninguna línea contiene `RUIDO-H10`; código 0 | R1, R3, R5 |
| V2 | (a) `F.test = "test -f docs/conventions.md && test ! -e frontend && test \"$#\" -eq 0 && ! read x"`; (b) `F.test = "read x"` | (a) `[OK]` de tests (cwd `frontend/`, sin argumentos, stdin en fin de archivo); (b) `[FAIL]  frontend/: los tests fallaron (código 1): read x` sin quedarse esperando; códigos 0 y 1 | R2 |
| V3 | `F.test = "i=0; while [ $i -lt 30 ]; do echo linea-$i; i=$((i+1)); done; echo; echo; exit 3"` | `[FAIL]  frontend/: los tests fallaron (código 3): <comando>` seguida de exactamente 20 líneas `        \| linea-10` … `        \| linea-29`; código 1 | R4, R6 |
| V4 | `F.test = "kill -TERM $$"` | `[FAIL]  frontend/: los tests fallaron (señal SIGTERM): kill -TERM $$` en Linux/macOS (en Windows se registra el `<estado>` obtenido); código 1 | R4 |
| V5 | `F.test = "exit 1"`, `F.audit = "true"`, `B.test = "true"`, `B.audit = "true"` | En este orden: `[FAIL]` tests `frontend/`, `[OK]` auditoría `frontend/`, `[OK]` tests `backend/`, `[OK]` auditoría `backend/`; código 1 | R7, R8, R11 |
| V6 | `F.audit = "echo 'found 2 high, 1 critical'; exit 1"` | `[FAIL]  frontend/: la auditoría falló (código 1): vulnerabilidades altas o críticas, o error de la herramienta: <comando>` + `        \| found 2 high, 1 critical`; código 1 | R6, R9 |
| V7 | `F.audit = "printf 'found %s moderate, 1 low\n' 3; exit 0"` | `[OK]    frontend/: auditoría sin vulnerabilidades altas ni críticas (<comando>)`; ninguna línea `found 3 moderate, 1 low`; código 0 | R5, R11 |
| V8 | `F.test = "herramienta-inexistente-h10 --run"`, `B.audit = "herramienta-inexistente-h10"` | `[FAIL]  frontend/: herramienta no disponible para tests (código 127): …` y `[FAIL]  backend/: herramienta no disponible para auditoría (código 127): …`, cada una con su cola (`not found`); código 1 | R6, R10 |
| V9 | `F.test = "true"`; `<node absoluto> scripts/init.mjs` con `PATH` = un directorio vacío del scratchpad (en Windows se conserva `SystemRoot`) | `[FAIL]  frontend/: no se pudo ejecutar sh para tests: <error>`; código 1 | R13 |
| V10 | `F.test = "TBD"`, `F.audit = "  tbd  "` | Las 2 líneas `[WARN]` de `frontend/`; ninguna `[OK]`/`[FAIL]` de comandos de `frontend/`; código 0 | R22, R23 |
| V11 | (a) sin la clave `dev_commands`; (b) `dev_commands = { "frontend/": { "test": "true", "audit": "tbd" } }`; (c) `F` sin `audit` | (a) 4 `[FAIL]  harness.json: dev_commands no declara '<t>' para '<d>' (declara un comando o "tbd")`; (b) 2 de esas líneas para `backend/` y `[OK]    frontend/: tests en verde (true)`; (c) 1 línea para `audit` de `frontend/`; código 1 en los tres | R17 |
| V12 | `B.test = "touch <marca>"` y, por turnos: `dev_commands` = `"x"`, `null`, `[]`; clave extra `"web/"`; `F = "true"`; `F.lint = "true"`; `F.test` = `""`, `"   "`, `5` | Por cada caso, `[FAIL]  harness.json: dev_commands inválido: <motivo>` con el motivo de §3; `<marca>` no existe; código 1 | R16, R18 |
| V13 | `F.test = "touch <marca>"`, `T = "x"` y (a) sin la clave `dev_dirs`; (b) `dev_dirs = "x"` | `<marca>` no existe; ninguna línea contiene `dev_command` (ni `dev_commands` ni `dev_command_timeout_seconds`) | R19 |
| V14 | `dev_dirs = ["frontend/", "backend/", "web/"]`, `protected_paths` + `"web/"`, (a) `dev_commands["web/"] = { "test": "touch <marca>", "audit": "touch <marca>" }`; (b) sin entrada `web/` | (a) exactamente una línea `[WARN]  web/: el proyecto no existe todavía: no se ejecutan sus tests ni su auditoría`; `<marca>` no existe; ningún `[FAIL]  web/:`; los únicos `[FAIL]` son `Falta documento obligatorio: web/docs/…`. (b) además los 2 `[FAIL]` de R17 para `web/` | R24, R25 |
| V15 | `web/docs/` copiado de `frontend/docs/`; `dev_dirs = ["web/"]`, `protected_paths` + `"web/"`, `dev_commands = { "web/": { "test": "true", "audit": "tbd" } }` | `[OK]    web/: tests en verde (true)` y `[WARN]` de auditoría de `web/`; ninguna línea de comandos de `frontend/` ni `backend/`; código 0 | R21 |
| V16 | `git grep -nwiE "npm\|npx\|yarn\|pnpm\|pip\|pytest\|poetry\|cargo\|mvn\|gradle\|dotnet\|composer\|bundler" -- scripts/init.mjs` en el repo | Sin salida | R20 |
| V17 | `F.test = "printf 'RUIDO-%s\n' H10"`; `node scripts/init.mjs --summary` | stdout exactamente `[harness] init OK`; código 0 | R42 |
| V18 | `F.test = "exit 1"`; `node scripts/init.mjs --summary` | Primera línea `[harness] init FALLÓ — revisa los errores antes de cerrar`; contiene `[FAIL]  frontend/: los tests fallaron (código 1): exit 1`; código 1 | R41 |
| V19 | `F.test = "touch <marca>; exit 1"`; `node scripts/init.mjs --tests` | `<marca>` no existe; stdout y stderr vacíos; código 0 | R43, R44 |
| V20 | En el repo: `node -e` que imprime `dev_commands`, `_comment` y si existe la clave `dev_command_timeout_seconds` en `harness.json` | `dev_commands` igual al de §3; `_comment` con lo de R15 y R56, y sin «pendientes de implementar»; la clave `dev_command_timeout_seconds` no existe | R14, R15, R56, R57 |
| V21 | Inspección de `.github/workflows/harness.yml` | Pasos: checkout, `setup-node`, `node scripts/init.mjs` (sin argumentos), `harness_gate.mjs`; comentario de R29; ningún otro paso | R27, R28, R29 |
| V22 | Inspección de `docs/verification.md`, `docs/structure.md`, `frontend/docs/conventions.md`, `backend/docs/conventions.md`, `docs/architecture.md`, `README.md` y comentarios de `scripts/init.mjs` | Textos de §4 y §6; la tabla de `docs/verification.md` tiene los 12 casos de decisión; `docs/verification.md` incluye lo de R58 (tiempo máximo y limitación), R59 (600 s del hook `Stop`, cancelación, `./init.sh` o la CI como referencia) y R60 (gestor de paquetes, kick off, `<d>docs/infrastructure.md`, solo código de salida) | R12, R30-R39, R58, R59, R60 |
| V23 | `git grep -niE "pendiente" -- . ':!specs' ':!progress'` e inspección de cada coincidencia | Ninguna describe como pendiente la ejecución de tests o auditoría desde `init`, salvo la `description` del `PostToolUse` de `.claude/settings.json` (las `Decisión pendiente` de `<d>docs/infrastructure.md` tratan del gestor y del comando, no de la ejecución desde `init`) | R40 |
| V24 | `git ls-files '*.test.*' '*_test.*' '**/test_*'`; `git diff --name-only origin/main...HEAD` y `git status --porcelain` | Sin salida; ningún archivo de test | R45 |
| V25 | Inspección de §12 y §14 de este `design.md` | Cada caso de decisión tiene al menos una V; solo builtins de `sh` y raíz temporal | R46 |
| V26 | `git diff --name-only origin/main...HEAD` + `git status --porcelain`; `node -e` que compara `protected_paths`, `agent_write_paths` y `dev_dirs` de `git show origin/main:harness.json` con los del árbol de trabajo | Ni `guard.mjs`, ni `harness_common.mjs`, ni `.claude/settings.json`; las tres claves iguales | R50 |
| V27 | Humo del hook (`docs/verification.md`, punto 3): `command` real del `PreToolUse` de `.claude/settings.json` con `sh -c`, `CLAUDE_PROJECT_DIR` y payload por stdin para `Edit`, `Write`, `Bash` y `PowerShell`: `leader` escribe `scripts/init.mjs` (bloquea) y `leader` escribe `specs/10-…/history.md` (permite) | Códigos 2 y 0 | R50 (regresión) |
| V28 | `./init.sh` en el repo | Código 0, `[OK]    Entorno listo. Puedes empezar a trabajar.` y las 4 `[WARN]` de V0 | R26, R47 |
| V29 | `process_implementer.md` | Una fila por V (comando o inspección, esperado y obtenido), con todos los `R<n>` cubiertos | R48 |
| V30 | `process_reviewer.md` | Repite V0-V28 y V32-V38 de forma independiente, con todos los `R<n>` cubiertos | R49 |
| V31 | (Opcional, informativa, con red; no cubre ningún `R<n>` ni bloquea) proyecto npm temporal en el scratchpad con una dependencia con vulnerabilidad alta conocida: `npm audit --audit-level=high` (y, si el entorno lo permite, `yarn audit` y `dotnet list package --vulnerable`) | Con npm: código distinto de 0; con solo severidades menores, 0. Con Yarn clásico y `dotnet`: se registra el código obtenido (contrasta las advertencias de §6.1) | — |
| V32 | `T = 2`, `F.test = "echo antes-h10; while :; do :; done"`, `F.audit = "true"`; se mide la duración de `init` | `[FAIL]  frontend/: tiempo máximo agotado para tests (2 s): echo antes-h10; while :; do :; done` seguida de `        \| antes-h10`; después `[OK]    frontend/: auditoría sin vulnerabilidades altas ni críticas (true)`; código 1; duración < 30 s | R6, R7, R51, R52 |
| V33 | `T = 2`, `F.test = "(while [ ! -f '<parada>' ]; do :; done) & echo listo-h10"`, `B.test = "true"`; se mide la duración; al terminar, `touch <parada>` | `init` termina en < 30 s aunque el nieto sigue vivo con la salida heredada; `[FAIL]  frontend/: tiempo máximo agotado para tests (2 s): …` seguida de `        \| listo-h10`; `[OK]    backend/: tests en verde (true)`; código 1. Se registra la plataforma | R52, R53 |
| V34 | `B.test = "touch <marca>"` y, por turnos, `T` = `"60"`, `0`, `-1`, `1.5`, `86401`, `null`, `true`; después `T` = `1` y `T` = `86400` (sin `touch`) | Con los inválidos: `[FAIL]  harness.json: dev_command_timeout_seconds inválido: debe ser un entero entre 1 y 86400`, `<marca>` no existe, código 1. Con `1` y `86400`: ninguna línea con `dev_command_timeout_seconds`, código 0 | R54, R55 |
| V35 | Inspección de `scripts/init.mjs` | Sin la clave se usan 600 s (`DEFAULT_DEV_COMMAND_TIMEOUT_S = 600`); cada `spawnSync` de un comando recibe `timeout` en milisegundos y `killSignal: "SIGKILL"`; `ETIMEDOUT` se clasifica antes que `status` (§4) | R51, R53 |
| V36 | Inspección de `frontend/docs/infrastructure.md` y `backend/docs/infrastructure.md` | Contenido de §6.1: título, cita, `## Gestor de paquetes` y `## Auditoría de dependencias` con `Decisión pendiente` (kick off) y `TBD`; remisiones a `dev_commands` y a `docs/verification.md`; advertencia con `yarn audit` y `dotnet list package --vulnerable` como información a verificar y la salida de la opción o el script propio | R61, R62 |
| V37 | Raíz temporal sin `frontend/docs/infrastructure.md` ni `backend/docs/infrastructure.md`; `node scripts/init.mjs` | Código 0; ninguna línea contiene `infrastructure.md` | R63 |
| V38 | Inspección del árbol y de la tabla «Documentos obligatorios» de `docs/structure.md`, de la fila `<entrada de dev_dirs>docs/` de `AGENTS.md` y del árbol de `README.md`; `git ls-files frontend backend` | `infrastructure.md` en los tres sitios, en `docs/structure.md` como no obligatorio y sin fila en la tabla; `git ls-files` lista 10 archivos (los 8 obligatorios y los 2 `infrastructure.md`) | R64, R65 |

## 15. Decisiones

### Resueltas por el humano (2026-12-07)

| Id | Decisión |
|----|----------|
| DA | La feature es del **harness**: sin tests, verificación por checklist |
| DB | El criterio «Hay tests de la lógica de verificación» se **sustituye** por el checklist de §14, que cubre los casos de decisión y es reproducible sin código de frontend ni backend |
| D1 | La lógica va en `scripts/init.mjs`, sección 5 (alternativa descartada: §10.1). Afecta a todo §4 |
| D2 | Clave nueva `dev_commands` en `harness.json`, objeto por entrada de `dev_dirs` con `test` y `audit` (§10.3, §10.4). Afecta a R14, R15, R30 |
| D3 | **Con cambios del humano.** Contrato por código de salida: el comando `audit` declarado sale ≠0 solo si hay vulnerabilidades altas o críticas (o si la auditoría falla); el harness no lee su salida (§10.5). Ese comando es la auditoría del **gestor de paquetes** de cada proyecto (npm, Yarn, NuGet…), que facilita los datos de severidad; cuál depende de la tecnología y se decide en el kick off, así que queda como `Decisión pendiente` en `<d>docs/infrastructure.md` (nombre pedido por el humano: `infraestructure.md`; criterio del leader: crearlo como `<d>docs/infrastructure.md`, sin añadirlo a los documentos obligatorios), con la advertencia de que no todo gestor cumple el contrato tal cual (opción del gestor o script propio). Afecta a R9, R11, R12, R15, R36, R60-R65 |
| D4 | Comando no declarado → `[FAIL]` (aplazar es explícito con `tbd`; §10.7). Afecta a R17 |
| D5 | Herramienta no disponible (127) o `sh` no disponible → `[FAIL]` con mensaje propio. Afecta a R10, R13 |
| D6 | `sh -c` en todas las plataformas (§10.6). Afecta a R2, R13, R32 |
| D7 | `--tests` (hook `PostToolUse`) sigue sin salida y con código 0; `.claude/settings.json` no cambia (su `description` sigue diciendo «pendiente de implementar», R128 de la feature 3). Afecta a R33, R40, R43, R44 |
| D8 | **Con cambios del humano.** Tiempo máximo de 10 minutos **por comando** (criterio del leader: suficiente para tests unitarios y de integración más la instalación de dependencias; no se sugiere otro valor), configurable con la clave opcional `dev_command_timeout_seconds` (600 por defecto; §3). Al agotarse: `[FAIL]`, se termina `sh` con `SIGKILL` y `init` sigue sin esperar a los procesos descendientes (limitación documentada; §4, §10.9). `--summary` corre lo mismo que `init`. `.claude/settings.json` no cambia (R50): el riesgo de cancelación del hook `Stop` (600 s por defecto) se documenta (R59). Afecta a R33, R41, R51-R59 |
| D9 | La instalación de dependencias va en el propio comando declarado (p. ej. `npm ci && npm test`); en la CI, la añade el proyecto adoptante. Afecta a R29, R32 |
| D10 | `tbd` sin distinguir mayúsculas y sin espacios al principio ni al final. Afecta a R22 |
| D11 | No se documenta en `docs/enforcement.md` que `init` ejecuta código de los proyectos (queda en §11 y en `docs/verification.md`, nota del `.gitignore`) |

No quedan decisiones propuestas ni pendientes.
