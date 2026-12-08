# Protocolo de trabajo entre agentes

> Fuente única del flujo del harness. `leader`, `spec_author`, `implementer`,
> `reviewer` y `merger` siguen los diagramas y las reglas de este documento. Los
> demás documentos remiten aquí en lugar de repetir el flujo. Las instrucciones de
> cada agente están en `.claude/agents/`; lo que se impone con hooks, en
> `docs/enforcement.md`.

## Diagrama de estados

Estados de una feature (`status` de `specs/<name>/feature.json`) y, dentro de
`in_progress`, los subestados del ciclo. Cada transición indica quién la provoca y,
si aplica, el commit del leader.

```mermaid
stateDiagram-v2
    [*] --> pending: alta · leader
    pending --> spec_ready: spec_author spec_ready · commit
    pending --> blocked: spec_author blocked · commit
    spec_ready --> spec_ready: humano pide cambios · spec_author · commit
    spec_ready --> in_progress: humano aprueba · leader · commit (Harness-Vueltas)
    state in_progress {
        [*] --> implementando: leader lanza implementer, vuelta 1 de la serie
        implementando --> revisando: implementer done sin draft pendiente · commit
        implementando --> promoviendo: implementer done con draft pendiente · commit
        promoviendo --> revisando: el humano promueve, check 0 · commit (humano)
        promoviendo --> implementando: el humano rechaza o check distinto de 0 · leader relanza
        implementando --> accion_humana: implementer human_action · commit
        accion_humana --> implementando: humano ejecuta el script · commit
        revisando --> implementando: reviewer CHANGES_REQUESTED en la vuelta 1 o 2 · commit
        revisando --> cerrando: reviewer APPROVED · commit
        cerrando --> [*]
    }
    in_progress --> done: implementer cierra la sesión · commit
    in_progress --> spec_ready: humano pide cambios al spec · leader · commit
    in_progress --> blocked: reviewer CHANGES_REQUESTED en la vuelta 3 · commit · leader pone blocked · commit
    blocked --> in_progress: humano autoriza otra serie · leader · commit (Harness-Vueltas)
    in_progress --> blocked: implementer blocked o humano · commit
    blocked --> pending: humano decide · leader · commit
    blocked --> spec_ready: humano pide cambios al spec · leader · commit
    blocked --> in_progress: humano reanuda sin serie nueva · leader · commit
    done --> [*]: leader hace push y PR con confirmación del humano
```

| T | Desde → hacia | Quién y cuándo |
|---|---------------|----------------|
| T1 | `[*]` → `pending` | Alta: el leader (`/import-issue` o a mano) |
| T2 | `pending` → `spec_ready` | `spec_author` (`spec_ready`) · commit |
| T3 | `pending` → `blocked` | `spec_author` (`blocked`) · commit |
| T4 | `spec_ready` → `spec_ready` | El humano pide cambios · `spec_author` · commit |
| T5 | `spec_ready` → `in_progress` | El humano aprueba · leader · commit con trailer de reinicio |
| T6 | `[*]` → `implementando` | El leader lanza al `implementer`, vuelta 1 de la serie |
| T7 | `implementando` → `revisando` | `implementer` (`done`) sin draft pendiente · commit |
| T8 | `implementando` → `accion_humana` | `implementer` (`human_action`) · commit |
| T9 | `accion_humana` → `implementando` | El humano ejecuta el script · commit (`Agente: humano`) |
| T10 | `revisando` → `implementando` | `reviewer` `CHANGES_REQUESTED`, vuelta 1 o 2 · commit |
| T11 | `in_progress` (desde `revisando`) → `blocked` | `reviewer` `CHANGES_REQUESTED` en la vuelta 3 · commit del reviewer · el leader pone `blocked` · commit |
| T12 | `blocked` → `in_progress` | El humano autoriza otra serie · leader · commit con trailer de reinicio |
| T13 | `revisando` → `cerrando` | `reviewer` `APPROVED` · commit |
| T14 | `in_progress` → `done` | El `implementer` cierra la sesión · commit (`Closes #<issue>`) |
| T15 | `in_progress` → `blocked` | `implementer` (`blocked`) o decisión del humano · commit |
| T16 | `blocked` → `pending` / `spec_ready` / `in_progress` | El humano decide · leader · commit sin trailer (la serie continúa) |
| T17 | `done` → `[*]` | Push y PR, solo con confirmación del humano |
| T18 | `in_progress` → `spec_ready` | El humano pide cambios al spec · leader · commit sin trailer |
| T19 | `implementando` → `promoviendo` | `implementer` (`done`) con draft pendiente · commit |
| T20 | `promoviendo` → `revisando` | El humano promueve el draft, `check` sale con 0 · commit (`Agente: humano`) |
| T21 | `promoviendo` → `implementando` | El humano rechaza la promoción o `check` no sale con 0 · el leader relanza al `implementer` |

