# Implementación — feature 27-impedir-agentes-en-paralelo-y-definir-plan-b-de-primer-plano

**Resultado:** done

Vuelta 1/3. Hechas T1-T12. T13 (prueba en sesión real y humo del reviewer) y T14
(cierre) quedan para después de la promoción del humano, como indica `tasks.md`. Los
cuatro destinos de enforcement quedan **pendientes de promoción** en el draft.

## Archivos tocados

| Archivo | Cómo | Task |
|---------|------|------|
| `docs/protocol.md` | En su sitio: sección `## Un agente del flujo a la vez`, fila «Lanzar un agente del flujo», excepciones en «Puntos de control» y «Worktree limpio» | T1 |
| `docs/enforcement.md` | En su sitio: «Capa 2 — hook de protocolo»: párrafo inicial, tabla de eventos con `SubagentStart`, subsección «Registro de agentes en curso», fail-closed, excepciones y limitaciones | T2 |
| `docs/verification.md` | En su sitio: punto 3 con `SubagentStart` y la tabla «Casos obligatorios del protocolo: un agente del flujo a la vez» | T3 |
| `docs/index.md` | En su sitio: `agente del flujo`, `registro de agentes en curso`, `plan B`; `protocol.mjs` y `explorer` actualizadas | T4 |
| `CHECKPOINTS.md`, `README.md` | En su sitio: línea de C7 y línea de `protocol.mjs` del árbol | T5 |
| `specs/<name>/draft/_claude/hooks/protocol.mjs.draft` | Draft de `.claude/hooks/protocol.mjs` | T6-T9 |
| `specs/<name>/draft/_claude/settings.json.draft` | Draft de `.claude/settings.json` (evento `SubagentStart` y descripciones) | T10 |
| `specs/<name>/draft/scripts/init.mjs.draft` | Draft de `scripts/init.mjs` (`missingProtocolHooks` y `[OK]`) | T10 |
| `specs/<name>/draft/_claude/agents/leader.md.draft` | Draft de `.claude/agents/leader.md` (Plan B y viñetas) | T11 |
| `specs/<name>/tasks.md`, `history.md` | T1-T12 marcadas; Sesión actual (Agente, Inicio, Plan) | — |

Ningún archivo de enforcement se modificó en su sitio.

## Draft de enforcement

Salida de `node scripts/draft_flow.mjs check 27-impedir-agentes-en-paralelo-y-definir-plan-b-de-primer-plano` (código **1**, exactamente los cuatro destinos de `design.md` §2):

```text
[PEND]  .claude/agents/leader.md (modificado)
[PEND]  .claude/hooks/protocol.mjs (modificado)
[PEND]  .claude/settings.json (modificado)
[PEND]  scripts/init.mjs (modificado)
```

Tipo de cada destino: los cuatro son archivos existentes **modificados** (no creados ni borrados; no hay `borrar.txt`).

**Raíz de verificación:** `node scripts/draft_flow.mjs stage <name> C:/Users/rogar/AppData/Local/Temp/claude/s/429055989723/scratchpad/stage27` (fuera del repositorio; borrada al terminar, igual que el arnés). Con el draft aplicado:

- `./init.sh` en la raíz de `stage`: verde (`[OK] Entorno listo`), con `[OK]    Hook protocol.mjs configurado en PreToolUse (Agent), SubagentStart, SubagentStop y Stop`.
- Humo H1-H28 con el método de `docs/verification.md`, punto 3: arnés `humo.mjs` en un directorio temporal fuera del repo, escrito en su propia llamada (Write) y ejecutado en otra (`node <dir>/humo.mjs <raíz>`); toma de `.claude/settings.json` de la raíz de `stage` el `command` real de `PreToolUse` (matcher `Agent`), `SubagentStart`, `SubagentStop` y `Stop` y lo ejecuta con `sh -c`, `CLAUDE_PROJECT_DIR=<raíz>` y el payload por stdin. El registro solo se escribió a mano en la raíz temporal (H17, H18, H20, H22, H23, H26). Rama `99_humo` con `specs/99-humo/feature.json`. H28 se ejecutó primero (antes de añadir la feature `99-humo`, para no chocar con la regla de una sola feature `in_progress`) y H26 quitó `CLAUDECODE` solo del entorno de su proceso hijo.

### Tabla del humo (todos OK; `TODOS OK`)

