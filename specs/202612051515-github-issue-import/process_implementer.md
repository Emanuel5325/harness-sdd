# Informe del implementer — github-issue-import

## Archivos tocados
- Nuevo: `scripts/issue_import.py`, `tests/test_issue_import.py`, `.claude/commands/import-issue.md`
- Modificados: `init.sh` (paso 3 invoca `scripts/issue_import.py check-issues` con `sys.executable`), `docs/specs.md` (campo `issue`), `.claude/agents/leader.md` (sección "Importar issues" y regla `Closes #<issue>`)
- Spec/estado: `specs/github-issue-import/tasks.md` (T1..T18 `[x]`), `history.md` (Sesión actual)

## Trazabilidad
- R1 -> `test_import_creates_feature_json` (gh falso invocado), `test_leader_and_command_cover_import`
- R2 -> `test_import_creates_feature_json`
- R3 -> `test_import_creates_history_with_issue_entry`
- R4 -> `test_import_creates_history_with_issue_entry`
- R5 -> `test_slug_only_valid_chars`, `test_slug_accents_and_symbols`
- R6 -> `test_slug_empty_fails`
- R7 -> `test_name_collision_fails_untouched`, `test_leader_and_command_cover_import`
- R8 -> `test_name_override`
- R9 -> `test_duplicate_issue_reports_feature`
- R10 -> `test_issue_not_found`
- R11 -> `test_gh_not_authenticated`
- R12 -> `test_no_origin_remote`
- R13 -> `test_acceptance_from_checklist`
- R14 -> `test_acceptance_fallback_title`
- R15 -> `test_body_not_executed`, `test_leader_and_command_cover_import`
- R16 -> `test_specs_md_documents_issue_field`
- R17 -> `test_check_issues_valid`, `test_init_sh_uses_check_issues`
- R18 -> `test_check_issues_rejects_string_bool_zero_negative`
- R19 -> `test_leader_requires_closes`
- R20 -> los tests de slug, duplicados y check-issues anteriores

## Resultado
- `python3 -m unittest tests.test_issue_import`: 20 tests OK.
- `./init.sh`: exit 0, 52 tests OK, "Entorno listo".

## Notas
- Los tests usan un `gh` falso (script + wrapper `gh.cmd` en Windows / sh en POSIX) en un PATH temporal; el script resuelve `gh` con `shutil.which`.
- El script fuerza stdout/stderr a UTF-8 (Windows usa cp1252 por defecto).
- Reviewer aprobó. Feature cerrada: `feature.json` en `done`, bitácora actualizada, Sesión actual vaciada. `./init.sh` verde (exit 0, 52 tests).
