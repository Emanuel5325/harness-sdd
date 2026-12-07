# Historia — 5-normalizar-el-esquema-de-feature-json

> Bitácora de la feature `5-normalizar-el-esquema-de-feature-json`. La sección **Sesión actual** refleja el
> trabajo en curso y se vacía (vuelve a esta plantilla) al cerrar la sesión.
> La sección **Bitácora** es append-only: solo se añaden entradas al final.

## Sesión actual

- **Agente:** leader
- **Inicio:** 2026-12-06

### Plan

Implementar el spec aprobado; cierre en dos commits (`design.md`).

### Notas

El humano aprobó el spec con las opciones recomendadas de D1-D4. Rama
`5-normalizar-feature-json`, creada desde `4-merger-agent` (PR #15).
`spec_ready` → `in_progress`.

### Próximo paso

`implementer`, y después `reviewer`.

## Bitácora

### 2026-12-06 — 5-normalizar-el-esquema-de-feature-json (importada del issue #5)
- **Agente:** leader (import-issue).
- **Cambios:** alta de la feature en `pending` importada del issue #5.
- **Próximo:** el leader lanza el `spec_author`.

### 2026-12-06 — 5-normalizar-el-esquema-de-feature-json (spec)
- **Agente:** spec_author.
- **Cambios:** `requirements.md` (R1-R27 en EARS, con tabla de cobertura C1-C5), `design.md` y `tasks.md` (T1-T10). `design.md` incluye: el estado real del repo frente al issue (validación de `name` ya hecha en `0a3326c`, carpetas renombradas en `7d4dce5`, `examples/` eliminado en `dc931b4`), el análisis del flag `sdd`, los permisos, el gate y la CI para tocar las carpetas de otras features, un plan de dos commits, la verificación reproducible V0-V18 y 4 decisiones abiertas (D1-D4). Ámbito harness: el criterio C5 (tests) se traduce en comprobaciones reproducibles (D2). Status → `spec_ready`. Informe en `process_spec_author.md`.
- **Próximo:** aprobación humana del spec y respuesta a D1-D4 (`design.md` §11).
