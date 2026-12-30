# Requirements — 59-cubrir-envoltorios-subshells-y-grupos-en-el-guard

> **Ámbito: harness.** La evidencia de cada `R<n>` es una comprobación reproducible
> (`docs/verification.md`, «Verificación del harness»), no un test.
>
> **Estado de partida** (medido el 2026-12-30 con el `command` real de `PreToolUse` sobre
> el guard de `c16e765`): se **permiten** `timeout 5 rm README.md`,
> `nice sort -o README.md x`, `find docs -exec rm {} \;`, `(git commit -m x)` de un
> agente que no es el leader y `(rm README.md)`. Todos los códigos, en `design.md` §5.
>
> **Pedido de cambio del 2026-12-30** (P1-P3, `history.md`, «Intervenciones del humano»): los
> demás envoltorios y lo que escriben `find` y `time` se resuelven en esta feature. Sus
> requirements son R29-R36, en la sección A2.

## Cobertura de los criterios de aceptación

| C | Criterio (`acceptance`) | Requirements |
|---|-------------------------|--------------|
| C1 | Un comando precedido por un envoltorio se analiza como el comando que envuelve | R1-R9, R12, R35 |
| C2 | Un `git commit`, `push`, `merge` o `pull` dentro de `( … )` o de `{ …; }` de un agente que no es el leader se bloquea | R10, R11, R12 |
| C3 | Una redirección o una escritura real hacia una ruta protegida se sigue bloqueando, sin regresiones | R13, R14, R16, R19 |
| C4 | Sin regresiones sobre el corpus de los issues #24, #33 y #34 | R15, R16, R17, R18, R19 |
| C5 | Lo que se decida no corregir queda en «Limitaciones conocidas» | R21, R22 |
| P1 | `stdbuf`, `setsid`, `watch`, `exec`, y `env`, `sudo` o `command` con opciones, se analizan como el comando que envuelven | R29-R32, R36 |
| P2 | `find docs -delete`, `find -fprint README.md` y `/usr/bin/time -o README.md` se bloquean | R33, R34 |
| P3 | Sin regresiones sobre los corpus anteriores | R16-R19 |
| — | Historia («los que van dentro de subshells o grupos», «escriba fuera de su ámbito») | R13, R14 |
| — | Transversales: documentación, draft de enforcement y verificación | R20, R23-R28 |

## Glosario

- **Envoltorio:** los comandos de R1, R3, R29, R30 y R31, también con ruta
  (`/usr/bin/time`) o `.exe`.
- **Comando envuelto:** el que ejecuta el envoltorio, sin las opciones ni los argumentos
  propios de este (en `timeout -k 3 5 rm x`, `rm x`).
- **Subshell y grupo:** `( … )` y `{ …; }` sin comillas ni escapes.
- **Subcomandos de control:** `git commit`, `git push`, `git merge` y `git pull`.
- **Reglas del guard:** rutas protegidas, archivos de enforcement, `agent_write_paths`,
  regla de scope y subcomandos de control.
- **Bloquea / permite:** el guard sale con código 2 / 0 para esa llamada.
- **Guard anterior:** `.claude/hooks/guard.mjs` del commit
  `git merge-base origin/main HEAD` (hoy `c16e765`).
- **Corpus:** las tablas de `design.md` §5.
- **P1-P3:** los tres puntos del pedido de cambio del humano.
- **Corpus anteriores:** los casos de `design.md` de las features 24 (§6), 33 (§6.1 y
  §6.2), 34 (§6), 47 (§5) y 64 (§6), con el esperado de su guard nuevo.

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
siguen bloqueándose») va detrás de un envoltorio, en un subshell o en un grupo, el guard
DEBE tratar los heredocs del comando como si fuera el comando del segmento.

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
separado o pegado a la opción, el guard DEBE analizar ese texto como el de `sh -c`.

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
SI un segmento da lugar a más de 1000 comandos envueltos posibles ENTONCES el guard DEBE
bloquear la llamada sin seguir analizándola.

### R36
CUANDO `parallel` o `su` es el comando de un segmento, el guard DEBE tratar los heredocs
del comando como los de un shell.

## B — Subcomandos de control (C1, C2)

