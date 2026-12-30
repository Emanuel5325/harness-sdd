# Requirements — 52-reconocer-funciones-y-alias-en-el-guard-y-rebasar-los-drafts-de-enforcement-desfasados

> **Ámbito: harness** (`scope` de `feature.json`). La evidencia de cada `R<n>` es una
> comprobación reproducible (`design.md` §7), no un test.
>
> **Estado de partida** (2026-12-30, guard de `c16e765`): los dos problemas del issue
> siguen. De los 52 casos de `design.md` §3.6, 34 no dan hoy el resultado esperado, y
> `command` imprime la línea de promoción aunque `origin/main` haya cambiado el mismo
> archivo. El caso concreto de la feature 33 ya no aplica: su rama está integrada.

## Glosario

- **Bloquea / permite:** el guard sale con código 2 / 0 para esa llamada.
- **Definición:** una función de Bash (`f() { … }`, `f() ( … )`, `function f { … }`), un
  `alias n=v` de Bash, una función o `filter` de PowerShell, o un `Set-Alias`,
  `New-Alias`, `sal` o `nal`, escrita en el propio comando.
- **Llamada:** un segmento del mismo comando cuyo nombre de comando es el de una
  definición.
- **Expansión:** el cuerpo de la función con los argumentos de la llamada en lugar de sus
  parámetros, o el valor del alias seguido de los argumentos de la llamada.
- **Sin resolver:** una parte de la expansión que conserva una variable o una sustitución
  (`$a`, `$(…)`), porque el guard no conoce su valor.
- **Guard anterior:** `.claude/hooks/guard.mjs` y `scripts/harness_common.mjs` de
  `git merge-base origin/main HEAD` (hoy `c16e765`).
- **`<name>`**, **draft**, **draft pendiente** e **id del draft**: los de la feature 32.
- **Draft pendiente desfasado:** un draft con algún destino pendiente que `origin/main`
  cambió desde el punto en que se separó la rama, y cuya versión de `origin/main` no es la
  de `HEAD`. No es el «draft propio desfasado» de la feature 44, que ya está promovido y
  lo borra `merge-prune`.
- **Apartar:** quitar del árbol de trabajo un draft ya commiteado para poder hacer el
  merge. Su contenido queda en el **commit de apartado**, el `HEAD` de ese momento.
- **Rebasar:** volver a crear el draft apartado combinando, por cada destino, la propuesta
  del draft con lo que cambió `origin/main` (fusión de tres vías).

## Cobertura de los criterios de aceptación

| C | Criterio (`acceptance`, resumido) | Requirements |
|---|-----------------------------------|--------------|
| C1 | Un comando que define una función o un alias y la llama se analiza como si el cuerpo se ejecutara, o se bloquea si toca una ruta protegida | R1-R11 |
| C2 | `docs/verification.md` incluye un caso de `Bash` y uno de `PowerShell` | R12 |
| C3 | `docs/enforcement.md` documenta la regla o la limitación | R13, R14 |
| C4 | El flujo detecta el draft desfasado y lo rebasa antes de promoverlo | R15-R39 |
| C5 | La comprobación reproducible incluye el caso del draft desfasado | R40 |
| — | Entrega por el draft, verificación y cierre | R41-R45 |

## A — Funciones y alias en el guard (C1)

### R1
CUANDO un comando `Bash` define una función y la llama, el guard DEBE aplicar a su
expansión las mismas reglas que a un comando escrito directamente: rutas protegidas,
archivos de enforcement, `agent_write_paths` y regla de scope.

### R2
CUANDO un comando `Bash` define un alias y lo llama, el guard DEBE aplicar a su expansión
las mismas reglas que a un comando escrito directamente.

### R3
CUANDO un comando `PowerShell` define un alias con `Set-Alias`, `New-Alias`, `sal` o `nal`
(por posición o con `-Name` y `-Value`) y lo llama, sin distinguir mayúsculas, el guard
DEBE aplicar a su expansión las mismas reglas que a un comando escrito directamente.

### R4
CUANDO un comando `PowerShell` define una función o un `filter` y la llama, el guard DEBE
aplicar a su expansión (`$args`, `@args` y `$args[<n>]` sustituidos) las mismas reglas que
a un comando escrito directamente.

### R5
CUANDO la expansión ejecuta `git commit`, `git push`, `git merge` o `git pull`, el guard
DEBE decidir como con ese comando escrito directamente, también si el subcomando llega
como argumento de la llamada.

### R6
SI una escritura de la expansión, o su nombre de comando, queda sin resolver y algún
argumento de la llamada es una ruta que el agente no puede modificar por ser protegida (o,
para el `implementer`, de enforcement) ENTONCES el guard DEBE bloquear.

### R7
SI una definición no tiene ninguna llamada detectada ENTONCES el guard DEBE analizar su
cuerpo o su valor tal como está escrito.

### R8
CUANDO la definición o la llamada están en un texto que el guard ya analiza como comando
(`bash -c`, `eval`, una sustitución, `iex`, un bloque) o en el cuerpo de otra definición,
el guard DEBE aplicar R1-R7.

