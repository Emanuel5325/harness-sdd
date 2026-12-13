# Review de merge — feature 26-definir-como-se-verifica-el-harness

**Veredicto:** ESCALATE

Merge en curso: `HEAD` 4ba1ccf (rama 26_definir-como-se-verifica-el-harness) con `MERGE_HEAD` ac26ce1 (origin/main). Conflictos resueltos a mano por el humano en `.claude/agents/leader.md`, `.claude/commands/import-issue.md` y `scripts/issue_import.mjs`; sin `process_merger.md` ni `process_implementer_merge.md` del merge en curso (`git status --porcelain` no lista ninguno en `specs/26-definir-como-se-verifica-el-harness/`).

Resumen: la resolución de `scripts/issue_import.mjs` deja el importador roto (ReferenceError en toda importación) y, además, el merge junta dos features con requisitos que se contradicen sobre la importación (feature 26: scope obligatorio en el body o por `--scope`; feature 25: importación por lotes, plantilla sin línea de scope que se importa sin error, y conducta ante cualquier error). Ninguna de las dos lista los `R` de la otra como reemplazados. Integrarlas exige decidir comportamiento nuevo (cómo se aplica `--scope` a un lote, si la plantilla y el formato de user story llevan la línea **Scope:**), no solo combinar líneas: es un conflicto semántico.

## Conjunto de cambios del merge
| Ruta | Lado (propio / fusionado / ambos) |
|------|-----------------------------------|
| `.claude/agents/leader.md` | ambos (conflicto) |
| `.claude/commands/import-issue.md` | ambos (conflicto) |
| `scripts/issue_import.mjs` | ambos (conflicto) |
| `.claude/agents/reviewer.md` | ambos (auto-merge) |
| `.claude/agents/spec_author.md` | ambos (auto-merge) |
| `AGENTS.md` | ambos (auto-merge) |
| `README.md` | ambos (auto-merge) |
| `docs/index.md` | ambos (auto-merge) |
| `docs/protocol.md` | ambos (auto-merge) |
| `docs/specs.md` | ambos (auto-merge) |
| `docs/verification.md` | ambos (auto-merge) |
| `scripts/init.mjs` | ambos (auto-merge) |
| `.claude/agents/merger.md` | fusionado |
| `.claude/hooks/protocol.mjs` | fusionado |
| `.claude/settings.json` | fusionado |
| `.github/ISSUE_TEMPLATE/user-story.md` | fusionado |
| `CHECKPOINTS.md` | fusionado |
| `docs/enforcement.md` | fusionado |
| `docs/knowledge/index.md` | fusionado |
| `docs/structure.md` | fusionado |
| `docs/user-stories.md` | fusionado |
| `specs/25-declarar-requisitos-reemplazados-y-definir-el-formato-de-carga-de-user-stories/*` (8 archivos) | fusionado |
| `specs/27-impedir-agentes-en-paralelo-y-definir-plan-b-de-primer-plano/*` (8 archivos) | fusionado |
| `.claude/agents/implementer.md` | propio |
| `CLAUDE.md` | propio |
| `docs/architecture.md` | propio |
| `docs/conventions.md` | propio |
| `specs/26-definir-como-se-verifica-el-harness/*` (8 archivos) | propio |

## Resoluciones (conjunto de resolución)

Conjunto de resolución (intersección de `git diff --cached --name-only --no-renames` y `git diff --cached --name-only --no-renames MERGE_HEAD`; sin cambios sin añadir): los 12 archivos marcados «ambos». Comparé el índice con el árbol de fusión automática (`git merge-tree --write-tree HEAD MERGE_HEAD` = 30f9df3; `git diff --cached 30f9df3`): los 9 archivos auto-fusionados son idénticos a la fusión automática de git; solo difieren los 3 resueltos a mano.

