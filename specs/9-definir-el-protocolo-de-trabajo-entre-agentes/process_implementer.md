# Implementación — feature 9-definir-el-protocolo-de-trabajo-entre-agentes

**Resultado:** done

Vuelta 1/3 (serie nueva, tras aprobar el spec revisado). Ámbito harness: sin tests
permanentes. Sin commits ni push; `status` sigue en `in_progress`. T1-T14
(`d5e0650`) y T16-T24 en `[x]`; T15 en `[ ]`.

## Pendiente (no hecho, no darlo por verificado)

- **V65 / R73 (prueba con agentes reales): PENDIENTE.** Sigue requiriendo una
  sesión nueva de Claude Code: los hooks nuevos pueden estar ya activos en la
  sesión en curso (Q18), pero el leader que orquesta la prueba debe cargar el
  `leader.md` nuevo. Además usa la herramienta `Agent`, que solo tiene el leader.
  Antes, comprobar con `/hooks` que `protocol.mjs` está en `PreToolUse`,
  `SubagentStop` y `Stop`. Debe incluir, además de los intentos de escritura de
  cada agente, un lanzamiento real bloqueado con el worktree sucio y uno permitido
  con el worktree limpio.
- **T15 queda en `[ ]`** a propósito: es del reviewer (V65 y R76) y la marca el
  implementer al cerrar, tras el `APPROVED` (`tasks.md`).
- **Mermaid no se ha renderizado** (no hay herramienta): la sintaxis de los dos
  diagramas de `docs/protocol.md` (incluida la transición T18) está revisada solo
  por lectura.

## Para el leader

- Las decisiones del humano anteriores al protocolo nuevo siguen en «Notas» de la
  Sesión actual, no en `### Intervenciones del humano`. Al cerrar la sesión hay
  que volcar también esas, o moverlas antes a la subsección.

## Archivos

| Archivo | Cambio |
|---------|--------|
| `docs/protocol.md` (nuevo) | Fuente única: dos diagramas, puntos de control, informes, commits, worktree, vueltas, intervenciones |
| `.claude/hooks/protocol.mjs` (nuevo) | Hook de protocolo |
| `.claude/settings.json` | `PreToolUse` `Agent\|Task` (fail-closed), `SubagentStop`, segundo `command` en `Stop` |
| `scripts/init.mjs` | Dos `BASE_FILES` y comprobación del registro del hook |
| `.claude/agents/{leader,spec_author,implementer,reviewer,merger}.md` | Protocolo, informes y respuesta solo con la ruta |
| `AGENTS.md`, `README.md`, `CHECKPOINTS.md` | Remisión a `docs/protocol.md` y reglas |
| `docs/{specs,enforcement,verification,structure,architecture}.md` | Según `design.md` §9 |
| `specs/<name>/{tasks,history,process_implementer}.md` | Estado de la sesión |

Detalles de redacción que no piden literalmente los `R<n>`:

- `README.md` «Adoptarlo en un proyecto» lista `docs/protocol.md` (`init` lo exige).
- `leader.md`: crear la subsección de intervenciones si falta; tras abortar un
  merge, commitear la entrada de la Bitácora y los informes sin commitear (el hook
  `Stop` y el siguiente lanzamiento exigen worktree limpio).
- `docs/enforcement.md`: la mención `human_action -> ...` pasa a la línea de
  resultado (R17, R19).

## Archivos de la serie nueva (T16-T24)

| Archivo | Cambio | Task |
|---------|--------|------|
| `scripts/harness_common.mjs` (enforcement) | Función exportada `reviewVerdict(text)` | T16 |
| `.claude/hooks/protocol.mjs` | Toma y re-exporta `reviewVerdict`; `reviewRounds` la usa; sin la constante `CHANGES_REQUESTED`; texto nuevo del mensaje de `Stop` | T16, T23 |
| `scripts/issue_import.mjs` (enforcement) | `### Intervenciones del humano` en `HISTORY_TEMPLATE` | T17 |
| `scripts/harness_gate.mjs` (enforcement) | `reviewVerdict(...) === "APPROVED"` en `approvedMergeReviews` y `checkRange`; sin la constante `APPROVED` | T20 |
| `docs/enforcement.md` | Límite de vueltas y capa 3 con la línea de resultado; limitaciones de `Stop` y de activación de hooks | T18, T21, T23, T24 |
| `docs/protocol.md` | T18 en diagrama, tabla y «Commits» > «Cuándo» | T22 |
| `.claude/agents/leader.md` | «Cambios al spec con la feature en `in_progress`»; `Stop` con un subagente en curso | T22, T23 |
| `.claude/agents/spec_author.md` | Relanzamiento desde `in_progress` o `blocked`; conserva las tasks `[x]` | T22 |
| `.claude/agents/reviewer.md` | El veredicto se lee solo de la línea de resultado (dos plantillas) | T21 |

