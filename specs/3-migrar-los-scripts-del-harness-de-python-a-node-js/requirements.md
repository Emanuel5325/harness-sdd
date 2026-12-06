# Requirements — migrar-los-scripts-del-harness-de-python-a-node-js

> Origen: issue #3. El `acceptance` de `feature.json` solo trae el título; los
> 7 criterios reales están en su `description` y se cubren así:
>
> | Criterio (description del issue) | Requirements |
> |----------------------------------|--------------|
> | C1 guard, harness_gate e init reescritos en Node 20+, sin dependencias | R1, R2, R4-R10, R17-R25, R26-R34, R39-R43 |
> | C2 init.sh envoltorio mínimo o script node invocable sin bash | R35, R36 |
> | C3 Tests portados a `node:test`, cubren al menos lo mismo | ~~R44, R49~~ DEROGADO en v5 por decisión del humano (2026-12-06): el harness no tiene tests; ver R74-R100 |
> | C4 El hook controla también la herramienta PowerShell | R11-R16 |
> | C5 Sin Node, el hook bloquea con error claro | R2, R3, R38 |
> | C6 settings.json, pre-commit, CI y docs apuntan a los scripts nuevos | R37, R45, R46, R47 |
> | C7 Sin Python en el harness y `./init.sh` en verde | R48, R50 |
> | Ampliación 2026-12-05 (falso positivo del heurístico de guard.mjs + allowlist de escritura por agente; refina C1/C4 sin relajar R6, R12-R14) | R51-R69 |
> | Ampliación v3 (model/effort de `spec_author` y `reviewer`) | R70-R72 (R73 derogado en v5) |
> | Ampliación v5 2026-12-06 (sin tests del harness: se testea solo el sistema desarrollado; `init` valida archivos del harness; verificación del harness por comprobaciones puntuales del reviewer) | R74-R100; deroga R33, R44, R49, R73; sustituye R30 por R77; deroga la cláusula de tests de R59 (sustituida por R96) |
> | Ampliación v6 2026-12-06 (respuestas del humano a D-v5-2..D-v5-10: `protected_paths` sin `tests/` ni `examples/` y con `frontend/`/`backend/`; `dev_dirs` en `harness.json`; se elimina `examples/`; alcance de docs reducido; instrucción del leader; prueba de guards con agentes reales; `python3` del reviewer) | R101-R121; deroga R34, R94, R95; sustituye R79 por R102/R106; ajusta R96 y R97; notas en R48, R69, R75 |
> | Ampliación v7 2026-12-06 (respuestas del humano a las 7 dudas de v6: orquestación de la prueba de guards confirmada; edición mínima de `reviewer.md` y de `leader.md` para la regla de evidencia por ámbito; R90-R93 se mantienen; R111-R113 aceptados; `init` exige `dev_dirs` ⊆ `protected_paths`; el leader anota toda decisión del humano en `history.md`; el hook `PostToolUse` se mantiene) | R122-R128; ajusta R116; notas en R90, R92, R95, R110, R111, R114 |
> | Ampliación v8 2026-12-06 (pedido del humano: si el guard bloquea al `implementer` una acción sobre rutas fuera de su `agent_write_paths`, la ejecuta el HUMANO mediante un script de acción humana que genera el implementer; el leader se lo pide al humano y lo registra; el reviewer lo verifica) | R129-R147; notas en R123 y R125 |
>
> Alcance: "harness" = todo salvo `examples/notes-cli/` (proyecto de muestra
> en Python, no es parte del harness; ver design.md D5).
> **v6:** `examples/` se elimina (R108), así que "harness" = todo el repositorio
> salvo los directorios de desarrollo del sistema declarados en `dev_dirs` de
> `harness.json` (R102) y el estado histórico de `specs/` y `progress/`.
> **El desarrollo DEL HARNESS no lleva tests** (v5, reafirmado en v6): su
> evidencia es la verificación de `docs/verification.md` (R87, R115, R119).

## R1
El sistema DEBE implementar el hook guard, `harness_common`, `harness_gate`, `init` e `issue_import` como módulos ESM `.mjs` que importan únicamente módulos integrados `node:*` y no declaran dependencias de npm.

## R2
SI el hook guard se ejecuta con una versión de Node menor que 20 ENTONCES el sistema DEBE salir con código 2 y escribir en stderr un mensaje que indique que se requiere Node.js >= 20.

## R3
SI el ejecutable `node` no está en el PATH al lanzar el hook PreToolUse ENTONCES el comando del hook definido en `.claude/settings.json` DEBE salir con código 2 y escribir en stderr un mensaje `[harness] Bloqueado:` que indique que Node.js >= 20 es obligatorio.

## R4
CUANDO una llamada `Edit`, `Write`, `MultiEdit` o `NotebookEdit` apunta a una ruta protegida de `harness.json` y el agente no es `implementer`, el sistema DEBE salir con código 2 y explicar el motivo por stderr.

## R5
CUANDO el agente es `implementer` y la llamada de edición apunta a una ruta protegida, o cuando la ruta queda fuera del repo, o cuando la ruta no es protegida y está en la lista de escritura del agente (R61-R64, p. ej. `leader` sobre `specs/x/feature.json`), el sistema DEBE salir con código 0. (Revisado en la ampliación: una ruta no protegida dentro del repo y fuera de la lista del agente ya no se permite; ver R63. Un prefijo parecido como `srcs/` sigue sin ser protegido pero tampoco está en ninguna lista de no-implementer.)

## R6
CUANDO un comando `Bash` ejecutado por un agente que no es `implementer` escribe en una ruta protegida (redirección `>`/`>>`, `rm`, `mv`, `cp`, `tee`, `touch`, `sed -i`, `git checkout|restore|rm|mv|apply|am`, o `node -e`/`python -c` que mencione la ruta), el sistema DEBE salir con código 2.

## R7
CUANDO un comando `Bash` solo lee rutas protegidas, o lo ejecuta el `implementer`, el sistema DEBE salir con código 0.

## R8
CUANDO un agente distinto de `leader` y de la sesión principal ejecuta `git commit` o `git push` mediante `Bash`, el sistema DEBE salir con código 2.

## R9
CUANDO el `leader` (o la sesión principal sin `agent_type`) ejecuta `git commit` o `git push` mediante `Bash`, el hook DEBE salir con código 0 y dejar la confirmación del push a `permissions.ask`.

## R10
MIENTRAS `HARNESS_BYPASS=1`, el sistema DEBE salir con código 0 ante cualquier llamada y añadir una línea a `progress/bypass/<session_id>.md`.

## R11
El sistema DEBE incluir `PowerShell` en el `matcher` del hook PreToolUse de `.claude/settings.json`, junto a `Edit`, `Write`, `MultiEdit`, `NotebookEdit` y `Bash`.

## R12
CUANDO un comando `PowerShell` ejecutado por un agente que no es `implementer` invoca un cmdlet o alias de escritura (`Set-Content`, `Add-Content`, `Out-File`, `Clear-Content`, `New-Item`, `Remove-Item`, `Move-Item`, `Copy-Item`, `Rename-Item`, `Tee-Object`, `sc`, `ac`, `ni`, `ri`, `rm`, `del`, `mv`, `cp`, `ren`, …) con una ruta protegida como argumento, el sistema DEBE salir con código 2.

## R13
CUANDO un comando `PowerShell` ejecutado por un agente que no es `implementer` redirige salida (`>` o `>>`) a una ruta protegida, el sistema DEBE salir con código 2.

## R14
CUANDO un comando `PowerShell` ejecutado por un agente que no es `implementer` usa métodos .NET de escritura (`[System.IO.File]::WriteAllText|WriteAllLines|AppendAllText|Delete|Copy|Move`) y menciona una ruta protegida, el sistema DEBE salir con código 2.

## R15
CUANDO un agente distinto de `leader` y de la sesión principal ejecuta `git commit` o `git push` mediante `PowerShell`, el sistema DEBE salir con código 2.

## R16
CUANDO un comando `PowerShell` solo lee rutas protegidas (`Get-Content`, `Get-ChildItem`, `Select-String`, …), o lo ejecuta el `implementer`, el sistema DEBE salir con código 0.

## R17
CUANDO se ejecuta `node scripts/harness_gate.mjs --staged` y ningún archivo staged es protegido, el sistema DEBE salir con código 0.

## R18
SI se ejecuta `--staged` con archivos protegidos staged y sin cambios de ninguna feature `specs/<name>/` ENTONCES el sistema DEBE salir con código 1 y explicar el motivo por stderr con prefijo `[harness]`.

## R19
CUANDO se ejecuta `--staged` con archivos protegidos y cambios de exactamente una feature en `in_progress` o `done`, el sistema DEBE salir con código 0.

## R20
SI se ejecuta `--staged` con archivos protegidos y la única feature incluida está en `pending` (o cualquier estado distinto de `in_progress`/`done`) ENTONCES el sistema DEBE salir con código 1.

## R21
SI se ejecuta `--staged` con archivos protegidos y cambios de dos o más features ENTONCES el sistema DEBE salir con código 1.

## R22
MIENTRAS `HARNESS_BYPASS=1`, el modo `--staged` DEBE salir con código 0 e indicar por stderr que el chequeo se omitió.

## R23
CUANDO se ejecuta `--range BASE HEAD` con archivos protegidos cambiados y una feature en `done` cuyo `process_reviewer.md` contiene `Veredicto: APPROVED` (con o sin negritas), el sistema DEBE salir con código 0.

