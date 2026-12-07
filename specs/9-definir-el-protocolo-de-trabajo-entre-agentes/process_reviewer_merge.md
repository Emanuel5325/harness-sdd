# Review de merge — feature 9-definir-el-protocolo-de-trabajo-entre-agentes

**Veredicto:** APPROVED

Merge en curso, sin commitear, de `origin/main` (`MERGE_HEAD` = `2e33328`, trae la
feature `10-ampliar-init-sh-con-tests-de-front-y-back-y-auditoria-de-vulnerabilidades`)
sobre la rama (`HEAD` = `b1cdc52`). Base común: `b8c09ae`. Archivos en conflicto:
ninguno (git combinó solo). No hay `process_merger.md` ni
`process_implementer_merge.md` en `specs/9-definir-el-protocolo-de-trabajo-entre-agentes/`
(`git status --porcelain` sobre ambas rutas no imprime nada): no hay informes del
merge en curso que revisar.

## Conjunto de cambios del merge

Unión de `git diff --name-only HEAD...MERGE_HEAD` y `git diff --name-only MERGE_HEAD...HEAD`.

| Ruta | Lado (propio / fusionado / ambos) |
|------|-----------------------------------|
| `AGENTS.md` | ambos |
| `README.md` | ambos |
| `docs/architecture.md` | ambos |
| `docs/structure.md` | ambos |
| `docs/verification.md` | ambos |
| `scripts/init.mjs` | ambos |
| `.github/workflows/harness.yml` | fusionado |
| `harness.json` | fusionado |
| `backend/docs/conventions.md` | fusionado |
| `backend/docs/infrastructure.md` (nuevo) | fusionado |
| `frontend/docs/conventions.md` | fusionado |
| `frontend/docs/infrastructure.md` (nuevo) | fusionado |
| `specs/10-…/{design,feature.json,history,process_implementer,process_reviewer,process_spec_author,requirements,tasks}` (8 archivos nuevos) | fusionado |
| `.claude/agents/{implementer,leader,merger,reviewer,spec_author}.md` | propio |
| `.claude/hooks/protocol.mjs`, `.claude/settings.json` | propio |
| `CHECKPOINTS.md`, `docs/enforcement.md`, `docs/protocol.md`, `docs/specs.md` | propio |
| `scripts/harness_common.mjs`, `scripts/harness_gate.mjs`, `scripts/issue_import.mjs` | propio |
| `specs/9-definir-el-protocolo-de-trabajo-entre-agentes/*` (8 archivos) | propio |

## Resoluciones (conjunto de resolución)

Conjunto de resolución = intersección de `git diff --cached --name-only --no-renames`
y `git diff --cached --name-only --no-renames MERGE_HEAD` (los 6 archivos «ambos»)
más el cambio sin añadir del árbol de trabajo
(`specs/9-definir-el-protocolo-de-trabajo-entre-agentes/history.md`).

Comprobación de «solo combina» por archivo: las líneas `+`/`-` de
`git diff -U0 b8c09ae MERGE_HEAD -- <ruta>` son idénticas a las de
`git diff --cached -U0 HEAD -- <ruta>`, y las de `git diff -U0 b8c09ae HEAD -- <ruta>`
idénticas a las de `git diff --cached -U0 MERGE_HEAD -- <ruta>`. Resultado: `SI`/`SI`
en los 6 archivos, es decir, el índice es exactamente la base más los cambios de
cada lado, sin líneas nuevas ni perdidas. Los hunks de cada lado no se solapan.

