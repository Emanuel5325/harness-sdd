# Requirements — 59-cubrir-envoltorios-subshells-y-grupos-en-el-guard

> **Ámbito: harness.** La evidencia de cada `R<n>` es una comprobación reproducible
> (`docs/verification.md`, «Verificación del harness»), no un test.
>
> **Estado de partida** (medido el 2026-12-30 sobre el guard de `main`, `7f07b65`): se
> **permiten** `timeout 5 rm README.md`, `nice sort -o README.md x`,
> `find docs -exec rm {} \;`, `(git commit -m x)` de un agente que no es el leader,
> `(rm README.md)` y `if true; then rm README.md; fi`. Todos los códigos, en `design.md` §5.
>
> **Tercera versión.** R1-R36 conservan su número. Cambian R7, R12, R15, R16, R18, R20-R23, R30,
> R35 y R36; son nuevos R37-R42. Motivos: el criterio de `do`, `then` y `else`, la feature 52 (ya
> en `main`), el informe del `implementer` y R22, que dejó de cumplirse al integrar `main`.

## Cobertura de los criterios de aceptación

| C | Criterio (`acceptance`) | Requirements |
|---|-------------------------|--------------|
| C1 | Un comando precedido por un envoltorio se analiza como el comando que envuelve | R1-R9, R12, R35, R38, R41 |
| C2 | Un `git commit`, `push`, `merge` o `pull` dentro de `( … )` o de `{ …; }` de un agente que no es el leader se bloquea | R10, R11, R12 |
| C3 | Un comando tras `do`, `then` o `else` se analiza como el comando escrito directamente | R12, R37 |
| C4 | Una redirección o una escritura real hacia una ruta protegida se sigue bloqueando, sin regresiones | R13, R14, R16, R19, R40 |
| C5 | Sin regresiones sobre el corpus de los issues #24, #33 y #34 | R15, R16, R17, R18, R19, R39, R42 |
| C6 | Lo que se decida no corregir queda en «Limitaciones conocidas» | R21, R22 |
| P1 | `stdbuf`, `setsid`, `watch`, `exec`, y `env`, `sudo` o `command` con opciones, se analizan como el comando que envuelven | R29-R32, R36 |
| P2 | `find docs -delete`, `find -fprint README.md` y `/usr/bin/time -o README.md` se bloquean | R33, R34 |
| P3 | Sin regresiones sobre los corpus anteriores | R16-R19 |
| — | Historia («los que van dentro de subshells o grupos», «escriba fuera de su ámbito») | R13, R14 |
| — | Transversales: documentación, draft de enforcement y verificación | R20, R23-R28, R40 |

## Glosario

- **Envoltorio:** los comandos de R1, R3, R29, R30 y R31, también con ruta
  (`/usr/bin/time`) o `.exe`.
- **Comando envuelto:** el que ejecuta el envoltorio, sin las opciones ni los argumentos
  propios de este (en `timeout -k 3 5 rm x`, `rm x`).
- **Subshell y grupo:** `( … )` y `{ …; }` sin comillas ni escapes.
- **Palabra reservada:** `if`, `then`, `elif`, `else`, `while`, `until`, `do`, `coproc` o `!`
  al principio de un segmento de `Bash`.
- **Subcomandos de control:** `git commit`, `git push`, `git merge` y `git pull`.
- **Reglas del guard:** rutas protegidas, archivos de enforcement, `agent_write_paths`,
  regla de scope y subcomandos de control.
- **Bloquea / permite:** el guard sale con código 2 / 0 para esa llamada.
- **Guard anterior:** `.claude/hooks/guard.mjs` del commit
  `git merge-base origin/main HEAD` (hoy `7f07b65`, que incluye la feature 52).
- **Definición, llamada y expansión:** las de la feature 52 (funciones y alias escritos en el
  propio comando).
- **Corpus:** las tablas de `design.md` §5.
- **P1-P3:** los tres puntos del pedido de cambio del humano (`history.md`, 2026-12-30).
- **Corpus anteriores:** los casos de `design.md` de las features 24 (§6), 33 (§6.1 y
  §6.2), 34 (§6), 47 (§5), 52 (§3.6) y 64 (§6), con el esperado de su guard nuevo.

## A — Envoltorios (C1)

