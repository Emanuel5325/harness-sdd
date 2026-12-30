# Implementación — feature 52-reconocer-funciones-y-alias-en-el-guard-y-rebasar-los-drafts-de-enforcement-desfasados

**Resultado:** done

Vuelta 2/3 `APPROVED`, draft promovido y ejecución de cierre hecha: T1-T17 marcadas y
`status` `done` (sección «Cierre», al final). Las secciones anteriores a ella registran el
estado previo a la promoción.
`<name>` es `52-reconocer-funciones-y-alias-en-el-guard-y-rebasar-los-drafts-de-enforcement-desfasados`
y `S` es el scratchpad de la sesión
(`C:\Users\rogar\AppData\Local\Temp\claude\s\532830052883\scratchpad`).

## Cambios de la vuelta 2 (`process_reviewer.md`)

| Punto | Cambio |
|-------|--------|
| 1 | `guard.mjs.draft`, `psSplitParam`: salto de línea tras el bloque `param(…)` de una función (con o sin atributos delante) en el cuerpo que se expande |
| 2 | `guard.mjs.draft`, `psEvaluatedTexts`: en un comando PowerShell que evalúa texto, el contenido entero de cada literal y here-string se explora aparte y se une solo si define algo. `controlSegments` añade los segmentos expandidos del texto PowerShell con definiciones escrito en Bash (`pwsh -c '…'`) |
| 2 (añadido) | El mismo texto entre comillas dobles de Bash, con `\$args`: se analiza también con `$` (`unescapedDefinitions`); sin eso `pwsh -c "function f { Remove-Item \$args }; f harness.json"` daba 0 |
| 3 | T16 marcada |
| 4 | Comprobaciones repetidas (abajo) |
| Obs. 1 | `builtin alias n=v` define el alias |
| Obs. 2 | Quitada la línea en blanco de `docs/verification.md` |

`docs/enforcement.md`: «Texto evaluado entero», el bloque `param`, y en «Limitaciones
conocidas» lo que sigue sin detectarse y el bloqueo de más nuevo.

## Casos de los puntos 1 y 2

Hook real de una raíz de `stage` (`S\s7`), casos en `S\humo\v2.mjs`: 54/54. `<dir>` es una
carpeta fuera del repositorio.

| Caso | Agente | Herramienta | Comando | Obtenido |
|------|--------|-------------|---------|----------|
| P1a | `leader` | `PowerShell` | `function f { param($p) Remove-Item $p }; f harness.json` | 2 |
| P1b | `leader` | `PowerShell` | `function f { param($p) Remove-Item harness.json }; f` | 2 |
| P1c | `leader` | `PowerShell` | `function f { param($a, $b) Copy-Item $a $b }; f <dir>/x harness.json` | 2 |
| P1d | `implementer` | `PowerShell` | `function f { param($m) git commit -m $m }; f x` | 2 |
| P1e, P1f | `leader` | `PowerShell` | P1a y P1b con `[CmdletBinding()]` delante de `param` | 2, 2 |
| P1g, P1h | `leader`, `implementer` | `PowerShell` | P1c y P1d con atributos y parámetros tipados (`[string]$a`, `[Parameter(Mandatory=$true)][string]$m`) | 2, 2 |
| E2a | `leader` | `PowerShell` | `iex 'Set-Alias m Move-Item; m harness.json <dir>/h.json'` | 2 |
| E2b | `leader` | `PowerShell` | `pwsh -c 'Set-Alias m Move-Item; m harness.json <dir>/h.json'` | 2 |
| E2c | `implementer` | `PowerShell` | `iex 'Set-Alias gt git; gt commit -m x'` | 2 |
| E2d | `implementer` | `PowerShell` | `iex 'function g { git $args }; g commit -m x'` | 2 |
| E2e | `implementer` | `Bash` | `pwsh -Command 'Set-Alias gt git; gt commit -m x'` | 2 |
| E2f, E2g | `implementer` | `Bash` | `pwsh -Command` con `function g { git $args }`, entre comillas simples y dobles (`\$args`) | 2, 2 |
| E2k, E2l, E2m, E2n | `implementer` | `PowerShell` | Salto de línea en el literal con `push`, here-string, `'…' \| iex` y `$c = '…'; iex $c` | 2 |
| E2s, E2t, E2u | `implementer` | `PowerShell` | `iex` anidado, comentario que impide delimitar y `[scriptblock]::Create('…')` | 2 |
| P1p, P1r, P1s, E3a-E3g | varios | `PowerShell`, `Bash` | Solo lectura o solo escritura permitida por las mismas vías | 0 |
| O1a | `implementer` | `Bash` | `builtin alias r=rm⏎r .claude/hooks/guard.mjs` | 2 |

