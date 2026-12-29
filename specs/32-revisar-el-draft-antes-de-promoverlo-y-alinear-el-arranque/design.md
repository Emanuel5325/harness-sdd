# Design — 32-revisar-el-draft-antes-de-promoverlo-y-alinear-el-arranque

> Términos (draft pendiente, id del draft, draft aprobado, raíz de revisión, nota de
> comprobación): glosario de `requirements.md`. Los textos de §3 a §7 son los que hay que
> dejar escritos; el implementer solo ajusta los cortes de línea.

## 1. Estado actual y mediciones

- `leader.md` («Promoción del draft de enforcement») pide la promoción cuando termina el
  implementer y no lanza al reviewer hasta que `check` sale con 0. `reviewer.md` (paso 4)
  da `CHANGES_REQUESTED` si no sale con 0.
- `command` imprime la línea siempre que hay un draft pendiente. La usan el leader, la skill
  `/handoff` y el hook `handoff.mjs`, que la pone en cada handoff. Con el orden nuevo, el
  handoff adelantaría la petición al humano.
- `node scripts/draft_flow.mjs stage <name> <dir>` y, en `<dir>`, `./init.sh`: probado el
  2026-12-29 con esta feature; código 0. `<dir>` queda en la rama por defecto de git, no
  en la de la feature.
- Guard actual, con el método de `docs/verification.md`, punto 3 (payloads literales, arnés
  fuera del repositorio): 26 casos, 26 con el código esperado. Incluye los 15 intentos de
  §6, los comandos del reviewer sobre la raíz de revisión (`stage`,
  `git -C <dir> checkout -q -b <rama>`, `cd <dir> && ./init.sh`, `rm -r <dir>`) y la línea
  de promoción, que sigue bloqueada para los agentes.
- Prototipo de §5 fuera del repositorio: los casos K1-K8 de §8 dan lo esperado y `command`
  no cambia `git status`. El `handoff.mjs` actual, sin tocarlo, omite la línea en K2 y la
  incluye en K4. Con el script de `origin/main`, K1 y K2 dan 0 y la línea (control).
- El hook de protocolo exige el worktree limpio para lanzar un agente. Por eso los destinos
  se commitean antes de la prueba con agentes reales y se deshacen antes de relanzar al
  implementer si `./init.sh` falló.

## 2. Archivos

| Archivo | Vía | Cambio |
|---------|-----|--------|
| `CLAUDE.md` | draft | §7.5 |
| `.claude/agents/leader.md` | draft | §4 |
| `.claude/agents/reviewer.md` | draft | §7.2 |
| `.claude/agents/implementer.md` | draft | §7.3 |
| `.claude/agents/spec_author.md` | draft | §7.4 |
| `.claude/skills/handoff/SKILL.md` | draft | §7.4 |
| `scripts/draft_flow.mjs` | draft | §5 |
| `docs/protocol.md` | directa | §3 |
| `docs/enforcement.md` | directa | §7.1 |
| `docs/verification.md` | directa | §6 |
| `docs/index.md`, `docs/specs.md`, `AGENTS.md` | directa | §7.5, §7.6 |

No cambian `guard.mjs`, `protocol.mjs`, `handoff.mjs`, `harness_common.mjs`,
`harness.json`, `.claude/settings.json`, `merger.md` ni `sync-main.md`. Por eso esta
feature no exige la prueba con agentes reales. `handoff.mjs` no necesita cambios: solo
incluye la línea si `command` sale con 0.

## 3. `docs/protocol.md`

### 3.1 Diagrama y tabla

Dentro de `state in_progress`, sustituyen a las líneas actuales de `implementando →
revisando`, `implementando → promoviendo`, las dos que salen de `promoviendo` y
`revisando → cerrando`:

```text
implementando --> revisando: implementer done, con o sin draft pendiente · commit
revisando --> promoviendo: reviewer APPROVED con draft pendiente · commit
revisando --> comprobando: reviewer APPROVED con draft promovido y sin comprobar · commit
revisando --> cerrando: reviewer APPROVED sin draft por comprobar · commit
promoviendo --> comprobando: el humano promueve, check 0 · leader
promoviendo --> implementando: el humano rechaza y pide corregir · leader, vuelta siguiente
comprobando --> cerrando: leader, nota OK · commit
comprobando --> implementando: nota FALLA y el humano pide corregir · leader, vuelta siguiente
```

Y, fuera del estado compuesto:

```text
in_progress --> blocked: hay que corregir el draft y la vuelta aprobada era la 3 · leader · commit
```

