# Tasks — 6-definir-el-flujo-de-ramas-push-y-pr-del-harness

> Ámbito harness: **sin tests permanentes** (decisión 3 del humano). Cada task se
> cierra con sus comprobaciones reproducibles de `design.md` §11, anotadas en
> `process_implementer.md` (comando o inspección, esperado y obtenido). Los scripts
> de verificación viven en el scratchpad y no se versionan. Las tasks siguen las
> opciones recomendadas D1-D6 (`design.md` §12).

- [x] T1 — `scripts/issue_import.mjs`: cambiar `const NAME_RE` por `export const NAME_RE`, sin más cambios. Cubre: R1, R2.
- [x] T2 — Crear `scripts/branch_flow.mjs` con el comentario inicial, `BranchFlowError`, `branchName`, `main` y los subcomandos `name` (R1, R2) y `--root`, con el manejo de errores de `design.md` §5 (rechazo = código 1, stdout vacío, `[harness]` en stderr; excepciones inesperadas fail-closed). Imports: solo `node:*` y `./issue_import.mjs`. Cubre: R1, R2, R50.
- [x] T3 — `branch_flow.mjs`: `readFeature` y `startsFromMain` (condiciones a, b y c de `design.md` §5). Cubre: R13, R14, R21.
- [x] T4 — `branch_flow.mjs`: `checkBranch` y el subcomando `check` con el algoritmo de `design.md` §5 (acumula motivos y cierra con la línea final). Las cuatro salidas `[OK]` son exactas. Solo lectura: sin `git fetch` y con `git --no-optional-locks status`. Cubre: R11, R12, R13, R14, R15, R16, R17, R18, R19, R20, R21, R22, R23, R24, R25.
- [x] T5 — `branch_flow.mjs`: `prTitle`, `prBody` y los subcomandos `pr-title` y `pr-body` (`design.md` §5). Cubre: R32, R33, R34, R35, R36.
- [x] T6 — `scripts/init.mjs`: añadir `"scripts/branch_flow.mjs"` a `BASE_FILES` después de `scripts/issue_import.mjs`. Cubre: R49.
- [x] T7 — `.claude/settings.json`: añadir a `permissions.ask` `Bash(gh pr create:*)`, `Bash(gh pr create)` y `PowerShell(gh pr create*)`, sin tocar `hooks` ni `allow`. Cubre: R37.
- [x] T8 — `.claude/agents/leader.md`: sección «Ramas, push y PR» (nombre, comenzar o retomar con `git fetch origin` + `check`, acción por resultado, parar ante fallos, nota en `history.md`, commits solo en `<rama>`, `git push -u origin <rama>`, pregunta y confirmación del PR, `gh pr list`, comando exacto de R30, sin otras vías). Paso inicial en los Casos A, B y D. Nota en «Importar issues». Remisión desde «Commits y push». Dos viñetas en «Qué NO haces» (`design.md` §6). Cubre: R6, R7, R8, R9, R10, R26, R27, R28, R29, R30, R31, R38.
- [x] T9 — `docs/enforcement.md`: «Commits y push» pasa a «Commits, push y PR» (rama `<id>_<slug>`, push solo de `<rama>`, PR con confirmación, `gh pr create` en `permissions.ask` para `Bash` y `PowerShell`). Tabla de la capa 2 y viñeta de `permissions.ask` actualizadas. Viñeta en «Limitaciones conocidas» con `gh api`, `curl`, prefijo `VAR=`, otra ruta o alias y la web. Cubre: R39, R40.
- [x] T10 — `AGENTS.md`: §3 (commits en `<rama>` y PR con confirmación) y §4 (rama antes del `spec_author`; push → confirmación → PR tras `done`). Cubre: R41, R42.
- [x] T11 — `CLAUDE.md` («Reglas duras»: rama `<id>_<slug>` y PR con confirmación, con remisión a `leader.md`) y `CHECKPOINTS.md` (C7 con `gh pr create` en `permissions.ask`; C2 con el checkbox de la rama). Cubre: R43, R44, R45.
- [x] T12 — `docs/specs.md` (viñeta «Rama: `<id>_<slug>`» con los dos ejemplos y el `_`, frase de `[a-z0-9-]` sin «archivo y rama», párrafo del `<id>` en lugar de «No hay ids numéricos»), `docs/conventions.md` (fila «Ramas») y `docs/architecture.md` (fila del componente). Cubre: R3, R4, R5, R48.
- [x] T13 — `README.md` (`gh` también para PRs; `branch_flow` en «Estructura») y `.claude/commands/import-issue.md` (el importador no crea la rama; se crea al comenzar el desarrollo, con remisión a `leader.md`). Cubre: R46, R47.
- [x] T14 — Ejecutar V0-V21 y V23-V27 de `design.md` §11 y registrarlas en `process_implementer.md`: una fila por `R<n>`, con casos que pasan y que se rechazan para R1, R2, R11-R25 y R32-R37. Confirmar que no se añadió ningún test (V26). Anotar V22 (smoke manual) como pendiente para el leader y el humano. Cubre: R51, R52.
- [x] T15 — Ejecutar `./init.sh` en verde (V28) y dejar en `process_implementer.md` el plan de commits de `design.md` §7 para el leader (commit de la feature con `Closes #6`; push y PR con el flujo nuevo solo con confirmación del humano). Cubre: R54.
- [x] T16 — (reviewer) Repetir de forma independiente las comprobaciones de T14 y registrarlas en `process_reviewer.md`. La marca `[x]` el implementer al cerrar, tras el `APPROVED`. Cubre: R53.
