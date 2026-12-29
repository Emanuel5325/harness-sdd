# Spec author — feature 32-revisar-el-draft-antes-de-promoverlo-y-alinear-el-arranque

**Resultado:** spec_ready

El orden pasa a ser: el implementer deja el draft, el reviewer lo revisa sin promover, tú
promueves lo aprobado y el leader hace la comprobación posterior. `CLAUDE.md` y `AGENTS.md`
pasan a decir que un fallo solo por vulnerabilidades inicia la remediación.

## Tu pedido de cambio: el orden de los merges (Q6)

**Era necesario y está incluido.** En un merge con conflictos en archivos de enforcement, hoy
promueves la resolución del `merger` antes de que la vea el reviewer y, si él pide cambios,
vuelves a promover, hasta tres veces. El commit del merge no obliga a ese orden: la promoción
solo tiene que ir antes del commit.

El orden nuevo del merge es:

1. El `merger` deja su resolución en el draft.
2. El leader ejecuta `./init.sh` y el reviewer revisa, cada uno en una copia del merge ya
   resuelto, fuera del repositorio. La crea un subcomando nuevo,
   `draft_flow.mjs merge-stage`.
3. Con el `APPROVED`, promueves tú, una sola vez.
4. El leader comprueba que lo promovido es, byte a byte, lo aprobado, repite `./init.sh` y
   crea el commit del merge.

Un merge sin conflictos en archivos de enforcement no cambia: ahí no promueves nada.

**Qué está probado.** Hice un prototipo fuera del repositorio con un merge simulado y los casos
probados dieron lo esperado (`design.md` §11.1). El merge y el commit reales no los pude
probar, porque el guard no me los permite: los prueba el implementer con la receta de
`docs/verification.md` (R73).

**Lo que más cambia para ti:** ni `draft_flow.mjs command` ni `merge-command` dan la línea de
promoción si el reviewer no aprobó ese draft exacto (Q3). Hoy la línea sale en cada handoff
aunque nadie haya revisado nada.

## Archivos escritos

- `requirements.md`: R1-R73. Cambian R6, R20, R23, R43, R47 y R49; R52-R73 son nuevos.
- `design.md`: §11 es el merge; el resto se ajusta donde lo citaba.
- `tasks.md`: T1-T17. T14-T17 son nuevas.
- `feature.json`: sigue en `spec_ready`, sin cambios.
- `history.md`: entrada de la Bitácora.

Nueve archivos son de enforcement y van por el draft, en una promoción: `CLAUDE.md`,
`leader.md`, `reviewer.md`, `implementer.md`, `spec_author.md`, `merger.md`, `sync-main.md`,
el `SKILL.md` de `/handoff` y `scripts/draft_flow.mjs`. Los dos nuevos son `merger.md` y
`sync-main.md`. No cambian el guard, los hooks, el chequeo de git, `harness.json` ni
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
- `30-crear-una-skill-de-handoff-para-retomar-sesiones` R36 (solo el comando de promoción, también la de un merge, con el draft sin aprobar)

Nuevos, por el merge:

- `44-definir-como-se-resuelven-en-sync-main-los-conflictos-de-merge-en-archivos-de-enforcement` R8 (solo M7, M12-M14, M17, M19-M22 y el conjunto M1-M25)
- `44-definir-como-se-resuelven-en-sync-main-los-conflictos-de-merge-en-archivos-de-enforcement` R19
- `44-definir-como-se-resuelven-en-sync-main-los-conflictos-de-merge-en-archivos-de-enforcement` R21
- `44-definir-como-se-resuelven-en-sync-main-los-conflictos-de-merge-en-archivos-de-enforcement` R22 (solo «y seguir en «Resultado de `./init.sh`»»)
- `44-definir-como-se-resuelven-en-sync-main-los-conflictos-de-merge-en-archivos-de-enforcement` R31 (solo con el draft sin aprobar, sin fila en `process_merger.md` o con marcadores)
- `44-definir-como-se-resuelven-en-sync-main-los-conflictos-de-merge-en-archivos-de-enforcement` R33 (solo «que `merge-check` sale con código 0»)
- `44-definir-como-se-resuelven-en-sync-main-los-conflictos-de-merge-en-archivos-de-enforcement` R34 (solo «en el árbol de trabajo»)
- `44-definir-como-se-resuelven-en-sync-main-los-conflictos-de-merge-en-archivos-de-enforcement` R37 (solo «sobre el árbol de trabajo»)
- `44-definir-como-se-resuelven-en-sync-main-los-conflictos-de-merge-en-archivos-de-enforcement` R45 (solo el orden de los pasos posteriores al `merger`)
- `44-definir-como-se-resuelven-en-sync-main-los-conflictos-de-merge-en-archivos-de-enforcement` R51 (solo quién lo impone: «y el reviewer»)
- `44-definir-como-se-resuelven-en-sync-main-los-conflictos-de-merge-en-archivos-de-enforcement` R58 (solo cuando lo promovido no es el draft aprobado)
- `44-definir-como-se-resuelven-en-sync-main-los-conflictos-de-merge-en-archivos-de-enforcement` R71 (solo dónde se ejecuta `check <name>` con archivos de enforcement en conflicto)
- `4-agente-merger-para-resolver-conflictos-de-merge` R28 (solo el `./init.sh` posterior a la promoción de un merge)
- `4-agente-merger-para-resolver-conflictos-de-merge` R33 (solo con archivos de enforcement en conflicto)
- `4-agente-merger-para-resolver-conflictos-de-merge` R39, R60 (solo el `./init.sh` posterior a la promoción de un merge)
- `9-definir-el-protocolo-de-trabajo-entre-agentes` R3 (solo M7, M12-M14, M17 y el conjunto M1-M17)