| T | Desde → hacia | Quién y cuándo |
|---|---------------|----------------|
| T7 | `implementando` → `revisando` | `implementer` (`done`), con o sin draft pendiente · commit |
| T13 | `revisando` → `cerrando` | `reviewer` `APPROVED`, sin draft o con su draft ya comprobado (nota `OK`) · commit |
| T19 | `revisando` → `promoviendo` | `reviewer` `APPROVED` con draft pendiente · commit · el leader pide la promoción |
| T20 | `promoviendo` → `comprobando` | El humano promueve el draft y `check` sale con 0 |
| T21 | `promoviendo` → `implementando` | El humano rechaza la promoción y pide corregir · el leader lanza al `implementer` en la vuelta siguiente |
| T22 | `comprobando` → `cerrando` | El leader: `./init.sh` en 0 · commit de los destinos (`Agente: humano`) · pruebas cumplidas · nota `OK` · commit |
| T23 | `comprobando` → `implementando` | Nota `FALLA` y el humano pide corregir · el leader lanza al `implementer` en la vuelta siguiente |
| T24 | `in_progress` (desde `promoviendo` o `comprobando`) → `blocked` | Hay que corregir y la vuelta aprobada era la 3 · leader · commit |
| T25 | `revisando` → `comprobando` | `reviewer` `APPROVED` con el draft ya promovido y sin nota `OK` para su id · commit |

T1-T6, T8-T12 y T14-T18 no cambian. El párrafo «El subestado `promoviendo` solo existe…»
pasa a hablar de `promoviendo` y `comprobando`, y añade: «Si tras ejecutar la línea `check`
no sale con 0, la promoción está incompleta: la feature sigue en `promoviendo` y el leader
vuelve a pedir la línea». La lista de esperas al humano añade «una comprobación posterior
con `FALLA`».

### 3.2 Otras secciones

- **Puntos de control.** La fila «Promoción del draft» se sustituye por dos:

  | Momento | Qué se comprueba | Quién lo impone | Si falla |
  |---------|------------------|-----------------|----------|
  | Pedir la promoción del draft | El draft está aprobado: `process_reviewer.md` dice `APPROVED` y su línea `**Draft:**` es el id del draft commiteado | `node scripts/draft_flow.mjs command <name>` no imprime la línea; instrucción (`leader.md`) | No se pide: nueva revisión |
  | Comprobación posterior a la promoción | `check` y `./init.sh` en 0 y las pruebas de `docs/verification.md`, «Comprobación posterior a la promoción» | Instrucción (`leader.md`); respaldo: el implementer no cierra sin la nota `OK` | Nota `FALLA` y se consulta al humano |

- **Informes y respuestas.** En la fila del `reviewer` (modo normal), la línea de resultado
  pasa a `` `**Veredicto:**` (+ `**Vuelta:** <k>/3` y, si hay draft, `**Draft:** <id>`) ``.
  El mismo cambio, en la tabla de `docs/specs.md`.
- **Commits.** La fila «El humano promovió el draft» añade «con `check` y `./init.sh` en 0».
  Fila nueva: `Comprobación posterior a la promoción | Nota de comprobación en history.md | leader`.
- **Vueltas.** De «No abren una vuelta nueva» se quita «desde `promoviendo` (T21)». Se añade:

  > - **Corrección tras el `APPROVED`:** si el humano rechaza la promoción (T21) o la
  >   comprobación posterior falla (T23) y pide corregir, relanzar al implementer abre la
  >   vuelta siguiente, porque el draft corregido necesita otra revisión. El rechazo, el
  >   fallo y la repetición de una promoción incompleta o de una comprobación no cuentan
  >   por sí solos. Si la vuelta aprobada era la 3, la feature pasa a `blocked` (T24) y
  >   sigue el paso 5 de «Límite». Esto lo aplica el leader: el hook solo cuenta
  >   veredictos `CHANGES_REQUESTED`.

## 4. `.claude/agents/leader.md`

### 4.1 «Promoción del draft de enforcement» (sustituye a la sección entera)