T11 parte del subestado `revisando`; el diagrama la dibuja desde el estado
compuesto `in_progress`. T18 sale de cualquier subestado.

El subestado `promoviendo` solo existe cuando la feature cambia archivos de
enforcement (`docs/enforcement.md`, «Draft de enforcement»).

El flujo se detiene y espera al humano en `spec_ready`, en `promoviendo` y en los
puntos de escalado: `blocked`, `human_action`, un merge detenido o abortado, una respuesta o
un informe no válido, cambios que no son de ningún agente y las confirmaciones de
push y PR.

## Merge de origin/main

El merge se hace con `/sync-main`. El detalle está en `.claude/agents/leader.md`,
«Sincronizar con main».

```mermaid
stateDiagram-v2
    [*] --> limpio: leader ejecuta /sync-main con worktree limpio y sin merge
    limpio --> [*]: Already up to date
    limpio --> fusionando: leader git merge --no-ff --no-commit origin/main
    fusionando --> abortado: conflicto en un archivo de enforcement · leader aborta
    fusionando --> resolviendo: conflictos · merger
    fusionando --> verificando: sin conflictos · leader ./init.sh
    resolviendo --> verificando: merger resolved
    resolviendo --> abortado: merger escalate
    resolviendo --> corrigiendo: merger out_of_scope · implementer en modo merge
    corrigiendo --> verificando: implementer done
    corrigiendo --> detenido: implementer blocked
    verificando --> revisando: init verde · reviewer en modo merge
    verificando --> resolviendo: init rojo la primera vez, tras el merger
    verificando --> corrigiendo: init rojo la primera vez, si el merger no puede actuar
    verificando --> detenido: init rojo dos veces seguidas
    revisando --> resolviendo: CHANGES_REQUESTED en la ronda 1 o 2, con conflictos
    revisando --> corrigiendo: CHANGES_REQUESTED en la ronda 1 o 2, sin conflictos
    revisando --> detenido: CHANGES_REQUESTED en la ronda 3 o NEEDS_HUMAN
    revisando --> abortado: ESCALATE
    revisando --> commit: APPROVED · leader crea el commit del merge
    commit --> [*]
```

| M | Desde → hacia | Cuándo |
|---|---------------|--------|
| M1 | `[*]` → `limpio` | `/sync-main`: worktree limpio y sin merge en curso |
| M2 | `limpio` → `[*]` | `Already up to date.` |
| M3 | `limpio` → `fusionando` | El leader ejecuta `git merge --no-ff --no-commit origin/main` |
| M4 | `fusionando` → `abortado` | Conflicto en un archivo de enforcement: el leader aborta |
| M5 | `fusionando` → `resolviendo` | Conflictos: `merger` |
| M6 | `fusionando` → `verificando` | Sin conflictos: el leader ejecuta `./init.sh` |
| M7 | `resolviendo` → `verificando` | `merger` `resolved` |
| M8 | `resolviendo` → `abortado` | `merger` `escalate` |
| M9 | `resolviendo` → `corrigiendo` | `merger` `out_of_scope`: `implementer` en modo merge |
| M10 | `corrigiendo` → `verificando` | `implementer` `done` |
| M11 | `corrigiendo` → `detenido` | `implementer` `blocked` |
| M12 | `verificando` → `revisando` | `./init.sh` verde: `reviewer` en modo merge |
| M13 | `verificando` → `resolviendo` / `corrigiendo` | `./init.sh` rojo por primera vez |
| M14 | `verificando` → `detenido` | `./init.sh` rojo dos veces seguidas |
| M15 | `revisando` → `resolviendo` / `corrigiendo` | `CHANGES_REQUESTED` en la ronda 1 o 2 |
| M16 | `revisando` → `detenido` / `abortado` | `CHANGES_REQUESTED` en la ronda 3 o `NEEDS_HUMAN` (detenido) / `ESCALATE` (abortado) |
| M17 | `revisando` → `commit` | `APPROVED`: el leader crea el commit del merge |

