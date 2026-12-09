# Requirements — 27-impedir-agentes-en-paralelo-y-definir-plan-b-de-primer-plano

> **Ámbito: harness.** El humano confirmó el 2026-12-09 que este desarrollo es del
> harness (intervención registrada en `history.md`). La evidencia de cada `R<n>` es
> una comprobación reproducible (`docs/verification.md`, «Verificación del
> harness»), no un test.
>
> **Estado de partida.** `.claude/hooks/protocol.mjs` no sabe si hay subagentes en
> curso: dos lanzamientos en el mismo mensaje, o uno lanzado mientras el anterior
> todavía no escribió nada, pasan con el worktree limpio (`docs/enforcement.md`,
> «Capa 2 — hook de protocolo», «Limitaciones», primer punto). Lo cubre solo la
> instrucción de `leader.md` («de uno en uno y en primer plano»,
> `run_in_background: false`), que no siempre se puede cumplir: la herramienta
> `Agent` puede no ofrecer `run_in_background` (feature 9, `process_reviewer.md`,
> observación 2; volvió a pasar en la feature 12). El hook `Stop` pide commitear
> aunque un subagente siga en curso (feature 9, R51, Q17 opción a).
>
> **Archivos de enforcement.** `protocol.mjs`, `.claude/settings.json`,
> `.claude/agents/leader.md` y `scripts/init.mjs` se cambian **solo por el draft**
> (`docs/enforcement.md`, «Draft de enforcement»); el humano los promueve. Los demás
> archivos (`docs/`, `CHECKPOINTS.md`, `README.md`) los edita el `implementer` en su
> sitio.

## Cobertura de los criterios de aceptación

| C | Criterio (`acceptance`) | Requirements |
|---|-------------------------|--------------|
| C1 | Un hook bloquea lanzar `spec_author`, `implementer`, `reviewer` o `merger` mientras otro de ellos sigue en curso, con un mensaje que explica el motivo | R1-R15, R52, R22-R27, R31, R32 |
| C2 | Los explorers se pueden lanzar en paralelo entre sí y mientras corre otro agente | R16-R21 |
| C3 | `leader.md` define el plan B cuando `Agent` no ofrece `run_in_background`: esperar el aviso de fin del agente antes de lanzar otro o de commitear, aunque el hook `Stop` avise | R34-R40 |
| C4 | El hook `Stop` no pide commitear mientras un agente del flujo sigue en curso, o su mensaje remite al plan B | R28-R30 |
| C5 | `docs/protocol.md` y `docs/enforcement.md` describen la regla y el hook | R41-R44 |
| C6 | Hay una comprobación reproducible que muestra un segundo agente bloqueado y un explorer permitido | R45, R49, R50 |
| — | Transversales: registro en `settings.json` e `init`, índice, checkpoints, README y draft | R33, R46-R48, R51 |

## Glosario

- **Hook de protocolo:** `.claude/hooks/protocol.mjs`, ejecutado con el `command`
  que registra `.claude/settings.json` para cada evento.
- **Lanzamiento:** una llamada a la herramienta `Agent` (o a su nombre heredado
  `Task`); el hook la recibe como `PreToolUse`. Su tipo es
  `tool_input.subagent_type` o, si falta, `general-purpose`.
- **Agente del flujo:** un tipo de subagente con clave propia en
  `agent_write_paths` de `harness.json` (la clave `"*"` no cuenta). Con el
  `harness.json` actual: `spec_author`, `implementer`, `reviewer`, `merger` y
  `leader`. Sin `agent_write_paths`, todo tipo es agente del flujo (fail-closed).
- **Explorer:** un tipo de subagente que no es agente del flujo (usa la lista
  `"*"`; p. ej. `general-purpose` o `Explore`). Es la definición vigente de
  `isExplorer`.
- **Sesión:** el valor de `session_id` del payload del hook; si falta, la cadena
  vacía.
