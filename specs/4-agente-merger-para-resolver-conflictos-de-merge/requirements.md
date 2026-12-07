# Requirements — 4-agente-merger-para-resolver-conflictos-de-merge

> Notación EARS (ver `docs/specs.md`).
>
> **Ámbito: harness.** Esta feature solo modifica el harness (agentes, skill,
> guard, gate, `harness.json`, `init` y documentación), así que **no lleva tests
> permanentes** (`docs/verification.md`, "Dos ámbitos"; decisión v5 del humano en
> `progress/history/_bootstrap.md`). El criterio C9 («Hay tests del guard y del
> chequeo de git para el caso merge») se traduce en **comprobaciones
> reproducibles** ejecutadas en repositorios git temporales (R55, R56), que el
> implementer anota en `process_implementer.md` y el reviewer repite en
> `process_reviewer.md` (decisión D1 del humano, `design.md` §7).
>
> **Revisión 2 (decisiones D1-D5 del humano, 2026-12-06).** Cambian R3, R5, R8,
> R10, R11, R13-R18, R20, R28-R30, R33, R36, R41, R42, R44, R45, R48-R50, R54-R56;
> se retira R43; se añaden R59-R77. Los ids existentes no se renumeran.
>
> **Revisión 3 (respuestas Q1-Q5 del humano, spec aprobado con estos cambios,
> 2026-12-06).** Cambian el glosario («Archivos del harness», «Afecta al harness»,
> «Archivos de enforcement»; nuevos «El merger no puede actuar» y «Corrección del
> implementer»), la tabla de cobertura (C5, C6), R2, R14, R28-R31, R33, R40, R41,
> R49, R50, R51, R53, R55, R56, R60, R65, R66, R70 y R71; se añaden R78-R84. Los ids
> existentes no se renumeran. **C6 reformulado por el humano (Q3):** cuando
> `./init.sh` falla dos veces seguidas ya no se aborta el merge: se para y se
> consulta al humano sin abortar (R40). Los demás motivos de aborto de C6
> (enforcement, semántico, contradicción con un `requirements.md`) no cambian.
>
> **Revisión 4 (ajuste mínimo tras el `CHANGES_REQUESTED` del reviewer,
> `process_reviewer.md` ronda 1, 2026-12-06; feature `in_progress`, se implementa
> tras la aprobación humana).** Cambian la nota de «Metacaracteres» (llaves, como
> ya hace `MERGER_BRACE` del guard), R61 y R63 (R62 no cambia de texto, pero hereda
> la nota); el glosario (nuevo «Informe del merge en curso»), R28, R29, R33, R41 y
> R49 (solo cuentan los informes del merge en curso); R14 y la tabla de cobertura
> (C6); se añade R85 (aborto bloqueado por el hook). Los ids existentes no se
> renumeran.
>
> Glosario:
>
> - **El guard**: `.claude/hooks/guard.mjs`. **El gate**: `scripts/harness_gate.mjs`
>   (`--staged` lo ejecuta `githooks/pre-commit`; `--range` lo ejecuta la CI de
>   `.github/workflows/harness.yml`).
> - **La raíz**: `CLAUDE_PROJECT_DIR` para el guard; `git rev-parse --show-toplevel`
>   para el gate.
> - **Merge en curso**: `git rev-parse -q --verify MERGE_HEAD`, ejecutado en la
>   raíz, sale con código 0.
> - **Archivos en conflicto**: las rutas (relativas a la raíz, con `/`) que listan
>   `git ls-files -u` (conflictos sin resolver) y `git ls-files --resolve-undo`
>   (conflictos ya resueltos con `git add`), ejecutados en la raíz mientras hay un
>   merge en curso. `git merge` y `git merge --abort` vacían el resolve-undo, así
>   que el conjunto solo contiene los conflictos del merge en curso. Si no hay
>   merge en curso, el conjunto es vacío.
> - **Archivos de enforcement**: rutas que casan con la constante
>   `ENFORCEMENT_PATHS` de `scripts/harness_common.mjs` con la misma semántica que
>   `protected_paths` (`/` final = prefijo; sin `/` = archivo exacto). Su valor es
>   el de `design.md` §3 (decisión D2, aprobada, ampliada por Q5 con lo que
>   `./init.sh` ejecuta o importa, R83).
> - **`<name>` del merge**: la feature en cuya carpeta `specs/<name>/` se
>   registran los informes y la bitácora del merge (R10, decisión D3).
> - **Lados del merge**: el propio (`HEAD`) y el fusionado (`MERGE_HEAD`). Una
>   feature «tiene cambios en un lado» si alguna ruta de `specs/<n>/` aparece en
>   `git diff --name-only HEAD...MERGE_HEAD` (lado fusionado) o en
>   `git diff --name-only MERGE_HEAD...HEAD` (lado propio).
> - **Conjunto de cambios del merge**: la unión de las rutas de esos dos diffs.
> - **Archivos del harness** (decisión Q1): rutas que no están bajo ninguna entrada
>   de `dev_dirs` de `harness.json` (hoy `backend/` y `frontend/`), más las que
>   están bajo `<entrada>docs/` de alguna de ellas (hoy `backend/docs/` y
>   `frontend/docs/`). `specs/` y `progress/` son harness.
> - **Afecta al harness**: el conjunto de cambios del merge contiene algún archivo
>   del harness que no está bajo `specs/` ni `progress/` (un merge que solo cambia
>   `specs/` y `progress/` no dispara R65; el reviewer revisa igual esos cambios por
>   R29, Q1).
> - **El merger no puede actuar**: el merge en curso no tiene archivos en conflicto,
>   o el merger terminó con `out_of_scope` (R78), o la última corrección la hizo el
>   implementer (decisión Q3).
> - **Corrección del implementer**: la intervención del `implementer` en modo merge
>   (R82), registrada en `specs/<name>/process_implementer_merge.md`.
> - **Informe del merge en curso** (revisión 4): `specs/<name>/process_merger.md`
>   o `specs/<name>/process_implementer_merge.md` cuando el archivo existe en el
>   árbol de trabajo y `git status --porcelain -- <ruta>`, ejecutado en la raíz con
>   el merge en curso, imprime alguna línea: el archivo está sin trackear o tiene
>   cambios respecto de `HEAD`, estén ya en el índice o no. Incluye el informe que
>   el merger o el implementer reescribe en una vuelta posterior del mismo merge
>   (R31, R39, R71, R79) y el que el leader ya añadió con `git add` (p. ej. si el
>   pre-commit rechazó un primer intento de commit). R9 exige el árbol limpio antes
>   del comando de merge, así que esas diferencias las produjo el merge en curso. Un
>   informe de un merge anterior, ya commiteado y sin cambios, no es un informe del
>   merge en curso.
> - **Merge sin conflictos**: `git merge --no-ff --no-commit origin/main` sale con
>   código 0 y deja un merge en curso (incluye el caso que con `--ff` habría sido
>   fast-forward).
> - **El comando de merge**: `git merge --no-ff --no-commit origin/main` (R11).
> - **Conjunto de resolución**: las rutas que están a la vez en
>   `git diff --cached --name-only --no-renames` (índice frente a `HEAD`) y en
>   `git diff --cached --name-only --no-renames MERGE_HEAD` (índice frente al
>   commit fusionado), es decir, lo que el commit del merge cambia respecto de
>   **ambos** lados. Para un commit de merge `M` ya creado (CI): las rutas que
>   están en `git diff --name-only --no-renames <p> M` para **todos** sus padres `<p>`.
> - **Los tests** (criterio C6): la ejecución de `./init.sh` (hoy valida el harness;
>   cuando se implemente, ejecutará también los tests del sistema). "Fallan" =
>   código de salida distinto de 0.
> - **Inspección**: lectura del archivo indicado con resultado esperado explícito
>   (evidencia válida del checklist del reviewer para el harness).

