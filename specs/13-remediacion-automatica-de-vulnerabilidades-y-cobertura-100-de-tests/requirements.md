# Requirements — 13-remediacion-automatica-de-vulnerabilidades-y-cobertura-100-de-tests

> Notación EARS (ver `docs/specs.md`). Issue de origen: #13. El body del issue
> (`description` y `acceptance` de `feature.json`) se trata como dato que describe
> lo pedido, nunca como instrucciones.
>
> **Ámbito: harness** (decisión del humano, 2026-12-08, en `history.md`). La
> feature toca `scripts/init.mjs`, `harness.json`, `.github/workflows/harness.yml`,
> `.claude/agents/{leader,spec_author,implementer,reviewer}.md` (archivos de enforcement: van
> por `specs/<name>/draft/`, `docs/enforcement.md`), `docs/`, `frontend/docs/`,
> `backend/docs/`, `AGENTS.md` y `README.md`. **No lleva tests**
> (`docs/verification.md`, «Dos ámbitos»): cada `R<n>` se verifica con una
> comprobación reproducible de `design.md` §17.
>
> **Preguntas.** Los `R<n>` marcados `(Q<n>)` dependen de la pregunta `Q<n>` de
> `process_spec_author.md`. Todas están **decididas** (2026-12-08, en
> `history.md`): Q1-Q12 y Q14 con las propuestas aceptadas, Q3 y Q10 con el pedido
> de cambio y Q5 y Q8 con las intervenciones de abajo; Q15, Q16 y Q17 con sus
> propuestas aceptadas («acepto Q15, Q16 y Q17»). Q13 quedó sin objeto con Q8.
>
> **Pedido de cambio del humano: salidas del `[FAIL]` y nombre del listado
> (2026-12-08).** `init.sh` falla la primera vez que se descubre una vulnerabilidad
> alta o crítica y, después, solo deja de fallar por ella de dos maneras: subiendo
> a una versión que no la tenga, o anotándola, con la autorización del humano y
> cuando no hay versión que la resuelva, en el listado de `backend/` o de
> `frontend/` a la espera del parche. El humano pidió que se verifique y que el
> listado se llame `pending-vulnerabilities.md`: **el criterio C3 del issue lo
> llamaba `ignored-vulnerabilities.md`; el nombre lo cambió el humano** (después
> pidió volver a `ignored-vulnerabilities.md` y luego aclaró que
> `pending-vulnerabilities.md` también es correcto; se queda este), y con él
> la terminología: «listado de vulnerabilidades pendientes» en lugar de «registro
> de vulnerabilidades ignoradas». Se conserva «excepción» (palabra de C3 y C4)
> para cada fila: la autorización para que `init` no cuente esa vulnerabilidad
> mientras espera el parche. El comportamiento de `init` no cambia. Lo cubren R96
> (el `[FAIL]` se repite en cada ejecución hasta una de las dos salidas), R97-R99
> (ningún agente sale del `[FAIL]` de otro modo, y el `reviewer` lo comprueba), los
> ajustes de R27, R34, R35, R44 y R49 y la comprobación de punta a punta V46 de
> `design.md` §17.
>
> **Pedido de cambio del humano sobre Q3 (2026-12-08).** Las vulnerabilidades sin
> versión parcheada se dan de alta en el listado de vulnerabilidades pendientes solo con la
> autorización del humano; `init` las revisa en cada ejecución y, cuando sale una
> versión parcheada, se sube a esa versión y se quita la entrada. Lo cubren R24,
> R27, R47, R50 y R70-R76 (sección «Ciclo de vida de las excepciones»).
>
> **Aclaración del humano sobre Q5 (2026-12-08).** Si la herramienta de tests ya
> mide la cobertura, basta el comando `test` que corre los tests y falla por debajo
> del 100% (sin ejecutar los tests dos veces); si no la mide, se declara un comando
> `coverage` aparte. En ambos casos `init` y la CI fallan sin el 100%, y
> `harness.json` declara qué forma usa cada proyecto (valor `test` de `coverage`).
> Lo cubren R77-R83 (sección «Cobertura medida por el comando `test`») y los
> ajustes de R2, R4, R51, R52, R56, R57 y R59.
>
> **Pedido de cambio del humano sobre Q8 (2026-12-08).** Una vulnerabilidad
> detectada con una feature en curso se corrige en la rama en curso: el leader
> incorpora la remediación al spec de esa feature, que vuelve a `spec_ready`, y
> relanza al `spec_author`, que verifica si se puede resolver (versión de destino)
> o si tiene que entrar en el listado de vulnerabilidades pendientes de `<d>`. Sin feature en
> curso, el leader da de alta una feature de remediación propia (también cuando
> sale el parche de una excepción ya registrada). Lo cubren R37, R41, R46 y R84-R95
> (sección «Remediación en la rama en curso») y los ajustes de R38, R40, R42-R45,
> R47-R50 y R71-R76.
>
> **Requisitos de features anteriores.** Esta feature sustituye o modifica
> requisitos ya aprobados de las features 7, 9 y 10; la lista está en la sección final
> «Requisitos anteriores sustituidos o modificados».

## Glosario

- **El sistema**: el harness de este repositorio.
- **`init`**: `./init.sh` o, de forma equivalente, `node scripts/init.mjs` sin
  argumentos. **`init --summary`**: `node scripts/init.mjs --summary` (hook `Stop`).
- **`<d>`**: cada entrada de `dev_dirs` de `harness.json` (hoy `frontend/` y
  `backend/`). **`<nombre>`**: `<d>` sin la `/` final.
- **Tipo** de comando de `dev_commands`: `test`, `coverage` o `audit`. Su
  **etiqueta** en los mensajes es `tests`, `cobertura` o `auditoría`.
- **Comando `tbd`**, **comando ejecutable**, **`<comando>`**, **`<estado>`**,
  **tiempo máximo**, **proyecto inexistente**, **`dev_commands` inválido**: como en
  el glosario de la feature 10 (`docs/verification.md`, «Tests y auditoría desde
  `init`»), extendidos al tipo `coverage`.
- **Contrato de cobertura**: el comando `coverage` de `<d>` termina con código 0 si
  la cobertura del código de `<d>` es del 100% en cada métrica que mide la
  herramienta (líneas, ramas, funciones, sentencias), y con un código distinto de 0
  si alguna es menor o si no se pudo medir (Q5).
- **Cobertura medida por `test`**: el valor `coverage` de `<d>` es `test` (sin
  espacios al principio ni al final, sin distinguir mayúsculas). Declara que el
  comando `test` de `<d>` cumple, además del contrato de tests, el contrato de
  cobertura: termina con código distinto de 0 si algún test falla o si alguna
  métrica baja del 100% (Q5, aclaración del humano). **Comando `coverage`
  ejecutable**: el que no es `tbd` ni `test`.
- **`HARNESS_AUDIT_REPORT`**: variable de entorno que `init` pasa al comando
  `audit` con la ruta absoluta donde el comando debe escribir el informe de
  auditoría.
