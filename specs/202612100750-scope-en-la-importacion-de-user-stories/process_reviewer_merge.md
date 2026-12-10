# Review de merge — feature 202612100750-scope-en-la-importacion-de-user-stories

**Veredicto:** APPROVED

Merge en curso: `HEAD` = `8e66502` (rama `26_definir-como-se-verifica-el-harness`), `MERGE_HEAD` = `ac26ce1` (`origin/main`), base `70ed81a`. Ronda 1. Secuencia A de `design.md` §8 (paso 4), con las desviaciones DA-DD aprobadas por el humano (`history.md`, intervención `aprobación` del 2026-12-10: «secuencia A con DA-DD y reemplazos parciales de las features 25, 26 y 5»).

## Conjunto de cambios del merge

Unión de `git diff --name-only HEAD...MERGE_HEAD` y `git diff --name-only MERGE_HEAD...HEAD`.

| Ruta | Lado (propio / fusionado / ambos) |
|------|-----------------------------------|
| `.claude/agents/leader.md` | ambos (conflicto) |
| `.claude/commands/import-issue.md` | ambos (conflicto) |
| `scripts/issue_import.mjs` | ambos (conflicto) |
| `.claude/agents/reviewer.md` | ambos (auto) |
| `.claude/agents/spec_author.md` | ambos (auto) |
| `AGENTS.md` | ambos (auto) |
| `README.md` | ambos (auto) |
| `docs/index.md` | ambos (auto) |
| `docs/protocol.md` | ambos (auto) |
| `docs/specs.md` | ambos (auto; más cambios en el árbol de trabajo, T5) |
| `docs/verification.md` | ambos (auto) |
| `scripts/init.mjs` | ambos (auto) |
| `.claude/agents/merger.md` | fusionado |
| `.claude/hooks/protocol.mjs` | fusionado |
| `.claude/settings.json` | fusionado |
| `.github/ISSUE_TEMPLATE/user-story.md` | fusionado (más la línea Scope en el árbol de trabajo, promoción del draft) |
| `CHECKPOINTS.md` | fusionado |
| `docs/enforcement.md` | fusionado |
| `docs/knowledge/index.md` | fusionado |
| `docs/structure.md` | fusionado |
| `docs/user-stories.md` | fusionado (más cambios en el árbol de trabajo, T7) |
| `specs/25-declarar-requisitos-reemplazados-y-definir-el-formato-de-carga-de-user-stories/*` (8 archivos) | fusionado |
| `specs/27-impedir-agentes-en-paralelo-y-definir-plan-b-de-primer-plano/*` (8 archivos) | fusionado |
| `.claude/agents/implementer.md` | propio |
| `CLAUDE.md` | propio |
| `docs/architecture.md` | propio |
| `docs/conventions.md` | propio (más cambio en el árbol de trabajo, T6) |
| `specs/26-definir-como-se-verifica-el-harness/*` (10 archivos) | propio |
| `specs/202612100750-scope-en-la-importacion-de-user-stories/*` (6 archivos versionados; además `history.md` y `tasks.md` modificados, `draft/`, `process_merger.md` y `process_implementer_merge.md` sin trackear) | propio |

**Auto-merge sin retoques.** `git merge-tree --write-tree HEAD MERGE_HEAD` da el árbol `94297a8`; `git diff --cached --name-status 94297a8` solo lista las tres rutas `U` en conflicto: el índice coincide exactamente con la fusión automática en todas las demás rutas. `git diff --stat 94297a8` (árbol de trabajo) solo cambia los tres archivos en conflicto, la plantilla, `docs/conventions.md`, `docs/specs.md`, `docs/user-stories.md`, y `history.md`/`tasks.md` de esta feature: exactamente §2 de `design.md`.

## Resoluciones (conjunto de resolución)

Los tres conflictos y la plantilla son byte a byte la versión del draft (`cmp` de cada destino contra `draft/.../*.draft`: idénticos) y `node scripts/draft_flow.mjs check 202612100750-scope-en-la-importacion-de-user-stories` sale 0 («sin cambios pendientes»): llegaron por la promoción del humano (R43; `history.md`, intervención `aclaración — agente: humano`).

