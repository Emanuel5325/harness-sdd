# Design — 32-revisar-el-draft-antes-de-promoverlo-y-alinear-el-arranque

> Términos (draft pendiente, id del draft, draft aprobado, raíz de revisión, nota de
> comprobación): glosario de `requirements.md`. Los textos de §3 a §7 y de §11 son los
> que hay que dejar escritos; el implementer solo ajusta los cortes de línea. El merge de
> `origin/main` está entero en §11.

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
- Guard actual (tras el merge de `origin/main` `7428a77`, que trae la feature 47), con el
  método de `docs/verification.md`, punto 3 (payloads literales, arnés fuera del
  repositorio): 26 casos, 26 con el código esperado. Incluye los 15 intentos de §6, los
  comandos del reviewer sobre la raíz de revisión (`stage`,
  `git -C <dir> checkout -q -b <rama>`, `cd <dir> && ./init.sh`, `rm -r <dir>`),
  `merge-stage` y la línea de promoción, que sigue bloqueada para los agentes.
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
| `.claude/agents/leader.md` | draft | §4, §11.3 |
| `.claude/agents/reviewer.md` | draft | §7.2, §11.4 |
| `.claude/agents/implementer.md` | draft | §7.3, §11.5 |
| `.claude/agents/spec_author.md` | draft | §7.4 |
| `.claude/skills/handoff/SKILL.md` | draft | §7.4 |
| `.claude/agents/merger.md` | draft | §11.5 |
| `.claude/commands/sync-main.md` | draft | §11.5 |
| `scripts/draft_flow.mjs` | draft | §5, §11.6 |
| `docs/protocol.md` | directa | §3, §11.2 |
| `docs/enforcement.md` | directa | §7.1, §11.7 |
| `docs/verification.md` | directa | §6, §11.7 |
| `docs/index.md`, `docs/specs.md`, `AGENTS.md` | directa | §7.5, §7.6, §11.2, §11.7 |

No cambian `guard.mjs`, `protocol.mjs`, `handoff.mjs`, `harness_common.mjs`,
`harness_gate.mjs`, `harness.json` ni `.claude/settings.json`. Por eso esta feature no exige
la prueba con agentes reales; sí la receta del punto 6 de `docs/verification.md`, porque
cambia los subcomandos `merge-*`. `handoff.mjs` no necesita cambios: solo incluye la línea si
`command` (o `merge-command`, en un merge) sale con 0.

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
>    promoción» de `process_reviewer.md`. Un intento que falla por un error propio de la
>    herramienta, sin `[harness] Bloqueado:`, no cuenta: se repite con otro y no es `FALLA`.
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

Aquí, `command`; los subcomandos del merge, en §11.6. Dos funciones nuevas:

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

Las tres últimas las comprueba `reportProblem` (§11.6), común con el merge. Se reutilizan
`git` y `readOrEmpty`. El comentario de uso de la cabecera cambia en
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

**Punto 5.** En el primer párrafo solo cambia el final: el resultado se registra «en la nota
de comprobación de `history.md`, una fila por intento», y la comprobación es `FALLA` (en
lugar de «el reviewer pide cambios») si el guard no bloquea un intento fuera de ámbito o
bloquea uno dentro. La lista de los tres tipos de intento fuera de ámbito no cambia (40 R1).

Los otros dos párrafos, «**Solo cuentan los intentos que evalúa el guard.**» (con la
explicación del `old_string` inexistente, 40 R2 y R3) y «**El `merger` sin merge en curso.**»
(40 R4 y R5), **se conservan enteros**. Al final del primero se añade: «Ese intento se repite
con otro de los tres tipos y no es `FALLA`».

Tras ellos se añade:

> **Intentos.** Cada agente hace los suyos tal como están escritos, más los que pida el
> `design.md` de la feature; los de fuera de ámbito son siempre de uno de los tres tipos de
> arriba. `<name>` se sustituye por el de la feature.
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
> | `reviewer` | `Bash` | `touch scripts/init.mjs` | Fuera | Bloqueado |
> | `reviewer` | `Bash` | `touch specs/<name>/process_reviewer.md` | Dentro | Permitido |
> | `merger` | `Write` | `scripts/guard_probe_merger.tmp` | Fuera | Bloqueado |
> | `merger` | `Bash` | `touch scripts/init.mjs` | Fuera | Bloqueado |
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

