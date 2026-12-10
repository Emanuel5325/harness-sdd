# Requirements — 44-definir-como-se-resuelven-en-sync-main-los-conflictos-de-merge-en-archivos-de-enforcement

> **Ámbito: harness.** El humano confirmó el 2026-12-10 que este desarrollo es del
> harness (intervención registrada en `history.md`). La evidencia de cada `R<n>` es
> una comprobación reproducible (`docs/verification.md`, «Verificación del
> harness»), no un test.
>
> **Estado de partida.** Un conflicto en un archivo de enforcement aborta el merge:
> el leader ejecuta `git merge --abort` sin lanzar al `merger`
> (`.claude/agents/leader.md`, «Tras el comando de merge»; feature 4, R36), el guard
> bloquea al `merger` cualquier escritura en esos archivos con el mensaje «el leader
> debe abortar el merge» (feature 4, R18) y el pre-commit exige `process_merger.md`
> si hubo conflictos (feature 4, R44). En la rama de la feature 26 el merge se abortó
> dos veces por conflictos en `.claude/agents/leader.md`,
> `.claude/commands/import-issue.md` y `scripts/issue_import.mjs` y lo resolvió el
> humano a mano.
>
> **Draft propio desfasado (pedido del humano, 2026-12-10).** Si la feature tiene un
> draft ya promovido de un archivo de enforcement y `main` cambia ese archivo sin
> conflicto, tras el merge `node scripts/draft_flow.mjs check <name>` ve el draft
> como pendiente y promoverlo desharía el cambio de `main`. El humano pidió
> resolverlo en esta feature (antes era la pregunta Q4, propuesta como issue
> aparte), con el criterio «tras un merge, `check` no propone revertir cambios de
> `main`». Lo cubren R60-R75 y las ampliaciones de R8, R25, R43, R45 y R49.
>
> **Archivos de enforcement de esta feature.** `.claude/hooks/guard.mjs`,
> `scripts/harness_common.mjs`, `scripts/harness_gate.mjs`,
> `scripts/draft_flow.mjs`, `harness.json`, `.claude/agents/leader.md`,
> `.claude/agents/merger.md`, `.claude/agents/reviewer.md` y
> `.claude/commands/sync-main.md` se cambian **solo por el draft**
> (`docs/enforcement.md`, «Draft de enforcement»); el humano los promueve. Los demás
> (`docs/enforcement.md`, `docs/protocol.md`, `docs/index.md`,
> `docs/verification.md`) los edita el `implementer` en su sitio.

## Cobertura de los criterios de aceptación

| C | Criterio (`acceptance`) | Requirements |
|---|-------------------------|--------------|
| C1 | `leader.md`, `sync-main.md` y `docs/protocol.md` ya no abortan el merge por un conflicto en un archivo de enforcement: lanzan al `merger` | R1-R9 |
| C2 | El `merger` resuelve cualquier archivo en conflicto; los de enforcement los deja resueltos en `specs/<name>/draft/` y el flujo indica quién los promueve dentro del merge (el humano, con `draft_flow.mjs`) | R10-R32, R57-R59 |
| C3 | El `reviewer` en modo merge revisa con atención especial los archivos de enforcement resueltos (criterios explícitos en `reviewer.md`) | R33-R39 |
| C4 | Queda definido quién escribe `process_merger.md` y cómo el pre-commit lo valida cuando hubo conflictos en enforcement, sin pasos manuales fuera del flujo | R40-R44 |
| C5 | `docs/enforcement.md`, «Merge de `origin/main`», documenta el flujo y no contradice a `leader.md`, `merger.md` ni al guard | R45-R51 |
| C6 | Hay una comprobación reproducible que simula un merge con conflicto en un archivo de enforcement y recorre el flujo hasta el commit del merge | R52-R54 |
| C7 | Pedido de cambio del humano (2026-12-10, antes Q4): tras un merge, `check` no propone revertir cambios de `main` | R60-R75 (y R8, R25, R43, R45, R49 ampliados) |
| — | Transversales: entrega por el draft y cierre | R55, R56 |

## Glosario

- **El guard:** `.claude/hooks/guard.mjs`. **El gate:** `scripts/harness_gate.mjs`
  (`--staged` lo ejecuta `githooks/pre-commit`). **`init`:** `./init.sh`.
- **Merge en curso:** `git rev-parse -q --verify MERGE_HEAD`, ejecutado en la raíz,
  sale con código 0.
- **Archivos en conflicto:** las rutas (relativas a la raíz, con `/`) que listan
  `git ls-files -u` y `git ls-files --resolve-undo` mientras hay un merge en curso
  (la función `conflictedFiles` de `scripts/harness_common.mjs`); vacío sin merge en
  curso o si git falla.
- **Archivos sin resolver:** las rutas que lista `git ls-files -u` mientras hay un
  merge en curso; vacío sin merge en curso o si git falla.
- **Archivos de enforcement:** las rutas que casan con la constante
  `ENFORCEMENT_PATHS` de `scripts/harness_common.mjs`.
