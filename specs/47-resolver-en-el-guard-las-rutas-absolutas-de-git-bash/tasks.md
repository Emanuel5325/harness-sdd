# Tasks — 47-resolver-en-el-guard-las-rutas-absolutas-de-git-bash

> Ámbito **harness**: sin tests. Cada task se verifica con las comprobaciones de
> `design.md` §6. `scripts/harness_common.mjs` solo se cambia en el draft. La parte del
> `reviewer` (R11, R15) va tras la promoción.

- [ ] T1 — Crear el draft con `node scripts/draft_flow.mjs add 47-resolver-en-el-guard-las-rutas-absolutas-de-git-bash scripts/harness_common.mjs`. Cubre: R14.
- [ ] T2 — En el draft, añadir `gitBashDrivePath` y `relativeInside` y cambiar `relativeToRoot` con el código de `design.md` §3. Cubre: R1, R2, R3, R4, R5, R6, R7.
- [ ] T3 — Añadir a `docs/enforcement.md` la subsección «Rutas absolutas de Git Bash» y la limitación de `design.md` §4.1. Cubre: R12, R13.
- [ ] T4 — Añadir a `docs/verification.md`, punto 3, la definición de `/<unidad>/<raíz>` y las filas de `design.md` §4.2 en las dos tablas. Cubre: R8, R9.
- [ ] T5 — En una raíz de `stage` con la rama de la feature activa, ejecutar `./init.sh`, el corpus de `design.md` §5 (V1), todos los casos obligatorios del guard y las filas E1-E44. Cubre: R1, R2, R3, R4, R5, R6, R8, R9, R10.
- [ ] T6 — Ejecutar la comparación diferencial de `design.md` §6.2 con el draft, antes de la promoción. Cubre: R10, R11.
- [ ] T7 — Escribir `process_implementer.md` con una comprobación por `R<n>`, los resultados de T5 y T6 y el draft pendiente de promover. Cubre: R10, R14.
- [ ] T8 — Ejecución de cierre, tras la promoción del humano y el `APPROVED`: `check` en 0, borrar `specs/47-resolver-en-el-guard-las-rutas-absolutas-de-git-bash/draft/` y `./init.sh` en 0. Cubre: R14, R16.