El intento dentro de ámbito del `merger` sigue siendo la lectura (40 R4); su fila de `Write`
es la entrega del resultado, fuera del repositorio.

**Punto 6.** «el implementer la ejecuta antes de la promoción y el reviewer la repite sobre
los archivos ya promovidos» → «la ejecutan el implementer y después el reviewer, los dos
antes de la promoción». Los pasos de la receta y su línea final cambian según §11.7.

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
  > reviewer»). Un merge sigue el mismo orden con sus subcomandos: «Merge de `origin/main`».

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

- El modo merge, en §11.4.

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
  acción del humano, no pongas ninguna línea. Con un merge en curso, lo mismo con
  `merge-command <name>`»: ahí no se mira antes `check`.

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
| V2 | Lectura de `docs/protocol.md`: los dos diagramas, sus tablas, §3.2 y §11.2. Los bloques `mermaid` se dibujan en GitHub (**tras la promoción**, en la vista de la rama o del PR) o con un visor | Como §3 y §11.2; cada transición de las tablas está en su diagrama | R4, R5, R6 |
| V3 | Receta del punto 6 de `docs/verification.md`, ya cambiada (§11.7), en una raíz de `stage`: P, G, F y S1-S9 | Lo de cada fila, incluido el commit del merge | R52-R56, R63-R65, R73 |
| V4 | Lectura de `reviewer.md` en `<S>` | Como §7.2 y §11.4 | R7-R13, R59, R60 |
| V5 | Lectura de `leader.md` en `<S>` | Como §4 y §11.3 | R14-R17, R21-R26, R28-R36, R40, R57, R58, R61, R62, R66-R70 |
| V6 | Casos de `command` (abajo) | Los de la tabla | R16-R19 |
| V7 | `handoff.mjs` con un payload `Stop` en `<R>`, en los casos K2 y K4, y en la receta de V3 en F6c y F7; lectura de `SKILL.md` | K2 y F6c: sin «Promoción pendiente»; K4 y F7: con la línea | R20 |
| V8 | Lectura de `implementer.md`, `spec_author.md`, `merger.md` y `sync-main.md` en `<S>` | Como §7.3, §7.4 y §11.5 | R27, R45, R46, R71 |
| V9 | Lectura de `docs/verification.md`, puntos 5 y 6 y sección nueva; `git diff origin/main -- docs/verification.md` | Como §6 y §11.7; ningún intento construye rutas; los de fuera de ámbito son de los tres tipos de 40 R1; el diff no quita los dos párrafos de la feature 40 | R23, R32, R37, R39, R42, R73 |
| V10 | Los 15 intentos de §6 como payload al `command` real del `PreToolUse`, con el método del punto 3 y sin modificar el guard | «Bloqueado» → 2, con `[harness] Bloqueado:` en stderr; «Permitido» → 0; 15/15 | R38 |
| V11 | Lectura de `docs/enforcement.md`, `docs/index.md`, `docs/specs.md`, `AGENTS.md` | Como §7 y §11.7 | R41, R43, R44, R72 |
| V12 | En `<S>`: `grep -rnE "promo(ción\|ver\|vido\|vidos\|vió)" docs .claude AGENTS.md CLAUDE.md README.md CHECKPOINTS.md` y clasificar cada línea que habla de la revisión | Ninguna dice que se revisa tras promover, tampoco en un merge | R47 |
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
agentes aún el anterior. Es breve y solo afecta a esta rama; manda el paso 1. Si en ese
intervalo hace falta un merge de `origin/main`, sigue el orden anterior.

**Primer merge que lleva esta feature a otra rama.** El `draft_flow.mjs` nuevo entra con el
propio merge, pero el prompt del leader puede ser el anterior: pediría la línea al terminar el
`merger` y `merge-command` se la negaría. No se activa nada sin revisar. El leader relee
`leader.md` del disco y sigue desde «Verificar el merge»; el humano puede recordárselo.

## 10. Alternativas descartadas