| Archivo / región | ¿Solo combina? | ¿Documento citado y respalda? | ¿Contradice requirements? |
|------------------|----------------|-------------------------------|---------------------------|
| `scripts/init.mjs`: propio = `docs/protocol.md` y `.claude/hooks/protocol.mjs` en `BASE_FILES` y `missingProtocolHooks` en la sección 4 (líneas 70-83, 241-273); fusionado = cabecera, constantes y funciones de `dev_commands`, `checkDevCommands` en la sección 5 y comentario de `--tests` | Sí (merge automático, hunks disjuntos) | N/A: sin merger | No. F9 R7, R56, R57; F10 R1-R26, R39, R41-R44, R51-R55 se cumplen (ver tabla del harness) |
| `AGENTS.md`: propio = fila `docs/protocol.md` y reglas §3-§5; fusionado = fila `<entrada de dev_dirs>docs/` con `infrastructure.md` (línea 39) | Sí | N/A | No (F9 R5, R66; F10 R65) |
| `README.md`: propio = remisión a `docs/protocol.md`, traza de `process_spec_author.md`, árbol con `protocol.mjs`/`protocol.md`; fusionado = comentario de `./init.sh` (líneas 31-32) y `infrastructure` en el árbol (100, 102) | Sí | N/A | No (F9 R5, R68; F10 R38, R65) |
| `docs/architecture.md`: propio = filas «Proceso» y «Enforcement» (12, 16); fusionado = fila «Verificación» (18) | Sí | N/A | No (F9 R8, R69; F10 R37) |
| `docs/structure.md`: propio = `protocol.md` en árbol (15) y tabla (68); fusionado = `infrastructure.md` en árbol (27), `## Tests` y párrafo de no obligatorio (77) | Sí | N/A | No (F9 R8; F10 R35, R64) |
| `docs/verification.md`: propio = punto 3 «Humo del hook» con el hook de protocolo; fusionado = remisión en «Tests del sistema», sección «Tests y auditoría desde `init`» y punto 1 de «Verificación del harness» | Sí | N/A | No (F9 R60, R72; F10 R12, R30-R34, R58-R60) |
| `specs/9-…/history.md` (sin añadir): una línea en «Notas» de la Sesión actual del leader («merge de `origin/main` (`2e33328`); archivos en conflicto: ninguno; `./init.sh` verde (fallos seguidos: 0); ronda 1 del reviewer») | No es una resolución: nota del leader en su archivo de estado, sin equivalente en `MERGE_HEAD` | `.claude/agents/leader.md` (registro en la Sesión actual) | No |

## Corrección del implementer (si es un informe del merge en curso)

No aplica: no existe `specs/9-definir-el-protocolo-de-trabajo-entre-agentes/process_implementer_merge.md`
ni `process_merger.md` (merge sin conflictos y sin `CHANGES_REQUESTED` previo).

## Reglas del harness (si el merge afecta al harness)

El merge afecta al harness (cambia `scripts/init.mjs`, `harness.json`,
`.github/workflows/harness.yml`, `docs/`, `<d>docs/`, `AGENTS.md`, `README.md`,
`.claude/`, `CHECKPOINTS.md`). Comprobado sobre el árbol fusionado (índice).
F9 = `specs/9-…/requirements.md`, F10 = `specs/10-…/requirements.md`.

