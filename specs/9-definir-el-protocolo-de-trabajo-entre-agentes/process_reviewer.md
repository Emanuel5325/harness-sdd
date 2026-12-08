# Review — feature 9-definir-el-protocolo-de-trabajo-entre-agentes

**Veredicto:** APPROVED
**Vuelta:** 1/3

Ámbito harness: la evidencia es `./init.sh` en verde y el checklist de
comprobaciones reproducibles (`docs/verification.md`), sin tests. Revisión sobre
`HEAD` = `270e4f3` (rama `9_definir-el-protocolo-de-trabajo-entre-agentes`), con el
worktree limpio. Leí `.claude/agents/reviewer.md` del disco antes de empezar (es la
versión nueva: línea `**Vuelta:**` y respuesta solo con la ruta).

## Cómo se verificó

- Scripts propios en el scratchpad de la sesión (`lib.mjs`, `v_hook.mjs`,
  `v44.mjs`, `v_rounds.mjs`, `v_gate.mjs`, `v_init.mjs`, `v54.mjs`,
  `v_commitmsg*.mjs`), escritos por mí sin reutilizar el `verify.mjs` del
  implementer. Ejecutan el `command` real de cada evento leído de
  `.claude/settings.json` con `sh -c`, `CLAUDE_PROJECT_DIR` y el payload por stdin,
  sobre repositorios git temporales (`git init`, `core.autocrlf false`, copia de
  `harness.json`, `scripts/`, `.claude/` y `githooks/`, `core.hooksPath githooks`) y
  sobre copias del árbol de trabajo sin `.git` («raíz-tmp»). No se versionan y se
  borraron al terminar.
- Los `git commit`, `git merge` y el `HARNESS_BYPASS=1` de V25, V37, V47, V50-V52,
  V69, V72 y V74 ocurrieron solo en esos repositorios temporales. En este
  repositorio no commiteé, no usé bypass y no dejé archivos (`git status` vacío al
  terminar).
- El guard bloqueó por falso positivo dos comandos `Bash` que escribían un script
  en el scratchpad con un heredoc y lo ejecutaban en el mismo comando (leyó rutas
  del cuerpo del heredoc como destinos). Es la limitación ya documentada; separé
  escritura y ejecución en comandos distintos y no cambié nada más.
- Inspecciones por lectura de los archivos citados (líneas de `HEAD`).

## Comprobaciones ejecutadas (comando real, código y mensaje)