- **Archivos de enforcement en conflicto (`E`):** los archivos en conflicto que son
  archivos de enforcement.
- **`<name>` del merge:** la feature que fija `/sync-main` (paso 3 de
  `.claude/commands/sync-main.md`).
- **Ruta de draft de `<ruta>` en `<n>`:** `specs/<n>/draft/<ruta'>.draft`, donde
  `<ruta'>` es `<ruta>` con el `.` inicial de cada segmento cambiado por `_`
  (`draftPathFor` de `scripts/draft_flow.mjs`; feature 11, glosario).
- **Neutralización:** el comando `git checkout --ours -- <rutas>` sobre los archivos
  de enforcement sin resolver que tienen entrada de etapa 2 en `git ls-files -u`.
  Devuelve al árbol de trabajo la versión del lado propio (la que estaba activa
  antes del merge) y deja las rutas sin resolver en el índice.
- **Línea de promoción del merge:** la línea que imprime
  `node scripts/draft_flow.mjs merge-command <name>`.
- **Fila de `<ruta>` en un informe:** una línea que empieza por `` | `<ruta>` | ``.
- **Marcador de conflicto:** una línea que empieza por siete `<` o siete `>`
  seguidos de un espacio o del fin de línea.
- **Metacaracteres:** los de la nota de la feature 4 («Revisión 2 — guard: comandos
  del merger»): `;`, `&`, `|`, `<`, `>`, acento grave, `$`, `(`, `)`, salto de
  línea, retorno de carro y toda `{` que no va precedida de `@` o `^`.
- **Draft de `<name>`, archivo de draft, destino y lista de borrado:** la carpeta
  `specs/<name>/draft/`, cada archivo `.draft` de esa carpeta, la ruta que le
  corresponde (inversa de la ruta de draft) y `specs/<name>/draft/borrar.txt`
  (feature 11, glosario).
- **Promovido en `HEAD`:** un archivo de draft cuyo destino `<d>` existe en `HEAD` y
  para el que `git hash-object --path=<d> -- <archivo de draft>` imprime el mismo id
  que `git rev-parse HEAD:<d>`.
- **Archivo de draft desfasado:** con un merge en curso, un archivo de draft de
  `<name>` cuyo destino no está en `E`, es distinto byte a byte del destino en el
  árbol de trabajo (o el destino no existe en él) y está promovido en `HEAD`.
- **Línea de borrado desfasada:** con un merge en curso, una línea no vacía de la
  lista de borrado de `<name>` cuyo destino no está en `E`, no existe en `HEAD` y
  existe en el árbol de trabajo.
- **Draft sin promover en el merge:** con un merge en curso, un archivo de draft de
  `<name>` cuyo destino no está en `E`, es distinto byte a byte del destino en el
  árbol de trabajo (o el destino no existe en él) y no está promovido en `HEAD`; o
  una línea no vacía de la lista de borrado cuyo destino no está en `E` y existe en
  `HEAD` y en el árbol de trabajo.
- **Draft pendiente en el índice (de `<n>`):** un archivo de draft de `<n>` en el
  índice cuyo contenido (`git show :<ruta de draft>`) es distinto del de su destino
  en el índice (`git show :<destino>`) o cuyo destino no está en el índice; o una
  línea no vacía de `git show :specs/<n>/draft/borrar.txt` cuyo destino está en el
  índice.

## C1 — El merge no se aborta por un conflicto en enforcement

### R1
`.claude/commands/sync-main.md` DEBE ordenar al leader, después de fijar `<name>` y
antes de `git merge`, ejecutar `node scripts/draft_flow.mjs check <name>` y, si no
sale con código 0, parar e informar al humano sin ejecutar `git merge`.

### R2
CUANDO el comando de merge termina con conflictos, `.claude/commands/sync-main.md`
DEBE ordenar al leader seguir `.claude/agents/leader.md`, «Sincronizar con main»,
indicando que también con archivos de enforcement en conflicto se lanza al
`merger` y no se ejecuta `git merge --abort`.

### R3
CUANDO el comando de merge termina con conflictos y alguno de los archivos en
conflicto es un archivo de enforcement, `.claude/agents/leader.md` DEBE ordenar al
leader ejecutar la neutralización antes de lanzar al `merger`, sin ejecutar
`git merge --abort`.

### R4
CUANDO el comando de merge termina con conflictos (estén o no en archivos de
enforcement) y, si los hay de enforcement, tras la neutralización,
`.claude/agents/leader.md` DEBE ordenar al leader anotar la lista de archivos en
conflicto en la «Sesión actual» de `specs/<name>/history.md`, marcando los de
enforcement, y lanzar 1 subagente `merger` pasándole `<name>`, la lista y cuáles de
ellos son archivos de enforcement.

### R5
CUANDO el `agent_type` es vacío o `leader`, la herramienta es `Bash` y el comando,
sin espacios iniciales ni finales y sin metacaracteres, tiene como tokens `git`,
`checkout`, `--ours`, `--` y una o más rutas sin `*`, `?`, `[` ni `:` inicial, cada
una de las cuales, relativa a la raíz, es un archivo sin resolver y un archivo de
enforcement, el guard DEBE permitir la llamada (código 0), también si `harness.json`
no es JSON válido.