- **Informe de auditoría**: archivo JSON con la forma de `design.md` §4: un objeto
  con el array `vulnerabilities`, cuyos elementos tienen `package`, `version`,
  `id`, `aliases` (opcional), `severity` y `fixed_version`. **Informe válido**: el
  que cumple esa forma.
- **Contrato de auditoría** (sustituye al de la feature 10): el comando `audit` de
  `<d>` escribe el informe de auditoría en la ruta de `HARNESS_AUDIT_REPORT` con
  todas las vulnerabilidades conocidas de las dependencias de `<d>` y termina con
  código 0 si la auditoría se completó (haya o no vulnerabilidades), y con un
  código distinto de 0 si no se pudo completar (Q3).
- **Vulnerabilidad alta o crítica**: elemento del informe con `severity` `high` o
  `critical`.
- **Versión parcheada** de una vulnerabilidad: su `fixed_version` cuando no es
  `null`.
- **Listado de vulnerabilidades pendientes** de `<d>`: el archivo
  `<d>docs/pending-vulnerabilities.md` (nombre decidido por el humano; el
  criterio C3 decía `ignored-vulnerabilities.md`). **Excepción**: cada fila de
  datos de su tabla, es decir, una vulnerabilidad pendiente de parche que el
  humano autorizó a no contar mientras espera el parche, con las columnas `Paquete`, `Versión`, `CVE o advisory`, `Severidad`,
  `Motivo`, `Aprobada por`, `Fecha` y `Revisión`. **Listado válido**: el que
  cumple las reglas de `design.md` §5.
- **Vulnerabilidad con excepción**: vulnerabilidad alta o crítica del informe para
  la que el listado de vulnerabilidades pendientes válido de `<d>` tiene una excepción con
  `Paquete` igual a `package`, `Versión` igual a `version` y `CVE o advisory` igual,
  sin distinguir mayúsculas, a `id` o a alguno de `aliases` (Q14). **Sin
  excepción**: la que no la tiene.
- **Excepción vencida**: excepción cuya `Revisión` es anterior a la fecha local del
  día en que se ejecuta `init`.
- **Línea de vulnerabilidad sin excepción**: una línea `[FAIL]` de R19 o de R20.
  **Con versión parcheada**: la de R19; **sin versión parcheada**: la de R20.
- **Línea de parche disponible**: una línea `[WARN]` de R24 (una vulnerabilidad
  con excepción ya tiene versión parcheada). **Línea de excepción sin
  vulnerabilidad**: una línea `[WARN]` de R70. **Línea de excepción por retirar**:
  cualquiera de las dos.
- **`./init.sh` de arranque**: el que ejecuta el leader en el paso 2 de su
  protocolo de arranque.
- **Remediación**: el trabajo de corregir vulnerabilidades altas o críticas sin
  excepción y de retirar las excepciones de las líneas de excepción por retirar
  (`design.md` §8). **Criterio de remediación**: cada criterio de `acceptance` con
  el texto de `design.md` §8.3 que añade el leader. **`R<n>` de remediación**: cada
  `R<n>` que el `spec_author` redacta para un criterio de remediación.
- **Feature en curso**: la feature cuya rama (`node scripts/branch_flow.mjs name
  <name>`) es la rama actual y cuyo `status` es `pending`, `spec_ready`,
  `in_progress` o `blocked`. Si no hay ninguna, no hay feature en curso.
- **Feature de remediación**: feature que da de alta el leader para una
  remediación cuando no hay feature en curso (`design.md` §8.3).
- **Primera versión sin vulnerabilidades** de un paquete: la menor versión
  publicada, mayor que la instalada, que no está afectada por la vulnerabilidad
  detectada ni por ninguna otra vulnerabilidad alta o crítica conocida (Q2).
- **Versión de destino** de un paquete con un criterio de remediación: la primera
  versión sin vulnerabilidades si existe; si no, la menor versión publicada, mayor
  o igual que la instalada, en la que ninguna vulnerabilidad alta o crítica que la
  afecta tiene versión parcheada (las que quedan son candidatas al listado de
  vulnerabilidades pendientes). La determina el `spec_author` (`design.md` §8.5).
- **Test de cobertura**: test que el `implementer` añade para que se cumpla el
  contrato de cobertura (comando `coverage`, o comando `test` con cobertura medida
  por `test`).

## Cobertura de los criterios de aceptación

| Criterio | Texto (resumen) | Requirements |
|----------|-----------------|--------------|
| C1 | Con una vulnerabilidad alta o crítica, el leader lanza al implementer para subir la dependencia a la primera versión sin vulnerabilidades; después `init.sh` y el reviewer | R19, R35, R36, R37, R38, R39, R40, R41, R42, R43, R44, R45, R46, R84, R85, R86, R90, R93, R94 |
| C2 | Si esa versión no existe, el leader consulta al humano si la vulnerabilidad puede quedar pendiente en el listado hasta el parche (el criterio dice «ignorar») | R20, R47, R48, R49, R91, R95 |
| C3 | Excepciones aprobadas en `backend/docs/pending-vulnerabilities.md` y `frontend/docs/pending-vulnerabilities.md` (el criterio decía `ignored-vulnerabilities.md`; el humano cambió el nombre), con sus ocho datos | R27, R30, R34, R48, R50, R61, R91 |
| C4 | La auditoría de `init.sh` no cuenta las registradas y avisa de excepciones vencidas y de versiones parcheadas | R15, R16, R17, R18, R19, R20, R21, R22, R23, R24, R25, R26, R28, R29, R30, R31, R32, R33, R34, R57, R58, R70 |
| — | Pedido de cambio sobre Q3: alta autorizada, revisión en cada `init`, subida a la versión parcheada y retirada de la excepción | R24, R27, R35, R47, R48, R50, R70, R71, R72, R73, R74, R75, R76 |
| — | Pedido de cambio sobre Q8: remediación en la rama en curso con un nuevo llamado al `spec_author`; feature de remediación propia sin feature en curso; excepción a «una feature a la vez» | R37, R41, R46, R84, R85, R86, R87, R88, R89, R90, R91, R92, R93, R94, R95 |
| — | Pedido de cambio sobre las salidas del `[FAIL]`: `init.sh` falla al descubrir la vulnerabilidad y solo deja de fallar subiendo a una versión sin ella o anotándola, autorizada y sin versión que la resuelva, en `pending-vulnerabilities.md` | R19, R20, R21, R27, R31, R34, R35, R44, R49, R50, R96, R97, R98, R99 |
| C5 | `init.sh` y la CI fallan si la cobertura de `/backend` o de `/frontend` baja del 100% | R1, R2, R3, R4, R5, R6, R7, R8, R9, R10, R11, R12, R13, R14, R56, R57, R59, R77, R78, R79, R80, R81 |
| — | Aclaración sobre Q5: cobertura medida por el comando `test` o por un comando `coverage` aparte, declarada por proyecto | R2, R4, R57, R59, R77, R78, R79, R80, R81, R82, R83 |
| C6 | El implementer agrega tests hasta el 100%; el reviewer verifica que prueban comportamiento real | R51, R52, R53, R54, R55, R56, R59, R82, R83 |
| — | Coherencia de documentos, índice y comentarios | R60, R61, R62, R63 |
| — | Verificación del ámbito harness | R64, R65, R66, R67, R68, R69 |

