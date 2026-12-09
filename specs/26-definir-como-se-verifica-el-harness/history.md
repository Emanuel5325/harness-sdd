# Historia — 26-definir-como-se-verifica-el-harness

> Bitácora de la feature `26-definir-como-se-verifica-el-harness`. La sección **Sesión actual** refleja el
> trabajo en curso y se vacía (vuelve a esta plantilla) al cerrar la sesión.
> La sección **Bitácora** es append-only: solo se añaden entradas al final.

## Sesión actual

- **Agente:** leader
- **Inicio:** 2026-12-09

### Plan

Fase de spec (`spec_author`) y pausa en `spec_ready` para la aprobación humana.

### Notas

- 2026-12-09 — leader: rama `create` `26_definir-como-se-verifica-el-harness` desde `origin/main` 70ed81a
- 2026-12-09 — leader: `spec_author` interrumpido por límite de uso; se commitea su trabajo parcial (`requirements.md`, `design.md`; sin `tasks.md` ni informe)

- 2026-12-09 — leader: terminó spec_author — specs/26-definir-como-se-verifica-el-harness/process_spec_author.md

### Intervenciones del humano

- 2026-12-09 — decisión — agente: leader — comenzar el desarrollo del id 26; es un desarrollo del harness (no del sistema)

- 2026-12-09 — decisión — agente: leader — relanzar al `spec_author` tras su interrupción por el límite de uso de la cuenta

### Próximo paso

Relanzar al `spec_author` (continúa desde `requirements.md` y `design.md` parciales).

## Bitácora

### 2026-12-09 — 26-definir-como-se-verifica-el-harness (importada del issue #26)
- **Agente:** leader (import-issue).
- **Cambios:** alta de la feature en `pending` importada del issue #26.
- **Próximo:** el leader lanza el `spec_author`.

### 2026-12-09 — 26-definir-como-se-verifica-el-harness (spec)
- **Agente:** spec_author (relanzado tras la interrupción por límite de uso; revisa y completa el trabajo parcial de `e991f8c`).
- **Cambios:** `requirements.md` (R1-R39 en EARS; R8, R33 y R36 partidos en R37, R38 y R39 para dejar un solo `DEBE`; R9-R10 corregidos para que los `R<n>` de remediación, del sistema, se verifiquen con `./init.sh` y su fila «Remediación» y no con un test), `design.md` (inventario de «test» verificado sobre `e991f8c` y ampliado con «prueba»; qué viaja a un proyecto que adopta el harness; opciones A/B/C de tests automáticos con la A propuesta; draft de enforcement para `CLAUDE.md` y `.claude/agents/{implementer,reviewer,spec_author}.md`; humo del hook incluido en la verificación; V1-V39) y `tasks.md` (T1-T14, con T9-T12 solo en el draft); `status` → `spec_ready`.
- **Preguntas abiertas:** Q1-Q5 en `process_spec_author.md`. Q1 (tests automáticos de `scripts/*.mjs` y hooks) la decide el humano y el leader la registra como `decisión`: sin ella el `implementer` termina `blocked` (T1).
- **Próximo:** puerta de aprobación humana.
