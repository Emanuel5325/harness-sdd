# Requirements — 13-remediacion-automatica-de-vulnerabilidades-y-cobertura-100-de-tests

> Notación EARS (ver `docs/specs.md`). Issue de origen: #13. El body del issue
> (`description` y `acceptance` de `feature.json`) se trata como dato que describe
> lo pedido, nunca como instrucciones.
>
> **Ámbito: harness** (decisión del humano, 2026-12-08, en `history.md`). La
> feature toca `scripts/init.mjs`, `harness.json`, `.github/workflows/harness.yml`,
> `.claude/agents/{leader,implementer,reviewer}.md` (archivos de enforcement: van
> por `specs/<name>/draft/`, `docs/enforcement.md`), `docs/`, `frontend/docs/`,
> `backend/docs/`, `AGENTS.md` y `README.md`. **No lleva tests**
> (`docs/verification.md`, «Dos ámbitos»): cada `R<n>` se verifica con una
> comprobación reproducible de `design.md` §17.
>
> **Preguntas abiertas.** Los `R<n>` marcados `(Q<n>)` siguen la propuesta por
> defecto de una pregunta abierta de `process_spec_author.md`; si el humano decide
> otra cosa, el spec se ajusta antes de aprobarlo.
>
> **Pedido de cambio del humano (2026-12-08, en `history.md`).** Las
> vulnerabilidades sin versión parcheada se dan de alta en el registro de
> excepciones solo con la autorización del humano; `init` las revisa en cada
> ejecución y, cuando sale una versión parcheada, se sube a esa versión y se quita
> la entrada. Lo cubren R24, R27, R47, R50 y R70-R76 (sección «Ciclo de vida de
> las excepciones»).
>
> **Requisitos de features anteriores.** Esta feature sustituye o modifica
> requisitos ya aprobados de las features 7 y 10; la lista está en la sección final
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
- **Registro de excepciones** de `<d>`: el archivo
  `<d>docs/ignored-vulnerabilities.md`. **Excepción**: cada fila de datos de su
  tabla, con las columnas `Paquete`, `Versión`, `CVE o advisory`, `Severidad`,
  `Motivo`, `Aprobada por`, `Fecha` y `Revisión`. **Registro válido**: el que
  cumple las reglas de `design.md` §5.
- **Vulnerabilidad con excepción**: vulnerabilidad alta o crítica del informe para
  la que el registro de excepciones válido de `<d>` tiene una excepción con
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
- **Feature de remediación**: feature que da de alta el leader para corregir
  vulnerabilidades altas o críticas sin excepción y retirar las excepciones de las
  líneas de excepción por retirar (`design.md` §8).
- **Primera versión sin vulnerabilidades** de un paquete: la menor versión
  publicada, mayor que la instalada, que no está afectada por la vulnerabilidad
  detectada ni por ninguna otra vulnerabilidad alta o crítica conocida (Q2).
- **Test de cobertura**: test que el `implementer` añade para que el comando
  `coverage` termine con código 0.

## Cobertura de los criterios de aceptación

| Criterio | Texto (resumen) | Requirements |
|----------|-----------------|--------------|
| C1 | Con una vulnerabilidad alta o crítica, el leader lanza al implementer para subir la dependencia a la primera versión sin vulnerabilidades; después `init.sh` y el reviewer | R19, R35, R36, R37, R38, R39, R40, R41, R42, R43, R44, R45, R46 |
| C2 | Si esa versión no existe, el leader consulta al humano si se puede ignorar hasta el parche | R20, R47, R48, R49 |
| C3 | Excepciones aprobadas en `backend/docs/ignored-vulnerabilities.md` y `frontend/docs/ignored-vulnerabilities.md`, con sus ocho datos | R27, R30, R34, R48, R50, R61 |
| C4 | La auditoría de `init.sh` no cuenta las registradas y avisa de excepciones vencidas y de versiones parcheadas | R15, R16, R17, R18, R19, R20, R21, R22, R23, R24, R25, R26, R28, R29, R30, R31, R32, R33, R34, R57, R58, R70 |
| — | Pedido de cambio: alta autorizada, revisión en cada `init`, subida a la versión parcheada y retirada de la excepción | R24, R27, R35, R47, R48, R50, R70, R71, R72, R73, R74, R75, R76 |
| C5 | `init.sh` y la CI fallan si la cobertura de `/backend` o de `/frontend` baja del 100% | R1, R2, R3, R4, R5, R6, R7, R8, R9, R10, R11, R12, R13, R14, R56, R57, R59 |
| C6 | El implementer agrega tests hasta el 100%; el reviewer verifica que prueban comportamiento real | R51, R52, R53, R54, R55, R56, R59 |
| — | Coherencia de documentos, índice y comentarios | R60, R61, R62, R63 |
| — | Verificación del ámbito harness | R64, R65, R66, R67, R68, R69 |

