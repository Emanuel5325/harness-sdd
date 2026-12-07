# Historia — 6-definir-el-flujo-de-ramas-push-y-pr-del-harness

> Bitácora de la feature `6-definir-el-flujo-de-ramas-push-y-pr-del-harness`. La sección **Sesión actual** refleja el
> trabajo en curso y se vacía (vuelve a esta plantilla) al cerrar la sesión.
> La sección **Bitácora** es append-only: solo se añaden entradas al final.

## Sesión actual

- **Agente:** —
- **Inicio:** —

### Plan

—

### Notas

—

### Próximo paso

—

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

### 2026-12-07 — 6-definir-el-flujo-de-ramas-push-y-pr-del-harness (implementación y cierre)
- **Agente:** implementer (revisión: reviewer, `APPROVED` en `process_reviewer.md`).
- **Cambios:** T1-T16 hechas y verificadas; detalle en `process_implementer.md`.
  Estado `in_progress` → `done`. Sin acciones humanas.
- **Decisiones del humano (2026-12-07):**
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
  5. **Spec aprobado**, con la opción recomendada en D1-D6. D4 (imponer el nombre
     de rama en pre-commit/CI) queda fuera y se guarda en memoria como pendiente.
- **Notas del leader:**
  - Rama `6_definir-el-flujo-de-ramas-push-y-pr-del-harness` creada desde
    `origin/main` (40d0584).
  - `feature.json` se había importado antes de integrar el #5: se quitó `sdd` y
    `order` pasó de 50 a 60.
- **Pendiente del humano:** V22 (smoke manual de `gh pr create`) sigue sin hacer.
  No condiciona la aprobación; el reviewer recomienda hacerlo antes del primer
  push y PR reales. Pasos en `process_reviewer.md` > «V22».
- **Observaciones no bloqueantes del reviewer:**
  1. En el comando de R30, si `pr-title` o `pr-body` rechazan, la sustitución
     queda vacía y `gh pr create` se ejecuta igual; el diálogo de permiso muestra
     el comando sin expandir. Propuesta para otro issue: crear el PR solo si ambos
     salen con 0 y mostrar su salida al humano en la pregunta de R27.
  2. `pr-title` y `pr-body` con `--root .` leen `specs/<name>/` relativo al cwd,
     no a la raíz del repo (a diferencia de `check`). No afecta a R30 porque el
     leader los ejecuta desde la raíz.
- **Próximo:** commit del leader; push y PR solo con confirmación del humano.

### 2026-12-07 — 6-definir-el-flujo-de-ramas-push-y-pr-del-harness (V22, parte PowerShell)
- **Agente:** leader, con el resultado que pegó el humano de una sesión aparte.
- **Resultado:** no aplicable. La sesión respondió que no tiene herramienta
  PowerShell, solo Bash, y no ejecutó nada. Concuerda con las `tools` de
  `.claude/agents/leader.md`. La regla `PowerShell(gh pr create*)` queda sin
  probar en una sesión real.
- **Pendiente:** el resultado de la parte Bash de V22.

### 2026-12-07 — 6-definir-el-flujo-de-ramas-push-y-pr-del-harness (push y PR)
- **Agente:** leader.
- **Decisión del humano:** «haz el push y el crea el pr». Pide y confirma las dos
  acciones en un mismo mensaje, en respuesta a la propuesta de push en la que el
  leader avisó que preguntaría por el PR aparte; no se repite la pregunta.
