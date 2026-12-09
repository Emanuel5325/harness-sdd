# Review — feature 27-impedir-agentes-en-paralelo-y-definir-plan-b-de-primer-plano

**Veredicto:** APPROVED
**Vuelta:** 2/3

Feature del **harness**: la evidencia de cada `R<n>` es una comprobación reproducible
(`docs/verification.md`, «Verificación del harness»), no un test. Revisado sobre `HEAD`
`80104e6` (promociones `89a2633` y `80104e6`, `Agente: humano`; acción humana T16 en
`882dcef`, `Agente: humano`).

## Resumen y decisión sobre R50 / C1

Atiendo los «Cambios requeridos» de la vuelta 1:

1. **Repetir §9.2 en una sesión abierta tras la promoción y confirmar `SubagentStart`:**
   hecho por el leader en la sesión `e6791d30-…` (`history.md`, «Notas», líneas 26-27):
   un mensaje con tres `Agent`; reviewer A permitido, reviewer B bloqueado con el
   mensaje de R2, `general-purpose` permitido (`ok`); con A en curso, la entrada tenía
   `agent_id` `a07aac57c80dd82e1` e `iniciado`. Lo confirmo además de forma
   independiente con **mi propia entrada** en el registro real de esta sesión (solo
   lectura, `<git dir>` = `G:/proyectos/github/harness-sdd/.git/worktrees/27-impedir-agentes-en-paralelo`):

   ```text
   <git dir>/harness/agentes_en_curso.json (lecturas 22:36:16Z, 22:42:03Z y 22:43:23Z):
     { "agent_type": "reviewer", "session_id": "e6791d30-fffa-4e4b-89cc-e1fa3ca2599e",
       "agent_id": "ac9801e4f82de01dd", "lanzado": "2026-12-09T22:35:25.671Z",
       "iniciado": "2026-12-09T22:35:26.115Z" }
   ```

   `iniciado` llega 0,4 s después de `lanzado` en la **misma** entrada: es la pendiente
   que escribió el `PreToolUse` del leader (sesión `e6791d30-…`) completada por el
   `SubagentStart` real (R8). Ocho minutos después sigue iniciada.
2. **Bloqueo vigente pasados 120 s:** no se pudo probar en la sesión con un segundo
   lanzamiento real (el `sleep` de A2 se fue a segundo plano y `SubagentStop` quitó la
   entrada al parar). Lo cubro con una comprobación reproducible sobre la entrada real:
   el arnés copió esa entrada (leída del registro real, 397 s después de su `lanzado`)
   al registro del clon temporal y ejecutó el `command` real de `PreToolUse` con la
   sesión real: `implementer` → **2** con el mensaje de R2 (`no se puede lanzar
   implementer mientras reviewer sigue en curso (lanzado 2026-12-09T22:35:25.671Z)…`);
   `general-purpose` → 0 (caso HR, abajo). El registro real no cambió (comparado byte a
   byte antes y después). Junto con H17/H18 (solo las **pendientes** caducan) y R13,
   esto demuestra que una entrada iniciada por Claude Code sigue bloqueando pasados
   los 120 s.
3. **Ventana del agente «parado» esperando trabajo en segundo plano:** el payload
   documentado de `SubagentStop` no distingue esa parada de la final; el implementer lo
   diagnosticó con un observador del registro (`process_implementer.md`, «Diagnóstico
   del `SubagentStop`») y lo documentó (`docs/enforcement.md:409-426`,
   `docs/protocol.md:281-286`, punto 2 del plan B en `.claude/agents/leader.md:389-394`).
   El humano incorporó la limitación al spec al ejecutar T16 (`882dcef`:
   `design.md` §11 y H31, que **espera** 0 en la ventana). **Decisión: R50 y C1 se
   cumplen.** R1-R15 se definen sobre el registro y el hook los cumple (humo H1-H32);
   R50 pide literalmente «un segundo agente del flujo bloqueado por el hook y un
   explorer que se ejecuta» en un mismo mensaje, y eso se observó en una sesión real
   con `SubagentStart` activo; la ventana es una limitación de Claude Code aceptada en
   el spec por el humano y cubierta por el plan B (el leader espera el aviso de fin
   real). Queda como observación 1 para un issue aparte.
4. La frase de `design.md` §10 ya distingue hooks existentes y eventos nuevos
   (`design.md:532-537`), y `docs/enforcement.md:399-408` sustituye la que decía que
   Claude Code «puede activar» los cambios en la sesión en curso.
