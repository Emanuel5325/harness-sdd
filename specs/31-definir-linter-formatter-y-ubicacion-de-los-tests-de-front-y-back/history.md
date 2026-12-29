# Historia — 31-definir-linter-formatter-y-ubicacion-de-los-tests-de-front-y-back

> Bitácora de la feature `31-definir-linter-formatter-y-ubicacion-de-los-tests-de-front-y-back`. La sección **Sesión actual** refleja el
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

### 2026-12-29 — 31-definir-linter-formatter-y-ubicacion-de-los-tests-de-front-y-back (importada del issue #31)
- **Agente:** leader (import-issue).
- **Cambios:** alta de la feature en `pending` importada del issue #31.
- **Próximo:** el leader lanza el `spec_author`.

### 2026-12-29 — 31-definir-linter-formatter-y-ubicacion-de-los-tests-de-front-y-back (spec)
- **Agente:** spec_author.
- **Cambios:** `requirements.md` (R1-R35), `design.md` y `tasks.md` (T1-T12); `status` pasa a `spec_ready`. Informe con las preguntas Q1-Q3 (si `init` corrige el formato, ubicación de los tests y claves obligatorias) en `process_spec_author.md`.
- **Próximo:** el humano aprueba el spec o pide cambios.

### 2026-12-29 — 31-definir-linter-formatter-y-ubicacion-de-los-tests-de-front-y-back
- **Agente:** leader, implementer y reviewer (vuelta 1/3).
- **Cambios:** `harness.json > dev_commands` admite `lint` y `format` (en `tbd`) e `init` comprueba el linter y el formato de cada proyecto sin corregir; la ubicación de los tests queda en `<entrada de dev_dirs>tests/`; documentación actualizada. El draft de `scripts/init.mjs`, `harness.json` y `.github/workflows/harness.yml` lo promovió el humano (`52c8280`) y `specs/31-definir-linter-formatter-y-ubicacion-de-los-tests-de-front-y-back/draft/` se borra al cerrar. Reviewer: `APPROVED`. `status` pasa a `done`.
- **Intervenciones del humano:**
  - 2026-12-29 — decisión — agente: leader — comenzar la feature del issue #31 con scope `harness` (importada con `--scope harness`)
  - 2026-12-29 — aprobación — agente: leader — spec aprobado sin cambios, incluidos los requisitos reemplazados de las features 7 (R8, R16) y 13 (R3, R6, R11, R12); Q1-Q3 quedan con las propuestas por defecto (solo comprobar el formato, tests en `frontend/tests/` y `backend/tests/`, claves `lint` y `format` obligatorias)
  - 2026-12-29 — aclaración — agente: leader — el humano responde «listo» a la petición de ejecutar la línea de promoción del draft (`scripts/init.mjs`, `harness.json`, `.github/workflows/harness.yml`); verificado: `draft_flow.mjs check` 0 e `./init.sh` 0
- **Próximo:** el leader commitea el cierre; push y PR, solo si el humano lo confirma. Issue sugerido en `process_reviewer.md`: prohibir volver `lint` o `format` a `tbd` para evitar su `[FAIL]`.

### 2026-12-29 — 31-definir-linter-formatter-y-ubicacion-de-los-tests-de-front-y-back (merge de origin/main)
- **origin/main:** e5029da
- **Archivos en conflicto:** ninguno
- **Archivos de enforcement promovidos:** ninguno
- **Drafts desfasados borrados:** ninguno
- **Informes:** [process_reviewer_merge.md](process_reviewer_merge.md)

### 2026-12-29 — 31-definir-linter-formatter-y-ubicacion-de-los-tests-de-front-y-back (push automático)
- **Agente:** leader
- **Punto:** merge de origin/main
- **Rama:** `31_definir-linter-formatter-y-ubicacion-de-los-tests-de-front-y-back`
- **Commit:** `2ef4634`, más el de este registro
- **Contenido:** la feature 31 completa (linter, formatter y ubicación de los tests) y el merge de `origin/main` (`e5029da`).

### 2026-12-29 — 31-definir-linter-formatter-y-ubicacion-de-los-tests-de-front-y-back (PR e issue sugerido)
- **Agente:** leader
- **Cambios:** merge de `origin/main`, PR https://github.com/Emanuel5325/harness-sdd/pull/67 contra `main` e issue https://github.com/Emanuel5325/harness-sdd/issues/68 (prohibir volver `lint` o `format` a `tbd`).
- **Intervenciones del humano:**
  - 2026-12-29 — decisión — agente: leader — sincronizar la rama con `origin/main` (`/sync-main`), antes de responder sobre el push y el issue sugerido
  - 2026-12-29 — aprobación — agente: leader — crear el PR de la rama contra `main`
  - 2026-12-29 — aprobación — agente: leader — crear el issue sugerido «Prohibir volver `lint` o `format` a `tbd` para evitar su `[FAIL]`»
- **Próximo:** el humano revisa y mergea el PR.

### 2026-12-29 — 31-definir-linter-formatter-y-ubicacion-de-los-tests-de-front-y-back (push automático)
- **Agente:** leader
- **Punto:** cierre de sesión
- **Rama:** `31_definir-linter-formatter-y-ubicacion-de-los-tests-de-front-y-back`
- **Commit:** `cf7e93b`, más el de este registro
- **Contenido:** el cierre de la sesión, con el PR #67 y el issue #68.
