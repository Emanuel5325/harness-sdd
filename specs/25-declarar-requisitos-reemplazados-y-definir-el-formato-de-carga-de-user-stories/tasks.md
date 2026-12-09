# Tasks — 25-declarar-requisitos-reemplazados-y-definir-el-formato-de-carga-de-user-stories

Ámbito **harness**: sin tests permanentes. Cada task deja anotada en
`process_implementer.md` la comprobación reproducible de sus `R<n>` (R62). Las
tasks T6-T13 y T18 escriben en `specs/<name>/draft/` (archivos de enforcement, design §2);
las demás editan su destino directamente.

## Documentación (rutas protegidas, no de enforcement)

- [ ] T1 — En `docs/specs.md`, añadir la sección «Requisitos reemplazados» (obligación, tabla con ejemplo, frase de «no reemplaza», definición y filas parciales, aprobación, títulos históricos equivalentes) y la frase de `## Requisitos reemplazados` en «Informes de los agentes» (design §3.1). Cubre: R1, R2, R3, R4, R5, R6, R8.
- [ ] T2 — En `docs/specs.md`, sustituir «Formato del body de un issue importable» por «Formato de una user story» (título, secciones obligatorias y opcionales, reconocimiento, criterio válido, formato de **Depende de**, tabla de volcado, errores, decisión de orden y dependencias con la importación del lote y `order` + 1, plantilla y guía) (design §4.1, §4.2). Cubre: R17, R18, R19, R20, R21, R22, R23, R24, R25, R26, R64.
- [ ] T3 — En `docs/protocol.md`, añadir la sección «Requisitos reemplazados» (quién completa, aprueba y usa; efecto con y sin fila; filas parciales) (design §3.3). Cubre: R15, R16.
- [ ] T4 — Crear `docs/user-stories.md` con título y body, secciones, criterios (1 aceptado, 3 o más rechazados), crear el issue con la plantilla, varios issues (crear primero las dependencias, citarlas como `#<n>`, importar el último y el lote que trae, con un ejemplo A ← B ← C y sus `order`), importación y reintento, y el ejemplo completo con título, un único bloque `markdown` y el `feature.json` resultante (design §7). Cubre: R29, R30, R31, R32, R33, R34, R35, R36, R37.
- [ ] T5 — Enlazar la guía y la plantilla: `README.md` (enlace, mención de la plantilla y lista de «Adoptarlo en un proyecto»), `docs/knowledge/index.md` (fuera de la tabla), `docs/index.md` (tres entradas y «Dónde se define» de `issue_import.mjs`), fila de `AGENTS.md` y árbol de `docs/structure.md`. Cubre: R38, R39, R40, R41, R42, R58.

## Draft de enforcement

- [ ] T6 — Copiar a `draft/` con `node scripts/draft_flow.mjs add <name> <ruta>` los cinco archivos existentes de design §2 (`scripts/issue_import.mjs`, `.claude/agents/{spec_author,leader,reviewer,merger}.md`, `.claude/commands/import-issue.md`). Cubre: R61.
- [ ] T7 — En `draft/scripts/issue_import.mjs.draft`, añadir `REQUIRED_SECTIONS`, `FORMAT_MSG`, `CRITERION_RE`, `normalizeHeading`, `formatProblems` (con los problemas de «Depende de»), `stripTitleLine`, `dependsOnValue` y `dependencies`; hacer que `isCriteriaHeading` use `normalizeHeading`; partir `createFeature` en `prepareFeature` y `writeFeature` conservando su firma, validar el formato tras el duplicado, escribir `description` con `stripTitleLine` y pasar `nextOrder` a máximo + 1, sin tocar los campos ni `extractAcceptance` (design §5). Cubre: R27, R28, R43, R44, R45, R46, R47, R48, R49, R50, R51, R64, R65, R66.
- [ ] T18 — En `draft/scripts/issue_import.mjs.draft`, pedir `state` en `fetchIssue`, añadir `topoOrder` e `importIssue` (lote por anchura, `[SKIP]` de importados y cerrados, problemas de formato de todo el lote, ciclo, `--name` solo para `<id>`, carpeta ocupada de una dependencia, `order` consecutivos, escritura al final con limpieza ante fallo de E/S) y hacer que `main` (`import`) la use e imprima `[SKIP]` y `[OK]` (design §5). Cubre: R27, R67, R68, R69, R70, R71, R72, R73, R74, R75, R76, R77, R78.
- [ ] T8 — Escribir `draft/_github/ISSUE_TEMPLATE/user-story.md.draft` con el contenido de design §6. Cubre: R52, R53, R54.
- [ ] T9 — En `draft/_claude/agents/spec_author.md.draft`, añadir el paso de buscar y completar `## Requisitos reemplazados` (también en relanzamientos y remediación) y la sección en la plantilla del informe (design §3.2). Cubre: R7, R8.
- [ ] T10 — En `draft/_claude/agents/leader.md.draft`, transmitir la sección `## Requisitos reemplazados` del informe al pedir la aprobación (Caso A) y describir en «Importar issues» el rechazo por formato y la importación del lote (dependencias, `[SKIP]`, atomicidad, carpeta ocupada de una dependencia, informar creadas y omitidas) (design §3.2, §5, R59). Cubre: R9, R60, R79.
- [ ] T11 — En `draft/_claude/agents/reviewer.md.draft`, aplicar en modo merge los reemplazos de features con spec aprobado del árbol fusionado (`reemplazado por …` sin `NEEDS_HUMAN`, `NEEDS_HUMAN` si no figura, sin `ESCALATE` por un `R<n>` listado, filas parciales) (design §3.2). Cubre: R10, R11, R12, R15.
- [ ] T12 — En `draft/_claude/agents/merger.md.draft`, partir «Contradicción con un requirement» en listado (resuelve y cita la fila) y no listado (`escalate`), con la regla de filas parciales (design §3.2). Cubre: R13, R14, R15.
- [ ] T13 — En `draft/_claude/commands/import-issue.md.draft`, ordenar que ante un rechazo por formato el leader informe el mensaje tal cual, no cree nada y pida corregir el issue según `docs/user-stories.md`, y describir la importación del lote con la misma conducta de T10. Cubre: R59, R79.

## Verificación, promoción y cierre

- [ ] T14 — Crear una raíz con `node scripts/draft_flow.mjs stage <name> <dir>` (fuera del repo) y ejecutar en ella las comprobaciones del importador de design §8 (todos los casos de la tabla, con la plantilla de T8, el ejemplo de T4 y un `fetch` falso para los lotes), anotando comando, esperado y obtenido en `process_implementer.md`. Cubre: R22, R27, R28, R43, R44, R45, R46, R47, R48, R49, R50, R51, R55, R56, R57, R64, R65, R66, R67, R68, R69, R70, R71, R72, R73, R74, R75, R76, R77, R78.
- [ ] T15 — Registrar en `process_implementer.md` una comprobación reproducible por cada `R<n>` (R1-R79), incluidas las inspecciones de documentación y agentes, y `./init.sh` en verde. Cubre: R62.
- [ ] T16 — Terminar `done` con el draft listo para que el leader pida al humano la promoción (`node scripts/draft_flow.mjs command <name>`); tras ella, `node scripts/draft_flow.mjs check <name>` termina con 0 y los destinos quedan en un commit con `Agente: humano`. Cubre: R61.
- [ ] T17 — Al cerrar la feature, borrar `specs/<name>/draft/` y comprobar `./init.sh` con código 0. Cubre: R63.
