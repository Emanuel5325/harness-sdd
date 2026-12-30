# Tasks — 59-cubrir-envoltorios-subshells-y-grupos-en-el-guard

> Ámbito **harness**: sin tests. Cada task se verifica con las comprobaciones de
> `design.md` §6. `.claude/hooks/guard.mjs` solo se cambia en el draft. `<name>` es el
> nombre de esta feature. T15-T17 vienen del pedido de cambio y se hacen después de T6.

- [x] T1 — Crear el draft con `node scripts/draft_flow.mjs add <name> .claude/hooks/guard.mjs`. Cubre: R24.
- [x] T2 — En el draft, añadir `WRAPPERS`, `wrapperCommands`, `findCommands`, `wrappedSegments` y sus auxiliares (`design.md` §3 y §9). Cubre: R1, R2, R3, R4, R5, R6, R9.
- [x] T3 — En el draft, añadir `GROUP_SPLIT` y `groupSegments`, la vista `view` de `neutralizeBash` y los segmentos y redirecciones adicionales de `bashAnalysis`. Cubre: R10, R13, R15, R16.
- [x] T4 — En el draft, buscar en `neutralizeBash` el shell o el intérprete también tras un envoltorio, en un subshell o en un grupo. Cubre: R7.
- [x] T5 — En el draft, añadir a `powershellAnalysis` lo que hay entre paréntesis y tras un envoltorio. Cubre: R8, R11, R14.
- [x] T6 — En el draft, añadir `afterReservedWords` y usarla en `controlSegments`, con `groupSegments` sobre el texto crudo. Cubre: R10, R11, R12.
- [x] T15 — En el draft, añadir los demás envoltorios: sus entradas de `WRAPPERS`, `OTHER_WRAPPERS`, `prefix` en `stripPrefix` y `stripTokens`, el comando como texto de `env -S` y `su -c`, la variable delante del comando, y `parallel` y `su` en `EXEC_CONSUMERS`. Cubre: R29, R30, R31, R32, R36.
- [x] T16 — En el draft, añadir `ownWrite` y usarla en `findCommands` (`-delete`, `-fprint`, `-fprint0`, `-fprintf`, `-fls`) y en `wrapperCommands` (`time -o`). Cubre: R33, R34.
- [x] T17 — En el draft, añadir el tope `MAX_WRAPPED` de `wrappedSegments`. Cubre: R35.
- [x] T7 — `docs/enforcement.md`: textos de `design.md` §4.1. Cubre: R20.
- [x] T8 — `docs/enforcement.md`, «Limitaciones conocidas»: quitar lo que ya se detecta y añadir las viñetas de `design.md` §4.2. Cubre: R21, R22.
- [x] T9 — `docs/verification.md`, punto 3: título y filas de `design.md` §4.3. Cubre: R23.
- [x] T10 — En una raíz de `stage` con la rama de la feature activa, ejecutar `./init.sh`, el corpus de `design.md` §5 (con los ejemplos de §5.3), los dos casos de V11, los corpus anteriores, los casos obligatorios y las filas E1-E44. Cubre: R17, R18, R21, R25, R35.
- [x] T11 — Ejecutar la comparación diferencial de `design.md` §6.2 con el draft y borrar después los directorios temporales con su ruta absoluta. Cubre: R16, R19.
- [x] T12 — Escribir `process_implementer.md` con el draft pendiente, los resultados de T10 y T11 y una fila de trazabilidad por `R<n>`. Cubre: R19, R24, R25, R27.
- [ ] T13 — La hacen el humano y el leader, tras el `APPROVED`: promoción y comprobación posterior con la prueba de `design.md` §6.3. La marca `[x]` la pone el `implementer` en la ejecución de cierre. Cubre: R24, R26.
- [ ] T14 — Cierre, tras la nota `OK`: `node scripts/draft_flow.mjs check <name>` en 0, borrar `specs/<name>/draft/` y `./init.sh` en 0. Cubre: R28.
