# Tasks — 52-reconocer-funciones-y-alias-en-el-guard-y-rebasar-los-drafts-de-enforcement-desfasados

> Ámbito **harness**: sin tests. Cada task se verifica con las comprobaciones de
> `design.md` §7. Los archivos de enforcement solo se cambian en el draft.

## Guard

- [x] T1 — Crear el draft con `node scripts/draft_flow.mjs add 52-reconocer-funciones-y-alias-en-el-guard-y-rebasar-los-drafts-de-enforcement-desfasados <ruta>` para cada archivo «Draft» de `design.md` §2. Cubre: R41.
- [x] T2 — En el draft de `guard.mjs`, añadir la detección de definiciones (§3.2) y separar `bashScan` y `powershellScan` de `bashAnalysis` y `powershellAnalysis` (§3.3), sin cambiar todavía ninguna decisión. Cubre: R8, R11.
- [x] T3 — Añadir la expansión de Bash (§3.4) y que un comando con una función no sea inerte. Cubre: R1, R2, R5, R6, R7, R8, R9, R10.
- [x] T4 — Añadir la expansión de PowerShell (§3.4). Cubre: R3, R4, R5, R6, R7, R8, R9, R10.
- [x] T5 — En una raíz de `stage`, ejecutar el corpus de §3.6, los casos obligatorios del guard, los de scope, el catálogo E1-E44 y la comparación diferencial con sus controles. Cubre: R1, R2, R3, R4, R5, R6, R7, R8, R9, R10, R11.
- [x] T6 — Añadir a `docs/verification.md`, punto 3, las filas de §3.7. Cubre: R12.
- [x] T7 — Añadir a `docs/enforcement.md` la subsección de §3.8 y las limitaciones de §3.9. Cubre: R13, R14.

## Draft desfasado

- [x] T8 — En el draft de `draft_flow.mjs`, añadir `stale` y las condiciones de `command` (§4.2). Cubre: R15, R16, R17, R18, R19, R20, R28.
- [x] T9 — Añadir `park` (§4.3) y `rebase` (§4.4), con el uso y la cabecera. Cubre: R21, R22, R23, R24, R25, R26, R27, R28.
- [x] T10 — Añadir a `docs/verification.md` el punto 9 (§6). Cubre: R40.
- [x] T11 — Ejecutar la receta D1-D14 con los `scripts/` de la raíz de `stage`, y repetir S6 del punto 6. Cubre: R15, R16, R17, R18, R19, R20, R21, R22, R23, R24, R25, R26, R27, R28, R40.
- [x] T12 — En el draft de `leader.md`, escribir «Draft desfasado» y sus llamadas (§5.1). Cubre: R29, R30, R31, R32, R33, R34, R35, R36.
- [x] T13 — En el draft de `implementer.md`, escribir los textos de §5.2. Cubre: R37.
- [x] T14 — Actualizar `docs/protocol.md` (§5.3). Cubre: R38.
- [x] T15 — Actualizar en el draft `sync-main.md` y `SKILL.md` de handoff y, en su sitio, `docs/enforcement.md` («Draft de enforcement») y `docs/index.md` (§5.4). Cubre: R39.

## Verificación y cierre

- [ ] T16 — Ejecutar `./init.sh` en el repositorio y en la raíz de `stage`, y escribir `process_implementer.md` con una comprobación por `R<n>` y las pendientes de la comprobación posterior (§7.3). Cubre: R41, R42, R43, R44.
- [ ] T17 — Ejecución de cierre, tras la promoción y la nota de comprobación `OK`: `check` en 0, borrar la carpeta `draft/` de la feature y `./init.sh` en 0. Cubre: R41, R45.