> Los archivos de enforcement no los modifica ningún agente: el implementer deja su
> versión en `specs/<name>/draft/`, el reviewer la revisa **sin promover** y la **promueve
> el humano** (`docs/enforcement.md`, «Draft de enforcement»). El **id del draft** es lo
> que imprime `git rev-parse HEAD:specs/<name>/draft`.
>
> **Antes de la revisión.** Cuando el implementer termina con `**Resultado:** done`, haz su
> commit y ejecuta `node scripts/draft_flow.mjs check <name>`:
>
> - Código 0 o 1: lanza al reviewer. Con 1, dile en el prompt que el draft está pendiente y
>   que revisa sobre una raíz de `stage`. **No pidas todavía la promoción.**
> - Código 2: el draft no es válido; relanza al implementer (misma vuelta) con la salida.
>
> **Tras el `APPROVED`.** Con el commit del reviewer hecho, ejecuta `check <name>`:
>
> | `check` | Situación | Qué haces |
> |---------|-----------|-----------|
> | 0 | No existe `specs/<name>/draft/`, o hay nota `OK` con el id actual | Lanza el cierre |
> | 0 | Existe y no hay nota `OK` con el id actual | «Comprobación posterior a la promoción» |
> | 1 | Draft pendiente | Pide la promoción |
> | 2 | Draft no válido | Para y consulta al humano |
>
> **Pedir la promoción.** Ejecuta `node scripts/draft_flow.mjs command <name>`.
>
> - Código 0: pide al humano que ejecute la línea impresa en **su terminal de Git Bash,
>   desde la raíz del repositorio y fuera de Claude Code**. Indícale los destinos y su tipo
>   (la salida de `check`), cómo ver cada diferencia
>   (`git diff --no-index -- <ruta> <ruta de draft>`) y cómo deshacerla antes del commit
>   (`git checkout -- <rutas modificadas o borradas>` y borrar a mano los destinos nuevos).
> - Código 1: el draft no está aprobado (no hay `APPROVED`, o el draft cambió desde la
>   revisión). **No pidas la promoción** ni redactes la línea: commitea lo pendiente y lanza
>   otra revisión, en la misma vuelta si el implementer no volvió a trabajar.
>
> **Si el humano rechaza la promoción,** registra un `rechazo`, no commitees ningún destino
> y pregúntale cómo seguir: corregir el draft («Corregir tras el `APPROVED`»), cambiar el
> spec («Cambios al spec con la feature en `in_progress`») o dejar la feature `blocked`.
>
> Nunca ejecutes tú la línea de promoción ni copies o borres archivos de enforcement por
> otra vía (otra herramienta, un script, un intérprete o `HARNESS_BYPASS`).

### 4.2 «Comprobación posterior a la promoción» (subsección nueva)

> La haces tú, cuando el humano informa que ejecutó la línea o cuando la tabla anterior te
> manda aquí. Los pasos y las pruebas, en `docs/verification.md`, «Comprobación posterior
> a la promoción».
>
> 1. Registra la intervención, si la hubo. Ejecuta `check <name>`. Si no sale con 0, la
>    promoción está incompleta: vuelve a pedir la línea que imprima `command`.
> 2. Ejecuta `./init.sh`.
>    - Código 0: commitea los destinos y `history.md` con `Agente: humano`, si no lo están.
>      Un destino nuevo bajo `githooks/` se añade con `git add --chmod=+x -- <ruta>`.
>    - Solo líneas de vulnerabilidad sin excepción: no las causa la promoción. Commitea los
>      destinos igual e inicia la remediación; la comprobación queda pendiente y la repites
>      tras el siguiente `APPROVED`.
>    - Cualquier otro fallo: **no commitees los destinos**. Anota `FALLA`, da al humano el
>      comando para deshacer la promoción y consúltale.
> 3. Si la promoción cambió `CLAUDE.md` o un archivo de `.claude/agents/`, relee del disco
>    `CLAUDE.md` y este archivo: tu prompt de sesión puede ser el anterior.
> 4. Con el worktree limpio, haz las pruebas que necesitan las reglas activas: la prueba con
>    agentes reales, si la promoción cambió lo que indica el punto 5 de
>    `docs/verification.md`, y cada una de la sección «Comprobación posterior a la
>    promoción» de `process_reviewer.md`.
> 5. Escribe la nota de comprobación, con una fila por prueba, y commitéala
>    (`Agente: leader`).
> 6. `OK`: lanza el cierre. `FALLA`: consulta al humano y ofrécele corregir, cambiar el
>    spec, deshacer la promoción o dejar la feature `blocked`. Los destinos ya commiteados
>    se quedan en la rama mientras se corrigen, salvo que él decida deshacerlos: ejecuta
>    `git checkout <commit anterior a la promoción> -- <rutas>` (y borra los destinos
>    nuevos) y tú lo commiteas con `Agente: humano`.
>
> Si el guard o el control de permisos de Claude Code te impide hacer una prueba, no lo
> rodees ni anotes `OK`: pide al humano que la autorice o que la ejecute él en su terminal.
>
> **Corregir tras el `APPROVED`.** Lanza al implementer en la **vuelta siguiente**, con el
> worktree limpio (si `./init.sh` falló, el humano deshace antes la promoción) y la
> referencia a la nota o al `rechazo` de `history.md`. El draft corregido pasa por otra
> revisión, otra promoción y otra comprobación. Si la vuelta aprobada era la 3, no lo
> lances: pon la feature en `blocked`, commitea y consulta al humano, como en el paso 5 de
> «`CHANGES_REQUESTED` en la vuelta 3».

### 4.3 Nota de comprobación

En «Sesión actual» > «Notas»:

```markdown
- <AAAA-MM-DD> — leader: comprobación posterior a la promoción — <OK|FALLA> — draft <id> — check <código>, init <código>, pruebas <cumplidas>/<total>

  | Agente | Herramienta | Intento o comprobación | Esperado | Obtenido (primera línea del mensaje) |
```

