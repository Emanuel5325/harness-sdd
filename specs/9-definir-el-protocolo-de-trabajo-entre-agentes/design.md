# Design — 9-definir-el-protocolo-de-trabajo-entre-agentes

## 1. Ámbito y verificación

- **Harness** (decisión del humano, 2026-12-07). Sin tests permanentes: la
  evidencia es `./init.sh` en verde y el checklist reproducible por `R<n>` (§12),
  según `docs/verification.md`.
- **Desviación C8 (tests de los hooks).** Decisión del humano (2026-12-07, opción
  **b**): se mantiene la regla de `docs/verification.md`. Los «tests de los
  hooks» del issue se sustituyen por comprobaciones reproducibles que ejecutan el
  comando real de cada evento en repositorios git temporales del scratchpad
  (V29-V54), registradas por el implementer y repetidas por el reviewer. No se
  versiona ningún test ni arnés.
- **Desviación C5 (commit tras cada agente) durante un merge.** Con `MERGE_HEAD`
  presente, cualquier `git commit` crea el commit del merge, que el pre-commit
  solo acepta con `process_reviewer_merge.md` APPROVED (feature 4, R42 y R44) y
  que `/sync-main` prohíbe crear antes (feature 4, «Revisión 2»). Los agentes de un
  merge (merger, implementer y reviewer en modo merge) quedan cubiertos por ese
  único commit (R37).
- **Interpretación de C6 (limpio «al terminar»).** Ver §2: ningún evento de
  Claude Code permite que el leader commitee *antes* de que termine el subagente.
  Se imponen tres puntos: al lanzar (bloqueo duro), al terminar el subagente (solo
  quedan sus cambios) y al terminar el turno del leader (nada sin commitear).
- Cambia el `PreToolUse` de `.claude/settings.json` (entrada nueva `Agent|Task`):
  aplica la **prueba con agentes reales** (punto 5 de `docs/verification.md`, R73)
  y el **humo del hook** (punto 3, R60, R72). No cambia `guard.mjs`,
  `protected_paths` ni `agent_write_paths`: no aplica la comparación diferencial
  (punto 4). `scripts/harness_common.mjs` solo gana la función exportada
  `reviewVerdict` (segunda revisión, Q19); como el guard lo importa, el humo del
  guard (V64) se repite tras ese cambio, y la prueba con agentes reales ya aplica.
- **Decisiones** (en
  `specs/9-definir-el-protocolo-de-trabajo-entre-agentes/process_spec_author.md`):
  Q1-Q13 decididas por el humano (2026-12-07), con las propuestas por defecto
  salvo **Q6**: al agotar las 3 vueltas la feature pasa a **`blocked`** (§3.1 T11
  y T12, §8). Ese cambio abre Q14 (trailer de reinicio al aprobar el spec) y Q15
  (sesión abierta mientras se espera la decisión sobre la feature `blocked`); este
  diseño adopta su propuesta por defecto.
- **Revisión por pedido de cambio** (2026-12-07, con T1-T14 ya implementadas en
  `d5e0650` y sin revisar). Corrige los dos puntos de «Para el leader» de
  `process_implementer.md`:
  1. **Veredicto propio** (R28, R81, §7): `reviewRounds` deja de buscar
     `Veredicto:\**\s*CHANGES_REQUESTED` en todo el archivo y toma solo el valor de
     la línea de resultado de cada versión de `process_reviewer.md`.
  2. **Plantilla del importador** (R82, §4.1): `HISTORY_TEMPLATE` de
     `scripts/issue_import.mjs` gana `### Intervenciones del humano`.
  `scripts/issue_import.mjs` es un **archivo de enforcement** (`ENFORCEMENT_PATHS`
  de `scripts/harness_common.mjs`): `./init.sh` lo importa (`check-issues`,
  `check-names`), así que un error en él pone `init` en rojo (V66); el `merger`
  nunca lo escribe y un conflicto en él durante `/sync-main` aborta el merge (§10).
  Cambiarlo **no** activa la prueba con agentes reales ni la comparación
  diferencial (puntos 4 y 5 de `docs/verification.md`: solo `guard.mjs`,
  `harness_common.mjs`, `harness.json` y el `PreToolUse`), que ya aplican por el
  resto de la feature.
- **Segunda revisión: respuestas del humano a Q16-Q19** (2026-12-07). Salieron de
  las observaciones del leader sobre esta sesión y del fallo simétrico del gate.
  1. **Q16, sí.** Nueva transición T18 `in_progress` → `spec_ready` (§3.1):
     pedido de cambios al spec durante la implementación, sin pasar por `blocked`
     (R2, R62, R86).
  2. **Q17, opción (a).** Sin cambiar la lógica del hook: el mensaje de `Stop` pide
     esperar si un subagente sigue en curso (§7). Lo ordena también `leader.md`
     (R61) y queda como limitación (§10, `docs/enforcement.md`, R58).
  3. **Q18, sí.** Claude Code puede activar los cambios de hooks de `settings.json`
     en la sesión en curso (§2, §10, `docs/enforcement.md`). V65 sigue en una
     sesión nueva, porque el leader que la orquesta debe cargar el `leader.md`
     nuevo.
  4. **Q19, dentro de esta feature** (el humano cambió la propuesta de abrir un
     issue aparte). El gate deja de buscar `Veredicto:\**\s*APPROVED` en todo el
     informe y toma el veredicto de la línea de resultado (R83-R85, §6, §7). Para
     que el hook y el gate lean igual, `reviewVerdict` pasa a
     `scripts/harness_common.mjs`.
     - **Cambio de contrato:** reemplaza parte de la feature 3, R23, y de la
       feature 4, R44 y R75 (tabla final de `requirements.md`).
     - **Informes ya versionados:** los `process_reviewer*.md` versionados (en
       `HEAD`, en `origin/main` y en los commits de merge) siguen pasando: todos
       tienen como línea de resultado `**Veredicto:** APPROVED` (V74).
     - Esto resuelve también la recomendación del reviewer de la feature 4
       («anclar `APPROVED` para que no acepte la línea de plantilla con todas las
       opciones»).

## 2. Eventos de hook de Claude Code (verificado)

Verificado sobre el binario instalado (`claude --version` → `2.1.337`), en las
descripciones de eventos que muestra `/hooks` y en el esquema de entrada:

| Evento | Entrada relevante | Código 2 | Otros códigos | ¿Sirve? |
|--------|-------------------|----------|---------------|---------|
| `PreToolUse` (matcher `Agent`) | `tool_name`, `tool_input.subagent_type`, `agent_type` | **Bloquea la llamada** y muestra stderr al modelo | stderr al usuario; la llamada sigue | **Sí: al lanzar** (bloqueo duro) |
| `SubagentStart` | `agent_id`, `agent_type` | Solo stderr al usuario | Ídem | **No**: no puede bloquear |
| `SubagentStop` | `agent_id`, `agent_type`, `stop_hook_active`, `agent_transcript_path`, `last_assistant_message` (opcional) | Muestra stderr **al subagente** y lo hace seguir | stderr al usuario | **Sí: al terminar el subagente** (que deje solo lo suyo) |
| `Stop` | `stop_hook_active` | Muestra stderr al modelo y **continúa la conversación** | stderr al usuario | **Sí: al terminar el turno del leader** |
| `PostToolUse` (matcher `Agent`) | `tool_response` | stderr al modelo | stderr al usuario | **No**: los agentes corren en segundo plano por defecto («Agents run in the background by default»), así que `PostToolUse` llega al lanzar, no al terminar |

Consecuencias:

1. «Limpio al lanzar» se impone de verdad con `PreToolUse` sobre `Agent` (nombre
   heredado `Task`, incluido en el matcher por compatibilidad).
2. «Limpio al terminar» no puede significar worktree vacío cuando termina el
   subagente (sus cambios esperan el commit del leader). `SubagentStop` comprueba
   que los únicos cambios son los suyos; `Stop` del leader impide terminar el turno
   sin commitearlos; y el siguiente `PreToolUse(Agent)` bloquea si aún quedan.
3. `SubagentStop` y `Stop` con código 2 hacen **seguir** al agente: para no crear
   bucles, si `stop_hook_active` es verdadero el hook sale con código 1 (aviso al
   humano, no bloquea).
4. Claude Code puede activar los cambios de hooks de `settings.json` en la sesión
   en curso; compruébalo con `/hooks` (corregido por Q18: en esta feature los
   hooks nuevos se activaron sin abrir otra sesión). Lo que sí se carga al iniciar
   son las instrucciones del agente principal (`CLAUDE.md` y `leader.md`). Por eso
   la prueba R73 (V65) se hace en una sesión nueva de Claude Code: el leader que la
   orquesta debe seguir el `leader.md` nuevo.

## 3. `docs/protocol.md`: diagramas y puntos de control

Documento nuevo, **fuente única** del flujo. `AGENTS.md`, `docs/specs.md`,
`README.md` y los cinco agentes sustituyen sus diagramas por la remisión (R5, R6).

Secciones: `# Protocolo de trabajo entre agentes`; introducción (qué es y que
todos los agentes lo siguen); `## Diagrama de estados`; `## Merge de origin/main`;
`## Puntos de control`; `## Informes y respuestas` (§5); `## Commits` (§6);
`## Worktree limpio` (§7); `## Vueltas implementer ↔ reviewer` (§8);
`## Intervenciones del humano` (§4).

### 3.1 Diagrama de estados de una feature (R2)

| T | Desde → hacia | Etiqueta |
|---|---------------|----------|
| T1 | `[*]` → `pending` | alta · leader (`/import-issue` o a mano) |
| T2 | `pending` → `spec_ready` | spec_author (`spec_ready`) · commit |
| T3 | `pending` → `blocked` | spec_author (`blocked`) · commit |
| T4 | `spec_ready` → `spec_ready` | humano pide cambios · spec_author · commit |
| T5 | `spec_ready` → `in_progress` | humano aprueba · leader · commit (`Harness-Vueltas`, R77) |
| T6 | `[*]` → `implementando` (dentro de `in_progress`) | leader lanza implementer, vuelta 1 de la serie |
| T7 | `implementando` → `revisando` | implementer (`done`) · commit |
| T8 | `implementando` → `accion_humana` | implementer (`human_action`) · commit |
| T9 | `accion_humana` → `implementando` | humano ejecuta el script · commit (`Agente: humano`) |
| T10 | `revisando` → `implementando` | reviewer `CHANGES_REQUESTED`, vuelta < 3 · commit |
| T11 | `in_progress` (desde `revisando`) → `blocked` | reviewer `CHANGES_REQUESTED`, vuelta 3 · commit del reviewer · leader pone `blocked` · commit (R26) |
| T12 | `blocked` → `in_progress` (serie nueva, vuelta 1) | humano autoriza otra serie · leader · commit (`Harness-Vueltas`, R27) |
| T13 | `revisando` → `cerrando` | reviewer `APPROVED` · commit |
| T14 | `in_progress` → `done` | implementer cierra la sesión · commit (`Closes #`) |
| T15 | `in_progress` → `blocked` | implementer (`blocked`) o humano decide · commit |
| T16 | `blocked` → `pending` / `spec_ready` / `in_progress` | humano decide · leader · commit (sin trailer: la serie continúa, R78) |
| T17 | `done` → `[*]` | push y PR con confirmación del humano |
| T18 | `in_progress` → `spec_ready` | humano pide cambios al spec · leader · commit sin trailer (R86, Q16) |