5. Observación 1 de la vuelta 1 (`"sin-id"` nunca se quitaba): corregida
   (`oldestUnmatched`, `.claude/hooks/protocol.mjs:207-215` y `475-486`) y R11
   actualizado; H29, H30 y H32 pasan.

## Trazabilidad requirements ↔ comprobaciones

Humo = mi repetición de H1-H32 (tabla más abajo) en un clon temporal de `80104e6`.
«Insp.» = inspección del archivo promovido o del documento.

| R | Comprobación | Esperado | Obtenido | ¿OK? |
|---|--------------|----------|----------|------|
| R1 | Humo H2, H4, H10, H18, H21, H31, HR | 2 con agente del flujo en curso de la sesión | 2 en todos | [x] |
| R2 | Humo H2, H4, H10, H18, H31, HR: prefijo `[harness] Bloqueado: no se puede lanzar <t> mientras <c> sigue en curso (lanzado ` + `de uno en uno` + `docs/protocol.md, «Un agente del flujo a la vez»` + comando de limpieza (comprobado por el arnés) | Mensaje de R2 | Cumple | [x] |
| R3 | Humo H1 | 0 y una pendiente `implementer`/`S1` | 0; `implementer/S1/pendiente` | [x] |
| R4 | Humo H2, H4, H10, H18 (registro byte a byte igual), H4x (worktree sucio: sin archivo de registro), H23 (bloqueo no tomado: sin archivo) | Ninguna entrada nueva | Igual / sin archivo | [x] |
| R5 | Humo H24 | 20/20 con un 0 y un 2 y una sola entrada | 20/20 (`02`/`20`), el 2 siempre con el mensaje de R2 | [x] |
| R6 | Humo H10 | Mensaje de R2, no el de worktree sucio | Mensaje de R2 | [x] |
| R7 | Humo H21 (merge `--no-ff --no-commit` en curso) | 0/0/2; con registro vacío 0 y pendiente | 0/0/2/0; `reviewer/S1/pendiente`; merge abortado, worktree limpio | [x] |
| R8 | Humo H3, H3b; sesión real: entrada `ac9801e4f82de01dd` (esta revisión) y `a07aac57c80dd82e1` (leader) | `agent_id` e `iniciado` en la pendiente | Cumple en el humo y en Claude Code | [x] |
| R9 | Humo H19, H29, H31 (reanudación) | Iniciada con la sesión del payload | `reviewer/S1/B1`; `implementer/S1/sin-id`; `implementer/S1/A1` | [x] |
| R10 | Humo H3, H3b, H19, H29, H30 | 0 | 0 | [x] |
| R11 | Humo H13, H15, H19, H20, H29, H30, H32 | Quita por `agent_id`, si no la pendiente o `sin-id` más antigua; H32: una iniciada con otro id no se quita | Vacío en los seis; H32 `A1` sigue | [x] |
| R12 | Humo H12, H22b (`otro.txt`) | 2 y la entrada sigue | 2; `A1` sigue / registro `{` intacto | [x] |
| R13 | Humo H17 (121 s) y H18 (60 s); HR (iniciada, 397 s) | 0, 2; la iniciada no caduca | 0, 2, 2 | [x] |
| R14 | Humo H16 | `S2` no ve el `implementer` de `S1` | 0 | [x] |
| R15 | Humo H17 | La pendiente caducada se descarta al escribir | Solo la nueva | [x] |
| R52 | Humo H16 | Al escribir en `S2` se descartan las de `S1` | Solo `reviewer/S2/pendiente` | [x] |
| R16 | Humo H5, H6, HR | 0 con agente del flujo en curso | 0 | [x] |
| R17 | Humo H5, H6, H7 | Registro sin cambios | Sin cambios | [x] |
| R18 | Humo H8 (`docs/humo.md` del implementer en curso + `progress/explore/humo.md`) y H9 (+ `otro.txt`) | 0 y 2 | 0 y 2 | [x] |
| R19 | Humo H22 (registro `{`: solo `progress/explore/` → 0; con `docs/humo.md` → 2) | Solo la lista `"*"` | 0 y 2 | [x] |
| R20 | Humo H7 + H8 (explorer `E1` en curso) | Decide igual | 0 | [x] |
| R21 | Humo H15 (`E1` sin `SubagentStop`) | 0 | 0 | [x] |
| R22 | Humo H22 (registro no válido) y H23 (bloqueo 10 s, 10 322 ms) | 2, `[harness] Bloqueado:`, causa y `--limpiar-registro` | Cumple; «no obtener el directorio git» por insp. (`registryPaths` lanza dentro de `withRegistry` → `registryFailure`, `protocol.mjs:151-156`, `388-391`) | [x] |
| R23 | Humo H22 (`SubagentStart` → 1) y H22b (`SubagentStop` → 1 con `no se pudo quitar`; con `otro.txt` → 2 sin el aviso del registro) | 1 con `[harness] Protocolo:`; salvo 2 por R12 | Cumple | [x] |
| R24 | Humo H23 (`mtime` de hace 31 s) | Retira el bloqueo y permite | 0; bloqueo retirado | [x] |
| R25 | Humo H25 | 0 y 0, registro sin cambios, línea en `progress/bypass/` | Cumple (2 líneas en `progress/bypass/S1.md` del clon) | [x] |
| R26 | Humo H26 (sin `CLAUDECODE`, dos veces) | 0 con `[OK]` y borrado; luego `[OK]    No había…` | Cumple | [x] |
| R27 | Humo H26 (con `CLAUDECODE=1`) | 2, `[harness] Bloqueado:`, sin borrar | Cumple (registro y bloqueo conservados) | [x] |
| R28 | Humo H11 | 0, stderr vacío | 0, vacío | [x] |
| R29 | Humo H14 (`stop_hook_active` false y true) | 2 y 1 con `.claude/agents/leader.md, «Plan B: Agent sin run_in_background»` | Cumple | [x] |
| R30 | Humo H22 (`Stop` con registro `{`) | Regla vigente: 2 | 2 | [x] |
| R31 | Insp. `.claude/settings.json`: `SubagentStart` con `command` `node "${CLAUDE_PROJECT_DIR}/.claude/hooks/protocol.mjs"` (lo leyó el arnés: línea `COMMANDS`) | Registrado | Registrado | [x] |
| R32 | Humo H28 | `[FAIL]  Falta el hook protocol.mjs en .claude/settings.json: SubagentStart`, código 1 | Cumple; único otro `[FAIL]` la línea final «Entorno NO está listo» | [x] |
| R33 | `grep -n SubagentStart CHECKPOINTS.md` | Línea de C7 | Línea 75 | [x] |
| R34 | Insp. `.claude/agents/leader.md` | `### Plan B: Agent sin run_in_background` con la condición | Línea 380, condición en 382-384 | [x] |
| R35-R38 | Insp. `.claude/agents/leader.md:386-398` | Puntos 1-4 de `design.md` §7.1 | Presentes (punto 2 ampliado con la ventana del agente parado) | [x] |
| R39, R40 | Insp. `.claude/agents/leader.md:345-361` | Bloqueo, espera del aviso de fin y commit; limpieza solo por el humano, «No lo ejecutes tú» | Presentes | [x] |
| R41 | Insp. `docs/protocol.md:254-291` | Sección con definiciones, regla, registro, limpieza y plan B | Presente (+ «Agente parado esperando», 281-286) | [x] |
| R42 | Insp. `docs/protocol.md` «Puntos de control» | Fila «Lanzar un agente del flujo» (línea 137); excepción en «Terminar el turno del leader» | Presentes | [x] |
| R43 | Insp. tabla de «Worktree limpio» | Excepciones de R18 y R28 | Presentes | [x] |
| R44 | Insp. `docs/enforcement.md:239-430` (tabla con `SubagentStart` 252, «Registro de agentes en curso» 259, limitaciones 399-429); `grep -c "No sabe si hay subagentes" docs/enforcement.md` | Evento, registro, R1-R30, limpieza y limitaciones de §11 (incluidas las nuevas); sin la limitación vieja | Todo presente; `grep` → 0 | [x] |
| R45 | Insp. `docs/verification.md:294-320` | `SubagentStart` y la tabla de casos obligatorios | Presentes | [x] |
| R46 | `grep` en `docs/index.md` | Tres entradas nuevas; `protocol.mjs` y `explorer` actualizadas | Líneas 31, 117, 153; 32 y 116; `./init.sh` verde (enlaces) | [x] |
| R47 | `grep -n "hooks/protocol.mjs" README.md` | Menciona un agente del flujo a la vez | Línea 94 | [x] |
| R48 | `git log origin/main..HEAD -- .claude/hooks/protocol.mjs .claude/settings.json .claude/agents/leader.md scripts/init.mjs` | Los destinos solo en commits `Agente: humano` | Solo `89a2633` y `80104e6`, ambos con la línea `Agente: humano` en el cuerpo; los commits del implementer (`1eb1872`, `7cf7559`) solo tocan `draft/`, docs y specs | [x] |
| R49 | `process_implementer.md`, «Draft de enforcement» y «Resultado del humo» | H1-H28 (+ H29-H32) con resultado; segundo agente bloqueado y explorer permitido | Presente | [x] |
| R50 | Este informe: humo H1-H32 + HR sobre los promovidos y §9.2 (abajo) | Humo sobre los promovidos y §9.2 con segundo agente bloqueado y explorer ejecutado en un mismo mensaje | Humo: TODOS OK. §9.2: cumplida en la sesión `e6791d30-…` y `SubagentStart` confirmado | [x] |
| R51 | Cierre (T14) | `check` con 0, sin `draft/`, `./init.sh` verde | `check` → 0 y `./init.sh` verde hoy; `draft/` existe hasta T14 | — (pendiente de T14, tras el `APPROVED`) |

