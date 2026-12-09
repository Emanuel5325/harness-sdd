# Historia — 27-impedir-agentes-en-paralelo-y-definir-plan-b-de-primer-plano

> Bitácora de la feature `27-impedir-agentes-en-paralelo-y-definir-plan-b-de-primer-plano`. La sección **Sesión actual** refleja el
> trabajo en curso y se vacía (vuelve a esta plantilla) al cerrar la sesión.
> La sección **Bitácora** es append-only: solo se añaden entradas al final.

## Sesión actual

- **Agente:** implementer
- **Inicio:** 2026-12-09

### Plan

Plan: las tasks T1..T14 de specs/27-impedir-agentes-en-paralelo-y-definir-plan-b-de-primer-plano/tasks.md (T13 y T14 son de la ejecución posterior a la promoción)

### Notas

- 2026-12-09 — leader: rama create 27_impedir-agentes-en-paralelo-y-definir-plan-b-de-primer-plano (origin/main 70ed81a)
- 2026-12-09 — leader: resume en la rama 27_impedir-agentes-en-paralelo-y-definir-plan-b-de-primer-plano (origin/main 70ed81a); status → in_progress
- 2026-12-09 — leader: terminó spec_author — specs/27-impedir-agentes-en-paralelo-y-definir-plan-b-de-primer-plano/process_spec_author.md

- 2026-12-09 — implementer: vuelta 1/3, T1-T12 hechas; draft de los cuatro archivos de enforcement pendiente de promoción; humo H1-H28 OK en la raíz de `stage` (specs/27-impedir-agentes-en-paralelo-y-definir-plan-b-de-primer-plano/process_implementer.md)
- 2026-12-09 — leader: terminó implementer — specs/27-impedir-agentes-en-paralelo-y-definir-plan-b-de-primer-plano/process_implementer.md
- 2026-12-09 — leader: prueba en sesión real (design §9.2, R50), un solo mensaje con tres llamadas `Agent`: reviewer A permitido (respondió `ok`); reviewer B bloqueado con `[harness] Bloqueado: no se puede lanzar reviewer mientras reviewer sigue en curso (lanzado 2026-12-09T19:27:49.086Z)…` (mensaje de R2 con `--limpiar-registro`); general-purpose permitido (respondió `ok`). Nada escrito en el repo.
- 2026-12-09 — leader: vuelta 1/3 — CHANGES_REQUESTED — specs/27-impedir-agentes-en-paralelo-y-definir-plan-b-de-primer-plano/process_reviewer.md
- 2026-12-09 — leader: prueba §9.2 repetida en sesión nueva (e6791d30-…, posterior a la promoción), un mensaje con tres `Agent`: reviewer A permitido; reviewer B bloqueado con el mensaje de R2 (`lanzado 2026-12-09T20:29:50.534Z`); general-purpose permitido (`ok`). Registro leído con A en curso: `agent_id` `a07aac57c80dd82e1` e `iniciado` 20:29:52Z → **`SubagentStart` sí registra en esta sesión** (la causa de la vuelta 1 fue la sesión anterior a la promoción).
- 2026-12-09 — leader: la parte «bloqueo vigente pasados 120 s» NO quedó probada: (1) A (`node -e "setTimeout(()=>{},150000)"`) lo bloqueó el guard por leer `=>` como redirección (falso positivo; terminó a los 11 s); (2) A2 (`sleep 150`) pasó el `sleep` a segundo plano a los ~9 s, el agente «paró» esperando su trabajo en segundo plano y el registro quedó **vacío** a las 20:31:33Z (`SubagentStop` quitó la entrada con el agente aún con trabajo pendiente) → un agente del flujo con trabajo en segundo plano deja de contar como en curso. Hallazgo para el implementer (vuelta 2/3).
- 2026-12-09 — leader: rama resume 27_impedir-agentes-en-paralelo-y-definir-plan-b-de-primer-plano (origin/main 70ed81a); lanzo al implementer, vuelta 2/3
- 2026-12-09 — leader: el reviewer A2 terminó `ok` (sleep en segundo plano por bloqueo de Claude Code al `sleep` en primer plano); registro vacío, sin agentes del flujo en curso
- 2026-12-09 — implementer: vuelta 2/3. Diagnóstico con el observador del registro (el propio implementer paró esperando un comando en segundo plano): `SubagentStop` quitó la entrada al parar (20:45:30Z) y `SubagentStart` la recreó al reanudarse con el mismo `agent_id` (20:45:54Z); el payload documentado no distingue la parada de la final → limitación documentada (`docs/enforcement.md`, `docs/protocol.md`, plan B del draft de `leader.md`). Corregido `sin-id` en el draft de `protocol.mjs`. Humo H1-H32 OK en una raíz de `stage`. T16 (editar `requirements.md` y `design.md`, que el guard no deja al implementer) pendiente de acción humana: `progress/human_actions/27-impedir-agentes-en-paralelo-y-definir-plan-b-de-primer-plano/T16.mjs`.
- Pendientes que NO son de esta feature (solo anotados): observación 2 del reviewer (el guard bloquea un `node -e` de solo lectura con `require` de `.claude/settings.json`) y falso positivo del guard (el `=>` de `node -e "setTimeout(()=>{},150000)"` y de heredocs con funciones flecha se lee como redirección; el guard también lee `rm -f <archivo>` de una ruta fuera del repo como escritura en `agent_write_paths`).
- 2026-12-09 — leader: terminó implementer (vuelta 2/3, `human_action`: T16) — specs/27-impedir-agentes-en-paralelo-y-definir-plan-b-de-primer-plano/process_implementer.md
- 2026-12-09 — leader: terminó implementer (vuelta 2/3, continuación tras T16, `done`) — specs/27-impedir-agentes-en-paralelo-y-definir-plan-b-de-primer-plano/process_implementer.md; `draft_flow check` → 1 (pendientes `.claude/agents/leader.md` y `.claude/hooks/protocol.mjs`)
- 2026-12-09 — leader: vuelta 2/3 — APPROVED — specs/27-impedir-agentes-en-paralelo-y-definir-plan-b-de-primer-plano/process_reviewer.md