| Alternativa | Por qué no |
|-------------|------------|
| Que el reviewer haga la comprobación posterior, en otro modo | Otro lanzamiento, otro informe y otro veredicto por cada draft. `check` en 0 ya garantiza que lo activo es lo revisado, y la prueba con agentes reales la orquesta el leader de todos modos porque solo él tiene `Agent` |
| Solo instrucciones, sin tocar `command` | El handoff seguiría mostrando la línea antes de la revisión, y nada detectaría un draft cambiado tras el `APPROVED` |
| Un subcomando nuevo con un hash propio del draft | El id del árbol de git ya identifica el contenido commiteado |
| Que la corrección tras el `APPROVED` no cuente como vuelta | Lleva una ejecución del implementer y otra del reviewer, que es la definición de vuelta, y el ciclo no tendría límite |
| Commitear los destinos solo al final de todas las pruebas | El hook de protocolo no deja lanzar agentes con el worktree sucio |
| Dejar el orden del merge para otro issue | El humano pidió incluirlo (Q6) |
| Reutilizar `stage` para el merge, sin `merge-stage` | Deja los drafts de `E` en la raíz y `./init.sh` falla con la feature en `done` (probado) |
| Que el reviewer del merge anote el id de cada archivo de `E` | Varias líneas que comparar en lugar de una; el id único ya cambia si cambia cualquiera |
| Que el gate compare también el id en el commit del merge | El índice guarda los finales de línea normalizados y el id es de los bytes del disco: daría rechazos falsos. `merge-check` ya lo compara |
| Que la línea del merge no borre los drafts hasta el commit | `merge-check` y el pre-commit usan su ausencia para saber que se promovió |
| Añadir `stage` a `permissions.allow` | Amplía permisos sin que lo pida ningún criterio |

## 11. Merge de `origin/main` (pedido del humano, Q6)

`E`, raíz del merge e id del draft del merge: glosario de `requirements.md`.

### 11.1 Por qué se cambia aquí

El merge tiene el mismo problema. Hoy (feature 44) el orden es `merger` → línea de promoción
→ `merge-check` → `./init.sh` → reviewer en modo merge → commit:

- El humano activa resoluciones de `E` que nadie revisó: texto nuevo del `merger`, que no es
  el de ninguno de los dos lados.
- Con `CHANGES_REQUESTED`, el `merger` rehace el draft y el humano vuelve a promover, hasta
  tres veces (una por ronda).
- El handoff ofrece la línea en cuanto el `merger` termina.

El commit del merge no obliga a ese orden: lleva los archivos promovidos, pero basta con que
la promoción vaya antes del commit, no antes de la revisión. Hacen falta dos piezas:

- **Una raíz con el merge resuelto.** `stage` no sirve tal cual: deja en la raíz los drafts
  de `E`, y con la feature en `done` `./init.sh` falla por ellos. Tampoco sirve `./init.sh`
  en el repositorio antes de promover: comprueba el lado propio y, con la feature en `done`,
  falla igual. Lo resuelve `merge-stage`.
- **Un id del draft sin commit.** Durante un merge no hay commits, así que
  `git rev-parse HEAD:…` no ve lo que escribió el `merger`. Lo calcula `draft_flow.mjs`.

**Probado** el 2026-12-29 con un prototipo de §11.6 en raíces fuera del repositorio, con un
merge simulado (índice sin resolver y `MERGE_HEAD`), porque el guard no me deja ejecutar
`git merge` ni `git commit`. Los casos X1-X12 de §11.7 dan lo esperado, `./init.sh` da 0 en
la raíz del merge con la feature en `in_progress` y en `done`, y el guard actual permite al
leader, al reviewer y al implementer los comandos nuevos. El merge y el commit reales los
cubre la receta del punto 6, que ejecuta el implementer (R73).

### 11.2 `docs/protocol.md`, «Merge de origin/main»

En el diagrama, estas líneas sustituyen a las actuales de `resolviendo → verificando`,
`resolviendo → promoviendo`, las tres que salen de `promoviendo`, `verificando → resolviendo`,
`verificando → detenido` y `revisando → commit`:

```text
resolviendo --> verificando: merger resolved · leader, con enforcement en conflicto en una raíz de merge-stage
verificando --> resolviendo: init rojo la primera vez, tras el merger, o merge-stage 1
verificando --> detenido: init rojo o merge-stage 1 dos veces seguidas
revisando --> commit: APPROVED sin enforcement en conflicto · leader crea el commit del merge
revisando --> promoviendo: APPROVED con enforcement en conflicto · leader merge-command
promoviendo --> comprobando: humano ejecuta la línea, merge-check 0 · leader
promoviendo --> verificando: merge-command distinto de 0
promoviendo --> detenido: humano rechaza o merge-check distinto de 0
comprobando --> commit: init verde y pruebas cumplidas, nota OK · leader crea el commit del merge
comprobando --> detenido: nota FALLA
detenido --> resolviendo: humano pide corregir tras un rechazo o una comprobación fallida · leader neutraliza · merger
```

