# Tasks — 202612052042-fix-issue-import-acceptance

> Ámbito harness: **sin tests**. Cada task se cierra con su comprobación
> reproducible de `design.md` §9, anotada en `process_implementer.md`
> (comando, esperado, obtenido). No tocar `.claude/hooks/guard.mjs`,
> `scripts/harness_common.mjs`, `harness.json` ni `.claude/settings.json`.

- [x] T1 — `scripts/issue_import.mjs`: añadir `CHECKBOX_RE`, `ATX_RE`, `BOLD_RE`, `headingOf` e `isCriteriaHeading` (normalización NFKD sin marcas, minúsculas, espacios colapsados). Cubre: R1, R2, R3, R5.
- [x] T2 — `scripts/issue_import.mjs`: reescribir `extractAcceptance(body)` con el algoritmo de `design.md` §3 (split CRLF/LF, primera sección de criterios, fin por nivel, ítems recortados, vacíos descartados, orden del body, sin título); eliminar `CHECKLIST_RE` y el parámetro `title`. Cubre: R4, R5, R6, R7, R8, R9, R10, R11, R15.
- [x] T3 — `scripts/issue_import.mjs`: en `createFeature`, calcular `acceptance` antes de escribir y lanzar `IssueImportError` con `#<n>` y `NO_CRITERIA_MSG` si está vacío; orden de validaciones de `design.md` §3; comprobar que `run`/`spawnSync` solo reciben literales y el id. Cubre: R12, R13, R14.
- [x] T4 — `scripts/issue_import.mjs`: `SLUG_RE`, `featureName`, nombre `<n>-<slug>` en `createFeature` (tercer parámetro = slug), `--name <slug>` validado en `main` y mensaje de uso actualizado. Cubre: R24, R25.
- [x] T5 — `scripts/issue_import.mjs`: `NAME_RE`, `isValidTimestamp`, `nameErrors`, `checkNames`; `scripts/init.mjs`: cargar `checkNames` con fallback y añadir `errors.push(...checkNames("."))` en la sección 3. Cubre: R20, R21, R22, R23.
- [x] T6 — Documentación: `docs/specs.md` (forma del `name`, ejemplo JSON válido, alta manual con prefijo `yyyyMMddHHmm` local, subsección «Formato del body de un issue importable»); `docs/conventions.md` (fila «Features»); `.claude/agents/leader.md` y `.claude/commands/import-issue.md` (`<n>-<slug>`, `--name <slug>`, alta manual). Cubre: R18, R26, R27, R28.
- [x] T7 — `docs/enforcement.md`: añadir la operación `move` al contrato de los scripts de acción humana (validación de ambas rutas, `[SKIP]` si ya está hecho, fallo si el destino existe o no existe ninguno). Cubre: R38.
- [x] T8 — Recalcular los prefijos con el comando de `design.md` §2 y generar `progress/human_actions/202612052042-fix-issue-import-acceptance/T8.mjs` con `OPERATIONS` = los tres `move` de `design.md` §2 y el `replace` de la nota de R19; anotar hash y operaciones en `process_implementer.md` («Acciones humanas») y en `history.md`; terminar con `human_action -> specs/202612052042-fix-issue-import-acceptance/process_implementer.md`. Cubre: R19, R29, R30, R31, R37. **Pendiente de acción humana: `progress/human_actions/202612052042-fix-issue-import-acceptance/T8.mjs`.**
- [x] T9 — Tras la ejecución del humano: comprobar los renombrados, cambiar `name` en los tres `feature.json` renombrados y añadir al final de la Bitácora de cada `history.md` renombrado la entrada de R34. Cubre: R32, R33, R34.
- [x] T10 — Añadir al final de `progress/history/_bootstrap.md` la entrada con la tabla nombre anterior → nombre nuevo; verificar con `git diff -M` que no cambió ninguna referencia histórica. Cubre: R35, R36.
- [x] T11 — Ejecutar las comprobaciones reproducibles de `design.md` §9 (scripts temporales fuera del repo; incluye el body del issue #3, cada variante, sección con checklists fuera, sin sección, sin checklist, `gh` falso) y el humo del hook; registrar cada una en `process_implementer.md`. Cubre: R16, R17.
- [x] T12 — Ejecutar `./init.sh` en verde; dejar en `process_implementer.md` el plan de dos commits de `design.md` §6 para el leader; borrar `progress/human_actions/202612052042-fix-issue-import-acceptance/` al cerrar. Cubre: R39.