### Intervenciones del humano

- 2026-12-09 — decisión — agente: leader — Comenzar con el issue #27; lo que se desarrolla es el harness (no el sistema)
- 2026-12-09 — aprobación — agente: leader — Aprobó el spec (con las propuestas por defecto de Q1-Q6)
- 2026-12-09 — aclaración — agente: leader — El humano informó que ejecutó la promoción del draft (leader.md, protocol.mjs, settings.json, init.mjs); `draft_flow check` e `init.sh` salen con 0
- 2026-12-09 — decisión — agente: leader — Tras CHANGES_REQUESTED de la vuelta 1/3, elige la opción A: abrir una sesión nueva en esta rama y repetir ahí la prueba de §9.2 (con `SubagentStart` activo) antes de lanzar al implementer (vuelta 2/3)
- 2026-12-09 — decisión — agente: leader — Tras la prueba de la sesión nueva (`SubagentStart` funciona; `SubagentStop` quita la entrada de un agente que espera trabajo en segundo plano), elige la opción A: lanzar al implementer (vuelta 2/3) para corregir `protocol.mjs` por el draft y documentar lo de la sesión
- 2026-12-09 — aclaración — agente: leader — El humano ejecutó con `--apply` `progress/human_actions/27-impedir-agentes-en-paralelo-y-definir-plan-b-de-primer-plano/T16.mjs` (T16, hash `24602e1a63c406fb297550522bd889a73ed36259`); el leader comprobó: prueba sin `--apply` → 0 por aplicar, 6 omitidas, 0 fallidas; el diff solo toca `requirements.md` y `design.md`
- 2026-12-09 — aclaración — agente: leader — La sesión se cortó por el límite de ejecución con el implementer (continuación tras T16) interrumpido y su entrada huérfana en el registro; el humano ejecutó `node .claude/hooks/protocol.mjs --limpiar-registro` y el leader comprobó que el registro ya no existe y el worktree está limpio
- 2026-12-09 — aclaración — agente: leader — El humano informó que promovió el draft (`.claude/agents/leader.md`, `.claude/hooks/protocol.mjs`); `draft_flow check` e `init.sh` salen con 0

### Próximo paso

Sesión nueva de Claude Code en esta rama: comprobar `/hooks` (`SubagentStart` con `protocol.mjs`), repetir §9.2 y confirmar el supuesto de `SubagentStart` (entrada con `agent_id` e `iniciado`; bloqueo vigente pasados 120 s). Con el resultado, lanzar al implementer (vuelta 2/3) según los «Cambios requeridos» de `process_reviewer.md`.

## Bitácora

### 2026-12-09 — 27-impedir-agentes-en-paralelo-y-definir-plan-b-de-primer-plano (importada del issue #27)
- **Agente:** leader (import-issue).
- **Cambios:** alta de la feature en `pending` importada del issue #27.
- **Próximo:** el leader lanza el `spec_author`.

### 2026-12-09 — 27-impedir-agentes-en-paralelo-y-definir-plan-b-de-primer-plano (spec)
- **Agente:** spec_author.
- **Cambios:** `requirements.md` (R1-R52 en EARS: un agente del flujo a la vez con un registro de agentes en curso bajo el directorio git, `SubagentStart`, explorers en paralelo, fail-closed y comando de limpieza solo para el humano, `Stop` mudo con un agente del flujo en curso y mensaje con el plan B, `settings.json` e `init`, plan B en `leader.md`, documentación, draft y verificación; tabla de requisitos de la feature 9 que se modifican), `design.md` (registro y su bloqueo, lógica por evento, mensajes, texto del plan B, humo H1-H28, prueba en una sesión real, V1-V15, riesgos y alternativas) y `tasks.md` (T1-T14); `status` → `spec_ready`.
- **Preguntas abiertas:** Q1-Q6 en `process_spec_author.md`; el spec sigue la propuesta por defecto de cada una.
- **Próximo:** puerta de aprobación humana.