| Archivo / región | ¿Solo combina? | ¿Documento citado y respalda? | ¿Contradice requirements? |
|------------------|----------------|-------------------------------|---------------------------|
| `scripts/issue_import.mjs`, `prepareFeature` (línea 503 del índice: `const resolvedScope = resolveScope(issue.number, issue.body, scope);`) | No. Toma la línea de `HEAD` pero `prepareFeature(specsDir, issue, slug = null, { dependency = false } = {})` (línea 480, de `MERGE_HEAD`) no tiene ningún enlace `scope`: ReferenceError en tiempo de ejecución. Comprobado sobre una copia del blob del índice en el scratchpad: `prepareFeature(...)` e `importIssue(...)` lanzan `ReferenceError: scope is not defined`. | Sin informe: no hay cita | Sí: rompe R46, R47, R48, R49, R73 de la feature 26 y R43-R51, R67-R76, R81 de la feature 25 (toda importación falla) |
| `scripts/issue_import.mjs`, `createFeature` (líneas 536-544) | No. Queda el cuerpo de `HEAD` (slug + validación) sin la llamada a `prepareFeature` de `MERGE_HEAD`, pero conserva `writeFeature(folder, feature, nextOrder(specsDir)); return name;`: `folder`, `feature` y `name` no están definidos. Comprobado: `createFeature(...)` lanza `ReferenceError: folder is not defined`. | Sin informe | Sí: rompe R55-R57 de la feature 25 (se verifican con `createFeature`) |
| `scripts/issue_import.mjs`, `main` (líneas 688-698) | No combina del todo: conserva la validación de `--scope` de `HEAD` pero usa `importIssue(opts.root, id, { slug })` de `MERGE_HEAD`, que no recibe ni propaga el scope; `--scope` se valida y se ignora. `importIssue` (línea 551) no tiene parámetro de scope y llama a `prepareFeature` sin él. | Sin informe | Sí: R47 de la feature 26 (el valor de `--scope` debe llegar a `feature.json`) |
| `scripts/issue_import.mjs`, `slugify` (línea 71: `return slug`) | No. Ambos lados tienen `return slug;` (`HEAD` línea 64, `MERGE_HEAD` línea 69); la resolución quita el `;`: línea que no está en ningún lado | Sin informe | No (estilo) |
| `scripts/issue_import.mjs`, constantes (líneas 20-23) y `isOrderHeading`/`sectionRange` | Sí: une las constantes y funciones de ambos lados | Sin informe | No |
| `.claude/agents/leader.md`, Caso A paso 5 (líneas 159-169 del índice) | Combina, pero duplica la frase «Si el humano pide cambios, regístralo, commitea y relanza al `spec_author` sobre esa feature.» (de `MERGE_HEAD` en la línea 162-163 y de `HEAD` en las 168-169) | Sin informe | No |
| `.claude/agents/leader.md`, «Importar issues» pasos 1-5 | Combina el lote de `MERGE_HEAD` con el scope de `HEAD`, con texto nuevo de unión («Ante cualquier **otro** error», «scope no válido, repetido o que no coincide con `--scope`») no registrado en ningún informe | Sin informe | Sí: describe un `--scope` que el código resuelto ignora (R47 de 26); y hace del error de scope una excepción a la conducta de R60 de la feature 25 («ante cualquier error ... la misma conducta de R59»: no reintentar por su cuenta), sin fila de reemplazo |
| `.claude/commands/import-issue.md`, front matter y pasos 1-6 | Combina (`description` de `MERGE_HEAD`, `argument-hint` de `HEAD`; paso 2 de scope de `HEAD`) con texto nuevo de unión («es un error más de los del paso 3», «Ante cualquier otro error») | Sin informe | Sí: R59 de la feature 25 pide la conducta de no reintentar «por cualquier error»; la resolución la limita a «cualquier otro error» y añade el reintento con `--scope` de R64 de la feature 26. Ninguna feature lista ese reemplazo |

## Corrección del implementer (si es un informe del merge en curso)

No aplica: no existe `specs/26-definir-como-se-verifica-el-harness/process_implementer_merge.md` ni `process_merger.md` del merge en curso.

## Reglas del harness (si el merge afecta al harness)

El merge afecta al harness (cambia `scripts/`, `.claude/`, `docs/`, `README.md`, `AGENTS.md`, `CHECKPOINTS.md`, `CLAUDE.md`, `.github/`). Busqué los `R` incumplidos en `## Requisitos reemplazados` de las features `done` del árbol fusionado: la feature 26 no tiene esa sección; la de la feature 25 solo lista `R` de `202612051515-github-issue-import`, `3-...`, `202612052042-...` y `4-...`; ninguna lista los `R` de abajo.