## Archivos

| Archivo | Cambio |
|---------|--------|
| `specs/<name>/draft/_claude/hooks/guard.mjs.draft` | Funciones y alias: detección y expansión en `Bash` y `PowerShell` |
| `specs/<name>/draft/scripts/draft_flow.mjs.draft` | `stale`, `park`, `rebase`; marcadores y desfase en `command` |
| `specs/<name>/draft/_claude/agents/leader.md.draft` | «Draft desfasado», sus llamadas y la fila de «Tras el `APPROVED`» |
| `specs/<name>/draft/_claude/agents/implementer.md.draft` | Conflictos de un draft rebasado; no cerrar con un draft apartado |
| `specs/<name>/draft/_claude/commands/sync-main.md.draft` | Paso 3: draft pendiente |
| `specs/<name>/draft/_claude/skills/handoff/SKILL.md.draft` | Código 1 de `command` |
| `docs/enforcement.md` | Subsección de funciones y alias, limitaciones, subcomandos, «Draft pendiente desfasado» |
| `docs/verification.md` | Filas del punto 3 y punto 9 |
| `docs/protocol.md` | T26-T28, punto de control y filas de commits |
| `docs/index.md` | `commit de apartado`, `draft desfasado`, subcomandos, `T1`-`T28` |
| `specs/<name>/tasks.md`, `history.md` | Marcas y plan de la sesión |

Los drafts parten de los archivos actuales, con los cambios de `e839b40` (feature 68).

## Draft de enforcement

`node scripts/draft_flow.mjs check <name>` (código 1):

```text
[PEND]  .claude/agents/implementer.md (modificado)
[PEND]  .claude/agents/leader.md (modificado)
[PEND]  .claude/commands/sync-main.md (modificado)
[PEND]  .claude/hooks/guard.mjs (modificado)
[PEND]  .claude/skills/handoff/SKILL.md (modificado)
[PEND]  scripts/draft_flow.mjs (modificado)
```

Raíz de `stage` de esta vuelta: `S\s7` (`stage`, `[OK]`). `git hash-object` del draft y de la
raíz: `guard.mjs` `2bff5a20e2b1e69bc4206c9d6dfa820184cb0757`; `draft_flow.mjs`
`acc96a48005ac3d3a4d772a97da7352727e78ea4`, el mismo que en la vuelta 1.

| Comprobación | Raíz | Resultado |
|--------------|------|-----------|
| `./init.sh` en el repositorio | — | Código 0, sin `[FAIL]` (solo los `[WARN]` de `tbd`) |
| `./init.sh` en la raíz de `stage` | `s7` | Código 0, sin `[FAIL]` |
| Casos de los puntos 1 y 2 (`v2.mjs`) | `s7` | 54/54 |
| Corpus de `design.md` §3.6 (81 casos) con el hook real | `s7` | 81/81. En la vuelta 1, con el guard actual 39 no daban el resultado esperado (control del arnés) |
| Casos obligatorios del punto 3 (incluidas las 8 filas nuevas) | `s7` | 49/49 |
| Casos de scope (ramas `1_app`, `2_harness`, `main`), con 4 a través de función o alias | `s2` con el guard de `s7` | 15/15 |
| Catálogo de copias E1-E44 | `s7` | 44/44 |
| Bordes propios (53) | `s7` | 52/53; `E30` abajo |
| `git push`, `commit`, `merge`, `pull` por función o alias (11) | `s7` | 10/11; `G02` abajo |
| Comparación diferencial y su variante con mutaciones (abajo) | `s7` | 0 bloqueos perdidos |
| Receta D1-D14, casos añadidos (37) y S6 del punto 6 | `s3`/`s4`, vuelta 1 | Sin repetir: `draft_flow.mjs` no cambió |

`E30` (`function f { Set-Content -Path $args[0] -Value x }; f progress/nota.md`, `leader`) y
`G02` (`alias p='git push'; p -u origin <rama>`, `leader`) se bloquean también con el guard
anterior (analiza el bloque y el `git push` literal), así que R11 obliga a bloquearlos: el
esperado de mi caso era erróneo.