## Comprobaciones de la revisión y de la segunda revisión (T19)

`verify.mjs` del scratchpad (no versionado), ampliado con V72-V74 y con el mensaje
completo en V44 y V45, y ejecutado entero sobre el árbol de trabajo actual: **0
fallos**. Se repitieron con el código nuevo V0, V7, V25, V29-V54, V64 y V69, con
los mismos resultados que en la tabla de abajo (salvo el texto de `Stop`, que es el
nuevo). Los `git commit` y el `HARNESS_BYPASS=1` de V47 y V74b5 ocurren solo en
repositorios temporales, como pide `design.md` §12; en este repositorio no se
commiteó ni se usó bypass.

| V | Caso | Esperado | Obtenido |
|---|------|----------|----------|
| V25 / V74e | Secuencia de 8 commits con hooks reales y gate nuevo; `--range` | aceptados; 0 | 8 aceptados; 0; worktree limpio |
| V44 | `Stop` sucio en `9_x` | 2, mensaje de `design.md` §7 completo | 2, `[harness] Protocolo: el worktree tiene cambios sin commitear (docs/x.md). Si un subagente sigue en curso, no commitees sus cambios: espera a que termine. Si no, antes de terminar el turno commitea los cambios del último agente o los tuyos (docs/protocol.md); si no son de ningún agente, pregúntale al humano.` |
| V45 | Ídem con `stop_hook_active` | 1, mismo mensaje | 1, mensaje idéntico |
| V50 / V51 / V52 | Límite de vueltas con el hook nuevo | 2 / 0 en las 7 / 2 | Igual; mensaje `[harness] Bloqueado: la feature 9-x agotó las 3 vueltas…` |
| V69 | Agotamiento y reanudación (1)-(9) | como antes | Igual: (3) 0; (4) rechazado `[harness] Commit/PR rechazado: … (encontradas: ninguna)`; (6) 2; (8) 0 |
| V64 | Humo del guard tras cambiar `harness_common.mjs` | 2 / 0 en `Edit`, `Write`, `Bash`, `PowerShell` | 2 / 0 en los cuatro |
| V72a | Línea de resultado `APPROVED` con citas de rechazo (bloque de código y celda) | 0; `{count: 0, headChangesRequested: false}` | 0; igual |
| V72b | Línea `CHANGES_REQUESTED`, cita de `APPROVED`, `HEAD` en CRLF | 2; `{count: 3, headChangesRequested: true}` | 2 con el mensaje de R28; igual |
| V72c | Línea con las dos opciones | 0 | 0; `{count: 0, headChangesRequested: false}` |
| V72d | Sin línea de resultado, texto en mitad de línea | 0 | 0; `{count: 0, headChangesRequested: false}` |
| V72 directo | `reviewVerdict` desde `protocol.mjs` y desde `harness_common.mjs` | `"CHANGES_REQUESTED"` y `null` | Igual en ambos |
| V73 | `createFeature` en una raíz temporal frente a la plantilla de `docs/specs.md` | Idéntico hasta `## Bitácora`; entrada de importación; una coincidencia en el script | Idéntico (`99-prueba-de-plantilla`); entrada presente; `scripts/issue_import.mjs:38` |
| V74a1 | `git commit --no-edit` de un merge, rechazo con cita de `APPROVED` | rechazado, merge en curso | 1, `[harness] Commit/PR rechazado: … features que lo cumplen: ninguna`; merge en curso |
| V74a2 / a3 | `--staged`: línea con opciones / sin negritas | 1 / 1 | 1 / 1, mismo mensaje |
| V74a4 | `APPROVED` en CRLF con cita posterior de rechazo | commit aceptado | 0, merge cerrado |
| V74b1-b3 | `--range` con feature `done` e informes de a1-a3 | 1 | 1 en las tres, `` `9-x` está en done pero su process_reviewer.md no dice APPROVED `` |
| V74b4 | Ídem con el informe de a4 | 0 | 0 |
| V74b5 | `--range <padre 1> <merge>` con informe a1 / a4 | 1 con el hash / 0 | 1, `commits de merge sin revisar: <hash corto>` / 0 |
| V74c | `reviewVerdict` de los informes versionados | todos `"APPROVED"` | 19/19 en `HEAD` y `origin/main`; en los merges `40d0584` y `cfdf2fd`, `"APPROVED"` |
| V74d | `--range <c>^1 <c>^2` con el gate de `a32e82d` y con el nuevo, 9 merges de `origin/main` | mismos códigos | Iguales: 1 en `f103d8b` y `8c895a9` con ambos; 0 en los otros 7 |
| V75 | Inspección de `enforcement.md` y `reviewer.md`; búsqueda de `Veredicto` en `scripts` y `.claude/hooks` | Solo `reviewVerdict` lee el veredicto | Dos coincidencias, ambas en `reviewVerdict` de `harness_common.mjs`; ninguna en `.claude/hooks`; textos presentes |
| V2 | Diagrama y tabla de `docs/protocol.md` | T1-T18, 4 subestados | 18 filas T; `in_progress --> spec_ready` en el Mermaid; sin subestado `escalado` |
| V14 | `spec_author.md` | Relanzamiento desde `in_progress`/`blocked`; conserva `[x]` | Presente |
| V55 | `enforcement.md` y búsqueda de «sesión siguiente» / «siguiente sesión» | Contenido de R58; sin salida | Presente; sin salida |
| V58 | `leader.md` | Primer plano, Caso D, `Stop` con un subagente en curso | Presente |
| V70 | `leader.md`: Casos B y E y la subsección de T18 | Presentes | Presentes |
| V6, V15, V24, V62 | Búsquedas repetidas tras editar documentos | sin salida | Sin salida |
| V66 | `./init.sh` | 0, `Entorno listo` | 0, `[OK]    Entorno listo. Puedes empezar a trabajar.` |
| Extra | `harness_gate.mjs --staged` en este repo sobre un índice temporal (`GIT_INDEX_FILE` en el scratchpad) con los 11 archivos cambiados | 0 | 0 |