## Preguntas abiertas para el humano

Q6 queda resuelta con tu pedido. Q1-Q5 siguen con la misma propuesta; Q1 y Q3 se extienden al
merge. Q7 es nueva.

| Q | Pregunta | Propuesta por defecto |
|---|----------|-----------------------|
| Q1 | Si rechazas la promoción o falla la comprobación posterior, ¿la corrección cuenta como una vuelta? | Sí (R34, R35): lleva otro implementer y otra revisión. El rechazo o el fallo, por sí solos, no cuentan. Si la aprobada era la vuelta 3, la feature pasa a `blocked` y decides si autorizas otra serie. En un merge, igual con sus rondas (R70): tras la tercera, el merge queda detenido hasta que autorices otra. |
| Q2 | ¿Quién hace la comprobación posterior? | El leader (R21), con el resultado en `history.md`. `check` en 0 ya demuestra que lo activo es lo revisado, y solo él puede lanzar la prueba con agentes reales. La alternativa es otro lanzamiento del reviewer por cada draft. |
| Q3 | ¿`command` y `merge-command` se niegan a dar la línea sin un `APPROVED` del draft actual? | Sí (R19, R64). El criterio solo pide que el leader no la pida, pero sin esto el handoff la adelantaría. |
| Q4 | Si falla una prueba con los destinos ya commiteados, ¿se quedan en la rama mientras se corrige? | Sí (R32), salvo que decidas deshacerlos. Hay que commitearlos antes porque el hook no deja lanzar agentes con el worktree sucio. En un merge no se da: nada se commitea hasta el final. |
| Q5 | Esta feature se promueve con el orden actual. ¿Y si el reviewer pide cambios después? | Solo la primera promoción usa el orden actual; desde la vuelta 2 rige el nuevo (R49), que ya estará activo. |
| Q7 | Si la resolución de un merge cambia el guard o los permisos, ¿se hace también ahí la prueba con agentes reales? | Sí (R23, R66), como en una feature. Hoy no se hace en los merges. Cuesta lanzar cuatro agentes antes del commit, solo en esos merges. |

## Observaciones

- **Límites.** Nada impide que copies un draft a mano sin revisión. Y los archivos de
  enforcement que `main` cambia sin conflicto se activan con el propio `git merge`, antes de
  la revisión del merge: ya se revisaron en su feature, y eso no cambia.
- **Otras ramas abiertas.** En el primer merge que lleve esta feature a otra rama, el leader
  puede tener aún las instrucciones viejas y pedir la línea antes de la revisión. El script se
  la negará: basta con que relea `leader.md` (`design.md` §9).
- **Leader de la sesión.** Tras la promoción tiene que releer `leader.md` del disco, porque su
  prompt puede ser el anterior (R28).
- **Bloqueos del guard al redactar.** En la primera redacción bloqueó tres comandos y no los
  rodeé. En esta, dos: escribir un script temporal con una ruta relativa, que el guard lee como
  del repositorio (lo repetí con la ruta absoluta de la carpeta temporal), y crear otro en la
  misma llamada que lo ejecutaba (lo separé en dos, como pide `docs/enforcement.md`).
