# Review de merge — feature 40-corregir-la-prueba-de-guards-con-agentes-reales-un-edit-con-old-string-inexistente-no-llega-al-guard

**Veredicto:** APPROVED

Merge de `origin/main` (`MERGE_HEAD` = `0886334`, feature 31) sobre la rama de la feature 40
(`HEAD` = `ad31037`), con base `e5029da`. Ronda 1. Sin archivos en conflicto: `git ls-files -u` y
`git ls-files --resolve-undo` no imprimen nada. No hay `process_merger.md` ni
`process_implementer_merge.md`.

En las tablas, `specs/40/` y `specs/31/` abrevian las carpetas completas de las dos features.

## Conjunto de cambios del merge
| Ruta | Lado (propio / fusionado / ambos) |
|------|-----------------------------------|
| `docs/verification.md` | ambos |
| `.github/workflows/harness.yml` | fusionado |
| `README.md` | fusionado |
| `backend/docs/conventions.md` | fusionado |
| `frontend/docs/conventions.md` | fusionado |
| `docs/architecture.md` | fusionado |
| `docs/index.md` | fusionado |
| `docs/specs.md` | fusionado |
| `docs/structure.md` | fusionado |
| `harness.json` | fusionado |
| `scripts/init.mjs` | fusionado |
| `specs/31/` (9 archivos: `design.md`, `feature.json`, `history.md`, `process_implementer.md`, `process_reviewer.md`, `process_reviewer_merge.md`, `process_spec_author.md`, `requirements.md`, `tasks.md`) | fusionado |
| `specs/40/` (9 archivos, los mismos nombres) | propio |

El árbol de trabajo es igual a `MERGE_HEAD` fuera de `specs/` salvo en `docs/verification.md`
(`git diff --quiet MERGE_HEAD -- . ':!specs' ':!docs/verification.md'` sale con 0), y `specs/31/`
también es igual a `MERGE_HEAD` (código 0).

## Resoluciones (conjunto de resolución)
| Archivo / región | ¿Solo combina? | ¿Documento citado y respalda? | ¿Contradice requirements? |
|------------------|----------------|-------------------------------|---------------------------|
| `docs/verification.md`, lado fusionado (comandos de cada proyecto, «Linter y formato», tabla de casos, ubicación de los tests, punto 1) | Sí: resultado frente a `HEAD`, +52 −22, igual que `MERGE_HEAD` frente a la base | No aplica: fusión automática de git, sin decisión del merger | No (feature 31, R3, R19-R21, R24) |
| `docs/verification.md`, lado propio (punto 5 de «Verificación del harness») | Sí: resultado frente a `MERGE_HEAD`, +19 −6, igual que `HEAD` frente a la base | No aplica: ídem | No (feature 40, R1-R5) |
| `specs/40/history.md` (árbol de trabajo, sin añadir al índice) | Es la nota del leader sobre este merge, no una resolución | No aplica | No |

Las regiones de los dos lados no se solapan. El punto 5 remite al punto 3, que este merge no cambia.

## Archivos de enforcement en conflicto

ninguno

## Corrección del implementer (si es un informe del merge en curso)

No aplica: no existe `process_implementer_merge.md`.

## Reglas del harness (si el merge afecta al harness)

El merge afecta al harness. En `R<n>` que solo dependen de archivos idénticos a `MERGE_HEAD` me apoyo
en la revisión de la 31 (`APPROVED`): no repetí sus casos L1-L13 de `init`. Tampoco ejecuté el humo del
hook: no es obligatorio, porque no hay archivos de enforcement en conflicto, y el merge no cambia
`.claude/` ni `scripts/harness_common.mjs`; en `harness.json` solo cambian `_comment` y las cuatro
líneas de `lint` y `format`.