## Humo H1-H32 repetido sobre los archivos promovidos

- **Raíz:** `git clone` del worktree en `HEAD` `80104e6` a
  `C:/Users/rogar/AppData/Local/Temp/rev27v2/clone` (fuera del repositorio). H28 en la
  rama clonada; después el arnés crea las ramas `otra` (para el merge de H21) y
  `99_humo` con `specs/99-humo/feature.json` (`status: pending`).
- **Arnés:** `C:/Users/rogar/AppData/Local/Temp/rev27v2/arnes/humo.mjs`, escrito con
  `cat > … <<'EOF'` como único comando de su llamada y ejecutado en otra
  (`node <arnés> <raíz> <ruta del registro real>`). Toma de `.claude/settings.json` de la
  raíz el `command` real de `PreToolUse` (matcher con `Agent`, con el envoltorio
  `rc=$?…`), `SubagentStart`, `SubagentStop` y `Stop` (`node "${CLAUDE_PROJECT_DIR}/.claude/hooks/protocol.mjs"`)
  y lo ejecuta con `sh -c`, `CLAUDE_PROJECT_DIR=<raíz>` y el payload por stdin.
- El registro solo se escribió a mano en el clon (`clone/.git/harness/`). El registro
  real solo se **leyó** (caso HR); el arnés comprobó que no cambió. En H26 la limpieza
  se ejecutó con `cwd` en el clon y sin `CLAUDE_PROJECT_DIR`.
