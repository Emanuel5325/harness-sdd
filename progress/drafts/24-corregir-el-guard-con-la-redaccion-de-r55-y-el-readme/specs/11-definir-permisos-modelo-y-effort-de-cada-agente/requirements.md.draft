# Requirements — 11-definir-permisos-modelo-y-effort-de-cada-agente

> Origen: issue #11. Ámbito confirmado por el humano (2026-12-08): **harness**, no
> código del sistema. La evidencia de cada `R<n>` es una comprobación reproducible
> (`docs/verification.md`, «Verificación del harness»), no un test.
>
> **Estado de partida (lo que ya existe y no se vuelve a pedir).**
> - `agent_write_paths` de `harness.json` y su imposición por el guard y por
>   `SubagentStop` existen desde la feature 3 (R61-R69), ampliados por la 4 (R80) y
>   la 9. Esta feature los completa (draft, comprobación en `init`) y cierra el
>   hueco del contexto del issue: el `implementer` puede hoy reescribir en caliente
>   las reglas que lo controlan (`.claude/`, `harness.json`, `scripts/harness_common.mjs`...).
> - **Control de PowerShell: ya resuelto en la feature 3** (node-migration, R11-R16,
>   R58, R65-R67; `PowerShell` está en el `matcher` de `PreToolUse` y en
>   `permissions.ask`). El criterio C3 se cumple con lo existente; esta feature solo
>   extiende la regla nueva a PowerShell (R6) y la verifica (R55).
> - `spec_author` y `reviewer` ya declaran `model: opus` y `effort: high` (feature 3,
>   R70 y R71).
>
> **Decisiones pendientes del humano** (`process_spec_author.md`): Q1 (adoptar el
> draft y el momento de la promoción), Q2 (alcance del draft), Q3 (C6 «tests»
> sustituido por comprobaciones), Q4 y Q5 (modelos). El bloque D (R22-R51) depende
> de Q1: si el humano descarta el draft, se retiran el bloque D y R3-R12 (sin draft,
> bloquear el enforcement al implementer impediría desarrollar el harness), R1 pierde
> `specs/*/draft/` y R55-R59 pierden los casos del draft.

## Cobertura de los criterios de aceptación

| C | Criterio (`acceptance`) | Requirements |
|---|-------------------------|--------------|
| C1 | Cada agente tiene definidas las carpetas y archivos que puede escribir y el guard lo impone | R1-R12 |
| C2 | Cada agente tiene `model` y `effort`; para el leader se documenta un modelo y un effort recomendados | R13-R21 |
| C3 | El guard controla PowerShell, si no se resolvió en node-migration | Resuelto en la feature 3 (ver arriba); R6, R55 |
| C4 | (A confirmar) Draft para los archivos de enforcement; copia con confirmación humana | R22-R51 (propuesta, Q1, Q2) |
| C5 | `docs/enforcement.md` incluye la tabla completa de permisos por agente | R52-R54 |
| C6 | ~~Hay tests de los permisos por agente y del control de PowerShell~~ — **propuesto sustituir** (Q3): el harness no tiene tests (feature 3, R74; `docs/verification.md`); checklist reproducible | R55-R60 |

## Glosario

- **Agentes definidos:** los archivos `.claude/agents/<a>.md`; `<a>` es el nombre
  del agente (hoy `leader`, `spec_author`, `implementer`, `reviewer`, `merger`).
- **Archivos de enforcement:** las rutas que casan con la constante
  `ENFORCEMENT_PATHS` de `scripts/harness_common.mjs` (misma semántica que
  `protected_paths`), con el valor que fija R23.
- **El guard:** `.claude/hooks/guard.mjs`. **El hook de protocolo:**
  `.claude/hooks/protocol.mjs`. **`init`:** `scripts/init.mjs` (lo ejecuta `./init.sh`).
- **Draft de la feature `<name>`:** la carpeta `specs/<name>/draft/`.
- **Ruta de draft de un destino `<ruta>`:** `specs/<name>/draft/<ruta'>.draft`, donde
  `<ruta'>` es `<ruta>` con el `.` inicial de cada segmento sustituido por `_`
  (p. ej. `.claude/hooks/guard.mjs` → `specs/<name>/draft/_claude/hooks/guard.mjs.draft`;
  `harness.json` → `specs/<name>/draft/harness.json.draft`).
