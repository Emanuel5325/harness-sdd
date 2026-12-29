# Tasks — 32-revisar-el-draft-antes-de-promoverlo-y-alinear-el-arranque

> `<name>` es el nombre de esta feature. La primera ejecución del `implementer` hace
> T1-T11 y termina con `**Resultado:** done` y el draft pendiente. Los archivos de
> enforcement, solo por el draft (`node scripts/draft_flow.mjs add <name> <ruta>`).
> **La primera promoción sigue el orden anterior** (`design.md` §9).

- [ ] T1 — Draft de `scripts/draft_flow.mjs`: `reviewedDraft`, `approvalProblem`, la condición de `command` y el comentario de uso (`design.md` §5). Cubre: R6, R16, R17, R18, R19, R20.
- [ ] T2 — Draft de `.claude/agents/leader.md` (`design.md` §4). Cubre: R14, R15, R16, R17, R21, R22, R23, R24, R25, R26, R28, R29, R30, R31, R32, R33, R34, R35, R36, R40.
- [ ] T3 — Draft de `.claude/agents/reviewer.md` (`design.md` §7.2), sin tocar el modo merge. Cubre: R7, R8, R9, R10, R11, R12, R13.
- [ ] T4 — Drafts de `.claude/agents/implementer.md`, `.claude/agents/spec_author.md` y `.claude/skills/handoff/SKILL.md` (`design.md` §7.3, §7.4). Cubre: R20, R27, R45, R46.
- [ ] T5 — Draft de `CLAUDE.md` y cambios de `AGENTS.md` (`design.md` §7.5). Cubre: R1, R2, R3, R44.
- [ ] T6 — `docs/protocol.md`: diagrama, tabla, puntos de control, informes, commits y vueltas (`design.md` §3). Cubre: R4, R5, R6, R36.
- [ ] T7 — `docs/verification.md`: raíz de revisión, comprobación posterior y puntos 5 y 6 (`design.md` §6). Cubre: R23, R37, R39, R40, R42.
- [ ] T8 — `docs/enforcement.md`, `docs/specs.md` y `docs/index.md` (`design.md` §7.1, §7.6). Cubre: R41, R43, R44.
- [ ] T9 — Buscar los textos que aún digan que se promueve antes de revisar o que el arranque para ante cualquier fallo (V1, V12), también en los drafts, y corregirlos. Cubre: R3, R47.
- [ ] T10 — Verificar en raíces de `stage` fuera del repositorio: V1-V12 y `./init.sh`, con los casos K1-K9 y su control y los 15 intentos de V10 (`design.md` §8). Borrar después los directorios temporales con su ruta absoluta. Cubre: R18, R19, R20, R38, R50.
- [ ] T11 — `process_implementer.md`: sección «Draft de enforcement» y `## Trazabilidad` con una fila por `R<n>` (R1-R51), con «pendiente: tras la promoción» en lo que dependa de ella. Cubre: R48, R50.
- [ ] T12 — La hacen el humano, el leader y el reviewer: primera promoción con el orden anterior, revisión y, tras el `APPROVED`, comprobación posterior del leader con su nota (`design.md` §9). La marca `[x]` la pone el `implementer` en la ejecución de cierre. Cubre: R25, R26, R48, R49.
- [ ] T13 — Cierre, tras el `APPROVED` y la nota `OK`: `node scripts/draft_flow.mjs check <name>` en 0, borrar `specs/<name>/draft/` y `./init.sh` en 0. Si falta la nota o `check` no sale con 0, no borrar nada y terminar `blocked`. Cubre: R27, R51.