Un comando `Bash` mío fue bloqueado por falso positivo del guard (heredoc hacia el
scratchpad junto a otro segmento; limitación ya documentada en `enforcement.md`).
Escribí ese script con Write, fuera del repo, y separé las búsquedas.

## Cómo se verificó (T1-T14)

- Script `verify.mjs` en el scratchpad (no versionado): ejecuta los `command`
  reales de `.claude/settings.json` con `sh -c`, `CLAUDE_PROJECT_DIR` y el payload
  por stdin, sobre repositorios git temporales y copias sin `.git`. Los `git
  commit` y el `HARNESS_BYPASS=1` de V47 ocurren solo dentro de esos repositorios
  temporales, en procesos hijos del script; no se usó bypass ni se commiteó en este
  repositorio. Resultado: **0 fallos**.
- Inspecciones y `git grep` sobre el árbol de trabajo (tabla final).
- El guard bloqueó dos comandos `Bash` míos por falso positivo (leyó como
  escritura el cuerpo de un heredoc y un patrón de búsqueda con `>`). El primero
  era una edición de `leader.md`, ruta de mi lista: la hice con Write. El segundo
  mezclaba búsquedas de solo lectura con la marca de T12: busqué con Grep y marqué
  con Edit.

## Comprobaciones ejecutadas del hook, `init`, commits y guard (V0, V7, V25, V29-V54, V64, V69)

