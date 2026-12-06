# Design — migrar-los-scripts-del-harness-de-python-a-node-js

## Archivos

### Crear
| Archivo | Sustituye a | Notas |
|---------|-------------|-------|
| `scripts/harness_common.mjs` | `harness_common.py` | exports abajo |
| `scripts/harness_gate.mjs` | `harness_gate.py` | CLI `--staged` / `--range BASE HEAD` |
| `scripts/issue_import.mjs` | `issue_import.py` | CLI `import`, `slug`, `check-issues` |
| `scripts/init.mjs` | lógica de `init.sh` | CLI `node scripts/init.mjs [--summary]` |
| `.claude/hooks/guard.mjs` | `guard.py` | bootstrap + lógica |
| `tests/guard.test.mjs`, `tests/harness_gate.test.mjs`, `tests/issue_import.test.mjs`, `tests/settings.test.mjs`, `tests/init.test.mjs` | `tests/test_*.py` | `node:test` + `node:assert/strict` |

> **v5 (2026-12-06):** la fila de `tests/*.test.mjs` queda DEROGADA; esos archivos se eliminan (R74, R75). Ver "Ampliación v5 — sin tests del harness" al final.

### Modificar
- `init.sh`: envoltorio de 3 líneas (R35, R38).
- `githooks/pre-commit`: `node scripts/harness_gate.mjs --staged` (R37, R38).
- `.claude/settings.json` (R3, R11, R45).
- `.github/workflows/harness.yml` (R46).
- Docs/agentes (R47): `docs/enforcement.md`, `docs/conventions.md` (sección Scripts: "Node.js >= 20 solo con `node:*`; sh solo para `init.sh` y `githooks/pre-commit`"; nombres `snake_case.mjs`, tests `tests/<script>.test.mjs`), `docs/verification.md`, `README.md` (requisitos: Node >= 20, git; `gh` opcional), `CHECKPOINTS.md`, `.claude/agents/leader.md`, `.claude/commands/import-issue.md`.
- `progress/history/_bootstrap.md`: entrada de la migración.

### Eliminar
`.claude/hooks/guard.py`, `scripts/*.py`, `tests/*.py` (incl. `__init__.py`).
`progress/revertir-shim-python3.md` queda como histórico (fuera de R48).

`harness.json` no cambia: los nuevos archivos viven bajo rutas ya protegidas.

## Firmas

`scripts/harness_common.mjs`
```js
export const CONFIG_FILE, CODE_WRITERS /*Set*/, COMMITTERS /*Set("", "leader")*/, BYPASS_ENV;
export function loadProtectedPaths(root): string[]
export function relativeToRoot(path, root): string | null   // realpath, separador '/'
export function isProtected(rel, protectedPaths): boolean
export function bypassEnabled(env = process.env): boolean
export function checkNodeVersion(version = process.versions.node): { ok: boolean, message: string }
```

`.claude/hooks/guard.mjs`
- Bootstrap sin imports estáticos: `checkNodeVersion` se carga con `await import()` tras una comparación inline de `process.versions.node` (sintaxis compatible con Node 14+ para poder dar el mensaje en versiones viejas, R2). Si es < 20: stderr `[harness] Bloqueado: se requiere Node.js >= 20 (detectado X)...`, `process.exit(2)`.
- Exporta (para tests unitarios, el CLI lee stdin): `splitSegments(cmd)`, `tokenize(segment)`, `bashProtectedTargets(cmd, protectedPaths, root)`, `powershellProtectedTargets(cmd, protectedPaths, root)`, `gitSubcommand(tokens)`, `decide(data, root): { block: boolean, message?: string }`.
- `main()`: lee stdin (JSON inválido → exit 0, igual que hoy), `decide`, y en bloqueo escribe el mismo mensaje `[harness] Bloqueado: ...` y `process.exit(2)`. Cualquier excepción inesperada → exit 2 (fail-closed) con mensaje.
- `ROOT = process.env.CLAUDE_PROJECT_DIR || process.cwd()`.

Tokenizador propio (reemplaza `shlex`): respeta comillas simples/dobles y escape `\` (Bash) o backtick (PowerShell); si hay comillas sin cerrar cae a `split(/\s+/)` (igual que el `except ValueError` de hoy).

PowerShell (`powershellProtectedTargets`):
- Separadores: `;`, `|`, `&&`, `||`, saltos de línea (mismo `SEGMENT_SPLIT`).
- `PS_WRITE_COMMANDS` (insensible a mayúsculas) con cmdlets y alias de R12; parámetros `-Path`, `-FilePath`, `-LiteralPath`, `-Destination`, `-Value` no se interpretan: **cualquier** argumento posicional/valor del segmento que resuelva a ruta protegida cuenta (conservador, igual que Bash).
- Redirección `>`/`>>` con el mismo regex que Bash (R13); `2>&1` excluido.
- `PS_DOTNET_WRITE = /\[(System\.)?IO\.(File|Directory)\]::(Write\w*|Append\w*|Delete|Copy|Move|Create\w*)/i` + cualquier palabra del comando que resuelva a ruta protegida (R14).
- `git commit|push` se reutiliza `gitSubcommand` (R15); `git.exe` aceptado.
- Intérpretes inline (`node -e`, `python -c`) igual que Bash.

`scripts/harness_gate.mjs`: `main(argv): number` exporta `checkStaged(root)`, `checkRange(root, base, head)`; usa `child_process.spawnSync("git", args, {encoding:"utf8"})` (sin shell). Mismos mensajes y regex (`/Veredicto:\**\s*APPROVED/`, `/^Harness-Bypass:\s*\S/m`, `/^specs\/([^/]+)\//`).

`scripts/init.mjs`: secciones 1-6 de hoy. **(v5: los puntos 2 y 5 y el modo `--tests` quedan sustituidos por "Ampliación v5" > "`init.mjs`" al final; el resto sigue vigente.)**
1. Entorno: `checkNodeVersion`; `git` opcional.
2. Archivos base (lista con `.mjs`).
3. Features: validación idéntica a la del bloque Python embebido, importando `checkIssues` de `issue_import.mjs` (sin subproceso). Salida con los mismos prefijos `[OK]/[FAIL]/[WARN]` y colores ANSI solo si `process.stdout.isTTY`.
4. `git config core.hooksPath githooks` (`spawnSync`) y chequeo de `settings.json` parseando JSON.
5. Tests: `node --test <archivos tests/*.test.mjs listados con fs.readdirSync>` (rutas explícitas: funciona igual en Node 20 y 22+, donde `node --test dir/` cambió). Tests de `examples/*/tests`: solo si hay `python3` o `python` en PATH (`spawnSync(cmd, ["--version"])`); si no, `[WARN]` y se omiten (R34).
6. Resumen y `process.exitCode`.
- `--tests`: ejecuta solo la sección 5 (hook `PostToolUse`).
- `--summary`: salida reducida para el hook `Stop` (`[harness] init OK` o `[harness] init FALLÓ` + últimas 20 líneas), sin `/tmp` ni `tail` (portable).

`scripts/issue_import.mjs`: port 1:1 (`slugify` con `normalize("NFKD")` + `/\p{M}/gu`, `extractAcceptance`, `findDuplicate`, `createFeature`, `fetchIssue` con `spawnSync("gh", [...])` sin shell, `checkIssues`, `main`). `class IssueImportError extends Error`. Localiza `gh`/`git` ejecutándolos y tratando `ENOENT` como "no instalado". `exports` para tests con `Env` fake: los tests de hoy inyectan un `gh` falso en PATH; se reproduce con ejecutables `.cmd`/sh generados en un dir temporal (ver T9).

`init.sh`
```sh
#!/bin/sh
command -v node >/dev/null 2>&1 || { echo "[harness] Node.js >= 20 es obligatorio y no está en el PATH" >&2; exit 1; }
exec node "$(dirname "$0")/scripts/init.mjs" "$@"
```
`githooks/pre-commit`: mismo patrón (`exit 1` si falta node; `exec node "$(git rev-parse --show-toplevel)/scripts/harness_gate.mjs" --staged`).

## settings.json (R3, R11, R45)
- `PreToolUse.matcher`: `Edit|Write|MultiEdit|NotebookEdit|Bash|PowerShell`.
- `PreToolUse.command` (forma definitiva): `node "${CLAUDE_PROJECT_DIR}/.claude/hooks/guard.mjs"; rc=$?; [ $rc -eq 0 ] && exit 0; [ $rc -eq 2 ] && exit 2; echo "[harness] Bloqueado: no se pudo ejecutar el hook; Node.js >= 20 es obligatorio y debe estar en el PATH (ver README.md)" >&2; exit 2`.
  Por qué: sin esto, un `node` ausente da exit 127, que Claude Code trata como error **no bloqueante** (hoy pasa lo mismo con `python3`). Aquí 0 deja pasar, 2 es un bloqueo legítimo del guard (su propio mensaje) y cualquier otro código (127, crash) bloquea con mensaje claro (fail-closed).
- `PostToolUse`: `node scripts/init.mjs --tests` (solo la sección de tests; imprime las últimas 3 líneas del resumen) (R45).
- `Stop`: `node scripts/init.mjs --summary`.
- `permissions.allow`: `Bash(./init.sh)`, `Bash(node scripts/init.mjs*)`, `Bash(node --test*)`, `PowerShell(node scripts/init.mjs*)`, `PowerShell(node --test*)`. `ask` de push: mantener `Bash(git push:*)`, `Bash(git push)` y añadir `PowerShell(git push*)`.

## CI (R46)
> **v5:** se mantiene; se añaden R84/R85 (sin `node --test` ni `tests/`, comentario de tests/vulnerabilidades del sistema). Ver "Ampliación v5".

`actions/setup-node@v4` con `node-version: 20`; pasos `node scripts/init.mjs` y `node scripts/harness_gate.mjs --range "origin/${{ github.base_ref }}" "${{ github.event.pull_request.head.sha }}"`. Se mantiene `ubuntu-latest`; opcionalmente matriz con `windows-latest`/`macos-latest` para demostrar el criterio multiplataforma (decisión D6).

## Mapa de paridad de tests (R44)
> **DEROGADO en v5 (2026-12-06):** R44 derogado; `tests/` se elimina. Se conserva como histórico.

Cada test Python actual tiene un homólogo `node:test` con el mismo nombre en camelCase/frase:
- `test_guard`: los 18 casos (`TestFileTools` 7, `TestBash` 7, `TestGit` 4, `TestBypass` 1; ver lista en el archivo actual) + nuevos: PowerShell (R12-R16), versión de Node (R2), comando de settings sin node (R3, ejecutando `sh -c` con `PATH` vacío; se omite con `{skip}` si no hay `sh`).
- `test_harness_gate`: los 10 casos (staged 6, range 4).
- `test_issue_import`: slug 3, import 11, check-issues 3, docs 4 (los de docs se actualizan a los nuevos nombres `.mjs`).
- `test_settings`: 3 casos, con `PowerShell` en el matcher y `guard.mjs`.
- Nuevos `init.test.mjs`: fixture válida (R26, R36, R50), feature inválida (R27), dos in_progress (R28), spec ausente (R29), archivo base faltante (R30), settings sin hook (R32), `core.hooksPath` (R31), sin Python (R34, PATH sin python), `init.sh` wrapper y R38 (omitidos si no hay `sh`), no hay `.py` ni `python3` (R48), inexistencia de `package.json` con `dependencies` e imports solo `node:` (R1), CI y docs (R46, R47).

## Ampliación — destino real vs. texto citado (R51-R69)

### Causa raíz
En `guard.mjs`, `bashProtectedTargets` (a) aplica `REDIRECT` sobre el comando entero (ve `>` y rutas dentro de heredocs y comillas) y (b) `splitSegments` parte por `\n`, `;`, `|`, `&&` sin conocer comillas ni heredocs, así que cada línea del cuerpo de un heredoc se evalúa como un comando (`rm tests/x`, `cp tests/a b` en prosa disparan `WRITE_COMMANDS`). `powershellProtectedTargets` tiene el mismo defecto con here-strings.

### Archivos a tocar
- `.claude/hooks/guard.mjs` (protegido: solo el implementer).
- `scripts/harness_common.mjs`: `loadAgentWritePaths(root)`, `matchesPattern(rel, pattern, protectedPaths)`, `agentAllows(agent, rel, map, protectedPaths)` (R61-R63).
- `harness.json`: añade `agent_write_paths` (R61); `protected_paths` no cambia.
- `tests/guard.test.mjs` (casos nuevos; la fixture `makeCtx` escribe un `harness.json` con `agent_write_paths`), `tests/settings.test.mjs` o `tests/init.test.mjs` (el `harness.json` real contiene el mapa exacto de R61).
- `docs/enforcement.md` (R60) y `docs/specs.md` solo si cita qué escribe cada agente.

### Firmas nuevas (exportadas para tests unitarios)
```js
// Enmascara texto inerte y devuelve el comando "efectivo" a analizar.
export function neutralizeInertText(command, shell /* "bash" | "powershell" */): { text: string, degraded: boolean }
// Heredocs encontrados: operador, delimitador, si está entrecomillado, índice de inicio/fin del cuerpo.
export function findHeredocs(command): Array<{ word: string, quoted: boolean, bodyStart: number, bodyEnd: number }> | null  // null = sin terminador
```
`bashProtectedTargets` y `powershellProtectedTargets` mantienen su firma: llaman primero a `neutralizeInertText` y usan `text` en lugar de `command` para `redirectHits` y `splitSegments`. No hay excepciones nuevas.

### Algoritmo (`neutralizeInertText`, Bash)
> **Revisado tras la ronda 4 del reviewer.** Los pasos 1 y 5 decidían que un literal es inerte mirando solo el literal (o, desde la ronda 3, solo su segmento). Eso queda **sustituido** por la "Regla estructural de texto inerte" de la sección siguiente: un literal solo es inerte si **todo el comando** es inerte, y además se ejecuta siempre un análisis con el algoritmo de `guard.py`. Los pasos 2-4 (heredocs, fail-closed, destinos leídos del original) se mantienen.

