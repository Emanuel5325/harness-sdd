# Review de merge — feature 70-proteger-main-en-github-contra-el-push-directo-y-el-force-push

**Veredicto:** APPROVED

Merge de `origin/main` (`e839b40`, PR #74) sobre `HEAD` `0625942`; base común `c16e765`.
Sin archivos en conflicto (`git ls-files -u` sin salida), sin `process_merger.md` y sin
`process_implementer_merge.md`. Todo se revisó en el repositorio.

## Conjunto de cambios del merge
`N68` = `specs/68-prohibir-volver-lint-o-format-a-tbd-para-evitar-su-fail`;
`N70` = `specs/70-proteger-main-en-github-contra-el-push-directo-y-el-force-push`.

| Ruta | Lado (propio / fusionado / ambos) |
|------|-----------------------------------|
| `.claude/agents/implementer.md` | fusionado |
| `.claude/agents/reviewer.md` | fusionado |
| `N68/` (`design.md`, `feature.json`, `history.md`, `process_implementer.md`, `process_reviewer.md`, `process_spec_author.md`, `requirements.md`, `tasks.md`) | fusionado |
| `AGENTS.md` | propio |
| `README.md` | propio |
| `docs/enforcement.md` | propio |
| `docs/index.md` | propio |
| `docs/installation.md` | propio |
| `N70/` (los mismos ocho archivos) | propio |
| `docs/verification.md` | ambos |

El índice es idéntico al merge automático: `git diff --cached --stat` contra el árbol de
`git merge-tree --write-tree HEAD MERGE_HEAD` (`35d9f82`) no da salida. Los archivos de un
solo lado son iguales a los de su lado: `AGENTS.md`, `README.md`, `docs/enforcement.md`,
`docs/index.md` y `docs/installation.md` a `HEAD`; `.claude/`, `scripts/`, `githooks/`,
`harness.json`, `.github/` e `init.sh` a `MERGE_HEAD`.

## Resoluciones (conjunto de resolución)
| Archivo / región | ¿Solo combina? | ¿Documento citado y respalda? | ¿Contradice requirements? |
|------------------|----------------|-------------------------------|---------------------------|
| `docs/verification.md` (combinado por git, sin conflicto) | Sí: +5/-0 respecto de `HEAD` (párrafo «Prohibido volver a `tbd`», líneas 126-129) y +47/-0 respecto de `MERGE_HEAD` («Protección de `main` en GitHub», desde la línea 734). Son las mismas cifras que cada lado respecto de la base | No aplica: sin conflicto no hay decisión del merger | No. Las dos regiones son independientes: 68 R1 y 70 R9 se cumplen a la vez |
| `N70/history.md` (árbol de trabajo, sin añadir al índice) | No es una resolución: el leader añade la nota del merge en «Sesión actual» > «Notas» | No aplica | No. La nota coincide con lo comprobado (`e839b40`, sin conflictos, `./init.sh` con código 0) |

## Archivos de enforcement en conflicto
ninguno

## Corrección del implementer (si es un informe del merge en curso)
No aplica: no hay informe del merge en curso.

## Reglas del harness (si el merge afecta al harness)
Salvo `docs/verification.md`, cada archivo del harness del conjunto es idéntico al de un lado
ya revisado, y ese solo suma texto de los dos. Por eso se repiten las comprobaciones de las
features 68 y 70 y las de las reglas anteriores que tocan los textos cambiados, no las de
todas las features.

| Documento | R<n> o regla | ¿Se cumple? | Evidencia |
|-----------|--------------|-------------|-----------|
| `docs/verification.md` | 68 R1 | Sí | Líneas 126-129, dentro de «Linter y formato» |
| `.claude/agents/reviewer.md` | 68 R2 | Sí | Paso 5 del protocolo y sección «Linter y formato» (línea 172): incluye el draft y ordena `CHANGES_REQUESTED` |
| `.claude/agents/implementer.md` | 68 R4 | Sí | Sección «Linter y formato» (línea 222) |
| Alcance de la 68 | 68 R3 | Sí | Fuera de `N68/`, el lado fusionado solo trae los tres archivos permitidos |
| Ajuste de GitHub | 70 R1, R2 | Sí | `gh api` sobre `rules/branches/main`: `deletion`, `non_fast_forward`, `pull_request 0`, `required_status_checks harness 15368` |
| Ajuste de GitHub | 70 R3, R4 | Sí | Ruleset `30893905`, `active`: 0 aprobaciones, sin code owners ni aprobación del último push; `bypass_actors: []`, `current_user_can_bypass: never` |
| `docs/installation.md`, `README.md` | 70 R6, R7, R8 | Sí | «Proteger main en GitHub» (línea 44), JSON con las reglas del ruleset activo; paso 5 de «Adoptarlo en un proyecto» |
| `docs/verification.md` | 70 R9 | Sí | «Protección de `main` en GitHub» (línea 734); las tres consultas dan el resultado esperado |
| `docs/enforcement.md` | 70 R10 a R14 | Sí | Fila de «Las 3 capas» (línea 31), sección de la capa 3 (línea 768), «Push que el guard no detecta» y «Salida de emergencia»; archivo igual al de `HEAD` |
| `AGENTS.md`, `docs/index.md` | 70 R15, R16 | Sí | Regla dura sobre los ajustes de GitHub; entradas `protección de main` y `Capa 3` |
| Alcance de la 70 | 70 R17 | Sí | Fuera de `N70/`, el lado propio solo trae los seis archivos permitidos |
| `./init.sh` | 70 R18 | Sí | Código 0 |
| `docs/verification.md` | 31 R3, R19, R20, R21 | Sí | Contrato, «`init` comprueba, no corrige» y «Quién corrige», sin cambios; el párrafo de la 68 se añade detrás |
| `.claude/agents/reviewer.md` | 13 R45, R54, R55, R83, R98, R99; 26 R7; 29 R48 | Sí | El paso 5 conserva las cuatro secciones que ya aplicaba y suma una; el paso 3 y las secciones de remediación y cobertura no cambian |
| `.claude/agents/*.md` | 26 R25 (frontmatter) | Sí | El merge no cambia ningún frontmatter |
| `docs/enforcement.md` | 29 R59 | Sí | La fila «3. Chequeo en git» sigue nombrando los cambios fuera del scope |
| `docs/installation.md` | 28 R22, R23 | Sí | La mínima sigue en 26, igual que `node-version` en la CI y `MIN_NODE_MAJOR` |
| `README.md` | 7 R33, 12 R25 | Sí | «Adoptarlo en un proyecto» conserva la lista de archivos y los pasos 1 a 4 |
| Push automático | 64 R25, R27, R28, R34 | Sí | `AGENTS.md` y `docs/enforcement.md` mantienen el push de la rama de la feature; lo nuevo solo afecta a `main` |
| Textos retirados | 29 R15 | Sí | `grep -rn "harness o sistema"` sobre sus rutas: sin salida, código 1 |
| `docs/index.md` | 12 R46 y `docs/conventions.md`, «Índice de referencias» | Sí | La 68 no crea términos (`lint` y `format` ya enlazan a «Linter y formato»); `init`: 159 enlaces válidos |

## Marcadores de conflicto
Ninguno: `git diff --check` y `git diff --cached --check` salen con 0, y la búsqueda de
marcadores en el árbol no da resultados.

## ./init.sh
Código 0, sin líneas `[FAIL]`. 35 features válidas, con la 68 y la 70 en `done`. Los únicos
`[WARN]` son los diez de comandos `tbd` de `frontend/` y `backend/`, los esperados (31 R16).

## Draft de la feature
`node scripts/draft_flow.mjs check 70-proteger-main-en-github-contra-el-push-directo-y-el-force-push`,
código 0:

```text
[OK]    draft de 70-proteger-main-en-github-contra-el-push-directo-y-el-force-push: sin cambios pendientes
```

No hay ningún `specs/*/draft/` versionado.
