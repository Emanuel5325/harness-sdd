# Tasks — 5-normalizar-el-esquema-de-feature-json

> Ámbito harness: **sin tests permanentes** (D2). Cada task se cierra con su
> comprobación reproducible de `design.md` §10, anotada en `process_implementer.md`
> (comando o inspección, esperado y obtenido). Los scripts de verificación viven
> fuera del repo (scratchpad) y no se versionan. Las tasks siguen las opciones
> recomendadas D1-D4 (`design.md` §11).

- [ ] T1 — `scripts/init.mjs`: quitar `sdd` de `REQUIRED`; añadir `ALLOWED_FIELDS` y el `[FAIL]` `campo no permitido '<campo>'` con la ruta del archivo (`design.md` §5); comprobar los archivos de spec para `spec_ready`/`in_progress`/`done` sin depender de `f.sdd`; tabla con columnas `order`, `status`, `name`. No tocar `checkNames`/`nameErrors`. Cubre: R8, R9, R10, R14.
- [ ] T2 — `scripts/issue_import.mjs`: quitar `sdd: true` del objeto que escribe `createFeature`. Cubre: R11.
- [ ] T3 — Quitar la línea `"sdd": true,` del `feature.json` de las 6 features (las 5 en `done` y esta), sin cambiar nada más (excepción puntual a «toca solo tu carpeta», `design.md` §6). Cubre: R12, R8.
- [ ] T4 — `docs/specs.md`: reglas fijas (toda feature pasa por SDD), comentario del árbol, frase de `[a-z0-9-]` en «Convenciones de nombres», ejemplo JSON sin `sdd`, tabla de campos vigentes con `issue` opcional y la frase de que `init.sh` falla con un campo no vigente, backlog `order`, `status` y `name`, y borrar «Cuándo NO aplica SDD» (`design.md` §4). Cubre: R15, R16, R17, R18, R19, R20.
- [ ] T5 — `docs/conventions.md`: fila «Features» con `[a-z0-9-]` y `<prefijo>-<slug>`; sección `## feature.json` con los campos vigentes y la remisión a `docs/specs.md`. Cubre: R21, R22.
- [ ] T6 — Quitar las menciones del flag en `AGENTS.md` (l. 17, 27, 52, 72), `CLAUDE.md` (l. 21, 30), `CHECKPOINTS.md` C6 (l. 57, 61), `.claude/agents/leader.md` (l. 21-22) y `.claude/agents/spec_author.md` (`description`, l. 12, 26), con el texto de `design.md` §4. Ejecutar V11. Cubre: R13.
- [ ] T7 — Añadir al final de `progress/history/_bootstrap.md` la entrada «Retirada del campo `sdd`» con las 6 features y la remisión a `specs/5-normalizar-el-esquema-de-feature-json/`. Cubre: R26.
- [ ] T8 — Ejecutar V0-V18 de `design.md` §10 y registrarlas en `process_implementer.md` (una fila por `R<n>`, con casos que fallan y que pasan para R1, R3 y R14). Confirmar que no se añadió ningún test ni se modificó ninguna mención histórica (V5, V15). Cubre: R1, R2, R3, R4, R5, R6, R7, R23, R25.
- [ ] T9 — Ejecutar `./init.sh` en verde y dejar en `process_implementer.md` el plan de dos commits de `design.md` §6 para el leader (feature con `Closes #5`, luego limpieza de los otros `feature.json` y `_bootstrap.md`). Cubre: R27.
- [ ] T10 — (reviewer) Repetir V0-V18 de forma independiente y registrarlas en `process_reviewer.md`. La marca `[x]` el implementer al cerrar, tras el `APPROVED`. Cubre: R24.
