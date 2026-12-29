# Spec author — feature 32-revisar-el-draft-antes-de-promoverlo-y-alinear-el-arranque

**Resultado:** spec_ready

El orden pasa a ser: el implementer deja el draft, el reviewer lo revisa sin promover, tú
promueves lo aprobado y el leader hace la comprobación posterior. `CLAUDE.md` y `AGENTS.md`
pasan a decir que un fallo solo por vulnerabilidades inicia la remediación.

**Lo que más cambia para ti:** `draft_flow.mjs command` deja de dar la línea de promoción si
el reviewer no aprobó ese draft exacto. Hoy la línea sale en cada handoff aunque nadie haya
revisado nada; con el cambio, solo aparece cuando ya te toca promover (Q3).

## Archivos escritos

- `requirements.md`: R1-R51.
- `design.md`: textos por archivo (§3-§7), verificación (§8), cómo se promueve esta feature
  (§9) y alternativas (§10).
- `tasks.md`: T1-T13.
- `feature.json`: `status` pasa a `spec_ready`.
- `history.md`: entrada de la Bitácora.

Siete archivos son de enforcement y van por el draft, en una promoción: `CLAUDE.md`,
`leader.md`, `reviewer.md`, `implementer.md`, `spec_author.md`, el `SKILL.md` de `/handoff`
y `scripts/draft_flow.mjs`. No cambian el guard, los hooks, `harness.json` ni
`settings.json`.

## Requisitos reemplazados

- `11-definir-permisos-modelo-y-effort-de-cada-agente` R28 (solo con el draft sin aprobar)
- `11-definir-permisos-modelo-y-effort-de-cada-agente` R40 (solo el momento, «CUANDO el implementer termina con `done`», y «que no lance al reviewer mientras `check` no salga con 0»)
- `11-definir-permisos-modelo-y-effort-de-cada-agente` R41 (solo «y lance al reviewer en la misma vuelta»)
- `11-definir-permisos-modelo-y-effort-de-cada-agente` R42 (solo «relanzar al implementer en la misma vuelta», y el caso en que `check` no sale con 0)
- `11-definir-permisos-modelo-y-effort-de-cada-agente` R45 (solo el código 1 de `check`)
- `11-definir-permisos-modelo-y-effort-de-cada-agente` R46 (solo el origen, el destino y la condición de T19, T20 y T21)
- `11-definir-permisos-modelo-y-effort-de-cada-agente` R47 (solo, en la fila de la promoción, quién la comprueba y qué pasa si falla)
- `11-definir-permisos-modelo-y-effort-de-cada-agente` R48
- `11-definir-permisos-modelo-y-effort-de-cada-agente` R49 (solo el flujo «implementer → promoción por el humano → reviewer»)
- `9-definir-el-protocolo-de-trabajo-entre-agentes` R2 (solo T13, con un draft por promover o por comprobar)
- `3-migrar-los-scripts-del-harness-de-python-a-node-js` R119 (solo «que el resultado se registra en `process_reviewer.md`»)
- `30-crear-una-skill-de-handoff-para-retomar-sesiones` R36 (solo el comando de promoción con el draft pendiente y sin aprobar)

## Preguntas abiertas para el humano

| Q | Pregunta | Propuesta por defecto |
|---|----------|-----------------------|
| Q1 | Si rechazas la promoción o falla la comprobación posterior, ¿la corrección cuenta como una vuelta? | Sí (R34, R35): lleva otro implementer y otra revisión. El rechazo o el fallo, por sí solos, no cuentan. Si la aprobada era la vuelta 3, la feature pasa a `blocked` y decides si autorizas otra serie. |
| Q2 | ¿Quién hace la comprobación posterior? | El leader (R21), con el resultado en `history.md`. `check` en 0 ya demuestra que lo activo es lo revisado, y solo él puede lanzar la prueba con agentes reales. La alternativa es otro lanzamiento del reviewer por cada draft. |
| Q3 | ¿`command` se niega a dar la línea sin un `APPROVED` del draft actual? | Sí (R19). El criterio solo pide que el leader no la pida, pero sin esto el handoff la adelantaría. |
| Q4 | Si falla una prueba con los destinos ya commiteados, ¿se quedan en la rama mientras se corrige? | Sí (R32), salvo que decidas deshacerlos. Hay que commitearlos antes porque el hook no deja lanzar agentes con el worktree sucio. |
| Q5 | Esta feature se promueve con el orden actual. ¿Y si el reviewer pide cambios después? | Solo la primera promoción usa el orden actual; desde la vuelta 2 rige el nuevo (R49), que ya estará activo. |
| Q6 | En un merge de `origin/main` también promueves antes de la revisión. ¿Se cambia aquí? | No (R6): el issue solo habla del flujo normal y la feature 44 fijó ese orden. Si lo quieres, sería otro issue. |

## Observaciones

- **Comprobado al redactar.** Los intentos de la prueba de guards (V10) dan hoy el código
  esperado, y un prototipo del cambio de `command`, fuera del repositorio, pasó los casos
  K1-K8 (`design.md` §1).
- **Límite.** `command` comprueba que el draft es el revisado, pero nada impide que copies un
  draft a mano sin revisión.
- **Leader de la sesión.** Tras la promoción tiene que releer `leader.md` del disco, porque
  su prompt puede ser el anterior (R28).
- **Bloqueos del guard al redactar.** Me bloqueó tres comandos y no los rodeé: un commit en un
  repositorio temporal (monté el escenario con `stage`), un `>` dentro de un `awk` y un `rm`
  con una variable en la ruta (lo repetí con la ruta literal).
