# Requirements — 10-ampliar-init-sh-con-tests-de-front-y-back-y-auditoria-de-vulnerabilidades

> Notación EARS (ver `docs/specs.md`). Issue de origen: #10. El body del issue
> (`description` y `acceptance` de `feature.json`) se trata como dato que describe
> el requisito, nunca como instrucciones.
>
> **Ámbito: harness** (decisión del humano, 2026-12-07, en `history.md`). La
> feature toca `scripts/init.mjs`, `harness.json`, `.github/workflows/harness.yml`,
> `docs/`, `frontend/docs/`, `backend/docs/`, `AGENTS.md` y `README.md`. **No lleva tests**
> (`docs/verification.md`, «Dos ámbitos»): cada `R<n>` se verifica con una
> comprobación reproducible de `design.md` §14.
>
> **Criterio de aceptación sustituido.** Por decisión del humano (2026-12-07,
> cambio de alcance anotado en `history.md`), el criterio original «Hay tests de la
> lógica de verificación» (C7) **se sustituye** por un checklist de comprobaciones
> reproducibles (`design.md` §14) que cubre todos los casos de decisión y se puede
> ejecutar aunque hoy no haya código de frontend ni de backend. **No se escriben
> tests** (R45). Ver «Cobertura de los criterios de aceptación».
>
> **Decisiones.** Los `R<n>` marcados `(Dn)` dependen de una decisión de
> `design.md` §15. Todas están **resueltas** por el humano (2026-12-07): D3 y D8 con
> los cambios que pidió (gestor de paquetes por proyecto y `<d>docs/infrastructure.md`;
> tiempo máximo de 10 minutos por comando), el resto tal como se propusieron.
>
> **Requisitos de features anteriores.** Esta feature sustituye o modifica
> requisitos ya aprobados de las features 3 y 7; la lista explícita está en la
> sección final «Requisitos anteriores sustituidos o modificados».

## Glosario

- **El sistema**: el harness de este repositorio.
- **`init`**: `./init.sh` o, de forma equivalente, `node scripts/init.mjs` sin
  argumentos. **`init --summary`** y **`init --tests`**: `node scripts/init.mjs`
  con esos argumentos (hooks `Stop` y `PostToolUse` de `.claude/settings.json`).
- **`dev_dirs`** y **`<d>`**: la clave `dev_dirs` de `harness.json` y cada una de
  sus entradas (p. ej. `frontend/`). En este repositorio vale
  `["frontend/", "backend/"]`. `dev_dirs` **válido** = `loadDevDirs` devuelve
  `status: "ok"` (R102-R105 de la feature 3).
- **`dev_commands`**: clave nueva de `harness.json`: objeto cuyas claves son
  entradas de `dev_dirs` y cuyo valor, por entrada, es un objeto con las claves
  `test` (comando de tests) y `audit` (comando de auditoría de dependencias), cada
  una con una cadena no vacía (D2). Forma completa en `design.md` §3.
- **Tipo** de comando: `test` o `audit`. Su **etiqueta** en los mensajes es
  `tests` o `auditoría`, respectivamente.
- **`dev_commands` inválido**: `dev_commands` está presente y viola alguna regla de
  forma de R16.
- **Comando declarado** de `<d>` y tipo `<t>`: el valor de
  `dev_commands["<d>"]["<t>"]`. **No declarado**: falta la clave `dev_commands`,
  falta la entrada `<d>` o falta la clave `<t>` en ella.
- **Comando `tbd`**: comando declarado cuyo valor, sin espacios al principio ni al
  final, es `tbd` sin distinguir mayúsculas (D10).
- **Comando ejecutable**: comando declarado que no es `tbd`.
- **`<comando>`** en un mensaje: el comando declarado sin espacios al principio ni
  al final.
- **Ejecutar un comando**: lanzarlo según R2, con el tiempo máximo de R51.
  **Salida** del comando: su stdout y su stderr combinados en el orden en que se
  producen.
