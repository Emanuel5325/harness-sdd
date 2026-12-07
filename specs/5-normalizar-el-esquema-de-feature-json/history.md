# Historia — 5-normalizar-el-esquema-de-feature-json

> Bitácora de la feature `5-normalizar-el-esquema-de-feature-json`. La sección **Sesión actual** refleja el
> trabajo en curso y se vacía (vuelve a esta plantilla) al cerrar la sesión.
> La sección **Bitácora** es append-only: solo se añaden entradas al final.

## Sesión actual

- **Agente:**
- **Inicio:**

### Plan

### Notas

### Próximo paso

## Bitácora

### 2026-12-06 — 5-normalizar-el-esquema-de-feature-json (importada del issue #5)
- **Agente:** leader (import-issue).
- **Cambios:** alta de la feature en `pending` importada del issue #5.
- **Próximo:** el leader lanza el `spec_author`.

### 2026-12-06 — 5-normalizar-el-esquema-de-feature-json (spec)
- **Agente:** spec_author.
- **Cambios:** `requirements.md` (R1-R27 en EARS, con tabla de cobertura C1-C5), `design.md` y `tasks.md` (T1-T10). `design.md` incluye: el estado real del repo frente al issue (validación de `name` ya hecha en `0a3326c`, carpetas renombradas en `7d4dce5`, `examples/` eliminado en `dc931b4`), el análisis del flag `sdd`, los permisos, el gate y la CI para tocar las carpetas de otras features, un plan de dos commits, la verificación reproducible V0-V18 y 4 decisiones abiertas (D1-D4). Ámbito harness: el criterio C5 (tests) se traduce en comprobaciones reproducibles (D2). Status → `spec_ready`. Informe en `process_spec_author.md`.
- **Próximo:** aprobación humana del spec y respuesta a D1-D4 (`design.md` §11).

### 2026-12-06 — 5-normalizar-el-esquema-de-feature-json (implementación y cierre)
- **Agente:** leader; implementer; reviewer.
- **Cambios:** el humano aprobó el spec con las opciones recomendadas de D1-D4 (rama `5-normalizar-feature-json`, creada desde `4-merger-agent`, PR #15). T1-T10 completas: retirado el campo `sdd` de `init.mjs`, `issue_import.mjs`, los 6 `feature.json`, docs y agentes; `init.sh` falla con un campo no vigente; entrada en `progress/history/_bootstrap.md`. Reviewer: `APPROVED` ([process_reviewer.md](process_reviewer.md)); no repitió completo V18 (humo del hook, no cubre ningún `R<n>`). `./init.sh` verde. Status → `done`. Sin scripts de acción humana. Detalle en [process_implementer.md](process_implementer.md).
- **Próximo:** el leader hace los dos commits de `process_implementer.md` (el primero con `Closes #5`) y los sube juntos solo si el humano lo pide o lo confirma.

### 2026-12-07 — 5-normalizar-el-esquema-de-feature-json (merge de origin/main)
- **origin/main:** b5c6283
- **Archivos en conflicto:** ninguno
- **Informes:** [process_reviewer_merge.md](process_reviewer_merge.md)
- **Notas:** ronda 1 `NEEDS_HUMAN`; el humano confirmó que R10-R12 de esta feature sustituyen a `202612051515-github-issue-import` R2 y a `3-migrar-los-scripts-del-harness-de-python-a-node-js` R26 y R39. Ronda 2 `APPROVED`.
