# Review — feature 27-impedir-agentes-en-paralelo-y-definir-plan-b-de-primer-plano

**Veredicto:** CHANGES_REQUESTED
**Vuelta:** 1/3

Feature del **harness**: la evidencia de cada `R<n>` es una comprobación reproducible
(`docs/verification.md`, «Verificación del harness»), no un test. Revisado sobre `HEAD`
`ef8caab` (promoción `89a2633`, `Agente: humano`, ya commiteada).

## Motivo del rechazo (resumen)

El humo H1-H28 repetido en un clon temporal pasa entero y el código promovido cumple
el diseño, pero **la prueba en una sesión real (`design.md` §9.2) no confirma lo que el
diseño le pide confirmar y la sesión real lo contradice**: §9.2 termina con «Confirma
en Claude Code lo que el humo supone del payload (`SubagentStart` con `agent_id`…)».
En la sesión del leader (`c8432d20-…`), el lanzamiento de **este** reviewer dejó en el
registro real una entrada que **nunca pasó a iniciada**:

```text
<git dir> = G:/proyectos/github/harness-sdd/.git/worktrees/27-impedir-agentes-en-paralelo
<git dir>/harness/agentes_en_curso.json (lectura, 2026-12-09T19:36:11Z):
  { "agent_type": "reviewer", "session_id": "c8432d20-a2cd-4535-a075-38bb16ee3dfa",
    "agent_id": null, "lanzado": "2026-12-09T19:28:27.257Z", "iniciado": null }
```

A las 19:32:09Z y a las 19:36:11Z (más de 7 minutos después de lanzarme, conmigo en
curso) seguía `agent_id: null`. Es decir, el `SubagentStart` de esta sesión no
registró el inicio: la entrada dejó de contar a los 120 s (R13) y desde las
19:30:27Z el hook **ya no bloquearía** lanzar otro agente del flujo aunque este
reviewer siga en curso (lanzado en segundo plano: `requestShape: "background"` en
`subagents/*.meta.json` de la sesión, es decir, justo el caso del plan B). El criterio
C1 («bloquea … mientras otro de ellos sigue en curso») solo queda demostrado en
Claude Code durante 120 s.

Causa probable (no confirmada): la sesión empezó a las 18:08Z, **antes** de la
promoción (19:27:39Z); Claude Code toma una instantánea de los hooks al iniciar, así
que `PreToolUse`, `SubagentStop` y `Stop` (que ya existían) ejecutan el
`protocol.mjs` nuevo, pero el evento **nuevo** `SubagentStart` no está registrado en
la sesión. `design.md` §10 da por hecho que «los hooks se activan en la sesión en
curso». También es posible que el payload real de `SubagentStart` no traiga
`agent_type`/`agent_id` como supone §11; sin una sesión nueva no se puede distinguir.
La prueba de §9.2 que anotó el leader (reviewer B bloqueado a los pocos segundos de
A) pasa igual sin `SubagentStart`, porque la pendiente de A todavía no había
caducado: no prueba el supuesto.

## Trazabilidad requirements ↔ comprobaciones

Humo = mi repetición de H1-H28 (tabla más abajo) en un clon temporal tras la
promoción. «Insp.» = inspección del archivo promovido o del documento.