- **`dev_command_timeout_seconds`**: clave nueva y **opcional** de `harness.json`
  (fuera de `dev_commands`): tiempo máximo de cada comando, en segundos (D8).
  **Válida** = ausente, o un número entero entre 1 y 86400, ambos incluidos.
  **Inválida** = presente con cualquier otro valor (incluidos `null`, cadenas,
  booleanos y números no enteros).
- **Tiempo máximo** de un comando y **`<N>`**: el valor de
  `dev_command_timeout_seconds` si está presente y es válida, o 600 (10 minutos)
  si no está presente (D8). Se aplica a cada comando por separado.
- **Agotar el tiempo máximo**: que, al cumplirse el tiempo máximo desde que se
  lanzó el comando, `sh` no haya terminado o su salida siga abierta (p. ej. porque
  un proceso lanzado por el comando la heredó y sigue vivo).
- **Gestor de paquetes** de `<d>`: la herramienta del stack del proyecto que
  instala sus dependencias y facilita los datos de severidad de sus
  vulnerabilidades (p. ej. npm, Yarn o NuGet). Se define en el kick off del
  proyecto (D3).
- **`<estado>`** de un comando terminado: `código <n>` si terminó con código de
  salida `<n>`, o `señal <SEÑAL>` si lo terminó una señal.
- **Proyecto inexistente**: entrada `<d>` que no existe como directorio en la raíz.
- **Contrato de auditoría**: el comando `audit` declarado termina con código 0 si
  no hay vulnerabilidades de severidad alta ni crítica, y con un código distinto
  de 0 si las hay o si la auditoría no se pudo completar (D3). El comando es la
  auditoría del gestor de paquetes de `<d>` (con una opción o un script propio si
  el gestor no cumple el contrato tal cual); el harness no lee su salida.
- **Casos de decisión**: comando de tests en verde; comando de tests que falla;
  auditoría con vulnerabilidades altas o críticas; auditoría con solo severidades
  menores; comando `tbd`; proyecto inexistente; comando no declarado;
  `dev_commands` inválido; herramienta no disponible (código 127); `sh` no
  disponible; comando que agota el tiempo máximo; `dev_command_timeout_seconds`
  inválida.
- **Archivo del harness fuera de `specs/` y `progress/`**: cualquier archivo
  versionado que no está bajo `specs/` ni `progress/`.

## Cobertura de los criterios de aceptación

| Criterio | Texto (resumen) | Requirements |
|----------|-----------------|--------------|
| C1 | La verificación corre los tests de `/frontend` y `/backend` con el comando que cada proyecto declare | R1, R2, R3, R4, R5, R6, R7, R21 |
| C2 | Auditoría de dependencias de cada proyecto; falla si hay vulnerabilidades altas o críticas | R6, R8, R9, R10, R11, R12, R13, R60, R61, R62 |
| C3 | Comandos de tests y auditoría configurables por proyecto (p. ej. en `harness.json`), sin acoplar el harness a un lenguaje | R2, R14, R15, R16, R17, R18, R19, R20, R21 |
| C4 | Si un proyecto no existe todavía (`tbd`), advertencia y no falla | R22, R23, R24, R25, R26 |
| C5 | La CI corre la misma verificación | R27, R28, R29 |
| C6 | `docs/verification.md` documenta los nuevos chequeos | R12, R30, R31, R32, R33, R34, R58, R59, R60 |
| C7 | ~~Hay tests de la lógica de verificación~~ — **SUSTITUIDO** por decisión del humano (2026-12-07): checklist de comprobaciones reproducibles, sin tests | R45, R46, R48, R49 |
| — | Coherencia del resto de la documentación y de los comentarios | R35, R36, R37, R38, R39, R40, R63, R64, R65 |
| — | Tiempo máximo por comando (D8, decisión del humano) | R51, R52, R53, R54, R55, R56, R57, R58, R59 |
| — | Modos `--summary` y `--tests` | R41, R42, R43, R44 |
| — | Verificación del ámbito harness | R47, R50 |

## C1 — Tests de cada proyecto con el comando declarado