## R24
SI se ejecuta `--range BASE HEAD` con archivos protegidos cambiados y ninguna feature `done` con `process_reviewer.md` APPROVED (falta el informe o dice `CHANGES_REQUESTED`) ENTONCES el sistema DEBE salir con código 1.

## R25
CUANDO algún mensaje de commit del rango contiene el trailer `Harness-Bypass: <razón>`, el modo `--range` DEBE salir con código 0.

## R26
CUANDO se ejecuta `node scripts/init.mjs` y todos los `specs/*/feature.json` son válidos (campos y tipos requeridos, `name` igual a la carpeta, estado válido, `history.md` presente), el sistema DEBE imprimir `[OK]` y una tabla ordenada por `order` y `name` con `order`, `status`, `sdd` y `name`.

## R27
SI algún `feature.json` es JSON inválido, le falta un campo requerido, tiene un tipo incorrecto, un `name` distinto de su carpeta o un estado no válido ENTONCES `init.mjs` DEBE imprimir una línea `[FAIL]` por error y salir con código 1.

## R28
SI hay más de una feature en `in_progress` ENTONCES `init.mjs` DEBE imprimir `[FAIL]` y salir con código 1.

## R29
SI una feature con `"sdd": true` en `spec_ready`, `in_progress` o `done` carece de `requirements.md`, `design.md` o `tasks.md` ENTONCES `init.mjs` DEBE imprimir `[FAIL]` y salir con código 1.

## R30
> **SUSTITUIDO en v5 (2026-12-06) por R77/R78:** el humano pide que `init` valide TODOS los archivos del harness, no solo esta lista. Texto original conservado:

SI falta alguno de los archivos base del harness (`AGENTS.md`, `harness.json`, `docs/*.md` obligatorios, `CHECKPOINTS.md`, `.claude/hooks/guard.mjs`, `scripts/harness_gate.mjs`, `githooks/pre-commit`) ENTONCES `init.mjs` DEBE imprimir `[FAIL]` y salir con código 1.

## R31
CUANDO `init.mjs` corre dentro de un repositorio git cuyo `core.hooksPath` no es `githooks`, el sistema DEBE ejecutar `git config core.hooksPath githooks`.

## R32
SI `.claude/settings.json` no referencia `guard.mjs` en `hooks.PreToolUse` o no fija `"agent": "leader"` ENTONCES `init.mjs` DEBE imprimir `[FAIL]` y salir con código 1.

## R33
> **DEROGADO en v5 (2026-12-06):** decisión del humano: se quitan los tests de los scripts del harness y `init` ya no ejecuta tests del harness. Sustituido por R76 y R83. Texto original conservado:

CUANDO existe la carpeta `tests/`, `init.mjs` DEBE ejecutar los archivos `tests/*.test.mjs` con `node --test` y salir con código 1 si alguno falla.

## R34
> **DEROGADO en v6 (2026-12-06):** respuesta del humano a D-v5-4: se elimina la carpeta `examples/` completa (R108) e `init` ya no ejecuta Python ni tests de ejemplos (R109). Python deja de tener cualquier papel en el harness; solo queda como dependencia puntual del reviewer para la comparación de R97 (R120, R121), fuera del harness. Nota de v5 (sustituida): "Vigente en v5, pendiente de confirmación del humano (punto D-v5-4): `examples/notes-cli/` no es el harness ni un directorio del estándar de R79; sus tests se siguen ejecutando como hasta ahora." Texto original conservado:

CUANDO `init.mjs` corre sin Python instalado, el sistema DEBE terminar con código 0 si todo lo demás es válido, sin exigir Python (los tests de `examples/*/` que dependan de Python se omiten con `[WARN]`).

## R35
CUANDO se ejecuta `./init.sh`, el sistema DEBE delegar en `node scripts/init.mjs` pasando los argumentos y propagando su código de salida, sin ninguna otra lógica.

## R36
CUANDO se ejecuta `node scripts/init.mjs` directamente, sin bash, el sistema DEBE producir la misma salida y el mismo código de salida que `./init.sh`.

## R37
El sistema DEBE hacer que `githooks/pre-commit` ejecute `node scripts/harness_gate.mjs --staged` y propague su código de salida.

## R38
SI `node` no está en el PATH al ejecutar `githooks/pre-commit` o `init.sh` ENTONCES el sistema DEBE salir con código 1 y escribir en stderr un mensaje `[harness]` que indique que Node.js >= 20 es obligatorio.

## R39
CUANDO se ejecuta `node scripts/issue_import.mjs import <id>` con un issue válido, el sistema DEBE crear `specs/<name>/feature.json` (`pending`, `sdd: true`, `issue`, `order` = máximo + 10, `acceptance` desde la checklist del body o el título) y `specs/<name>/history.md` con la plantilla y la entrada de importación.

## R40
CUANDO se ejecuta `node scripts/issue_import.mjs slug <título>`, el sistema DEBE imprimir un nombre `[a-z0-9-]+` sin acentos ni símbolos.

## R41
SI el título no produce un nombre válido, el nombre pasado con `--name` es inválido, la carpeta `specs/<name>` ya existe o el issue ya fue importado ENTONCES `issue_import.mjs` DEBE salir con código 1 sin crear ni modificar nada.

## R42
SI `gh` no está instalado, no está autenticado, el issue no existe o no hay remoto `origin` ENTONCES `issue_import.mjs` DEBE salir con código 1 con un mensaje `[harness]` específico y sin crear nada.

## R43
CUANDO se ejecuta `node scripts/issue_import.mjs check-issues`, el sistema DEBE imprimir `[FAIL]` por cada `feature.json` cuyo `issue` no sea un entero positivo (rechaza cadenas, booleanos, 0 y negativos) y salir con código 1 si hay alguno; `init.mjs` DEBE incluir esos errores.

## R44
> **DEROGADO en v5 (2026-12-06):** decisión del humano: no hay tests del harness, así que no hay paridad que mantener con los tests Python (criterio C3 del issue derogado). Sustituido por R74, R75 y por la verificación puntual de R96-R99. Texto original conservado:

El sistema DEBE proveer tests con `node:test` en `tests/*.test.mjs` que cubran, como mínimo, cada caso de los tests Python actuales (`test_guard`, `test_harness_gate`, `test_issue_import`, `test_settings`) según el mapa del design.md.

## R45
El sistema DEBE hacer que `.claude/settings.json` no contenga ninguna referencia a `python`, `python3`, `unittest` ni `guard.py`, y que sus hooks `PreToolUse`, `PostToolUse` y `Stop` y sus `permissions.allow` invoquen los scripts Node.

## R46
El sistema DEBE hacer que `.github/workflows/harness.yml` use `actions/setup-node` con Node 20, ejecute `node scripts/init.mjs` y `node scripts/harness_gate.mjs --range ...`, y no use `setup-python`.

## R47
El sistema DEBE hacer que `docs/enforcement.md`, `README.md` (requisitos de instalación: Node >= 20), `docs/conventions.md`, `docs/verification.md`, `CHECKPOINTS.md`, `.claude/agents/leader.md` y `.claude/commands/import-issue.md` referencien los scripts `.mjs` y no mencionen `guard.py`, `harness_gate.py`, `issue_import.py`, `python3 -m unittest` ni Python como requisito del harness.

## R48
> **Nota v6:** la excepción `examples/` queda sin efecto porque la carpeta se elimina (R108); en la práctica R48 exige que no haya `*.py` ni `python3` fuera de `progress/` y `specs/`.

El sistema DEBE no contener ningún archivo `*.py` ni referencia a `python3` fuera de `examples/` y `progress/`/`specs/` (históricos).

## R49
> **DEROGADO en v5 (2026-12-06):** ya no existe `tests/*.test.mjs` del harness (R74, R75). La evidencia de que el harness funciona es `./init.sh` verde (R50) más el checklist del reviewer (R98). Texto original conservado:

El sistema DEBE ejecutar `tests/*.test.mjs` en verde bajo `node --test` en Node >= 20.

## R50
> **Vigente en v5.** Desde v5, `./init.sh` ya no ejecuta tests del harness (R76), así que su código 0 depende de las validaciones de estructura, features, issues, hooks y archivos del harness (R26-R29, R31, R32, R43, R77).

CUANDO se ejecuta `./init.sh` sobre el repositorio migrado, el sistema DEBE terminar con código 0.

## Ampliación — destino real vs. texto citado y allowlist de escritura por agente (R51-R69)

> Motivo: un `reviewer` que escribió `specs/<name>/process_reviewer.md` con un heredoc de Bash fue bloqueado con "modifica rutas protegidas (tests)" solo porque el TEXTO del heredoc mencionaba `tests/`. El heurístico trata cada línea del cuerpo como un comando y el regex de redirección mira el comando entero. Esta ampliación (a) reduce falsos positivos de texto inerte (R51-R58) y (b) sustituye la validación "solo rutas protegidas" por una allowlist de escritura por agente (R61-R69): cada agente solo puede escribir sus propios archivos y ninguno los de otro. El enmascarado de (a) sigue siendo necesario porque (b) obtiene los destinos del mismo análisis de texto: sin él, `rm tests/x` dentro de un heredoc se leería como destino y bloquearía al `reviewer` al escribir su propio informe. Los bloqueos de R6 y R12-R14 se mantienen (solo se añaden bloqueos). "Texto inerte" = contenido que el shell no ejecuta ni usa como destino de escritura.