| R | Comprobación | Esperado | Obtenido | ¿OK? |
|---|--------------|----------|----------|------|
| R1 | Humo H2, H4, H10, H18 | 2 con agente del flujo en curso de la sesión | 2 en los cuatro | [x] |
| R2 | Humo H2, H4, H10, H18 (comprobación de prefijo y subcadenas en el arnés) | `[harness] Bloqueado: no se puede lanzar <t> mientras <c> sigue en curso (lanzado …)`, `de uno en uno`, `docs/protocol.md, «Un agente del flujo a la vez»`, comando de limpieza | Las cuatro cumplen | [x] |
| R3 | Humo H1 | 0 y una pendiente `implementer`/`S1` | 0; `implementer/S1/pendiente` | [x] |
| R4 | Humo H2, H4, H10, H18 (registro byte a byte igual), H4x (worktree sucio, sin archivo de registro), H23 (bloqueo no tomado, sin archivo) | Ninguna entrada nueva | Igual / sin archivo | [x] |
| R5 | Humo H24 | 20/20 con un 0 y un 2 y una sola entrada | 20/20 (`02`/`20`); el 2 siempre con el mensaje de R2 | [x] |
| R6 | Humo H10 | Mensaje de R2, no el de worktree sucio | Mensaje de R2 | [x] |
| R7 | Humo H21 (merge `--no-ff --no-commit` en curso) | 2 con agente en curso; 0 y pendiente con registro vacío | 0/0/2/0; `reviewer/S1/pendiente` | [x] |
| R8 | Humo H3 y H3b (pendiente de **otra** sesión y 200 s de antigüedad) | Se le pone `agent_id` e `iniciado` | `implementer/S1/A1+iniciado`; `implementer/S2/A7+iniciado` | [x] en el humo; **[ ] sin confirmar en Claude Code** (ver resumen) |
| R9 | Humo H19 | Iniciada `B1` con la sesión del payload | `reviewer/S1/B1` | [x] |
| R10 | Humo H3, H3b, H19 | 0 | 0 | [x] |
| R11 | Humo H13, H15, H19, H20 | Entrada quitada (por `agent_id` o pendiente más antigua) | Registro vacío en los cuatro | [x] |
| R12 | Humo H12, H22b (`otro.txt`) | 2 y la entrada sigue | 2; `A1` sigue / registro `{` intacto | [x] |
| R13 | Humo H17 (121 s) y H18 (60 s) | 0 y 2 | 0 y 2 | [x] |
| R14 | Humo H16 | `S2` no ve el `implementer` de `S1` | 0 | [x] |
| R15 | Humo H17 | La pendiente caducada se descarta al escribir | Solo la nueva | [x] |
| R52 | Humo H16 | Al escribir en `S2` se descartan las de `S1` | Solo `reviewer/S2/pendiente` | [x] |
| R16 | Humo H5, H6 | 0 con agente del flujo en curso | 0 y 0 | [x] |
| R17 | Humo H5, H6, H7 | Registro sin cambios | Sin cambios | [x] |
| R18 | Humo H8 (`docs/humo.md` del implementer en curso + `progress/explore/`) y H9 (+ `otro.txt`) | 0 y 2 | 0 y 2 | [x] |
| R19 | Humo H22 (registro `{`: solo `progress/explore/` → 0; con `docs/humo.md` → 2) | Solo la lista `"*"` | 0 y 2 | [x] |
| R20 | Humo H7 + H8 (explorer `E1` en curso) | Decide igual | 0 | [x] |
| R21 | Humo H15 (`E1` sin `SubagentStop`) | 0 | 0 | [x] |
| R22 | Humo H22 (registro no válido) y H23 (bloqueo 10 s, 10 416 ms) | 2, `[harness] Bloqueado:`, causa y `--limpiar-registro` | Cumple; «no obtener el directorio git» por insp. (`registryPaths` lanza dentro de `withRegistry` → `registryFailure`, `protocol.mjs` 151-156, 378-381) | [x] |
| R23 | Humo H22 (`SubagentStart` → 1) y H22b (`SubagentStop` → 1 con `no se pudo quitar`; con `otro.txt` → 2 sin tocar el registro) | 1 con `[harness] Protocolo:`; salvo 2 por R12 | Cumple | [x] |
| R24 | Humo H23 (`mtime` de hace 31 s) | Retira el bloqueo y permite | 0; bloqueo retirado | [x] |
| R25 | Humo H25 | 0 y 0, registro sin cambios, línea en `progress/bypass/` | Cumple (2 líneas en `progress/bypass/S1.md` del clon) | [x] |
| R26 | Humo H26 (sin `CLAUDECODE`, dos veces) | 0 con `[OK]` y borrado; luego `[OK]    No había…` | Cumple | [x] |
| R27 | Humo H26 (con `CLAUDECODE=1`) | 2, `[harness] Bloqueado:`, sin borrar | Cumple (registro y bloqueo conservados) | [x] |
| R28 | Humo H11 | 0, stderr vacío | 0, vacío | [x] en el humo; en la sesión real depende de `SubagentStart` (ver resumen) |
| R29 | Humo H14 (`stop_hook_active` false y true) | 2 y 1 con `.claude/agents/leader.md, «Plan B: Agent sin run_in_background»` | Cumple | [x] |
| R30 | Humo H22 (`Stop` con registro `{`) | Regla vigente: 2 | 2 | [x] |
| R31 | Insp. de `.claude/settings.json` (Grep): `"SubagentStart"` en la línea 27 con `command` `node "${CLAUDE_PROJECT_DIR}/.claude/hooks/protocol.mjs"` (línea 32) | Registrado | Registrado | [x] |
| R32 | Humo H28 | `[FAIL]  Falta el hook protocol.mjs en .claude/settings.json: SubagentStart`, código 1 | Cumple | [x] |
| R33 | `grep -n SubagentStart CHECKPOINTS.md` | Línea de C7 | Línea 75 | [x] |
| R34 | Insp. `.claude/agents/leader.md` | `### Plan B: Agent sin run_in_background` | Línea 380, con la condición de aplicación | [x] |
| R35-R38 | Insp. `.claude/agents/leader.md` 380-395 | Puntos 1-4 de `design.md` §7.1 | Presentes y literales | [x] |
| R39, R40 | Insp. `.claude/agents/leader.md` 345-361 (viñetas de «Lanzar agentes e informes») | Bloqueo, espera del aviso de fin y commit; limpieza solo por el humano, «No lo ejecutes tú» | Presentes | [x] |
| R41 | Insp. `docs/protocol.md` 254-284 | Sección con definiciones, regla, registro, limpieza y plan B | Presente | [x] |
| R42 | Insp. `docs/protocol.md` «Puntos de control» | Fila «Lanzar un agente del flujo»; excepción en «Terminar el turno del leader» | Presentes | [x] |
| R43 | Insp. tabla de «Worktree limpio» | Excepciones de R18 y R28 | Presentes | [x] |
| R44 | Insp. `docs/enforcement.md` 239-388; `grep -c "No sabe si hay subagentes" docs/enforcement.md` | `SubagentStart`, registro (ubicación, formato, vida, 120 s, sesiones, bloqueo, poda), limpieza, limitaciones de §11; sin la limitación vieja | Todo presente; `grep` → 0 | [x] |
| R45 | Insp. `docs/verification.md` 294-320 | `SubagentStart` y la tabla de casos obligatorios | Presentes | [x] |
| R46 | `grep` en `docs/index.md` | Tres entradas nuevas; `protocol.mjs` y `explorer` actualizadas | Líneas 31, 117, 153; 32 y 116 actualizadas; `./init.sh` verde (enlaces) | [x] |
| R47 | `grep -n "hooks/protocol.mjs" README.md` | Menciona un agente del flujo a la vez | Línea 94 | [x] |
| R48 | `git show --name-only` de cada commit de la rama | Los cuatro destinos solo en el commit `Agente: humano` | Solo en `89a2633` (`Agente: humano`); `1eb1872` (`Agente: implementer`) solo toca docs, `CHECKPOINTS.md`, `README.md` y `draft/` | [x] |
| R49 | `process_implementer.md`, «Draft de enforcement» y «Tabla del humo» | H1-H28 con resultado; H2 bloqueado y H5/H8 permitidos | Presente | [x] |
| R50 | Este informe: humo repetido (abajo) y §9.2 (abajo) | Humo sobre los promovidos y §9.2 completa | Humo OK; **§9.2 incompleta: el supuesto de `SubagentStart` no se confirma y el registro real lo contradice** | [ ] |
| R51 | Cierre (T14) | `check` con 0, sin `draft/`, `./init.sh` verde | No aplica aún: `check` sale con 0 y `./init.sh` verde; `draft/` existe hasta T14 | — (pendiente de T14) |