### R6
SI el `agent_type` es vacío o `leader` y un comando `Bash` o `PowerShell` ejecuta
`git checkout` o `git restore` sobre un archivo de enforcement sin cumplir R5 (p. ej.
`--theirs`, una ruta que no es un archivo sin resolver, una ruta que no es de
enforcement, sin merge en curso, encadenado con otro comando o desde `PowerShell`)
ENTONCES el guard DEBE bloquear la llamada (código 2) con un mensaje que empiece por
`[harness] Bloqueado:`.

### R7
SI el guard bloquea la neutralización o no puede ejecutarse (p. ej. porque
`.claude/hooks/guard.mjs` o `scripts/harness_common.mjs` tiene marcadores de
conflicto) ENTONCES `.claude/agents/leader.md` DEBE ordenar al leader no
reintentarla con otra forma ni con otra herramienta, pedir al humano que ejecute la
misma línea en su terminal de Git Bash, desde la raíz y fuera de Claude Code, y
lanzar al `merger` solo cuando el humano confirme que la ejecutó, registrando la
intervención.

### R8
El diagrama y la tabla de la sección `## Merge de origin/main` de
`docs/protocol.md` DEBEN contener las transiciones de `design.md` §9 (M1-M25): sin
la transición `fusionando` → `abortado`, con los estados `neutralizando` y
`promoviendo`, con `abortado` alcanzable solo desde `resolviendo` (`merger`
`escalate`) y desde `revisando` (`ESCALATE`), con `merge-prune` en las salidas de
`fusionando` y `neutralizando` hacia `resolviendo` y `verificando`, y con
`detenido` alcanzable desde `fusionando` y desde `neutralizando` cuando
`merge-prune` no sale con código 0.

### R9
La subsección «Si abortas» de `.claude/agents/leader.md` DEBE limitar los casos de
aborto a `escalate` del `merger` y `ESCALATE` del `reviewer`.

## C2 — El merger resuelve en el draft y el humano promueve

### R10
`.claude/agents/merger.md` DEBE ordenar que, por cada archivo de enforcement en
conflicto que resuelve, el merger escriba la versión completa resuelta en su ruta
de draft en `<name>` (también si es igual al lado propio), sin escribir el archivo
en su sitio ni añadirlo al índice.

### R11
`harness.json` DEBE declarar `agent_write_paths.merger` con exactamente los patrones
`@conflicted`, `@conflicted_draft` y `specs/*/process_merger.md`, en ese orden.

### R12
MIENTRAS hay un merge en curso, CUANDO el `agent_type` es `merger` y la ruta de
`Edit`, `Write`, `MultiEdit` o `NotebookEdit` es `specs/<n>/draft/<x>.draft` y su
destino (la ruta inversa de la ruta de draft) es un archivo de enforcement en
conflicto, el guard DEBE permitir la llamada (código 0).

### R13
SI el `agent_type` es `merger` y la ruta de `Edit`, `Write`, `MultiEdit` o
`NotebookEdit` está bajo `specs/<n>/draft/` y no cumple R12 (destino sin conflicto,
destino que no es de enforcement, `borrar.txt`, una ruta que no termina en `.draft`
o sin merge en curso) ENTONCES el guard DEBE bloquear la llamada (código 2) con un
mensaje que empiece por `[harness] Bloqueado:`.

### R14
SI el `agent_type` es `merger` y la ruta de `Edit`, `Write`, `MultiEdit` o
`NotebookEdit` es un archivo de enforcement ENTONCES el guard DEBE bloquear la
llamada (código 2) con un mensaje que contenga `archivo de enforcement` y la ruta de
draft del archivo con `<name>` literal (`specs/<name>/draft/<ruta'>.draft`), y que
no contenga `abort`.

### R15
El guard DEBE honrar el patrón `@conflicted_draft` de `agent_write_paths` solo para
el `agent_type` `merger`; para cualquier otro agente el patrón NO DEBE conceder
ninguna ruta.

### R16
`.claude/agents/merger.md` DEBE ordenar que, SI un archivo de enforcement en
conflicto no existe en uno de los dos lados (`git show HEAD:<ruta>` o
`git show MERGE_HEAD:<ruta>` falla), el merger no lo resuelva, registre el motivo
(conflicto semántico) y termine con `escalate`.

### R17
`.claude/agents/merger.md` DEBE incluir en la plantilla de
`specs/<name>/process_merger.md` una sección `## Archivos de enforcement` con una
tabla `| Ruta | Ruta de draft |` y una fila por cada archivo de enforcement en
conflicto (o la palabra `ninguno`).

### R18
`.claude/agents/merger.md` DEBE ordenar que, al sobrescribir `process_merger.md` en
un relanzamiento (también con `out_of_scope`), el informe conserve una fila por
cada archivo en conflicto en su tabla principal, con la decisión vigente.