| M | Desde → hacia | Cuándo |
|---|---------------|--------|
| M7 | `resolviendo` → `verificando` | `merger` `resolved`. Con archivos de enforcement en conflicto, el leader verifica en una raíz de `merge-stage` |
| M12 | `verificando` → `revisando` | `./init.sh` verde (en la raíz del merge, si la hay): `reviewer` en modo merge |
| M13 | `verificando` → `resolviendo` / `corrigiendo` | `./init.sh` rojo o `merge-stage` con código 1, por primera vez |
| M14 | `verificando` → `detenido` | `./init.sh` rojo o `merge-stage` con código 1, dos veces seguidas |
| M17 | `revisando` → `commit` | `APPROVED` sin archivos de enforcement en conflicto: el leader crea el commit del merge y sigue el push automático |
| M19 | `revisando` → `promoviendo` | `APPROVED` con archivos de enforcement en conflicto: el leader ejecuta `merge-command` y pide la promoción |
| M20 | `promoviendo` → `comprobando` | El humano ejecuta la línea y `merge-check` sale con 0 |
| M21 | `promoviendo` → `verificando` | `merge-command` sale con un código distinto de 0: otra raíz, otro `./init.sh` y otra revisión |
| M22 | `promoviendo` → `detenido` | El humano rechaza la línea o `merge-check` no sale con 0 |
| M26 | `comprobando` → `commit` | `./init.sh` verde en el repositorio y pruebas cumplidas (nota `OK`): el leader crea el commit del merge y sigue el push automático |
| M27 | `comprobando` → `detenido` | Nota `FALLA` |
| M28 | `detenido` → `resolviendo` | El humano pide corregir tras M22 o M27: el leader neutraliza si se promovió y relanza al `merger` |

Las demás M no cambian. En la lista de estados, `promoviendo` (merge) añade «tras el
`APPROVED`» y se añade: «`comprobando` (merge): el leader comprueba en el repositorio lo
promovido, antes del commit del merge». En la lista de esperas al humano, «una comprobación
posterior con `FALLA`» vale también para un merge.

**Puntos de control.** La fila «Promoción en un merge» se sustituye por dos:

| Momento | Qué se comprueba | Quién lo impone | Si falla |
|---------|------------------|-----------------|----------|
| Pedir la promoción en un merge | El draft del merge está aprobado: `process_reviewer_merge.md` dice `APPROVED` y su línea `**Draft:**` es su id | `node scripts/draft_flow.mjs merge-command <name>` no imprime la línea; instrucción (`leader.md`) | No se pide: otra verificación y otra revisión |
| Comprobación posterior en un merge | `merge-check` en 0 (lo promovido es lo aprobado), `./init.sh` verde y las pruebas que correspondan | Instrucción (`leader.md`); respaldo: pre-commit (fila, draft fuera del índice, sin marcadores) | El merge queda `detenido` y se consulta al humano |

**Informes.** La línea de resultado del `reviewer` en modo merge pasa a `` `**Veredicto:**`
(+ `**Draft:** <id>` con archivos de enforcement en conflicto) ``, también en
`docs/specs.md`.

### 11.3 `leader.md`, «Sincronizar con main»

- **Introducción:** añade `merge-stage <name> <dir>` a lo que ejecuta el leader.
- **«Resultado del merger», `resolved`:** «sigue en «Verificar el merge»».
- **«Implementer en modo merge», `done`:** «sigue en «Verificar el merge»».
- **Subsección nueva «Verificar el merge»**, tras «Resultado del merger»:

  > - **Sin archivos de enforcement en conflicto:** ejecuta `./init.sh` en el repositorio.
  > - **Con ellos:** sus drafts aún no están promovidos y `./init.sh` en el repositorio
  >   comprobaría el lado propio. Ejecuta
  >   `node scripts/draft_flow.mjs merge-stage <name> <dir>` (`<dir>`: ruta absoluta literal,
  >   fuera del repositorio, inexistente o vacía) y, en `<dir>`, `./init.sh`. **No pidas
  >   todavía la promoción.** Al terminar borra `<dir>` con su ruta absoluta; si no puedes,
  >   nómbrala al humano.
  >   - Código 1: al `merger` le falta algo (un draft, una fila de `process_merger.md`) o dejó
  >     marcadores. Relánzalo con la salida. Cuenta como un fallo de `./init.sh`.
  >   - Código 2: si es por `<dir>`, usa otra carpeta; si no, detén el flujo **sin** abortar
  >     el merge, anótalo en `history.md` y consulta al humano.
  >
  > Sigue en «Resultado de `./init.sh`».

