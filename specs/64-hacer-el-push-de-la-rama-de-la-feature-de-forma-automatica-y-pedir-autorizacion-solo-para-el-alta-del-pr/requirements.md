# Requirements — 64-hacer-el-push-de-la-rama-de-la-feature-de-forma-automatica-y-pedir-autorizacion-solo-para-el-alta-del-pr

> **Ámbito: harness** (`scope` de `feature.json`). La evidencia de cada `R<n>` es una
> comprobación reproducible (`design.md` §7), no un test.
>
> **Hallazgo que condiciona el spec.** El criterio C4 dice que el push forzado o hacia
> `main` «sigue bloqueado», pero hoy el guard no se lo bloquea al leader: solo lo frenan
> `permissions.ask` y las instrucciones (`design.md` §1). Como la feature quita
> `git push` de `permissions.ask`, ese bloqueo hay que crearlo (sección E).

## Glosario

- **`<rama>`**: la rama `<id>_<slug>` de la feature `<name>`, la que imprime
  `node scripts/branch_flow.mjs name <name>`.
- **Push automático**: el que hace el leader sin pedir autorización, en un punto de push.
- **Punto de push**: uno de los tres momentos de R1, R2 y R3.
- **Condiciones de push**: las siete de la tabla de R6.
- **Push pedido**: el que el humano pide fuera de los puntos de push.
- **Agente que no es el leader**: cualquier `agent_type` salvo `leader` y el vacío (la
  sesión principal, que es el leader).
- **Push envuelto**: un `git push` que no es el comando directo del segmento: detrás de
  otro comando (`timeout 60 git push`), de una palabra reservada (`then git push`) o de
  `!`, o dentro de `( … )` o `{ …; }`.
- **Guard anterior**: el `.claude/hooks/guard.mjs` de `git merge-base origin/main HEAD`.
- **Corpus**: los casos de `design.md` §6.

## Cobertura de los criterios de aceptación

| C | Criterio (`acceptance`, resumido) | Requirements |
|---|-----------------------------------|--------------|
| C1 | Push sin autorización en los puntos definidos, y nunca fuera de ellos | R1, R2, R3, R4, R5, R9, R22 |
| C2 | Se omite y se comunica con `blocked`, merge en curso, worktree sucio, draft sin promover o `init` en rojo | R6, R7, R8 |
| C3 | El PR sigue exigiendo una confirmación posterior a la pregunta | R14, R15, R23 |
| C4 | Solo el leader hace push; el forzado y el dirigido a `main`, bloqueados | R9, R16, R17, R18, R19, R20 |
| C5 | Aviso al humano (rama, hash, contenido) y registro que no es una intervención | R10, R11, R12, R13 |
| C6 | Los documentos describen la regla nueva y los requisitos anteriores se declaran reemplazados | R24-R34, `## Requisitos reemplazados` |
| C7 | `settings.json` no pide confirmación para `git push` y sí para `gh pr create` | R21, R22, R23 |
| C8 | Sin regresiones del guard y `./init.sh` con 0 | R20, R35-R39 |

## A — Puntos de push (C1)

### R1
CUANDO el leader crea el commit que deja la feature en `done`, el leader DEBE seguir el
procedimiento de push automático con el punto «cierre de la feature».

### R2
CUANDO el leader crea el commit de un merge de `origin/main` tras
`**Veredicto:** APPROVED`, el leader DEBE seguir el procedimiento de push automático con
el punto «merge de origin/main», sea cual sea el `status` de la feature salvo `blocked`.

### R3
CUANDO el leader commitea el cierre de una sesión y `origin` ya tiene `<rama>`
(`git rev-parse -q --verify refs/remotes/origin/<rama>` sale con 0), el leader DEBE
seguir el procedimiento de push automático con el punto «cierre de sesión».

### R4
El leader NO DEBE hacer un push automático fuera de los puntos de R1, R2 y R3; en
particular, ni tras el commit de un agente, ni tras `/handoff`, ni en un handoff
automático.

### R5
CUANDO el humano pide un push fuera de los puntos de push, el leader DEBE registrarlo
como intervención y hacerlo sin otra pregunta, salvo que no se cumpla alguna condición de
push: entonces le comunica cuál antes de hacerlo y espera su confirmación.

## B — Condiciones (C2)

### R6
CUANDO el leader sigue el procedimiento de push automático, DEBE comprobar antes de
registrarlo, y con sus propios cambios ya commiteados, las condiciones de push:

| # | Condición | Se cumple si |
|---|-----------|--------------|
| 1 | La rama actual es la de la feature | `git branch --show-current` imprime `<rama>` |
| 2 | La feature no está bloqueada | el `status` de `specs/<name>/feature.json` no es `blocked` |
| 3 | No hay un merge en curso | `git rev-parse -q --verify MERGE_HEAD` sale con un código distinto de 0 |
| 4 | El worktree está limpio | `git status --porcelain` no imprime nada |
| 5 | No hay un draft sin promover | `node scripts/draft_flow.mjs check <name>` sale con 0 |
| 6 | El harness está en verde | `./init.sh` sale con 0 |
| 7 | No se suben datos sensibles señalados | ningún informe `process_*.md` de la feature señala, sin resolver, un secreto o un dato sensible en lo que se sube |

### R7
SI alguna condición de push no se cumple ENTONCES el leader NO DEBE hacer el push
automático.

### R8
CUANDO omite un push automático, el leader DEBE comunicar al humano el punto, la
condición que no se cumple y que esos commits quedan sin subir hasta el siguiente punto
de push o hasta que él lo pida.

## C — Comando, registro y aviso (C1, C4, C5)

### R9
CUANDO el leader hace un push, automático o pedido, DEBE usar exactamente
`git push -u origin <rama>`.

### R10
CUANDO se cumplen las condiciones de push, el leader DEBE añadir al final de la
«Bitácora» de `specs/<name>/history.md`, y commitear antes de hacer el push, una entrada
titulada `### <AAAA-MM-DD> — <name> (push automático)` con el punto, la rama, el hash
corto de `HEAD` anterior a la entrada y qué se sube (`design.md` §3.1).

### R11
El leader NO DEBE anotar un push automático en `### Intervenciones del humano`.

### R12
CUANDO un push automático termina con código 0, el leader DEBE comunicar al humano la
rama, el hash corto subido, qué subió y la URL del PR abierto que se actualiza, o que no
hay ninguno (`gh pr list --head <rama> --state open`).

### R13
SI un push automático termina con un código distinto de 0 ENTONCES el leader DEBE
mostrar la salida al humano y anotar el fallo en una entrada nueva de la «Bitácora», sin
reintentarlo con otra forma del comando.

## D — Alta del PR (C3)

### R14
CUANDO un push automático de los puntos «cierre de la feature» o «merge de origin/main»
termina con código 0, la feature está en `done` y no hay un PR abierto de `<rama>`, el
leader DEBE preguntar al humano si crea el PR.

### R15
El leader NO DEBE ejecutar `gh pr create` sin una confirmación explícita del humano
posterior a la pregunta de R14 (o a la que sigue a un push pedido).

## E — Guard (C4, C8)

### R16
CUANDO un agente que no es el leader ejecuta con `Bash` o `PowerShell` un `git push` como
comando de un segmento, con cualquier argumento, el guard DEBE bloquearlo.

### R17
CUANDO un agente que no es el leader ejecuta con `Bash` un push envuelto, el guard DEBE
bloquearlo.

### R18
CUANDO el leader, en la rama de una feature, ejecuta con `Bash` o `PowerShell` un
segmento cuyos argumentos son exactamente `git push -u origin <rama actual>`, el guard
DEBE permitirlo.

### R19
SI el leader ejecuta cualquier otro `git push` (con `--force`, `-f`,
`--force-with-lease` u otra opción, hacia `main` u otra ref, con `+` o `:` en la ref, sin
argumentos, con una redirección, envuelto o fuera de la rama de una feature) ENTONCES el
guard DEBE bloquearlo con un mensaje que contiene la forma admitida.

### R20
CUANDO el guard nuevo evalúa un caso del corpus, DEBE dar el código de la columna
«Nuevo», incluidos los textos que solo mencionan `git push` y no lo ejecutan.

## F — Permisos (C7)

### R21
`.claude/settings.json` NO DEBE contener `git push` en `permissions.ask`.

### R22
`.claude/settings.json` DEBE incluir `Bash(git push -u origin *)` en
`permissions.allow`, para que Claude Code tampoco pida confirmación en el modo de
permisos por defecto.

### R23
`.claude/settings.json` DEBE conservar `Bash(gh pr create:*)`, `Bash(gh pr create)` y
`PowerShell(gh pr create*)` en `permissions.ask`.

## G — Documentación (C6)

### R24
`.claude/agents/leader.md` DEBE describir los puntos, las condiciones, el procedimiento,
el registro, el aviso y la pregunta del PR (R1-R15) en «Ramas, push y PR», con los demás
apartados que citan el push remitiendo a esa sección (`design.md` §3).