| Archivo / región | ¿Solo combina? | ¿Documento citado y respalda? | ¿Contradice requirements? |
|------------------|----------------|-------------------------------|---------------------------|
| `.claude/agents/leader.md`, Caso A paso 5 (líneas 159-168) | Sí: une «Requisitos reemplazados» (fusionado, feature 25 R9) y «Documentación que se corrige» (propio, feature 26 R62); deja una sola vez «Si el humano pide cambios, regístralo, commitea» (`grep -c` = 1, R41) | Sí: `design.md` §6.1 punto 1 y R41 | No |
| `.claude/agents/leader.md`, «Importar issues» (líneas 464-531) | No solo combina: base = lado fusionado (lote, R79 de la 25) más el texto nuevo de `design.md` §6.1 (pasos 2 y 3, `--scope` solo para `<id>`, excepción a no reintentar). Es la implementación de la feature por la desviación DB aprobada; todo el texto nuevo coincide con §6.1. Fuera de los marcadores solo cambia la línea «1. Ejecuta …» (añade `--name`/`--scope`), también prescrita por §6.1. Las líneas de cada lado que faltan son exactamente las sustituidas (comprobado línea a línea) | Sí: `design.md` §6.1 y tabla «Requisitos reemplazados» (R59/R60 de la 25 parciales, R60 de la 26 parcial) | No: R59/R60 de la 25 y R60 de la 26 figuran como reemplazados (parciales) en una feature con spec aprobado (`in_progress`); el resto de esos `R<n>` se sigue cumpliendo |
| `.claude/agents/leader.md`, resto | Idéntico a la fusión automática (feature 27 intacta: «Plan B: Agent sin run_in_background» igual que en `MERGE_HEAD`) | — | No |
| `.claude/commands/import-issue.md`, front matter | Sí: `description` del fusionado (25) y `argument-hint` del propio (26 R65) | Sí: `design.md` §6.2 | No |
| `.claude/commands/import-issue.md`, pasos 1-6 | No solo combina: base = fusionado más los pasos de `design.md` §6.2 (DB). Todos los cambios caen dentro de los marcadores | Sí: `design.md` §6.2 y tabla de reemplazos (R59 de la 25, R64 de la 26, parciales) | No (reemplazos declarados); R79 de la 25 (lote, `[SKIP]`, atomicidad, R75, informe) y R65 de la 26 se cumplen |
| `scripts/issue_import.mjs` | No solo combina: base = `MERGE_HEAD` (`git diff MERGE_HEAD` solo añade `SCOPES`, `SCOPE_LINE_RE`, `ScopeMissingError`, `scopeLinesOf` sobre `sectionRange`/`isDependenciesHeading`, `resolveScope` con `{ dependency }`, `scope`/`scopeMissing` en `prepareFeature`, `createFeature(…, scope)`, `importIssue` con `scope` solo para `n === id` y la línea M3 sin ciclo, `main` con `--scope` y M7 antes de `importIssue`); se quita `isOrderHeading` del lado propio (sin otros usuarios en el repo). Coincide con `design.md` §5.1-§5.4 | Sí: `design.md` §5 y tabla de reemplazos (R28, R73 de la 25; R46-R49, R73 de la 26) | No (reemplazos declarados) |
| `.github/ISSUE_TEMPLATE/user-story.md` (sin conflicto) | Lado fusionado + `- **Scope:** harness\|app` como primera línea de «Orden y dependencias» | Sí: `design.md` §4.4, R8; R55 de la 25 reemplazado | No |
| `docs/specs.md` (árbol de trabajo) | Cambios de T5, idénticos en contenido a `design.md` §4.1 a-h y §4.2 | Sí: `design.md` §4.1, §4.2 | No: R19, R35, R73 de la 25 y R40, R41, R46-R49, R73 de la 26 afectados figuran como reemplazados; R40 de la 26 (ejemplo con `"scope"`, línea 115), R42 (alta con `scope`), R51, R53 siguen cumpliéndose |
| `docs/conventions.md` (árbol de trabajo) | Cambio de T6 = `design.md` §4.3 | Sí | No: R43 de la 26 y R22 de la 5 reemplazados (solo `scope`) |
| `docs/user-stories.md` (árbol de trabajo) | Cambios de T7 = `design.md` §4.5 | Sí | No: R35 de la 25 reemplazado (solo «no define su scope»); R37 de la 25 se cumple (ejemplo y plantilla con las mismas cuatro líneas en el mismo orden) |
| `specs/202612100750-…/tasks.md`, `history.md` | T1-T8 `[x]`; sesión y entrada del humano | — | No |