- **Archivo de draft:** un archivo bajo el draft cuya ruta termina en `.draft`.
  Su **destino** es la ruta inversa (sin `.draft`, `_` inicial de segmento → `.`).
- **Lista de borrado:** el archivo opcional `specs/<name>/draft/borrar.txt`, una ruta
  de destino por línea (las líneas vacías se ignoran).
- **Destino pendiente:** un destino cuyo archivo de draft no es igual byte a byte
  al archivo del destino (o el destino no existe), o una ruta de la lista de borrado
  que existe.
- **Promoción:** la copia de cada archivo de draft pendiente a su destino y el
  borrado de cada ruta pendiente de la lista de borrado. La ejecuta el humano.
- **Raíz de verificación:** el repositorio git temporal que crea `draft_flow.mjs stage`.

## A — Permisos de escritura por agente (C1)

### R1
`harness.json` DEBE declarar `agent_write_paths` con exactamente estas claves y
patrones (en este orden):
- `leader`: `specs/*/feature.json`, `specs/*/history.md`, `progress/`.
- `spec_author`: `specs/*/requirements.md`, `specs/*/design.md`, `specs/*/tasks.md`,
  `specs/*/process_spec_author.md`, `specs/*/feature.json`, `specs/*/history.md`.
- `implementer`: `@protected`, `specs/*/tasks.md`, `specs/*/process_implementer.md`,
  `specs/*/process_implementer_merge.md`, `specs/*/feature.json`,
  `specs/*/history.md`, `specs/*/draft/`, `progress/`.
- `merger`: `@conflicted`, `specs/*/process_merger.md`.
- `reviewer`: `specs/*/process_reviewer.md`, `specs/*/process_reviewer_merge.md`.
- `*`: `specs/*/process_explorer_*.md`, `progress/explore/`.

### R2
SI existe un agente definido `.claude/agents/<a>.md` y `agent_write_paths` no tiene
la clave `<a>` ENTONCES `init` DEBE imprimir
`[FAIL]  harness.json: agent_write_paths no declara el agente '<a>' (.claude/agents/<a>.md)`
y terminar con código 1.

### R3
El patrón `@protected` de `agent_write_paths` DEBE casar solo con las rutas que son
protegidas y que no son archivos de enforcement.

### R4
CUANDO el `implementer` llama a `Edit`, `Write`, `MultiEdit` o `NotebookEdit` sobre
un archivo de enforcement, el guard DEBE salir con código 2 con un mensaje por
stderr que empiece por `[harness] Bloqueado:`, nombre la ruta, contenga
`archivo de enforcement` y `node scripts/draft_flow.mjs add <name> <ruta>` (con
`<name>` literal y la ruta bloqueada en `<ruta>`) y remita a `docs/enforcement.md`.

### R5
CUANDO el `implementer` ejecuta con `Bash` un comando que el análisis de rutas
protegidas del guard (redirecciones, comandos de escritura, `sed -i`,
`git checkout|restore|rm|mv`, intérpretes inline que mencionan la ruta, heredocs a
intérpretes) detecta como escritura en un archivo de enforcement si se le pasan los
archivos de enforcement como rutas protegidas, el guard DEBE salir con código 2.

### R6
CUANDO el `implementer` ejecuta con `PowerShell` un comando que el análisis de rutas
protegidas de PowerShell del guard (cmdlets y alias de escritura, redirecciones,
métodos .NET, texto evaluado) detecta como escritura en un archivo de enforcement
si se le pasan los archivos de enforcement como rutas protegidas, el guard DEBE
salir con código 2.

### R7
CUANDO el `implementer` escribe con `Write`, `Bash` o `PowerShell` una ruta protegida
que no es archivo de enforcement (p. ej. `docs/x.md`, `AGENTS.md`, `backend/x.txt`),
el guard DEBE salir con código 0.

