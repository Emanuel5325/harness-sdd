# Review de merge — feature 5-normalizar-el-esquema-de-feature-json

**Veredicto:** APPROVED

Ronda 2. Es el mismo merge de la ronda 1: `origin/main` (`MERGE_HEAD` = `b5c6283`,
«Merge pull request #15») sobre `HEAD` = `cd238e1`, en la rama
`5-normalizar-feature-json`. La base común es `f6ab3dc`.

La ronda 1 terminó en `NEEDS_HUMAN`. El merge en sí no tenía problemas: lo
causaban tres `R<n>` de features `done` que la decisión D1 de esta feature dejó
sin cumplir. El humano ya resolvió ese punto (ver «Confirmación humana»).

Estado comprobado en esta ronda:

- El lado fusionado no trae contenido: `git diff --name-only HEAD...MERGE_HEAD`
  sale vacío.
- El índice es idéntico a `HEAD`: `git diff --cached --name-only` sale vacío, y
  `git write-tree` da `3fbd7e3`, igual que `HEAD^{tree}`.
- En el árbol de trabajo hay solo dos cambios sin añadir. Uno es
  `specs/5-normalizar-el-esquema-de-feature-json/history.md`, con las notas del
  leader de la ronda 1 y la confirmación humana. El otro es este informe.
- No hubo archivos en conflicto. No existen `process_merger.md` ni
  `process_implementer_merge.md`.

## Confirmación humana (respuesta al NEEDS_HUMAN de la ronda 1)

- **Fecha:** 2026-12-07, en el chat. El leader transmitió la respuesta del humano
  al relanzar al reviewer.
- **Texto:** «confirmo la sustitución».
- **Alcance:** R10, R11 y R12 de esta feature sustituyen a
  `specs/202612051515-github-issue-import/requirements.md` R2 y a
  `specs/3-migrar-los-scripts-del-harness-de-python-a-node-js/requirements.md` R26
  y R39.
- **Dónde consta en el repo:** `specs/5-normalizar-el-esquema-de-feature-json/history.md`,
  «Sesión actual → Próximo paso»: «2026-12-07: el humano **confirmó** que R10-R12
  de esta feature sustituyen a esos tres requirements. Ronda 2 del reviewer.»
- **Comprobación de la correspondencia contra `requirements.md` de esta feature:**
  - R10 (D1) dice que la tabla de `init` tiene exactamente `order`, `status` y
    `name`. Sustituye a `3-migrar-…` R26, que pedía la tabla con `order`,
    `status`, `sdd` y `name`. Se cumple: la cabecera de `./init.sh` es
    `order  status       name`.
  - R11 (D1) dice que `issue_import.mjs` no escribe `sdd`. Sustituye a
    `202612051515-…` R2 y a `3-migrar-…` R39, que pedían `sdd: true`. Se cumple:
    `createFeature` en `scripts/issue_import.mjs:279-287` escribe `name`, `order`,
    `title`, `description`, `status`, `issue` y `acceptance`.
  - R12 (D1) dice que ningún `specs/*/feature.json` tiene `sdd`. Se cumple:
    `grep -l '"sdd"' specs/*/feature.json` termina con código 1 y sin salida.

Con esta confirmación, esos tres `R<n>` dejan de exigirse. No queda ninguna
regla del harness sin cumplir.

## Conjunto de cambios del merge

Es la unión de `git diff --name-only HEAD...MERGE_HEAD` (vacío) y
`git diff --name-only MERGE_HEAD...HEAD`. Es el mismo conjunto de la ronda 1.

| Ruta | Lado (propio / fusionado / ambos) |
|------|-----------------------------------|
| `.claude/agents/leader.md` | propio |
| `.claude/agents/spec_author.md` | propio |
| `AGENTS.md` | propio |
| `CHECKPOINTS.md` | propio |
| `CLAUDE.md` | propio |
| `docs/conventions.md` | propio |
| `docs/specs.md` | propio |
| `progress/history/_bootstrap.md` | propio |
| `scripts/init.mjs` | propio |
| `scripts/issue_import.mjs` | propio |
| `specs/202612051440-harness-guard/feature.json` | propio |
| `specs/202612051515-github-issue-import/feature.json` | propio |
| `specs/202612052042-fix-issue-import-acceptance/feature.json` | propio |
| `specs/3-migrar-los-scripts-del-harness-de-python-a-node-js/feature.json` | propio |
| `specs/4-agente-merger-para-resolver-conflictos-de-merge/feature.json` | propio |
| `specs/5-normalizar-el-esquema-de-feature-json/{design,feature,history,process_implementer,process_reviewer,process_spec_author,requirements,tasks}` | propio |

Todas las rutas son del lado propio y vienen de los commits `24964d9`, `cf5bd9d`
y `cd238e1` de esta feature. El reviewer de la feature los aprobó en
`process_reviewer.md`.

## Resoluciones (conjunto de resolución)

La intersección de `git diff --cached --name-only --no-renames` (vacío) y
`git diff --cached --name-only --no-renames MERGE_HEAD` está vacía. En el árbol
de trabajo sin añadir (`git status`) quedan `history.md` y este informe.

| Archivo / región | ¿Solo combina? | ¿Documento citado y respalda? | ¿Contradice requirements? |
|------------------|----------------|-------------------------------|---------------------------|
| `specs/5-normalizar-el-esquema-de-feature-json/history.md`, «Sesión actual → Notas» y «Próximo paso» (+12 líneas: nota del merge, bloqueo `NEEDS_HUMAN` y confirmación humana del 2026-12-07) | No es una resolución del merger. `git show MERGE_HEAD:<ruta>` no existe, porque la carpeta no está en `b5c6283`. Frente a `git show HEAD:<ruta>`, solo añade notas de sesión del leader. No cambia comportamiento | No hay `process_merger.md`. Lo respalda `docs/specs.md` §`history.md`: «Sesión actual» se actualiza mientras se trabaja. `harness.json` permite al `leader` escribir `specs/*/history.md` | No |

## Corrección del implementer (si es un informe del merge en curso)

No aplica: `process_implementer_merge.md` no existe.

## Reglas del harness (si el merge afecta al harness)

El merge afecta al harness: el conjunto de cambios incluye archivos del harness
fuera de `specs/` y `progress/` (`.claude/agents/*`, `AGENTS.md`,
`CHECKPOINTS.md`, `CLAUDE.md`, `docs/*`, `scripts/init.mjs` y
`scripts/issue_import.mjs`). Todo se comprobó sobre el árbol fusionado, que es
idéntico a `HEAD` (`3fbd7e3`) salvo las notas de `history.md`.

| Documento | R<n> o regla | ¿Se cumple? | Evidencia |
|-----------|--------------|-------------|-----------|
| `docs/specs.md` §Convenciones de nombres | `name` solo `[a-z0-9-]` con forma `<prefijo>-<slug>`; `init.sh` falla si no se cumple | Sí | `./init.sh` da 6 features válidas y código 0. Los casos que deben fallar están verificados en `process_reviewer.md` (V1-V4), sobre el mismo `scripts/init.mjs` |
| `docs/specs.md` §`feature.json` | `init.sh` falla si aparece un campo fuera de la tabla | Sí | `scripts/init.mjs:53` (`ALLOWED_FIELDS`) y `:175-179` (`[FAIL]` «campo no permitido»). Casos verificados en `process_reviewer.md` (V12) |
| `docs/specs.md` §`feature.json` | La tabla de campos es `name, order, title, description, status, acceptance, issue` | Sí | Coincide con `REQUIRED` + `issue` en `scripts/init.mjs:44-53` |
| `docs/specs.md` §backlog | La tabla de `./init.sh` tiene `order`, `status` y `name` | Sí | Cabecera de `./init.sh`: `order  status       name` |
| `docs/specs.md` Reglas fijas / `CHECKPOINTS.md` C6 / `AGENTS.md` / `CLAUDE.md` / `leader.md` / `spec_author.md` | Toda feature pasa por SDD; las que están en `spec_ready`, `in_progress` o `done` tienen los 3 archivos de spec | Sí | `scripts/init.mjs:185` lo exige según el estado. Las 6 features `done` tienen los 3 archivos |
| `docs/conventions.md` §feature.json y §Scripts | Campos vigentes; solo `node:*`; prefijos `[harness]`/`[FAIL]` | Sí | Inspección: la lista coincide con `ALLOWED_FIELDS`. El diff de `scripts/` no añade imports |
| `5-…` R5, R13 | Sin nombres anteriores ni menciones del flag `sdd` en los archivos del harness revisados | Sí | Los grep de la ronda 1 (V3 y R13) terminan con código 1. El árbol no ha cambiado desde entonces |
| `5-…` R8, R9, R10, R14, R27 | `init` sin `sdd`, archivos de spec según `status`, columnas, campo no vigente, `init` verde | Sí | `./init.sh` código 0. Código en `scripts/init.mjs:53,175-185,208-211` |
| `5-…` R11 | `issue_import.mjs` no escribe `sdd` | Sí | `scripts/issue_import.mjs:279-287` |
| `5-…` R12 | Ningún `specs/*/feature.json` tiene `sdd` | Sí | `grep -l '"sdd"' specs/*/feature.json` termina con código 1 |
| `5-…` R25 | Sin tests permanentes | Sí | No existe `tests/` |
| `5-…` R1-R4, R6, R7, R15-R24, R26 | Resto | Sí | Es el árbol que aprobó `process_reviewer.md`. El merge no cambia ninguna de esas rutas |
| `202612051515-github-issue-import` **R2** | `issue_import` crea `feature.json` con `sdd` igual a `true` | Sustituido | El humano confirmó el 2026-12-07 que R11 de esta feature lo sustituye (consta en `history.md`). R11 se cumple |
| `3-migrar-…` **R26** | La tabla de `init` tiene `order`, `status`, `sdd` y `name` | Sustituido | El humano confirmó el 2026-12-07 que R10 lo sustituye. R10 se cumple |
| `3-migrar-…` **R39** | `issue_import.mjs import <id>` crea `feature.json` con `sdd: true` | Sustituido | El humano confirmó el 2026-12-07 que R11 lo sustituye. R11 se cumple |
| `3-migrar-…` R27 | `[FAIL]` y código 1 si falta un campo requerido, el tipo es incorrecto, `name` no coincide con la carpeta o el estado no es válido | Sí | `scripts/init.mjs:172-181` |
| `3-migrar-…` R29 | `[FAIL]` si a una feature en `spec_ready`, `in_progress` o `done` le falta un archivo de spec | Sí (más estricto) | `scripts/init.mjs:185` lo exige a toda feature en esos estados |
| `3-migrar-…` R43; `202612051515-…` R16, R17 | `issue` es un entero positivo y no booleano, está documentado y validado | Sí | Fila `issue` en `docs/specs.md`. El lado propio no cambia esa validación |
| `202612052042-…` R21, R22 | El prefijo es `issue` si existe y un timestamp válido si no | Sí | `./init.sh` verde. El lado propio no cambia esa validación |
| `4-agente-merger-…` (árbol de `docs/specs.md`, `CHECKPOINTS.md` C2, mapa de `AGENTS.md`) | Se mantienen | Sí | El lado propio solo quita las menciones a `sdd`. Las líneas de la feature 4 siguen ahí |

Esta ronda tampoco repite los casos que mutan copias temporales: el guard bloquea
al reviewer los comandos que nombran rutas bajo `scripts/`. La evidencia sale de
`process_reviewer.md` (V1-V4, V12) y de la inspección del código citada arriba.

## Marcadores de conflicto

- `git diff --check`: sin salida, código 0.
- `git diff --cached --check`: sin salida, código 0.

## ./init.sh

`./init.sh` termina con código 0: 6 features válidas, todas `done`; tabla con
`order`, `status` y `name`; `[OK]    Entorno listo. Puedes empezar a trabajar.`

## Cambios requeridos (si aplica)

Ninguno. El merge no trae contenido de `origin/main`, no tiene conflictos ni
marcadores, `./init.sh` está verde y el humano confirmó que los tres `R<n>`
derogados quedan sustituidos.

Recomendación no bloqueante, ya dada en la ronda 1: anotar la derogación en
`specs/202612051515-github-issue-import/requirements.md` y en
`specs/3-migrar-los-scripts-del-harness-de-python-a-node-js/requirements.md`, o
fijar en `docs/specs.md` qué spec prevalece. Así un merge futuro no volverá a
disparar este `NEEDS_HUMAN`.