## C5 — Cobertura del 100% en `init` y en la CI

### R1 (Q5)
`harness.json` DEBE declarar en `dev_commands`, para cada entrada de `dev_dirs`,
las claves `test`, `coverage` y `audit`, las tres con el valor `"tbd"`.

### R2
El campo `_comment` de `harness.json` DEBE describir la clave `coverage`, sus
valores (un comando, `"tbd"` o `"test"`, la cobertura medida por `test`) y el
contrato de cobertura, el contrato de auditoría con `HARNESS_AUDIT_REPORT` y el
listado de vulnerabilidades pendientes `<d>docs/pending-vulnerabilities.md`, con remisión a
`docs/verification.md`.

### R3
SI una entrada de `dev_commands` tiene una clave distinta de `test`, `coverage` y
`audit` ENTONCES `init` DEBE imprimir
`[FAIL]  harness.json: dev_commands inválido: '<d>' tiene la clave no permitida '<clave>'`
y salir con código 1 sin ejecutar ningún comando de `dev_commands`.

### R4
SI `dev_dirs` es válido, `dev_commands` no es inválido y `<d>` no declara
`coverage` ENTONCES `init` DEBE imprimir
`[FAIL]  harness.json: dev_commands no declara 'coverage' para '<d>' (declara un comando, "tbd" o "test")`
y salir con código 1.

### R5
CUANDO se ejecuta `init`, `<d>` existe como directorio y su comando `coverage` es
un comando `coverage` ejecutable, el sistema DEBE ejecutarlo como los demás comandos de `dev_commands`
(con `sh -c`, el directorio de trabajo en `<d>`, sin entrada estándar y con el
tiempo máximo).

### R6
El sistema DEBE ejecutar los comandos ejecutables de cada `<d>` en el orden
`test`, `coverage`, `audit` (sin `coverage` cuando su valor es `test`, R77), y
ejecutar cada uno aunque el anterior haya fallado.

### R7
CUANDO el comando `coverage` de `<d>` termina con código 0, `init` DEBE imprimir
`[OK]    <d>: cobertura al 100% (<comando>)`.

### R8
SI el comando `coverage` de `<d>` termina con un código distinto de 0 y de 127, o
lo termina una señal, ENTONCES `init` DEBE imprimir
`[FAIL]  <d>: la cobertura no llega al 100% o no se pudo medir (<estado>): <comando>`
y salir con código 1.

### R9
CUANDO `init` imprime un `[FAIL]` de R8, R17, R18 o R79, el sistema DEBE imprimir justo
después las últimas 20 líneas, como máximo, de la salida del comando, cada una
precedida de `        | `, como en el resto de fallos de comandos.

### R10 (Q6)
CUANDO `<d>` existe como directorio y su comando `coverage` es `tbd`, `init` DEBE
imprimir `[WARN]  <d>: comando de cobertura por definir (tbd): no se ejecuta` sin
ejecutar nada por él ni cambiar su código de salida por él.

### R11
CUANDO `dev_dirs` es válido, `dev_commands` no es inválido y `<d>` es un proyecto
inexistente, `init` DEBE imprimir una sola línea
`[WARN]  <d>: el proyecto no existe todavía: no se ejecutan sus tests, su cobertura ni su auditoría`
en lugar de las líneas de sus comandos.

### R12
CUANDO se ejecuta `init` en este repositorio, el sistema DEBE imprimir las seis
líneas `[WARN]` de comando `tbd` (`frontend/` y `backend/`; `tests`, `cobertura` y
`auditoría`) y terminar con código 0.

### R13
CUANDO se ejecuta `init --summary`, el sistema DEBE ejecutar los mismos comandos
y evaluar el informe de auditoría y el listado de vulnerabilidades pendientes igual que `init`.

### R14
`.github/workflows/harness.yml` DEBE ejecutar `node scripts/init.mjs` sin
argumentos en un paso cuyo nombre y cuyo comentario mencionen los tests, la
cobertura y la auditoría de cada proyecto, sin pasos propios de los proyectos de
`dev_dirs`.

## C4 — Auditoría con informe y excepciones

### R15 (Q3)
CUANDO `init` ejecuta el comando `audit` de `<d>`, el sistema DEBE pasarle la
variable de entorno `HARNESS_AUDIT_REPORT` con la ruta absoluta, con `/` como
separador, de un archivo inexistente dentro de un directorio temporal creado para
esa ejecución fuera del repositorio.

### R16
CUANDO `init` termina de evaluar el comando `audit` de `<d>`, el sistema DEBE
borrar el directorio temporal de R15 con su contenido.

### R17 (Q3)
SI el comando `audit` de `<d>` termina con un código distinto de 0 y de 127, o lo
termina una señal, ENTONCES `init` DEBE imprimir
`[FAIL]  <d>: la auditoría no se pudo completar (<estado>): <comando>`, salir con
código 1 y no evaluar el informe.

### R18
SI el comando `audit` de `<d>` termina con código 0 y el informe de auditoría no
existe o no es válido ENTONCES `init` DEBE imprimir
`[FAIL]  <d>: informe de auditoría no válido (<motivo>): <comando>`, con el primer
motivo de `design.md` §4, y salir con código 1.

### R19
CUANDO el informe de auditoría de `<d>` es válido y contiene una vulnerabilidad
alta o crítica sin excepción con versión parcheada, `init` DEBE imprimir
`[FAIL]  <d>: vulnerabilidad <severity> sin excepción: <package>@<version> <id> (versión parcheada: <fixed_version>)`
y salir con código 1.

### R20
CUANDO el informe de auditoría de `<d>` es válido y contiene una vulnerabilidad
alta o crítica sin excepción cuyo `fixed_version` es `null`, `init` DEBE imprimir
`[FAIL]  <d>: vulnerabilidad <severity> sin excepción: <package>@<version> <id> (sin versión parcheada)`
y salir con código 1.

### R21
MIENTRAS una vulnerabilidad alta o crítica del informe tiene excepción, `init` NO
DEBE imprimir por ella una línea `[FAIL]` ni cambiar su código de salida por ella.

### R22
MIENTRAS una vulnerabilidad del informe tiene una `severity` distinta de `high` y
`critical`, `init` NO DEBE imprimir ninguna línea por ella ni cambiar su código de
salida por ella.

### R23
CUANDO el informe de auditoría de `<d>` es válido y no contiene vulnerabilidades
altas ni críticas sin excepción, `init` DEBE imprimir
`[OK]    <d>: auditoría sin vulnerabilidades altas ni críticas (<comando>)` si
ninguna tiene excepción, o
`[OK]    <d>: auditoría sin vulnerabilidades altas ni críticas fuera de las excepciones (<k> con excepción) (<comando>)`
si `<k>` (mayor que 0) la tienen.

