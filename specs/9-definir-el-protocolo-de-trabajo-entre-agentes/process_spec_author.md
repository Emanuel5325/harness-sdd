# Spec author — feature 9-definir-el-protocolo-de-trabajo-entre-agentes

**Resultado:** spec_ready

## Archivos escritos

- `specs/9-definir-el-protocolo-de-trabajo-entre-agentes/requirements.md` (R1-R80,
  desviaciones declaradas y tabla de requisitos reemplazados de features anteriores)
- `specs/9-definir-el-protocolo-de-trabajo-entre-agentes/design.md`
- `specs/9-definir-el-protocolo-de-trabajo-entre-agentes/tasks.md` (T1-T15)
- `specs/9-definir-el-protocolo-de-trabajo-entre-agentes/feature.json` (`spec_ready`)
- `specs/9-definir-el-protocolo-de-trabajo-entre-agentes/history.md` (entradas en la Bitácora)

## Lo que el humano tiene que revisar primero

1. **Desviaciones declaradas** (cabecera de `requirements.md` y `design.md` §1):
   C8 sin tests (decisión tuya); C5 sin commit por agente durante un merge; C6
   interpretado como «solo quedan los cambios del agente al terminar y limpio tras
   el commit del leader», porque ningún evento de Claude Code permite que el
   worktree esté vacío al terminar un subagente (`design.md` §2, verificado sobre
   Claude Code 2.1.337: `SubagentStart` no puede bloquear; `PostToolUse(Agent)` llega
   al lanzar porque los agentes van en segundo plano por defecto).
2. **Requisitos reemplazados** de las features 3 y 4 (final de `requirements.md`).
   Casi todos dependen de Q1.
3. **Q14 y Q15** (nuevas, abiertas por tu decisión sobre Q6; ver abajo).

## Decisiones del humano (2026-12-07)

Acepta las propuestas por defecto de Q1-Q5 y Q7-Q13. **Cambia Q6**: al agotar las
3 vueltas la feature pasa a `blocked` (no se queda en `in_progress`); el leader
sigue consultando al humano.

| Q | Pregunta | Decisión | R afectados |
|---|----------|----------|-------------|
| Q1 | ¿Respuesta por consola: solo la ruta o `<estado> -> <ruta>`? | Solo la ruta; el estado va en `**Resultado:**`/`**Veredicto:**` | R17, R18, R19, R65 y la tabla de reemplazados |
| Q2 | ¿Se automatiza el límite de 3 vueltas con un hook? | Sí, en `PreToolUse(Agent)` | R28, R29 |
| Q3 | ¿Qué cuenta como vuelta y cómo se reinicia la serie? | Propuesta por defecto (reinicio con trailer `Harness-Vueltas: reinicio <name>` y tu intervención registrada) | R22, R27, R28 |
| Q4 | ¿Hook `Stop` sobre el leader? | Sí: insiste una vez y a la segunda avisa | R42, R51, R52 |
| Q5 | ¿Explorers en paralelo con cambios de otros explorers? | Sí, si todos los cambios están en la lista `"*"` | R46 |
| Q6 | Al agotar las 3 vueltas, ¿qué `status` queda? | **`blocked`** (cambio respecto de la propuesta `in_progress`) | R2, R4, R13, R22, R26-R29, R58, R61, R63, R66, R71, R77-R80 |
| Q7 | ¿Dónde se registran las intervenciones? | Subsección `### Intervenciones del humano` | R9, R11, R12 |
| Q8 | ¿Intervenciones sin sesión abierta? | El leader abre una sesión | R10, R13 |
| Q9 | ¿Un solo agente principal a la vez por hook? | No en esta feature | R61 |
| Q10 | ¿Imponer la respuesta final con `SubagentStop`? | No en esta feature | — |
| Q11 | ¿Hook `commit-msg`? | No | — |
| Q12 | ¿Ignorar `.claude/settings.local.json`? | Sí | R43 |
| Q13 | ¿Commit tras cada agente ya en esta feature? | Sí, desde la aprobación del spec | `design.md` §6 |

## Preguntas abiertas nuevas (con la propuesta por defecto que adopta el spec)

