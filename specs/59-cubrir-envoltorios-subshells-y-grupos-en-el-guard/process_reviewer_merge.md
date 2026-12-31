# Review de merge — feature 59-cubrir-envoltorios-subshells-y-grupos-en-el-guard

**Veredicto:** APPROVED

Ronda 2. Merge de `origin/main` (`7f07b65`) sobre `10cfdcb`, base `c16e765`.

La ronda 1 terminó en `NEEDS_HUMAN` por un único motivo: el R22 de esta feature deja de
cumplirse sobre el árbol fusionado. El humano aceptó commitear el merge así. El resto de la
revisión no ha cambiado y se cumple.

## Decisión del humano sobre R22

- **Registro:** `history.md`, «Sesión actual» > «Intervenciones del humano», última entrada
  (2026-12-30, `decisión`): se acepta commitear el merge con el R22 incumplido, para
  corregirlo al rehacer el spec ("acepto").
- **Por qué permite aprobar:** `NEEDS_HUMAN` detiene el merge para que decida el humano
  (`docs/index.md`, «Resultados de los informes»), y ya decidió. No declara R22 como reemplazado ni como
  cumplido: sigue incumplido y pendiente.
- **Alcance:** solo la viñeta «Funciones y alias que no se detectan» de
  `docs/enforcement.md` en este merge.

**Pendiente al rehacer el spec de la #59:** incluir esa viñeta entre los textos que se
corrigen. La línea 1228 (`timeout 5 rm "$1"` dentro de una función) será falsa al promover
el draft; la 1229 (`do`, `then`, `else` fuera de una función), al aplicar el criterio nuevo
del issue. Hasta entonces, la comprobación V4 de `design.md` §6.1
(`grep -n "#59" docs/enforcement.md`, sin salida) falla. La feature está en `spec_ready`, así
que su spec vuelve a pasar por la puerta de aprobación.

## Cambios desde la ronda 1

- Buscando los archivos trackeados con fecha posterior al informe de la ronda 1 solo aparece
  `specs/59-…/history.md`. Su diff son 5 líneas añadidas por el leader: tres notas y dos
  decisiones. Son correctas.
- `HEAD` y `MERGE_HEAD` son los mismos, y el árbol de trabajo solo difiere del índice en ese
  `history.md`.
- `process_merger.md` es anterior al informe de la ronda 1.

Repetí en esta ronda la comparación con los dos lados, los marcadores, R22, el draft y
`./init.sh`. No repetí las 65 filas del guard ni la revisión de los R<n> de las features 52,
68 y 70: sus archivos no han cambiado y mantengo los resultados de la ronda 1.

## Conjunto de cambios del merge

| Ruta | Lado (propio / fusionado / ambos) |
|------|-----------------------------------|
| `docs/enforcement.md`, `docs/verification.md` | ambos (en conflicto) |
| `.claude/agents/implementer.md`, `.claude/agents/leader.md`, `.claude/agents/reviewer.md` | fusionado |
| `.claude/commands/sync-main.md`, `.claude/hooks/guard.mjs`, `.claude/skills/handoff/SKILL.md` | fusionado |
| `AGENTS.md`, `README.md`, `docs/index.md`, `docs/installation.md`, `docs/protocol.md` | fusionado |
| `scripts/draft_flow.mjs` | fusionado |
| `specs/52-…/` (9 archivos), `specs/68-…/` (8), `specs/70-…/` (9) | fusionado |
| `specs/59-…/`: `design.md`, `feature.json`, `history.md`, `process_implementer.md`, `process_spec_author.md`, `requirements.md`, `tasks.md` | propio |

En el índice, fuera de los dos archivos en conflicto, lo único que difiere de `MERGE_HEAD`
son los 7 archivos propios de `specs/59-…/`.

## Resoluciones (conjunto de resolución)