## Humo H1-H28 repetido sobre los archivos promovidos

- **Raíz:** `git clone` del worktree en `HEAD` `ef8caab` a
  `C:/Users/rogar/AppData/Local/Temp/claude/s/429055989723/scratchpad/clone27`
  (fuera del repositorio). Rama `99_humo` con `specs/99-humo/feature.json`
  (`status: pending`), creada por el arnés después de H28.
- **Arnés:** `C:/Users/rogar/AppData/Local/Temp/claude/s/429055989723/scratchpad/humo27/humo.mjs`,
  escrito con `cat > … <<'EOF'` como único comando de su llamada y ejecutado en otra
  (`node <dir>/humo.mjs <raíz>`). Toma de `.claude/settings.json` de la raíz el
  `command` real de `PreToolUse` (matcher con `Agent`), `SubagentStart`,
  `SubagentStop` y `Stop` y lo ejecuta con `sh -c`, `CLAUDE_PROJECT_DIR=<raíz>` y el
  payload por stdin. Los `command` leídos: el de `PreToolUse` con el envoltorio
  `rc=$?…`; los otros tres, `node "${CLAUDE_PROJECT_DIR}/.claude/hooks/protocol.mjs"`.
- El registro solo se escribió a mano en la raíz temporal
  (`clone27/.git/harness/agentes_en_curso.json`). En H26 el comando de limpieza se
  ejecutó con `cwd` en la raíz temporal y sin `CLAUDE_PROJECT_DIR`; `CLAUDECODE` se
  quitó solo del entorno del proceso hijo. El registro del repositorio no se tocó
  (comprobado leyéndolo antes y después: misma entrada).