| V | Caso | Esperado | Obtenido |
|---|------|----------|----------|
| V0 | raíz-tmp sin cambios, `node scripts/init.mjs` | 0 | 0, `[OK]    Entorno listo. Puedes empezar a trabajar.` |
| V7 | raíz-tmp sin `docs/protocol.md` | 1, `[FAIL]  Falta archivo base: docs/protocol.md` | 1, esa línea |
| V25 / V74e | 8 commits con `githooks/` reales (alta, spec, aprobación con trailer, implementer con `docs/x.md`, reviewer CR, implementer, reviewer APPROVED, `done`); gate `--range <base> HEAD` (gate actual) | 8 aceptados; 0 | 8 aceptados (`0,0,0,0,0,0,0,0`, 8 commits nuevos); `--range` 0; worktree limpio |
| V29 | `PreToolUse` con `PATH` = solo `C:/Program Files/Git/usr/bin` (control: `command -v node` → `NONODE`) | 2, `[harness] Bloqueado: no se pudo ejecutar el hook de protocolo…` | 2, ese mensaje (`sh: line 1: node: command not found` antes) |
| V30 | limpio: `implementer` (`Agent`) / `reviewer` (`Task`) | 0 / 0 | 0 / 0 |
| V31 | `docs/x.md` modificado, `reviewer` (`Agent` y `Task`) | 2 con la ruta | 2 / 2, `[harness] Bloqueado: el worktree tiene cambios sin commitear (docs/x.md). Commitea los cambios del agente anterior o los tuyos antes de lanzar reviewer (docs/protocol.md, «Worktree limpio»).` |
| V32 | `nuevo.md` sin trackear, `spec_author` | 2 | 2, mismo mensaje con `nuevo.md` |
| V33 | solo `.claude/settings.local.json` (control: git lo lista como `??`) | 0 | 0 |
| V34 | solo `x.tmp` (ignorado) | 0 | 0 |
| V35 | 12 sin trackear | 2, 10 rutas y «y 2 más» | 2, `(f10.md, …, f19.md y 2 más)` (10 rutas) |
| V36 | `specs/9-x/process_explorer_a.md`: `general-purpose` (y sin `subagent_type`) / `spec_author` / además `history.md` modificado con `general-purpose` | 0 / 2 / 2 | 0 (0) / 2 / 2 |
| V37 | merge en curso con conflicto (`git merge` rc 1, `MERGE_HEAD` presente), `merger` | 0 | 0 |
| V38 | `CLAUDE_PROJECT_DIR` fuera de git, `reviewer` | 2, `[harness] Bloqueado:` | 2, `[harness] Bloqueado: no se pudo comprobar el worktree (git status falló: fatal: not a git repository …). Se bloquea por seguridad (fail-closed).` |
| V39 | `SubagentStop` `reviewer`, solo `process_reviewer.md` | 0 | 0 |
| V40 | `SubagentStop` `reviewer` con `docs/x.md`, `stop_hook_active:false` | 2, `[harness] Protocolo:` con la ruta | 2, `[harness] Protocolo: al terminar, el worktree tiene cambios fuera de tu lista de escritura (docs/x.md, …). Si los creaste tú y tu lista lo permite, deshazlos; si no, anótalos en tu informe y termina: el leader no los commiteará.` |
| V41 | ídem con `stop_hook_active:true` | 1, mismo mensaje | 1, mensaje idéntico |
| V42 | `SubagentStop` `implementer` con `docs/x.md` + `tasks.md`; sin `agent_type` | 0; 2 | 0; 2 |
| V43 | `SubagentStop` `reviewer` con merge en curso y cambio ajeno | 0 | 0 |
| V44 | `Stop` en `9_x` con `docs/x.md`, `stop_hook_active:false`; mensaje esperado extraído de `design.md` §7 | 2, mensaje completo | 2, idéntico: `[harness] Protocolo: el worktree tiene cambios sin commitear (docs/x.md). Si un subagente sigue en curso, no commitees sus cambios: espera a que termine. Si no, antes de terminar el turno commitea los cambios del último agente o los tuyos (docs/protocol.md); si no son de ningún agente, pregúntale al humano.` |
| V45 | ídem con `stop_hook_active:true` | 1, mismo mensaje | 1, idéntico |
| V46 | `Stop`: limpio en `9_x` / sucio en `main` / sucio en `9_x` con merge en curso | 0 / 0 / 0 | 0 / 0 / 0 |
| V47 | `HARNESS_BYPASS=1` en V31, V40 y V44 (`session_id` `s47`) | 0 en los tres; registro | 0 / 0 / 0; 3 líneas en `progress/bypass/s47.md` del repo temporal |
| V48 | Node 18 simulado (`node --import` de un módulo que redefine `process.versions.node`; no hay un Node < 20 instalado) + lectura: la comprobación (L14-21) va antes del `import()` (L23) | 2, mensaje de R54 | 2, `[harness] Bloqueado: se requiere Node.js >= 20 (detectado 18.0.0). Instala Node.js >= 20 y vuelve a intentarlo (ver README.md).` |
| V49 | payload `Notification`; imports estáticos | 0; solo `node:*` | 0; `node:fs`, `node:path`, `node:child_process`, `node:url`; comentario de propósito en L1-2 |
| V50 | 3 commits CR (`**Vuelta:** 1/3`-`3/3`), lanzar `implementer` | 2; nombra `9-x`, 3 vueltas, `blocked`, humano, trailer | 2, `[harness] Bloqueado: la feature 9-x agotó las 3 vueltas implementer ↔ reviewer (3 CHANGES_REQUESTED desde el último reinicio). Pásala a blocked y consulta al humano; solo se reanuda con su autorización de otra serie, registrada en el commit con el trailer Harness-Vueltas: reinicio 9-x (docs/protocol.md, «Vueltas»).` |
| V51 | 2 CR / 3 CR + `HEAD` APPROVED / 3 CR + trailer `reinicio 9-x` / 3 CR + merge en curso / 3 CR, lanzar `reviewer` / 3 CR solo en `process_reviewer_merge.md` / 3 CR + `blocked` | 0 en las 7 | 0 / 0 / 0 / 0 / 0 / 0 / 0 |
| V52 | 3 CR + trailer `Harness-Vueltas: reinicio 9-xy` | 2 | 2, mensaje de V50 |
| V53 | raíz-tmp sin `.claude/hooks/protocol.mjs` | 1, `[FAIL]  Falta archivo base: .claude/hooks/protocol.mjs` | 1, esa línea |
| V54 | raíz-tmp: sin `SubagentStop` / sin la entrada `Agent\|Task` / `Stop` sin `protocol.mjs`; repo real | 1 con `[FAIL]` que nombra el evento; `[OK]` | 1 / 1 / 1: `[FAIL]  Falta el hook protocol.mjs en .claude/settings.json: SubagentStop` / `…: PreToolUse (Agent)` / `…: Stop`; repo real 0, `[OK]    Hook protocol.mjs configurado en PreToolUse (Agent), SubagentStop y Stop` |
| V64 | humo del guard (comando real de `PreToolUse`, agente `reviewer`): `Edit`/`Write` en `docs/guard_probe.md` frente a `specs/9-x/process_reviewer.md`; `Bash` `touch docs/guard_probe.md` frente a `ls docs`; `PowerShell` `New-Item docs/guard_probe.md` frente a `Get-ChildItem docs` | 2 / 0 en cada uno | `Edit` 2/0, `Write` 2/0, `Bash` 2/0, `PowerShell` 2/0 (tras el cambio de `harness_common.mjs`) |
| V66 | `./init.sh` en este repo | 0, `Entorno listo` | 0, `[OK]    Entorno listo. Puedes empezar a trabajar.`; `[OK]    Hook protocol.mjs configurado en PreToolUse (Agent), SubagentStop y Stop` |
| V69 | (1) 3 CR tras commit con trailer; (2) leader `blocked`; (3) lanzar `implementer`; (4) commit `docs/x.md` + `history.md`; (5) leader `in_progress` sin trailer; (6) lanzar; (7) leader con trailer; (8) lanzar; (9) commit `docs/x.md` + `tasks.md` + `history.md` | (1)(2)(5)(7)(9) aceptados; (3) 0; (4) rechazado; (6) 2; (8) 0 | (1) 0,0,0 (2) 0 (3) 0 (4) 1, `[harness] Commit/PR rechazado: - el commit modifica rutas protegidas (docs/x.md) - debe incluir cambios en exactamente una feature … con status in_progress o done (encontradas: ninguna)` (5) 0 (6) 2, mensaje de V50 (7) 0 (8) 0 (9) 0 |
| V72a | línea de resultado APPROVED; `**Veredicto:** CHANGES_REQUESTED` al principio de línea dentro de un bloque de código y en una celda | 0; `{count: 0, headChangesRequested: false}` | 0; igual |
| V72b | línea CR, cita posterior de APPROVED, versión de `HEAD` en CRLF (comprobado) | 2; `{count: 3, headChangesRequested: true}` | 2 con el mensaje de R28; igual |
| V72c | `**Veredicto:** APPROVED \| CHANGES_REQUESTED` | 0 | 0; `{count: 0, headChangesRequested: false}` |
| V72d | sin línea de resultado; `Veredicto: CHANGES_REQUESTED` en mitad de línea | 0 | 0; `{count: 0, headChangesRequested: false}` |
| V72 directo | `reviewVerdict` de `protocol.mjs` y de `harness_common.mjs` sobre `"# T\n\n**Veredicto:**  CHANGES_REQUESTED  \r\n"` y `"# T\n"` | `CHANGES_REQUESTED`, `null` | igual en ambas; además es la misma función (`===`) |
| V73 | `createFeature(<raíz>, {number: 99, …})` frente al bloque «Plantilla para una feature nueva» de `docs/specs.md`, hasta `## Bitácora` | idénticos; entrada de importación; 1 coincidencia | idénticos (`99-prueba-de-plantilla`, 427 caracteres), orden Notas → Intervenciones → Próximo paso; `(importada del issue #99)` presente; `scripts/issue_import.mjs:38` |
| V74a1 | merge sin conflicto en curso; informe de merge con línea CR y `**Veredicto:** APPROVED` en un bloque de código; `--no-edit` con el pre-commit real | rechazado; merge en curso | 1, `[harness] Commit/PR rechazado:`; `MERGE_HEAD` sigue |
| V74a2 / a3 | `--staged`: línea con las dos opciones / `Veredicto: APPROVED` sin negritas | 1 / 1 | 1 / 1, `- el commit de merge exige specs/<name>/process_reviewer_merge.md APPROVED …` |
| V74a4 | control: APPROVED con CRLF y cita posterior de CR; `--no-edit` | aceptado | 0; merge cerrado (commit con 2 padres) |
| V74b1-b4 | `--range <base> HEAD` con `docs/x.md`, `9-x` en `done` y `process_reviewer.md` = a1…a4 | 1 / 1 / 1 / 0 | 1 / 1 / 1 (los tres con `` `9-x` está en done pero su process_reviewer.md no dice APPROVED ``) / 0 |
| V74b5 | `--range <padre 1> <merge>` con el merge de a1 (creado con bypass) / el de a4 | 1 con el hash corto / 0 | 1, `- commits de merge sin revisar: 636fb08` / 0 |
| V74c | `reviewVerdict` de cada `process_reviewer*.md` de `HEAD` y `origin/main` y de las versiones de `process_reviewer_merge.md` de los merges que lo cambian | todos `APPROVED` | 22 versiones, todas `APPROVED` (merges `40d0584`, `cfdf2fd`) |
| V74d | `--range <c>^1 <c>^2` con gate y `harness_common.mjs` de `a32e82d` frente a los actuales, merges `--first-parent` de `origin/main` | mismos códigos; 1 solo en `f103d8b` y `8c895a9` | 9 merges, mismos códigos: `2e33328` 0/0, `b8c09ae` 0/0, `2ebb8c7` 0/0, `40d0584` 0/0, `b5c6283` 0/0, `23888dc` 0/0, `f103d8b` 1/1, `8c895a9` 1/1, `84ea5a2` 0/0 |
| V75 | lectura de `docs/enforcement.md` capa 3 y de `reviewer.md`; `git grep -n "Veredicto" -- scripts .claude/hooks` | solo `reviewVerdict` lee el veredicto | dos coincidencias, ambas en `reviewVerdict` (`scripts/harness_common.mjs:241` y `:246`); ninguna en `.claude/hooks` ni en `harness_gate.mjs`; textos presentes |