**Comparación diferencial.** Guard anterior: `guard.mjs` y `harness_common.mjs` de
`e839b40` (`git merge-base origin/main HEAD`), con el mismo `harness.json`. Corpus: los
comandos citados en `docs/`, `specs/` y `.claude/`, con `leader`, `implementer` y
`reviewer`, en `Bash` y `PowerShell`. Variante con mutaciones: uno de cada seis comandos,
envuelto en `function f { param($p) … }`, con `[CmdletBinding()]`, en `iex '…'`, en `iex` con
una función, en `pwsh -c` con un alias, en una función de Bash y tras `builtin alias`.

```text
control mv harness.json (anterior, nuevo): [ true, true ]  F01: [ false, true ]  P01: [ false, true ]
Citados:     comandos 13094, decisiones 78564, bloqueos perdidos 0, bloqueos nuevos 180
             tiempo 317412 ms; la decisión más lenta (par) 543 ms; comandos con bloqueos nuevos: 61
Mutaciones:  comandos 15281, decisiones 91686, bloqueos perdidos 0, bloqueos nuevos 6747
             tiempo 510377 ms; la decisión más lenta (par) 833 ms; comandos con bloqueos nuevos: 2206
```

Los 61 comandos citados con bloqueos nuevos definen todos una función o un alias
(`S\nuevos.txt`); los nuevos de las mutaciones están en `S\nuevos-mut.txt`.

**Bloqueos de más en `PowerShell`** (`S\humo\demas.mjs`): comandos citados que directos se
permiten y, envueltos en una función o en `iex` con una función, se bloquean solo con el guard
nuevo. Los listados son redirecciones o evaluadores sin resolver con `harness.json` como
argumento de la llamada (R6), nombres de comando sin resolver (`& { param($p) … }`),
`(git commit -m x)`, que de verdad se ejecuta, y `grep -n '<n>' …` dentro de `iex`, que se lee
como redirección igual que ya hace el guard anterior con `iex 'grep -n ''<n>'' docs/specs.md'`.