- `detenido`: merge en curso sin commit; el leader consulta al humano.
- `abortado`: `git merge --abort` y entrada en la Bitácora.

## Puntos de control

| Momento | Qué se comprueba | Quién lo impone | Si falla |
|---------|------------------|-----------------|----------|
| Lanzar un agente | Worktree limpio (salvo explorers con cambios solo de explorers, o merge en curso) | Hook de protocolo, `PreToolUse` `Agent` | Bloqueo (código 2); el leader commitea y reintenta |
| Lanzar un implementer | Menos de 3 vueltas `CHANGES_REQUESTED` en la serie de cada feature `in_progress` | Hook de protocolo, `PreToolUse` `Agent` | Bloqueo; el leader pasa la feature a `blocked` (si aún no lo hizo) y consulta al humano |
| Terminar un subagente | Solo quedan cambios de su lista de escritura | Hook de protocolo, `SubagentStop` | El subagente sigue y limpia o anota; a la segunda, aviso al humano |
| Terminar el turno del leader | Worktree limpio en una rama de feature, sin merge | Hook de protocolo, `Stop` | El leader sigue y commitea; a la segunda, aviso al humano |
| Promoción del draft | `node scripts/draft_flow.mjs check <name>` sale con 0 y `./init.sh` en verde | Instrucción del leader y el reviewer | No se commitean los destinos y se consulta al humano |
| Commit | Rutas protegidas con exactamente una feature `in_progress`/`done`; merge revisado | Pre-commit (`harness_gate.mjs --staged`) | Commit rechazado |
| Commit tras un agente | Formato del mensaje, solo rutas del agente | Instrucción (`leader.md`) | El reviewer lo detecta en el historial |
| Intervención del humano | Registrada en la Sesión actual antes de actuar | Instrucción (`leader.md`) | — |
| Vuelta | Nota `vuelta <k>/3` y `**Vuelta:**` en el informe del reviewer | Instrucción + hook (límite) | Ver «Lanzar un implementer» |
| Vuelta 3 con `CHANGES_REQUESTED` | La feature pasa a `blocked` y el leader no relanza | Instrucción (`leader.md`); respaldo: hook al lanzar el implementer | Ver «Lanzar un implementer» |
| Reanudar una feature agotada | Intervención del humano registrada y trailer de reinicio en el mismo commit que pone `in_progress` | Instrucción (`leader.md`); respaldo: hook (sin trailer, bloquea) | Bloqueo al lanzar el implementer |
| Commit con rutas protegidas y la feature en `blocked` | La feature debe estar en `in_progress`/`done` | Pre-commit (`harness_gate.mjs --staged`) | Commit rechazado |
| Push y PR | Confirmación del humano | `permissions.ask` + instrucción | Claude Code pide confirmación |
| PR | Feature `done` con `process_reviewer.md` `APPROVED`; merges revisados | CI (`--range`) | CI roja |

## Informes y respuestas

Los agentes se comunican **solo por sus informes**.

| Agente | Modo | Informe | Línea de resultado | Valores |
|--------|------|---------|--------------------|---------|
| `spec_author` | — | `specs/<name>/process_spec_author.md` (siempre) | `**Resultado:**` | `spec_ready`, `blocked` |
| `implementer` | normal | `specs/<name>/process_implementer.md` | `**Resultado:**` | `done`, `blocked`, `human_action` |
| `implementer` | merge | `specs/<name>/process_implementer_merge.md` | `**Resultado:**` | `done`, `blocked` |
| `reviewer` | normal | `specs/<name>/process_reviewer.md` | `**Veredicto:**` (+ `**Vuelta:** <k>/3`) | `APPROVED`, `CHANGES_REQUESTED` |
| `reviewer` | merge | `specs/<name>/process_reviewer_merge.md` | `**Veredicto:**` | `APPROVED`, `CHANGES_REQUESTED`, `ESCALATE`, `NEEDS_HUMAN` |
| `merger` | merge | `specs/<name>/process_merger.md` | `**Resultado:**` | `resolved`, `escalate`, `out_of_scope` |
| explorer | — | `specs/<name>/process_explorer_<tema>.md` o, sin feature, `progress/explore/<tema>.md` | `**Resultado:**` | `done` |

