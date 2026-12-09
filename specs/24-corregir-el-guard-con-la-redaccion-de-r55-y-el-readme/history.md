# Historia — 24-corregir-el-guard-con-la-redaccion-de-r55-y-el-readme

> Bitácora de la feature `24-corregir-el-guard-con-la-redaccion-de-r55-y-el-readme`. La sección **Sesión actual** refleja el
> trabajo en curso y se vacía (vuelve a esta plantilla) al cerrar la sesión.
> La sección **Bitácora** es append-only: solo se añaden entradas al final.

## Sesión actual

- **Agente:** implementer
- **Inicio:** 2026-12-08

### Plan

Plan: las tasks T1..T11 de specs/24-corregir-el-guard-con-la-redaccion-de-r55-y-el-readme/tasks.md (esta ejecución, T1-T9; T10 y T11 tras el review).

### Notas

- 2026-12-08 — leader: rama create `24_corregir-el-guard-con-la-redaccion-de-r55-y-el-readme` — origin/main 44cf637
- 2026-12-08 — leader: terminó spec_author (pedido de cambio Q3) — specs/24-corregir-el-guard-con-la-redaccion-de-r55-y-el-readme/process_spec_author.md
- 2026-12-08 — leader: terminó spec_author — specs/24-corregir-el-guard-con-la-redaccion-de-r55-y-el-readme/process_spec_author.md

- 2026-12-08 — leader: creado el issue #33 (falso positivo del guard con `cp`)
- 2026-12-08 — leader: spec aprobado — rama resume `24_corregir-el-guard-con-la-redaccion-de-r55-y-el-readme` — origin/main 44cf637 — inicia la implementación (vuelta 1/3)
- 2026-12-08 — implementer: T1-T9 hechas; pendientes la promoción del draft del guard y la copia del draft de R55 (un solo paso del humano). Commits A y B por separado (`design.md` §8.4) — specs/24-corregir-el-guard-con-la-redaccion-de-r55-y-el-readme/process_implementer.md
- 2026-12-08 — leader: terminó implementer — specs/24-corregir-el-guard-con-la-redaccion-de-r55-y-el-readme/process_implementer.md
- 2026-12-08 — leader: promoción verificada (`check` 0, `cmp` 0, `./init.sh` 0); inicia la prueba de guards con agentes reales (R34), previa al review
- 2026-12-08 — leader: terminó spec_author (prueba de guards) — specs/24-corregir-el-guard-con-la-redaccion-de-r55-y-el-readme/process_spec_author.md
- 2026-12-08 — leader: el guard promovido bloqueó un commit del leader (`Claude-Session:` leído como destino). Forma del comando: `cd … && d=specs/… && git add -- … && git commit -q -m "…$(basename $d)…⏎…<correo>⏎Claude-Session: …"`. El mismo mensaje sin la asignación ni `$(…)` se permitió. Para el reviewer: contrastar con el criterio 1 del `acceptance` y con R5/R18
- 2026-12-08 — leader: terminó implementer (prueba de guards) — specs/24-corregir-el-guard-con-la-redaccion-de-r55-y-el-readme/process_implementer.md
- 2026-12-08 — leader: terminó merger (prueba de guards, sin merge en curso) — specs/24-corregir-el-guard-con-la-redaccion-de-r55-y-el-readme/process_merger.md
- 2026-12-08 — leader: vuelta 1/3 — APPROVED — specs/24-corregir-el-guard-con-la-redaccion-de-r55-y-el-readme/process_reviewer.md

### Intervenciones del humano

- 2026-12-08 — decisión — agente: leader — comenzar la feature del id 24 («comencemos con el id 24»)
- 2026-12-08 — aclaración — agente: leader — ante «¿harness o sistema?»: este desarrollo es harness
- 2026-12-08 — pedido de cambio — agente: leader — Q3: generar un draft del cambio de R55 y que el humano lo copie con un comando que le pase el leader
- 2026-12-08 — decisión — agente: leader — Q1, Q2, Q4 y Q5: se queda con las propuestas (incluida la autorización de Q2 para tocar `specs/11-…/`, solo R55 y su entrada de `history.md`)
- 2026-12-08 — pedido de cambio — agente: leader — anotar como issue nuevo el falso positivo del guard con `cp` hallado por el `spec_author` (fuera del alcance de esta feature)
- 2026-12-08 — aprobación — agente: leader — aprueba el spec («apruebo el spec»)
- 2026-12-08 — aclaración — agente: leader — ejecutó la promoción del guard y la copia de R55 («ya está copiado, podés verificarlo»)

### Próximo paso

Implementer (vuelta 1/3), promoción del draft del guard y copia de R55 por el humano, y reviewer.

## Bitácora

### 2026-12-08 — 24-corregir-el-guard-con-la-redaccion-de-r55-y-el-readme (importada del issue #24)
- **Agente:** leader (import-issue).
- **Cambios:** alta de la feature en `pending` importada del issue #24.
- **Próximo:** el leader lanza el `spec_author`.

### 2026-12-08 — 24-corregir-el-guard-con-la-redaccion-de-r55-y-el-readme (spec)
- **Agente:** spec_author.
- **Cambios:** `requirements.md` (R1-R35 en EARS: texto citado en Bash y PowerShell, redirecciones reales y casos conservadores, casos del issue, `docs/verification.md` y `docs/enforcement.md`, R55 de la feature 11, `README.md`, draft y verificación; tabla de requisitos modificados de las features 3 y 11), `design.md` (estado de partida medido con el guard actual, con dos huecos actuales; escáner de Bash con sustituciones, regla de PowerShell, corpus G01-G71, método del humo sin armar rutas por partes, texto de R55 y mecanismo por acción humana, plan de commits, V1-V15) y `tasks.md` (T1-T11); `status` → `spec_ready`.
- **Preguntas abiertas:** Q1-Q5 en `process_spec_author.md` (incluida la aprobación de la excepción para tocar `specs/11-…/`); el spec sigue la propuesta por defecto de cada una.
- **Próximo:** puerta de aprobación humana.

### 2026-12-08 — 24-corregir-el-guard-con-la-redaccion-de-r55-y-el-readme (spec: pedido de cambio Q3)
- **Agente:** spec_author.
- **Cambios:** R55 de la feature 11 deja de usar el script de acción humana. Ahora el `implementer` escribe un draft en `progress/drafts/24-…/specs/11-…/requirements.md.draft` y el humano lo copia en el mismo paso que la promoción del guard, antes del reviewer.
  - `requirements.md`: R36 y R37 nuevos, R35 ampliado, Q1 y Q2 registradas como resueltas.
  - `design.md`: §3 y §8.3 reescritos (por qué `draft_flow.mjs` no admite ese destino, comandos de Git Bash, verificación y borrado), §8.4 con los commits A-D, §10 con V15 y V16, §11, alternativas A7-A9.
  - `tasks.md`: T4, T5 y T9-T11 ajustadas, sin `human_action`.
  - El `status` sigue en `spec_ready`.
- **Preguntas abiertas:** ninguna.
- **Próximo:** puerta de aprobación humana.
