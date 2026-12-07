# Spec author — feature 9-definir-el-protocolo-de-trabajo-entre-agentes

**Resultado:** spec_ready

Relanzamiento por pedido de cambio del humano (2026-12-07). La feature había vuelto
a `spec_ready` desde `in_progress` (`ae5753d`), con T1-T14 implementadas en
`d5e0650` y todavía sin revisar. Solo se tocó lo necesario y se conservó la
numeración.

## Archivos escritos

- `specs/9-definir-el-protocolo-de-trabajo-entre-agentes/requirements.md`:
  - **glosario**: el valor de la línea de resultado y el veredicto de una versión
    de `process_reviewer.md`;
  - **R28 reescrito**: cuenta el veredicto y no el texto;
  - **R81 nuevo**: un `APPROVED` que cite `CHANGES_REQUESTED` no cuenta, y
    tampoco una versión sin línea de resultado;
  - **R82 nuevo**: el importador crea `history.md` igual que la plantilla de
    `docs/specs.md` hasta `## Bitácora`, con `### Intervenciones del humano`;
  - R58, R71 y R75 ajustados (incluye R1-R82) y tabla de cobertura;
  - `202612051515-github-issue-import` R3 pasa a «siguen vigentes».
- `specs/9-definir-el-protocolo-de-trabajo-entre-agentes/design.md`:
  - §1: la revisión, y qué implica que `scripts/issue_import.mjs` sea de
    enforcement (`init` lo importa; el merger no lo toca; no activa los puntos 4
    ni 5 de `docs/verification.md`);
  - §4.1 nuevo: la plantilla del importador;
  - §6: la nueva aprobación lleva el trailer y abre una serie nueva;
  - §7: `reviewVerdict(text)` lee la primera línea que empieza por
    `**Veredicto:**`;
  - §9: tabla «Modificar en la revisión», con `protocol.mjs`, `issue_import.mjs` y
    `docs/enforcement.md`;
  - §10 y §11 (alternativas 12-14);
  - §12: V63, V67 y V68, más las nuevas V72 (veredicto propio, con un caso de
    control y la repetición de V50-V52 y V69) y V73 (plantilla del importador
    frente a `docs/specs.md`).
- `specs/9-definir-el-protocolo-de-trabajo-entre-agentes/tasks.md`:
  - T16-T19 nuevas, sin marcar y antes de T15:
    - T16: hook;
    - T17: importador;
    - T18: `docs/enforcement.md`;
    - T19: comprobaciones y trazabilidad.
  - T1-T14 siguen en `[x]`.
  - T15 sigue pendiente; ahora pide repetir V0-V66 y V69-V73.
- `specs/9-definir-el-protocolo-de-trabajo-entre-agentes/history.md`: entrada nueva
  en la Bitácora. La Sesión actual no se tocó.
- `specs/9-definir-el-protocolo-de-trabajo-entre-agentes/feature.json`: sin cambios
  (ya en `spec_ready`).

## Preguntas abiertas para el humano

Q16-Q19 **no están adoptadas**: ningún `R<n>` depende de ellas y el spec es
coherente con cualquier respuesta. Si aceptas alguna, el leader me relanza y añado
lo indicado en «Si sí» como tasks nuevas desde T20.