| Q | Pregunta | Propuesta por defecto | Alternativa | R afectados |
|---|----------|-----------------------|-------------|-------------|
| Q14 | Si eliges «pedir cambios al spec» para una feature agotada, la vuelve a aprobar y pasa a `in_progress`: sin un reinicio, el hook seguiría contando las 3 `CHANGES_REQUESTED` anteriores y bloquearía al implementer. ¿La aprobación del spec abre siempre una serie nueva? | **Sí**: el commit de toda aprobación del spec (T5) lleva el trailer de reinicio. Así «la serie empieza al entrar en `in_progress`» coincide con lo que cuenta el hook. En la primera aprobación no cambia nada (no hay vueltas previas). | Solo reinicia una autorización expresa de otra serie: tras aprobar un spec cambiado, el leader te pregunta además si autorizas otra serie (dos intervenciones) | R77, R27, `design.md` §8 |
| Q15 | Con la feature en `blocked` mientras el leader espera tu decisión: R13 decía cerrar la sesión «cuando la feature queda `blocked` y el flujo se detiene». ¿Se cierra la sesión en ese momento? | **No**: la sesión sigue abierta mientras espera tu respuesta (la registra en ella y, si reanudas, se sigue en la misma sesión). Se cierra si decides no reanudarla en esta sesión o das por terminada la sesión. Aplica a cualquier `blocked`, no solo al límite de vueltas. | Cerrar la sesión al pasar a `blocked` y abrir otra (R10) cuando respondas | R13, `design.md` §4 |

Ninguna de las dos bloquea la implementación: si eliges la alternativa, cambian R77
o R13 (conservando su número) y las comprobaciones V70 o V9.

## Cambios de esta revisión (Q6 → `blocked`)

- **Diagrama (R2, `design.md` §3.1):** desaparece el subestado `escalado`; T11
  pasa a ser `in_progress` (desde `revisando`) → `blocked`, dibujada como
  transición del estado compuesto (Mermaid no admite de forma fiable transiciones
  de un subestado a un estado externo); T12 pasa a ser `blocked` → `in_progress`
  con el trailer de reinicio; T5 lleva el trailer (Q14); T16 sin trailer continúa
  la serie. Diagrama de apoyo de vueltas en §8.
- **Quién escribe el `status`:** el leader (`specs/*/feature.json` está en su lista
  de escritura). Orden al agotar (R26): commit del reviewer (R31, `Vuelta: 3/3`),
  `blocked` + nota «límite de 3 vueltas» en un commit `Agente: leader`, consulta con
  tres opciones: otra serie, pedir cambios al spec o dejarla `blocked`.
- **Salir de `blocked` (R27, R78, Caso E nuevo de `leader.md`):** solo por tu
  decisión nombrando la feature (la selección «siguiente feature pendiente» sigue
  excluyendo las `blocked`). Otra serie: intervención + `in_progress` + trailer en
  un único commit antes de lanzar al implementer con `vuelta 1/3`. Cambios al spec:
  `spec_ready`, `spec_author`, nueva aprobación con trailer (R77). Reanudar sin
  trailer: la serie continúa.
- **Hook (R28, R29, `design.md` §7):** solo cuenta features en `in_progress`; su
  mensaje pide pasar la feature a `blocked` y consultar. Con la feature ya en
  `blocked` no bloquea (alternativa de contar también `blocked` descartada en §11:
  la comprobación sería global y no añade protección). Es respaldo si el leader no
  la pasa a `blocked` o la devuelve a `in_progress` sin trailer.
- **Pre-commit y guard:** sin cambios. Los commits del leader sobre `status` no
  tocan rutas protegidas; con la feature en `blocked` el pre-commit rechaza commits
  con rutas protegidas, por eso el commit que la devuelve a `in_progress` va antes
  del implementer. `guard.mjs` no mira el `status`. Comprobado en V69 (R80).
- **Implementer (R79):** pre-condición explícita: si la feature no está en
  `in_progress` (incluido `blocked`), para sin cambiar el `status`.
- **Sesión (R13, Q15):** abierta mientras se espera tu decisión.
- **Verificaciones:** V2, V9, V19, V20, V25, V50, V51, V63, V67, V68 ajustadas; nuevas
  V69 (secuencia agotamiento/reanudación con pre-commit y hook reales), V70 (Casos B
  y E de `leader.md`) y V71 (pre-condición del implementer).
- **Tasks:** T1, T2, T5, T7, T9, T11, T12, T13 y T15 ajustadas.
- Coherencia comprobada: cada R1-R80 aparece en la tabla de cobertura, en alguna
  task y en alguna V de `design.md` §12.

## Notas para el leader

- La prueba con agentes reales (V65, R73) requiere una sesión nueva de Claude Code
  después de que el implementer cambie `.claude/settings.json` (los hooks se cargan
  al iniciar la sesión).
- Con este protocolo, la carpeta importada `specs/<name>/` se commitea en la rama
  de la feature antes de lanzar al `spec_author` (R35); en esta sesión todavía está
  sin trackear porque rige el protocolo anterior.
- Con la propuesta de Q14, el commit de aprobación de esta feature ya debería
  llevar `Harness-Vueltas: reinicio 9-definir-el-protocolo-de-trabajo-entre-agentes`
  (`design.md` §6, «Plan de commits»).