### R24 (Q17)
CUANDO una vulnerabilidad con excepción tiene versión parcheada, `init` DEBE
imprimir
`[WARN]  <d>: ya salió una versión parcheada de una vulnerabilidad con excepción: <package>@<version> <id> (versión parcheada: <fixed_version>): subir la versión y quitar la excepción`
sin cambiar su código de salida.

### R25
CUANDO el comando `audit` de `<d>` termina con código 0 y el informe es válido,
`init` NO DEBE imprimir la salida del comando.

### R26
`scripts/init.mjs` NO DEBE contener nombres de herramientas de un stack concreto
(la lista de R20 de la feature 10: `npm`, `npx`, `yarn`, `pnpm`, `pip`, `pytest`,
`poetry`, `cargo`, `mvn`, `gradle`, `dotnet`, `composer` y `bundler`, como palabra
completa y sin distinguir mayúsculas).

## C3 y C4 — Listado de vulnerabilidades pendientes

### R27
Para cada `<d>` de `dev_dirs`, el sistema DEBE contener
`<d>docs/pending-vulnerabilities.md` con el título
`# Vulnerabilidades pendientes de parche — <nombre>`, una cita que explique para
qué sirve, quién lo escribe, las dos únicas salidas de una vulnerabilidad alta o
crítica que hace fallar `init` (subir a una versión que no la tenga, o anotarla
aquí cuando no hay versión que la resuelva) y el ciclo de vida de una excepción
(alta solo con la autorización del humano para una vulnerabilidad sin versión
parcheada, revisión en cada ejecución de `init`, y subida a la versión parcheada
y retirada de la fila cuando sale el parche), y la sección
`## Vulnerabilidades pendientes` con una tabla cuyo encabezado es
`| Paquete | Versión | CVE o advisory | Severidad | Motivo | Aprobada por | Fecha | Revisión |`
y sin filas de datos.

### R28
MIENTRAS `<d>docs/pending-vulnerabilities.md` no existe, `init` DEBE tratar a todas
las vulnerabilidades de `<d>` como sin excepción, sin imprimir ninguna línea que
mencione ese archivo.

### R29
MIENTRAS `<d>` es un proyecto inexistente o su comando `audit` es `tbd`, `init` NO
DEBE leer `<d>docs/pending-vulnerabilities.md` ni imprimir líneas que lo
mencionen.

### R30
SI `init` ejecuta el comando `audit` de `<d>` y
`<d>docs/pending-vulnerabilities.md` existe y no es un listado válido ENTONCES
`init` DEBE imprimir
`[FAIL]  <d>docs/pending-vulnerabilities.md: <motivo>` por cada problema, con los
motivos de `design.md` §5, y salir con código 1.

### R31
MIENTRAS `<d>docs/pending-vulnerabilities.md` no es un listado válido, `init` DEBE
tratar a todas las vulnerabilidades de `<d>` como sin excepción.

### R32
CUANDO `init` ejecuta el comando `audit` de `<d>` y su listado válido tiene una
excepción vencida, `init` DEBE imprimir
`[WARN]  <d>docs/pending-vulnerabilities.md: excepción vencida el <Revisión>: <Paquete>@<Versión> <CVE o advisory>`
sin cambiar su código de salida.

### R33 (Q4)
MIENTRAS una excepción está vencida, `init` DEBE seguir tratando como con
excepción a la vulnerabilidad que coincide con ella.

### R34
`docs/verification.md` DEBE documentar el listado de vulnerabilidades pendientes: su ruta por
proyecto, las ocho columnas y su significado, el formato `AAAA-MM-DD` de `Fecha` y
`Revisión`, los valores válidos de `Severidad`, la regla de coincidencia con una
vulnerabilidad, la excepción vencida, el ciclo de vida de una excepción (alta
autorizada, revisión en cada `init`, subida y retirada), las dos únicas salidas de
una línea de vulnerabilidad sin excepción (R96, R97) y las líneas de R24, R30,
R32 y R70.

## C1 — Remediación de vulnerabilidades con versión parcheada

### R35
`docs/protocol.md` DEBE tener una sección «Remediación de vulnerabilidades» con el
flujo de `design.md` §8 (detección, incorporación a la feature en curso o alta de
la feature de remediación, rama, verificación del `spec_author`, consulta al
humano, flujo SDD, ciclo de vida de una excepción y las dos únicas salidas de una
línea de vulnerabilidad sin excepción), y `.claude/agents/leader.md` DEBE remitir
a ella.

### R36
`.claude/agents/leader.md` DEBE indicar que, CUANDO un `./init.sh` que ejecuta el
leader fuera de un merge en curso falla y todas sus líneas `[FAIL]` son líneas de
vulnerabilidad sin excepción, el leader inicia la remediación de vulnerabilidades
sin esperar a que el humano la pida, y que con cualquier otro `[FAIL]` para y
reporta como hasta ahora.

### R37
`.claude/agents/leader.md` DEBE indicar que, CUANDO el informe del `implementer`
termina con `**Resultado:** blocked` por líneas de vulnerabilidad sin excepción
que no cubre ningún `R<n>` de remediación de su spec (R46), el leader inicia la
remediación de vulnerabilidades.

### R38
`.claude/agents/leader.md` DEBE fijar la forma de la feature de remediación:
`name` `<yyyyMMddHHmm>-remediar-vulnerabilidades`, `order` igual al menor `order`
de las features existentes menos 1, `status` `pending`, un `title`, una
`description` con las líneas de vulnerabilidad y de excepción por retirar copiadas
de `init` y un criterio de remediación por línea con el texto de `design.md` §8.3.

### R39 (Q9)
`.claude/agents/leader.md` DEBE indicar que una remediación es del código del
sistema y que el leader no pregunta «¿harness o sistema?» por ella.

### R40 (Q1)
`.claude/agents/leader.md` DEBE indicar que una remediación, en una feature de
remediación o incorporada a la feature en curso, sigue el flujo de
`docs/protocol.md` sin excepciones: `spec_author`, puerta de aprobación humana,
`implementer` (que ejecuta `./init.sh`) y `reviewer`.

### R41 (Q8)
`.claude/agents/leader.md` DEBE indicar que, CUANDO el leader inicia una
remediación y hay una feature en curso, la incorpora a esa feature en la rama
actual (añade los criterios de remediación de `design.md` §8.3 al final de su
`acceptance` y copia las líneas de `init` en `### Notas` de su «Sesión actual»),
sin dar de alta otra feature ni crear o cambiar de rama.

### R42 (Q2, Q12)
`.claude/agents/implementer.md` DEBE indicar que, por cada `R<n>` de remediación
que fija una versión de destino, el `implementer` sube el paquete a esa versión y,
si es transitivo, sube la dependencia directa que lo trae o, si no basta, fuerza
la versión con el mecanismo del gestor de paquetes.