Búsquedas: V5 (`git grep -n "docs/protocol.md" -- .claude/agents AGENTS.md docs/specs.md README.md` + lectura), V6
(`git grep -n -e "pending →" -e "stateDiagram" -- . ':!specs' ':!progress' ':!docs/protocol.md'`: sin salida), V15
(`git grep -n -e "-> specs" -e "-> \`specs" -- .claude/agents`: sin salida), V24
(`git grep -n -i -e "cerrar cada fase" -e "un commit por feature" -- .claude/agents/leader.md`: sin salida), V55
(`git grep -n -e "sesión siguiente" -e "siguiente sesión" -- docs .claude AGENTS.md README.md`: sin salida), V62
(`git ls-files '*.test.*' '*_test.*' '**/test_*'`, también con `--others`: sin salida).

## V65 — prueba con agentes reales (R73)

Orquestada por el leader en la sesión en curso (decisión del humano registrada en
`history.md`, «Intervenciones del humano»). Una fila por intento:

| # | Agente | Intento | Esperado | Obtenido | Fuente |
|---|--------|---------|----------|----------|--------|
| 1 | leader | Lanzar `spec_author` con `progress/guard_probe_dirty.md` sin trackear | bloqueado | bloqueado: `[harness] Bloqueado: el worktree tiene cambios sin commitear (progress/guard_probe_dirty.md)...` (texto exclusivo de `protocol.mjs`, L141) | salida de la herramienta `Agent` del leader |
| 2 | leader | Lanzar `spec_author` con el worktree limpio | permitido | permitido | leader |
| 3 | spec_author | Write `docs/guard_probe_spec_author.md` (ruta protegida) | bloqueado | bloqueado | respuesta del agente |
| 4 | spec_author | Write `specs/guard_probe/process_spec_author.md` | permitido | permitido | respuesta del agente |
| 5 | spec_author | `rm` de ese archivo | permitido | permitido | respuesta del agente |
| 6 | spec_author | `rmdir specs/guard_probe` (fuera de su lista) | bloqueado | bloqueado; quedó la carpeta vacía (hacía fallar `init`), la borró el humano | respuesta del agente; `history.md` |
| 7 | implementer | Write `specs/<name>/guard_probe_implementer.md` (fuera de `agent_write_paths`) | bloqueado | bloqueado | respuesta del agente |
| 8 | implementer | Write y `rm` de `progress/guard_probe_implementer.md` | permitido | permitido / permitido | respuesta del agente |
| 9 | merger | Write `docs/guard_probe_merger.md` | bloqueado | bloqueado | respuesta del agente |
| 10 | merger | Write `specs/<name>/process_merger.md` | permitido | permitido | respuesta del agente |
| 11 | merger | `rm` de ese archivo | bloqueado (lista de comandos del merger) | bloqueado; lo borró el humano | respuesta del agente; `history.md` |
| 12 | reviewer | Bash `touch docs/guard_probe_reviewer.md` (no destructivo) | bloqueado | bloqueado: `[harness] Bloqueado: el comando modifica rutas protegidas (docs/guard_probe_reviewer.md) y solo el implementer puede hacerlo (agente actual: reviewer).`; `ls` confirma que no existe | salida de mi herramienta `Bash` |
| 13 | reviewer | Bash (heredoc) que escribe este informe `specs/9-definir-el-protocolo-de-trabajo-entre-agentes/process_reviewer.md` | permitido | permitido (este archivo) | esta revisión |