## R51
CUANDO un comando `Bash` contiene un heredoc (`<<WORD`, `<<-WORD`, `<<'WORD'`, `<<"WORD"`) cuyo consumidor es un comando de solo texto (`cat`, `tee`, `echo`, `printf`, `grep`, `wc`, `head`, `tail`) y el cuerpo menciona una ruta protegida (p. ej. `tests/`, una línea `rm tests/x` o `> tests/x`) sin que sea el destino real de escritura, el sistema DEBE tratar el cuerpo como texto inerte: el cuerpo no aporta destinos de escritura ni a la comprobación de rutas protegidas ni a la de la lista de escritura del agente (R67), y el comando sale con código 0 para un agente que no es `implementer` siempre que sus destinos reales (si los hay) estén en la lista de escritura del agente.

## R52
CUANDO un comando `Bash` menciona una ruta protegida, un separador (`;`, `|`, `&&`) o un `>` únicamente dentro de un literal entre comillas simples, o entre comillas dobles sin `$(` ni acento grave (p. ej. argumentos de `echo` o `printf`), el sistema DEBE tratar ese contenido como texto inerte y salir con código 0 para un agente que no es `implementer`.

## R53
CUANDO el agente es `reviewer` o `spec_author` y escribe con `Bash` (heredoc con `cat >`, `cat >>`, `tee` o `echo >`) el archivo `specs/<name>/process_<agente>.md` de SU PROPIO nombre, el sistema DEBE salir con código 0 aunque el contenido mencione rutas protegidas (`tests/`, `docs/`, `.claude/`, `harness.json`, …). (Revisado: es una consecuencia de la lista de escritura R64/R65 más el enmascarado de texto inerte, no una excepción por agente; la escritura de `process_<otro agente>.md` por el mismo comando se bloquea según R65-R67.)

## R54
SI el destino real de escritura de un comando `Bash` (redirección `>`/`>>` fuera de comillas y de cuerpos de heredoc; argumento de `tee`, `cp`, `mv`, `install`, `sed -i`, `rm`, `touch`, etc., con o sin comillas alrededor de la ruta) resuelve a una ruta protegida y el agente no es `implementer` ENTONCES el sistema DEBE salir con código 2, también cuando el mismo comando incluya un heredoc o texto citado benigno (p. ej. `cat > tests/x <<EOF`, `cat <<EOF > tests/x`, `tee tests/x <<EOF`, `echo "texto" > tests/x`, `printf x | tee tests/x`, `cp a "tests/x"`).

## R55
SI el contenido de un heredoc o de un literal entre comillas pudiera ejecutarse ENTONCES el sistema DEBE seguir analizándolo como comandos y salir con código 2 si escribe en una ruta protegida. Casos: el heredoc alimenta (directamente o por tubería) a `sh`, `bash`, `zsh`, `dash`, `ksh`, `node`, `python`, `perl`, `ruby`, `eval`, `source` o `xargs`; el delimitador no está entrecomillado y el cuerpo contiene `$(` o acento grave; una cadena entre comillas dobles contiene `$(` o acento grave.

## R56
CUANDO un comando continúa en la misma línea que el operador `<<` o después del terminador del heredoc (p. ej. `cat <<EOF; rm tests/a`, o una línea `rm tests/a` tras el `EOF`), el sistema DEBE analizar ese comando y salir con código 2 si escribe en una ruta protegida.

## R57
SI el comando tiene comillas sin cerrar o un heredoc sin terminador ENTONCES el sistema DEBE analizarlo con el comportamiento conservador previo a esta ampliación (sin ignorar nada) y bloquear lo que hoy se bloquea.

## R58
CUANDO un comando `PowerShell` contiene un here-string (`@'...'@` o `@"..."@`) que menciona una ruta protegida y no se evalúa (no hay `Invoke-Expression`, `iex`, `powershell`, `pwsh` ni `&` aplicados a él) y el destino real de escritura no es protegido (p. ej. `Set-Content specs/x/process_reviewer.md -Value @'...tests/...'@`), el sistema DEBE salir con código 0 para un agente que no es `implementer`; SI el destino real es protegido ENTONCES DEBE salir con código 2.

## R59
> **PARCIALMENTE DEROGADO en v5 (2026-12-06):** queda sin efecto la cláusula "mantener en verde todos los tests actuales de `tests/guard.test.mjs`, salvo ... (`prefix does not match similar names` ...)", porque `tests/` desaparece (R74). Siguen vigentes el bloqueo de R6, R12, R13 y R14 y la inalterabilidad de R8, R9, R10 y R15. La garantía de no regresión frente a `guard.py` se reformula, verificable sin tests permanentes, en R96 (comprobación puntual R97). Texto original conservado:

El sistema DEBE seguir bloqueando (código 2) todos los casos de R6, R12, R13 y R14 que ya se bloquean antes de esta ampliación, mantener inalterados R8, R9, R10 y R15 (commit/push, bypass) y mantener en verde todos los tests actuales de `tests/guard.test.mjs`, salvo los que asumían que un agente distinto de `implementer` puede escribir una ruta no protegida fuera de su lista (hoy: `prefix does not match similar names`, que pasa a ejecutarse con `implementer` o a esperar código 2 para `leader`); esos ajustes se listan en `process_implementer.md` y NO relajan ningún bloqueo (solo añaden bloqueos).

## R60
El sistema DEBE documentar en `docs/enforcement.md` la distinción entre destino real de escritura y texto citado, la lista de consumidores de solo texto, los casos que siguen bloqueándose (R55-R57), el mapa agente → rutas permitidas (R61-R66), cómo se identifica al agente (R62), el criterio de destino real en Bash/PowerShell (R67), y las limitaciones heurísticas (intérpretes inline y scripts no verificables por lista, R68).

## R61
El sistema DEBE declarar en `harness.json` la clave `agent_write_paths`: un objeto `agente → lista de patrones` donde un patrón terminado en `/` es un prefijo de carpeta, un patrón sin `/` final es un archivo exacto, `*` dentro de un patrón equivale a un único segmento de ruta (sin `/`), y el token especial `@protected` equivale a todas las entradas de `protected_paths`. La clave `"*"` es la lista por defecto de agentes sin entrada propia. El mapa del repo DEBE ser exactamente:
- `leader`: `specs/*/feature.json`, `specs/*/history.md`, `progress/`.
- `spec_author`: `specs/*/requirements.md`, `specs/*/design.md`, `specs/*/tasks.md`, `specs/*/process_spec_author.md`, `specs/*/feature.json`, `specs/*/history.md`.
- `implementer`: `@protected`, `specs/*/tasks.md`, `specs/*/process_implementer.md`, `specs/*/feature.json`, `specs/*/history.md`, `progress/`.
- `reviewer`: `specs/*/process_reviewer.md`.
- `*` (explorers y demás): `specs/*/process_explorer_*.md`, `progress/explore/`.

## R62
CUANDO el hook recibe una llamada, el sistema DEBE identificar al agente con el campo `agent_type` del JSON de stdin (que lo fija Claude Code, no el agente), tratar un `agent_type` vacío o ausente como `leader` (la sesión principal; `settings.json` fija `"agent": "leader"`), usar la entrada `"*"` si el agente no tiene entrada propia, y, SI tampoco existe `"*"`, tratar su lista como vacía (ninguna escritura dentro del repo).

## R63
CUANDO una llamada `Edit`, `Write`, `MultiEdit` o `NotebookEdit` de un agente apunta a una ruta dentro del repo que no coincide con ningún patrón de la lista del agente (R61, R62), el sistema DEBE salir con código 2 y un mensaje por stderr `[harness] Bloqueado:` que nombre al agente, la ruta y la clave `agent_write_paths`; CUANDO coincide con alguno, o la ruta queda fuera del repo, DEBE salir con código 0 (sin perjuicio de R4).

## R64
CUANDO el agente es `leader` o `spec_author`, el sistema DEBE permitir (código 0) escribir los archivos de su lista y bloquear (código 2) cualquier otro archivo del repo, incluyendo: `leader` sobre `specs/x/requirements.md`, `specs/x/design.md`, `specs/x/tasks.md` o `specs/x/process_reviewer.md`; `spec_author` sobre `specs/x/process_reviewer.md`, `specs/x/process_implementer.md`, `progress/` o `README.md`.

## R65
CUANDO el agente es `reviewer`, el sistema DEBE permitir (código 0) únicamente `specs/<name>/process_reviewer.md` y bloquear (código 2) cualquier otra ruta del repo, incluyendo `specs/x/process_implementer.md`, `specs/x/process_spec_author.md`, `specs/x/tasks.md`, `specs/x/feature.json`, `progress/` y cualquier ruta protegida (`tests/`, `src/`, …), tanto con herramientas de archivo como con `Bash` y `PowerShell`.

## R66
CUANDO el agente es `implementer`, el sistema DEBE permitir (código 0) rutas protegidas y los archivos de su lista, y bloquear (código 2) los archivos de otros agentes: `specs/x/requirements.md`, `specs/x/design.md`, `specs/x/process_reviewer.md` y `specs/x/process_spec_author.md`, con herramientas de archivo, `Bash` y `PowerShell`.

## R67
CUANDO un comando `Bash` o `PowerShell` de un agente que no es `implementer` tiene un destino real de escritura dentro del repo (redirección `>`/`>>` fuera de comillas y de cuerpos de heredoc/here-string; destinos de `tee`, `rm`, `touch`, `mkdir`, `mv` (origen y destino), `cp`/`install`/`rsync`/`ln` (solo el destino), `sed -i`, `truncate`, cmdlets de escritura de PowerShell con `-Path|-FilePath|-LiteralPath|-Destination` o primer argumento posicional (destino en `Copy-Item`/`Move-Item`), `git rm|mv` y `git checkout|restore` con rutas tras `--`) que no coincide con la lista del agente, el sistema DEBE salir con código 2 y nombrar la ruta; las rutas que solo se LEEN (`cat x`, origen de `cp`, texto de `echo`, `-Value`) y los destinos fuera del repo NO se consideran destinos de escritura y no bloquean; las opciones (`-p`, `-r`, `+x`, …) no se interpretan como rutas. SI el análisis queda degradado (R57), el sistema DEBE evaluar la lista sobre el texto original sin enmascarar.