**Nota sobre «solo combina».** El protocolo del merge pide que la resolución solo combine los dos lados. Aquí no es así en las regiones marcadas «No solo combina», porque el spec aprobado hace de la resolución la implementación de la feature (`design.md` §8, desviaciones DB y DD, aprobadas por el humano). No lo trato como motivo de `CHANGES_REQUESTED`: cada línea nueva se rastrea hasta `design.md` §4-§6 y cada `R<n>` de otra feature que deja de cumplirse figura en «Requisitos reemplazados» de esta feature con spec aprobado.

## Corrección del implementer (si es un informe del merge en curso)

`process_implementer_merge.md` y `process_merger.md` están sin trackear (`git status --porcelain` los lista como `??`): son informes del merge en curso.

- **Causa.** Es correcta: los conflictos son exactamente los tres de `design.md` §1.1 (lo confirma `git merge-tree --write-tree --name-only HEAD MERGE_HEAD`).
- **Archivos listados.** Coinciden con lo que hay en el árbol: cuatro drafts, `docs/specs.md`, `docs/conventions.md`, `docs/user-stories.md`, `tasks.md` y `history.md`. No hay cambios fuera de esa lista (lo comprobé con `git diff --stat 94297a8` y `git ls-files --others`).
- **`./init.sh`.** El informe lo registra en rojo **antes** de la promoción, por los marcadores de `scripts/issue_import.mjs`, y en verde en la raíz de `stage`. Después de la promoción lo ejecuté yo y termina en 0 (ver abajo).
- **Arnés L1-L16.** El informe da 16/16, con lo esperado y lo obtenido por caso, sobre la copia del draft, que es idéntica al destino promovido. No pude repetirlo de forma independiente: el clasificador de permisos denegó escribir un script de prueba en el scratchpad, y el hook bloquea los comandos que nombran `scripts/issue_import.mjs` para el agente `reviewer`. En su lugar revisé el código línea a línea contra `design.md` §5.2-§5.4 (orden de errores R27, M3 solo para dependencias y sin ciclo R26, `--scope` solo para `n === id` R23, M7 antes de `gh` R50 de la 26, claves en el orden de §5.4 R29). La carga del módulo la confirma `./init.sh`: no aparece `[FAIL] No se pudo cargar scripts/issue_import.mjs`, que `scripts/init.mjs` líneas 352-354 emite si el `import` falla.
- **Pendiente.** La repetición independiente del arnés es obligatoria en la revisión de modo normal: R44/R45 la exigen en `process_reviewer.md` (pasos 6-7 de §8).

## Reglas del harness (si el merge afecta al harness)

El merge afecta al harness (agentes, skill, hooks, `scripts/`, `docs/`, plantilla).

