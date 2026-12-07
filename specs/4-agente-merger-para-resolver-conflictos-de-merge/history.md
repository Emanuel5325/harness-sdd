# Historia — 4-agente-merger-para-resolver-conflictos-de-merge

> Bitácora de la feature `4-agente-merger-para-resolver-conflictos-de-merge`. La sección **Sesión actual** refleja el
> trabajo en curso y se vacía (vuelve a esta plantilla) al cerrar la sesión.
> La sección **Bitácora** es append-only: solo se añaden entradas al final.

## Sesión actual

- **Agente:**
- **Inicio:**

### Plan

### Notas

### Próximo paso

## Bitácora

### 2026-12-06 — 4-agente-merger-para-resolver-conflictos-de-merge (importada del issue #4)
- **Agente:** leader (import-issue).
- **Cambios:** alta de la feature en `pending` importada del issue #4.
- **Próximo:** el leader lanza el `spec_author`.

### 2026-12-06 — 4-agente-merger-para-resolver-conflictos-de-merge (spec)
- **Agente:** spec_author.
- **Cambios:** `requirements.md` (R1-R58, EARS), `design.md` (flujo, firmas, alternativas A1-A11, decisiones abiertas D1-D5, verificación §8) y `tasks.md` (T1-T16). Status `pending` → `spec_ready`. Informe en [process_spec_author.md](process_spec_author.md).
- **Próximo:** el humano revisa el spec (en particular D1-D5 de `design.md` §7) y aprueba o pide cambios.

### 2026-12-06 — 4-agente-merger-para-resolver-conflictos-de-merge (spec, revisión 2)
- **Agente:** spec_author.
- **Cambios:** incorporadas las decisiones D1-D5 del humano; `design.md` §7 pasa a «Decisiones del humano (resueltas)». `requirements.md`: cambian R3, R5, R8, R10, R11, R13-R18, R20, R28-R30, R33, R36, R41, R42, R44, R45, R48-R50, R54-R56; R43 retirado; nuevos R59-R77 (merge sin conflictos y siempre revisado, `--no-ff --no-commit`, lista de comandos permitidos al merger, resolve-undo, citas de documentación, revisión de specs/docs si el merge afecta al harness, `pre-merge-commit`, regla de merge en la CI, modo `100755` de los hooks). `design.md`: flujo, firmas, §4, §5, alternativas A12-A17 (A8 revertida) y verificación (G15-G22, M11-M14). `tasks.md`: T1-T18. Status sigue en `spec_ready`. Detalle en [process_spec_author.md](process_spec_author.md).
- **Contradicciones o dudas:** ninguna contradicción que impida implementar. Dudas para confirmar (el spec adopta una opción en cada una): Q1 definición operativa de «harness» (fuera de `dev_dirs`, `specs/` y `progress/`); Q2 regla del harness que deja de cumplirse ⇒ `ESCALATE` y aborto; Q3 sin conflictos, `./init.sh` rojo o `CHANGES_REQUESTED` ⇒ aborto; Q4 `pre-merge-commit` y CI rechazan merges sin revisar, también del humano y del botón «Update branch» de GitHub (salvo bypass), y un fast-forward fuera de `/sync-main` no se puede detener; Q5 hueco aceptado de `./init.sh` con `scripts/init.mjs`/`scripts/issue_import.mjs` en conflicto.
- **Próximo:** el humano revisa la revisión 2 y aprueba o pide cambios.