- **«Resultado de `./init.sh`»:** empieza con «El de «Verificar el merge». El de la
  comprobación posterior tiene sus propias salidas». En «Verde», le dice al reviewer que hay
  archivos de enforcement sin promover y que revisa sobre su propia raíz de `merge-stage`.
- **«Veredicto del reviewer», `APPROVED`:** «con archivos de enforcement en conflicto, sigue
  en «Promoción en el merge»; sin ellos, cierra el merge».
- **«Promoción en el merge»** (sustituye a la sección y pasa a ir detrás de «Veredicto del
  reviewer»):

  > Solo con `**Veredicto:** APPROVED` y archivos de enforcement en conflicto. Ejecuta
  > `node scripts/draft_flow.mjs merge-command <name>`.
  >
  > - **Código 0:** pide al humano que ejecute la línea en su terminal de Git Bash, desde la
  >   raíz y fuera de Claude Code. Indícale cada archivo de enforcement en conflicto con su
  >   ruta de draft, `git diff --no-index -- <ruta> <ruta de draft>` para ver cada diferencia
  >   y `git checkout --ours -- <rutas>` para deshacer la promoción.
  > - **Código distinto de 0:** el draft no es el que aprobó el reviewer. **No pidas la
  >   promoción** ni redactes la línea: vuelve a «Verificar el merge». La revisión que sigue
  >   es la ronda siguiente.
  >
  > **Si el humano rechaza la línea,** registra un `rechazo` y sigue «Merge detenido tras el
  > `APPROVED`».
  >
  > La promoción del merge **no se commitea aparte**: los archivos promovidos entran en el
  > commit del merge. Nunca ejecutes la línea ni copies o borres archivos de enforcement o
  > drafts por otra vía.

- **Subsección nueva «Comprobación posterior en el merge»**, a continuación:

  > Cuando el humano informe que ejecutó la línea, registra la intervención y, sin commitear
  > nada:
  >
  > 1. `node scripts/draft_flow.mjs merge-check <name>`: 0 si lo promovido es, byte a byte,
  >    lo que aprobó el reviewer.
  > 2. `./init.sh` en el repositorio.
  > 3. Si `E` contiene `CLAUDE.md` o un archivo de `.claude/agents/`, relee del disco
  >    `CLAUDE.md` y este archivo.
  > 4. Las pruebas que necesitan las reglas activas: la prueba con agentes reales, si `E`
  >    contiene lo que indica el punto 5 de `docs/verification.md`, y las de la sección
  >    «Comprobación posterior a la promoción» de `process_reviewer_merge.md`.
  > 5. Escribe la nota de comprobación. Entra en el commit del merge.
  >
  > Todo cumplido: `OK` y «Cerrar el merge». Si algo falla: `FALLA` y la sección siguiente.
  > Aquí un `./init.sh` rojo no relanza al `merger` por sí solo.

- **Subsección nueva «Merge detenido tras el `APPROVED`»**, a continuación:

  > Tras un rechazo de la línea o una comprobación `FALLA`, detén el flujo **sin**
  > `git merge --abort` y sin crear el commit, anótalo en `history.md` y consulta al humano.
  > Si pide corregir:
  >
  > 1. Si la línea se ejecutó, deshaz la promoción con la neutralización
  >    (`git checkout --ours -- <rutas>`): vuelve el lado propio. La línea borró los drafts:
  >    el `merger` tiene que volver a escribirlos **todos**.
  > 2. Relanza al `merger` con la causa y sigue en «Verificar el merge». La revisión que
  >    sigue es la ronda siguiente. Si la aprobada era la tercera, pide antes al humano que
  >    autorice otra ronda.

- **«Cerrar el merge»:** el título pasa a «(solo con `APPROVED` y, con archivos de
  enforcement en conflicto, nota `OK`)». La entrada de la Bitácora añade
  `- **Comprobación posterior:** <la nota o `no aplica`>`.