### R8
CUANDO el `implementer` escribe con `Write`, `Bash` o `PowerShell` una ruta bajo
`specs/<n>/draft/`, el guard DEBE salir con código 0.

### R9
CUANDO un agente distinto del `implementer` (`leader`, `spec_author`, `reviewer`,
`merger` o un explorer) escribe con `Write`, `Bash` o `PowerShell` una ruta bajo
`specs/<n>/draft/`, el guard DEBE salir con código 2.

### R10
CUANDO termina un `implementer` (evento `SubagentStop`) y el worktree tiene cambios
en un archivo de enforcement, el hook de protocolo DEBE salir con código 2 con un
mensaje que empiece por `[harness] Protocolo:` y nombre la ruta (salvo con
`stop_hook_active`, donde rige la regla existente de salir con 1).

### R11
MIENTRAS hay un merge en curso, CUANDO el `implementer` escribe un archivo de
enforcement con cualquier herramienta, el guard DEBE salir con código 2.

### R12
La sección «Modo merge» de `.claude/agents/implementer.md` DEBE establecer que, si la
corrección necesaria exige cambiar un archivo de enforcement, el implementer no lo
intenta, lo anota en `process_implementer_merge.md` y termina con
`**Resultado:** blocked`.

## B — Modelo y effort (C2)

### R13
El frontmatter de `.claude/agents/implementer.md` DEBE declarar `model: sonnet` y
`effort: high`, conservando `name`, `description` y `tools` con sus valores actuales.

### R14
El frontmatter de `.claude/agents/merger.md` DEBE declarar `model: sonnet` y
`effort: medium`, conservando `name`, `description` y `tools` con sus valores actuales.

### R15
El frontmatter de `.claude/agents/spec_author.md` y de `.claude/agents/reviewer.md`
DEBE seguir declarando `model: opus` y `effort: high`.

### R16
El frontmatter de `.claude/agents/leader.md` NO DEBE declarar `model` ni `effort`.

### R17
SI un agente definido distinto de `leader` no declara en su frontmatter `model` con
uno de los valores `sonnet`, `opus`, `haiku` o un id que empiece por `claude-` y solo
contenga `[a-z0-9.-]` ENTONCES `init` DEBE imprimir
`[FAIL]  .claude/agents/<a>.md: 'model' ausente o no válido (sonnet, opus, haiku o un id claude-...)`
y terminar con código 1.

### R18
SI un agente definido distinto de `leader` no declara en su frontmatter `effort` con
uno de los valores `low`, `medium`, `high`, `xhigh` o `max` ENTONCES `init` DEBE
imprimir
`[FAIL]  .claude/agents/<a>.md: 'effort' ausente o no válido (low, medium, high, xhigh, max)`
y terminar con código 1.

### R19
SI el frontmatter de `.claude/agents/leader.md` declara `model` o `effort` ENTONCES
`init` DEBE imprimir
`[FAIL]  .claude/agents/leader.md: el leader no declara 'model' ni 'effort' (hereda los de la sesión; ver docs/enforcement.md)`
y terminar con código 1.

### R20
`docs/enforcement.md` DEBE documentar para el leader el modelo recomendado `sonnet` y
el effort recomendado `medium`, que los hereda de la sesión y cómo fijarlos en ella
(`/model sonnet` y `/effort medium`).

### R21
`.claude/agents/leader.md` DEBE indicar que, al lanzar `spec_author`, `implementer`,
`reviewer` o `merger`, el leader no pasa los parámetros `model` ni `effort` de la
herramienta `Agent`, porque los fija el frontmatter de cada agente.

## C — PowerShell (C3)

Resuelto en la feature 3 (R11-R16, R58, R65-R67). Requirements nuevos: R6 (regla de
enforcement también en PowerShell) y R55 (humo por agente con PowerShell).

## D — Draft de los archivos de enforcement (C4; propuesta sujeta a Q1 y Q2)

### R22
El sistema DEBE incluir `scripts/draft_flow.mjs`, que empieza con un comentario de
una línea con su propósito, solo importa módulos `node:*` y `scripts/harness_common.mjs`,
y acepta los subcomandos `check <name>`, `command <name>`, `add <name> <ruta>` y
`stage <name> <dir>`.

