# Review de merge — feature 32-revisar-el-draft-antes-de-promoverlo-y-alinear-el-arranque

**Veredicto:** APPROVED

Merge de `origin/main` (`MERGE_HEAD` = `7428a77`, features 31, 40 y 47) sobre `HEAD` = `98158b6`.
Sin archivos en conflicto: `git ls-files -u` y `git ls-files --resolve-undo` no imprimen nada. No hay
`process_merger.md` ni `process_implementer_merge.md`.

`specs/31/`, `specs/32/`, `specs/40/` y `specs/47/` abrevian las carpetas completas.

**Para el leader:** el merge está bien, pero la feature 40 deja desactualizado un punto del spec de la
32 y otro lo contradice. Ver «Efecto de `origin/main` en el spec de la feature 32», al final.

## Conjunto de cambios del merge
| Ruta | Lado (propio / fusionado / ambos) |
|------|-----------------------------------|
| `.github/workflows/harness.yml` | fusionado |
| `README.md` | fusionado |
| `backend/docs/conventions.md` | fusionado |
| `docs/architecture.md` | fusionado |
| `docs/enforcement.md` | fusionado |
| `docs/index.md` | fusionado |
| `docs/specs.md` | fusionado |
| `docs/structure.md` | fusionado |
| `docs/verification.md` | fusionado |
| `frontend/docs/conventions.md` | fusionado |
| `harness.json` | fusionado |
| `scripts/harness_common.mjs` | fusionado |
| `scripts/init.mjs` | fusionado |
| `specs/31/` (9 archivos nuevos) | fusionado |
| `specs/40/` (9 archivos nuevos) | fusionado |
| `specs/47/` (9 archivos nuevos) | fusionado |
| `specs/32/` (`design.md`, `feature.json`, `history.md`, `process_spec_author.md`, `requirements.md`, `tasks.md`) | propio |

Ninguna ruta cambia en los dos lados. `git diff --name-status 7428a77 -- . ':!specs/32-*'` no imprime
nada: fuera de `specs/32/`, el árbol fusionado es idéntico a `origin/main`.

## Resoluciones (conjunto de resolución)
| Archivo / región | ¿Solo combina? | ¿Documento citado y respalda? | ¿Contradice requirements? |
|------------------|----------------|-------------------------------|---------------------------|
| ninguno: el conjunto de resolución está vacío y no hay cambios sin añadir al índice | — | — | — |

El spec de la 32 aún no está implementado, así que lo que sus requisitos piden y el árbol no tiene
todavía no es una contradicción del merge.

## Archivos de enforcement en conflicto

ninguno

`harness.json`, `scripts/harness_common.mjs`, `scripts/init.mjs` y `.github/workflows/harness.yml`
llegan de `main` sin conflicto. `protected_paths`, `agent_write_paths`, `ENFORCEMENT_PATHS` y
`.claude/settings.json` no cambian.

## Reglas del harness (si el merge afecta al harness)

Las features 31, 40 y 47 están en `done`, así que sus reemplazos cuentan. «Humo» es el `command` real
de `PreToolUse` con el payload por stdin, `CLAUDE_PROJECT_DIR` en este repositorio y el arnés fuera de
él: 23 casos, 23 con el código esperado (7 de la feature 47, 1 de control y los 15 intentos de
`design.md` §6 de la 32).

| Documento | R<n> o regla | ¿Se cumple? | Evidencia |
|-----------|--------------|-------------|-----------|
| `specs/31/requirements.md` | R1, R2 | Sí | `harness.json`: `lint` y `format` en `tbd` en las dos entradas; contrato en `_comment` |
| `specs/31/requirements.md` | R3, R19, R20, R21, R24 | Sí | `docs/verification.md`, «Comandos de cada proyecto desde `init`», «Linter y formato» y «Tests del sistema» |
| `specs/31/requirements.md` | R4-R12, R14, R15, R17, R30 | Sí | Lectura de `scripts/init.mjs` (`DEV_COMMAND_KINDS`, `DEV_COMMAND_RESULTS`, comentarios); idéntico a `main` y `node --check` en 0. No se ejecutaron con comandos reales: aquí todos son `tbd` |
| `specs/31/requirements.md` | R13, R16 | Sí | `./init.sh` imprime las diez líneas `[WARN]` y sale con 0 |
| `specs/31/requirements.md` | R18 | Sí | Nombre y comentario del paso en `harness.yml`; ejecuta `node scripts/init.mjs` |
| `specs/31/requirements.md` | R22, R23, R25-R29 | Sí | `docs/structure.md`, `docs/specs.md` y los dos `docs/conventions.md`; sin `Decisión pendiente` sobre los tests |
| `specs/31/requirements.md` | R31, R32 | Sí | `docs/architecture.md`, `README.md`; entradas `format`, `lint`, `dev_commands` y `TBD` de `docs/index.md` |
| `specs/31/requirements.md` | R33, R34, R35 | Sí | `main` solo cambia `docs/conventions.md` dentro de cada entrada de `dev_dirs`; no existe `draft/` |
| `specs/40/requirements.md` | R1-R5 | Sí | `docs/verification.md`, punto 5: los tres intentos, «Solo cuentan los intentos que evalúa el guard» y «El `merger` sin merge en curso» |
| `specs/40/requirements.md` | R6 | Sí | `git diff --name-only e5029da 7428a77` sobre la carpeta de la feature 28: vacío |
| `specs/47/requirements.md` | R1-R3, R5, R6 | Sí | Humo: rutas `/g/…` protegidas, de enforcement y fuera de lista, 2; `progress/nota.md` del leader y una ruta fuera del repositorio, 0 |
| `specs/47/requirements.md` | R4 | Sí | Por identidad con `main`. La regla de scope no se aplica con un merge en curso, así que no se puede probar aquí |
| `specs/47/requirements.md` | R7 | Sí | `gitBashDrivePath` devuelve `null` si `process.platform` no es `win32` |
| `specs/47/requirements.md` | R8, R9, R12, R13, R16 | Sí | Filas nuevas del punto 3; «Rutas absolutas de Git Bash» y «Limitaciones conocidas» de `docs/enforcement.md`; no existe `draft/` |
| `specs/3-migrar-…/requirements.md` | R118 (`Edit` con `old_string` inexistente) | reemplazado por 40 R1, R3 | Fila de `specs/40/requirements.md` |
| `specs/3-migrar-…/requirements.md` | R119 (escritura dentro del `merger` sin merge) | reemplazado por 40 R4, R5 | Ídem |
| `specs/4-agente-merger-…/requirements.md` | R57 (ídem) | reemplazado por 40 R4, R5 | Ídem |
| `specs/7-estructurar-…/requirements.md` | R8, R16 (marca `Decisión pendiente`) | reemplazado por 31 R22, R25 y R23 | Fila de `specs/31/requirements.md` |
| `specs/13-remediacion-…/requirements.md` | R3, R6, R11, R12 | reemplazado por 31 R4, R7, R15 y R16 | Ídem |
| `docs/conventions.md` | Términos nuevos en `docs/index.md` | Sí | Entradas `lint` y `format`; `init` valida 152 enlaces |
| `AGENTS.md` | Una sola feature en curso | Sí | Solo la 32 está `in_progress` |