### R1
CUANDO un segmento de un comando `Bash`, de cualquier nivel de análisis, empieza por
`timeout`, `nice`, `nohup`, `time` o `xargs`, el guard DEBE aplicar sus reglas también al
comando envuelto, como si fuera un segmento propio.

### R2
SI el envoltorio de R1 o de R29 lleva una opción que el guard no reconoce (p. ej.
`timeout --sig KILL 5 rm README.md`) ENTONCES el guard DEBE analizar como comando
envuelto cada uno de los finales posibles de sus argumentos.

### R3
CUANDO un segmento de un comando `Bash` empieza por `find`, el guard DEBE aplicar sus
reglas al comando de cada `-exec`, `-execdir`, `-ok` y `-okdir`, terminado en `\;`, `';'`
o `{} +`.

### R4
CUANDO el comando de R3 contiene `{}`, el guard DEBE analizarlo con `{}` sustituido por
cada ruta de partida del `find` (`.` si no tiene) y por un archivo de dentro de ella.

### R5
CUANDO el comando envuelto por `xargs` recibe argumentos de la entrada estándar (al final
o en la marca de `-I`, `-i` o `--replace`), el guard DEBE analizarlo con un argumento
desconocido en ese lugar, que como destino de escritura trata igual que una variable sin
expandir: una ruta del repositorio que no está en la lista de ningún agente.

### R6
CUANDO el comando envuelto es a su vez un envoltorio o lleva delante `VAR=`, `sudo`,
`env` o `command`, el guard DEBE analizar también el comando que queda dentro.

### R7
CUANDO un shell o un intérprete que ejecuta texto (`docs/enforcement.md`, «Casos que
siguen bloqueándose») va detrás de un envoltorio o de una palabra reservada, en un subshell o
en un grupo, el guard DEBE tratar los heredocs del comando como si fuera el comando del
segmento.

### R8
CUANDO un segmento de un comando `PowerShell` empieza por un envoltorio, el guard DEBE
aplicar sus reglas también al comando envuelto.

### R9
SI ni el comando envuelto ni el resto de la llamada incumplen una regla del guard (p. ej.
`timeout 60 ./init.sh` o `timeout 5 cp harness.json <dir>/h.json`) ENTONCES el guard NO
DEBE bloquear la llamada por llevar un envoltorio, salvo por lo que añaden R2, R5, R31, R32
y R35.

## A2 — Otros envoltorios y lo que escriben (pedido de cambio)

### R29
CUANDO un segmento de un comando `Bash` empieza por `stdbuf`, `setsid`, `watch`, `exec`,
`env`, `sudo` o `command`, con o sin opciones, el guard DEBE aplicar sus reglas también al
comando envuelto, salvo con `command -v` y `command -V`, que no ejecutan nada.

### R30
CUANDO `env -S` (`--split-string`) o `su -c` (`--command`) traen el comando como texto,
separado o pegado a la opción, el guard DEBE analizar ese texto como el de `sh -c`, seguido, solo
en `env -S`, de los argumentos que van detrás.

### R41
SI `su -c` lleva argumentos detrás del texto del comando (`su -c 'cp harness.json <dir>/h.json' u`)
ENTONCES el guard NO DEBE leerlos como parte de ese comando.

### R31
CUANDO un segmento empieza por `parallel`, `flock`, `ionice`, `chrt`, `taskset`, `chroot`,
`doas`, `strace`, `busybox`, `winpty` o `builtin`, el guard DEBE analizar como comando
envuelto cada uno de los finales posibles de sus argumentos, con el argumento desconocido
de R5 en el caso de `parallel`.

### R32
SI entre el nombre de un envoltorio y su comando hay una variable o una sustitución sin
expandir (`nice $N rm README.md`) ENTONCES el guard DEBE analizar como comando envuelto
cada uno de los finales posibles de sus argumentos.

### R33
CUANDO un `find` lleva `-delete`, el guard DEBE tratarlo como un borrado de cada ruta de
partida (`.` si no tiene) y de un archivo de dentro de ella.

### R34
CUANDO un `find` lleva `-fprint`, `-fprint0`, `-fprintf` o `-fls`, o un `time` lleva `-o` u
`--output`, el guard DEBE tratar el archivo de esa opción como un destino de escritura.

### R35
SI un segmento da lugar a más de 1000 comandos envueltos posibles, o una llamada a más de
20 000 en total (contando las expansiones de funciones y alias), ENTONCES el guard DEBE bloquear
la llamada sin seguir analizándola.

