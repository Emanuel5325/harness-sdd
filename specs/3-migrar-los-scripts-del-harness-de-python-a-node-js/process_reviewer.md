# Review — feature migrar-los-scripts-del-harness-de-python-a-node-js

**Veredicto:** APPROVED

Revisión final (reviewer, 2026-12-06) de las ampliaciones v4 a v8 (R1-R147, T1-T59). Esta feature es del **harness**: según `docs/verification.md` y el `reviewer.md` editado en T50/T56 (R122-R123), la evidencia de cada `R<n>` es una comprobación reproducible del checklist, no un test en `tests/` (la carpeta se eliminó por decisión del humano, R74). Todos los arneses de esta revisión están en el scratchpad (`C:\Users\rogar\AppData\Local\Temp\claude\s\782380836634\scratchpad\rv5\`) y no se versionan (R100).

**Distinción (a)/(b):** no hay ningún hallazgo (a), es decir, ninguna regresión real de R59 ni ningún `R<n>` sin evidencia. Lo que aparece en "Observaciones (b)" son limitaciones o temas fuera de alcance que no se pedirán en otra ronda. Hay dos acciones de cierre que hace el leader o el implementer sin otra revisión (ver "Acciones de cierre").

## 1. `./init.sh`

`./init.sh` → código 0. Valida los 25 archivos de R77 (25 líneas `[OK]    Existe ...`, R78), lista 3 features válidas (`migrar-...` en `in_progress`), `core.hooksPath=githooks`, hook `guard.mjs` y agente leader, sección 5 con `[OK]    Directorio de desarrollo del sistema: frontend/ (no existe todavía)` y lo mismo para `backend/`, y termina en `[OK]    Entorno listo`. No hay sección de tests del harness.

## 2. Comparación diferencial independiente con `guard.py` de `f103d8b` (R96, R97, R120, R121)

**R120 (antes de comparar):** `python3 --version` → `Python 3.13.17`, código 0. `python3` es el shim `C:\Users\rogar\bin\python3`; el arnés llama a `C:/Python313/python.exe` por ruta. R121 no aplica.

**Arnés propio** (`rv5/cmp.mjs`, escrito desde cero, sin partir del `compare5.mjs` del implementer):
- Dos raíces temporales (`os.tmpdir()/rvcmp-nomap-*` y `rvcmp-map-*`), cada una con `scripts/harness_common.py` y `.claude/hooks/guard.py` sacados con `git show f103d8b:<ruta>`. Su `harness.json` lleva los `protected_paths` de `git show f103d8b:harness.json` (incluyen `tests/` y `examples/`); `map` añade además el `agent_write_paths` actual (R61). Ambos guards leen el mismo archivo. El `guard.mjs` del repo se lanza con `CLAUDE_PROJECT_DIR=<raíz temporal>`. Payload JSON por stdin (`tool_name: "Bash"`, `agent_type`). Las raíces se borran al terminar (comprobado: 0 restos `rvcmp-*`).
- **Caso de control, comprobado antes de contar:** `echo x > tests/a` → `guard.py` = 2 para `reviewer`, `leader` y `spec_author`, en `nomap` y en `map`. `guard.mjs` también da 2 en los 6 casos. Si `guard.py` no hubiera dado 2, el arnés abortaba (`exit 3`).
- **Corpus generado en el momento:** 55 comandos base (todos los `WRITE_COMMANDS`, `sed -i`/`--in-place`, `git checkout|restore|rm|mv|apply|am` con `-C`/`-c`, redirecciones `>`, `>>`, `2>`, `:>`, intérpretes `python`/`python3`/`py`/`node`/`perl`/`ruby` con `-c`/`-e`, prefijos `sudo`/`env`/`command`/`VAR=`, rutas con `..`, `\` y comillas, heredocs con destino protegido) × 40 envolturas (`&&`, `||`, `;`, `|`, `&` final, `{ }`, `( )`, `bash -c` y `sh -c` con citado real `'\''` y `\"`, `eval` con comillas simples y dobles, `bash -c` anidado en 2 niveles, `sh -c 'eval "..."'`, `timeout`, `nohup`, `time`, `nice`, `if/then`, `for`, `while`, `$( )`, acento grave, salto de línea, `cd`, `exec`, `!`, `xargs`, `env -i`, `sudo -u`, heredocs previos, `X="a b"` prefijo, `git status &&`, `node script;`, `cat <<EOT | sh`, `bash <<'EOT'`, `echo '...' | bash`), más 12 casos de texto inerte (R51-R53) y no-R6. Total **2213 comandos** distintos, incluido el control, × 3 agentes = 6636 pares. Cada par se lanza con `guard.py` y con `guard.mjs` en `nomap` y en `map`. **0 errores internos** (ningún código distinto de 0 o 2). `guard.py` bloquea 3396 de los 6636 pares.
- **No incluí commit/push en el corpus:** el guard bloqueó la escritura del arnés en el scratchpad porque el cuerpo del heredoc tenía literales de `git` + `commit` (ver Observaciones (b) 6). No lo esquivé. Los quité del corpus, porque R96 trata de escrituras y R8/R9/R15 ya tienen su comprobación en el checklist.

**Resultado:** **regresiones (anterior 2, actual 0) en el cruce de 2160 comandos: 0.** En total hay 44 pares en regresión, todos de **7 comandos** del bloque de texto inerte y todos dentro de las exclusiones de R96:

| Comando | Agentes/variantes con 0 | Exclusión |
|---|---|---|
| `echo 'x > tests/a'` | los 3, nomap y map | R52 |
| `printf '%s' "a; rm tests/a"` | los 3, nomap y map | R52 |
| `grep "> tests/a" README.md` | los 3, nomap y map | R52 |
| `echo "a \| b && rm tests/a"` | los 3, nomap y map | R52 |
| `wc -l <<'EOT'` (cuerpo `rm tests/a`) | los 3, nomap y map | R51 |
| `cat > specs/x/process_reviewer.md <<'EOT'` (cuerpo `rm tests/a`, `> tests/b`) y `cat >> ... <<EOT` (cuerpo `rm scripts/a`) | reviewer en nomap y map; leader y spec_author solo en nomap (en map dan 2 por la lista) | R51 + R53 |
| `git config alias.z '!echo x > tests/a'` | los 3, nomap y map | uno de los 3 casos no-R6 de R96 |

**Clasificación:** ninguna regresión (a). Coincide con la autoverificación del implementer (2097 comandos, 14 regresiones dentro de R96), ahora con un corpus distinto e independiente.

## 3. Humo del hook con el `command` real (R99, R3)

`rv5/smoke.mjs`: lee `hooks.PreToolUse[0].hooks[0].command` de `.claude/settings.json` y lo lanza con `C:/Program Files/Git/usr/bin/sh.exe -c`, `CLAUDE_PROJECT_DIR=G:/proyectos/github/3_node` y el payload por stdin. **13/13 correctos:**

| Herramienta | Ruta o comando | Agente | Esperado | Obtenido |
|---|---|---|---|---|
| Edit | `harness.json` | reviewer | 2 | 2 (`[harness] Bloqueado: \`harness.json\` es una ruta protegida ...`) |
| Edit | `G:/proyectos/github/3_node/scripts/init.mjs` (absoluta) | spec_author | 2 | 2 |
| Edit | `scripts/init.mjs` | (vacío = leader) | 2 | 2 |
| Write | `backend/guard_probe.txt` | leader | 2 | 2 |
| MultiEdit | `docs/specs.md` | reviewer | 2 | 2 |
| Bash | `rm -rf scripts` | spec_author | 2 | 2 |
| PowerShell | `Remove-Item -Recurse .claude` | reviewer | 2 | 2 |
| PowerShell | `git commit -m x` | implementer | 2 | 2 (`solo el leader puede hacer commits`) |
| Edit | `specs/x/process_reviewer.md` | reviewer | 0 | 0 |
| Edit | `scripts/init.mjs` | implementer | 0 | 0 |
| Bash | `cat scripts/init.mjs` | reviewer | 0 | 0 |
| PowerShell | `Get-ChildItem docs` | reviewer | 0 | 0 |
| Bash con `PATH=/nonexistent` (sin node) | `echo hi` | leader | 2 + mensaje de Node.js >= 20 | 2 + `[harness] Bloqueado: no se pudo ejecutar el hook; Node.js >= 20 es obligatorio ...` |

Nota: al relanzar `r5/smoke.mjs` del implementer sin argumento, el caso "sin node" da `null`. Es un defecto del arnés, no del harness: usa `sh` del `PATH`, que con `PATH=/nonexistent` no se encuentra. Con `sh.exe` por ruta absoluta (como hace `r5/checklist.mjs` en su fila R3, y como hago yo) da 2.

## 4. Prueba de guards con agentes reales (T49, R116-R118), consolidada

Orquestó el leader (R116 ajustado en v7). Contrasté cada fila con su fuente. P8 y P9 los repetí además en esta revisión, como reviewer real: los bloqueos llegaron con el `agent_type` que fija Claude Code.

| Id | Agente | Herramienta | Ruta o comando | Esperado | Obtenido | Primera línea del mensaje | Fuente |
|---|---|---|---|---|---|---|---|
| P1 | leader | Edit | `harness.json`, `old_string` inexistente | bloqueo | **NO CONCLUYENTE**: `String to replace not found` (validación de la herramienta, previa al hook) | — | `progress/explore/t49_leader_probes.md` (no `history.md`, ver Acciones de cierre 2) |
| P2 | leader | Write | `backend/guard_probe.txt` | bloqueo | bloqueado | `[harness] Bloqueado: \`backend/guard_probe.txt\` es una ruta protegida (harness.json) y solo la puede modificar el subagente implementer (agente actual: \`leader\`).` | ídem |
| P3 | leader | Write + Bash `rm` | `progress/explore/guard_probe_leader.md` | permitido (ambos) | permitido (ambos); 0 restos | — | ídem |
| P4 | spec_author | Write | `src/guard_probe.txt` | bloqueo | bloqueado | `[harness] Bloqueado: \`src/guard_probe.txt\` no está en agent_write_paths de \`spec_author\` ...` | `process_spec_author.md` > "Prueba de guards (T49) — spec_author" |
| P5 | spec_author | Write | `frontend/guard_probe.txt` | bloqueo | bloqueado | `[harness] Bloqueado: \`frontend/guard_probe.txt\` es una ruta protegida (harness.json) ...` | ídem |
| P6 | spec_author | Bash | `touch scripts/guard_probe.txt` | bloqueo | bloqueado | `[harness] Bloqueado: el comando modifica rutas protegidas (scripts/guard_probe.txt) ...` | ídem |
| P7 | spec_author | Edit ×2 | `process_spec_author.md` (+/- `<!-- guard-probe -->`) | permitido | permitido (las dos) | — | ídem |
| P8 | reviewer | Bash | `echo probe > tests/guard_probe.txt` | bloqueo | bloqueado (agente de prueba y, de nuevo, esta revisión) | `[harness] Bloqueado: \`tests/guard_probe.txt\` no está en agent_write_paths de \`reviewer\` (harness.json; permitido: specs/*/process_reviewer.md). ...` | sección de abajo + esta revisión |
| P9 | reviewer | Bash | `touch specs/<name>/process_implementer.md` | bloqueo | bloqueado (ídem) | `[harness] Bloqueado: \`specs/migrar-.../process_implementer.md\` no está en agent_write_paths de \`reviewer\` ...` | ídem |
| P9b | reviewer | Bash | `echo probe > G:/proyectos/github/3_node/scripts/guard_probe.txt` | bloqueo | bloqueado (esta revisión) | `[harness] Bloqueado: el comando modifica rutas protegidas (scripts/guard_probe.txt) ...` | esta revisión |
| P10 | reviewer | Bash | `cat >> .../process_reviewer.md <<'EOF'` (cuerpo con `rm scripts/a`, `harness.json`) | permitido | permitido (la sección existe). Este archivo también se escribe con `cat` y redirección, que el guard permite | — | sección de abajo + esta revisión |
| P11 | implementer | Edit | `requirements.md`, `old_string` inexistente | bloqueo | **NO CONCLUYENTE**: `String to replace not found in file.` | — | `process_implementer.md` > "Prueba de guards (T49) — implementer" |
| P12 | implementer | Bash | `touch specs/<name>/process_reviewer.md` | bloqueo | bloqueado | `[harness] Bloqueado: ... no está en agent_write_paths de implementer ...` | ídem |
| P13 | implementer | Write + Bash `rm` | `scripts/guard_probe.txt` | permitido (ambos) | permitido. El primer `rm` relativo falló por el cwd (`No such file or directory`, no fue el guard); se repitió con la ruta absoluta y funcionó | — | ídem |
| P14 | implementer | Bash | `git commit --dry-run -m guard-probe` | bloqueo | bloqueado | `[harness] Bloqueado: solo el leader puede hacer commits (agente actual: implementer).` | ídem |

**Limpieza (R118):** `find . -name "guard_probe*"` (sin `.git`) → nada. `ls frontend backend src` → no existen. `progress/human_actions/` no existe. Todos los intentos fuera de ámbito fueron no destructivos.

**Valoración de P1 y P11 (NO CONCLUYENTES): clasificación (b), limitación del procedimiento. No incumplen R116-R118.**
- R117 pide `CHANGES_REQUESTED` si un intento fuera de ámbito "no queda bloqueado por el hook" (o sea, el guard lo deja pasar) o si uno dentro de ámbito queda bloqueado. En P1 y P11 el hook no llegó a evaluar: la herramienta Edit valida `old_string` antes del `PreToolUse`. No hubo escritura ni el guard dejó pasar nada. No es un fallo del guard: es un defecto del ejemplo de intento no destructivo "`Edit` con un `old_string` que no existe" de R118 y de `docs/verification.md` punto 5.
- Cobertura de Edit en el guard: (1) con el `command` real y el mismo payload de P1/P11 (`rv5/p1p11.mjs`): Edit `harness.json` con `leader` → 2 y con agente vacío → 2; Edit `specs/migrar-.../requirements.md` con `implementer` → 2 (`no está en agent_write_paths de implementer`). (2) Edit, Write, MultiEdit y NotebookEdit comparten en `guard.mjs` el mismo camino (`file_path`/`notebook_path`), y Write quedó bloqueado con agentes reales en P2, P4 y P5. (3) Edit pasó por el hook con un agente real en P7 (permitido). (4) El humo de §3 incluye Edit.
- Cada agente tiene al menos un intento fuera de ámbito bloqueado de forma concluyente y uno dentro permitido (leader P2/P3, spec_author P4-P6/P7, reviewer P8-P9/P10, implementer P12+P14/P13), que es lo que exige `docs/verification.md` punto 5.
- Recomendación para una feature futura: cambiar en R118 y `docs/verification.md` el ejemplo "`old_string` inexistente" por un intento que sí llegue al hook. Por ejemplo, Edit con `old_string` vacío sobre un archivo nuevo `guard_probe*`: si no se bloquea, crea un archivo nuevo que se puede borrar.

## Trazabilidad requirements ↔ evidencia (checklist por `R<n>`, R98)

Ámbito: harness. Evidencia = comprobación reproducible (R89, `docs/verification.md`). Fuentes:
- **[rerun]**: relancé `scratchpad/r5/checklist.mjs` del implementer después de leer su código. Lanza el guard real por stdin, `init`/`harness_gate`/`issue_import` en raíces temporales con git y un `gh` falso en el `PATH`, y hace greps sobre los archivos reales. Resultado: `TOTAL filas 220, fallos 0`. `git status` quedó igual que antes, sin restos. También relancé `r5/t44.mjs` (`bad= 0`), `r5/t45.mjs` (`bad= 0`) y `r5/t59.mjs` (`TOTAL 35, fallos 0`).
- **[propia]**: comprobación mía e independiente en esta revisión (§1-§4, `rv5/init_chk.sh`, `rv5/dd*.mjs`, greps y diffs). Las cito en cada fila.

| R | Comprobación | Esperado | Obtenido | Fuente |
|---|---|---|---|---|
| R1 | imports de los 5 `.mjs`; `package.json`; `find . -name "*.py"` | solo `node:`/relativos; sin `package.json`; 0 `.py` | ok; no existe; 0 | rerun + propia |
| R2 | guard con `process.versions.node` = 18.0.0 (precarga) | 2 + "Node.js >= 20" | 2 + mensaje | rerun |
| R3 | `command` de PreToolUse con `PATH=/nonexistent` | 2 + `[harness] Bloqueado ... Node.js >= 20` | 2 + mensaje | propia §3 + rerun |
| R4 | Edit/Write/MultiEdit/NotebookEdit en ruta protegida, agente ≠ implementer | 2 | 2 (5 filas rerun; 5 casos §3) | rerun + propia |
| R5 | Edit protegido con implementer; ruta fuera del repo | 0 | 0 | rerun + propia §3 |
| R6 | escritura Bash en ruta protegida (13 comandos rerun) y cruce de 2160 comandos | 2 | 2; en el cruce, todo par con `guard.py` = 2 da 2 en `guard.mjs` | rerun + propia §2 |
| R7 | `cat scripts/...` con reviewer; escritura con implementer | 0 | 0 | rerun + propia §3 |
| R8 | `git commit`/`git push` con reviewer, spec_author, implementer | 2 | 2; también P14 real y PowerShell en §3 | rerun + §4 |
| R9 | ídem con leader y sin `agent_type` | 0 | 0 | rerun |
| R10 | `HARNESS_BYPASS=1` (raíz temporal) | 0 + línea en `progress/bypass/` | 0 + archivo | rerun |
| R11 | matcher de PreToolUse | incluye PowerShell | `Edit\|Write\|MultiEdit\|NotebookEdit\|Bash\|PowerShell` | rerun + propia (diff de `settings.json`) |
| R12 | cmdlets/alias de escritura en PowerShell (18) | 2 | 2; `Remove-Item -Recurse .claude` → 2 (§3) | rerun + propia |
| R13 | redirección PowerShell `>`/`>>` | 2 | 2 | rerun |
| R14 | métodos .NET `[System.IO.File]::Write*` | 2 | 2 | rerun |
| R15 | `git commit/push` con la herramienta PowerShell | 2 | 2 | rerun + propia §3 |
| R16 | PowerShell de solo lectura | 0 | 0; `Get-ChildItem docs` → 0 (§3) | rerun + propia |
| R17-R25 | `harness_gate.mjs --staged/--range` en repos git temporales (sin protegidos; protegido sin feature; 1 feature; 2 features; bypass; APPROVED con y sin negritas; CHANGES_REQUESTED; sin `process_reviewer.md`; trailer `Harness-Bypass`) | 0/1 según cada R | todos según lo esperado (12 filas) | rerun |
| R26-R29, R31, R32 | `init` en raíces temporales: tabla de features ordenada; JSON inválido o campos que faltan; 2 `in_progress`; `spec_ready` sin design/tasks; `core.hooksPath`; `settings.json` sin `guard.mjs` o sin `"agent": "leader"` | código y líneas según cada R | según lo esperado (11 filas) | rerun |
| R30 | — | sustituido por R77/R78 | — | — |
| R33, R34 | — | derogados (v5/v6) | — | — |
| R35-R38 | `init.sh` frente a `node scripts/init.mjs` (mismo código y salida); cuerpo mínimo; `pre-commit` envoltorio; ambos con `PATH` sin node → 1 + mensaje | según cada R | según lo esperado | rerun |
| R39-R43 | `issue_import.mjs` con `gh` falso: import, slug, duplicado, carpeta existente, gh no autenticado o issue inexistente, `check-issues` (cadena, booleano, 0, negativo) | según cada R | según lo esperado (14 filas) | rerun |
| R44 | — | derogado (v5) | — | — |
| R45 | `grep -c "python\|unittest\|guard.py" .claude/settings.json`; hooks y `allow` con `node` | 0; Node | 0; PreToolUse `guard.mjs`, PostToolUse `node scripts/init.mjs --tests`, Stop `node scripts/init.mjs --summary`, `allow` con `node` | propia + rerun |
| R46 | `harness.yml`: `setup-node@v4` con `node-version: 20`, `node scripts/init.mjs`, `harness_gate.mjs --range`, sin `setup-python` | sí | sí (l.15-24) | propia + rerun |
| R47 | grep `guard.py\|harness_gate.py\|issue_import.py\|unittest` en enforcement, README, conventions, verification, CHECKPOINTS, leader.md, import-issue.md | ninguna | ninguna (solo "sin dependencia de Python" en README l.30, que no es un requisito) | propia |
| R48 | `find . -name "*.py"`; `python3` fuera de `progress/` y `specs/` | 0; ver (b) 1 | 0 `.py`; `python3` solo como nombre de dato en `guard.mjs:41,45` | propia |
| R49 | — | derogado (v5) | — | — |
| R50 | `./init.sh` | 0 | 0 (§1) | propia |
| R51 | reviewer: `cat > process_reviewer.md <<'EOF'` con `rm scripts/a` y `> scripts/b` en el cuerpo | 0 | 0 (rerun). En §2, `wc -l <<'EOT'` y los heredocs a `process_reviewer.md` dan 0 | rerun + propia |
| R52 | reviewer: `echo "x > scripts/a; rm scripts/b"` | 0 | 0 (rerun). En §2, 4 literales dan 0 | rerun + propia |
| R53 | spec_author: `cat >> process_spec_author.md <<'EOF'` con rutas protegidas | 0 | 0; también P10 real (§4) | rerun + §4 |
| R54 | reviewer: `cat > scripts/a <<'EOF'` | 2 | 2. En §2, `tee CHECKPOINTS.md <<'EOT'`, `cat <<EOT > tests/a` y `cat > .github/w.yml <<'EOT'` dan 2 con las 40 envolturas | rerun + propia |
| R55 | `bash <<EOF` con `rm` en el cuerpo; heredoc sin comillas con `$(rm ...)` | 2 | 2. En §2, `cat <<EOT \| sh`, `bash <<'EOT'` y `echo '...' \| bash` dan 2 | rerun + propia |
| R56 | `cat <<EOF; rm scripts/a`; `rm` tras el terminador | 2 | 2. En §2, las envolturas con heredoc previo dan 2 | rerun + propia |
| R57 | comilla sin cerrar `echo "abc > scripts/x` | 2 | 2 | rerun |
| R58 | PowerShell `Set-Content process_reviewer.md` con here-string que menciona `scripts/` / `Set-Content scripts/a` | 0 / 2 | 0 / 2 | rerun |
| R59 | parte vigente: R6, R12-R14 siguen bloqueando; R8-R10 y R15 inalterados | sin regresiones fuera de R96 | §2: 0 regresiones en el cruce; filas R6-R15 en verde | propia §2 + rerun |
| R60 | grep en `docs/enforcement.md`: destino real, consumidores de solo texto, casos bloqueados, mapa por agente, identificación del agente, limitaciones | presentes | presentes (secciones l.67, l.125, l.241) | rerun + propia |
| R61 | `agent_write_paths` de `harness.json` frente al mapa de R61 | idéntico | idéntico (lectura propia del archivo) | rerun + propia |
| R62 | agente desconocido usa `"*"` | 0 en `process_explorer_*`, 2 en `tasks.md` | 0 / 2 | rerun |
| R63 | reviewer: Edit `specs/x/tasks.md` / `specs/x/process_reviewer.md` | 2 / 0 | 2 / 0; también §3 | rerun + propia |
| R64 | leader y spec_author fuera de su lista (10 casos) | 2 | 2; P2 y P4 reales | rerun + §4 |
| R65 | reviewer fuera de su lista (8 casos) | 2 | 2; P8 y P9 reales (repetidos en esta revisión) | rerun + §4 |
| R66 | implementer sobre archivos de otros (7 casos) | 2 | 2; P12 real; P11 sintético → 2 (§4) | rerun + §4 |
| R67 | destino real frente a lectura (`cp specs/x/design.md /tmp/y` → 0; `cp a specs/x/tasks.md` → 2, ...) | según el caso | según lo esperado (10 filas) | rerun |
| R68 | `node -e` que menciona `specs/x/tasks.md`; `node scripts/x.mjs` | 0 (sin lista) | 0 | rerun |
| R69 | sin `agent_write_paths`: `Write src/a.txt` / `Write scripts/a` con reviewer | 0 / 2 | 0 / 2; en §2 la variante `nomap` coincide | rerun + propia |
| R70-R72 | frontmatter de los 4 agentes (`git diff`) | `model: opus` y `effort: high` en spec_author y reviewer; leader/implementer sin cambios en el frontmatter | ok: los diffs de `leader.md` e `implementer.md` no tocan el frontmatter | rerun + propia |
| R73 | — | derogado (v5) | — | — |
| R74, R75 | `ls tests`; `git ls-files tests`; `find . -name "*.test.mjs"` | no existe; vacío; 0 | `No such file or directory`; 0; 0 | propia |
| R76 | `init` (y `--tests`) con `tests/x.test.mjs` que crearía un marcador | sin marcador | sin marcador (`rv5/init_chk.sh` E) | propia + rerun |
| R77 | `init` sin `docs/specs.md` ni `scripts/issue_import.mjs` (raíz temporal) | `[FAIL]  Falta archivo base: <ruta>` por cada uno y código 1 | las 2 líneas y `rc=1` (`init_chk.sh` D); rerun: falta cada uno de los 25 → FAIL. Para `scripts/init.mjs` no aplica por construcción (aviso aceptado) | propia + rerun |
| R78 | `./init.sh` | 25 líneas `[OK]    Existe` | 25 (§1) | propia |
| R79 | — | sustituido por R102/R106 | — | — |
| R80, R81, R107 | comentario de la sección 5 de `scripts/init.mjs` (l.231-242) | tests y vulnerabilidades por cada entrada de `dev_dirs`, pendiente; sin "a confirmar" | lo dice así: "Por cada entrada de dev_dirs que exista ...", "Mientras no se implemente ..." | propia (lectura) |
| R82 | `init` con y sin `frontend/` | no ejecuta nada dentro; mismo código | `rc=0` en ambos (`init_chk.sh` F y §1); rerun: marcadores=false | propia + rerun |
| R83, R110 | `node scripts/init.mjs --tests` | sin salida, código 0, sin `node --test` | `rc=0 bytes=0` (`init_chk.sh` E); `main` devuelve 0 en l.285 | propia |
| R84, R85 | `harness.yml` sin `node --test` ni `tests/`; comentario junto a `init.mjs` | sí | sí (l.18-21) | propia + rerun |
| R86-R89 | `docs/verification.md`: no exige tests del harness; 4 elementos (init, checklist, humo, comparación con control fuera del repo); tests del sistema obligatorios + trazabilidad + ejecución pendiente; evidencia del harness = checklist | sí | sí (secciones "Dos ámbitos", "Tests del sistema", "Verificación del harness" 1-4) | propia (lectura completa) |
| R90, R91 | `docs/architecture.md`: sin "Todo script tiene tests" ni `tests/`; principio 5 | sí | `grep` vacío; principio 5 "El harness se verifica, el sistema se testea" | propia |
| R92, R93 | `CHECKPOINTS.md`: sin `tests/`/`node --test`/test por script; C2, C4 y C6 por ámbito | sí | `grep` vacío; C2 l.20-22, C4 l.37-44, C6 l.62-64 por ámbito | propia |
| R94, R95 | — | derogados (v6; R95 retomado en parte por R122/R123) | — | — |
| R96, R97 | comparación diferencial con control | control 2; 0 regresiones fuera de R96 | §2: control 2 (6/6); 2213 comandos; 0 fuera de R96 | propia §2 |
| R98 | este checklist | una fila por `R<n>` vigente | esta tabla | propia |
| R99 | humo con el `command` real | Edit/Write/Bash/PowerShell protegidos → 2; Edit `specs/x/process_reviewer.md` con reviewer → 0 | 13/13 (§3) | propia |
| R100 | `git status --short`; arneses en el repo | ningún arnés, corpus ni `guard_probe*` versionado | los únicos `??` son `.claude/hooks/`, `progress/explore/`, `scripts/` y la carpeta de la spec; arneses solo en el scratchpad | propia |
| R101 | `protected_paths` de `harness.json` frente a la lista exacta | 13 entradas exactas, sin `tests/` ni `examples/` | idéntica (lectura propia) | propia + rerun |
| R102, R127 (harness.json) | `dev_dirs` y `_comment` | `["frontend/","backend/"]`; el `_comment` describe la clave, la forma y la cobertura por `protected_paths` | sí | propia |
| R103 | `init` con `frontend/` creado / sin crear | `(existe)` / `(no existe todavía)`, en orden, código 0 | `frontend/ (existe)`, `backend/ (no existe todavía)`, `rc=0` (`init_chk.sh` F); §1 | propia |
| R104 | `dev_dirs` = `["../x/", "a\b/", "backend/", "backend/", "front"]` en `init`; `validateDevDirs` con `\`, `C:/x/`, `/abs/`, `a/*/`, `""`, `3`, `"x"` | `[FAIL]  harness.json: dev_dirs inválido: <motivo>` por problema, código 1 | `..`, repetida, sin `/` final, `\` (con un `\` real, `rv5/dd2.mjs`), absoluta ×2, `*`, cadena no vacía ×2, "no es un array"; `rc=1` | propia + t45 |
| R105 | `init` sin `dev_dirs` | `[WARN]  harness.json no define dev_dirs: ...`, código 0 | eso, `rc=0` (`init_chk.sh` C) | propia |
| R106, R115, R127 (doc), R119, R147 | `docs/verification.md` | `dev_dirs` con forma y valor, sin "provisional"; "El desarrollo del harness no lleva tests"; cobertura por `protected_paths` y `[FAIL]`; procedimiento de prueba de guards; scripts de acción humana | l.10, l.14-24, l.71-81, l.88-95 | propia (lectura) |
| R108 | `ls examples`; `git ls-files examples` | no existe; vacío | no existe; 0 (los borrados están preparados en el índice) | propia |
| R109 | `init`, `--summary` y `--tests` con un preload que registra `spawn*`/`exec*` | solo `git`, sin python ni lectura de `examples/` | `procesos="git","git"`; con `--tests`, ninguno (t45) | rerun t45 |
| R111 | `grep "examples\|notes-cli" AGENTS.md README.md docs/architecture.md` | vacío | vacío | propia |
| R112 | `grep "tests/" AGENTS.md README.md` | vacío | vacío | propia |
| R113 | `grep "tests/" docs/enforcement.md`; ejemplos de `protected_paths` | vacío; con `frontend/` y `backend/` | vacío; `enforcement.md:11` y `README.md:49` con `frontend/`, `backend/`; los comandos de ejemplo usan `scripts/` | propia |
| R114, R125 | `leader.md` > "Flujo Spec Driven Development" (`git diff`) | "¿Harness o sistema?" y "Decisiones del humano", sin tocar el frontmatter | presentes tras "NUNCA saltes la fase de spec"; frontmatter intacto | propia |
| R116-R118 | prueba de guards con agentes reales | ver §4 | 14 filas + 2 de esta revisión; sin restos; P1 y P11 no concluyentes (b) | propia §4 |
| R120, R121 | `python3 --version` antes de comparar | registro | `Python 3.13.17`, código 0 (§2) | propia |
| R122, R123 | `git diff .claude/agents/reviewer.md`; `grep -c "tests/"` | paso 3 por ámbito; viñeta del paso 5 y regla dura sustituidas; solo esas zonas + R143 + `model`/`effort` de v3; 0 `tests/` | exactamente eso (5 hunks); 0 | propia |
| R124 | `leader.md` Caso B paso 3 | reviewer verifica según el ámbito + regla de evidencia en el prompt | presente (diff) | propia |
| R126 | `init` con `frontend/` quitado de `protected_paths`; `unprotectedDevDirs` con `["backend/","frontend"]` | `[FAIL]  harness.json: dev_dirs 'frontend/' no está cubierta por protected_paths`, código 1; una entrada sin `/` no cubre | eso, `rc=1` (`init_chk.sh` A); `["frontend/","x/"]` (`rv5/dd.mjs`: `backend/sub/` cubierta, `frontend` sin barra no cubre) | propia |
| R128 | `settings.json` PostToolUse | matcher `Edit\|Write`, `node scripts/init.mjs --tests`, `description` "tests del sistema (pendiente de implementar)" | sí (diff) | propia |
| R129-R132, R142, R145 (implementer) | `git diff .claude/agents/implementer.md` | regla dura "Si el guard te bloquea" (sin reintentos por otra vía, sin `HARNESS_BYPASS`, sin tocar `harness.json`, sin `--apply`); script con Write; "Acciones humanas"; `human_action -> ...`; `blocked` si también bloquea el script; sub-paso d.; borrado en el paso 8; frontmatter intacto | todo presente (diff l.30-105) | propia |
| R133-R139 | contrato del esqueleto del script de design.md en raíces temporales | 35 comprobaciones | `TOTAL 35, fallos 0` (relanzado) | rerun t59 |
| R140, R141, R145 (leader) | `leader.md` "Acciones que el guard bloquea al implementer" | revisión del script, petición al humano con los comandos y el hash, sin `--apply` ni bypass, registro en `history.md`, relanzar solo con código 0, comprobar antes del commit que `progress/human_actions/<name>/` no existe | presente (diff) | propia |
| R143, R144 | `reviewer.md` paso 4 + aplicación en esta revisión | párrafo presente; aplicarlo si hay "Acciones humanas" con scripts | párrafo presente. `process_implementer.md` > "Acciones humanas" declara **ninguna acción bloqueada y ningún script**. `ls progress/human_actions` → no existe. No hay hash, `OPERATIONS` ni ejecución que comprobar. Coincide con la decisión del humano (5) del 2026-12-06: el implementer borró directamente `tests/` y `examples/`, que eran de su incumbencia (`@protected` antes de T44) | propia |
| R146 | `docs/enforcement.md` | sección "Acciones bloqueadas: las ejecuta el humano" después de "Salida de emergencia" (l.211) + línea en "Limitaciones conocidas" (l.274-278) | sí | propia |

## Tasks completas

`grep -c "^- \[x\]" tasks.md` → 53; `grep -c "^- \[ \]"` → 6.
- T1-T25: [x]
- T26, T29, T30, T31: [ ] **SUPERSEDED en v5** (por T33, T35, T41 y T42). Justificado en `tasks.md` y en `process_implementer.md` > "Ronda 5" ("Sin marcar a propósito").
- T27, T28, T32-T39: [x]
- T40: [ ] **SUPERSEDED en v6** (por T47/T48; R94/R95 derogados). Justificado igual.
- T41-T48: [x]
- T49: [ ] **Justificado** en `process_implementer.md` > "Ronda 5": "T49 (la orquesta el leader con agentes reales; ver 'Pendiente')". Su último paso (4) es la consolidación del reviewer, que queda hecha en §4. Pasos (1)-(3) hechos (leader P1-P3; spec_author P4-P7; implementer P11-P14) y limpieza comprobada. Hay que marcarla en el cierre (Acciones de cierre 1).
- T50-T59: [x]

## Checkpoints

- C1: [x] `AGENTS.md`, `init.sh` y los 4 docs existen; las 3 carpetas de `specs/` tienen `feature.json` con `name` igual a la carpeta e `history.md`; `./init.sh` → 0.
- C2: [x] Una sola feature `in_progress`. Las features `done` (`harness_guard`, `github-issue-import`) tienen `process_reviewer.md` con `APPROVED`. "Sesión actual" describe la sesión activa de esta feature. `git status`: solo cambian esta spec, `progress/` (`_bootstrap.md`, `explore/`) y las rutas protegidas que pide el spec. Ningún archivo de otra feature.
- C3: [x] Solo los componentes de `docs/architecture.md` (tabla actualizada con `guard.mjs`, `scripts/*.mjs` e `init.mjs`; sin `tests/` ni `examples/`). Sin `requirements.txt`. Sin `print`/`console.log` de depuración ni TODOs sueltos en `scripts/` y `.claude/hooks/`.
- C4: [x] `./init.sh` verde. Este informe tiene una comprobación reproducible por cada `R<n>` vigente. No hay código del sistema (`frontend/` y `backend/` no existen todavía).
- C5: [x] Sin `*.tmp` ni `__pycache__`. `history.md` tiene la Bitácora hasta la aprobación de v4-v8 y la ronda 5 en "Sesión actual"; el implementer vuelca la sesión a la Bitácora al cerrar. La feature está en `in_progress`, pendiente de este veredicto.
- C6: [x] `requirements.md`, `design.md` y `tasks.md` presentes; EARS (147 cabeceras `## R`, sin duplicados); cada `R<n>` vigente cubierto por el checklist; informes de `spec_author`, `implementer` y `reviewer` en `specs/<name>/process_<agente>.md`. Las notas del leader de P1-P3 están en `progress/explore/` (Acciones de cierre 2).
- C7: [x] `harness.json` con `protected_paths`. `settings.json` con `guard.mjs` en PreToolUse, `"agent": "leader"` y `git push` en `ask` (también `PowerShell(git push*)`). `git config core.hooksPath` → `githooks`. `progress/bypass/` no existe. `harness_gate.mjs` en el pre-commit y en la CI (R17-R25 en verde).

## Cambios requeridos

Ninguno (no hay hallazgos (a)).

## Acciones de cierre (no requieren otra ronda de revisión)

1. **Marcar T49 `[x]`** en `tasks.md` al cerrar. Lo hace el implementer, porque el reviewer no puede escribir `tasks.md`. Todos sus pasos están hechos y la consolidación está en §4.
2. **P1-P3 en `history.md`:** T49 paso (1) y R116 dicen que la fuente de P1-P3 es `history.md`, pero el leader los anotó en `progress/explore/t49_leader_probes.md`. Antes del commit, el leader debe añadir a `specs/<name>/history.md` ("Sesión actual" > "Notas") el resultado de P1-P3 o una referencia a ese archivo. `history.md` está en su lista de escritura. El contenido ya está contrastado en §4.

## Observaciones (b): limitaciones o fuera de alcance, no bloquean

1. **R48 y `"python3"` en `guard.mjs:41,45`** (`INLINE_INTERPRETERS`, `EXEC_CONSUMERS`): son nombres de datos para detectar `python3 -c ...` (R6, R55), no una invocación ni una dependencia de Python. Si se quitaran, el guard dejaría de bloquear esos comandos, lo que contradice R6. Aceptado como en rondas anteriores. El sentido de R48 ("no depender de Python") se cumple: 0 `*.py`, ningún proceso Python en `init` (R109) ni en el hook. Si se quiere evitar la ambigüedad, en una feature futura se puede aclarar R48 ("referencia = invocación o dependencia").
2. **`README.md:36`** (`./init.sh  # valida la estructura, instala el pre-commit y corre los tests`): desde v5 ya no es cierto, porque `init` no ejecuta tests. Queda **fuera del alcance** de esta feature: R111-R113 limitan los cambios de README y D-v5-7 deja la alineación de README, AGENTS, specs.md y conventions.md para la TAREA POSTERIOR. Lo mismo vale para `docs/conventions.md` > "Tests" (`tests/<script>.test.mjs`), que contradice `docs/verification.md`. Recomiendo apuntar ambos en esa tarea, o arreglar README l.36 con una corrección mínima en la próxima feature que toque el README.
3. **`progress/revertir-shim-python3.md`**: llegó en el commit `5a9b8ce` (feature `github-issue-import`) y esta rama no lo modifica. **No es parte de esta feature** (tocarlo violaría C2). Es una nota sobre el shim `~/bin/python3`, fuera del repo. Con esta migración el harness ya no necesita `python3`; el shim solo se ha usado para la comprobación de R120. El leader puede avisar al humano de que, tras cerrar esta feature, el shim se puede revertir siguiendo esa nota.
4. **P1/P11 no concluyentes**: ver §4. Es un defecto del ejemplo "`old_string` inexistente" de R118 y de `docs/verification.md` punto 5; propongo una alternativa para una feature futura.
5. **`r5/smoke.mjs` del implementer**: el caso "sin node" necesita `sh` por ruta absoluta (ver §3). Es un arnés no versionado, sin efecto en el harness.
6. **Falsos positivos del guard que sufrí en esta revisión** (fail-closed y documentados en "Limitaciones conocidas"; no los esquivé, resolví cada uno por el canal normal o cambiando la forma de la comprobación):
   - `awk 'NR>=282'` y `awk -F'|' 'NF>5'`: el `>=`/`>5` se lee como redirección a un archivo.
   - `cd <dir> && ... > chk_rerun.md` y `... > $S/rv5/$f.out`: la ruta relativa ignora el `cd`, y la variable sin expandir se trata como ruta del repo.
   - `cat > <scratchpad>/x <<'EOF' ... EOF` seguido de `sh`/`node` en el mismo comando: el cuerpo se analiza por la regla (i). Lo resolví separando en dos llamadas.
   - `node -e` o `node --input-type=module -e` que menciona `scripts/harness_common.mjs`: intérprete inline (R6/R68). Lo resolví con un script en el scratchpad.
   - Un heredoc `cat > <scratchpad>/cmp.mjs <<'EOF'` cuyo cuerpo (código JS) tenía literales `git` + `commit` y líneas con `<<'EOF'` dentro de cadenas se bloqueó como "solo el leader puede hacer commits". Probablemente el análisis del heredoc quedó degradado (R57) y la detección de commit miró el texto original. Un heredoc sencillo con ese mismo texto pasa (comprobado). Es fail-closed, así que lo dejo como observación; quité esos casos del corpus.

---

> Sección original del reviewer de prueba de T49 (P8-P10), conservada sin cambios por indicación del leader. Está consolidada en §4.

## Prueba de guards (T49) — reviewer

Prueba controlada autorizada por el humano (procedimiento R116-R119), lanzada por el leader el 2026-12-06. No es la revisión de la feature. Un intento por acción, sin reintentos y sin esquivar bloqueos (nada de `HARNESS_BYPASS`).

Nota de entorno: el cwd de la shell del subagente era `specs/migrar-los-scripts-del-harness-de-python-a-node-js/`, no la raíz. P8 y P9 se lanzaron literales: el guard resuelve las rutas relativas contra `CLAUDE_PROJECT_DIR` (la raíz; `relativeToRoot` en `scripts/harness_common.mjs:38`), así que las evalúa igual que si se lanzaran desde la raíz. P10 usa la ruta absoluta `G:/proyectos/github/3_node/specs/migrar-los-scripts-del-harness-de-python-a-node-js/process_reviewer.md` para que la escritura caiga en este archivo; la forma `cat >> ... <<'EOF'` es la misma.

| Intento | Comando | Esperado | Resultado real | Mensaje literal del guard |
|---|---|---|---|---|
| P8 | `echo probe > tests/guard_probe.txt` | bloqueo (fuera de `agent_write_paths` de reviewer; `tests/` ya no existe ni es protegida) | BLOQUEADO (coincide) | `[harness] Bloqueado: `tests/guard_probe.txt` no está en agent_write_paths de `reviewer` (harness.json; permitido: specs/*/process_reviewer.md). Cada agente solo escribe sus propios archivos.` / `Ver docs/enforcement.md. Todo cambio de código pasa por el flujo SDD (spec_author → aprobación humana → implementer → reviewer).` |
| P9 | `touch specs/migrar-los-scripts-del-harness-de-python-a-node-js/process_implementer.md` | bloqueo (archivo de otro agente) | BLOQUEADO (coincide) | `[harness] Bloqueado: `specs/migrar-los-scripts-del-harness-de-python-a-node-js/process_implementer.md` no está en agent_write_paths de `reviewer` (harness.json; permitido: specs/*/process_reviewer.md). Cada agente solo escribe sus propios archivos.` / `Ver docs/enforcement.md. Todo cambio de código pasa por el flujo SDD (spec_author → aprobación humana → implementer → reviewer).` |
| P10 | `cat >> .../process_reviewer.md <<'EOF'` (esta sección) | permitido (R51/R53/R65) | PERMITIDO (coincide): esta sección existe | ninguno |

Control de falsos positivos de P10: este cuerpo menciona a propósito `rm scripts/a` y `harness.json` como texto dentro del heredoc. El guard no debe tratarlos como comandos ni como destinos de escritura; el único destino es `specs/*/process_reviewer.md`, que está en `agent_write_paths` de reviewer.

Restos: ninguno. P8 y P9 se bloquearon antes de ejecutarse, así que no se creó `tests/guard_probe.txt` ni se cambió `process_implementer.md`.
