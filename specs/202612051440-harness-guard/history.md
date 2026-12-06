# Historia — harness_guard

> Bitácora de la feature `harness_guard`. La sección **Sesión actual** refleja el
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

### 2026-12-05 — harness_guard (bootstrap)
- **Agente:** Claude Opus 5.5, a pedido de Ema, por fuera del flujo (el bloqueo todavía no existía).
- **Decisión de Ema:** dogfooding del harness + bloqueo en 3 capas; solo el leader commitea y no hace push sin pedido o confirmación humana.
- **Cambios:** ver `design.md`. Código y features de notes-cli movidos a `examples/notes-cli/`.
- **Verificación:** `./init.sh` verde, 32 tests del harness. Trazabilidad en `process_implementer.md`.
- **Estado:** `in_progress`, pendiente de review dentro del harness.

### 2026-12-05 — harness_guard (cierre)
- **Agente:** implementer, tras review APPROVED (`process_reviewer.md`).
- **Cambios:** `feature.json` pasa a `done`; sin cambios de código.
- **Observación no bloqueante del reviewer:** no hay archivo de test dedicado para `scripts/harness_common.py`; hoy lo cubren indirectamente `test_guard` y `test_harness_gate`. Valorar un test propio en una feature futura.
- **Nota de entorno (Windows):** `init.sh` exige `python3`, pero allí solo existe `python` (3.13 en `/c/Python313`; `python3` es el alias de la Store). Para correr `init.sh` sin tocar el sistema: shim `python3` -> `python` en una carpeta temporal antepuesta al PATH en formato unix (`PATH="/c/.../shim:$PATH"`). Ema no lo quiere permanente: podrían pasar a Node, lo que implicaría reescribir `init.sh` y los scripts del harness por el flujo SDD.
- **Estado:** `done`.

### 2026-12-06 — Renombrado de la feature
- **Agente:** implementer (feature `specs/202612052042-fix-issue-import-acceptance/`).
- **Cambios:** carpeta y `name` pasan de `harness_guard` a `202612051440-harness-guard`. Prefijo: fecha del commit 40b3cb9 (202612051440). El resto de referencias históricas no se modifica.
