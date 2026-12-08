# Historia — 12-crear-un-indice-de-referencias-del-harness

> Bitácora de la feature `12-crear-un-indice-de-referencias-del-harness`. La sección **Sesión actual** refleja el
> trabajo en curso y se vacía (vuelve a esta plantilla) al cerrar la sesión.
> La sección **Bitácora** es append-only: solo se añaden entradas al final.

## Sesión actual

- **Agente:** leader
- **Inicio:** 2026-12-08

### Plan

Importar el issue #12, crear la rama y redactar el spec.

### Notas

- 2026-12-08 — leader: rama `create` 12_crear-un-indice-de-referencias-del-harness — origin/main ad0c0ef
- 2026-12-08 — leader: terminó spec_author — specs/12-crear-un-indice-de-referencias-del-harness/process_spec_author.md
- 2026-12-08 — leader: rama `resume` 12_crear-un-indice-de-referencias-del-harness — origin/main ad0c0ef
- 2026-12-08 — leader: inicio de la implementación (vuelta 1/3)

### Intervenciones del humano

- 2026-12-08 — decisión — agente: leader — comenzar con el id 12 (issue #12)
- 2026-12-08 — aclaración — agente: leader — lo que se desarrolla es el harness, no el código del sistema
- 2026-12-08 — aprobación — agente: leader — spec aprobado («aprobado»), con las propuestas por defecto de Q1-Q6

### Próximo paso

Lanzar al implementer (vuelta 1/3).

## Bitácora

### 2026-12-08 — 12-crear-un-indice-de-referencias-del-harness (importada del issue #12)
- **Agente:** leader (import-issue).
- **Cambios:** alta de la feature en `pending` importada del issue #12.
- **Próximo:** el leader lanza el `spec_author`.

### 2026-12-08 — 12-crear-un-indice-de-referencias-del-harness (spec)
- **Agente:** spec_author.
- **Cambios:** `requirements.md` (R1-R51: índice `docs/index.md`, cobertura mínima
  por categoría, enlaces desde `AGENTS.md` y `README.md`, comprobación de enlaces en
  `init`, documentación y alcance; tabla de requisitos ampliados de las features 3
  y 7), `design.md` (ubicación, forma del índice y guía de dónde se define cada
  término, algoritmo de `init` con mayúsculas exactas, draft de `scripts/init.mjs`,
  alternativas descartadas y checklist) y `tasks.md` (T1-T8); `status` →
  `spec_ready`.
- **Preguntas abiertas:** Q1-Q6 en `process_spec_author.md`.
- **Próximo:** aprobación humana del spec o pedido de cambios.
