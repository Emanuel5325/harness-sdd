# Implementación — feature 9-definir-el-protocolo-de-trabajo-entre-agentes

**Resultado:** done

Vuelta 1/3. Ámbito harness: sin tests permanentes. Sin commits ni push; `status`
sigue en `in_progress`. T1-T14 en `[x]`.

## Pendiente (no hecho, no darlo por verificado)

- **V65 / R73 (prueba con agentes reales): PENDIENTE.** Requiere una sesión nueva
  de Claude Code posterior al cambio de `.claude/settings.json`, y la herramienta
  `Agent`, que solo tiene el leader. Debe incluir, además de los intentos de
  escritura de cada agente, un lanzamiento real bloqueado con el worktree sucio y
  uno permitido con el worktree limpio.
- **T15 queda en `[ ]`** a propósito: es del reviewer (V65 y R76) y la marca el
  implementer al cerrar, tras el `APPROVED` (`tasks.md`).
- **Mermaid no se ha renderizado** (no hay herramienta): la sintaxis de los dos
  diagramas de `docs/protocol.md` está revisada solo por lectura.

## Para el leader: decidir antes de cerrar

1. **`scripts/issue_import.mjs` no incluye la subsección nueva.** Su
   `HISTORY_TEMPLATE` no tiene `### Intervenciones del humano`, así que las
   features importadas a partir de ahora no coinciden con la plantilla de
   `docs/specs.md`, que es lo que exige `202612051515-github-issue-import` R3. El
   spec de esta feature no lo contempla (ni `tasks.md` ni `design.md` §9 listan
   ese archivo, y no está en la tabla de requisitos reemplazados), por eso no lo he
   modificado. Mitigación incluida: `leader.md` ordena crear la subsección si
   falta. Corregirlo es añadir tres líneas a la plantilla, con cambio de spec.
2. **Posible falso positivo del límite de vueltas.** `design.md` §7 fija la
   expresión `Veredicto:\**\s*CHANGES_REQUESTED` sobre todo el informe (así está
   implementada). Un `process_reviewer.md` `APPROVED` que cite en su texto
   `**Veredicto:** CHANGES_REQUESTED` contaría como `CHANGES_REQUESTED`. Solo
   bloquea con 3 o más coincidencias en la serie. Limitarla a la primera línea que
   empieza por `**Veredicto:**` lo evitaría, con cambio de diseño. El reviewer de
   esta feature conviene que no escriba esa cadena literal en su informe.
3. La Sesión actual de esta feature no tiene `### Intervenciones del humano`: las
   decisiones del humano están en «Notas» (protocolo anterior). Al cerrar hay que
   volcarlas, o moverlas antes a la subsección.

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

## Cómo se verificó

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
| R2 | V2: inspección del primer diagrama y su tabla | 5 estados, 4 subestados, T1-T17 | Cumple; 17 filas T |
| R3 | V3: sección de merge frente a `leader.md` | M1-M17 | Cumple; 17 filas M |
| R4 | V4: tabla «Puntos de control» | Filas de §3.3 | Cumple |
| R5 | V5: `git grep docs/protocol.md` | Frase de remisión en los 8 | Presente en los 8 |
| R6 | V6: `git grep` de las dos cadenas fuera de `specs/`, `progress/`, `docs/protocol.md` | Sin salida | Sin salida |
| R7 | V7 | `[FAIL]`, código 1 | Cumple |
| R8 | V8: `structure.md`, `architecture.md` | Árbol, tabla `Completo`, fila «Proceso» | Cumple |
| R9 | V9: `leader.md` «Intervenciones del humano» | Formato y momento | Cumple |
| R10 | V9: ídem | Abrir sesión, nunca Bitácora | Cumple |
| R11 | V10: plantilla de `docs/specs.md` | Subsección entre Notas y Próximo paso | Cumple (ver punto 1 de «Para el leader») |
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
| R28 | V50, V52, V69-6 | Código 2 | Cumple |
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
| R51 | V44 | 2 | Cumple |
| R52 | V45, V46 | 1 / 0 | Cumple |
| R53 | V47 | 0 y registro | Cumple |
| R54 | V48 | 2 | Cumple (simulado) |
| R55 | V49 | Imports y evento ajeno 0 | Cumple |
| R56 | V53 | `[FAIL]`, 1 | Cumple |
| R57 | V54 | `[FAIL]` / `[OK]` | Cumple |
| R58 | V55: `enforcement.md` «Capa 2 — hook de protocolo» | Eventos, códigos, excepciones, vueltas, limitaciones | Cumple |
| R59 | V56: `CHECKPOINTS.md` | Casillas en C2 y C7 | Cumple |
| R60 | V57: `verification.md` punto 3 | Tres eventos, bloquea y permite | Cumple |
| R61 | V58: `leader.md` | Primer plano; Caso D | Cumple |
| R62 | V14: `spec_author.md` | Preguntas y relanzamiento | Cumple |
| R63 | V59: `implementer.md` | Paso 8, respuestas, pre-condición | Cumple |
| R64 | V59: `reviewer.md` | Normal y merge | Cumple |
| R65 | V59: `merger.md` | Solo ruta; valor en `**Resultado:**` | Cumple |
| R66 | V60: `AGENTS.md` §3-§5 | Reglas del protocolo | Cumple |
| R67 | V10: `specs.md` | Sin diagrama; puntos de escalado | Cumple |
| R68 | V61: `README.md` | Remisión, traza, estructura | Cumple |
| R69 | V8: `architecture.md` | `protocol.mjs` en «Enforcement» | Cumple |
| R70 | V62: `git ls-files` (con no trackeados) | Sin salida | Sin salida |
| R71 | V63: tabla de ejecuciones de este informe | V29-V54 y V69 | Presentes; falta la del reviewer |
| R72 | V64 | 2 / 0 | Cumple |
| R73 | V65 | Prueba con agentes reales | **PENDIENTE** (sesión nueva) |
| R74 | V66: `./init.sh` | 0, `Entorno listo` | Cumple hoy; se repite al pasar a `done` |
| R75 | V67: esta tabla | R1-R80 | Cumple |
| R76 | V68 | Repetición en `process_reviewer.md` | Pendiente del reviewer |
| R77 | V70: Caso B | Trailer al aprobar | Cumple |
| R78 | V70: Caso E | Selección, reanudación, `status` | Cumple |
| R79 | V71: pre-condiciones de `implementer.md` | Para sin cambiar `status` | Cumple |
| R80 | V69 | Secuencia completa | Cumple |