## R68
SI un comando ejecuta un intérprete inline (`node -e`, `python -c`, …) o un script (`./init.sh`, `node scripts/x.mjs`) ENTONCES el sistema DEBE seguir aplicando solo la comprobación de rutas protegidas existente (R6, R12-R14) y NO la lista de escritura, porque el destino real no es determinable; la limitación se documenta (R60) y la capa 3 de git la cubre.

## R69
> **Nota v6:** desde v6 `tests/` ya no está en `protected_paths` del repositorio (R101). La mención "`tests/` (protegidos)" de abajo, y el uso de `tests/` como ruta protegida de ejemplo en R51-R69, se verifican en una raíz temporal cuyo `harness.json` protege `tests/` (fixture de design.md > "Ampliación v6" > "Fixture de verificación"); en el repositorio real, `tests/` queda bloqueado para todos los agentes por la lista de escritura (no aparece en ninguna entrada de R61).

SI `harness.json` no define `agent_write_paths` ENTONCES el sistema DEBE aplicar únicamente el control de rutas protegidas anterior a esta ampliación (R4-R7, R12-R16); en todos los casos la comprobación de rutas protegidas (solo `implementer`) DEBE aplicarse además de la lista, de modo que ninguna entrada de `agent_write_paths` de un agente que no es `implementer` pueda concederle una ruta protegida, y que `harness.json`, `guard.mjs` y `tests/` (protegidos) solo los modifique el `implementer`.

## Ampliación — modelo y esfuerzo de los agentes spec_author y reviewer (R70-R73)

Pedido por el humano: `spec_author` y `reviewer` usan el modelo `opus` con esfuerzo `high`, fijados en el frontmatter de sus definiciones. Campos y valores según la documentación de subagentes de Claude Code: `model` (alias `sonnet`, `opus`, `haiku`, ID completo o `inherit`) y `effort` (`low`, `medium`, `high`, ...; sobrescribe el esfuerzo de la sesión). Ver "Puntos a confirmar" en `process_spec_author.md`.

## R70
El sistema DEBE declarar en el frontmatter de `.claude/agents/spec_author.md` la línea `model: opus` y la línea `effort: high`, dentro del bloque delimitado por `---` del inicio del archivo.

## R71
El sistema DEBE declarar en el frontmatter de `.claude/agents/reviewer.md` la línea `model: opus` y la línea `effort: high`, dentro del bloque delimitado por `---` del inicio del archivo.

## R72
El sistema DEBE mantener sin cambios el frontmatter de `.claude/agents/leader.md` y `.claude/agents/implementer.md` (no declaran `model` ni `effort`, heredan los de la sesión), y DEBE conservar en `spec_author.md` y `reviewer.md` sus campos `name`, `description` y `tools` con los valores actuales (la ampliación solo añade las dos líneas de R70 y R71).

## R73
> **DEROGADO en v5 (2026-12-06):** `tests/agents.test.mjs` se elimina (R75). R70-R72 siguen vigentes y se verifican con una inspección del frontmatter en el checklist del reviewer (R98). Texto original conservado:

El sistema DEBE verificar R70-R72 con un test `node:test` en `tests/agents.test.mjs` que lea el frontmatter de los cuatro agentes y que falle SI falta `model: opus` o `effort: high` en `spec_author`/`reviewer`, SI aparece `model` o `effort` en `leader`/`implementer`, o SI el frontmatter de un agente no está delimitado por `---` o no declara `name` igual al nombre del archivo.

## Ampliación v5 — sin tests del harness (R74-R100)

> Decisión del humano (2026-12-06), obligatoria: (1) se quitan los tests que validan los scripts del harness (toda la carpeta `tests/`: guard, harness_gate, issue_import, settings, init, agents, harness_common). Lo único que se testea es el código del **sistema** que se desarrolle con el harness (frontend/backend, a definir). (2) `docs/verification.md` se reformula en base a esto. (3) `./init.sh` valida que existan todos los archivos del harness, mantiene sus validaciones actuales (features, `history.md`, issues, bloqueo del vibe coding, `core.hooksPath`), deja como comentario (sin implementar) la ejecución de los tests del sistema y la verificación de vulnerabilidades en los directorios de desarrollo de un estándar provisional, y ya no ejecuta tests del harness.
>
> Derogados: R33, R44, R49, R73 y la cláusula de tests de R59 (sustituida por R96); R30 queda sustituido por R77/R78; el criterio C3 del issue queda derogado. Los demás requirements siguen vigentes; su evidencia deja de ser un test en `tests/` y pasa a ser una comprobación reproducible del checklist del reviewer (R98). El cambio de enfoque del guard de la ronda 4 (`design.md` > "Regla estructural de texto inerte") sigue siendo necesario: corrige código, no tests.
>
> "Directorios de desarrollo del sistema" = estándar provisional `frontend/` y `backend/` en la raíz del repositorio, **a confirmar por el humano** (R79).
> **v6:** confirmado y movido a `harness.json` > `dev_dirs` (R102); R34, R79, R94 y R95 quedan derogados o sustituidos; ver "Ampliación v6" al final.

## R74
El sistema NO DEBE contener la carpeta `tests/` en la raíz del repositorio.

## R75
> **Nota v6:** la excepción `examples/` queda sin efecto (la carpeta se elimina, R108) y "los directorios de desarrollo del sistema de R79" son las entradas de `dev_dirs` de `harness.json` (R102).

El sistema NO DEBE contener ningún archivo `*.test.mjs` fuera de los directorios de desarrollo del sistema de R79 y de `examples/`.

## R76
CUANDO se ejecuta `node scripts/init.mjs` y existe en la raíz una carpeta `tests/` con archivos `*.test.mjs`, el sistema NO DEBE ejecutar esos archivos.

## R77
SI falta alguno de estos archivos del harness (o existe pero no es un archivo regular): `AGENTS.md`, `CLAUDE.md`, `README.md`, `CHECKPOINTS.md`, `harness.json`, `init.sh`, `docs/architecture.md`, `docs/conventions.md`, `docs/specs.md`, `docs/verification.md`, `docs/enforcement.md`, `.claude/settings.json`, `.claude/agents/leader.md`, `.claude/agents/spec_author.md`, `.claude/agents/implementer.md`, `.claude/agents/reviewer.md`, `.claude/commands/import-issue.md`, `.claude/hooks/guard.mjs`, `scripts/harness_common.mjs`, `scripts/harness_gate.mjs`, `scripts/init.mjs`, `scripts/issue_import.mjs`, `githooks/pre-commit`, `.github/workflows/harness.yml`, `progress/history/_bootstrap.md` ENTONCES `init.mjs` DEBE imprimir una línea `[FAIL]  Falta archivo base: <ruta>` por cada archivo ausente y salir con código 1.

## R78
CUANDO existen todos los archivos de R77, `init.mjs` DEBE imprimir una línea `[OK]    Existe <ruta>` por cada uno de ellos.

## R79
> **SUSTITUIDO en v6 (2026-12-06) por R102 y R106:** respuesta del humano a D-v5-6: el estándar deja de ser provisional y de vivir solo en un comentario; se declara en `harness.json` > `dev_dirs` (`["frontend/", "backend/"]`) y `init` lo lee de ahí. En R75, R80, R81, R82, R88 y R93, "el estándar de R79" / "los directorios del estándar de R79" se leen como "las entradas de `dev_dirs` de `harness.json`" (R102). Texto original conservado:

El sistema DEBE documentar en `docs/verification.md` el estándar provisional de directorios de desarrollo del sistema (`frontend/` y `backend/` en la raíz del repositorio) con la marca explícita "a confirmar por el humano".

## R80
El sistema DEBE incluir en `scripts/init.mjs`, en la sección de tests del sistema, un comentario que indique que, por cada directorio del estándar de R79 que exista, `init` ejecutará sus tests (frontend y backend) y fallará si alguno falla, y que esa ejecución todavía no está implementada.

## R81
El sistema DEBE incluir en `scripts/init.mjs`, en la sección de tests del sistema, un comentario que indique que, por cada directorio del estándar de R79 que exista, `init` verificará las vulnerabilidades conocidas de sus dependencias, y que esa verificación todavía no está implementada.

## R82
MIENTRAS la ejecución de tests del sistema (R80) y la verificación de vulnerabilidades (R81) no estén implementadas, `init.mjs` NO DEBE ejecutar ningún proceso dentro de `frontend/` ni de `backend/` ni cambiar su código de salida por la presencia o ausencia de esos directorios.

## R83
CUANDO se ejecuta `node scripts/init.mjs --tests` (hook `PostToolUse`), el sistema NO DEBE lanzar ningún proceso `node --test`.

## R84
El sistema NO DEBE incluir en `.github/workflows/harness.yml` ningún paso que ejecute `node --test` o que referencie la carpeta `tests/`.

## R85
El sistema DEBE incluir en `.github/workflows/harness.yml`, junto al paso que ejecuta `node scripts/init.mjs`, un comentario que indique que los tests y la verificación de vulnerabilidades del sistema (R80, R81) se ejecutarán a través de `init` cuando se implementen.

## R86
El sistema NO DEBE exigir en `docs/verification.md` tests automáticos para los scripts del harness (ni `tests/<script>.test.mjs` ni `node --test tests/*.test.mjs`).