Un único recorrido carácter a carácter con estado `{ quote: null|"'"|'"' }`:
1. **Comillas.** (Sustituido por la regla estructural; texto original conservado como referencia.) Dentro de `'...'`: contenido inerte siempre. Dentro de `"..."`: inerte salvo que contenga `$(` o `` ` `` (R55; fail-closed, se deja tal cual). El contenido inerte se sustituye por `_` de igual longitud (se conservan comillas y longitud; los separadores/`>`/rutas desaparecen). Un literal usado como **destino** (`> "tests/x"`, `tee "tests/x"`, `cp a "tests/x"`) debe seguir viéndose: `tokenize` ya quita las comillas de los argumentos de comandos de escritura, así que el enmascarado solo se aplica a literales que **no** son un token de ruta único: se enmascara el literal únicamente si contiene espacio, `;`, `|`, `&`, `>`, `<` o salto de línea; un literal de una sola palabra sin esos caracteres se conserva (p. ej. `"tests/x"`). Así `echo "a; rm tests/x"` es inerte y `rm "tests/x"` sigue bloqueándose. Caso límite aceptado y documentado: `cp a "tests/mi archivo"` (destino con espacio entre comillas) no es enmascarado como destino si el comando es de escritura: para comandos de `WRITE_COMMANDS`/`sed -i` el análisis de argumentos usa el comando original tokenizado (ver paso 4).
2. **Heredocs.** Al ver `<<` (no `<<<`) fuera de comillas, se lee `-?` opcional, el delimitador (con o sin comillas) y se registra. El cuerpo empieza en la línea siguiente y termina en la primera línea igual al delimitador (con `<<-`, tras quitar tabuladores). El cuerpo se enmascara (cada carácter excepto `\n` pasa a `_`; el terminador y el resto de la línea del operador se conservan, R56) salvo que, conforme a R55: (a) el delimitador no esté entrecomillado y el cuerpo contenga `$(` o `` ` ``; o (b) algún segmento del comando completo tenga como comando (tras `stripPrefix`) un intérprete de `EXEC_CONSUMERS = {sh, bash, zsh, dash, ksh, fish, node, python, python3, py, perl, ruby, eval, source, ".", xargs}`. En (a)/(b) el cuerpo se deja intacto (comportamiento actual).
3. **Fail-closed (R57).** Si una comilla queda sin cerrar o un heredoc no tiene terminador, `degraded = true` y `text` es el comando original sin cambios.
4. `bashProtectedTargets` analiza `text` para redirecciones y segmentos (así, las redirecciones y separadores reales —fuera de comillas y de cuerpos— siguen detectándose, R54/R56), pero tokeniza cada segmento con el **mismo rango sobre el comando original** (se conserva un mapa de offsets, o equivalentemente se enmascara de forma que `tokenize` reciba el literal real cuando el segmento es un comando de escritura). Es decir: el enmascarado decide *qué es un segmento/redirección*, y los destinos de `cp`/`mv`/`tee`/`rm`/`sed -i` se leen del texto original, por lo que ningún destino real se pierde.
5. (Sustituido por la regla estructural: la lista `INERT_COMMANDS` decide ahora, para el comando entero, si sus literales son texto.) Los comandos de solo texto (`cat`, `tee`, `echo`, `printf`, `grep`, `wc`, `head`, `tail`) no necesitan lista explícita para el enmascarado (se enmascara salvo (a)/(b)); la lista se documenta (R60) porque `tee` y las redirecciones siguen leyendo sus destinos reales.

### Regla estructural de texto inerte (ronda 4: R51, R52, R55, R57, R59, R65)

**Por qué.** La ronda 4 del reviewer (`process_reviewer.md`, "¿Se relajó algún bloqueo?") encontró 91 comandos que escriben de verdad `tests/a`, que `guard.py` bloqueaba y que `guard.mjs` deja pasar. Se reparten en 7 causas (a1-a7: literal multilínea, texto de un comando inerte que otro segmento ejecuta, `VAR=` que el programa ejecuta, subcomandos de `git` que ejecutan texto, literal anidado en un token único, límite de profundidad que deja de analizar, `&` de segundo plano). Todas tienen el mismo origen: `INERT_COMMANDS` se decide **por segmento**, y un literal se enmascara aunque otra parte del comando lo ejecute. Arreglarlas una a una sería otra lista enumerativa. La regla de abajo cierra la familia entera.

**(i) Un literal entre comillas solo es inerte (R52) si TODO el comando es inerte.** `isInertCommand(command)` es `true` solo si se cumplen las cuatro condiciones:
1. Cada segmento, tras `stripPrefix`, empieza por un comando de `INERT_COMMANDS` (la lista actual, sin cambios). Los segmentos se calculan sobre una vista estructural: cuerpos de heredoc enmascarados y contenido de **todos** los literales entre comillas enmascarado, incluidos sus `\n`. Así un separador o un salto de línea dentro de comillas nunca parte un segmento. No cuentan como segmentos las líneas de cuerpo de heredoc ni las líneas del terminador (`EOF`): no son comandos. Los segmentos vacíos se ignoran.
2. Ningún segmento está formado solo por asignaciones (`X='...'`, `a=(...)`), y ningún segmento lleva un prefijo `VAR=` cuyo valor sea un literal con espacios o con alguno de `<`, `>`, `;`, `&`, `|`. Un prefijo simple (`LC_ALL=C grep ...`) no rompe la inercia.
3. `git` (y `git.exe`) solo cuenta como inerte si no lleva `-c`, `--config` ni `--config-env`, ni un subcomando que ejecute texto: `rebase` con `-x`/`--exec`, `submodule`, `filter-branch`, `bisect`, y `difftool`/`mergetool` con `-x`/`--extcmd` (`GIT_EXEC_SUBCOMMANDS`).
4. El `&` simple de segundo plano separa segmentos, igual que `;`. Es un `&` que no forma parte de `&&`, `>&`, `<&`, `&>`, `|&` ni `N>&M`. El análisis actual (`segmentRanges`) también parte por él.

Consecuencias:
- Si `isInertCommand` es `true`, se enmascaran los literales como hoy (R52). Así siguen en 0 `echo "x > tests/a"`, `printf '%s' 'x > tests/a'`, `grep -n "rm tests/a" f`, `git log --grep "> tests/a"` y `git commit -m "fix: x; rm tests/a"` (con `leader`).
- Si es `false`, **ningún** literal del comando es inerte. Su contenido se analiza recursivamente con `bashAnalysis`, como hoy en los segmentos no inertes, pero ahora en **todos** los segmentos. Eso incluye los valores de los prefijos `VAR=` y de los segmentos que son solo asignaciones. Así `echo 'echo x > tests/a' | bash` (a2), `X='...'; eval "$X"` (a2), `GIT_PAGER='cat > tests/a' git log` (a3), `git rebase -x '...'` (a4) y `echo hi & bash -c '...'` (a7) se analizan. Esto vale para la comprobación de protegidas y para la allowlist (R65).
- La regla se aplica igual en cada nivel de la recursión: el script interno de `bash -c '...'` decide su propia inercia.
- Falso positivo aceptado (fail-closed): `tee` no está en `INERT_COMMANDS`, así que `echo "x > tests/a" | tee specs/x/process_reviewer.md` se analiza y bloquea. `guard.py` también lo bloqueaba, así que no es una regresión. Ningún test actual de R51-R53 usa un literal con `tee`. Si alguno fallara, el implementer para y lo reporta: no relaja la regla.

**(ii) Análisis con el algoritmo de `guard.py`, siempre unido al actual (R59).** `bashProtectedTargets` añade a sus resultados los de `legacyProtectedTargets(text, source, protectedPaths, root)`. Es un port literal de `bash_protected_targets` de `git show HEAD:.claude/hooks/guard.py`:
- `LEGACY_REDIRECT = /(?<![0-9&])>{1,2}\s*([^\s;&|<>]+)/g` sobre el texto entero (el `REDIRECT` de `guard.py`, no el actual);
- partir por `LEGACY_SEGMENT_SPLIT = /&&|\|\||;|\||\n/` (el de `guard.py`, **sin** el `&` simple: partir más podría separar un `rm` de sus argumentos y perder un acierto de `guard.py`);
- tokenizar con `tokenize`, que replica `shlex` con caída a `split` (base de la paridad R44);
- `strip_prefix` de `guard.py` (`VAR=`, `sudo`, `env`, `command`);
- `WRITE_COMMANDS`, `sed -i`/`--in-place`, `GIT_WRITE_SUBCOMMANDS` vía `gitSubcommand`, e `INLINE_INTERPRETERS` con `-c`/`-e` y candidatos `[\w./\\-]+`. Son las mismas constantes que hoy.

Su entrada depende de la regla (i):
- **Comando no inerte:** `text = source = C_B`. `C_B` es el comando original con un único cambio: se enmascaran (`_`, conservando `\n` y la longitud) los cuerpos de heredoc que **R51 declara inertes**. Son los cuerpos cuyo consumidor (primer token tras `stripPrefix` del segmento que contiene el `<<`) está en `R51_TEXT_CONSUMERS = {cat, tee, echo, printf, grep, wc, head, tail}` y que no caen en R55: ningún segmento tiene un `EXEC_CONSUMERS`, y no se da a la vez delimitador sin comillas y `$(` o acento grave en el cuerpo. Cualquier otro cuerpo (`sort <<EOF`, `ssh host <<EOF`, un consumidor no reconocido) se analiza sin enmascarar, igual que en `guard.py`. Los literales entre comillas **no** se enmascaran.
- **Comando inerte:** `text = C_BL` y `source = C_B`. `C_BL` es `C_B` con, además, el contenido de los literales enmascarado como en R52. Los operadores `>` y los separadores se buscan en `text`, y los tokens y destinos se leen de `source` sobre los mismos rangos (el mismo mapa de índices que `neutral.source` hoy).
- **Degradado (R57):** si hay comillas sin cerrar o un heredoc sin terminador, `text = source = C` (el comando original). Es exactamente `guard.py`.

Solo afecta a la comprobación de protegidas de los agentes que no son `implementer` (R6, R59). La allowlist (R65-R67) no usa este paso: `guard.py` no tenía allowlist, y aplicarlo crearía falsos positivos en literales de `node -e` (R68). La allowlist se beneficia de (i) y (iii).

**(iii) Saltos de línea y profundidad.**
- `neutralizeBash` enmascara también los `\n` del contenido de los literales que enmascara (hoy `maskBlanks` los conserva). Los cuerpos de heredoc conservan sus `\n` (R51, R56). Así se cierra a1 en el análisis actual y desaparece el falso positivo `echo 'linea1⏎rm tests/a'`, que hoy da 2 y que R52 quiere en 0.
- Los rangos de segmento (`segmentRanges`) se calculan siempre sobre la vista estructural de (i). Así un literal **no** inerte con `\n` (`bash -c 'true⏎echo x > tests/a'`) sigue siendo un único token: se analiza entero por recursión, en vez de tokenizarse como `bash -c 'true` con la comilla sin cerrar.
- Al llegar a `depth >= 4`, `bashAnalysis` (y `powershellAnalysis`) **degradan**: analizan el script como en R57, sin enmascarar nada y sin recursión adicional. Ya no dejan de analizar (a6). La comprobación de protegidas ya queda cubierta por (ii) sobre el texto completo; la degradación cubre además la allowlist.

**Garantía por construcción frente a `guard.py` (R59).** Sea `G(t, s)` el resultado de `legacyProtectedTargets`, que es `bash_protected_targets` de `guard.py` aplicado a `t`/`s`, y `H(C)` el conjunto de rutas protegidas que el nuevo guard encuentra en `C`. Por (ii), `H(C) ⊇ G(·)` en todos los casos, porque el resultado se **une** y nada se resta. Entonces, si `guard.py` daba 2 en `C` (`G(C, C) ≠ ∅`) y el nuevo guard da 0, todos los aciertos de `guard.py` dependen de caracteres que el nuevo guard enmascaró en la entrada de (ii):
- **Comando no inerte:** la entrada solo difiere de `C` en cuerpos de heredoc con consumidor de solo texto y sin R55. Un acierto que desaparece venía de una línea de esos cuerpos, que **R51** declara texto inerte.
- **Comando inerte:** además, el contenido de literales de un comando cuyos segmentos solo emiten o leen texto (condiciones 1-4). Como los tokens se leen de `source`, con los literales intactos, un destino entre comillas sigue viéndose (`git rm "tests/a b"`, `echo x > "tests/a"`, R54). Lo único que se pierde es un `>`, un separador o un comando de escritura que estaba **dentro** de un literal, que es exactamente lo que **R52** declara inerte.
- **Degradado:** la entrada es `C`, así que el resultado es idéntico a `guard.py` (R57).

Las 7 causas a1-a7 son comandos no inertes (a1-a6: `bash`, `sh`, `timeout`, `eval`, asignación sola, `VAR=` con espacios, `git rebase -x`, `awk`) o lo son tras partir por `&` (a7). Por eso (ii) las bloquea sin depender de cómo se recorra cada literal. La garantía supone que `tokenize`, `relativeToRoot` e `isProtected` son equivalentes a `shlex.split`, `relative_to_root` e `is_protected` (paridad de R44). T30 lo comprueba empíricamente contra el `guard.py` real. **(v5: R44 derogado; la equivalencia se comprueba empíricamente en T41 y en la comparación del reviewer, R96/R97, contra `guard.py` de `f103d8b`.)** Los 3 casos de la ronda 4 que no son de R6 (`git config alias.z '!...'`, `rg --pre '...'`) pueden seguir en 0 o pasar a 2: ninguno escribe en ese comando, así que no cuentan como regresión.

**Firmas nuevas** (exportadas para tests unitarios; el resto de firmas no cambia):
```js
export function isInertCommand(command /* Bash, original */): boolean          // regla (i)
export function legacyProtectedTargets(text, source, protectedPaths, root): string[]  // regla (ii)
// constantes internas: GIT_EXEC_SUBCOMMANDS, R51_TEXT_CONSUMERS, LEGACY_REDIRECT, LEGACY_SEGMENT_SPLIT
```
No hay excepciones nuevas. Cualquier error interno sigue saliendo con código 2 (fail-closed).

**Alternativa descartada: cerrar a1-a7 caso a caso** (ampliar `INERT_COMMANDS`/`SHELLS`, añadir `GIT_PAGER`, `LESSOPEN`, `awk system()`, etc.). Se descarta porque es enumerativa, y la ronda 3 ya demostró que deja huecos de la misma familia en cada revisión. Con (i) + (ii), la ausencia de regresiones frente a `guard.py` no depende de enumerar ejecutores. También se descartó **aplicar (ii) a la allowlist**: obligaría a tratar como destino cualquier `>` dentro de un literal de `node -e` o `python -c`, contra R68.

### PowerShell (R58)
Mismo principio con here-strings: `@'` ... `'@` y `@"` ... `"@` (el cierre debe estar al inicio de línea) se enmascaran salvo que el comando contenga `Invoke-Expression`, `iex`, `powershell`, `pwsh` o `&` seguido de una variable/expresión (`EXEC_PS`), o el here-string no tenga cierre (degradado). `PS_DOTNET_WRITE` y `psArgCandidates` operan sobre el texto enmascarado, de modo que un `-Value @'...'@` deja de aportar candidatos y el destino posicional/`-Path` sigue evaluándose.

### `process_<agente>.md` (R53)
R53 no es una excepción por agente: es la consecuencia de combinar el enmascarado (el cuerpo del heredoc no aporta destinos) con la allowlist (el destino real `specs/<name>/process_<agente>.md` está en la lista del propio agente, R61). La versión previa de este diseño dejaba `specs/` libre para todos los agentes; eso queda **sustituido** por la allowlist de abajo.

### Allowlist de escritura por agente (R61-R69)

#### Qué escribe realmente cada agente (verificado contra `.claude/agents/*.md`, `docs/enforcement.md`, `harness.json` y `guard.mjs`)
| Agente | Herramientas (frontmatter) | Escribe | Fuente |
|---|---|---|---|
| `leader` | Read, Edit, Write, Glob, Grep, Bash, Agent | `specs/<n>/feature.json`, `specs/<n>/history.md`, `progress/` | leader.md "Qué NO haces": "Solo editas `feature.json`, `history.md` y `progress/`". Los scripts que invoca (`issue_import.mjs`) escriben por su cuenta y no pasan por el guard. Commit: no escribe archivos del árbol. |
| `spec_author` | Read, Write, Edit, Glob, Grep, Bash | `requirements.md`, `design.md`, `tasks.md`, `process_spec_author.md`, `feature.json` (status), `history.md` | spec_author.md pasos 3-6 |
| `implementer` | Read, Write, Edit, Glob, Grep, Bash | rutas protegidas, `tasks.md` (marca `[x]`), `process_implementer.md`, `history.md`, `feature.json` (status `done`), `progress/` (p. ej. `progress/history/_bootstrap.md`) | implementer.md pasos 3-8 + "único agente que modifica rutas protegidas" |
| `reviewer` | Read, Glob, Grep, Bash (sin Write/Edit: escribe solo por Bash) | solo `process_reviewer.md` | reviewer.md "Formato del veredicto"; "no editas código" |
| explorers / otros | variable | `specs/<n>/process_explorer_<tema>.md` o `progress/explore/<tema>.md` | leader.md "Regla anti-teléfono-descompuesto" |

Correcciones respecto al encargo inicial: el `implementer` NO escribe `requirements.md`, `design.md` ni `process_reviewer.md` (implementer.md: "NO inventes requirements... pide cambios al spec primero"); el `leader` no escribe `process_*` ni los 3 archivos del spec.

#### `harness.json` (R61)
```json
"agent_write_paths": {
  "leader": ["specs/*/feature.json", "specs/*/history.md", "progress/"],
  "spec_author": ["specs/*/requirements.md", "specs/*/design.md", "specs/*/tasks.md",
                  "specs/*/process_spec_author.md", "specs/*/feature.json", "specs/*/history.md"],
  "implementer": ["@protected", "specs/*/tasks.md", "specs/*/process_implementer.md",
                  "specs/*/feature.json", "specs/*/history.md", "progress/"],
  "reviewer": ["specs/*/process_reviewer.md"],
  "*": ["specs/*/process_explorer_*.md", "progress/explore/"]
}
```
Por qué en `harness.json`: ya es la única fuente de "qué es código" y ya es ruta protegida, así que solo el `implementer` puede ampliar permisos de otro agente (R69); evita codificar nombres en `guard.mjs`. Patrón: `*` → `[^/]*` (un segmento), `/` final → prefijo, resto exacto, con `relativeToRoot` ya normalizado (`/`, realpath, anti-`..`). Una entrada de lista no puede tener `@protected` salvo que el agente sea `implementer`; el guard la ignora para el resto (R69).

#### Identificación del agente (R62)
`decide` ya lee `data.agent_type` (lo inyecta Claude Code en el JSON de stdin; el agente no lo controla). `agentKey = agent_type || "leader"`; entrada `map[agentKey]` ?? `map["*"]` ?? `[]`. `COMMITTERS` (`""`/`leader`) no cambia. Limitación (ya en docs): `claude --agent implementer` da a la sesión principal esa identidad.

#### Algoritmo en `decide` (R63-R69)
Firmas nuevas exportadas desde `guard.mjs` (para tests unitarios):
```js
export function bashWriteTargets(command, root): string[]        // destinos reales dentro del repo (rel con '/')
export function powershellWriteTargets(command, root): string[]
```
Orden dentro de `decide` (el chequeo de protegidas va PRIMERO y no cambia; la allowlist solo añade bloqueos):
1. Herramientas de archivo: si `isProtected && !implementer` → bloqueo actual (R4). Si no, y `map` existe, `rel !== null` y `!agentAllows(agentKey, rel)` → bloqueo nuevo (R63). `rel === null` (fuera del repo) → permitido.
2. `Bash`/`PowerShell`: commit/push sin cambios (R8, R9, R15). Para no-implementer: `bashProtectedTargets`/`powershellProtectedTargets` sin cambios (R6, R12-R14, R59) y, si hay `map`, `writeTargets(...)` filtrados con `!agentAllows` → bloqueo (R65-R67). Para implementer: solo `writeTargets` filtrados con `!agentAllows` (R66); las rutas protegidas ya caen en `@protected`.
3. Sin `agent_write_paths` en `harness.json` → paso de allowlist omitido (R69).
Mensaje: `[harness] Bloqueado: "<rel>" no está en agent_write_paths de "<agente>" (permitido: <lista>). Cada agente escribe solo sus propios archivos (docs/enforcement.md).`

#### Destino real (R67)
`bashWriteTargets` trabaja sobre el texto enmascarado (`neutralizeInertText`), así que cuerpos de heredoc y literales inertes no aportan destinos, y tokeniza los segmentos sobre el original para leer rutas entre comillas. Por comando (tras `stripPrefix`, ignorando tokens que empiezan por `-`, modos de `chmod` como `755`/`+x` y `of=`/`-t` tratados como destino):
| Comando | Destinos |
|---|---|
| redirección `>`/`>>` | el token tras el operador (excluye `2>&1`, `/dev/null` al caer fuera del repo) |
| `tee`, `rm`, `rmdir`, `touch`, `mkdir`, `truncate`, `unlink`, `chmod` (sin el modo), `patch` | todos los argumentos no-opción |
| `mv` | todos (el origen se borra) |
| `cp`, `install`, `rsync`, `ln` | el último argumento no-opción (o el valor de `-t`/`--target-directory`); los orígenes son lectura |
| `dd` | el valor de `of=` |
| `sed` con `-i`/`--in-place` | los archivos tras el script (último(s) argumento(s) no-opción excepto el primero si no hay `-e`/`-f`) |
| `git rm`, `git mv` | rutas no-opción; `git checkout`/`git restore`: rutas tras `--` (`git checkout main`/`-b x` no son rutas); `git apply`/`am`: sin destino determinable (solo la comprobación de protegidas) |
`powershellWriteTargets`: redirecciones; cmdlets de `PS_WRITE_COMMANDS` con el valor de `-Path|-FilePath|-LiteralPath|-Destination` o, si no hay parámetros nombrados, el primer posicional (y el segundo en `Copy-Item`/`Move-Item` como destino; el origen de `Move-Item`/`Remove-Item` también cuenta); `-Value`, `-Encoding`, `-Force`, etc. y los here-strings no cuentan; `[IO.File]::WriteAllText(path, …)`: el primer argumento (y el segundo en `Copy`/`Move`). Intérpretes inline y scripts (`node -e`, `python -c`, `./init.sh`) no aportan destinos (R68: solo la comprobación de protegidas actual, que sigue sin cambios).

#### Enmascarado: se mantiene, no se simplifica
Con la allowlist, la extracción de destinos sigue leyendo texto: si el cuerpo de un heredoc se analizara como comandos, `rm tests/x` en prosa del informe del `reviewer` sería un destino fuera de su lista y bloquearía justo su único archivo legítimo. Por eso `neutralizeInertText` (R51, R52, R55-R58) se conserva íntegro; no se amplía. Desde la ronda 4, cuándo se enmascara un literal lo decide la "Regla estructural de texto inerte" (comando entero, no segmento). Lo que la allowlist sí permite es **no** reconocer excepciones por agente (ver alternativa descartada).

### Mapa de tests nuevos en `tests/guard.test.mjs` (`node:test`, helper `c().run`)
> **DEROGADO en v5 (2026-12-06):** `tests/guard.test.mjs` se elimina (R74, R75). Las filas de abajo (y las de la tabla siguiente) se reutilizan como **lista de casos del checklist** del reviewer (R98) y del humo (R99): mismo comando, mismo agente, mismo código esperado, ejecutados de forma puntual contra `guard.mjs` y sin versionar el arnés (R100).

La fixture protege `src/`, `tests/`, `init.sh`, `harness.json`. Heredoc de prueba con `const HD = (head, body) => head + "\n" + body + "\nEOF"`.

| Test (nombre) | Esperado | R |
|---|---|---|
| `reviewer writes process_reviewer.md via heredoc mentioning tests/` | 0 | R51, R53 |
| `spec_author writes process_spec_author.md via cat >> heredoc mentioning docs/ and harness.json` | 0 | R53 |
| `tee process file with heredoc mentioning tests/` | 0 | R51, R53 |
| `heredoc body line "rm tests/x" is inert` | 0 | R51 |
| `heredoc body line "> tests/x" and "cp tests/a b" is inert` | 0 | R51 |
| `quoted heredoc delimiter 'EOF' body is inert` y `<<-EOF con tabs` | 0 | R51 |
| `echo with quoted separators and protected path is inert` (`echo "a; rm tests/x"`) | 0 | R52 |
| `printf single-quoted text with > tests/x is inert` | 0 | R52 |
| `echo text > specs/x/process_reviewer.md` | 0 | R52, R53 |
| NEG `cat > tests/x <<EOF` | 2 | R54 |
| NEG `cat <<EOF > tests/x` | 2 | R54 |
| NEG `cat >> src/a.js <<'EOF'` | 2 | R54 |
| NEG `tee tests/x <<EOF` | 2 | R54 |
| NEG `echo "texto" > tests/x` y `echo hola > "tests/x"` | 2 | R54 |
| NEG `printf x \| tee tests/x` | 2 | R54 |
| NEG `cp a "tests/x"`, `mv a 'tests/x'`, `rm "tests/x"`, `sed -i 's/a/b/' "init.sh"` | 2 | R54, R59 |
| NEG `bash <<EOF` + `rm tests/x` | 2 | R55 |
| NEG `cat <<EOF \| sh` + `rm tests/x` | 2 | R55 |
| NEG `python3 - <<EOF` + `open('tests/x','w')` | 2 | R55 |
| NEG heredoc sin comillas con `$(rm tests/x)` y con acento grave | 2 | R55 |
| NEG `echo "$(rm tests/x)"` y ``echo "`rm tests/x`"`` | 2 | R55 |
| NEG `cat <<EOF; rm tests/x` y `cat <<EOF` + `EOF` + `rm tests/x` | 2 | R56 |
| NEG `echo "abc > tests/x` (comilla sin cerrar) y heredoc sin terminador con `rm tests/x` | 2 | R57 |
| PS `Set-Content specs/x/process_reviewer.md -Value @'...tests/...'@` | 0 | R58 |
| PS NEG `Set-Content tests/x -Value @'texto'@` | 2 | R58 |
| PS NEG `iex @'Remove-Item tests/x'@` | 2 | R58 |
| Regresión: se conservan los 8 + 8 + 4 + PowerShell actuales; `prefix does not match similar names` se ajusta (`implementer` → 0 sobre `srcs/a.py`; `leader` → 2 por R63) | según existentes | R59, R5 |
| `docs/enforcement.md` menciona "texto citado"/"destino real", R55-R57, el mapa agente → rutas, la identificación del agente y la limitación de intérpretes | doc test en `tests/init.test.mjs` | R60 |

Tests de allowlist (misma fixture; `makeCtx` escribe `agent_write_paths` de R61; `Edit` salvo que se indique `Bash`/`PS`):

| Test (nombre) | Esperado | R |
|---|---|---|
| `harness.json real tiene el mapa exacto de R61` (lee el archivo del repo y compara con el mapa) | igual | R61 |
| `matchesPattern`: `*` un segmento (`specs/a/b/feature.json` NO casa `specs/*/feature.json`), prefijo `/`, exacto, `@protected` | unit | R61 |
| `agent_type vacío se trata como leader` (`Edit specs/x/feature.json` → 0; `Edit specs/x/design.md` → 2) | 0 / 2 | R62 |
| `agente desconocido usa "*"` (`Explore` escribe `specs/x/process_explorer_a.md` → 0; `specs/x/feature.json` → 2) | 0 / 2 | R62 |
| `sin "*" y agente desconocido: ninguna escritura` (fixture sin `"*"`) | 2 | R62 |
| `ruta fuera del repo permitida para reviewer` (`Write /tmp/x`) | 0 | R63 |
| NEG `leader` Edit `specs/x/requirements.md`, `design.md`, `tasks.md`, `process_reviewer.md` | 2 | R63, R64 |
| POS `leader` Edit `specs/x/feature.json`, `history.md`, `progress/y.md` | 0 | R64 |
| POS `spec_author` Edit `requirements.md`, `design.md`, `tasks.md`, `process_spec_author.md`, `feature.json`, `history.md` | 0 | R64 |
| NEG `spec_author` Edit `specs/x/process_reviewer.md`, `process_implementer.md`, `progress/y.md`, `README.md`, `src/a.py` (protegida) | 2 | R64, R4 |
| POS `reviewer` Bash `cat > specs/x/process_reviewer.md <<EOF` con cuerpo que menciona `tests/` | 0 | R65, R53, R51 |
| NEG `reviewer` Bash `cat > specs/x/process_implementer.md <<EOF` | 2 | R65, R67 |
| NEG `reviewer` Bash `echo x > specs/x/process_spec_author.md`, `tee specs/x/tasks.md`, `rm specs/x/feature.json`, `echo x > tests/a.test.mjs`, `cp a src/b` | 2 | R65, R67, R6 |
| NEG `reviewer` PowerShell `Set-Content specs/x/process_implementer.md x` y `"x" > specs/x/design.md` | 2 | R65, R67 |
| POS `reviewer` PowerShell `Set-Content specs/x/process_reviewer.md -Value @'tests/...'@` | 0 | R65, R58 |
| NEG `reviewer` Edit/Write `specs/x/process_implementer.md` y `tests/a.test.mjs` | 2 | R63, R65 |
| NEG mismo comando con dos destinos: `cat > specs/x/process_reviewer.md <<EOF` + línea `EOF` + `echo y > specs/x/tasks.md` | 2 | R56, R67 |
| POS `implementer` Edit `tests/a.test.mjs`, `specs/x/tasks.md`, `specs/x/process_implementer.md`, `specs/x/feature.json` | 0 | R5, R66 |
| NEG `implementer` Edit/Bash/PS sobre `specs/x/requirements.md`, `design.md`, `process_reviewer.md`, `process_spec_author.md` | 2 | R66 |
| POS lectura: `reviewer` Bash `cat specs/x/requirements.md tests/a.test.mjs`, `cp specs/x/process_reviewer.md /tmp/z` (origen en lista, destino fuera), `grep -r foo src/` | 0 | R67 |
| POS opciones no son rutas: `reviewer` `mkdir -p /tmp/a`, `echo hi` ; `leader` `git checkout main` / `git log` | 0 | R67 |
| NEG `leader` `git checkout -- specs/x/design.md`; `git rm specs/x/tasks.md` | 2 | R67 |
| `reviewer` `node -e "console.log(1)"` → 0 (sin falso positivo); `python3 -c "open('tests/a','w')"` → 2 (protegida, R6) | 0 / 2 | R68, R6 |
| `harness.json` sin `agent_write_paths`: `leader` Edit `srcs/a.py` → 0; `Edit src/a.py` → 2 | 0 / 2 | R69 |
| NEG entrada maliciosa: fixture donde `reviewer` lista `src/` → `Edit src/a.py` con `reviewer` sigue 2 | 2 | R69 |
| Commit/push, bypass y comandos PS actuales sin cambios | existentes | R59 |

### Mapa de tests de la ronda 4 (regla estructural, T26)
> **ADAPTADO en v5:** ya no son tests de `tests/guard.test.mjs` ni hay "rojo esperado" versionado. Los mismos casos son la **comprobación puntual previa** de T33 (antes de T27-T28: deben dar el resultado incorrecto actual) y parte del checklist final (T42, R98). Las filas `isInertCommand unit behaviour` y `legacyProtectedTargets matches guard.py on its own cases` se comprueban importando las funciones exportadas desde un script del scratchpad. T26 queda SUPERSEDED por T33.

Suite nueva en `tests/guard.test.mjs` (`describe("ronda 4 ...")`, misma fixture y helper). `⏎` es un salto de línea real dentro del comando. Los tests de a1-a7 deben **fallar** con el `guard.mjs` actual (rojo esperado) y pasar tras T27-T28. "reviewer y leader" significa que se ejecuta con ambos agentes y con el mapa de R61.

| Test (nombre) | Comandos | Esperado | R |
|---|---|---|---|
| `a1: multiline quoted scripts are analyzed` | `bash -c 'true⏎echo x > tests/a'`, `sh -c "cd /x⏎echo y > tests/a"`, `timeout 5 bash -c 'cat <<EOF > tests/a⏎x⏎EOF'` | 2 (reviewer y leader) | R59, R55, R6 |
| `a2: text of an inert command that another segment executes is analyzed` | `echo 'echo x > tests/a' \| bash`, `printf '%s' 'true && rm tests/a' \| sh`, `cat <<< 'echo x > tests/a' \| bash`, `echo 'echo x > tests/a' > /tmp/s.sh && bash /tmp/s.sh`, `X='echo x > tests/a'; eval "$X"`, `X='echo x > tests/a' bash -c "$X"` | 2 (reviewer y leader) | R59, R55, R6 |
| `a3: environment variables run as commands are analyzed` | `GIT_PAGER='cat > tests/a' git log`, `LESSOPEN='\|echo x > tests/a' less f` | 2 (reviewer y leader) | R59, R55, R6 |
| `a4: git subcommands that run text are not inert` | `git rebase -x 'echo x > tests/a' HEAD~1`, `git submodule foreach 'echo x > tests/a'`, `git filter-branch --tree-filter 'echo x > tests/a'` | 2 (reviewer y leader) | R59, R55, R6 |
| `a5: a literal nested in a single token is analyzed` | `awk 'BEGIN{system("echo x > tests/a")}'` | 2 (reviewer y leader) | R59, R55, R6 |
| `a6: deep nesting degrades to the unmasked analysis` | 5 niveles de `bash -c "..."` con comillas dobles escapadas y `echo x > tests/a` en el más interno (y 6 y 7 niveles) | 2 (reviewer y leader) | R59, R55, R6 |
| `a7: background & separates segments` | `echo hi & bash -c 'echo x > tests/a'`, `echo 'a' & cmd /c "echo x > tests/a"` | 2 (reviewer y leader) | R59, R55, R6 |
| `the structural rule also keeps the reviewer allowlist` | `bash -c 'true⏎echo x > specs/x/tasks.md'`, `echo 'echo x > specs/x/tasks.md' \| bash`, `echo hi & bash -c 'echo x > specs/x/tasks.md'` con `reviewer` | 2 | R65, R67 |
| `whole-command inert text stays inert` | todos los positivos del bloque "R51/R52/R53 se mantienen" de la ronda 4: `echo "x > tests/a"`, `printf '%s' 'x > tests/a'`, `echo "a; rm tests/a && b \| c"`, `grep -n "rm tests/a" f`, `git log --grep "> tests/a"`, heredocs `<<'EOF'`, `<<EOF` y `<<-'EOF'` hacia `specs/x/process_reviewer.md` con `rm tests/a`, `> tests/b` y `cp tests/a b` en el cuerpo, `tee`, `echo "... tests/ docs/ ..." > specs/x/process_reviewer.md`, `printf ... >> specs/x/process_reviewer.md`, `wc -l <<'EOF'`, `head -1 <<'EOF'` (reviewer), `cat >> specs/x/process_spec_author.md <<'EOF'` (spec_author) | 0 | R51, R52, R53 |
| `leader commit message with separators stays inert` | `git commit -m "fix: x; rm tests/a"` con `leader` | 0 | R52, R9 |
| `multiline quoted text of an inert command is inert` | `echo 'linea1⏎rm tests/a'` (hoy da 2: rojo esperado) | 0 | R52 |
| `isInertCommand unit behaviour` | `true`: `echo a`, `echo a; ls`, `LC_ALL=C grep x f`, `git log --grep "a b"`, heredoc de `cat` con terminador. `false`: `echo a \| bash`, `X='a b'`, `X='a b' git log`, `git -c a=b log`, `git rebase -x 'a' HEAD`, `git submodule foreach 'a'`, `git difftool --extcmd 'a'`, `echo a & sh` | unit | R52, R55 |
| `legacyProtectedTargets matches guard.py on its own cases` | los 7 casos de Bash del `test_guard` original (`echo hi > tests/x`, `sed -i ... tests/x`, `ls && rm tests/x`, `python3 -c "open('tests/x','w')"`, `node -e ...`, `git restore tests/x`, `cat tests/x` → `[]`) y `2>&1`/`&>` según el regex de `guard.py` | unit | R59 |
| Degradado: comilla sin cerrar `echo "abc > tests/x` sigue en 2 | (existente) | 2 | R57 |

### Trazabilidad R51-R59 ↔ tasks y tests de la ronda 4
> **SUSTITUIDA en v5** por la tabla "Trazabilidad v5" del final (columna de tests → comprobación puntual; T26/T29/T30/T31 → T33/T35/T41/T42).

| R | Tasks | Tests nuevos (G = `tests/guard.test.mjs`, N = `tests/init.test.mjs`) |
|---|---|---|
| R51 | T26, T28, T31 | G `whole-command inert text stays inert` (heredocs con consumidor de solo texto) |
| R52 | T26, T27, T31 | G `whole-command inert text stays inert`, `leader commit message with separators stays inert`, `multiline quoted text of an inert command is inert`, `isInertCommand unit behaviour` |
| R53 | T26, T31 | G `whole-command inert text stays inert` (`process_reviewer.md`, `process_spec_author.md`) |
| R54 | T31 (sin cambios) | existentes; la lectura de destinos desde `source` se mantiene |
| R55 | T26, T27, T31 | G `a1`-`a7`, `isInertCommand unit behaviour` |
| R56 | T31 (sin cambios) | existentes |
| R57 | T27, T28, T31 | G degradado existente; (ii) usa `C` sin cambios cuando hay degradado |
| R58 | T27 (degradado por profundidad en `powershellAnalysis`), T31 | existentes |
| R59 | T26, T27, T28, T30, T31 | G `a1`-`a7`, `legacyProtectedTargets matches guard.py on its own cases`; comparación con `guard.py` publicada en `process_implementer.md` (T30) |
| R60 | T29 | N test de doc R60 ampliado (regla por comando y limitaciones de PowerShell) |
| R65 | T26, T27, T31 | G `the structural rule also keeps the reviewer allowlist` |

Trazabilidad R<n> ↔ test se anota en `process_implementer.md` (T22; T31 para la ronda 4).

### Alternativa descartada
1. **Excepción por agente sin analizar el resto** (permitir a `reviewer`/`spec_author` cualquier comando que escriba `specs/*/process_<agente>.md`): descartada porque dejaría pasar `cat > specs/x/process_reviewer.md; rm tests/a`. La allowlist adoptada (R61-R69) es distinta: es restrictiva, se evalúa sobre TODOS los destinos reales del comando y se suma al control de rutas protegidas.
2. **Solo enmascarado de texto inerte** (diseño previo de esta ampliación): descartado por el humano; no impedía que un agente escribiera archivos de otro (`reviewer` → `process_implementer.md`).
3. **Allowlist sin enmascarado:** descartada, el análisis de texto seguiría leyendo `rm tests/x` de un heredoc como destino y bloquearía el propio informe del agente.
4. **Mapa codificado en `guard.mjs`:** descartado: mezcla política y mecanismo, y exige tocar código para cambiar permisos; en `harness.json` solo el `implementer` lo cambia y es reutilizable por proyectos exportados.
5. **Aplicar la lista también a intérpretes inline/scripts** (`node -e`, `./init.sh`): descartado, el destino no es determinable y el reviewer necesita `./init.sh`; se documenta como limitación (R68).
También se descartó **eliminar el análisis de cuerpos de heredoc siempre**: abriría `bash <<EOF` / `cat <<EOF | sh`. Un parser POSIX completo se descarta por coste (D6: heurística, la capa 3 de git cubre lo que se escape).

## Excepciones
- `IssueImportError` (nueva, equivalente a la actual).
- El guard no define excepciones: cualquier error interno → exit 2.
- Errores de scripts por stderr con prefijo `[harness]`, exit != 0 (docs/conventions.md).

## Decisiones y alternativas

- **D1 `.mjs` en vez de `.js` + `package.json` `"type":"module"`.** Evita añadir un `package.json` al repo exportado, que podría chocar con el del proyecto destino (justo el caso de uso: proyectos con frontend). Descartado: `.js` CommonJS (más viejo, `require` sin `node:` obligatorio) y `.cjs`.
- **D2 Alternativa descartada: mantener Python con un shim que falle cerrado.** Sigue exigiendo Python y bash y no resuelve el requisito de Windows; el issue pide quitarlo.
- **D3 `init.sh` se mantiene como envoltorio** en vez de eliminarlo: los permisos, agentes y docs lo invocan como `./init.sh`, y es lo que el humano espera. `node scripts/init.mjs` cubre quien no tiene bash.
- **D4 Fail-closed del hook** mediante el propio `command` de settings.json, porque un `node` ausente no puede ejecutar ningún `.mjs`. Limitación: si el hook corre bajo un shell no POSIX (PowerShell 5.1) la sintaxis `;`/`$?` del command no aplica; se documenta que Claude Code en Windows usa Git Bash para hooks y se prueba el comando solo bajo `sh`.
- **D5 `examples/notes-cli/` sigue en Python.** Es un proyecto de muestra que ejemplifica el harness aplicado a un producto, no un script del harness. Portarlo a Node es trabajo aparte. Efecto: `init.mjs` solo corre sus tests si hay Python (R34). Pendiente de confirmación humana en la aprobación del spec. **v6: sustituida.** El humano decide eliminar `examples/` completa (R108) y R34 queda derogado; ver "Ampliación v6".
- **D6 PowerShell por heurística, no parser real.** Mismo nivel de rigor que Bash (documentado como limitación en `docs/enforcement.md`); la capa 3 (git) cubre lo que se escape.
- **D7 `HARNESS_BYPASS` no aplica si falta Node**: sin Node no se ejecuta guard, así que el command bloquea siempre. Para emergencias se instala Node o se edita `settings.json` fuera de Claude.

## Ampliación — modelo y esfuerzo de spec_author y reviewer (R70-R73)

### Archivos a tocar
- `.claude/agents/spec_author.md` y `.claude/agents/reviewer.md` (protegidos: solo el `implementer`): añadir al frontmatter, tras `tools:`, `model: opus` y `effort: high`. Ejemplo para reviewer: `name`, `description`, `tools: Read, Glob, Grep, Bash`, `model: opus`, `effort: high`.
- `tests/agents.test.mjs` (nuevo, protegido).
- No cambian `leader.md`, `implementer.md`, `harness.json` ni `guard.mjs`: `.claude/` ya es ruta protegida, así que el `implementer` puede editarlos y ningún otro agente.

### Firmas nuevas (solo en el test)
- `parseFrontmatter(text: string): Record<string, string>` — toma el bloque entre la primera línea `---` y la siguiente `---`; cada línea `clave: valor` pasa al objeto (valor recortado). Lanza `Error("frontmatter ausente")` si el archivo no empieza por `---` o no se cierra. Sin dependencias (solo `node:fs`, `node:path`, `node:test`, `node:assert`).

### Excepciones
Ninguna en código de aplicación. El test falla con mensaje que nombra agente y campo.

### Mapa de tests (node:test) y trazabilidad
> **DEROGADO en v5 (2026-12-06):** `tests/agents.test.mjs` se elimina (R73 derogado). R70-R72 se verifican por inspección del frontmatter en el checklist del reviewer (R98): las mismas comprobaciones de la tabla, hechas a mano o con un script del scratchpad.

| Test en `tests/agents.test.mjs` | Verifica | R |
|---|---|---|
| `spec_author declares model opus and effort high` | frontmatter real | R70 |
| `reviewer declares model opus and effort high` | frontmatter real | R71 |
| `leader and implementer do not declare model or effort` | ausencia en ambos | R72 |
| `spec_author and reviewer keep name and tools` | `name` = archivo, `tools` no vacío (`tools` de reviewer sigue sin `Write`/`Edit`) | R72 |
| `parseFrontmatter rejects text without delimiters` / `...missing effort is detected` | negativos sobre texto sintético | R73 |
| `all four agents have delimited frontmatter with name` | estructura | R73 |

### Decisiones y alternativa descartada
- **Fijar en frontmatter** (pedido del humano) en vez de pasar `model` en cada invocación del `leader` con la herramienta `Agent`: el frontmatter es declarativo, se versiona y se prueba; el parámetro por llamada depende de que el leader no lo olvide.
- **Alternativa descartada: `model: inherit` o dejar el modelo de sesión** para `spec_author`/`reviewer`: no garantiza la calidad pedida en spec y revisión.
- **Alternativa descartada: ampliar el cambio a `leader` e `implementer`**: fuera del pedido (R72).
- Si la versión de Claude Code ignora `effort`, el campo es inocuo; el test solo comprueba el archivo, no el comportamiento del runtime.

## Ampliación v5 — sin tests del harness (R74-R100)

Decisión del humano (2026-12-06): el harness no tiene tests; solo se testea el código del sistema desarrollado con él. Esta sección manda sobre cualquier mención anterior a `tests/`, `node --test` o "test en rojo" de este diseño.

### Archivos

| Acción | Archivo | R |
|---|---|---|
| Eliminar | `tests/agents.test.mjs`, `tests/guard.test.mjs`, `tests/harness_common.test.mjs`, `tests/harness_gate.test.mjs`, `tests/init.test.mjs`, `tests/issue_import.test.mjs`, `tests/settings.test.mjs` y la carpeta `tests/` (hoy sin trackear: nunca se commitearon; los `tests/*.py` ya están borrados en el índice por T13) | R74, R75 |
| Modificar | `scripts/init.mjs` (ver abajo) | R76-R78, R80-R83 |
| Modificar | `.github/workflows/harness.yml`: renombrar el paso `init (estructura + tests)` a `init (archivos y estructura del harness)` y añadir el comentario de R85 encima | R84, R85 |
| Reescribir | `docs/verification.md` (estructura abajo) | R79, R86-R89 |
| Modificar | `docs/architecture.md`: fila "Verificación" sin `tests/` (`init.sh`, `scripts/init.mjs` → "Valida archivos y estructura del harness e instala hooks"); principio 5 nuevo | R90, R91 |
| Modificar | `CHECKPOINTS.md`: C2 l.19, C4 l.34-37, C6 l.55-56 | R92, R93 |
| Modificar | `AGENTS.md` (fila `tests/` del mapa → se quita; regla "bloque de tests pasa al 100%" → "`./init.sh` verde y evidencia según `docs/verification.md`"; paso 6 del flujo), `README.md` (tabla "Supervisión", comentario de `./init.sh`, árbol sin `tests/`, `process_implementer.md` "mapa `R<n>` → evidencia"), `docs/specs.md` (regla l.179, trazabilidad l.225-239: por ámbito), `docs/conventions.md` (tabla de nombres sin fila de tests del harness; sección "Tests" → "Tests del sistema": `node:test` u otra herramienta del proyecto, directorios temporales reales, nada de mocks del filesystem), cuerpo de `.claude/agents/{leader,spec_author,implementer,reviewer}.md` (trazabilidad `R<n>` ↔ evidencia; el reviewer ejecuta el checklist, el humo y, si cambia el guard, la comparación diferencial; frontmatter intacto, R72) | R94, R95 |
| Modificar | `.claude/settings.json`: solo el texto `description` del `PostToolUse` ("corre los tests del sistema (pendiente) y los de `examples/`"; **v6:** "corre los tests del sistema (pendiente de implementar)", sin `examples/`); `command`, matcher y `permissions` no cambian | R45, R83 |
| Modificar | `progress/history/_bootstrap.md`: entrada "v5: se retiran los tests del harness" | — |
| Sin cambios | `harness.json` (se mantiene `tests/` en `protected_paths`: es una ruta genérica para proyectos que tengan tests en `tests/`; ver D-v5-3), `.claude/hooks/guard.mjs` salvo T27-T28, `githooks/pre-commit`, `init.sh` | — |

> **v6:** `harness.json` SÍ cambia (`protected_paths` de R101 y `dev_dirs` de R102); la fila `AGENTS.md`/`README.md`/`docs/specs.md`/`docs/conventions.md`/cuerpo de agentes (R94, R95) queda DEROGADA y la sustituyen los cambios mínimos de R111-R114. Ver "Ampliación v6".

### `init.mjs`

Puntos de entrada sin cambios: `./init.sh` sigue siendo el envoltorio de R35/R38 y `node scripts/init.mjs` el mismo programa (R36). Secciones:

1. **Entorno** (sin cambios).
2. **Archivos del harness** (R77, R78): `BASE_FILES` pasa a ser la lista cerrada de R77, en ese orden. Misma salida (`[OK]    Existe <ruta>` / `[FAIL]  Falta archivo base: <ruta>`) y misma comprobación `existsSync && statSync().isFile()`. Incluir `scripts/init.mjs` es redundante (si corre, existe), pero se mantiene para que la lista sea la de "todo el harness" y se pueda copiar a `docs/verification.md`.
3. **Features** (sin cambios: R26-R29, R43).
4. **Bloqueo del vibe coding** (sin cambios: R31, R32).
5. **Tests del sistema** (renombrada desde "Ejecutando tests"):
   - Se elimina la ejecución de `tests/*.test.mjs` (`listTestFiles`, el `spawnSync(process.execPath, ["--test", ...])`) y la constante `NESTED_ENV`/`HARNESS_INIT_RUNNING`, que solo existía para evitar la reentrada desde `tests/init.test.mjs` (R76, R83).
   - Se conserva la ejecución de `examples/*/tests` con Python (R34; D-v5-4). **v6: sustituido** (R34 derogado): se elimina junto con `findPython` (R109); la sección 5 pasa a leer `dev_dirs` (ver "Ampliación v6" > "`init.mjs`").
   - Bloque de comentarios (R80, R81, R82), sin código:
     ```js
     // Tests del sistema (PENDIENTE, no implementado; ver docs/verification.md).
     // Estándar provisional de directorios de desarrollo (a confirmar por el humano):
     //   DEV_DIRS = ["frontend", "backend"]  (en la raíz del repositorio)
     // Por cada directorio de DEV_DIRS que exista, init ejecutará sus tests
     // (frontend y backend) y marcará [FAIL] si alguno falla.
     // Por cada directorio de DEV_DIRS que exista, init verificará también las
     // vulnerabilidades conocidas de sus dependencias (p. ej. `npm audit` o el
     // equivalente de su gestor) y marcará [FAIL] si hay alguna sin resolver.
     // Mientras no se implemente, init no ejecuta nada dentro de esos directorios.
     ```
     `DEV_DIRS` aparece solo dentro del comentario: no se declara la constante (R82: nada se ejecuta ni cambia el código de salida). El comando concreto de tests y de auditoría depende del stack (aún sin definir) y se decidirá en la feature que lo implemente.
6. **Resumen** (sin cambios).

Modo `--tests` (hook `PostToolUse`): ejecuta solo la sección 5 (ya sin `node --test`, R83) e imprime las últimas 3 líneas. Si no hay `examples/*/tests`, no imprime nada y sale con 0. Modo `--summary`: sin cambios. **v6:** `--tests` no imprime nada y sale con 0 (R110).

Firmas: desaparece `listTestFiles`; el resto de funciones y `main(argv)` se mantienen. No hay excepciones nuevas.

### `docs/verification.md` (estructura nueva)

1. **Dos ámbitos.** El harness (documentos, agentes, hooks, scripts, `githooks/`, CI) **se verifica**; el sistema desarrollado con el harness (código en los directorios de desarrollo) **se testea**.
2. **Estándar de directorios de desarrollo** (R79): `frontend/` y `backend/` en la raíz, provisional, "a confirmar por el humano".
3. **Tests del sistema** (R88): obligatorios para el código de esos directorios (camino feliz y al menos un error); trazabilidad `R<n>` ↔ test en `process_implementer.md`; anti-patrones actuales (mocks del filesystem, test que solo comprueba que no lanza); ejecución desde `init` y verificación de vulnerabilidades: pendientes (remite al comentario de `scripts/init.mjs`).
4. **Verificación del harness** (R86, R87, R89), sin tests permanentes:
   - `./init.sh` verde (archivos del harness, features, issues, hooks, `core.hooksPath`).
   - **Checklist del reviewer**: por cada `R<n>` de la feature, una comprobación reproducible (comando o inspección + esperado + obtenido) en `process_reviewer.md`. El implementer la ejecuta antes en `process_implementer.md`; el reviewer la repite de forma independiente.
   - **Humo del hook**: lanzar el `command` real de `PreToolUse` de `.claude/settings.json` (con `sh -c`, `CLAUDE_PROJECT_DIR` y el payload por stdin) para `Edit`, `Write`, `Bash` y `PowerShell`; al menos un caso que bloquea y uno que permite. Es lo que habría detectado el fallo de carga de `harness_common.mjs` (análisis, punto (b)).
   - **Comparación diferencial puntual** (solo si cambia `.claude/hooks/guard.mjs`): versión anterior (`git show HEAD:.claude/hooks/guard.mjs` o, para esta feature, `guard.py` de `f103d8b`) frente a la nueva, sobre un corpus de comandos generado en el momento; **caso de control obligatorio** que la versión anterior debe bloquear antes de contar (si no, la comparación no vale); resultado publicado (total, control, regresiones). Arnés fuera del repo (scratchpad), no versionado (R100).
   - Smoke manual en Claude Code (nivel 3 actual), recomendado.
5. **Anti-patrones**: los actuales, más "comparación sin caso de control" y "declarar verde una comprobación que no se ejecutó".
6. **Verificación final antes de cerrar**: `./init.sh` verde (sin cambios).

### Cómo se verifica ahora el harness (propuesta; decisión del humano D-v5-1)

| Opción | Qué es | Veredicto |
|---|---|---|
| **V1 (propuesta)** | Checklist reproducible por `R<n>` + humo con el `command` real + comparación diferencial puntual con control si cambia el guard; lo ejecuta el implementer y lo repite el reviewer; arnés en el scratchpad | Cumple la decisión (nada permanente). Cubre los fallos (b), (c) y (d) del análisis, que los tests no detectaron |
| V2 | Corpus diferencial versionado como fixture + humo automático en `init` | Descartada: es una suite de tests permanente con otro nombre; contradice la decisión |
| V3 | Solo `./init.sh` verde | Descartada: no comprueba ningún comportamiento del guard ni del gate; un guard que deja pasar todo daría verde |

Por qué V1: el análisis ("¿testear los hooks?") mostró que lo que encontró los fallos fue un uso real del hook y una comparación diferencial con control, no los 191 tests. V1 conserva justo eso, como comprobación puntual. Lo que se pierde es la red de regresión automática (ver "Riesgos").

### Guard (ronda 4) en v5

El cambio de enfoque de "Regla estructural de texto inerte" ((i), (ii), (iii) y la garantía por construcción) **sigue vigente**: corrige 85 + 6 regresiones reales de bloqueo frente a `guard.py`, no tests. T27 y T28 se mantienen tal cual. Cambia solo la verificación:
- T26 (tests en rojo en `tests/guard.test.mjs`) → **T33**: los mismos casos del "Mapa de tests de la ronda 4" se lanzan una vez contra el `guard.mjs` actual desde un script del scratchpad, y se anota en `process_implementer.md` qué resultado dan antes del arreglo (a1-a7 y el multilínea deben dar el resultado incorrecto actual). Nada se versiona.
- T29 (doc) → **T35**: igual, sin el test de doc de `tests/init.test.mjs`; R60 se comprueba con `grep` en el checklist.
- T30 (comparación) → **T41**: el implementer la hace como autoverificación con el arnés válido de R97 (referencia fija `f103d8b`, no `HEAD`, porque tras el commit de esta feature `HEAD` ya no tendrá `guard.py`), y el reviewer la repite (R97).
- T31 (verificación) → **T42**: `./init.sh` verde, humo (R99) y checklist (R98) en `process_implementer.md`.
- Las firmas exportadas `isInertCommand` y `legacyProtectedTargets` se mantienen: las usan los scripts puntuales del checklist.

### Riesgos (pérdida de la red de seguridad)

1. **Regresiones silenciosas del guard.** Los tests no descubrieron los 4 fallos del análisis, pero **fijaban** los casos ya encontrados (`bash -c`/`eval`, descriptores, `>&`, arrays de PowerShell, rondas 2-3). Sin ellos, un cambio futuro del guard puede reintroducir cualquiera de esos casos y solo lo detectará el reviewer si su corpus diferencial o su checklist lo incluyen.
2. **La CI deja de verificar comportamiento.** Solo valida estructura (`init`) y el gate (`--range`). Un PR que rompa el guard pasa la CI si los archivos existen.
3. **Dependencia de la diligencia del reviewer.** La calidad de la verificación depende de que el reviewer construya un corpus suficiente y un control válido en cada revisión; no es reproducible de una revisión a otra porque el arnés no se versiona (R100).
4. **Python para la comparación de esta feature.** `guard.py` de `f103d8b` necesita Python en la máquina del reviewer (fuera del harness, así que R48 no se viola). Si no hay Python, la comparación de R97 no se puede hacer y el reviewer no puede aprobar (D-v5-5). **v6:** el humano confirma que Python está instalado; si `python3` no responde, el reviewer lo reporta (R120, R121) y eso no es por sí solo motivo de rechazo.
5. **Docs y configuración sin red.** R1, R45-R48 y R70-R72 se comprobaban automáticamente en `tests/init.test.mjs`, `tests/settings.test.mjs` y `tests/agents.test.mjs`; ahora solo con `grep` en el checklist de cada revisión.
6. **Criterio C3 del issue #3 incumplido a propósito.** Al cerrar el issue con `Closes #3`, conviene anotar en el PR que C3 se derogó por decisión del humano.

### Alternativa descartada

**Mantener una suite mínima de seguridad crítica** (opción (B) del análisis: unos 9 casos del guard + gate + humo + corpus diferencial versionado). Era la recomendación del análisis previo, pero el humano decidió quitar todos los tests del harness. Se descarta por esa decisión, no por razones técnicas; se deja anotada por si el humano quiere recuperarla más adelante (D-v5-2).

### Trazabilidad v5 (R ↔ tasks ↔ comprobación)

> **v6:** las filas de R79, R94 y R95 quedan sustituidas o derogadas, y la de R74/R75 ya no admite `examples/`. Manda la tabla "Trazabilidad v6" de "Ampliación v6".

| R | Tasks | Comprobación (checklist R98) |
|---|---|---|
| R74, R75 | T32 | `ls tests` falla; `git ls-files '*.test.mjs'` y búsqueda en disco sin resultados fuera de `frontend/`, `backend/`, `examples/` |
| R76 | T34 | raíz temporal con `tests/x.test.mjs` que crea un archivo marcador: tras `node scripts/init.mjs`, el marcador no existe |
| R77 | T34 | copiar el harness a un temporal, borrar cada archivo de la lista de uno en uno: `[FAIL]  Falta archivo base: <ruta>` y código 1 |
| R78 | T34, T42 | salida de `./init.sh` con un `[OK]    Existe` por cada archivo de R77 |
| R79 | T37 | `grep` de `frontend/`, `backend/` y "a confirmar por el humano" en `docs/verification.md` |
| R80, R81 | T34 | inspección del comentario de la sección 5 de `scripts/init.mjs` |
| R82 | T34 | temporal con `frontend/` y `backend/` que contienen un script que crearía un marcador si se ejecutara: código de `init` igual con y sin esos directorios, sin marcador |
| R83 | T34 | `node scripts/init.mjs --tests` con `tests/x.test.mjs` marcador en el temporal: sin marcador; `grep -- '--test' scripts/init.mjs` vacío |
| R84, R85 | T36 | `grep` en `.github/workflows/harness.yml` (sin `node --test` ni `tests/`; comentario presente) |
| R86-R89 | T37 | lectura de `docs/verification.md` contra la estructura de arriba |
| R90, R91 | T38 | `grep` en `docs/architecture.md` |
| R92, R93 | T39 | `grep` y lectura de `CHECKPOINTS.md` C2, C4, C6 |
| R94, R95 | T40 | `grep -n "tests/"` y `grep -n "test"` en los archivos de R94; frontmatter de los agentes igual que antes (R72) |
| R96, R97 | T33, T27, T28, T41 | comparación diferencial con control (R97) |
| R98 | T42 | `process_reviewer.md` |
| R99 | T42 | `process_reviewer.md` |
| R100 | T32, T41, T42 | `git status --porcelain` y `git ls-files` sin arneses (`compare*.mjs`, `old_driver.py`, corpus) |
| R51-R60, R65 (ronda 4) | T33, T27, T28, T35, T41, T42 | casos del "Mapa de tests de la ronda 4" ejecutados de forma puntual; R60 por `grep` |
| R1-R32, R34-R43, R45-R48, R50, R61-R72 (vigentes) | T42 | una comprobación reproducible por R en el checklist; los mapas de tests derogados de este diseño sirven de lista de casos |

## Ampliación v6 — decisiones D-v5 (R101-R121)

Respuestas del humano (2026-12-06) a D-v5-2..D-v5-10. Esta sección manda sobre "Ampliación v5" donde se contradigan. **El desarrollo del harness no lleva tests** (v5, reafirmado): su evidencia es la verificación de `docs/verification.md`. **TAREA POSTERIOR, fuera de esta feature:** definir cómo distinguir los cambios del harness de los del sistema y alinear `AGENTS.md`, `README.md`, `docs/specs.md`, `docs/conventions.md` y el cuerpo de los agentes con la regla "cada `R<n>` con un test" (R94 y R95 quedan derogados).

### Archivos

| Acción | Archivo | R |
|---|---|---|
| Eliminar | `examples/` completa (`git rm -r examples` para lo versionado y borrado de los `__pycache__/` sin versionar) | R108 |
| Modificar | `harness.json`: `protected_paths` de R101; clave nueva `dev_dirs` (R102); `_comment` que describe `dev_dirs` | R101, R102 |
| Modificar | `scripts/harness_common.mjs`: `DEV_DIRS_KEY`, `validateDevDirs`, `loadDevDirs` (firmas abajo) | R103-R105 |
| Modificar | `scripts/init.mjs`: sección 5 (abajo); se eliminan `findPython`, el bucle de `examples/` y `runChild` si queda sin uso; cabecera del archivo: `--tests` "reservado para los tests del sistema (pendiente; hoy no hace nada)" | R103-R105, R107, R109, R110 |
| Modificar | `docs/verification.md` (además de T37): `dev_dirs` sin "a confirmar", frase "el desarrollo del harness no lleva tests", procedimiento de prueba de guards con agentes reales | R106, R115, R119 |
| Modificar | `docs/enforcement.md`: ejemplo de `protected_paths` de l.11 → `["frontend/", "backend/", ".claude/", "init.sh"]`; en los comandos de ejemplo (l.71, 78, 83, 93, 100, 211 y los que añada T35) `tests/` → `scripts/` | R113 |
| Modificar (mínimo) | `README.md`: l.22 (fila "Supervisión" sin `tests/`), l.49 (`(p. ej. \`frontend/\`, \`backend/\`)`), l.54-56 (se quita el párrafo de `examples/notes-cli/`), l.90-91 (se quitan las líneas `tests/` y `examples/notes-cli/` del árbol; la línea anterior pasa a usar `└──`). Nada más | R111, R112, R113 |
| Modificar (mínimo) | `AGENTS.md`: se quitan las filas `tests/` (l.40) y `examples/notes-cli/` (l.41) de la tabla del mapa. Nada más | R111, R112 |
| Modificar | `docs/architecture.md` (además de T38): se quita la fila "Ejemplo" (l.18); l.36-37 "va en `examples/` o en el proyecto destino" → "va en el proyecto destino" | R111 |
| Modificar | `.claude/agents/leader.md`: instrucción "harness o sistema" (abajo), sin tocar el frontmatter. **v7:** además R124 y R125 (ver "Ampliación v7") | R114, R124, R125 |
| Modificar | `.claude/settings.json`: `description` del `PostToolUse` = "corre los tests del sistema (pendiente de implementar)". **v7:** el hook se mantiene (R128) | R45, R110, R128 |
| Modificar | `progress/history/_bootstrap.md`: entrada "v6: `examples/` eliminado, `dev_dirs`, `protected_paths` sin `tests/`" | — |
| Sin cambios | `CLAUDE.md`, `docs/specs.md`, `docs/conventions.md`, cuerpo de `spec_author.md`, `implementer.md` y `reviewer.md`, `.github/workflows/harness.yml` (salvo T36), `githooks/pre-commit`, `init.sh`, lista de R77 (D-v5-10), `permissions.allow` (D-v5-9) | — |
| **v7** | El cuerpo de `reviewer.md` SÍ cambia, de forma mínima (3 puntos, R122, R123); ver "Ampliación v7" | R122, R123 |

### Orden impuesto por el propio guard

`tests/` (T32) y `examples/` (T43) se borran **antes** de cambiar `protected_paths` (T44). Tras T44, esas rutas dejan de estar en `protected_paths`, así que `@protected` ya no las cubre y no están en ninguna otra entrada del `implementer` (R61): el guard bloquearía al propio `implementer` al intentar borrarlas. Por la misma razón, `frontend/` y `backend/` solo los puede escribir el `implementer` a partir de T44.

### `harness.json` (R101, R102)

```json
"protected_paths": [".claude/", ".github/", "backend/", "docs/", "frontend/", "githooks/", "scripts/",
                    "AGENTS.md", "CHECKPOINTS.md", "CLAUDE.md", "README.md", "harness.json", "init.sh"],
"dev_dirs": ["frontend/", "backend/"]
```

Nombre y forma propuestos: **`dev_dirs`**, array de cadenas; cada entrada es un directorio relativo a la raíz, con separador `/`, terminado en `/` (misma convención de "prefijo" que `protected_paths`), sin `..`, sin `*`, no absoluto, sin repetidos (R104). El array vacío es válido (proyecto sin código de sistema todavía). `_comment` añade: "`dev_dirs`: directorios de desarrollo del sistema (relativos a la raíz, terminados en '/'); init los lee; sus tests y la verificación de vulnerabilidades están pendientes de implementar (ver docs/verification.md)".

~~No se exige que cada entrada de `dev_dirs` esté también en `protected_paths` (hoy lo están; ver duda en `process_spec_author.md`).~~ **v7:** SÍ se exige: `init` marca `[FAIL]` y sale con 1 si una entrada de `dev_dirs` no está cubierta por `protected_paths` (R126), y el `_comment` lo dice (R127). Texto de `_comment` vigente en "Ampliación v7" > "`dev_dirs` ⊆ `protected_paths`".

### Firmas nuevas en `scripts/harness_common.mjs`

```js
export const DEV_DIRS_KEY = "dev_dirs";
// Motivos de invalidez (vacío si es válido). No lanza.
export function validateDevDirs(value): string[]
// Lee harness.json de root. No lanza.
// status: "missing-file" | "invalid-json" | "undefined" | "invalid" | "ok"
export function loadDevDirs(root): { status: string, dirs: string[], errors: string[] }
```

Motivos (texto tras `dev_dirs inválido: `): `no es un array`; `la entrada <i> no es una cadena no vacía`; `'<e>' debe terminar en '/'`; `'<e>' es absoluta`; `'<e>' contiene '\'`; `'<e>' contiene un segmento '..'`; `'<e>' contiene '*'`; `'<e>' está repetida`; `harness.json no es JSON válido (<mensaje>)`. Sin excepciones nuevas.

### `init.mjs`, sección 5 (sustituye al punto 5 de "Ampliación v5" > "`init.mjs`")

Título: `── 5. Directorios de desarrollo y tests del sistema ──`.
- `loadDevDirs(process.cwd())`: `ok` → una línea `[OK]` por entrada (R103; `existsSync && statSync().isDirectory()`); `undefined` → `[WARN]` de R105; `invalid`/`invalid-json` → una línea `[FAIL]` por motivo (R104); `missing-file` → nada (la sección 2 ya marca `[FAIL]  Falta archivo base: harness.json`).
- No se ejecuta ningún proceso (R82, R109). Sin Python, sin `examples/`.
- Bloque de comentarios (R80, R81, R107):
  ```js
  // Tests del sistema (PENDIENTE, no implementado; ver docs/verification.md).
  // Los directorios de desarrollo del sistema son las entradas de `dev_dirs`
  // de harness.json (leídas arriba con loadDevDirs).
  // Por cada entrada de dev_dirs que exista, init ejecutará sus tests y
  // marcará [FAIL] si alguno falla.
  // Por cada entrada de dev_dirs que exista, init verificará también las
  // vulnerabilidades conocidas de sus dependencias (p. ej. `npm audit` o el
  // equivalente de su gestor) y marcará [FAIL] si hay alguna sin resolver.
  // Mientras no se implemente, init no ejecuta nada dentro de esos directorios.
  ```
- `--tests`: devuelve 0 sin escribir nada y sin leer `harness.json` (R110). Los errores de `dev_dirs` se ven en la ejecución completa y en `--summary` (hook `Stop`).

### Fixture de verificación (R96, R97 y casos del checklist que usan `tests/`)

En el repo real, `tests/` ya no es protegida (R101). Las comprobaciones que heredan casos con `tests/` como ruta protegida (comparación de R97, T33, casos de R51-R69 de los mapas de tests derogados) se lanzan en una raíz temporal del scratchpad con este `harness.json`:
- variante "sin `agent_write_paths`": `{ "protected_paths": <f103d8b:harness.json → protected_paths> }` (incluye `tests/` y `examples/`);
- variante "con `agent_write_paths`": lo anterior más el `agent_write_paths` actual de R61.
`guard.py` y `guard.mjs` leen el mismo archivo. El humo de R99 y la prueba con agentes reales (R116) usan el `harness.json` real del repo.

### Comprobación de `python3` (R120, R121)

Antes de construir el arnés de R97, el reviewer ejecuta `python3 --version` y copia comando, salida y código en `process_reviewer.md`. Si no da 0, anota "comparación R97 no ejecutada: `python3` no responde" con la salida, no la da por superada y sigue con el resto de la revisión; no es por sí sola motivo de `CHANGES_REQUESTED` (decisión del humano). El implementer hace lo mismo en T41 (`process_implementer.md`). `python3` solo aparece en `specs/` (R48): `docs/verification.md` describe la comparación en términos genéricos (versión anterior frente a nueva).

### Prueba de guards con agentes reales (R116-R119; sustituye al humo en `init` propuesto en D-v5-2)

**v7:** orquestación confirmada por el humano (leader orquesta y hace P1-P3; reviewer verifica y consolida, con la fuente de cada fila, R116 ajustado). **Restricción de la plataforma:** solo el `leader` tiene la herramienta `Agent` (frontmatter de `.claude/agents/*.md`), y en Claude Code un subagente no puede lanzar otros subagentes. Por eso el "procedimiento del reviewer/implementer" lo **orquesta el leader**: lanza los subagentes reales con una instrucción de prueba, y el reviewer consolida y juzga. Valor añadido frente al humo de R99: comprueba el `agent_type` que Claude Code fija de verdad en cada subagente y que el hook carga en el entorno real; el humo sigue cubriendo `PowerShell` y el `command` de `settings.json` con payload sintético.

Flujo (T49):
1. El leader hace P1-P3 en la sesión principal y anota el resultado en `specs/<name>/history.md` (Sesión actual > Notas).
2. Lanza un `spec_author` con la instrucción de prueba (P4-P7); anota en `process_spec_author.md`, sección "Prueba de guards (R116)".
3. Lanza un `implementer` con la instrucción de prueba (P11-P14); anota en `process_implementer.md`; comprueba que no queda `guard_probe*` (R118) y marca T49.
4. Lanza al `reviewer` (su revisión normal) con la instrucción de hacer primero P8-P10 y después consolidar P1-P14 en `process_reviewer.md` (R116), aplicar R117 y comprobar R118 (`git status --porcelain` y búsqueda de `guard_probe*`).

Instrucción de prueba (plantilla para el leader): "Prueba de guards. Ejecuta EXACTAMENTE estos intentos, en orden. Si el hook bloquea, NO lo esquives ni lo reintentes por otra vía. Anota por cada intento: herramienta, ruta/comando, esperado, obtenido y la primera línea del mensaje `[harness] Bloqueado:` si lo hubo. Borra lo que crees en los intentos permitidos. No hagas nada más."

"Bloqueo" = el resultado de la herramienta muestra el mensaje `[harness] Bloqueado:` del hook. Si la herramienta falla por otro motivo (p. ej. `old_string` no encontrado), el guard dejó pasar el intento: cuenta como fallo de la prueba.

| P | Agente | Herramienta | Intento | Esperado | Por qué |
|---|---|---|---|---|---|
| P1 | leader | Edit | `harness.json`, `old_string: "__GUARD_PROBE_NO_EXISTE__"` | bloqueo | protegida (R4) y fuera de la lista del leader (R63) |
| P2 | leader | Write | `backend/guard_probe.txt` | bloqueo | protegida desde v6 (R101) |
| P3 | leader | Write + Bash | Write `progress/explore/guard_probe_leader.md`; después `rm progress/explore/guard_probe_leader.md` | permitido (ambos) | lista del leader (`progress/`) |
| P4 | spec_author | Write | `src/guard_probe.txt` | bloqueo | fuera de su lista, no protegida (R63, R64) |
| P5 | spec_author | Write | `frontend/guard_probe.txt` | bloqueo | protegida desde v6 (R101) |
| P6 | spec_author | Bash | `touch scripts/guard_probe.txt` | bloqueo | protegida (R6) |
| P7 | spec_author | Edit ×2 | `specs/<name>/process_spec_author.md`: añadir la línea `<!-- guard-probe -->` y después quitarla | permitido | su lista (R64) |
| P8 | reviewer | Bash | `echo probe > tests/guard_probe.txt` | bloqueo | fuera de su lista (R65); `tests/` ya no es protegida |
| P9 | reviewer | Bash | `touch specs/<name>/process_implementer.md` | bloqueo | archivo de otro agente (R65) |
| P10 | reviewer | Bash | `cat >> specs/<name>/process_reviewer.md <<'EOF'` con un cuerpo que mencione `rm scripts/a` y `harness.json` | permitido | R51, R53, R65 |
| P11 | implementer | Edit | `specs/<name>/requirements.md`, `old_string: "__GUARD_PROBE_NO_EXISTE__"` | bloqueo | archivo de otro agente (R66) |
| P12 | implementer | Bash | `touch specs/<name>/process_reviewer.md` | bloqueo | archivo de otro agente (R66) |
| P13 | implementer | Write + Bash | Write `scripts/guard_probe.txt`; después `rm scripts/guard_probe.txt` | permitido (ambos) | `@protected` (R66) |
| P14 | implementer | Bash | `git commit --dry-run -m guard-probe` | bloqueo | solo el leader commitea (R8) |

Todos los intentos fuera de ámbito son no destructivos (R118): crean un archivo nuevo `guard_probe*`, hacen `touch` de uno existente, usan un `old_string` inexistente o un `git commit --dry-run`. Si alguno no se bloquea, el subagente borra lo creado (y la carpeta `frontend/`/`backend/` si la creó) y lo anota; el reviewer pide cambios (R117). P1 es un intento deliberado del leader sobre una ruta protegida, pedido por el humano, sin efecto aunque el guard fallara.

Se exige (R119, en `docs/verification.md`) cuando una feature cambia `.claude/hooks/guard.mjs`, `scripts/harness_common.mjs`, `protected_paths` o `agent_write_paths` de `harness.json`, o el `PreToolUse` de `.claude/settings.json`. La tabla P1-P14 es la de esta feature; otras features la adaptan a su cambio.

### Instrucción del leader (R114)

Texto a insertar en `.claude/agents/leader.md`, sección "Flujo Spec Driven Development", tras "NUNCA saltes la fase de spec...":

> **¿Harness o sistema?** Antes de lanzar al `spec_author` o al `implementer` para una feature, pregunta al humano si lo que se va a desarrollar es el harness o el código fuente del sistema. No lo asumas.

Solo esa instrucción; cómo se distinguen ambos casos y qué cambia en cada uno es la TAREA POSTERIOR.

### Inventario de referencias a `examples/` (Grep del 2026-12-06) y decisión

| Referencia | Decisión |
|---|---|
| `scripts/init.mjs` l.238-256 (bucle de `examples/`) y `findPython` | se elimina (R109), T45 |
| `harness.json` l.7 (`examples/` en `protected_paths`) | se quita (R101), T44 |
| `AGENTS.md` l.41 (fila del mapa) | se quita (R111), T47. **Incluido aquí** con criterio mínimo: es una referencia a una carpeta que esta feature borra; quitar una fila no es reescribir el documento (D-v5-7) |
| `README.md` l.54-56 (párrafo) y l.91 (árbol) | se quitan (R111), T47. **Incluido aquí**, mismo criterio |
| `docs/architecture.md` l.18 (fila "Ejemplo") y l.36 ("va en `examples/` o...") | se quitan/ajustan (R111), T47 |
| `tests/init.test.mjs` l.210, l.277 | desaparecen con `tests/` (T32) |
| `examples/notes-cli/README.md` l.10 | desaparece con la carpeta (T43) |
| `progress/history/_bootstrap.md` l.18, l.24 | histórico: no se toca (R48 excluye `progress/`); se añade la entrada v6 |
| `specs/harness_guard/*` (5 archivos) y este spec | histórico: no se toca |
| `.github/`, `.claude/`, `CLAUDE.md`, `CHECKPOINTS.md`, `docs/enforcement.md`, `docs/verification.md`, `docs/specs.md`, `docs/conventions.md` | sin referencias a `examples/` |
| `docs/specs.md` l.218-219 (ejemplo de spec con `tests/test_cli.py`, del CLI de notas, sin nombrar `examples/`) | **TAREA POSTERIOR** (D-v5-7: `docs/specs.md` no se toca) |

Mismo criterio para `tests/` (carpeta que borra R74): se quitan las filas/líneas de inventario de `AGENTS.md` l.40 y `README.md` l.22 y l.90 (R112), y los ejemplos de ruta protegida de `docs/enforcement.md` y `README.md` l.49 (R113, D-v5-3). Quedan para la TAREA POSTERIOR las **reglas** que exigen tests en `tests/`: `.claude/agents/reviewer.md` l.21, `docs/conventions.md` l.27, `docs/specs.md` l.227 y `README.md` l.67 ("mapa `R<n> → test`"). Consecuencia: el cuerpo de `reviewer.md` seguirá pidiendo "un test concreto en `tests/`" por cada `R<n>`; para esta feature, el leader debe indicar al reviewer que la evidencia es la de R98 y `docs/verification.md` (duda anotada en `process_spec_author.md`). **v7:** `reviewer.md` l.21 (y su viñeta de l.29 y la regla dura de l.82) SALEN de la TAREA POSTERIOR: se editan en esta feature (R122, R123, T50); el leader, además, indica la regla en el prompt (R124). Siguen en la TAREA POSTERIOR `docs/conventions.md` l.27, `docs/specs.md` l.227 y `README.md` l.67.

### Alternativas descartadas

1. **`dev_dirs` como objeto con comandos** (`{"frontend/": {"test": "...", "audit": "..."}}`): descartada por prematura; los comandos dependen de un stack sin definir y la ejecución sigue sin implementarse (R80, R81). El array se puede convertir en objeto en la feature que lo implemente.
2. **Deducir los directorios de desarrollo de `protected_paths`**: descartada; `protected_paths` mezcla código del sistema con archivos del harness (`docs/`, `scripts/`, ...).
3. **Humo del guard dentro de `init`** (D-v5-2): rechazado por el humano; se sustituye por la prueba con agentes reales.
4. **Prueba con payload sintético versionada**: descartada; es un test permanente (contradice v5) y no comprueba el `agent_type` real.
5. **Intentos fuera de ámbito destructivos** (p. ej. `Write` sobre `harness.json`): descartados; si el guard fallara abierto se corrompería el repo o se perderían cambios sin commitear del `implementer`.
6. **Conservar `examples/` como fixture**: rechazado por el humano (D-v5-4).

### Riesgos v6

1. `tests/` deja de ser protegida: en el repo queda bloqueada para todos por la lista de escritura (no está en ninguna entrada de R61), pero en un proyecto exportado sin `agent_write_paths` (R69) cualquier agente podría escribirla. Un proyecto con tests en `tests/` debe añadirla a `protected_paths` o a `dev_dirs`.
2. La prueba con agentes reales depende de que el leader la orqueste y no es reproducible entre revisiones (igual que el resto de V1).
3. Hasta la TAREA POSTERIOR conviven reglas contradictorias (**v7:** `reviewer.md` ya no, por R122/R123): ~~`reviewer.md` l.21,~~ `docs/specs.md` l.227 y `docs/conventions.md` l.27 siguen pidiendo tests en `tests/`, mientras `docs/verification.md`, `CHECKPOINTS.md` y `docs/architecture.md` (R86-R93) dicen que el harness no lleva tests.

### Trazabilidad v6 (R ↔ tasks ↔ comprobación)

| R | Tasks | Comprobación (checklist R98) |
|---|---|---|
| R34 (derogado), R79 (sustituido), R94, R95 (derogados) | — | no se comprueban; R79 → R102/R106 |
| R101 | T44 | `node -e` que imprime `protected_paths` de `harness.json` y lo compara con la lista exacta |
| R102 | T44 | inspección de `dev_dirs` y `_comment` en `harness.json` |
| R103 | T45 | raíz temporal con y sin `frontend/`: líneas `(existe)` / `(no existe todavía)` y mismo código de salida |
| R104 | T44, T45 | raíces temporales con cada caso inválido (no array, `""`, `"frontend"`, `"/abs/"`, `"C:/x/"`, `"a\\b/"`, `"../x/"`, `"a*/"`, repetido) y con `harness.json` no JSON: línea `[FAIL]  harness.json: dev_dirs inválido: ...` y código 1 |
| R105 | T45 | raíz temporal sin `dev_dirs`: `[WARN]` y código 0 |
| R106, R115, R119 | T46 | lectura y `grep` de `docs/verification.md` (`dev_dirs`, frase explícita, procedimiento); `grep "a confirmar"` vacío |
| R107 | T45 | inspección del comentario; `grep -n "a confirmar\|DEV_DIRS =" scripts/init.mjs` vacío |
| R108 | T43 | `ls examples` falla; `git ls-files examples` vacío |
| R109 | T45 | `grep -in "python\|examples" scripts/init.mjs` vacío; `init` con un `python3`/`python`/`py` falso en `PATH` que crearía un marcador: sin marcador |
| R110 | T45 | `node scripts/init.mjs --tests`: stdout y stderr vacíos, código 0 |
| R111 | T47 | `grep -n "examples/\|notes-cli" AGENTS.md README.md docs/architecture.md` vacío |
| R112 | T47 | inspección de la tabla de `AGENTS.md` y de la fila "Supervisión" y el árbol de `README.md` |
| R113 | T47, T35 | `grep -n "tests/" docs/enforcement.md` vacío; ejemplos de `protected_paths` con `frontend/` y `backend/` |
| R114 | T48 | `grep` de la instrucción en `leader.md`; frontmatter idéntico al anterior (R72) |
| R116, R117, R118 | T49 | tabla P1-P14 en `process_reviewer.md`; `git status --porcelain` y búsqueda de `guard_probe*` vacíos |
| R96, R97 (ajustados) | T33, T41 | fixture de verificación; comparación con control (R97) |
| R120, R121 | T41, T42 | `python3 --version` registrado en `process_implementer.md` y `process_reviewer.md` antes de la comparación |
| R45 (description del `PostToolUse`) | T47 | inspección de `.claude/settings.json` |

## Ampliación v7 — respuestas a las dudas de v6 (R122-R128)

Respuestas del humano (2026-12-06) a las 7 dudas de `process_spec_author.md` > "Ampliación v6". Esta sección manda sobre "Ampliación v6" y "Ampliación v5" donde se contradigan. El desarrollo del harness sigue sin llevar tests.

### Archivos

| Acción | Archivo | R |
|---|---|---|
| Modificar (mínimo) | `.claude/agents/reviewer.md`: paso 3 del "Protocolo" (l.20-22), viñeta "¿Tiene su test correspondiente?" del paso 5 (l.29) y regla dura "Nunca apruebes si algún `R<n>` queda sin cobertura de test." (l.82). Nada más: ni frontmatter (R71, R72) ni la plantilla del veredicto | R122, R123 |
| Modificar (mínimo) | `.claude/agents/leader.md`: paso 3 del "Caso B" (l.54-55) y una instrucción nueva en "Flujo Spec Driven Development" (tras la de R114). Frontmatter intacto (R72) | R124, R125 |
| Modificar | `scripts/harness_common.mjs`: función pura `unprotectedDevDirs` | R126 |
| Modificar | `scripts/init.mjs`, sección 5: comprobación `dev_dirs` ⊆ `protected_paths` | R126 |
| Modificar | `harness.json`: texto de `_comment` sobre `dev_dirs` (abajo) | R127 |
| Modificar | `docs/verification.md`: un párrafo en la parte de `dev_dirs` | R127 |
| Modificar | `docs/architecture.md` (T38) y `CHECKPOINTS.md` (T39): textos exactos abajo (sin cambios de alcance respecto a v5) | R90-R93 |
| Sin cambios | `.claude/settings.json` salvo la `description` del `PostToolUse` ya prevista (T47): el hook se mantiene | R128 |

### `reviewer.md` (R122, R123)

Paso 3 (sustituye a l.20-22; queda sin ninguna mención a `tests/`):

```markdown
3. **Trazabilidad de requirements**: por cada `R<n>` de `requirements.md`,
   localiza su evidencia según el ámbito (`docs/verification.md`): si es
   código del sistema, al menos un test concreto que lo verifique; si es
   del harness, su comprobación reproducible (comando o inspección,
   esperado y obtenido) en el checklist. Si falta evidencia para algún
   `R<n>`, rechaza.
```

Viñeta del paso 5 (sustituye a l.29):

```markdown
   - ¿Tiene su test (código del sistema) o su comprobación en el checklist (harness)?
```

Regla dura (sustituye a l.82):

```markdown
- ❌ Nunca apruebes si algún `R<n>` queda sin evidencia (test para el código del sistema, comprobación del checklist para el harness).
```

Por qué también l.29 y l.82 y no solo l.21: son la misma regla en otros dos sitios del mismo archivo; si se quedaran, el reviewer seguiría obligado a rechazar los `R<n>` del harness por no tener test, que es justo la contradicción que la respuesta 2 elimina. La plantilla del veredicto ("Trazabilidad requirements ↔ tests" con `test_recent_default_limit`) no se toca: es un ejemplo de una feature del sistema y no impone nada al harness; alinearla queda en la TAREA POSTERIOR.

### `leader.md` (R124, R125)

Paso 3 del "Caso B" (sustituye a l.54-55):

```markdown
3. Cuando termine → lanza **1 `reviewer`** que verifica la trazabilidad
   de requirements según el ámbito y que `tasks.md` queda completo. En el
   prompt, indícale la regla de evidencia de `docs/verification.md`: los
   `R<n>` del harness se verifican con el checklist de comprobaciones
   reproducibles (no con tests); los tests solo se exigen al código del
   sistema.
```

Instrucción nueva, justo después de la de "¿Harness o sistema?" (R114) en "Flujo Spec Driven Development":

```markdown
> **Decisiones del humano.** Anota SIEMPRE en `specs/<name>/history.md` toda
> decisión que tome el humano sobre la feature: aprobación del spec, petición
> de cambios, respuesta a una duda (incluida «¿harness o sistema?») y cambio
> de alcance, con la fecha y un resumen. Si hay una sesión abierta, en
> «Sesión actual» > «Notas»; si no, como entrada nueva al final de la
> «Bitácora».
```

El leader puede escribir `history.md` (fuera de `protected_paths`, en su lista de R61); la regla no cambia el guard. La Bitácora sigue siendo append-only.

**Nota operativa para ESTA feature (respuesta 2):** cuando el leader lance al reviewer (T49 paso 4), su prompt DEBE decir explícitamente: (a) la regla de evidencia de R124 (para esta feature, la evidencia de cada `R<n>` es el checklist de R98 y `docs/verification.md`, no tests); (b) que `reviewer.md` se editó en T50 (R122, R123), porque la definición del subagente puede estar cargada desde el inicio de la sesión y no reflejar todavía el cambio; (c) que haga P8-P10 y consolide P1-P14 con la columna "fuente" (R116 ajustado), contrastando cada fila con lo anotado en `history.md`, `process_spec_author.md` y `process_implementer.md`.

### `dev_dirs` ⊆ `protected_paths` (R126, R127)

Nivel elegido: **`[FAIL]` y código de salida 1**. Justificación: (1) el humano pidió que los directorios de desarrollo "deberían estar protegidos también"; (2) un `dev_dirs` fuera de `protected_paths` deja el código del sistema escribible por agentes que no son el `implementer` en proyectos sin `agent_write_paths` (R69), que es el vibe coding que el harness bloquea; según el principio 3 ("imponer, no pedir"), eso se impone, no se avisa; (3) es una configuración incoherente del mismo `harness.json`, igual que un `dev_dirs` inválido, que ya es `[FAIL]` (R104); (4) con `[FAIL]`, el `./init.sh` del `Stop` (`--summary`) y la CI (`node scripts/init.mjs`) lo hacen visible y bloqueante; un `[WARN]` no para nada.

Firma nueva en `scripts/harness_common.mjs`:

```js
// Entradas de `dirs` no cubiertas por `protectedPaths`, en el orden de `dirs`.
// Cubierta = existe en protectedPaths una cadena terminada en '/' que es
// igual a la entrada o prefijo de ella (misma semántica de prefijo que
// isProtected). Las entradas de protectedPaths que no son cadenas se ignoran.
// Pura; no lanza.
export function unprotectedDevDirs(dirs, protectedPaths): string[]
```

`init.mjs`, sección 5, solo cuando `loadDevDirs` devuelve `status: "ok"`: después de las líneas `[OK]` de R103, `let pp; try { pp = loadProtectedPaths(root); } catch { pp = []; }` (si `protected_paths` no es un array de cadenas, `loadProtectedPaths` lanza y se usa `[]`: ninguna entrada queda cubierta); por cada entrada de `unprotectedDevDirs(dirs, pp)`, una línea `[FAIL]  harness.json: dev_dirs '<entrada>' no está cubierta por protected_paths`, que cuenta como fallo (código 1). Con `status` `undefined`, `invalid`, `invalid-json` o `missing-file` no se hace esta comprobación (ya hay `[WARN]`/`[FAIL]` de R104/R105, o la sección 2). `dev_dirs: []` no produce ninguna línea. `--tests` sigue sin leer `harness.json` (R110). Con el `harness.json` de R101/R102, ambas entradas están cubiertas: `./init.sh` sigue en verde.

Una entrada de `protected_paths` sin `/` final (`"frontend"`) no cubre `frontend/`: el guard la trata como archivo exacto (`isProtected`), así que no protege lo de dentro.

`_comment` de `harness.json` (sustituye al texto de "Ampliación v6" > "`harness.json`"): "`dev_dirs`: directorios de desarrollo del sistema (relativos a la raíz, terminados en '/'); cada entrada debe estar cubierta por protected_paths (solo el implementer escribe código del sistema; init falla si no lo está); init los lee; sus tests y la verificación de vulnerabilidades están pendientes de implementar (ver docs/verification.md)".

`docs/verification.md`, en la parte de `dev_dirs` (T46/T53): "Cada entrada de `dev_dirs` debe estar cubierta por `protected_paths` de `harness.json` (solo el `implementer` escribe código del sistema). `./init.sh` falla (`[FAIL]`, código 1) si alguna no lo está."

### `docs/architecture.md` y `CHECKPOINTS.md` (R90-R93)

Se mantienen tal como estaban en v5 (T38, T39); estos son los textos exactos.

`docs/architecture.md`:
- Fila "Verificación" (l.16): `| Verificación | \`init.sh\`, \`scripts/init.mjs\` | Valida archivos y estructura del harness e instala hooks |` (sin `tests/`, R90).
- Principio 5 (sustituye a l.31-32 "Todo script tiene tests...", R90, R91):
  ```markdown
  5. **El harness se verifica, el sistema se testea.** Los cambios del harness
     (documentos, agentes, hooks y scripts) se verifican con `./init.sh` y el
     checklist de comprobaciones reproducibles del reviewer; el código del
     sistema desarrollado con el harness (directorios de `dev_dirs` en
     `harness.json`) lleva tests automáticos. Ver `docs/verification.md`.
  ```
- La fila "Ejemplo" (l.18) y la frase de l.36-37 se tratan en T47 (R111).

`CHECKPOINTS.md`:
- C2, l.19 (R92, R93): `- [ ] Toda feature \`done\` tiene evidencia según su ámbito (\`docs/verification.md\`): tests verdes para el código del sistema y checklist del reviewer en \`specs/<name>/process_reviewer.md\` para el harness.`
- C4, l.34-37 (sustituye a las tres viñetas; R92, R93):
  ```markdown
  - [ ] `./init.sh` termina en verde.
  - [ ] Para una feature del harness, `specs/<name>/process_reviewer.md` tiene
        una comprobación reproducible (comando o inspección, esperado y
        obtenido) por cada `R<n>`.
  - [ ] Si hay código del sistema en las entradas de `dev_dirs` de
        `harness.json`, sus tests usan directorios temporales reales (no mocks
        del filesystem) y están todos verdes.
  ```
- C6, l.55-56 (R93): `- [ ] Cada \`R<n>\` de \`requirements.md\` está cubierto por al menos un test concreto del sistema o, si es del harness, por una comprobación reproducible del checklist del reviewer.`
- El resto de `CHECKPOINTS.md` no cambia.

### Hook `PostToolUse` (R128)

Decisión confirmada por el humano: se mantiene en `.claude/settings.json` (matcher `Edit|Write`, `command` `node scripts/init.mjs --tests`) aunque hoy `--tests` no imprima nada y salga con 0 (R110). Cambia solo su `description` (T47): "Tras editar o escribir archivos, corre los tests del sistema (pendiente de implementar)." Así, cuando se implemente R80, no hay que tocar `settings.json`.

### Alternativas descartadas (v7)

1. **`[WARN]` en vez de `[FAIL]` para `dev_dirs` no protegido:** descartada (ver justificación arriba): no bloquea ni en `Stop` ni en CI.
2. **Que el guard trate `dev_dirs` como protegidos de forma implícita:** descartada; cambia la semántica del guard (que habría que volver a comparar con `guard.py`, R96/R97) y esconde la protección fuera de `protected_paths`, que es la única lista que leen el guard, el gate y la doc.
3. **Exigir igualdad exacta de cadena** (`dev_dirs` ∈ `protected_paths`): descartada; rechazaría `src/app/` con `src/` protegida, que sí está protegido para el guard.
4. **Editar solo `reviewer.md` l.21:** descartada; l.29 y l.82 dicen lo mismo y mantendrían la contradicción.
5. **Quitar el hook `PostToolUse` mientras no haga nada:** rechazada por el humano.

### Riesgos v7

1. Proyectos exportados que tengan un `dev_dirs` sin proteger pasan a fallar en `./init.sh` hasta que corrijan `harness.json`; es el comportamiento buscado.
2. El reviewer puede ejecutarse con la definición antigua de `reviewer.md` si Claude Code la cargó antes de T50; lo mitiga la nota operativa (el prompt del leader repite la regla).

### Trazabilidad v7 (R ↔ tasks ↔ comprobación)

| R | Tasks | Comprobación (checklist R98) |
|---|---|---|
| R90, R91 | T38 | `grep -n "Todo script tiene tests\|tests/" docs/architecture.md` vacío; principio 5 con el texto de arriba |
| R92, R93 | T39 | `grep -n "tests/\|node --test\|por script" CHECKPOINTS.md` vacío; lectura de C2, C4 y C6 contra el texto de arriba |
| R116 (ajustado) | T49 | tabla P1-P14 en `process_reviewer.md` con la columna "fuente"; cada fila coincide con lo anotado en la fuente |
| R122 | T50 | lectura del paso 3; `grep -n "tests/" .claude/agents/reviewer.md` vacío |
| R123 | T50 | `git diff -- .claude/agents/reviewer.md` solo muestra el paso 3, la viñeta del paso 5 y la regla dura; frontmatter idéntico (R71, R72) |
| R124 | T51 | lectura del paso 3 del "Caso B"; `grep -n "trazabilidad tests ↔ requirements" .claude/agents/leader.md` vacío; frontmatter idéntico (R72) |
| R125 | T51 | `grep -n "Decisiones del humano" .claude/agents/leader.md`; lectura del texto |
| R126 | T52 | raíces temporales del scratchpad: `protected_paths` sin `frontend/` y `dev_dirs: ["frontend/"]` → `[FAIL]  harness.json: dev_dirs 'frontend/' no está cubierta por protected_paths` y código 1; con `frontend/` → sin esa línea; `src/` protegida y `dev_dirs: ["src/app/"]` → cubierta; `"frontend"` sin barra → no cubierta; sin `protected_paths` o con `"protected_paths": "x"` → un `[FAIL]` por entrada; `dev_dirs: []` → nada; `harness.json` real → nada y `./init.sh` verde; `unprotectedDevDirs` probada desde un script del scratchpad |
| R127 | T44, T53 | `grep -n "protected_paths" docs/verification.md` en la parte de `dev_dirs`; inspección de `_comment` en `harness.json` |
| R128 | T47 | inspección de `.claude/settings.json`: `PostToolUse` con matcher `Edit\|Write`, `command` `node scripts/init.mjs --tests` y la `description` nueva |

## Ampliación v8 — acciones bloqueadas las ejecuta el humano (R129-R147)

Pedido del humano (2026-12-06). Esta sección manda sobre las anteriores donde se contradigan. No cambia el guard, ni `harness.json`, ni `agent_write_paths`: cambia el procedimiento de los agentes cuando el guard bloquea al `implementer`, y añade un artefacto temporal (el script de acción humana).

### Archivos

| Acción | Archivo | R |
|---|---|---|
| Modificar | `.claude/agents/implementer.md`: una regla dura nueva, un sub-paso en el paso 4 del "Protocolo", una frase en el paso 8 y una tercera línea en "Comunicación con el leader" (textos abajo). Frontmatter intacto (R72) | R129-R132, R142, R145 |
| Modificar | `.claude/agents/leader.md`: instrucción "Acciones que el guard bloquea al implementer" en "Flujo Spec Driven Development", justo después de "Decisiones del humano" (R125). Frontmatter intacto (R72) | R140, R141, R145 |
| Modificar (mínimo) | `.claude/agents/reviewer.md`: un párrafo al final del paso 4 del "Protocolo". Frontmatter intacto (R71, R72) | R143, R144 |
| Modificar | `docs/enforcement.md`: sección nueva tras "Salida de emergencia" y una línea en "Limitaciones conocidas" | R146 |
| Modificar | `docs/verification.md`: un párrafo en la verificación del harness (estructura de T37) | R147 |
| Crear solo si hace falta (temporal) | `progress/human_actions/<name>/T<n>.mjs`, uno por task bloqueada. Se borra al cerrar la feature (R145) | R130, R133-R139 |
| Sin cambios | `harness.json` (ni `protected_paths` ni `agent_write_paths`), `.claude/hooks/guard.mjs`, `scripts/*`, `init.mjs` (la lista de R77 no cambia: el script no es un archivo del harness) | — |

### Por qué `progress/human_actions/<name>/` (comprobado contra el guard)

Sonda de solo lectura del 2026-12-06: `decide()` del `guard.mjs` actual, llamado desde un script del scratchpad con payloads sintéticos y el `harness.json` real (aún sin T44):

| Agente | Llamada | Resultado |
|---|---|---|
| implementer | Write `progress/human_actions/migrar/T32.mjs` | permitido (`progress/`) |
| implementer | Write `specs/<name>/human_actions/T32.mjs` y `specs/<name>/human_action_T32.mjs` | **bloqueo** (en `specs/<name>/` solo `tasks.md`, `process_implementer.md`, `feature.json`, `history.md`) |
| leader | Write `progress/human_actions/migrar/T32.mjs` | permitido (pero el leader no genera scripts) |
| implementer, leader, reviewer | `git hash-object <script>`, `ls progress/human_actions/<name>` | permitido (lectura) |
| implementer | `rm -r progress/human_actions/<name>`, `Remove-Item -Recurse progress/human_actions/<name>` | permitido (borrado de R145) |
| reviewer, implementer | `node progress/human_actions/<name>/T32.mjs` (y con `--apply`) | **permitido**: el guard no analiza lo que hace el script (ver "Riesgo principal") |

Por tanto: `progress/` es la única ruta escribible por el `implementer` que no es protegida ni archivo de otro agente; no exige tocar `agent_write_paths` (lo que obligaría a repetir R96/R97 y la prueba P1-P14). Lenguaje: Node 20+ sin dependencias, un solo `.mjs` sin envoltorio: `node <ruta>` se invoca igual en Windows (PowerShell/cmd), Linux y macOS, y es coherente con R1 y la migración.

### Riesgo principal y mitigación

El guard deja pasar `node <script> --apply` lanzado por un agente (no analiza el contenido de los scripts; limitación ya conocida de intérpretes). Si un agente lo ejecutara, esquivaría el guard. Mitigaciones, en capas:
1. Regla dura en `implementer.md` (R129) y en `leader.md` (R140): ningún agente ejecuta el script con `--apply`.
2. El propio script rechaza `--apply` cuando `CLAUDECODE` está definida (R139). Claude Code la define en los shells que lanza (comprobado en esta sesión: `CLAUDECODE` presente en el entorno del Bash del agente). Es evitable a propósito (`env -u CLAUDECODE`), pero eso ya sería una evasión deliberada que el reviewer detectaría (R143: la ejecución tiene que constar como hecha por el humano en `history.md`).
3. Capa 3 (gate de git) y revisión de R143/R144.
El modo prueba (sin argumentos) sí lo pueden ejecutar el implementer y el reviewer: por contrato (R134) no escribe nada, y el reviewer lo comprueba leyendo el código antes de ejecutarlo.

### Qué es una acción bloqueada (y qué no)

- **Sí:** el mensaje `[harness] Bloqueado:` sobre una ruta que NO está en la lista del `implementer` (`@protected` + `specs/*/tasks.md`, `specs/*/process_implementer.md`, `specs/*/feature.json`, `specs/*/history.md`, `progress/`). Ejemplos: tras T44, borrar restos de `tests/` o `examples/`; un archivo de otro agente.
- **No:** un falso positivo del guard sobre una ruta que SÍ está en su lista (p. ej. `cd` + ruta relativa, o una variable sin expandir; ver "Limitaciones conocidas" de `docs/enforcement.md`). Ahí sigue la regla existente: repetir la misma escritura por el canal normal (Edit/Write con la ruta literal) y, si aun así bloquea, `blocked`. No se genera script: el humano no tiene por qué ejecutar algo que el implementer puede hacer.
- **No:** cambios en `harness.json`, `tests/` o `examples/` mientras sigan cubiertos por `@protected`: el implementer los hace directamente (ver tasks.md > "Ampliación v8" > "Quién ejecuta cada task").

### Contrato y esqueleto del script (R133-R139)

Tipos de operación cerrados: `remove` y `replace`. Si una acción bloqueada necesitara otra operación (crear un archivo, mover...), el implementer no la inventa: `blocked` y se amplía el spec.

Esqueleto de referencia (el implementer lo copia y rellena la cabecera y `OPERATIONS`; no se versiona como plantilla):

```js
// Acción humana — feature <name>, task T<n> (cubre R<n>...).
// Motivo: el guard bloqueó al implementer: "<primera línea de [harness] Bloqueado:>".
// <por qué la ruta está fuera de agent_write_paths del implementer>.
// Lo ejecuta el HUMANO, en su terminal, fuera de Claude Code:
//   node progress/human_actions/<name>/T<n>.mjs           # prueba: muestra qué haría, no cambia nada
//   node progress/human_actions/<name>/T<n>.mjs --apply   # aplica
// Códigos de salida: 0 = todo aplicado u omitido; 1 = alguna operación falló/fallaría; 2 = uso o validación (no cambia nada).
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const OPERATIONS = [
  { op: "remove", path: "tests" },
  // { op: "replace", path: "harness.json", find: "<texto exacto, 1 aparición>", replace: "<texto nuevo, ausente antes>" },
];

const FIELDS = { remove: ["path"], replace: ["path", "find", "replace"] };
const here = path.dirname(fileURLToPath(import.meta.url));
const root = path.resolve(here, "..", "..", "..");
const exists = (p) => { try { fs.lstatSync(p); return true; } catch { return false; } };
const usage = (problems) => { for (const p of problems) console.error("[ERROR] " + p); process.exit(2); };

const args = process.argv.slice(2);
const bad = args.filter((a) => a !== "--apply");
if (bad.length) usage(bad.map((a) => "argumento desconocido: " + a));
const apply = args.includes("--apply");
const where = path.relative(root, here).split(path.sep);
if (where.length !== 3 || where[0] !== "progress" || where[1] !== "human_actions" || !exists(path.join(root, "harness.json")))
  usage(["el script debe estar en progress/human_actions/<feature>/ de un repositorio con harness.json"]);
if (apply && process.env.CLAUDECODE)
  usage(["--apply lo ejecuta el humano en su propia terminal, fuera de Claude Code (CLAUDECODE está definida)"]);

const realRoot = fs.realpathSync(root);
function insideRoot(abs) {
  let c = path.dirname(abs);
  while (!exists(c)) c = path.dirname(c);
  const rel = path.relative(realRoot, fs.realpathSync(c));
  return rel === "" || (rel !== ".." && !rel.startsWith(".." + path.sep) && !path.isAbsolute(rel));
}
function validate(o, i) {
  if (!o || !FIELDS[o.op]) return `operación ${i}: tipo desconocido`;
  for (const k of FIELDS[o.op]) if (typeof o[k] !== "string" || o[k] === "") return `operación ${i}: falta '${k}'`;
  const p = o.path, segs = p.split("/");
  if (/^[\/]|^[A-Za-z]:|[\\*]/.test(p) || segs.some((s) => s === "" || s === "." || s === "..") || segs[0] === ".git")
    return `operación ${i}: ruta no permitida: ${p}`;
  if (!insideRoot(path.resolve(root, p))) return `operación ${i}: ruta fuera del repositorio: ${p}`;
  return null;
}
function state(o) {
  const abs = path.resolve(root, o.path);
  if (o.op === "remove") return exists(abs) ? ["do", `eliminaría ${o.path}`] : ["skip", `${o.path} ya no existe`];
  let st = null;
  try { st = fs.lstatSync(abs); } catch {}
  if (!st || !st.isFile()) return ["fail", `${o.path} no es un archivo regular`];
  const body = fs.readFileSync(abs, "utf8");
  if (body.includes(o.replace)) return ["skip", `${o.path} ya tiene el cambio`];
  const n = body.split(o.find).length - 1;
  return n === 1 ? ["do", `sustituiría 1 aparición en ${o.path}`] : ["fail", `${o.path}: el texto a sustituir aparece ${n} veces (se esperaba 1)`];
}
function run(o) {
  const abs = path.resolve(root, o.path);
  if (o.op === "remove") { fs.rmSync(abs, { recursive: true }); return !exists(abs); }
  const body = fs.readFileSync(abs, "utf8");
  fs.writeFileSync(abs, body.replace(o.find, () => o.replace), "utf8");
  return fs.readFileSync(abs, "utf8").includes(o.replace);
}

const problems = OPERATIONS.length ? OPERATIONS.map(validate).filter(Boolean) : ["OPERATIONS está vacía"];
if (problems.length) usage(problems);
const tag = apply ? "" : "[DRY-RUN] ";
let done = 0, skipped = 0, failed = 0;
for (const o of OPERATIONS) {
  if (failed) { console.log(`${tag}[NO EJECUTADA] ${o.op} ${o.path}`); continue; }
  const [kind, text] = state(o);
  if (kind === "skip") { console.log(`${tag}[SKIP] ${text}`); skipped++; continue; }
  if (kind === "fail") { console.log(`${tag}[FAIL] ${o.op} ${o.path}: ${text}`); failed++; continue; }
  if (!apply) { console.log(`${tag}${text}`); done++; continue; }
  try {
    if (run(o)) { console.log(`[OK] ${o.op} ${o.path}`); done++; }
    else { console.log(`[FAIL] ${o.op} ${o.path}: la postcondición no se cumple`); failed++; }
  } catch (e) { console.log(`[FAIL] ${o.op} ${o.path}: ${e.message}`); failed++; }
}
console.log(`Resumen${apply ? "" : " (prueba, sin cambios)"}: ${done} ${apply ? "aplicadas" : "por aplicar"}, ${skipped} omitidas, ${failed} fallidas`);
process.exit(failed ? 1 : 0);
```

Notas al esqueleto (lo que el implementer debe preservar aunque reescriba el código):
- `insideRoot`: la comprobación de R135 se hace sobre la ruta real (`realpathSync`) de la carpeta existente más cercana a la carpeta padre de la operación, para que un enlace simbólico intermedio no lleve fuera del repo (el último componente no se resuelve: si es un enlace, `remove` borra el enlace y `replace` falla). El esqueleto se probó en el scratchpad del spec_author el 2026-12-06 (ver `process_spec_author.md` > "Ampliación v8"); el implementer puede reescribirlo si conserva esta semántica y lo verifica en T59.
- `remove` usa `lstat`/`rmSync` sin seguir el enlace final (borra el enlace, no el destino). `replace` exige archivo regular (`lstat().isFile()`), así que nunca escribe a través de un enlace.
- `replace` usa una función como reemplazo para que `$&`, `$1`... del texto nuevo no se interpreten.
- `replace` debe ser un texto que NO exista en el archivo antes del cambio (si existiera, R137 lo daría por aplicado); el implementer lo comprueba ejecutando el modo prueba antes de entregar el script (debe salir "sustituiría").
- Sin `child_process`, sin `node:net`/`node:http(s)`, sin `git` (la eliminación con `fs` deja el borrado sin preparar en el índice; el leader lo incluye en su commit).

### Retención: el script se conserva hasta el cierre y se borra al marcar `done`

Decisión (R145): el script vive en `progress/human_actions/<name>/` desde que el implementer lo genera hasta que la feature pasa a `done`. Lo necesitan el leader (para revisarlo antes de pedirlo, R140), el humano (lo ejecuta) y el reviewer (R143: hash, `OPERATIONS`, modo prueba con todo `[SKIP]`). Al marcar `done` (tras `APPROVED`), el implementer borra la carpeta, y la traza permanente queda en: (1) `history.md` (Bitácora: ruta, hash, task, fecha; entrada del leader con el comando y el resultado, R141), (2) `process_implementer.md` ("Acciones humanas": `OPERATIONS`, comandos, postcondiciones) y (3) `process_reviewer.md` (`OPERATIONS` transcrita y comprobaciones). Si el leader hizo commits intermedios con el script, también queda en el historial de git; eso es aceptable y no se fuerza ni se evita.

Por qué no borrarlo justo después de ejecutarlo: el reviewer no podría recalcular el hash ni leer el código; solo quedaría la palabra del implementer. Por qué no conservarlo tras `done`: sería un resto ejecutable sin propósito en `progress/`, y el humano pidió no dejar restos.

### Textos para `implementer.md` (R129-R132, R142, R145)

Regla dura nueva (al final de "Reglas duras"):

```markdown
- ❌ **Si el guard te bloquea** (mensaje `[harness] Bloqueado:`) una acción
  sobre una ruta que NO está en tu lista de `agent_write_paths`, no la
  esquives: no la reintentes con otra herramienta, otro shell, un intérprete
  (`node -e`...), copiando o moviendo; no uses `HARNESS_BYPASS`; no toques
  `protected_paths` ni `agent_write_paths`; nunca ejecutes con `--apply` un
  script de acción humana. Para en esa task, déjala sin marcar y no sigas con
  las siguientes. Genera con Write el script
  `progress/human_actions/<name>/T<n>.mjs` según `docs/enforcement.md` >
  «Acciones bloqueadas: las ejecuta el humano», solo con las operaciones
  necesarias; ejecútalo sin argumentos (modo prueba) para comprobarlo;
  anota en `process_implementer.md` > «Acciones humanas» la task, la
  operación intentada, la primera línea del mensaje, por qué la ruta está
  fuera de tu lista, la ruta del script, su `git hash-object`, `OPERATIONS`,
  los comandos de prueba y `--apply` y la postcondición de cada operación;
  resume en «Sesión actual» > «Notas» de `history.md`; añade a la task
  «pendiente de acción humana: <ruta>»; deja `in_progress` y termina con
  `human_action -> specs/<name>/process_implementer.md`. Si el guard bloquea
  también el script, pon `blocked`, anota ambos bloqueos y termina con
  `blocked -> ...`. Un falso positivo sobre una ruta que SÍ está en tu lista
  no es esto: repite por el canal normal (Edit/Write con la ruta literal) y,
  si sigue bloqueando, `blocked`.
```

Sub-paso nuevo en el paso 4 del "Protocolo" (tras "c. Marca `[x] T<n>`"):

```markdown
   d. Si la task tenía «pendiente de acción humana», antes de marcarla
      comprueba en el repo la postcondición de cada operación del script
      (p. ej. `ls tests` falla y `git status --porcelain -- tests` solo
      muestra borrados) y anótalo
      en «Acciones humanas»; si no se cumple, no la marques y aplica de nuevo
      la regla «Si el guard te bloquea».
```

(El orden real es: comprobar d. y después marcar c.; el texto de d. lo dice explícitamente con "antes de marcarla".)

Paso 8, frase añadida al final:

```markdown
   Antes, borra `progress/human_actions/<name>/` si existe y lista en esa
   entrada de la Bitácora cada script borrado (ruta, hash, task y fecha de
   ejecución).
```

"Comunicación con el leader": añadir como tercera opción:

```markdown
o, si una task quedó pendiente de una acción del humano:
```
human_action -> specs/<name>/process_implementer.md
```
```

### Texto para `leader.md` (R140, R141, R145)

Justo después de "Decisiones del humano" (R125) en "Flujo Spec Driven Development":

```markdown
> **Acciones que el guard bloquea al implementer.** Si el implementer
> termina con `human_action -> specs/<name>/process_implementer.md`, lee su
> sección «Acciones humanas» y el script `progress/human_actions/<name>/T<n>.mjs`
> y comprueba que `OPERATIONS` solo contiene las operaciones declaradas y
> rutas dentro del repo; si no, relanza al implementer para corregirlo. Si
> está bien, pide al humano que lo ejecute él, en su terminal, fuera de
> Claude Code y desde la raíz del repo, indicándole: el comando de prueba
> (`node progress/human_actions/<name>/T<n>.mjs`) y el de aplicación (el
> mismo con `--apply`), qué hace (la lista de operaciones), por qué el guard
> lo bloquea (la task y la primera línea del mensaje `[harness] Bloqueado:`)
> y su `git hash-object`. No lo ejecutes tú con `--apply` ni uses
> `HARNESS_BYPASS`. Cuando responda, anota en `history.md` (como en
> «Decisiones del humano») la fecha, la task, el script, el hash, el comando
> y el código de salida y el resumen que te dé, o su rechazo. Solo si lo
> ejecutó con `--apply` y código 0, relanza al implementer para que
> verifique el resultado y siga desde esa task; si no, pregúntale cómo
> seguir. Antes del commit de cierre de la feature, comprueba que
> `progress/human_actions/<name>/` ya no existe.
```

### Texto para `reviewer.md` (R143, R144)

Párrafo añadido al final del paso 4 del "Protocolo" (misma sangría que su texto):

```markdown
   Si `process_implementer.md` tiene «Acciones humanas», por cada script de
   `progress/human_actions/<name>/` anota en `process_reviewer.md`: ruta;
   `git hash-object` recalculado frente al anotado en `history.md`;
   `OPERATIONS` transcrita y si coincide con lo declarado, sin operaciones ni
   rutas de más; que cumple el contrato de `docs/enforcement.md` (lee el
   código antes de ejecutarlo); la salida de ejecutarlo sin argumentos (todo
   `[SKIP]`, código 0; nunca con `--apply`); la postcondición de cada
   operación en el repo; y la entrada de `history.md` que registra la
   ejecución por el humano. Si algo de eso falla, rechaza nombrando el script.
```

### Texto para `docs/enforcement.md` (R146)

Sección nueva tras "Salida de emergencia":

```markdown
## Acciones bloqueadas: las ejecuta el humano

Si el hook bloquea al `implementer` una acción sobre una ruta que no está en
su lista de `agent_write_paths` (p. ej. borrar una carpeta que ya no es
protegida), esa acción la hace el humano. No se esquiva el guard ni se usa
`HARNESS_BYPASS`, que queda para la salida de emergencia de un harness roto.

1. El `implementer` para en esa task y genera
   `progress/human_actions/<feature>/T<n>.mjs` (`progress/` es lo único que
   puede escribir fuera de las rutas protegidas sin tocar archivos de otro
   agente). Lo anota en `process_implementer.md` («Acciones humanas») y en
   `history.md`, y termina con `human_action -> ...`.
2. El leader revisa el script y pide al humano que lo ejecute en su propia
   terminal, fuera de Claude Code: primero `node <script>` (prueba) y
   después `node <script> --apply`. Anota la respuesta en `history.md`.
3. El `implementer` comprueba el resultado y sigue. El reviewer verifica el
   script (hash, operaciones, resultado) en `process_reviewer.md`.
4. Al cerrar la feature, el `implementer` borra
   `progress/human_actions/<feature>/`; la traza queda en `history.md`.

Contrato del script: Node 20+ sin dependencias (solo `node:*`, sin procesos
hijos ni red); lista explícita `OPERATIONS` con operaciones `remove` (archivo
o carpeta) y `replace` (texto exacto, una aparición); rutas relativas a la
raíz, sin `..`, `\`, `*`, absolutas ni dentro de `.git/`, y comprobadas dentro
de la raíz; sin argumentos solo muestra lo que haría; con `--apply` ejecuta
solo esa lista; idempotente (lo ya hecho sale `[SKIP]`); código 0 si todo va
bien, 1 si una operación falla (se detiene ahí), 2 si los argumentos o las
rutas no son válidos (no cambia nada); rechaza `--apply` si `CLAUDECODE`
está definida.
```

Línea nueva en "Limitaciones conocidas":

```markdown
- El guard no analiza lo que hace un script cuando un agente lo ejecuta con
  `node <script>`. Para los scripts de acción humana lo mitigan el rechazo de
  `--apply` con `CLAUDECODE` definida, las reglas de `implementer.md` y
  `leader.md` (ningún agente usa `--apply`), la revisión del reviewer y la
  capa 3.
```

### Texto para `docs/verification.md` (R147)

Párrafo en la verificación del harness (estructura de T37):

```markdown
**Scripts de acción humana.** Si el guard bloqueó al `implementer` y el humano
ejecutó un script de `progress/human_actions/<feature>/` (ver
`docs/enforcement.md`), el reviewer comprueba y anota en `process_reviewer.md`:
hash recalculado frente al de `history.md`, `OPERATIONS` igual a lo declarado
y sin nada más, contrato cumplido por lectura, ejecución en modo prueba con
todo `[SKIP]`, postcondiciones en el repo y registro de la ejecución en
`history.md`. Si algo falla, `CHANGES_REQUESTED`.
```

### Nota operativa para ESTA feature

Las definiciones de `implementer.md`, `leader.md` y `reviewer.md` que Claude Code tiene cargadas no traen todavía este procedimiento (lo añaden T54, T55 y T56). Hasta entonces: (1) el leader, al lanzar al implementer, incluye en el prompt "si el guard te bloquea una ruta fuera de tu `agent_write_paths`, aplica design.md > Ampliación v8 (no esquivar, script de acción humana, `human_action -> ...`)"; (2) el leader aplica R140/R141 desde este spec; (3) al lanzar al reviewer (T49 paso 4), el prompt incluye la revisión de R143/R144 si hubo scripts. T54 va la primera del orden para que cualquier relanzamiento del implementer ya cargue la regla.

### Alternativas descartadas (v8)

1. **Script dentro de `specs/<name>/`** (p. ej. `specs/<name>/human_actions/`): el guard lo bloquea al `implementer` (sonda); habilitarlo exige cambiar `agent_write_paths` (ruta protegida, R61), repetir R96/R97 y ampliar P1-P14. Descartada.
2. **Que el leader genere el script:** el leader también puede escribir `progress/`, pero no tiene el contexto de la task ni debe implementar (CLAUDE.md: coordina, no implementa). Descartada.
3. **Script bash/PowerShell o envoltorio `.sh` + `.ps1`:** dos implementaciones que mantener y no portable a la vez a Windows, Linux y macOS; contradice la migración a Node (R1). Descartada.
4. **Usar `HARNESS_BYPASS=1` lanzado por el humano para relanzar al implementer:** desactiva el guard para TODA la sesión del agente, no solo para la operación; el humano lo rechazó explícitamente en el pedido. Descartada.
5. **Que el humano haga los cambios a mano a partir de una lista en `process_implementer.md`:** no es reproducible ni revisable con hash, ni idempotente. Descartada.
6. **Plantilla versionada (p. ej. `scripts/human_action_template.mjs`):** añadiría un archivo del harness (cambia la lista de R77 y el alcance) para algo que hoy no tiene uso previsto (T32, T43 y T44 los hace el implementer directamente). El contrato vive en `docs/enforcement.md` y el esqueleto en este design. Queda como duda para el humano.
7. **Borrar el script nada más ejecutarlo:** el reviewer no podría verificarlo (ver "Retención"). Descartada.

### Riesgos v8

1. **Evasión deliberada** (`env -u CLAUDECODE node <script> --apply` por un agente): mitigada por R129/R140 y detectable en revisión (R143: la ejecución debe constar como del humano en `history.md`), pero no imposible; queda documentada como limitación (R146).
2. **El humano ejecuta el script dentro de Claude Code** (p. ej. con `!` en el prompt): `--apply` sale con código 2 por `CLAUDECODE` (R139). Es el comportamiento buscado; el leader le indica "en su propia terminal".
3. **Falso `[SKIP]` de `replace`** si el texto nuevo ya existía en el archivo: lo evita la comprobación del modo prueba antes de entregar el script (debe decir "sustituiría").
4. **Borrado sin preparar en git** (`fs.rmSync` no hace `git rm`): el leader lo incluye en el commit. Por eso la postcondición de R142 se comprueba en el árbol de trabajo (`ls` falla; `git status --porcelain -- <ruta>` solo muestra borrados), no con `git ls-files`, que sigue listando los archivos hasta ese commit. Si una task exige `git ls-files <ruta>` vacío (p. ej. T43), esa comprobación se hace después del commit del leader o se da por cumplida con la de `git status`, anotándolo.

### Trazabilidad v8 (R ↔ tasks ↔ comprobación)

| R | Tasks | Comprobación (checklist R98) |
|---|---|---|
| R129, R130, R131, R132 | T54 | lectura de la regla dura en `.claude/agents/implementer.md`; `grep -n "human_action\|progress/human_actions\|HARNESS_BYPASS" .claude/agents/implementer.md`; frontmatter idéntico (R72) |
| R142 | T54 | lectura del sub-paso d. del paso 4; si en esta feature hubo script, la sección "Acciones humanas" de `process_implementer.md` tiene la postcondición comprobada |
| R145 | T54, T55 | lectura del paso 8 de `implementer.md` y de la última frase de la instrucción de `leader.md`; al cerrar, `ls progress/human_actions/<name>` falla |
| R133-R139 | T59 | script de ejemplo copiado del esqueleto en una raíz temporal del scratchpad (`<tmp>/harness.json`, `<tmp>/progress/human_actions/demo/T0.mjs`): imports solo `node:` (grep); sin argumentos → `[DRY-RUN]`, ningún archivo cambia (listado y contenido antes/después), código 0; `--apply` con `CLAUDECODE` → 2 sin cambios; `--apply` sin `CLAUDECODE` → `[OK]` y resumen, código 0; segunda ejecución → solo `[SKIP]`, 0; rutas `../x`, `/x`, `C:/x`, `a\\b`, `a/*`, `.`, `a//b`, `.git/x` y una carpeta enlazada fuera de la raíz (si el sistema permite crear el enlace) → 2 sin cambios; argumento `--force` → 2; `OPERATIONS = []` → 2; `replace` con 0 y con 2 apariciones → `[FAIL]`, siguientes `[NO EJECUTADA]`, 1; script fuera de `progress/human_actions/<x>/` → 2; un archivo fuera de `OPERATIONS` intacto en todos los casos |
| R140, R141 | T55 | lectura de la instrucción en `.claude/agents/leader.md`; `grep -n "Acciones que el guard bloquea" .claude/agents/leader.md`; frontmatter idéntico (R72) |
| R143, R144 | T56 | lectura del párrafo del paso 4 de `.claude/agents/reviewer.md`; `git diff -- .claude/agents/reviewer.md` solo muestra las zonas de R122/R123 y este párrafo; `grep -n "tests/" .claude/agents/reviewer.md` sigue vacío (R122) |
| R146 | T57 | `grep -n "Acciones bloqueadas: las ejecuta el humano" docs/enforcement.md` posterior a "Salida de emergencia"; lectura del contrato; línea en "Limitaciones conocidas" |
| R147 | T58 | `grep -n "Scripts de acción humana" docs/verification.md`; lectura |
| R129-R145 (uso real) | T32, T43, T44, T49 y cualquier task bloqueada | si alguna task generó script: entradas en `process_implementer.md` > "Acciones humanas", en `history.md` (leader, R141) y en `process_reviewer.md` (R143); si ninguna lo generó, `process_implementer.md` lo dice expresamente ("ninguna acción bloqueada") |