- **Primera ejecución descartada:** un error de mi arnés (`rm` de todo `progress/` del
  clon, que tiene archivos versionados) ensució el worktree desde H14 y dio falsos
  «FALLA» en H15-H17, H19, H21-H23. Corregí la limpieza (solo
  `progress/explore/humo.md` y `progress/bypass/`), rehíce el clon y repetí todo; la
  tabla es de esa segunda ejecución: `TODOS OK`, `git status --porcelain` final vacío.
- Al reescribir el arnés con `sed -i` sobre una ruta relativa fuera del repositorio
  (tras `cd` al temporal), el guard lo bloqueó como escritura de `arnes/humo.mjs` en
  `agent_write_paths`: mismo falso positivo que anotó el implementer con `rm -f`
  (observación 3). No lo rodeé: reescribí el arnés con `cat` y ruta absoluta.
- Clon y arnés borrados al terminar.

| H | Caso | Código | Primera línea de stderr (recortada) | Registro / efecto | ¿OK? |
|---|------|--------|-------------------------------------|-------------------|------|
| H1 | `pre implementer`, vacío + limpio | 0 | (vacío) | `implementer/S1/pendiente` | [x] |
| H2 | `pre reviewer` | 2 | `[harness] Bloqueado: no se puede lanzar reviewer mientras implementer sigue en curso (lanzado 2026-12-09T22:41:17.900Z). Los agentes del flujo se lanzan de uno en uno…` | Sin cambios | [x] |
| H3 | `SubagentStart implementer A1` | 0 | (vacío) | `implementer/S1/A1+iniciado` | [x] |
| H3b | Pendiente `implementer/S2` de hace 200 s; `SubagentStart A7` en `S1` | 0 | (vacío) | `implementer/S2/A7+iniciado` | [x] |
| H4 | `pre Task merger` | 2 | `…no se puede lanzar merger mientras implementer sigue en curso…` | Sin cambios | [x] |
| H4x | Registro vacío + `otro.txt`; `pre implementer` (R4) | 2 | `[harness] Bloqueado: el worktree tiene cambios sin commitear (otro.txt)…` | Sin archivo de registro | [x] |
| H5 | `pre general-purpose` | 0 | (vacío) | Sin cambios | [x] |
| H6 | `pre` sin `subagent_type` | 0 | (vacío) | Sin cambios | [x] |
| H7 | `SubagentStart general-purpose E1` | 0 | (vacío) | Sin cambios | [x] |
| H8 | `pre general-purpose` con `docs/humo.md` y `progress/explore/humo.md` | 0 | (vacío) | Sin cambios | [x] |
| H9 | H8 + `otro.txt` | 2 | `[harness] Bloqueado: el worktree tiene cambios sin commitear (docs/humo.md, otro.txt, progress/explore/humo.md)…` | Sin cambios | [x] |
| H10 | `pre reviewer` con worktree sucio | 2 | Mensaje de R2 (no el de worktree sucio) | Sin cambios | [x] |
| H11 | `Stop` con implementer en curso y cambios | 0 | (vacío) | — | [x] |
| H12 | `SubagentStop implementer A1` con `otro.txt` | 2 | `[harness] Protocolo: al terminar, el worktree tiene cambios fuera de tu lista de escritura (otro.txt)…` | `A1` sigue | [x] |
| H13 | `SubagentStop implementer A1` sin `otro.txt` | 0 | (vacío) | Vacío | [x] |
| H14 | `Stop` con `stop_hook_active` false / true | 2 / 1 | `[harness] Protocolo: el worktree tiene cambios sin commitear (docs/humo.md, progress/explore/humo.md). Si un subagente sigue en curso…` (los dos con `.claude/agents/leader.md, «Plan B: Agent sin run_in_background»`) | — | [x] |
| H15 | `pre reviewer`; `start`/`stop reviewer B0` (`E1` sin stop) | 0 / 0 / 0 | (vacío) | Vacío | [x] |
| H16 | `S1` implementer `A2` iniciado; `pre reviewer` en `S2` | 0 / 0 / 0 | (vacío) | `reviewer/S2/pendiente` | [x] |
| H17 | Pendiente `reviewer/S1` de hace 121 s; `pre implementer` | 0 | (vacío) | `implementer/S1/pendiente` | [x] |
| H18 | Pendiente `reviewer/S1` de hace 60 s; `pre implementer` | 2 | `…no se puede lanzar implementer mientras reviewer sigue en curso…` | Sin cambios | [x] |
| H19 | `SubagentStart reviewer B1` sin pendiente; `SubagentStop B1` | 0 / 0 | (vacío) | `reviewer/S1/B1+iniciado`; luego vacío | [x] |
| H20 | Pendiente `implementer` sin `agent_id`; `SubagentStop Z9` | 0 | (vacío) | Vacío | [x] |
| H21 | Merge en curso: `pre implementer`, `start A3`, `pre reviewer`; registro vacío y `pre reviewer` | 0 / 0 / 2 / 0 | Mensaje de R2 | `reviewer/S1/pendiente`; merge abortado, worktree limpio | [x] |
| H22 | Registro `{`: `pre reviewer`; explorer solo `progress/explore/`; explorer con `docs/humo.md`; `Stop`; `SubagentStart implementer` | 2 / 0 / 2 / 2 / 1 | `[harness] Bloqueado: no se pudo comprobar el registro de agentes en curso (el registro no es JSON válido)…`; el `start`: `[harness] Protocolo: no se pudo registrar el inicio de implementer…` | `{` intacto | [x] |
| H22b | Registro `{`: `SubagentStop implementer A4` con cambios propios; con `otro.txt` | 1 / 2 | `[harness] Protocolo: no se pudo quitar implementer del registro de agentes en curso (el registro no es JSON válido)…`; `[harness] Protocolo: al terminar…` (sin aviso de registro) | `{` intacto | [x] |
| H23 | Bloqueo con `mtime` actual; con `mtime` de hace 31 s | 2 (10 322 ms) / 0 | `[harness] Bloqueado: no se pudo comprobar el registro de agentes en curso (no se pudo tomar el bloqueo del registro en 10 segundos)…` | Sin registro tras el 2; después `reviewer/S1/pendiente` y bloqueo retirado | [x] |
| H24 | 20 × dos `pre` simultáneos (implementer, reviewer) | 20/20 un 0 y un 2 | El 2 siempre con el mensaje de R2 | Una entrada por repetición | [x] |
| H25 | `HARNESS_BYPASS=1`: `pre reviewer`, `SubagentStart reviewer` con implementer iniciado | 0 / 0 | (vacío) | Registro sin cambios; 2 líneas en `progress/bypass/S1.md` | [x] |
| H26 | Limpieza con `CLAUDECODE=1`; sin ella; otra vez | 2 / 0 / 0 | `[harness] Bloqueado: --limpiar-registro lo ejecuta el humano en su terminal, fuera de Claude Code (la variable CLAUDECODE está definida).`; `[OK]    Registro de agentes en curso borrado (…)`; `[OK]    No había registro de agentes en curso` | Conservados con `CLAUDECODE`; borrados sin ella | [x] |
| H27 | `git status --porcelain` tras H1 | Salida vacía | — | El registro existe y no se lista | [x] |
| H28 | `node scripts/init.mjs` sin `SubagentStart`; restaurado | 1 / 0 | `[FAIL]  Falta el hook protocol.mjs en .claude/settings.json: SubagentStart`; restaurado: `[OK]    Hook protocol.mjs configurado en PreToolUse (Agent), SubagentStart, SubagentStop y Stop` | `settings.json` idéntico; worktree limpio | [x] |
| H29 | `SubagentStart implementer` sin `agent_id`; `SubagentStop` sin `agent_id` | 0 / 0 | (vacío) | `implementer/S1/sin-id+iniciado`; luego vacío | [x] |
| H30 | `SubagentStart` sin `agent_id`; `SubagentStop Z9` | 0 / 0 | (vacío) | `sin-id`; luego vacío | [x] |
| H31 | `pre implementer`; `start A1`; `stop A1` (para); `pre reviewer` (ventana); registro vacío; `start A1` (reanuda); `pre reviewer`; `stop A1` | 0 / 0 / 0 / **0** / 0 / **2** / 0 | En la ventana permite (limitación de §11); tras reanudar, mensaje de R2 | Vacío tras el stop; ventana `reviewer/S1/pendiente`; reanuda `implementer/S1/A1+iniciado`; vacío al final | [x] |
| H32 | Iniciada `implementer A1`; `SubagentStop Z9` | 0 | (vacío) | `A1` sigue | [x] |
| HR | Entrada **real** de este reviewer (`ac9801e4f82de01dd`, sesión `e6791d30-…`, 397 s desde `lanzado`) copiada al registro del clon; `pre implementer` y `pre general-purpose` con la sesión real | 2 / 0 | `[harness] Bloqueado: no se puede lanzar implementer mientras reviewer sigue en curso (lanzado 2026-12-09T22:35:25.671Z)…` | Registro del clon sin cambios; registro real sin cambios | [x] |

