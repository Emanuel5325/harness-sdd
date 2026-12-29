# Historia — 47-resolver-en-el-guard-las-rutas-absolutas-de-git-bash

> Bitácora de la feature `47-resolver-en-el-guard-las-rutas-absolutas-de-git-bash`. La sección **Sesión actual** refleja el
> trabajo en curso y se vacía (vuelve a esta plantilla) al cerrar la sesión.
> La sección **Bitácora** es append-only: solo se añaden entradas al final.

## Sesión actual

- **Agente:** leader
- **Inicio:** 2026-12-29

### Plan

Fase de spec (`spec_author`), puerta de aprobación humana, implementación y revisión.

- **Agente:** implementer (vuelta 1/3). **Inicio:** 2026-12-29.
- **Plan:** las tasks T1..T7 de `specs/47-resolver-en-el-guard-las-rutas-absolutas-de-git-bash/tasks.md` (T8 es la ejecución de cierre).
- 2026-12-29 — implementer: T1-T7 hechas; `scripts/harness_common.mjs` queda en el draft, pendiente de promoción del humano (`process_implementer.md`).

### Notas

- 2026-12-29 — leader: rama `create` `47_resolver-en-el-guard-las-rutas-absolutas-de-git-bash` — origin/main `e5029da`
- 2026-12-29 — leader: terminó spec_author — specs/47-resolver-en-el-guard-las-rutas-absolutas-de-git-bash/process_spec_author.md
- 2026-12-29 — leader: rama `resume` `47_resolver-en-el-guard-las-rutas-absolutas-de-git-bash` — origin/main `bed40c4`
- 2026-12-29 — leader: inicio de la implementación
- 2026-12-29 — leader: terminó implementer — specs/47-resolver-en-el-guard-las-rutas-absolutas-de-git-bash/process_implementer.md

### Intervenciones del humano

- 2026-12-29 — decisión — agente: leader — el humano pide comenzar el desarrollo del ID 47 con scope `harness`
- 2026-12-29 — aprobación — agente: leader — el humano aprueba el spec («aprobado»), con las propuestas por defecto de Q1 (corregir también `Edit`, `Write` y `PowerShell`) y Q2 (las otras formas de Git Bash quedan como limitación)
- 2026-12-29 — aclaración — agente: leader — el humano informa que ejecutó la línea de promoción del draft («listo»); `draft_flow.mjs check` y `./init.sh` salen con 0

### Próximo paso

_—_

## Bitácora

### 2026-12-29 — 47-resolver-en-el-guard-las-rutas-absolutas-de-git-bash (importada del issue #47)
- **Agente:** leader (import-issue).
- **Cambios:** alta de la feature en `pending` importada del issue #47.
- **Próximo:** el leader lanza el `spec_author`.

### 2026-12-29 — 47-resolver-en-el-guard-las-rutas-absolutas-de-git-bash (spec)
- **Agente:** spec_author.
- **Cambios:** `requirements.md` (R1-R16), `design.md`, `tasks.md` (T1-T8) y `process_spec_author.md`; `status` a `spec_ready`. El cambio va en `relativeToRoot` de `scripts/harness_common.mjs`, por el draft.
- **Próximo:** el humano aprueba el spec o pide cambios (preguntas Q1 y Q2 en `process_spec_author.md`).