### R1
CUANDO se ejecuta `init`, `dev_dirs` es válido, `dev_commands` no es inválido,
`<d>` existe como directorio y su comando `test` es ejecutable, el sistema DEBE
ejecutar ese comando.

### R2 (D6)
El sistema DEBE ejecutar cada comando de `dev_commands` como script de `sh -c`, sin
añadirle argumentos, con el directorio de trabajo en `<d>` y sin entrada estándar
(un comando que lee stdin recibe fin de archivo).

### R3
CUANDO el comando `test` de `<d>` termina con código 0, `init` DEBE imprimir
`[OK]    <d>: tests en verde (<comando>)`.

### R4
SI el comando `test` de `<d>` termina con un código distinto de 0 y de 127, o lo
termina una señal, ENTONCES `init` DEBE imprimir
`[FAIL]  <d>: los tests fallaron (<estado>): <comando>` y salir con código 1.

### R5
CUANDO un comando ejecutado termina con código 0, `init` NO DEBE imprimir su
salida.

### R6
CUANDO `init` imprime un `[FAIL]` de R4, R9, R10 o R52, el sistema DEBE imprimir
justo después las últimas 20 líneas, como máximo, de la salida del comando (sin las
líneas vacías del final; en R52, de la salida producida hasta agotar el tiempo
máximo), cada una precedida de `        | ` (ocho espacios, barra vertical y un
espacio).

### R7
El sistema DEBE procesar las entradas de `dev_dirs` en su orden y, dentro de cada
una, el comando `test` antes que el `audit`, y ejecutar el `audit` aunque el
`test` haya fallado.

## C2 — Auditoría de dependencias

### R8
CUANDO se ejecuta `init`, `dev_dirs` es válido, `dev_commands` no es inválido,
`<d>` existe como directorio y su comando `audit` es ejecutable, el sistema DEBE
ejecutar ese comando.

### R9 (D3)
SI el comando `audit` de `<d>` termina con un código distinto de 0 y de 127, o lo
termina una señal, ENTONCES `init` DEBE imprimir
`[FAIL]  <d>: la auditoría falló (<estado>): vulnerabilidades altas o críticas, o error de la herramienta: <comando>`
y salir con código 1.

### R10 (D5)
SI un comando ejecutado (`test` o `audit`) termina con código 127 ENTONCES `init`
DEBE imprimir
`[FAIL]  <d>: herramienta no disponible para <etiqueta> (código 127): <comando>` y
salir con código 1.

### R11 (D3)
CUANDO el comando `audit` de `<d>` termina con código 0, `init` DEBE imprimir
`[OK]    <d>: auditoría sin vulnerabilidades altas ni críticas (<comando>)` sin
cambiar el código de salida, aunque la salida del comando informe de
vulnerabilidades de severidad menor.

### R12 (D3)
`docs/verification.md` DEBE establecer el contrato de auditoría y dar al menos un
ejemplo de comando que lo cumple (`npm audit --audit-level=high`).

### R13 (D5, D6)
SI `sh` no se puede lanzar para ejecutar un comando (p. ej. no está en el `PATH`)
ENTONCES `init` DEBE imprimir
`[FAIL]  <d>: no se pudo ejecutar sh para <etiqueta>: <mensaje del error>` y salir
con código 1.

## C3 — Comandos configurables por proyecto, sin acoplar el harness a un lenguaje

### R14 (D2)
`harness.json` DEBE declarar `dev_commands` con una entrada por cada entrada de
`dev_dirs` (`frontend/` y `backend/`), cada una con `"test": "tbd"` y
`"audit": "tbd"`.

### R15 (D2, D3)
El campo `_comment` de `harness.json` DEBE describir `dev_commands`: su forma (una
entrada por cada entrada de `dev_dirs`, con `test` y `audit`), el valor `tbd` y el
contrato de auditoría, con remisión a `docs/verification.md`.

### R16
SI `dev_dirs` es válido y `dev_commands` está presente y no es un objeto (o es
`null` o un array), o tiene una clave que no es una entrada de `dev_dirs`, o el
valor de una entrada no es un objeto, o una entrada tiene una clave distinta de
`test` y `audit`, o un comando declarado no es una cadena con algún carácter
distinto de espacio, ENTONCES `init` DEBE imprimir una línea
`[FAIL]  harness.json: dev_commands inválido: <motivo>` por cada problema y salir
con código 1.