| Q | Pregunta | Propuesta por defecto |
|---|----------|-----------------------|
| Q16 | El diagrama no tiene `in_progress` → `spec_ready` para cuando pides cambiar el spec durante la implementación, que es justo este caso (`ae5753d`). ¿Se añade? | **Sí.** Sería la transición T18 del diagrama (`in_progress` → `spec_ready`: el humano pide cambios al spec · leader · commit sin trailer), sin pasar por `blocked`. El leader registra la intervención, espera a que no haya un subagente en curso, pone `spec_ready` en un commit `Agente: leader` y relanza al `spec_author`. Este conserva las tasks `[x]` y añade las nuevas sin marcar. La nueva aprobación sigue el Caso B: lleva el trailer y abre una serie nueva. **Si sí, cambian:** R2 (T1-T18), R62 (conservar las tasks hechas), `leader.md` (regla nueva) y `spec_author.md`; `design.md` §3.1 (tabla y Mermaid) y `docs/protocol.md` (diagrama y tabla); V2, V14 y V70; tasks nuevas. **Si no:** nada cambia y el paso queda sin documentar, o el leader tendría que pasar por `blocked` (T15 y T16 del diagrama, dos commits). |
| Q17 | El hook `Stop` pidió al leader commitear mientras el `implementer` seguía en segundo plano. `Stop` salta al final de cada turno del leader: con un subagente en segundo plano, el turno termina mientras ese subagente escribe, y el hook pide commitear trabajo a medias. R61 ya exige lanzar en primer plano (salvo explorers), pero en esta sesión el leader seguía el `leader.md` anterior, que se cargó al iniciar. ¿Qué se hace? | **(a) Sin cambiar la lógica del hook.** El mensaje de `Stop` añade «si un subagente sigue en curso, no commitees sus cambios: espera a que termine», `leader.md` lo ordena y la limitación queda en §10 y en `docs/enforcement.md`. **Si (a), cambian:** R51 (texto del mensaje), R61 y R58; `design.md` §7 y §10; `protocol.mjs` (solo el mensaje), `leader.md` y `docs/enforcement.md`; V44 y V58; tasks nuevas. **Alternativa (b):** el hook sabe qué subagentes corren. `SubagentStart` los registra en un archivo bajo `.git/`, `SubagentStop` los borra y `Stop` sale con 0 mientras quede alguno. Esto cubre también Q9. **Si (b), cambian además:** R nuevos para `SubagentStart` y el registro; R41 y R57 ampliados; `settings.json` e `init.mjs`; `design.md` §2, §7 y §11; V nuevas. Riesgo de (b): un registro huérfano (subagente abortado) deja `Stop` mudo. **Si no:** nada cambia. |
| Q18 | Los hooks nuevos se activaron en la sesión en curso, sin abrir otra. El spec dice lo contrario: `design.md` §2.4 y §10 («aplican en la siguiente sesión»), `docs/enforcement.md` (ya implementado: «Limitaciones», último punto), V65 y T15 («en una sesión nueva»). R73 no exige una sesión nueva. Lo que sí se carga al iniciar son las instrucciones del agente principal (`CLAUDE.md` y `leader.md`). ¿Cómo queda V65? | **Corregir la afirmación y mantener V65 en una sesión nueva**, pero por otra razón: el leader que orquesta V65 debe seguir el `leader.md` nuevo, y ese se carga al iniciar. El texto quedaría: «Claude Code puede activar los cambios de hooks de `settings.json` en la sesión en curso; compruébalo con `/hooks`». **Si sí, cambian:** `design.md` §2.4 y §10, la justificación de V65 y `docs/enforcement.md` (una task nueva). R73 y T15 no cambian. **Alternativa:** hacer V65 en la sesión actual. T15 y V65 quitarían «sesión nueva» y el reviewer registraría como prueba de que los hooks están activos el lanzamiento bloqueado con el worktree sucio. **Si no:** queda la afirmación inexacta. |
| Q19 | El pre-commit y la CI tienen el fallo simétrico al de R81: `scripts/harness_gate.mjs` busca `Veredicto:\**\s*APPROVED` en todo el informe, así que un `CHANGES_REQUESTED` que cite `**Veredicto:** APPROVED` pasa como aprobado (en `process_reviewer.md` y en `process_reviewer_merge.md`). ¿Se corrige en esta feature? | **No: abrir un issue aparte.** No lo pediste, toca otro archivo de enforcement y los contratos de la feature 4 (R42, R44) y de `202612051440-harness-guard`. Hoy lo mitiga `reviewer.md` («no copies la lista de opciones»). **Si sí, cambian:** R83 nuevo (el gate toma el veredicto de la línea de resultado en `--staged` y `--range`); `design.md` §6, §9 (`harness_gate.mjs` pasa a «Modificar»; compartir `reviewVerdict` exigiría moverla a `harness_common.mjs`) y §12; la tabla de requisitos afectados de otras features; una V nueva con el pre-commit real; tasks nuevas. |

## Decisiones anteriores (Q1-Q15, referenciadas por los `(Qn)` del spec)

Todas son del humano (2026-12-07) y adoptan la propuesta por defecto, salvo Q6. El
detalle está en la versión anterior de este informe (`git show d5e0650:specs/9-definir-el-protocolo-de-trabajo-entre-agentes/process_spec_author.md`).

| Q | Decisión |
|---|----------|
| Q1 | Respuesta por consola: solo la ruta; el estado va en `**Resultado:**` o `**Veredicto:**` |
| Q2 | El límite de 3 vueltas se automatiza en `PreToolUse(Agent)` |
| Q3 | Serie con reinicio por el trailer `Harness-Vueltas: reinicio <name>` y la intervención registrada |
| Q4 | Hook `Stop` sobre el leader: insiste una vez y a la segunda avisa |
| Q5 | Explorers en paralelo si todos los cambios están en la lista `"*"` |
| Q6 | **Cambio:** al agotar las 3 vueltas, la feature pasa a `blocked` |
| Q7 | Las intervenciones se registran en la subsección `### Intervenciones del humano` |
| Q8 | Sin sesión abierta, el leader abre una |
| Q9 | No se impone con hook un solo agente principal a la vez |
| Q10 | No se impone la respuesta final con `SubagentStop` |
| Q11 | Sin hook `commit-msg` |
| Q12 | Se ignora `.claude/settings.local.json` |
| Q13 | Commit tras cada agente desde la aprobación del spec |
| Q14 | El commit de toda aprobación del spec lleva el trailer de reinicio |
| Q15 | La sesión sigue abierta mientras se espera la decisión sobre una feature `blocked` |

## Notas para el leader

- Los hooks de protocolo están activos en esta sesión. Antes de lanzar al
  implementer, commitea estos cambios (R31); si no, `PreToolUse` lo bloquea.
- La nueva aprobación sigue el Caso B: el commit lleva
  `Harness-Vueltas: reinicio 9-definir-el-protocolo-de-trabajo-entre-agentes` y el
  implementer va con `vuelta 1/3`, solo para T16-T19.
- El «Próximo paso» de la Sesión actual de `history.md` está desactualizado
  (habla de decidir los dos puntos); actualizarlo te toca a ti.

## Motivo del bloqueo (si aplica)

No aplica.