T11 sale de `in_progress` desde el subestado `revisando`; en el Mermaid se dibuja
como transición del estado compuesto (`in_progress --> blocked`), porque
`stateDiagram-v2` no admite de forma fiable transiciones de un subestado a un estado
externo. El subestado `escalado` de la versión anterior del spec desaparece: la
feature agotada ya no queda en `in_progress` (decisión del humano sobre Q6).

T18 (Q16) también sale del estado compuesto, desde cualquier subestado. Es el caso
de esta misma feature (`ae5753d`):

1. El leader registra la intervención.
2. Si un subagente sigue en curso, espera a que termine y hace su commit.
3. Pone `spec_ready` en un commit `Agente: leader` (de la fila «Cambios propios» de
   §6), sin trailer.
4. Relanza al `spec_author`, que conserva las tasks `[x]` y añade las nuevas sin
   marcar (R62).

La nueva aprobación (T5) lleva el trailer y abre una serie nueva (R77), así que las
vueltas de la serie anterior no cuentan. No pasa por `blocked`, que obligaría a dos
commits (T15 y T16) y a un estado que no refleja la situación: el humano no está
decidiendo si seguir, sino que ya pidió un cambio.

Borrador (el implementer puede ajustar el formato sin quitar estados ni
transiciones):

```mermaid
stateDiagram-v2
    [*] --> pending: alta · leader
    pending --> spec_ready: spec_author · commit
    pending --> blocked: spec_author blocked · commit
    spec_ready --> spec_ready: humano pide cambios · spec_author · commit
    spec_ready --> in_progress: humano aprueba · leader · commit (Harness-Vueltas)
    state in_progress {
        [*] --> implementando: leader lanza implementer (vuelta 1 de la serie)
        implementando --> revisando: implementer done · commit
        implementando --> accion_humana: implementer human_action · commit
        accion_humana --> implementando: humano ejecuta el script · commit
        revisando --> implementando: CHANGES_REQUESTED, vuelta < 3 · commit
        revisando --> cerrando: APPROVED · commit
        cerrando --> [*]
    }
    in_progress --> done: implementer cierra la sesión · commit
    in_progress --> spec_ready: humano pide cambios al spec · leader · commit
    in_progress --> blocked: CHANGES_REQUESTED en la vuelta 3 · commit · leader pone blocked · commit
    in_progress --> blocked: implementer blocked o humano · commit
    blocked --> in_progress: humano autoriza otra serie · leader · commit (Harness-Vueltas)
    blocked --> pending: humano decide · leader · commit
    blocked --> spec_ready: humano pide cambios al spec · leader · commit
    blocked --> in_progress: humano reanuda sin serie nueva · leader · commit
    done --> [*]: push y PR con confirmación del humano
```

### 3.2 Merge de `origin/main` (R3)

Coherente con `.claude/agents/leader.md`, «Sincronizar con main» (sin cambios de
comportamiento).

| M | Desde → hacia | Etiqueta |
|---|---------------|----------|
| M1 | `[*]` → `limpio` | `/sync-main`: worktree limpio y sin merge |
| M2 | `limpio` → `[*]` | `Already up to date.` |
| M3 | `limpio` → `fusionando` | leader `git merge --no-ff --no-commit origin/main` |
| M4 | `fusionando` → `abortado` | conflicto en un archivo de enforcement · leader aborta |
| M5 | `fusionando` → `resolviendo` | conflictos · merger |
| M6 | `fusionando` → `verificando` | sin conflictos · leader `./init.sh` |
| M7 | `resolviendo` → `verificando` | merger `resolved` |
| M8 | `resolviendo` → `abortado` | merger `escalate` |
| M9 | `resolviendo` → `corrigiendo` | merger `out_of_scope` · implementer (modo merge) |
| M10 | `corrigiendo` → `verificando` | implementer `done` |
| M11 | `corrigiendo` → `detenido` | implementer `blocked` |
| M12 | `verificando` → `revisando` | `./init.sh` verde · reviewer (modo merge) |
| M13 | `verificando` → `resolviendo` / `corrigiendo` | `./init.sh` rojo (primera vez) |
| M14 | `verificando` → `detenido` | `./init.sh` rojo dos veces seguidas |
| M15 | `revisando` → `resolviendo` / `corrigiendo` | `CHANGES_REQUESTED` ronda 1-2 |
| M16 | `revisando` → `detenido` / `abortado` | `CHANGES_REQUESTED` ronda 3 o `NEEDS_HUMAN` / `ESCALATE` |
| M17 | `revisando` → `commit` | `APPROVED` · leader crea el commit del merge |

`detenido`: merge en curso sin commit, el leader consulta al humano. `abortado`:
`git merge --abort` y entrada en la Bitácora.

### 3.3 Puntos de control (R4)

| Momento | Qué se comprueba | Quién lo impone | Si falla |
|---------|------------------|-----------------|----------|
| Lanzar un agente | Worktree limpio (salvo explorers con cambios solo de explorers, o merge en curso) | Hook de protocolo, `PreToolUse` `Agent` | Bloqueo (código 2); el leader commitea y reintenta |
| Lanzar un implementer | Menos de 3 vueltas `CHANGES_REQUESTED` en la serie de cada feature `in_progress` | Hook de protocolo, `PreToolUse` `Agent` | Bloqueo; el leader pasa la feature a `blocked` (si aún no lo hizo) y consulta al humano |
| Vuelta 3 con `CHANGES_REQUESTED` | La feature pasa a `blocked` y el leader no relanza | Instrucción (`leader.md`, R26); respaldo: hook al lanzar el implementer | Ver «Lanzar un implementer» |
| Reanudar una feature agotada | Intervención del humano registrada y trailer de reinicio en el mismo commit que pone `in_progress` | Instrucción (`leader.md`, R27, R78); respaldo: hook (sin trailer, bloquea) | Bloqueo al lanzar el implementer |
| Commit con rutas protegidas y la feature en `blocked` | La feature debe estar en `in_progress`/`done` | Pre-commit (`harness_gate.mjs --staged`) | Commit rechazado |
| Termina un subagente | Solo quedan cambios de su lista de escritura | Hook de protocolo, `SubagentStop` | El subagente sigue y limpia o anota; a la segunda, aviso al humano |
| Termina el turno del leader | Worktree limpio en rama de feature (sin merge) | Hook de protocolo, `Stop` | El leader sigue y commitea; a la segunda, aviso al humano |
| Commit | Rutas protegidas con exactamente una feature `in_progress`/`done`; merge revisado | Pre-commit (`harness_gate.mjs --staged`) | Commit rechazado |
| Commit tras un agente | Formato del mensaje, solo rutas del agente | Instrucción (`leader.md`) | El reviewer lo detecta en el historial |
| Intervención del humano | Registrada en la Sesión actual antes de actuar | Instrucción (`leader.md`) | — |
| Vuelta | Nota `vuelta <k>/3` y `**Vuelta:**` en el informe | Instrucción + hook (límite) | Ver «Lanzar un implementer» |
| Push y PR | Confirmación del humano | `permissions.ask` + instrucción | Claude Code pide confirmación |
| PR | Feature `done` con `process_reviewer.md` APPROVED; merges revisados | CI (`--range`) | CI roja |

## 4. Intervenciones del humano (R9-R13)

- **Registro.** Subsección nueva `### Intervenciones del humano` en la «Sesión
  actual» (Q7), entre `### Notas` y `### Próximo paso`. Una línea por intervención,
  escrita **antes** de actuar o de transmitirla a un subagente:

  ```markdown
  - 2026-12-07 — aprobación — agente: leader — aprueba el spec sin cambios.
  - 2026-12-07 — pedido de cambio — agente: leader — R17: mantener `<estado> -> <ruta>`.
  ```

  `<agente>` es quien la recibe: en la práctica el leader, que es el único que
  habla con el humano. Los subagentes no registran intervenciones: las reciben ya
  registradas a través del prompt del leader.
- **Sin sesión abierta** (plantilla con `_—_`): el leader abre la sesión
  (`Agente: leader`, `Inicio: <fecha>`) y registra ahí (Q8). Nunca escribe la
  intervención directamente en la Bitácora (reemplaza esa alternativa de feature 3,
  R125).
- **Volcado al cerrar la sesión.** La entrada de la Bitácora incluye:

  ```markdown
  ### 2026-12-07 — <name> (<resumen de la sesión>)
  - **Agente:** <agente>
  - **Cambios:** ...
  - **Intervenciones del humano:**
    - 2026-12-07 — aprobación — agente: leader — aprueba el spec sin cambios.
  - **Próximo:** ...
  ```

  Con `ninguna` si no hubo. Después la «Sesión actual» vuelve a la plantilla.
- **Quién cierra la sesión.** El implementer al pasar a `done` (paso 8). El leader
  cuando el humano da por terminada la sesión, cuando la feature está en `blocked`
  y el humano decide no reanudarla en esta sesión, y al terminar el flujo de push y
  PR de una feature `done` (abre una sesión para registrar las decisiones de push y
  PR y la cierra al final). Mientras espera la decisión del humano sobre una feature
  `blocked` (p. ej. agotada, R26) la sesión sigue abierta (Q15): la respuesta del
  humano se registra en ella y, si reanuda, el trabajo sigue en la misma sesión.

### 4.1 Plantilla de `history.md` en el importador (R82)

`scripts/issue_import.mjs` crea `history.md` con su constante `HISTORY_TEMPLATE`,
copia de la plantilla de `docs/specs.md` salvo la Bitácora (que lleva la entrada
de importación, `202612051515-github-issue-import` R4). Cambio: añadir entre
`### Notas` / `_—_` y `### Próximo paso` las líneas

```text
### Intervenciones del humano

_—_

```

