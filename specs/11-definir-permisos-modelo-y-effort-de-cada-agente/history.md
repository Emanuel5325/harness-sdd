# Historia — 11-definir-permisos-modelo-y-effort-de-cada-agente

> Bitácora de la feature `11-definir-permisos-modelo-y-effort-de-cada-agente`. La sección **Sesión actual** refleja el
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

### 2026-12-08 — 11-definir-permisos-modelo-y-effort-de-cada-agente (importada del issue #11)
- **Agente:** leader (import-issue).
- **Cambios:** alta de la feature en `pending` importada del issue #11.
- **Próximo:** el leader lanza el `spec_author`.

### 2026-12-08 — 11-definir-permisos-modelo-y-effort-de-cada-agente (spec)
- **Agente:** spec_author.
- **Cambios:** `requirements.md` (R1-R60, tabla de requisitos reemplazados de las
  features 3, 4, 9 y harness-guard), `design.md` (análisis de modelos, campos de
  frontmatter verificados en el changelog de Claude Code 2.1.339, propuesta del
  draft de enforcement con promoción manual por Git Bash, arranque) y `tasks.md`
  (T1-T16); `status` → `spec_ready`. PowerShell: ya resuelto en la feature 3.
- **Preguntas abiertas:** Q1-Q7 en `process_spec_author.md`.
- **Próximo:** aprobación humana del spec o pedido de cambios.

### 2026-12-08 — 11-definir-permisos-modelo-y-effort-de-cada-agente (implementación y cierre)
- **Agente:** implementer.
- **Cambios:** `specs/*/draft/` en la lista de escritura del `implementer`;
  `model` y `effort` en `implementer.md` y `merger.md`; `scripts/draft_flow.mjs`
  y draft de enforcement (bloqueo del `implementer` sobre enforcement en
  `guard.mjs` y `harness_common.mjs`, promovido por el humano en `72467c5`);
  validación de agentes y de drafts en `scripts/init.mjs`; instrucciones de
  agentes, `docs/` y `AGENTS.md` (T1-T16).
- **Verificación:** vuelta 1/3, `APPROVED` (`process_reviewer.md`); prueba de
  guards con agentes reales tras la promoción (R56); al cerrar, `check` del draft
  en 0, `specs/<name>/draft/` borrado y `./init.sh` en verde. Sin scripts de
  acción humana.
- **Observaciones abiertas del review (no bloquean):** texto de R55 sobre el
  `merger` con `PowerShell`; `process_merger.md` de la prueba queda versionado;
  `README.md` no menciona `draft_flow.mjs`.
- **Intervenciones del humano:**
  - 2026-12-08 — decisión — agente: leader — comenzar la feature del issue #11
  - 2026-12-08 — aclaración — agente: leader — lo que se desarrolla es el harness, no el código del sistema
  - 2026-12-08 — decisión — agente: leader — mecanismo de draft: el spec_author lo analiza, lo compara con las acciones humanas por script y propone (opción c); el humano propone que la copia de los archivos de enforcement sea manual y que, al momento de hacerla, el agente le pase un comando de Git Bash, por ser un caso especial de reemplazo de archivos
  - 2026-12-08 — decisión — agente: leader — respuestas a las preguntas abiertas del spec: Q1 (a), promover el draft antes del reviewer; Q2 a Q7, de acuerdo con la propuesta del spec_author
  - 2026-12-08 — aprobación — agente: leader — spec aprobado; pasar a implementación
  - 2026-12-08 — aclaración — agente: leader — informa que ejecutó la promoción del draft (`.claude/hooks/guard.mjs` y `scripts/harness_common.mjs`) y pide verificar la copia; no pegó la salida
- **Próximo:** el leader commitea el cierre (`Closes #11`) y consulta push y PR.

### 2026-12-08 — 11-definir-permisos-modelo-y-effort-de-cada-agente (push y PR)
- **Agente:** leader.
- **Cambios:** el humano borró `process_merger.md` (resto de la prueba de guards,
  `a196fa9`); push de la rama y PR https://github.com/Emanuel5325/harness-sdd/pull/21.
- **Intervenciones del humano:**
  - 2026-12-08 — pedido de cambio — agente: leader — guardar en memoria las observaciones 2 (texto de R55) y 3 (`README.md` sin `draft_flow.mjs`) del review para trabajarlas más adelante, y una regla: si no se puede borrar un archivo de una prueba, pedir al humano que lo borre pasándole el comando
  - 2026-12-08 — decisión — agente: leader — hacer el push de la rama y crear el PR
- **Próximo:** el humano revisa y fusiona el PR.

### 2026-12-08 — 11-definir-permisos-modelo-y-effort-de-cada-agente (corrección de R55 desde la feature 24)
- **Agente:** implementer (feature `24-corregir-el-guard-con-la-redaccion-de-r55-y-el-readme`, issue #24).
- **Cambios:** `requirements.md`, R55: con `PowerShell`, el `merger` solo lleva casos que bloquean; se añade una nota de corrección bajo el requisito. El texto lo prepara el `implementer` en el draft `progress/drafts/24-corregir-el-guard-con-la-redaccion-de-r55-y-el-readme/specs/11-definir-permisos-modelo-y-effort-de-cada-agente/requirements.md.draft` y lo copia el humano sobre `requirements.md`.
- **Motivo:** la feature 4 (R64) bloquea `PowerShell` al `merger` siempre, así que el caso que permite que pedía R55 no puede existir. El error estaba en el texto del requisito, no en la implementación (`process_reviewer.md`, «Observaciones», 1).
- **Aprobación:** excepción a «Toca solo la carpeta de tu feature» aprobada por el humano en la puerta del spec de la feature 24 (ver su `history.md`).
- **Próximo:** —
