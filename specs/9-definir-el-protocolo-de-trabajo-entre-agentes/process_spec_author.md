# Spec author — feature 9-definir-el-protocolo-de-trabajo-entre-agentes

**Resultado:** spec_ready

Relanzamiento por las respuestas del humano a Q16-Q19 (2026-12-07). La feature ya
estaba en `spec_ready` y sigue así. Se conservan la numeración, T1-T14 en `[x]` y
T15-T19 pendientes. Las tasks nuevas son T20-T24.

## Archivos escritos

- `specs/9-definir-el-protocolo-de-trabajo-entre-agentes/requirements.md`:
  - **cabecera:** «Segunda revisión» con las cuatro respuestas; los archivos
    tocados suman `scripts/harness_common.mjs` y `scripts/harness_gate.mjs`;
  - **glosario:** el veredicto se define para los dos informes del reviewer
    (`process_reviewer.md` y `process_reviewer_merge.md`); entrada nueva «Gate»;
  - **Q16:** R2 con T1-T18; R62 conserva las tasks `[x]` y añade las nuevas sin
    marcar; **R86 nuevo** con los pasos del leader en T18;
  - **Q17:** R51 con el texto nuevo del mensaje de `Stop`; R61 con la regla del
    leader; R58 con la limitación;
  - **Q18:** R58 nombra la frase corregida. R73 no cambia;
  - **Q19:** **R83** (el gate no cuenta como aprobado un informe cuyo veredicto
    no es exactamente `APPROVED`), **R84** (control: con `APPROVED` exacto, todo lo
    demás del gate igual) y **R85** (documentación en `docs/enforcement.md`, capa
    3, y en `reviewer.md`);
  - R71 (incluye V74), R75 (R1-R86) y la tabla de cobertura;
  - **tabla de requisitos reemplazados:** filas nuevas para la feature 3, R23
    («con o sin negritas» deja de valer), y la feature 4, R44 y R75. Se declaran
    compatibles la feature 4, R45, R48 y R72; la feature 3, R24; y
    `202612051440-harness-guard`, R10.
- `specs/9-definir-el-protocolo-de-trabajo-entre-agentes/design.md`:
  - **§1:** la segunda revisión. `harness_common.mjs` solo gana `reviewVerdict`:
    no activa el punto 4 (solo `guard.mjs`) y se repite el humo del guard;
  - **§2.4 y §10 (Q18):** la frase corregida. V65 sigue en una sesión nueva por el
    `leader.md`;
  - **§3.1 (Q16):** T18 en la tabla y en el Mermaid, con su justificación;
  - **§5 y §6:** la lectura común del veredicto, la fila T18 en «Cuándo» y el
    apartado «Veredicto en el gate» con los informes ya versionados;
  - **§7:** `reviewVerdict` pasa a `harness_common.mjs` y `protocol.mjs` la
    re-exporta tras el `import()` dinámico (R55 intacto); mensaje nuevo de `Stop`;
  - **§8:** T18 en las vueltas;
  - **§9:** tabla «Modificar en la segunda revisión»; `harness_gate.mjs` y
    `harness_common.mjs` salen de «Sin cambios»;
  - **§10:** `Stop` con un subagente en curso, informes con veredicto no válido
    y archivos de enforcement;
  - **§11:** alternativas 15-19;
  - **§12:** V2, V14, V44, V45, V55, V58, V63-V65, V67, V68, V70 y V72 ajustadas;
    nuevas **V74** (gate: pre-commit real con merge en curso, `--range`, informes
    versionados, diferencial frente al gate anterior en los rangos de los PR
    fusionados y repetición de V25) y **V75** (inspección de R85 y una sola
    definición del veredicto);
  - **§13:** la opción (b) de Q17 queda fuera de alcance.
- `specs/9-definir-el-protocolo-de-trabajo-entre-agentes/tasks.md`:
  - T16 ajustada: `reviewVerdict` en `harness_common.mjs` y re-exportada por el
    hook;
  - nuevas T20 (gate), T21 (documentación del gate), T22 (Q16), T23 (Q17) y T24
    (Q18);
  - T19 pasa detrás de ellas y verifica todo el trabajo nuevo, con la
    trazabilidad R1-R86;
  - T15 repite V0-V66 y V69-V75;
  - orden de ejecución: T16, T17, T18, T20-T24, T19 y T15.