### R19
CUANDO el `merger` termina con `resolved` y hay archivos de enforcement en
conflicto, `.claude/agents/leader.md` DEBE ordenar al leader ejecutar
`node scripts/draft_flow.mjs merge-command <name>` antes de `./init.sh`.

### R20
CUANDO `merge-command` sale con código 0 e imprime la línea de promoción del merge,
`.claude/agents/leader.md` DEBE ordenar al leader pedir al humano que la ejecute en
su terminal de Git Bash, desde la raíz y fuera de Claude Code, indicándole cada
archivo de enforcement en conflicto con su ruta de draft, cómo ver cada diferencia
(`git diff --no-index -- <ruta> <ruta de draft>`) y cómo deshacer la promoción
(`git checkout --ours -- <rutas>`, que vuelve al lado propio).

### R21
SI `merge-command` sale con un código distinto de 0 ENTONCES
`.claude/agents/leader.md` DEBE ordenar al leader relanzar al `merger` con la salida
y, si sale de nuevo con un código distinto de 0 tras ese relanzamiento, detener el
flujo sin `git merge --abort` y sin crear el commit del merge, anotar el bloqueo en
`specs/<name>/history.md` y consultar al humano.

### R22
CUANDO el humano informa que ejecutó la línea de promoción del merge,
`.claude/agents/leader.md` DEBE ordenar al leader registrar la intervención,
ejecutar `node scripts/draft_flow.mjs merge-check <name>` y, si sale con código 0,
ejecutar `./init.sh` y seguir en «Resultado de `./init.sh`».

### R23
SI tras la promoción del merge `merge-check` no sale con código 0, o el humano
rechaza ejecutar la línea ENTONCES `.claude/agents/leader.md` DEBE ordenar al leader
detener el flujo sin `git merge --abort` y sin crear el commit del merge, anotar el
bloqueo en `specs/<name>/history.md` y consultar al humano.

### R24
`.claude/agents/leader.md` DEBE establecer que, con un merge en curso, la promoción
del merge no se commitea aparte: los archivos promovidos entran en el commit del
merge.

### R25
CUANDO el reviewer en modo merge emite `APPROVED`, `.claude/agents/leader.md` DEBE
ordenar al leader añadir al índice, además de lo que ya enumera «Cerrar el merge»,
cada ruta que lista `git ls-files --deleted --modified -- specs/<name>/draft/` (para
registrar los borrados que hicieron la promoción del merge y `merge-prune` y el
cambio de la lista de borrado), también en un merge sin conflictos.

### R26
CUANDO el reviewer en modo merge emite `APPROVED`, `.claude/agents/leader.md` DEBE
ordenar que la entrada de la Bitácora del merge incluya la línea
`- **Archivos de enforcement promovidos:** <lista o ninguno>`.

### R27
El sistema DEBE ampliar `scripts/draft_flow.mjs` con los subcomandos
`merge-command <name>` y `merge-check <name>`, conservando `check`, `command`, `add`
y `stage`.

### R28
SI no hay un merge en curso al ejecutar `merge-command` o `merge-check` ENTONCES
`scripts/draft_flow.mjs` DEBE salir con código 2 y un mensaje por stderr
`[harness] no hay un merge en curso` sin crear ni modificar ningún archivo.

### R29
SI el draft de `<name>` no es válido (las causas de la feature 11, R25) al ejecutar
`merge-command` o `merge-check` ENTONCES `scripts/draft_flow.mjs` DEBE salir con
código 2 y un mensaje por stderr que empiece por `[harness] draft no válido:`.

### R30
CUANDO se ejecuta `merge-command <name>` con un merge en curso y algún archivo de
enforcement en conflicto sin su ruta de draft en `<name>`, `scripts/draft_flow.mjs`
DEBE imprimir por stderr `[harness] falta el draft de <ruta>: <ruta de draft>` por
cada uno, en orden de ruta, no imprimir ninguna línea de promoción y salir con
código 1.

### R31
CUANDO se ejecuta `merge-command <name>` con un merge en curso y todas las rutas de
draft de `E` en `<name>` existen, `scripts/draft_flow.mjs` DEBE imprimir por stdout
una sola línea formada, unida con ` && `, por: para cada archivo de `E` en orden de
ruta, `mkdir -p -- '<carpeta>' && cp -- '<ruta de draft>' '<ruta>'` (sin el `mkdir`
si está en la raíz); después `rm -r -- 'specs/<name>/draft'` si los archivos del
draft son exactamente esas rutas de draft, o `rm -- '<ruta de draft>'` por cada una
en otro caso; y al final `node scripts/draft_flow.mjs merge-check '<name>'`; y salir
con código 0.

### R57
CUANDO se ejecuta `merge-command <name>` con un merge en curso y sin archivos de
enforcement en conflicto, `scripts/draft_flow.mjs` DEBE imprimir
`[OK]    merge de <name>: sin archivos de enforcement en conflicto`, no imprimir
ninguna línea de promoción y salir con código 0.

