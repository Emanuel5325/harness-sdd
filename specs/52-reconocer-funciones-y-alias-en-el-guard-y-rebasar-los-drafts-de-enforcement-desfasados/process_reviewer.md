# Review — feature 52-reconocer-funciones-y-alias-en-el-guard-y-rebasar-los-drafts-de-enforcement-desfasados

**Veredicto:** APPROVED
**Vuelta:** 2/3
**Draft:** a0d75ad90cf4504b4d7445db4434ebcf0274ba6f

Los cuatro cambios pedidos en la vuelta 1 están hechos y no aparece ningún `R<n>` incumplido. El draft sigue pendiente
(`check` sale con 1, lo normal): lo siguiente es la promoción por el humano.

Revisado sobre una raíz propia de `stage`. El arnés es propio: lanza el `command` real de `PreToolUse` con `sh -c` y el
payload por stdin, y lee los casos de las tablas de `design.md` §3.6, `docs/verification.md` punto 3 y
`docs/enforcement.md`. Del implementer solo reutilicé `receta.mjs`, tras leerlo. Las raíces y el arnés propios están
borrados.

**Qué no repetí.** Desde la vuelta 1 solo cambian `guard.mjs.draft`, `docs/enforcement.md`, una línea en blanco de
`docs/verification.md`, `tasks.md`, `history.md` y el informe (`git diff --stat 9cf80a8 HEAD`). Por eso R29-R39 conservan
la comprobación de la vuelta 1 (releí los diffs de los cuatro textos en draft) y no repetí S6 del punto 6 ni la
ejecución de los casos nuevos con el guard anterior.