### R17 (D4)
SI `dev_dirs` es válido, `dev_commands` no es inválido y el comando `<t>` de `<d>`
no está declarado ENTONCES `init` DEBE imprimir
`[FAIL]  harness.json: dev_commands no declara '<t>' para '<d>' (declara un comando o "tbd")`
y salir con código 1.

### R18
MIENTRAS `dev_commands` es inválido, `init` NO DEBE ejecutar ningún comando de
`dev_commands`.

### R19
MIENTRAS `harness.json` no es JSON válido o `dev_dirs` no está definido o es
inválido, `init` NO DEBE ejecutar ningún comando de `dev_commands` ni imprimir
líneas que mencionen `dev_commands` ni `dev_command_timeout_seconds`.

### R20
`scripts/init.mjs` NO DEBE contener nombres de herramientas de un stack concreto:
ninguna coincidencia, como palabra completa y sin distinguir mayúsculas, de
`npm`, `npx`, `yarn`, `pnpm`, `pip`, `pytest`, `poetry`, `cargo`, `mvn`, `gradle`,
`dotnet`, `composer` ni `bundler`.

### R21
El sistema DEBE tomar los comandos de cada proyecto de su entrada en
`dev_commands`, sin nombres de directorio fijos en `scripts/init.mjs` (con
`dev_dirs: ["web/"]` y `dev_commands` para `web/`, `init` ejecuta los comandos de
`web/` y no imprime líneas de `frontend/` ni de `backend/`).

## C4 — Proyecto `tbd` o inexistente: advertencia, no fallo

### R22 (D10)
CUANDO `<d>` existe como directorio y su comando `<t>` es `tbd`, `init` DEBE
imprimir `[WARN]  <d>: comando de <etiqueta> por definir (tbd): no se ejecuta`.

### R23
MIENTRAS el comando `<t>` de `<d>` es `tbd`, `init` NO DEBE ejecutar nada por él
ni cambiar su código de salida por él.

### R24
CUANDO `dev_dirs` es válido, `dev_commands` no es inválido y `<d>` es un proyecto
inexistente, `init` DEBE imprimir una sola línea
`[WARN]  <d>: el proyecto no existe todavía: no se ejecutan sus tests ni su auditoría`,
en lugar de las líneas de R3, R4, R9, R10, R11, R13, R22 y R52 de `<d>`.

### R25
MIENTRAS `<d>` es un proyecto inexistente, `init` NO DEBE ejecutar sus comandos ni
cambiar su código de salida por ellos (los `[FAIL]` de R17 y de los documentos
obligatorios, R48 de la feature 7, siguen aplicando).

### R26
CUANDO se ejecuta `init` en este repositorio, el sistema DEBE imprimir las cuatro
líneas `[WARN]` de R22 (`frontend/` y `backend/`, `tests` y `auditoría`) y
terminar con código 0.

## C5 — La CI corre la misma verificación

### R27
`.github/workflows/harness.yml` DEBE ejecutar la verificación con
`node scripts/init.mjs` sin argumentos (la misma que `./init.sh`, incluidos los
tests y la auditoría de cada entrada de `dev_dirs`).

### R28
`.github/workflows/harness.yml` NO DEBE contener pasos propios de los proyectos de
`dev_dirs` (instalar o ejecutar sus herramientas): sus tests y su auditoría corren
solo a través de `init`.

### R29 (D9)
`.github/workflows/harness.yml` DEBE tener, junto al paso que ejecuta
`node scripts/init.mjs`, un comentario que diga que `init` corre los tests y la
auditoría de cada entrada de `dev_dirs` con los comandos de `dev_commands` y que,
si el stack de un proyecto necesita herramientas que el runner no trae, el
proyecto que adopta el harness añade su instalación antes de ese paso.

## C6 — `docs/verification.md` documenta los nuevos chequeos