| Archivo / región | ¿Solo combina? | ¿Documento citado y respalda? | ¿Contradice requirements? |
|------------------|----------------|-------------------------------|---------------------------|
| `docs/enforcement.md`, cierre de «Push que el guard no detecta» | Sí. Ninguna línea ajena a los dos lados | Sí. «dos formas»: #59 R22 y `design.md` §4.2 (el merger cita §4). Retirada del ejemplo de `main` y párrafo de la protección: #70 R12 | No |
| `docs/verification.md`, título de los casos obligatorios (línea 367) | Sí. Es la única línea que no está literal en un lado: une los dos añadidos con comas, registrado en «Ajustes sintácticos» | Sí. `design.md` §3.7 de la #52 y #59 R23 | No |
| `docs/verification.md`, filas finales de la tabla | Sí. 8 filas del lado fusionado y 17 del propio, sin cambios | Sí. #59 R23 y `design.md` §4.3 | No |

## Archivos de enforcement en conflicto

ninguno

## Reglas del harness (si el merge afecta al harness)

| Documento | R<n> o regla | ¿Se cumple? | Evidencia |
|-----------|--------------|-------------|-----------|
| #59 `requirements.md` | **R22** | **No. Incumplimiento aceptado por el humano, pendiente del spec rehecho** | `grep -n "#59" docs/enforcement.md`: líneas 1228 y 1229 (sin salida en `HEAD`). La viñeta llega de la #52 (R14), sin conflicto. Ninguna feature lista R22 como reemplazado |
| #59 `requirements.md` | R20, R21, R23 | Sí | Los textos de `design.md` §4.1, §4.2 y §4.3 siguen presentes |
| #59 `requirements.md` | R1-R18 y R29-R36 (comportamiento del guard) | Pendiente, igual que antes del merge | El cambio del guard está en el draft apartado. No lo causa el merge |
| #52 `requirements.md` | R1-R40 | Sí (ronda 1) | `guard.mjs`, `draft_flow.mjs` y los documentos fusionados sin conflicto son idénticos a `MERGE_HEAD`; sus textos y sus 8 filas siguen en los dos archivos resueltos |
| #68 `requirements.md` | R1, R2, R4 | Sí (ronda 1) | Prohibición en `verification.md`, `reviewer.md` e `implementer.md` |
| #70 `requirements.md` | R6-R16 | Sí (ronda 1) | Secciones en `installation.md`, `verification.md` y `enforcement.md`; `README.md`, `AGENTS.md` e `index.md` |
| #70 `requirements.md` | R1-R5 (ajuste en GitHub) | No aplica | No dependen de archivos del merge; no los consulté |
| `docs/verification.md`, punto 3 | Casos obligatorios del guard | Parcial, igual que antes del merge | Ver «Casos obligatorios» |

### Casos obligatorios

Resultados de la ronda 1, sobre copias fuera del repositorio:

| Guard | Resultado | Filas que no dan lo esperado |
|-------|-----------|------------------------------|
| El del árbol fusionado | 52/65 | 13, todas de envoltorios, `find`, `time`, subshells y grupos (#59) |
| El draft apartado (`b8c467c`) | 60/65 | 5, todas de funciones y alias (#52) |

Cada guard tiene solo su mitad. Hasta promover el draft rebasado, `docs/enforcement.md` y
`docs/verification.md` describen un análisis de envoltorios que el guard activo no hace; ya
era así en la rama antes del merge. Con el draft rebasado, las 65 filas deben dar lo
esperado.

## Marcadores de conflicto

`git diff --check` y `git diff --cached --check`: sin salida, código 0. No quedan rutas sin
fusionar.

## ./init.sh

Código 0, `[OK]    Entorno listo. Puedes empezar a trabajar.` Solo hay `[WARN]` por los
comandos `tbd` de `frontend/` y `backend/`.

## Draft de la feature

`node scripts/draft_flow.mjs check 59-cubrir-envoltorios-subshells-y-grupos-en-el-guard`,
código 0:

```text
[OK]    draft de 59-cubrir-envoltorios-subshells-y-grupos-en-el-guard: sin cambios pendientes
```

Sale con 0 porque el draft está apartado, no porque esté promovido. `b8c467c` es antecesor
de `HEAD` y contiene `draft/_claude/hooks/guard.mjs.draft`: `rebase` tiene que volver a
crearlo después del commit del merge y antes del push.
