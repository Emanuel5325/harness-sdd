# Implementación — feature 27-impedir-agentes-en-paralelo-y-definir-plan-b-de-primer-plano

**Resultado:** done

Vuelta 2/3 (modo normal). T1-T12 siguen hechas (vuelta 1). En esta vuelta: T15 y T16 hechas
(T16 la aplicó el humano, commit `882dcef`, y la verifiqué en la continuación). T13 y T14
siguen para después del `APPROVED`.
Los destinos de enforcement quedan **pendientes de promoción** (dos: `.claude/hooks/protocol.mjs`
y `.claude/agents/leader.md`; `node scripts/draft_flow.mjs check` sale con 1 y los lista).

## Qué se atendió

| Cambio pedido | Resultado |
|---------------|-----------|
| Hecho 1: `SubagentStart` sí registra en la sesión nueva; la causa de la vuelta 1 fue la sesión anterior a la promoción | Documentado en `docs/enforcement.md`, «Capa 2», «Limitaciones» (viñeta «Eventos de hook nuevos y sesión en curso», que sustituye a «Claude Code puede activar los cambios…»). La frase de `design.md` §10 («Los hooks se activan en la sesión en curso») y la nota de §9.2 se corrigen en T16 (acción humana, abajo) |
| Hecho 2: `SubagentStop` de un agente que para esperando trabajo en segundo plano | Diagnosticado (abajo). **No se puede distinguir con el payload**: documentado como limitación en `docs/enforcement.md`, `docs/protocol.md` («Agente parado esperando»), en el plan B del draft de `leader.md` (punto 2) y, vía T16, en `design.md` §11 |
| Observación 1 (`"sin-id"` nunca se quita) | Corregida en el draft de `protocol.mjs` (`oldestUnmatched`); caso en el humo (H29, H30, H32) |
| Observación 2 y falso positivo del guard | Solo anotados (abajo y en `history.md`); no se tocó `guard.mjs` |

### Diagnóstico del `SubagentStop` (hecho 2)

