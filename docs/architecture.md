# Arquitectura del harness

> Este repositorio **es** el harness: el producto son los documentos, agentes,
> hooks y scripts que se copian a cada proyecto. Se desarrolla con su propio
> flujo SDD (dogfooding). Los revisores evalúan cambios contra este archivo.

## Componentes

| Componente | Archivos | Responsabilidad |
|------------|----------|-----------------|
| Mapa y reglas | `AGENTS.md`, `CLAUDE.md`, `CHECKPOINTS.md` | Punto de entrada y reglas duras para los agentes |
| Proceso | `docs/specs.md`, `docs/verification.md`, `docs/enforcement.md` | SDD, verificación y bloqueo del vibe coding |
| Agentes | `.claude/agents/*.md` | `leader`, `spec_author`, `implementer`, `reviewer` |
| Configuración | `harness.json`, `.claude/settings.json` | Rutas protegidas, hooks, permisos, agente principal |
| Enforcement | `.claude/hooks/guard.py`, `scripts/harness_gate.py`, `scripts/harness_common.py`, `githooks/pre-commit`, `.github/workflows/harness.yml` | Capas 2 y 3 de `docs/enforcement.md` |
| Verificación | `init.sh`, `tests/` | Valida estructura, instala hooks y corre tests |
| Estado | `specs/<name>/`, `progress/` | Una carpeta por feature; historia del harness |
| Ejemplo | `examples/notes-cli/` | Proyecto de muestra con el harness aplicado |

## Principios

1. **Genérico.** Nada en el harness depende de un lenguaje o proyecto
   concreto. Lo específico del proyecto va en `harness.json`,
   `docs/architecture.md` y `docs/conventions.md` de ese proyecto.
2. **Sin dependencias externas.** Scripts en Python 3.9+ con stdlib y bash.
3. **Imponer, no pedir.** Toda regla dura que se pueda verificar se verifica
   con un hook, `init.sh` o CI, no solo con texto.
4. **Estado por feature.** Ningún archivo de estado compartido entre features
   (evita conflictos de merge). Ver `docs/specs.md`.
5. **Todo script tiene tests.** Cada script de `scripts/` y `.claude/hooks/`
   tiene su `tests/test_<script>.py`.

## Qué NO hacer

- No meter lógica de un proyecto concreto en el harness: va en `examples/` o
  en el proyecto destino.
- No añadir dependencias de terceros a los scripts.
- No debilitar una capa de enforcement sin documentar la razón en el
  `design.md` de la feature.