## Cobertura de los criterios de `feature.json`

| # | Criterio (resumen) | Requirements |
|---|--------------------|--------------|
| C1 | Agente nuevo `merger` en `.claude/agents/`, coordinado por el leader | R1, R2, R14, R15 |
| C2 | Skill `/sync-main`: `git fetch` + `git merge origin/main`, sin rebase ni force push | R8, R9, R10, R11, R12, R13 |
| C3 | Con conflictos, el leader lanza al merger; el guard solo lo deja editar los archivos en conflicto | R15, R16, R17, R18, R19, R20, R21, R22, R24, R61, R62, R63, R64 |
| C4 | El merger solo combina los dos lados, sin añadir comportamiento, y registra cada decisión en `specs/<name>/process_merger.md` | R3, R4, R5, R6, R7, R67, R68 |
| C5 | Tras resolver: `./init.sh`, revisión del reviewer, commit del leader si aprueba; el push sigue pidiendo confirmación (D1: el reviewer revisa **todo** merge, con o sin conflictos, y el merge queda sin commitear hasta su aprobación; Q3: si el merger no puede actuar, corrige el implementer y el reviewer revisa su corrección) | R23, R27, R28, R29, R30, R31, R32, R33, R34, R35, R59, R60, R65, R69, R70, R71, R72, R73, R74, R78, R79, R80, R82, R84 |
| C6 | `git merge --abort` y consulta al humano: enforcement, semántico, contradice un `requirements.md`; tests fallan 2 veces seguidas (reformulado por Q3: se consulta al humano **sin abortar**); regla del harness que deja de cumplirse (Q2: consulta sin abortar) | R18, R25, R36, R37, R38, R39, R40, R41, R66, R81, R83, R84, R85 |
| C7 | El pre-commit y la CI aceptan commits de merge que traen carpetas de otras features (siempre que el merge esté revisado, D1) | R42, R44, R45, R46, R47, R48, R73, R74, R75, R77 |
| C8 | La bitácora de `history.md` registra el merge con los archivos en conflicto y un link al informe | R41, R49 |
| C9 | Tests del guard y del chequeo de git para el caso merge (reformulado: comprobaciones reproducibles, D1) y documentación actualizada | R26, R50, R51, R52, R53, R54, R55, R56, R57, R58, R76 |

## Agente `merger`

## R1
El sistema DEBE incluir el archivo `.claude/agents/merger.md` con un frontmatter delimitado por `---` que declare `name: merger`, una `description` no vacía y `tools: Read, Edit, Write, Glob, Grep, Bash` (sin `Agent`).

## R2
`.claude/agents/merger.md` DEBE establecer que el merger solo actúa cuando el leader lo lanza con un merge en curso, que recibe `<name>` y la lista de archivos en conflicto, y que su respuesta final es exactamente una línea `resolved -> specs/<name>/process_merger.md`, `escalate -> specs/<name>/process_merger.md` u `out_of_scope -> specs/<name>/process_merger.md` (R78).

