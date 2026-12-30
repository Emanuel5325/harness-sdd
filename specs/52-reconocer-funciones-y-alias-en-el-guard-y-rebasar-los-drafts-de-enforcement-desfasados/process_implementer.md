# Implementación — feature 52-reconocer-funciones-y-alias-en-el-guard-y-rebasar-los-drafts-de-enforcement-desfasados

**Resultado:** done

Vuelta 1/3. Tasks T1-T16 hechas; T17 es la ejecución de cierre, tras la promoción.
`<name>` es `52-reconocer-funciones-y-alias-en-el-guard-y-rebasar-los-drafts-de-enforcement-desfasados`
y `S` es el scratchpad de la sesión
(`C:\Users\rogar\AppData\Local\Temp\claude\s\532830052883\scratchpad`).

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

Raíz final de `stage`: `S\s5` (`node scripts/draft_flow.mjs stage <name> S\s5`, `[OK]`). Las
comprobaciones se corrieron en `S\s1`-`S\s4`; `guard.mjs` y `draft_flow.mjs` de esas
raíces y de `s5` son idénticos a los del draft final (`git hash-object`:
`abe888f34731965cb7d09290da651a6232ca0e2c` y `acc96a48005ac3d3a4d772a97da7352727e78ea4`).

| Comprobación | Raíz | Resultado |
|--------------|------|-----------|
| `./init.sh` en el repositorio | — | Código 0, sin `[FAIL]` (solo los `[WARN]` de `tbd`) |
| `./init.sh` en la raíz de `stage` | `s5` | Código 0, sin `[FAIL]` |
| Corpus de `design.md` §3.6 (81 casos) con el hook real | `s1`, repetido en `s4` | 81/81. Con el guard actual, 39 no dan el resultado esperado (control del arnés) |
| Casos obligatorios del punto 3 (incluidas las 8 filas nuevas) | `s4` | Todos con el resultado esperado |
| Casos de scope (ramas `1_app`, `2_harness`, `main`), con 4 casos a través de función o alias | `s2` | 15/15 |
| Catálogo de copias E1-E44 | `s4` | 44/44 |
| Bordes propios (anidamiento, terminación, permitidos corrientes; 53) | `s4` | 52/53; `E30` abajo |
| `git push`, `commit`, `merge`, `pull` por función o alias (11) | `s4` | 10/11; `G02` abajo |
| Comparación diferencial (abajo) | `s3` | 0 bloqueos perdidos |
| Receta D1-D14 y casos añadidos | `s3`, repetida en `s4` | 37/37 |
| S6 del punto 6 | `s3` | Todos los pasos como se esperaba; `command` imprime la línea y el aviso de R20 |

`E30` (`function f { Set-Content -Path $args[0] -Value x }; f progress/nota.md`, `leader`) y
`G02` (`alias p='git push'; p -u origin <rama>`, `leader`) se bloquean también con el guard
anterior (analiza el bloque y el `git push` literal), así que R11 obliga a bloquearlos: el
esperado de mi caso era erróneo.

**Comparación diferencial.** Guard anterior: `guard.mjs` y `harness_common.mjs` de
`e839b40` (`git merge-base origin/main HEAD` al hacerla), con el mismo `harness.json`.
Corpus: los comandos citados en `docs/`, `specs/` y `.claude/`, con `leader`, `implementer`
y `reviewer`, en `Bash` y `PowerShell`.

```text
control mv harness.json (anterior, nuevo): [ true, true ]  F01: [ false, true ]  P01: [ false, true ]
comandos 12958, decisiones 77748, bloqueos perdidos 0, bloqueos nuevos 142
tiempo 373621 ms; la decisión más lenta (par) 902 ms: cp -LP /fuera/x progress/x.md
comandos con algún bloqueo nuevo: 52
```

Los 52 comandos con bloqueos nuevos definen todos una función o un alias (lista en
`S\nuevos.txt`). Algunos se bloquean solo al leer sintaxis de `PowerShell` con la
herramienta `Bash` (p. ej. `function f($p) { Get-Content $p }; f harness.json`, que en Bash
no es válido); con su herramienta, los casos P del corpus dan lo esperado.