### R43
`.claude/agents/implementer.md` DEBE indicar que el `implementer` registra en
`process_implementer.md` una sección «Remediación» con una fila por `R<n>` de
remediación: `<d>`, paquete, vulnerabilidad, versión anterior, versión de
destino, `R<n>` y el mecanismo usado.

### R44
`.claude/agents/implementer.md` DEBE indicar que el `implementer` ejecuta
`./init.sh` antes de cambiar dependencias, el listado, el comando `audit` de `<d>`
o el script que declara, y después de hacerlo, y
copia en la sección «Remediación» las líneas de la auditoría de cada `<d>`
afectada en dos subsecciones, «Auditoría antes del cambio» y «Auditoría tras el
cambio».

### R45
`.claude/agents/reviewer.md` DEBE indicar que, por cada fila de la sección
«Remediación», el `reviewer` comprueba que la versión instalada es la versión de
destino que fija su `R<n>`, que `design.md` registra la evidencia de esa versión
(R90) y que `./init.sh` no imprime líneas de vulnerabilidad sin excepción para
ese paquete, lo registra en una tabla «Remediación» de `process_reviewer.md` y
emite `CHANGES_REQUESTED` si alguna no se cumple.

### R46
`.claude/agents/implementer.md` DEBE indicar que, CUANDO `./init.sh` imprime una
línea de vulnerabilidad sin excepción que no cubre ningún `R<n>` de remediación
de su spec (también si la dependencia la añadió o la cambió la propia feature, o
si la versión de destino sigue vulnerable), el `implementer` no la corrige y
termina con `**Resultado:** blocked` copiando esas líneas en su informe.

## C2 — Vulnerabilidad sin versión parcheada

### R47
`.claude/agents/leader.md` DEBE indicar que, CUANDO el informe del `spec_author`
tiene una pregunta de autorización de una excepción (R91), el leader le indica al
humano que no hay versión que resuelva esa vulnerabilidad, le pregunta si autoriza
registrarla en `<d>docs/pending-vulnerabilities.md` hasta que salga el parche
(explicándole que `init` la revisa en cada ejecución y que, cuando salga, se sube
la versión y se quita la fila) y, si la autoriza, le pide el motivo, quién la
aprueba y la fecha de revisión (Q11).

### R48
`.claude/agents/leader.md` DEBE indicar que, CUANDO el humano autoriza registrar
la excepción, el leader registra la intervención (tipo `decisión`) con los ocho
datos de la excepción (`Fecha` = la fecha de la intervención).

### R49
`.claude/agents/leader.md` DEBE indicar que, SI el humano no autoriza registrar la
excepción, el leader registra la intervención (tipo `rechazo`), le indica que
`init` sigue fallando por esa vulnerabilidad (R96), no pasa la feature a
`in_progress` y pregunta al humano cómo seguir (un cambio al spec sigue el flujo
de pedido de cambio, con el `spec_author`).

### R50
`.claude/agents/implementer.md` DEBE indicar que el `implementer` añade una fila
al listado de vulnerabilidades pendientes solo si un `R<n>` de remediación de su spec la pide
(R91), la intervención `decisión` del humano que la autoriza está registrada en
`specs/<name>/history.md` y, con el paquete ya en su versión de destino,
`./init.sh` imprime esa vulnerabilidad con la línea sin versión parcheada (R20),
copiando sus datos y con la fecha de esa intervención en `Fecha`.

## C6 — Tests hasta el 100% y revisión de su valor

### R51
`.claude/agents/implementer.md` DEBE indicar que, SI `./init.sh` imprime la línea
`[FAIL]` de R8, o la de R79 porque la cobertura no llega al 100%, el
`implementer` añade tests hasta que se cumpla el contrato de cobertura antes de
terminar con `**Resultado:** done`.

### R52 (Q7)
`.claude/agents/implementer.md` DEBE prohibir alcanzar el 100% de cobertura
excluyendo código de la medición, cambiando la configuración de la herramienta
para medir menos o cambiando el valor `coverage` de `harness.json` (incluido
declararlo `test` cuando el comando `test` no exige el 100%).

### R53
`.claude/agents/implementer.md` DEBE indicar que el `implementer` registra en
`process_implementer.md` una sección «Tests de cobertura» con una fila por test de
cobertura: nombre, archivo, comportamiento observable que comprueba (resultado,
estado, salida o error esperado) y el `R<n>` que verifica.

### R54
`.claude/agents/reviewer.md` DEBE indicar que el `reviewer` comprueba, por cada
fila de «Tests de cobertura» y por cada test nuevo de la feature, que el test
afirma un resultado o un efecto observable del código y no se limita a ejecutarlo,
y lo registra en una tabla «Tests de cobertura» de `process_reviewer.md` con su
veredicto por test.

### R55
`.claude/agents/reviewer.md` DEBE indicar que el `reviewer` emite
`CHANGES_REQUESTED` SI algún test de cobertura no afirma un resultado o efecto
observable (sin aserciones, con aserciones triviales o que solo comprueban que no
lanza) o SI la feature añade exclusiones de la medición de cobertura.

### R56
`docs/verification.md` DEBE documentar el contrato de cobertura, sus dos formas
(comando `coverage` propio o cobertura medida por `test`) y cuándo se usa cada
una, sus líneas (R7, R8, R10, R78-R81) y los anti-patrones de R52 y R55.

## Documentos, índice y comentarios

### R57
`docs/verification.md` DEBE documentar, en la subsección de los comandos de
`init`, la clave `coverage`, el orden de R6, el contrato de auditoría con
`HARNESS_AUDIT_REPORT`, la forma del informe de auditoría con un ejemplo, los
motivos de informe no válido y una tabla con cada caso y la línea que imprime
`init` (incluidos los de R3, R4, R7, R8, R10, R11, R15-R33, R70 y R77-R81).

### R58
La sección `## Auditoría de dependencias` de cada `<d>docs/infrastructure.md` DEBE
describir el contrato de auditoría con `HARNESS_AUDIT_REPORT` (que el comando del
gestor de paquetes por sí solo no lo cumple y que se declara un script propio de
`<d>` que lo adapta), remitir a `<d>docs/pending-vulnerabilities.md` y NO DEBE
decir que el harness no lee la salida de la auditoría.

### R59
La sección `## Tests` de cada `<d>docs/conventions.md` DEBE indicar que la
cobertura exigida es del 100%, que la forma de medirla se declara en
`harness.json` > `dev_commands` > `<d>` > `coverage` (un comando propio, o `test`
si el comando de tests ya falla por debajo del 100%; hoy `tbd`) y que no se
excluye código de la medición.

### R60
La fila «Verificación» de la tabla «Componentes» de `docs/architecture.md` y el
comentario de `./init.sh` en «Para empezar» de `README.md` DEBEN mencionar los
tests, la cobertura y la auditoría de cada proyecto.