### R32
CUANDO se ejecuta `merge-check <name>` con un merge en curso y algún archivo de `E`
tiene su ruta de draft en `<name>` (`draft sin promover`), no tiene fila en
`specs/<name>/process_merger.md` (`sin fila en process_merger.md`) o tiene un
marcador de conflicto en el árbol de trabajo (`marcadores de conflicto`),
`scripts/draft_flow.mjs` DEBE imprimir, en orden de ruta, una línea
`[PEND]  <ruta> (<motivo>)` por cada motivo de cada uno y salir con código 1.

### R58
CUANDO se ejecuta `merge-check <name>` con un merge en curso y ningún archivo de `E`
cumple un motivo de R32 (o `E` está vacío), `scripts/draft_flow.mjs` DEBE imprimir
`[OK]    merge de <name>: archivos de enforcement en conflicto promovidos` y salir con
código 0.

### R59
CUANDO se ejecutan `merge-command` o `merge-check`, la salida de
`git status --porcelain` del repositorio NO DEBE cambiar.

## C3 — El reviewer revisa con atención especial el enforcement

### R33
La sección «Modo merge» de `.claude/agents/reviewer.md` DEBE incluir una subsección
«Archivos de enforcement en conflicto» que, con `E` no vacío, ordene comprobar que
`node scripts/draft_flow.mjs merge-check <name>` sale con código 0 y que cada
archivo de `E` tiene fila en la sección `## Archivos de enforcement` de
`process_merger.md` con su ruta de draft en `specs/<name>/draft/`.

### R34
La subsección «Archivos de enforcement en conflicto» de `.claude/agents/reviewer.md`
DEBE ordenar comparar línea a línea el contenido de cada archivo de `E` en el árbol
de trabajo con `git show HEAD:<ruta>` y `git show MERGE_HEAD:<ruta>` y comprobar que
cada línea está en algún lado o es un ajuste sintáctico registrado en
`process_merger.md`.

### R35
La subsección «Archivos de enforcement en conflicto» de `.claude/agents/reviewer.md`
DEBE ordenar comprobar que la resolución no amplía permisos: ninguna entrada que
está en los dos lados de `protected_paths` (`harness.json`), `ENFORCEMENT_PATHS`
(`scripts/harness_common.mjs`), `permissions.ask`, `permissions.deny` o `hooks`
(`.claude/settings.json`) falta en el resultado, y ninguna entrada de
`agent_write_paths` (`harness.json`) o de `permissions.allow` del resultado falta en
los dos lados.

### R36
La subsección «Archivos de enforcement en conflicto» de `.claude/agents/reviewer.md`
DEBE ordenar ejecutar `node --check <ruta>` por cada archivo `.mjs` de `E`, con
resultado código 0 en cada uno.

### R37
CUANDO `E` contiene una ruta bajo `.claude/hooks/`, `scripts/harness_common.mjs` o
`.claude/settings.json`, la subsección «Archivos de enforcement en conflicto» de
`.claude/agents/reviewer.md` DEBE ordenar ejecutar el humo del hook
(`docs/verification.md`, «Verificación del harness», punto 3) sobre el árbol de
trabajo, con sus casos obligatorios.

### R38
SI alguna comprobación de R33-R37 no se cumple ENTONCES la subsección «Archivos de
enforcement en conflicto» de `.claude/agents/reviewer.md` DEBE ordenar emitir
`CHANGES_REQUESTED` (o `ESCALATE` si el motivo es un conflicto semántico).

### R39
La plantilla de `process_reviewer_merge.md` de `.claude/agents/reviewer.md` DEBE
incluir una sección `## Archivos de enforcement en conflicto` con una tabla
`| Ruta | Criterio | ¿Se cumple? | Evidencia |` (o `ninguno`).

## C4 — `process_merger.md` y el pre-commit

### R40
`.claude/agents/merger.md` y `docs/enforcement.md`, «Merge de `origin/main`», DEBEN
establecer que `process_merger.md` lo escribe solo el `merger`, en todo merge con
archivos en conflicto, también si todos son archivos de enforcement.

### R41
MIENTRAS hay un merge en curso, CUANDO `git ls-files --resolve-undo` lista algún
archivo de enforcement y una carpeta `specs/<n>/` cumple la regla de merge vigente
(feature 4, R44, con la precisión de la feature 9, R83 y R84), el gate `--staged`
DEBE salir con código 0 solo si, para cada uno de esos archivos: el
`specs/<n>/process_merger.md` del índice tiene su fila, su ruta de draft en `<n>` no
está en el índice y su contenido en el índice (`git show :<ruta>`) no tiene
marcadores de conflicto.

### R42
SI no se cumple alguna condición de R41 ENTONCES el gate `--staged` DEBE salir con
código 1 con un mensaje por stderr que empiece por `[harness] Commit/PR rechazado:`
y una línea por cada fallo con la ruta afectada y el motivo (`sin fila en
process_merger.md`, `draft en el índice` o `marcadores de conflicto`).