## Prueba en una sesión real (`design.md` §9.2)

Copiada de `history.md`, «Sesión actual» > «Notas» (anotaciones del leader en la sesión
`e6791d30-…`, abierta después de `89a2633`):

> 2026-12-09 — leader: prueba §9.2 repetida en sesión nueva (e6791d30-…, posterior a la
> promoción), un mensaje con tres `Agent`: reviewer A permitido; reviewer B bloqueado
> con el mensaje de R2 (`lanzado 2026-12-09T20:29:50.534Z`); general-purpose permitido
> (`ok`). Registro leído con A en curso: `agent_id` `a07aac57c80dd82e1` e `iniciado`
> 20:29:52Z → **`SubagentStart` sí registra en esta sesión** (la causa de la vuelta 1
> fue la sesión anterior a la promoción).
>
> 2026-12-09 — leader: la parte «bloqueo vigente pasados 120 s» NO quedó probada: (1) A
> (`node -e "setTimeout(()=>{},150000)"`) lo bloqueó el guard por leer `=>` como
> redirección (falso positivo; terminó a los 11 s); (2) A2 (`sleep 150`) pasó el `sleep`
> a segundo plano a los ~9 s, el agente «paró» esperando su trabajo en segundo plano y
> el registro quedó **vacío** a las 20:31:33Z (`SubagentStop` quitó la entrada con el
> agente aún con trabajo pendiente) → un agente del flujo con trabajo en segundo plano
> deja de contar como en curso. Hallazgo para el implementer (vuelta 2/3).