- **Registro de agentes en curso (registro):** el archivo
  `harness/agentes_en_curso.json` dentro del directorio git del worktree
  (`git rev-parse --absolute-git-dir`). Cada **entrada** tiene `agent_type`,
  `session_id`, `agent_id` (o `null`), `lanzado` e `iniciado` (o `null`).
- **Entrada pendiente:** entrada con `agent_id` `null` (lanzamiento permitido,
  todavía sin `SubagentStart`). **Entrada iniciada:** entrada con `agent_id`.
- **Agente del flujo en curso de la sesión S:** una entrada con `session_id` igual a
  S que está iniciada, o que está pendiente y tiene menos de 120 segundos desde
  `lanzado`.
- **Aviso de fin:** el mensaje con el que Claude Code le comunica al leader que un
  subagente terminó: el resultado de la llamada `Agent` (primer plano) o la
  notificación de fin de un agente en segundo plano.
- **Plan B:** la sección `### Plan B: Agent sin run_in_background` de
  `.claude/agents/leader.md`.
- **Comando de limpieza:** `node .claude/hooks/protocol.mjs --limpiar-registro`,
  ejecutado desde la raíz del repositorio.

## Un agente del flujo a la vez (C1)

### R1
CUANDO llega un `PreToolUse` de un lanzamiento de un agente del flujo y el registro
tiene un agente del flujo en curso de la misma sesión, el hook de protocolo DEBE
salir con código 2.

### R2
CUANDO el hook de protocolo bloquea un lanzamiento por R1, el hook DEBE escribir por
stderr un mensaje que empiece por `[harness] Bloqueado:` y contenga el tipo que se
lanza, el tipo del agente en curso, el texto `de uno en uno`, la referencia
`docs/protocol.md, «Un agente del flujo a la vez»` y el comando de limpieza.

### R3
CUANDO el hook de protocolo permite un lanzamiento de un agente del flujo, el hook
DEBE añadir al registro una entrada pendiente con su `agent_type`, la sesión y la
fecha `lanzado` antes de salir con código 0.

### R4
SI el hook de protocolo bloquea un lanzamiento por cualquier motivo (R1, worktree
sucio, límite de vueltas o fail-closed) ENTONCES el hook NO DEBE añadir ninguna
entrada al registro.

### R5
El hook de protocolo DEBE hacer la comprobación de R1 y la escritura de R3 bajo un
bloqueo exclusivo del registro, de modo que, de dos `PreToolUse` simultáneos de
agentes del flujo de la misma sesión con el registro vacío y el worktree limpio,
exactamente uno salga con código 0.

### R6
CUANDO llega un `PreToolUse` de un lanzamiento de un agente del flujo con un agente
del flujo en curso de la misma sesión y el worktree sucio, el hook de protocolo DEBE
bloquearlo con el mensaje de R2 y no con el de worktree sucio (feature 9, R44).

### R7
MIENTRAS hay un merge en curso, el hook de protocolo DEBE aplicar R1 y R3 igual que
sin merge.

### R8
CUANDO llega un `SubagentStart` de un agente del flujo y el registro tiene entradas
pendientes de ese `agent_type` (de cualquier sesión y antigüedad), el hook de
protocolo DEBE guardar el `agent_id` del payload y la fecha `iniciado` en la más
antigua de ellas.

### R9
CUANDO llega un `SubagentStart` de un agente del flujo y el registro no tiene
entradas pendientes de ese `agent_type`, el hook de protocolo DEBE añadir una
entrada iniciada con el `agent_type`, el `agent_id` y la sesión del payload.

### R10
CUANDO el hook de protocolo actualiza el registro en un `SubagentStart`, el hook DEBE
salir con código 0.

### R11
CUANDO el hook de protocolo sale de un `SubagentStop` de un agente del flujo con
código 0 o 1, el hook DEBE quitar del registro la entrada con el `agent_id` del
payload o, si no hay ninguna, la entrada pendiente (`agent_id` `null`) o sin
identificador (`agent_id` `"sin-id"`, la que crea un `SubagentStart` sin
`agent_id`) más antigua de ese `agent_type`.

