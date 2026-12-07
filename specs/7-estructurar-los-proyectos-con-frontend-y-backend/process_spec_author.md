# Spec author — 7-estructurar-los-proyectos-con-frontend-y-backend

**Resultado:** `spec_ready` (segunda versión, con los cambios pedidos por el humano
el 2026-12-07). No hay bloqueo.

El spec sigue las decisiones del humano anotadas en `history.md` (2026-12-07):

- es **harness**: se verifica con comprobaciones reproducibles (`design.md` §12),
  sin tests;
- `frontend/` y `backend/` quedan sin código, con sus documentos en TBD; solo
  `docs/installation.md` (requisitos del harness) se completa;
- D1-D10 resueltas (`design.md` §13).

`requirements.md`: R1-R56 con numeración estable; R5, R6 y R7 retirados (D2).
`design.md`: inventario (§2), estructura objetivo (§3), base de conocimiento e
índice (§4), plantillas (§5), `init.mjs` (§6), documentos y agentes (§7),
verificación V0-V30 con V4 y V5 retiradas (§12), decisiones resueltas (§13).
`tasks.md`: T1-T18.

## Cambios de esta versión

### D2 — `src/` y `tests/` de la raíz no se validan

- Retirados R5, R6 y R7 (`init` fallaba si existían `src/` o `tests/`). Conservan
  su número sin texto normativo.
- R2 ya no comprueba la ausencia de los directorios: pasa a exigir que
  `README.md` > «Adoptarlo» diga que `src/` y `tests/` de la raíz no se usan (si
  el proyecto destino los tiene, su contenido pasa a la entrada de `dev_dirs` y se
  eliminan). Cubre la parte de C2 «se elimina `/tests` de la raíz en los
  proyectos destino».
- R4 queda como regla documental («no se usan»), sin «`init` lo comprueba».
- R45: el punto 1 de «Verificación del harness» ya no menciona `src/`/`tests/`.
- `design.md` §6: fuera `ROOT_FORBIDDEN_DIRS` y `checkRootDirs`; `init` solo
  añade `checkDevDirDocs` con `status === "ok"`.
- §12: retiradas V4 y V5; V2 pasa a ser la inspección de `README.md`; V6 y V7
  ya no crean `tests/` y solo verifican R51. §11: fuera los riesgos de un
  `tests/` sin trackear y de mayúsculas.
- Comprobado en esta rama: `ls -d src tests` falla para ambos y
  `git ls-files src tests` no imprime nada. **No hay nada que borrar**; se deja
  escrito en `design.md` §2 y §8 («Borrar: nada») y en la cabecera de `tasks.md`,
  sin task de borrado.

### D3 — Ubicación de los tests: decisión pendiente

- R8 (`docs/structure.md` > «Tests») y R16 (`<d>docs/conventions.md` > «Tests»)
  exigen la marca literal `Decisión pendiente`: la ubicación exacta dentro de
  `<d>` (y lo que dependa de ella) se decide al generar la primera feature de
  desarrollo de la app y se registra en `<d>docs/conventions.md`.
- Quitadas las menciones que atribuían esa decisión a `init-checks` (D3 de §13 y
  de este informe). `init-checks` conserva solo la ejecución de tests y la
  verificación de vulnerabilidades desde `init`/CI (§9).

### Índice único de la base de conocimiento (D10, nueva y ya resuelta)

- Único índice: `docs/knowledge/index.md`, con una tabla `## Módulos`
  (`Ámbito | Módulo | Archivo | Qué cubre`) y filas `TBD` para `transversal`,
  `frontend/` y `backend/`. No hay `index.md` en ningún `<d>docs/knowledge/`.
- D1 se mantiene: los archivos de módulo transversales van en `docs/knowledge/`
  y los de cada proyecto en `<d>docs/knowledge/`. Esas carpetas no se crean hasta
  el primer módulo (sin `.gitkeep`).