| Paso de §9.2 | Esperado | Obtenido | ¿OK? |
|--------------|----------|----------|------|
| Sesión abierta tras la promoción | `SubagentStart` activo | Sesión `e6791d30-…` posterior a `89a2633`; el registro muestra `agent_id` e `iniciado` (leader y mi propia entrada) | [x] |
| 1-2. Un mensaje con dos `reviewer` y un `general-purpose` | Un `reviewer` bloqueado con el mensaje de R2; el otro y el explorer responden `ok` | Así (nota del leader) | [x] |
| 3. Tras el aviso de fin, el leader lanza al `reviewer` de la feature | Permitido | Permitido (este reviewer; su entrada está en el registro) | [x] |
| 4. Anotación en «Notas»; nada escrito en el repositorio | Anotado; worktree limpio | Anotado; `git status --porcelain` vacío al empezar esta revisión | [x] |
| Confirmación: `SubagentStart` con `agent_id` | La entrada del agente lanzado pasa a iniciada | Sí: `a07aac57c80dd82e1` y `ac9801e4f82de01dd` | [x] |
| Confirmación: misma sesión en `PreToolUse` y `Stop` | — | `PreToolUse`: la sesión de la entrada es la del leader (`e6791d30-…`). `Stop`: no observado directamente (observación 2) | [x] con observación |
| Bloqueo pasados 120 s con el agente en curso | 2 | No probado con un segundo lanzamiento real; demostrado con la entrada real copiada al clon (HR, 397 s): 2 | [x] |