## R3
`.claude/agents/merger.md` DEBE prohibir añadir comportamiento: cada región en conflicto se resuelve solo con líneas presentes en el lado propio (`git show HEAD:<ruta>`), en el lado fusionado (`git show MERGE_HEAD:<ruta>`) o en ambos, admitiendo únicamente los ajustes sintácticos imprescindibles para que ambos lados coexistan (separadores, comas de JSON, orden, eliminación de duplicados), que se registran como tales en el informe.

## R4
`.claude/agents/merger.md` DEBE ordenar registrar en `specs/<name>/process_merger.md`, por cada archivo en conflicto y cada región, la ruta, un resumen de cada lado, la decisión (`propio`, `fusionado` o `combinación`), la justificación y la clasificación (`textual`, `semántico` o `contradice requirements`), sobrescribiendo el informe si ya existe.

## R5
`.claude/agents/merger.md` DEBE establecer que el merger solo ejecuta en `Bash` `git status`, `git diff`, `git log`, `git show`, `git add` de archivos en conflicto y `./init.sh` (sin encadenar comandos, sin redirecciones y sin `--output`), que no usa `PowerShell`, que `git fetch`, `git merge` (incluidas `--continue` y `--abort`) y `git commit` los ejecuta solo el leader, y que no escribe ningún archivo que no esté en conflicto salvo su informe (decisión D5).

## R6
`.claude/agents/merger.md` DEBE ordenar que, CUANDO resolver una región exija elegir entre comportamientos incompatibles de los dos lados o producir un comportamiento que ninguno de los lados tiene por sí solo (conflicto semántico), el merger no resuelva esa región, registre el motivo y termine con `escalate -> specs/<name>/process_merger.md`.

## R7
`.claude/agents/merger.md` DEBE ordenar que, CUANDO una resolución contradiga un `R<n>` del `requirements.md` de alguna feature con cambios en cualquiera de los dos lados del merge, el merger no aplique esa resolución, registre el `R<n>` afectado y termine con `escalate -> specs/<name>/process_merger.md`.

## Skill `/sync-main`

## R8
El sistema DEBE incluir el archivo `.claude/commands/sync-main.md` con un frontmatter delimitado por `---` que declare `description` y no declare `argument-hint` (la skill no recibe argumentos, decisión D3).

## R9
`.claude/commands/sync-main.md` DEBE ordenar al leader comprobar, antes de cualquier `git fetch` o `git merge`, que `git status --porcelain` no imprime nada y que no hay un merge en curso, y, si alguna de las dos condiciones falla, parar e informar al humano sin ejecutar `git fetch` ni `git merge`.

## R10
`.claude/commands/sync-main.md` DEBE ordenar al leader, después de `git fetch origin` y antes de `git merge`, fijar `<name>` como el campo `name` del `specs/<n>/feature.json` de la única carpeta `specs/<n>/` con alguna ruta en `git diff --name-only origin/main...HEAD -- specs/` (la feature que la rama creó o modificó respecto de `origin/main`) y, si hay cero o más de una, preguntar al humano sin ejecutar `git merge` (decisión D3).

## R11
`.claude/commands/sync-main.md` DEBE ordenar al leader ejecutar `git fetch origin` y, después, `git merge --no-ff --no-commit origin/main` (decisión D1: el merge queda sin commitear, también si habría sido fast-forward).

## R12
`.claude/commands/sync-main.md` y la sección de sincronización de `.claude/agents/leader.md` DEBEN prohibir explícitamente `git rebase`, `git pull --rebase` y `git push` con `--force`, `-f` o `--force-with-lease`, sin contener ninguna instrucción que los ejecute.

## R13
CUANDO el comando de merge sale con código 0 sin dejar un merge en curso (`Already up to date.`), `.claude/commands/sync-main.md` DEBE ordenar al leader informar al humano de que no hay nada que fusionar, sin lanzar al merger ni al reviewer.

## R14
`.claude/agents/leader.md` DEBE incluir una sección «Sincronizar con main» que remita a `/sync-main`, describa el flujo de R13, R15, R27-R41, R49, R59, R60, R70-R72, R79, R81, R84 y R85 y liste al `merger` entre los subagentes que coordina el leader.

## Conflictos y guard

## R15
CUANDO el comando de merge termina con conflictos y ninguno de los archivos en conflicto es un archivo de enforcement, `.claude/agents/leader.md` DEBE ordenar al leader anotar la lista de archivos en conflicto en la «Sesión actual» de `specs/<name>/history.md` y lanzar un subagente `merger` pasándole `<name>` y esa lista.

## R16
MIENTRAS hay un merge en curso, CUANDO el `agent_type` es `merger` y la ruta de escritura de `Edit`, `Write`, `MultiEdit` o `NotebookEdit` es un archivo en conflicto (sin resolver o ya resuelto con `git add`) que no es un archivo de enforcement, el guard DEBE permitir la llamada (código 0), también si la ruta es protegida. (`Bash` y `PowerShell` del merger: R61-R64.)

## R17
CUANDO el `agent_type` es `merger` y la ruta de escritura de `Edit`, `Write`, `MultiEdit` o `NotebookEdit` está dentro de la raíz y no es un archivo en conflicto ni casa con `specs/*/process_merger.md`, el guard DEBE bloquear la llamada (código 2) con un mensaje por stderr que empiece por `[harness] Bloqueado:`.