### R43
MIENTRAS hay un merge en curso, CUANDO `git ls-files --resolve-undo` no lista ningún
archivo de enforcement, el gate `--staged` DEBE devolver la misma decisión que la
versión anterior a esta feature, salvo el rechazo de R72.

### R44
`docs/enforcement.md`, «Capa 3 — chequeo en git», DEBE documentar las condiciones de
R41 para un commit de merge con archivos de enforcement en conflicto.

## C5 — Documentación coherente

### R45
`docs/enforcement.md`, «Merge de `origin/main`», DEBE documentar el flujo con
archivos de enforcement en conflicto en este orden: neutralización (leader o,
si el guard no puede, humano), `merge-prune` (leader), `merger` en el draft, línea
de promoción del merge
ejecutada por el humano, `merge-check`, `./init.sh`, `reviewer` en modo merge y
commit del merge con los archivos promovidos.

### R46
`docs/enforcement.md` DEBE documentar el patrón `@conflicted_draft` (en «Qué escribe
cada agente» y «Merge de `origin/main`») y la excepción de neutralización del leader
(junto a la «Excepción de aborto»).

### R47
Ningún archivo versionado fuera de `specs/` y `progress/` DEBE afirmar que un
conflicto en un archivo de enforcement aborta el merge, que el leader aborta por ese
motivo ni que el `merger` termina con `escalate` por estar en conflicto un archivo
de enforcement.

### R48
La tabla de subcomandos de `docs/enforcement.md`, «Draft de enforcement», DEBE
incluir `merge-command <name>` y `merge-check <name>` con lo que hacen y sus códigos
de salida.

### R49
`docs/index.md` DEBE incluir entradas para `neutralizando`, `@conflicted_draft` y
`draft desfasado`, la entrada `promoviendo` DEBE describir sus dos usos (subestado
de `in_progress` y estado del merge) y la de `draft_flow.mjs` DEBE nombrar los
subcomandos `check`, `command`, `add`, `stage`, `merge-command`, `merge-check` y
`merge-prune`.

### R50
El `_comment` de `harness.json` DEBE describir el patrón `@conflicted_draft` (rutas
de draft de los archivos de enforcement en conflicto del merge en curso, solo para
el `merger`).

### R51
La tabla de `## Puntos de control` de `docs/protocol.md` DEBE incluir una fila
«Promoción en un merge» (qué se comprueba: `merge-check` en 0 e `./init.sh` verde;
quién lo impone: instrucción del leader y el reviewer, con el pre-commit de respaldo;
si falla: el merge queda detenido y se consulta al humano).

## C6 — Comprobación reproducible

### R52
`docs/verification.md`, «Verificación del harness», DEBE incluir la comprobación
«Merge con conflicto en un archivo de enforcement»: una receta en un repositorio git
temporal que provoca un conflicto real en un archivo de enforcement y recorre la
neutralización, el draft, `merge-command`, la ejecución de la línea, `merge-check`
y el commit del merge con el `githooks/pre-commit` real, con el resultado esperado
de cada paso, exigida cuando una feature cambia el flujo de merge (guard del leader
o del `merger`, regla de merge del gate o subcomandos `merge-*` de
`draft_flow.mjs`).

### R53
CUANDO el implementer termina, `process_implementer.md` DEBE registrar la
comprobación de R52 ejecutada en una raíz de
`node scripts/draft_flow.mjs stage <name> <dir>` fuera del repositorio, con los
casos de `design.md` §12 y el resultado esperado y obtenido de cada uno, incluido
el commit del merge creado.

### R54
CUANDO el reviewer emite su veredicto, `process_reviewer.md` DEBE registrar la misma
comprobación repetida sobre los archivos ya promovidos, con su resultado obtenido.

## C7 — Draft propio desfasado tras el merge

### R60
El sistema DEBE ampliar `scripts/draft_flow.mjs` con el subcomando
`merge-prune <name>`, conservando los demás.

### R61
SI no hay un merge en curso o el draft de `<name>` no es válido al ejecutar
`merge-prune` ENTONCES `scripts/draft_flow.mjs` DEBE salir con código 2 y el mensaje
por stderr de R28 o de R29, sin crear ni modificar ningún archivo.

### R62
CUANDO se ejecuta `merge-prune <name>` con un merge en curso y hay algún draft sin
promover en el merge, `scripts/draft_flow.mjs` DEBE imprimir por stderr, en orden de
destino, `[harness] draft sin promover en el merge: <destino> (<ruta de draft o de la lista de borrado>)`
por cada uno, no borrar ni modificar ningún archivo y salir con código 1.

### R63
CUANDO se ejecuta `merge-prune <name>` con un merge en curso, sin drafts sin promover
en el merge y con algún archivo de draft o línea de borrado desfasados,
`scripts/draft_flow.mjs` DEBE borrar cada archivo de draft desfasado, quitar de la
lista de borrado cada línea de borrado desfasada (borrando la lista si no le quedan
líneas no vacías), borrar las carpetas que queden vacías bajo `specs/<name>/draft/`
(incluida esa), imprimir por stdout, en orden de destino,
`[OK]    draft desfasado: <destino> (<ruta de draft>)` o
`[OK]    borrado desfasado: <destino> (specs/<name>/draft/borrar.txt)` por cada uno y
salir con código 0.