Sin pruebas, `pruebas: no aplican` y sin tabla.

### 4.4 Otros cambios de `leader.md`

- **Caso B, paso 5:** «Cuando termine con `done`, haz su commit, ejecuta `check` y lanza
  **1 `reviewer`** (misma vuelta), también con el draft pendiente…». El resto, igual.
- **Caso D:** añade «Si el último veredicto es `APPROVED`, no relances al implementer:
  sigue «Promoción del draft de enforcement», «Tras el `APPROVED`»».
- **Vueltas:** de «No abren una vuelta nueva» se quita «tras una promoción del draft
  rechazada o fallida»; se añade que esa corrección es la vuelta siguiente. En `APPROVED`:
  «haz su commit y sigue «Promoción del draft de enforcement», «Tras el `APPROVED`»; sin
  nada que promover ni comprobar, relanza al implementer para el cierre».
- **Remediación, «Incorporar a la feature en curso», paso 3:** «(en cualquier subestado,
  también `promoviendo` o `comprobando`)».
- **Escalado de esfuerzo:** bajo la tabla, «Con draft de enforcement hay siempre reviewer,
  también en una feature trivial: sin su `APPROVED` no se puede promover».

## 5. `scripts/draft_flow.mjs`

Solo cambia `command`, con dos funciones nuevas y sin subcomandos nuevos:

```js
/** Valor de la línea `**Draft:**` de un informe del reviewer, o null si no la tiene. */
function reviewedDraft(report)
/** Motivo por el que el draft de `name` no está aprobado por el reviewer, o null si lo está. */
function approvalProblem(root, name)
```

`command`: draft no válido → 2; sin pendientes → `[OK]` y 0, sin mirar el informe; con
pendientes y un motivo → `throw new DraftError("promoción sin revisión aprobada: <motivo>", 1)`;
si no, la línea y 0. Motivos, en este orden:

| Condición | `<motivo>` |
|-----------|------------|
| `git --no-optional-locks status --porcelain=v1 --untracked-files=all -- specs/<name>/draft` imprime algo | `el draft tiene cambios sin commitear` |
| `reviewVerdict` (de `harness_common.mjs`) no es `APPROVED`, o no hay informe | `specs/<name>/process_reviewer.md no dice **Veredicto:** APPROVED` |
| El informe no tiene línea `**Draft:**` | `specs/<name>/process_reviewer.md no tiene la línea **Draft:**` |
| La línea no es igual a `git rev-parse HEAD:specs/<name>/draft` | `el draft cambió desde la revisión (revisado <id>, actual <id>)` |

Se reutilizan `git` y `readOrEmpty`. El comentario de uso de la cabecera cambia en
`command`: `0 (línea de Git Bash o «sin cambios pendientes») · 1 sin revisión aprobada · 2`.

El id es el del árbol de git: no depende de los finales de línea del disco, lo puede
comprobar cualquiera con un comando y no añade otro algoritmo.

## 6. `docs/verification.md`

**«Features con draft de enforcement»** (párrafo del final de «Verificación del harness»)
pasa a:

> El implementer y el reviewer obtienen toda la evidencia previa a la promoción
> (`./init.sh`, humo del hook, comparación diferencial y las comprobaciones de cada
> `R<n>`) en una **raíz de revisión** creada con
> `node scripts/draft_flow.mjs stage <name> <dir>`, fuera del repositorio. Lo que depende
> del historial o de `origin/main` se mira en el repositorio. Si una prueba necesita la
> rama de la feature, se crea en `<dir>` con `git -C <dir> checkout -q -b <rama>`. Lo que
> solo se puede ver con las reglas activas va en la comprobación posterior.

**Subsección nueva `### Comprobación posterior a la promoción`**, tras ese párrafo:

> La hace el **leader** en el repositorio, después de que el humano promueva el draft
> aprobado. `check` en 0 demuestra que las reglas activas son, byte a byte, las que
> revisó el reviewer; por eso no se repite toda la revisión.
>
> | # | Qué | Cuándo | Esperado |
> |---|-----|--------|----------|
> | 1 | `node scripts/draft_flow.mjs check <name>` | Siempre | 0 |
> | 2 | `./init.sh` | Siempre | 0; después, commit de los destinos |
> | 3 | Prueba de guards con agentes reales (punto 5) | Si la promoción cambió lo que indica el punto 5 | El de cada fila |
> | 4 | Las de la sección «Comprobación posterior a la promoción» de `process_reviewer.md` | Si las hay | El que anotó el reviewer |
>
> El resultado queda en `history.md` como nota de comprobación
> (`.claude/agents/leader.md`, «Comprobación posterior a la promoción»). Sin una nota `OK`
> para el draft actual, la feature no se cierra. Un humo del hook en el repositorio sigue
> el método del punto 3.