### R10
CUANDO un agente que no es el leader ejecuta con `Bash` un subcomando de control dentro
de un subshell o de un grupo, de cualquier nivel (anidados, en una función, en una
sustitución o en el texto de `bash -c`), el guard DEBE bloquear la llamada.

### R11
CUANDO un agente que no es el leader ejecuta con `PowerShell` un subcomando de control
dentro de `( … )` o de un bloque `{ … }`, el guard DEBE bloquear la llamada.

### R12
CUANDO un agente que no es el leader ejecuta con `Bash` un subcomando de control detrás de
un envoltorio o de una palabra reservada (`if`, `then`, `elif`, `else`, `while`, `until`,
`do`, `coproc` o `!`), el guard DEBE bloquear la llamada.

## C — Escrituras en subshells y grupos (historia, C3)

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
SI un paréntesis, una llave o un envoltorio aparece solo dentro de un literal enmascarado
o de un cuerpo de heredoc que es texto inerte ENTONCES el guard NO DEBE analizar como
comando lo que contiene.

## D — Sin regresiones (C3, C4)

### R16
CUANDO el guard anterior bloquea una llamada, el guard nuevo DEBE bloquearla.

### R17
CUANDO el guard nuevo evalúa un caso del corpus, DEBE dar el código de su columna
«Nuevo».

### R18
CUANDO el guard nuevo evalúa un caso de los corpus anteriores, un caso obligatorio de
`docs/verification.md` o una fila E1-E44 del «Catálogo de copias hacia fuera del
repositorio», DEBE dar el código que ese caso o fila tiene como esperado.

### R19
CUANDO el `implementer` termina y cuando el `reviewer` emite su veredicto, el informe de
cada uno DEBE registrar la comparación diferencial de `design.md` §6.2, con los controles
bloqueados por el guard anterior, el total de casos, las diferencias y ninguna regresión
(anterior 2, nuevo 0).

## E — Documentación (C5)

### R20
`docs/enforcement.md` DEBE describir cómo analiza el guard los envoltorios, los subshells
y los grupos, con los textos de `design.md` §4.1.

### R21
`docs/enforcement.md`, en «Limitaciones conocidas», DEBE listar lo que esta feature decide
no corregir y sus bloqueos de más, con los textos de `design.md` §4.2.

### R22
`docs/enforcement.md`, en «Limitaciones conocidas», NO DEBE seguir presentando como no
detectado lo que esta feature detecta: los envoltorios y los subcomandos de control en
`( … )` o `{ …; }` que remitían al issue #59, la continuación de línea entre `git` y
`push`, y la sustitución de proceso de entrada.

### R23
`docs/verification.md`, punto 3, DEBE incluir en los casos obligatorios del guard las filas
de `design.md` §4.3, además de las que ya tiene.

## F — Draft, verificación y cierre

### R24
El cambio de `.claude/hooks/guard.mjs` DEBE hacerse por el draft de enforcement, que
promueve el humano, sin que ningún agente modifique el archivo en su sitio.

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
| `64-hacer-el-push-de-la-rama-de-la-feature-de-forma-automatica-y-pedir-autorizacion-solo-para-el-alta-del-pr` | R28 (solo la frase de los envoltorios y el issue #59 de su `design.md` §4.4) | R21, R22 | El guard ya analiza los envoltorios; la frase deja de ser cierta |
| `24-corregir-el-guard-con-la-redaccion-de-r55-y-el-readme` | R4 (solo si el shell o el intérprete va tras un envoltorio, en un subshell o en un grupo, o si un segmento es `parallel` o `su`) | R7, R36 | El cuerpo de un heredoc del comando deja de ser texto inerte también en ese caso |
| `34-cerrar-el-hueco-de-sort-o-y-output-en-el-guard-y-sus-falsos-positivos-pendientes` | R21 (solo si el shell o el intérprete va tras un envoltorio, en un subshell o en un grupo, o si un segmento es `parallel` o `su`) | R7, R36 | Ídem, para el heredoc que consume `git commit -F -` |
| `3-migrar-los-scripts-del-harness-de-python-a-node-js` | R51 (solo si el comando tiene un shell o un intérprete tras un envoltorio, en un subshell o en un grupo, o un segmento `parallel` o `su`) | R7, R36 | Ídem |