### R23
La constante `ENFORCEMENT_PATHS` de `scripts/harness_common.mjs` DEBE contener
exactamente `.claude/`, `.github/`, `githooks/`, `scripts/harness_common.mjs`,
`scripts/harness_gate.mjs`, `scripts/init.mjs`, `scripts/issue_import.mjs`,
`scripts/draft_flow.mjs`, `init.sh`, `harness.json` y `CLAUDE.md`.

### R24
SI falta `scripts/draft_flow.mjs` ENTONCES `init` DEBE imprimir
`[FAIL]  Falta archivo base: scripts/draft_flow.mjs` y terminar con código 1.

### R25
SI `<name>` no es una feature existente (`specs/<name>/feature.json`), o el draft
contiene un enlace simbólico, un archivo que no es archivo de draft distinto de
`borrar.txt` en su raíz, un segmento que empieza por `.`, o un archivo de draft o
una línea de la lista de borrado cuyo destino no es archivo de enforcement, tiene
caracteres fuera de `[A-Za-z0-9._/-]`, un segmento vacío, `..` o un segmento que
empieza por `_`, o un mismo destino aparece como archivo de draft y en la lista de
borrado ENTONCES los subcomandos `check`, `command`, `add` y `stage` DEBEN salir con
código 2 con un mensaje por stderr que empiece por `[harness] draft no válido:` sin
crear ni modificar ningún archivo.

### R26
CUANDO se ejecuta `node scripts/draft_flow.mjs check <name>` con un draft válido sin
destinos pendientes (o sin carpeta `specs/<name>/draft/`), el sistema DEBE imprimir
`[OK]    draft de <name>: sin cambios pendientes` y salir con código 0.

### R27
CUANDO se ejecuta `node scripts/draft_flow.mjs check <name>` con un draft válido con
destinos pendientes, el sistema DEBE imprimir una línea
`[PEND]  <ruta> (nuevo|modificado|borrar)` por destino pendiente, ordenadas por ruta,
y salir con código 1.

### R28
CUANDO se ejecuta `node scripts/draft_flow.mjs command <name>` con un draft válido con
destinos pendientes, el sistema DEBE imprimir por stdout una sola línea de comando de
Git Bash formada, por cada destino pendiente en orden de ruta, por
`mkdir -p -- '<carpeta>' && cp -- '<ruta de draft>' '<ruta>'` (sin el `mkdir` si el
destino está en la raíz) o por `rm -- '<ruta>'` (lista de borrado), unidos con
` && ` y terminada en ` && node scripts/draft_flow.mjs check '<name>'`, y salir con
código 0.

### R29
CUANDO se ejecuta `node scripts/draft_flow.mjs command <name>` sin destinos
pendientes, el sistema DEBE imprimir `[OK]    draft de <name>: sin cambios pendientes`,
no imprimir ningún comando y salir con código 0.

### R30
CUANDO se ejecuta `node scripts/draft_flow.mjs add <name> <ruta>` con `<ruta>` un
archivo de enforcement existente y sin archivo de draft para él, el sistema DEBE
copiar `<ruta>` a su ruta de draft (creando las carpetas) y salir con código 0.

### R31
SI la ruta de draft de `<ruta>` ya existe al ejecutar `add` ENTONCES el sistema DEBE
salir con código 1 sin modificarla.

### R32
SI `<ruta>` no es un archivo de enforcement o no existe como archivo al ejecutar
`add` ENTONCES el sistema DEBE salir con código 2 sin crear nada.

### R33
CUANDO se ejecuta `node scripts/draft_flow.mjs stage <name> <dir>` con un draft
válido y `<dir>` fuera del repositorio e inexistente o vacío, el sistema DEBE crear
en `<dir>` un repositorio git con un único commit cuyo árbol contenga los archivos
versionados y los no ignorados del worktree con la promoción aplicada (destinos
copiados desde el draft y rutas de la lista de borrado ausentes), con modo `100755`
en los archivos que lo tienen en el índice del repositorio y en los destinos nuevos
bajo `githooks/`, y salir con código 0.

