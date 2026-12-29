# Review de merge — feature 31-definir-linter-formatter-y-ubicacion-de-los-tests-de-front-y-back

**Veredicto:** APPROVED

Merge de `origin/main` (`e5029da`, feature 64) sobre `ed7c946`, con base `e4a782e`. Sin archivos en
conflicto: no hay informe del merger ni del implementer para este merge. «31» y «64» son las
features de cada lado.

## Conjunto de cambios del merge
| Ruta | Lado (propio / fusionado / ambos) |
|------|-----------------------------------|
| `docs/index.md` | ambos |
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
| `docs/protocol.md` | fusionado |
| `specs/64-…/` (9 archivos) | fusionado |
| `.github/workflows/harness.yml` | propio |
| `README.md` | propio |
| `backend/docs/conventions.md` | propio |
| `frontend/docs/conventions.md` | propio |
| `docs/architecture.md` | propio |
| `docs/specs.md` | propio |
| `docs/structure.md` | propio |
| `harness.json` | propio |
| `scripts/init.mjs` | propio |
| `specs/31-…/` (8 archivos) | propio |

Comparé el blob del índice de cada ruta con el de su lado (`git rev-parse :<ruta>`): las de un solo
lado son idénticas a ese lado. Solo difieren de los dos `docs/index.md` y `docs/verification.md`.

## Resoluciones (conjunto de resolución)
| Archivo / región | ¿Solo combina? | ¿Documento citado y respalda? | ¿Contradice requirements? |
|------------------|----------------|-------------------------------|---------------------------|
| `docs/index.md` | Sí. Frente a `HEAD` solo añade lo de la 64 (+2 −1: `permissions.ask` y `push automático`); frente a `MERGE_HEAD`, solo lo de la 31 (+5 −3: `TBD`, `dev_command_timeout_seconds`, `dev_commands`, `format` y `lint`) | No aplica: fusión automática de git | No |
| `docs/verification.md` | Sí. Frente a `HEAD` solo añade lo de la 64 (+11 −2: título, `<rama>` y 7 filas de push); frente a `MERGE_HEAD`, solo lo de la 31 (+52 −22: comandos de cada proyecto, «Linter y formato», tabla de casos y ubicación de los tests) | No aplica: fusión automática de git | No |
| `specs/31-…/history.md` (árbol de trabajo, sin añadir) | Nota del leader sobre este merge; no es una resolución | No aplica | No |

Los recuentos coinciden con los de cada lado frente a la base (`git diff --numstat`): no se perdió ni
se añadió ninguna línea.

## Archivos de enforcement en conflicto

ninguno

## Corrección del implementer (si es un informe del merge en curso)

No aplica: no existe `process_implementer_merge.md`.

## Reglas del harness (si el merge afecta al harness)

El merge afecta al harness. Leí los `requirements.md` de la 31 y la 64 y los cambios de los dos lados
en los documentos. Los `R<n>` que solo dependen de archivos idénticos a un lado siguen como en la
revisión de su feature (las dos `APPROVED`).

| Documento | R<n> o regla | ¿Se cumple? | Evidencia |
|-----------|--------------|-------------|-----------|
| 31 | R1, R2 | Sí | `harness.json` idéntico a `HEAD`; `lint` y `format` en `tbd` en las dos entradas |
| 31 | R3, R19-R21 | Sí | `docs/verification.md` conserva declaración, orden, contrato, «Linter y formato» y las filas de la tabla de casos |
| 31 | R4-R15, R17, R30 | Sí | `scripts/init.mjs` idéntico a `HEAD`; `node --check` con código 0 |
| 31 | R16 | Sí | `./init.sh` imprime las diez líneas `[WARN]` y sale con 0 |
| 31 | R18, R31 | Sí | `harness.yml`, `docs/architecture.md` y `README.md` idénticos a `HEAD` |
| 31 | R22-R29 | Sí | `docs/structure.md`, `docs/specs.md` y los dos `conventions.md` idénticos a `HEAD`; `docs/verification.md:39` da `<entrada de dev_dirs>tests/` |
| 31 | R32 | Sí | `docs/index.md` tiene `format`, `lint` y las entradas actualizadas de `dev_commands` y `TBD` |
| 31 | R33-R35 | Sí | No existe `draft/`; el merge no toca `dev_dirs` fuera de los dos `conventions.md`; `./init.sh` con 0 |
| 64 | R1-R15, R24, R29, R30 | Sí | `leader.md`, `sync-main.md` y `SKILL.md` idénticos a `MERGE_HEAD` |
| 64 | R16-R20 | Sí | `guard.mjs` idéntico a `MERGE_HEAD`; humo del hook (abajo) |
| 64 | R21-R23 | Sí | `ask` solo tiene las tres reglas de `gh pr create`; `allow` incluye `Bash(git push -u origin *)` |
| 64 | R25-R28, R31 | Sí | `CLAUDE.md`, `AGENTS.md`, `protocol.md`, `enforcement.md` y `CHECKPOINTS.md` idénticos a `MERGE_HEAD` |
| 64 | R32 | Sí | `docs/index.md`: `permissions.ask` sin `git push` y entrada `push automático` |
| 64 | R33 | Sí | Las 7 filas de push están en `docs/verification.md` |
| 64 | R34 | Sí | La búsqueda en los documentos solo da el push pedido, la confirmación del PR y la regla nueva; lo que añade la 31 no habla del push |
| 64 | R35-R39 | Sí | No existe `draft/`; el guard es el mismo que se revisó en la 64; `./init.sh` con 0 |
| `docs/index.md` | Sus enlaces locales apuntan a archivos existentes | Sí | `init`: 152 enlaces correctos |
| `docs/verification.md` | Nadie cita la sección renombrada «Tests, cobertura y auditoría desde `init`» | Sí | `grep` fuera de `specs/` y `progress/`: sin salida, código 1 |

**Humo del hook** (`command` real de `PreToolUse`, payload por stdin, sobre el árbol fusionado y en la
rama de la 31). No es obligatorio, porque ningún archivo de enforcement está en conflicto. Lancé 16
casos, no la tabla completa:

- Las 7 filas de push de `docs/verification.md` dan su resultado esperado.
- Otros 8 casos (redirecciones, `sort -o`, `grep`, commit en una sustitución, `Write` y `Edit`) dan
  también el esperado.
- `Write` del `implementer` en `backend/tests/a.test.mjs` dio 0 y yo esperaba 2 por la regla de scope.
  Es correcto: la regla no se aplica con un merge en curso (`docs/enforcement.md`, «Regla de scope»).

## Marcadores de conflicto

Ninguno. `git diff --check` y `git diff --cached --check` salen con 0, y la búsqueda de marcadores en
los archivos versionados no da resultados.

## ./init.sh

Código 0: `[OK]    Entorno listo. Puedes empezar a trabajar.` Hay 30 features válidas, y los únicos
avisos son los diez de comandos `tbd`.

## Draft de la feature

`node scripts/draft_flow.mjs check 31-definir-linter-formatter-y-ubicacion-de-los-tests-de-front-y-back`,
código 0:

```
[OK]    draft de 31-definir-linter-formatter-y-ubicacion-de-los-tests-de-front-y-back: sin cambios pendientes
```

## Cambios requeridos (si aplica)

Ninguno.