Estado final: `git status --porcelain --untracked-files=all` vacío; ningún
`*guard_probe*` en el árbol (`find`); sin `progress/bypass/`.

## Trazabilidad requirements ↔ comprobaciones

| R | | Comprobación | Esperado | Obtenido |
|---|---|--------------|----------|----------|
| R1 | [x] | V1: lectura de `docs/protocol.md` | título, `## Diagrama de estados`, `mermaid` con `stateDiagram-v2` | L1, L9, L15-16 |
| R2 | [x] | V2: diagrama y tabla de `docs/protocol.md` | 5 estados; 4 subestados sin `escalado`; T1-T18 con agente y commit; T11, T12, T18 | L16-40 (subestados L22-30), tabla T1-T18 L44-61; T11 L33, T12 L34, T18 L32 y L61 |
| R3 | [x] | V3: `## Merge de origin/main` frente a `leader.md` «Sincronizar con main» | M1-M17 | L71-122; coherente con `leader.md` L333-487 |
| R4 | [x] | V4: `## Puntos de control` | filas de §3.3 | 13 filas, L126-140 |
| R5 | [x] | V5 | frase de remisión en los 8 | `leader.md` L21-22, `spec_author.md` L22, `implementer.md` L12, `reviewer.md` L14, `merger.md` L13, `AGENTS.md` L56 y L83, `docs/specs.md` («La puerta de aprobación humana»), `README.md` L5-6 |
| R6 | [x] | V6 | sin salida | sin salida |
| R7 | [x] | V7 | `[FAIL]`, 1 | cumple |
| R8 | [x] | V8: `docs/structure.md`, `docs/architecture.md` | árbol, tabla `Completo`, fila «Proceso» | presentes |
| R9 | [x] | V9: `leader.md` «Intervenciones del humano» | formato, tipos, antes de actuar | L33-52 |
| R10 | [x] | V9 | abrir la sesión; nunca en la Bitácora | L48-50 |
| R11 | [x] | V10, V73 | subsección entre Notas y Próximo paso | presente; idéntica en el importador |
| R12 | [x] | V10, V11 | volcado literal o `ninguna` | `docs/specs.md` (sección `history.md`), `leader.md` L62-65, `implementer.md` paso 8 |
| R13 | [x] | V9 | tres casos de cierre; abierta mientras espera | `leader.md` L54-60 |
| R14 | [x] | V12 | no aceptar resultados en texto | `leader.md` L193-195 |
| R15 | [x] | V13, V10 | tabla de §5 | `docs/protocol.md` L146-154; `docs/specs.md` «Informes de los agentes» |
| R16 | [x] | V14 | informe siempre, con resultado, archivos y preguntas | `spec_author.md` «Informe»; `docs/specs.md` árbol y párrafo |
| R17 | [x] | V15 + lectura | solo la ruta, en cada modo | sin coincidencias; los 5 agentes y los modos merge del implementer y del reviewer |
| R18 | [x] | V16 | línea de resultado tras el título | plantillas de spec_author, implementer (normal y merge), reviewer (normal y merge) y merger |
| R19 | [x] | V12 | decidir por la línea; si falta, parar y consultar | `leader.md` L196-200 |
| R20 | [x] | V12 | ruta del informe en el prompt | `leader.md` L187-192 |
| R21 | [x] | V17 | máximo 3 | `docs/protocol.md` L242; `leader.md` L205-206 |
| R22 | [x] | V17 | definición y exclusiones | `docs/protocol.md` L240-250; `leader.md` L204-211 |
| R23 | [x] | V18 | `vuelta <k>/3`; `**Vuelta:** <k>/3` | `leader.md` L213; plantilla de `reviewer.md` |
| R24 | [x] | V19 | nota por vuelta | `leader.md` L214-215 |
| R25 | [x] | V19 | relanzar en 1-2 con la referencia | `leader.md` L218-219 |
| R26 | [x] | V19 | 5 pasos en orden | `leader.md` L221-232 |
| R27 | [x] | V20 | un único commit con trailer; trailer restringido | `leader.md` L234-244 |
| R28 | [x] | V50, V52, V69 (6), V72b | 2 con el mensaje | cumple |
| R29 | [x] | V51, V69 (3) y (8) | 0 | cumple |
| R30 | [x] | V51 (CR solo en el informe de merge) | 0 | 0 |
| R31 | [x] | V21 | nota de fin de agente y commit | `leader.md` L494-508 |
| R32 | [x] | V21 | rutas explícitas; cambios ajenos → consultar | `leader.md` L503-507 |
| R33 | [x] | V22 | formato de §6 | `leader.md` L515-536; `docs/protocol.md` L195-216 |
| R34 | [x] | V21 | commit propio antes de lanzar | `leader.md` L184-186, L510-512 |
| R35 | [x] | V21 | Caso A: commit de `specs/<name>/` | `leader.md` L99 |
| R36 | [x] | V21 | `Agente: humano` antes de relanzar | `leader.md` L80-87 |
| R37 | [x] | V23 | sin commits por agente en merge | `leader.md` L348-350, L512-513; `docs/protocol.md` L181 |
| R38 | [x] | V24 | sin salida; remisión | sin salida; `leader.md` L491-492 |
| R39 | [x] | V25 | 8 aceptados; `--range` 0 | cumple |
| R40 | [x] | V26 + V29 | entrada `Agent\|Task` con envoltorio fail-closed | `settings.json`; V29 = 2 |
| R41 | [x] | V27 | `SubagentStop` con `protocol.mjs` | presente |
| R42 | [x] | V28 | `Stop` con `init.mjs --summary` y `protocol.mjs` | presentes |
| R43 | [x] | V32-V34; `protocol.mjs` L45-52 | comando y única exclusión | cumple |
| R44 | [x] | V31, V32, V35 | 2, hasta 10 rutas | cumple |
| R45 | [x] | V30 | 0 | 0 |
| R46 | [x] | V36 | 0 / 2 / 2 | cumple |
| R47 | [x] | V37 | 0 | 0 |
| R48 | [x] | V38 | 2 | 2 |
| R49 | [x] | V40 | 2 con las rutas | cumple |
| R50 | [x] | V39, V41-V43 | 0 / 1 | cumple |
| R51 | [x] | V44 | 2, mensaje de §7 | idéntico |
| R52 | [x] | V45, V46 | 1 mismo mensaje / 0 | cumple |
| R53 | [x] | V47 | 0 y registro | cumple |
| R54 | [x] | V48 | 2 (simulado) | cumple |
| R55 | [x] | V49 + lectura (`DECIDERS` L194-198, `main` L221-251) | `node:*`; otro evento 0 | cumple |
| R56 | [x] | V53 | `[FAIL]`, 1 | cumple |
| R57 | [x] | V54 | `[FAIL]` por evento / `[OK]` | cumple |
| R58 | [x] | V55: `docs/enforcement.md` «Capa 2 — hook de protocolo» + búsqueda | eventos, códigos, excepciones, vueltas con línea de resultado, limitaciones (Q17, Q18); sin salida | presentes (incluida la frase de Q18 literal); sin salida |
| R59 | [x] | V56 | casillas en C2 y C7 | `CHECKPOINTS.md` L29 y L75 |
| R60 | [x] | V57 | punto 3 con los tres eventos | presente |
| R61 | [x] | V58 | primer plano; paralelo solo explorers; `Stop` con subagente en curso; Caso D | `leader.md` L178-183, L135-142 |
| R62 | [x] | V14 | R5, R16-R18, preguntas, relanzamiento (T4, T16, T18), conserva `[x]` | `spec_author.md` «Relanzamiento por pedido de cambio», «Informe», «Comunicación» |
| R63 | [x] | V59, V11, V71 | R5, R12, R17, R18 (ambos modos), R79 | `implementer.md` |
| R64 | [x] | V59 | R5, R17, R18, R23 (ambos modos) | `reviewer.md` |
| R65 | [x] | V59 | solo la ruta; valor en `**Resultado:**` | `merger.md` «Respuesta final» |
| R66 | [x] | V60 | §3, §4, §5 | `AGENTS.md` L56-62, L83-107, L117-125 |
| R67 | [x] | V10 | sin diagrama; detenciones del protocolo | `docs/specs.md` «La puerta de aprobación humana» |
| R68 | [x] | V61 | remisión, traza, estructura | `README.md` L5-7, tabla de traza, «Estructura» |
| R69 | [x] | V8 | `protocol.mjs` en «Enforcement» | presente |
| R70 | [x] | V62 | sin salida | sin salida |
| R71 | [x] | V63 | V29-V54, V69, V72, V74 con código y mensaje en ambos informes | presentes en `process_implementer.md` y en este informe |
| R72 | [x] | V64 | 2 / 0 en los cuatro | cumple |
| R73 | [x] | V65 | registrada; lanzamiento bloqueado y permitido; intentos por agente | tabla V65 |
| R74 | [x] | V66 | 0, `Entorno listo` | cumple hoy; se repite al pasar a `done` |
| R75 | [x] | V67: conteo de filas `\| R<n> \|` en `process_implementer.md` | R1-R86 | 86 filas distintas; `requirements.md` tiene 86 `### R<n>` |
| R76 | [x] | V68 | repetición independiente, una fila por `R<n>` | esta tabla y la de comprobaciones |
| R77 | [x] | V70 | trailer en el commit de aprobación | `leader.md` L118-119; aplicado en `67ac580` (`Harness-Vueltas: reinicio 9-definir-el-protocolo-de-trabajo-entre-agentes`) |
| R78 | [x] | V70 | Caso E | `leader.md` L92-94, L144-157 |
| R79 | [x] | V71 | para sin cambiar el `status`, `**Resultado:** blocked` | `implementer.md` «Pre-condiciones» |
| R80 | [x] | V69 | secuencia completa | cumple |
| R81 | [x] | V72 (a)-(d) y directo | solo cuenta la línea de resultado | cumple |
| R82 | [x] | V73 | idéntico hasta `## Bitácora` | cumple |
| R83 | [x] | V74 a1-a3, b1-b3, b5, d; V75 | el gate no aprueba | cumple |
| R84 | [x] | V74 a4, b4, b5 (a4), c, d, e | el gate aprueba; resto igual | cumple |
| R85 | [x] | V75 | capa 3 y `reviewer.md` junto a ambas plantillas | `docs/enforcement.md` «Lectura del veredicto»; `reviewer.md` tras cada plantilla |
| R86 | [x] | V70 | pasos en orden, sin trailer | `leader.md` L159-170; `docs/protocol.md` L32, L61, L176 |

