# Historia — bootstrap del harness

> Entradas que no pertenecen a ninguna feature (arranque, cambios del propio harness).
> Append-only.

### 2026-04-20 — Bootstrap del proyecto
- **Agente:** humano (Martín)
- **Cambios:** estructura inicial del arnés (AGENTS.md, init.sh, feature_list.json, docs/).
- **Resultado:** entorno listo. `./init.sh` verde.

### 2026-12-05 — Estado por feature para evitar conflictos de merge
- **Agente:** Claude Opus 5.5, a pedido de Ema.
- **Cambios:** se eliminó `feature_list.json`; cada feature tiene ahora `specs/<name>/feature.json` (sin id numérico, con `order`) e `history.md` (Sesión actual + Bitácora), que reemplazan a `progress/current.md` y `progress/history.md`. Los informes de agentes pasan a `specs/<name>/process_<agente>.md`; las exploraciones sueltas a `progress/explore/`. Las reglas fijas se documentan en `docs/specs.md`. `init.sh` valida la nueva estructura e imprime la tabla de features.
- **Resultado:** 11 features migradas, `./init.sh` verde (27 tests).

### 2026-12-05 — Dogfooding y bloqueo del vibe coding
- **Agente:** Claude Opus 5.5, a pedido de Ema.
- **Cambios:** el repo pasa a ser el harness y se desarrolla con su propio flujo; notes-cli se mueve a `examples/notes-cli/`. Se añade el bloqueo en 3 capas (feature `specs/harness_guard/`).
- **Excepción:** este cambio se hizo por fuera del flujo porque crea el propio bloqueo. El pre-commit lo acepta porque incluye `specs/harness_guard/` en `in_progress`; para cerrarla falta el review del `reviewer` dentro del harness.