- Primera ejecución: dos falsos negativos del arnés (en H23 leía el registro después
  del segundo caso; en H28 contaba como «otro FAIL» la línea final
  `[FAIL]  Entorno NO está listo…`). Corregí las dos condiciones del arnés y repetí
  todo sobre un clon nuevo; la tabla es de la segunda ejecución. El único «FALLA»
  que imprime es H28 por esa línea final, que es la esperada con código 1.
- `git status --porcelain` del clon al terminar: vacío. Clon y arnés borrados al
  terminar.

| H | Caso | Código | Primera línea de stderr (recortada) | Registro / efecto | ¿OK? |
|---|------|--------|-------------------------------------|-------------------|------|
| H1 | `pre implementer`, vacío + limpio | 0 | (vacío) | `implementer/S1/pendiente` | [x] |
| H2 | `pre reviewer` | 2 | `[harness] Bloqueado: no se puede lanzar reviewer mientras implementer sigue en curso (lanzado 2026-12-09T19:35:06.158Z). Los agentes del flujo se lanzan de uno en uno…` | Sin cambios | [x] |
| H3 | `SubagentStart implementer A1` | 0 | (vacío) | `implementer/S1/A1+iniciado` | [x] |
| H3b | Pendiente `implementer/S2` de hace 200 s; `SubagentStart implementer A7` en `S1` (extra, R8) | 0 | (vacío) | `implementer/S2/A7+iniciado` | [x] |
| H4 | `pre Task merger` | 2 | `[harness] Bloqueado: no se puede lanzar merger mientras implementer sigue en curso…` | Sin cambios | [x] |
| H4x | Registro vacío, `otro.txt`; `pre implementer` (extra, R4) | 2 | `[harness] Bloqueado: el worktree tiene cambios sin commitear (otro.txt)…` | Sin archivo de registro | [x] |
| H5 | `pre general-purpose` | 0 | (vacío) | Sin cambios | [x] |
| H6 | `pre` sin `subagent_type` | 0 | (vacío) | Sin cambios | [x] |
| H7 | `SubagentStart general-purpose E1` | 0 | (vacío) | Sin cambios | [x] |
| H8 | `pre general-purpose` con `docs/humo.md` y `progress/explore/humo.md` | 0 | (vacío) | Sin cambios | [x] |
| H9 | H8 + `otro.txt` | 2 | `[harness] Bloqueado: el worktree tiene cambios sin commitear (docs/humo.md, otro.txt, progress/explore/humo.md)…` | Sin cambios | [x] |
| H10 | `pre reviewer` con `docs/humo.md` | 2 | Mensaje de R2 (no el de worktree sucio) | Sin cambios | [x] |
| H11 | `Stop` con implementer en curso y cambios | 0 | (vacío) | — | [x] |
| H12 | `SubagentStop implementer A1` con `otro.txt` | 2 | `[harness] Protocolo: al terminar, el worktree tiene cambios fuera de tu lista de escritura (otro.txt)…` | `A1` sigue | [x] |
| H13 | `SubagentStop implementer A1` sin `otro.txt` | 0 | (vacío) | Vacío | [x] |
| H14 | `Stop` con `stop_hook_active` false / true | 2 / 1 | `[harness] Protocolo: el worktree tiene cambios sin commitear (docs/humo.md, progress/explore/humo.md). Si un subagente sigue en curso…` (los dos con `.claude/agents/leader.md, «Plan B: Agent sin run_in_background»`) | — | [x] |
| H15 | `pre reviewer`; `start`/`stop reviewer B0` (con `E1` sin `SubagentStop`) | 0 / 0 / 0 | (vacío) | Vacío | [x] |
| H16 | `pre`+`start implementer A2` en `S1`; `pre reviewer` en `S2` | 0 / 0 / 0 | (vacío) | `reviewer/S2/pendiente` | [x] |
| H17 | Pendiente `reviewer/S1` de hace 121 s; `pre implementer` | 0 | (vacío) | `implementer/S1/pendiente` | [x] |
| H18 | Pendiente `reviewer/S1` de hace 60 s; `pre implementer` | 2 | `[harness] Bloqueado: no se puede lanzar implementer mientras reviewer sigue en curso…` | Sin cambios | [x] |
| H19 | `SubagentStart reviewer B1` sin pendiente; `SubagentStop B1` | 0 / 0 | (vacío) | `reviewer/S1/B1`; luego vacío | [x] |
| H20 | Pendiente `implementer` sin `agent_id`; `SubagentStop implementer Z9` | 0 | (vacío) | Vacío | [x] |
| H21 | Merge en curso: `pre implementer`, `start A3`, `pre reviewer`; registro vacío y `pre reviewer` | 0 / 0 / 2 / 0 | Mensaje de R2 | `reviewer/S1/pendiente`; tras abortar, worktree limpio | [x] |
| H22 | Registro `{`: `pre reviewer`; explorer con solo `progress/explore/humo.md`; con `docs/humo.md`; `Stop`; `SubagentStart implementer` | 2 / 0 / 2 / 2 / 1 | `[harness] Bloqueado: no se pudo comprobar el registro de agentes en curso (el registro no es JSON válido)…`; el `start`: `[harness] Protocolo: no se pudo registrar el inicio de implementer…` | `{` intacto | [x] |
| H22b | Registro `{`: `SubagentStop implementer A4` con cambios propios; con `otro.txt` (extra, R23/R12) | 1 / 2 | `[harness] Protocolo: no se pudo quitar implementer del registro de agentes en curso (el registro no es JSON válido)…`; `[harness] Protocolo: al terminar…` (sin aviso de registro) | `{` intacto | [x] |
| H23 | Bloqueo con `mtime` actual; con `mtime` de hace 31 s | 2 (10 416 ms) / 0 | `[harness] Bloqueado: no se pudo comprobar el registro de agentes en curso (no se pudo tomar el bloqueo del registro en 10 segundos)…` | Sin registro tras el 2; después `reviewer/S1/pendiente` y bloqueo retirado | [x] |
| H24 | 20 × dos `pre` simultáneos (implementer, reviewer) | 20/20 un 0 y un 2 | El 2 siempre con el mensaje de R2 | Una entrada por repetición | [x] |
| H25 | `HARNESS_BYPASS=1`: `pre reviewer`, `SubagentStart reviewer` con implementer iniciado | 0 / 0 | (vacío) | Registro sin cambios; 2 líneas en `progress/bypass/S1.md` | [x] |
| H26 | Limpieza con `CLAUDECODE=1`; sin ella; otra vez | 2 / 0 / 0 | `[harness] Bloqueado: --limpiar-registro lo ejecuta el humano en su terminal, fuera de Claude Code (la variable CLAUDECODE está definida).`; `[OK]    Registro de agentes en curso borrado (…)`; `[OK]    No había registro de agentes en curso` | Conservados con `CLAUDECODE`; borrados sin ella | [x] |
| H27 | `git status --porcelain` tras H1 | Salida vacía | — | El registro existe y no se lista | [x] |
| H28 | `node scripts/init.mjs` sin `SubagentStart`; restaurado | 1 / 0 | `[FAIL]  Falta el hook protocol.mjs en .claude/settings.json: SubagentStart` (único `[FAIL]` además de la línea final «Entorno NO está listo»); restaurado: `[OK]    Hook protocol.mjs configurado en PreToolUse (Agent), SubagentStart, SubagentStop y Stop` | `settings.json` restaurado idéntico | [x] |