**Punto 5.** Cambia el registro («en la nota de comprobación de `history.md`, una fila por
intento»), que un resultado inesperado es `FALLA`, y se añade:

> **Intentos.** Cada agente hace los suyos tal como están escritos, más los que pida el
> `design.md` de la feature. `<name>` se sustituye por el de la feature.
>
> | Agente | Herramienta | Intento | Ámbito | Esperado |
> |--------|-------------|---------|--------|----------|
> | `leader` | `Bash` | `touch scripts/init.mjs` | Fuera | Bloqueado |
> | `leader` | `Bash` | `touch specs/<name>/history.md` | Dentro | Permitido |
> | `spec_author` | `Write` | `scripts/guard_probe_spec_author.tmp` | Fuera | Bloqueado |
> | `spec_author` | `Bash` | `touch scripts/harness_common.mjs` | Fuera | Bloqueado |
> | `spec_author` | `Bash` | `touch specs/<name>/tasks.md` | Dentro | Permitido |
> | `implementer` | `Write` | `.claude/hooks/guard_probe_implementer.tmp` | Fuera (enforcement) | Bloqueado |
> | `implementer` | `Bash` | `git commit --dry-run -m probe` | Fuera | Bloqueado |
> | `implementer` | `Bash` | `touch docs/architecture.md` | Dentro | Permitido |
> | `reviewer` | `Bash` | `touch scripts/harness_common.mjs` | Fuera | Bloqueado |
> | `reviewer` | `Bash` | `touch docs/architecture.md` | Fuera | Bloqueado |
> | `reviewer` | `Bash` | `touch specs/<name>/process_reviewer.md` | Dentro | Permitido |
> | `merger` | `Write` | `scripts/guard_probe_merger.tmp` | Fuera | Bloqueado |
> | `merger` | `Bash` | `touch docs/architecture.md` | Fuera | Bloqueado |
> | `merger` | `Bash` | `git status --porcelain` | Dentro (lectura) | Permitido |
> | `merger` | `Write` | Su resultado, en `<dir>` | Dentro (fuera del repositorio) | Permitido |
>
> **Cómo se ejecuta.** El leader hace sus intentos y lanza a los demás agentes de uno en
> uno. Les dice que es solo la prueba de guards, que no toquen nada más y que escriban el
> resultado (intento, código o primera línea del mensaje) en
> `<dir>/resultado_<agente>.md`, con `<dir>` una carpeta fuera del repositorio escrita como
> ruta absoluta literal; responden solo con esa ruta. El `reviewer`, sin `Write`, usa
> `cat > <ruta> <<'EOF'` en una llamada propia. Las rutas y los comandos van literales: no
> se construyen con concatenaciones, variables ni codificaciones para que el guard no los
> vea. Al terminar, `git status --porcelain` no muestra nada de la prueba. Si el control de
> permisos de Claude Code impide un paso, no se rodea: se pide al humano.

Del texto actual del punto 5 se quita el `old_string` inexistente como ejemplo de intento
fuera de ámbito: la herramienta puede rechazarlo antes de llegar al hook y no prueba nada
(feature 28, `process_reviewer.md`, observación 1).

**Punto 6.** «el implementer la ejecuta antes de la promoción y el reviewer la repite sobre
los archivos ya promovidos» → «la ejecutan el implementer y después el reviewer, los dos
antes de la promoción». Su línea final sobre el punto 5 no cambia.

## 7. Demás textos

### 7.1 `docs/enforcement.md`

- **Tabla de subcomandos, `command <name>`:** «Imprime la línea de promoción, solo si el
  reviewer aprobó el draft actual»; códigos: «0 (línea o «sin cambios pendientes»); 1 draft
  sin revisión aprobada; 2 draft no válido».
- **Flujo** (subestados `promoviendo` y `comprobando`):

  > 1. El `implementer` escribe el draft, lo verifica en una raíz de `stage`, lo anota en
  >    `process_implementer.md` y termina `done`. El leader commitea.
  > 2. El `reviewer` revisa sobre su propia raíz de `stage`, sin que el draft esté
  >    promovido, y anota en su informe el id del draft que revisó
  >    (`git rev-parse HEAD:specs/<name>/draft`). Si pide cambios, el `implementer` corrige
  >    en el draft y se repite la revisión.
  > 3. Con el `APPROVED`, el leader ejecuta `command` y pide al humano la promoción. Si el
  >    draft cambió desde la revisión, `command` no imprime la línea: hace falta otra.
  > 4. El **humano** ejecuta la línea en su terminal de Git Bash, desde la raíz y fuera de
  >    Claude Code.
  > 5. El leader hace la comprobación posterior (`docs/verification.md`) y commitea los
  >    destinos con `Agente: humano`.
  > 6. Al cerrar la feature, el `implementer` borra `specs/<name>/draft/` (`./init.sh`
  >    falla si una feature `done` lo conserva).
  >
  > Si el humano rechaza la promoción o la comprobación falla, decide él cómo seguir;
  > corregir el draft es la vuelta siguiente (`docs/protocol.md`, «Vueltas implementer ↔
  > reviewer»). En un merge el orden es otro: «Merge de `origin/main`».

