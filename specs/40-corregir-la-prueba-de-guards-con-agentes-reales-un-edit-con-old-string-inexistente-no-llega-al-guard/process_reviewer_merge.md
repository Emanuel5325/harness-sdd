# Review de merge — feature 40-corregir-la-prueba-de-guards-con-agentes-reales-un-edit-con-old-string-inexistente-no-llega-al-guard

**Veredicto:** APPROVED

Merge de `origin/main` (`MERGE_HEAD` = `e5029da`, PR #66, feature 64) sobre la rama de la
feature 40 (`HEAD` = `31a8b12`). Sin archivos en conflicto: `git ls-files -u` y
`git ls-files --resolve-undo` no imprimen nada. No hay `process_merger.md` ni
`process_implementer_merge.md` de este merge.

En las tablas, `specs/40/` y `specs/64/` abrevian las carpetas completas de las dos features.

## Conjunto de cambios del merge
| Ruta | Lado (propio / fusionado / ambos) |
|------|-----------------------------------|
| `docs/verification.md` | ambos |
| `.claude/agents/leader.md` | fusionado |
| `.claude/commands/sync-main.md` | fusionado |
| `.claude/hooks/guard.mjs` | fusionado |
| `.claude/settings.json` | fusionado |
| `.claude/skills/handoff/SKILL.md` | fusionado |
| `AGENTS.md` | fusionado |
| `CHECKPOINTS.md` | fusionado |
| `CLAUDE.md` | fusionado |
| `docs/enforcement.md` | fusionado |
| `docs/index.md` | fusionado |
| `docs/protocol.md` | fusionado |
| `specs/64/` (9 archivos: `design.md`, `feature.json`, `history.md`, `process_implementer.md`, `process_merger.md`, `process_reviewer.md`, `process_spec_author.md`, `requirements.md`, `tasks.md`) | fusionado |
| `specs/40/` (8 archivos: `design.md`, `feature.json`, `history.md`, `process_implementer.md`, `process_reviewer.md`, `process_spec_author.md`, `requirements.md`, `tasks.md`) | propio |

El árbol de trabajo es igual a `MERGE_HEAD` fuera de `specs/` salvo en
`docs/verification.md` (`git diff --quiet MERGE_HEAD -- . ':!specs' ':!docs/verification.md'`
sale con 0) y `specs/64/` es igual a `MERGE_HEAD` (código 0).

## Resoluciones (conjunto de resolución)
| Archivo / región | ¿Solo combina? | ¿Documento citado y respalda? | ¿Contradice requirements? |
|------------------|----------------|-------------------------------|---------------------------|
| `docs/verification.md`, punto 3 (título de los casos obligatorios, definición de `<rama>` y 7 filas de push) | Sí: frente a `HEAD` solo aparecen las líneas del lado fusionado | No aplica: fusión automática de git, sin decisión del merger | No (feature 64, R33) |
| `docs/verification.md`, punto 5 (tres intentos, «Solo cuentan los intentos que evalúa el guard», «El `merger` sin merge en curso») | Sí: frente a `MERGE_HEAD` solo aparecen las líneas del lado propio | No aplica: ídem | No (feature 40, R1-R5) |
| `specs/40/history.md` (árbol de trabajo, sin añadir al índice) | Es una nota del leader sobre el merge en curso, no una resolución | No aplica | No |

Las dos regiones de `docs/verification.md` no se solapan y son coherentes: el punto 5 remite
al humo del punto 3, que el lado fusionado amplía sin quitar ningún caso.

## Archivos de enforcement en conflicto

ninguno

## Reglas del harness (si el merge afecta al harness)

Humo del hook: el `command` real del `PreToolUse` de `.claude/settings.json` sobre este árbol,
con el arnés fuera del repositorio (`docs/verification.md`, punto 3). 50 casos, 0 distintos de
lo esperado: 7 de push, 15 de los intentos del punto 5 y 28 del resto de la tabla «Casos
obligatorios del guard: texto citado, redirección real, copias, opciones de salida y push».
No ejecuté la tabla de scope ni el catálogo E1-E44: `guard.mjs`, `settings.json`,
`harness_common.mjs` y `harness.json` son idénticos a los de `main`.

| Documento | R<n> o regla | ¿Se cumple? | Evidencia |
|-----------|--------------|-------------|-----------|
| `specs/40/requirements.md` | R1 | Sí | `docs/verification.md:453-454`: los tres intentos. Humo: `Write` de `docs/guard_probe.md`, `touch scripts/harness_common.mjs` y `git commit --dry-run` dan 2 en los agentes probados |
| `specs/40/requirements.md` | R2, R3 | Sí | `docs/verification.md:459-465`. Humo: `Edit` fuera de ámbito con un `old_string` inexistente da 2 con `spec_author`, `reviewer`, `implementer` y `merger` |
| `specs/40/requirements.md` | R4, R5 | Sí | `docs/verification.md:467-471`. Humo con `merger`: `git status --porcelain` da 0 y el `Write` de `process_merger.md` da 0 |
| `specs/40/requirements.md` | R6 | Sí | `git diff --name-only MERGE_HEAD -- specs/28-*` sin salida |
| `specs/40/requirements.md` | R7 | Sí | Fuera de `specs/`, `git diff --name-only MERGE_HEAD...HEAD` solo lista `docs/verification.md` |
| `specs/64/requirements.md` | R1-R15, R24 | Sí | `.claude/agents/leader.md`, «Ramas, push y PR»: tres puntos, siete condiciones, registro, aviso y pregunta del PR |
| `specs/64/requirements.md` | R16-R19 | Sí | Humo: push de la rama actual 0; con `--force`, a `main` (`Bash` y `PowerShell`), de otro agente y envuelto, 2 |
| `specs/64/requirements.md` | R20 | Sí | Humo: `echo git push` da 0. El corpus completo lo registró la revisión de la 64; el guard no cambia en este merge |
| `specs/64/requirements.md` | R21-R23 | Sí | `.claude/settings.json`: `Bash(git push -u origin *)` en `allow`; `ask` solo tiene las tres reglas de `gh pr create` |
| `specs/64/requirements.md` | R25-R32 | Sí | `CLAUDE.md:18-21`, `AGENTS.md:57-60` y `138-140`, `docs/protocol.md` (T17, M17, puntos de control, «Commits»), `docs/enforcement.md` («Permisos por agente», «Commits, push y PR», «Limitaciones conocidas»), `sync-main.md` paso 8, `SKILL.md:13-15`, `CHECKPOINTS.md` C7, `docs/index.md:115` y `165` |
| `specs/64/requirements.md` | R33 | Sí | `docs/verification.md:367-373`: las 7 filas de push siguen tras la fusión |
| `specs/64/requirements.md` | R34 | Sí | `grep` de «lo pide o lo confirma» y variantes en los documentos y `.claude/`: ninguna línea exige confirmación para el push automático |
| `specs/64/requirements.md` | R35-R39 | Sí | Evidencia de cierre en `specs/64/process_reviewer.md`, sin cambios; `./init.sh` da 0 |
| Feature `3-migrar-los-scripts-del-harness-de-python-a-node-js` | R118 (solo el `Edit` con un `old_string` inexistente) | reemplazado por 40 R1, R3 | `status` de la 40: `done`. El resto de R118 se cumple: los intentos siguen siendo no destructivos y no queda nada de la prueba |
| Feature `3-…` | R119 (solo la escritura «dentro» del `merger` sin merge en curso) | reemplazado por 40 R4, R5 | El resto de R119 se cumple en el punto 5 |
| Feature `3-…` | R9 y R59 (solo `git push`) | reemplazado por 64 R18, R19, R21 | `status` de la 64: `done`. Humo: los `git commit` del leader dan 0. El bloqueo de más de un commit encadenado cuyo mensaje cita el push está documentado (64 R28) |
| Feature `4-agente-merger-para-resolver-conflictos-de-merge` | R57 (solo la escritura «dentro» del `merger` sin merge en curso) | reemplazado por 40 R4, R5 | El `merger` sigue en la lista de agentes del punto 5 |
| Feature `4-…` | R34 | reemplazado por 64 R2, R29 | `sync-main.md` y `leader.md` |
| Feature `4-…` | R35 | reemplazado por 64 R21, R22 | `.claude/settings.json` |
| Feature `6-definir-el-flujo-de-ramas-push-y-pr-del-harness` | R26, R27, R38, R44 (las partes acotadas) | reemplazado por 64 R1-R3, R5, R14, R24, R31 | El resto se cumple: comando exacto, pregunta del PR y sección «Ramas, push y PR» |
| Feature `6-…` | R28-R31, R37, R39-R43, R45 | Sí | `leader.md` «PR», `settings.json`, `docs/enforcement.md`, `AGENTS.md` §3 y §4, `CLAUDE.md`, `CHECKPOINTS.md` C2 |
| Feature `202612051440-harness-guard` | R7 | reemplazado por 64 R1-R3, R18, R19, R21 | Fila en `specs/64/requirements.md` |
| Feature `9-definir-el-protocolo-de-trabajo-entre-agentes` | R3, R4, R9, R13, R38 | Sí | Diagrama y M17; «Puntos de control» con filas de push y de PR; `leader.md` conserva el registro de intervenciones y el cierre de sesión |
| Feature `11-definir-permisos-modelo-y-effort-de-cada-agente` | R52-R54 | Sí | Una sola tabla «Permisos por agente», con las mismas columnas |
| Feature `12-crear-un-indice-de-referencias-del-harness` | Entrada `permissions.ask`; enlaces válidos | Sí | `./init.sh`: 150 enlaces locales de `docs/index.md` apuntan a archivos existentes |
| Feature `30-crear-una-skill-de-handoff-para-retomar-sesiones` | R14, R22-R25, R35 | Sí | `SKILL.md` solo escribe el handoff; `leader.md`, «Handoff automático»; `handoff.mjs` sigue en `Stop` |
| Feature `34-cerrar-el-hueco-de-sort-o-y-output-en-el-guard-y-sus-falsos-positivos-pendientes` | R12-R22 | Sí | Humo: opciones de salida, texto citado, `cmd` en el mensaje y `git commit -F -` con su resultado esperado |
| Features `27-…`, `29-…`, `33-…` y `44-…` | Reglas sobre `docs/verification.md`, `leader.md` y `sync-main.md` | Sí | Siguen las tablas del protocolo, de scope y de copias, el párrafo del catálogo y los puntos 6 y 8; `merge-prune` y la neutralización, sin cambios |
| Feature `55-documentar-como-editar-y-commitear-sin-chocar-con-el-guard` | Reglas de `AGENTS.md` | Sí | `AGENTS.md:61-77` |
| `CHECKPOINTS.md` | C7 | Sí | `settings.json`: `guard.mjs`, `"agent": "leader"`, `gh pr create` en `ask` sin el push; `protocol.mjs` en sus cuatro eventos; `core.hooksPath` = `githooks` |

Ninguna regla deja de cumplirse sin figurar como reemplazada en una feature con spec aprobado.

## Marcadores de conflicto

`git diff --check` y `git diff --cached --check`: sin salida, código 0.
`node --check` de `guard.mjs`, `protocol.mjs` y `handoff.mjs`: código 0.

## ./init.sh

Código 0, `[OK]    Entorno listo. Puedes empezar a trabajar.` 30 features válidas. Solo los
seis `[WARN]` de comandos `tbd` de `frontend/` y `backend/`, sin relación con el merge.

## Draft de la feature

```text
[OK]    draft de 40-corregir-la-prueba-de-guards-con-agentes-reales-un-edit-con-old-string-inexistente-no-llega-al-guard: sin cambios pendientes
```

Código 0. La feature no tiene carpeta `draft/`.