### R9
CUANDO la expansión, ya resuelta, solo lee rutas protegidas o solo escribe donde el agente
puede, el guard DEBE permitir la llamada, salvo que el guard anterior la bloquee.

### R10
CUANDO las definiciones de un comando se llaman a sí mismas o entre ellas, el guard DEBE
terminar y decidir con un número acotado de expansiones.

### R11
SI el guard anterior bloquea un comando ENTONCES el guard nuevo DEBE bloquearlo.

## B — Documentación del guard (C2, C3)

### R12
La tabla de casos obligatorios del guard de `docs/verification.md`, punto 3, DEBE incluir
las filas de `design.md` §3.7: función y alias, en `Bash` y en `PowerShell`, con al menos
un caso bloqueado y uno permitido en cada herramienta.

### R13
`docs/enforcement.md` DEBE documentar la regla de R1-R10 en la subsección «Funciones y
alias definidos en el comando», con el contenido de `design.md` §3.8.

### R14
`docs/enforcement.md`, «Limitaciones conocidas», DEBE listar las formas de función o alias
que el guard no detecta y los bloqueos de más, con el contenido de `design.md` §3.9.

## C — Detectar el desfase (C4)

### R15
CUANDO se ejecuta `node scripts/draft_flow.mjs stale <name>` con un draft pendiente
desfasado, el sistema DEBE imprimir, en orden de ruta, una línea
`[PEND]  <destino> (<nuevo|modificado|borrar>; cambió en origin/main)` por cada destino
desfasado y salir con código 1.

### R16
CUANDO se ejecuta `stale <name>` con un draft válido (o sin draft) que no está desfasado,
el sistema DEBE imprimir `[OK]    draft de <name>: al día con origin/main` y salir con
código 0.

### R17
SI hay un merge en curso, el draft no es válido o no existe `refs/remotes/origin/main`
ENTONCES `stale` DEBE salir con código 2 y el motivo en stderr.

### R18
SI se ejecuta `command <name>` con un draft pendiente aprobado y desfasado ENTONCES el
sistema DEBE salir con código 1, sin imprimir la línea de promoción y con un mensaje en
stderr que empiece por `[harness] draft desfasado respecto de origin/main:` y nombre los
destinos.

### R19
SI se ejecuta `command <name>` con un draft pendiente aprobado que tiene marcadores de
conflicto ENTONCES el sistema DEBE salir con código 1, sin imprimir la línea de promoción y
con un mensaje en stderr que empiece por `[harness] draft con marcadores de conflicto:`.

### R20
SI no existe `refs/remotes/origin/main` al ejecutar `command <name>` ENTONCES el sistema
DEBE avisar en stderr de que no comprueba el desfase, sin cambiar la salida estándar ni el
código que daría sin esa comprobación.

## D — Apartar y rebasar el draft (C4)

### R21
CUANDO se ejecuta `node scripts/draft_flow.mjs park <name>` con un draft pendiente y
commiteado, el sistema DEBE borrar `specs/<name>/draft/` del árbol de trabajo, imprimir
`[OK]    draft de <name> apartado en <hash completo de HEAD>` y salir con código 0.

### R22
SI el draft no está pendiente o tiene cambios sin commitear (código 1), o si hay un merge
en curso o el draft no es válido (código 2) ENTONCES `park` DEBE salir con ese código sin
borrar nada.

### R23
CUANDO se ejecuta `node scripts/draft_flow.mjs rebase <name> <commit>`, con `<commit>` el
de apartado, el sistema DEBE crear cada archivo de draft según la tabla de `design.md`
§4.4, de modo que contenga los cambios del draft y los de `origin/main`.

### R24
CUANDO `rebase` termina sin conflictos, el sistema DEBE imprimir una línea `[OK]` por
destino y salir con código 0.

### R25
SI los cambios del draft y los de `origin/main` chocan en un destino ENTONCES `rebase` DEBE
conservar en el draft las dos versiones entre marcadores de conflicto (o, si uno de los dos
lados borra el archivo, la propuesta del draft), imprimir su línea `[PEND]` con el motivo y
salir con código 1.

### R26
CUANDO `rebase` se ejecuta sin que `HEAD` haya cambiado ningún destino desde el commit de
apartado, el draft creado DEBE tener el mismo id que el apartado.

### R27
SI hay un merge en curso o `<commit>` no es un antecesor de `HEAD` con
`specs/<name>/draft/` (código 2), o si `specs/<name>/draft/` ya existe (código 1) ENTONCES
`rebase` DEBE salir con ese código sin crear ni modificar nada.

### R28
Los subcomandos `stale`, `park` y `rebase` NO DEBEN modificar ningún archivo del
repositorio fuera de `specs/<name>/draft/`.

## E — Flujo (C4)

### R29
`.claude/agents/leader.md` DEBE ordenar al leader ejecutar `git fetch origin` y
`stale <name>` con el draft pendiente en dos momentos: antes de lanzar al reviewer y antes
de pedir la promoción.