### R34
SI `<dir>` está dentro del repositorio o existe y no está vacío al ejecutar `stage`
ENTONCES el sistema DEBE salir con código 2 sin crear nada.

### R35
CUANDO se ejecutan `check` o `command`, `git status --porcelain` del repositorio NO
DEBE cambiar.

### R36
SI una feature con `"status": "done"` tiene la carpeta `specs/<name>/draft/` ENTONCES
`init` DEBE imprimir
`[FAIL]  specs/<name>/draft/ existe con la feature en done (bórralo al cerrar; ver docs/enforcement.md)`
y terminar con código 1.

### R37
`.claude/agents/implementer.md` DEBE establecer como regla dura que, para crear o
modificar un archivo de enforcement, el implementer escribe su versión completa en
su ruta de draft (con `node scripts/draft_flow.mjs add <name> <ruta>` para partir del
actual) y, para borrarlo, añade la ruta a la lista de borrado; que nunca lo intenta
en su ubicación real ni con un script de acción humana.

### R38
`.claude/agents/implementer.md` DEBE ordenar que, si la feature tiene destinos
pendientes, antes de terminar con `done` el implementer cree una raíz de verificación
con `stage` fuera del repo, ejecute en ella las comprobaciones de
`docs/verification.md` que apliquen y registre en `process_implementer.md` una
sección «Draft de enforcement» con la salida de `check` (cada destino y su tipo), el
directorio de `stage` y el resultado de cada comprobación.

### R39
`.claude/agents/implementer.md` DEBE ordenar que, al cerrar la feature (paso a
`done`), el implementer borre `specs/<name>/draft/` después de comprobar que `check`
sale con código 0.

### R40
`.claude/agents/leader.md` DEBE ordenar que, CUANDO el implementer termina con
`**Resultado:** done` y `node scripts/draft_flow.mjs check <name>` sale con código 1,
el leader haga el commit del implementer, ejecute `command` y pida al humano que
ejecute la línea impresa en su terminal de Git Bash, desde la raíz del repositorio y
fuera de Claude Code, indicándole la lista de destinos y su tipo, cómo ver cada
diferencia (`git diff --no-index -- <ruta> <ruta de draft>`) y cómo deshacerla; y que
no lance al reviewer mientras `check` no salga con 0.

### R41
`.claude/agents/leader.md` DEBE ordenar que, CUANDO el humano informa que ejecutó la
promoción, el leader registre la intervención, ejecute `check` y `./init.sh` y, si
ambos salen con código 0, commitee los destinos y `history.md` con `Agente: humano`
y lance al reviewer en la misma vuelta.

### R42
`.claude/agents/leader.md` DEBE ordenar que, SI tras la promoción `check` o
`./init.sh` no salen con 0, o el humano rechaza la promoción, el leader no commitee
los destinos, lo anote en la Sesión actual y consulte al humano (relanzar al
implementer en la misma vuelta o dejar la feature `blocked`).

### R43
`.claude/agents/leader.md` NO DEBE permitir al leader ejecutar la línea de promoción
ni copiar o borrar archivos de enforcement por otra vía.

### R44
`.claude/agents/leader.md` DEBE ordenar que, SI el `OPERATIONS` de un script de acción
humana contiene una ruta que es archivo de enforcement ENTONCES el leader no lo pase
al humano y relance al implementer para usar el draft.

### R45
`.claude/agents/reviewer.md` DEBE ordenar que, SI `node scripts/draft_flow.mjs check
<name>` no sale con código 0 ENTONCES el veredicto sea `CHANGES_REQUESTED`.

### R46
El diagrama `## Diagrama de estados` de `docs/protocol.md` y su tabla DEBEN incluir,
dentro de `in_progress`, el subestado `promoviendo` y las transiciones T19
(`implementando` → `promoviendo`: implementer `done` con draft pendiente · commit),
T20 (`promoviendo` → `revisando`: el humano promueve, `check` 0 · commit
`Agente: humano`) y T21 (`promoviendo` → `implementando`: el humano rechaza la
promoción o `check` no sale con 0 · leader relanza al implementer).