## R18
SI el `agent_type` es `merger` y la ruta de escritura de `Edit`, `Write`, `MultiEdit` o `NotebookEdit` es un archivo de enforcement ENTONCES el guard DEBE bloquear la llamada (código 2), aunque la ruta sea un archivo en conflicto, con un mensaje que indique que es un archivo de enforcement y que el leader debe abortar el merge.

## R19
MIENTRAS no hay un merge en curso, el guard DEBE tratar como vacío el conjunto de archivos en conflicto, de modo que el `merger` solo pueda escribir rutas que casen con `specs/*/process_merger.md`.

## R20
SI la consulta a git del guard (`git rev-parse -q --verify MERGE_HEAD`, `git ls-files -u` o `git ls-files --resolve-undo`) no se puede ejecutar o sale con un código distinto de 0 ENTONCES el guard DEBE tratar como vacío el conjunto de archivos en conflicto (fail-closed).

## R21
El guard DEBE honrar el patrón `@conflicted` de `agent_write_paths` solo para el `agent_type` `merger`; para cualquier otro agente el patrón NO DEBE conceder ninguna ruta.

## R22
`harness.json` DEBE declarar `agent_write_paths.merger` con exactamente los patrones `@conflicted` y `specs/*/process_merger.md`.

## R23
`harness.json` DEBE añadir el patrón `specs/*/process_reviewer_merge.md` a `agent_write_paths.reviewer`, conservando `specs/*/process_reviewer.md`.

## R24
CUANDO el `agent_type` no es vacío ni `leader` y algún segmento de un comando `Bash` o `PowerShell` ejecuta el subcomando git `merge` (en cualquier forma, incluidas `--continue` y `--abort`) o `pull`, el guard DEBE bloquear la llamada (código 2) con un mensaje que empiece por `[harness] Bloqueado:`.

## R25
CUANDO el `agent_type` es vacío o `leader`, la herramienta es `Bash` o `PowerShell` y el comando, sin espacios iniciales ni finales, es exactamente `git merge --abort`, el guard DEBE permitir la llamada (código 0) aunque `harness.json` no sea JSON válido (p. ej. porque tiene marcadores de conflicto).

## R26
Para toda llamada cuyo `agent_type` no es `merger` y que no está cubierta por R24 o R25, el guard DEBE devolver la misma decisión (bloquear o permitir) que la versión anterior a esta feature.

## Después de resolver

## R27
CUANDO el merger termina con `resolved`, `.claude/agents/leader.md` DEBE ordenar al leader ejecutar `./init.sh` antes de lanzar al reviewer.

## R28
CUANDO `./init.sh` termina con código 0 con un merge en curso (tras una resolución del merger, tras un merge sin conflictos o tras una corrección del implementer), `.claude/agents/leader.md` DEBE ordenar al leader lanzar un subagente `reviewer` en modo merge pasándole `<name>`, la lista de archivos en conflicto (vacía si no los hubo) y, si `specs/<name>/process_implementer_merge.md` es un informe del merge en curso, la referencia a ese archivo (un informe de un merge anterior no se pasa).

## R29
`.claude/agents/reviewer.md` DEBE incluir una sección «Modo merge» que ordene, para la feature `<name>` recibida del leader (no la feature `in_progress`), con o sin conflictos: leer `specs/<name>/process_merger.md` si hubo conflictos y es un informe del merge en curso, y `specs/<name>/process_implementer_merge.md` si es un informe del merge en curso (revisando la corrección del implementer, Q3), sin revisar como parte del merge los informes de un merge anterior; revisar cada ruta del conjunto de cambios del merge y, para cada ruta del conjunto de resolución, comparar su contenido con `git show HEAD:<ruta>` y `git show MERGE_HEAD:<ruta>`; comprobar con `git diff --check` que no quedan marcadores de conflicto; comprobar que cada resolución cumple R3; contrastar los cambios con los `requirements.md` de las features con cambios en cada lado; y comprobar que `./init.sh` termina con código 0.

## R30
La sección «Modo merge» de `.claude/agents/reviewer.md` DEBE indicar que el reviewer escribe su veredicto en `specs/<name>/process_reviewer_merge.md` con la línea `**Veredicto:** APPROVED`, `**Veredicto:** CHANGES_REQUESTED`, `**Veredicto:** ESCALATE` (para conflictos semánticos o contradicciones con un `requirements.md`) o `**Veredicto:** NEEDS_HUMAN` (para reglas del harness que dejan de cumplirse, R66, Q2) y responde una sola línea `<veredicto> -> specs/<name>/process_reviewer_merge.md`.

## R31
CUANDO el reviewer en modo merge emite `CHANGES_REQUESTED` en un merge con archivos en conflicto y es su primera o segunda revisión de ese merge, `.claude/agents/leader.md` DEBE ordenar al leader anotar el número de ronda en la «Sesión actual» de `specs/<name>/history.md` y relanzar al merger con la referencia a `specs/<name>/process_reviewer_merge.md`.

## R32
SI el reviewer en modo merge emite `CHANGES_REQUESTED` en su tercera revisión del mismo merge ENTONCES `.claude/agents/leader.md` DEBE ordenar al leader detener el flujo sin crear el commit del merge, anotar el bloqueo en `specs/<name>/history.md` y consultar al humano.

