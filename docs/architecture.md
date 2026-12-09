# Arquitectura del harness

> Este repositorio **es** el harness: el producto son los documentos, agentes,
> hooks y scripts que se copian a cada proyecto. Se desarrolla con su propio
> flujo SDD (dogfooding). Los revisores evalúan cambios contra este archivo.

## Componentes

| Componente | Archivos | Responsabilidad |
|------------|----------|-----------------|
| Mapa y reglas | `AGENTS.md`, `CLAUDE.md`, `CHECKPOINTS.md`, `docs/index.md` | Punto de entrada, reglas duras para los agentes e índice de referencias |
| Proceso | `docs/specs.md`, `docs/protocol.md`, `docs/verification.md`, `docs/enforcement.md` | SDD, protocolo entre agentes, verificación y bloqueo del vibe coding |
| Estructura de proyectos | `docs/structure.md`, `docs/installation.md`, `docs/knowledge/`, `<entrada de dev_dirs>docs/` | Dónde está cada cosa en un proyecto, requisitos de instalación y base de conocimiento |
| Agentes | `.claude/agents/*.md` | `leader`, `spec_author`, `implementer`, `reviewer`, `merger` |
| Configuración | `harness.json`, `.claude/settings.json` | Rutas protegidas, hooks, permisos, agente principal |
| Enforcement | `.claude/hooks/guard.mjs`, `.claude/hooks/protocol.mjs`, `scripts/harness_gate.mjs`, `scripts/harness_common.mjs`, `githooks/pre-commit`, `githooks/pre-merge-commit`, `.github/workflows/harness.yml` | Capas 2 y 3 de `docs/enforcement.md` |
| Draft de enforcement | `scripts/draft_flow.mjs`, `specs/<name>/draft/` | Los archivos de enforcement se proponen en el draft y los activa el humano (`docs/enforcement.md`) |
| Ramas y PR | `scripts/branch_flow.mjs`, `permissions.ask` de `.claude/settings.json` | Nombre de rama, regla de rama del pre-commit y la CI, comprobación antes de crear o cambiar de rama, título y cuerpo del PR |
| Verificación | `init.sh`, `scripts/init.mjs` | Valida archivos y estructura del harness, instala hooks y corre los tests, la cobertura y la auditoría de cada entrada de `dev_dirs` |
| Estado | `specs/<name>/`, `progress/` | Una carpeta por feature; historia del harness |

## Principios

1. **Genérico.** Nada en el harness depende de un lenguaje o proyecto
   concreto. Lo específico del proyecto va en `harness.json`,
   `docs/architecture.md`, `docs/conventions.md` y
   `<entrada de dev_dirs>docs/` de ese proyecto.
2. **Sin dependencias externas.** Scripts en Node.js >= 26 solo con módulos `node:*`
   (funcionan igual en Windows, Linux y macOS); sh solo en envoltorios mínimos.
3. **Imponer, no pedir.** Toda regla dura que se pueda verificar se verifica
   con un hook, `init.sh` o CI, no solo con texto.
4. **Estado por feature.** Ningún archivo de estado compartido entre features
   (evita conflictos de merge). Ver `docs/specs.md`.
5. **El harness se verifica, el sistema se testea.** Los cambios del harness
   (documentos, agentes, hooks y scripts) se verifican con `./init.sh` y el
   checklist de comprobaciones reproducibles del reviewer; el código del
   sistema desarrollado con el harness (directorios de `dev_dirs` en
   `harness.json`) lleva tests automáticos. Ver `docs/verification.md`.

## Qué NO hacer

- No meter lógica de un proyecto concreto en el harness: va en el proyecto
  destino.
- No añadir dependencias de terceros a los scripts.
- No debilitar una capa de enforcement sin documentar la razón en el
  `design.md` de la feature.
