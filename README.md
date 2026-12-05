# harness-sdd

Harness genérico de **Spec Driven Development** para trabajar con agentes de
IA (Claude Code). Se copia a cada proyecto y garantiza que **ningún cambio de
código se haga por fuera del flujo**:

```
pending → [spec_author] → spec_ready → ⏸ HUMANO → in_progress → [implementer → reviewer] → done
```

Este repositorio se desarrolla **con su propio harness** (dogfooding): cada
mejora del harness es una feature en `specs/<name>/` y pasa por el mismo flujo.

## Pilares

| Pilar | Dónde |
|-------|-------|
| **El repositorio es el sistema** | `AGENTS.md`, `init.sh`, `specs/<name>/`, `docs/` |
| **Orquestación multi-agente** | `.claude/agents/` — `leader`, `spec_author`, `implementer`, `reviewer` |
| **Spec Driven Development** | `docs/specs.md` — EARS, puerta de aprobación humana |
| **Nada de vibe coding** | `docs/enforcement.md` — `harness.json`, hook `guard.py`, pre-commit y CI |
| **Supervisión** | `CHECKPOINTS.md`, `tests/`, `init.sh` |

## Para empezar

```bash
./init.sh     # valida la estructura, instala el pre-commit y corre los tests
claude        # la sesión arranca como leader ("agent": "leader")
```

Pídele al leader, por ejemplo: **«implementa la siguiente feature pendiente»**.

## Adoptarlo en un proyecto

1. Copia al proyecto: `AGENTS.md`, `CLAUDE.md`, `CHECKPOINTS.md`, `init.sh`,
   `harness.json`, `.claude/`, `githooks/`, `scripts/`, `docs/specs.md`,
   `docs/verification.md`, `docs/enforcement.md` y `.github/workflows/harness.yml`.
2. Edita `harness.json` y lista en `protected_paths` el código del proyecto
   (p. ej. `src/`, `tests/`) y los archivos del harness.
3. Escribe `docs/architecture.md` y `docs/conventions.md` del proyecto.
4. Ejecuta `./init.sh`.
5. Da de alta features en `specs/<name>/` (ver `docs/specs.md`).

`examples/notes-cli/` es un proyecto de muestra (CLI de notas en Python) con
el harness ya aplicado y 11 features de ejemplo.

## Dónde queda la traza de cada agente

| Archivo | Quién lo escribe | Qué contiene |
|---------|------------------|--------------|
| `specs/<name>/feature.json` | leader/implementer | Definición + estado |
| `specs/<name>/requirements.md` | spec_author | EARS `R1`, `R2`, ... |
| `specs/<name>/design.md` | spec_author | Decisiones técnicas + alternativa descartada |
| `specs/<name>/tasks.md` | spec_author | Checklist; el implementer la marca `[x]` |
| `specs/<name>/history.md` | leader/implementer | Sesión actual + bitácora append-only |
| `specs/<name>/process_implementer.md` | implementer | Cambios + mapa `R<n> → test` |
| `specs/<name>/process_reviewer.md` | reviewer | Veredicto `APPROVED` / `CHANGES_REQUESTED` |

Cada feature vive entera en su carpeta: dos ramas que trabajan features
distintas no tocan los mismos archivos de estado.

## Estructura

```
.
├── AGENTS.md / CLAUDE.md / CHECKPOINTS.md
├── harness.json             # Rutas protegidas (solo el implementer las toca)
├── init.sh                  # Verificación + instalación del pre-commit
├── .claude/
│   ├── agents/              # leader, spec_author, implementer, reviewer
│   ├── hooks/guard.py       # Hook PreToolUse (capa 2)
│   └── settings.json        # agent: leader, hooks, permisos
├── githooks/pre-commit      # Chequeo en git (capa 3)
├── scripts/                 # harness_gate.py, harness_common.py
├── .github/workflows/       # CI: init.sh + harness_gate.py --range
├── docs/                    # architecture, conventions, specs, verification, enforcement
├── specs/<name>/            # Una carpeta por feature del harness
├── progress/                # history/_bootstrap.md, bypass/
├── tests/                   # Tests de los scripts del harness
└── examples/notes-cli/      # Proyecto de ejemplo
```
