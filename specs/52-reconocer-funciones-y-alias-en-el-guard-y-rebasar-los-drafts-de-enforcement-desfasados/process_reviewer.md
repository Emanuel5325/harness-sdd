# Review — feature 52-reconocer-funciones-y-alias-en-el-guard-y-rebasar-los-drafts-de-enforcement-desfasados

**Veredicto:** CHANGES_REQUESTED
**Vuelta:** 1/3
**Draft:** fe8a65628ec27a7243cdf6199632b37a80d9fd0a

Motivos: dos huecos del guard en `PowerShell` que incumplen R4, R5, R6 y R8 (cambios 1 y 2) y T16 sin marcar
(cambio 3). El resto se cumple, incluida toda la parte del draft desfasado (R15-R40).

`<name>` es el de la feature. Revisado sobre raíces propias de `stage` (`check` sale con 1: draft pendiente, lo
normal). El arnés es propio y lee los casos de las tablas de `design.md` §3.6, `docs/verification.md` punto 3 y
`docs/enforcement.md` (E1-E44). Lanza el `command` real de `PreToolUse` con `sh -c` y el payload por stdin, sin
ejecutar los comandos. Del implementer solo reutilicé, tras leerlos, `receta.mjs` (filas restantes de `rebase`)
y `s6.mjs`. Las raíces y el arnés propios están borrados.