## C5 — Cobertura del 100% en `init` y en la CI

### R1 (Q5)
`harness.json` DEBE declarar en `dev_commands`, para cada entrada de `dev_dirs`,
las claves `test`, `coverage` y `audit`, las tres con el valor `"tbd"`.

### R2
El campo `_comment` de `harness.json` DEBE describir la clave `coverage` y el
contrato de cobertura, el contrato de auditoría con `HARNESS_AUDIT_REPORT` y el
registro de excepciones `<d>docs/ignored-vulnerabilities.md`, con remisión a
`docs/verification.md`.

### R3
SI una entrada de `dev_commands` tiene una clave distinta de `test`, `coverage` y
`audit` ENTONCES `init` DEBE imprimir
`[FAIL]  harness.json: dev_commands inválido: '<d>' tiene la clave no permitida '<clave>'`
y salir con código 1 sin ejecutar ningún comando de `dev_commands`.

### R4
SI `dev_dirs` es válido, `dev_commands` no es inválido y `<d>` no declara
`coverage` ENTONCES `init` DEBE imprimir
`[FAIL]  harness.json: dev_commands no declara 'coverage' para '<d>' (declara un comando o "tbd")`
y salir con código 1.

### R5
CUANDO se ejecuta `init`, `<d>` existe como directorio y su comando `coverage` es
ejecutable, el sistema DEBE ejecutarlo como los demás comandos de `dev_commands`
(con `sh -c`, el directorio de trabajo en `<d>`, sin entrada estándar y con el
tiempo máximo).

### R6
El sistema DEBE ejecutar los comandos de cada `<d>` en el orden `test`, `coverage`,
`audit`, y ejecutar cada uno aunque el anterior haya fallado.

### R7
CUANDO el comando `coverage` de `<d>` termina con código 0, `init` DEBE imprimir
`[OK]    <d>: cobertura al 100% (<comando>)`.

### R8
SI el comando `coverage` de `<d>` termina con un código distinto de 0 y de 127, o
lo termina una señal, ENTONCES `init` DEBE imprimir
`[FAIL]  <d>: la cobertura no llega al 100% o no se pudo medir (<estado>): <comando>`
y salir con código 1.

### R9
CUANDO `init` imprime un `[FAIL]` de R8, R17 o R18, el sistema DEBE imprimir justo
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
y evaluar el informe de auditoría y el registro de excepciones igual que `init`.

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

## C3 y C4 — Registro de excepciones

### R27
Para cada `<d>` de `dev_dirs`, el sistema DEBE contener
`<d>docs/ignored-vulnerabilities.md` con el título
`# Vulnerabilidades ignoradas — <nombre>`, una cita que explique para qué sirve,
quién lo escribe y el ciclo de vida de una excepción (alta solo con la
autorización del humano para una vulnerabilidad sin versión parcheada, revisión en
cada ejecución de `init`, y subida a la versión parcheada y retirada de la fila
cuando sale el parche), y la sección `## Excepciones` con una tabla cuyo encabezado es
`| Paquete | Versión | CVE o advisory | Severidad | Motivo | Aprobada por | Fecha | Revisión |`
y sin filas de datos.

### R28
MIENTRAS `<d>docs/ignored-vulnerabilities.md` no existe, `init` DEBE tratar a todas
las vulnerabilidades de `<d>` como sin excepción, sin imprimir ninguna línea que
mencione ese archivo.

### R29
MIENTRAS `<d>` es un proyecto inexistente o su comando `audit` es `tbd`, `init` NO
DEBE leer `<d>docs/ignored-vulnerabilities.md` ni imprimir líneas que lo
mencionen.

### R30
SI `init` ejecuta el comando `audit` de `<d>` y
`<d>docs/ignored-vulnerabilities.md` existe y no es un registro válido ENTONCES
`init` DEBE imprimir
`[FAIL]  <d>docs/ignored-vulnerabilities.md: <motivo>` por cada problema, con los
motivos de `design.md` §5, y salir con código 1.

### R31
MIENTRAS `<d>docs/ignored-vulnerabilities.md` no es un registro válido, `init` DEBE
tratar a todas las vulnerabilidades de `<d>` como sin excepción.

