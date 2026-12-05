# Bloqueo del vibe coding

> En un proyecto con este harness **nunca** se modifica código por fuera del
> flujo SDD. Este documento explica cómo se impone y cómo adaptarlo.

## Rutas protegidas

`harness.json` define qué es "código" en el proyecto:

```json
{ "protected_paths": ["src/", "tests/", ".claude/", "init.sh"] }
```

- Una entrada que termina en `/` protege la carpeta completa.
- Una entrada sin `/` final protege ese archivo exacto.
- Lo que queda fuera (`specs/`, `progress/`) es estado del harness y lo
  editan los agentes según su rol.

Recomendado en un proyecto concreto: proteger el código y el propio harness
(`.claude/`, `githooks/`, `scripts/`, `harness.json`, `init.sh`, `docs/`,
`AGENTS.md`, `CLAUDE.md`, `CHECKPOINTS.md`). En este repo, donde el producto es
el harness, se protege todo salvo `specs/` y `progress/`.

## Las 3 capas

| Capa | Dónde | Qué impide | Cubre |
|------|-------|-----------|-------|
| 1. Instrucciones | `CLAUDE.md`, `.claude/agents/*.md` | Explica al modelo qué no debe hacer | Solo intención |
| 2. Hook de Claude Code | `.claude/settings.json` → `.claude/hooks/guard.py` | Bloquea la llamada a la herramienta antes de ejecutarse | Todo lo que haga Claude Code (sesión principal y subagentes) |
| 3. Chequeo en git | `githooks/pre-commit` y CI → `scripts/harness_gate.py` | Rechaza commits/PRs que tocan código sin feature | Cambios hechos a mano o con cualquier otra herramienta |

### Capa 2 — hook `guard.py`

Claude Code ejecuta `guard.py` antes de cada `Edit`, `Write`, `MultiEdit`,
`NotebookEdit` y `Bash`, también dentro de los subagentes. El hook recibe el
nombre del agente (`agent_type`) y aplica:

| Agente                               | Rutas protegidas | `git commit` | `git push`                      |
|--------------------------------------|------------------|--------------|---------------------------------|
| sesión principal (`leader`)          | ❌               | ✅           | ⚠️ pide confirmación al humano   |
| `implementer`                        | ✅               | ❌           | ❌                               |
| `spec_author`, `reviewer`, explorers | ❌               | ❌           | ❌                               |

- `.claude/settings.json` fija `"agent": "leader"`, así que la sesión principal
  **es** el leader (con su prompt y sus herramientas).
- El push del leader queda en `permissions.ask`: Claude Code pide confirmación
  al humano en cada push. El leader solo lo intenta si el humano lo pidió o
  si lo propone y el humano confirma.
- Para `Bash` el hook detecta redirecciones (`>`, `>>`), comandos de escritura
  (`rm`, `mv`, `cp`, `tee`, `sed -i`, `touch`, …), `git checkout/restore/rm/mv`
  y scripts inline (`python -c`, `node -e`) que mencionan rutas protegidas.
  Es heurístico: un comando muy rebuscado podría escaparse. Por eso existe la
  capa 3.

### Capa 3 — chequeo en git

`./init.sh` instala el pre-commit con `git config core.hooksPath githooks`.

- **pre-commit** (`--staged`): si el commit toca rutas protegidas, debe incluir
  cambios en **exactamente una** carpeta `specs/<name>/` cuyo `feature.json`
  esté en `in_progress` o `done`.
- **CI** (`--range BASE HEAD`, ver `.github/workflows/harness.yml`): si el PR
  toca rutas protegidas, debe incluir una feature en `done` cuyo
  `process_reviewer.md` diga `**Veredicto:** APPROVED`.

## Commits y push

- Solo el **leader** hace commits (el hook lo impone para los subagentes).
- El leader **no hace push** salvo que el humano lo pida, o que el leader lo
  proponga y el humano confirme. Claude Code pide confirmación igualmente.

## Salida de emergencia

Si el harness se rompe (por ejemplo, un hook defectuoso) y hay que arreglarlo
por fuera del flujo:

- **Local:** lanzar con `HARNESS_BYPASS=1` (`HARNESS_BYPASS=1 claude` o
  `HARNESS_BYPASS=1 git commit ...`). El hook registra cada llamada en
  `progress/bypass/<session_id>.md`.
- **CI:** añadir a un commit del PR el trailer `Harness-Bypass: <razón>`.
- En ambos casos, anota el motivo en `progress/history/_bootstrap.md`.

## Limitaciones conocidas

- Lanzar Claude Code con otro agente (`claude --agent implementer`) le da a la
  sesión principal permisos de implementer. La capa 3 sigue aplicando.
- El análisis de `Bash` es heurístico (ver arriba).
- Quien tenga acceso al repo puede desactivar los hooks localmente; la capa
  de CI es la que no depende de la máquina de cada uno.
