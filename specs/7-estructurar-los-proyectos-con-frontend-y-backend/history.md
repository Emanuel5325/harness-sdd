# Historia — 7-estructurar-los-proyectos-con-frontend-y-backend

> Bitácora de la feature `7-estructurar-los-proyectos-con-frontend-y-backend`. La sección **Sesión actual** refleja el
> trabajo en curso y se vacía (vuelve a esta plantilla) al cerrar la sesión.
> La sección **Bitácora** es append-only: solo se añaden entradas al final.

## Sesión actual

- **Agente:** leader
- **Inicio:** 2026-12-07

### Plan

Redactar el spec (`spec_author`) y parar en `spec_ready` para aprobación humana.

### Notas

- 2026-12-07: rama `create` `7_estructurar-los-proyectos-con-frontend-y-backend` desde `origin/main` (`2ebb8c7`).

- 2026-12-07: decisión del humano a «¿harness o sistema?»: es un desarrollo del **harness**.

- 2026-12-07: el humano **pide cambios** al spec:
  - D2: borrar `./src` y `./tests`, que no se van a usar; `init` no necesita validarlos.
  - D3: la ubicación de los tests se define al generar la primera feature de desarrollo de la app; marcarlo en la documentación como decisión pendiente.
  - `index.md` de la base de conocimiento: prefiere uno único (cree que solo lo consultarán humanos); pide las razones si debiera estar separado.
  - D1 y D4-D9: de acuerdo.
- 2026-12-07: decisión del humano sobre la duda de `init-checks`: **espera a la primera feature de desarrollo de la app**. Pidió anotarlo como pendiente y comentarlo en `init-checks` (un comentario para back y otro para front).
- 2026-12-07: **PENDIENTE** — `init-checks` (issue #10) no se comienza hasta la primera feature de desarrollo de la app, donde se decide la ubicación de los tests. Comentarios publicados: [backend](https://github.com/Emanuel5325/harness-sdd/issues/10#issuecomment-7485912896), [frontend](https://github.com/Emanuel5325/harness-sdd/issues/10#issuecomment-7485913750).
- 2026-12-07: el humano **aprueba el spec** («luego de este cambio, apruebo»). Status `spec_ready` → `in_progress`.
- 2026-12-07: rama `resume` `7_estructurar-los-proyectos-con-frontend-y-backend`, `origin/main` en `2ebb8c7`.

### Próximo paso

`implementer` ejecuta `tasks.md`; después, `reviewer`.

## Bitácora

### 2026-12-07 — 7-estructurar-los-proyectos-con-frontend-y-backend (importada del issue #7)
- **Agente:** leader (import-issue).
- **Cambios:** alta de la feature en `pending` importada del issue #7.
- **Próximo:** el leader lanza el `spec_author`.

### 2026-12-07 — 7-estructurar-los-proyectos-con-frontend-y-backend (spec)
- **Agente:** spec_author.
- **Cambios:** `requirements.md` (R1-R56, ámbito harness, sin tests), `design.md` (inventario de la estructura actual, análisis de la base de conocimiento, plantillas, cambios en `init.mjs`, verificación V0-V30, decisiones D1-D9), `tasks.md` (T1-T18), `process_spec_author.md`. Status `pending` → `spec_ready`.
- **Próximo:** el humano revisa el spec y decide D1-D9 (`design.md` §13); aprueba o pide cambios.

### 2026-12-07 — 7-estructurar-los-proyectos-con-frontend-y-backend (spec, cambios del humano)
- **Agente:** spec_author.
- **Cambios:** D2: retirados R5-R7 y V4-V5 (`init` no valida `src/` ni `tests/` en la raíz); R2 pasa a regla documental en `README.md` > «Adoptarlo» y R4 a «no se usan»; fuera `ROOT_FORBIDDEN_DIRS`/`checkRootDirs`; constancia de que en esta rama no existen ni están trackeados (nada que borrar, sin task). D3: R8 y R16 exigen la marca `Decisión pendiente` (ubicación de los tests, se decide al generar la primera feature de desarrollo de la app); quitadas las atribuciones a `init-checks`. D10 (nueva, resuelta): índice único `docs/knowledge/index.md`, sin `index.md` en `<d>docs/knowledge/`; documentos obligatorios por `<d>` de 5 a 4 (11 rutas en R28); R23-R25, R30, R33, R36, V1, V3, V9, V12, V14, V22-V24 ajustados; se mantienen las reglas de consulta de los agentes (R31, R36, R39). §13 con D1-D10 resueltas. `process_spec_author.md` actualizado. Status sigue en `spec_ready`.
- **Próximo:** el humano revisa el spec y aprueba o pide cambios; duda nueva (no bloqueante) sobre la dependencia de `init-checks` en `process_spec_author.md`.