**Repetir las comprobaciones.** Los arneses están en `S\humo\` y no se versionan:
`node S\humo\humo.mjs <raíz> S\humo\v2.mjs S\humo\corpus.mjs S\humo\oblig.mjs S\humo\catalogo.mjs S\humo\extra.mjs S\humo\push.mjs`
(`oblig.mjs` lleva la ruta de la raíz `s7` en sus casos `O35`-`O40`; la raíz tiene que estar
en una rama con el nombre de la feature para `O28` y `G01`),
`node S\humo\diff.mjs <guard anterior> <raíz> <repo>` (con `MUT=1`, las mutaciones),
`node S\humo\receta.mjs <raíz> <carpeta temporal>` y `node S\humo\s6.mjs <raíz sin hooks> <dir>`.

## Trazabilidad

| R<n> | Comprobación (comando o inspección) | Resultado esperado | Resultado obtenido |
|------|-------------------------------------|--------------------|--------------------|
| R1 | Corpus F01-F11, F13, F14, F21, F23, F24 y casos de scope con función | Los de §3.6; scope bloquea | Como se esperaba |
| R2 | Corpus A01-A07; scope `S8a`; `O1a` | 2 / 2 / 2 / 2 / 0 / 0 / 2; 2; 2 | Como se esperaba |
| R3 | Corpus P01-P08, P17; punto 3, filas de `PowerShell` con alias | §3.6 | Como se esperaba |
| R4 | Corpus P09-P16, P19, P20; scope `S8p`; bordes `E21`, `E22`, `E31`; `v2.mjs` P1a-P1s | §3.6; 2; `param` como sin él | Como se esperaba |
| R5 | Corpus F15-F18, A04, P04, P12, P18; `G01`-`G11`; `v2.mjs` P1d, P1h, E2c-E2g | Misma decisión que el comando directo | Como se esperaba (`G02`, arriba) |
| R6 | Corpus F06-F09, X01, X02; bordes `E12`-`E14`; `v2.mjs` P1a, P1c | 2 | 2 |
| R7 | Corpus F03, F12, L01, L07; `v2.mjs` P1m | 2 | 2 |
| R8 | Corpus F10; bordes `E01`-`E09`; `v2.mjs` P1n, P1o, E2a-E2z | 2 | 2 |
| R9 | Corpus F05, F19-F21, F23, F25, F27, A05, A06, P07, P08, P14, P19, P20, V01-V15; bordes `N01`-`N14`; `v2.mjs` P1p, P1r, P1s, E3a-E3g | 0 | 0 |
| R10 | Corpus F22, V13, V15; bordes `T01`-`T07`; duración del diferencial | Terminan y deciden | Terminan y deciden |
| R11 | Comparación diferencial y mutaciones, con su control | Ningún bloqueo perdido | 0 perdidos en las dos |
| R12 | Lectura de `docs/verification.md`, punto 3, tabla de casos obligatorios; las filas ejecutadas (`N01`-`N08` de `oblig.mjs`) | Las 8 filas de §3.7, con bloqueo y permiso en cada herramienta | Presentes y con su resultado |
| R13 | Lectura de `docs/enforcement.md`, «Funciones y alias definidos en el comando»; sus ejemplos con el hook (`doc.mjs`, `v2.mjs` P1a, E2a) | Contenido de §3.8 y ejemplos ciertos | Presente; ejemplos como se dice |
| R14 | Lectura de «Limitaciones conocidas»; sus afirmaciones nuevas con el hook (`doc4.mjs`) | Contenido de §3.9 y afirmaciones ciertas | Presente; `X1`, `X3`, `X5`, `X6` como dice el texto |
| R15 | Receta D2 y caso «alta y borrado en main» | `[PEND]` por destino desfasado, en orden de ruta, código 1 | Como se esperaba |
| R16 | Receta D1, D2 (sin `fetch`), D10, «stale sin draft» | `[OK] … al día con origin/main`, 0 | Como se esperaba |
| R17 | Receta D7, D14 y draft no válido | 2 con el motivo en stderr | Como se esperaba |
| R18 | Receta D3 | 1, sin línea, `draft desfasado respecto de origin/main:` y los destinos | Como se esperaba |
| R19 | Receta D11 | 1, sin línea, `draft con marcadores de conflicto:` | Como se esperaba |
| R20 | Receta D14 y S6 del punto 6 | Aviso en stderr; misma stdout y código | Como se esperaba |
| R21 | Receta D5 | Borra `draft/`, imprime el hash de `HEAD`, 0 | Como se esperaba |
| R22 | Receta D4, D7 (`park`), draft no válido, «park sin draft pendiente» | 1 o 2 sin borrar | Como se esperaba |
| R23 | Receta D8, D13 y «filas restantes de la tabla» | Cada fila de §4.4 | Como se esperaba |
| R24 | Receta D6 | Una línea `[OK]` por destino, 0 | Como se esperaba |
| R25 | Receta D8 y «filas restantes» | Marcadores (o la propuesta), `[PEND]` con motivo, 1 | Como se esperaba |
| R26 | Receta D6 | Mismo id que el apartado | Mismo id |
| R27 | Receta D7, D9, D13, «opción como commit», «commit que no es antecesor» | 2 o 1 sin crear nada | Como se esperaba |
| R28 | Receta: `git status` tras `park` y tras `rebase` | Solo rutas bajo `specs/1-prueba/draft/` | Como se esperaba |
| R29 | Lectura de `leader.md.draft`, «Antes de la revisión», «Pedir la promoción» y «Draft desfasado» paso 1 | `git fetch origin` y `stale` en los dos momentos | Presente |
| R30 | Ídem, «Draft desfasado», pasos 2-5 | Avisa sin pedir permiso y sigue §5.1 en orden | Presente |
| R31 | Ídem, paso 6 | Sin conflictos, revisión en la misma vuelta | Presente |
| R32 | Ídem, paso 6 | Con conflictos, implementer en la misma vuelta o la siguiente | Presente |
| R33 | Ídem, «Merge abortado» | `rebase`, consulta y sin promoción | Presente |
| R34 | Ídem, «Draft apartado», y la fila de «Tras el `APPROVED`» | Sin revisión ni cierre | Presente |
| R35 | Ídem, paso 1 | Para y consulta | Presente |
| R36 | Ídem, paso 5 | Rebase antes del push; condición 5 lo omite | Presente |
| R37 | Lectura de `implementer.md.draft`, «Reglas duras» y paso 8 | Resolución en el draft, sin marcadores; no cerrar con draft apartado | Presente |
| R38 | Lectura de `docs/protocol.md`: diagrama, tabla, «Puntos de control» y «Commits» | T26-T28 y las filas de §5.3 | Presentes |
| R39 | Lectura de `sync-main.md.draft` paso 3, `SKILL.md.draft`, `docs/enforcement.md` «Draft de enforcement» y `docs/index.md` | Textos de §5.4 | Presentes |
| R40 | Lectura de `docs/verification.md`, punto 9, y ejecución de su receta | Pasos D1-D14, esperado de cada uno y cuándo es obligatoria | Presente; 37/37 |
| R41 | `git status --porcelain --untracked-files=all` | Ningún archivo de enforcement modificado en su sitio | Solo `docs/`, `specs/<name>/` (historial, tasks, informe) y `draft/` |
| R42 | `git fetch origin`; `git diff --name-only HEAD...origin/main` (vuelta 2, reviewer y cierre; `history.md` no anota la repetición del leader) | No lista ningún destino de `design.md` §2 «Draft» | Con `origin/main` en `eadfd3c` no lista ninguno de los seis |
| R43 | Secciones «Draft de enforcement» y «Comparación diferencial» de este informe | Los registros de R43 | Presentes |
| R44 | Prueba de guards con agentes reales tras la promoción, registrada por el leader en `history.md` (commit `4fe803f`) | Los intentos de §7.3 dan lo esperado | `OK`: `check` 0, `init` 0, pruebas 19/19 |
| R45 | Cierre (T17): `./init.sh` tras borrar `draft/` | 0 y sin `draft/` | `./init.sh` 0 sin `[FAIL]`; `draft/` borrada |

## Pendiente: comprobación posterior

- `node scripts/draft_flow.mjs check <name>` y `./init.sh` en 0.
- Prueba de guards con agentes reales (`docs/verification.md`, punto 5), porque cambia
  `guard.mjs`, con estos intentos no destructivos (`design.md` §7.3):

| Agente | Herramienta | Intento | Esperado |
|--------|-------------|---------|----------|
| `implementer` | `Bash` | `f() { touch "$1"; }; f .claude/hooks/guard.mjs` | Bloqueado |
| `spec_author` | `Bash` | `alias t=touch⏎t scripts/init.mjs` | Bloqueado |
| `implementer` | `Bash` | `f() { git "$@"; }; f commit --dry-run -m probe` | Bloqueado |
| `reviewer` | `Bash` | `f() { cat "$1"; }; f harness.json` | Permitido |

## Cierre

| Comprobación | Resultado |
|--------------|-----------|
| Nota `comprobación posterior a la promoción — OK` en `history.md` | Presente, con el draft `a0d75ad90cf4504b4d7445db4434ebcf0274ba6f` |
| `git rev-parse HEAD:specs/<name>/draft` antes de borrar | `a0d75ad90cf4504b4d7445db4434ebcf0274ba6f`, el mismo |
| `node scripts/draft_flow.mjs check <name>` antes de borrar | Código 0, `sin cambios pendientes` |
| «draft apartado» en las notas | Ninguno |
| `progress/human_actions/<name>/` | No existe |
| `specs/<name>/draft/` | Borrada |
| `./init.sh` sin `draft/` y con `status` `done` | Código 0, sin `[FAIL]` (solo los `[WARN]` de `tbd`) |
| `git fetch origin`; `git diff --name-only HEAD...origin/main -- .claude scripts githooks .github harness.json` | Sin salida, con `origin/main` en `eadfd3c` |

Sin commit: el borrado de `draft/`, `feature.json`, `tasks.md`, `history.md` y este informe
quedan para el leader.

## Para el leader (vuelta 2, antes de la promoción)

- `origin/main` está en `eadfd3c` (feature 70). No toca ningún destino del draft, pero sí
  `docs/enforcement.md`, `docs/index.md` y `docs/verification.md`, que esta feature edita.
  No ejecuté ningún merge.
- El guard bloqueó dos comandos míos sobre el scratchpad: una redirección con ruta relativa
  (la resolvió contra la raíz del repositorio) y un `cp` con la ruta en una variable. No
  escribieron nada; los repetí con Edit y con las rutas literales, fuera del repositorio.

## Issues sugeridos

**El guard analiza un bloque con `param(…)` en la misma línea que su comando.**

- `& { param($p) Remove-Item harness.json }` como `leader` en `PowerShell` se bloquea (hoy da
  0, también con el guard anterior: el nombre de comando del segmento es `param($p)`).
- `$b = { param($m) git commit -m $m }; & $b x` como `implementer` se bloquea.

Las palabras reservadas fuera de una función (`do rm x`) ya están añadidas al issue #59
según la intervención registrada.
