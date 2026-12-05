# Implementación — harness_guard

> Bootstrap: esta feature se implementó **por fuera del flujo** (Claude, a
> pedido de Ema, editando el repo directamente) porque es la que crea el
> bloqueo. Queda en `in_progress` hasta que el `reviewer` la apruebe dentro
> del harness.

## Resumen de cambios

Ver `design.md` (tabla de archivos). Todas las tasks T1–T11 de `tasks.md`
están marcadas `[x]`.

## Trazabilidad

- R1 → `test_leader_cannot_edit_protected_file`, `test_main_session_without_agent_cannot_write_protected_file`, `test_reviewer_cannot_edit_protected_file`
- R2 → `test_implementer_can_edit_protected_file`, `test_implementer_can_write_protected_path_with_bash`
- R3 → `test_redirect_to_protected_path_is_blocked`, `test_sed_in_place_on_protected_path_is_blocked`, `test_rm_after_and_is_blocked`, `test_inline_python_touching_protected_path_is_blocked`, `test_git_restore_protected_path_is_blocked`
- R4 → `test_read_only_commands_are_allowed`, `test_leader_can_edit_feature_files`, `test_path_outside_repo_is_not_protected`, `test_prefix_does_not_match_similar_names`
- R5 → `test_subagent_cannot_commit`, `test_leader_can_commit`
- R6 → `test_subagent_cannot_push`
- R7 → `test_git_push_requires_human_confirmation`, `test_leader_push_is_left_to_permission_prompt`, `test_main_session_runs_as_leader`, `test_guard_hook_covers_file_tools_and_bash`
- R8 → `test_bypass_allows_and_logs`
- R9 → `test_unprotected_changes_pass`, `test_protected_change_without_feature_fails`, `test_protected_change_with_in_progress_feature_passes`, `test_protected_change_with_pending_feature_fails`, `test_two_features_in_one_commit_fail`, `test_bypass_passes`
- R10 → `test_done_feature_with_approved_review_passes`, `test_done_feature_without_review_fails`, `test_changes_requested_fails`
- R11 → `test_bypass_trailer_passes`

## Verificación

`./init.sh` verde: 32 tests del harness + tests de `examples/notes-cli`.

## Cierre

Tras el review APPROVED: `feature.json` en `done` y resumen de la sesión movido a la Bitácora de `history.md` (Sesión actual vuelve a la plantilla). `./init.sh` ejecutado de nuevo con el shim de python3 (ver resultado en el reporte del leader).