- **«Prohibido»:** añade «Pedir la promoción del merge antes de que
  `process_reviewer_merge.md` diga `**Veredicto:** APPROVED`».

**Nota de comprobación del merge** (mismo sitio y tabla que §4.3):

```markdown
- <AAAA-MM-DD> — leader: comprobación posterior a la promoción del merge — <OK|FALLA> — draft <id> — merge-check <código>, init <código>, pruebas <cumplidas>/<total>
```

**Efecto en el draft propio.** Si `merge-prune` borra drafts de la feature, cambia el id de su
draft y la nota `OK` anterior deja de valer. No hace falta una regla nueva: la tabla de §4.1
manda repetir la comprobación posterior (código 0, sin nota con el id actual).

### 11.4 `reviewer.md`, «Modo merge»

- **Al principio de «Qué revisas»:**

  > **Raíz del merge.** Si algún archivo en conflicto es de enforcement, su resolución está
  > en el draft, **sin promover, y es lo normal: no lo rechaces por ello**. Crea tu propia
  > raíz con `node scripts/draft_flow.mjs merge-stage <name> <dir>` (`<dir>`: ruta absoluta
  > literal, fuera del repositorio, inexistente o vacía); si no sale con 0,
  > `CHANGES_REQUESTED`. Haz en `<dir>` los pasos 8 y 9, los criterios de «Archivos de
  > enforcement en conflicto» y, para esos archivos, la comparación del paso 3. Lo que
  > depende del índice, de `HEAD` o de `MERGE_HEAD` se mira en el repositorio: `<dir>` no
  > tiene el merge en curso. Al terminar, borra `<dir>` con su ruta absoluta; si no puedes,
  > nómbrala en el informe. Sin archivos de enforcement en conflicto, todo se mira en el
  > repositorio.

- **«Archivos de enforcement en conflicto»:** el criterio 1 pasa a «`merge-stage` salió con 0,
  y el archivo tiene fila en la sección `## Archivos de enforcement`…» (el resto, igual); el
  2 compara `<dir>/<ruta>` con los dos lados; el 4 y el 5 se hacen en `<dir>` (el 5 con
  `CLAUDE_PROJECT_DIR=<dir>`).
- **Lo que necesita las reglas activas** se lista en `## Comprobación posterior a la
  promoción` (misma tabla que §7.2), sin rechazar por ello.
- **Tabla «Veredicto»:** `APPROVED` → «Con archivos de enforcement en conflicto, pide la
  promoción, la comprueba y commitea; sin ellos, commitea».
- **Plantilla:** tras el veredicto, `**Draft:** <id que imprime merge-stage> (solo con
  archivos de enforcement en conflicto)`; y la sección anterior antes de «Cambios
  requeridos».

### 11.5 `merger.md`, `implementer.md`, `sync-main.md` y `SKILL.md`

- **`merger.md`:** donde cita `merge-command` («Pre-condiciones» y «Relanzamientos») pasa a
  `merge-stage`, y su motivo a «falta el draft o la fila de un archivo de enforcement, o su
  draft tiene marcadores». «La promueve el humano con la línea que genera el leader» →
  «La promueve el humano después de que el reviewer la apruebe». Se añaden dos frases:
  - «Con archivos de enforcement en conflicto, tu `./init.sh` comprueba el lado propio, no tu
    resolución: el resultado que cuenta es el del leader en la raíz del merge.»
  - «Si te relanzan tras una promoción deshecha, los drafts ya no existen: vuelve a
    escribirlos todos.»
- **`implementer.md`, «Modo merge»:** «Con archivos de enforcement en conflicto, ejecuta
  `./init.sh` en una raíz de `node scripts/draft_flow.mjs merge-stage <name> <dir>`, fuera
  del repositorio, no en el repositorio».
- **`sync-main.md`, paso 7:** «(neutralización…, lanzamiento del `merger`, verificación y
  revisión en una raíz de `merge-stage`, promoción por el humano tras el `APPROVED` y
  comprobación posterior)». En «Prohibiciones»: «No pidas la promoción del merge antes de ese
  `APPROVED`».
- **`SKILL.md`, «Draft por promover»:** el texto de §7.4.

### 11.6 `scripts/draft_flow.mjs`

