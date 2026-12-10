# Tasks — 202612100750-scope-en-la-importacion-de-user-stories

> Feature `harness`: sin tests; la evidencia es el arnés de `design.md` §7 y la matriz
> §9. Secuencia de `design.md` §8 (pregunta abierta Q1): T1-T8 se ejecutan con el
> merge de `origin/main` en curso, con el `implementer` en modo merge; T9-T13, tras el
> commit del merge, en modo normal. Los archivos de enforcement solo se escriben en
> `specs/202612100750-scope-en-la-importacion-de-user-stories/draft/` (versiones
> completas sobre el árbol fusionado).

## Modo merge (paso 2 de `design.md` §8)

- [ ] T1 — Escribir `draft/scripts/issue_import.mjs.draft`: base `merge-resolucion-26/issue_import.mjs` con las correcciones de `design.md` §5.1, los mensajes de §5.2, las firmas de §5.3 y las claves de §5.4. Cubre: R19, R20, R21, R22, R23, R24, R25, R26, R27, R28, R29, R32.
- [ ] T2 — Escribir `draft/_github/ISSUE_TEMPLATE/user-story.md.draft`: la plantilla de `origin/main` con la línea `- **Scope:** harness|app` de `design.md` §4.4. Cubre: R8, R30, R31.
- [ ] T3 — Escribir `draft/_claude/agents/leader.md.draft`: base `merge-resolucion-26/leader.md`, sin la frase duplicada del Caso A, paso 5, y con «Importar issues» de `design.md` §6.1. Cubre: R33, R34, R35, R36, R37, R41.
- [ ] T4 — Escribir `draft/_claude/commands/import-issue.md.draft` según `design.md` §6.2. Cubre: R38, R39, R40.
- [ ] T5 — Editar `docs/specs.md` («`feature.json`», «Scope de una feature», «Formato de una user story» y «Scope de un issue importado») según `design.md` §4.1 y §4.2. Cubre: R1, R2, R3, R4, R5, R6, R15, R16, R17, R18.
- [ ] T6 — Editar `docs/conventions.md`, «feature.json», según `design.md` §4.3. Cubre: R7.
- [ ] T7 — Editar `docs/user-stories.md` («Secciones», «Crear el issue», «Varios issues», «Importar», «Ejemplo completo») según `design.md` §4.5. Cubre: R9, R10, R11, R12, R13, R14.
- [ ] T8 — Ejecutar el arnés L1-L16 (`design.md` §7) con `<S>` = copia temporal del draft; anotar en `process_implementer_merge.md` los resultados, los archivos creados o modificados y el texto propuesto de `process_merger.md` (`design.md` §8, paso 3). Cubre: R20, R43, R44.

## Modo normal (pasos 6 y 7 de `design.md` §8)

- [ ] T9 — Repetir el arnés L1-L16 con `<S>` = el repositorio (draft ya promovido) y las regresiones de `design.md` §9. Cubre: R19, R20, R21, R22, R23, R24, R25, R26, R27, R28, R29, R30, R31, R32, R44.
- [ ] T10 — Ejecutar las inspecciones V1-V18 y V33-V42 de `design.md` §9 sobre los documentos, los agentes, la skill, la plantilla y este `requirements.md`. Cubre: R1, R2, R3, R4, R5, R6, R7, R8, R9, R10, R11, R12, R13, R14, R15, R16, R17, R18, R33, R34, R35, R36, R37, R38, R39, R40, R41, R42.
- [ ] T11 — Comprobar el merge y la promoción: V43, V46, V47 y V48 de `design.md` §9, y `node scripts/draft_flow.mjs check 202612100750-scope-en-la-importacion-de-user-stories` con código 0. Cubre: R43, R46, R47, R48.
- [ ] T12 — Escribir `process_implementer.md` con la sección `## Trazabilidad` en formato `harness` (una fila por `R<n>`, R1-R50, con comando o inspección, esperado y obtenido). Cubre: R44, R45.
- [ ] T13 — Cierre tras el `APPROVED` del reviewer: borrar `specs/202612100750-scope-en-la-importacion-de-user-stories/draft/`, ejecutar `./init.sh` (código 0), `"status": "done"` y entrada de Bitácora en `history.md`. Cubre: R49, R50.