### R25
`CLAUDE.md` y `AGENTS.md` DEBEN decir que el push de `<rama>` es automático en los puntos
definidos y que el PR exige la confirmación del humano.

### R26
`docs/protocol.md` DEBE reflejar el push automático en los dos diagramas, en T17, M17 y
los puntos de parada, en «Puntos de control», con filas separadas para el push y el PR, y
en la tabla de «Commits».

### R27
`docs/enforcement.md` DEBE describir la regla nueva en «Permisos por agente» y en
«Commits, push y PR», con los riesgos de `design.md` §4.4.

### R28
`docs/enforcement.md`, en «Limitaciones conocidas», DEBE listar las formas de push que el
guard no detecta y los bloqueos de más sobre el leader (`design.md` §4.4).

### R29
`.claude/commands/sync-main.md` DEBE ordenar el push automático tras el commit del merge
y prohibir subirlo antes de ese commit.

### R30
`.claude/skills/handoff/SKILL.md` DEBE decir que la skill no hace push.

### R31
`CHECKPOINTS.md` C7 DEBE exigir `gh pr create` en `permissions.ask` y que `git push` no
esté en esa lista.

### R32
`docs/index.md` DEBE tener la entrada `push automático` y describir `permissions.ask` sin
`git push`.

### R33
`docs/verification.md`, en los casos obligatorios del guard, DEBE incluir las filas de
push de `design.md` §4.7.

### R34
Ningún archivo versionado fuera de `specs/` y `progress/` DEBE seguir diciendo que el
push exige que el humano lo pida o lo confirme, salvo para el push pedido de R5.

## H — Draft, verificación y cierre (C8)

### R35
Los cambios de los archivos de enforcement (`design.md` §2) DEBEN hacerse por el draft de
la feature, promovido por el humano, con
`node scripts/draft_flow.mjs check <name>` en 0 tras la promoción.

### R36
CUANDO el guard anterior bloquea un comando de la comparación diferencial de `design.md`
§7, el guard nuevo DEBE bloquearlo.

### R37
CUANDO el implementer verifica el draft y el reviewer emite su veredicto, cada uno DEBE
registrar en su informe el corpus, los casos obligatorios del guard y el «Catálogo de
copias» de `docs/verification.md`, punto 3, con el resultado de cada caso.

### R38
CUANDO el reviewer emite su veredicto, `process_reviewer.md` DEBE registrar la prueba con
agentes reales de `docs/verification.md`, punto 5, con los intentos de push de
`design.md` §7.

### R39
CUANDO la feature se cierra, `./init.sh` DEBE terminar con código 0.

## Requisitos reemplazados

| Feature de origen | R<n> reemplazado | R<n> que lo sustituye | Motivo |
|-------------------|------------------|-----------------------|--------|
| `202612051440-harness-guard` | R7 | R1, R2, R3, R18, R19, R21 | El push de la sesión principal ya no pide confirmación: es automático en los puntos definidos y el guard limita su forma |
| `3-migrar-los-scripts-del-harness-de-python-a-node-js` | R9 (solo `git push` y «dejar la confirmación del push a `permissions.ask`») | R18, R19, R21 | El guard solo admite al leader `git push -u origin <rama>`; `git commit` no cambia |
| `3-migrar-los-scripts-del-harness-de-python-a-node-js` | R59 (solo «mantener inalterado» R9 para `git push`) | R18, R19 | Consecuencia de la fila anterior |
| `4-agente-merger-para-resolver-conflictos-de-merge` | R34 | R2, R29 | El push del merge aprobado es automático |
| `4-agente-merger-para-resolver-conflictos-de-merge` | R35 | R21, R22 | `git push` sale de `permissions.ask` |
| `6-definir-el-flujo-de-ramas-push-y-pr-del-harness` | R26 (solo «que solo ocurre si el humano lo pide o lo confirma») | R1, R2, R3, R5 | El comando exacto sigue vigente (R9) |
| `6-definir-el-flujo-de-ramas-push-y-pr-del-harness` | R27 (solo tras un push automático que no cumple R14) | R14 | No se pregunta por el PR con la feature sin cerrar, con un PR ya abierto ni al cerrar la sesión |
| `6-definir-el-flujo-de-ramas-push-y-pr-del-harness` | R38 (solo la descripción de R26 y R27) | R24 | `leader.md` describe la regla nueva |
| `6-definir-el-flujo-de-ramas-push-y-pr-del-harness` | R44 (solo «además de `git push`») | R31 | C7 exige lo contrario para `git push` |