### R12
CUANDO el hook de protocolo sale de un `SubagentStop` con código 2 (el subagente
sigue), el hook NO DEBE quitar su entrada del registro.

### R13
El hook de protocolo NO DEBE contar como agente del flujo en curso una entrada
pendiente con 120 segundos o más desde `lanzado`.

### R14
El hook de protocolo NO DEBE contar como agente del flujo en curso de la sesión S una
entrada de otra sesión.

### R15
CUANDO el hook de protocolo escribe el registro, el hook DEBE descartar las entradas
pendientes con 120 segundos o más desde `lanzado`, después de aplicar R8.

### R52
CUANDO el hook de protocolo escribe el registro en un `PreToolUse`, el hook DEBE
descartar además las entradas de sesiones distintas de la del `PreToolUse`.

## Explorers (C2)

### R16
CUANDO llega un `PreToolUse` de un lanzamiento de un explorer, el hook de protocolo
NO DEBE bloquearlo por un agente del flujo en curso.

### R17
CUANDO llega un `PreToolUse`, `SubagentStart` o `SubagentStop` de un explorer, el
hook de protocolo NO DEBE modificar el registro.

### R18
CUANDO se lanza un explorer sin merge en curso y con el worktree sucio, el hook de
protocolo DEBE permitirlo si cada cambio del worktree está en la lista `"*"` o en la
lista de escritura de un agente del flujo en curso de la misma sesión.

### R19
SI al evaluar R18 el registro no se puede leer o no es válido ENTONCES el hook de
protocolo DEBE aplicar la regla vigente de los explorers (feature 9, R46: solo la
lista `"*"`).

### R20
CUANDO se lanza un explorer y ya hay otro explorer en curso, el hook de protocolo
DEBE decidir igual que si no lo hubiera.

### R21
CUANDO se lanza un agente del flujo con el worktree limpio y sin agentes del flujo en
curso, el hook de protocolo DEBE permitirlo aunque haya explorers en curso.

## Fail-closed y salida de emergencia (C1)

### R22
SI en un `PreToolUse` de un agente del flujo el hook de protocolo no puede obtener el
directorio git, tomar el bloqueo del registro en 10 segundos, leer o escribir el
registro, o su contenido no es válido ENTONCES el hook DEBE salir con código 2 y un
mensaje por stderr que empiece por `[harness] Bloqueado:` y contenga la causa y el
comando de limpieza.

### R23
SI en un `SubagentStart` o `SubagentStop` de un agente del flujo el hook de protocolo
no puede actualizar el registro ENTONCES el hook DEBE salir con código 1 y un aviso
por stderr que empiece por `[harness] Protocolo:`, salvo que el `SubagentStop` salga
con código 2 por R12.

### R24
SI el bloqueo del registro existe desde hace 30 segundos o más ENTONCES el hook de
protocolo DEBE retirarlo y volver a intentar tomarlo.

### R25
MIENTRAS `HARNESS_BYPASS=1`, el hook de protocolo NO DEBE leer ni modificar el
registro en ningún evento.

### R26
CUANDO se ejecuta el comando de limpieza sin la variable de entorno `CLAUDECODE`, el
script DEBE borrar el registro y su bloqueo (si existen), imprimir una línea que
empiece por `[OK]` y salir con código 0.

### R27
SI se ejecuta el comando de limpieza con la variable de entorno `CLAUDECODE`
definida ENTONCES el script DEBE salir con código 2 sin borrar nada y con un mensaje
por stderr que empiece por `[harness] Bloqueado:` e indique que lo ejecuta el humano
en su terminal, fuera de Claude Code.

## Hook `Stop` (C4)

### R28
MIENTRAS el registro tiene un agente del flujo en curso de la sesión del `Stop`, el
hook de protocolo DEBE salir del `Stop` con código 0 y sin escribir por stderr,
aunque el worktree tenga cambios sin commitear.