### R47
`docs/protocol.md` DEBE incluir en «Puntos de control» la fila de la promoción del
draft (qué se comprueba: `check` 0 e `./init.sh` verde; quién: instrucción del leader
y el reviewer; si falla: no se commitea y se consulta al humano) y en «Commits» la
fila «El humano promovió el draft» con `Agente: humano`.

### R48
`docs/protocol.md`, «Vueltas implementer ↔ reviewer», DEBE incluir entre lo que no
abre una vuelta nueva el relanzamiento del implementer desde `promoviendo` (T21).

### R49
`docs/enforcement.md` DEBE incluir una sección `## Draft de enforcement` que describa:
el motivo (los hooks y la configuración se aplican en caliente), el alcance
(archivos de enforcement), la ruta de draft y la lista de borrado, los subcomandos
de `scripts/draft_flow.mjs` con sus códigos de salida, el flujo (implementer →
promoción por el humano → reviewer), un ejemplo de la línea de promoción, cómo
deshacer una promoción y sus limitaciones.

### R50
`docs/verification.md`, «Verificación del harness», DEBE indicar que, en una feature
con draft, la evidencia previa a la promoción (init, humo, comparación diferencial)
se obtiene en una raíz de verificación (`stage`) y que la prueba de guards con
agentes reales se hace después de la promoción.

### R51
`docs/specs.md` (estructura de `specs/<name>/`), `AGENTS.md` (mapa del repositorio)
y `docs/architecture.md` (componentes) DEBEN mencionar `specs/<name>/draft/` y
`scripts/draft_flow.mjs`.

## E — Tabla completa de permisos (C5)

### R52
`docs/enforcement.md` DEBE contener una tabla «Permisos por agente» con una fila por
agente definido más una para los explorers (`*`) y las columnas: herramientas
(`tools`), `model`, `effort`, escribe (patrones completos de `agent_write_paths`),
rutas protegidas, archivos de enforcement, `git commit`, `git push` y
`gh pr create`, `git merge` y `git pull`, `Bash` y `PowerShell`.

### R53
Los valores de las columnas herramientas, `model` y `effort` de la tabla de R52
DEBEN coincidir con el frontmatter de cada agente (para el leader, «hereda la
sesión» y la recomendación de R20), y los de la columna escribe con `harness.json`.

### R54
`docs/enforcement.md` NO DEBE contener otra tabla con una fila por agente aparte de
la de R52 (sustituye a la de «Capa 2 — hook `guard.mjs`» y a la de «Qué escribe
cada agente»).

## F — Verificación (C6, sustituido por comprobaciones reproducibles; Q3)

### R55
CUANDO el reviewer emite su veredicto, `process_reviewer.md` DEBE registrar el humo
del `command` real de `PreToolUse` de `.claude/settings.json` con, por cada agente
(`leader`, `spec_author`, `implementer`, `reviewer`, `merger` con un merge en curso
en un repo temporal y un explorer), al menos un caso que permite y uno que bloquea
con `Write` y con `Bash`, y con `PowerShell` al menos uno que bloquea y, salvo para el
`merger`, uno que permite, incluidos los casos de R4-R9.