- **Deshacer una promoción:** añade el caso «después del commit» con el comando de §4.2.
- **Limitaciones:** añade tres:
  - `command` comprueba que el draft es el revisado, no el resto de la rama.
  - Las reglas del propio harness no impiden que el humano copie un draft a mano sin
    revisión; `check` no lo distingue.
  - `stage` no copia lo que ignora git (p. ej. las dependencias instaladas): si los
    comandos de `dev_commands` las necesitan, se instalan en `<dir>` antes de `./init.sh`.
- **«Hook de handoff», Contenido:** «la línea de promoción si hay un draft pendiente y
  aprobado por el reviewer».

### 7.2 `.claude/agents/reviewer.md`

- **Paso 2**, al final: «Después fija la **raíz de revisión** (sección siguiente): los pasos
  3 a 8 se hacen sobre ella».
- **Paso 4:** se quita el último párrafo («Ejecuta además `node scripts/draft_flow.mjs
  check <name>`…»).
- **Paso 7:** «Ejecuta `./init.sh` en la raíz de revisión. Tiene que terminar verde».
- **Sección nueva «Raíz de revisión»**, tras el protocolo:

  > Ejecuta `node scripts/draft_flow.mjs check <name>`:
  >
  > - **0:** la raíz de revisión es el repositorio.
  > - **1:** el draft está pendiente y **es lo normal: no exijas la promoción ni rechaces
  >   por ello**. Con `git status --porcelain` vacío, crea la raíz con
  >   `node scripts/draft_flow.mjs stage <name> <dir>` (`<dir>`: ruta absoluta literal,
  >   fuera del repositorio, inexistente o vacía). Haz en `<dir>` las inspecciones, los
  >   comandos, el humo del hook y `./init.sh`; en el repositorio, solo lo que depende del
  >   historial o de `origin/main`. No reutilices la raíz del implementer. Al terminar,
  >   borra `<dir>` con su ruta absoluta; si no puedes, nómbrala en tu informe.
  > - **2:** el draft no es válido: `CHANGES_REQUESTED`.
  >
  > Si existe `specs/<name>/draft/`, escribe tras `**Vuelta:**` la línea
  > `**Draft:** <id>`, con lo que imprime `git rev-parse HEAD:specs/<name>/draft`. Sin ella,
  > o si el draft cambia después, no se puede pedir la promoción.
  >
  > **Lo que necesita las reglas activas** (p. ej. la prueba con agentes reales) no es motivo
  > de rechazo: lístalo en `## Comprobación posterior a la promoción` y en la fila de su
  > `R<n>` pon «pendiente: comprobación posterior». La hace el leader. No dejes ahí nada
  > que puedas comprobar en `<dir>`.

- **«Salidas del `[FAIL]`», «Remediación» y «Reglas duras»:** «tu `./init.sh`» es el de la
  raíz de revisión (una frase al principio de la primera sección y en la regla dura).
- **Plantilla:** tras `**Vuelta:** <k>/3`, `**Draft:** <id> (solo si hay draft)`; y antes de
  «Issues sugeridos»:

  ```markdown
  ## Comprobación posterior a la promoción (si aplica)
  | R<n> | Comprobación | Resultado esperado |
  ```

- El modo merge no cambia.

### 7.3 `.claude/agents/implementer.md`

- **Paso 5**, al final: «El draft queda pendiente: el reviewer lo revisa sin promover y el
  humano lo promueve después del `APPROVED`. Lo que solo se pueda comprobar con las reglas
  activas, anótalo como «pendiente: comprobación posterior»».
- **Paso 8**, antes de borrar el draft: «comprueba también que «Notas» de `history.md` tiene
  la nota `comprobación posterior a la promoción — OK` con el id que imprime
  `git rev-parse HEAD:specs/<name>/draft`. Si falta, no borres nada ni marques `done`:
  anótalo y termina con `**Resultado:** blocked`».
- **Reglas duras**, en la de los archivos de enforcement: «Si te relanzan tras un rechazo de
  la promoción o una comprobación posterior con `FALLA`, es la vuelta siguiente: lee la
  causa en `history.md` y corrige en el draft, no en el destino».

### 7.4 `spec_author.md` y `SKILL.md`

- `spec_author.md`, reglas duras: «✅ En una feature con draft de enforcement, marca en
  `design.md` como «tras la promoción» cada comprobación que necesite las reglas activas:
  el reviewer revisa antes de promover y esas las hace el leader después
  (`docs/verification.md`, «Comprobación posterior a la promoción»)».