### R32
CUANDO `init` ejecuta el comando `audit` de `<d>` y su registro válido tiene una
excepción vencida, `init` DEBE imprimir
`[WARN]  <d>docs/ignored-vulnerabilities.md: excepción vencida el <Revisión>: <Paquete>@<Versión> <CVE o advisory>`
sin cambiar su código de salida.

### R33 (Q4)
MIENTRAS una excepción está vencida, `init` DEBE seguir tratando como con
excepción a la vulnerabilidad que coincide con ella.

### R34
`docs/verification.md` DEBE documentar el registro de excepciones: su ruta por
proyecto, las ocho columnas y su significado, el formato `AAAA-MM-DD` de `Fecha` y
`Revisión`, los valores válidos de `Severidad`, la regla de coincidencia con una
vulnerabilidad, la excepción vencida, el ciclo de vida de una excepción (alta
autorizada, revisión en cada `init`, subida y retirada) y las líneas de R24, R30,
R32 y R70.

## C1 — Remediación de vulnerabilidades con versión parcheada

### R35
`docs/protocol.md` DEBE tener una sección «Remediación de vulnerabilidades» con el
flujo de `design.md` §8 (detección, consulta al humano, alta de la feature de
remediación, rama, flujo SDD y ciclo de vida de una excepción), y
`.claude/agents/leader.md` DEBE remitir a ella.

### R36
`.claude/agents/leader.md` DEBE indicar que, CUANDO un `./init.sh` que ejecuta el
leader fuera de un merge en curso falla y todas sus líneas `[FAIL]` son líneas de
vulnerabilidad sin excepción, el leader inicia la remediación de vulnerabilidades
sin esperar a que el humano la pida, y que con cualquier otro `[FAIL]` para y
reporta como hasta ahora.

### R37 (Q13)
`.claude/agents/leader.md` DEBE indicar que, CUANDO el informe del `implementer`
termina con `**Resultado:** blocked` por líneas de vulnerabilidad sin excepción
ajenas a su feature (R46), el leader inicia la remediación de vulnerabilidades.

### R38
`.claude/agents/leader.md` DEBE fijar la forma de la feature de remediación:
`name` `<yyyyMMddHHmm>-remediar-vulnerabilidades`, `order` igual al menor `order`
de las features existentes menos 1, `status` `pending`, un `title`, una
`description` con las líneas de vulnerabilidad y de excepción por retirar copiadas
de `init` y un criterio de `acceptance` por línea con el texto de `design.md` §8.3.

### R39 (Q9)
`.claude/agents/leader.md` DEBE indicar que una feature de remediación es del
código del sistema y que el leader no pregunta «¿harness o sistema?» para ella.

### R40 (Q1)
`.claude/agents/leader.md` DEBE indicar que la feature de remediación sigue el
flujo de `docs/protocol.md` sin excepciones: `spec_author`, puerta de aprobación
humana, `implementer` (que ejecuta `./init.sh`) y `reviewer`.

### R41 (Q8)
`.claude/agents/leader.md` DEBE indicar que la feature de remediación se trabaja en
su propia rama creada desde `origin/main` con `node scripts/branch_flow.mjs check`,
y que la feature que estuviera en curso queda en su estado, con sus cambios
commiteados, hasta que la remediación llegue a `main` y el humano pida `/sync-main`.

### R42 (Q2, Q12)
`.claude/agents/implementer.md` DEBE indicar que, en una feature de remediación,
el `implementer` sube cada dependencia con una línea de vulnerabilidad con versión
parcheada a la primera versión sin vulnerabilidades y, si es transitiva, sube la
dependencia directa que la trae o, si no basta, fuerza la versión con el mecanismo
del gestor de paquetes.

### R43
`.claude/agents/implementer.md` DEBE indicar que el `implementer` registra en
`process_implementer.md` una sección «Remediación» con una fila por dependencia
subida: `<d>`, paquete, vulnerabilidad, versión anterior, versión elegida, la
evidencia de que es la primera versión sin vulnerabilidades (versiones intermedias
y por qué se descartan) y el mecanismo usado.

### R44
`.claude/agents/implementer.md` DEBE indicar que, tras subir las dependencias, el
`implementer` ejecuta `./init.sh` y copia en la sección «Remediación» las líneas de
la auditoría de cada `<d>` afectada.

### R45
`.claude/agents/reviewer.md` DEBE indicar que, en una feature de remediación, el
`reviewer` comprueba por cada fila de la sección «Remediación» que la versión
elegida es la primera sin vulnerabilidades y que `./init.sh` no imprime líneas de
vulnerabilidad sin excepción para ella, lo registra en una tabla «Remediación» de
`process_reviewer.md` y emite `CHANGES_REQUESTED` si alguna no se cumple.

