# Historia — 44-definir-como-se-resuelven-en-sync-main-los-conflictos-de-merge-en-archivos-de-enforcement

> Bitácora de la feature `44-definir-como-se-resuelven-en-sync-main-los-conflictos-de-merge-en-archivos-de-enforcement`. La sección **Sesión actual** refleja el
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

### 2026-12-10 — 44-definir-como-se-resuelven-en-sync-main-los-conflictos-de-merge-en-archivos-de-enforcement (importada del issue #44)
- **Agente:** leader (import-issue).
- **Cambios:** alta de la feature en `pending` importada del issue #44.
- **Próximo:** el leader lanza el `spec_author`.

### 2026-12-10 — 44-definir-como-se-resuelven-en-sync-main-los-conflictos-de-merge-en-archivos-de-enforcement (spec)
- **Agente:** spec_author.
- **Cambios:** `requirements.md` (R1-R59 en EARS, cobertura C1-C6, glosario y `## Requisitos reemplazados` con 20 filas de las features 3, 4, 9, 11 y `202612051440-harness-guard`), `design.md` (neutralización con `git checkout --ours`, el `merger` resuelve el enforcement en el draft, `merge-command`/`merge-check` de `draft_flow.mjs`, pre-commit, criterios del reviewer, diagrama M1-M23, comprobación reproducible y 8 alternativas descartadas) y `tasks.md` (T1-T16; T5-T13 solo en el draft). `feature.json`: `status` → `spec_ready` y `"scope": "harness"` (faltaba; decisión del humano ya registrada como intervención del leader).
- **Informe:** [process_spec_author.md](process_spec_author.md).
- **Próximo:** el leader pide al humano la aprobación del spec (preguntas abiertas Q1-Q6).

### 2026-12-10 — 44-definir-como-se-resuelven-en-sync-main-los-conflictos-de-merge-en-archivos-de-enforcement (spec, pedido de cambio Q4)
- **Agente:** spec_author.
- **Cambios:** el draft propio ya promovido que un merge deja desfasado se resuelve en esta feature. `requirements.md`: C7 y R60-R75 (`merge-prune` en `draft_flow.mjs`, leader y `/sync-main` lo ejecutan en todo merge tras la neutralización, reviewer exige `check` en 0 en modo merge, pre-commit rechaza un draft pendiente respecto del índice, docs y comprobación reproducible); R8, R25, R43, R45 y R49 ampliados; glosario; «Requisitos reemplazados» con filas nuevas o ampliadas de la feature 4 (R27, R44, R59), 9 (R3) y 11 (R9, R45). `design.md`: D9-D10, §4, §7, §8, §9 (M1-M25), §10-§15 (P8, F1-F14, G14, S6-S8, alternativas 9-14). `tasks.md`: T1-T16 actualizadas. Q1, Q2, Q3, Q5 y Q6 sin cambios. `status` sigue en `spec_ready`.
- **Informe:** [process_spec_author.md](process_spec_author.md).
- **Próximo:** el leader vuelve a pedir al humano la aprobación del spec (preguntas abiertas Q7-Q10).

### 2026-12-10 — 44-definir-como-se-resuelven-en-sync-main-los-conflictos-de-merge-en-archivos-de-enforcement (implementación y cierre)
- **Agente:** implementer (vueltas 1/3 y 2/3 y ejecución de cierre); reviewer APPROVED en la vuelta 2/3.
- **Cambios:** T1-T14 (docs en su sitio; nueve archivos de enforcement en el draft, promovidos por el humano con `draft_flow.mjs`), T15 (prueba de guards con agentes reales anotada en las Notas y repetición del reviewer) y T16 (cierre: `draft_flow.mjs check` sale 0, `specs/<name>/draft/` borrado). Vuelta 2: corregida la fila `merger` de la tabla de permisos de `docs/enforcement.md`.
- **Informes:** [process_implementer.md](process_implementer.md), [process_reviewer.md](process_reviewer.md).
- **Acciones humanas borradas:** ninguna (`progress/human_actions/<name>/` no existía).
- **Intervenciones del humano:**
  - 2026-12-10 — aclaración — agente: leader — la feature desarrolla el harness (no el código del sistema).
  - 2026-12-10 — decisión — agente: leader — Q1, Q2, Q3, Q5 y Q6 del informe del spec_author: de acuerdo con la propuesta por defecto.
  - 2026-12-10 — pedido de cambio — agente: spec_author — Q4: sumar a esta feature el caso del draft propio ya promovido que queda desfasado cuando un merge de main cambia sus destinos sin conflicto (en vez de issue aparte). El resto lo aprueba si no hay consultas; la aprobación se da sobre el spec cambiado.
  - 2026-12-10 — aprobación — agente: leader — aprueba el spec ajustado (R1-R75, T1-T16) y los reemplazos de «Requisitos reemplazados»; responde solo «aprobado», sin objetar Q7-Q10, por lo que rigen sus propuestas por defecto.
  - 2026-12-10 — aprobación — agente: leader — promoción del draft de enforcement ejecutada por el humano en su terminal (`node scripts/draft_flow.mjs command <name>` con `command node` y `eval` de la línea, tras un primer intento fallido por el alias `winpty` de su `node`): los nueve destinos copiados; `draft_flow.mjs check` sale 0 y `./init.sh` sale 0.
- **Próximo:** el leader commitea el cierre.

### 2026-12-10 — 44-definir-como-se-resuelven-en-sync-main-los-conflictos-de-merge-en-archivos-de-enforcement (push y PR)
- **Agente:** leader.
- **Cambios:** push de la rama `44_definir-como-se-resuelven-en-sync-main-los-conflictos-de-merge-en-archivos-de-enforcement` y PR #45 contra `main`.
- **Intervenciones del humano:**
  - 2026-12-10 — decisión — agente: leader — pide hacer el push de la rama `44_definir-como-se-resuelven-en-sync-main-los-conflictos-de-merge-en-archivos-de-enforcement`.
  - 2026-12-10 — decisión — agente: leader — confirma crear el PR de la rama contra `main`.
- **Próximo:** revisión y merge del PR por el humano.