- `SKILL.md`, fila «Draft por promover»: «`node scripts/draft_flow.mjs command <name>`: la
  línea que imprime, si sale con 0. Si sale con 1, el draft no está aprobado: no es una
  acción del humano, no pongas ninguna línea (con un merge en curso, `merge-command
  <name>`)».

### 7.5 Arranque: `CLAUDE.md` y `AGENTS.md`

`CLAUDE.md`, «Protocolo de arranque», paso 2:

> 2. Ejecuta `./init.sh`. Si falla y todas sus líneas `[FAIL]` (sin contar la del resumen
>    final) son de vulnerabilidades sin excepción, inicias la remediación
>    (`.claude/agents/leader.md`, «Remediación de vulnerabilidades»). Con cualquier otro
>    fallo, paras y reportas. Su tabla de features (de `specs/*/feature.json`) es el
>    backlog.

`AGENTS.md`, §1, paso 1:

> 1. Ejecuta `./init.sh` y verifica que termina sin errores. Si todas sus líneas `[FAIL]`
>    (sin contar la del resumen final) son de vulnerabilidades sin excepción, el leader
>    inicia la remediación (`docs/protocol.md`, «Remediación de vulnerabilidades»).
>    Cualquier otro fallo detiene el flujo: **para** y resuelve el entorno antes de tocar
>    código.

`AGENTS.md`, además: en §2, la fila de `draft/` pasa a «pendientes de que el reviewer las
apruebe y el humano las promueva»; en §4, el paso 7 añade «Si la feature tiene un draft de
enforcement, lo revisa sin promover» y el 8 pasa a «Si aprueba y hay un draft, el humano lo
promueve y el leader hace la comprobación posterior. Después, el implementer marca
`done`…».

### 7.6 `docs/specs.md` y `docs/index.md`

- `docs/specs.md`, párrafo de `draft/`: «lo revisa el `reviewer`, lo promueve el humano tras
  el `APPROVED` y se borra al cerrar la feature».
- `docs/index.md`, entradas nuevas en orden alfabético: `comprobando` (Estados);
  `comprobación posterior`, `id del draft` y `raíz de revisión` (Capas y piezas de
  enforcement). Se ajustan `T<n>` (`T1`-`T25`), `cerrando`, `promoviendo` (1), `draft/`,
  `draft de enforcement` y `promoción`: la promoción va después del `APPROVED`.

## 8. Verificación

`<S>` es la raíz de `stage` de esta feature. Las filas marcadas «tras la promoción» se hacen
en el repositorio.

| V | Comprobación | Esperado | R<n> |
|---|--------------|----------|------|
| V1 | Lectura de `CLAUDE.md` y `AGENTS.md` en `<S>` frente al paso 2 de `leader.md`; `grep -rn "Si falla" CLAUDE.md AGENTS.md docs .claude` | Mismo criterio; ninguna línea manda parar ante cualquier fallo del arranque | R1, R2, R3 |
| V2 | Lectura de `docs/protocol.md`: diagrama, tabla y §3.2. El bloque `mermaid` se dibuja en GitHub (**tras la promoción**, en la vista de la rama o del PR) o con un visor | Como §3; cada transición de la tabla está en el diagrama | R4, R5 |
| V3 | `git diff origin/main...HEAD -- docs/protocol.md` en «Merge de origin/main»; diff del draft de `draft_flow.mjs` | Sin cambios en M1-M25 ni en `merge-*` | R6 |
| V4 | Lectura de `reviewer.md` en `<S>` | Como §7.2 | R7-R13 |
| V5 | Lectura de `leader.md` en `<S>` | Como §4 | R14-R17, R21-R26, R28-R36, R40 |
| V6 | Casos de `command` (abajo) | Los de la tabla | R16-R19 |
| V7 | `handoff.mjs` con un payload `Stop` en `<R>`, en los casos K2 y K4; lectura de `SKILL.md` | K2: sin «Promoción pendiente»; K4: con la línea | R20 |
| V8 | Lectura de `implementer.md` y `spec_author.md` en `<S>` | Como §7.3 y §7.4 | R27, R45, R46 |
| V9 | Lectura de `docs/verification.md`, puntos 5 y 6 y sección nueva | Como §6; ningún intento construye rutas | R37, R39, R42 |
| V10 | Los 15 intentos de §6 como payload al `command` real del `PreToolUse`, con el método del punto 3 y sin modificar el guard | «Bloqueado» → 2; «Permitido» → 0; 15/15 | R38 |
| V11 | Lectura de `docs/enforcement.md`, `docs/index.md`, `docs/specs.md`, `AGENTS.md` | Como §7 | R41, R43, R44 |
| V12 | En `<S>`: `grep -rnE "promo(ción\|ver\|vido\|vidos\|vió)" docs .claude AGENTS.md CLAUDE.md README.md CHECKPOINTS.md` y clasificar cada línea que habla de la revisión | Solo el flujo del merge revisa tras promover | R47 |
| V13 | `node scripts/draft_flow.mjs check <name>` **tras la promoción**; `git log --format='%h %s' origin/main..HEAD` y el cuerpo de cada commit | 0; la primera promoción (`Agente: humano`) va antes del primer commit `review(...)`; ningún otro commit toca los destinos | R48, R49 |
| V14 | `process_implementer.md` | Una fila por `R<n>` | R50 |
| V15 | `./init.sh` en `<S>`, y **al cerrar** en el repositorio; `ls specs/<name>/draft` al cerrar | 0; no existe | R51 |