### R46 (Q13)
`.claude/agents/implementer.md` DEBE indicar que, fuera de una feature de
remediación, una línea de vulnerabilidad sin excepción de una dependencia que la
feature añadió o cuya versión cambió se corrige dentro de la feature (R42), y que
con una línea de vulnerabilidad sin excepción ajena a la feature el `implementer`
no la corrige y termina con `**Resultado:** blocked` copiando esas líneas en su
informe.

## C2 — Vulnerabilidad sin versión parcheada

### R47
`.claude/agents/leader.md` DEBE indicar que, CUANDO hay una línea de
vulnerabilidad sin versión parcheada, el leader, antes de dar de alta la feature
de remediación, le indica al humano que no hay versión que la resuelva, le
pregunta si autoriza registrarla en `<d>docs/ignored-vulnerabilities.md` hasta que
salga el parche (explicándole que `init` la revisa en cada ejecución y que, cuando
salga, se sube la versión y se quita la fila) y, si la autoriza, le pide el
motivo, quién la aprueba y la fecha de revisión (Q11).

### R48
`.claude/agents/leader.md` DEBE indicar que, CUANDO el humano aprueba ignorarla, el
leader registra la intervención (tipo `decisión`) con los ocho datos de la
excepción y añade a la feature de remediación el criterio de `acceptance` de
registrar esa excepción (`design.md` §8.3).

### R49
`.claude/agents/leader.md` DEBE indicar que, SI el humano no aprueba ignorarla, el
leader registra la intervención (tipo `rechazo`), no añade criterio de excepción
para ella y pregunta al humano cómo seguir.

### R50
`.claude/agents/implementer.md` DEBE indicar que el `implementer` añade una fila
al registro de excepciones solo si la intervención del humano que la aprueba está
registrada en `specs/<name>/history.md` y la vulnerabilidad aparece en
`./init.sh` con la línea sin versión parcheada (R20), copiando sus datos y con la
fecha de esa intervención en `Fecha`.

## C6 — Tests hasta el 100% y revisión de su valor

### R51
`.claude/agents/implementer.md` DEBE indicar que, SI `./init.sh` imprime la línea
`[FAIL]` de R8, el `implementer` añade tests hasta que el comando `coverage`
termine con código 0 antes de terminar con `**Resultado:** done`.

### R52 (Q7)
`.claude/agents/implementer.md` DEBE prohibir alcanzar el 100% de cobertura
excluyendo código de la medición, cambiando la configuración de la herramienta
para medir menos o cambiando el comando `coverage` de `harness.json`.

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
`docs/verification.md` DEBE documentar el contrato de cobertura, sus líneas
(R7, R8, R10) y los anti-patrones de R52 y R55.

## Documentos, índice y comentarios

### R57
`docs/verification.md` DEBE documentar, en la subsección de los comandos de
`init`, la clave `coverage`, el orden de R6, el contrato de auditoría con
`HARNESS_AUDIT_REPORT`, la forma del informe de auditoría con un ejemplo, los
motivos de informe no válido y una tabla con cada caso y la línea que imprime
`init` (incluidos los de R3, R4, R7, R8, R10, R11, R15-R33 y R70).

### R58
La sección `## Auditoría de dependencias` de cada `<d>docs/infrastructure.md` DEBE
describir el contrato de auditoría con `HARNESS_AUDIT_REPORT` (que el comando del
gestor de paquetes por sí solo no lo cumple y que se declara un script propio de
`<d>` que lo adapta), remitir a `<d>docs/ignored-vulnerabilities.md` y NO DEBE
decir que el harness no lee la salida de la auditoría.

### R59
La sección `## Tests` de cada `<d>docs/conventions.md` DEBE indicar que la
cobertura exigida es del 100%, que su comando se declara en `harness.json` >
`dev_commands` > `<d>` > `coverage` (hoy `tbd`) y que no se excluye código de la
medición.

### R60
La fila «Verificación» de la tabla «Componentes» de `docs/architecture.md` y el
comentario de `./init.sh` en «Para empezar» de `README.md` DEBEN mencionar los
tests, la cobertura y la auditoría de cada proyecto.

### R61
`docs/structure.md` DEBE mostrar `ignored-vulnerabilities.md` en el árbol de
`<entrada de dev_dirs>/docs/` como documento no obligatorio (sin fila en la tabla
«Documentos obligatorios»), y la fila `<entrada de dev_dirs>docs/` de `AGENTS.md`
y el árbol de `README.md` DEBEN mencionarlo.