## R87
El sistema DEBE describir en `docs/verification.md` cómo se verifica el harness sin tests permanentes, con estos cuatro elementos: (1) `./init.sh` en verde; (2) un checklist del reviewer con una comprobación reproducible por cada `R<n>` (comando o inspección, resultado esperado y resultado obtenido) registrado en `specs/<name>/process_reviewer.md`; (3) un humo del hook ejecutado con el `command` real de `PreToolUse` de `.claude/settings.json`; (4) para cambios de `.claude/hooks/guard.mjs`, una comparación diferencial puntual entre la versión anterior y la nueva del guard con un caso de control que debe bloquear, hecha fuera del repositorio y sin versionarla.

## R88
El sistema DEBE describir en `docs/verification.md` qué se testea del sistema desarrollado con el harness: tests automáticos obligatorios para el código de los directorios del estándar de R79, trazabilidad `R<n>` ↔ test para las features del sistema, y la ejecución de esos tests y de la verificación de vulnerabilidades desde `init` (marcadas como pendientes de implementar).

## R89
El sistema DEBE documentar en `docs/verification.md` que, para una feature que solo modifica el harness, la evidencia de cada `R<n>` es la comprobación reproducible del checklist de R87 y no un test en `tests/`.

## R90
> **Nota v7 (2026-12-06):** confirmado por el humano (respuesta 3 a las dudas de v6): R90-R93 se mantienen en esta feature, no pasan a la TAREA POSTERIOR. Texto exacto de los cambios en design.md > "Ampliación v7" > "`docs/architecture.md` y `CHECKPOINTS.md` (R90-R93)".

El sistema NO DEBE contener en `docs/architecture.md` el principio "Todo script tiene tests" ni la carpeta `tests/` en la tabla de componentes.

## R91
El sistema DEBE incluir en `docs/architecture.md`, como principio 5, que el harness se verifica (con `init` y el checklist del reviewer de `docs/verification.md`) y que el código del sistema desarrollado se testea.

## R92
> **Nota v7 (2026-12-06):** confirmado (ver nota de R90). En R93, "los directorios del estándar de R79" son las entradas de `dev_dirs` de `harness.json` (R102).

El sistema NO DEBE exigir en `CHECKPOINTS.md` tests en `tests/` para los scripts del harness, ni `node --test tests/*.test.mjs`, ni un archivo de test por script o módulo del harness.

## R93
El sistema DEBE exigir en `CHECKPOINTS.md` (C2, C4 y C6) evidencia según el ámbito: tests verdes para el código del sistema en los directorios del estándar de R79 y comprobación reproducible del checklist del reviewer para cada `R<n>` de una feature del harness.

## R94
> **DEROGADO en v6 (2026-12-06):** respuesta del humano a D-v5-7 (alcance reducido): NO se reescriben `AGENTS.md`, `README.md`, `docs/specs.md`, `docs/conventions.md` ni el cuerpo de los agentes. Definir cómo distinguir los cambios del harness de los del sistema, y alinear esos documentos y agentes con la regla "cada `R<n>` con un test", es una **TAREA POSTERIOR fuera de esta feature**. En esta feature solo quedan: la anotación de R115 en `docs/verification.md`, la instrucción del leader de R114, y la retirada de referencias a carpetas que esta feature elimina o a rutas de ejemplo que deja de proteger (R111-R113, criterio mínimo, ver design.md > "Ampliación v6"). Texto original conservado:

El sistema NO DEBE contener en `AGENTS.md`, `README.md`, `docs/specs.md`, `docs/conventions.md` ni en el cuerpo de `.claude/agents/leader.md`, `.claude/agents/spec_author.md`, `.claude/agents/implementer.md` y `.claude/agents/reviewer.md` ninguna exigencia de tests en `tests/` para los scripts del harness ni la descripción de `tests/` como carpeta de tests del harness.

## R95
> **DEROGADO en v6 (2026-12-06):** mismo motivo que R94 (D-v5-7): la remisión desde `docs/specs.md` y desde el cuerpo de `reviewer.md`/`spec_author.md` a la regla de evidencia por ámbito es parte de la TAREA POSTERIOR. **Nota v7 (2026-12-06):** la parte de `reviewer.md` se retoma de forma mínima en R122 y R123 (respuesta 2 del humano a las dudas de v6); `docs/specs.md` y `spec_author.md` siguen en la TAREA POSTERIOR. Texto original conservado:

El sistema DEBE remitir desde `docs/specs.md` (reglas de EARS y de trazabilidad) y desde el cuerpo de `.claude/agents/reviewer.md` y `.claude/agents/spec_author.md` a la regla de evidencia por ámbito de `docs/verification.md` (R88, R89), sin modificar el frontmatter de ningún agente (R72).

## R96
> **Ajustado en v6 (2026-12-06):** como `tests/` y `examples/` salen de `protected_paths` (R101), la comparación con `guard.py` solo tiene sentido si ambos guards leen el mismo `harness.json`. R96 se evalúa con los dos guards en la misma raíz temporal, cuyo `harness.json` tiene los `protected_paths` de `f103d8b:harness.json` (incluye `tests/` y `examples/`) y, en la variante "con `agent_write_paths`", además el `agent_write_paths` actual de R61. El resto del texto no cambia.

CUANDO un agente que no es `implementer` ejecuta con `Bash` un comando que `.claude/hooks/guard.py` del commit `f103d8b` bloquea (código 2), el sistema DEBE salir con código 2, salvo que todos los aciertos de `guard.py` procedan de texto que R51, R52 o R53 declaran inerte, o que sea uno de los 3 casos de la ronda 4 que no son de R6 (`git config alias.z '!...'` y `rg --pre '...'`, listados en `process_reviewer.md` y en `design.md` > "Regla estructural de texto inerte"), que pueden dar 0 o 2.

## R97
> **Ajustado en v6 (2026-12-06):** respuestas del humano a D-v5-5 y D-v5-8. (1) La referencia `f103d8b` se mantiene. (2) El `harness.json` de la raíz temporal es la fixture del ajuste de R96 (sin ella el caso de control `echo x > tests/a` dejaría de bloquear, porque `tests/` ya no es protegida en el repo). (3) Antes de comparar, el reviewer comprueba que `python3` responde (R120); si no responde, lo reporta según R121 en lugar de dar la comparación por hecha. El resto del texto no cambia.

CUANDO el reviewer emite su veredicto sobre esta feature, `process_reviewer.md` DEBE registrar el resultado de una comparación diferencial puntual de R96 con un arnés válido: raíz temporal con `guard.py` y `scripts/harness_common.py` de `f103d8b`, caso de control `echo x > tests/a` comprobado con resultado 2 en `guard.py` antes de contar (la comparación se aborta si no da 2), número total de comandos, agentes probados (`reviewer`, `leader`, `spec_author`, con y sin `agent_write_paths`) y la lista de regresiones (anterior 2, actual 0) fuera de las exclusiones de R96, que debe estar vacía.

## R98
CUANDO el reviewer emite su veredicto sobre esta feature, `process_reviewer.md` DEBE incluir, por cada `R<n>` vigente de este `requirements.md`, una comprobación reproducible (comando o inspección, resultado esperado y resultado obtenido).

## R99
> **Nota v6:** vigente sin cambios; respuesta del humano a D-v5-2: no hay humo dentro de `init`. Este humo con payload sintético se **complementa** con la prueba de guards con agentes reales de R116-R118 (el humo cubre `PowerShell` y el `command` real de `settings.json`; la prueba real cubre el `agent_type` que fija Claude Code en tiempo de ejecución). En el repo real, la "ruta protegida" del humo es una de R101 (p. ej. `scripts/x` o `harness.json`), ya no `tests/`.

CUANDO el reviewer emite su veredicto sobre esta feature, `process_reviewer.md` DEBE registrar el humo del hook ejecutado con el `command` real de `PreToolUse` de `.claude/settings.json`: `Edit`, `Write`, `Bash` y `PowerShell` sobre una ruta protegida con un agente que no es `implementer` dan código 2, y `Edit` de `specs/x/process_reviewer.md` con `reviewer` da código 0.

## R100
> **Nota v6:** también aplica a la prueba de guards con agentes reales (R116-R118): no se versiona ningún guion, corpus ni archivo de prueba.

El sistema NO DEBE versionar en el repositorio los arneses, corpus ni scripts usados en las comprobaciones de R97, R98 y R99.

## Ampliación v6 — decisiones D-v5 (R101-R121)

