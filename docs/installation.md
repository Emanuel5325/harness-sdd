# Requisitos de instalación — harness

## Requisitos

| Herramienta | Obligatoria | Para qué | Cómo comprobarlo |
|-------------|-------------|----------|------------------|
| Node.js >= 26 | Sí | `init`, hooks y scripts (solo módulos `node:*`, sin `npm install`). Sin Node, el hook de Claude Code bloquea | `node --version` |
| git | Sí | Commits, pre-commit/pre-merge-commit, `branch_flow`, CI | `git --version` |
| `sh` POSIX | Sí | `init.sh`, `githooks/*` y el `command` del hook de `.claude/settings.json`. En Windows la aporta Git for Windows | `sh -c 'echo ok'` |
| Claude Code | Sí, para trabajar con los agentes | Agentes de `.claude/agents/`, hook `guard.mjs`, `"agent": "leader"` | `claude --version` |
| `gh` (GitHub CLI) | No | `/import-issue`, crear PRs y proteger `main` | `gh auth status` |

**Versión de Node.js.** La versión mínima es 26 (LTS con soporte hasta el
2029-04-30). La feature `28-imponer-el-nombre-de-rama-y-actualizar-la-ci-a-node-24`
la subió desde 20, que dejó de tener soporte el 2026-04-30. El 24 de ese nombre es la
versión con la que corren las actions de la CI (`using: node24` en el `action.yml` de
`actions/checkout` y `actions/setup-node`), no la mínima del harness. La CI
(`.github/workflows/harness.yml`) ejecuta el harness con la versión mínima
(`node-version: 26`) para comprobar que los scripts funcionan con ella. Con un Node
anterior, el hook de Claude Code bloquea todas las herramientas, `init` falla y el
pre-commit rechaza los commits. Quien cambie la mínima cambia en la misma feature
todos los lugares que la piden: `MIN_NODE_MAJOR` de `scripts/harness_common.mjs`, el
respaldo de `checkNodeVersion` y el mensaje de compatibilidad de `scripts/init.mjs`,
el `node-version` de la CI, esta tabla, la comprobación de versión de
`.claude/hooks/guard.mjs`, `.claude/hooks/protocol.mjs` y
`.claude/hooks/handoff.mjs`, los mensajes de `.claude/settings.json`, `init.sh` y
`githooks/`, y los documentos que declaran la versión (`docs/conventions.md`,
`docs/architecture.md` y `docs/enforcement.md`).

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

## Proteger main en GitHub

Impide que algo llegue a `main` sin un PR con la CI en verde, aunque un push escape al
guard. Qué cubre y qué no: `docs/enforcement.md`, «Capa 3 — protección de `main` en
GitHub». La aplica el **humano**, que necesita ser administrador del repositorio. Ningún
agente la crea ni la cambia.

**Antes de empezar:**

- `main` ya está en GitHub, con `.github/workflows/harness.yml`. Después de protegerla,
  todo cambio entra por un PR, también los del humano.
- El plan de GitHub admite rulesets: los repositorios públicos los tienen en todos los
  planes; los privados, desde GitHub Pro o Team. Si el tuyo no los admite, `main` queda
  sin esta protección: anótalo en `docs/architecture.md` del proyecto.

**1. Crea el ruleset.** En una terminal (en Windows, Git Bash), desde la raíz del
repositorio:

```bash
gh api --method POST 'repos/{owner}/{repo}/rulesets' --input - <<'EOF'
{
  "name": "proteger-main",
  "target": "branch",
  "enforcement": "active",
  "bypass_actors": [],
  "conditions": {
    "ref_name": { "include": ["refs/heads/main"], "exclude": [] }
  },
  "rules": [
    { "type": "deletion" },
    { "type": "non_fast_forward" },
    {
      "type": "pull_request",
      "parameters": {
        "required_approving_review_count": 0,
        "dismiss_stale_reviews_on_push": false,
        "require_code_owner_review": false,
        "require_last_push_approval": false,
        "required_review_thread_resolution": false,
        "allowed_merge_methods": ["merge", "squash", "rebase"]
      }
    },
    {
      "type": "required_status_checks",
      "parameters": {
        "strict_required_status_checks_policy": false,
        "required_status_checks": [
          { "context": "harness", "integration_id": 15368 }
        ]
      }
    }
  ]
}
EOF
```

`gh` completa `{owner}` y `{repo}` con el repositorio de la carpeta actual.

O por la web, en **Settings → Rulesets → New ruleset → New branch ruleset**:

| Campo | Valor |
|-------|-------|
| Ruleset name | `proteger-main` |
| Enforcement status | Active |
| Bypass list | Vacía |
| Target branches | Incluir por patrón: `main` |
| Restrict deletions | Marcado |
| Block force pushes | Marcado |
| Require a pull request before merging | Marcado, con 0 aprobaciones y sin las demás opciones |
| Require status checks to pass | Marcado, con el check `harness` de GitHub Actions y sin exigir la rama al día |

**2. Compruébalo** con `docs/verification.md`, «Protección de `main` en GitHub».

**Cambiarlo después.** Edita el ruleset en la web, o repite el comando con
`--method PUT` y `'repos/{owner}/{repo}/rulesets/<id>'`; el `<id>` lo da la comprobación.
Repite el paso 2.

- **Equipos:** con más de una persona, sube `required_approving_review_count`.
- **Si cambias el nombre del job `harness`** de `.github/workflows/harness.yml`, cambia
  también el check del ruleset: si no, ningún PR se puede fusionar.