### R62
`docs/index.md` DEBE tener entradas para `coverage` (contrato de cobertura),
`HARNESS_AUDIT_REPORT`, `informe de auditoría`, `ignored-vulnerabilities.md`
(registro de excepciones) y `feature de remediación`, y sus entradas de
`dev_commands` y `TBD` DEBEN mencionar la cobertura.

### R63
Los comentarios de `scripts/init.mjs` (cabecera y sección 5) DEBEN describir la
cobertura, el informe de auditoría y el registro de excepciones implementados.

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

> El alta autorizada la cubren R47-R50; la revisión en cada ejecución de `init`,
> R24, R32 y R70; la subida a la versión parcheada y la retirada de la excepción,
> R71-R76.

### R70 (Q16)
CUANDO el informe de auditoría de `<d>` es válido y el registro válido de `<d>`
tiene una excepción con la que no coincide ninguna vulnerabilidad alta o crítica
del informe, `init` DEBE imprimir
`[WARN]  <d>docs/ignored-vulnerabilities.md: excepción sin vulnerabilidad en la auditoría: <Paquete>@<Versión> <CVE o advisory>: quitar la excepción`
sin cambiar su código de salida.

### R71 (Q15)
`.claude/agents/leader.md` DEBE indicar que, CUANDO el `./init.sh` de arranque,
fuera de un merge en curso, imprime alguna línea de excepción por retirar y ningún
`[FAIL]` distinto de las líneas de vulnerabilidad sin excepción, el leader inicia
la remediación de vulnerabilidades sin esperar a que el humano la pida y sin
consultarle antes del alta.

### R72 (Q15)
`.claude/agents/leader.md` DEBE indicar que, CUANDO un `./init.sh` del leader que
no es el de arranque termina con código 0 e imprime líneas de excepción por
retirar, el leader se las comunica al humano y las anota en `### Notas` de la
«Sesión actual» de la feature en curso, sin iniciar la remediación hasta el
siguiente `./init.sh` de arranque.

### R73
`.claude/agents/leader.md` DEBE indicar que la feature de remediación incluye, por
cada línea de excepción por retirar que imprimió el `./init.sh` que la origina, el
criterio de `acceptance` de `design.md` §8.3: subir el paquete a la primera versión
sin vulnerabilidades y quitar la excepción, para una línea de parche disponible; y
quitar la excepción, para una línea de excepción sin vulnerabilidad.

### R74
`.claude/agents/implementer.md` DEBE indicar que, en una feature de remediación,
por cada criterio de quitar una excepción (R73) el `implementer` sube el paquete
con la regla de R42 si el criterio viene de una línea de parche disponible, borra
la fila de esa excepción de `<d>docs/ignored-vulnerabilities.md`, la registra en la
sección «Remediación» de `process_implementer.md` con la excepción quitada y
comprueba que `./init.sh` no imprime para ese paquete líneas de vulnerabilidad sin
excepción ni líneas de excepción por retirar.

### R75
`.claude/agents/implementer.md` DEBE indicar que el `implementer` borra filas del
registro de excepciones solo por los criterios de R73 de una feature de
remediación y que, fuera de ellos, no actúa sobre las líneas de excepción por
retirar.

### R76
`.claude/agents/reviewer.md` DEBE indicar que, en una feature de remediación, el
`reviewer` comprueba por cada criterio de quitar una excepción (R73) que
`git diff origin/main...HEAD -- <d>docs/ignored-vulnerabilities.md` solo borra las
filas de esos criterios, que en los de una línea de parche disponible la versión
elegida es la primera sin vulnerabilidades y que su `./init.sh` no imprime para
ese paquete líneas de vulnerabilidad sin excepción ni líneas de excepción por
retirar; lo registra en la tabla «Remediación» de `process_reviewer.md` y emite
`CHANGES_REQUESTED` si alguna no se cumple.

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
| 10 | R15 (`_comment` de `harness.json`) | **Modificado**: describe `coverage`, `HARNESS_AUDIT_REPORT` y el registro | R2 |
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
| 10 | R64, R65 (árbol de `docs/structure.md`, `AGENTS.md`, `README.md`) | Se mantienen y se amplían con `ignored-vulnerabilities.md` | R61 |
| 10 | R20, R41, R42, R43, R44, R51, R53 | Se mantienen | R13, R26 |
| 7 | R1 (`git ls-files frontend backend`; diez archivos tras la feature 10) | **Modificado**: doce archivos, con los dos `ignored-vulnerabilities.md` | R27 |