| H | Caso | Código | Primera línea de stderr (recortada) | Registro al final |
|---|------|--------|-------------------------------------|-------------------|
| H1 | `pre implementer`, vacío + limpio | 0 | (vacío) | implementer/S1/pendiente |
| H2 | `pre reviewer` con implementer en curso | 2 | `[harness] Bloqueado: no se puede lanzar reviewer mientras implementer sigue en curso (lanzado 2026-12-09T18:35…` (contiene `de uno en uno`, `docs/protocol.md, «Un agente del flujo a la vez»` y `--limpiar-registro`) | igual que antes |
| H3 | `start implementer A1` | 0 | (vacío) | implementer/S1/A1 con `iniciado` |
| H4 | `pre Task merger` | 2 | `[harness] Bloqueado: no se puede lanzar merger mientras implementer sigue en curso…` | implementer/S1/A1 |
| H5 | `pre general-purpose` | 0 | (vacío) | sin cambios |
| H6 | `pre` sin `subagent_type` | 0 | (vacío) | sin cambios |
| H7 | `start general-purpose E1` | 0 | (vacío) | sin cambios |
| H8 | `pre general-purpose` con `docs/humo.md` y `progress/explore/humo.md` | 0 | (vacío) | sin cambios |
| H9 | H8 + `otro.txt` | 2 | `[harness] Bloqueado: el worktree tiene cambios sin commitear (docs/humo.md, otro.txt, progress/explore/humo.md…` | sin cambios |
| H10 | `pre reviewer` (sin `otro.txt`) | 2 | `[harness] Bloqueado: no se puede lanzar reviewer mientras implementer sigue en curso…` (no el de worktree sucio) | sin cambios |
| H11 | `Stop` con implementer en curso | 0 | (vacío) | sin cambios |
| H12 | `SubagentStop A1` con `otro.txt` | 2 | `[harness] Protocolo: al terminar, el worktree tiene cambios fuera de tu lista de escritura (otro.txt)…` | A1 sigue |
| H13 | `SubagentStop A1` sin `otro.txt` | 0 | (vacío) | vacío |
| H14a | `Stop` (`stop_hook_active` false) con `docs/humo.md` sin commitear | 2 | `[harness] Protocolo: el worktree tiene cambios sin commitear (docs/humo.md, progress/explore/humo.md)…` (contiene `.claude/agents/leader.md, «Plan B: Agent sin run_in_background»`) | vacío |
| H14b | `Stop` (`stop_hook_active` true) | 1 | igual que H14a | vacío |
| H15 | `pre reviewer` con `E1` sin `SubagentStop`; `start`/`stop reviewer B0` | 0 / 0 / 0 | (vacío) | vacío |
| H16 | `pre implementer`+`start A2` en S1; `pre reviewer` en S2 | 0 | (vacío) | solo reviewer/S2/pendiente |
| H17 | pendiente reviewer/S1 de hace 121 s; `pre implementer` | 0 | (vacío) | solo implementer/S1/pendiente |
| H18 | pendiente reviewer/S1 de hace 60 s; `pre implementer` | 2 | `[harness] Bloqueado: no se puede lanzar implementer mientras reviewer sigue en curso…` | reviewer/S1/pendiente |
| H19 | `start reviewer B1` sin pendiente; `stop B1` | 0 y 0 | (vacío) | iniciada B1; luego vacío |
| H20 | pendiente implementer sin `agent_id`; `stop Z9` | 0 | (vacío) | vacío |
| H21 | merge en curso (`git merge --no-ff --no-commit`): `pre implementer`, `start A3`, `pre reviewer`; luego registro vacío y `pre reviewer` | 0 / 2 / 0 | `[harness] Bloqueado: no se puede lanzar reviewer mientras implementer sigue en curso…` | reviewer/S1/pendiente (merge abortado) |
| H22 | registro `{`: `pre reviewer`; `pre general-purpose` con solo `progress/explore/humo.md`; con `docs/humo.md`; `Stop`; `start implementer` | 2 / 0 / 2 / 2 / 1 | `[harness] Bloqueado: no se pudo comprobar el registro de agentes en curso (el registro no es JSON válido)…`; el `start` da `[harness] Protocolo:` | `{` sin tocar |
| H23 | bloqueo con `mtime` actual; después con `mtime` de hace 31 s | 2 (10 364 ms) / 0 | `[harness] Bloqueado: no se pudo comprobar el registro de agentes en curso (no se pudo tomar el bloqueo del registro en 10 segundos)…` | reviewer/S1/pendiente; bloqueo retirado |
| H24 | 20 repeticiones de dos `pre` simultáneos (implementer y reviewer) | 20 veces un 0 y un 2 (`20`/`02`) | (vacío) | una entrada por repetición |
| H25 | `HARNESS_BYPASS=1`: `pre reviewer` y `start reviewer` con implementer iniciado | 0 y 0 | (vacío) | sin cambios; línea en `progress/bypass/S1.md` |
| H26 | limpieza con `CLAUDECODE`; sin ella; otra vez | 2 / 0 / 0 | `[harness] Bloqueado: --limpiar-registro lo ejecuta el humano en su terminal, fuera de Claude Code…`; `[OK]    Registro de agentes en curso borrado (…)`; `[OK]    No había registro de agentes en curso` | con `CLAUDECODE` no borra; después sin registro ni bloqueo |
| H27 | `git status --porcelain` tras H1 | salida vacía | — | el registro existe y no se lista |
| H28 | `node scripts/init.mjs` sin `SubagentStart`; restaurado | 1 / 0 | `[FAIL]  Falta el hook protocol.mjs en .claude/settings.json: SubagentStart`; `[OK]    Hook protocol.mjs configurado en PreToolUse (Agent), SubagentStart, SubagentStop y Stop` | — |

