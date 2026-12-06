# Historia — github-issue-import

> Bitácora de la feature `github-issue-import`. La sección **Sesión actual** refleja el
> trabajo en curso y se vacía (vuelve a esta plantilla) al cerrar la sesión.
> La sección **Bitácora** es append-only: solo se añaden entradas al final.

## Sesión actual

- **Agente:** (ninguno)
- **Inicio:** -

### Plan

-

### Notas

-

### Próximo paso

-

## Bitácora

### 2026-12-05 — github-issue-import (alta)
- **Agente:** Claude Opus 5.5, a pedido de Ema.
- **Cambios:** alta de la feature en `pending` (solo `feature.json` e `history.md`).
- **Próximo:** el leader lanza el `spec_author`.

### 2026-12-05 — github-issue-import (implementación y cierre)
- **Agente:** implementer; revisado y aprobado por reviewer.
- **Cambios:** `scripts/issue_import.py`, `tests/test_issue_import.py`, `.claude/commands/import-issue.md`; `init.sh` valida `issue` como entero; `docs/specs.md` documenta el campo `issue`; `.claude/agents/leader.md` con la sección de importación y la regla `Closes #<issue>`. T1..T18 completas, R1..R20 cubiertos.
- **Verificación:** `./init.sh` verde.
- **Estado:** `done`.
- **Próximo:** el leader commitea incluyendo `Closes #<issue>` si corresponde.

### 2026-12-06 — Renombrado de la feature
- **Agente:** implementer (feature `specs/202612052042-fix-issue-import-acceptance/`).
- **Cambios:** carpeta y `name` pasan de `github-issue-import` a `202612051515-github-issue-import`. Prefijo: fecha del commit 4274add (202612051515). El resto de referencias históricas no se modifica.
