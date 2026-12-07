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

### 2026-12-05 — Scripts del harness migrados de Python a Node.js
- **Agente:** implementer (feature `specs/migrar-los-scripts-del-harness-de-python-a-node-js/`, issue #3).
- **Cambios:** `guard.py`, `harness_gate.py`, `harness_common.py`, `issue_import.py` y la lógica de `init.sh` pasan a `.mjs` (Node >= 20, solo `node:*`). El hook cubre también `PowerShell` y bloquea si falta Node. `init.sh` y `githooks/pre-commit` son envoltorios; tests portados a `node:test`; CI con `setup-node`.
- **Resultado:** sin scripts Python en el harness (`examples/notes-cli/` sigue en Python). `./init.sh` verde.

### 2026-12-06 — v5 a v8 de la migración a Node.js (misma feature)
- **Agente:** implementer (feature `specs/migrar-los-scripts-del-harness-de-python-a-node-js/`, issue #3), por decisión del humano.
- **v5:** se retiran los tests del harness (se elimina `tests/`; el harness se verifica con `./init.sh`, un checklist reproducible por `R<n>` y el humo del hook). `init` valida los 25 archivos del harness y no ejecuta tests del harness.
- **v6:** se elimina `examples/`; `harness.json` gana `dev_dirs` (`frontend/`, `backend/`) y `protected_paths` pasa a no incluir `tests/` ni `examples/` y a incluir `frontend/` y `backend/`; `init` lee `dev_dirs` y no lanza procesos de Python.
- **v7:** `init` exige `dev_dirs` ⊆ `protected_paths`; `reviewer.md` y `leader.md` con la regla de evidencia por ámbito; `leader.md` pregunta «¿harness o sistema?» y anota las decisiones del humano.
- **v8:** acciones que el guard bloquea al implementer: las ejecuta el humano con un script de `progress/human_actions/`. En esta ronda no hubo ninguna acción bloqueada.
- **Guard:** regla estructural de texto inerte (un literal solo es inerte si todo el comando lo es) y análisis con el algoritmo de `guard.py` (f103d8b) unido al actual; comparación diferencial puntual sin regresiones fuera de R96.
- **Resultado:** `./init.sh` verde.

### 2026-12-06 — Renombrado de carpetas de features (fix-issue-import-acceptance)
- **Agente:** implementer.
- **Cambios:** tabla nombre anterior → nombre nuevo:

  | Anterior | Nuevo |
  |---|---|
  | `harness_guard` | `202612051440-harness-guard` |
  | `github-issue-import` | `202612051515-github-issue-import` |
  | `migrar-los-scripts-del-harness-de-python-a-node-js` | `3-migrar-los-scripts-del-harness-de-python-a-node-js` |

  Las menciones anteriores en este archivo conservan los nombres antiguos a propósito.

### 2026-12-06 — Retirada del campo `sdd`
- **Agente:** implementer (feature `specs/5-normalizar-el-esquema-de-feature-json/`, issue #5).
- **Cambios:** se quitó el campo `sdd` del `feature.json` de estas features, sin cambiar nada más en ellas:
  - `202612051440-harness-guard`
  - `202612051515-github-issue-import`
  - `202612052042-fix-issue-import-acceptance`
  - `3-migrar-los-scripts-del-harness-de-python-a-node-js`
  - `4-agente-merger-para-resolver-conflictos-de-merge`
  - `5-normalizar-el-esquema-de-feature-json`

  Toda feature pasa por SDD e `init` rechaza cualquier campo no vigente. Análisis y decisión en `specs/5-normalizar-el-esquema-de-feature-json/design.md`.