- La línea de resultado va justo después del título y lleva un solo valor.
- La respuesta por consola de un subagente es **exactamente una línea con la ruta
  de su informe**, relativa a la raíz. Sin estado y sin contenido.
- El leader toma el resultado solo del informe y decide por su línea de resultado.
  Si la respuesta no es la ruta de un informe existente o falta una línea de
  resultado válida, no sigue: lo anota en la Sesión actual y consulta al humano.

## Commits

Solo el leader commitea.

### Cuándo

| Situación | Commit del leader | `Agente:` |
|-----------|-------------------|-----------|
| Termina un subagente (sin merge en curso) | Cambios del agente + nota de fin de agente | el agente |
| Cambios propios (notas, `status`, decisiones) antes de lanzar un agente o de terminar el turno | Sus rutas | `leader` |
| Aprobación del spec (T5) | `status` `in_progress` + intervención + trailer de reinicio | `leader` |
| Límite de 3 vueltas (T11), tras el commit del reviewer | `status` `blocked` + nota «límite de 3 vueltas» | `leader` |
| Reanudar una feature `blocked` (T12, T16) | `status` decidido + intervención; trailer de reinicio solo si el humano autoriza otra serie | `leader` |
| Pedido de cambios al spec con la feature en `in_progress` (T18) | `status` `spec_ready` + intervención, sin trailer | `leader` |
| Comenzar el desarrollo de una feature `pending` | `specs/<name>/` en su rama, antes del `spec_author` | `leader` |
| El humano ejecutó un script de acción humana con `--apply` | Efectos del script + `history.md` | `humano` |
| El humano promovió el draft | Destinos promovidos + `history.md` | `humano` |
| Cambios de un agente interrumpido que el humano decide conservar | Esos cambios + nota | `<agente> (interrumpido)` |
| Explorers en paralelo | Uno por explorer que termina, con su informe | el explorer |
| **Merge en curso** | **Ninguno por agente**: el único commit es el del merge, tras `**Veredicto:** APPROVED` | — |

La nota de fin de agente va en «Sesión actual» > «Notas»: la de la vuelta para el
reviewer; para los demás,
`- <AAAA-MM-DD> — leader: terminó <agente> — <ruta del informe>`; ninguna si el
agente cerró la sesión.

### Qué entra en el índice

Rutas explícitas (`git add -- <rutas>`, nunca `git add -A` ni `git add .`): los
cambios del worktree que están en la lista de escritura del agente que terminó y
las rutas del propio leader. Si hay cambios fuera de ambas, no se commitean: se
anotan en la Sesión actual y se consulta al humano.

### Formato del mensaje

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
| `implementer` | `feat` | `Agente`, `Informe`, `Vuelta` (la ejecución de cierre no lleva `Vuelta`) |
| `reviewer` | `review` | `Agente`, `Informe`, `Vuelta` |
| explorer | `explore` | `Agente`, `Informe` |
| `leader` | `chore` | `Agente` (+ trailer de reinicio al aprobar el spec o autorizar otra serie) |
| `humano` | `chore` | `Agente` |

El commit que deja la feature en `done` incluye `Closes #<issue>` si la feature
tiene `issue`.

## Worktree limpio

**Cambios del worktree:** lo que lista
`git status --porcelain=v1 -z --untracked-files=all --no-renames` (modificadas,
añadidas, borradas y sin trackear; los ignorados por git no cuentan), excepto
`.claude/settings.local.json`. **Limpio:** sin cambios.

Lo impone el hook `.claude/hooks/protocol.mjs` (`docs/enforcement.md`):

| Evento | Exige | Excepciones |
|--------|-------|-------------|
| Lanzar un agente (`PreToolUse` `Agent`/`Task`) | Worktree limpio | Merge en curso; un explorer cuando todos los cambios son de explorers |
| Terminar un subagente (`SubagentStop`) | Solo quedan cambios de su lista de escritura | Merge en curso |
| Terminar el turno del leader (`Stop`) | Worktree limpio | Merge en curso; ramas que no son de feature |

Al terminar un subagente el worktree contiene sus cambios: el leader los commitea
y, antes de lanzar otro agente, el worktree vuelve a estar limpio. El leader lanza
`spec_author`, `implementer`, `reviewer` y `merger` de uno en uno y en primer
plano; solo los explorers van en paralelo.

