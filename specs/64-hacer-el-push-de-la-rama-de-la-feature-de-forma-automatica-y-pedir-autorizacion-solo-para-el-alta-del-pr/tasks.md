# Tasks — 64-hacer-el-push-de-la-rama-de-la-feature-de-forma-automatica-y-pedir-autorizacion-solo-para-el-alta-del-pr

> `<name>` es el nombre de esta feature. La primera ejecución del `implementer` hace
> T1-T10 y termina con `**Resultado:** done` y el draft pendiente de promoción.
> Los archivos de enforcement, solo por el draft
> (`node scripts/draft_flow.mjs add <name> <ruta>`).

- [x] T1 — Draft de `.claude/hooks/guard.mjs`: `runsPush`, `leaderPushAllowed` y la rama `push` de `decide` (`design.md` §5). Cubre: R16, R17, R18, R19, R20.
- [x] T2 — Draft de `.claude/settings.json` (`design.md` §4.1). Cubre: R21, R22, R23.
- [x] T3 — Draft de `.claude/agents/leader.md` (`design.md` §3). Cubre: R1, R2, R3, R4, R5, R6, R7, R8, R9, R10, R11, R12, R13, R14, R15, R24.
- [x] T4 — Drafts de `CLAUDE.md`, `.claude/commands/sync-main.md` y `.claude/skills/handoff/SKILL.md` (`design.md` §4.2, §4.5, §4.6). Cubre: R2, R4, R25, R29, R30.
- [x] T5 — `AGENTS.md` y `docs/protocol.md` (`design.md` §4.2, §4.3). Cubre: R25, R26.
- [x] T6 — `docs/enforcement.md` (`design.md` §4.4). Cubre: R27, R28.
- [x] T7 — `docs/verification.md`, `CHECKPOINTS.md` y `docs/index.md` (`design.md` §4.7, §4.8). Cubre: R31, R32, R33.
- [x] T8 — Buscar con `Grep` los textos que aún exigen pedir o confirmar el push (V6), también en los drafts, y corregirlos. Cubre: R34.
- [x] T9 — Verificar en una raíz de `stage` fuera del repositorio, con la rama de la feature activa: `./init.sh`, corpus, casos obligatorios del guard, catálogo de copias, comparación diferencial y V4 (`design.md` §7). Borrar después el directorio temporal, con su ruta absoluta. Cubre: R20, R21, R22, R23, R36, R37, R39.
- [x] T10 — `process_implementer.md`: draft pendiente (`check` y línea de promoción) y `## Trazabilidad` con una fila por `R<n>` (R1-R39), con «pendiente» en lo que depende de la promoción. Cubre: R35, R37.
- [ ] T11 — La hacen el humano, el leader y el reviewer: el humano promueve el draft, el leader lo commitea con `Agente: humano` y orquesta la prueba con agentes reales, y el reviewer repite V1-V9. La marca `[x]` la pone el `implementer` en la ejecución de cierre. Cubre: R35, R36, R37, R38.
- [ ] T12 — Cierre, tras el `APPROVED`: `node scripts/draft_flow.mjs check <name>` en 0, borrar `specs/<name>/draft/` y `./init.sh` en 0. Si `check` no sale con 0, no borrar nada y terminar `blocked`. Cubre: R35, R39.