(encabezado, línea en blanco, `_—_`, línea en blanco), igual que en
`docs/specs.md`. Nada más cambia en el script: ni `createFeature`, ni las
validaciones, ni los mensajes. Las features ya importadas (incluida esta) no se
reescriben (§13); para ellas sigue la instrucción de `leader.md` de crear la
subsección si falta.

## 5. Informes y respuestas (R14-R20)

| Agente | Modo | Informe | Línea de resultado | Valores |
|--------|------|---------|--------------------|---------|
| `spec_author` | — | `specs/<name>/process_spec_author.md` (siempre) | `**Resultado:**` | `spec_ready`, `blocked` |
| `implementer` | normal | `specs/<name>/process_implementer.md` | `**Resultado:**` | `done`, `blocked`, `human_action` |
| `implementer` | merge | `specs/<name>/process_implementer_merge.md` | `**Resultado:**` | `done`, `blocked` |
| `reviewer` | normal | `specs/<name>/process_reviewer.md` | `**Veredicto:**` (+ `**Vuelta:** <k>/3`) | `APPROVED`, `CHANGES_REQUESTED` |
| `reviewer` | merge | `specs/<name>/process_reviewer_merge.md` | `**Veredicto:**` | `APPROVED`, `CHANGES_REQUESTED`, `ESCALATE`, `NEEDS_HUMAN` |
| `merger` | merge | `specs/<name>/process_merger.md` | `**Resultado:**` (ya existe) | `resolved`, `escalate`, `out_of_scope` |
| explorer | — | `specs/<name>/process_explorer_<tema>.md` o `progress/explore/<tema>.md` | `**Resultado:**` | `done` |

- **Respuesta por consola (Q1):** exactamente una línea con la ruta del informe,
  p. ej. `specs/9-definir-el-protocolo-de-trabajo-entre-agentes/process_reviewer.md`.
  Sin estado, sin contenido. El formato `**Veredicto:** <valor>` no cambia. El
  leader, el hook de protocolo (R81) y el gate (R83, R84) leen el veredicto de la
  misma línea de resultado (`reviewVerdict`, §7).
- **El leader** lee solo la línea de resultado (p. ej. con `Grep` de
  `^\*\*(Resultado|Veredicto):\*\*` en el informe) y decide. Si la respuesta no es
  una ruta de informe existente o falta la línea, no sigue: lo anota y consulta.
- `process_spec_author.md` contiene: línea de resultado, archivos escritos y
  preguntas abiertas (con la propuesta por defecto).
- Los explorers deben poder escribir: el leader usa `general-purpose` (el
  integrado `Explore` es de solo lectura) o les pide escribir el informe con `Bash`
  (permitido por la lista `"*"`).

## 6. Commits (R31-R39)

### Cuándo

| Situación | Commit del leader | `Agente:` |
|-----------|-------------------|-----------|
| Termina un subagente (sin merge en curso) | Cambios del agente + nota de fin de agente (R31) | el agente |
| Cambios propios (notas, `status`, decisiones) antes de lanzar un agente o de terminar el turno | Sus rutas (R34) | `leader` |
| Aprobación del spec (T5) | `status` `in_progress` + intervención + trailer de reinicio (R77) | `leader` |
| Límite de 3 vueltas (T11), tras el commit del reviewer | `status` `blocked` + nota «límite de 3 vueltas» (R26) | `leader` |
| Reanudar una feature `blocked` (T12, T16) | `status` decidido + intervención; trailer de reinicio solo si el humano autoriza otra serie (R27, R78) | `leader` |
| Pedido de cambios al spec con la feature en `in_progress` (T18) | `status` `spec_ready` + intervención, sin trailer (R86) | `leader` |
| Alta de una feature importada, al comenzar el desarrollo | `specs/<name>/` en la rama nueva (R35) | `leader` |
| El humano ejecutó un script de acción humana con `--apply` | Efectos del script + `history.md` (R36) | `humano` |
| Caso D: cambios de un agente interrumpido, si el humano decide conservarlos | Esos cambios + nota | `<agente> (interrumpido)` |
| Explorers en paralelo | Uno por explorer que termina, con su informe | el explorer |
| Merge en curso | **Ninguno** hasta `APPROVED`; luego el commit del merge (feature 4) | — |

### Qué entra en el índice

`git add -- <rutas>` explícitas: los cambios del worktree que están en la lista de
escritura del agente que terminó y `specs/<name>/history.md` (nota del leader). Si
hay cambios fuera de esa lista que tampoco son del leader, no se commitean: se
anotan y se consulta al humano (R32). Nunca `git add -A` ni `git add .`.

### Formato del mensaje (R33)

```text
<tipo>(<name>): <resumen de los cambios>

Agente: <agente>
Informe: <ruta del informe>
Vuelta: <k>/3
Closes #<issue>
```

| Agente | `<tipo>` | Líneas del cuerpo |
|--------|----------|-------------------|
| `spec_author` | `spec` | `Agente`, `Informe` |
| `implementer` (normal) | `feat` | `Agente`, `Informe`, `Vuelta` (no en la ejecución de cierre; esa lleva `Closes #<issue>` si hay `issue`) |
| `reviewer` (normal) | `review` | `Agente`, `Informe`, `Vuelta` |
| explorer | `explore` | `Agente`, `Informe` |
| `leader` | `chore` | `Agente` (+ trailer de reinicio en la aprobación del spec y en la autorización de otra serie, R27, R77) |
| `humano` | `chore` | `Agente` |

### Compatibilidad con el pre-commit y la CI

- **Pre-commit sin merge:** un commit que toca rutas protegidas exige cambios en
  exactamente una `specs/<name>/` en `in_progress`/`done`. Los únicos agentes que
  tocan rutas protegidas son el implementer (feature `in_progress`, y siempre
  escribe `tasks.md`/`process_implementer.md`) y, en un merge, el merger (regla de
  merge). La nota del leader en `history.md` garantiza además la carpeta de la
  feature en cada commit por agente. El resto de commits (spec, reviewer, notas,
  `status`, explorers) no toca rutas protegidas. Comprobado en V25 con la secuencia
  completa.
- **Feature en `blocked`:** los commits del leader que la ponen en `blocked` o la
  sacan de ahí solo tocan `feature.json` y `history.md` (no protegidas): el
  pre-commit los acepta. Mientras está en `blocked`, un commit con rutas protegidas
  se rechaza (`STAGED_OK_STATUS` = `in_progress`/`done`); por eso el commit que la
  devuelve a `in_progress` va **antes** de lanzar al implementer. Comprobado en V69.
  `guard.mjs` no mira el `status` (sin cambios).
- **CI `--range`:** evalúa el `HEAD` del PR (feature `done` + `process_reviewer.md`
  APPROVED) y los commits de merge; los commits intermedios no le afectan.
- **Merge:** sin cambios (R37).
- **Veredicto en el gate (R83, R84, Q19).** «APPROVED» significa que el veredicto
  (glosario de `requirements.md`) es exactamente `APPROVED`, es decir,
  `reviewVerdict(texto) === "APPROVED"` (§7). Se aplica en los tres sitios donde el
  gate lee un informe del reviewer:
  - `approvedMergeReviews` del pre-commit con merge en curso: versión del índice
    de `process_reviewer_merge.md`;
  - `approvedMergeReviews` de la CI: versión de `process_reviewer_merge.md` en cada
    commit de merge del rango;
  - `checkRange`: versión de `process_reviewer.md` en `HEAD` de cada feature
    `done`.

  Deja de valer:
  - un informe `CHANGES_REQUESTED`, `ESCALATE` o `NEEDS_HUMAN` que cite
    `**Veredicto:** APPROVED` más abajo;
  - la línea de plantilla con todas las opciones;
  - `Veredicto: APPROVED` sin negritas o en mitad de una línea.

  Lo demás no cambia: conjunto de resolución, `process_merger.md`, una sola
  carpeta, `status`, `Harness-Bypass` y mensajes. **Informes ya versionados:** al
  redactar este spec, todos los `process_reviewer.md` y `process_reviewer_merge.md`
  de `HEAD` y de `origin/main` y las versiones de `process_reviewer_merge.md` de los
  commits de merge (`cfdf2fd`, `40d0584`) tienen como primera línea con la etiqueta
  `**Veredicto:** APPROVED`. Uno (`202612051515-github-issue-import`) tiene una
  línea `APPROVED` suelta antes del título, que no lleva la etiqueta y no cuenta. La
  CI de los PR ya fusionados no se repite, pero V74 comprueba que el gate nuevo da
  en sus rangos los mismos códigos que el anterior.

### Plan de commits del leader para esta feature

La feature se desarrolla con las reglas vigentes hasta que su implementación las
cambia. Propuesta (Q13): tras aprobar el spec, el leader ya aplica «commit tras cada
agente» (V25 muestra que el pre-commit lo admite); el commit de aprobación lleva ya
`Harness-Vueltas: reinicio 9-definir-el-protocolo-de-trabajo-entre-agentes` (R77),
para que, cuando el hook esté activo, la serie de esta feature cuente desde ahí; si se agotan las 3 vueltas, la feature pasa a `blocked` (R26); el
commit que deja la feature en `done` lleva `Closes #9`. Push y PR solo con
confirmación del humano.

Tras la revisión por pedido de cambio (y la segunda revisión, Q16-Q19), la nueva
aprobación del spec sigue el Caso B (commit con el trailer de reinicio, R77): abre
una serie nueva y el implementer se lanza con `vuelta 1/3` para T16-T24, sin
rehacer T1-T14.

## 7. Hook de protocolo `.claude/hooks/protocol.mjs` (R40-R57)

### Registro en `.claude/settings.json` (R40-R42)

```json
"PreToolUse": [
  { "matcher": "Edit|Write|MultiEdit|NotebookEdit|Bash|PowerShell", "hooks": [ ...guard sin cambios... ] },
  {
    "matcher": "Agent|Task",
    "hooks": [{
      "type": "command",
      "command": "node \"${CLAUDE_PROJECT_DIR}/.claude/hooks/protocol.mjs\"; rc=$?; [ $rc -eq 0 ] && exit 0; [ $rc -eq 2 ] && exit 2; echo \"[harness] Bloqueado: no se pudo ejecutar el hook de protocolo; Node.js >= 20 es obligatorio y debe estar en el PATH (ver README.md)\" >&2; exit 2",
      "description": "Protocolo: worktree limpio al lanzar un agente y límite de 3 vueltas implementer ↔ reviewer (fail-closed)."
    }]
  }
],
"SubagentStop": [
  { "hooks": [{ "type": "command", "command": "node \"${CLAUDE_PROJECT_DIR}/.claude/hooks/protocol.mjs\"", "description": "Protocolo: al terminar, el subagente solo deja cambios de su lista de escritura." }] }
],
"Stop": [
  { "hooks": [
    { ...init --summary sin cambios... },
    { "type": "command", "command": "node \"${CLAUDE_PROJECT_DIR}/.claude/hooks/protocol.mjs\"", "description": "Protocolo: el leader no termina el turno con cambios sin commitear en una rama de feature." }
  ] }
]
```

