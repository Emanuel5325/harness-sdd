# Tasks — 59-cubrir-envoltorios-subshells-y-grupos-en-el-guard

> Ámbito **harness**: sin tests. Cada task se verifica con las comprobaciones de
> `design.md` §6. `.claude/hooks/guard.mjs` solo se cambia en el draft. `<name>` es el
> nombre de esta feature. Las tasks conservan su número; las nuevas son T18-T25.

## Hechas en la vuelta 1 y vigentes

Su código está en el draft rebasado o en los documentos. No se rehacen; las comprueba T10.

- [x] T1 — Crear el draft con `node scripts/draft_flow.mjs add <name> .claude/hooks/guard.mjs`. Cubre: R24.
- [x] T2 — En el draft, añadir `WRAPPERS`, `wrapperCommands`, `findCommands`, `wrappedSegments` y sus auxiliares. Cubre: R1, R2, R3, R4, R5, R6, R9.
- [x] T4 — En el draft, buscar en `neutralizeBash` el shell o el intérprete también tras un envoltorio, en un subshell o en un grupo. Cubre: R7.
- [x] T5 — En el draft, añadir al análisis de PowerShell lo que hay entre paréntesis y tras un envoltorio. Cubre: R8, R11, R14.
- [x] T15 — En el draft, añadir los demás envoltorios, el comando como texto de `env -S` y `su -c` (con la corrección de `su -c`), la variable delante del comando, y `parallel` y `su` en `EXEC_CONSUMERS`. Cubre: R29, R30, R31, R32, R36, R41.
- [x] T16 — En el draft, añadir `ownWrite` y usarla en `findCommands` y en `wrapperCommands` (`time -o`). Cubre: R33, R34.
- [x] T17 — En el draft, añadir el tope `MAX_WRAPPED` por segmento de `wrappedSegments`. Cubre: R35.
- [x] T7 — `docs/enforcement.md`: textos de análisis de la segunda versión (`design.md` §4.1). Cubre: R20.
- [x] T8 — `docs/enforcement.md`, «Limitaciones conocidas»: textos de la segunda versión (`design.md` §4.2). Cubre: R21.
- [x] T9 — `docs/verification.md`, punto 3: las 17 filas de la segunda versión. Cubre: R23.

## Por hacer: el draft

- [ ] T18 — En el draft rebasado, resolver los 5 bloques de marcadores con la tabla de `design.md` §9, conservando los cambios de la feature 52, y comprobar que el archivo carga (`node --check`, sobre la raíz de `stage`). Cubre: R40.
- [ ] T3 — Rehacer la integración en `bashScan` y `bashAnalysis`: segmentos y redirecciones adicionales solo fuera de los cuerpos de función, y los de la exploración con `dropBodies` (`design.md` §3.3, punto 1, y §9). Cubre: R10, R13, R15, R16, R38, R39.
- [ ] T19 — Marcar los segmentos adicionales con `extra` y usarlo en `expandCalls`, `BASH_SHELL.expand`, `PS_SHELL.expand` y `powershellScan` (`design.md` §3.3, punto 2, y §9). Cubre: R16, R38.
- [ ] T6 — Rehacer las palabras reservadas: `wrapperCommands` las trata como un envoltorio sin opciones; borrar `afterReservedWords` y su uso en `controlSegments` (`design.md` §3.2 y §9). Cubre: R7, R12, R37.
- [ ] T20 — Añadir el tope por llamada `MAX_WRAPPED_CALL` y su contador (`design.md` §9). Cubre: R35.
- [ ] T21 — Cambiar `GROUP_SPLIT` para que no corte en la asignación de una lista (`design.md` §9). Cubre: R42.

## Por hacer: documentación

- [ ] T22 — `docs/enforcement.md`: los cambios de `design.md` §4.1. Cubre: R20.
- [ ] T23 — `docs/enforcement.md`, «Limitaciones conocidas»: el texto nuevo de «Funciones y alias que no se detectan» y los cambios de las dos viñetas «Envoltorios y grupos» (`design.md` §4.2). Cubre: R21, R22.
- [ ] T24 — `docs/verification.md`, punto 3: título y las 6 filas nuevas de `design.md` §4.3, sin tocar las demás. Cubre: R23.

## Por hacer: verificación y cierre

- [ ] T10 — Repetir sobre una raíz de `stage` nueva, con la rama de la feature activa: `./init.sh`, el corpus de `design.md` §5 (con los ejemplos de §5.3), los tres casos de V11, los corpus anteriores (incluido el de la 52), los casos obligatorios y las filas E1-E44. Cubre: R17, R18, R21, R25, R35.
- [ ] T11 — Repetir la comparación diferencial de `design.md` §6.2 contra el guard de `7f07b65`, con funciones y alias en las combinaciones, y borrar después los directorios temporales con su ruta absoluta. Cubre: R16, R19.
- [ ] T25 — Ejecutar V4 y V12 de `design.md` §6.1 (limitaciones que ya no lo son, y draft sin marcadores y al día). Cubre: R22, R40.
- [ ] T12 — Reescribir `process_implementer.md` con el draft pendiente, los resultados de T10, T11 y T25 y una fila de trazabilidad por `R<n>` (R1-R42). Cubre: R19, R24, R25, R27.
- [ ] T13 — La hacen el humano y el leader, tras el `APPROVED`: promoción y comprobación posterior con la prueba de `design.md` §6.3. La marca `[x]` la pone el `implementer` en la ejecución de cierre. Cubre: R24, R26.
- [ ] T14 — Cierre, tras la nota `OK`: `node scripts/draft_flow.mjs check <name>` en 0, borrar `specs/<name>/draft/` y `./init.sh` en 0. Cubre: R28.