## Prueba en una sesión real (`design.md` §9.2)

Copiada de `history.md`, «Sesión actual» > «Notas» (anotación del leader, commit
`ef8caab`):

> 2026-12-09 — leader: prueba en sesión real (design §9.2, R50), un solo mensaje con
> tres llamadas `Agent`: reviewer A permitido (respondió `ok`); reviewer B bloqueado
> con `[harness] Bloqueado: no se puede lanzar reviewer mientras reviewer sigue en
> curso (lanzado 2026-12-09T19:27:49.086Z)…` (mensaje de R2 con `--limpiar-registro`);
> general-purpose permitido (respondió `ok`). Nada escrito en el repo.

| Paso de §9.2 | Esperado | Obtenido | ¿OK? |
|--------------|----------|----------|------|
| 1-2. Un mensaje con dos `reviewer` y un `general-purpose` | Un `reviewer` bloqueado con el mensaje de R2; el otro y el explorer responden `ok` | Así (nota del leader; `subagents/*.meta.json` de la sesión muestra «Prueba hook reviewer A» y «Prueba hook explorer» terminados) | [x] |
| 3. Tras el aviso de fin, el leader lanza al `reviewer` de la feature | Permitido (registro vacío) | Permitido (este reviewer) | [x] |
| 4. Anotación en «Notas» y nada escrito en el repositorio | Anotado; worktree limpio | Anotado; `git status --porcelain` vacío al empezar esta revisión | [x] |
| Confirmación: `SubagentStart` con `agent_id`, misma sesión en `PreToolUse` y `Stop` | La entrada del agente lanzado pasa a iniciada | **No**: la entrada de este reviewer sigue `agent_id: null` / `iniciado: null` más de 7 min después de lanzarlo (registro real, arriba). Dejó de contar a los 120 s | [ ] |

