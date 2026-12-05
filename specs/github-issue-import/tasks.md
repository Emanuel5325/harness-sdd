# Tasks — github-issue-import

- [ ] T1 — Crear `scripts/issue_import.py` con `IssueImportError`, `slugify` y subcomando `slug`. Cubre: R5, R6.
- [ ] T2 — Añadir `fetch_issue` (gh sin shell, `int(id)`, comprobación de `origin`) y mapeo de errores. Cubre: R1, R10, R11, R12.
- [ ] T3 — Añadir `extract_acceptance`. Cubre: R13, R14, R15.
- [ ] T4 — Añadir `find_duplicate` y `create_feature` (feature.json, history.md, entrada de Bitácora, colisión, `--name`). Cubre: R2, R3, R4, R7, R8, R9, R15.
- [ ] T5 — Añadir `check_issues` y subcomando `check-issues`. Cubre: R17, R18.
- [ ] T6 — Integrar `check-issues` en el paso 3 de `init.sh`. Cubre: R17, R18.
- [ ] T7 — Documentar el campo `issue` en `docs/specs.md`. Cubre: R16.
- [ ] T8 — Crear `.claude/commands/import-issue.md` y sección "Importar issues" + regla «Closes #<issue>» en `.claude/agents/leader.md`. Cubre: R1, R7, R8, R15, R19.
- [ ] T9 — Test `test_slug_only_valid_chars` y `test_slug_accents_and_symbols` en `tests/test_issue_import.py`. Cubre: R5, R20.
- [ ] T10 — Test `test_slug_empty_fails`. Cubre: R6, R20.
- [ ] T11 — Tests `test_import_creates_feature_json` y `test_import_creates_history_with_issue_entry` con un `gh` falso en `PATH` dentro de un temp dir. Cubre: R1, R2, R3, R4.
- [ ] T12 — Tests `test_name_collision_fails_untouched` y `test_name_override`. Cubre: R7, R8.
- [ ] T13 — Test `test_duplicate_issue_reports_feature`. Cubre: R9, R20.
- [ ] T14 — Tests `test_issue_not_found`, `test_gh_not_authenticated`, `test_no_origin_remote`, cada uno verificando que no se crea nada. Cubre: R10, R11, R12.
- [ ] T15 — Tests `test_acceptance_from_checklist`, `test_acceptance_fallback_title` y `test_body_not_executed` (body con `$(...)` y backticks queda literal). Cubre: R13, R14, R15.
- [ ] T16 — Tests `test_check_issues_valid`, `test_check_issues_rejects_string_bool_zero_negative`. Cubre: R17, R18, R20.
- [ ] T17 — Test `test_specs_md_documents_issue_field` y `test_leader_requires_closes`. Cubre: R16, R19.
- [ ] T18 — Ejecutar `./init.sh` y confirmar todo verde. Cubre: R17, R18, R20.