### R29
CUANDO el hook de protocolo pide commitear en un `Stop` (códigos 2 o 1 por cambios
sin commitear), su mensaje DEBE remitir al plan B con el texto
`.claude/agents/leader.md, «Plan B: Agent sin run_in_background»`.

### R30
SI en un `Stop` el registro no se puede leer o no es válido ENTONCES el hook de
protocolo DEBE aplicar la comprobación vigente del worktree (feature 9, R51).

## Configuración e `init` (C1)

### R31
`.claude/settings.json` DEBE registrar el `command` del hook de protocolo en el
evento `SubagentStart`.

### R32
SI `.claude/settings.json` no registra `protocol.mjs` en `SubagentStart` ENTONCES
`./init.sh` DEBE imprimir `[FAIL]  Falta el hook protocol.mjs en .claude/settings.json:`
seguido de una lista que incluya `SubagentStart`, y terminar con código 1.

### R33
La sección C7 de `CHECKPOINTS.md` DEBE pedir que `.claude/settings.json` registre
`protocol.mjs` en `PreToolUse` (`Agent|Task`), `SubagentStart`, `SubagentStop` y
`Stop`.

## Plan B en `leader.md` (C3)

### R34
`.claude/agents/leader.md` DEBE tener la sección `### Plan B: Agent sin run_in_background`,
que se aplica cuando la herramienta `Agent` de la sesión no ofrece el parámetro
`run_in_background`.

### R35
DONDE se aplica el plan B, `.claude/agents/leader.md` DEBE indicar que el leader
lanza como mucho un agente del flujo por mensaje.

### R36
DONDE se aplica el plan B, `.claude/agents/leader.md` DEBE indicar que el leader no
lanza otro agente del flujo hasta recibir el aviso de fin del agente del flujo en
curso.

### R37
DONDE se aplica el plan B, `.claude/agents/leader.md` DEBE indicar que el leader no
commitea hasta recibir el aviso de fin del agente del flujo en curso, aunque el hook
`Stop` le avise de cambios sin commitear, y que en ese caso termina el turno
diciéndole al humano que espera ese aviso.

### R38
DONDE se aplica el plan B, `.claude/agents/leader.md` DEBE indicar que, al recibir el
aviso de fin, el leader sigue «Tras cada agente».

### R39
La sección «Lanzar agentes e informes» de `.claude/agents/leader.md` DEBE indicar que
el hook de protocolo bloquea lanzar un agente del flujo mientras otro sigue en curso
y que, ante ese bloqueo, el leader espera el aviso de fin y hace su commit antes de
reintentar.

### R40
La sección «Lanzar agentes e informes» de `.claude/agents/leader.md` DEBE indicar que,
si el bloqueo de R1 nombra un agente que ya no está en curso, el leader le pide al
humano que ejecute el comando de limpieza en su terminal, fuera de Claude Code, y no
lo ejecuta él.

## Documentación (C5)

### R41
`docs/protocol.md` DEBE tener la sección `## Un agente del flujo a la vez` con la
definición de agente del flujo y de explorer, la regla, el registro de agentes en
curso, el comando de limpieza y la remisión al plan B.

### R42
La tabla «Puntos de control» de `docs/protocol.md` DEBE tener la fila «Lanzar un
agente del flujo» (ningún otro agente del flujo en curso; hook de protocolo,
`PreToolUse` `Agent`; bloqueo) y, en la fila «Terminar el turno del leader», la
excepción de un agente del flujo en curso.

### R43
La tabla de la sección «Worktree limpio» de `docs/protocol.md` DEBE recoger la
excepción de R18 al lanzar un explorer y la de R28 al terminar el turno del leader.

