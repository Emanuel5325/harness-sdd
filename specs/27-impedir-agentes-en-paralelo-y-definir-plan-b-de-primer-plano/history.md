# Historia — 27-impedir-agentes-en-paralelo-y-definir-plan-b-de-primer-plano

> Bitácora de la feature `27-impedir-agentes-en-paralelo-y-definir-plan-b-de-primer-plano`. La sección **Sesión actual** refleja el
> trabajo en curso y se vacía (vuelve a esta plantilla) al cerrar la sesión.
> La sección **Bitácora** es append-only: solo se añaden entradas al final.

## Sesión actual

- **Agente:** _—_
- **Inicio:** _—_

### Plan

_—_

### Notas

_—_

### Intervenciones del humano

_—_

### Próximo paso

_—_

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

### 2026-12-09 — 27-impedir-agentes-en-paralelo-y-definir-plan-b-de-primer-plano (implementación, vueltas 1/3 y 2/3, y cierre)
- **Agente:** implementer (vuelta 1/3: T1-T12; vuelta 2/3: T15 y T16; cierre tras el `APPROVED`: T13 y T14).
- **Cambios:** documentación de la regla «un agente del flujo a la vez» (`docs/protocol.md`, `docs/enforcement.md`, `docs/verification.md`, `docs/index.md`, `CHECKPOINTS.md`, `README.md`); en enforcement, `.claude/hooks/protocol.mjs` (registro de agentes en curso con bloqueo por `mkdir`, evento `SubagentStart`, `Stop` mudo con un agente del flujo en curso, comando `--limpiar-registro`; en la vuelta 2/3 `removeFromRegistry` quita también la entrada `sin-id`), `.claude/settings.json`, `scripts/init.mjs` y el plan B de `.claude/agents/leader.md` (`Agent` sin `run_in_background`). Spec corregido en T16 (R11, §4.4, §9, §10 y §11) por acción humana. Draft promovido por el humano y retirado (`draft_flow check` con 0); sin `progress/human_actions/<name>/` que borrar (el script de T16 ya se borró antes).
- **Verificación:** humo H1-H32 en una raíz de `stage`; prueba de §9.2 en sesión real (reviewer A permitido, reviewer B bloqueado con el mensaje de R2, explorer permitido); reviewer `APPROVED` en la vuelta 2/3 (`process_reviewer.md`); `./init.sh` con código 0.
- **Limitaciones documentadas:** un agente que para esperando trabajo en segundo plano deja de contar como en curso hasta que se reanuda (`SubagentStop` quita la entrada; `SubagentStart` la recrea).
- **Pendientes que NO son de esta feature (solo anotados):** (1) el guard lee el `=>` de `node -e "setTimeout(()=>{},150000)"` y de heredocs con funciones flecha como redirección (falso positivo; también lee `rm -f <archivo>` de una ruta fuera del repo como escritura en `agent_write_paths`); (2) el guard bloquea un `node -e` de solo lectura con `require` de `.claude/settings.json` (observación 2 del reviewer).
- **Intervenciones del humano:**
  - 2026-12-09 — decisión — agente: leader — Comenzar con el issue #27; lo que se desarrolla es el harness (no el sistema)
  - 2026-12-09 — aprobación — agente: leader — Aprobó el spec (con las propuestas por defecto de Q1-Q6)
  - 2026-12-09 — aclaración — agente: leader — El humano informó que ejecutó la promoción del draft (leader.md, protocol.mjs, settings.json, init.mjs); `draft_flow check` e `init.sh` salen con 0
  - 2026-12-09 — decisión — agente: leader — Tras CHANGES_REQUESTED de la vuelta 1/3, elige la opción A: abrir una sesión nueva en esta rama y repetir ahí la prueba de §9.2 (con `SubagentStart` activo) antes de lanzar al implementer (vuelta 2/3)
  - 2026-12-09 — decisión — agente: leader — Tras la prueba de la sesión nueva (`SubagentStart` funciona; `SubagentStop` quita la entrada de un agente que espera trabajo en segundo plano), elige la opción A: lanzar al implementer (vuelta 2/3) para corregir `protocol.mjs` por el draft y documentar lo de la sesión
  - 2026-12-09 — aclaración — agente: leader — El humano ejecutó con `--apply` `progress/human_actions/27-impedir-agentes-en-paralelo-y-definir-plan-b-de-primer-plano/T16.mjs` (T16, hash `24602e1a63c406fb297550522bd889a73ed36259`); el leader comprobó: prueba sin `--apply` → 0 por aplicar, 6 omitidas, 0 fallidas; el diff solo toca `requirements.md` y `design.md`
  - 2026-12-09 — aclaración — agente: leader — La sesión se cortó por el límite de ejecución con el implementer (continuación tras T16) interrumpido y su entrada huérfana en el registro; el humano ejecutó `node .claude/hooks/protocol.mjs --limpiar-registro` y el leader comprobó que el registro ya no existe y el worktree está limpio
  - 2026-12-09 — aclaración — agente: leader — El humano informó que promovió el draft (`.claude/agents/leader.md`, `.claude/hooks/protocol.mjs`); `draft_flow check` e `init.sh` salen con 0
- **Scripts de acción humana borrados:** T16 (`progress/human_actions/27-impedir-agentes-en-paralelo-y-definir-plan-b-de-primer-plano/T16.mjs`, hash `24602e1a63c406fb297550522bd889a73ed36259`, ejecutado con `--apply` el 2026-12-09, borrado antes del cierre; la carpeta ya no existe).
- **Próximo:** el leader commitea el cierre; push y PR solo si el humano lo confirma.

### 2026-12-09 — 27-impedir-agentes-en-paralelo-y-definir-plan-b-de-primer-plano (push y PR)
- **Agente:** leader.
- **Cambios:** push de la rama `27_impedir-agentes-en-paralelo-y-definir-plan-b-de-primer-plano` y PR #42 contra `main` (https://github.com/Emanuel5325/harness-sdd/pull/42).
- **Intervenciones del humano:**
  - 2026-12-09 — aprobación — agente: leader — Confirma el push de `27_impedir-agentes-en-paralelo-y-definir-plan-b-de-primer-plano`
  - 2026-12-09 — aprobación — agente: leader — Confirma la creación del PR contra `main`
  - 2026-12-09 — aprobación — agente: leader — Confirma un segundo push para subir al PR el commit de cierre de la sesión
- **Próximo:** revisión y merge del PR por el humano.
