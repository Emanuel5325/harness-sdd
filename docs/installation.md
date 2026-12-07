# Requisitos de instalación — harness

## Requisitos

| Herramienta | Obligatoria | Para qué | Cómo comprobarlo |
|-------------|-------------|----------|------------------|
| Node.js >= 20 | Sí | `init`, hooks y scripts (solo módulos `node:*`, sin `npm install`). Sin Node, el hook de Claude Code bloquea | `node --version` |
| git | Sí | Commits, pre-commit/pre-merge-commit, `branch_flow`, CI | `git --version` |
| `sh` POSIX | Sí | `init.sh`, `githooks/*` y el `command` del hook de `.claude/settings.json`. En Windows la aporta Git for Windows | `sh -c 'echo ok'` |
| Claude Code | Sí, para trabajar con los agentes | Agentes de `.claude/agents/`, hook `guard.mjs`, `"agent": "leader"` | `claude --version` |
| `gh` (GitHub CLI) | No | `/import-issue` y crear PRs | `gh auth status` |

Sistemas soportados: Windows, Linux y macOS; sin dependencia de Python ni de bash.

## Instalación

1. Copia los archivos del harness al proyecto, según «Adoptarlo en un proyecto»
   de `README.md`.
2. Ejecuta `./init.sh` (o `node scripts/init.mjs`).
3. Comprueba que termina con `Entorno listo` y código 0.
4. Comprueba que `git config core.hooksPath` imprime `githooks` (lo instala
   `init`).

Los requisitos de cada proyecto están en
`<entrada de dev_dirs>docs/installation.md`.
