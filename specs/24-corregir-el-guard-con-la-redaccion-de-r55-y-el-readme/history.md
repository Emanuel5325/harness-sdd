# Historia — 24-corregir-el-guard-con-la-redaccion-de-r55-y-el-readme

> Bitácora de la feature `24-corregir-el-guard-con-la-redaccion-de-r55-y-el-readme`. La sección **Sesión actual** refleja el
> trabajo en curso y se vacía (vuelve a esta plantilla) al cerrar la sesión.
> La sección **Bitácora** es append-only: solo se añaden entradas al final.

## Sesión actual

- **Agente:** _—_
- **Inicio:** _—_

### Plan

_—_

### Notas

_—_

### Intervenciones del humano

_—_

### Próximo paso

_—_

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

### 2026-12-08 — 24-corregir-el-guard-con-la-redaccion-de-r55-y-el-readme (implementación y cierre)
- **Agente:** implementer (con leader, spec_author, merger y reviewer en la prueba de guards y el review).
- **Cambios:**
  - `.claude/hooks/guard.mjs` (draft promovido por el humano): delimita las sustituciones dentro de comillas dobles en Bash, enmascara los literales de los comandos inertes de PowerShell y trata como argumento un `<` o `>` entre comillas; cierra los huecos G40, G58 y G59.
  - `docs/enforcement.md`, `docs/verification.md` y `README.md` (`draft_flow.mjs` en el árbol).
  - `specs/11-…/requirements.md` (R55 y su nota, copiados por el humano) y `specs/11-…/history.md`.
  - T1-T11 hechas; borrados `specs/24-…/draft/` y `progress/drafts/24-…/`; `status` → `done`.
- **Review:** vuelta 1/3, `APPROVED` (`process_reviewer.md`): corpus completo en el repositorio, comparación diferencial sin regresiones y prueba de guards con agentes reales.
- **Observaciones abiertas del review (no bloquean):**
  - Un `git commit -m` multilínea con correo en un comando con un segmento `VAR=valor` se sigue bloqueando, igual que antes: conforme a R1 y R5, no a la lectura literal del criterio 1.
  - `decide()` busca `commit`, `push`, `merge` y `pull` sobre el texto sin enmascarar, también dentro de cuerpos de heredoc.
  - `sort -o` y `git … --output` escriben sin que el guard lo vea y no figuran en «Limitaciones conocidas».
- **Rama y commits registrados:** rama `24_corregir-el-guard-con-la-redaccion-de-r55-y-el-readme` desde `origin/main` 44cf637; issue #33 creado para el falso positivo del guard con `cp`.
- **Intervenciones del humano:**
  - 2026-12-08 — decisión — agente: leader — comenzar la feature del id 24 («comencemos con el id 24»)
  - 2026-12-08 — aclaración — agente: leader — ante «¿harness o sistema?»: este desarrollo es harness
  - 2026-12-08 — pedido de cambio — agente: leader — Q3: generar un draft del cambio de R55 y que el humano lo copie con un comando que le pase el leader
  - 2026-12-08 — decisión — agente: leader — Q1, Q2, Q4 y Q5: se queda con las propuestas (incluida la autorización de Q2 para tocar `specs/11-…/`, solo R55 y su entrada de `history.md`)
  - 2026-12-08 — pedido de cambio — agente: leader — anotar como issue nuevo el falso positivo del guard con `cp` hallado por el `spec_author` (fuera del alcance de esta feature)
  - 2026-12-08 — aprobación — agente: leader — aprueba el spec («apruebo el spec»)
  - 2026-12-08 — aclaración — agente: leader — ejecutó la promoción del guard y la copia de R55 («ya está copiado, podés verificarlo»)
- **Próximo:** el leader hace el commit de cierre (`Closes #24`) y decide con el humano si las observaciones van a issues.

### 2026-12-09 — 24-corregir-el-guard-con-la-redaccion-de-r55-y-el-readme (push, PR e issue)
- **Agente:** leader.
- **Cambios:** push de la rama, PR #35 hacia `main` e issue #34 con los hallazgos del guard.
- **Intervenciones del humano:**
  - 2026-12-09 — aprobación — agente: leader — pide el push de la rama y el PR («hagamos el push de la rama y el pr»)
  - 2026-12-09 — pedido de cambio — agente: leader — agregar todos los hallazgos pendientes en un único issue nuevo de GitHub
- **Próximo:** el humano revisa e integra el PR #35.