## Vueltas implementer ↔ reviewer

- **Vuelta:** una ejecución del `implementer` en modo normal seguida del veredicto
  del `reviewer` en modo normal sobre la misma feature.
- **Máximo 3 vueltas por serie.**
- **Serie:** las vueltas desde el commit más reciente con el **trailer de reinicio**
  de la feature, una línea exacta `Harness-Vueltas: reinicio <name>` en el mensaje
  (o desde el principio, si no lo hay). Solo lo llevan el commit que registra la
  aprobación del spec (T5) y el que registra la autorización de otra serie (T12).
- **No abren una vuelta nueva:** relanzar al implementer para continuar tras
  `human_action`, desde `promoviendo` (T21) o tras un `blocked` reanudado sin
  trailer, la ejecución de cierre tras `APPROVED` y cualquier ejecución en modo
  merge (sus rondas, como máximo 3, se cuentan aparte).
- **Registro:** `vuelta <k>/3` en los prompts del implementer y del reviewer;
  `**Vuelta:** <k>/3` en `process_reviewer.md`; nota
  `- <AAAA-MM-DD> — leader: vuelta <k>/3 — <veredicto> — specs/<name>/process_reviewer.md`
  en la Sesión actual; línea `Vuelta: <k>/3` en los commits.

### Límite

Con `CHANGES_REQUESTED` en la vuelta 1 o 2, el leader lanza al implementer en la
vuelta siguiente. Con `CHANGES_REQUESTED` en la vuelta 3, en este orden:

1. No relanza al implementer.
2. Commitea los cambios del reviewer con la nota de la vuelta 3.
3. Pone `"status": "blocked"` y añade la nota
   `- <AAAA-MM-DD> — leader: límite de 3 vueltas — blocked — specs/<name>/process_reviewer.md`.
4. Commitea esos dos cambios (`Agente: leader`).
5. Consulta al humano, que puede:
   - **Autorizar otra serie** (T12): intervención, `in_progress` y trailer de
     reinicio en un único commit; después, implementer con `vuelta 1/3`.
   - **Pedir cambios al spec:** `spec_ready` y `spec_author`; la nueva aprobación
     lleva el trailer y abre una serie nueva.
   - **Dejarla en `blocked`.**

### Reanudar y selección

Una feature `blocked` no se toma al pedir «la siguiente feature pendiente»; solo
se reanuda cuando el humano lo decide nombrándola. Según su decisión pasa a
`in_progress` (con trailer si autoriza otra serie; sin él la serie continúa y, si
estaba agotada, el hook bloquea al implementer), a `spec_ready` o a `pending`.

El hook bloquea el lanzamiento del implementer cuando una feature `in_progress`
acumula 3 vueltas `CHANGES_REQUESTED` en la serie y la última sigue así.

## Intervenciones del humano

Una intervención es una decisión, un pedido de cambio, una aprobación, un rechazo
o una aclaración del humano sobre la feature.

- El leader la registra **antes** de actuar o de transmitirla a un subagente, en la
  subsección `### Intervenciones del humano` de la «Sesión actual» de
  `specs/<name>/history.md`:

  ```markdown
  - <AAAA-MM-DD> — <tipo> — agente: <agente> — <resumen>
  ```

  `<tipo>` es `decisión`, `pedido de cambio`, `aprobación`, `rechazo` o
  `aclaración`; `<agente>` es el agente que la recibe.
- **Sin sesión abierta** (el campo `Agente` es `_—_`): el leader abre la sesión
  (`Agente`, `Inicio`) y la registra ahí, nunca directamente en la Bitácora.
- **Al cerrar la sesión**, la entrada de la Bitácora incluye
  `- **Intervenciones del humano:**` con cada línea copiada literalmente como
  sub-viñeta (o `ninguna`), y la «Sesión actual» vuelve a la plantilla.
- **Quién cierra:** el implementer al pasar la feature a `done`. El leader cuando
  el humano da por terminada la sesión, cuando la feature está en `blocked` y el
  humano decide no reanudarla en esta sesión, y al terminar el flujo de push y PR
  de una feature `done`. Mientras espera la decisión del humano sobre una feature
  `blocked`, la sesión sigue abierta.