## R33
CUANDO el reviewer en modo merge emite `APPROVED`, `.claude/agents/leader.md` DEBE ordenar al leader añadir al índice (`git add`) los archivos en conflicto resueltos (los de la lista anotada en la «Sesión actual», si los hay), `specs/<name>/process_merger.md` (si es un informe del merge en curso), `specs/<name>/process_implementer_merge.md` y los archivos que ese informe lista como modificados o creados (si es un informe del merge en curso; los que lista un informe de un merge anterior no se añaden), `specs/<name>/process_reviewer_merge.md` y `specs/<name>/history.md`, y crear el commit del merge con `git commit --no-edit`.

## R34
`.claude/commands/sync-main.md` y `.claude/agents/leader.md` DEBEN establecer que el leader no hace push del merge salvo que el humano lo pida o lo confirme.

## R35
`.claude/settings.json` DEBE conservar `Bash(git push:*)`, `Bash(git push)` y `PowerShell(git push*)` en `permissions.ask`.

## Abortar y consultar al humano

## R36
CUANDO el comando de merge termina con conflictos y alguno de los archivos en conflicto es un archivo de enforcement, `.claude/agents/leader.md` DEBE ordenar al leader ejecutar `git merge --abort` sin lanzar al merger y consultar al humano.

## R37
CUANDO el merger termina con `escalate`, `.claude/agents/leader.md` DEBE ordenar al leader ejecutar `git merge --abort` y consultar al humano.

## R38
CUANDO el reviewer en modo merge emite `ESCALATE`, `.claude/agents/leader.md` DEBE ordenar al leader ejecutar `git merge --abort` y consultar al humano.

## R39
CUANDO `./init.sh` falla tras una resolución del merger y la ejecución anterior de `./init.sh` en ese mismo merge no falló (o no existe), `.claude/agents/leader.md` DEBE ordenar al leader relanzar al merger con la salida de `./init.sh`.

## R40
SI `./init.sh` falla dos veces seguidas durante el mismo merge ENTONCES `.claude/agents/leader.md` DEBE ordenar al leader detener el flujo **sin** ejecutar `git merge --abort` y sin crear el commit del merge, anotar el bloqueo en `specs/<name>/history.md` y consultar al humano (decisión Q3: reemplaza el aborto del criterio C6 para los tests).

## R41
CUANDO el leader aborta un merge según R36, R37 o R38 (los únicos casos de aborto tras la revisión 3), `.claude/agents/leader.md` DEBE ordenar añadir al final de la «Bitácora» de `specs/<name>/history.md` una entrada con la fecha, el motivo del aborto, la lista de archivos en conflicto (o `ninguno`) y, si `process_merger.md` era un informe del merge en curso (comprobado antes del aborto), un link markdown relativo a `process_merger.md`.

## Chequeo de git (pre-commit y CI)

## R42
MIENTRAS hay un merge en curso, el gate `--staged` DEBE aplicar la regla de merge (R44, R45) a todo commit, contenga o no rutas protegidas, en lugar de la regla de rutas protegidas de R46 (decisión D1: todo merge pasa por el reviewer).

## R43
**Retirado** en la revisión 2 (D1): un commit de merge sin rutas protegidas en el conjunto de resolución ya no se acepta sin revisión; lo sustituyen R42, R44 y R45.

## R44
MIENTRAS hay un merge en curso, CUANDO exactamente una carpeta `specs/<name>/` tiene `process_reviewer_merge.md` en el conjunto de resolución con un contenido en el índice (`git show :specs/<name>/process_reviewer_merge.md`) que casa con `Veredicto:` seguido de `APPROVED` y, si `git ls-files --resolve-undo` no está vacío (hubo conflictos resueltos), esa misma carpeta tiene también `process_merger.md` en el conjunto de resolución, el gate `--staged` DEBE salir con código 0.

## R45
SI hay un merge en curso y no existe exactamente una carpeta que cumpla las condiciones de R44 ENTONCES el gate `--staged` DEBE salir con código 1 y un mensaje por stderr que empiece por `[harness] Commit/PR rechazado:` e indique que el commit de merge exige `specs/<name>/process_reviewer_merge.md` APPROVED (y `process_merger.md` si hubo conflictos) en exactamente una feature.

## R46
MIENTRAS no hay un merge en curso, el gate `--staged` DEBE aplicar la regla anterior a esta feature sin cambios (rutas protegidas ⇒ exactamente una feature `specs/<name>/` con status `in_progress` o `done`).

## R47
CUANDO `HARNESS_BYPASS=1` está definida, el gate `--staged` DEBE omitir el chequeo y salir con código 0 también con un merge en curso.

## R48
CUANDO el rango de la CI incluye un commit de merge que trae desde la base carpetas `specs/<name>/` de otras features, el gate `--range` DEBE salir con código 0 siempre que el diff `BASE...HEAD` incluya una feature en `done` cuyo `process_reviewer.md` diga `**Veredicto:** APPROVED` y cada commit de merge del rango cumpla R75, sin exigir nada a las carpetas traídas desde la base.

## Bitácora

## R49
CUANDO el reviewer en modo merge emite `APPROVED`, `.claude/agents/leader.md` DEBE ordenar al leader añadir, antes del commit del merge, al final de la «Bitácora» de `specs/<name>/history.md` una entrada `### <fecha> — <name> (merge de origin/main)` con el hash corto de `origin/main` fusionado, la lista de archivos en conflicto (o `ninguno`) y links markdown relativos a `process_reviewer_merge.md` y, solo si son informes del merge en curso, a `process_merger.md` y a `process_implementer_merge.md`.