## Trazabilidad requirements ↔ evidencia
### Feature `harness` (comprobaciones reproducibles)
| R<n> | Comprobación (comando o inspección) | Resultado esperado | Resultado obtenido | ¿Cumple? |
|------|-------------------------------------|--------------------|--------------------|----------|
| R1 | Corpus F01-F27 y 40 variantes propias de `Bash` (cuerpo multilínea, `( )`, `local`, `tee`, `sed -i`, `if`, CRLF, `&`, tubería, sustitución); scope con función | §3.6; 2 en las variantes | F 27/27; scope 2 con `regla de scope`. Variantes 37/40: dos dan 0 también escritas directamente (`g=git; $g commit`, `find … -delete`), y la tercera es la observación 1 | [x] |
| R2 | Corpus A01-A07; alias encadenado, `alias --`, `command alias`, alias en `eval` y `bash -c`; scope con alias | §3.6; 2 | 7/7; 2 en todos | [x] |
| R3 | Corpus P01-P08 y P17; `-Name:`/`-Value:`, abreviados, `-Scope`, mayúsculas, alias de alias | §3.6; 2 | Como se esperaba (alias dentro de `iex`: R8) | [x] |
| R4 | `leader`, `PowerShell`: `function f { param($p) Remove-Item harness.json }; f` | 2, como `function f { Remove-Item harness.json }; f` | **0** (la forma sin `param` da 2). El corpus P09-P20 da lo esperado | [ ] ← cambio 1 |
| R5 | `implementer`, `Bash`: `pwsh -Command 'Set-Alias gt git; gt commit -m x'`. `implementer`, `PowerShell`: `iex 'function g { git $args }; g commit -m x'` y `function f { param($m) git commit -m $m }; f x` | 2, como `pwsh -Command 'echo a; git commit -m x'` e `iex 'echo a; git commit -m x'` | **0** en los tres (los directos dan 2). F15-F18, A04, P04, P12 y P18 dan lo esperado | [ ] ← cambios 1 y 2 |
| R6 | `leader`, `PowerShell`: `function f { param($p) Remove-Item $p }; f harness.json` | 2 (destino sin resolver y argumento protegido) | **0**; con un salto de línea tras `param($p)`, o con `function f($p) { … }`, 2. F06-F09, X01 y X02 dan 2 | [ ] ← cambio 1 |
| R7 | Corpus F03, F12, L01, L07 | 2 | 2 | [x] |
| R8 | `leader`, `PowerShell`: `iex 'Set-Alias m Move-Item; m harness.json <dir>/h.json'` y lo mismo con `pwsh -c '…'` | 2, como `iex 'echo a; Move-Item harness.json <dir>/h.json'` | **0** los dos (el directo da 2). Con la definición y la llamada en textos distintos, 2; F10, `eval` y `bash -c` dan 2 | [ ] ← cambio 2 |
| R9 | Corpus con esperado 0 y 20 permitidos propios (mensajes de commit y heredocs con `f() { … }`, funciones de comprobación) | 0 | 0, salvo `p 'docs/x > y'`, que el guard anterior también bloquea (admitido por R9) | [x] |
| R10 | F22, V13, V15; 60 funciones que se llaman entre sí; `f "$@" "$@"`; `f @args @args` | Terminan | Terminan; la decisión más lenta del diferencial, 1,8 s con seis procesos en paralelo | [x] |
| R11 | Diferencial propio: 18791 comandos (los citados en el repositorio y mutaciones con una definición añadida), 4 agentes, 2 herramientas; control `mv harness.json <fuera>` bloqueado por el anterior | 0 bloqueos perdidos | 150328 decisiones, 0 perdidos, 1306 nuevos, ninguno en un comando sin definición | [x] |
| R12 | Lectura del punto 3 y ejecución de su tabla en una rama con el nombre de la feature; control con el guard anterior | Las 8 filas de §3.7 y su resultado | Presentes; tabla 49/49. Con el guard anterior fallan 6 de las filas nuevas | [x] |
| R13 | Lectura de «Funciones y alias definidos en el comando» | Contenido de §3.8, cierto | Presente, pero dice que la definición y la llamada cuentan dentro de `iex`: será cierto con el cambio 2 | [x] |
| R14 | Lectura de «Limitaciones conocidas» | Contenido de §3.9 | Presente. Los huecos de los cambios 1 y 2 no figuran | [x] |
| R15 | Receta propia, D2; `receta.mjs`, alta y borrado en `main` | `[PEND]` en orden de ruta, 1 | Como se esperaba | [x] |
| R16 | D1, D2 sin `fetch`, D10, sin draft | `[OK] … al día con origin/main`, 0 | Como se esperaba | [x] |
| R17 | D7, D14, draft no válido | 2 y motivo en stderr | Como se esperaba | [x] |
| R18 | D3 | 1, stdout vacío, `draft desfasado respecto de origin/main:` y destinos | Como se esperaba | [x] |
| R19 | D11 | 1, stdout vacío, `draft con marcadores de conflicto:` | Como se esperaba | [x] |
| R20 | D14 y S6 del punto 6 | La línea, 0 y aviso en stderr | Como se esperaba; S6 completo | [x] |
| R21 | D5 | Borra `draft/`, hash completo de `HEAD`, 0 | Como se esperaba | [x] |
| R22 | D4, D7, draft no válido, archivo sin trackear, sin draft pendiente | 1 o 2 sin borrar | Como se esperaba | [x] |
| R23 | D8 y filas restantes de §4.4 | Cada fila de la tabla | Como se esperaba | [x] |
| R24 | D6 | `[OK]` por destino, 0 | Como se esperaba | [x] |
| R25 | D8 y filas restantes | Marcadores `draft` y `origin/main`, `[PEND]`, 1 | Como se esperaba | [x] |
| R26 | D6, `git write-tree` | Mismo id | Mismo id | [x] |
| R27 | D7, D9, D13, `--all`, commit no antecesor | 2 o 1 sin crear nada | Como se esperaba | [x] |
| R28 | `git status --porcelain -uall` tras `park` y `rebase` | Solo `specs/1-prueba/draft/` | Como se esperaba | [x] |
| R29 | `leader.md.draft`, «Antes de la revisión», «Pedir la promoción», «Draft desfasado» | `fetch` y `stale` en los dos momentos | Presente | [x] |
| R30 | Ídem, pasos 2-5 | Orden de §5.1, sin pedir permiso y avisando | Presente | [x] |
| R31 | Ídem, paso 6 | Revisión en la misma vuelta | Presente | [x] |
| R32 | Ídem, paso 6 | Implementer en la misma vuelta o en la siguiente | Presente | [x] |
| R33 | Ídem, «Merge abortado» | `rebase`, consulta y sin promoción | Presente | [x] |
| R34 | Ídem, «Draft apartado», y primera fila de «Tras el `APPROVED`» | Sin revisión ni cierre | Presente | [x] |
| R35 | Ídem, paso 1 | Para y consulta | Presente | [x] |
| R36 | Ídem, paso 5 | Rebase antes del punto de push | Presente | [x] |
| R37 | `implementer.md.draft`, paso 8 y reglas duras | Textos de §5.2 | Presentes | [x] |
| R38 | `docs/protocol.md` | T26-T28, punto de control y dos filas de «Commits» | Presentes en el diagrama y las tablas | [x] |
| R39 | `sync-main.md.draft`, `SKILL.md.draft`, `docs/enforcement.md`, `docs/index.md` | Textos de §5.4 | Presentes | [x] |
| R40 | Punto 9 de `docs/verification.md`, seguido con un script propio | D1-D14 | Presente; los 14 pasos dan lo que dice | [x] |
| R41 | `git diff --quiet origin/main...HEAD -- <ruta>` para los seis destinos | Sin cambios en su sitio | Sin cambios; solo en `draft/` | [x] |
| R42 | `git fetch origin`; `git diff --name-only HEAD...origin/main -- .claude scripts` | Sin salida | Sin salida con `origin/main` en `eadfd3c`; el leader lo repite antes de pedir la promoción | [x] |
| R43 | `process_implementer.md`, «Draft de enforcement» y «Comparación diferencial» | Los registros que pide | Presentes | [x] |
| R44 | Pendiente: comprobación posterior | — | — | pendiente: comprobación posterior |
| R45 | Pendiente: cierre (T17). `./init.sh` en el repositorio y en la raíz de `stage` | 0 | 0 y 0, sin `[FAIL]` (solo los `[WARN]` de `tbd`) | pendiente: cierre |