`SubagentStop` y `Stop` no llevan envoltorio fail-closed: un código distinto de 0
y 2 solo avisa al humano, y bloquear ahí sin Node crearía un bucle (el guard ya
bloquea todo sin Node).

### Estructura

Igual que `guard.mjs`: comentario de propósito; solo `node:*` estáticos;
comprobación de versión (`< 20` → código 2 con `[harness] Bloqueado: se requiere
Node.js >= 20 ...`); `import()` dinámico de `../../scripts/harness_common.mjs`
(`agentAllows`, `isProtected`, `loadProtectedPaths`, `loadAgentWritePaths`,
`CODE_WRITERS`, `bypassEnabled`, `mergeInProgress` y, desde la segunda revisión,
`reviewVerdict`). Raíz: `CLAUDE_PROJECT_DIR` o `process.cwd()`. El único cambio en
`harness_common.mjs` es la función nueva `reviewVerdict` (Q19), que comparten el
hook y el gate.

### Firmas (exportadas para las comprobaciones de §12)

```js
/** Cambios del worktree (R43): rutas relativas con '/', sin `.claude/settings.local.json`. Lanza si git falla. */
export function worktreeChanges(root): string[]
/** ¿`rel` está en la lista de escritura de `agent` (protegidas solo para el implementer)? */
export function ownsPath(agent, rel, map, protectedPaths): boolean
/** ¿El tipo de subagente usa la lista `"*"`? (false si no hay agent_write_paths) */
export function isExplorer(subagentType, map): boolean
/** Rama de feature (glosario de requirements). */
export function onFeatureBranch(root): boolean
/** Re-exporta `reviewVerdict` de `scripts/harness_common.mjs` (abajo), para V72. */
export const reviewVerdict
/** Vueltas CHANGES_REQUESTED de la serie actual de `name` y veredicto de HEAD (R28, R81). */
export function reviewRounds(root, name): { count: number, headChangesRequested: boolean }
/** Decisión por evento: { code: 0|1|2, message?: string } */
export function decidePreToolUse(data, root)
export function decideSubagentStop(data, root)
export function decideStop(data, root)
export function main(): number
```

En `scripts/harness_common.mjs` (segunda revisión, Q19):

```js
/** Valor de la línea de resultado `**Veredicto:**` de un informe del reviewer, o null si no la tiene (R81, R83, R84). */
export function reviewVerdict(text): string | null
```

`protocol.mjs` la toma del módulo cargado con `import()` dinámico (como las demás) y
la re-exporta (`export const reviewVerdict = common.reviewVerdict;`, válido tras el
`await` de nivel superior), sin `import` estático (R55). `harness_gate.mjs` ya
importa `harness_common.mjs` de forma estática y la añade a su `import`.

`ownsPath(agent, rel)` = `agentAllows(agent || "*", rel, map, protectedPaths)` y
(`!isProtected(rel)` o `agent` es el implementer). Sin `agent_write_paths`: solo
`!isProtected(rel)` o implementer. Un `agent_type` vacío en `SubagentStop` usa la
lista `"*"`.

### Algoritmos

**`PreToolUse`** (solo si `tool_name` es `Agent` o `Task`; otro → 0):

1. `HARNESS_BYPASS=1` → registra en `progress/bypass/<session_id>.md` → 0 (R53).
2. Merge en curso → saltar el paso 3 (R47).
3. `worktreeChanges` (error → 2, R48). Si hay cambios: si `isExplorer(tipo)` y
   todos casan con la lista `"*"` → seguir (R46); si no → 2 con
   `[harness] Bloqueado: el worktree tiene cambios sin commitear (<hasta 10 rutas>[ y N más]). Commitea los cambios del agente anterior o los tuyos antes de lanzar <tipo> (docs/protocol.md, «Worktree limpio»).`
   (R44).
4. Si el tipo es `implementer` y no hay merge en curso: por cada feature con
   `status` `in_progress` en `specs/*/feature.json`, `reviewRounds`; si
   `count >= 3` y `headChangesRequested` → 2 con
   `[harness] Bloqueado: la feature <F> agotó las 3 vueltas implementer ↔ reviewer (<count> CHANGES_REQUESTED desde el último reinicio). Pásala a blocked y consulta al humano; solo se reanuda con su autorización de otra serie, registrada en el commit con el trailer Harness-Vueltas: reinicio <F> (docs/protocol.md, «Vueltas»).`
   (R28). Solo se miran features en `in_progress`: una feature agotada ya en
   `blocked` no bloquea (R29); la protegen la selección del leader (R78), la
   pre-condición del implementer (R79) y el pre-commit (§6).
5. → 0 (R45, R29).

**`reviewRounds(root, name)`** (R28-R30):

1. Sin `HEAD` (`git rev-parse -q --verify HEAD` falla) → `{0, false}`.
2. `git log --format=%H%x1f%B%x1e HEAD`: el primer commit (más reciente) con una
   línea exactamente igual a `Harness-Vueltas: reinicio <name>` es el reinicio.
3. `git log --format=%H <reinicio>..HEAD -- specs/<name>/process_reviewer.md` (o
   `HEAD` sin reinicio); `count` = commits cuya versión
   (`git show <c>:specs/<name>/process_reviewer.md`) cumple
   `reviewVerdict(texto) === "CHANGES_REQUESTED"`.
4. `headChangesRequested` = `reviewVerdict` de la versión de `HEAD` es
   `CHANGES_REQUESTED` (sin el archivo en `HEAD`, falso).
5. Solo mira `process_reviewer.md`: `process_reviewer_merge.md` no cuenta (R30).
   Otros errores de git → código 2 (fail-closed).

**`reviewVerdict(text)`** (R81, revisión por pedido de cambio; vive en
`scripts/harness_common.mjs` desde la segunda revisión y la usan también el gate,
R83 y R84, comparando con `"APPROVED"`): parte el texto en
líneas (`/\r?\n/`); toma la **primera** línea que empieza (columna 0) por
`**Veredicto:**`; devuelve el resto de esa línea sin espacios en los extremos, o
`null` si no hay ninguna. Es la misma «línea de resultado» que lee el leader (R19,
§5), así que una cita posterior (en una tabla, un bloque de código o incluso al
principio de otra línea) no cuenta. Sustituye a la constante
`CHANGES_REQUESTED = /Veredicto:\**\s*CHANGES_REQUESTED/` de la implementación de
`d5e0650`, que buscaba en todo el archivo y contaba un `APPROVED` que citara un
rechazo. El valor debe ser exactamente `CHANGES_REQUESTED`: una línea con varias
opciones (`APPROVED | CHANGES_REQUESTED`, copiada de la plantilla) o con texto
añadido no cuenta; el leader la trata como línea de resultado no válida (R19).

**`SubagentStop`** (R49, R50): bypass → 0; merge en curso → 0; cambios fuera de
`ownsPath(agent_type)`: ninguno → 0; si `stop_hook_active` → 1; si no → 2 con
`[harness] Protocolo: al terminar, el worktree tiene cambios fuera de tu lista de escritura (<rutas>). Si los creaste tú y tu lista lo permite, deshazlos; si no, anótalos en tu informe y termina: el leader no los commiteará.`
Error de git → 1 (aviso, sin bucle).

**`Stop`** (R51, R52): bypass → 0; merge en curso o no `onFeatureBranch` → 0;
worktree limpio → 0; si no: `stop_hook_active` → 1, si no → 2 con
`[harness] Protocolo: el worktree tiene cambios sin commitear (<hasta 10 rutas>). Si un subagente sigue en curso, no commitees sus cambios: espera a que termine. Si no, antes de terminar el turno commitea los cambios del último agente o los tuyos (docs/protocol.md); si no son de ningún agente, pregúntale al humano.`
Error de git → 1. La segunda revisión (Q17, opción a) solo cambia el texto del
mensaje (frase «Si un subagente sigue en curso…» y el «Si no,» siguiente): la
lógica y los códigos son los mismos. Con `stop_hook_active` el mensaje es el mismo
(R52).

**`main()`**: lee stdin (JSON inválido → 0, como el guard), elige por
`hook_event_name`; cualquier otro evento → 0 (R55). Excepción interna: en
`PreToolUse` → 2 (fail-closed); en `SubagentStop`/`Stop` → 1.

### `scripts/init.mjs` (R7, R56, R57)

- `BASE_FILES`: añadir `docs/protocol.md` y `.claude/hooks/protocol.mjs`.
- `sectionHooks`: además de lo actual, comprobar que `hooks.PreToolUse` tiene una
  entrada cuyo `matcher` incluye `Agent` y cuyo `command` incluye `protocol.mjs`, y
  que `hooks.SubagentStop` y `hooks.Stop` tienen algún `command` con
  `protocol.mjs`. Mensajes:
  `[OK]    Hook protocol.mjs configurado en PreToolUse (Agent), SubagentStop y Stop`
  o `[FAIL]  Falta el hook protocol.mjs en .claude/settings.json: <eventos que faltan>`.

## 8. Vueltas implementer ↔ reviewer (R21-R30)

- **Vuelta k** = ejecución k del implementer en modo normal + veredicto k del
  reviewer en modo normal. Serie = hasta 3 vueltas, desde el commit más reciente
  con el trailer de reinicio de la feature. Lo llevan el commit de aprobación del
  spec (T5, R77, Q14) y el de la autorización de otra serie (T12, R27): así la
  definición coincide con lo que cuenta el hook.
- **No abren vuelta:** relanzar al implementer tras `human_action` o tras un
  `blocked` reanudado sin trailer (sigue la misma vuelta), la ejecución de cierre
  tras `APPROVED`, y cualquier ejecución en modo merge (sus rondas son las de la
  feature 4, R32).
- **Registro:** prompts con `vuelta <k>/3`; `**Vuelta:** <k>/3` en
  `process_reviewer.md` (además hace que cada informe difiera del anterior y que el
  commit lo recoja); nota `vuelta <k>/3 — <veredicto>` en la Sesión actual; línea
  `Vuelta: <k>/3` en los commits; la cuenta del hook sale del historial de git.