**Repetir las comprobaciones.** Los arneses están en `S\humo\` y no se versionan:
`node S\humo\humo.mjs <raíz> S\humo\corpus.mjs S\humo\oblig.mjs S\humo\catalogo.mjs S\humo\extra.mjs S\humo\push.mjs`
(`oblig.mjs` lleva la ruta de la raíz `s4` en sus casos `O35`-`O40`),
`node S\humo\diff.mjs <guard anterior> <raíz> <repo>`,
`node S\humo\receta.mjs <raíz> <carpeta temporal>` y `node S\humo\s6.mjs <raíz sin hooks> <dir>`.

## Trazabilidad

| R<n> | Comprobación (comando o inspección) | Resultado esperado | Resultado obtenido |
|------|-------------------------------------|--------------------|--------------------|
| R1 | Corpus F01-F11, F13, F14, F21, F23, F24 y casos de scope con función | Los de §3.6; scope bloquea | Como se esperaba |
| R2 | Corpus A01-A07; scope `S8a` | 2 / 2 / 2 / 2 / 0 / 0 / 2; 2 | Como se esperaba |
| R3 | Corpus P01-P08, P17; punto 3, filas de `PowerShell` con alias | §3.6 | Como se esperaba |
| R4 | Corpus P09-P16, P19, P20; scope `S8p`; bordes `E21`, `E22`, `E31` | §3.6; 2 | Como se esperaba |
| R5 | Corpus F15-F18, A04, P04, P12, P18; casos `git` por función o alias (`G01`-`G11`) | Misma decisión que el comando directo | Como se esperaba (`G02`, arriba) |
| R6 | Corpus F06-F09, X01, X02; bordes `E12`-`E14` | 2 | 2 |
| R7 | Corpus F03, F12, L01, L07 | 2 | 2 |
| R8 | Corpus F10; bordes `E01`-`E09` | 2 | 2 |
| R9 | Corpus F05, F19-F21, F23, F25, F27, A05, A06, P07, P08, P14, P19, P20, V01-V15; bordes `N01`-`N14` | 0 | 0 |
| R10 | Corpus F22, V13, V15; bordes `T01`-`T07` | Terminan y deciden | Terminan y deciden; la decisión más lenta del diferencial, 902 ms el par |
| R11 | Comparación diferencial con su control | Ningún bloqueo perdido | 0 perdidos |
| R12 | Lectura de `docs/verification.md`, punto 3, tabla de casos obligatorios; las filas ejecutadas (`N01`-`N08` de `oblig.mjs`) | Las 8 filas de §3.7, con bloqueo y permiso en cada herramienta | Presentes y con su resultado |
| R13 | Lectura de `docs/enforcement.md`, «Funciones y alias definidos en el comando»; sus ejemplos con el hook (`S\humo\doc.mjs`, `D01`-`D08`) | Contenido de §3.8 y ejemplos ciertos | Presente; ejemplos como se dice |
| R14 | Lectura de `docs/enforcement.md`, «Limitaciones conocidas»; sus afirmaciones con el hook (`doc.mjs`, `D10`-`D26`; `doc3.mjs`) | Contenido de §3.9 y afirmaciones ciertas | Presente; las afirmaciones erróneas que dieron `D25` y `doc3.mjs` se corrigieron en el texto |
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
| R41 | `git status --porcelain --untracked-files=all` | Ningún archivo de enforcement modificado en su sitio | Solo `docs/`, `specs/<name>/history.md`, informes y `draft/` |
| R42 | Pendiente del leader antes de pedir la promoción. Hecha ahora como dato: `git diff --name-only HEAD...origin/main` | No lista ningún destino de `design.md` §2 «Draft» | Con `origin/main` en `eadfd3c` no lista ninguno de los seis |
| R43 | Secciones «Draft de enforcement» y «Comparación diferencial» de este informe | Los registros de R43 | Presentes |
| R44 | Pendiente: comprobación posterior (abajo) | — | — |
| R45 | Pendiente: cierre (T17). Hoy, `./init.sh` | 0 y sin `draft/` al cerrar | `./init.sh` 0; `draft/` pendiente de promoción |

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

## Para el leader

- `origin/main` avanzó a `eadfd3c` (feature 70) durante la implementación. No toca ningún
  destino del draft, pero sí `docs/enforcement.md`, `docs/index.md` y
  `docs/verification.md`, que esta feature edita: el próximo merge puede dar conflictos
  en ellos. No ejecuté ningún merge.
- La línea de `history.md` «aprobación … issue #59 (Q2)» ya estaba modificada sin
  commitear cuando empecé; no la toqué.
- El guard bloqueó una redirección mía con ruta relativa (`humo/oblig-s4.mjs`) tras un `cd`
  al scratchpad, porque la resolvió contra la raíz del repositorio. No escribió nada; usé
  Edit sobre el archivo del scratchpad con su ruta literal. Bloqueó también un `rm -rf` y
  un `mkdir` con la ruta del scratchpad en una variable; repetí el comando con las rutas
  literales, sin el `rm`.

## Issues sugeridos

Ninguno nuevo. Las palabras reservadas fuera de una función (`do rm x`) ya están añadidas
al issue #59 según la intervención registrada.