| Documento | R o regla | ¿Se cumple? | Evidencia |
|-----------|-----------|-------------|-----------|
| `specs/26-.../requirements.md` | R46, R47, R48, R49, R73 (importación con scope) | No | `prepareFeature` lanza `ReferenceError: scope is not defined` antes de resolver el scope; `main` no pasa `--scope` a `importIssue` |
| `specs/26-.../requirements.md` | R50 (`--scope` no válido sale con 1 antes de `gh`) | Sí | Copia del índice: `node imp_idx.mjs import 5 --scope bogus --root emptyroot` imprime `[harness] --scope debe ser harness o app (valor: "bogus")`, código 1 |
| `specs/26-.../requirements.md` | R60 (leader.md), R64 (import-issue.md) | Sí (texto) | Ambos documentos conservan de dónde sale el scope y el reintento con `--scope` |
| `specs/25-.../requirements.md` | R43-R51, R67-R76, R81 (validación e importación del lote) | No | Toda importación pasa por `prepareFeature`, que lanza ReferenceError (no es `IssueImportError`, así que `importIssue` lo relanza) |
| `specs/25-.../requirements.md` | R55, R56, R57 (`createFeature` con la plantilla y con el ejemplo) | No | `createFeature` lanza `ReferenceError: folder is not defined`. Aun corregido, R55 choca con R48 de la feature 26: `.github/ISSUE_TEMPLATE/user-story.md` y `docs/user-stories.md` no tienen ninguna línea **Scope:** (búsqueda de «scope» sin resultados), así que la plantilla sin modificar saldría con «no define su scope» |
| `specs/25-.../requirements.md` | R59 (import-issue.md: misma conducta ante cualquier error) | No (parcial) | La resolución dice «Ante cualquier otro error» y saca el error de scope de esa conducta |
| `specs/25-.../requirements.md` | R60 (leader.md: conducta de R59 ante cualquier error) | No (parcial) | Mismo cambio en el paso 3 de «Importar issues» |
| `specs/25-.../requirements.md` | R79 (lote, `[SKIP]`, atomicidad, R75 en leader.md e import-issue.md) | Sí (texto) | Pasos 1, 3 y 4 de ambos documentos conservan el texto de `MERGE_HEAD` |
| `docs/specs.md` | «Formato de una user story» frente a «Scope de un issue importado» | No (incoherente) | Auto-merge limpio, pero «Orden y dependencias: las líneas Orden de carga, Depende de y Bloquea a» y la tabla de volcado a `feature.json` no mencionan `scope`, mientras «Scope de un issue importado» exige la línea **Scope:** en esa sección |
| `CLAUDE.md` / `AGENTS.md` | `./init.sh` verde | Sí | Código 0 |

## Marcadores de conflicto

`git diff --check` y `git diff --cached --check` sin salida (código 0); `git ls-files -u` vacío. No quedan marcadores.

## ./init.sh

Código 0, «[OK] Entorno listo». Solo carga `scripts/issue_import.mjs` como módulo (sin ejecutar `prepareFeature`, `createFeature` ni `importIssue`), por eso no detecta los ReferenceError. Las features 25, 26 y 27 quedan con `order` 130.

## Cambios requeridos (si aplica)

Motivo del `ESCALATE`: las features 25 y 26 (ambas `done`) definen la importación de forma incompatible y ninguna declara como reemplazados los `R` de la otra. Hace falta que el humano decida, y probablemente una feature o un pedido de cambio que lo especifique:

1. Si la línea **Scope:** pasa a ser parte del formato de user story (`docs/specs.md`, «Formato de una user story»; `docs/user-stories.md`; `.github/ISSUE_TEMPLATE/user-story.md`) o si la plantilla sin scope debe seguir importándose sin error (R55 de 25 frente a R48 de 26).
2. Cómo se aplica `--scope` a un lote: solo al issue pedido, a todo el lote, o cómo se resuelve una dependencia sin línea de scope (R47-R48 de 26 frente a R67-R70 de 25).
3. Si el error «no define su scope» es una excepción a la conducta de R59/R60 de la feature 25, y registrarlo como requisito reemplazado.

Una vez decidido, la resolución de `scripts/issue_import.mjs` tiene que, como mínimo:

4. Dar a `prepareFeature` un parámetro de scope (o quitar la llamada) para eliminar el `ReferenceError: scope is not defined` de la línea 503.
5. Rehacer `createFeature` (líneas 536-544): hoy usa `folder`, `feature` y `name` sin definirlos.
6. Propagar `opts.scope` de `main` a `importIssue` y de ahí a `prepareFeature`, según la decisión 2.
7. Restaurar `return slug;` (línea 71), que ambos lados tienen con `;`.
8. En `.claude/agents/leader.md`, Caso A paso 5, quitar la frase duplicada «Si el humano pide cambios, regístralo, commitea y relanza al `spec_author` sobre esa feature.».
9. Registrar en un informe (`process_merger.md`) cada decisión de resolución con el documento que la respalda y los ajustes de texto de unión de `leader.md` e `import-issue.md`.
