# Historia — 13-remediacion-automatica-de-vulnerabilidades-y-cobertura-100-de-tests

> Bitácora de la feature `13-remediacion-automatica-de-vulnerabilidades-y-cobertura-100-de-tests`. La sección **Sesión actual** refleja el
> trabajo en curso y se vacía (vuelve a esta plantilla) al cerrar la sesión.
> La sección **Bitácora** es append-only: solo se añaden entradas al final.

## Sesión actual

- **Agente:** leader
- **Inicio:** 2026-12-08

### Plan

Fase de spec (spec_author) → puerta de aprobación humana.

### Notas

- 2026-12-08 — leader: create `13_remediacion-automatica-de-vulnerabilidades-y-cobertura-100-de-tests` desde `origin/main` (22a114e)
- 2026-12-08 — leader: terminó spec_author — specs/13-remediacion-automatica-de-vulnerabilidades-y-cobertura-100-de-tests/process_spec_author.md

### Intervenciones del humano

- 2026-12-08 — decisión — agente: leader — comenzar la feature del issue #13; es un desarrollo del harness (no del código del sistema)
- 2026-12-08 — pedido de cambio — agente: leader — (Q3) si `init` encuentra una vulnerabilidad sin versión que la resuelva, se le indica al humano y este autoriza darla de alta en un listado en `backend/docs` o `frontend/docs` de vulnerabilidades irresolubles por ahora; se siguen revisando hasta que exista una versión que la resuelva, y entonces se sube a la versión del parche y se quita la entrada del listado

### Próximo paso

Puerta de aprobación humana: aprobar el spec o pedir cambios (Q1-Q14).

## Bitácora

### 2026-12-08 — 13-remediacion-automatica-de-vulnerabilidades-y-cobertura-100-de-tests (importada del issue #13)
- **Agente:** leader (import-issue).
- **Cambios:** alta de la feature en `pending` importada del issue #13.
- **Próximo:** el leader lanza el `spec_author`.

### 2026-12-08 — 13-remediacion-automatica-de-vulnerabilidades-y-cobertura-100-de-tests (spec)
- **Agente:** spec_author.
- **Cambios:** `requirements.md` (R1-R69 en EARS, con la tabla de requisitos sustituidos de las features 7 y 10), `design.md` (cobertura como comando `coverage`, auditoría con informe normalizado por `HARNESS_AUDIT_REPORT`, registro `<d>docs/ignored-vulnerabilities.md`, flujo de remediación, reglas del implementer y del reviewer, draft de los seis archivos de enforcement, verificación V0-V38) y `tasks.md` (T1-T17); `status` → `spec_ready`.
- **Preguntas abiertas:** Q1-Q14 en `process_spec_author.md`; el spec sigue la propuesta por defecto de cada una.
- **Próximo:** puerta de aprobación humana.