## Comprobaciones V1-V15 (`design.md` §9.3)

| V | R | Resultado |
|---|---|-----------|
| V1 | R1-R30, R52 | Humo H1-H32 (+ H3b, H4x, H22b, HR) todo OK en el clon |
| V2 | R31 | `hooks.SubagentStart` ejecuta `protocol.mjs` (leído por el arnés, línea `COMMANDS`, y por inspección). No usé `node -e` con `require` (lo bloquea el guard, observación 2 de la vuelta 1) |
| V3 | R32 | H28 OK |
| V4 | R33 | `CHECKPOINTS.md:75` |
| V5 | R34-R38 | `leader.md:380-398` |
| V6 | R39, R40 | `leader.md:345-361` |
| V7 | R41-R43 | `docs/protocol.md:137`, `254-291` y tabla de «Worktree limpio» |
| V8 | R44 | `docs/enforcement.md:239-430`; `grep -c "No sabe si hay subagentes"` → 0 |
| V9 | R45 | `docs/verification.md:294-320` |
| V10 | R46 | `docs/index.md:31, 32, 116, 117, 153`; `./init.sh` verde |
| V11 | R47 | `README.md:94` |
| V12 | R48 | `node scripts/draft_flow.mjs check 27-…` → código 0 (`[OK]    draft de …: sin cambios pendientes`); `cmp` de cada destino con su `.draft`: los cuatro iguales; destinos solo en `89a2633` y `80104e6` (`Agente: humano`) |
| V13 | R49 | Sección del humo en `process_implementer.md` presente (H1-H32) |
| V14 | R50 | Humo repetido OK y §9.2 cumplida (arriba) |
| V15 | R51 | Pendiente de T14 |

## Tasks completas

- T1-T12: [x]
- T15: [x] (`sin-id`, punto 2 del plan B, limitaciones en `docs/enforcement.md` y `docs/protocol.md`, H29-H32)
- T16: [x] (acción humana aplicada en `882dcef`, verificada abajo)
- T13: [ ] — justificado en `tasks.md` (la marca el implementer tras el `APPROVED`); su contenido (humo repetido, §9.2 y V1-V14 en este informe) se cumple
- T14: [ ] — justificado (cierre tras el `APPROVED`)

## Draft de enforcement y acciones humanas

- `node scripts/draft_flow.mjs check 27-impedir-agentes-en-paralelo-y-definir-plan-b-de-primer-plano`
  → código 0 (`[OK]    draft de 27-…: sin cambios pendientes`). `cmp` de
  `.claude/hooks/protocol.mjs`, `.claude/agents/leader.md`, `.claude/settings.json` y
  `scripts/init.mjs` con su `.draft`: iguales.