### R36
CUANDO `parallel` o `su` es el comando de un segmento, el guard DEBE tratar los heredocs
del comando como los de un shell.

## B — Subcomandos de control y palabras reservadas (C1, C2, C3)

### R10
CUANDO un agente que no es el leader ejecuta con `Bash` un subcomando de control dentro
de un subshell o de un grupo, de cualquier nivel (anidados, en una función, en una
sustitución o en el texto de `bash -c`), el guard DEBE bloquear la llamada.

### R11
CUANDO un agente que no es el leader ejecuta con `PowerShell` un subcomando de control
dentro de `( … )` o de un bloque `{ … }`, el guard DEBE bloquear la llamada.

### R12
CUANDO un agente que no es el leader ejecuta con `Bash` un subcomando de control detrás de
un envoltorio o de una palabra reservada, el guard DEBE bloquear la llamada.

### R37
CUANDO un segmento de un comando `Bash`, de cualquier nivel de análisis, empieza por una palabra
reservada (`do`, `then`, `else` y las demás del glosario), el guard DEBE aplicar al comando que
la sigue las mismas reglas que si estuviera escrito directamente.

## C — Escrituras en subshells y grupos (historia, C4)

### R13
CUANDO un comando `Bash` tiene un subshell, un grupo o una sustitución de proceso, el
guard DEBE aplicar sus reglas a los comandos y a las redirecciones de dentro, sin el
paréntesis ni la llave en los nombres ni en las rutas, y con las líneas unidas si
continúan con `\`.

### R14
CUANDO un comando `PowerShell` tiene comandos entre paréntesis, el guard DEBE aplicarles
sus reglas, contando todos los argumentos de una copia entre paréntesis o tras un
envoltorio, como ya hace en un bloque `{ }`.

### R15
SI un paréntesis, una llave, un envoltorio o una palabra reservada aparece solo dentro de un
literal enmascarado o de un cuerpo de heredoc que es texto inerte ENTONCES el guard NO DEBE
analizar como comando lo que contiene.

### R42
SI un paréntesis abre la asignación de una lista de `Bash` (`a=(rm README.md)`) ENTONCES el guard
NO DEBE analizar como comando los elementos de la lista, salvo las sustituciones que contenga.

## C2 — Funciones y alias de la feature 52 (C1, C3, C4)

### R38
CUANDO la expansión de una función o de un alias contiene un envoltorio, un subshell, un grupo o
una palabra reservada, el guard DEBE aplicar a esa expansión R1-R14, R29-R34 y R37.

### R39
SI la expansión de una llamada, ya resuelta, no incumple ninguna regla del guard ENTONCES el guard
NO DEBE bloquearla por lo que su cuerpo, leído sin los argumentos, tiene en un grupo, un subshell,
tras un envoltorio o tras una palabra reservada, salvo que el guard anterior la bloquee.

## D — Sin regresiones (C4, C5)

### R16
CUANDO el guard anterior bloquea una llamada, el guard nuevo DEBE bloquearla.

### R17
CUANDO el guard nuevo evalúa un caso del corpus, DEBE dar el código de su columna
«Nuevo».

### R18
CUANDO el guard nuevo evalúa un caso de los corpus anteriores, un caso obligatorio de
`docs/verification.md` (también los de la feature 52) o una fila E1-E44 del «Catálogo de copias
hacia fuera del repositorio», DEBE dar el código que ese caso o fila tiene como esperado, salvo en
L02 y L08 de la feature 52, que eran los huecos que esta feature cierra y pasan a 2.

### R19
CUANDO el `implementer` termina y cuando el `reviewer` emite su veredicto, el informe de
cada uno DEBE registrar la comparación diferencial de `design.md` §6.2, con los controles
bloqueados por el guard anterior, el total de casos, las diferencias y ninguna regresión
(anterior 2, nuevo 0).

## E — Documentación (C6)

### R20
`docs/enforcement.md` DEBE describir cómo analiza el guard los envoltorios, los subshells,
los grupos y las palabras reservadas, con los textos de `design.md` §4.1.

### R21
`docs/enforcement.md`, en «Limitaciones conocidas», DEBE listar lo que esta feature decide
no corregir y sus bloqueos de más, con los textos de `design.md` §4.2.

### R22
`docs/enforcement.md`, en «Limitaciones conocidas», NO DEBE presentar como no detectado lo que el
guard nuevo detecta: los envoltorios y los subcomandos de control en `( … )` o `{ …; }`, la
continuación de línea entre `git` y `push`, la sustitución de proceso de entrada, la escritura
detrás de una palabra reservada o del patrón de un `case` y, en la viñeta «Funciones y alias que no
se detectan», el envoltorio dentro de un cuerpo.

### R23
`docs/verification.md`, punto 3, DEBE incluir en los casos obligatorios del guard las filas
nuevas de `design.md` §4.3, además de todas las que ya tiene (las de esta feature y las de la 52).

## F — Draft, verificación y cierre

### R24
El cambio de `.claude/hooks/guard.mjs` DEBE hacerse por el draft de enforcement, que
promueve el humano, sin que ningún agente modifique el archivo en su sitio.

### R40
El draft de `.claude/hooks/guard.mjs` DEBE conservar los cambios que `origin/main` hizo en ese
archivo (feature 52), sin marcadores de conflicto.

### R25
CUANDO el `implementer` termina y cuando el `reviewer` emite su veredicto, el informe de
cada uno DEBE registrar, sobre una raíz de `stage` con la rama de la feature activa, el
resultado de cada caso de R17 y R18.

### R26
CUANDO el humano promueve el draft, el leader DEBE registrar en la nota de comprobación de
`history.md` la prueba de guards con agentes reales de `design.md` §6.3.

### R27
`process_implementer.md` y `process_reviewer.md` DEBEN incluir una comprobación
reproducible (comando o inspección, resultado esperado y obtenido) por cada `R<n>`; lo que
necesita las reglas activas figura como pendiente de la comprobación posterior.

### R28
CUANDO la feature se cierra, `./init.sh` DEBE terminar con código 0 y sin la carpeta
`specs/59-cubrir-envoltorios-subshells-y-grupos-en-el-guard/draft/`.

## Requisitos reemplazados

| Feature de origen | R<n> reemplazado | R<n> que lo sustituye | Motivo |
|-------------------|------------------|-----------------------|--------|
| `52-reconocer-funciones-y-alias-en-el-guard-y-rebasar-los-drafts-de-enforcement-desfasados` | R14 (solo, en su `design.md` §3.9, que dentro de un cuerpo no se detecta un comando con un envoltorio) | R21, R22, R38 | El guard ya analiza el envoltorio dentro de un cuerpo; la frase deja de ser cierta |
| `52-reconocer-funciones-y-alias-en-el-guard-y-rebasar-los-drafts-de-enforcement-desfasados` | R9 (solo si la expansión tiene un envoltorio al que se aplican R2, R5, R31, R32 o R35, o un comentario con paréntesis) | R2, R5, R31, R32, R35, R38 | Son los bloqueos de más de los envoltorios, que valen también dentro de una función: `f() { strace grep -rn rm "$1"; }; f README.md` solo lee y se bloquea |
| `64-hacer-el-push-de-la-rama-de-la-feature-de-forma-automatica-y-pedir-autorizacion-solo-para-el-alta-del-pr` | R28 (solo la frase de los envoltorios y el issue #59 de su `design.md` §4.4) | R21, R22 | El guard ya analiza los envoltorios; la frase deja de ser cierta |
| `24-corregir-el-guard-con-la-redaccion-de-r55-y-el-readme` | R4 (solo si el shell o el intérprete va tras un envoltorio o una palabra reservada, en un subshell o en un grupo, o si un segmento es `parallel` o `su`) | R7, R36 | El cuerpo de un heredoc del comando deja de ser texto inerte también en ese caso |
| `34-cerrar-el-hueco-de-sort-o-y-output-en-el-guard-y-sus-falsos-positivos-pendientes` | R21 (solo si el shell o el intérprete va tras un envoltorio o una palabra reservada, en un subshell o en un grupo, o si un segmento es `parallel` o `su`) | R7, R36 | Ídem, para el heredoc que consume `git commit -F -` |
| `3-migrar-los-scripts-del-harness-de-python-a-node-js` | R51 (solo si el comando tiene un shell o un intérprete tras un envoltorio o una palabra reservada, en un subshell o en un grupo, o un segmento `parallel` o `su`) | R7, R36 | Ídem |