### R30
CUANDO `stale` sale con código 1, `.claude/agents/leader.md` DEBE ordenar al leader, sin
pedir permiso pero avisando al humano, seguir en orden los pasos de `design.md` §5.1:
apartar, commitear, `/sync-main`, rebasar y commitear.

### R31
CUANDO `rebase` sale con código 0, `.claude/agents/leader.md` DEBE ordenar al leader lanzar
una revisión del draft rebasado, en la misma vuelta, antes de pedir la promoción.

### R32
CUANDO `rebase` sale con código 1, `.claude/agents/leader.md` DEBE ordenar al leader lanzar
al implementer para que resuelva los conflictos en el draft: en la misma vuelta si el
reviewer aún no se pronunció en ella, y en la vuelta siguiente si ya había `APPROVED`.

### R33
SI el merge se aborta con un draft apartado ENTONCES `.claude/agents/leader.md` DEBE ordenar
al leader restaurar el draft con `rebase` y consultar al humano, sin pedir la promoción.

### R34
MIENTRAS hay un draft apartado sin rebasar, el leader NO DEBE lanzar la revisión de la
feature ni su cierre.

### R35
SI `git fetch origin` falla o `stale` sale con código 2 ENTONCES el leader DEBE parar y
consultar al humano, sin pedir la promoción.

### R36
CUANDO el merge de un draft apartado se commitea, el leader DEBE rebasar el draft antes de
evaluar el push automático, de modo que la condición 5 de push (draft sin promover) lo
omita.

### R37
`.claude/agents/implementer.md` DEBE decir cómo se resuelven los conflictos de un draft
rebasado (en el draft, conservando los cambios de `origin/main` y sin dejar marcadores) y
que no se cierra la feature con un draft apartado sin rebasar.

### R38
`docs/protocol.md` DEBE incluir las transiciones T26-T28, la fila de «Puntos de control» y
las filas de «Commits» de `design.md` §5.3.

### R39
`.claude/commands/sync-main.md`, `.claude/skills/handoff/SKILL.md`, `docs/enforcement.md`
(«Draft de enforcement») y `docs/index.md` DEBEN reflejar el flujo y los tres subcomandos,
con los textos de `design.md` §5.4.

## F — Comprobación del draft desfasado (C5)

### R40
`docs/verification.md`, «Verificación del harness», DEBE tener un punto 9 con la receta de
`design.md` §6: un draft pendiente cuyo archivo cambia en `origin/main`, su detección, el
rechazo de `command`, el apartado, el merge y el rebase, con y sin conflicto, con el
resultado esperado de cada paso y cuándo es obligatoria.

## G — Entrega y cierre

### R41
Los cambios de los archivos de enforcement (`design.md` §2) DEBEN llegar a su sitio solo por
el draft de esta feature, promovido por el humano tras el `APPROVED`.

### R42
MIENTRAS el flujo nuevo no está promovido, el leader DEBE comprobar a mano, antes de pedir
la promoción de esta feature, que `origin/main` no cambió ninguno de sus destinos
(`design.md` §5.5).

### R43
`process_implementer.md` DEBE registrar, sobre una raíz de `stage`, los casos de
`design.md` §3.6, los obligatorios del guard, el catálogo E1-E44, la comparación diferencial
con su caso de control y la receta de R40.

### R44
CUANDO el humano promueve el draft, la comprobación posterior DEBE incluir la prueba de
guards con agentes reales de `docs/verification.md`, punto 5, con los intentos añadidos de
`design.md` §7.3.

### R45
CUANDO la feature se cierra, `./init.sh` DEBE terminar con código 0 y la carpeta `draft/`
de la feature no existir.

## Requisitos reemplazados

| Feature de origen | R<n> reemplazado | R<n> que lo sustituye | Motivo |
|-------------------|------------------|-----------------------|--------|
| `32-revisar-el-draft-antes-de-promoverlo-y-alinear-el-arranque` | R14 (solo con el draft desfasado) | R29, R30, R32 | Antes de la revisión se rebasa el draft; si hay conflictos, vuelve al implementer |
| `32-revisar-el-draft-antes-de-promoverlo-y-alinear-el-arranque` | R15 (solo con el draft desfasado) | R29, R30, R31 | La promoción se pide tras rebasar el draft y revisarlo de nuevo |
| `32-revisar-el-draft-antes-de-promoverlo-y-alinear-el-arranque` | R18 (solo con el draft desfasado o con marcadores de conflicto) | R18, R19 | `command` no da la línea de un draft escrito sobre una versión anterior |
| `11-definir-permisos-modelo-y-effort-de-cada-agente` | R28 (solo con el draft desfasado o con marcadores de conflicto) | R18, R19 | Ídem |
| `11-definir-permisos-modelo-y-effort-de-cada-agente` | R9 (solo el leader con `node scripts/draft_flow.mjs park <name>` y `rebase <name> <commit>`) | R21, R23 | El leader aparta y rebasa el draft con el script, como ya hace con `merge-prune` |