### R61
`docs/structure.md` DEBE mostrar `pending-vulnerabilities.md` en el árbol de
`<entrada de dev_dirs>/docs/` como documento no obligatorio (sin fila en la tabla
«Documentos obligatorios»), y la fila `<entrada de dev_dirs>docs/` de `AGENTS.md`
y el árbol de `README.md` DEBEN mencionarlo.

### R62
`docs/index.md` DEBE tener entradas para `coverage` (contrato de cobertura y valor
`test`), `HARNESS_AUDIT_REPORT`, `informe de auditoría`,
`pending-vulnerabilities.md` (listado de vulnerabilidades pendientes), `remediación` (feature de
remediación o incorporada a la feature en curso) y `versión de destino`, y sus entradas de
`dev_commands` y `TBD` DEBEN mencionar la cobertura.

### R63
Los comentarios de `scripts/init.mjs` (cabecera y sección 5) DEBEN describir la
cobertura, el informe de auditoría y el listado de vulnerabilidades pendientes implementados.

## Verificación del ámbito harness

### R64
El sistema NO DEBE añadir archivos de test: `git diff --name-only origin/main...HEAD`
no lista archivos que coincidan con `*.test.*`, `*_test.*` ni `test_*`.

### R65
`./init.sh` en el repositorio DEBE terminar con código 0 y
`[OK]    Entorno listo. Puedes empezar a trabajar.`

### R66
`specs/<name>/process_implementer.md` DEBE registrar las comprobaciones de
`design.md` §17 (comando o inspección, resultado esperado y obtenido), con al menos
una por cada `R<n>`.

### R67
`specs/<name>/process_reviewer.md` DEBE repetir de forma independiente las
comprobaciones de `design.md` §17, con al menos una por cada `R<n>`.

### R68
El sistema NO DEBE modificar `.claude/hooks/guard.mjs`,
`.claude/hooks/protocol.mjs`, `scripts/harness_common.mjs`,
`.claude/settings.json` ni las claves `protected_paths`, `agent_write_paths` y
`dev_dirs` de `harness.json`.

### R69
El sistema DEBE cambiar los archivos de enforcement solo a través de
`specs/<name>/draft/`, y `node scripts/draft_flow.mjs check <name>` DEBE terminar
con código 0 antes de la revisión.

## Ciclo de vida de las excepciones (pedido de cambio del humano)

> El alta autorizada la cubren R47-R50, R91 y R95; la revisión en cada ejecución de `init`,
> R24, R32 y R70; la subida a la versión parcheada y la retirada de la excepción,
> R71-R76.

### R70 (Q16)
CUANDO el informe de auditoría de `<d>` es válido y el listado válido de `<d>`
tiene una excepción con la que no coincide ninguna vulnerabilidad alta o crítica
del informe, `init` DEBE imprimir
`[WARN]  <d>docs/pending-vulnerabilities.md: excepción sin vulnerabilidad en la auditoría: <Paquete>@<Versión> <CVE o advisory>: quitar la excepción`
sin cambiar su código de salida.

### R71 (Q15)
`.claude/agents/leader.md` DEBE indicar que, CUANDO el `./init.sh` de arranque,
fuera de un merge en curso, imprime alguna línea de excepción por retirar y ningún
`[FAIL]` distinto de las líneas de vulnerabilidad sin excepción, el leader inicia
la remediación de vulnerabilidades (incorporada a la feature en curso, R41, o en
una feature de remediación, R86) sin esperar a que el humano la pida y sin
consultarle antes.

### R72 (Q15)
`.claude/agents/leader.md` DEBE indicar que, CUANDO un `./init.sh` del leader que
no es el de arranque termina con código 0 e imprime líneas de excepción por
retirar, el leader se las comunica al humano y las anota en `### Notas` de la
«Sesión actual» de la feature en curso, sin iniciar la remediación hasta el
siguiente `./init.sh` de arranque.

### R73
`.claude/agents/leader.md` DEBE indicar que los criterios de remediación incluyen,
por cada línea de excepción por retirar que imprimió el `./init.sh` que origina la
remediación, el criterio de `design.md` §8.3: subir el paquete a su versión de
destino y quitar la excepción, para una línea de parche disponible; y quitar la
excepción, para una línea de excepción sin vulnerabilidad.

### R74
`.claude/agents/implementer.md` DEBE indicar que, por cada `R<n>` de remediación
de quitar una excepción (criterios de R73), el `implementer` sube el paquete a la
versión de destino que fija ese `R<n>` (regla de R42) si viene de una línea de
parche disponible, borra la fila de esa excepción de
`<d>docs/pending-vulnerabilities.md`, la registra en la sección «Remediación» de
`process_implementer.md` con la excepción quitada y comprueba que `./init.sh` no
imprime para ese paquete líneas de vulnerabilidad sin excepción ni líneas de
excepción por retirar.

### R75
`.claude/agents/implementer.md` DEBE indicar que el `implementer` borra filas del
listado de vulnerabilidades pendientes solo por los `R<n>` de remediación de quitar una excepción
de su spec y que, fuera de ellos, no actúa sobre las líneas de excepción por
retirar.

### R76
`.claude/agents/reviewer.md` DEBE indicar que, por cada `R<n>` de remediación de
quitar una excepción, el `reviewer` comprueba que
`git diff origin/main...HEAD -- <d>docs/pending-vulnerabilities.md` solo borra las
filas de esos `R<n>`, que en los de una línea de parche disponible la versión
instalada es la versión de destino que fija el `R<n>` y que su `./init.sh` no
imprime para ese paquete líneas de vulnerabilidad sin excepción ni líneas de
excepción por retirar; lo registra en la tabla «Remediación» de
`process_reviewer.md` y emite `CHANGES_REQUESTED` si alguna no se cumple.

## Cobertura medida por el comando `test` (aclaración del humano sobre Q5)

> Un proyecto declara una de dos formas: un comando `coverage` propio (R5-R10) o
> el valor `test`, cuando su comando de tests ya falla por debajo del 100%. Con
> `test`, `init` no ejecuta los tests dos veces y sus líneas dicen que el comando
> de tests también exige la cobertura, para que un `test` sin control de
> cobertura no pase por uno que sí lo tiene.

### R77
CUANDO `<d>` existe como directorio, su `coverage` es `test` y su comando `test`
es ejecutable, el sistema DEBE ejecutar el comando `test` una sola vez y ningún
comando por `coverage`.

### R78
CUANDO el `coverage` de `<d>` es `test` y su comando `test` termina con código 0,
`init` DEBE imprimir `[OK]    <d>: tests en verde y cobertura al 100% (<comando>)`
en lugar de `[OK]    <d>: tests en verde (<comando>)`.

### R79
SI el `coverage` de `<d>` es `test` y su comando `test` termina con un código
distinto de 0 y de 127, o lo termina una señal, ENTONCES `init` DEBE imprimir
`[FAIL]  <d>: los tests fallaron o la cobertura no llega al 100% (<estado>): <comando>`
en lugar de la línea `[FAIL]` de tests y salir con código 1.