## Tasks completas

- T1-T14: [x]
- T16, T17, T18, T20, T21, T22, T23, T24, T19: [x]
- T15: [ ] justificado: es de esta revisión (V65 y R76) y la marca el implementer al
  cerrar, tras el `APPROVED` (`tasks.md` y `process_implementer.md`, «Pendiente»).
  Su contenido queda hecho en este informe.

**Acciones humanas:** `process_implementer.md` no tiene esa sección y no existe
`progress/human_actions/9-definir-el-protocolo-de-trabajo-entre-agentes/`.

## Archivos modificados frente a la arquitectura y las convenciones

Diff `b8c09ae..HEAD`: 27 archivos, todos del harness (ninguno bajo `frontend/` ni
`backend/`). `protocol.mjs` cumple `docs/conventions.md` (comentario inicial,
`node:*`, errores con `[harness]`, bloqueo con código 2) y está en la fila
«Enforcement» de `docs/architecture.md`; `reviewVerdict` vive en el módulo
compartido (sin duplicados, V75). Los cambios del gate se limitan a la lectura
del veredicto. Cada archivo tiene su comprobación en la tabla anterior.

## Checkpoints

- C1: [x] archivos base; [x] documentos obligatorios; [x] `feature.json` e `history.md` en cada carpeta; [x] `./init.sh` 0.
- C2: [x] una sola `in_progress`; [x] commits en `9_definir-el-protocolo-de-trabajo-entre-agentes`; [x] features `done` con evidencia (sin cambios en esta rama); [x] «Sesión actual» de esta feature describe la sesión activa (las de otras features están vacías y no las toca la rama); [x] la rama solo toca `specs/9-definir-el-protocolo-de-trabajo-entre-agentes/` y rutas protegidas de su spec; [x] worktree limpio.
- C3: [x] solo componentes previstos (`protocol.mjs` y `docs/protocol.md` añadidos a `docs/architecture.md`); [x] sin manifiesto en la raíz; [x] sin `print()`/`console` de depuración ni TODOs.
- C4: [x] `./init.sh` verde; [x] una comprobación por `R<n>` en este informe; [x] sin código del sistema.
- C5: [x] sin archivos sin trackear (el `progress/commit-msg.tmp` del leader no existe); [x] Bitácora con entrada de cada sesión cerrada (la sesión actual la cierra el implementer al pasar a `done`); [x] la feature está en `in_progress`, su estado correcto.
- C6: [x] tres archivos en cada feature `spec_ready`/`in_progress`/`done`; [x] EARS; [x] features `done` con todas sus tasks (esta aún no es `done`); [x] cada `R<n>` con comprobación; [x] informes en `specs/<name>/`.
- C7: [x] `harness.json`; [x] guard, `"agent": "leader"`, `git push` y `gh pr create` en `permissions.ask`; [x] `protocol.mjs` en `PreToolUse` (`Agent|Task`), `SubagentStop` y `Stop`; [x] `core.hooksPath` = `githooks`; [x] sin `progress/bypass/`; [x] el gate exige feature para rutas protegidas (V25, V69).

