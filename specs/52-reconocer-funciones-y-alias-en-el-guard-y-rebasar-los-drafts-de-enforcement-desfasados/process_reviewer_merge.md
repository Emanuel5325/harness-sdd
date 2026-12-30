# Review de merge — feature 52-reconocer-funciones-y-alias-en-el-guard-y-rebasar-los-drafts-de-enforcement-desfasados

**Veredicto:** APPROVED

Ronda 1. `HEAD` `7317246`, `MERGE_HEAD` `eadfd3c` (`origin/main`, PR #75, feature 70), base común `e839b40`. Merge automático sin conflictos: `git ls-files -u` no imprime nada.

## Conjunto de cambios del merge
`N52` = `specs/52-reconocer-funciones-y-alias-en-el-guard-y-rebasar-los-drafts-de-enforcement-desfasados`;
`N70` = `specs/70-proteger-main-en-github-contra-el-push-directo-y-el-force-push`.

| Ruta | Lado (propio / fusionado / ambos) |
|------|-----------------------------------|
| `docs/enforcement.md` | ambos |
| `docs/index.md` | ambos |
| `docs/verification.md` | ambos |
| `AGENTS.md` | fusionado |
| `README.md` | fusionado |
| `docs/installation.md` | fusionado |
| `N70/` (`design.md`, `feature.json`, `history.md`, `process_implementer.md`, `process_reviewer.md`, `process_reviewer_merge.md`, `process_spec_author.md`, `requirements.md`, `tasks.md`) | fusionado |
| `.claude/agents/implementer.md` | propio |
| `.claude/agents/leader.md` | propio |
| `.claude/commands/sync-main.md` | propio |
| `.claude/hooks/guard.mjs` | propio |
| `.claude/skills/handoff/SKILL.md` | propio |
| `docs/protocol.md` | propio |
| `scripts/draft_flow.mjs` | propio |
| `N52/` (los mismos nueve archivos) | propio |

El árbol del índice (`git write-tree`) es `a5889893d81b72ba23baf97b42fb636b287fc05f`, el mismo que da `git merge-tree --write-tree HEAD MERGE_HEAD`: no se añadió nada a mano. El merge no cambia ningún archivo de `.claude/`, `scripts/`, `githooks/`, `.github/`, `harness.json` ni `init.sh` respecto de `HEAD`.

## Resoluciones (conjunto de resolución)
| Archivo / región | ¿Solo combina? | ¿Documento citado y respalda? | ¿Contradice requirements? |
|------------------|----------------|-------------------------------|---------------------------|
| `docs/enforcement.md` (combinado por git) | Sí: +48/-4 respecto de `HEAD` y +101/-4 respecto de `MERGE_HEAD`, las cifras de cada lado respecto de la base | No aplica: sin conflicto no hay decisión del merger | No. La 52 toca «Permisos por agente», «Funciones y alias definidos en el comando», «Draft de enforcement» y las dos primeras viñetas de «Limitaciones conocidas»; la 70, «Las 3 capas», la capa 3, «Commits, push y PR», «Salida de emergencia» y «Push que el guard no detecta» |
| `docs/index.md` (combinado por git) | Sí: +2/-1 respecto de `HEAD` y +4/-3 respecto de `MERGE_HEAD`, ídem | No aplica | No. Son entradas distintas |
| `docs/verification.md` (combinado por git) | Sí: +47/-0 respecto de `HEAD` y +40/-1 respecto de `MERGE_HEAD`, ídem | No aplica | No. La 52 cambia los puntos 3 y 9 de «Verificación del harness»; la 70 añade una sección propia detrás |
| `N52/history.md` (árbol de trabajo, sin añadir) | No es una resolución: el leader sustituye el marcador vacío de «Notas» por la nota de este merge | No aplica | No. La nota coincide con lo comprobado |

**Posible contradicción revisada.** La 70 mantiene que el guard no detecta cuatro formas de push, y la 52 amplió lo que el guard detecta. Se ejecutó el guard del árbol fusionado con un payload por stdin, como `leader` y como `implementer`:

| Caso | Esperado | Obtenido |
|------|----------|----------|
| El comando `git` en una variable | 0 | 0 en los dos |
| Continuación de línea entre las dos palabras, con `--force` | 0 | 0 en los dos |
| Texto sin comillas enviado a `sh` | 0 | 0 en los dos |
| Sustitución de proceso de entrada | 0 | 0 en los dos |
| Control: push directo a `main` | 2 | 2 en los dos |
| Control: el mismo push con una función definida en el comando (52 R5) | 2 | 2 en los dos |
| Control: el mismo push con un alias definido en el comando (52 R5) | 2 | 2 en los dos |

El texto de la 70 sigue siendo cierto con el guard de la 52.

## Archivos de enforcement en conflicto

ninguno

## Corrección del implementer (si es un informe del merge en curso)

No hay: no existen `process_implementer_merge.md` ni `process_merger.md`.

## Reglas del harness (si el merge afecta al harness)
Los archivos de un solo lado son idénticos a los de su lado, ya revisado. Se comprueban sobre el árbol fusionado los `R<n>` de las features 52 y 70 que se refieren a los archivos cambiados, y los de features anteriores que tocan los textos que trae este merge.

| Documento | R<n> o regla | ¿Se cumple? | Evidencia |
|-----------|--------------|-------------|-----------|
| Ajuste de GitHub | 70 R1, R2 | Sí | Consulta 1 de `docs/verification.md`: `deletion`, `non_fast_forward`, `pull_request 0`, `required_status_checks harness 15368` |
| Ajuste de GitHub | 70 R3, R4 | Sí | 0 aprobaciones; ruleset `30893905 proteger-main active`, con `bypass_actors: []`, `current_user_can_bypass: never` y `refs/heads/main` |
| `docs/installation.md` | 70 R6, R7 | Sí | «Proteger main en GitHub» (línea 44); el JSON define las reglas activas |
| `README.md` | 70 R8 | Sí | «Adoptarlo en un proyecto», paso 5; las features pasan al 6 |
| `docs/verification.md` | 70 R9 | Sí | «Protección de `main` en GitHub» (línea 773); las tres consultas dan lo esperado |
| `docs/enforcement.md` | 70 R10 a R14 | Sí | Fila de «Las 3 capas» (línea 31), sección propia (línea 825), «Salida de emergencia» y «Push que el guard no detecta», iguales a `design.md` §4.3 de la 70 |
| `AGENTS.md`, `docs/index.md` | 70 R15, R16 | Sí | Regla dura sobre los ajustes de GitHub; entradas `protección de main` y `Capa 3` |
| Alcance de la 70 | 70 R17 | Sí | Fuera de `N70/`, el lado fusionado solo trae los seis archivos permitidos |
| `.claude/hooks/guard.mjs` | 52 R1 a R11 | Sí | Archivo igual al de `HEAD`, aprobado en `process_reviewer.md`; `scripts/harness_common.mjs` es igual en los dos lados |
| `docs/verification.md` | 52 R12, R40 | Sí | Ocho filas de función y alias en el punto 3 (líneas 416-423) y punto 9 (línea 664) |
| `docs/enforcement.md` | 52 R13, R14 | Sí | «Funciones y alias definidos en el comando» (línea 272) y las dos primeras viñetas de «Limitaciones conocidas» |
| `scripts/draft_flow.mjs`, `.claude/agents/`, `docs/protocol.md` | 52 R15 a R38 | Sí | Iguales a los de `HEAD`; T26 a T28 en las líneas 79-81 de `docs/protocol.md` |
| `docs/enforcement.md`, `docs/index.md`, `.claude/commands/sync-main.md`, `.claude/skills/handoff/SKILL.md` | 52 R39 | Sí | Filas `stale`, `park` y `rebase` (líneas 1004-1006), «Draft pendiente desfasado» (línea 1016) y entradas `commit de apartado` y `draft desfasado` del índice |
| Cierre | 52 R45, 70 R18 | Sí | `./init.sh` con código 0; no existe `N52/draft/` |
| `AGENTS.md`, `docs/enforcement.md` | 64 R25, R27, R28, R34 | Sí | El push de la rama de la feature sigue siendo automático y el PR exige confirmación; lo nuevo solo afecta a `main` |
| `docs/enforcement.md` | 29 R59 (fila de la capa 3 y scope) | Sí | La fila «3. Chequeo en git» no cambia |
| `AGENTS.md` | 55, reglas de edición, commit y rutas absolutas | Sí | Las tres viñetas no cambian; la de la 70 se añade antes |
| `docs/installation.md` | 28 R22, R23 | Sí | Node.js >= 26, igual que `node-version` y `MIN_NODE_MAJOR` |
| `docs/installation.md` | 7, sin la marca `TBD` | Sí | `grep -n "TBD"`: sin salida, código 1 |
| `README.md` | 7 R33, 12 R25 | Sí | La lista de archivos y los pasos 1 a 4 no cambian |
| Textos retirados | 29 R15 | Sí | `grep -rn "harness o sistema"` sobre sus rutas: sin salida, código 1 |
| `docs/index.md` | `docs/conventions.md`, «Índice de referencias» | Sí | Están los términos de las dos features; `init`: 160 enlaces válidos |
| `docs/verification.md` | «Verificación del harness», puntos 3 a 6, 8 y 9 | No se exigen | El merge no cambia el guard, los hooks, los scripts, `harness.json` ni `.claude/settings.json` respecto de `HEAD` |

No hay reglas incumplidas, así que no hizo falta aplicar «Requisitos reemplazados».

## Marcadores de conflicto

`git diff --check` y `git diff --cached --check`: sin salida, código 0. La búsqueda de marcadores en el árbol no da resultados.

## ./init.sh

Ejecutado en el repositorio con el merge en curso: código 0, sin líneas `[FAIL]`; 36 features válidas, con la 52 y la 70 en `done`. Los únicos `[WARN]` son los diez de comandos `tbd` de `frontend/` y `backend/`.

## Draft de la feature

`node scripts/draft_flow.mjs check 52-reconocer-funciones-y-alias-en-el-guard-y-rebasar-los-drafts-de-enforcement-desfasados`, código 0:

```text
[OK]    draft de 52-reconocer-funciones-y-alias-en-el-guard-y-rebasar-los-drafts-de-enforcement-desfasados: sin cambios pendientes
```

No hay ningún `specs/*/draft/` versionado.