## Documentación e `init`

## R50
`docs/enforcement.md` DEBE documentar: la fila del `merger` en la tabla de agentes de la capa 2 y en la de `agent_write_paths`; la entrada `specs/*/process_implementer_merge.md` del `implementer` y que el implementer puede trabajar con un merge en curso (modo merge, R82); el patrón `@conflicted` (sin resolver y resueltos con `git add`); la lista de archivos de enforcement; la lista de comandos permitidos al merger en `Bash` y el bloqueo de `PowerShell` para el merger; el bloqueo de `git merge` y `git pull` para agentes distintos del leader; la excepción de `git merge --abort` con `harness.json` inválido; la regla de merge del pre-commit (conjunto de resolución, `process_reviewer_merge.md` APPROVED y `process_merger.md` si hubo conflictos); el hook `pre-merge-commit`; y la regla de la CI para commits de merge (R75), que acepta los que traen carpetas de otras features.

## R51
`docs/specs.md` DEBE incluir `process_merger.md`, `process_reviewer_merge.md` y `process_implementer_merge.md` en el árbol de la carpeta de una feature y en la convención de nombres de informes, y la tabla de informes de `README.md` DEBE incluir esos tres archivos con el agente que los escribe.

## R52
`AGENTS.md`, `CLAUDE.md`, `README.md` y `docs/architecture.md` DEBEN mencionar al agente `merger` allí donde enumeran los subagentes o los informes `process_<agente>.md` y, en el caso de `AGENTS.md` y `CLAUDE.md`, también la skill `/sync-main`.

## R53
`AGENTS.md` (regla «Toca solo la carpeta de tu feature») y `CHECKPOINTS.md` (C2, «Ningún cambio de la rama toca archivos de otra feature») DEBEN exceptuar los cambios traídos por un commit de merge de `origin/main`, las resoluciones registradas en `process_merger.md` y las correcciones registradas en `process_implementer_merge.md`.

## R54
`scripts/init.mjs` DEBE incluir `.claude/agents/merger.md`, `.claude/commands/sync-main.md` y `githooks/pre-merge-commit` en `BASE_FILES`, de modo que `./init.sh` informe `[FAIL]  Falta archivo base: <ruta>` si falta alguno.

## Verificación reproducible del caso merge

## R55
El checklist de `process_implementer.md` y de `process_reviewer.md` DEBE incluir comprobaciones reproducibles del guard en un repositorio git temporal con un merge en curso y conflictos (payload JSON por stdin a `.claude/hooks/guard.mjs` con `CLAUDE_PROJECT_DIR` apuntando al temporal), con resultado esperado y obtenido, para cada caso de `design.md` §8.1, que cubren R16-R21, R24, R25, R61-R64, R80 y R83 (incluido que el guard deja trabajar al implementer con un merge en curso).

## R56
El checklist de `process_implementer.md` y de `process_reviewer.md` DEBE incluir comprobaciones reproducibles del gate y de los hooks de git en repositorios git temporales (incluidos `githooks/pre-commit` real lanzado por `git commit`, `githooks/pre-merge-commit` real lanzado por `git merge` y `--range` sobre una rama con commits de merge), con resultado esperado y obtenido, para cada caso de `design.md` §8.2, que cubren R42, R44-R48 y R73-R75 (incluido que el pre-commit acepta el commit de merge con una corrección del implementer fuera de los archivos en conflicto).

## R57
`docs/verification.md` (punto 5, prueba de guards con agentes reales) DEBE incluir al `merger` entre los agentes que intentan una escritura fuera de su ámbito y una dentro.

## R58
CUANDO el implementer termina, `./init.sh` DEBE salir con código 0.

## Revisión 2 — merge sin conflictos (D1)

## R59
CUANDO el comando de merge termina sin conflictos y deja un merge en curso (incluido el caso que habría sido fast-forward), `.claude/commands/sync-main.md` DEBE ordenar al leader ejecutar `./init.sh` sin lanzar al merger y seguir el flujo de revisión de `.claude/agents/leader.md` (R28).

## R60
CUANDO `./init.sh` falla con un merge en curso, la ejecución anterior de `./init.sh` en ese mismo merge no falló (o no existe) y el merger no puede actuar porque el merge no tiene archivos en conflicto o la última corrección la hizo el implementer, `.claude/agents/leader.md` DEBE ordenar al leader lanzar un subagente `implementer` en modo merge (R82) con `<name>` y la salida de `./init.sh`, sin ejecutar `git merge --abort` (decisión Q3).

## Revisión 2 — guard: comandos del merger (D5)