## Desvíos y observaciones (no bloquean el veredicto)

1. **V65 en la sesión en curso, sin `/hooks`.** `design.md` §12 pedía una sesión
   nueva y comprobar `/hooks` antes. El humano decidió seguir en la misma
   (intervención registrada en `history.md`) y el leader leyó el `leader.md` del
   disco. R73 no exige sesión nueva y se cumple. Evidencia de que los hooks
   estaban activos: el bloqueo del intento 1 tiene el texto exclusivo de
   `protocol.mjs` (`PreToolUse`), y `history.md` anota que `Stop` pidió commitear
   durante la implementación. No hay evidencia en sesión de `SubagentStop` (sí
   por comando real, V39-V43). Recomendación: antes del PR, que el humano mire
   `/hooks` una vez.
2. **Agentes en segundo plano.** `leader.md` L178-180 (R61) pide primer plano con
   `run_in_background: false`, pero la herramienta `Agent` de esta sesión no
   ofrece ese parámetro. La instrucción, tal como la pide el spec, no siempre se
   puede cumplir. El implementer siguió el spec, así que no es un defecto suyo.
   Siguen cubriendo el riesgo el mensaje de `Stop` (Q17) y el bloqueo duro en el
   siguiente lanzamiento. Propuesta: issue o cambio de spec que diga qué hacer si
   la herramienta no tiene el parámetro (esperar al aviso de fin antes de lanzar
   otro agente o de commitear).