## Comprobaciones V1-V14 (`design.md` §9.3)

| V | R | Resultado |
|---|---|-----------|
| V1 | R1-R30, R52 | Humo H1-H28 (+ H3b, H4x, H22b) todo OK en el clon |
| V2 | R31 | `hooks.SubagentStart` de `.claude/settings.json` ejecuta `protocol.mjs` (Grep, líneas 27-32). El `node -e` de solo lectura con `require("./.claude/settings.json")` lo bloqueó el guard («modifica rutas protegidas»); lo sustituí por Grep, sin rodearlo |
| V3 | R32 | H28 OK |
| V4 | R33 | `CHECKPOINTS.md:75` |
| V5 | R34-R38 | `leader.md:380-395` |
| V6 | R39, R40 | `leader.md:345-361` |
| V7 | R41-R43 | `docs/protocol.md:135-141`, `245-253`, `254-284` |
| V8 | R44 | `docs/enforcement.md:239-388`; `grep -c "No sabe si hay subagentes"` → 0 |
| V9 | R45 | `docs/verification.md:296-320` |
| V10 | R46 | `docs/index.md:31, 117, 153`; `./init.sh` verde |
| V11 | R47 | `README.md:94` |
| V12 | R48 | `check` sale con 0 tras la promoción (`[OK]    draft de …: sin cambios pendientes`); los destinos solo cambian en `89a2633` (`Agente: humano`) |
| V13 | R49 | Sección del humo en `process_implementer.md` presente |
| V14 | R50 | Humo repetido: OK. §9.2: **incompleta** (confirmación de `SubagentStart` contradicha) |

## Tasks completas

- T1-T12: [x]
- T13: [ ] — justificado en `tasks.md` (la marca el implementer tras el `APPROVED`); su contenido es esta revisión y no se cumple entero (§9.2)
- T14: [ ] — justificado (cierre tras el `APPROVED`)

## Draft de enforcement y acciones humanas

- `node scripts/draft_flow.mjs check 27-impedir-agentes-en-paralelo-y-definir-plan-b-de-primer-plano` → código 0 (`sin cambios pendientes`).
- `process_implementer.md` no tiene «Acciones humanas»; no hay scripts en `progress/human_actions/`.

## `./init.sh`

En el repositorio: código 0, `[OK]    Entorno listo. Puedes empezar a trabajar.`, con
`[OK]    Hook protocol.mjs configurado en PreToolUse (Agent), SubagentStart, SubagentStop y Stop`
y solo los `[WARN]` de `tbd` de `frontend/` y `backend/`. Sin líneas de
vulnerabilidad (auditorías en `tbd`, sin cambios en `dev_commands`, `dev_dirs` ni
listados): «Salidas del `[FAIL]`» no aplica.

