# Tasks — 32-revisar-el-draft-antes-de-promoverlo-y-alinear-el-arranque

> `<name>` es el nombre de esta feature. La primera ejecución del `implementer` hace
> T1-T11 y T14-T17 en el orden de esta lista y termina con `**Resultado:** done` y el draft
> pendiente. Los archivos de enforcement, solo por el draft
> (`node scripts/draft_flow.mjs add <name> <ruta>`).
> **La primera promoción sigue el orden anterior** (`design.md` §9).

- [x] T1 — Draft de `scripts/draft_flow.mjs`: `reviewedDraft`, `reportProblem`, `approvalProblem`, la condición de `command` y el comentario de uso (`design.md` §5). Cubre: R16, R17, R18, R19, R20.
- [x] T14 — En el mismo draft, el merge: `buildRoot`, `mergeDraftId`, `mergeDrafts`, `merge-stage` y los cambios de `merge-command`, `merge-check` y `USAGE` (`design.md` §11.6). Cubre: R20, R52, R53, R54, R55, R56, R63, R64, R65.
- [x] T2 — Draft de `.claude/agents/leader.md`, flujo normal (`design.md` §4). Cubre: R14, R15, R16, R17, R21, R22, R23, R24, R25, R26, R28, R29, R30, R31, R32, R33, R34, R35, R36, R40.
- [x] T15 — En el mismo draft, «Sincronizar con main» (`design.md` §11.3). Cubre: R23, R57, R58, R61, R62, R66, R67, R68, R69, R70.
- [x] T3 — Draft de `.claude/agents/reviewer.md`: modo normal (`design.md` §7.2) y modo merge (§11.4). Cubre: R7, R8, R9, R10, R11, R12, R13, R59, R60.
- [x] T4 — Drafts de `.claude/agents/implementer.md`, `.claude/agents/spec_author.md` y `.claude/skills/handoff/SKILL.md` (`design.md` §7.3, §7.4, §11.5). Cubre: R20, R27, R45, R46, R71.
- [x] T16 — Drafts de `.claude/agents/merger.md` y `.claude/commands/sync-main.md` (`design.md` §11.5). Cubre: R71.
- [x] T5 — Draft de `CLAUDE.md` y cambios de `AGENTS.md` (`design.md` §7.5). Cubre: R1, R2, R3, R44.
- [x] T6 — `docs/protocol.md`: los dos diagramas y sus tablas, puntos de control, informes, commits y vueltas (`design.md` §3, §11.2). Cubre: R4, R5, R6, R36.
- [x] T7 — `docs/verification.md`: raíz de revisión, comprobación posterior y puntos 5 y 6 con su receta (`design.md` §6, §11.7). Del punto 5 se conservan los dos párrafos de la feature 40. Cubre: R23, R32, R37, R39, R40, R42, R73.
- [x] T8 — `docs/enforcement.md`, `docs/specs.md` y `docs/index.md` (`design.md` §7.1, §7.6, §11.2, §11.7). Cubre: R41, R43, R44, R72.
- [x] T9 — Buscar los textos que aún digan que se promueve antes de revisar, también en un merge, o que el arranque para ante cualquier fallo (V1, V12), también en los drafts, y corregirlos. Cubre: R3, R47.
- [x] T10 — Verificar en raíces de `stage` fuera del repositorio: V1-V12 y `./init.sh`, con los casos K1-K9 y su control y los 15 intentos de V10 (`design.md` §8). Cubre: R18, R19, R20, R38, R50.
- [x] T17 — Ejecutar en una raíz de `stage` la receta del punto 6 de `docs/verification.md` ya cambiada (V3), con el merge y el commit reales. Borrar después los directorios temporales de T10 y T17 con su ruta absoluta. Cubre: R20, R52, R53, R54, R55, R56, R63, R64, R65, R73.
- [x] T11 — `process_implementer.md`: sección «Draft de enforcement» y `## Trazabilidad` con una fila por `R<n>` (R1-R73), con «pendiente: tras la promoción» en lo que dependa de ella. Cubre: R48, R50, R73.
- [x] T12 — La hacen el humano, el leader y el reviewer: primera promoción con el orden anterior, revisión y, tras el `APPROVED`, comprobación posterior del leader con su nota (`design.md` §9). La marca `[x]` la pone el `implementer` en la ejecución de cierre. Cubre: R25, R26, R48, R49.
- [x] T13 — Cierre, tras el `APPROVED` y la nota `OK`: `node scripts/draft_flow.mjs check <name>` en 0, borrar `specs/<name>/draft/` y `./init.sh` en 0. Si falta la nota o `check` no sale con 0, no borrar nada y terminar `blocked`. Cubre: R27, R51.