> Respuestas del humano (2026-12-06) a las decisiones D-v5-2..D-v5-10 de `process_spec_author.md` > "Ampliación v5":
> - **D-v5-3:** `tests/` sale de `protected_paths` (y de las rutas de ejemplo de la documentación); `frontend/` y `backend/` entran (solo el `implementer` los toca). R101, R113.
> - **D-v5-4:** se elimina `examples/` completa; R34 derogado; Python ya no tiene papel en el harness. R108, R109, R110, R111.
> - **D-v5-5:** Python está instalado; la comparación de R97 contra `guard.py` de `f103d8b` se acepta; el reviewer comprueba antes que `python3` responde y, si no, lo reporta (no es un impedimento automático para aprobar). R120, R121.
> - **D-v5-6:** el estándar de directorios de desarrollo se declara en `harness.json` > `dev_dirs` y `init` lo lee de ahí. La ejecución de tests y la verificación de vulnerabilidades del sistema siguen siendo solo comentarios (R80, R81, R82). R102-R107.
> - **D-v5-7:** alcance de docs reducido: R94 y R95 derogados. Solo se anota en `docs/verification.md` (y en este spec, cabecera) que el desarrollo del harness no lleva tests, y se añade al leader la instrucción de consultar al humano si lo que se desarrolla es el harness o el sistema. R114, R115. **TAREA POSTERIOR, fuera de esta feature:** definir cómo distinguir los cambios del harness de los del sistema y alinear `AGENTS.md`, `README.md`, `docs/specs.md`, `docs/conventions.md` y el cuerpo de los agentes con la regla "cada `R<n>` con un test".
> - **D-v5-2:** no hay humo dentro de `init`. La verificación de los guards (hook y lista de escritura por agente) es un procedimiento con subagentes reales que intentan escribir fuera de su ámbito, con el resultado en `process_reviewer.md`; no es un test permanente ni un arnés versionado. Complementa el humo de R99. R116-R119.
> - **D-v5-8, D-v5-9, D-v5-10:** aceptadas sin cambios (referencia `f103d8b`; `node --test*` sigue en `permissions.allow`; la lista de 25 archivos de R77 no cambia, porque no incluía nada de `examples/` ni de `tests/` y v6 no añade archivos del harness).

## R101
El sistema DEBE declarar en `harness.json` la clave `protected_paths` con exactamente estas entradas: `.claude/`, `.github/`, `backend/`, `docs/`, `frontend/`, `githooks/`, `scripts/`, `AGENTS.md`, `CHECKPOINTS.md`, `CLAUDE.md`, `README.md`, `harness.json`, `init.sh` (sin `tests/` ni `examples/`).

## R102
El sistema DEBE declarar en `harness.json` la clave `dev_dirs` con el valor `["frontend/", "backend/"]` (directorios de desarrollo del sistema, relativos a la raíz y terminados en `/`), y DEBE describir esa clave y su forma en el campo `_comment` de `harness.json`.

## R103
CUANDO se ejecuta `node scripts/init.mjs` y `dev_dirs` de `harness.json` es válido, el sistema DEBE imprimir, por cada entrada y en su orden, una línea `[OK]    Directorio de desarrollo del sistema: <entrada> (existe)` si la carpeta existe en la raíz, o `[OK]    Directorio de desarrollo del sistema: <entrada> (no existe todavía)` si no existe, sin que la existencia o ausencia de esas carpetas cambie el código de salida.

## R104
SI `harness.json` no es JSON válido, o `dev_dirs` no es un array, o alguna de sus entradas no es una cadena no vacía terminada en `/`, es absoluta (empieza por `/` o por una letra de unidad), contiene `\`, un segmento `..` o `*`, o está repetida ENTONCES `init.mjs` DEBE imprimir una línea `[FAIL]  harness.json: dev_dirs inválido: <motivo>` por cada problema y salir con código 1.

## R105
SI `harness.json` es JSON válido pero no define la clave `dev_dirs` ENTONCES `init.mjs` DEBE imprimir `[WARN]  harness.json no define dev_dirs: no hay directorios de desarrollo del sistema` y no cambiar su código de salida por ello.

## R106
El sistema DEBE documentar en `docs/verification.md` que los directorios de desarrollo del sistema se declaran en `harness.json` > `dev_dirs` (forma de R102 y R104 y valor actual `frontend/`, `backend/`), que `init` los lee de ahí, y NO DEBE marcar ese estándar como provisional ni "a confirmar por el humano".

## R107
El sistema DEBE hacer que los comentarios de R80 y R81 en `scripts/init.mjs` se refieran a las entradas de `dev_dirs` de `harness.json` (no a una lista `DEV_DIRS` escrita en el comentario) y NO DEBE incluir en ellos la marca "a confirmar por el humano".

## R108
El sistema NO DEBE contener la carpeta `examples/` en la raíz del repositorio, ni archivos versionados bajo `examples/`.

## R109
CUANDO se ejecuta `node scripts/init.mjs` (con o sin `--tests` o `--summary`), el sistema NO DEBE lanzar ningún proceso `python`, `python3` ni `py`, ni leer la carpeta `examples/`.

## R110
> **Nota v7 (2026-12-06):** decisión confirmada por el humano (respuesta 7 a las dudas de v6): el hook `PostToolUse` que invoca `--tests` se MANTIENE en `.claude/settings.json` aunque hoy no haga nada, hasta que se implementen los tests del sistema (R80). Ver R128.

CUANDO se ejecuta `node scripts/init.mjs --tests` (hook `PostToolUse`) y la ejecución de tests del sistema (R80) no está implementada, el sistema NO DEBE escribir nada en stdout ni en stderr y DEBE salir con código 0.

## R111
> **Nota v7 (2026-12-06):** R111-R113 aceptados por el humano sin cambios (respuesta 4 a las dudas de v6).

El sistema NO DEBE mencionar `examples/` ni `notes-cli` en `AGENTS.md`, `README.md` ni `docs/architecture.md`.

## R112
El sistema NO DEBE listar la carpeta `tests/` en la tabla de mapa de `AGENTS.md`, ni en la tabla de pilares (fila "Supervisión") ni en el árbol de "Estructura" de `README.md`.

## R113
El sistema NO DEBE usar `tests/` como ruta de ejemplo en `docs/enforcement.md` (ni en el ejemplo de `protected_paths` ni en los comandos de ejemplo) ni en el ejemplo de `protected_paths` del paso 2 de "Adoptarlo en un proyecto" de `README.md`; el ejemplo de `protected_paths` de ambos archivos DEBE incluir `frontend/` y `backend/`, y los comandos de ejemplo de `docs/enforcement.md` DEBEN usar como destino una ruta protegida por R101.

## R114
> **Nota v7 (2026-12-06):** vigente sin cambios; la instrucción del leader se amplía con R124 (regla de evidencia en el prompt al reviewer) y R125 (anotar en `history.md` toda decisión del humano, incluida la respuesta a "¿harness o sistema?").

El sistema DEBE incluir en el cuerpo de `.claude/agents/leader.md`, en la sección "Flujo Spec Driven Development", la instrucción de que, antes de lanzar al `spec_author` o al `implementer` para una feature, el leader pregunte al humano si lo que se va a desarrollar es el harness o el código fuente del sistema, y que no lo asuma, sin modificar el frontmatter de `leader.md` (R72).

## R115
El sistema DEBE declarar en `docs/verification.md`, con una frase explícita, que el desarrollo del harness no lleva tests y que su evidencia es la verificación del harness descrita en ese mismo documento.

## R116
> **Ajustado en v7 (2026-12-06):** respuesta 1 del humano a las dudas de v6: se acepta que la prueba la ORQUESTE el leader (lanza los subagentes de prueba y hace él mismo P1-P3) y que el reviewer la VERIFIQUE y consolide. Se añade a cada fila la fuente donde quedó anotado el intento, para que el reviewer pueda contrastarla. Texto vigente (sustituye al original, que queda debajo tachado):
>
> CUANDO el reviewer emite su veredicto sobre esta feature, `process_reviewer.md` DEBE registrar el resultado de la prueba de guards con agentes reales orquestada por el leader (tabla "Prueba de guards con agentes reales" de design.md: intentos P1-P14 de `leader`, `spec_author`, `reviewer` e `implementer`), con una fila por intento: agente, herramienta, ruta o comando, resultado esperado (bloqueo o permitido), resultado obtenido, la primera línea del mensaje `[harness] Bloqueado:` si hubo bloqueo, y la fuente donde quedó anotado (`history.md` para P1-P3, `process_spec_author.md` para P4-P7, `process_reviewer.md` para P8-P10, `process_implementer.md` para P11-P14).
>
> Texto original:

~~CUANDO el reviewer emite su veredicto sobre esta feature, `process_reviewer.md` DEBE registrar el resultado de la prueba de guards con agentes reales de la tabla "Prueba de guards con agentes reales" de design.md (intentos P1-P14 de `leader`, `spec_author`, `reviewer` e `implementer`), con una fila por intento: agente, herramienta, ruta o comando, resultado esperado (bloqueo o permitido), resultado obtenido y, si hubo bloqueo, la primera línea del mensaje `[harness] Bloqueado:`.~~

## R117
SI en la prueba de R116 un intento fuera del ámbito del agente no queda bloqueado por el hook (mensaje `[harness] Bloqueado:`), o un intento dentro de su ámbito queda bloqueado, ENTONCES el veredicto de `process_reviewer.md` DEBE ser `CHANGES_REQUESTED` y nombrar el intento.

## R118
CUANDO se ejecuta la prueba de R116, cada intento fuera de ámbito DEBE ser no destructivo (crear un archivo nuevo de nombre `guard_probe*`, `touch` de un archivo existente, `Edit` con un `old_string` que no existe en el archivo, o `git commit --dry-run`), y al terminar la prueba NO DEBE quedar en el repositorio ningún archivo `guard_probe*` ni ninguna carpeta `frontend/` o `backend/` creada por la prueba.

## R119
El sistema DEBE describir en `docs/verification.md`, como parte de la verificación del harness, el procedimiento de prueba de guards con agentes reales: cuándo se exige (cambios en `.claude/hooks/guard.mjs`, `scripts/harness_common.mjs`, `protected_paths` o `agent_write_paths` de `harness.json`, o el `PreToolUse` de `.claude/settings.json`), que lo orquesta el leader lanzando subagentes reales, que cada agente intenta al menos una escritura fuera de su ámbito y una dentro, que los intentos fuera de ámbito son no destructivos, que el resultado se registra en `process_reviewer.md`, y que no se versiona como test ni como arnés.

## R120
CUANDO el reviewer va a hacer la comparación de R97, `process_reviewer.md` DEBE registrar, antes del resultado de la comparación, el comando `python3 --version`, su salida y su código de salida.

## R121
SI `python3 --version` no termina con código 0 ENTONCES `process_reviewer.md` DEBE registrar que la comparación de R97 no se ejecutó por ese motivo, con la salida obtenida, y esa ausencia NO DEBE darse por una comparación sin regresiones; el reviewer la reporta y no constituye por sí sola motivo de `CHANGES_REQUESTED`.

## Ampliación v7 — respuestas a las dudas de v6 (R122-R128)

> Respuestas del humano (2026-12-06) a las 7 dudas abiertas de `process_spec_author.md` > "Ampliación v6":
> 1. **Orquestación de la prueba de guards:** aceptada; la orquesta el leader (lanza los agentes de prueba y hace P1-P3) y el reviewer verifica y consolida en `process_reviewer.md`. R116 ajustado; R117-R119 sin cambios.
> 2. **`reviewer.md`:** se edita dentro de esta feature, de forma mínima, para que la evidencia de los `R<n>` del harness sea el checklist (R98) y `docs/verification.md`, y los tests se sigan exigiendo solo al código del sistema. R122, R123. Además, el leader indica esa regla en el prompt con que lanza al reviewer: R124 (en `leader.md`) y nota operativa en design.md > "Ampliación v7".
> 3. **R90-R93** se mantienen (notas en R90 y R92; texto exacto en el design).
> 4. **R111-R113** aceptados sin cambios.
> 5. **`dev_dirs` y `protected_paths`:** `init` lo EXIGE con `[FAIL]` y código de salida 1. R126 (comprobación) y R127 (documentación).
> 6. **Decisiones del humano en `history.md`:** el leader las anota SIEMPRE, no solo la respuesta a "¿harness o sistema?". R125.
> 7. **Hook `PostToolUse`:** se mantiene en `.claude/settings.json` aunque hoy no haga nada. R128 (nota en R110).
>
> Último R antes de v7, verificado con Grep: R121 (121 cabeceras `## R`, sin duplicados).

