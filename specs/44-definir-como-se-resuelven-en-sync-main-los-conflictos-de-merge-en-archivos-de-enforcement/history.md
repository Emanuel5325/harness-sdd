# Historia — 44-definir-como-se-resuelven-en-sync-main-los-conflictos-de-merge-en-archivos-de-enforcement

> Bitácora de la feature `44-definir-como-se-resuelven-en-sync-main-los-conflictos-de-merge-en-archivos-de-enforcement`. La sección **Sesión actual** refleja el
> trabajo en curso y se vacía (vuelve a esta plantilla) al cerrar la sesión.
> La sección **Bitácora** es append-only: solo se añaden entradas al final.

## Sesión actual

- **Agente:** leader
- **Inicio:** 2026-12-10

### Plan

Caso A: spec_author redacta el spec, puerta de aprobación humana, luego implementer y reviewer.

### Notas

- 2026-12-10 — leader: terminó spec_author — specs/44-definir-como-se-resuelven-en-sync-main-los-conflictos-de-merge-en-archivos-de-enforcement/process_spec_author.md
- 2026-12-10 — leader: rama create `44_definir-como-se-resuelven-en-sync-main-los-conflictos-de-merge-en-archivos-de-enforcement`, origin/main 21d2e00.

### Intervenciones del humano

- 2026-12-10 — aclaración — agente: leader — la feature desarrolla el harness (no el código del sistema).
- 2026-12-10 — decisión — agente: leader — Q1, Q2, Q3, Q5 y Q6 del informe del spec_author: de acuerdo con la propuesta por defecto.
- 2026-12-10 — pedido de cambio — agente: spec_author — Q4: sumar a esta feature el caso del draft propio ya promovido que queda desfasado cuando un merge de main cambia sus destinos sin conflicto (en vez de issue aparte). El resto lo aprueba si no hay consultas; la aprobación se da sobre el spec cambiado.

### Próximo paso

Relanzar al spec_author con el cambio de Q4 y volver a pedir aprobación.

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
