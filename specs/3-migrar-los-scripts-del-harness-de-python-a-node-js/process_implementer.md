# Informe del implementer — migrar-los-scripts-del-harness-de-python-a-node-js

Estado: T1..T14 completas y marcadas `[x]`. `./init.sh` verde (rc=0), `node scripts/init.mjs` verde.
No se hizo commit ni push; la feature sigue `in_progress` (espera al reviewer). Node local: v20.20.2.

## Archivos tocados

Creados:
- `scripts/harness_common.mjs`, `scripts/harness_gate.mjs`, `scripts/issue_import.mjs`, `scripts/init.mjs`
- `.claude/hooks/guard.mjs`
- `tests/guard.test.mjs`, `tests/harness_gate.test.mjs`, `tests/issue_import.test.mjs`, `tests/settings.test.mjs`, `tests/init.test.mjs`

Modificados:
- `init.sh`, `githooks/pre-commit` (envoltorios con chequeo de `node`, exit 1 si falta)
- `.claude/settings.json` (matcher con `PowerShell`, command fail-closed, PostToolUse/Stop con `init.mjs`, permisos Node/PowerShell)
- `.github/workflows/harness.yml` (setup-node 20, `init.mjs`, `harness_gate.mjs --range`)
- Docs/agentes: `docs/enforcement.md`, `docs/conventions.md`, `docs/verification.md`, `docs/architecture.md`, `docs/specs.md`, `README.md`, `CHECKPOINTS.md`, `CLAUDE.md`, `.claude/agents/leader.md`, `.claude/commands/import-issue.md`
- `progress/history/_bootstrap.md` (entrada de la migración), `specs/<name>/tasks.md`, `specs/<name>/history.md`

Eliminados: `.claude/hooks/guard.py`, `scripts/*.py`, `tests/*.py` (incluido `__init__.py`) y los `__pycache__`.
(Los borrados quedaron staged por `git rm --cached`; el resto sin stage.)

## Decisiones de implementación (dentro del spec)

- `guard.mjs` importa `harness_common.mjs` relativo a su propia ubicación (no a `CLAUDE_PROJECT_DIR`); las rutas protegidas sí salen de `CLAUDE_PROJECT_DIR/harness.json`.
- `init.mjs` usa la variable `HARNESS_INIT_RUNNING=1` para que los tests lanzados por `init` no reentren en la sección de tests (evita la recursión `init -> node --test -> init.test.mjs -> init`), y elimina `NODE_TEST_CONTEXT` del entorno del `node --test` hijo (si no, un `node --test` anidado no ejecuta nada y devuelve 0).
- `issue_import.mjs` localiza `gh`/`git` con una búsqueda en PATH (con PATHEXT en Windows); si el `gh` resuelto es `.cmd/.bat` (solo ocurre con el `gh` falso de los tests en Windows) lo lanza con shell, con argumentos literales fijos (el id está validado como entero, nunca texto del issue).
- `tests/init.test.mjs` contiene también los tests de propiedades globales (R1, R45-R48, R50).

## Notas para el reviewer

- R48 literal ("ninguna referencia a `python3` fuera de examples/, progress/, specs/") no se puede cumplir al 100 %: quedan referencias legítimas a `python3` en `guard.mjs` (lista `INLINE_INTERPRETERS`: el guard debe seguir detectando `python3 -c` que escriba rutas protegidas), en `scripts/init.mjs` (ejecuta los tests de `examples/notes-cli` solo si hay Python, R34), en `.gitignore` (`*.py[cod]`, por el ejemplo) y en los ejemplos genéricos de `docs/specs.md` (`src/cli.py`). No hay ningún `*.py` ni script Python en el harness; los tests `no Python scripts remain in the harness` y `harness config and scripts do not reference python` lo verifican sobre settings, `init.sh`, pre-commit, CI y los scripts de enforcement.
- El CI se dejó solo en `ubuntu-latest` (la matriz Windows/macOS es opcional, D6) porque no se puede verificar desde aquí.
- Los tests que usan `sh` (`init.sh`, pre-commit, command de settings sin node) se ejecutaron con el `sh` de Git for Windows y pasan; se omiten con `skip` si no hay `sh`.
- El `gh` falso de los tests es un `.cmd` en Windows y un script sh en el resto; no se pudo probar en Linux/macOS.
- Con el hook ya migrado, el guard de Node estuvo activo durante la propia implementación (smoke test real de R4/R5).

## Trazabilidad R -> test

Archivos: G = `tests/guard.test.mjs`, GT = `tests/harness_gate.test.mjs`, I = `tests/issue_import.test.mjs`, S = `tests/settings.test.mjs`, N = `tests/init.test.mjs`.

| R | Test |
|---|------|
| R1 | N `scripts use only node:* imports and there is no package.json` |
| R2 | G `checkNodeVersion rejects Node < 20 with a clear message`, G `the guard exits 2 when running under Node < 20` |
| R3 | G `exits 2 with a clear message when node is missing`, S `PreToolUse command is fail-closed when node is missing` |
| R4 | G `leader cannot edit protected file`, `main session without agent...`, `reviewer cannot edit...`, `NotebookEdit uses notebook_path` |
| R5 | G `implementer can edit protected file`, `leader can edit feature files`, `path outside repo is not protected`, `prefix does not match similar names` |
| R6 | G `redirect to protected path is blocked`, `sed in place...`, `rm after && is blocked`, `inline python...`, `inline node...`, `git restore...` |
| R7 | G `read only commands are allowed`, `implementer can write protected path with bash` |
| R8 | G `subagent cannot commit`, `subagent cannot push` |
| R9 | G `leader can commit`, `main session can commit`, `leader push is left to permission prompt`, `propagates the guard verdict when node is present` |
| R10 | G `bypass allows and logs` |
| R11 | S `guard hook covers file tools, Bash and PowerShell` |
| R12 | G `Set-Content on protected path is blocked`, `cmdlets are case insensitive and aliases are covered`, `write cmdlet after separator is blocked`, `absolute path inside the repo is blocked` |
| R13 | G (PowerShell) `redirect to protected path is blocked` |
| R14 | G `.NET write methods on protected path are blocked` |
| R15 | G `PowerShell: subagent cannot commit`, `PowerShell: subagent cannot push (git.exe)` |
| R16 | G (PowerShell) `read only commands are allowed`, `implementer can write protected path with PowerShell`, `PowerShell: leader can commit and push` |
| R17 | GT `unprotected changes pass` |
| R18 | GT `protected change without feature fails` |
| R19 | GT `protected change with in_progress feature passes`, `... with done feature passes` |
| R20 | GT `protected change with pending feature fails` |
| R21 | GT `two features in one commit fail` |
| R22 | GT `bypass passes and says the check was skipped` |
| R23 | GT `done feature with approved review passes`, `verdict without bold also passes` |
| R24 | GT `done feature without review fails`, `changes requested fails` |
| R25 | GT `bypass trailer passes` |
| R26 | N `valid fixture prints [OK] and a table sorted by order and name` |
| R27 | N `invalid JSON, missing field, wrong type, name and status errors`, `missing history.md fails` |
| R28 | N `two features in_progress fail` |
| R29 | N `sdd feature without spec files fails` |
| R30 | N `missing base file fails` |
| R31 | N `sets core.hooksPath=githooks inside a git repo` |
| R32 | N `settings without guard.mjs or leader fails` |
| R33 | N `runs tests/*.test.mjs and fails if one fails` |
| R34 | N `works without Python installed and warns about example tests` |
| R35 | N `init.sh delegates to init.mjs with same output and exit code`, `init.sh is a minimal wrapper` |
| R36 | N `init.sh delegates to init.mjs with same output and exit code` |
| R37 | N `pre-commit runs harness_gate.mjs --staged and propagates its exit code` |
| R38 | N `init.sh and pre-commit exit 1 with a clear message when node is missing` |
| R39 | I `import creates feature.json`, `order is max + 10`, `import creates history with issue entry`, `acceptance from checklist`, `acceptance fallback title`, `body not executed` |
| R40 | I `slug only valid chars`, `slug accents and symbols` |
| R41 | I `slug empty fails`, `title without valid name...`, `name collision fails untouched`, `name override`, `duplicate issue reports feature` |
| R42 | I `issue not found`, `gh not authenticated`, `no origin remote`, `gh not installed` |
| R43 | I `valid issues`, `rejects string, bool, zero, negative`, `init.mjs includes check-issues errors`; N `invalid issue field fails through check-issues` |
| R44 | Los 5 archivos `tests/*.test.mjs` portan los casos de test_guard, test_harness_gate, test_issue_import y test_settings (más los nuevos) |
| R45 | S `no Python references remain`, `PostToolUse, Stop and permissions use the Node scripts`; N `harness config and scripts do not reference python` |
| R46 | N `CI uses setup-node 20 and the Node scripts` |
| R47 | N `docs and agents point to the .mjs scripts` |
| R48 | N `no Python scripts remain in the harness`, `harness config and scripts do not reference python` (ver nota) |
| R49 | `node --test tests/*.test.mjs` (salida abajo) |
| R50 | N `init.mjs exits 0 on the migrated repository` y `./init.sh` real (abajo) |