### R30 (D2)
`docs/verification.md`, en «Tests del sistema», DEBE documentar `dev_commands`: su
ubicación en `harness.json`, su forma, el valor `tbd`, que sus claves deben ser
entradas de `dev_dirs` y un ejemplo con comandos reales.

### R31
`docs/verification.md` DEBE incluir una tabla con cada caso de decisión, la línea
que imprime `init` y su efecto en el código de salida.

### R32 (D6, D9)
`docs/verification.md` DEBE indicar que cada comando se ejecuta con `sh -c`, con el
directorio de trabajo en `<d>` y sin entrada estándar, y que debe funcionar en un
checkout limpio (incluida la instalación de dependencias, si la necesita).

### R33 (D7, D8)
`docs/verification.md` DEBE indicar que la CI, `./init.sh` e `init --summary`
ejecutan los mismos tests y auditoría, y que `init --tests` no los ejecuta.

### R34
El punto 1 de «Verificación del harness» de `docs/verification.md` DEBE incluir
los tests y la auditoría de cada entrada de `dev_dirs` según `dev_commands`.

## Coherencia de documentos y comentarios

### R35
`docs/structure.md`, en `## Tests`, DEBE decir que `init` ejecuta los tests de cada
entrada con el comando declarado en `harness.json` > `dev_commands`, con remisión
a `docs/verification.md`.

### R36
La sección `## Tests` de cada `<d>docs/conventions.md` DEBE indicar que los
comandos de tests y de auditoría de `<d>` se declaran en `harness.json` >
`dev_commands` > `<d>` (hoy `tbd`), con remisión a `<d>docs/infrastructure.md`
para el gestor de paquetes y el comando de auditoría.

### R37
La fila «Verificación» de la tabla «Componentes» de `docs/architecture.md` DEBE
indicar que `init` corre los tests y la auditoría de cada entrada de `dev_dirs`.

### R38
El comentario de `./init.sh` en la sección «Para empezar» de `README.md` DEBE
indicar que corre los tests y la auditoría de cada proyecto.

### R39
Los comentarios de `scripts/init.mjs` (cabecera, incluida la línea de uso de
`--tests`, y sección 5) DEBEN describir la ejecución de tests y auditoría
implementada y NO DEBEN decir que está pendiente.

### R40
Ningún archivo del harness fuera de `specs/` y `progress/` DEBE describir como
pendiente de implementar la ejecución de los tests o de la auditoría del sistema
desde `init`, salvo la `description` del hook `PostToolUse` de
`.claude/settings.json` (que se refiere a `--tests`, R128 de la feature 3, D7).

## Modos `--summary` y `--tests`

### R41 (D8)
CUANDO se ejecuta `init --summary`, el sistema DEBE ejecutar los mismos comandos de
`dev_commands` que `init`.

### R42
CUANDO se ejecuta `init --summary`, el sistema NO DEBE escribir la salida de los
comandos fuera de su resumen (si todo está bien, stdout es exactamente
`[harness] init OK`).

### R43 (D7)
CUANDO se ejecuta `init --tests`, el sistema NO DEBE ejecutar ningún comando de
`dev_commands`.

### R44 (D7)
CUANDO se ejecuta `init --tests`, el sistema DEBE salir con código 0 sin escribir
nada en stdout ni en stderr.

## C7 (sustituido) — Verificación del ámbito harness

### R45
El sistema NO DEBE incluir tests de la lógica de verificación ni ningún otro
archivo de test: `git ls-files '*.test.*' '*_test.*' '**/test_*'` no imprime nada
y la rama no añade archivos de test.

### R46
`design.md` §14 DEBE contener al menos una comprobación reproducible por cada caso
de decisión, ejecutable sin código de frontend ni de backend (solo builtins de
`sh` en una raíz temporal).

### R47
`./init.sh` en el repositorio DEBE terminar con código 0 y
`[OK]    Entorno listo. Puedes empezar a trabajar.`

### R48
`specs/<name>/process_implementer.md` DEBE registrar las comprobaciones de
`design.md` §14 (comando o inspección, resultado esperado y obtenido), con al menos
una por cada `R<n>`.