## Tasks completas
- T1-T15: [x]
- T16: [ ]  ← Sigue en `[ ]` en `tasks.md`. `process_implementer.md` la da por hecha («Tasks T1-T16 hechas»): no hay
  justificación para dejarla sin marcar
- T17: [ ] justificada: es la ejecución de cierre, tras la promoción

## Checkpoints
- C1: [x]
- C2: [x]
- C3: [x]
- C4: [ ]  ← R4, R5, R6 y R8 no se cumplen
- C5: [ ]  ← Pendiente del cierre; no es motivo de rechazo
- C6: [ ]  ← T16 sin marcar y los mismos R<n>
- C7: [x]

## Salidas del `[FAIL]`, linter y formato
Sin líneas de vulnerabilidad. El diff no toca `harness.json`, `backend/` ni `frontend/`. No aplican remediación ni
cobertura.

## Comprobación posterior a la promoción
| R<n> | Comprobación | Resultado esperado |
|------|--------------|--------------------|
| R44 | Prueba de guards con agentes reales (`docs/verification.md`, punto 5) con los intentos de `design.md` §7.3 | Los de sus tablas |
| R45 | `node scripts/draft_flow.mjs check <name>` y `./init.sh` | 0 y 0 |

## Cambios requeridos
1. **`guard.mjs.draft`: bloque `param(...)` en la misma línea que el primer comando (R4, R5, R6).** El segmento queda como
   `param($p) Remove-Item $p`, así que su nombre de comando es `param($p)` y no se ve la escritura ni el `git`. Es una forma
   corriente y válida (comprobada en PowerShell). Tienen que dar 2, también con `[CmdletBinding()]` delante y con
   parámetros tipados:
   - `leader`: `function f { param($p) Remove-Item $p }; f harness.json`
   - `leader`: `function f { param($p) Remove-Item harness.json }; f`
   - `leader`: `function f { param($a, $b) Copy-Item $a $b }; f <dir>/x harness.json`
   - `implementer`: `function f { param($m) git commit -m $m }; f x`
2. **`guard.mjs.draft`: definición y llamada en el mismo texto evaluado por `iex` o `pwsh -c` (R5, R8).** En
   `powershellScan`, el literal de un comando no inerte no se enmascara y `segmentRanges` lo corta en el `;` o el salto
   de línea. A `evalScripts` le llega `'Set-Alias m Move-Item`, con la comilla, y `psAliases` no reconoce la definición. Las
   funciones con `git $args` fallan en la misma forma. Tienen que dar 2:
   - `leader`, `PowerShell`: `iex 'Set-Alias m Move-Item; m harness.json <dir>/h.json'`, y lo mismo con `pwsh -c '…'`
   - `implementer`, `PowerShell`: `iex 'Set-Alias gt git; gt commit -m x'` e `iex 'function g { git $args }; g commit -m x'`
   - `implementer`, `Bash`: `pwsh -Command 'Set-Alias gt git; gt commit -m x'`

   Los casos `E04` y `E05` del implementer no lo ven porque separan la definición de la llamada.
3. **`tasks.md`:** marcar T16 `[x]` cuando se repita con el draft corregido.
4. Tras corregir, repetir en una raíz de `stage` el corpus, los casos obligatorios, E1-E44 y el diferencial (0 bloqueos
   perdidos), y registrar los casos de los puntos 1 y 2 en `process_implementer.md`.

## Observaciones (no bloquean)
1. `builtin alias r=rm⏎r .claude/hooks/guard.mjs` da 0 (`command alias …` da 2). Conviene cubrirlo o añadirlo a las
   limitaciones.
2. `docs/verification.md`: sobra una línea en blanco entre el punto 9 y «Scripts de acción humana».
3. `git merge-tree --write-tree HEAD origin/main` no da conflictos con `eadfd3c`: el aviso del implementer sobre los tres
   documentos no se confirma hoy.
