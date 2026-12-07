# Historia — 6-definir-el-flujo-de-ramas-push-y-pr-del-harness

> Bitácora de la feature `6-definir-el-flujo-de-ramas-push-y-pr-del-harness`. La sección **Sesión actual** refleja el
> trabajo en curso y se vacía (vuelve a esta plantilla) al cerrar la sesión.
> La sección **Bitácora** es append-only: solo se añaden entradas al final.

## Sesión actual

- **Agente:** leader
- **Inicio:** 2026-12-07

### Plan

Fase de spec con `spec_author`; parar en `spec_ready` para aprobación humana.

### Notas

Decisiones del humano (2026-12-07):

1. Se desarrolla el **harness**, no el sistema.
2. La dependencia (#5, PR #16) ya está en `origin/main`; se parte de ahí.
3. Tests: se mantiene la regla vigente. El criterio «Hay tests de la validación
   del nombre de rama y de la regla de confirmación del PR» se cubre con
   comprobaciones reproducibles, no con tests.
4. Cambio de alcance: la rama es `<id>_<slug>`, no `<id>_<name>` (que repetiría
   el id). Debe ser así siempre; se intenta resolver en esta feature y, si no
   entra, se guarda en memoria para modificarlo después. Criterio 1 de
   `acceptance` actualizado en `feature.json` (`description` conserva el texto
   original del issue).

5. **Spec aprobado** (2026-12-07), con la opción recomendada en D1-D6. D4
   (imponer el nombre de rama en pre-commit/CI) queda fuera y se guarda en
   memoria como pendiente.

Notas del leader:

- Rama `6_definir-el-flujo-de-ramas-push-y-pr-del-harness` creada desde
  `origin/main` (40d0584).
- `feature.json` se había importado antes de integrar el #5: se quitó `sdd` y
  `order` pasó de 50 a 60.

### Próximo paso

Implementación (`implementer`) y revisión (`reviewer`). Inicio: 2026-12-07.

## Bitácora

### 2026-12-07 — 6-definir-el-flujo-de-ramas-push-y-pr-del-harness (importada del issue #6)
- **Agente:** leader (import-issue).
- **Cambios:** alta de la feature en `pending` importada del issue #6.
- **Próximo:** el leader lanza el `spec_author`.

### 2026-12-07 — 6-definir-el-flujo-de-ramas-push-y-pr-del-harness (spec)
- **Agente:** spec_author.
- **Cambios:** `requirements.md` (R1-R54, EARS), `design.md` (inventario de sitios
  que definen o asumen la rama, el id o el prefijo; script `scripts/branch_flow.mjs`
  con `name`, `check`, `pr-title` y `pr-body`; `gh pr create` en `permissions.ask`;
  fuera de alcance explícito; decisiones D1-D6) y `tasks.md` (T1-T16). Las
  decisiones abiertas están en `process_spec_author.md`. Estado `pending` →
  `spec_ready`.
- **Próximo:** revisión y aprobación humana del spec (con D1-D6).