- Documentos obligatorios de cada `<d>`: de cinco a **cuatro** (`DEV_DIR_DOCS`).
  Total en `frontend/`+`backend/`: 8; con los 3 nuevos de la raíz, 11 rutas
  protegidas (R28).
- R24 pasa a exigir que `docs/structure.md` declare el índice único y que no
  haya `index.md` bajo `<d>docs/knowledge/` (V12 lo comprueba con `git ls-files`).
  R23, R25, R30, R33 y R36 ajustados.
- Se mantienen las reglas que hacen que **los agentes** consulten la base de
  conocimiento (R31, R36, R39): el criterio C5 del issue dice «para que los
  agentes la consulten ante dudas», así que no la consultan solo los humanos.
- `design.md` §4 añade la comparación «único / uno por proyecto», con las
  razones de la opción descartada que pidió el humano: autonomía de cada proyecto
  (se separa a otro repo con su índice) y menos conflictos de merge cuando
  features de `frontend/` y `backend/` añaden módulos en paralelo. Frente a eso,
  el índice único ahorra un salto y un documento obligatorio por proyecto. El
  riesgo de conflicto queda en §11.

## Revisión de la estructura actual

- **Ya contempla `frontend/` y `backend/`:** `harness.json` (`dev_dirs` y
  `protected_paths`, sin `src/` ni `tests/`), `scripts/init.mjs` (sección 5),
  `scripts/harness_common.mjs`, `docs/verification.md`, `docs/enforcement.md`,
  `docs/architecture.md` (principio 5), `reviewer.md` (modo merge, `<d>docs/`),
  la CI y `CHECKPOINTS.md` C4. La raíz no tiene `src/` ni `tests/`.
- **Aún asume `src/`/`tests/` o una estructura sin proyectos:** ejemplos y
  «Trazabilidad» de `docs/specs.md`; fila y sección «Tests» de
  `docs/conventions.md`; ejemplo `ls tests` de `implementer.md`; paso 1 de
  `spec_author`/`implementer`/`reviewer` (solo docs de la raíz); `merger.md`;
  `AGENTS.md` (mapa y «busca en `docs/`»); `README.md` («Estructura»,
  «Adoptarlo», «corre los tests»); `CHECKPOINTS.md` C1 y C3.
- **Sin cambios:** `init.sh`, `githooks/`, `.claude/settings.json`, `guard.mjs`,
  `harness_common.mjs`, `harness_gate.mjs`, `issue_import.mjs`,
  `branch_flow.mjs`, `.claude/commands/`, `CLAUDE.md`, `docs/enforcement.md`,
  la CI y `harness.json`.

## Duda nueva para el humano (no bloquea este spec)

**Dependencia de `init-checks`.** El issue #7 dice que esta feature «bloquea a
`init-checks` (necesita saber dónde están los tests de front y back)». Con D3, esta
feature ya no fija esa ubicación: la deja como decisión pendiente para la primera
feature de desarrollo de la app. Por tanto, `init-checks` no tendrá esa respuesta
al cerrarse esta feature. Opciones:

1. `init-checks` pasa a depender también de la primera feature de desarrollo de
   la app (se reordena el backlog o se actualiza su issue).
2. `init-checks` se diseña sin depender de la ubicación: p. ej. ejecuta el
   comando de tests que declare cada `<d>docs/conventions.md` o el manifiesto de
   cada proyecto.

No cambia nada de este spec; afecta al issue o al spec de `init-checks`.

## Fuera de alcance (posibles issues)

- Ejecutar los tests y la verificación de vulnerabilidades de cada proyecto desde
  `init` y la CI (feature `init-checks`; ver la duda anterior).
- `.gitignore` con `.env` y limpieza de restos de Python. Ningún agente puede
  escribir `.gitignore`: no está en `protected_paths` ni en ninguna lista de
  `agent_write_paths`, así que el guard lo bloquea. Hace falta una decisión del
  humano.
- Restos de Python en `CHECKPOINTS.md` (C3 `print()`, C5 `__pycache__`) y el texto
  «el bloque de tests pasa al 100%» de `AGENTS.md` §3.