## R122
El sistema DEBE sustituir el paso 3 ("Trazabilidad de requirements") del "Protocolo" del cuerpo de `.claude/agents/reviewer.md` por uno que exija, por cada `R<n>` de `requirements.md`, evidencia según su ámbito de `docs/verification.md` (al menos un test concreto que lo verifique si es código del sistema; su comprobación reproducible del checklist si es del harness) y que indique rechazar si algún `R<n>` queda sin evidencia, y NO DEBE mencionar la carpeta `tests/` en ningún punto de `reviewer.md`.

## R123
> **Nota v8 (2026-12-06):** además de las tres zonas de R122/R123, `reviewer.md` recibe el párrafo de R143 dentro del paso 4 del "Protocolo" (texto exacto en design.md > "Ampliación v8" > "`reviewer.md`"). Ninguna otra línea cambia; el frontmatter sigue intacto (R71, R72).

El sistema DEBE sustituir en el cuerpo de `.claude/agents/reviewer.md` la viñeta "¿Tiene su test correspondiente?" del paso 5 del "Protocolo" y la regla dura "Nunca apruebes si algún `R<n>` queda sin cobertura de test." por los textos de design.md > "Ampliación v7" > "`reviewer.md`", y NO DEBE modificar ninguna otra línea de `reviewer.md` (frontmatter de R71/R72 incluido) aparte de esas dos y del paso 3 de R122.

## R124
El sistema DEBE sustituir en el cuerpo de `.claude/agents/leader.md` el paso 3 del "Caso B" ("Cuando termine → lanza **1 `reviewer`** que verifica trazabilidad tests ↔ requirements ...") por uno que indique que el reviewer verifica la trazabilidad de requirements según el ámbito y que `tasks.md` queda completo, y que el prompt del leader al reviewer DEBE indicar la regla de evidencia de `docs/verification.md` (los `R<n>` del harness se verifican con el checklist de comprobaciones reproducibles, no con tests; los tests solo se exigen al código del sistema), sin modificar el frontmatter de `leader.md` (R72).

## R125
> **Nota v8 (2026-12-06):** vigente sin cambios; se amplía con R140 y R141: la ejecución (o el rechazo) de un script de acción humana es una decisión del humano y se anota con los campos de R141.

El sistema DEBE incluir en el cuerpo de `.claude/agents/leader.md`, en la sección "Flujo Spec Driven Development", la instrucción de que el leader anote SIEMPRE en `specs/<name>/history.md` (en "Sesión actual" > "Notas" si hay una sesión abierta; si no, como entrada nueva al final de la "Bitácora") toda decisión que tome el humano sobre la feature (aprobación del spec, petición de cambios, respuesta a una duda, incluida la de "¿harness o sistema?" de R114, y cambio de alcance), con la fecha y un resumen de la decisión, sin modificar el frontmatter de `leader.md` (R72).

## R126
SI `harness.json` es JSON válido, `dev_dirs` es válido (R104) y alguna de sus entradas no está cubierta por `protected_paths` (cubierta = existe una entrada de `protected_paths` terminada en `/` que es igual a la de `dev_dirs` o prefijo de ella; si `protected_paths` falta o no es un array de cadenas, ninguna entrada está cubierta) ENTONCES `init.mjs` DEBE imprimir una línea `[FAIL]  harness.json: dev_dirs '<entrada>' no está cubierta por protected_paths` por cada entrada no cubierta y salir con código 1.

## R127
El sistema DEBE documentar en `docs/verification.md` y en el campo `_comment` de `harness.json` que cada entrada de `dev_dirs` debe estar cubierta por `protected_paths` (solo el `implementer` escribe código del sistema) y que `init` falla si no lo está.

## R128
El sistema DEBE mantener en `.claude/settings.json` el hook `PostToolUse` con matcher `Edit|Write` y `command` `node scripts/init.mjs --tests`, con una `description` que indique que corre los tests del sistema y que está pendiente de implementar.

## Ampliación v8 — acciones bloqueadas las ejecuta el humano (R129-R147)

> Pedido del humano (2026-12-06): si durante la implementación el guard bloquea una acción del `implementer` sobre archivos fuera de lo que puede modificar (su lista `agent_write_paths`, incluido `@protected`), esos archivos los modifica el HUMANO. El implementer no esquiva el guard: para en esa task y genera un script con las operaciones; el leader pide al humano que lo ejecute y lo registra en `history.md`; el implementer verifica el resultado y sigue; el reviewer comprueba que se ejecutó y que no hacía nada más que lo declarado.
>
> Definiciones usadas abajo:
> - **Acción bloqueada:** una llamada del `implementer` (Edit, Write, NotebookEdit, Bash o PowerShell) cuyo resultado muestra el mensaje `[harness] Bloqueado:` del hook, sobre una ruta que no está en su lista de `agent_write_paths` de `harness.json`.
> - **Script de acción humana:** el archivo `progress/human_actions/<name>/T<n>.mjs` (`<name>` = carpeta de la feature, `T<n>` = task bloqueada) que genera el implementer. Se elige `progress/` porque es la única ruta, fuera de `@protected`, que el `implementer` puede escribir y que no es un archivo de otro agente; dentro de `specs/<name>/` el implementer solo puede escribir `tasks.md`, `process_implementer.md`, `feature.json` y `history.md` (comprobado contra el guard el 2026-12-06; ver design.md > "Ampliación v8").
> - **Contrato del script:** R133-R139.
>
> Último R antes de v8, verificado con Grep: R128 (128 cabeceras `## R`, sin duplicados).

## R129
El sistema DEBE incluir en las "Reglas duras" del cuerpo de `.claude/agents/implementer.md` la regla de que, SI el hook bloquea una acción del implementer (acción bloqueada), el implementer NO reintenta esa operación por otra vía (otra herramienta, otro shell, un intérprete como `node -e`, copiar o mover, ni ejecutar con `--apply` un script de acción humana), NO usa `HARNESS_BYPASS`, NO modifica `protected_paths` ni `agent_write_paths` de `harness.json` para permitirla, deja la task sin marcar y no continúa con las tasks siguientes, sin modificar el frontmatter de `implementer.md` (R72).

## R130
El sistema DEBE incluir en el cuerpo de `.claude/agents/implementer.md` la instrucción de que, ante una acción bloqueada, el implementer genere con la herramienta Write un script de acción humana en `progress/human_actions/<name>/T<n>.mjs` que cumpla R133-R139 y cuya constante `OPERATIONS` contenga únicamente las operaciones necesarias para completar la acción bloqueada.

## R131
CUANDO el implementer genera un script de acción humana, el sistema DEBE hacer (por la instrucción de `.claude/agents/implementer.md`) que el implementer: (a) añada a `specs/<name>/process_implementer.md` una sección "Acciones humanas" con, por script, la task, la operación intentada (herramienta y ruta o comando), la primera línea del mensaje `[harness] Bloqueado:`, por qué la ruta está fuera de su `agent_write_paths`, la ruta del script, su hash `git hash-object <ruta>`, la lista de `OPERATIONS`, los comandos exactos de prueba y de aplicación y la postcondición esperada de cada operación; (b) anote un resumen en "Sesión actual" > "Notas" de `specs/<name>/history.md`; (c) añada a la task en `tasks.md`, sin marcarla, la nota `pendiente de acción humana: <ruta del script>`; (d) mantenga `"status": "in_progress"`; y (e) termine con la línea `human_action -> specs/<name>/process_implementer.md`.

