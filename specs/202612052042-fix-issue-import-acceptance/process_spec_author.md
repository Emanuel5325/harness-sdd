# Informe del spec_author — 202612052042-fix-issue-import-acceptance

- **Fecha:** 2026-12-06
- **Resultado:** `spec_ready`
- **Archivos:** `requirements.md` (R1-R39), `design.md`, `tasks.md` (T1-T12).

## Fuentes leídas

`AGENTS.md`, `docs/specs.md`, `docs/verification.md`, `docs/conventions.md`,
`docs/architecture.md`, `docs/enforcement.md` (scripts de acción humana),
`harness.json`, `scripts/issue_import.mjs`, `scripts/init.mjs`,
`scripts/harness_gate.mjs`, `.claude/agents/leader.md`,
`.claude/commands/import-issue.md`, `specs/github-issue-import/requirements.md`,
`feature.json` y `history.md` de las cuatro features, `git log` de cada
carpeta y `gh issue list`.

## Ajustes respecto al `feature.json`

- `scripts/issue_import.py` → `scripts/issue_import.mjs`.
- C8 y C9 pedían tests; el harness no lleva tests (`docs/verification.md`).
  Se reformulan como comprobaciones reproducibles registradas por el
  implementer y repetidas por el reviewer (R16, R17; `design.md` §9).
- C11 (nombres) se desarrolla en R20-R38: validación en `init`, nombre del
  importador y renombrado de tres carpetas.

## Hallazgos relevantes para el leader

- Con la expresión propuesta, el `description` de la feature del issue #3 da
  exactamente 7 ítems (comprobado con un script temporal fuera del repo).
- El gate `--staged` rechazaría un commit único (4 features `done`/`in_progress`
  tocadas): hacen falta **dos commits** (`design.md` §6).
- El guard impide al implementer mover carpetas de otras features; el
  contrato de scripts de acción humana no tiene `move`, así que se propone
  añadirlo (R38, Q6).
- `github-issue-import` no tiene campo `issue` (vino del PR #8), así que lleva
  prefijo timestamp.
- El issue #5 («Normalizar el esquema de feature.json») se solapa con C11 (Q13).
- El guard trata `=>` dentro de `node -e "..."` como redirección; las
  comprobaciones deben ir en scripts temporales fuera del repo.

## Preguntas abiertas

Q1-Q14 en `design.md` §10, cada una con una opción propuesta, que es la que
reflejan requirements y tasks.