### R44
La sección «Capa 2 — hook de protocolo `protocol.mjs`» de `docs/enforcement.md` DEBE
describir el evento `SubagentStart`, el registro de agentes en curso (ubicación,
entradas, 120 segundos, sesiones, bloqueo), R1-R30, el comando de limpieza y las
limitaciones de `design.md` §11, sin la limitación «No sabe si hay subagentes
corriendo».

### R45
El punto 3 («Humo del hook») de «Verificación del harness» de `docs/verification.md`
DEBE incluir `SubagentStart` entre los eventos del hook de protocolo y una tabla de
casos obligatorios del protocolo con, al menos: un segundo agente del flujo
bloqueado, un explorer permitido con un agente del flujo en curso y un `Stop` sin
aviso con un agente del flujo en curso.

### R46
`docs/index.md` DEBE tener las entradas `agente del flujo`, `registro de agentes en
curso` y `plan B`, y las entradas `protocol.mjs` y `explorer` DEBEN reflejar la regla
de un agente del flujo a la vez.

### R47
La línea de `.claude/hooks/protocol.mjs` del árbol de `README.md` DEBE mencionar que
el hook impone un agente del flujo a la vez.

## Draft y verificación (C6)

### R48
El `implementer` DEBE escribir los cambios de `.claude/hooks/protocol.mjs`,
`.claude/settings.json`, `.claude/agents/leader.md` y `scripts/init.mjs` solo en
`specs/27-impedir-agentes-en-paralelo-y-definir-plan-b-de-primer-plano/draft/`.

### R49
CUANDO el `implementer` termina, `process_implementer.md` DEBE registrar el humo del
hook de protocolo, ejecutado con el `command` real de `.claude/settings.json` de una
raíz de `stage` del draft, con los casos H1-H28 de `design.md` §9.1 y su resultado,
incluidos un segundo agente del flujo bloqueado (código 2 con el mensaje de R2) y un
explorer permitido (código 0) mientras el primero sigue en curso.

### R50
CUANDO el reviewer emite su veredicto, `process_reviewer.md` DEBE registrar el mismo
humo repetido sobre los archivos promovidos y la prueba en una sesión real de
`design.md` §9.2: en un mismo mensaje del leader, un segundo agente del flujo
bloqueado por el hook y un explorer que se ejecuta.

### R51
CUANDO la feature se cierra, `./init.sh` DEBE terminar con código 0 y
`specs/27-impedir-agentes-en-paralelo-y-definir-plan-b-de-primer-plano/draft/` NO
DEBE existir.

## Requisitos de features anteriores que esta feature reemplaza o modifica

Tabla declarativa (no normativa) para la revisión de merges y los specs futuros. Los
`R<n>` no listados siguen vigentes.

| Feature | Requisito | Efecto | Qué deja de valer | Lo reemplaza |
|---------|-----------|--------|-------------------|--------------|
| `9-definir-el-protocolo-de-trabajo-entre-agentes` | R44 | **Precisado** | Con un agente del flujo en curso, el lanzamiento de otro agente del flujo se bloquea con el mensaje de R2, no con el de worktree sucio | R6 |
| `9-definir-el-protocolo-de-trabajo-entre-agentes` | R46 | **Ampliado** | Un explorer también se lanza si los cambios son de un agente del flujo en curso | R18, R19 |
| `9-definir-el-protocolo-de-trabajo-entre-agentes` | R51 | **Modificado** | «El hook no comprueba si hay un subagente en curso»: con un agente del flujo en curso, `Stop` sale con 0; el mensaje remite al plan B | R28-R30 |
| `9-definir-el-protocolo-de-trabajo-entre-agentes` | R58 | **Modificado** | La limitación «no sabe si hay subagentes corriendo» y la de `Stop` con un subagente en curso | R44 |
| `9-definir-el-protocolo-de-trabajo-entre-agentes` | R61 | **Ampliado** | La instrucción de primer plano tiene un plan B cuando `Agent` no ofrece `run_in_background`, y el bloqueo de R1 tiene su respuesta | R34-R40 |
