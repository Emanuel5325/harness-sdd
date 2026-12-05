# Historia — cli_recent

> Bitácora de la feature `cli_recent`. La sección **Sesión actual** refleja el
> trabajo en curso y se vacía (vuelve a esta plantilla) al cerrar la sesión.
> La sección **Bitácora** es append-only: solo se añaden entradas al final.

## Sesión actual

- **Agente:** _—_
- **Inicio:** _—_

### Plan

_—_

### Notas

_—_

### Próximo paso

_—_

## Bitácora

### 2026-05-13 — cli_recent
- **Agente:** Claude Opus 4.7 (leader) → spec_author → implementer → reviewer.
- **Plan:** ejecutar las 8 tasks de `specs/cli_recent/tasks.md`: añadir `cmd_recent` y subparser `recent` en `src/cli.py`, cubrir R1–R7 con tests, validar trazabilidad y `./init.sh`.
- **Cambios:** `src/cli.py` (`cmd_recent` + subparser con `--limit`), `tests/test_cli.py` (5 tests nuevos: orden por defecto, límite custom, archivo vacío, límite 0, límite negativo; helper `_add_with_created_at`).
- **Verificación:** `./init.sh` verde, 27 tests pasan. Reviewer APPROVED (`specs/cli_recent/process_reviewer.md`); trazabilidad en `specs/cli_recent/process_implementer.md`.
- **Cierre:** feature 7 marcada `done`. Próximo: feature 8 (cli_count).
