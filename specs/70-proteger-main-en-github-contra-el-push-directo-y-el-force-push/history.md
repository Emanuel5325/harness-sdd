# Historia — 70-proteger-main-en-github-contra-el-push-directo-y-el-force-push

> Bitácora de la feature `70-proteger-main-en-github-contra-el-push-directo-y-el-force-push`. La sección **Sesión actual** refleja el
> trabajo en curso y se vacía (vuelve a esta plantilla) al cerrar la sesión.
> La sección **Bitácora** es append-only: solo se añaden entradas al final.

## Sesión actual

- **Agente:** leader; implementer (vuelta 1/3)
- **Inicio:** 2026-12-30

### Plan

Flujo SDD: spec_author → aprobación humana → implementer → reviewer.

Plan (implementer): las tasks T1..T8 de specs/70-proteger-main-en-github-contra-el-push-directo-y-el-force-push/tasks.md

### Notas

- 2026-12-30 — leader: rama `create` — `70_proteger-main-en-github-contra-el-push-directo-y-el-force-push` — origin/main `c16e765`
- 2026-12-30 — leader: terminó spec_author — specs/70-proteger-main-en-github-contra-el-push-directo-y-el-force-push/process_spec_author.md
- 2026-12-30 — leader: inicio de la implementación — no se lanza al implementer: `main` tiene el ruleset `no push to main` (id 30893040: `deletion`, `non_fast_forward`, `update`, sin excepciones) en lugar de `proteger-main`; falta que el humano lo corrija (T1)
- 2026-12-30 — leader: issue de Q6 creado — #73
- 2026-12-30 — leader: ruleset `proteger-main` creado (id 30893905) con el comando de `design.md` §3 y la autorización del humano; `no push to main` ya estaba borrado. GitHub añadió por defecto `require_extra_approval_for_unattributed_changes: true` en la regla `pull_request`, que el JSON del spec no define
- 2026-12-30 — implementer: T1-T8 completas (vuelta 1/3); V1-V12 cumplidas y `./init.sh` con código 0. `require_extra_approval_for_unattributed_changes` no tiene efecto con 0 aprobaciones (documentación de GitHub): no afecta a R3 y el JSON documentado no cambia. Informe en `process_implementer.md`
- 2026-12-30 — leader: terminó implementer — specs/70-proteger-main-en-github-contra-el-push-directo-y-el-force-push/process_implementer.md
- 2026-12-30 — leader: vuelta 1/3 — APPROVED — specs/70-proteger-main-en-github-contra-el-push-directo-y-el-force-push/process_reviewer.md

### Intervenciones del humano

- 2026-12-30 — decisión — agente: leader — el humano pide comenzar el desarrollo del ID 70 (importado del issue #70)
- 2026-12-30 — pedido de cambio — agente: leader — Q3: los administradores deben poder saltarse la protección para fusionar ellos mismos un PR, salvo que haya otra forma que no sea quitar el ruleset a mano. El leader responde antes de relanzar al spec_author
- 2026-12-30 — aprobación — agente: leader — aprueba el spec sin cambios y retira el pedido anterior: sin excepciones de administrador («siempre debería haber un CI en verde»); acepta las propuestas por defecto de Q1-Q7, incluido crear el issue de Q6 (`design.md` §7)
- 2026-12-30 — aclaración — agente: leader — el ruleset `no push to main` lo acaba de crear el humano; lo borra por la web y pide que se verifique
- 2026-12-30 — decisión — agente: leader — el humano autoriza al leader a ejecutar, esta única vez, el comando de `design.md` §3 que crea el ruleset `proteger-main` («corre vos el comando. Tienes mi autorización»). Excepción puntual a lo que dicen Q1, T1 y R5 («lo aplica el humano»); no cambia la regla que se documenta

### Próximo paso

_—_

## Bitácora

### 2026-12-30 — 70-proteger-main-en-github-contra-el-push-directo-y-el-force-push (importada del issue #70)
- **Agente:** leader (import-issue).
- **Cambios:** alta de la feature en `pending` importada del issue #70.
- **Próximo:** el leader lanza el `spec_author`.

### 2026-12-30 — 70-proteger-main-en-github-contra-el-push-directo-y-el-force-push (spec)
- **Agente:** spec_author.
- **Cambios:** `requirements.md` (R1-R18), `design.md` y `tasks.md` (T1-T8); `status` a `spec_ready`. Solo se consultó GitHub en lectura: `main` sigue sin protección.
- **Próximo:** el humano revisa el spec y las preguntas de `process_spec_author.md`. Si lo aprueba, aplica el ruleset (`design.md` §3.1) antes de que se lance el `implementer`.