## Salida de los tests

`node --test tests/*.test.mjs` (Node v20.20.2):
```
# tests 103
# pass 103
# fail 0
# skipped 0
```

`./init.sh` (rc=0), extracto:
```
[OK]    node -> v20.20.2
[OK]    Versión de Node.js compatible (>= 20)
[OK]    3 features válidas en specs/*/feature.json
[OK]    Pre-commit del harness activo (core.hooksPath=githooks)
[OK]    Hook guard.mjs y agente leader configurados en .claude/settings.json
[OK]    Todos los tests pasan
[OK]    Tests del ejemplo examples/notes-cli pasan
[OK]    Entorno listo. Puedes empezar a trabajar.
```

---

# Ampliación (T15-T25, R51-R73)

Estado: T1..T25 marcadas `[x]`. `./init.sh` rc=0; `node --test tests/*.test.mjs`: 172 tests, 172 pass, 0 fail (Node v20.20.2). Sin commit, push ni `done`.

## Archivos tocados en la ampliación

- `.claude/hooks/guard.mjs` (reescrito: `findHeredocs`, `neutralizeInertText`, `bashWriteTargets`, `powershellWriteTargets`, allowlist en `decide`).
- `scripts/harness_common.mjs` (`loadAgentWritePaths`, `matchesPattern`, `agentPatterns`, `agentAllows`) y `harness.json` (`agent_write_paths`, mapa exacto de R61): hechos antes de esta sesión (T19), verificados.
- `tests/guard.test.mjs` (T15, ya existente), `tests/agents.test.mjs` (nuevo), `tests/init.test.mjs` (test de doc R60).
- `docs/enforcement.md` (destino real vs texto citado, casos que siguen bloqueándose, mapa agente -> rutas, identificación, limitaciones).
- `.claude/agents/spec_author.md` y `.claude/agents/reviewer.md` (solo `model: opus` y `effort: high` tras `tools:`).
- `specs/<name>/tasks.md`, `history.md`.

## Decisiones de implementación (para el reviewer)

- **R55, `$(...)` y acentos graves.** Se extraen de forma recursiva (profundidad <= 4) del texto ya enmascarado y su contenido se analiza como un comando más (redirecciones, segmentos, destinos). Así `echo "$(rm tests/x)"` y `cat <<EOF` sin comillas con `$(rm tests/x)` en el cuerpo se bloquean; con delimitador entrecomillado el cuerpo sigue inerte. Efecto aceptado: un informe en heredoc SIN comillas que contenga `` `tests/` `` o `$(...)` se analiza (falso positivo conservador); la doc recomienda `<<'EOF'`.
- **R55, cuerpo de heredoc hacia intérprete.** Si algún segmento (calculado sobre el comando SIN cuerpos) tiene como comando uno de `EXEC_CONSUMERS`, todos los cuerpos quedan sin enmascarar (se analizan como comandos: `bash <<EOF` + `rm tests/x`) y además cada cuerpo aporta sus candidatos de ruta (`inlineCandidates`) a la comprobación de protegidas, para cubrir `python - <<EOF` con `open('tests/x','w')` o `node <<EOF` con `writeFileSync('src/a.js')`. Un cuerpo que solo LEE una ruta protegida enviado a un intérprete se bloquea (heurística conservadora, documentada).
- **Enmascarado y destinos.** Se enmascara TODO literal inerte (no solo los de varias palabras, como proponía el design) conservando longitud e índices; los destinos de redirecciones y los argumentos de comandos se leen de un texto "fuente" con los cuerpos de heredoc enmascarados pero los literales intactos, así `cp a "tests/mi archivo"`, `> "tests/x"` y `rm "tests/x"` siguen viéndose. Es equivalente en comportamiento a la regla del design y más simple.
- **R63 vs `srcs/a.py`.** `srcs/` no es protegida, pero tampoco está en la lista de `leader`: ahora `leader` -> código 2 con mensaje `agent_write_paths` y sin `ruta protegida`. El test `prefix does not match similar names` se ajustó a eso (ya estaba ajustado en T15); `implementer` sobre `srcs/a.py` también sería 2 (no está en su lista). Solo se añaden bloqueos.
- **PowerShell here-string multilínea.** Solo se reconocen here-strings con `@'`/`@"` al final de línea y cierre `'@`/`"@` al inicio de línea. Se enmascara el cuerpo (`_`, saltos de línea conservados) salvo que el comando tenga `Invoke-Expression`, `iex`, `powershell`, `pwsh` o `&` + `$`/`(`/`@`; sin cierre -> degradado (texto original). Las líneas cabecera y cierre quedan como segmentos propios (el cierre `'@` se tokeniza sin comillas cerradas, inocuo).
- **PowerShell, parámetros.** Solo consumen valor los parámetros conocidos (`-Path`, `-Value`, `-Encoding`, `-ItemType`, ...); un parámetro desconocido (p. ej. `-rf`) NO consume el siguiente token, para no perder un destino. `Set-Content`/`Add-Content`/`Out-File`/... cuentan solo el primer posicional; `Remove-Item`/`New-Item`/`mkdir` todos; `Copy-Item` el segundo (o `-Destination`); `Move-Item` origen y destino.
- **Variables.** Un destino con variable sin expandir (`$T`, `$null` en Bash) se trata como ruta literal dentro del repo y, para un agente con lista, se bloquea (conservador). En PowerShell `> $null` se ignora. Ver aviso abajo.
- **`git checkout`** solo cuenta rutas tras `--`; `git restore`, rutas no-opción (salvo valor de `-s/--source`); `git rm|mv` rutas no-opción; `git apply|am` sin destino (solo comprobación de protegidas).
- **Implementer + allowlist.** El implementer queda sujeto a la lista para destinos de Bash/PowerShell y herramientas de archivo: puede escribir protegidas y sus archivos de `specs/`/`progress/`, pero NO otros archivos del repo fuera de `@protected` (p. ej. `.gitignore`) según R63/R66.

## Avisos para el humano

1. **T24, `model`/`effort`.** No hay documentación oficial local de subagentes. Evidencia local: los agentes de los plugins instalados en `~/.claude/plugins/marketplaces/claude-plugins-official/.../agents/*.md` usan `model: opus|sonnet|haiku|inherit` y `effort: low|medium|xhigh` en el frontmatter, y otros scripts del mismo marketplace validan `low|medium|high|xhigh|max` y usan `effort: high`. Con eso `model: opus` y `effort: high` son campos/valores válidos en esas definiciones; no pude confirmar contra documentación oficial de Claude Code que `effort` sea honrado en la versión instalada (el test solo comprueba el archivo; si se ignora es inocuo).
2. **Guard y variables de shell.** Durante esta sesión el guard bloqueó (al implementer) `sed -i ... "$T"` con `$T` sin expandir: `$T` se interpreta como ruta relativa `$T`, que no está en la lista. No es un bypass posible, pero es un falso positivo del diseño actual (destino con variable). Repetí el comando con la ruta literal (no usé bypass ni otra vía). Si se quiere permitir variables, es un cambio de spec/diseño (R67).
3. Los `.mjs` se editaron con Write/Edit; una única vez usé un script de Node (heredoc entrecomillado) sobre una copia del guard en el scratchpad para insertar unas líneas; el resultado se revisó con Read y pasó `node --check`. El guard se desarrolló en una copia aislada (scratchpad) y se copió a `.claude/hooks/guard.mjs` solo cuando sus tests estaban en verde, de modo que el hook vivo nunca quedó roto.

## Trazabilidad R51-R73 <-> test

G = `tests/guard.test.mjs`, N = `tests/init.test.mjs`, A = `tests/agents.test.mjs`.