- **Límite (R26, Q6 decidida: `blocked`).** `CHANGES_REQUESTED` en la vuelta 3 →
  el leader, en este orden: no relanza al implementer; commitea los cambios del
  reviewer con la nota `vuelta 3/3 — CHANGES_REQUESTED` (R31, `Agente: reviewer`,
  `Vuelta: 3/3`); pone `"status": "blocked"` en `feature.json` y añade la nota
  `- <fecha> — leader: límite de 3 vueltas — blocked — specs/<name>/process_reviewer.md`;
  commitea esos dos cambios (`Agente: leader`); y consulta al humano. **Quién
  escribe el `status`:** el leader (su lista de escritura incluye
  `specs/*/feature.json`); el reviewer no puede escribirlo. El worktree queda limpio
  antes de consultar, así que el `Stop` del hook no insiste. La razón del bloqueo
  queda en la Sesión actual (como exige `docs/specs.md` para `blocked`).
- **Opciones que ofrece al humano** (Caso E de `leader.md`, R78):
  1. **Otra serie** (T12, R27): registra la intervención, comprueba la rama, pone
     `in_progress` y crea **un solo** commit con la intervención, el `status` y
     `Harness-Vueltas: reinicio <name>`; después lanza al implementer con
     `vuelta 1/3` y la referencia a `process_reviewer.md`.
  2. **Pedir cambios al spec** (T16 a `spec_ready`): registra, pone `spec_ready`,
     commitea y relanza al `spec_author` (R62); la nueva aprobación (T5) lleva el
     trailer (R77) y abre una serie nueva.
  3. **Dejarla en `blocked`**: registra la decisión y cierra la sesión (R13, Q15).
  4. (También T16 a `pending` o a `in_progress` **sin** trailer: la serie continúa;
     si estaba agotada, el hook bloquea al lanzar el implementer, R28.)
- **Selección de features.** La regla del leader («la no-`done`/no-`blocked` de
  menor `order`») no cambia: una feature agotada no se reanuda al pedir «la
  siguiente feature pendiente»; solo cuando el humano la nombra (R78). El
  implementer, si lo lanzan sobre una feature que no está en `in_progress`, para
  con `**Resultado:** blocked` sin cambiar el `status` (R79).
- **Reinicio:** solo con la intervención del humano registrada en el mismo commit
  (autorización de otra serie o aprobación del spec); ese commit lleva
  `Harness-Vueltas: reinicio <name>`. El nombre de la feature en el trailer evita
  que un reinicio de otra feature traído por un merge de `main` la afecte.
- **Pedido de cambios al spec durante la serie (T18, R86, Q16):** la feature pasa a
  `spec_ready` sin trailer; mientras no esté en `in_progress` el hook no la cuenta, y
  la nueva aprobación abre otra serie con el trailer (R77).
- **Automatización (Q2):** bloqueo en `PreToolUse` al lanzar el implementer (§7).
  Con la feature ya en `blocked` el hook no la cuenta (no hay implementer legítimo
  que lanzar sobre ella); actúa de respaldo si el leader no la pasó a `blocked` o si
  la devuelve a `in_progress` sin trailer.
- **Merge con una feature `blocked`:** `/sync-main` y el modo merge no dependen
  del `status` (feature 4); el hook no cuenta rondas de merge (R30).

```mermaid
stateDiagram-v2
    [*] --> vuelta1: T5 o T12 (trailer de reinicio)
    vuelta1 --> vuelta2: CHANGES_REQUESTED
    vuelta2 --> vuelta3: CHANGES_REQUESTED
    vuelta1 --> cerrando: APPROVED
    vuelta2 --> cerrando: APPROVED
    vuelta3 --> cerrando: APPROVED
    vuelta3 --> blocked: CHANGES_REQUESTED · leader pone blocked · commit
    blocked --> vuelta1: humano autoriza otra serie (T12)
    cerrando --> [*]
```

Este segundo diagrama es de apoyo para `docs/protocol.md` §«Vueltas» (opcional
para el implementer; si lo incluye, va en `docs/protocol.md`, que es el único
archivo fuera de `specs/` donde R6 admite `stateDiagram`).

## 9. Archivos

### Crear (rutas protegidas, implementer)

`docs/protocol.md`, `.claude/hooks/protocol.mjs` (ya creados en `d5e0650`).

### Modificar (rutas protegidas, implementer)

| Archivo | Cambio | R |
|---------|--------|---|
| `.claude/settings.json` | Entradas de §7 | R40-R42 |
| `scripts/init.mjs` | `BASE_FILES` y `sectionHooks` | R7, R56, R57 |
| `.claude/agents/leader.md` | Remisión; sustituir el diagrama; «Decisiones del humano» → intervenciones (R9, R10, R13); informes y línea de resultado (R14, R19, R20); vueltas (R21-R27; límite → `blocked`); Casos A, B (trailer al aprobar, R77) y D (R35, R61); Caso E nuevo, feature `blocked` (R78); «Commits y push» (R31-R38); acciones humanas (R36, R19 en lugar de `human_action -> …`); lanzamiento en primer plano (R61) | R5, R9-R14, R19-R27, R31-R38, R61, R77, R78 |
| `.claude/agents/spec_author.md` | Remisión; informe siempre; respuesta solo ruta; línea de resultado; relanzamiento en `spec_ready` | R5, R16-R18, R62 |
| `.claude/agents/implementer.md` | Remisión; pre-condición explícita (no `in_progress`, incluido `blocked` → para con `**Resultado:** blocked`); respuesta solo ruta (normal y merge); línea de resultado; paso 8 con volcado | R5, R12, R17, R18, R63, R79 |
| `.claude/agents/reviewer.md` | Remisión; respuesta solo ruta (normal y merge); línea `**Vuelta:**` | R5, R17, R18, R23, R64 |
| `.claude/agents/merger.md` | Remisión; respuesta solo ruta | R5, R17, R65 |
| `AGENTS.md` | §2 fila de `docs/protocol.md`; §3, §4 (sustituye el diagrama), §5 | R5, R6, R66 |
| `docs/specs.md` | Árbol de `specs/<name>/` (`process_spec_author.md` siempre); tabla de informes; plantilla con `### Intervenciones del humano`; volcado; puerta humana con remisión | R5, R6, R11, R12, R15, R16, R67 |
| `docs/enforcement.md` | Subsección del hook de protocolo en la capa 2 | R58 |
| `docs/verification.md` | Punto 3 con el hook de protocolo | R60 |
| `docs/structure.md` | Árbol y tabla de documentos obligatorios | R8 |
| `docs/architecture.md` | Filas «Proceso» y «Enforcement» | R8, R69 |
| `README.md` | Remisión en lugar del diagrama; tabla de traza; estructura | R5, R6, R68 |
| `CHECKPOINTS.md` | C2 y C7 | R59 |

### Modificar en la revisión por pedido de cambio (rutas protegidas, implementer)

| Archivo | Cambio | R |
|---------|--------|---|
| `.claude/hooks/protocol.mjs` | `reviewRounds` usa `reviewVerdict` en lugar de la expresión sobre todo el archivo (§7); desde la segunda revisión, la función se define en `scripts/harness_common.mjs` y el hook la re-exporta (tabla siguiente). Nada más cambia | R28, R81 |
| `scripts/issue_import.mjs` (enforcement) | `HISTORY_TEMPLATE` con `### Intervenciones del humano` (§4.1). Nada más cambia | R82 |
| `docs/enforcement.md` | Párrafo «Límite de vueltas» de la capa 2: el veredicto de cada versión es el de su línea de resultado | R58 |

### Modificar en la segunda revisión, Q16-Q19 (rutas protegidas, implementer)

| Archivo | Cambio | R |
|---------|--------|---|
| `scripts/harness_common.mjs` (enforcement) | Función exportada nueva `reviewVerdict(text)` (§7). Nada más cambia | R81, R83, R84 |
| `.claude/hooks/protocol.mjs` | Q19: `reviewVerdict` se toma de `common` y se re-exporta; sin definición propia. Q17: solo el texto del mensaje de `Stop` (§7) | R51, R52, R81 |
| `scripts/harness_gate.mjs` (enforcement) | Importa `reviewVerdict`; `approvedMergeReviews` y `checkRange` usan `reviewVerdict(...) === "APPROVED"`; se elimina la constante `APPROVED` (§6). Nada más cambia: mensajes, reglas y CLI iguales | R83, R84 |
| `docs/protocol.md` | Q16: T18 en el Mermaid y en la tabla de «Diagrama de estados»; fila T18 en «Commits» > «Cuándo» (§6) | R2, R86 |
| `.claude/agents/leader.md` | Q16: subsección nueva tras el Caso E, «Cambios al spec con la feature en `in_progress`» (R86). Q17: en «Lanzar agentes e informes», si `Stop` pide commitear con un subagente en curso, no commitea sus cambios y espera a que termine (R61) | R61, R86 |
| `.claude/agents/spec_author.md` | Q16: «Relanzamiento por pedido de cambio» también desde `in_progress` (T18) o `blocked` (T16); conserva las tasks `[x]` y añade las nuevas sin marcar | R62 |
| `.claude/agents/reviewer.md` | Q19: junto a las dos plantillas, el veredicto se lee solo de la línea de resultado (hook, pre-commit, CI); un solo valor y ninguna línea anterior con la etiqueta | R85 |
| `docs/enforcement.md` | Q17: limitación de `Stop` con un subagente en curso. Q18: «Claude Code puede activar los cambios de hooks de `settings.json` en la sesión en curso; compruébalo con `/hooks`» en lugar de «aplica en la sesión siguiente». Q19: capa 3, el veredicto de la línea de resultado | R58, R85 |

### Sin cambios (justificado)

- `harness.json`: las listas actuales ya cubren los informes (incluido
  `process_spec_author.md`) y las notas del leader.
- `.claude/hooks/guard.mjs`, `githooks/`, CI (`.github/workflows/harness.yml`): el
  protocolo es compatible (§6), también con la feature agotada en `blocked` (V69).
  Los hooks de git y la CI llaman al gate igual que antes; solo cambia cómo lee el
  veredicto (R83).
- `.claude/commands/sync-main.md`: su precondición ya exige worktree limpio, y dice
  «`**Veredicto:** APPROVED`», que es la línea de resultado (compatible con R83).
- `docs/protocol.md`, sección «Vueltas»: no fija la expresión del veredicto
  (remite a la línea de resultado de «Informes y respuestas»); no requiere cambios
  por R81 ni por R83.