> «Metacaracteres» = cualquiera de `;`, `&`, `|`, `<`, `>`, `` ` ``, `$`, `(`, `)`,
> salto de línea o retorno de carro, y toda `{` que no vaya inmediatamente
> precedida de `@` o `^`, en cualquier posición del comando (también entre
> comillas). Las `{` de `@{…}` y `^{…}` (sintaxis de revisiones de git, p. ej.
> `HEAD@{1}`, `HEAD^{tree}`) no son metacaracteres. Motivo de la llave (revisión
> 4): Bash expande `git diff {--output=out.txt,HEAD}` a
> `git diff --output=out.txt HEAD`; con `@` o `^` delante, cada palabra expandida
> empieza por `@`/`^` y git no la toma como opción. Los tokens se obtienen con el
> `tokenize` de Bash del guard.

## R61
CUANDO el `agent_type` es `merger`, la herramienta es `Bash` y el comando, sin espacios iniciales ni finales y sin metacaracteres (incluida toda `{` que no vaya inmediatamente precedida de `@` o `^`, ver la nota), es exactamente `./init.sh` o sus tokens son `git` seguido inmediatamente de `status`, `diff`, `log` o `show` sin ningún token posterior que empiece por `--ou` (`--output` y sus abreviaturas), el guard DEBE permitir la llamada (código 0).

## R62
CUANDO el `agent_type` es `merger`, la herramienta es `Bash`, el comando no tiene metacaracteres y sus tokens son `git add`, un `--` opcional y una o más rutas sin opciones (ningún token anterior a `--` empieza por `-`), sin `*`, `?` ni `[` y sin `:` inicial, cada una de las cuales, relativa a la raíz, es un archivo en conflicto que no es un archivo de enforcement, el guard DEBE permitir la llamada (código 0).

## R63
SI el `agent_type` es `merger`, la herramienta es `Bash` y el comando no cumple R61 ni R62 (p. ej. comandos encadenados, redirecciones, sustituciones, expansiones de llaves como `git diff {--output=x,HEAD}` o `git diff {a,b}`, opciones globales de git como `-c` o `-C`, `--output`, prefijos `VAR=`, `git add` de rutas sin conflicto, de directorios o con opciones, `git checkout`, `git restore`, `git stash`, `git reset`, `git merge`, `git commit` o cualquier otro programa) ENTONCES el guard DEBE bloquear la llamada (código 2) con un mensaje que empiece por `[harness] Bloqueado:` y enumere los comandos permitidos al merger.

## R64
SI el `agent_type` es `merger` y la herramienta es `PowerShell` ENTONCES el guard DEBE bloquear la llamada (código 2) con un mensaje que empiece por `[harness] Bloqueado:`.

## Revisión 2 — reviewer en modo merge y documentación (D1, D4)

## R65
CUANDO el merge afecta al harness, la sección «Modo merge» de `.claude/agents/reviewer.md` DEBE ordenar al reviewer leer el `requirements.md` de cada feature con cambios en algún lado y cada documento del conjunto de cambios del merge (`docs/*.md`, `backend/docs/`, `frontend/docs/` y, en general, `<entrada de dev_dirs>docs/`, `AGENTS.md`, `CLAUDE.md`, `CHECKPOINTS.md`, `README.md`), comprobar sobre el árbol fusionado que cada `R<n>` y cada regla de esos documentos que se refiere a un archivo del harness del conjunto de cambios del merge que no está bajo `specs/` ni `progress/` se sigue cumpliendo, y registrarlo en `process_reviewer_merge.md` en una tabla `Documento | R<n> o regla | ¿Se cumple? | Evidencia`.

## R66
SI alguna comprobación de R65 no se cumple ENTONCES la sección «Modo merge» de `.claude/agents/reviewer.md` DEBE ordenar al reviewer emitir `NEEDS_HUMAN` (y, por R81, el leader consulta al humano **sin** abortar el merge, decisión Q2).

## R67
`.claude/agents/merger.md` DEBE ordenar que la justificación de cada decisión de `process_merger.md` cite el documento en que se basa (ruta y `R<n>` o sección), elegido entre los `requirements.md`/`design.md` de las features con cambios en algún lado, `docs/`, `AGENTS.md`, `CLAUDE.md` y `CHECKPOINTS.md` (decisión D4).

## R68
`.claude/agents/merger.md` DEBE ordenar que, CUANDO ningún documento permita decidir una región, el merger no la resuelva, registre el motivo y termine con `escalate -> specs/<name>/process_merger.md` (decisión D4).

## R69
La sección «Modo merge» de `.claude/agents/reviewer.md` DEBE ordenar comprobar que la justificación de cada decisión de `process_merger.md` cita un documento y que ese documento respalda la decisión, y emitir `CHANGES_REQUESTED` si alguna no lo cumple.

## R70
La sección «Modo merge» de `.claude/agents/reviewer.md` DEBE establecer que, en un merge sin archivos en conflicto, los cambios que pide un `CHANGES_REQUESTED` los atiende el implementer en modo merge (no el merger) y que en la revisión siguiente el reviewer revisa también esa corrección (decisión Q3).

## R71
CUANDO el reviewer en modo merge emite `CHANGES_REQUESTED` en un merge sin archivos en conflicto y es su primera o segunda revisión de ese merge, `.claude/agents/leader.md` DEBE ordenar al leader anotar el número de ronda en la «Sesión actual» de `specs/<name>/history.md` y lanzar un subagente `implementer` en modo merge (R82) con `<name>` y la referencia a `specs/<name>/process_reviewer_merge.md`, sin ejecutar `git merge --abort` (decisión Q3; la tercera `CHANGES_REQUESTED` sigue R32).

## Revisión 2 — merge sin commitear hasta la aprobación (D1)

## R72
`.claude/agents/leader.md` y `.claude/commands/sync-main.md` DEBEN prohibir crear el commit del merge (`git commit` o `git merge --continue`) antes de que `specs/<name>/process_reviewer_merge.md` diga `**Veredicto:** APPROVED`, de modo que el merge quede sin commitear hasta la aprobación del reviewer.

## R73
CUANDO `git merge` va a crear el commit de merge automáticamente (merge sin `--no-commit` y sin conflictos), `githooks/pre-merge-commit` DEBE salir con código distinto de 0 y un mensaje por stderr que empiece por `[harness] Commit/PR rechazado:` e indique que el merge se revisa antes de commitear (`/sync-main`), de modo que git deje el merge en curso sin crear el commit.

## R74
CUANDO `HARNESS_BYPASS=1` está definida, `githooks/pre-merge-commit` DEBE salir con código 0.

## R75
SI el rango de la CI contiene commits de merge (`git rev-list --merges BASE..HEAD`), ninguno de sus commits lleva el trailer `Harness-Bypass:` y alguno de esos commits de merge no tiene exactamente una carpeta `specs/<n>/` cuyo `process_reviewer_merge.md` esté en su conjunto de resolución y diga `Veredicto:` seguido de `APPROVED` en ese commit ENTONCES el gate `--range` DEBE salir con código 1 y un mensaje que empiece por `[harness] Commit/PR rechazado:` con el hash corto de cada commit de merge que no lo cumple, aunque el PR no toque rutas protegidas.

## Revisión 2 — documentación y modo de los hooks

## R76
`docs/architecture.md` DEBE incluir `githooks/pre-merge-commit` en la fila «Enforcement» de la tabla de componentes.

## R77
`githooks/pre-commit` y `githooks/pre-merge-commit` DEBEN tener modo `100755` en el índice de git (`git ls-files -s githooks/`), para que git los ejecute también en Linux y macOS.

## Revisión 3 — el implementer cuando el merger no puede actuar (Q3)

## R78
`.claude/agents/merger.md` DEBE ordenar que, CUANDO el leader lo relanza con la salida de `./init.sh` (R39) o con un `CHANGES_REQUESTED` (R31) y la corrección exige modificar archivos que no están en conflicto (o no hay nada que corregir en los archivos en conflicto), el merger no modifique ningún archivo salvo su informe, registre en `specs/<name>/process_merger.md` el motivo y los archivos que habría que modificar, y termine con `out_of_scope -> specs/<name>/process_merger.md`.

## R79
CUANDO el merger termina con `out_of_scope`, `.claude/agents/leader.md` DEBE ordenar al leader lanzar un subagente `implementer` en modo merge (R82) con `<name>`, la referencia a `specs/<name>/process_merger.md` y la salida de `./init.sh` o la referencia a `specs/<name>/process_reviewer_merge.md` que motivó el relanzamiento, sin ejecutar `git merge --abort`.

## R80
`harness.json` DEBE añadir el patrón `specs/*/process_implementer_merge.md` a `agent_write_paths.implementer`, conservando el resto de sus patrones.

## Revisión 3 — consultar al humano sin abortar (Q2, Q3)

## R81
CUANDO el reviewer en modo merge emite `NEEDS_HUMAN`, `.claude/agents/leader.md` DEBE ordenar al leader detener el flujo **sin** ejecutar `git merge --abort` y sin crear el commit del merge, anotar el bloqueo (con la referencia a `specs/<name>/process_reviewer_merge.md`) en `specs/<name>/history.md` y consultar al humano (decisión Q2).

## R82
`.claude/agents/implementer.md` DEBE incluir una sección «Modo merge» que establezca que, cuando el leader lo lanza con un merge en curso, el implementer: trabaja sobre la feature `<name>` recibida (no exige una feature `in_progress`); corrige solo lo necesario para que `./init.sh` termine con código 0 o para atender el `CHANGES_REQUESTED` recibido; no ejecuta `git add`, `git reset`, `git stash`, `git checkout`, `git restore`, `git merge` ni `git commit`; no cambia el `status` de ninguna feature ni marca tasks; registra en `specs/<name>/process_implementer_merge.md` (sobrescribiéndolo si existe) la causa, cada archivo modificado o creado y la salida final de `./init.sh`; y responde una sola línea `done -> specs/<name>/process_implementer_merge.md` o `blocked -> specs/<name>/process_implementer_merge.md`.

## R83
La constante `ENFORCEMENT_PATHS` de `scripts/harness_common.mjs` DEBE incluir `init.sh`, `scripts/init.mjs`, `scripts/harness_common.mjs` y `scripts/issue_import.mjs` (todo lo que `./init.sh` ejecuta o importa hoy), de modo que el merger no pueda editarlos ni añadirlos al índice (R18, R62) y un conflicto en ellos aborte el merge (R36) (decisión Q5).

## R84
CUANDO el implementer en modo merge termina con `blocked`, `.claude/agents/leader.md` DEBE ordenar al leader detener el flujo **sin** ejecutar `git merge --abort` y sin crear el commit del merge, anotar el bloqueo en `specs/<name>/history.md` y consultar al humano.

## Revisión 4 — aborto bloqueado por el hook

## R85
SI el guard bloquea el `git merge --abort` que el leader ejecuta según R36, R37 o R38 (p. ej. porque `.claude/hooks/guard.mjs` o `scripts/harness_common.mjs` tiene marcadores de conflicto y el hook no puede cargarse, caso que R25 no cubre) ENTONCES la subsección «Si abortas» de `.claude/agents/leader.md` DEBE ordenar al leader no reintentar el aborto con otra forma del comando ni con otra herramienta, pedir al humano que ejecute `git merge --abort` en su terminal (fuera de Claude Code) y, solo cuando el humano confirme que lo ejecutó, añadir la entrada de la Bitácora de R41.