1. **Transcripción de A2** (`subagents/agent-aff8bb77aa5635de3.jsonl` de la sesión `e6791d30-…`):
   20:31:22 `sleep 150` en primer plano bloqueado por Claude Code; 20:31:25 relanzado con
   `run_in_background: true`; 20:31:27 el agente emite un mensaje de texto sin `tool_use`
   («…I'm waiting for it to finish») = **fin de turno**; 20:33:55 llega la
   `task-notification` y el agente se reanuda; 20:33:59 llama a `SubagentHandback`. El
   `SubagentStop` se dispara en el **fin de turno** (como `Stop`), no solo al terminar.
2. **Experimento propio con observador del registro** (el implementer es un agente del flujo
   en esta misma sesión): lancé un observador de solo lectura (`watch.mjs`, sondea el archivo
   cada 300 ms) y una espera de 25 s en segundo plano, y terminé el turno esperándola.
   Registro observado (UTC):

   | Hora | Registro |
   |------|----------|
   | 20:45:28 | `implementer`, `agent_id` `a408b08825a54f8b5`, `lanzado` 20:44:10, `iniciado` 20:44:11 |
   | 20:45:30 | `agentes: []` (el `SubagentStop` del fin de turno quitó la entrada) |
   | 20:45:54 | `implementer`, mismo `agent_id`, `lanzado` = `iniciado` = 20:45:54 (`SubagentStart` **se dispara de nuevo al reanudarse** y R9 crea otra iniciada) |

   Conclusión: la entrada se quita al parar y se **recrea sola** al reanudarse; el hueco
   dura lo que dura la espera (en esa ventana el hook permite lanzar otro agente del flujo
   y `Stop` puede pedir commitear).
3. **¿Hay un campo que lo distinga?** El payload documentado de `SubagentStop`
   (`agent_id`, `agent_type`, `stop_hook_active`, `agent_transcript_path`,
   `last_assistant_message`; feature 9, `design.md` §2) no trae ninguno. El payload **real**
   no se registra en ningún sitio (los `hook_success` de la transcripción solo guardan
   `stdout`/`stderr`/`exitCode`), y capturarlo exigiría cambiar el hook en la sesión en
   curso. Inferirlo de la transcripción del agente (`agent_transcript_path`: tareas en
   segundo plano sin su `task-notification`) depende de un formato no documentado y un
   falso «pendiente» deja una entrada huérfana (p. ej. un agente que termina con un
   observador aún corriendo, como el mío de 240 s): peor que la limitación. Se descartó.
4. **Mitigación real:** el plan B (el leader espera el **aviso de fin** del agente, no el
   hecho de que deje de responder) ya cubría la regla; se hizo explícito en el punto 2 del
   plan B (draft de `leader.md`) y en `docs/protocol.md`.

**Observación para el humano/leader:** si quisieras cerrar la ventana en el futuro, habría
que registrar primero el payload real de `SubagentStop` (un diagnóstico de una línea en
`protocol.mjs`) o añadir un campo propio; no se hizo porque no hay evidencia de que exista.

## Archivos tocados

| Archivo | Cómo | Task |
|---------|------|------|
| `docs/enforcement.md` | En su sitio: «Limitaciones» de la Capa 2: viñetas «Eventos de hook nuevos y sesión en curso», «Un agente que "para" esperando trabajo propio en segundo plano» y «`SubagentStart` sin `agent_id`» (la anterior «puede activar los cambios… en la sesión en curso» se sustituyó) | T15 |
| `docs/protocol.md` | En su sitio: viñeta «Agente parado esperando» en «Un agente del flujo a la vez» | T15 |
| `specs/<name>/draft/_claude/hooks/protocol.mjs.draft` | Draft: `oldestUnmatched` (pendiente o `sin-id`) en `removeFromRegistry` | T15 |
| `specs/<name>/draft/_claude/agents/leader.md.draft` | Draft: punto 2 del plan B aclara que «dejar de responder» no es el aviso de fin | T15 |
| `specs/<name>/tasks.md` | T15 `[x]`; T16 añadida (pendiente de acción humana) | — |
| `specs/<name>/history.md` | Nota de la vuelta 2/3 y pendientes ajenos | — |
| `progress/human_actions/<name>/T16.mjs` | Script de acción humana (nuevo) | T16 |

`settings.json.draft` e `init.mjs.draft` no cambian respecto de la promoción.
Ningún archivo de enforcement se modificó en su sitio.

## Draft de enforcement

`node scripts/draft_flow.mjs check 27-impedir-agentes-en-paralelo-y-definir-plan-b-de-primer-plano`
→ código **1**; destinos pendientes (tipo: archivos existentes **modificados**, sin
`borrar.txt`):

```text
[PEND]  .claude/agents/leader.md (modificado)
[PEND]  .claude/hooks/protocol.mjs (modificado)
```

(`settings.json` e `init.mjs` ya están promovidos y el draft coincide con ellos.)

- **Directorio de `stage`:** `node scripts/draft_flow.mjs stage <name> C:/Users/rogar/AppData/Local/Temp/impl27/stage`
  (fuera del repositorio; borrado al terminar). Arnés `humo.mjs` en
  `C:/Users/rogar/AppData/Local/Temp/impl27/` (escrito con Write y ejecutado en otra
  llamada: `node humo.mjs <raíz>`); toma de `.claude/settings.json` de la raíz el `command`
  real de `PreToolUse` (matcher `Agent`), `SubagentStart`, `SubagentStop` y `Stop`, y lo
  ejecuta con `sh -c`, `CLAUDE_PROJECT_DIR=<raíz>` y el payload por stdin. El registro solo
  se escribió a mano en la raíz temporal. H28 se ejecutó primero (rama `master`); luego rama
  `99_humo` con `specs/99-humo/feature.json` y rama `otra` para el merge de H21.
- `./init.sh` en la raíz de `stage` (en `master`, sin la feature de humo): verde, con
  `[OK]    Hook protocol.mjs configurado en PreToolUse (Agent), SubagentStart, SubagentStop y Stop`.
  Con la rama `99_humo` falla por las comprobaciones de formato de la feature ficticia
  (`acceptance`, `history.md`, prefijo), no por el hook; no es un resultado de la feature.

### Resultado del humo (segunda salida íntegra: `TODOS OK`)

| H | Caso | Código | Primera línea de stderr (recortada) | Registro |
|---|------|--------|-------------------------------------|----------|
| H1 | `pre implementer`, vacío y limpio | 0 | (vacío) | `implementer/S1/pendiente` |
| H2 | `pre reviewer` | 2 | `[harness] Bloqueado: no se puede lanzar reviewer mientras implementer sigue en curso (lanzado …). Los agentes del flujo se lanzan de uno en uno…` (con `docs/protocol.md, «Un agente del flujo a la vez»` y `--limpiar-registro`) | sin cambios |
| H3 | `SubagentStart implementer A1` | 0 | (vacío) | `implementer/S1/A1+iniciado` |
| H3b | pendiente `implementer/S2` de hace 200 s; `SubagentStart A7` en `S1` | 0 | (vacío) | `implementer/S2/A7+iniciado` |
| H4 | `pre Task merger` | 2 | `…no se puede lanzar merger mientras implementer sigue en curso…` | sin cambios |
| H5, H6 | explorer; sin `subagent_type` | 0 / 0 | (vacío) | sin cambios |
| H7 | `SubagentStart general-purpose E1` | 0 | (vacío) | sin cambios |
| H8 | explorer con `docs/humo.md` y `progress/explore/humo.md` | 0 | (vacío) | sin cambios |
| H9 | H8 + `otro.txt` | 2 | `[harness] Bloqueado: el worktree tiene cambios sin commitear (docs/humo.md, otro.txt, …` | sin cambios |
| H10 | `pre reviewer` con worktree sucio | 2 | mensaje de R2 (no el de worktree sucio) | sin cambios |
| H11 | `Stop` con implementer en curso y cambios | 0 | (vacío) | sin cambios |
| H12 | `SubagentStop A1` con `otro.txt` | 2 | `[harness] Protocolo: al terminar, el worktree tiene cambios fuera de tu lista de escritura (otro.txt)…` | `A1` sigue |
| H13 | `SubagentStop A1` sin `otro.txt` | 0 | (vacío) | vacío |
| H14a / H14b | `Stop` con `stop_hook_active` false / true | 2 / 1 | `[harness] Protocolo: el worktree tiene cambios sin commitear (docs/humo.md, …` (con `.claude/agents/leader.md, «Plan B: Agent sin run_in_background»`) | vacío |
| H15 | `pre reviewer` con `E1` sin stop; `start`/`stop B0` | 0 / 0 / 0 | (vacío) | vacío |
| H16 | `S1` implementer iniciado; `pre reviewer` en `S2` | 0 / 0 / 0 | (vacío) | `reviewer/S2/pendiente` |
| H17 | pendiente `reviewer/S1` de hace 121 s; `pre implementer` | 0 | (vacío) | `implementer/S1/pendiente` |
| H18 | pendiente de hace 60 s; `pre implementer` | 2 | `…no se puede lanzar implementer mientras reviewer sigue en curso…` | sin cambios |
| H19 | `start reviewer B1` sin pendiente; `stop B1` | 0 / 0 | (vacío) | iniciada `B1`; luego vacío |
| H20 | pendiente sin `agent_id`; `stop implementer Z9` | 0 | (vacío) | vacío |
| H21 | merge `--no-ff --no-commit`: `pre implementer`, `start A3`, `pre reviewer`; registro vacío y `pre reviewer` | 0 / 0 / 2 / 0 | mensaje de R2 | `reviewer/S1/pendiente`; merge abortado, worktree limpio |
| H22 | registro `{`: `pre reviewer`; explorer solo `progress/explore`; explorer con `docs/humo.md`; `Stop`; `SubagentStart`; `SubagentStop` propio; `SubagentStop` con `otro.txt` | 2 / 0 / 2 / 2 / 1 / 1 / 2 | `[harness] Bloqueado: no se pudo comprobar el registro de agentes en curso (el registro no es JSON válido)…`; `[harness] Protocolo: no se pudo registrar el inicio de implementer…`; `…no se pudo quitar implementer…` | `{` intacto |
| H23 | bloqueo con `mtime` actual (10 446 ms); con `mtime` de hace 31 s | 2 / 0 | `[harness] Bloqueado: no se pudo comprobar el registro… (no se pudo tomar el bloqueo del registro en 10 segundos)…` | sin registro tras el 2; `reviewer/S1/pendiente` y bloqueo retirado |
| H24 | 20 × dos `pre` simultáneos | 20/20 un 0 y un 2 | el 2 con el mensaje de R2 | una sola entrada |
| H25 | `HARNESS_BYPASS=1`: `pre reviewer`, `SubagentStart reviewer` | 0 / 0 | (vacío) | sin cambios; 2 líneas en `progress/bypass/S1.md` |
| H26 | limpieza con `CLAUDECODE=1`; sin ella; otra vez | 2 / 0 / 0 | `[harness] Bloqueado: --limpiar-registro lo ejecuta el humano en su terminal, fuera de Claude Code…`; `[OK]    Registro de agentes en curso borrado (…)`; `[OK]    No había registro de agentes en curso` | conservado con `CLAUDECODE`; borrado sin ella |
| H27 | `git status --porcelain` tras H1 | salida vacía | — | el registro existe y no se lista |
| H28 | `node scripts/init.mjs` sin `SubagentStart`; restaurado | 1 / 0 | `[FAIL]  Falta el hook protocol.mjs en .claude/settings.json: SubagentStart` (sin otros `[FAIL]`); luego el `[OK]` de 4 eventos | `settings.json` restaurado |
| **H29** (nuevo) | `SubagentStart implementer` sin `agent_id`; `SubagentStop` sin `agent_id` | 0 / 0 | (vacío) | `implementer/S1/sin-id+iniciado`; luego vacío |
| **H30** (nuevo) | `SubagentStart` sin `agent_id`; `SubagentStop` con `Z9` | 0 / 0 | (vacío) | `sin-id`; luego vacío |
| **H31** (nuevo) | `pre implementer`; `start A1`; `stop A1` (para esperando); `pre reviewer` (ventana); registro vacío; `start A1` (reanudación); `pre reviewer`; `stop A1` | 0 / 0 / 0 / **0** / 0 / **2** / 0 | la ventana permite (limitación documentada); tras reanudar: mensaje de R2 | vacío tras el stop; `implementer/S1/A1+iniciado` tras reanudar; vacío al final |
| **H32** (nuevo) | iniciada `A1`; `SubagentStop` con `Z9` | 0 | (vacío) | `A1` sigue (solo se quita por coincidencia, pendiente o `sin-id`) |
| fin | `git status --porcelain` de la raíz | vacío | — | — |

## Mapa `R<n>` → comprobación (vuelta 2/3)

Feature del harness: la evidencia es la comprobación reproducible (`docs/verification.md`).
La tabla completa de la vuelta 1 sigue vigente (H1-H28 repetidos con el mismo resultado).

| R | Comprobación | Resultado |
|---|--------------|-----------|
| R1-R30, R52 | H1-H28 (V1) en la raíz de `stage` con el draft de esta vuelta | OK |
| R9, R11 | H19, H20, H29, H30, H31, H32 | OK |
| R31, R32 | H28 | OK |
| R44 | Inspección de `docs/enforcement.md` («Limitaciones»); `grep -c "No sabe si hay subagentes" docs/enforcement.md` → 0 | OK |
| R50 | Aportada por el leader en la sesión nueva (`history.md`, Notas): `SubagentStart` registra (`agent_id` `a07aac57c80dd82e1` e `iniciado`); la parte de los 120 s no quedó probada por el falso positivo del guard y el hallazgo del `SubagentStop` | Pendiente del reviewer (T13) |
| R51 | Cierre (T14) | No aplica aún |

## Cambios al spec (R<n>)

- **R11** cambia: la entrada de reserva que se quita ahora es la pendiente **o** la
  `"sin-id"` más antigua del tipo. El texto del R11 y el resto de ediciones
  (`design.md` §4.4, §9.1 con H29-H32, §9.2, §10 y §11) están en T16.
- No cambia ningún otro R. Se añade a la limitación documentada de R44 el contenido de
  §11 de esta vuelta (sin cambiar su texto).

## Acciones humanas

**T16 — aplicada por el humano (commit `882dcef`, `Agente: humano`) y verificada.**

Verificación en la continuación de la vuelta 2/3:

- Modo prueba del script sobre el repo: `Resumen (prueba, sin cambios): 0 por aplicar, 6 omitidas, 0 fallidas`
  (6 `[SKIP] … ya tiene el cambio`), código 0.
- `git hash-object` del script antes de borrarlo: `24602e1a63c406fb297550522bd889a73ed36259` (el registrado).
- `git show --stat 882dcef`: solo toca `requirements.md`, `design.md` e `history.md` de esta feature.
- `requirements.md` R11 menciona `"sin-id"`; `design.md` contiene H29 y H32.
- Script `T16.mjs` y carpeta `progress/human_actions/27-…/` borrados (el script queda como
  borrado en el worktree; ejecutado con `--apply` por el humano el 2026-12-09).

Datos de la acción (histórico):

- **Operación intentada:** `Edit` de `specs/27-…/requirements.md` (texto de R11).
- **Primera línea del mensaje del guard:** `[harness] Bloqueado: `specs/27-impedir-agentes-en-paralelo-y-definir-plan-b-de-primer-plano/requirements.md` no está en agent_write_paths de `implementer` (harness.json; permitido: @protected, specs/*/tasks.md, specs/*/process_implementer.md, …)`.
- **Por qué está fuera de mi lista:** `requirements.md` y `design.md` son del `spec_author`;
  `agent_write_paths.implementer` solo permite `tasks.md`, los informes y `feature.json`/`history.md`.
- **Script:** `progress/human_actions/27-impedir-agentes-en-paralelo-y-definir-plan-b-de-primer-plano/T16.mjs`.
- **`git hash-object`:** `24602e1a63c406fb297550522bd889a73ed36259`.
- **`OPERATIONS`** (6, todas `replace` de una aparición):
  1. `requirements.md`: R11 («la entrada pendiente más antigua…» → pendiente o `sin-id`).
  2. `design.md` §4.4, punto 2: lo mismo.
  3. `design.md` §9.1: tras la fila H28, filas H29-H32.
  4. `design.md` §9.2: la sesión de la prueba se abre tras promover y se comprueba con `/hooks`.
  5. `design.md` §10: sustituye «Los hooks se activan en la sesión en curso (feature 9, Q18…)» por la distinción entre hooks existentes y eventos nuevos.
  6. `design.md` §11: viñetas «Agente que para esperando trabajo en segundo plano» y «`SubagentStart` sin `agent_id`».
- **Prueba:** `node progress/human_actions/27-impedir-agentes-en-paralelo-y-definir-plan-b-de-primer-plano/T16.mjs`
  (ejecutada: 6 por aplicar, 0 omitidas, 0 fallidas, código 0, sin cambios en disco).
- **Aplicar (el humano, en su terminal fuera de Claude Code):**
  `node progress/human_actions/27-impedir-agentes-en-paralelo-y-definir-plan-b-de-primer-plano/T16.mjs --apply`
- **Postcondición de cada operación:** tras `--apply`, el modo prueba sale con 6 `[SKIP]`
  (cada `replace` ya está en el archivo) y `git diff` solo toca `requirements.md` y
  `design.md` de esta feature.

## Observaciones que NO son de esta feature (solo anotadas, `guard.mjs` intacto)

1. Observación 2 del reviewer: el guard bloquea un `node -e` de solo lectura con
   `require` de `.claude/settings.json` (V2 de `design.md` §9.3).
2. Falso positivo del guard: el `=>` de funciones flecha (`node -e "setTimeout(()=>{},…)"`)
   se lee como redirección. Me ocurrió también con un heredoc `node - <<'EOF'` con
   funciones flecha y con un `rm -f registry.log` de una ruta relativa fuera del repo
   (`` `registry.log` no está en agent_write_paths``); lo resolví sin esquivar el guard
   (Edit/Write con ruta literal, scripts en archivos aparte, rutas absolutas).

## `./init.sh`

En el repositorio, tras todos los cambios: código 0, `[OK]    Entorno listo.`, con
`[OK]    Hook protocol.mjs configurado en PreToolUse (Agent), SubagentStart, SubagentStop y Stop`
y solo los `[WARN]` de `tbd`. Sin líneas de vulnerabilidad (auditorías en `tbd`).
No aplican «Remediación», «Tests de cobertura» ni «Forma de la cobertura» (feature del
harness; no cambia `coverage`).

## Notas para el leader

- T16 está aplicada y verificada; la carpeta `progress/human_actions/<name>/` ya no existe.
  Falta solo que el humano promueva los dos destinos pendientes.
- **Promoción pendiente (dos archivos):** `node scripts/draft_flow.mjs command 27-impedir-agentes-en-paralelo-y-definir-plan-b-de-primer-plano`
  y commit `Agente: humano`. Hasta promover, el hook activo es el de la vuelta 1: un
  `SubagentStop` con `agent_id` y `SubagentStart` sin id no se quitaría; en la práctica el
  payload trae `agent_id` (confirmado en la sesión `e6791d30-…`).
- Mientras el draft de `leader.md` no se promueva, el plan B vigente sigue siendo el de la
  vuelta 1; el comportamiento de la ventana de «agente parado» ya está en
  `docs/enforcement.md` y `docs/protocol.md`.
- Residuos fuera del repo en `C:/Users/rogar/AppData/Local/Temp/impl27/` (scripts del arnés y
  `registry.log`); no versionados.

## Cierre tras el `APPROVED` (T13 y T14)

- Reviewer: `**Veredicto:** APPROVED` en la vuelta 2/3 (`process_reviewer.md`).
- `node scripts/draft_flow.mjs check <name>` → código 0 («sin cambios pendientes»); después se borró `specs/<name>/draft/` (R51). `progress/human_actions/<name>/` no existe (V15).
- T13 y T14 marcadas `[x]`; `feature.json` → `"status": "done"`; la Sesión actual de `history.md` pasó a la Bitácora (con las intervenciones del humano y las observaciones del guard que no son de esta feature) y quedó la plantilla.
- `./init.sh` tras el cierre: código 0, `[OK]    Entorno listo.`