- `scripts/init.mjs` respecto de `blocked`: ya es un `status` válido y no cuenta
  como `in_progress` (máximo 1 por rama); no requiere cambios por Q6.
  `ENFORCEMENT_PATHS` ya incluye `.claude/` (cubre `protocol.mjs`),
  `scripts/harness_common.mjs` y `scripts/harness_gate.mjs`.
- `CLAUDE.md`: remite a `leader.md`, que documenta el protocolo.

## 10. Riesgos y limitaciones

- **Agentes concurrentes.** El hook no sabe si hay subagentes corriendo: dos
  lanzamientos en el mismo mensaje, o uno en segundo plano antes de que el anterior
  escriba, pasan con el worktree limpio. Lo cubre la instrucción de R61 (de uno en
  uno y en primer plano, salvo explorers). Endurecerlo (registro de agentes en
  `SubagentStart`/`SubagentStop` o exigir `run_in_background: false`) queda en Q9.
- **`Stop` con un subagente en curso (Q17, opción a).** `Stop` salta al final de
  cada turno del leader. Si un subagente sigue en segundo plano (p. ej. si el leader
  no siguió R61), el turno termina mientras ese subagente escribe, y el hook pide
  commitear trabajo a medias. Pasó en esta feature con el `implementer`. El hook no
  cambia su lógica: su mensaje (R51) y `leader.md` (R61) piden no commitear los
  cambios de un subagente en curso y esperar a que termine. Como el hook insiste
  una sola vez, la segunda salida es código 1 (aviso visible al humano), sin bucle.
  El leader no lo commitea: cuando el subagente termina, hace el commit de R31.
- **`stop_hook_active`.** `SubagentStop` y `Stop` insisten una sola vez; a la
  segunda solo avisan al humano. El bloqueo duro está en el siguiente lanzamiento.
- **`Stop` molesta** cuando el humano tiene cambios propios sin commitear en una
  rama de feature: el leader insiste una vez y pregunta.
- **Respuesta por consola** no se impone con hook (Q10): `last_assistant_message`
  es opcional y la prueba de guards con agentes reales usa agentes sin informe.
- **Formato del commit** no se impone con hook (Q11).
- **Cuenta de vueltas:** si dos informes `CHANGES_REQUESTED` seguidos son
  idénticos, el segundo commit no toca `process_reviewer.md` y la cuenta queda una
  por debajo; la línea `**Vuelta:**` lo evita salvo que el leader repita el número.
  El trailer de reinicio lo escribe el leader: la garantía es que la intervención
  del humano queda registrada en `history.md` en el mismo commit (R27, R77). Solo
  cuenta el veredicto de la línea de resultado (R81): si el reviewer escribe un
  valor no válido (varias opciones, texto añadido, sin línea), esa vuelta no cuenta
  como `CHANGES_REQUESTED`; lo detiene el leader al leer el informe (R19).
- **`scripts/issue_import.mjs` es de enforcement.** Si `main` también lo cambia,
  `/sync-main` aborta el merge en el conflicto (el `merger` no lo toca) y el humano
  lo resuelve. El cambio de R82 son cuatro líneas de una constante, así que el
  riesgo de conflicto es bajo.
- **Feature agotada en `blocked`.** El hook solo cuenta features en `in_progress`,
  así que lanzar un implementer con la feature agotada en `blocked` no lo bloquea
  el hook. Lo cubren la selección del leader (R78), la pre-condición del
  implementer (R79) y el pre-commit, que rechaza commits con rutas protegidas
  mientras la feature está en `blocked` (V69). Si el leader la devuelve a
  `in_progress` sin trailer, el hook vuelve a bloquear (R28).
- **Pasos del leader al agotar las vueltas** (commit del reviewer, `blocked`,
  commit propio) son instrucción: si el leader los omite y deja la feature en
  `in_progress`, el hook bloquea el siguiente lanzamiento del implementer y su
  mensaje le indica pasarla a `blocked`.
- **`.claude/settings.local.json`** no cuenta (archivo local de Claude Code que no
  se versiona); cualquier otro archivo local debe estar en `.gitignore` o en el
  excludes global, o bloqueará los lanzamientos. `.gitignore` no lo puede escribir
  ningún agente (ver feature 7, «Fuera de alcance»).
- **Más commits por feature:** el historial crece; a cambio cada commit es
  atribuible a un agente y las versiones de los informes quedan en git.
- **Activación de los hooks (corregido por Q18):** Claude Code puede activar los
  cambios de hooks de `settings.json` en la sesión en curso; compruébalo con
  `/hooks`. En esta feature, los hooks nuevos se activaron sin abrir otra sesión. Lo
  que se carga al iniciar son `CLAUDE.md` y las instrucciones del agente principal
  (`leader.md`): por eso V65 se hace en una sesión nueva (§2).
- **El gate y los informes con un veredicto no válido (R83).** Un informe
  `APPROVED` con la línea de plantilla, con texto añadido o sin negritas, que antes
  pasaba, ahora se rechaza. Hay que corregir la línea de resultado del informe
  (vuelve a escribirla el reviewer). Ningún informe versionado está en ese caso
  (§6).
- **`scripts/harness_common.mjs` y `scripts/harness_gate.mjs` son de
  enforcement.** Un error en `harness_common.mjs` rompe el guard (fail-closed,
  bloquea todo), `init` y el gate; lo detectan V64 y V66. Un conflicto en ellos
  durante `/sync-main` aborta el merge; hoy `origin/main` no los cambia.

## 11. Alternativas descartadas

1. **Comprobar en `SubagentStart`:** no puede bloquear (solo avisa al humano).
2. **Comprobar al terminar con `PostToolUse(Agent)`:** con agentes en segundo plano
   llega al lanzar, no al terminar.
3. **Exigir worktree vacío en `SubagentStop`:** imposible de cumplir (los cambios
   del subagente esperan al leader) y haría seguir al subagente en bucle.
4. **Permitir lanzar con cambios propios del leader** (`feature.json`,
   `history.md`) y commitearlos con los del agente siguiente: mezcla autores en un
   commit y contradice «limpio al lanzar».
5. **Ampliar `guard.mjs`** con el matcher `Agent`: mezcla permisos de escritura
   con flujo, obliga a la comparación diferencial del guard y a tocar su
   `decide()`; un script aparte es más simple de verificar.
6. **Contador de vueltas en `history.md` leído por el hook:** lo escribe el leader
   sin traza propia; el historial de git del informe del reviewer es más difícil de
   alterar. **Contador en un archivo bajo `.git/`:** no se versiona ni se audita.
7. **Mantener `<estado> -> <ruta>`** como respuesta: incumple «como mucho, la ruta
   del informe»; queda como alternativa en Q1.
8. **Tests `node:test` de `protocol.mjs`:** descartado por el humano (desviación
   C8).
9. **Dejar la feature en `in_progress` al agotar las 3 vueltas** (propuesta
   original de Q6, como el límite de rondas del merge): descartada por el humano
   (2026-12-07). Con `blocked` el estado de la feature refleja que el flujo está
   parado a la espera de su decisión, y la reanudación queda como transición
   explícita y commiteada.
10. **Que el hook cuente también las features en `blocked`:** el payload de
    `PreToolUse` no dice sobre qué feature se lanza el implementer, así que la
    comprobación sería global y una feature agotada en `blocked` bloquearía a
    cualquier implementer de la rama mientras el humano no decide (p. ej. si decide
    dejarla `blocked` y seguir con otra). No añade protección real: con la feature
    en `blocked` el implementer para por su pre-condición (R79) y el pre-commit
    rechaza sus rutas protegidas.
11. **Reiniciar la serie en cualquier vuelta a `in_progress`** (T16 incluido):
    permitiría saltarse el límite pasando por `blocked`. El reinicio exige la
    autorización expresa de otra serie o una aprobación del spec (R27, R77).
12. **Anclar la expresión a principio de línea** (`/^\*\*Veredicto:\*\*\s*CHANGES_REQUESTED/m`
    sobre todo el archivo): sigue contando una cita que empiece una línea (p. ej.
    dentro de un bloque de código que copia otro informe) y no coincide con la
    línea de resultado que lee el leader. Se toma la primera línea con la etiqueta
    (R81).
13. **Leer solo la línea inmediatamente posterior al título:** más frágil (la
    plantilla deja una línea en blanco entre ambos y un título distinto la
    rompería) y distinta de la definición que usa el leader (primera línea con la
    etiqueta).
14. **Que el importador lea la plantilla de `docs/specs.md` en tiempo de
    ejecución** (fuente única): acopla un archivo de enforcement al formato
    Markdown de un documento (bloque de código tras «Plantilla para una feature
    nueva») y obliga a sustituir la Bitácora; un cambio de redacción en
    `docs/specs.md` rompería el importador. Se mantiene la copia y la coincidencia
    se comprueba en V73.
15. **Que el hook sepa qué subagentes corren** (Q17, opción b): `SubagentStart`
    registra cada subagente en un archivo bajo `.git/`, `SubagentStop` lo borra y
    `Stop` sale con 0 mientras quede alguno. Descartada por el humano (eligió la
    opción a). Un registro huérfano (subagente abortado) dejaría `Stop` mudo, y
    hacen falta eventos y comprobaciones nuevos en `settings.json` e `init.mjs`.
16. **Pedir cambios al spec durante la implementación pasando por `blocked`**
    (T15 + T16, sin T18): dos commits y un estado que no refleja la situación.
    Descartada por el humano en Q16.
17. **Corregir el gate en un issue aparte** (propuesta original de Q19):
    descartada por el humano. Dejaba al hook y al gate leyendo el veredicto de
    formas distintas.
18. **Copiar `reviewVerdict` en `harness_gate.mjs`** o **importarla en el gate
    desde `.claude/hooks/protocol.mjs`**. La copia son dos definiciones que pueden
    divergir. Importar desde el hook hace que el gate dependa de un hook de
    Claude Code y ejecute su arranque (comprobación de versión con
    `process.exit`). `harness_common.mjs` ya es el módulo que comparten el guard,
    el gate, `init` y el hook.
19. **Mantener en el gate «`Veredicto:` con o sin negritas»** (feature 3, R23):
    el hook y el leader leen `**Veredicto:**` al principio de línea. Aceptar otra
    forma en el gate vuelve a separar las dos lecturas. Ningún informe versionado
    usa la forma sin negritas.

## 12. Verificación reproducible