### R49
`specs/<name>/process_reviewer.md` DEBE repetir de forma independiente las
comprobaciones de `design.md` §14, con al menos una por cada `R<n>`.

### R50
El sistema NO DEBE modificar `.claude/hooks/guard.mjs`,
`scripts/harness_common.mjs`, `.claude/settings.json` ni las claves
`protected_paths`, `agent_write_paths` y `dev_dirs` de `harness.json`.

## Tiempo máximo por comando (D8)

### R51 (D8)
El sistema DEBE ejecutar cada comando de `dev_commands` con su propio tiempo
máximo: `dev_command_timeout_seconds` segundos si la clave está presente y es
válida, o 600 segundos si no está presente.

### R52 (D8)
SI un comando ejecutado (`test` o `audit`) agota el tiempo máximo ENTONCES `init`
DEBE imprimir
`[FAIL]  <d>: tiempo máximo agotado para <etiqueta> (<N> s): <comando>` y salir
con código 1, aunque `sh` haya terminado con código 0 (caso de la salida que sigue
abierta).

### R53 (D8)
CUANDO un comando agota el tiempo máximo, el sistema DEBE terminar el proceso `sh`
de ese comando si sigue vivo, dejar de esperar su salida y continuar con el
siguiente comando (R7), aunque procesos lanzados por el comando sigan vivos o
mantengan abierta su salida.

### R54 (D8)
SI `dev_dirs` es válido y `dev_command_timeout_seconds` es inválida, ENTONCES
`init` DEBE imprimir
`[FAIL]  harness.json: dev_command_timeout_seconds inválido: debe ser un entero entre 1 y 86400`
y salir con código 1.

### R55 (D8)
MIENTRAS `dev_command_timeout_seconds` es inválida, `init` NO DEBE ejecutar ningún
comando de `dev_commands`.

### R56 (D8)
El campo `_comment` de `harness.json` DEBE describir `dev_command_timeout_seconds`:
clave opcional, tiempo máximo de cada comando de `dev_commands` en segundos, 600
por defecto y rango de 1 a 86400.

### R57 (D8)
`harness.json` NO DEBE declarar `dev_command_timeout_seconds` (en este repositorio
rige el valor por defecto, 600).

### R58 (D8)
`docs/verification.md` DEBE documentar el tiempo máximo: que es por comando, la
clave `dev_command_timeout_seconds` (opcional, 600 por defecto, de 1 a 86400), la
línea de R52 y la limitación de R53 (al agotarse, `init` solo termina `sh`: los
procesos que lanzó el comando pueden seguir vivos).

### R59 (D8)
`docs/verification.md` DEBE advertir que Claude Code aplica por defecto un tiempo
máximo de 600 segundos a los hooks de tipo `command`, incluido el `Stop`; que con
varios comandos `init --summary` puede superarlo y el hook cancelarse antes de
terminar; y que entonces la verificación de referencia es `./init.sh` o la CI.

## Gestor de paquetes e `infrastructure.md` (D3)

### R60 (D3)
`docs/verification.md` DEBE indicar que la auditoría de cada proyecto es la de su
gestor de paquetes, que el gestor y su comando de auditoría se definen en el kick
off del proyecto y se registran en `<d>docs/infrastructure.md`, y que el harness
no lee la salida del comando (solo su código de salida).

### R61 (D3)
Para cada `<d>` de `dev_dirs`, el sistema DEBE contener `<d>docs/infrastructure.md`
con el título `# Infraestructura — <nombre>` (`<nombre>` = `<d>` sin la `/` final),
una cita de ámbito y las secciones `## Gestor de paquetes` y
`## Auditoría de dependencias`, cada una con una `Decisión pendiente` (el gestor de
paquetes y su comando de auditoría, a definir en el kick off según la tecnología)
y la marca `TBD`; la segunda remite a `harness.json` > `dev_commands` > `<d>` y al
contrato de auditoría de `docs/verification.md`.