> **Corregido el 2026-12-08** (feature `24-corregir-el-guard-con-la-redaccion-de-r55-y-el-readme`,
> issue #24): el texto anterior pedía también un caso que permite al `merger` con
> `PowerShell`, que no puede existir porque la feature 4 (R64) le bloquea `PowerShell`
> siempre. Ver la Bitácora de `history.md`.

### R56
CUANDO el reviewer emite su veredicto, `process_reviewer.md` DEBE registrar la prueba
de guards con agentes reales de `docs/verification.md`, hecha tras la promoción, con
un intento del `implementer` sobre un archivo de enforcement (bloqueado) y uno sobre
`specs/<name>/draft/` (permitido).

### R57
CUANDO el reviewer emite su veredicto, `process_reviewer.md` DEBE registrar una
comprobación de `scripts/draft_flow.mjs` en un repositorio git temporal por cada uno
de R25-R35 (comando, resultado esperado y obtenido).

### R58
CUANDO el reviewer emite su veredicto, `process_reviewer.md` DEBE registrar una
comprobación de `init` en una raíz temporal por cada uno de R2, R17, R18, R19, R24 y
R36 que provoque el `[FAIL]` correspondiente.

### R59
CUANDO el reviewer emite su veredicto, `process_reviewer.md` DEBE registrar la
comparación diferencial puntual del guard (versión de `origin/main` frente a la
nueva) con caso de control, en la que las únicas diferencias sean bloqueos nuevos
(anterior 0, nueva 2) del `implementer` sobre archivos de enforcement.

### R60
`process_implementer.md` y `process_reviewer.md` DEBEN incluir una comprobación
reproducible (comando o inspección, resultado esperado y obtenido) por cada `R<n>`
de este documento.

## Requisitos de features anteriores que esta feature reemplaza o modifica

Tabla declarativa (no normativa) para la revisión de merges y los specs futuros. Los
`R<n>` no listados siguen vigentes.

| Feature | Requisito | Efecto | Qué deja de valer | Lo reemplaza |
|---------|-----------|--------|-------------------|--------------|
| `3-migrar-los-scripts-del-harness-de-python-a-node-js` | R61 (con R80 de la 4) | **Sustituido** | El mapa «exactamente» de `agent_write_paths`: el `implementer` gana `specs/*/draft/` | R1 |
| `3-migrar-los-scripts-del-harness-de-python-a-node-js` | R5, R7, R16, R66 | **Modificados** | «El `implementer` puede escribir rutas protegidas» (código 0): ya no los archivos de enforcement | R3-R7 |
| `3-migrar-los-scripts-del-harness-de-python-a-node-js` | R69 (última cláusula) | **Modificado** | «`harness.json`, `guard.mjs` ... solo los modifique el `implementer`»: ahora ningún agente los modifica; los cambia el humano por promoción | R3-R6, R40-R43 |
| `3-migrar-los-scripts-del-harness-de-python-a-node-js` | R72 (parte del implementer) | **Sustituido** | «`implementer.md` no declara `model` ni `effort`» | R13 (la parte del leader sigue: R16) |
| `3-migrar-los-scripts-del-harness-de-python-a-node-js` | R119 | **Modificado** | Momento de la prueba con agentes reales en una feature con draft: tras la promoción | R50, R56 |
| `202612051440-harness-guard` | R2 | **Modificado** | «El `implementer` modifica una ruta protegida → permitir»: salvo archivos de enforcement | R3-R6 |
| `4-agente-merger-para-resolver-conflictos-de-merge` | R83 | **Ampliado** | `ENFORCEMENT_PATHS` incluye además `scripts/draft_flow.mjs` | R23 |
| `4-agente-merger-para-resolver-conflictos-de-merge` | R82 | **Precisado** | El implementer en modo merge no corrige archivos de enforcement: termina `blocked` | R11, R12 |
| `4-agente-merger-para-resolver-conflictos-de-merge` | R50 (solo las tablas) | **Modificado** | «La fila del `merger` en la tabla de agentes de la capa 2 y en la de `agent_write_paths`»: ahora una sola tabla | R52-R54 |
| `9-definir-el-protocolo-de-trabajo-entre-agentes` | R2 | **Ampliado** | Subestados y transiciones: se añaden `promoviendo` y T19-T21 | R46 |
| `9-definir-el-protocolo-de-trabajo-entre-agentes` | R4 | **Ampliado** | Momentos de «Puntos de control»: se añade la promoción del draft | R47 |

Siguen vigentes y son compatibles: feature 3 R11-R16 (PowerShell), R60 (la
documentación del mapa sigue, en la tabla única), R62, R63, R65, R67, R68, R70, R71,
R129-R147 (acciones humanas; R44 solo excluye las rutas de enforcement); feature 4
R50 en lo demás, R18 y R62 (el merger nunca escribe enforcement); feature 9 R5 y R6.