### 2026-12-06 — 4-agente-merger-para-resolver-conflictos-de-merge (spec, revisión 3)
- **Agente:** spec_author.
- **Cambios:** incorporadas las respuestas Q1-Q5 del humano (spec aprobado con estos cambios). `requirements.md`: glosario (harness según Q1, «el merger no puede actuar», «corrección del implementer»), cobertura C5/C6 (C6 reformulado por Q3: dos fallos de `./init.sh` ⇒ consulta sin abortar); cambian R2, R14, R28-R31, R33, R40, R41, R49-R51, R53, R55, R56, R60, R65, R66, R70, R71; nuevos R78-R84 (`out_of_scope` del merger, implementer en modo merge con `process_implementer_merge.md`, veredicto `NEEDS_HUMAN` sin aborto, `init.sh`/`scripts/init.mjs`/`scripts/issue_import.mjs` en `ENFORCEMENT_PATHS`). `design.md`: flujo, §2, §3, §4 (hueco cerrado) y §4.1 (guard y pre-commit verificados para el implementer durante un merge), §5.1-§5.5, A18-A24, §7 (Q1-Q5), G23-G24, M15-M16. `tasks.md`: T1-T19. Status sigue en `spec_ready`. Detalle en [process_spec_author.md](process_spec_author.md).
- **Contradicciones:** ninguna que impida implementar.
- **Próximo:** el leader pasa la feature a `in_progress` y lanza al implementer.

### 2026-12-06 — 4-agente-merger-para-resolver-conflictos-de-merge (spec, revisión 4)
- **Agente:** spec_author.
- **Cambios:** ajuste mínimo a partir del `CHANGES_REQUESTED` de [process_reviewer.md](process_reviewer.md) (ronda 1). `requirements.md`: nota de «Metacaracteres», R61 y R63 recogen el bloqueo de `{` salvo `@{`/`^{` (`MERGER_BRACE`, código sin cambios); glosario «Informe del merge en curso» (`git status --porcelain`) y cambios en R28, R29, R33, R41 y R49; R14 y cobertura C6; nuevo R85 (si el hook bloquea el `git merge --abort`, lo ejecuta el humano en su terminal). `design.md`: §1, §2 (incluido `docs/conventions.md`), §3, §5.3, §5.4, nueva §5.6, A25-A28, §8.1 (G15, G18, G19), §8.3. `tasks.md`: T20-T22 sin marcar. Status sigue en `in_progress`. Detalle en [process_spec_author.md](process_spec_author.md).
- **Dudas:** inclusión de R41; mención opcional de las llaves en `merger.md` (no incluida).
- **Próximo:** el humano aprueba la revisión 4; después el implementer hace T20-T22.

### 2026-12-06 — 4-agente-merger-para-resolver-conflictos-de-merge (implementación y cierre)
- **Agente:** implementer (coordinado por el leader).
- **Cambios:** T1-T22 hechas: agente `merger`, skill `/sync-main`, modo merge de `leader`, `reviewer` e `implementer`, guard y chequeos de git para el merge (incluido `githooks/pre-merge-commit`) y documentación. Detalle en [process_implementer.md](process_implementer.md).
- **Decisiones del humano:** D1 comprobaciones reproducibles y, en un merge que toca el harness, revisar los documentos donde se modificó; D2 conforme; D3 `<name>` es el del `feature.json`; D4 resolución basada en la documentación, máximo tres vueltas merger/reviewer; D5 solo los comandos necesarios para el merger; Q1 harness es todo lo que está fuera de `backend/` y `frontend/`, más sus futuras `docs/`; Q2 consultar sin abortar; Q3 si el merger no puede actuar y `./init.sh` falla, `implementer`; Q4 sin objeciones; Q5 `scripts/init.mjs` y `scripts/issue_import.mjs` en enforcement; tests rojos 2 veces seguidas, consultar sin abortar; un cambio solo en `specs/` o `progress/` no dispara la revisión extra; revisión 4 aprobada (incluido R41 y el límite de `design.md` §5.6).
- **Revisión:** ronda 1 `CHANGES_REQUESTED`, ronda 2 `APPROVED` ([process_reviewer.md](process_reviewer.md)). `./init.sh` verde. Status `in_progress` → `done`.
- **Próximo:** el humano borra `process_merger.md` (resto de la prueba T15) antes del commit de cierre; el leader commitea sin `git reset` (los modos `100755` de `githooks/` están en el índice). Recomendación fuera de esta feature: anclar la expresión `APPROVED` de `scripts/harness_gate.mjs`.
