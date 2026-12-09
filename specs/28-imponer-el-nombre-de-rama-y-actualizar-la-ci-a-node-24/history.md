# Historia — 28-imponer-el-nombre-de-rama-y-actualizar-la-ci-a-node-24

> Bitácora de la feature `28-imponer-el-nombre-de-rama-y-actualizar-la-ci-a-node-24`. La sección **Sesión actual** refleja el
> trabajo en curso y se vacía (vuelve a esta plantilla) al cerrar la sesión.
> La sección **Bitácora** es append-only: solo se añaden entradas al final.

## Sesión actual

- **Agente:** leader
- **Inicio:** 2026-12-09

### Plan

_—_

### Notas

- 2026-12-09 — leader: rama `create` `28_imponer-el-nombre-de-rama-y-actualizar-la-ci-a-node-24`, origin/main `70ed81a`.
- 2026-12-09 — leader: terminó spec_author — specs/28-imponer-el-nombre-de-rama-y-actualizar-la-ci-a-node-24/process_spec_author.md

### Intervenciones del humano

- 2026-12-09 — decisión — agente: leader — pide comenzar el desarrollo del issue 28 y aclara que es para el harness (no para el código del sistema).
- 2026-12-09 — pedido de cambio — agente: spec_author — Q3: la subida de la versión mínima de Node se desarrolla en esta misma feature (no en un issue aparte); Q1, Q2, Q4 y Q5 quedan aprobadas tal como las propone el spec.

### Próximo paso

Puerta de aprobación humana del spec (preguntas Q1-Q5 de `process_spec_author.md`).

## Bitácora

### 2026-12-09 — 28-imponer-el-nombre-de-rama-y-actualizar-la-ci-a-node-24 (importada del issue #28)
- **Agente:** leader (import-issue).
- **Cambios:** alta de la feature en `pending` importada del issue #28.
- **Próximo:** el leader lanza el `spec_author`.

### 2026-12-09 — 28-imponer-el-nombre-de-rama-y-actualizar-la-ci-a-node-24 (spec)
- **Agente:** spec_author.
- **Cambios:**
  - `requirements.md`: R1-R33 en EARS. Cubren la regla de rama compartida en `branch_flow.mjs`, el pre-commit y la CI, `main` y las ramas que no son de feature, los PR que tocan varias carpetas de `specs/`, las actions en `v7`, `node-version`, el PR de prueba, `branch_flow.mjs` como archivo de enforcement, la documentación, el draft y la regresión de la capa 3.
  - `design.md`: estado de partida, regla y mensajes M1-M4, versiones verificadas en los releases el 2026-12-09 (`checkout` v7.0.1 y `setup-node` v7.2.0, las dos con `node24`; el issue decía v6 para `checkout`), revisión de cambios incompatibles, textos de la documentación, decisión sobre Node.js, flujo del PR de prueba, V1-V12, alternativas A1-A14 y riesgos.
  - `tasks.md`: T1-T13.
  - `status` → `spec_ready`.
- **Preguntas abiertas:** Q1-Q5 en `process_spec_author.md`. El spec sigue la propuesta por defecto de cada una.
- **Próximo:** puerta de aprobación humana.