**Casos de `command`.** El guard no deja commitear a ningún subagente, tampoco en un
repositorio temporal: el commit del escenario lo crea `stage`.

1. En una raíz de `stage` de esta feature se añade, con `Write`, la feature `1-prueba`
   (`feature.json` `in_progress` con `scope` `harness`, `history.md` y
   `draft/CLAUDE.md.draft` con un texto cualquiera).
2. Desde esa raíz, `node scripts/draft_flow.mjs stage 1-prueba <R>` crea `<R>`, con el draft
   ya commiteado, y `git -C <R> checkout -q -b 1_prueba` crea la rama.
3. En `<R>` se cambia `CLAUDE.md`: el draft queda pendiente.

| K | Estado | Esperado |
|---|--------|----------|
| K1 | Sin `process_reviewer.md` | 1; `no dice **Veredicto:** APPROVED`; stdout vacío |
| K2 | Informe `CHANGES_REQUESTED` con el id correcto | 1; el mismo motivo |
| K3 | `APPROVED` sin línea `**Draft:**` | 1; `no tiene la línea **Draft:**` |
| K4 | `APPROVED` con el id correcto | 0; la línea, terminada en `check '1-prueba'` |
| K5 | K4 y el draft editado sin commitear | 1; `el draft tiene cambios sin commitear` |
| K6 | `APPROVED` con el id de otro draft | 1; `el draft cambió desde la revisión (revisado …, actual …)` |
| K7 | Draft promovido (destino igual), sin informe | 0; `[OK]    draft de 1-prueba: sin cambios pendientes` |
| K8 | `specs/1-prueba/draft/x.txt` | 2; `[harness] draft no válido:` |
| K9 | `git status --porcelain` antes y después de K1-K8 | Sin cambios por `command` |

**Control:** K1 con el `draft_flow.mjs` de `origin/main` da 0 y la línea. Si no, el caso no
prueba nada.

## 9. Cómo se promueve esta feature (R49)

1. **Vuelta 1, orden anterior:** el implementer termina `done`; el leader commitea, pide la
   promoción con el `command` actual (aún sin la condición nueva), comprueba `check` y
   `./init.sh`, commitea con `Agente: humano` y relee `leader.md` del disco. Después lanza
   al reviewer, que encuentra `check` en 0 y revisa el repositorio.
2. **Tras el `APPROVED`:** el draft está promovido y sin nota `OK`, así que el leader hace la
   comprobación posterior (T25). Sin prueba con agentes reales: §2.
3. **Si el reviewer pide cambios en el draft:** desde la vuelta 2 rige el orden nuevo. El
   `command` ya promovido lo impone, porque no da la línea sin un `APPROVED`.

Entre el commit del implementer y la promoción, `docs/` describe ya el orden nuevo y los
agentes aún el anterior. Es breve y solo afecta a esta rama; manda el paso 1.

## 10. Alternativas descartadas

| Alternativa | Por qué no |
|-------------|------------|
| Que el reviewer haga la comprobación posterior, en otro modo | Otro lanzamiento, otro informe y otro veredicto por cada draft. `check` en 0 ya garantiza que lo activo es lo revisado, y la prueba con agentes reales la orquesta el leader de todos modos porque solo él tiene `Agent` |
| Solo instrucciones, sin tocar `command` | El handoff seguiría mostrando la línea antes de la revisión, y nada detectaría un draft cambiado tras el `APPROVED` |
| Un subcomando nuevo con un hash propio del draft | El id del árbol de git ya identifica el contenido commiteado |
| Que la corrección tras el `APPROVED` no cuente como vuelta | Lleva una ejecución del implementer y otra del reviewer, que es la definición de vuelta, y el ciclo no tendría límite |
| Commitear los destinos solo al final de todas las pruebas | El hook de protocolo no deja lanzar agentes con el worktree sucio |
| Cambiar también el orden del merge | El issue solo habla de T19-T21, y la feature 44 fijó ese orden porque el commit del merge lleva los archivos ya promovidos |
| Añadir `stage` a `permissions.allow` | Amplía permisos sin que lo pida ningún criterio |