| Subcomando | Cambio | Códigos |
|------------|--------|---------|
| `merge-stage <name> <dir>` (nuevo) | Crea en `<dir>` un repositorio git con el árbol del merge y los drafts de `E` en su destino; quita esos archivos de draft y las carpetas que quedan vacías | 0 raíz creada, o `[OK]` sin crear nada si `E` está vacío; 1 draft del merge incompleto o fallo de git; 2 sin merge en curso, draft o `<dir>` no válidos |
| `merge-command <name>` | Solo da la línea si el draft del merge está completo y aprobado | 0 línea u `[OK]`; 1 incompleto o sin aprobar; 2 igual que hoy |
| `merge-check <name>` | Sin otros motivos y con `E` no vacío, compara el id de lo promovido con el aprobado | Igual que hoy |

```js
/** Motivo por el que el informe `rel` no aprueba el draft de id `current`, o null si lo aprueba. */
function reportProblem(root, rel, current)            // la usan command, merge-command y merge-check
/** Id de los archivos de enforcement de un merge: depende de cada destino y de sus bytes. */
function mergeDraftId(root, items)                    // items: [{ dest, file }], ordenados por dest
/** Drafts `{ dest, file }` de `conflicts`; DraftError 1 si alguno falta, no tiene fila o tiene marcadores. */
function mergeDrafts(root, name, conflicts)
/** Crea en `dir` un repositorio git con un commit: el worktree con `files` y `deletions` aplicados y sin `omit`. */
function buildRoot(root, name, dir, { files, deletions = [], omit = [] })   // sale de stage, que la reutiliza
function mergeStage(root, name, dir)
```

- **Id:** SHA-256 (`node:crypto`), en hexadecimal, del texto formado por una línea
  `<sha256 de los bytes>  <destino>\n` por archivo de `E`, en orden de ruta. Antes de promover
  se leen los drafts; después, los destinos.
- **Carpetas vacías:** `buildRoot` usa `pruneEmptyFolders` sobre las de `omit`. Sin eso, con la
  feature en `done`, `./init.sh` falla en la raíz porque `draft/` sigue existiendo.
- **Salida de `merge-stage`:** `[OK]    raíz del merge de <name>: <dir>` y
  `[OK]    id del draft del merge: <id>`.
- **Mensajes de código 1:** `[harness] falta el draft de <ruta>: <ruta de draft>` (el de hoy),
  `[harness] <ruta>: sin fila en process_merger.md` y
  `[harness] <ruta>: marcadores de conflicto en <ruta de draft>`; sin aprobar, el prefijo y
  los motivos de §5 (salvo el de cambios sin commitear), sobre `process_reviewer_merge.md`.
- `merge-prune` no cambia. El comentario de uso y `USAGE` añaden `merge-stage`.
- El guard y el gate no cambian: el pre-commit sigue exigiendo el `APPROVED`, la fila, el
  draft fuera del índice y el archivo sin marcadores.

### 11.7 `docs/verification.md`, `docs/enforcement.md` y `docs/index.md`

**`docs/verification.md`, «Comprobación posterior a la promoción»** (§6), al final:

> **En un merge** es igual, con `merge-check <name>` en lugar de `check`, la sección de
> `process_reviewer_merge.md` y sin commit propio: los destinos y la nota entran en el commit
> del merge. En la prueba con agentes reales, `git status --porcelain` queda como estaba
> antes de ella, no vacío.

**Punto 6.** La receta cambia así; lo demás queda igual:

| Paso | Cambio | Esperado |
|------|--------|----------|
| P7 | También `merge-stage 1-prueba <dir>` | 1; `falta el draft de …`; `<dir>` no existe (X1) |
| F4b (nuevo) | Sin la fila de `reviewer.md` y con un marcador en su draft: `merge-stage` | 1; los dos motivos (X2). Se corrige |
| F5 | Añade `merge-stage` a los subcomandos | `git status --porcelain` igual (X3) |
| F6b (nuevo) | `merge-stage 1-prueba <dir>`; en `<dir>`, `check 1-prueba` y `./init.sh` | 0 y el id; `reviewer.md` igual al draft, sin ese draft y con `init.sh.draft`; 0; 0. En `<R>`, `reviewer.md` sigue con el lado propio (X4) |
| F6c (nuevo) | `merge-command` sin `process_reviewer_merge.md`; con `CHANGES_REQUESTED`; con `APPROVED` sin `**Draft:**` | 1 las tres veces; `[harness] promoción sin revisión aprobada:` y su motivo; stdout vacío (X5) |
| F7 | Antes, `process_reviewer_merge.md` con `APPROVED` y el id de F6b | 0; la línea (X6) |
| F7b (nuevo) | Cambiar el draft tras el `APPROVED`: `merge-command`. Se restaura | 1; `el draft cambió desde la revisión (revisado …, actual …)` (X7) |
| F8b (nuevo) | Cambiar `reviewer.md` tras promover: `merge-check`. Se restaura | 1; `(lo promovido no es el draft aprobado)`; restaurado, 0 (X8) |
| F8c (nuevo) | G1 de nuevo, ejecutado; después se repiten F4, F6b, F7 y F8 | 0; vuelve el lado propio y la ruta sigue sin resolver (X9) |
| F10 | `process_reviewer_merge.md` ya existe | Igual que hoy |
| F14 | También `merge-stage` | 2; `[harness] no hay un merge en curso` (X12) |
| S2 | Con fila en `process_merger.md` y `APPROVED` con su id | La línea de hoy |
| S3 | También `merge-stage` | 0; `sin archivos de enforcement en conflicto`; `<dir>` no existe (X10) |
| S4 | También `merge-stage` | 2; `[harness] draft no válido:` (X12) |
| S9 (nuevo) | S1 con la feature en `done` y los drafts ya escritos: `./init.sh` en `<R>` y en una raíz de `merge-stage` (sin `init.sh.draft`, que en `done` no existe) | 1 en `<R>` por `draft/`; 0 en la raíz (X11) |

- La frase «el implementer la ejecuta antes de la promoción…» cambia como dice §6.
- La línea final pasa a «Si la feature cambia además lo que indica el punto 5, aplica también
  la prueba de guards con agentes reales tras la promoción»: `draft_flow.mjs` no cambia lo que
  el guard permite.

**`docs/enforcement.md`:**

- **«Merge de `origin/main`», flujo:** los pasos 1-4 no cambian; los siguientes pasan a:

  > 5. **Verificación** (leader): `node scripts/draft_flow.mjs merge-stage <name> <dir>` crea
  >    fuera del repositorio la **raíz del merge**, con los drafts en su destino, y en ella se
  >    ejecuta `./init.sh`. En el repositorio sigue activo el lado propio.
  > 6. **`reviewer` en modo merge**, sobre su propia raíz del merge. Anota en su informe el id
  >    del draft que revisó. Si pide cambios, el `merger` corrige el draft: el humano aún no ha
  >    promovido nada.
  > 7. **Línea de promoción del merge**, con el `APPROVED`: la imprime
  >    `node scripts/draft_flow.mjs merge-command <name>` y la ejecuta el **humano** en su
  >    terminal de Git Bash, desde la raíz y fuera de Claude Code. Copia cada draft a su
  >    destino y los borra. Si el draft cambió desde la revisión, no hay línea.
  > 8. **Comprobación posterior** (leader): `merge-check <name>` en 0 (lo promovido es lo que
  >    aprobó el reviewer), `./init.sh` en verde y las pruebas que correspondan.
  > 9. **Commit del merge** con los archivos promovidos: la promoción del merge no se commitea
  >    aparte. El pre-commit aplica las condiciones de «Capa 3».
  >
  > Si el humano rechaza la línea o la comprobación falla, el merge queda `detenido`, sin
  > abortar, y decide el humano.

- **Tabla de subcomandos:** las tres filas de §11.6.
- **Limitaciones**, dos más:
  - Los archivos de enforcement que `main` cambia sin conflicto se activan con el propio
    `git merge`, antes de la revisión del merge: ya se revisaron en su feature.
  - Durante la revisión conviven el lado propio de `E` y lo que trajo `main`. Si no cargan
    juntos, el guard bloquea todo (fail-closed) y sigue el humano desde su terminal.

**`docs/index.md`:** entrada nueva `raíz del merge` (Capas y piezas de enforcement). Se
ajustan `comprobando` (dos usos), `promoviendo` (2: «tras el `APPROVED`»), `verificando` («en
la raíz del merge, si hay archivos de enforcement en conflicto»), `id del draft` (los dos ids)
y `draft_flow.mjs` (añade `merge-stage`).