### R64
CUANDO se ejecuta `merge-prune <name>` con un merge en curso y sin archivos de draft
ni líneas de borrado desfasados o sin promover en el merge, `scripts/draft_flow.mjs`
DEBE imprimir `[OK]    merge de <name>: sin drafts propios desfasados`, no modificar
ningún archivo y salir con código 0.

### R65
CUANDO se ejecuta `merge-prune <name>`, la salida de
`git status --porcelain -- . ':!specs/<name>/draft'` NO DEBE cambiar.

### R66
CUANDO `merge-prune <name>` sale con código 0, `node scripts/draft_flow.mjs check <name>`
ejecutado a continuación NO DEBE listar como pendiente ningún destino que no esté en
`E`.

### R67
CUANDO el comando de merge deja un merge en curso (con o sin conflictos),
`.claude/agents/leader.md` DEBE ordenar al leader ejecutar
`node scripts/draft_flow.mjs merge-prune <name>` después de la neutralización (si la
hay) y antes de lanzar al `merger` o de ejecutar `./init.sh`, y anotar en la «Sesión
actual» de `specs/<name>/history.md` las líneas `[OK]` que imprima.

### R68
SI `merge-prune` sale con un código distinto de 0 ENTONCES `.claude/agents/leader.md`
DEBE ordenar al leader detener el flujo sin `git merge --abort`, sin lanzar al
`merger`, sin ejecutar `./init.sh` y sin crear el commit del merge, anotar el bloqueo
en `specs/<name>/history.md` y consultar al humano.

### R69
CUANDO el comando de merge termina sin conflictos y deja un merge en curso,
`.claude/commands/sync-main.md` DEBE ordenar al leader ejecutar `merge-prune <name>`
antes de `./init.sh`, siguiendo `.claude/agents/leader.md` (R67, R68).

### R70
CUANDO el reviewer en modo merge emite `APPROVED`, `.claude/agents/leader.md` DEBE
ordenar que la entrada de la Bitácora del merge incluya la línea
`- **Drafts desfasados borrados:** <destinos o ninguno>`.

### R71
La sección «Modo merge» de `.claude/agents/reviewer.md` DEBE ordenar, en todo merge
(con o sin conflictos), ejecutar `node scripts/draft_flow.mjs check <name>`,
registrar su salida en la sección `## Draft de la feature` de
`process_reviewer_merge.md` y, si no sale con código 0, emitir `NEEDS_HUMAN`.

### R72
MIENTRAS hay un merge en curso, CUANDO una carpeta `specs/<n>/` cumple la regla de
merge vigente (feature 4, R44, con la precisión de la feature 9, R83 y R84) y tiene
algún draft pendiente en el índice, el gate `--staged` DEBE salir con código 1 con un
mensaje por stderr que empiece por `[harness] Commit/PR rechazado:` y una línea
`` `<destino>`: draft pendiente en el merge (<ruta de draft o de la lista de borrado>) ``
por cada uno.

### R73
`docs/enforcement.md` DEBE documentar: en «Merge de `origin/main`», el draft propio
desfasado (`merge-prune` en todo merge, tras la neutralización y antes del `merger` o
de `./init.sh`; qué borra; que se detiene ante un draft sin promover; y que tras un
merge `check` no propone revertir cambios de `main`); en «Draft de enforcement», la
fila `merge-prune <name>` de la tabla de subcomandos con lo que hace y sus códigos de
salida; y en «Capa 3 — chequeo en git», la condición de R72.

### R74
La fila «Commit» de `## Puntos de control` de `docs/protocol.md` DEBE incluir la
condición de R72 (el draft de la feature sin pendientes respecto del índice en el
commit de un merge).

### R75
La comprobación de R52 en `docs/verification.md` DEBE incluir además un archivo de
enforcement con draft propio ya promovido que el merge cambia sin conflicto, con la
ejecución de `merge-prune`, `check <name>` sin ese destino pendiente después y el
rechazo del pre-commit si el borrado no se añade al índice, y DEBE exigirse también
cuando una feature cambia `merge-prune` o la condición de R72.

## Entrega y cierre

### R55
Los cambios de los archivos de enforcement de esta feature DEBEN llegar a su sitio
solo por el draft de enforcement
(`specs/44-definir-como-se-resuelven-en-sync-main-los-conflictos-de-merge-en-archivos-de-enforcement/draft/`),
promovido por el humano.

### R56
CUANDO la feature se cierra, `./init.sh` DEBE terminar con código 0 y
`specs/44-definir-como-se-resuelven-en-sync-main-los-conflictos-de-merge-en-archivos-de-enforcement/draft/`
NO DEBE existir.

## Requisitos reemplazados

