# Historia — 202612052042-fix-issue-import-acceptance

> Bitácora de la feature `202612052042-fix-issue-import-acceptance`. La sección **Sesión actual** refleja el
> trabajo en curso y se vacía (vuelve a esta plantilla) al cerrar la sesión.
> La sección **Bitácora** es append-only: solo se añaden entradas al final.

## Sesión actual

- **Agente:**
- **Inicio:**

### Plan

### Notas

### Próximo paso

## Bitácora

### 2026-12-06 — 202612052042-fix-issue-import-acceptance (alta manual)
- **Agente:** leader.
- **Cambios:** alta manual de la feature en `pending`, creada por el humano a partir del problema detectado al importar el issue #3 (`acceptance` quedó con el título en lugar de los 7 criterios). El leader añadió este `history.md`; la carpeta y el `name` quedaron como `202612052042-fix-issue-import-acceptance` por decisión del humano.
- **Pendiente antes del spec:** el `spec_author` debe actualizar las referencias a `scripts/issue_import.py` (ahora `scripts/issue_import.mjs`) y reformular los criterios que exigen tests, porque el desarrollo del harness ya no lleva tests (feature `migrar-los-scripts-del-harness-de-python-a-node-js`).
- **Próximo:** el leader lanza el `spec_author`.

### 2026-12-06 — 202612052042-fix-issue-import-acceptance (spec)
- **Agente:** spec_author.
- **Cambios:** `requirements.md` (R1-R39, EARS; tabla de cobertura C1-C12), `design.md` (algoritmo de extracción por sección de criterios, validación de nombres `<prefijo>-<slug>` en `init`, renombrado de `harness_guard`, `github-issue-import` y `migrar-los-...` mediante un script de acción humana con una operación `move` nueva, plan de dos commits por el gate, riesgos, 14 preguntas abiertas Q1-Q14) y `tasks.md` (T1-T12). Referencias a `scripts/issue_import.py` actualizadas a `scripts/issue_import.mjs`; los criterios C8 y C9 (tests) reformulados como comprobaciones reproducibles (R16, R17) porque el harness no lleva tests. Status → `spec_ready`. Informe en `process_spec_author.md`.
- **Próximo:** aprobación humana del spec y respuesta a las preguntas abiertas de `design.md` §10.

### 2026-12-06 — 202612052042-fix-issue-import-acceptance (implementación y cierre)
- **Agente:** implementer (cierre tras aprobación del reviewer).
- **Cambios:** T1-T12 hechas. Extracción de `acceptance` por sección de criterios con todas las variantes de checkbox y error claro sin criterios (sin fallback al título); validación de nombres `<prefijo>-<slug>` en `init`; renombradas `harness_guard` -> `202612051440-harness-guard`, `github-issue-import` -> `202612051515-github-issue-import` y `migrar-los-...` -> `3-migrar-los-...` (T8 por acción humana, nota de R19 añadida); docs actualizadas. `./init.sh` verde. Detalle en `process_implementer.md`.
- **Acciones humanas:** borrado `progress/human_actions/202612052042-fix-issue-import-acceptance/T8.mjs` (hash `bfa5b74fe88cd13a9aa3d7b30eb2a55da351bbb7`, task T8, ejecutado por el humano con `--apply` el 2026-12-06).
- **Estado:** `done`. El leader hace los dos commits del plan de `process_implementer.md`.