H2 (segundo agente del flujo bloqueado con el mensaje de R2) y H5/H8 (explorer permitido con el primero en curso) cubren R49.

## Mapa `R<n>` → comprobación

Feature del harness: la evidencia es la comprobación reproducible (V de `design.md` §9.3), no un test.

| R | Comprobación | Resultado |
|---|--------------|-----------|
| R1, R2 | H2, H4, H18 (V1) | OK |
| R3 | H1, H27 | OK |
| R4 | H2, H10, H9, H18 (registro igual tras el bloqueo) | OK |
| R5 | H24 | OK (20/20) |
| R6 | H10 | OK |
| R7 | H21 | OK |
| R8 | H3; la pendiente de cualquier antigüedad se elige en `oldestPending` (sin filtro de edad), y la poda va después de buscarla | OK (H3) + inspección |
| R9 | H19 | OK |
| R10 | H3, H19 | OK |
| R11 | H13, H19, H20 | OK |
| R12 | H12 | OK |
| R13 | H17, H18 | OK |
| R14 | H16 | OK |
| R15 | H17 (descarta la caducada al escribir) | OK |
| R52 | H16 | OK |
| R16 | H5, H6 | OK |
| R17 | H5, H7 | OK |
| R18 | H8, H9 | OK |
| R19 | H22 | OK |
| R20 | H7, H8 | OK |
| R21 | H15 | OK |
| R22 | H22, H23 | OK |
| R23 | H22 (`start` con registro inválido da 1 con `[harness] Protocolo:`); el aviso de `SubagentStop` usa el mismo camino (`removeFromRegistry` en `try/catch`, código 1 salvo 2 por R12) | OK (H22) + inspección |
| R24 | H23 | OK |
| R25 | H25 | OK |
| R26, R27 | H26 | OK |
| R28 | H11 | OK |
| R29 | H14a, H14b | OK |
| R30 | H22 (`Stop` con registro `{` aplica la regla vigente: 2) | OK |
| R31 | V2: `hooks.SubagentStart` de `.claude/settings.json` en la raíz de `stage` ejecuta `protocol.mjs` | OK |
| R32 | H28 (V3) | OK |
| R33 | V4: `grep -n SubagentStart CHECKPOINTS.md` → línea 75 (C7) | OK |
| R34-R38 | V5: sección `### Plan B: Agent sin run_in_background` en el draft de `leader.md` (líneas 380-395 de la versión de `stage`) con los 4 puntos | OK |
| R39, R40 | V6: viñetas de «Lanzar agentes e informes» en el draft (bloqueo, espera del aviso de fin, commit, comando de limpieza solo para el humano, «No lo ejecutes tú») | OK |
| R41-R43 | V7: inspección de `docs/protocol.md` (sección nueva, filas de «Puntos de control», tabla y párrafo de «Worktree limpio») | OK |
| R44 | V8: inspección de `docs/enforcement.md`; `grep -n "No sabe si hay subagentes" docs/enforcement.md` sin resultados (rc 1) | OK |
| R45 | V9: inspección de `docs/verification.md` (`SubagentStart` en el punto 3 y la tabla de casos) | OK |
| R46 | V10: las tres entradas nuevas en `docs/index.md` (líneas 31, 117, 153); `./init.sh` verde | OK |
| R47 | V11: `grep -n "protocol.mjs" README.md` → línea 94 con «un agente del flujo a la vez» | OK |
| R48 | V12: `check` sale con 1 y lista exactamente los cuatro destinos (arriba); ningún destino se tocó en su sitio (`git status` solo lista docs, `CHECKPOINTS.md`, `README.md`, el spec y `draft/`) | OK |
| R49 | Esta sección (V13) | OK |
| R50 | Pendiente: lo hace el reviewer (T13) tras la promoción | No aplica aún |
| R51 | Pendiente: cierre (T14) | No aplica aún |

## `./init.sh`

`./init.sh` en el repositorio, con los documentos y el draft: sin ningún `[FAIL]`, termina con `[OK]    Entorno listo. Puedes empezar a trabajar.` (solo los `[WARN]` de `tbd` de `frontend/` y `backend/`). En la raíz de `stage` con el draft aplicado, también verde.

## Notas para el leader y el humano

- **Promoción pendiente:** el humano ejecuta `node scripts/draft_flow.mjs command 27-impedir-agentes-en-paralelo-y-definir-plan-b-de-primer-plano` y commitea con `Agente: humano`; después, T13 (prueba de `design.md` §9.2 y reviewer).
- Aviso de proceso: el guard bloqueó un `node` con un script que contenía rutas de enforcement en su heredoc y una orden con variable de shell (`rm -rf "$STAGE"`); se rehízo con `Edit` y con rutas literales, sin esquivar el guard.
- Decisión de implementación dentro de `design.md`: en un `SubagentStop`, si la comprobación del worktree lanza una excepción de git, se devuelve 1 con el mensaje «error inesperado» y se quita igualmente la entrada del registro (el subagente termina igual).