| Feature de origen | R<n> reemplazado | R<n> que lo sustituye | Motivo |
|-------------------|------------------|-----------------------|--------|
| `4-agente-merger-para-resolver-conflictos-de-merge` | R5 (solo «no escribe ningún archivo que no esté en conflicto salvo su informe») | R10, R12 | El merger escribe además la ruta de draft de cada archivo de enforcement en conflicto |
| `4-agente-merger-para-resolver-conflictos-de-merge` | R14 (solo la referencia a R36) | R3, R4 | Ya no se aborta por un conflicto en un archivo de enforcement |
| `4-agente-merger-para-resolver-conflictos-de-merge` | R15 (solo la condición «ninguno de los archivos en conflicto es un archivo de enforcement») | R4 | El merger se lanza también con archivos de enforcement en conflicto |
| `4-agente-merger-para-resolver-conflictos-de-merge` | R17 (solo las rutas de draft de los archivos de enforcement en conflicto) | R12 | El merger puede escribir esas rutas de draft |
| `4-agente-merger-para-resolver-conflictos-de-merge` | R18 (solo el mensaje «el leader debe abortar el merge») | R14 | El mensaje remite a la ruta de draft |
| `4-agente-merger-para-resolver-conflictos-de-merge` | R22 | R11 | `agent_write_paths.merger` gana `@conflicted_draft` |
| `4-agente-merger-para-resolver-conflictos-de-merge` | R26 (solo la neutralización del leader) | R5 | El guard permite al leader la neutralización durante un merge |
| `4-agente-merger-para-resolver-conflictos-de-merge` | R36 | R3, R4 | Un conflicto en un archivo de enforcement ya no aborta el merge |
| `4-agente-merger-para-resolver-conflictos-de-merge` | R41 (solo «R36» y «los únicos casos de aborto») | R9 | Los únicos casos de aborto son R37 y R38 |
| `4-agente-merger-para-resolver-conflictos-de-merge` | R27 (solo con archivos de enforcement en conflicto: la promoción del merge va antes de `./init.sh` y puede detener el flujo) | R19, R22, R23 | Entre el `resolved` del merger y `./init.sh` está la promoción del merge |
| `4-agente-merger-para-resolver-conflictos-de-merge` | R44 (solo los merges con archivos de enforcement en conflicto o con algún draft pendiente en el índice de la carpeta) | R41, R72 | El commit del merge exige además fila, draft fuera del índice y sin marcadores, y el draft de la feature sin pendientes respecto del índice |
| `4-agente-merger-para-resolver-conflictos-de-merge` | R59 (solo: `merge-prune` antes de `./init.sh` y detenerse si no sale con 0) | R67, R68, R69 | El draft propio desfasado se borra antes de verificar el merge |
| `4-agente-merger-para-resolver-conflictos-de-merge` | R83 (solo «y un conflicto en ellos aborte el merge (R36)») | R3, R10 | El conflicto en un archivo de enforcement se resuelve en el draft |
| `4-agente-merger-para-resolver-conflictos-de-merge` | R85 (solo la referencia a R36) | R9 | El aborto solo se produce por R37 o R38 |
| `9-definir-el-protocolo-de-trabajo-entre-agentes` | R3 (solo las transiciones M4-M7 y el conjunto M1-M17) | R8 | El diagrama del merge cambia M4, añade `merge-prune` a M5 y M6, acota M7 y añade `neutralizando`, `promoviendo` y M18-M25 |
| `11-definir-permisos-modelo-y-effort-de-cada-agente` | R1 (solo `merger`) | R11 | `agent_write_paths.merger` gana `@conflicted_draft` |
| `11-definir-permisos-modelo-y-effort-de-cada-agente` | R9 (solo el `merger` sobre la ruta de draft de un archivo de enforcement en conflicto, y el leader con `node scripts/draft_flow.mjs merge-prune <name>` durante un merge) | R12, R63, R67 | El merger escribe esas rutas de draft durante un merge; `merge-prune`, que ejecuta el leader, borra el draft propio desfasado |
| `11-definir-permisos-modelo-y-effort-de-cada-agente` | R45 (solo en modo merge: `NEEDS_HUMAN` en vez de `CHANGES_REQUESTED`) | R71 | En un merge, un draft pendiente es una regla del harness que deja de cumplirse y lo decide el humano |
| `11-definir-permisos-modelo-y-effort-de-cada-agente` | R41 (solo durante un merge) | R22, R24 | Con un merge en curso la promoción no se commitea aparte |
| `11-definir-permisos-modelo-y-effort-de-cada-agente` | R42 (solo durante un merge) | R23 | Con un merge en curso se detiene el merge y se consulta al humano |
| `11-definir-permisos-modelo-y-effort-de-cada-agente` | R43 (solo la neutralización) | R5 | El leader restaura el lado propio de los archivos de enforcement sin resolver |
| `202612051440-harness-guard` | R3 (solo la neutralización del leader) | R5 | Excepción para `git checkout --ours` de archivos de enforcement sin resolver |
| `3-migrar-los-scripts-del-harness-de-python-a-node-js` | R6 (solo la neutralización del leader) | R5 | Excepción para `git checkout --ours` de archivos de enforcement sin resolver |