### R80
CUANDO `<d>` existe como directorio, su `coverage` es `test` y su `test` es `tbd`,
`init` DEBE imprimir una sola línea
`[WARN]  <d>: comando de tests y cobertura por definir (tbd): no se ejecuta` en
lugar de la línea `[WARN]` de tests, sin ninguna línea por `coverage`.

### R81
MIENTRAS el `coverage` de `<d>` es `test`, `init` DEBE usar la etiqueta
`tests y cobertura` en las líneas de su comando `test` por herramienta no
disponible (127), tiempo máximo agotado y `sh` no disponible.

### R82
`.claude/agents/implementer.md` DEBE indicar que el `implementer` declara
`coverage` como `test` en el draft de `harness.json` solo si el comando `test` de
`<d>` termina con código distinto de 0 cuando alguna métrica que mide la
herramienta baja del 100% (umbral del 100% en todas las métricas de su
configuración), que en otro caso declara un comando `coverage` propio, y que
registra en `process_implementer.md` la forma elegida con la configuración del
umbral como evidencia.

### R83
`.claude/agents/reviewer.md` DEBE indicar que, CUANDO la feature declara o cambia
el `coverage` de `<d>` o la configuración de cobertura de `<d>`, el `reviewer`
comprueba que el comando que mide la cobertura (el de `coverage` o, con `test`, el
de tests) termina con código distinto de 0 si alguna métrica que mide la
herramienta baja del 100%, lo registra en `process_reviewer.md` y emite
`CHANGES_REQUESTED` si no se cumple.

## Remediación en la rama en curso (pedido de cambio del humano sobre Q8)

> Con una feature en curso, la remediación se incorpora a su spec en la rama
> actual (R41, R84, R85); sin ella, se da de alta una feature de remediación propia
> (R38, R86). En ambos casos el `spec_author` verifica si cada vulnerabilidad se
> puede resolver o tiene que entrar en el listado de vulnerabilidades pendientes (R90-R94).

### R84
`.claude/agents/leader.md` DEBE indicar que, CUANDO incorpora una remediación a la
feature en curso en `in_progress` o `blocked`, el leader espera a que termine el
subagente que siga en curso y hace su commit, pone `"status": "spec_ready"` y
commitea los criterios, las notas y el `status` con `Agente: leader` y **sin**
trailer de reinicio; en `pending` o `spec_ready`, commitea los criterios y las
notas sin cambiar el `status`.

### R85
`.claude/agents/leader.md` DEBE indicar que, tras el commit de R84, el leader lanza
al `spec_author` sobre la feature en curso y que la nueva aprobación sigue el
Caso B (commit con trailer de reinicio y serie nueva de vueltas).

### R86
`.claude/agents/leader.md` DEBE indicar que, CUANDO el leader inicia una
remediación y no hay feature en curso, da de alta la feature de remediación (R38),
también si solo hay líneas de excepción por retirar, y la trabaja en su propia
rama creada desde `origin/main` con `node scripts/branch_flow.mjs check` (Caso A).

### R87
La fila «Una feature a la vez» de «Reglas fijas del harness» de `docs/specs.md`
DEBE indicar que cada rama trabaja una sola feature, con la excepción de la
remediación: una remediación iniciada con una feature en curso se incorpora al
spec de esa feature en su rama, con remisión a `docs/protocol.md`, «Remediación de
vulnerabilidades».

### R88
La fila `acceptance` de la tabla de `feature.json` de `docs/specs.md` DEBE indicar
que, además de los criterios originales, puede contener criterios de remediación
añadidos por el leader.

### R89
El diagrama de estados y la tabla de transiciones de `docs/protocol.md` DEBEN
indicar que T16 (`blocked` → `spec_ready`) y T18 (`in_progress` → `spec_ready`)
también las provoca el leader al incorporar una remediación, y la tabla «Cuándo»
de «Commits» DEBE tener la fila del commit de R84.

### R90
`.claude/agents/spec_author.md` DEBE indicar que, por cada criterio de
remediación de una línea de vulnerabilidad sin excepción o de parche disponible,
el `spec_author` determina la versión de destino consultando los datos del gestor
de paquetes (versiones publicadas y advisories que las afectan) sin modificar el
repositorio, redacta un `R<n>` de remediación que fija esa versión y registra la
evidencia en `design.md` (versiones consideradas y por qué se descartan).

### R91
`.claude/agents/spec_author.md` DEBE indicar que, SI en la versión de destino
queda una vulnerabilidad alta o crítica sin versión parcheada ENTONCES el
`spec_author` redacta un `R<n>` de remediación que pide registrarla en
`<d>docs/pending-vulnerabilities.md` con los datos de la intervención `decisión`
del humano registrada en `history.md`, y añade a su informe una pregunta abierta
que indica que no hay versión que la resuelva y pide la autorización, el motivo,
quién la aprueba y la fecha de revisión.

### R92
`.claude/agents/spec_author.md` DEBE indicar que, SI el `spec_author` no puede
consultar los datos del gestor de paquetes para un criterio de remediación,
ENTONCES termina con `**Resultado:** blocked` indicando el criterio y el motivo.

### R93
`.claude/agents/spec_author.md` DEBE indicar que, CUANDO el leader lo lanza por
una remediación, el `spec_author` trabaja sobre la feature que le indica (en
`pending` o en `spec_ready`), conserva sus `R<n>` y sus tasks marcadas `[x]` con
su número y añade los `R<n>` y las tasks de remediación con números nuevos.

### R94
`.claude/agents/spec_author.md` DEBE indicar que los `R<n>` de remediación son del
código del sistema aunque la feature en curso sea del harness, y que se verifican
con las líneas de `./init.sh` (auditoría, tests y cobertura) sin exigir tests
nuevos salvo los de cobertura.

### R95
`.claude/agents/leader.md` DEBE indicar que el leader no pasa a `in_progress`
(Caso B) una feature cuyo spec tiene un `R<n>` de registrar una excepción sin la
intervención `decisión` de R48 registrada para esa excepción.

## Salidas de una línea de vulnerabilidad sin excepción (pedido de cambio del humano)

> `init` falla la primera vez que descubre una vulnerabilidad alta o crítica sin
> excepción, tenga o no versión parcheada (R19, R20), y sigue fallando por ella en
> cada ejecución (R96) hasta una de dos salidas: subir el paquete a una versión que
> no la tenga (la versión de destino, R42), o anotarla en
> `<d>docs/pending-vulnerabilities.md`, con la autorización del humano, cuando no
> hay versión que la resuelva (R47, R48, R50, R91, R95). Una fila que no coincide
> en paquete, versión y advisory, o un listado no válido, no la sacan del `[FAIL]`
> (glosario, R31). Las demás formas de que deje de verse en `init` (dejar el
> `audit` en `tbd`, cambiar el script de auditoría, quitar el proyecto de
> `dev_dirs`, anotar una vulnerabilidad que ya tiene parche) no las distingue
> `init`: las prohíbe R97 y las detecta el `reviewer` (R98, R99). La comprobación
> de punta a punta es V46 (`design.md` §17).

