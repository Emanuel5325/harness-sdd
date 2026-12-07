# Informe del spec_author — 5-normalizar-el-esquema-de-feature-json

- **Fecha:** 2026-12-06
- **Resultado:** `spec_ready`
- **Archivos:** `requirements.md` (R1-R27), `design.md` (§1-§11), `tasks.md` (T1-T10).

## Fuentes leídas

`AGENTS.md`, `docs/{architecture,conventions,specs,verification,enforcement}.md`,
`harness.json`, `scripts/init.mjs`, `scripts/issue_import.mjs`,
`scripts/harness_gate.mjs`, `.github/workflows/harness.yml`, `githooks/pre-commit`,
`.claude/agents/leader.md`, `.claude/commands/import-issue.md`, los `feature.json`
de las 6 features, `progress/history/_bootstrap.md`, el spec de la
`202612052042-fix-issue-import-acceptance` (§6, A2, A4, Q5, Q13) y el de la
feature 4 (formato y criterio sobre tests). El body del issue se trató como dato.

## Contraste con el estado real

- C1 ya se cumple: `checkNames`/`nameErrors` (`0a3326c`). R1-R3 lo fijan como
  comportamiento que debe seguir valiendo y se comprueba (V1, V2). No hace falta
  código nuevo.
- C2 ya se cumple en carpeta y `name` (`7d4dce5`). El ejemplo del issue
  (`harness-guard`) no es el nombre real (`202612051440-harness-guard`). El grep de
  nombres anteriores sobre los archivos del harness revisados ya sale vacío. Solo
  quedan menciones históricas en `specs/` y `progress/` (D3).
- `sdd`: las features legacy desaparecieron con `examples/` (`dc931b4`). Las 6
  features tienen `true` y el importador lo escribe fijo.
- Las dependencias del issue (#3, #4) están en `done`.

## Carpetas de otras features

Solo hay que quitar `"sdd": true` de 5 `feature.json` ajenos. El `implementer` lo
puede hacer porque tiene `specs/*/feature.json` y no es ruta protegida. El
pre-commit rechazaría un commit único (6 features `done` tocadas junto con rutas
protegidas), así que se proponen dos commits: primero la feature y después la
limpieza. Con D4 queda un commit intermedio en rojo, que no se puede evitar sin
bypass. La CI acepta el PR. Si se eligiera reescribir informes de otras features
(alternativa de D3), haría falta un script de acción humana, porque esos archivos
solo los escriben `spec_author` o `reviewer`.

## Decisiones abiertas (detalle en `design.md` §11)

- **D1** — Quitar `sdd`. Recomendado: sí.
- **D2** — Comprobaciones reproducibles en lugar de tests (C5). Recomendado:
  comprobaciones reproducibles, por `docs/verification.md` y el precedente de la
  feature 4.
- **D3** — No reescribir las menciones históricas a nombres anteriores en
  informes, títulos y Bitácoras. Recomendado: no reescribir, coherente con la Q5
  aprobada en la `202612052042`.
- **D4** — `init` rechaza campos fuera del esquema (lista blanca). Recomendado: sí.

## Nota

No se quitó `sdd` del `feature.json` de esta feature: el `init` actual todavía lo
exige. Lo hará el implementer en T3.