| V | Caso | Esperado | Obtenido (código y mensaje) |
|---|------|----------|-----------------------------|
| V0 | Copia sin cambios, `init` | 0 | 0, `Entorno listo` |
| V7 | Sin `docs/protocol.md` | 1 | 1, `[FAIL]  Falta archivo base: docs/protocol.md` |
| V25 | 8 commits con hooks reales + `--range` | todos aceptados, 0 | 8 aceptados; `--range` 0; worktree limpio |
| V29 | `PreToolUse` sin `node` en `PATH` | 2 | 2, `[harness] Bloqueado: no se pudo ejecutar el hook de protocolo; Node.js >= 20 es obligatorio…` |
| V30 | Limpio, `implementer` (`Agent`); `reviewer` (`Task`) | 0 | 0 / 0 |
| V31 | `docs/x.md` modificado, `reviewer` (`Agent` y `Task`) | 2 | 2, `[harness] Bloqueado: el worktree tiene cambios sin commitear (docs/x.md). Commitea…` |
| V32 | Sin trackear, `spec_author` | 2 | 2, mismo mensaje con `nuevo.md` |
| V33 | Solo `.claude/settings.local.json` (control: git sí lo lista) | 0 | 0 |
| V34 | Solo `x.tmp` ignorado | 0 | 0 |
| V35 | 12 sin trackear | 2, 10 rutas y «y 2 más» | 2, `f10.md … f19.md y 2 más` |
| V36 | Informe de explorer: `general-purpose` (y sin `subagent_type`) / `spec_author`; además `history.md` | 0 / 2 / 2 | 0, 0 / 2 / 2 |
| V37 | Merge en conflicto, `merger` | 0 | 0 |
| V38 | Directorio sin git | 2 | 2, `[harness] Bloqueado: no se pudo comprobar el worktree (git status falló: …)` |
| V39 | `SubagentStop` `reviewer`, solo su informe | 0 | 0 |
| V40 | Ídem con `docs/x.md` | 2 | 2, `[harness] Protocolo: al terminar, el worktree tiene cambios fuera de tu lista de escritura (docs/x.md)…` |
| V41 | Ídem con `stop_hook_active` | 1 | 1, mismo mensaje |
| V42 | `implementer` con `docs/x.md` + `tasks.md`; sin `agent_type` | 0; 2 | 0; 2 |
| V43 | `SubagentStop` con merge en curso | 0 | 0 |
| V44 | `Stop` sucio en `9_x` | 2 | 2, `[harness] Protocolo: el worktree tiene cambios sin commitear (docs/x.md)…` |
| V45 | Ídem con `stop_hook_active` | 1 | 1, mismo mensaje |
| V46 | Limpio en `9_x`; sucio en `main`; merge en curso | 0 / 0 / 0 | 0 / 0 / 0 |
| V47 | `HARNESS_BYPASS=1` en V31, V40, V44 | 0 y líneas de bypass | 0 / 0 / 0; 3 líneas en `progress/bypass/s47.md` |
| V48 | Node anterior a 20 | 2 | 2, `[harness] Bloqueado: se requiere Node.js >= 20 (detectado 18.0.0)…`. **Simulado** con un `--import` que redefine `process.versions`; no hay un Node viejo instalado |
| V49 | Evento `Notification`; imports estáticos | 0; solo `node:*` | 0; `node:fs`, `node:path`, `node:child_process`, `node:url` |
| V50 | 3 `CHANGES_REQUESTED`, `implementer` | 2 | 2, `[harness] Bloqueado: la feature 9-x agotó las 3 vueltas … Pásala a blocked y consulta al humano; … Harness-Vueltas: reinicio 9-x` |
| V51 | 2 CR; `HEAD` APPROVED; trailer; merge; `reviewer`; CR solo en el informe de merge; `blocked` | 0 en las 7 | 0 en las 7 |
| V52 | Trailer de otra feature (`9-xy`) | 2 | 2 |
| V53 | Sin `protocol.mjs` | 1 | 1, `[FAIL]  Falta archivo base: .claude/hooks/protocol.mjs` |
| V54 | Sin `SubagentStop` / sin `Agent\|Task` / `Stop` sin hook; repo real | 1 nombrando el evento; `[OK]` | 1 en las tres con el evento; en el repo `[OK]    Hook protocol.mjs configurado…` |
| V64 | Humo del guard: `Edit`, `Write`, `Bash`, `PowerShell` | 2 / 0 cada uno | 2 / 0 en los cuatro |
| V69 | (1)-(9) de agotamiento y reanudación | (1),(2),(5),(7),(9) aceptados; (3) 0; (4) rechazado; (6) 2; (8) 0 | Igual que lo esperado; (4) `[harness] Commit/PR rechazado: … (encontradas: ninguna)`; (6) mensaje de V50 |