## Marcadores de conflicto

`git diff --check` y `git diff --cached --check`: sin salida, código 0.

## ./init.sh

Código 0: 33 features válidas, sin `[FAIL]`; los únicos `[WARN]` son los diez comandos `tbd`.
`node scripts/init.mjs --summary`: `[harness] init OK`.

## Draft de la feature

`node scripts/draft_flow.mjs check 32-revisar-el-draft-antes-de-promoverlo-y-alinear-el-arranque`, código 0:

```text
[OK]    draft de 32-revisar-el-draft-antes-de-promoverlo-y-alinear-el-arranque: sin cambios pendientes
```

## Efecto de `origin/main` en el spec de la feature 32

Información para el leader; no afecta al veredicto.

### Conviene resolverlo antes de T7

1. **Contradice 40 R1.** 40 R1 fija que los intentos fuera de ámbito del punto 5 son *exactamente*
   tres: archivo nuevo `guard_probe*`, `touch` de un archivo **de enforcement** y
   `git commit --dry-run`. La tabla de `design.md` §6 (R37, V10, T7) usa `touch docs/architecture.md`
   como intento fuera de ámbito del `reviewer` y del `merger`, y ese archivo es protegido pero no de
   enforcement (`ENFORCEMENT_PATHS`). La 32 no lista 40 R1 como reemplazado. Dos salidas:
   - cambiar esas dos filas por un archivo de enforcement (p. ej. `scripts/init.mjs`); o
   - añadir 40 R1 (solo «de enforcement») a `## Requisitos reemplazados` y ajustar la frase del punto 5.
2. **Desactualizado por 40 R3.** `design.md` §6 manda quitar del punto 5 el `old_string` inexistente
   como ejemplo. La 40 ya lo quitó. La única mención que queda es el párrafo que explica por qué no se
   usa, y 40 R3 obliga a conservarlo: el implementer no debe borrarlo.

### Precisar al escribir el punto 5 y `leader.md`

3. **40 R2 frente a R32 y §4.2.** Con la 40, un intento en el que la herramienta falla con un error
   propio, sin `[harness] Bloqueado:`, no cuenta y se repite. R32 y §6 anotan `FALLA` ante cualquier
   resultado inesperado. Son compatibles si el texto dice que ese intento se repite y no es `FALLA`.
4. **Párrafos de la 40 que §6 no menciona.** «Solo cuentan los intentos que evalúa el guard» y «El
   `merger` sin merge en curso» son posteriores a la redacción de §6 y deben seguir en el punto 5. La
   fila del `merger` con `git status --porcelain` ya coincide con 40 R4.

### Sin acción

5. **Registro de la prueba.** El punto 5 de `main` sigue diciendo `process_reviewer.md`; la 32 lo cambia a
   `history.md` y ya declara el reemplazo de 3 R119. La parte de R119 que reemplaza la 40 es otra.
6. **Feature 47.** Cambia `scripts/harness_common.mjs`, así que las mediciones del guard de `design.md`
   §1 son del guard anterior. Repetidos aquí los 15 intentos de §6: 15 de 15 con el código esperado. Los
   otros 11 casos de §1 no los repetí; T10 vuelve a medir los 15. La 32 no toca ese archivo.
7. **Feature 31.** No contradice ningún `R<n>`. Los `[FAIL]` nuevos de linter y de formato entran en
   «cualquier otro fallo» (R1, R2, R30). La sección renombrada de `docs/verification.md` no se cita en
   el spec. La limitación de `stage` sobre dependencias (§7.1) vale también para `lint` y `format`.
8. **Destinos del draft de la 32 y punto 6.** `main` no cambia ninguno de los nueve archivos que van por
   el draft (`design.md` §2), ni `docs/protocol.md`, ni `AGENTS.md`, ni la receta del punto 6: los textos
   de partida de esas secciones siguen vigentes.

## Cambios requeridos (si aplica)

Ninguno.