| Documento | R<n> o regla | ¿Se cumple? | Evidencia |
|-----------|--------------|-------------|-----------|
| F9 | R5 (ruta `docs/protocol.md` en los 5 agentes, `AGENTS.md`, `docs/specs.md`, `README.md`) | Sí | `git grep --cached -c docs/protocol.md`: leader 3, spec_author 1, implementer 1, reviewer 1, merger 1, AGENTS 5, specs 3, README 3 |
| F9 | R6 (sin `pending →` ni `stateDiagram` fuera de `specs/`, `progress/`, `docs/protocol.md`) | Sí | `git grep --cached` sin coincidencias (código 1); el fusionado no reintroduce diagramas |
| F9 | R7, R56 (`docs/protocol.md` y `.claude/hooks/protocol.mjs` en archivos base) | Sí | `./init.sh`: `[OK]    Existe docs/protocol.md`, `[OK]    Existe .claude/hooks/protocol.mjs` |
| F9 | R8, R69 (`docs/structure.md`, filas «Proceso» y «Enforcement» de `docs/architecture.md`) | Sí | `docs/structure.md` 15 y 68; `docs/architecture.md` 12 y 16 |
| F9 | R40-R42 (registro de `protocol.mjs` en `PreToolUse` `Agent o Task`, `SubagentStop` y `Stop`, conservando `init.mjs --summary`) | Sí | `.claude/settings.json` (solo lado propio): `Stop` tiene `node scripts/init.mjs --summary` y `protocol.mjs` |
| F9 | R57 (init comprueba el registro del hook) | Sí | `[OK]    Hook protocol.mjs configurado en PreToolUse (Agent), SubagentStop y Stop` |
| F9 | R60, R72 (punto 3 de `docs/verification.md`) | Sí | `docs/verification.md` 131-140 en el árbol fusionado; el punto 1 de F10 no lo pisa |
| F9 | R66 (`AGENTS.md` §3-§5) | Sí | `AGENTS.md` 56-62, 83-84, 97-106, 117-125 intactas junto a la fila de F10 (39) |
| F9 | R68 (`README.md`) | Sí | `README.md` 5-7, 44, 67, 89, 95 junto a las líneas de F10 (31-32, 100, 102) |
| F9 | R70 / F10 R45 (sin tests permanentes) | Sí | `git ls-files '*.test.*' '*_test.*' '**/test_*'` no imprime nada |
| F9 | R74 / F10 R47 (`./init.sh` verde) | Sí | Código 0 y `[OK]    Entorno listo. Puedes empezar a trabajar.` |
| F9 | R83 (veredicto solo de la línea `**Veredicto:**`), aplicado a los informes del lado fusionado | Sí | `specs/10-…/process_reviewer.md` línea 3 `**Veredicto:** APPROVED`, única línea que empieza así: `reviewVerdict` (`scripts/harness_common.mjs` 245-249) devuelve `APPROVED` |
| `docs/enforcement.md` | «Archivos de enforcement»: incluye todo lo que `./init.sh` ejecuta o importa del harness | Sí | `scripts/init.mjs` fusionado solo importa `node:*` e `issue_import.mjs` (dinámico); lo nuevo de F10 ejecuta comandos de `harness.json` (enforcement) dentro de `dev_dirs` (código del sistema, no harness): la lista `ENFORCEMENT_PATHS` sigue completa |
| F10 | R14, R15, R56, R57 (`harness.json`: `dev_commands` todo `tbd`, `_comment`, sin `dev_command_timeout_seconds`) | Sí | `git show :harness.json`; F9 no toca `harness.json` |
| F10 | R19, R20, R21 (sin nombres de herramientas ni directorios fijos en `init.mjs`) | Sí | `git grep -i -w` de `npm`, `npx`, `yarn`, `pnpm`, `pip`, `pytest`, `poetry`, `cargo`, `mvn`, `gradle`, `dotnet`, `composer`, `bundler` en `scripts/init.mjs`: sin coincidencias; lo añadido por F9 (sección 4) no menciona `dev_commands` |
| F10 | R22, R26 (cuatro `[WARN]` `tbd`, código 0) | Sí | Salida de `./init.sh`, sección 5 |
| F10 | R27-R29 (CI con `node scripts/init.mjs`, sin pasos propios, comentario) | Sí | `.github/workflows/harness.yml` (solo lado fusionado); F9 no lo toca; el paso del gate sigue con `--range` |
| F10 | R33, R41, R42 (`init --summary` del hook `Stop` corre lo mismo; resumen exacto) | Sí | `.claude/settings.json` de F9 conserva `node scripts/init.mjs --summary` en `Stop`; `node scripts/init.mjs --summary` imprime solo `[harness] init OK`, código 0 |
| F10 | R43, R44 (`init --tests` sin salida, código 0) | Sí | `node scripts/init.mjs --tests`: sin salida, código 0; F9 no toca `main` |
| F10 | R30-R32, R34, R58-R60 (`docs/verification.md`) | Sí | Sección «Tests y auditoría desde `init`» y punto 1 íntegros en el árbol fusionado |
| F10 | R35, R36, R37, R38, R61-R65 | Sí | `docs/structure.md` 27, 45-52, 77; `<d>docs/conventions.md` (solo fusionado); `docs/architecture.md` 18; `README.md` 31-32, 100, 102; `AGENTS.md` 39; `<d>docs/infrastructure.md`; `./init.sh` no menciona `infrastructure.md` |
| F10 | R40 (nada fuera de `specs/`/`progress/` describe como pendiente la ejecución de tests o auditoría) | Sí | `git grep -i` de «pendiente de implementar» y «tests del sistema»: solo la `description` del `PostToolUse` de `.claude/settings.json` (excepción explícita de R40, sin cambios en F9); los documentos nuevos de F9 (`docs/protocol.md`, `docs/enforcement.md`, agentes) no lo dicen |
| F10 | R50 (F10 no modifica `guard.mjs`, `harness_common.mjs`, `settings.json` ni las claves `protected_paths`, `agent_write_paths`, `dev_dirs`) | Sí | `git diff --name-only b8c09ae MERGE_HEAD` no incluye esos archivos; el diff de `harness.json` solo cambia `_comment` y añade `dev_commands`. Los cambios de F9 en `settings.json` y `harness_common.mjs` son del lado propio y no contradicen R50 (restringe el diff de F10) |
| `docs/specs.md` | `order` no tiene que ser único | Sí | F9 y F10 tienen `order` 80; la tabla de `./init.sh` las lista sin `[FAIL]` (`docs/specs.md` 117) |
| `CHECKPOINTS.md` | C2 worktree limpio, C4 verificación real | Sí | `./init.sh` y `--summary` no crean archivos: `git status --porcelain` sigue con las mismas 21 líneas antes y después |

