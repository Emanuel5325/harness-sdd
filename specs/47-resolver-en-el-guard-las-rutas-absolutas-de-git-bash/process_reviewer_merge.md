# Review de merge — feature 47-resolver-en-el-guard-las-rutas-absolutas-de-git-bash

**Veredicto:** APPROVED

Merge de `origin/main` (`bed40c4`) sobre `ba847f6`, base `e5029da`, sin commitear. Sin
archivos en conflicto (`git ls-files -u` y `git ls-files --resolve-undo` vacíos), así que no
hay `process_merger.md`. Tampoco hay `process_implementer_merge.md`. No hay cambios requeridos.

`<B>` es la raíz escrita como en Git Bash. `<copia>` es una copia del árbol fusionado en la
carpeta temporal de la sesión (unidad `C:`), con repositorio propio y sin merge en curso.

## Conjunto de cambios del merge
| Ruta | Lado (propio / fusionado / ambos) |
|------|-----------------------------------|
| `docs/verification.md` | ambos |
| `docs/enforcement.md` | propio |
| `scripts/harness_common.mjs` | propio |
| `specs/47-…/` (`design.md`, `feature.json`, `history.md`, `process_implementer.md`, `process_reviewer.md`, `process_spec_author.md`, `requirements.md`, `tasks.md`) | propio |
| `.github/workflows/harness.yml` | fusionado |
| `README.md` | fusionado |
| `backend/docs/conventions.md` | fusionado |
| `docs/architecture.md` | fusionado |
| `docs/index.md` | fusionado |
| `docs/specs.md` | fusionado |
| `docs/structure.md` | fusionado |
| `frontend/docs/conventions.md` | fusionado |
| `harness.json` | fusionado |
| `scripts/init.mjs` | fusionado |
| `specs/31-…/` (nueve archivos) | fusionado |
| `specs/40-…/` (nueve archivos) | fusionado |

Cada archivo de un solo lado es idéntico a la versión de ese lado (`git diff --quiet` contra
`HEAD` o `MERGE_HEAD`), salvo `specs/47-…/history.md`, que tiene la nota del leader sobre este
merge.

## Resoluciones (conjunto de resolución)
| Archivo / región | ¿Solo combina? | ¿Documento citado y respalda? | ¿Contradice requirements? |
|------------------|----------------|-------------------------------|---------------------------|
| `docs/verification.md` (fusión automática de git) | Sí. Las líneas que cambia respecto de `HEAD` son exactamente las que cambió `main` desde la base, y las que cambia respecto de `MERGE_HEAD`, exactamente las de esta feature | No aplica: sin conflicto no hay decisión del merger | No |
| `specs/47-…/history.md` (árbol de trabajo, sin añadir) | Sustituye el `_—_` de «Notas» por la nota del leader sobre este merge | No aplica: es la bitácora del leader | No |

En `docs/verification.md` las regiones no se pisan. Esta feature cambia las dos tablas del
punto 3. De `main` llegan los comandos `lint` y `format` y la ubicación de los tests (31), y
el punto 5 (40). Leído entero, el documento es coherente y no tiene secciones repetidas.

## Archivos de enforcement en conflicto

ninguno

`main` cambia tres sin conflicto: `.github/workflows/harness.yml`, `harness.json` y
`scripts/init.mjs`. En `harness.json` solo cambian `_comment` y las claves `lint` y `format`
de `dev_commands`; `protected_paths`, `agent_write_paths` y `dev_dirs` quedan igual.

## Reglas del harness (si el merge afecta al harness)

### Comprobaciones ejecutadas

El humo lanza el `command` real de `PreToolUse` de `.claude/settings.json`. Los casos se leen
de las tablas versionadas del árbol fusionado.

| Conjunto | Raíz | Resultado |
|----------|------|-----------|
| Casos obligatorios «texto citado…», con las seis filas de Git Bash | Repositorio | 41/41 |
| Catálogo de copias E1-E44 | Repositorio | 44/44 |
| Corpus K01-K51 de la feature 47 | Repositorio, con el merge en curso | 36/38: K14 y K15 dan 0 (ver abajo) |
| Corpus K01-K51 de la feature 47 | `<copia>` | 38/38 |
| Casos obligatorios de scope, con la fila de Git Bash | `<copia>` con `1-app` y `2-harness` | 11/11 |
| `Edit` y `Write` sobre `scripts/init.mjs`, `harness.json`, `docs/specs.md` y `docs/verification.md`; los tres primeros con ruta relativa, `G:/…` y `<B>/…` | Repositorio | 31/31 |
| Reglas del punto 5 que llegan de la 40: `Write` del `merger` de su `process_merger.md` (0), su `git status --porcelain` (0) y `Edit` fuera de ámbito con `old_string` inexistente (2) | Repositorio y `<copia>` | 8/8 |

**K14 y K15 no son una regresión.** Son la regla de scope, que no se aplica con un merge en
curso (`docs/enforcement.md`, «Regla de scope»). En el repositorio dan 0 igual con la ruta
relativa, con `G:/…` y con `<B>/…`; en `<copia>` las tres formas dan 2, `regla de scope`.

`scripts/init.mjs` de `main` con `scripts/harness_common.mjs` de esta feature, en `<copia>`:

| Caso en `frontend/` | Resultado |
|---------------------|-----------|
| Los cinco comandos en `tbd` | Cinco `[WARN]`, código 0 |
| `test`, `coverage`, `lint` y `format` en verde | Cuatro `[OK]` en ese orden, código 0 |
| `lint` y `format` fallan | Dos `[FAIL]`, cada uno con la salida del comando, código 1 |
| `lint` falla con `--summary` | `[FAIL]`, código 1 |
| `lint` con una herramienta inexistente | `[FAIL]` de código 127, código 1 |
| Sin `lint` ni `format` | Un `[FAIL]` por clave, código 1 |
| Clave no permitida | `[FAIL]  harness.json: dev_commands inválido: …`, código 1 |

No probé el tiempo máximo, la falta de `sh` ni el proyecto inexistente: `scripts/init.mjs` es
idéntico al de `main`, ya revisado en la feature 31.

### Requisitos y reglas
| Documento | R<n> o regla | ¿Se cumple? | Evidencia |
|-----------|--------------|-------------|-----------|
| `specs/47-…/requirements.md` | R1-R6, R10 | Sí | Humo del corpus y de las tablas |
| `specs/47-…/requirements.md` | R7 | Sí | `gitBashDrivePath` devuelve `null` si no es `win32`; el código es literalmente el de design §3 |
| `specs/47-…/requirements.md` | R8, R9 | Sí | Las siete filas de design §4.2 están una vez cada una, idénticas |
| `specs/47-…/requirements.md` | R11, R15 | Sí | Registrados en `process_reviewer.md`. El merge no cambia el guard, `scripts/harness_common.mjs`, `protected_paths` ni `agent_write_paths`, así que no exige repetir la comparación diferencial ni la prueba con agentes reales |
| `specs/47-…/requirements.md` | R12, R13 | Sí | Textos de design §4.1, literales y R12 en su sitio |
| `specs/47-…/requirements.md` | R14, R16 | Sí | `check` en 0; no existe `draft/`; `./init.sh` en 0 |
| `specs/31-…/requirements.md` | R1-R5 | Sí | `harness.json`, `docs/verification.md` y los casos de `init` |
| `specs/31-…/requirements.md` | R6-R17 | Sí | Casos de `init` de la tabla anterior y las diez líneas `[WARN]` de `./init.sh`; lo no probado se apoya en la identidad con `main` |
| `specs/31-…/requirements.md` | R18 | Sí | `.github/workflows/harness.yml`, idéntico a `main` |
| `specs/31-…/requirements.md` | R19-R21, R24 | Sí | `docs/verification.md`, «Linter y formato» y «Tests del sistema», íntegros tras la fusión |
| `specs/31-…/requirements.md` | R22, R23, R25-R32 | Sí | `docs/structure.md`, `docs/specs.md`, los dos `docs/conventions.md`, `scripts/init.mjs`, `docs/architecture.md`, `README.md` y `docs/index.md`, idénticos a `main` |
| `specs/31-…/requirements.md` | R33-R35 | Sí | No hay `draft/`; en `dev_dirs` solo llegan los dos `docs/conventions.md` |
| `specs/40-…/requirements.md` | R1-R5 | Sí | Punto 5 de `docs/verification.md`, íntegro, y el humo de sus reglas |
| `specs/40-…/requirements.md` | R6, R7 | Sí | El merge no trae cambios en `specs/28-…/` |
| `docs/verification.md` | Punto 5: solo cuentan los intentos que evalúa el guard (regla nueva de la 40) | Sí | La prueba de la 47 ya la cumple: sin `Edit` con `old_string` inexistente, y el intento dentro de ámbito del `merger` fue `git status --porcelain` |
| `docs/verification.md` | Punto 3: tablas y catálogo de copias | Sí | Humo de arriba |
| `docs/enforcement.md` | «Rutas absolutas de Git Bash», «Regla de scope» y «Archivos de enforcement» | Sí | Humo de arriba; la lista de archivos de enforcement no cambia |
| `docs/index.md` | Enlaces y secciones citadas | Sí | `./init.sh`: 152 enlaces válidos; existen «Comandos de cada proyecto desde `init`» y «Linter y formato» |
| `docs/architecture.md`, `docs/structure.md`, `docs/specs.md`, `README.md`, `backend/docs/conventions.md`, `frontend/docs/conventions.md` | Lo que dicen de `init`, `dev_commands` y los tests | Sí | Coinciden con `scripts/init.mjs` y `harness.json`; no quedan citas al título anterior de la sección |

Ningún `R<n>` deja de cumplirse, así que no hizo falta aplicar «Requisitos reemplazados».

## Marcadores de conflicto

Ninguno. `git diff --check` y `git diff --cached --check` salen con 0 y sin salida; tampoco
hay marcadores al buscarlos en los archivos del conjunto.

## ./init.sh

Código 0, `[OK]    Entorno listo. Puedes empezar a trabajar.` 32 features válidas. Los únicos
avisos son los diez `[WARN]` de comandos `tbd` de `frontend/` y `backend/`, que son los
esperados.

## Draft de la feature

`node scripts/draft_flow.mjs check 47-resolver-en-el-guard-las-rutas-absolutas-de-git-bash`,
código 0:

```
[OK]    draft de 47-resolver-en-el-guard-las-rutas-absolutas-de-git-bash: sin cambios pendientes
```

## Notas para el leader

- `specs/47-…/history.md` tiene la nota de este merge sin añadir al índice: hay que añadirla,
  junto con este informe, antes del commit.
- El guard me bloqueó un `node -e` de solo lectura que citaba `harness.json`. Es el
  comportamiento documentado para intérpretes inline; lo sustituí por `git diff`.