| Documento | R<n> o regla | ¿Se cumple? | Evidencia |
|-----------|--------------|-------------|-----------|
| 202612100750 `requirements.md` | R41 | Sí | `grep -c "Si el humano pide cambios, regístralo, commitea" .claude/agents/leader.md` → `1` |
| 202612100750 | R43 | Sí | Destinos = drafts (`cmp`); `draft_flow check` → 0; entrada del humano en `history.md` |
| 202612100750 | R8 | Sí | `sed -n '/^## Orden y dependencias/,$p'` de la plantilla: primera viñeta `- **Scope:** harness\|app` |
| 202612100750 | R1-R7, R9-R18 | Sí (inspección) | Diffs de `docs/specs.md`, `docs/conventions.md`, `docs/user-stories.md` = textos de §4.1-§4.5 |
| 202612100750 | R19-R32 | Sí por inspección del código; arnés en el informe del implementer (16/16) | `git diff MERGE_HEAD -- scripts/issue_import.mjs` = §5; `./init.sh` carga el módulo |
| 202612100750 | R33-R40 | Sí | `git diff 94297a8` de `leader.md` y `import-issue.md` = §6.1/§6.2 |
| 202612100750 | R42 | Sí | `requirements.md` termina con `## Requisitos reemplazados` y filas de las features 25, 26 y 5 |
| 202612100750 | R44-R50 | No aplican aún (cierre o modo normal) | — |
| Feature 25 | R19 (solo líneas de «Orden y dependencias»), R28, R35 (solo «no define su scope»), R55, R59 y R60 (solo «no define su scope»), R73 (solo el orden y la última línea) | reemplazado por 202612100750 R1/R2, R29, R14, R30/R31, R39/R40, R34-R37, R26/R27 | Tabla «Requisitos reemplazados» de 202612100750 (`in_progress`) |
| Feature 25 | R23, R24, R37, R53, R54, R74-R79 (lote, `[SKIP]`, atomicidad, R75, informe), R59/R60 para el resto de errores | Sí | `docs/specs.md` (tabla de volcado y errores, ampliadas); plantilla sin `<`/`>` ni `<!--`; paso 3 de leader e import-issue con la conducta de R59 |
| Feature 26 | R40 (solo «string opcional»), R41 (solo «opcionales»), R43 (solo «(opcional)»), R46-R49 y R73 (solo la sección), R60 y R64 (solo para dependencias) | reemplazado por 202612100750 R5, R5/R6, R7, R15/R28, R25/R28, R33/R35/R36, R38/R39 | Ídem |
| Feature 26 | R40 (ejemplo), R42, R51, R53, R58, R59, R61, R62, R63, R65 | Sí | `docs/specs.md` línea 115 (`"scope": "app"`) y paso 1 de «Dar de alta» con `scope`; `leader.md` líneas 34-40, 163, 190, 305, 536; `argument-hint: <id del issue> [--scope harness\|app]` |
| Feature 26 | R57 | Sí | `grep -rn "harness o sistema"` solo devuelve `progress/history/_bootstrap.md`, fuera del conjunto de búsqueda (glosario de la 26) y fuera del conjunto de cambios |
| Feature 5 | R16 y R22 (solo `scope`) | reemplazado por 202612100750 R5, R7 | Ídem |
| Feature 27 | `leader.md` («Plan B», «Lanzar agentes e informes»), `settings.json`, `protocol.mjs`, `init.mjs` | Sí | Fusión automática sin retoques (índice = `94297a8`); la sección «Plan B» es idéntica a `MERGE_HEAD` (`diff` vacío) |

## Marcadores de conflicto

- `git diff --check` → código 0, sin salida.
- `git diff --cached --check` → código 0, sin salida.
- `grep -n` de `^<<<<<<<`, `^=======$` y `^>>>>>>>` sobre los tres archivos en conflicto → sin coincidencias (código 1).

Los tres archivos siguen como `UU` en el índice: el leader los añade al cerrar el merge (`design.md` §8, paso 5).

## ./init.sh

Código 0: `[OK]    Entorno listo. Puedes empezar a trabajar.`. Solo aparecen los `[WARN]` habituales de los comandos `tbd` de `frontend/` y `backend/`, sin ningún `[FAIL]`.

## Cambios requeridos (si aplica)

Ninguno para el merge.

Para el cierre, con `git add`, el leader debe incluir los cuatro destinos promovidos, `docs/specs.md`, `docs/conventions.md`, `docs/user-stories.md`, `tasks.md`, `history.md`, `draft/`, `process_merger.md`, `process_implementer_merge.md` y este informe (R47), y commitear con `--no-edit`.

En la revisión de modo normal, el reviewer debe repetir el arnés L1-L16 sobre el repositorio (R44, R45).