## Checkpoints

- C1: [x] base, documentos, features con `feature.json`/`history.md`, `./init.sh` 0
- C2: [x] una feature `in_progress`; commits en `27_…`; «Sesión actual» de la sesión activa; el diff solo toca `specs/27-…/` y las rutas protegidas que pide el spec; worktree limpio salvo este informe
- C3: [x] sin componentes nuevos; sin `package.json`/`requirements.txt` en la raíz; sin `TODO` ni `console.log` en `protocol.mjs`
- C4: [ ] `./init.sh` verde y checklist por `R<n>`, pero R50 sin evidencia completa
- C5: [ ] la Bitácora no tiene aún entrada de la sesión del implementer ni del cierre (se evalúa al cerrar; no es motivo de este rechazo)
- C6: [x] 3 archivos del spec, EARS, reports en `specs/<name>/`, cada `R<n>` con comprobación (R50 incompleta, ver C4)
- C7: [x] `harness.json`; guard y `"agent": "leader"`; `protocol.mjs` en los cuatro eventos; `core.hooksPath` = `githooks`; sin `progress/bypass/`; los destinos protegidos van en commits con feature

## Remediación

No aplica (el spec no tiene `R<n>` de remediación).

## Tests de cobertura

No aplica (feature del harness, sin tests).

## Forma de la cobertura

No aplica (no cambia `coverage` ni su configuración).

## Observaciones (no bloquean)

1. `decideSubagentStart` guarda `agent_id: "sin-id"` si el payload no lo trae
   (`protocol.mjs:422, 428`), pero `removeFromRegistry` solo usa el `agent_id` del
   payload o la **pendiente** más antigua (`protocol.mjs:465-469`): con un payload sin
   `agent_id` en `SubagentStart` y `SubagentStop`, la entrada `"sin-id"` no se quita
   nunca y bloquea la sesión hasta la limpieza. Cumple la letra de R11; conviene
   tratarlo si la nueva prueba en sesión real muestra payloads sin `agent_id`.
2. El guard bloquea un `node -e` de solo lectura que hace `require` de
   `.claude/settings.json` (V2 de `design.md` §9.3 lo propone así); otros revisores se
   lo van a encontrar.

## Cambios requeridos

1. **Repetir §9.2 en una sesión nueva de Claude Code abierta después del commit de la
   promoción (`89a2633`)** y comprobar antes con `/hooks` que `SubagentStart` lista
   `protocol.mjs`. Además de los pasos 1-4, la prueba tiene que **confirmar el
   supuesto de `SubagentStart`**: con el `reviewer` A todavía en curso, leer (solo
   lectura) `<git dir>/harness/agentes_en_curso.json` y ver su entrada con `agent_id`
   no nulo e `iniciado`; y, pasados más de 120 s desde su `lanzado` y con A todavía en
   curso (p. ej. A espera unos 150 s con `node -e "setTimeout(()=>{},150000)"`),
   lanzar otro agente del flujo y ver que **sigue bloqueado** con el mensaje de R2.
   Anotar en «Sesión actual» > «Notas» las llamadas, el contenido del registro leído y
   los códigos o mensajes.
2. Si en la sesión nueva la entrada sigue sin `agent_id`: el `implementer` diagnostica
   el payload real de `SubagentStart` (`hook_event_name`, `agent_type`, `agent_id`,
   `session_id`) y corrige `protocol.mjs` por el draft, con su humo.
3. Si en la sesión nueva funciona (es decir, la causa es que un evento **nuevo** no se
   activa en la sesión en que se promueve): el `implementer` lo documenta en
   `docs/enforcement.md`, «Capa 2 — hook de protocolo», «Limitaciones» (hoy la línea
   399-400 dice que Claude Code «puede activar» los cambios en la sesión en curso), y
   se corrige o se anota en el spec la frase de `design.md` §10 «Los hooks se activan
   en la sesión en curso», porque es justo lo que esta sesión contradice. Mientras
   tanto, en **esta** sesión el bloqueo solo dura 120 s por lanzamiento: el leader no
   puede fiarse del hook para no lanzar otro agente del flujo mientras este u otro
   siga en curso (plan B, punto 2).