`./init.sh` en el árbol de trabajo (V66): código 0, `[OK]    Entorno listo. Puedes empezar a trabajar.`

## Trazabilidad (una fila por `R<n>`)

| R | Comprobación | Esperado | Obtenido |
|---|--------------|----------|----------|
| R1 | V1: inspección de `docs/protocol.md` | Título, sección, `mermaid` `stateDiagram-v2` | Cumple |
| R2 | V2: inspección del primer diagrama y su tabla | 5 estados, 4 subestados, T1-T18 | Cumple; 18 filas T |
| R3 | V3: sección de merge frente a `leader.md` | M1-M17 | Cumple; 17 filas M |
| R4 | V4: tabla «Puntos de control» | Filas de §3.3 | Cumple |
| R5 | V5: `git grep docs/protocol.md` | Frase de remisión en los 8 | Presente en los 8 |
| R6 | V6: `git grep` de las dos cadenas fuera de `specs/`, `progress/`, `docs/protocol.md` | Sin salida | Sin salida |
| R7 | V7 | `[FAIL]`, código 1 | Cumple |
| R8 | V8: `structure.md`, `architecture.md` | Árbol, tabla `Completo`, fila «Proceso» | Cumple |
| R9 | V9: `leader.md` «Intervenciones del humano» | Formato y momento | Cumple |
| R10 | V9: ídem | Abrir sesión, nunca Bitácora | Cumple |
| R11 | V10: plantilla de `docs/specs.md` | Subsección entre Notas y Próximo paso | Cumple; el importador coincide (R82) |
| R12 | V10, V11: `docs/specs.md`, `leader.md`, `implementer.md` paso 8 | Volcado literal o `ninguna` | Cumple |
| R13 | V9: «Cerrar la sesión» | Tres casos; abierta mientras espera | Cumple |
| R14 | V12: «Lanzar agentes e informes» | No aceptar resultados en texto | Cumple |
| R15 | V13, V10: tabla en `protocol.md` y `specs.md` | Tabla de §5 | Cumple |
| R16 | V14: `spec_author.md`, `specs.md` | Informe siempre | Cumple |
| R17 | V15: Grep de `-> specs` en agentes y lectura de cada respuesta | Sin `<estado> -> <ruta>`; solo ruta | Sin coincidencias; cinco archivos y ambos modos |
| R18 | V16: plantillas de informe | Línea de resultado tras el título | Cumple |
| R19 | V12 | Decidir por la línea; parar si falta | Cumple |
| R20 | V12 | Ruta en el prompt y respuesta solo ruta | Cumple |
| R21 | V17 | Máximo 3 | Cumple |
| R22 | V17 | Definición y exclusiones | Cumple |
| R23 | V18: `leader.md`, `reviewer.md` | `vuelta <k>/3`, `**Vuelta:**` | Cumple |
| R24 | V19 | Nota por vuelta | Cumple |
| R25 | V19 | Relanzar en 1-2 | Cumple |
| R26 | V19 | Orden de 5 pasos | Cumple |
| R27 | V20: «Otra serie» | Un único commit; trailer restringido | Cumple |
| R28 | V50, V52, V69-6, V72b | Código 2 | Cumple (repetido con `reviewVerdict`) |
| R29 | V51, V69-3, V69-8 | Código 0 | Cumple |
| R30 | V51 (informe de merge) | Código 0 | Cumple |
| R31 | V21: «Tras cada agente» | Nota y commit | Cumple |
| R32 | V21 | Rutas explícitas | Cumple |
| R33 | V22: `leader.md`, `protocol.md` | Formato de §6 | Cumple |
| R34 | V21 | Commit propio antes de lanzar | Cumple |
| R35 | V21: Caso A | Commit de `specs/<name>/` | Cumple |
| R36 | V21: acciones humanas | Commit `Agente: humano` | Cumple |
| R37 | V23 | Sin commits por agente en merge | Cumple |
| R38 | V24: `git grep` | Sin salida; remisión | Sin salida |
| R39 | V25 | 8 aceptados, `--range` 0 | Cumple |
| R40 | V26 (inspección), V29 | Entrada con envoltorio | Cumple |
| R41 | V27: `settings.json` | `SubagentStop` | Cumple |
| R42 | V28 | `Stop` con ambos | Cumple |
| R43 | V32-V34; lectura de `worktreeChanges` | Comando y exclusión | Cumple |
| R44 | V31, V32, V35 | Código 2 | Cumple |
| R45 | V30 | 0 | Cumple |
| R46 | V36 | 0 / 2 / 2 | Cumple |
| R47 | V37 | 0 | Cumple |
| R48 | V38 | 2 | Cumple |
| R49 | V40 | 2 | Cumple |
| R50 | V39, V41-V43 | 0 / 1 | Cumple |
| R51 | V44 | 2 y mensaje de §7 completo | Cumple con el mensaje nuevo |
| R52 | V45, V46 | 1 con el mismo mensaje / 0 | Cumple |
| R53 | V47 | 0 y registro | Cumple |
| R54 | V48 | 2 | Cumple (simulado) |
| R55 | V49 | Imports y evento ajeno 0 | Cumple |
| R56 | V53 | `[FAIL]`, 1 | Cumple |
| R57 | V54 | `[FAIL]` / `[OK]` | Cumple |
| R58 | V55: `enforcement.md` «Capa 2 — hook de protocolo» y búsqueda de «sesión siguiente» | Eventos, códigos, excepciones, vueltas con línea de resultado, limitaciones (Q17, Q18); sin salida | Cumple; sin salida |
| R59 | V56: `CHECKPOINTS.md` | Casillas en C2 y C7 | Cumple |
| R60 | V57: `verification.md` punto 3 | Tres eventos, bloquea y permite | Cumple |
| R61 | V58: `leader.md` | Primer plano; Caso D; `Stop` con un subagente en curso | Cumple |
| R62 | V14: `spec_author.md` | Preguntas; relanzamiento (T4, T16, T18); conserva las tasks `[x]` | Cumple |
| R63 | V59: `implementer.md` | Paso 8, respuestas, pre-condición | Cumple |
| R64 | V59: `reviewer.md` | Normal y merge | Cumple |
| R65 | V59: `merger.md` | Solo ruta; valor en `**Resultado:**` | Cumple |
| R66 | V60: `AGENTS.md` §3-§5 | Reglas del protocolo | Cumple |
| R67 | V10: `specs.md` | Sin diagrama; puntos de escalado | Cumple |
| R68 | V61: `README.md` | Remisión, traza, estructura | Cumple |
| R69 | V8: `architecture.md` | `protocol.mjs` en «Enforcement» | Cumple |
| R70 | V62: `git ls-files` (con no trackeados) | Sin salida | Sin salida |
| R71 | V63: tablas de ejecuciones de este informe | V29-V54, V69, V72 y V74 | Presentes; falta la del reviewer |
| R72 | V64, repetido tras cambiar `harness_common.mjs` | 2 / 0 | Cumple |
| R73 | V65 | Prueba con agentes reales | **PENDIENTE** (sesión nueva) |
| R74 | V66: `./init.sh` | 0, `Entorno listo` | Cumple hoy; se repite al pasar a `done` |
| R75 | V67: esta tabla | R1-R86 | Cumple |
| R76 | V68 | Repetición en `process_reviewer.md` | Pendiente del reviewer |
| R77 | V70: Caso B | Trailer al aprobar | Cumple |
| R78 | V70: Caso E | Selección, reanudación, `status` | Cumple |
| R79 | V71: pre-condiciones de `implementer.md` | Para sin cambiar `status` | Cumple |
| R80 | V69 | Secuencia completa | Cumple (repetido) |
| R81 | V72 (a)-(d) y directo | Solo cuenta la línea de resultado | Cumple |
| R82 | V73 | `history.md` idéntico a la plantilla hasta `## Bitácora` | Cumple |
| R83 | V74 a1-a3, b1-b3, b5, d; V75 | El gate no aprueba | Cumple |
| R84 | V74 a4, b4, b5-a4, c, d, e | El gate aprueba; resto de reglas igual | Cumple |
| R85 | V75: `enforcement.md` capa 3 y `reviewer.md` | Línea de resultado, valor exacto | Cumple |
| R86 | V70: «Cambios al spec con la feature en `in_progress`» y `protocol.md` | Pasos en orden, sin trailer | Cumple |