## Cambios de la vuelta 1
| Cambio | Comprobación | Resultado |
|--------|--------------|-----------|
| 1. `param(...)` en la misma línea | 21 casos propios: los cuatro pedidos, atributos, parámetros tipados, valores por defecto con `)`, comentarios, `filter`, `begin`/`process`, funciones anidadas | 2 en todos |
| 2. Definición y llamada en el mismo texto evaluado | 24 casos propios: los pedidos, here-string, comillas dobles con `` `$ `` y `\$`, tubería a `iex`, variable, `[scriptblock]`, `iex` anidado, `pwsh -c` dentro de `bash -c` y de una función | 2 en todos |
| 3. T16 marcada | `tasks.md` | `[x]` |
| 4. Comprobaciones repetidas y registradas | `process_implementer.md` | Presentes; mis repeticiones coinciden |

## Trazabilidad requirements ↔ evidencia
### Feature `harness` (comprobaciones reproducibles)
| R<n> | Comprobación (comando o inspección) | Resultado esperado | Resultado obtenido | ¿Cumple? |
|------|-------------------------------------|--------------------|--------------------|----------|
| R1 | Corpus de §3.6 (81 casos); scope con función en las ramas `1_app` y `2_harness` | §3.6; 2 | 81/81; 2 | [x] |
| R2 | Corpus A01-A07; `builtin alias`; scope con alias | §3.6; 2 | Como se esperaba | [x] |
| R3 | Corpus P01-P08 y P17; alias dentro de `iex` y `pwsh -c` | §3.6; 2 | Como se esperaba | [x] |
| R4 | `function f { param($p) Remove-Item harness.json }; f` y las variantes del cambio 1; corpus P09-P20 | 2; §3.6 | Como se esperaba | [x] |
| R5 | `iex 'Set-Alias gt git; gt commit -m x'`, `function f { param($m) git commit -m $m }; f x`, `pwsh -Command '…'` desde `Bash`, y `push` y `merge` por las mismas vías; F15-F18, A04, P04, P12, P18 | 2 | 2 | [x] |
| R6 | `function f { param($p) Remove-Item $p }; f harness.json`, `> $p`, tubería, `foreach`, `try`; F06-F09, X01, X02 | 2 | 2 | [x] |
| R7 | Corpus F03, F12, L01, L07 | 2 | 2 | [x] |
| R8 | `iex 'Set-Alias m Move-Item; m harness.json <dir>/h.json'`, lo mismo con `pwsh -c` en las dos herramientas y las variantes del cambio 2; F10 | 2 | 2 | [x] |
| R9 | Corpus con esperado 0; lecturas propias con `param`, `iex` y `pwsh -c`; mensajes de commit con definiciones | 0 | 0, salvo la observación 1 (parámetro sin resolver) | [x] |
| R10 | F22, V13, V15; 60 funciones que se llaman entre sí dentro de `iex` | Terminan | Terminan; la decisión más lenta del diferencial, 570 ms | [x] |
| R11 | Diferencial propio: 13026 comandos citados en `docs/`, `specs/` y `.claude/`, más uno de cada nueve envuelto en cuatro formas con definición; 4 agentes, 2 herramientas; control `mv harness.json /fuera/h.json` | Control bloqueado; 0 bloqueos perdidos | Control bloqueado; 150544 decisiones, 0 perdidos, 735 nuevos, ninguno en un comando sin definición | [x] |
| R12 | Tabla de casos obligatorios del punto 3, ejecutada en una rama con el nombre de la feature | Las 8 filas de §3.7 y su resultado | Presentes; 49/49 | [x] |
| R13 | Lectura de «Funciones y alias definidos en el comando» y sus ejemplos nuevos con el hook | Contenido de §3.8, cierto | Presente y cierto | [x] |
| R14 | Lectura de «Limitaciones conocidas»; 12 afirmaciones de las dos secciones con el hook | Contenido de §3.9, cierto | Presente; 12/12 | [x] |
| R15 | `receta.mjs`, D2 y «alta y borrado en main» | `[PEND]` en orden de ruta, 1 | Como se esperaba | [x] |
| R16 | Ídem, D1, D2 sin `fetch`, D10, sin draft | `[OK] … al día con origin/main`, 0 | Como se esperaba | [x] |
| R17 | Ídem, D7, D14, draft no válido | 2 y motivo en stderr | Como se esperaba | [x] |
| R18 | Ídem, D3 | 1, stdout vacío, `draft desfasado respecto de origin/main:` y destinos | Como se esperaba | [x] |
| R19 | Ídem, D11 | 1, stdout vacío, `draft con marcadores de conflicto:` | Como se esperaba | [x] |
| R20 | Ídem, D14; S6 del punto 6 en la vuelta 1 | La línea, 0 y aviso en stderr | Como se esperaba | [x] |
| R21 | Ídem, D5 | Borra `draft/`, hash completo de `HEAD`, 0 | Como se esperaba | [x] |
| R22 | Ídem, D4, D7, draft no válido, sin draft pendiente | 1 o 2 sin borrar | Como se esperaba | [x] |
| R23 | Ídem, D8 y filas restantes de §4.4 | Cada fila de la tabla | Como se esperaba | [x] |
| R24 | Ídem, D6 | `[OK]` por destino, 0 | Como se esperaba | [x] |
| R25 | Ídem, D8 y filas restantes | Marcadores `draft` y `origin/main`, `[PEND]`, 1 | Como se esperaba | [x] |
| R26 | Ídem, D6 | Mismo id | Mismo id | [x] |
| R27 | Ídem, D7, D9, D13, `--all`, commit no antecesor | 2 o 1 sin crear nada | Como se esperaba | [x] |
| R28 | Ídem, `git status` tras `park` y `rebase` | Solo `specs/1-prueba/draft/` | Como se esperaba | [x] |
| R29 | `leader.md.draft`, «Antes de la revisión», «Pedir la promoción», «Draft desfasado» paso 1 | `fetch` y `stale` en los dos momentos | Presente | [x] |
| R30 | Ídem, pasos 2-5 | Orden de §5.1, sin pedir permiso y avisando | Presente | [x] |
| R31 | Ídem, paso 6 | Revisión en la misma vuelta | Presente | [x] |
| R32 | Ídem, paso 6 | Implementer en la misma vuelta o en la siguiente | Presente | [x] |
| R33 | Ídem, «Merge abortado» | `rebase`, consulta y sin promoción | Presente | [x] |
| R34 | Ídem, «Draft apartado», y primera fila de «Tras el `APPROVED`» | Sin revisión ni cierre | Presente | [x] |
| R35 | Ídem, paso 1 | Para y consulta | Presente | [x] |
| R36 | Ídem, paso 5 | Rebase antes del punto de push | Presente | [x] |
| R37 | `implementer.md.draft`, paso 8 y reglas duras | Textos de §5.2 | Presentes | [x] |
| R38 | `docs/protocol.md` (sin cambios desde la vuelta 1) | T26-T28, punto de control y filas de «Commits» | Presentes | [x] |
| R39 | `sync-main.md.draft`, `SKILL.md.draft`, `docs/enforcement.md`, `docs/index.md` | Textos de §5.4 | Presentes | [x] |
| R40 | Punto 9 de `docs/verification.md` y su receta con los `scripts/` de la raíz de `stage` | D1-D14 | Presente; ningún paso sin su resultado | [x] |
| R41 | `git diff --name-only origin/main...HEAD -- .claude scripts githooks .github harness.json` | Sin salida | Sin salida: solo en `draft/` | [x] |
| R42 | `git fetch origin`; `git diff --name-only HEAD...origin/main -- .claude scripts` | Sin salida | Sin salida con `origin/main` en `eadfd3c`; el leader lo repite antes de pedir la promoción | [x] |
| R43 | `process_implementer.md`, «Draft de enforcement» y «Comparación diferencial» | Los registros que pide | Presentes | [x] |
| R44 | Pendiente: comprobación posterior | — | — | pendiente: comprobación posterior |
| R45 | Pendiente: cierre (T17). `./init.sh` en el repositorio y en la raíz de `stage` | 0 | 0 y 0, sin `[FAIL]` (solo los `[WARN]` de `tbd`) | pendiente: cierre |

Además: catálogo de copias E1-E44, 44/44; scope (ramas `1_app`, `2_harness` y `main`), 18/18 con 7 a través de función,
alias, `iex` o `pwsh -c`; y 39078 pares de coherencia (si una forma sin `param` o sin definición se bloquea, la misma con
ella también), 0 incoherentes.

## Tasks completas
- T1-T16: [x]
- T17: [ ] justificada: es la ejecución de cierre, tras la promoción

## Checkpoints
- C1: [x]
- C2: [x]
- C3: [x]
- C4: [x]
- C5: [ ]  ← Pendiente del cierre de la sesión; no es motivo de rechazo
- C6: [x]
- C7: [x]

## Salidas del `[FAIL]`, linter y formato
Sin líneas de vulnerabilidad. El diff no toca `harness.json`, `backend/` ni `frontend/`. No aplican remediación ni
cobertura.

## Comprobación posterior a la promoción
| R<n> | Comprobación | Resultado esperado |
|------|--------------|--------------------|
| R44 | Prueba de guards con agentes reales (`docs/verification.md`, punto 5) con los intentos de `design.md` §7.3 | Los de sus tablas |
| R45 | `node scripts/draft_flow.mjs check <name>` y `./init.sh` | 0 y 0 |

## Issues sugeridos
| Título | Criterios de aceptación | Contradicción que lo origina |
|--------|-------------------------|------------------------------|
| Analizar en el guard el texto que llega a `pwsh` por heredoc o tubería y los bloques con `param(…)` | `pwsh <<'EOF'⏎Move-Item harness.json x⏎EOF` y `echo 'Move-Item harness.json x' \| pwsh -c -` como `leader` se bloquean; `pwsh <<'EOF'⏎Set-Alias gt git; gt commit -m x⏎EOF` como `implementer` se bloquea; `& { param($p) Remove-Item harness.json }` se bloquea | Ninguna con esta feature: son huecos del guard anterior |

## Observaciones (no bloquean)
1. Desde `Bash`, `pwsh -c 'function f { param($p) Get-Content $p }; f harness.json'` como `leader` da 2 (0 con el guard
   anterior; 0 también en la herramienta `PowerShell`). El literal se analiza además como Bash y `$p` queda como nombre
   de comando sin resolver. Ya pasaba en la vuelta 1. R9 habla de la expansión ya resuelta, y «Limitaciones conocidas»
   recoge el caso general, pero no este ejemplo: conviene añadirlo cuando se vuelva a tocar ese texto.
2. `pwsh <<'EOF'⏎Set-Alias gt git; gt commit -m x⏎EOF` da 0. No lo cuento contra R8 porque el guard no analiza como
   PowerShell el cuerpo de un heredoc (`Move-Item harness.json x` en él también da 0). No figura en «Limitaciones
   conocidas».
3. `git merge-tree --write-tree HEAD origin/main` no da conflictos con `eadfd3c`.
