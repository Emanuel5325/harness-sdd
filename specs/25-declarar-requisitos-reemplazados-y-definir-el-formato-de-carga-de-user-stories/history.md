# Historia — 25-declarar-requisitos-reemplazados-y-definir-el-formato-de-carga-de-user-stories

> Bitácora de la feature `25-declarar-requisitos-reemplazados-y-definir-el-formato-de-carga-de-user-stories`. La sección **Sesión actual** refleja el
> trabajo en curso y se vacía (vuelve a esta plantilla) al cerrar la sesión.
> La sección **Bitácora** es append-only: solo se añaden entradas al final.

## Sesión actual

- **Agente:** leader
- **Inicio:** 2026-12-09

### Plan

Fase de spec con `spec_author`, puerta de aprobación humana, implementación y
revisión.

### Notas

- 2026-12-09 — leader: terminó spec_author — specs/25-declarar-requisitos-reemplazados-y-definir-el-formato-de-carga-de-user-stories/process_spec_author.md
- 2026-12-09 — leader: rama `create` `25_declarar-requisitos-reemplazados-y-definir-el-formato-de-carga-de-user-stories` desde `origin/main` 70ed81a

### Intervenciones del humano

- 2026-12-09 — decisión — agente: leader — comenzar el desarrollo del id 25 (issue #25); se desarrolla el harness, no el código del sistema

- 2026-12-09 — pedido de cambio — agente: leader — relanzar al `spec_author`, que se cortó por límite de uso de la API; el `requirements.md` parcial quedó commiteado como trabajo interrumpido

### Próximo paso

Esperar la aprobación humana del spec (preguntas Q1-Q4).

## Bitácora

### 2026-12-09 — 25-declarar-requisitos-reemplazados-y-definir-el-formato-de-carga-de-user-stories (importada del issue #25)
- **Agente:** leader (import-issue).
- **Cambios:** alta de la feature en `pending` importada del issue #25.
- **Próximo:** el leader lanza el `spec_author`.

### 2026-12-09 — 25-declarar-requisitos-reemplazados-y-definir-el-formato-de-carga-de-user-stories (spec)
- **Agente:** spec_author (relanzamiento tras el corte por límite de uso).
- **Cambios:** completado `requirements.md` (R1-R63; R6 amplía los títulos históricos equivalentes, con «Requisitos anteriores sustituidos o modificados»), escritos `design.md` y `tasks.md` (T1-T17), status a `spec_ready`. Archivos de enforcement por `draft/`: `scripts/issue_import.mjs`, `.github/ISSUE_TEMPLATE/user-story.md`, `.claude/agents/{spec_author,leader,reviewer,merger}.md`, `.claude/commands/import-issue.md`. Reemplaza requisitos de `202612051515-github-issue-import`, `3-…`, `202612052042-fix-issue-import-acceptance` y `4-…` (tabla en `requirements.md`).
- **Próximo:** el leader pide al humano la aprobación del spec con las preguntas Q1-Q4 de `process_spec_author.md`.