**Combinación semántica protocolo ↔ init/CI (revisada a petición del leader).**
- Hook `Stop`: F9 añade `protocol.mjs` junto a `init.mjs --summary`, y F10 hace que
  `--summary` ejecute `dev_commands`. Son hooks independientes del mismo evento; el
  aviso de 600 s de F10 (R59) afecta solo al de `init`. Si en el futuro un comando
  de `dev_commands` deja artefactos sin ignorar, el `Stop` de `protocol.mjs` y el
  `PreToolUse` (`Agent`) los verían como worktree sucio; `docs/verification.md`
  («Ejecución») ya exige que esos artefactos estén en el `.gitignore` del
  proyecto, lo que es coherente con la regla de worktree limpio de
  `docs/protocol.md`. Hoy todo es `tbd`: no se ejecuta nada.
- `PostToolUse` (`init --tests`) sigue sin ejecutar nada; F9 no lo cambia.
- CI: `harness.yml` solo cambia en F10 (comentario y nombre del paso); el gate de
  F9 (`harness_gate.mjs --range`) sigue en el segundo paso.
- `./init.sh` en el flujo de merge de F9 (`docs/protocol.md` M6, M12-M14) pasa a
  incluir tests y auditoría: un `[FAIL]` de auditoría por una vulnerabilidad nueva
  en dependencias contaría como `./init.sh` rojo. Es el comportamiento pedido por
  F10 (C2) y encaja con las transiciones M13/M14 existentes; no hay contradicción.

## Marcadores de conflicto

`git diff --check`: sin salida, código 0. `git diff --cached --check`: sin salida,
código 0. `git ls-files -u` vacío (sin archivos en conflicto).

## ./init.sh

`./init.sh` sobre el árbol fusionado: código 0, `[OK]    Entorno listo. Puedes empezar a trabajar.`
Avisos: los cuatro `[WARN]` de `tbd` (`frontend/` y `backend/`, tests y auditoría),
esperados por F10 R26. Además `node scripts/init.mjs --summary` (código 0,
`[harness] init OK`) y `node scripts/init.mjs --tests` (código 0, sin salida).

## Cambios requeridos (si aplica)

Ninguno. Pendiente solo del leader: añadir al índice la nota de
`specs/9-definir-el-protocolo-de-trabajo-entre-agentes/history.md` si debe ir en el
commit del merge.