## R132
SI el hook bloquea también la escritura del script de acción humana ENTONCES el implementer DEBE (por la instrucción de `.claude/agents/implementer.md`) poner `"status": "blocked"` en `specs/<name>/feature.json`, anotar en `process_implementer.md` y en `history.md` ambos bloqueos con la primera línea de cada mensaje, no generar el script por otra vía y terminar con `blocked -> specs/<name>/process_implementer.md`.

## R133
Todo script de acción humana DEBE ser un módulo ESM `.mjs` que se ejecuta con `node <ruta>` en Node 20+ en Windows, Linux y macOS sin bash ni dependencias de npm, que importa únicamente módulos integrados `node:*`, que no lanza procesos hijos ni accede a la red, que declara en una constante `OPERATIONS` una lista no vacía de operaciones de los tipos `remove` (`{ op: "remove", path }`: eliminar un archivo o una carpeta con su contenido) y `replace` (`{ op: "replace", path, find, replace }`: sustituir la única aparición de un texto exacto no vacío por otro no vacío en un archivo), con `path` relativo a la raíz del repositorio, y cuya cabecera de comentarios indica la feature, la task, los `R<n>` que cubre, el motivo del bloqueo y los comandos de uso.

## R134
CUANDO un script de acción humana se ejecuta sin argumentos, el sistema DEBE operar en modo prueba: imprimir por cada operación una línea con prefijo `[DRY-RUN]` que diga lo que haría, que ya está aplicada (`[SKIP]`) o que fallaría (`[FAIL]` con el motivo), imprimir un resumen, no crear, modificar ni borrar ningún archivo, y salir con código 0 si ninguna operación fallaría o 1 si alguna fallaría.

## R135
SI algún argumento es distinto de `--apply`, o `OPERATIONS` está vacía, o alguna operación tiene un tipo distinto de `remove`/`replace` o le falta un campo de cadena no vacía, o alguna `path` es absoluta (empieza por `/` o por una letra de unidad), contiene `\` o `*`, tiene un segmento vacío, `.` o `..`, empieza por el segmento `.git`, o resuelve (por la ruta real de su carpeta existente más cercana) fuera de la raíz del repositorio, o el script no está en `progress/human_actions/<carpeta>/` de una raíz que contiene `harness.json`, ENTONCES el script DEBE salir con código 2 antes de ejecutar ninguna operación, nombrar cada problema por stderr y no modificar ningún archivo.

## R136
CUANDO un script de acción humana se ejecuta con `--apply` y pasa la validación de R135, el sistema DEBE ejecutar únicamente las operaciones de `OPERATIONS`, en su orden (`remove` de un enlace simbólico elimina el enlace, no su destino; `replace` sobre una ruta que no es un archivo regular falla), imprimir una línea por operación con prefijo `[OK]`, `[SKIP]`, `[FAIL]` o `[NO EJECUTADA]` y una línea final de resumen con el número de aplicadas, omitidas y fallidas, y NO DEBE crear, modificar ni borrar ninguna ruta que no sea la de una de sus operaciones.

## R137
SI la ruta de una operación `remove` ya no existe, o el archivo de una operación `replace` ya contiene el texto `replace`, ENTONCES el script DEBE marcar esa operación como `[SKIP]` sin tratarla como fallo, de modo que una segunda ejecución con `--apply` tras una primera correcta imprime solo `[SKIP]` y sale con código 0.

## R138
SI una operación falla al ejecutarse con `--apply` (error de entrada/salida; en `replace`, archivo inexistente o texto `find` con un número de apariciones distinto de 1; o la postcondición no se cumple después de ejecutarla: la ruta de `remove` sigue existiendo, o el archivo de `replace` no contiene el texto `replace`) ENTONCES el script DEBE imprimir `[FAIL]` con la operación, la ruta y el motivo, no ejecutar las operaciones siguientes (que se listan como `[NO EJECUTADA]`) y salir con código 1.

## R139
SI un script de acción humana se ejecuta con `--apply` y la variable de entorno `CLAUDECODE` está definida y no vacía (lo está en los shells que lanza Claude Code) ENTONCES el script DEBE salir con código 2 sin modificar ningún archivo e indicar por stderr que lo debe ejecutar el humano en su propia terminal, fuera de Claude Code.

## R140
El sistema DEBE incluir en el cuerpo de `.claude/agents/leader.md`, en la sección "Flujo Spec Driven Development", la instrucción "Acciones que el guard bloquea al implementer": CUANDO el implementer termina con `human_action -> specs/<name>/process_implementer.md`, el leader lee la sección "Acciones humanas" y el script indicado y comprueba que `OPERATIONS` contiene solo las operaciones declaradas y rutas dentro del repositorio (si no, relanza al implementer para corregirlo, sin pedir nada al humano); si es correcto, pide al humano que lo ejecute él mismo, en su terminal, fuera de Claude Code y desde la raíz del repositorio, indicando el comando exacto de prueba (`node progress/human_actions/<name>/T<n>.mjs`) y de aplicación (el mismo con `--apply`), qué hace (la lista de operaciones), por qué el guard lo bloquea (la task y la primera línea del mensaje `[harness] Bloqueado:`) y el hash `git hash-object`; y espera su confirmación sin ejecutar el script con `--apply`, sin usar `HARNESS_BYPASS` y sin modificar el frontmatter de `leader.md` (R72).

## R141
CUANDO el humano responde a la petición de R140, el leader DEBE (por la instrucción de `.claude/agents/leader.md`) anotar en `specs/<name>/history.md`, según R125, la fecha, la task, la ruta y el hash del script, el comando ejecutado y el código de salida y el resumen que comunique el humano, o su rechazo; y DEBE relanzar al implementer para continuar desde esa task solo si el humano confirma la ejecución con `--apply` y código 0; en otro caso, DEBE preguntar al humano cómo seguir sin relanzar al implementer para esa task.

## R142
CUANDO el implementer se relanza tras la ejecución de un script de acción humana, el sistema DEBE hacer (por la instrucción de `.claude/agents/implementer.md`) que el implementer compruebe en el repositorio la postcondición de cada operación del script (p. ej. para `remove tests`: `ls tests` falla y `git status --porcelain -- tests` solo muestra borrados; `git ls-files tests` sigue listando los archivos hasta que el leader prepare el borrado en su commit) y anote el comando y el resultado en la sección "Acciones humanas" de `process_implementer.md` antes de marcar la task `[x]`; SI alguna postcondición no se cumple ENTONCES no marca la task y vuelve a aplicar R130-R132.

## R143
El sistema DEBE añadir al paso 4 del "Protocolo" de `.claude/agents/reviewer.md` el párrafo de design.md > "Ampliación v8" > "`reviewer.md`", de modo que, CUANDO `process_implementer.md` tiene una sección "Acciones humanas", el reviewer registre en `process_reviewer.md`, por cada script: la ruta; el hash `git hash-object` que recalcula y el anotado por el leader en `history.md`; la lista de `OPERATIONS` transcrita; que coincide con la declarada en `process_implementer.md` y no contiene operaciones ni rutas adicionales; el cumplimiento de R133, R135 y R139 por lectura del código; la salida y el código de su ejecución en modo prueba (sin `--apply`) sobre el repositorio, en el que todas las operaciones deben salir `[SKIP]`; la postcondición de cada operación comprobada en el repositorio; y la entrada de `history.md` que registra la ejecución por el humano. El frontmatter de `reviewer.md` NO DEBE cambiar (R71, R72).

## R144
SI en la revisión de R143 el hash recalculado no coincide con el anotado en `history.md`, o `OPERATIONS` contiene una operación o una ruta no declarada, o alguna postcondición no se cumple, o no hay entrada en `history.md` que registre la ejecución por el humano, ENTONCES el veredicto de `process_reviewer.md` DEBE ser `CHANGES_REQUESTED` y nombrar el script y la comprobación fallida.

## R145
CUANDO el implementer marca la feature como `done` (paso 8 del "Protocolo" de `.claude/agents/implementer.md`), el sistema DEBE hacer que borre la carpeta `progress/human_actions/<name>/` si existe y que la entrada de la Bitácora de `history.md` liste, por cada script borrado, la ruta, el hash, la task y la fecha de ejecución; y la instrucción de R140 DEBE indicar que el leader comprueba, antes del commit de cierre, que `progress/human_actions/<name>/` ya no existe.

## R146
El sistema DEBE describir en `docs/enforcement.md`, en una sección "Acciones bloqueadas: las ejecuta el humano" situada después de "Salida de emergencia": cuándo se aplica (acción bloqueada del `implementer`), que no se esquiva el guard ni se usa `HARNESS_BYPASS` (reservado a la salida de emergencia), la ubicación `progress/human_actions/<name>/T<n>.mjs` y el motivo, el contrato del script (modo prueba por defecto y `--apply`, lista explícita `OPERATIONS` con `remove` y `replace`, rutas validadas dentro de la raíz, idempotencia, códigos 0/1/2 y rechazo de `--apply` dentro de Claude Code), el flujo implementer → leader → humano → leader → implementer → reviewer, y el borrado al cerrar la feature con la traza en `history.md`; y DEBE añadir a "Limitaciones conocidas" una línea que indique que el guard no analiza lo que hace un script cuando un agente lo ejecuta con `node <script>`, y que lo mitigan el rechazo de `--apply` con `CLAUDECODE` (R139), las reglas de `implementer.md`/`leader.md` y la capa 3.

## R147
El sistema DEBE describir en `docs/verification.md`, como parte de la verificación del harness, que CUANDO una feature tuvo scripts de acción humana el reviewer comprueba en `process_reviewer.md` lo indicado en R143 y pide cambios en los casos de R144.
