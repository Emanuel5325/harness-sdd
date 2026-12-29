# Tasks — 31-definir-linter-formatter-y-ubicacion-de-los-tests-de-front-y-back

> `N=31-definir-linter-formatter-y-ubicacion-de-los-tests-de-front-y-back`. T1-T3 se escriben
> **solo en el draft** de enforcement; T4-T8, en su sitio. La primera ejecución del
> `implementer` termina con `**Resultado:** done` y el draft pendiente de promoción por el
> humano.

- [x] T1 — Draft de `scripts/init.mjs` (`node scripts/draft_flow.mjs add $N scripts/init.mjs`): tipos `lint` y `format`, tablas de textos, `reportDevCommand`, línea del proyecto inexistente y comentarios, según `design.md` §3. Cubre: R4, R5, R6, R7, R8, R9, R10, R11, R12, R13, R14, R15, R17, R30, R33.
- [x] T2 — Draft de `harness.json`: `lint` y `format` en `tbd` y `_comment`, según `design.md` §4.1. Cubre: R1, R2, R16, R33.
- [x] T3 — Draft de `.github/workflows/harness.yml`: comentario y nombre del paso, según `design.md` §4.2. Cubre: R18, R33.
- [x] T4 — `docs/verification.md` con los textos de `design.md` §5.1. Cubre: R3, R19, R20, R21, R24.
- [x] T5 — `docs/structure.md` (árbol y «Tests») con los textos de `design.md` §5.2. Cubre: R22, R25.
- [x] T6 — `docs/specs.md`, frase que presenta el ejemplo de `tasks.md`, según `design.md` §5.3. Cubre: R26.
- [x] T7 — `frontend/docs/conventions.md` y `backend/docs/conventions.md` con los textos de `design.md` §5.4. Cubre: R23, R27, R28, R29, R34.
- [x] T8 — `docs/architecture.md`, `README.md` y `docs/index.md` según `design.md` §5.5. Cubre: R31, R32.
- [x] T9 — Verificar: V1 y V2 en una raíz de `node scripts/draft_flow.mjs stage $N <dir>`; V3 y V4 sobre los archivos del draft; V5-V11 y V12 (antes) en el repositorio. Borrar los directorios temporales. Cubre: R1-R34.
- [x] T10 — `process_implementer.md`: sección «Draft de enforcement» y `## Trazabilidad` con al menos una fila por `R<n>`, el resultado de cada caso L1-L13 y «pendiente» en lo que depende de la promoción o del cierre. Cubre: R1-R35.
- [ ] T11 — La hacen el humano, el leader y el reviewer: el humano promueve el draft (línea de `node scripts/draft_flow.mjs command $N`), el leader comprueba V12 (después) y V2 y commitea con `Agente: humano`, y el reviewer repite V1-V12 y las registra en `process_reviewer.md`. La marca `[x]` la pone el `implementer` en la ejecución de cierre, tras el `APPROVED`. Cubre: R16, R33.
- [ ] T12 — Cierre: `node scripts/draft_flow.mjs check $N` con código 0, borrar `specs/$N/draft/` y `./init.sh` con código 0 (V13). Si `check` no sale con 0, no borrar nada y terminar `blocked`. Cubre: R35.