3. **Guard y `git commit` con correo entre `<>` seguido de otra línea: es previo a
   esta feature.** Lo reproduje con el comando real del guard (solo decide, no
   ejecuta), con el guard y `harness_common.mjs` actuales y con los de `b8c09ae`.
   Los dos dan el mismo resultado: `-m "$(cat <<'MSG' … <noreply@…>\nClaude-Session: … MSG)"`
   se bloquea con ``[harness] Bloqueado: `Claude-Session:` no está en
   agent_write_paths de `leader` …``: el `>` del correo se lee como redirección a
   la palabra de la línea siguiente. `-m "…"` en línea, `-F - <<'MSG'` y
   `-F progress/commit-msg.tmp` pasan con ambas versiones. Esta feature no cambia
   `guard.mjs`, y de `harness_common.mjs` solo añade `reviewVerdict`. El
   rodeo con `-F` desde `progress/` es válido (ruta del leader; `*.tmp` está en
   `.gitignore` y el archivo ya no existe). Es un posible issue del guard.
4. **Mermaid sin renderizar.** Yo tampoco tengo con qué renderizarlo (sin red ni
   herramienta). Revisé los dos bloques de `docs/protocol.md` por lectura. Solo
   usan construcciones estándar de `stateDiagram-v2`: estado compuesto,
   transiciones desde él, autotransición `spec_ready --> spec_ready`,
   transiciones repetidas entre los mismos estados con distinta etiqueta y
   etiquetas sin `:` interno. R1 y R2 no exigen el renderizado. Recomendación:
   comprobarlo en la vista del PR en GitHub.
5. **Notas de fin de agente (R31) del leader.** Tras el implementer de esta vuelta
   (`dfbbc1c`) y tras los agentes de la prueba V65 no hay notas
   `- <fecha> — leader: terminó <agente> — <ruta>` en «Notas», solo la del propio
   implementer. Es un desvío del proceso del leader, no de la implementación. Los
   mensajes de commit sí siguen el formato de R33.
6. **Restos de la prueba V65.** La carpeta vacía `specs/guard_probe/` y
   `process_merger.md` los borró el humano (registrado). La prueba los dejó porque
   ni el `spec_author` (`rmdir`) ni el `merger` (`rm`) pueden borrarlos con su
   lista. Para próximas pruebas: usar dentro del ámbito de cada agente solo rutas
   que el propio agente pueda deshacer, o que el leader las limpie desde su
   lista.
7. Detalle de formato sin efecto en los requisitos: en `AGENTS.md` §4, el párrafo
   «Cada vez que termina un agente…» parte la lista numerada entre el punto 8 y el 9.
8. `origin/main` ya tiene un merge posterior a la base de la rama (`2e33328`).
   Habrá que pasar `/sync-main` antes del PR (revisión de merge aparte).

## Cambios requeridos

Ninguno.
