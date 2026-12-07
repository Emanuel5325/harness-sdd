# Tasks — 7-estructurar-los-proyectos-con-frontend-y-backend

> Ámbito harness: **sin tests permanentes** (decisión del humano, 2026-12-07). Cada
> task se cierra con sus comprobaciones reproducibles de `design.md` §12,
> anotadas en `process_implementer.md` (comando o inspección, esperado y obtenido).
> Los scripts auxiliares y la raíz temporal viven en el scratchpad y no se
> versionan. Las tasks siguen las decisiones D1-D10 del humano (`design.md` §13).
> R5, R6 y R7 están retirados (D2) y no tienen task. No hay task de borrado:
> `src/` y `tests/` no existen en la raíz de esta rama ni están trackeados
> (`design.md` §2 y §8).

- [x] T1 — Crear `docs/structure.md` con las seis partes de `design.md` §5 («`docs/structure.md`»): árbol; proyectos de `dev_dirs` y regla documental de que `src/` y `tests/` no se usan en la raíz (sin validación de `init`); sección `## Tests` con la marca `Decisión pendiente` (ubicación exacta, decidida al generar la primera feature de desarrollo de la app); tabla de documentos obligatorios (igual a `BASE_FILES` de `docs/` + `DEV_DIR_DOCS`) con la definición de «documento TBD»; base de conocimiento (decisión B, índice único `docs/knowledge/index.md` sin `index.md` en `<d>docs/knowledge/`, organización, plantilla de módulo, quién la consulta y cuándo, quién la escribe). Cubre: R3, R4, R8, R24, R25, R27, R52.
- [x] T2 — Crear `docs/installation.md` completo y sin `TBD` (`design.md` §5): tabla `## Requisitos` con Node.js >= 20, git, `sh`, Claude Code y `gh`; sistemas soportados; `## Instalación` con los pasos de R19; remisión a `<d>docs/installation.md`. Cubre: R18, R19, R20.
- [x] T3 — Crear `docs/knowledge/index.md` (`design.md` §5): propósito (agentes y humanos la consultan ante una duda antes de inventar; índice único), remisión a `docs/structure.md` y tabla `## Módulos` (`Ámbito | Módulo | Archivo | Qué cubre`) con las filas `TBD` de `transversal`, `frontend/` y `backend/`. No crear ningún `<d>docs/knowledge/index.md`. Cubre: R23, R24.
- [x] T4 — Crear los cuatro documentos TBD de `frontend/docs/` con las plantillas exactas de `design.md` §5 (`architecture.md`, `conventions.md` con la `Decisión pendiente` en «Tests», `configuration.md`, `installation.md`). Cubre: R1, R14, R15, R16, R17, R21.
- [x] T5 — Crear los cuatro documentos TBD de `backend/docs/` con las mismas plantillas (`<nombre>` = `backend`). Cubre: R1, R14, R15, R16, R17, R21.
- [x] T6 — `scripts/init.mjs` (`design.md` §6): añadir los tres documentos nuevos de la raíz a `BASE_FILES`; constante `DEV_DIR_DOCS` (cuatro documentos); función `checkDevDirDocs`, llamada en `sectionSystem` solo con `status === "ok"`. Mensajes exactos de R47, R48 y R49. Ninguna comprobación de `src/` ni `tests/`. Sin cambios en `--tests`, `--summary` ni en el resto de secciones. Cubre: R47, R48, R49, R50, R51.
- [x] T7 — `docs/verification.md`: viñeta en «Tests del sistema» (viven dentro de su entrada de `dev_dirs`; ubicación exacta como decisión pendiente, remisión a `docs/structure.md`) y punto 1 de «Verificación del harness» con los documentos obligatorios de la raíz y de cada entrada. Cubre: R9, R45.
- [x] T8 — `docs/conventions.md`: quitar la fila `Tests` de «Nombres» y sustituir la sección «Tests» por la remisión a `docs/verification.md` y a `<d>docs/conventions.md`. Cubre: R10, R11.
- [x] T9 — `docs/specs.md`: ejemplos de `feature.json`, EARS y `tasks.md` con `backend/` (`design.md` §7) y el texto de «Trazabilidad (regla dura)». Cubre: R12, R13.
- [x] T10 — `docs/architecture.md`: fila «Estructura de proyectos» en «Componentes» y `<entrada de dev_dirs>docs/` en el principio 1. Cubre: R41, R42.
- [x] T11 — `AGENTS.md`: filas del mapa (§2) para `docs/structure.md`, `docs/installation.md`, `docs/knowledge/index.md` y `<entrada de dev_dirs>docs/`; regla de consulta antes de inventar en §3. Cubre: R30, R31.
- [x] T12 — `README.md`: «Requisitos de instalación» con enlaces y sin la lista; comentario de `./init.sh` en «Para empezar»; pasos 1 y 3 de «Adoptarlo en un proyecto» (incluido el ajuste de las filas por proyecto de `docs/knowledge/index.md`) y la indicación de que `src/` y `tests/` de la raíz no se usan; `frontend/`, `backend/` y docs nuevos en «Estructura». Cubre: R2, R22, R32, R33, R34.
- [x] T13 — `CHECKPOINTS.md`: C1 con los documentos obligatorios de `docs/structure.md`; C3 con la casilla del manifiesto de dependencias en la raíz. Cubre: R43, R44.
- [x] T14 — `.claude/agents/spec_author.md`, `implementer.md` y `reviewer.md`: paso 1 con los `<d>docs/` de las entradas que toque la feature; regla de consultar `docs/knowledge/index.md` (índice único) y los módulos que liste ante una duda; paso 5 del reviewer con `<d>docs/architecture.md` y `<d>docs/conventions.md`; ejemplo `<ruta>` en el paso 4.d del implementer. Cubre: R35, R36, R37, R40.
- [x] T15 — `.claude/agents/merger.md` (paso 3 y regla «Cada decisión cita un documento» con `<entrada de dev_dirs>docs/`) y `.claude/agents/leader.md` (explorers consultan primero `docs/knowledge/index.md`). Cubre: R38, R39.
- [x] T16 — Ejecutar V0-V27 de `design.md` §12 (salvo las retiradas V4 y V5) y registrarlas en `process_implementer.md`, una fila por `R<n>` no retirado, incluidas las inspecciones de R26, R28, R29, R46 y R53. Cubre: R26, R28, R29, R46, R53, R55.
- [x] T17 — Ejecutar `./init.sh` en verde (V28) y dejar en `process_implementer.md` el plan de commits de `design.md` §8 para el leader (commit con `Closes #7`; push y PR solo con confirmación del humano). Cubre: R54.
- [x] T18 — (reviewer) Repetir de forma independiente V0-V28 (salvo V4 y V5) y registrarlas en `process_reviewer.md`. La marca `[x]` el implementer al cerrar, tras el `APPROVED`. Cubre: R56.