- **Acción humana T16** (`process_implementer.md`, «Acciones humanas»). El script ya no
  está en `progress/human_actions/27-…/` (lo borró el implementer en `6a165da`); lo
  verifiqué desde el commit que lo creó (`7cf7559`):
  - **Ruta:** `progress/human_actions/27-impedir-agentes-en-paralelo-y-definir-plan-b-de-primer-plano/T16.mjs`.
  - **`git hash-object`** recalculado (`git show 7cf7559:<ruta> | git hash-object --stdin`
    y, restaurado en el clon, `git hash-object <ruta>`): `24602e1a63c406fb297550522bd889a73ed36259`,
    igual al de `history.md` (línea 42) y `process_implementer.md`.
  - **`OPERATIONS`:** 6 `replace`: 1 en `specs/27-…/requirements.md` (R11) y 5 en
    `specs/27-…/design.md` (§4.4, filas H29-H32 tras H28, nota de §9.2, §10, §11).
    Coincide con lo declarado; sin operaciones ni rutas de más.
  - **Contrato** (`docs/enforcement.md:637-649`), leído antes de ejecutarlo: solo
    `node:fs`, `node:path`, `node:url`; sin procesos hijos ni red; valida rutas
    (relativas, sin `..`, `\`, `*`, `.git/`, dentro de la raíz); sin argumentos solo
    muestra; `replace` exige una aparición; idempotente con `[SKIP]`; códigos 0/1/2;
    rechaza `--apply` con `CLAUDECODE`. Cumple.
  - **Ejecución sin argumentos** (restaurado en el clon temporal en `80104e6`, nunca con
    `--apply`): seis `[DRY-RUN] [SKIP] … ya tiene el cambio`,
    `Resumen (prueba, sin cambios): 0 por aplicar, 6 omitidas, 0 fallidas`, código 0,
    stderr vacío.
  - **Postcondiciones en el repo:** `requirements.md:122-127` (R11 con `sin-id`);
    `design.md:209-211` (§4.4), `468-471` (H29-H32), `491-494` (§9.2), `532-537` (§10),
    `553-563` (§11). `git show --stat 882dcef`: solo `requirements.md`, `design.md` e
    `history.md` de esta feature.
  - **Registro de la ejecución por el humano:** `history.md`, «Intervenciones del
    humano», línea 42 (`aclaración`, `--apply`, hash `24602e1a…`).

## `./init.sh`

En el repositorio: código 0, `[OK]    Entorno listo. Puedes empezar a trabajar.`, con
`[OK]    Hook protocol.mjs configurado en PreToolUse (Agent), SubagentStart, SubagentStop y Stop`
y solo los `[WARN]` de `tbd` de `frontend/` y `backend/`. Sin líneas de
vulnerabilidad (auditorías en `tbd`; la rama no cambia `dev_commands`, `dev_dirs` ni
los listados de vulnerabilidades): «Salidas del `[FAIL]`» no aplica.

## Checkpoints

- C1: [x] archivos base, documentos, features con `feature.json`/`history.md`, `./init.sh` 0
- C2: [x] una feature `in_progress`; commits en `27_…`; el diff de la rama solo toca `specs/27-…/` y las rutas protegidas que pide el spec (sin `progress/`: T16 se añadió y se borró); worktree limpio salvo este informe. La «Sesión actual» es la de la sesión activa, pero su «Próximo paso» está desfasado (observación 4)
- C3: [x] sin componentes nuevos; sin `package.json`/`requirements.txt` en la raíz; sin `TODO` ni `console.log` en `protocol.mjs` (`grep` vacío)
- C4: [x] `./init.sh` verde y una comprobación reproducible por cada `R<n>` (R51 al cierre)
- C5: [ ] la Bitácora no tiene aún la entrada del implementer ni la del cierre (se evalúa al cerrar, en T14; no bloquea este veredicto)
- C6: [x] 3 archivos del spec, EARS, informes en `specs/<name>/`, cada `R<n>` con comprobación
- C7: [x] `harness.json`; guard, `"agent": "leader"`, `git push` y `gh pr create` en `permissions.ask`; `protocol.mjs` en los cuatro eventos; `core.hooksPath` = `githooks`; sin `progress/bypass/`; los destinos protegidos van en commits con feature

## Remediación

No aplica (el spec no tiene `R<n>` de remediación).

## Tests de cobertura

No aplica (feature del harness, sin tests; no añade exclusiones de cobertura).

## Forma de la cobertura

No aplica (no cambia `coverage` ni su configuración).

## Observaciones (no bloquean)

1. **Ventana del agente parado** (`design.md` §11, `docs/enforcement.md:409-426`):
   mientras un agente del flujo espera parado su trabajo en segundo plano, el hook no
   lo ve y deja lanzar otro (H31). Aceptado en el spec por el humano (T16) y cubierto
   por el plan B. Conviene un issue aparte para capturar el payload real de
   `SubagentStop` y ver si algún campo permite cerrarla.
2. **Sesión del `Stop`:** §9.2 pide confirmar la misma sesión en `PreToolUse` y
   `Stop`; la de `PreToolUse` está confirmada, la de `Stop` no se observó. Si no
   coincidiera, R28 no silenciaría el `Stop`, que pediría commitear con el mensaje que
   remite al plan B (R29): fallo benigno.
3. **Falsos positivos del guard** (ya anotados en `history.md` como ajenos a esta
   feature): además de `=>` y `rm -f`, un `sed -i` sobre una ruta relativa fuera del
   repositorio tras `cd` se toma como escritura de una ruta del repo.
4. **Higiene de `history.md` y del informe del implementer:** el «Próximo paso» de la
   Sesión actual todavía dice repetir §9.2 y lanzar al implementer (ya hecho), y
   `process_implementer.md` dice que los destinos están «pendientes de promoción»
   (ya promovidos en `80104e6`). Que se actualicen en el cierre (T14).
5. `docs/enforcement.md:634-635` dice que el implementer borra
   `progress/human_actions/<feature>/` al cerrar la feature; aquí lo borró antes
   (`6a165da`), con la traza en `history.md`. Sin efecto en el resultado.