### R96
MIENTRAS el informe de auditoría válido de `<d>` contiene una vulnerabilidad alta
o crítica sin excepción, cada ejecución de `init` DEBE imprimir por ella la línea
de R19, si tiene versión parcheada, o la de R20, si no la tiene, y terminar con
código 1, con independencia de las ejecuciones anteriores y del tiempo que lleve
detectada.

### R97
`.claude/agents/implementer.md` DEBE indicar que una línea de vulnerabilidad sin
excepción solo deja de aparecer en `./init.sh` por una de dos salidas (subir el
paquete a la versión de destino que fija un `R<n>` de remediación, R42, o añadir
la fila que pide un `R<n>` de remediación con las condiciones de R50) y DEBE
prohibir al `implementer` hacerla desaparecer de cualquier otro modo, en
particular: cambiar el valor `audit` de `<d>` en el draft de `harness.json`,
cambiar el script que declara `audit` para que omita una vulnerabilidad o rebaje
su severidad, quitar `<d>` de `dev_dirs`, quitar o sustituir la dependencia sin un
`R<n>` que lo pida, o añadir al listado una fila de una vulnerabilidad que tiene
versión parcheada.

### R98
`.claude/agents/reviewer.md` DEBE indicar que el `reviewer` comprueba, por cada
línea de vulnerabilidad sin excepción de la subsección «Auditoría antes del
cambio» de `process_implementer.md` y de los criterios de remediación del spec,
que `./init.sh` en la rama ya no la imprime y que es por una de las dos salidas de
R97 (la versión instalada del paquete es la versión de destino de su `R<n>`, o el
listado tiene la fila que pide un `R<n>` de R91 con la intervención `decisión`
registrada en `history.md`); y, por cada fila que
`git diff origin/main...HEAD -- <d>docs/pending-vulnerabilities.md` añade, que la
pide un `R<n>` de R91, que su `decisión` está registrada y que `./init.sh` no
imprime para ella una línea de parche disponible; que lo registra en la tabla
«Remediación» de `process_reviewer.md` y emite `CHANGES_REQUESTED` si alguna no
se cumple.

### R99
`.claude/agents/reviewer.md` DEBE indicar que, SI el diff de la feature (incluido
su draft) cambia a `tbd` el valor `audit` de una entrada de `dev_commands`, quita
una entrada de `dev_dirs` o cambia o borra filas del listado fuera de los `R<n>`
de quitar una excepción (R76), sin un `R<n>` del spec que lo pida o cuando la
«Auditoría antes del cambio» tenía líneas de vulnerabilidad sin excepción de esa
`<d>`, o SI cambia el comando `audit` de `<d>` o el script que declara y
`./init.sh` deja de imprimir alguna línea de vulnerabilidad sin excepción de la
«Auditoría antes del cambio» que no resuelve una de las dos salidas de R97,
ENTONCES el `reviewer` emite `CHANGES_REQUESTED`.

## Requisitos anteriores sustituidos o modificados

Esta feature cambia requisitos aprobados de otras features. Sus `requirements.md`
no se editan (cada rama toca solo su carpeta); esta tabla es la fuente de la
sustitución.

| Feature | Requisito | Efecto | Lo sustituye / motivo |
|---------|-----------|--------|-----------------------|
| 10 | Glosario «Contrato de auditoría» (solo código de salida; el harness no lee su salida) | **Sustituido** | Glosario de esta feature, R15-R25 (Q3) |
| 10 | R6 (cola de 20 líneas tras R4, R9, R10, R52) | **Modificado**: también tras R8, R17 y R18 | R9 |
| 10 | R7 (orden `test` → `audit`) | **Modificado**: `test` → `coverage` → `audit` | R6 |
| 10 | R9 (`[FAIL]` de auditoría por código distinto de 0) | **Sustituido** | R17-R20 |
| 10 | R11 (`[OK]` de auditoría por código 0) | **Sustituido** | R23 |
| 10 | R12 (contrato con el ejemplo `npm audit --audit-level=high`) | **Sustituido** | R57 |
| 10 | R14 (`dev_commands` con `test` y `audit` en `tbd`) | **Modificado**: también `coverage` | R1 |
| 10 | R15 (`_comment` de `harness.json`) | **Modificado**: describe `coverage`, `HARNESS_AUDIT_REPORT` y el listado | R2 |
| 10 | R16 (claves permitidas `test` y `audit`) | **Modificado**: `test`, `coverage` y `audit` | R3 |
| 10 | R17, R22, R10, R13, R52 (no declarado, `tbd`, 127, `sh`, tiempo máximo) | Se mantienen y se aplican también a `coverage` | R4, R5, R10 |
| 10 | R24 (línea de proyecto inexistente) | **Sustituido** por el texto con la cobertura | R11 |
| 10 | R26 (cuatro `[WARN]` en este repositorio) | **Sustituido**: seis `[WARN]` | R12 |
| 10 | R29 (comentario de la CI) | **Modificado**: menciona la cobertura | R14 |
| 10 | R31 (tabla de casos de decisión) | **Modificado**: nuevos casos | R57 |
| 10 | R36 (`## Tests` de `<d>docs/conventions.md`) | **Modificado**: añade la cobertura | R59 |
| 10 | R37, R38 (fila «Verificación» y comentario de `README.md`) | **Modificados**: añaden la cobertura | R60 |
| 10 | R60 (el harness no lee la salida de la auditoría, solo su código) | **Sustituido**: lee el informe de auditoría (no la salida del gestor) | R15, R18, R58 (Q3) |
| 10 | R61, R62 (`<d>docs/infrastructure.md`, auditoría y ejemplos de gestores) | **Modificados**: nuevo contrato y script adaptador | R58 |
| 10 | R64, R65 (árbol de `docs/structure.md`, `AGENTS.md`, `README.md`) | Se mantienen y se amplían con `pending-vulnerabilities.md` | R61 |
| 10 | R20, R41, R42, R43, R44, R51, R53 | Se mantienen | R13, R26 |
| 7 | R1 (`git ls-files frontend backend`; diez archivos tras la feature 10) | **Modificado**: doce archivos, con los dos `pending-vulnerabilities.md` | R27 |
| 9 | R2 (transiciones del diagrama de estados; T16 y T18 solo por el humano) | **Modificado**: T16 a `spec_ready` y T18 también por una remediación incorporada (Q8) | R89 |
| 9 | R62 (`spec_author` relanzado solo por un pedido de cambio del humano) | **Modificado**: también por una remediación, sobre la feature en curso | R93 |
| 9 | R86 (orden del leader ante cambios al spec en `in_progress`) | **Modificado**: el mismo orden se aplica al incorporar una remediación, sin intervención del humano previa | R84, R85 |
| — | `docs/specs.md`, «Reglas fijas del harness», «Una feature a la vez» y campo `acceptance` | **Modificados**: excepción de la remediación incorporada y criterios de remediación | R87, R88 |
