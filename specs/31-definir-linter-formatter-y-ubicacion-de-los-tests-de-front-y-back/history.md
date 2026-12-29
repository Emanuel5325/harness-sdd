# Historia — 31-definir-linter-formatter-y-ubicacion-de-los-tests-de-front-y-back

> Bitácora de la feature `31-definir-linter-formatter-y-ubicacion-de-los-tests-de-front-y-back`. La sección **Sesión actual** refleja el
> trabajo en curso y se vacía (vuelve a esta plantilla) al cerrar la sesión.
> La sección **Bitácora** es append-only: solo se añaden entradas al final.

## Sesión actual

- **Agente:** leader
- **Inicio:** 2026-12-29
- **Agente:** implementer (vuelta 1/3)
- **Inicio:** 2026-12-29

### Plan

Fase de spec con `spec_author` y puerta de aprobación humana.

Plan: las tasks T1..T12 de specs/31-definir-linter-formatter-y-ubicacion-de-los-tests-de-front-y-back/tasks.md

### Notas

- 2026-12-29 — leader: rama `create` `31_definir-linter-formatter-y-ubicacion-de-los-tests-de-front-y-back` desde origin/main `e4a782e`
- 2026-12-29 — leader: terminó spec_author — specs/31-definir-linter-formatter-y-ubicacion-de-los-tests-de-front-y-back/process_spec_author.md
- 2026-12-29 — implementer: T1-T10 hechas; draft de `scripts/init.mjs`, `harness.json` y `.github/workflows/harness.yml` pendiente de promoción (T11); V1 13/13 en la raíz de `stage`
- 2026-12-29 — leader: terminó implementer — specs/31-definir-linter-formatter-y-ubicacion-de-los-tests-de-front-y-back/process_implementer.md
- 2026-12-29 — leader: vuelta 1/3 — APPROVED — specs/31-definir-linter-formatter-y-ubicacion-de-los-tests-de-front-y-back/process_reviewer.md

### Intervenciones del humano

- 2026-12-29 — decisión — agente: leader — comenzar la feature del issue #31 con scope `harness` (importada con `--scope harness`)
- 2026-12-29 — aprobación — agente: leader — spec aprobado sin cambios, incluidos los requisitos reemplazados de las features 7 (R8, R16) y 13 (R3, R6, R11, R12); Q1-Q3 quedan con las propuestas por defecto (solo comprobar el formato, tests en `frontend/tests/` y `backend/tests/`, claves `lint` y `format` obligatorias)
- 2026-12-29 — aclaración — agente: leader — el humano responde «listo» a la petición de ejecutar la línea de promoción del draft (`scripts/init.mjs`, `harness.json`, `.github/workflows/harness.yml`); verificado: `draft_flow.mjs check` 0 e `./init.sh` 0

### Próximo paso

Implementación: `implementer`, vuelta 1/3.

## Bitácora

### 2026-12-29 — 31-definir-linter-formatter-y-ubicacion-de-los-tests-de-front-y-back (importada del issue #31)
- **Agente:** leader (import-issue).
- **Cambios:** alta de la feature en `pending` importada del issue #31.
- **Próximo:** el leader lanza el `spec_author`.

### 2026-12-29 — 31-definir-linter-formatter-y-ubicacion-de-los-tests-de-front-y-back (spec)
- **Agente:** spec_author.
- **Cambios:** `requirements.md` (R1-R35), `design.md` y `tasks.md` (T1-T12); `status` pasa a `spec_ready`. Informe con las preguntas Q1-Q3 (si `init` corrige el formato, ubicación de los tests y claves obligatorias) en `process_spec_author.md`.
- **Próximo:** el humano aprueba el spec o pide cambios.