- `specs/9-definir-el-protocolo-de-trabajo-entre-agentes/history.md`: entrada
  nueva en la Bitácora. La Sesión actual no se tocó.
- `specs/9-definir-el-protocolo-de-trabajo-entre-agentes/feature.json`: sin cambios
  (sigue en `spec_ready`).

### Comprobaciones de Q19 hechas al redactar (las repite el implementer en V74)

- **Informes versionados:** todos los `process_reviewer.md` y
  `process_reviewer_merge.md` de `HEAD` y de `origin/main`, y las versiones de
  `process_reviewer_merge.md` de los commits de merge `cfdf2fd` y `40d0584`, tienen
  como primera línea con la etiqueta `**Veredicto:** APPROVED`. El gate nuevo los
  sigue aceptando. `202612051515-github-issue-import` tiene además una línea
  `APPROVED` suelta antes del título, que no cuenta y no afecta.
- **Gate actual en los rangos de los PR fusionados**
  (`git log --merges --first-parent origin/main`): 0 en todos salvo `f103d8b` y
  `8c895a9`, que ya dan 1 con el gate actual porque son anteriores a sus reglas.
  V74 (d) exige los mismos códigos con el gate nuevo.

## Preguntas abiertas para el humano

ninguna

Q16-Q19 quedan resueltas como indicó el humano. Las consecuencias que siguen no
son decisiones nuevas, sino efectos directos de sus respuestas:

- **Q19:** el gate deja de aceptar `Veredicto: APPROVED` sin negritas (la feature
  3, R23, lo permitía). Ningún informe versionado usa esa forma (alternativa 19 de
  §11).
- **Q19:** para que el hook y el gate lean igual, `reviewVerdict` pasa a
  `harness_common.mjs` (alternativa 18). La propuesta de Q19 ya lo anticipaba.

## Decisiones anteriores (Q1-Q19, referenciadas por los `(Qn)` del spec)

Todas son del humano (2026-12-07). El detalle de Q1-Q15 está en
`git show d5e0650:specs/9-definir-el-protocolo-de-trabajo-entre-agentes/process_spec_author.md`
y el de Q16-Q19 en
`git show a32e82d:specs/9-definir-el-protocolo-de-trabajo-entre-agentes/process_spec_author.md`.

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
| Q16 | Sí: transición T18 `in_progress` → `spec_ready` sin pasar por `blocked` (R2, R62, R86) |
| Q17 | Opción (a): solo el mensaje de `Stop`, `leader.md` y la documentación; la lógica del hook no cambia (R51, R58, R61) |
| Q18 | Sí: los cambios de hooks pueden activarse en la sesión en curso (`/hooks`); V65 sigue en una sesión nueva por el `leader.md` |
| Q19 | **Cambio:** se corrige dentro de esta feature, no en un issue aparte (R83-R85) |

## Notas para el leader

- **Commit antes de lanzar:** los hooks de protocolo están activos. Commitea estos
  cambios antes de lanzar al implementer (R31); si no, `PreToolUse` lo bloquea.
- **Nueva aprobación:** sigue el Caso B. El commit lleva
  `Harness-Vueltas: reinicio 9-definir-el-protocolo-de-trabajo-entre-agentes` y el
  implementer va con `vuelta 1/3`, para T16-T24 y T19.
- **Sesión actual:** el «Próximo paso» de `history.md` sigue hablando de responder
  Q16-Q19. Actualizarlo te toca a ti.
- **`origin/main` avanzó (PR #19, feature 10):** cambia `scripts/init.mjs`, que esta
  feature también cambió (`d5e0650`). Es un archivo de enforcement: un `/sync-main`
  con conflicto en él se aborta (feature 4). Los archivos nuevos de esta revisión
  (`harness_common.mjs`, `harness_gate.mjs`) no cambian en `origin/main`. Es
  información, no una pregunta.

## Motivo del bloqueo (si aplica)

No aplica.