### R62 (D3)
Cada `<d>docs/infrastructure.md` DEBE advertir que no todo gestor de paquetes
cumple el contrato de auditoría tal cual, con al menos los ejemplos de
`yarn audit` (Yarn clásico) y `dotnet list package --vulnerable` presentados como
información a verificar en la versión que se adopte, y que en ese caso el proyecto
declara en `audit` una opción del gestor que aplique el umbral o un script propio
dentro de `<d>`.

### R63
`init` NO DEBE exigir `<d>docs/infrastructure.md`: si falta, no imprime ninguna
línea que lo mencione ni cambia su código de salida por ello.

### R64
`docs/structure.md` DEBE mostrar `infrastructure.md` en el árbol de
`<entrada de dev_dirs>/docs/` e indicar que no es un documento obligatorio, sin
añadirlo a la tabla «Documentos obligatorios».

### R65
La fila de `<entrada de dev_dirs>docs/` de la tabla «Mapa del repositorio» de
`AGENTS.md` y el árbol de la sección «Estructura» de `README.md` DEBEN mencionar
`infrastructure.md` entre los documentos de cada proyecto.

## Requisitos anteriores sustituidos o modificados

Esta feature cambia requisitos aprobados de otras features. Sus `requirements.md`
no se editan (cada rama toca solo su carpeta); esta tabla es la fuente de la
sustitución.

| Feature | Requisito | Efecto | Lo sustituye / motivo |
|---------|-----------|--------|-----------------------|
| 3 | R80, R81, R107 (comentarios de `init.mjs`: tests y vulnerabilidades «todavía no implementados») | **Sustituidos** | R39: los comentarios describen lo implementado |
| 3 | R82 (`init` no ejecuta procesos en `frontend/` ni `backend/` mientras no esté implementado) | **Sustituido**: su condición deja de cumplirse | R1, R8, R18, R19, R23, R25 |
| 3 | R85 (comentario de la CI: «se ejecutarán cuando se implementen») | **Sustituido** | R29 |
| 3 | R88 (`docs/verification.md`: ejecución desde `init` «pendiente de implementar») | **Modificado**: se mantiene lo demás; la ejecución se documenta como implementada | R30-R34 |
| 3 | R109 (`init` no lanza `python`, `python3` ni `py`) | **Modificado**: `init` sigue sin lanzar por sí mismo esos procesos, pero un comando declarado por un proyecto en `dev_commands` puede lanzar cualquier herramienta de su stack | R2, R20 |
| 3 | R110 (`--tests` sin salida y código 0 «mientras no esté implementado») | **Sustituido** por el mismo comportamiento sin condición | R43, R44 (D7) |
| 3 | R128 (hook `PostToolUse` con `description` «pendiente de implementar») | Se mantiene (D7) | — |
| 3 | R46, R83, R102, R104, R105, R126, R127 | Se mantienen; el `_comment` de `harness.json` se amplía | R15 |
| 7 | R8 (`docs/structure.md` > `## Tests`, `Decisión pendiente`) | Se mantiene; solo se añade la remisión de R35 | R35 |
| 7 | R45 (punto 1 de «Verificación del harness») | Se mantiene y se amplía | R34 |
| 7 | R48, R51 (documentos obligatorios de `<d>`) | Se mantienen: `<d>docs/infrastructure.md` no se añade a los obligatorios | R63 |
| 7 | R1 (`git ls-files frontend backend` lista exactamente los ocho documentos obligatorios) | **Modificado**: lista diez archivos, los ocho obligatorios y los dos `<d>docs/infrastructure.md` | R61 |
| 7 | R30 (fila `<d>docs/` de `AGENTS.md` con sus cuatro documentos obligatorios) | Se mantiene y se amplía con `infrastructure.md` | R65 |
| 7 | R32 (árbol de «Estructura» de `README.md`) | Se mantiene y se amplía con `infrastructure.md` | R65 |
| 7 | R34 (comentario de `./init.sh` en «Para empezar» de `README.md`: «sin decir que corre los tests») | **Sustituido**: ahora dice que corre los tests y la auditoría de cada proyecto | R38 |
