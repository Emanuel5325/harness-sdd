# Historia — 11-definir-permisos-modelo-y-effort-de-cada-agente

> Bitácora de la feature `11-definir-permisos-modelo-y-effort-de-cada-agente`. La sección **Sesión actual** refleja el
> trabajo en curso y se vacía (vuelve a esta plantilla) al cerrar la sesión.
> La sección **Bitácora** es append-only: solo se añaden entradas al final.

## Sesión actual

- **Agente:** leader
- **Inicio:** 2026-12-08

### Plan

Fase de spec de la feature (issue #11).

### Notas

- 2026-12-08 — leader: rama `create` `11_definir-permisos-modelo-y-effort-de-cada-agente` desde origin/main 452ebb5
- 2026-12-08 — leader: terminó spec_author — specs/11-definir-permisos-modelo-y-effort-de-cada-agente/process_spec_author.md
- 2026-12-08 — leader: rama `resume` `11_definir-permisos-modelo-y-effort-de-cada-agente`, origin/main 452ebb5; inicio de la implementación (vuelta 1/3)

### Intervenciones del humano

- 2026-12-08 — decisión — agente: leader — comenzar la feature del issue #11
- 2026-12-08 — aclaración — agente: leader — lo que se desarrolla es el harness, no el código del sistema
- 2026-12-08 — decisión — agente: leader — mecanismo de draft: el spec_author lo analiza, lo compara con las acciones humanas por script y propone (opción c); el humano propone que la copia de los archivos de enforcement sea manual y que, al momento de hacerla, el agente le pase un comando de Git Bash, por ser un caso especial de reemplazo de archivos
- 2026-12-08 — decisión — agente: leader — respuestas a las preguntas abiertas del spec: Q1 (a), promover el draft antes del reviewer; Q2 a Q7, de acuerdo con la propuesta del spec_author
- 2026-12-08 — aprobación — agente: leader — spec aprobado; pasar a implementación

### Próximo paso

Implementación (vuelta 1/3); promoción manual del draft antes del reviewer.

## Bitácora

### 2026-12-08 — 11-definir-permisos-modelo-y-effort-de-cada-agente (importada del issue #11)
- **Agente:** leader (import-issue).
- **Cambios:** alta de la feature en `pending` importada del issue #11.
- **Próximo:** el leader lanza el `spec_author`.

### 2026-12-08 — 11-definir-permisos-modelo-y-effort-de-cada-agente (spec)
- **Agente:** spec_author.
- **Cambios:** `requirements.md` (R1-R60, tabla de requisitos reemplazados de las
  features 3, 4, 9 y harness-guard), `design.md` (análisis de modelos, campos de
  frontmatter verificados en el changelog de Claude Code 2.1.339, propuesta del
  draft de enforcement con promoción manual por Git Bash, arranque) y `tasks.md`
  (T1-T16); `status` → `spec_ready`. PowerShell: ya resuelto en la feature 3.
- **Preguntas abiertas:** Q1-Q7 en `process_spec_author.md`.
- **Próximo:** aprobación humana del spec o pedido de cambios.