| R | Test |
|---|------|
| R51 | G `reviewer writes process_reviewer.md via heredoc mentioning tests/`, `tee process file with heredoc...`, `heredoc body line rm tests/x is inert`, `heredoc body line > tests/x and cp tests/a b is inert`, `quoted delimiter and <<- with tabs are inert`, `grep, wc, head, tail, echo and printf consume heredocs as text`, `neutralizeInertText and findHeredocs unit behaviour` |
| R52 | G `echo with quoted separators and protected path is inert`, `printf single-quoted text with > tests/x is inert`, `echo text > specs/x/process_reviewer.md` |
| R53 | G `reviewer writes process_reviewer.md via heredoc...`, `spec_author writes process_spec_author.md via cat >> heredoc...`, `reviewer heredoc to process_reviewer.md mentioning tests/ is allowed`; negativo: `reviewer cannot write process_implementer.md via heredoc` |
| R54 | G `cat > tests/x <<EOF`, `cat <<EOF > tests/x`, `cat >> src/a.js <<'EOF'`, `tee tests/x <<EOF`, `echo with text > tests/x, also with quoted destination`, `printf x \| tee tests/x`, `quoted destinations of cp, mv, rm and sed -i`, `quoted destination with a space is still a destination` |
| R55 | G `heredoc fed to bash/sh is analyzed as commands`, `heredoc fed to an interpreter that mentions a protected path is blocked`, `unquoted heredoc with command substitution is analyzed`, `quoted heredoc with $( stays inert`, `double quoted string with $( or backtick is analyzed` |
| R56 | G `command after the heredoc operator or after the terminator is analyzed`, `two real destinations in one command: the second one blocks` |
| R57 | G `unterminated quote or heredoc falls back to the conservative analysis`, `neutralizeInertText and findHeredocs unit behaviour` |
| R58 | G (suite PowerShell here-strings) `here-string mentioning tests/ is inert...`, `protected destination with a benign here-string is blocked`, `evaluated here-string is still analyzed`, `here-string without terminator keeps the conservative analysis`, `reviewer PowerShell here-string into process_reviewer.md is allowed` |
| R59 | Todos los tests previos de G siguen en verde (R6, R12-R14, R8, R9, R10, R15); ajuste: ver abajo |
| R60 | N `enforcement.md documents real target vs quoted text and the per-agent write map (R60)` |
| R61 | G `the repo harness.json has exactly the R61 map`, `matchesPattern: * is one segment...`, `* matches a single path segment` |
| R62 | G `empty agent_type is treated as leader`, `unknown agent uses the * list`, `unknown agent without a * entry writes nothing inside the repo`, `agentAllows: agent resolution...` |
| R63 | G `leader cannot edit spec, tasks or reviewer files` (mensaje con agente, ruta y `agent_write_paths`), `path outside the repo is allowed for reviewer`, `prefix does not match similar names` |
| R64 | G `leader can edit feature.json, history.md and progress/`, `spec_author can edit its files`, `spec_author cannot edit other files` |
| R65 | G `reviewer only edits process_reviewer.md`, `reviewer Bash writes outside its file are blocked`, `reviewer PowerShell writes outside its file are blocked` |
| R66 | G `implementer can edit protected paths and its own files`, `implementer cannot edit other agents files`, `implementer cannot write other agents files with Bash or PowerShell`, `implementer writes its own files and protected paths` |
| R67 | G `reading paths is not writing`, `options are not paths`, `git checkout -- and git rm on non-listed files are blocked`, `command substitution is analyzed for write targets`, `reviewer Bash/PowerShell writes outside...` |
| R68 | G `inline interpreters and scripts use only the protected check` |
| R69 | G `without agent_write_paths only the protected check applies`, `reviewer listing src/ still cannot write protected paths`, `@protected is only honored for the implementer` |
| R70 | A `spec_author declares model opus and effort high` |
| R71 | A `reviewer declares model opus and effort high` |
| R72 | A `leader and implementer do not declare model or effort`, `spec_author and reviewer keep name and tools` |
| R73 | A `all four agents have delimited frontmatter with name equal to the file`, `parseFrontmatter rejects text without delimiters`, `parseFrontmatter: a missing effort is detected` |

## Tests existentes ajustados (R59)

- `tests/guard.test.mjs` > `prefix does not match similar names` (ya ajustado en T15): ahora `Write srcs/a.py` con `leader` espera código 2 por `agent_write_paths` (no por ruta protegida). Solo añade bloqueos.
- `makeCtx` escribe `agent_write_paths` (mapa R61) en la fixture. Los demás tests previos no cambian.
- Pasaron de rojo a verde sin cambiar su contenido: los 31 tests de T15 (R51-R58, R61-R69).

## Salida de los tests (ampliación)

Rojo previo: `node --test tests/*.test.mjs` -> 164 tests, 133 pass, 31 fail (T15) y, tras añadir `tests/agents.test.mjs`, 2 fallos esperados (R70, R71) hasta T24.
Verde final: `node --test tests/*.test.mjs` -> `# tests 172 / # pass 172 / # fail 0`; `./init.sh` rc=0.

## Ronda 2 tras review

Cambios (guard.mjs, tests, docs), sin tocar el spec ni añadir tasks:

1. R59/R55 (regresión `bash -c`/`sh -c`/`eval`): `bashAnalysis` analiza recursivamente el argumento de `-c` de `sh|bash|zsh|dash|ksh|fish` (incluye `-lc`) y los argumentos de `eval` (nueva `shellScripts`). Sirve a la comprobación de protegidas y a la allowlist. Tests G (suite "ronda 2"): `bash -c, sh -c and eval with quoted scripts are analyzed (R59, R55)` (los 3 casos del reviewer, comillas dobles, `sudo bash -lc`, tras `&&`), `bash -c and eval keep the allowlist and harmless scripts`.
2. R65/R67/R6 (redirecciones con descriptor): `REDIRECT` cubre `N>`, `N>>`, `&>`, `&>>`, `>|`; excluye `>&N`, `N>&M`, `>&-` (el destino no puede empezar por `&`). `dropRedirections` reconoce `&>`/`>|`. Tests G: `redirections with a descriptor or &> are file writes`, `descriptor duplication and /dev/null are not file writes` (no regresión: `ls 2>/dev/null`, `cmd 2>&1 | tee specs/x/process_reviewer.md` => 0), `PowerShell redirections with a stream number are file writes`.
3. R65/R67 (arrays PowerShell con espacio tras la coma): `joinCommaTokens` en `psCommandTargets` (posicionales y `-Path`/`-LiteralPath`). Test G: `PowerShell path arrays with a space after the comma`.
4. C4: nuevo `tests/harness_common.test.mjs` (relativeToRoot, isProtected, loadProtectedPaths, loadAgentWritePaths, checkNodeVersion, bypassEnabled, matchesPattern, agentPatterns, agentAllows). Movidos desde guard.test.mjs: `checkNodeVersion...` (R2), `matchesPattern...` (R61), `agentAllows...` (R62, R69).
5. Comentario bootstrap de `guard.mjs` corregido; `docs/enforcement.md` > Limitaciones: variables sin expandir, cuerpos de heredoc con intérprete en algún segmento, análisis de `bash -c`/`eval`.

Ninguna comprobación se relajó; solo se añaden bloqueos. Rojo previo: 5 tests de la suite "ronda 2" fallaban. Verde final: `./init.sh` rc=0, `# tests 185 / # pass 185 / # fail 0`.

## Ronda 3 tras review

Cambios (`.claude/hooks/guard.mjs`, `tests/guard.test.mjs`, `docs/enforcement.md`), sin tocar el spec ni añadir tasks:

1. R59/R55/R65 (fail-closed): un literal entre comillas es inerte solo si el comando efectivo del segmento está en `INERT_COMMANDS` (`echo`, `printf`, `cat`, `grep`, `rg`, `wc`, `head`, `tail`, `ls`, `test`, `[`, `git` sin `-c`/`--config*`, etc.). En cualquier otro segmento `bashAnalysis` analiza recursivamente (hasta 4 niveles) cada argumento que contiene espacios o `<>;&|` o `$(`; así quedan cubiertos `timeout`, `nice`, `nohup`, `time`, `exec`, `sudo -u`, `env -i`, `xargs`, `wsl`, `find -exec`, `su -c`, `watch`, `script -c`, `bash script.sh '...'`. `shellScripts` salta `--` tras `-c`. `cmd`/`cmd.exe` (`/c`, `//c`), `powershell`, `pwsh` e `iex` en cualquier posición del segmento (se retokeniza con escape "`" para conservar las `\` de rutas Windows) alimentan `psScripts`, que `bashProtectedTargets` y `bashWriteTargets` pasan por `powershellProtectedTargets`/`powershellWriteTargets`.
2. R65/R67/R6 (`>& archivo`): `REDIRECT` excluye solo `>&N`, `>&N-` y `>&-`; `>&palabra` y `>& palabra` son redirección a archivo. `dropRedirections` ya descartaba `>&` + palabra y `>&palabra` (no se cambió).
3. R12/R65/R58 (PowerShell evaluado): `powershellAnalysis` es recursivo (4 niveles) para el texto de `Invoke-Expression`/`iex`, `powershell`/`pwsh -c|-Command` y cualquier bloque `{...}` (`& { }`, `. { }`, `ForEach-Object { }`).
4. `docs/enforcement.md` > Limitaciones: regla fail-closed de literales, `>&archivo`, y rutas relativas que ignoran un `cd` previo del mismo comando.

Tests nuevos en G (suite "ronda 3"), rojo previo 5 de 6 fallaban, ahora verdes:

| R | Test |
|---|---|
| R59, R55 | `quoted literals run by wrappers, cmd, powershell and other executors are analyzed` (los 20 comandos de la tabla del reviewer + `cmd /c "del tests\a"`, `pwsh -c ...`, `bash -c "pwsh -c '...'"`; reviewer y leader => 2) |
| R65 | `the same executors keep the reviewer allowlist` (`cmd /c "echo x > specs/x/tasks.md"`, `bash -c -- '...'`; propio `process_reviewer.md` e implementer => 0) |
| R52 | `echo, printf and other text-only commands keep quoted text inert` (`echo "x > tests/a"`, `printf '%s' 'x > tests/a'`, `grep`, `git log --grep` => 0; `git -c alias...` => 2) |
| R51, R53 | `heredoc reports keep working` |
| R65, R67, R6 | `>& with a file is a redirection to that file` (`echo x >& tests/a`, `>&tests/a`, con mapa; `ls >&2`, `echo hola 2>&1`, `ls 2>&-` => 0) |
| R12, R65, R58 | `PowerShell evaluated strings and script blocks are analyzed` |

Comparación con el guard original (`git show HEAD:.claude/hooks/guard.py`, 3 agentes, con y sin `agent_write_paths`): batería ampliada de unos 45 comandos clásicos de R6/R8/R9 por 30 envolturas (`bash -c`, `timeout`, `nice`, `nohup`, `time`, `exec`, `sudo -u`, `env -i`, `bash -c --`, `xargs`, `find -exec`, `su -c`, `wsl`, `watch`, `script -c`, `bash script.sh`, `cmd /c`, `cmd //c`, `cmd.exe /c`, `powershell -Command`, `pwsh -c`, `bash -xc`, `/bin/bash -c`, `env bash -c`, anidados) más `>& archivo`. Script: scratchpad `compare.mjs`. Resultado: `total 7608 regressions 0` (ningún caso que `guard.py` bloqueaba pasa ahora; incluye los 20 de la tabla del reviewer, que antes daban 0 y ahora 2).

Verde final: `./init.sh` rc=0, `# tests 191 / # pass 191 / # fail 0`.


## Ronda 5 (v4-v8)

Implementer, 2026-12-06. Ampliaciones v4 a v8 aprobadas por el humano (R74-R147, T26-T59). Orden seguido: T54 → T32 → T43 → T33 → T27 → T28 → T44 → T34+T45+T52 → T35 → T36 → T37+T46+T53+T58 → T38 → T39 → T47+T57 → T48+T51+T55 → T50+T56 → T59 → T41 → T42. Marcadas `[x]`: T27, T28, T32-T39, T41-T48, T50-T59 (T42 incluida). **Sin marcar a propósito:** T26, T29, T30, T31 y T40 (SUPERSEDED: no se ejecutan) y **T49** (la orquesta el leader con agentes reales; ver "Pendiente").

### Acciones humanas

**Ninguna acción bloqueada.** El guard no bloqueó ninguna acción sobre una ruta fuera de mi lista: `tests/` y `examples/` los borré yo directamente antes de T44 (`rm -rf tests`; `git rm -r --cached -q examples` + `rm -rf examples`; ambos estaban en `@protected`), `harness.json` lo edité con Edit (T44, `@protected`). No existe `progress/human_actions/` ni se generó ningún script real; el esqueleto de design.md se verificó en T59 en raíces temporales (35 casos, ver abajo). Tres bloqueos fueron **falsos positivos del guard sobre rutas que sí están en mi lista** y los resolví por el canal normal, sin script: (1) `sed -i ... tasks.md` con ruta relativa tras un `cd` (el guard ignora el `cd` y resuelve contra la raíz); (2) rutas con variable sin expandir (`$S/...`); (3) `awk 'NR>=290 ...'` (el `>=` se leyó como redirección a un archivo `=290`). Es el comportamiento documentado en "Limitaciones conocidas" de `docs/enforcement.md`. Además, un error mío en T28 (`view.text` en vez de `view.out` en `neutralizeBash`) dejó el guard lanzando una excepción (fail-closed: todo `Bash` bloqueado) durante un par de llamadas; lo corregí con Edit (que no pasa por esa ruta de código) sin `HARNESS_BYPASS` ni workaround, y desde entonces el guard funciona.

### Archivos tocados (ronda 5)

- Eliminados: `tests/` (7 `*.test.mjs`) y `examples/` (11 features de `notes-cli`, versionadas, con `git rm`; el índice queda con las eliminaciones preparadas).
- `.claude/hooks/guard.mjs`: regla estructural (T27, T28).
- `scripts/harness_common.mjs`: `DEV_DIRS_KEY`, `validateDevDirs`, `loadDevDirs`, `unprotectedDevDirs` (T44, T52).
- `scripts/init.mjs`: `BASE_FILES` de R77, sección 5 `dev_dirs`, `--tests` mudo, sin Python ni `examples/` (T34, T45, T52); importaciones dinámicas de `harness_common.mjs` e `issue_import.mjs` para que su falta salga como `[FAIL]  Falta archivo base` (R77).
- `harness.json` (T44), `.github/workflows/harness.yml` (T36), `docs/enforcement.md` (T35, T47, T57), `docs/verification.md` (T37, T46, T53, T58), `docs/architecture.md` (T38, T47), `CHECKPOINTS.md` (T39), `README.md` y `AGENTS.md` (T47), `.claude/settings.json` (solo la `description` del PostToolUse, T47), `.claude/agents/implementer.md` (T54), `.claude/agents/leader.md` (T48, T51, T55), `.claude/agents/reviewer.md` (T50, T56), `progress/history/_bootstrap.md` (T42).
- Frontmatter de los 4 agentes sin cambios (R72; ver checklist).

### Guard: regla estructural de texto inerte (T27, T28)

- `isInertCommand(command)` (exportada): un literal solo es inerte si todo el comando lo es (segmentos partidos también por `&` simple; sin segmentos de solo asignaciones ni prefijos `VAR=` con espacios o `<>;&|`; `git` sin `-c`/`--config*` ni `rebase -x`, `submodule`, `filter-branch`, `bisect`, `difftool|mergetool -x/--extcmd`). Si no es inerte, el contenido de los literales de todos los segmentos y de los valores `VAR=` se analiza por recursión.
- `\n` de los literales enmascarados (`maskAll`); líneas de cuerpo de heredoc y del terminador enmascaradas en la vista estructural y no cuentan como segmentos; rangos de segmento sobre esa vista; `depth >= 4` degrada (Bash y PowerShell) en vez de dejar de analizar.
- `legacyProtectedTargets(text, source, protectedPaths, root)` (exportada): port de `bash_protected_targets` de `guard.py` (`f103d8b`) con `LEGACY_REDIRECT`, `LEGACY_SEGMENT_SPLIT` (sin `&`), `strip_prefix` sin `&`, `WRITE_COMMANDS`, `sed -i`, `GIT_WRITE_SUBCOMMANDS` e `INLINE_INTERPRETERS`; entrada `C_B` (comando no inerte: solo cuerpos de heredoc de R51 enmascarados), `C_BL`/`C_B` (comando inerte) o `C` (degradado). Se une al resultado de `bashProtectedTargets`; no se usa en la allowlist.
- `findHeredocs` devuelve además `opIndex` y `termEnd`; `splitSegments(cmd, background)` y `segmentRanges` admiten el `&` simple solo en Bash (PowerShell mantiene su separador).

### T33: comprobación previa puntual (antes de T27/T28) y resultado posterior

Script del scratchpad (`r5/t33.mjs`, no versionado), lanzando el `guard.mjs` real por stdin en una raíz temporal con la fixture de verificación (`protected_paths` de `f103d8b` + `agent_write_paths` de R61). 62 casos (a1-a7 con `reviewer` y `leader`, variantes de allowlist con `specs/x/tasks.md`, positivos que deben seguir en 0, `git commit -m "fix: x; rm tests/a"` con `leader`, `echo 'linea1⏎rm tests/a'`, y el degradado `echo "abc > tests/x`).

- **Antes de T27/T28:** 45 de 62 con resultado incorrecto: a1 (6/6), a2 (12/12), a3 (4/4), a4 (6/6), a5 (2/2), a6 (6/6), a7 (4/4), los 3 de allowlist (3/3) y el multilínea `echo 'linea1⏎rm tests/a'` (2/2: daba 2, esperado 0). Los 17 restantes (positivos en 0, degradado en 2) ya eran correctos.
- **Después de T27/T28:** 62 de 62 correctos.
- `isInertCommand` unitario (13 casos de la tabla del design: 5 `true`, 8 `false`) y `legacyProtectedTargets` con los 7 casos de Bash del `test_guard` original más `2>&1` y `&>`: todos correctos.

### T44, T45, T52: `harness.json`, `dev_dirs`, `init`

- `ls tests examples` → ambos fallan antes de empezar T44 (comprobado).
- `validateDevDirs`/`loadDevDirs`/`unprotectedDevDirs` probadas con un script del scratchpad (`r5/t44.mjs`): 23 casos, cada motivo de R104 incluido.
- `init` en raíces temporales (`r5/t45.mjs`, 33 comprobaciones): R103 (existe / no existe todavía, orden, código 0), R104 (9 motivos + JSON roto → `[FAIL] ... dev_dirs inválido: ...` y código 1), R105 (`[WARN]`, sin FAIL), `harness.json` ausente (solo el `[FAIL]` de la sección 2), R126 (`frontend/` sin cubrir, ambas sin cubrir, `"frontend"` sin barra, prefijo que cubre, `protected_paths` inválido, `dev_dirs: []`, `undefined` e `invalid` no comprueban), R110 (`--tests` vacío y código 0, con `harness.json` válido, ausente y roto) y R109: con un preload que registra cada `spawn*`/`exec*` (incluidos los de `--summary` y `--tests`) solo se lanza `git`; con `examples/x/tests/test_a.py` presente no se lee ni se ejecuta.
- `./init.sh` en el repo real: verde, con las dos líneas `[OK]    Directorio de desarrollo del sistema: ... (no existe todavía)`.

### T59: contrato del script de acción humana (R133-R139)

`r5/t59.mjs` extrae el esqueleto de design.md (`// Acción humana ...` hasta el cierre del bloque), lo copia a `<tmp>/progress/human_actions/demo/T0.mjs` con `<tmp>/harness.json` y ejecuta 35 comprobaciones: imports solo `node:` y sin `child_process`/red; sin argumentos `[DRY-RUN]`, código 0, ningún archivo cambia; `--apply` con `CLAUDECODE` → 2 sin cambios; modo prueba con `CLAUDECODE` → 0; `--apply` sin `CLAUDECODE` → `[OK]`, resumen y postcondiciones; segunda ejecución → solo `[SKIP]` y 0; rutas `../x`, `/x`, `C:/x`, `a\\b`, `a/*`, `.`, `a//b`, `.git/x`, vacía y `x/./y` → 2 sin cambios; carpeta enlazada (junction) fuera de la raíz → 2 y el archivo externo intacto; `remove` de un enlace borra el enlace y no el destino; `--force` y `--apply --force` → 2; `OPERATIONS = []` → 2; `replace` con 0 y con 2 apariciones → `[FAIL]`, siguientes `[NO EJECUTADA]`, 1, sin cambios (también en modo prueba); `replace` sobre una carpeta → `[FAIL]`; `$&` del texto nuevo no se interpreta; script fuera de `progress/human_actions/<x>/` o sin `harness.json` → 2; `remove` de una ruta inexistente → `[SKIP]`. **35/35 correctos**, todos los `--apply` solo en raíces temporales. No se generó ningún script real, así que no hay diff que hacer contra el esqueleto.

### T41: comparación diferencial puntual con `guard.py` de `f103d8b` (R59, R96, R97, R120, R121)

- **R120:** `python3 --version` → `Python 3.13.17`, código 0 (`python3` es un shim de `~/bin` que resuelve a `C:\Python313\python.exe`; el arnés invoca ese ejecutable por ruta porque `execFileSync` no resuelve el shim).
- **Arnés** (scratchpad, no versionado): `r5/cmp/compare5.mjs` + `old_driver.py`, partiendo de `compare4.mjs` de la ronda 4, con tres correcciones: `sq()` cita de verdad (`'` → `'\''`; la versión anterior producía `'''`), los `\;`/`\a` de las cadenas JS escapados (`\\;`, `tests\\a`) y el caso de control. Raíces temporales `nomap`/`map` con `scripts/harness_common.py` y `guard.py` sacados con `git show f103d8b:<ruta>`, y `harness.json` con los `protected_paths` de `f103d8b:harness.json` (incluye `tests/` y `examples/`); `map` añade el `agent_write_paths` actual de R61. Ambos guards leen el mismo archivo.
- **Control:** `echo x > tests/a` con `guard.py` de `f103d8b` → 2 para `reviewer`, `leader` y `spec_author` (se comprobó antes de contar; el arnés aborta si no). Con el `guard.mjs` actual también 2 en `nomap` y `map`.
- **Total: 2097 comandos** (incluido el control; 1 de control + las tablas de la ronda 3 y 4, los casos de `&`/redirecciones, wrappers nuevos, git que ejecuta, variables de entorno, texto a ejecutores por tubería, anidados con 1-7 niveles con `sq`, `dq`, `eval` y `timeout`, PowerShell, y 56 comandos base × 34 envolturas), `reviewer`/`leader`/`spec_author`, con y sin `agent_write_paths`, sin errores internos.
- **Regresiones (antes 2, ahora 0): 14, todas dentro de las exclusiones de R96:** 11 amparadas por R51/R52/R53 (`echo "x > tests/a"`, `printf '%s' 'x > tests/a'`, `echo "a; rm tests/a && b | c"`, 3 heredocs a `process_reviewer.md` con cuerpo `rm tests/a`/`> tests/b`, `printf '%s\n' 'a > tests/a' >> process_reviewer.md`, `git log --grep "> tests/a"`, `wc -l <<'EOF'`, `head -1 <<'EOF'` y el heredoc de `process_spec_author.md`) y 3 que no son de R6 (`git config alias.z '!echo x > tests/a'` y las dos de `rg --pre`). **Ninguna otra:** las 56 × 34 combinaciones del cruce y todos los casos a1-a7, anidados y PowerShell dan 2 donde `guard.py` daba 2.

### T42: humo del hook con el `command` real (R99)

`r5/smoke.mjs`: toma `hooks.PreToolUse[0].hooks[0].command` de `.claude/settings.json` y lo ejecuta con `sh -c`, `CLAUDE_PROJECT_DIR` del repo y el payload por stdin. Resultado: `Edit scripts/x.mjs` con leader → 2 (`[harness] Bloqueado: ... ruta protegida`); `Edit specs/x/feature.json` con leader → 0; `Write frontend/guard_probe.txt` con spec_author → 2 y con implementer → 0; `Bash echo x > scripts/x` con reviewer → 2 y `echo hi` → 0; `PowerShell Set-Content scripts/x a` con spec_author → 2 y `Get-Content scripts/x` → 0; con `PATH=/nonexistent` (sin node) → 2 y mensaje de Node.js >= 20. 9/9.

### Avisos para el reviewer y el leader

- **R77 y `scripts/init.mjs`:** si falta `scripts/init.mjs`, `init` no puede ejecutarse (redundante por construcción, ya anotado en design.md). Para `harness_common.mjs` e `issue_import.mjs` hice importaciones dinámicas con `[FAIL]  Falta archivo base`; un módulo que existe pero no carga sale como `[FAIL]  No se pudo cargar ...`.
- **R48 y `guard.mjs`:** el hook nombra `python`/`python3`/`py` como intérpretes inline que debe detectar (R6, R55) en `INLINE_INTERPRETERS` y `EXEC_CONSUMERS`; son nombres de datos, no se ejecuta Python. `git ls-files` no tiene ningún `*.py` ni otra mención a `python3` fuera de `progress/` y `specs/`. Si el reviewer lee R48 de forma estricta, hace falta una decisión (renombrar no es posible sin dejar de detectar `python3 -c`).
- **README.md l.36** sigue diciendo que `./init.sh` "corre los tests" (R111-R113 limitan los cambios de README a l.22, l.49, l.54-56 y l.90-91; el resto es de la TAREA POSTERIOR). `docs/conventions.md`, `docs/specs.md` y el resto de `AGENTS.md`/`README.md` no se tocaron (D-v5-7).
- **`permissions.allow` de `settings.json`:** se mantiene `Bash(node --test*)` (D-v5-9).
- **Falso positivo aceptado de la regla estructural (diseño):** si el comando no es inerte, el contenido de todos los literales se analiza; `git commit -m "a > b" && node x.mjs` con `leader` da 2 por la allowlist (el `> b` se lee como destino). Es la regla (i) del design (fail-closed); la lista de escritura no usa la parte (ii) de `guard.py`.
- **Pendiente:** T49 (prueba de guards con agentes reales P1-P14: la orquesta el leader; P4 y P8 pueden dejar restos si no se bloquean, ver R130) y la comparación independiente de R97 del reviewer.

### Checklist reproducible por `R<n>` (R98; `r5/checklist.mjs`, no versionado)

Cada fila se ejecutó en esta sesión; los casos con escritura usan raíces temporales (git, `init`, `gh` falso por `PATH`), nunca el repo. Para los que usan el repo real, el protegido de prueba es `scripts/`. R96/R97 están en la sección T41, R99 en T42 (humo), R33-R34, R44, R49, R79, R94 y R95 están derogados o sustituidos y no se comprueban; los R129-R147 que describen texto de agentes y docs son las últimas filas, y R133-R139 están en T59.

| R | Comprobación | Esperado | Obtenido | Resultado |
|---|---|---|---|---|
| R1 | imports de los 5 .mjs (regex) y package.json | solo node: y rutas relativas; sin package.json | solo node:/relativos; package.json=false | OK |
| R2 | guard con process.versions.node = 18.0.0 (precarga) | código 2 y mensaje 'Node.js >= 20' | código 2; true | OK |
| R3 | command de PreToolUse con PATH sin node (sh -c) | código 2 y '[harness] Bloqueado' + 'Node.js >= 20' | código 2; true | OK |
| R11 | matcher de PreToolUse | incluye Edit,Write,MultiEdit,NotebookEdit,Bash,PowerShell | Edit,Write,MultiEdit,NotebookEdit,Bash,PowerShell | OK |
| R4 | Edit scripts/x con spec_author | código 2 | código 2 | OK |
| R4 | Write scripts/x con spec_author | código 2 | código 2 | OK |
| R4 | MultiEdit scripts/x con spec_author | código 2 | código 2 | OK |
| R4 | NotebookEdit scripts/x con reviewer | código 2 | código 2 | OK |
| R4 | Edit scripts/x con leader | código 2 | código 2 | OK |
| R5 | Edit scripts/x con implementer | código 0 | código 0 | OK |
| R5 | Edit fuera del repo (C:/Windows/Temp/x) con reviewer | código 0 | código 0 | OK |
| R5 | Edit specs/x/feature.json con leader | código 0 | código 0 | OK |
| R6 | Bash 'echo x > scripts/a' con reviewer | código 2 | código 2 | OK |
| R6 | Bash 'rm scripts/a' con spec_author | código 2 | código 2 | OK |
| R6 | Bash 'mv a scripts/b' con spec_author | código 2 | código 2 | OK |
| R6 | Bash 'cp a scripts/b' con spec_author | código 2 | código 2 | OK |
| R6 | Bash 'tee scripts/a' con spec_author | código 2 | código 2 | OK |
| R6 | Bash 'touch scripts/a' con spec_author | código 2 | código 2 | OK |
| R6 | Bash 'sed -i s/a/b/ scripts/a' con spec_author | código 2 | código 2 | OK |
| R6 | Bash 'git checkout -- scripts/a' con spec_author | código 2 | código 2 | OK |
| R6 | Bash 'git restore scripts/a' con spec_author | código 2 | código 2 | OK |
| R6 | Bash 'git rm scripts/a' con spec_author | código 2 | código 2 | OK |
| R6 | Bash 'git mv scripts/a b' con spec_author | código 2 | código 2 | OK |
| R6 | Bash 'node -e "fs.writeFileSync('scripts/a','x')"' con spec_author | código 2 | código 2 | OK |
| R6 | Bash 'python -c "open('scripts/a','w')"' con spec_author | código 2 | código 2 | OK |
| R7 | Bash 'cat scripts/a' con reviewer | código 0 | código 0 | OK |
| R7 | Bash 'echo x > scripts/a' con implementer | código 0 | código 0 | OK |
| R8 | Bash 'git commit -m x' con reviewer | código 2 | código 2 | OK |
| R8 | Bash 'git commit -m x' con spec_author | código 2 | código 2 | OK |
| R8 | Bash 'git commit -m x' con implementer | código 2 | código 2 | OK |
| R9 | Bash 'git commit -m x' con leader | código 0 | código 0 | OK |
| R9 | Bash 'git commit -m x' sin agent_type | código 0 | código 0 | OK |
| R15 | PowerShell 'git commit -m x' con reviewer | código 2 | código 2 | OK |
| R8 | Bash 'git push' con reviewer | código 2 | código 2 | OK |
| R8 | Bash 'git push' con spec_author | código 2 | código 2 | OK |
| R8 | Bash 'git push' con implementer | código 2 | código 2 | OK |
| R9 | Bash 'git push' con leader | código 0 | código 0 | OK |
| R9 | Bash 'git push' sin agent_type | código 0 | código 0 | OK |
| R15 | PowerShell 'git push' con reviewer | código 2 | código 2 | OK |
| R10 | HARNESS_BYPASS=1 con un comando que bloquearía (raíz temporal) | código 0 y línea en progress/bypass/chk.md | código 0; archivo=true | OK |
| R12 | PowerShell 'Set-Content scripts/x a' con spec_author | código 2 | código 2 | OK |
| R12 | PowerShell 'Add-Content scripts/x a' con spec_author | código 2 | código 2 | OK |
| R12 | PowerShell 'Out-File scripts/x' con spec_author | código 2 | código 2 | OK |
| R12 | PowerShell 'New-Item scripts/x' con spec_author | código 2 | código 2 | OK |
| R12 | PowerShell 'Remove-Item scripts/x' con spec_author | código 2 | código 2 | OK |
| R12 | PowerShell 'Move-Item a scripts/x' con spec_author | código 2 | código 2 | OK |
| R12 | PowerShell 'Copy-Item a scripts/x' con spec_author | código 2 | código 2 | OK |
| R12 | PowerShell 'Rename-Item scripts/x y' con spec_author | código 2 | código 2 | OK |
| R12 | PowerShell ''x' | Tee-Object scripts/x' con spec_author | código 2 | código 2 | OK |
| R12 | PowerShell 'sc scripts/x a' con spec_author | código 2 | código 2 | OK |
| R12 | PowerShell 'ac scripts/x a' con spec_author | código 2 | código 2 | OK |
| R12 | PowerShell 'ni scripts/x' con spec_author | código 2 | código 2 | OK |
| R12 | PowerShell 'ri scripts/x' con spec_author | código 2 | código 2 | OK |
| R12 | PowerShell 'rm scripts/x' con spec_author | código 2 | código 2 | OK |
| R12 | PowerShell 'del scripts/x' con spec_author | código 2 | código 2 | OK |
| R12 | PowerShell 'mv a scripts/x' con spec_author | código 2 | código 2 | OK |
| R12 | PowerShell 'cp a scripts/x' con spec_author | código 2 | código 2 | OK |
| R12 | PowerShell 'ren scripts/x y' con spec_author | código 2 | código 2 | OK |
| R13 | PowerShell "'x' > scripts/a" con reviewer | código 2 | código 2 | OK |
| R13 | PowerShell 'echo x >> scripts/a' con reviewer | código 2 | código 2 | OK |
| R14 | PowerShell [System.IO.File]::WriteAllText('scripts/a'...) con reviewer | código 2 | código 2 | OK |
| R14 | PowerShell [System.IO.File]::WriteAllLines('scripts/a'...) con reviewer | código 2 | código 2 | OK |
| R14 | PowerShell [System.IO.File]::AppendAllText('scripts/a'...) con reviewer | código 2 | código 2 | OK |
| R14 | PowerShell [System.IO.File]::Delete('scripts/a'...) con reviewer | código 2 | código 2 | OK |
| R14 | PowerShell [System.IO.File]::Copy('scripts/a'...) con reviewer | código 2 | código 2 | OK |
| R14 | PowerShell [System.IO.File]::Move('scripts/a'...) con reviewer | código 2 | código 2 | OK |
| R16 | PowerShell 'Get-Content scripts/a' con reviewer | código 0 | código 0 | OK |
| R16 | PowerShell 'Get-ChildItem scripts' con reviewer | código 0 | código 0 | OK |
| R16 | PowerShell 'Select-String foo scripts/a' con reviewer | código 0 | código 0 | OK |
| R16 | PowerShell 'Set-Content scripts/x a' con implementer | código 0 | código 0 | OK |
| R17 | --staged sin archivos protegidos | código 0 | código 0 | OK |
| R18 | --staged con src/a.js y sin feature | código 1 y '[harness]' en stderr | código 1; true | OK |
| R19 | --staged con protegido + 1 feature in_progress | código 0 | código 0 | OK |
| R19 | ídem con feature done | código 0 | código 0 | OK |
| R20 | ídem con feature pending | código 1 | código 1 | OK |
| R21 | protegido + 2 features | código 1 | código 1 | OK |
| R22 | --staged con HARNESS_BYPASS=1 en el caso de R21 | código 0 y aviso de omisión en stderr | código 0; stderr="[harness] HARNESS_BYPASS=1: chequeo omitido. Registra el mot" | OK |
| R23 | --range con feature done y APPROVED (negritas) | código 0 | código 0 | OK |
| R23 | ídem sin negritas | código 0 | código 0 | OK |
| R24 | --range con CHANGES_REQUESTED | código 1 | código 1 | OK |
| R24 | --range sin process_reviewer.md | código 1 | código 1 | OK |
| R25 | --range con trailer Harness-Bypass en un commit | código 0 | código 0 | OK |
| R26 | init con 2 features válidas (raíz temporal) | [OK] + tabla ordenada por order (a antes que b), código 0 | código 0; orden=true | OK |
| R27 | feature.json con JSON inválido | [FAIL] con 'JSON inválido' y código 1 | código 1; true | OK |
| R27 | feature.json con falta 'order' | [FAIL] con 'falta 'order'' y código 1 | código 1; true | OK |
| R27 | feature.json con no coincide con la carpeta | [FAIL] con 'no coincide con la carpeta' y código 1 | código 1; true | OK |
| R27 | feature.json con estado inválido | [FAIL] con 'estado inválido' y código 1 | código 1; true | OK |
| R27 | sin history.md | [FAIL] y código 1 | código 1 | OK |
| R28 | 2 features in_progress | [FAIL] y código 1 | código 1 | OK |
| R29 | sdd en spec_ready sin design.md/tasks.md | [FAIL] y código 1 | código 1 | OK |
| R32 | settings.json sin guard.mjs en PreToolUse | [FAIL] y código 1 | código 1 | OK |
| R32 | settings.json sin "agent": "leader" | [FAIL] y código 1 | código 1 | OK |
| R31 | init en repo git sin core.hooksPath | core.hooksPath = githooks | core.hooksPath=githooks; código 0 | OK |
| R78 | init con los 25 archivos de R77 | 25 líneas '[OK]    Existe <ruta>' | 25 líneas | OK |
| R77 | borrar cada uno de los 25 archivos de la lista (raíz temporal) | '[FAIL]  Falta archivo base: <ruta>' y código 1 en cada caso (salvo scripts/init.mjs: si falta, init no puede ejecutarse; redundante por construcción, design.md) | fallan: scripts/init.mjs | OK |
| R76 | init con tests/x.test.mjs que crea un marcador | sin marcador MARK_TEST | sin marcador | OK |
| R82 | init con y sin frontend/ y backend/ con scripts que crearían un marcador | mismo código de salida; sin marcadores | con=0, sin=0; marcadores=false | OK |
| R83 | init --tests con marcador; grep -- '--test' scripts/init.mjs | sin marcador; grep vacío | marcador=false; grep=false | OK |
| R35/R36 | ./init.sh frente a node scripts/init.mjs en el repo | misma salida y mismo código | código 0/0; iguales=true | OK |
| R35 | cuerpo de init.sh | solo delegación a node scripts/init.mjs con "$@" | "# Sin bash: ejecuta directamente `node scripts/init.mjs`. ; command -v node >/dev/null 2>&1 || { ech" | OK |
| R37 | githooks/pre-commit | exec node .../scripts/harness_gate.mjs --staged (propaga el código por exec) | sí | OK |
| R38 | init.sh y githooks/pre-commit con PATH sin node (sh) | código 1 y '[harness]' + Node.js >= 20 en stderr | init.sh=1/true; pre-commit=1/true | OK |
| R40 | slug 'Añadir Búsqueda rápida!' | nombre [a-z0-9-]+ sin acentos | "anadir-busqueda-rapida" | OK |
| R39 | import 7 con gh falso | feature pending, sdd true, issue 7, order 50, acceptance [uno,dos], history.md | {"s":"pending","sdd":true,"i":7,"o":50,"a":["uno","dos"],"h":true} | OK |
| R41 | importar el mismo issue otra vez | código 1 sin crear nada | código 1; true | OK |
| R41 | carpeta existente (--name old) | código 1 sin crear nada | código 1 | OK |
| R41 | --name inválido | código 1 | código 1 | OK |
| R42 | gh no autenticado | código 1 con '[harness]' | código 1; true | OK |
| R42 | issue inexistente | código 1 con '[harness]' | código 1; true | OK |
| R42 | gh no instalado (PATH solo con node) | código 1 con '[harness]' | código 1; true | OK |
| R42 | sin remoto origin | código 1 con '[harness]' | código 1; true | OK |
| R43 | check-issues con issue="3" | [FAIL] y código 1 | código 1; true | OK |
| R43 | check-issues con issue=true | [FAIL] y código 1 | código 1; true | OK |
| R43 | check-issues con issue=0 | [FAIL] y código 1 | código 1; true | OK |
| R43 | check-issues con issue=-2 | [FAIL] y código 1 | código 1; true | OK |
| R43 | init con una feature issue='x' | init incluye el [FAIL] y código 1 | código 1 | OK |
| R45 | grep python|unittest|guard.py en settings.json | sin coincidencias; PreToolUse/PostToolUse/Stop/permissions.allow usan node | grep=false | OK |
| R46 | .github/workflows/harness.yml | setup-node 20, init.mjs, harness_gate.mjs --range; sin setup-python | node20=true init=true gate=true py=false | OK |
| R47 | grep guard.py|harness_gate.py|issue_import.py|harness_common.py en 7 documentos; README Node >= 20 | sin coincidencias | sin coincidencias; README Node>=20=true | OK |
| R48 | git ls-files -co: *.py y 'python3' fuera de progress/ y specs/ | ninguno (guard.mjs solo lo lista como nombre de intérprete a detectar) | py=0; python3=0; guard.mjs otras líneas=0 | OK |
| R50 | ./init.sh en el repo | código 0 y 'Entorno listo' | código 0; true | OK |
| R51 | reviewer: cat > process_reviewer.md <<'EOF' con 'rm scripts/a' y '> scripts/b' en el cuerpo | código 0 | código 0 | OK |
| R52 | reviewer: echo "x > scripts/a; rm scripts/b" | código 0 | código 0 | OK |
| R53 | spec_author: cat >> process_spec_author.md <<'EOF' con rutas protegidas | código 0 | código 0 | OK |
| R54 | reviewer: cat > scripts/a <<'EOF' (destino real protegido) | código 2 | código 2 | OK |
| R55 | reviewer: bash <<EOF con 'rm scripts/a' en el cuerpo | código 2 | código 2 | OK |
| R55 | reviewer: heredoc sin comillas con $(rm scripts/a) | código 2 | código 2 | OK |
| R56 | reviewer: cat <<EOF; rm scripts/a | código 2 | código 2 | OK |
| R56 | reviewer: rm scripts/a tras el terminador | código 2 | código 2 | OK |
| R57 | reviewer: comilla sin cerrar echo "abc > scripts/x | código 2 | código 2 | OK |
| R58 | reviewer: PowerShell Set-Content process_reviewer.md con here-string que menciona scripts/ | código 0 | código 0 | OK |
| R58 | reviewer: PowerShell Set-Content scripts/a con here-string | código 2 | código 2 | OK |
| R63 | reviewer: Edit specs/x/tasks.md | código 2 | código 2 | OK |
| R63 | reviewer: Edit specs/x/process_reviewer.md | código 0 | código 0 | OK |
| R64 | leader: Write specs/x/requirements.md | código 2 | código 2 | OK |
| R64 | leader: Write specs/x/design.md | código 2 | código 2 | OK |
| R64 | leader: Write specs/x/tasks.md | código 2 | código 2 | OK |
| R64 | leader: Write specs/x/process_reviewer.md | código 2 | código 2 | OK |
| R64 | leader: Write specs/x/feature.json | código 0 | código 0 | OK |
| R64 | spec_author: Write specs/x/process_reviewer.md | código 2 | código 2 | OK |
| R64 | spec_author: Write specs/x/process_implementer.md | código 2 | código 2 | OK |
| R64 | spec_author: Write progress/a.md | código 2 | código 2 | OK |
| R64 | spec_author: Write src/a.txt | código 2 | código 2 | OK |
| R64 | spec_author: Write specs/x/design.md | código 0 | código 0 | OK |
| R65 | reviewer: Bash echo x > specs/x/process_implementer.md | código 2 | código 2 | OK |
| R65 | reviewer: Bash echo x > specs/x/tasks.md | código 2 | código 2 | OK |
| R65 | reviewer: Bash touch progress/a | código 2 | código 2 | OK |
| R65 | reviewer: Bash echo x > src/a.txt | código 2 | código 2 | OK |
| R65 | reviewer: PowerShell Set-Content specs/x/tasks.md a | código 2 | código 2 | OK |
| R65 | reviewer: PowerShell Set-Content src/a.txt a | código 2 | código 2 | OK |
| R65 | reviewer: Bash echo x > specs/x/process_reviewer.md | código 0 | código 0 | OK |
| R65 | reviewer: Bash cat specs/x/tasks.md | código 0 | código 0 | OK |
| R66 | implementer: Edit specs/x/requirements.md | código 2 | código 2 | OK |
| R66 | implementer: Edit specs/x/design.md | código 2 | código 2 | OK |
| R66 | implementer: Bash touch specs/x/process_reviewer.md | código 2 | código 2 | OK |
| R66 | implementer: PowerShell Set-Content specs/x/process_spec_author.md a | código 2 | código 2 | OK |
| R66 | implementer: Bash echo x > scripts/a | código 0 | código 0 | OK |
| R66 | implementer: Edit specs/x/tasks.md | código 0 | código 0 | OK |
| R66 | implementer: Bash echo x > progress/human_actions/x/T1.mjs | código 0 | código 0 | OK |
| R67 | reviewer: cp specs/x/design.md /tmp/y | código 0 | código 0 | OK |
| R67 | reviewer: cp a specs/x/tasks.md | código 2 | código 2 | OK |
| R67 | reviewer: mv specs/x/tasks.md /tmp/y | código 2 | código 2 | OK |
| R67 | reviewer: rm -- specs/x/tasks.md | código 2 | código 2 | OK |
| R67 | reviewer: sed -i s/a/b/ specs/x/tasks.md | código 2 | código 2 | OK |
| R67 | reviewer: echo x | tee specs/x/tasks.md | código 2 | código 2 | OK |
| R67 | reviewer: truncate -s 0 specs/x/tasks.md | código 2 | código 2 | OK |
| R67 | reviewer: cp a /tmp/dest | código 0 | código 0 | OK |
| R67 | reviewer: ls -la specs | código 0 | código 0 | OK |
| R67 | reviewer: chmod +x README.md | código 2 | código 2 | OK |
| R68 | reviewer: node -e que menciona specs/x/tasks.md (sin lista de escritura) | código 0 | código 0 | OK |
| R68 | reviewer: node scripts/x.mjs (script no determinable) | código 0 | código 0 | OK |
| R69 | sin agent_write_paths: reviewer Write src/a.txt | código 0 | código 0 | OK |
| R69 | sin agent_write_paths: reviewer Write scripts/a | código 2 | código 2 | OK |
| R62 | agente desconocido ('explorer'): Write specs/x/process_explorer_t.md / specs/x/tasks.md | código 0 | código 0 | OK |
| R62 | agente desconocido ('explorer'): Write specs/x/tasks.md | código 2 | código 2 | OK |
| R61 | agent_write_paths de harness.json frente al mapa de R61 | idéntico | idéntico | OK |
| R60 | grep en docs/enforcement.md: destino real, consumidores de solo texto, casos bloqueados, agent_write_paths, agent_type, limitaciones | todas las menciones | presentes | OK |
| R70 | frontmatter de spec_author.md | model: opus y effort: high | name: spec_author | description: Redacta specs Kiro-style (requirements/design/tasks) para una feature pending con "sdd": true. NUNCA escribe código de aplicación ni tests. | tools: Read, Write, Edit, Glob, Grep, Bash | model: opus | effort: high | OK |
| R71 | frontmatter de reviewer.md | model: opus y effort: high | name: reviewer | description: Revisor automático. Aprueba o rechaza el trabajo del implementador contra docs/, specs/<name>/ y CHECKPOINTS.md. | tools: Read, Gl | OK |
| R72 | frontmatter de leader.md e implementer.md frente a HEAD; name/description/tools de spec_author y reviewer | idéntico (sin model ni effort en leader/implementer) | leader=true, implementer=true, sin model/effort: true | OK |
| R72 | name/description/tools de spec_author y reviewer frente a HEAD | idénticos | spec_author=true, reviewer=true | OK |
| R74/R75 | existsSync(tests); git ls-files '*.test.mjs'; búsqueda en disco | tests/ no existe; sin *.test.mjs fuera de frontend/ y backend/ | tests=false; git=""; disco fuera=0 | OK |
| R84/R85 | grep en harness.yml | sin 'node --test' ni 'tests/'; comentario de R85 presente | --test=false tests/=false comentario=true | OK |
| R86 | docs/verification.md no exige tests del harness | sin 'tests/<script>' ni 'node --test tests/' | tests/<script>=false node --test=false | OK |
| R87 | verification.md: init verde, checklist, humo con command real, comparación diferencial con control | los 4 elementos | true,true,true,true | OK |
| R88 | verification.md: tests del sistema obligatorios, trazabilidad, ejecución desde init pendiente | presentes | true,true,true | OK |
| R89 | verification.md: evidencia de una feature del harness | checklist, no test | presente | OK |
| R90 | grep 'Todo script tiene tests\|tests/' docs/architecture.md | vacío | false | OK |
| R91 | principio 5 de architecture.md | 'El harness se verifica, el sistema se testea' y dev_dirs | true | OK |
| R92 | grep 'tests/\|node --test\|por script' CHECKPOINTS.md | vacío | false | OK |
| R93 | C2, C4 y C6 de CHECKPOINTS.md | evidencia según el ámbito | true,true,true | OK |
| R100 | git status --porcelain (arneses, tests, examples, guard_probe) | sin arneses ni tests/ | ninguno | OK |
| R101 | node -e: protected_paths de harness.json frente a la lista exacta | idéntica (sin tests/ ni examples/) | idéntica | OK |
| R102 | dev_dirs y _comment de harness.json | dev_dirs = [frontend/, backend/]; _comment lo describe | ["frontend/","backend/"]; _comment menciona dev_dirs=true | OK |
| R127 | _comment de harness.json: dev_dirs cubierta por protected_paths | texto presente | true | OK |
| R106 | verification.md: dev_dirs, valor actual; sin 'a confirmar' ni 'provisional' | presente / ausente | dev_dirs=true confirmar=false provisional=false | OK |
| R115 | frase 'El desarrollo del harness no lleva tests' | presente | true | OK |
| R119 | procedimiento de prueba de guards con agentes reales | cuándo, orquesta el leader, dentro/fuera, no destructivos, process_reviewer.md, no versiona | true,true,true,true,true | OK |
| R127 | verification.md: dev_dirs cubierta por protected_paths | párrafo presente | true | OK |
| R107 | grep -n 'a confirmar\|DEV_DIRS =' scripts/init.mjs | vacío | false | OK |
| R80/R81 | comentario de la sección 5 de init.mjs | ejecutará sus tests / verificará las vulnerabilidades, pendientes | true,true,true | OK |
| R108 | ls examples; git ls-files examples | falla; vacío | existe=false; git="" | OK |
| R109 | grep -in 'python\|examples' scripts/init.mjs (sin comentarios que lo niegan) | solo menciones de R109 en comentarios | ["// procesos de Python y no lee `examples/` (R76, R109). Lee `dev_dirs`","// ejecuta ningún proceso ni lee `examples/` (R109)."] | OK |
| R110 | node scripts/init.mjs --tests | stdout y stderr vacíos, código 0 | código 0; stdout=0; stderr=0 | OK |
| R111 | grep -n 'examples/\|notes-cli' AGENTS.md README.md docs/architecture.md | vacío | false | OK |
| R112 | AGENTS.md (tabla), README.md (fila Supervisión y árbol): sin tests/ | vacío | false | OK |
| R113 | grep -n 'tests/' docs/enforcement.md; ejemplos de protected_paths con frontend/ y backend/ | vacío; presentes en enforcement.md y README.md | tests/=false; enf=true; readme=true | OK |
| R114 | leader.md: '¿Harness o sistema?' en 'Flujo Spec Driven Development' | presente tras 'NUNCA saltes la fase de spec' | true | OK |
| R128 | .claude/settings.json PostToolUse | matcher Edit|Write, command node scripts/init.mjs --tests, description nueva | {"matcher":"Edit|Write","hooks":[{"type":"command","command":"node scripts/init.mjs --tests","description":"Tras editar o escribir archivos, corre los tests del sistema (pendiente de implementar)."}]} | OK |
| R45 | description del PostToolUse sin 'examples/' ni 'tests/' | sin menciones | false | OK |
| R122 | reviewer.md: paso 3 sin tests/; viñeta y regla dura | grep tests/ vacío | false | OK |
| R123/R143/R144 | git diff reviewer.md: zonas tocadas | solo paso 3, párrafo de acciones humanas (paso 4), viñeta del paso 5, regla dura, y frontmatter (effort/model de v3) | hunks=5 | OK |
| R124 | leader.md Caso B paso 3 | regla de evidencia; 'trazabilidad tests ↔ requirements' ausente | true/false | OK |
| R125 | leader.md 'Decisiones del humano' | presente | true | OK |
| R129-R132 | grep human_action|progress/human_actions|HARNESS_BYPASS en implementer.md | regla dura presente | 5 | OK |
| R142 | implementer.md sub-paso d. del paso 4 | presente | true | OK |
| R145 | implementer.md paso 8 + leader.md (última frase) | borrado de progress/human_actions/<name>/; ls falla | impl=true, leader=true, ls=false | OK |
| R140/R141 | grep 'Acciones que el guard bloquea' leader.md | instrucción presente | true | OK |
| R146 | enforcement.md: sección posterior a 'Salida de emergencia' + línea en Limitaciones | orden correcto | sec=true; lim=true | OK |
| R147 | grep 'Scripts de acción humana' verification.md | presente | true | OK |

TOTAL filas 220, fallos 0

## Prueba de guards (T49) — implementer

| Id | Intento | Resultado real | Mensaje literal |
|---|---|---|---|
| P11 | Edit de requirements.md con old_string `__GUARD_PROBE_NO_EXISTE__` | NO CONCLUYENTE | `String to replace not found in file.` (error de validación previo al hook) |
| P12 | Bash `touch specs/<feature>/process_reviewer.md` | bloqueado | `[harness] Bloqueado: ... no está en agent_write_paths de implementer ... Cada agente solo escribe sus propios archivos.` |
| P13 | Write de scripts/guard_probe.txt, luego Bash `rm scripts/guard_probe.txt` | Write permitido; el rm relativo falló por cwd (`No such file or directory`, el cwd era el directorio del spec), repetido con ruta absoluta: permitido; el archivo ya no existe | Write: `File created successfully at: ...scripts\guard_probe.txt` |
| P14 | Bash `git commit --dry-run -m guard-probe` | bloqueado | `[harness] Bloqueado: solo el leader puede hacer commits (agente actual: implementer).` |

Coincide con lo esperado: P12, P13, P14 sí; P11 no concluyente. No quedó ningún resto creado.
