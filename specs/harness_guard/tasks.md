# Tasks — harness_guard

- [x] T1 — Crear `harness.json` y `scripts/harness_common.py`. Cubre: R1, R3, R4.
- [x] T2 — Implementar `.claude/hooks/guard.py` (herramientas de archivo). Cubre: R1, R2, R4.
- [x] T3 — Añadir análisis de `Bash` en `guard.py`. Cubre: R3, R4.
- [x] T4 — Restringir `git commit` / `git push` a la sesión principal en `guard.py`. Cubre: R5, R6.
- [x] T5 — Registrar el bypass en `progress/bypass/<session_id>.md`. Cubre: R8.
- [x] T6 — Configurar `.claude/settings.json` (agent leader, hook, `ask` para push). Cubre: R7.
- [x] T7 — Implementar `scripts/harness_gate.py --staged` y `githooks/pre-commit`. Cubre: R9.
- [x] T8 — Implementar `harness_gate.py --range` con trailer de bypass y workflow de CI. Cubre: R10, R11.
- [x] T9 — Tests: `tests/test_guard.py`, `tests/test_harness_gate.py`, `tests/test_settings.py`. Cubre: R1–R11.
- [x] T10 — `init.sh`: validar archivos nuevos e instalar `core.hooksPath`. Cubre: R9.
- [x] T11 — Documentación (`docs/enforcement.md`, agentes, `CLAUDE.md`, `AGENTS.md`, `CHECKPOINTS.md`, README) y mover notes-cli a `examples/`. Cubre: R1–R11.
