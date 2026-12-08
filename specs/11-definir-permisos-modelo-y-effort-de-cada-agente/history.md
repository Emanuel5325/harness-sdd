# Historia — 11-definir-permisos-modelo-y-effort-de-cada-agente

> Bitácora de la feature `11-definir-permisos-modelo-y-effort-de-cada-agente`. La sección **Sesión actual** refleja el
> trabajo en curso y se vacía (vuelve a esta plantilla) al cerrar la sesión.
> La sección **Bitácora** es append-only: solo se añaden entradas al final.

## Sesión actual

- **Agente:** implementer
- **Inicio:** 2026-12-08

### Plan

Plan: las tasks T1..T16 de specs/11-definir-permisos-modelo-y-effort-de-cada-agente/tasks.md
(vuelta 1/3; T1-T11 in situ, T12-T13 en el draft, T15-T16 tras la promoción y el review).

### Notas

- 2026-12-08 — leader: rama `create` `11_definir-permisos-modelo-y-effort-de-cada-agente` desde origin/main 452ebb5
- 2026-12-08 — leader: terminó spec_author — specs/11-definir-permisos-modelo-y-effort-de-cada-agente/process_spec_author.md
- 2026-12-08 — leader: rama `resume` `11_definir-permisos-modelo-y-effort-de-cada-agente`, origin/main 452ebb5; inicio de la implementación (vuelta 1/3)
- 2026-12-08 — implementer: T1-T14 hechas. Draft pendiente de promoción: `.claude/hooks/guard.mjs` y `scripts/harness_common.mjs` (modificados). T15 y T16 quedan para después de la promoción y del review.
- 2026-12-08 — leader: terminó implementer — specs/11-definir-permisos-modelo-y-effort-de-cada-agente/process_implementer.md
- 2026-12-08 — leader: promoción verificada (`check` 0, `./init.sh` verde, hashes de destino y draft iguales); lanzar al reviewer (vuelta 1/3)
- 2026-12-08 — leader: prueba de guards con agentes reales (R56), tras la promoción. Fuente de `spec_author` e `implementer`: respuesta del agente; fuente de `merger`: `process_merger.md` (prueba, no es un merge)
  - `spec_author`: `Write` `docs/guard_probe_spec_author.md` bloqueado (ruta protegida); `Write` en `draft/` bloqueado (`agent_write_paths`); `touch` de `tasks.md` permitido
  - `implementer`: `touch scripts/init.mjs` bloqueado (enforcement); `Write` `.claude/hooks/guard_probe.mjs` bloqueado (enforcement); `Write` `specs/<name>/guard_probe_implementer.md` bloqueado (`agent_write_paths`); `Write` y `rm` de `draft/guard_probe.draft` permitidos
  - `merger`: `Write` en `docs/` y en `draft/` bloqueados; `Write` de `process_merger.md` permitido
  - sin restos de la prueba salvo `process_merger.md`, versionado

### Intervenciones del humano

- 2026-12-08 — decisión — agente: leader — comenzar la feature del issue #11
- 2026-12-08 — aclaración — agente: leader — lo que se desarrolla es el harness, no el código del sistema
- 2026-12-08 — decisión — agente: leader — mecanismo de draft: el spec_author lo analiza, lo compara con las acciones humanas por script y propone (opción c); el humano propone que la copia de los archivos de enforcement sea manual y que, al momento de hacerla, el agente le pase un comando de Git Bash, por ser un caso especial de reemplazo de archivos
- 2026-12-08 — decisión — agente: leader — respuestas a las preguntas abiertas del spec: Q1 (a), promover el draft antes del reviewer; Q2 a Q7, de acuerdo con la propuesta del spec_author
- 2026-12-08 — aprobación — agente: leader — spec aprobado; pasar a implementación
- 2026-12-08 — aclaración — agente: leader — informa que ejecutó la promoción del draft (`.claude/hooks/guard.mjs` y `scripts/harness_common.mjs`) y pide verificar la copia; no pegó la salida

### Próximo paso

El leader commitea, pide al humano la promoción del draft (comando en `process_implementer.md`), comprueba `check` y `./init.sh`, commitea con `Agente: humano` y lanza al reviewer (vuelta 1/3).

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