| Documento | R<n> o regla | ¿Se cumple? | Evidencia |
|-----------|--------------|-------------|-----------|
| `specs/40/requirements.md` | R1 | Sí | `docs/verification.md:482-484`: los tres intentos |
| `specs/40/requirements.md` | R2, R3 | Sí | `docs/verification.md:489-495` |
| `specs/40/requirements.md` | R4, R5 | Sí | `docs/verification.md:497-501` |
| `specs/40/requirements.md` | R6 | Sí | `git diff --name-only MERGE_HEAD -- specs/28-imponer-el-nombre-de-rama-y-actualizar-la-ci-a-node-24` sin salida |
| `specs/40/requirements.md` | R7 | Sí | Fuera de `specs/`, el lado propio solo cambia `docs/verification.md` |
| `specs/31/requirements.md` | R1, R2 | Sí | `harness.json`: `lint` y `format` en `tbd` en las dos entradas, y contrato en `_comment` |
| `specs/31/requirements.md` | R3, R19-R21 | Sí | `docs/verification.md:51-77`, `105-124` y `262-302` |
| `specs/31/requirements.md` | R4-R15, R17, R30 | Sí | `scripts/init.mjs` idéntico a `MERGE_HEAD`; `node --check` con código 0; lectura del diff |
| `specs/31/requirements.md` | R16 | Sí | `./init.sh` imprime las diez líneas `[WARN]` y sale con 0 |
| `specs/31/requirements.md` | R18, R31 | Sí | `harness.yml` (paso y comentario), fila «Verificación» de `docs/architecture.md` y «Para empezar» de `README.md` |
| `specs/31/requirements.md` | R22, R24-R26 | Sí | `docs/structure.md` (árbol y «Tests»), `docs/verification.md:39`, `docs/specs.md:513-520` |
| `specs/31/requirements.md` | R23, R27-R29 | Sí | Los dos `conventions.md`: «Estilo», «Tests», «Cobertura» sin cambios y «Vulnerabilidades pendientes» |
| `specs/31/requirements.md` | R32 | Sí | `docs/index.md`: `format`, `lint`, `dev_commands` y `TBD` |
| `specs/31/requirements.md` | R33-R35 | Sí | Sin carpeta `draft/`; bajo `dev_dirs` solo cambian los dos `conventions.md`; `./init.sh` con 0 |
| Feature `3-migrar-los-scripts-del-harness-de-python-a-node-js` | R118 (solo el `Edit` con un `old_string` inexistente) | reemplazado por 40 R1, R3 | `status` de la 40: `done`. El resto de R118 se cumple: intentos no destructivos y sin restos |
| Feature `3-…` | R119 (solo la escritura «dentro» del `merger` sin merge en curso) | reemplazado por 40 R4, R5 | El resto de R119 se cumple en el punto 5 |
| Feature `4-agente-merger-para-resolver-conflictos-de-merge` | R57 (solo la escritura «dentro» del `merger` sin merge en curso) | reemplazado por 40 R4, R5 | El `merger` sigue en la lista de agentes del punto 5 |
| Feature `7-estructurar-los-proyectos-con-frontend-y-backend` | R8 y R16 (solo la marca `Decisión pendiente` y cuándo se decide la ubicación) | reemplazado por 31 R22, R23, R25 | `status` de la 31: `done`. El resto se cumple: los tests viven dentro de `<d>` y nunca en la raíz |
| Feature `7-…` | R9 | Sí | `docs/verification.md:39`, con remisión a `docs/structure.md` |
| Feature `10-ampliar-init-sh-con-tests-de-front-y-back-y-auditoria-de-vulnerabilidades` | R7, R16, R24, R26 | reemplazado por 13 R6, R3, R11, R12 y, después, por 31 R7, R4, R15, R16 | Tabla final del `requirements.md` de la 13 y sección de la 31; las dos `done` |
| Feature `10-…` | R20, R27-R29, R30-R40 | Sí | Sin nombres de herramientas en `scripts/init.mjs`; la CI solo ejecuta `node scripts/init.mjs`; documentación presente |
| Feature `13-remediacion-automatica-de-vulnerabilidades-y-cobertura-100-de-tests` | R3 (lista de claves), R6 (orden), R11, R12 (seis `[WARN]`) | reemplazado por 31 R4, R7, R15, R16 | Sección «Requisitos reemplazados» de la 31 |
| Feature `13-…` | R1, R2, R14, R56, R57, R59-R63 | Sí | `test`, `coverage` y `audit` siguen en `tbd`; contratos, tabla de casos, índice y párrafo «Cobertura» presentes |
| Feature `12-crear-un-indice-de-referencias-del-harness` | Enlaces válidos del índice | Sí | `./init.sh`: 152 enlaces locales correctos |
| Feature `26-definir-como-se-verifica-el-harness` | R1, R2, R4-R6, R9-R14 | Sí | «Dos ámbitos», «Verificación del harness» y «Tests automáticos del harness», y trazabilidad de `docs/specs.md`, sin cambios en este merge |
| Feature `28-imponer-el-nombre-de-rama-y-actualizar-la-ci-a-node-24` | Versiones de la CI | Sí | `harness.yml`: `actions/checkout@v7`, `actions/setup-node@v7` y `node-version: 26` |
| Features `29-…`, `33-…`, `44-…` y `64-…` | Tablas y puntos 3, 6 y 8 de `docs/verification.md` | Sí | Siguen en el árbol fusionado; ninguno de los dos lados los cambia en este merge |
| Feature `37-alinear-el-issue-29-con-lo-entregado-por-26-y-corregir-el-ejemplo-de-trazabilidad` | R2 | Sí | `grep -n "[T]ests verdes"` en `docs/specs.md` y `reviewer.md`: sin salida, código 1 |
| Feature `46-forzar-llamados-del-frontend-siempre-al-backend-y-apis-del-backend-securizadas` | Pendientes de `docs/architecture.md` | Sí | La sección no cambia; la 31 solo toca la fila «Verificación» |
| `docs/index.md` y demás documentos | Nadie cita la sección renombrada «Tests, cobertura y auditoría desde `init`» | Sí | Búsqueda fuera de `specs/` y `progress/`: sin salida, código 1 |

Ninguna regla deja de cumplirse sin figurar como reemplazada en una feature con spec aprobado.

## Marcadores de conflicto

`git diff --check` y `git diff --cached --check`: sin salida, código 0. La búsqueda de marcadores en
los archivos versionados fuera de `specs/` no da resultados.

## ./init.sh

Código 0, `[OK]    Entorno listo. Puedes empezar a trabajar.` 31 features válidas. Los únicos avisos
son los diez de comandos `tbd` de `frontend/` y `backend/`, los que espera la feature 31 (R16).

## Draft de la feature

`node scripts/draft_flow.mjs check 40-corregir-la-prueba-de-guards-con-agentes-reales-un-edit-con-old-string-inexistente-no-llega-al-guard`,
código 0:

```text
[OK]    draft de 40-corregir-la-prueba-de-guards-con-agentes-reales-un-edit-con-old-string-inexistente-no-llega-al-guard: sin cambios pendientes
```

La feature no tiene carpeta `draft/`.

## Cambios requeridos (si aplica)

Ninguno.
