# Design — harness_guard

## Archivos

| Archivo | Cambio |
|---------|--------|
| `harness.json` | Nuevo. `protected_paths` del repo. |
| `scripts/harness_common.py` | Nuevo. Carga de config, normalización de rutas, `is_protected`, bypass. |
| `.claude/hooks/guard.py` | Nuevo. Hook `PreToolUse` (R1–R8). |
| `scripts/harness_gate.py` | Nuevo. `--staged` (R9) y `--range BASE HEAD` (R10, R11). |
| `githooks/pre-commit` | Nuevo. Llama a `harness_gate.py --staged`. |
| `.github/workflows/harness.yml` | Nuevo. `init.sh` + `harness_gate.py --range`. |
| `.claude/settings.json` | `"agent": "leader"`, hook `guard.py`, `permissions.ask` para `git push` (R7). |
| `init.sh` | Valida archivos nuevos, instala `core.hooksPath=githooks`, corre tests del ejemplo. |
| `.claude/agents/*.md`, `CLAUDE.md`, `AGENTS.md`, `CHECKPOINTS.md`, `docs/` | Reglas de rutas protegidas, commits y push; `docs/enforcement.md` nuevo. |
| `examples/notes-cli/` | El código y las features de notes-cli se mueven aquí: el producto de este repo pasa a ser el harness. |

## Decisiones

- **Identidad del agente:** el hook usa `agent_type` del input de Claude Code.
  Vacío o `leader` = sesión principal; `implementer` es el único escritor.
- **Bloqueo por código de salida 2** con motivo en stderr (Claude lo ve y
  puede reaccionar).
- **Push:** el hook no bloquea el push del leader; lo delega a
  `permissions.ask` para que Claude Code pida confirmación humana.
- **Bash heurístico:** se analizan redirecciones y comandos de escritura
  conocidos. Se acepta que no es perfecto; la capa git lo compensa.
- **Bypass por variable de entorno / trailer**, siempre registrado.

## Alternativas descartadas

- **`permissions.deny` para las rutas protegidas:** se aplica también a los
  subagentes, así que bloquearía al implementer.
- **Solo instrucciones en `CLAUDE.md`:** no impide nada (es el estado previo).
- **Hook en el frontmatter de cada agente:** no cubre la sesión principal
  si se lanza sin `--agent`; el hook global en `settings.json` sí.