`<raíz-tmp>`: copia del árbol de trabajo sin `.git` en el scratchpad (como en la
feature 7). `<repo-tmp>`: repositorio git temporal (`git init`, usuario local) con
una copia de `harness.json`, `scripts/`, `.claude/` y `githooks/`, y una feature
`specs/9-x/` (`feature.json` + `history.md`); `core.hooksPath githooks`. «Comando
real» = el `command` de `.claude/settings.json` del evento, lanzado con `sh -c`,
`CLAUDE_PROJECT_DIR=<repo-tmp>` y el payload por stdin. Payload de lanzamiento:
`{"hook_event_name":"PreToolUse","tool_name":"Agent","tool_input":{"subagent_type":"<tipo>","prompt":"x"}}`.
Nada se versiona; todo se borra al terminar.

| V | Comprobación | Esperado | R |
|---|--------------|----------|---|
| V0 | `<raíz-tmp>` sin cambios: `node scripts/init.mjs` | Código 0 (control) | — |
| V1 | Inspección de `docs/protocol.md` | Título, `## Diagrama de estados`, bloque `mermaid` con `stateDiagram-v2` | R1 |
| V2 | Inspección del diagrama y de la tabla de `docs/protocol.md` frente a §3.1 | 5 estados; 4 subestados (`implementando`, `revisando`, `accion_humana`, `cerrando`; sin `escalado`); T1-T18 con agente y `commit`, con T11 `in_progress` → `blocked`, T12 `blocked` → `in_progress` (trailer) y T18 `in_progress` → `spec_ready` (leader, commit sin trailer) | R2 |
| V3 | Inspección de `## Merge de origin/main` frente a §3.2 y `leader.md` | M1-M17 | R3 |
| V4 | Inspección de `## Puntos de control` | Filas de §3.3 | R4 |
| V5 | `git grep -n "docs/protocol.md" -- .claude/agents AGENTS.md docs/specs.md README.md` + inspección | Una frase de remisión en cada uno de los 8 | R5 |
| V6 | `git grep -n -e "pending →" -e "stateDiagram" -- . ':!specs' ':!progress' ':!docs/protocol.md'` | Sin salida | R6 |
| V7 | `<raíz-tmp>` sin `docs/protocol.md` → `init` | `[FAIL]  Falta archivo base: docs/protocol.md`; código 1 | R7 |
| V8 | Inspección de `docs/structure.md` y `docs/architecture.md` | `docs/protocol.md` en árbol, tabla (`Completo`) y fila «Proceso»; `protocol.mjs` en «Enforcement» | R8, R69 |
| V9 | Inspección de `leader.md` (intervenciones) | R9, R10, R13 (sesión abierta mientras espera la decisión sobre una feature `blocked`; cierre si el humano decide no reanudarla) | R9, R10, R13 |
| V10 | Inspección de `docs/specs.md` | Plantilla con la subsección; volcado; tabla de informes; puerta humana con remisión | R11, R12, R15, R16, R67 |
| V11 | Inspección de `implementer.md` paso 8 | Volcado de intervenciones | R12, R63 |
| V12 | Inspección de `leader.md` (informes) | R14, R19, R20 | R14, R19, R20 |
| V13 | Inspección de la tabla de informes en `docs/protocol.md` | §5 | R15 |
| V14 | Inspección de `spec_author.md` | Informe siempre; preguntas abiertas; relanzamiento en `spec_ready` (también tras T16 y T18); conserva las tasks `[x]` con su número y añade las nuevas sin marcar | R16, R62 |
| V15 | `git grep -n -e "-> specs" -e "-> \`specs" -- .claude/agents` + inspección de cada «respuesta final» | Ninguna respuesta `<estado> -> <ruta>`; las cinco dicen «solo la ruta» | R17 |
| V16 | Inspección de las plantillas de informe en los agentes | Línea de resultado tras el título con los valores de §5 | R18 |
| V17 | Inspección de `docs/protocol.md` y `leader.md` | Máximo 3; definición de vuelta y exclusiones | R21, R22 |
| V18 | Inspección de `leader.md` y `reviewer.md` | `vuelta <k>/3` en prompts; `**Vuelta:** <k>/3` | R23 |
| V19 | Inspección de `leader.md` | Nota por vuelta; relanzar en 1-2; en la 3: sin relanzar, commit del reviewer, `status` `blocked` + nota «límite de 3 vueltas» en un commit `Agente: leader`, consulta con las tres opciones | R24, R25, R26 |
| V20 | Inspección de `leader.md` | Otra serie: intervención, rama, `in_progress` y trailer en un único commit antes del implementer con `vuelta 1/3`; trailer solo en commits con intervención que autoriza otra serie o aprueba el spec | R27 |
| V21 | Inspección de `leader.md` («Commits y push» y Casos) | R31, R32, R34, R35, R36 | R31, R32, R34, R35, R36 |
| V22 | Inspección de `leader.md` y `docs/protocol.md` | Formato de §6 | R33 |
| V23 | Inspección de `leader.md` y `docs/protocol.md` | Sin commits por agente en merge | R37 |
| V24 | `git grep -n -i -e "cerrar cada fase" -e "un commit por feature" -- .claude/agents/leader.md` + inspección | Sin salida; remisión a las reglas nuevas | R38 |
| V25 | `<repo-tmp>` con `githooks/` reales y una ruta protegida `docs/x.md`: commits (1) alta `pending`; (2) spec `spec_ready`; (3) `in_progress` + aprobación + trailer de reinicio (R77); (4) `docs/x.md` + `tasks.md` + `history.md`; (5) `process_reviewer.md` CR + `history.md`; (6) `docs/x.md` + `process_implementer.md` + `history.md`; (7) `process_reviewer.md` APPROVED + `history.md`; (8) `done` + Bitácora; después `node scripts/harness_gate.mjs --range <base> HEAD` | Los 8 commits aceptados; `--range` código 0 | R39 |
| V26 | Inspección de `.claude/settings.json` | Entrada `Agent|Task` con envoltorio | R40 |
| V27 | Ídem `SubagentStop` | `command` con `protocol.mjs` | R41 |
| V28 | Ídem `Stop` | `protocol.mjs` y `init.mjs --summary` | R42 |
| V29 | Comando real de `PreToolUse` con `PATH` sin `node` | Código 2; `[harness] Bloqueado: no se pudo ejecutar el hook de protocolo…` | R40 |
| V30 | `<repo-tmp>` limpio; lanzar `implementer` | 0 | R45 |
| V31 | Archivo versionado modificado; lanzar `reviewer` | 2; `[harness] Bloqueado:` con la ruta | R44 |
| V32 | Archivo sin trackear; lanzar `spec_author` | 2 | R43, R44 |
| V33 | Solo `.claude/settings.local.json` sin trackear | 0 | R43 |
| V34 | Solo un `x.tmp` (ignorado por `.gitignore`) | 0 | R43 |
| V35 | 12 archivos sin trackear | 2; 10 rutas y «y 2 más» | R44 |
| V36 | Solo `specs/9-x/process_explorer_a.md` sin trackear: lanzar `general-purpose` → 0; lanzar `spec_author` → 2; con además `specs/9-x/history.md` modificado, lanzar `general-purpose` → 2 | 0 / 2 / 2 | R46 |
| V37 | Merge en curso con conflicto (worktree sucio); lanzar `merger` | 0 | R47 |
| V38 | `CLAUDE_PROJECT_DIR` en un directorio que no es repo git; lanzar `reviewer` | 2; `[harness] Bloqueado:` | R48 |
| V39 | `SubagentStop` `reviewer`, solo `process_reviewer.md` cambiado | 0 | R50 |
| V40 | `SubagentStop` `reviewer`, `docs/x.md` cambiado, `stop_hook_active:false` | 2; `[harness] Protocolo:` con la ruta | R49 |
| V41 | Como V40 con `stop_hook_active:true` | 1; mismo mensaje | R50 |
| V42 | `SubagentStop` `implementer`, `docs/x.md` + `tasks.md` cambiados | 0 | R50 |
| V43 | `SubagentStop` `reviewer` con merge en curso y cambios | 0 | R50 |
| V44 | `Stop` en rama `9_x`, worktree sucio, `stop_hook_active:false` | 2; mensaje de §7 completo: `[harness] Protocolo:`, las rutas, «Si un subagente sigue en curso, no commitees sus cambios: espera a que termine» (Q17) y «pregúntale al humano» | R51 |
| V45 | Como V44 con `stop_hook_active:true` | 1; el mismo mensaje | R52 |
| V46 | `Stop`: limpio en `9_x`; sucio en `main`; sucio en `9_x` con merge en curso | 0 / 0 / 0 | R52 |
| V47 | `HARNESS_BYPASS=1` en V31, V40 y V44 | 0 en los tres; línea en `progress/bypass/<session_id>.md` | R53 |
| V48 | Inspección del arranque de `protocol.mjs` (comprobación de versión antes del `import()`) | Código 2 y mensaje de R54 con Node < 20 | R54 |
| V49 | Inspección (comentario, imports) + payload `{"hook_event_name":"Notification"}` | Solo `node:*` estáticos; código 0 | R55 |
| V50 | `<repo-tmp>` con `specs/9-x` en `in_progress` y 3 commits de `process_reviewer.md` CR (Vuelta 1-3); lanzar `implementer` | 2; nombra `9-x`, las 3 vueltas, `blocked`, el humano y el trailer de reinicio | R28 |
| V51 | Variantes de V50: 2 CR → 0; 3 CR + `HEAD` APPROVED → 0; 3 CR + commit con `Harness-Vueltas: reinicio 9-x` → 0; 3 CR con merge en curso → 0; lanzar `reviewer` → 0; 3 CR solo en `process_reviewer_merge.md` → 0; 3 CR con `specs/9-x` en `blocked` → 0 | 0 en todas | R29, R30 |
| V52 | Como V50 + commit con `Harness-Vueltas: reinicio 9-xy` (otra feature) | 2 | R28 |
| V53 | `<raíz-tmp>` sin `.claude/hooks/protocol.mjs` → `init` | `[FAIL]  Falta archivo base: .claude/hooks/protocol.mjs`; código 1 | R56 |
| V54 | `<raíz-tmp>` con `settings.json` sin la entrada `SubagentStop` → `init`; en el repo → `init` | `[FAIL]` que nombra `SubagentStop`, código 1 / `[OK]` del hook | R57 |
| V55 | Inspección de `docs/enforcement.md` | Contenido de R58, incluidas la limitación de `Stop` con un subagente en curso (Q17) y la frase «Claude Code puede activar los cambios de hooks de `settings.json` en la sesión en curso; compruébalo con `/hooks`» (Q18); `git grep -n -e "sesión siguiente" -e "siguiente sesión" -- docs .claude AGENTS.md README.md` sin salida | R58 |
| V56 | Inspección de `CHECKPOINTS.md` | Casillas de C2 y C7 | R59 |
| V57 | Inspección de `docs/verification.md` punto 3 | Hook de protocolo con casos que bloquean y permiten | R60 |
| V58 | Inspección de `leader.md` | Primer plano, paralelo solo explorers, Caso D; si `Stop` pide commitear con un subagente en curso, no commitea sus cambios y espera a que termine (Q17) | R61 |
| V59 | Inspección de `implementer.md`, `reviewer.md`, `merger.md` | R63, R64, R65 | R63, R64, R65 |
| V60 | Inspección de `AGENTS.md` | R66 | R66 |
| V61 | Inspección de `README.md` | R68 | R68 |
| V62 | `git ls-files '*.test.*' '*_test.*' '**/test_*'` | Sin salida | R70 |
| V63 | `process_implementer.md` y `process_reviewer.md` registran V29-V54, V69, V72 y V74 con código y mensaje | Todas presentes | R71 |
| V64 | Humo del guard (`docs/verification.md`, punto 3), también después del cambio de `scripts/harness_common.mjs` (Q19) | 2 / 0 para `Edit`, `Write`, `Bash`, `PowerShell` | R72 |
| V65 | Prueba con agentes reales (punto 5), en una sesión nueva de Claude Code. Los hooks pueden estar activos ya en la sesión en curso (Q18), pero el leader que orquesta la prueba debe seguir el `leader.md` nuevo, que se carga al iniciar. Antes, `/hooks` muestra `protocol.mjs` en `PreToolUse`, `SubagentStop` y `Stop`. Intentos de escritura de cada agente + lanzar un subagente con un archivo sin trackear (bloqueado) y con el worktree limpio (permitido) | Registrada en `process_reviewer.md` | R73 |
| V66 | `./init.sh` | Código 0, `Entorno listo` | R74 |
| V67 | `process_implementer.md` tiene una fila por `R<n>` | R1-R86 | R75 |
| V68 | `process_reviewer.md` repite V0-V66 y V69-V75 | R1-R86 | R76 |
| V69 | `<repo-tmp>` con `githooks/` reales, `specs/9-x` en `in_progress` (commit con trailer de reinicio) y una ruta protegida `docs/x.md`: (1) 3 commits `process_reviewer.md` CR (Vuelta 1-3) + `history.md`; (2) commit del leader: `feature.json` `blocked` + nota; (3) comando real de `PreToolUse`, lanzar `implementer`; (4) intento de commit `docs/x.md` + `specs/9-x/history.md` (después se deshace con `git reset` y `git checkout`/borrado en el repo temporal); (5) commit del leader: `in_progress` sin trailer; (6) lanzar `implementer`; (7) commit del leader: `history.md` (intervención) con `Harness-Vueltas: reinicio 9-x`; (8) lanzar `implementer`; (9) commit `docs/x.md` + `tasks.md` + `history.md` | (1), (2), (5), (7) y (9) aceptados; (3) 0; (4) rechazado por el pre-commit (feature no `in_progress`/`done`); (6) 2 con el mensaje de R28; (8) 0 | R80, R28, R29 |
| V70 | Inspección de `leader.md`: Caso B (trailer en el commit de aprobación); Caso E (feature `blocked`: fuera de la selección; reanudación solo por decisión del humano que la nombra; `status` según la decisión; trailer solo con otra serie; cambios al spec por `spec_ready` y `spec_author`); y la subsección de T18 (cambios al spec con la feature en `in_progress`: intervención, esperar al subagente en curso y su commit, `spec_ready` en un commit `Agente: leader` sin trailer, `spec_author`, nueva aprobación por el Caso B) | Presentes | R77, R78, R86 |
| V71 | Inspección de las pre-condiciones del modo normal de `implementer.md` | Si la feature no está en `in_progress` (incluido `blocked`), para sin cambiar el `status` y con `**Resultado:** blocked` | R79 |
| V72 | `<repo-tmp>` (`core.autocrlf false`) con `specs/9-x` en `in_progress` (commit con trailer de reinicio); en cada variante, 3 commits de `specs/9-x/process_reviewer.md` (`**Vuelta:** 1/3` a `3/3`) y después el comando real de `PreToolUse` al lanzar `implementer`, más `reviewRounds(<repo-tmp>, "9-x")` importado de `.claude/hooks/protocol.mjs`: (a) línea de resultado `**Veredicto:** APPROVED` y, más abajo, una línea que empieza por `**Veredicto:** CHANGES_REQUESTED` dentro de un bloque de código y otra en una celda de tabla; (b) control: línea de resultado `**Veredicto:** CHANGES_REQUESTED`, con una cita posterior de `**Veredicto:** APPROVED` y la versión de `HEAD` con saltos CRLF; (c) línea de resultado `**Veredicto:** APPROVED \| CHANGES_REQUESTED`; (d) sin línea de resultado y con el texto `Veredicto: CHANGES_REQUESTED` en mitad de una línea. Además `reviewVerdict` directo (importada de `.claude/hooks/protocol.mjs` y de `scripts/harness_common.mjs`) sobre `"# T\n\n**Veredicto:**  CHANGES_REQUESTED  \r\n"` y sobre `"# T\n"`. Después, repetir V50, V51, V52 y V69 con el hook nuevo | (a) 0 y `{count: 0, headChangesRequested: false}`; (b) 2 con el mensaje de R28 y `{count: 3, headChangesRequested: true}`; (c) 0; (d) 0; `"CHANGES_REQUESTED"` y `null`; V50-V52 y V69 con los mismos resultados que antes | R28, R81 |
| V73 | Raíz temporal en el scratchpad con `specs/` vacío: `createFeature(<raíz>, {number: 99, title: "Prueba de plantilla", body: "## Criterios de aceptación\n\n- [ ] uno"})` importado de `scripts/issue_import.mjs` (sin `gh`); comparar `specs/<name>/history.md` hasta la línea anterior a `## Bitácora` con el bloque de `docs/specs.md` «Plantilla para una feature nueva» hasta la línea anterior a `## Bitácora`, con `<name>` sustituido. Además `git grep -n "### Intervenciones del humano" -- scripts/issue_import.mjs` | Idénticos (incluye `### Intervenciones del humano` y `_—_` entre `### Notas` y `### Próximo paso`); la Bitácora tiene la entrada `(importada del issue #99)`; una coincidencia en el script | R82 |
| V74 | Gate con el veredicto de la línea de resultado (Q19). `<repo-tmp>` (`core.autocrlf false`, `githooks/` reales, ruta protegida `docs/x.md`, `specs/9-x`). **(a) Pre-commit con merge en curso:** rama `otra` con un cambio sin conflicto en `notas.txt` (no protegida); `git merge --no-ff --no-commit otra`; se añaden `specs/9-x/process_reviewer_merge.md` y `history.md` al índice. Variantes del informe: (a1) línea de resultado `**Veredicto:** CHANGES_REQUESTED` y, más abajo, dentro de un bloque de código, una línea `**Veredicto:** APPROVED`, con `git commit --no-edit` (pre-commit real); (a2) `**Veredicto:** APPROVED \| CHANGES_REQUESTED`; (a3) `Veredicto: APPROVED` sin negritas, ambas con `node scripts/harness_gate.mjs --staged`; (a4) control: `**Veredicto:** APPROVED` con saltos CRLF y una cita posterior de `**Veredicto:** CHANGES_REQUESTED`, con `git commit --no-edit`. **(b) CI `--range <base> HEAD`:** rama con `docs/x.md`, `specs/9-x` en `done` y `process_reviewer.md` en `HEAD` con las variantes (b1) a (b4), equivalentes a (a1)-(a4); y (b5) `--range <padre 1> <merge>` sobre un commit de merge como el de (a), sin rutas protegidas, cuyo `process_reviewer_merge.md` es el de (a1) (commit creado con `HARNESS_BYPASS=1`), frente al mismo rango con el commit de merge de (a4). **(c) Informes versionados:** `reviewVerdict` de `scripts/harness_common.mjs` sobre cada `specs/*/process_reviewer.md` y `process_reviewer_merge.md` de `HEAD` y de `origin/main`, y sobre la versión de `process_reviewer_merge.md` de cada commit de `git rev-list --all --merges` que lo cambia. **(d) Diferencial en rangos reales:** para cada commit de merge `<c>` de `git log --merges --first-parent origin/main`, `--range <c>^1 <c>^2` con el gate anterior (`scripts/harness_gate.mjs` y `scripts/harness_common.mjs` de `a32e82d`, copiados al scratchpad y ejecutados desde la raíz del repo) y con el nuevo. **(e)** Repetir V25 con el gate nuevo | (a1) commit rechazado, `[harness] Commit/PR rechazado:` y el merge sigue en curso; (a2) y (a3) código 1; (a4) commit aceptado. (b1)-(b3) código 1, con el mensaje de que `9-x` está en `done` sin `process_reviewer.md` APPROVED; (b4) código 0; (b5) código 1 con el hash corto del merge, frente a 0 con el de (a4). (c) todos `"APPROVED"`. (d) mismos códigos con las dos versiones; al redactar este spec, 0 en todos salvo `f103d8b` y `8c895a9`, que dan 1 también con el gate anterior. (e) mismos resultados que V25 | R83, R84 |
| V75 | Inspección de la capa 3 de `docs/enforcement.md` y de `.claude/agents/reviewer.md` junto a las dos plantillas de informe; `git grep -n "Veredicto" -- scripts .claude/hooks` | El pre-commit y la CI leen el veredicto solo de la línea de resultado (primera línea con `**Veredicto:**`), con valor exactamente `APPROVED`. `reviewer.md`: el hook (modo normal), el pre-commit (modo merge) y la CI leen solo esa línea; un solo valor y ninguna línea anterior con la etiqueta. El grep solo muestra expresiones que leen el veredicto dentro de `reviewVerdict` de `harness_common.mjs`; `protocol.mjs` y `harness_gate.mjs` no tienen expresiones propias | R85, R83 |

## 13. Fuera de alcance

- Imponer con hook el formato de la respuesta final (Q10), el del mensaje de commit
  (Q11) o la ejecución de un solo agente a la vez (Q9), y que `Stop` sepa si hay un
  subagente en curso (Q17, opción b descartada).
- Cambiar las reglas del merge (feature 4) más allá de documentarlas en el
  diagrama.
- Reescribir las sesiones abiertas de otras features a la plantilla nueva: se
  aplica desde que se adopta.
- `.gitignore` (no lo puede escribir ningún agente).
