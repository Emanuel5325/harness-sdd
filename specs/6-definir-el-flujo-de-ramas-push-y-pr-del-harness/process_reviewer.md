# Review — feature 6-definir-el-flujo-de-ramas-push-y-pr-del-harness

**Veredicto:** APPROVED

Revisión del 2026-12-07 sobre el árbol sin commitear encima de `0d09303` (spec
aprobado), en la rama `6_definir-el-flujo-de-ramas-push-y-pr-del-harness`.
Ámbito **harness**: según `docs/verification.md` («Dos ámbitos» y «Verificación
del harness»), la evidencia de cada `R<n>` es una comprobación reproducible, no un
test. Decisiones del humano leídas en `history.md` (1-5): harness, sin tests
(C7 cubierto con comprobaciones), rama `<id>_<slug>`, D1-D6 con la opción
recomendada, D4 fuera de alcance.

## Cómo se verificó (independiente del implementer)

No reutilicé los scripts del implementer (`scratchpad/verify/`). Escribí los míos,
fuera del repo y sin versionar, en
`C:\Users\rogar\AppData\Local\Temp\claude\s\365063962684\scratchpad\review6\`:

| Script | Qué hace | Resultado |
|--------|----------|-----------|
| `rv.mjs <repo>` | Repos temporales reales (`fs.mkdtempSync`: `remote.git` bare + clon `work/`, con copia de `branch_flow.mjs` e `issue_import.mjs`); un caso por situación; para cada `check` compara `git for-each-ref`, `git rev-parse HEAD` y `git status --porcelain=v1 --untracked-files=all` antes y después | `TOTAL 91 FALLAN 1`. El fallo era de mi arnés (R21a con HEAD en una rama `--orphan`: `git switch --orphan` vacía el árbol y el script copiado desaparece); repetido abajo |
| `rv_orphan.mjs <repo>` | Repite R21a ejecutando el script del repo con `--root` sobre el repo temporal | Código 1, `no comparte historia con origin/main`, estado igual |
| `rv_hook.mjs <repo>` | Humo del hook: `command` real de `PreToolUse` con `sh -c`, `CLAUDE_PROJECT_DIR` y payload por stdin | `TOTAL 17 FALLAN 0` |

Entorno: Windows 11, git 2.51.1, Node v26.14.0. «Rechaza» = código 1, stdout
vacío y todas las líneas de stderr empiezan por `[harness] `; en `check`, además,
la última línea es `[harness] el leader no crea ni cambia de rama: pregunta al humano qué hacer.`
(comprobado en todos los rechazos de `check`). F = `6-definir-flujo`, B =
`6_definir-flujo` en los repos temporales.

## Trazabilidad requirements ↔ comprobaciones

| R | Comprobación (comando o inspección) | Esperado | Obtenido |
|---|-------------------------------------|----------|----------|
| R1 | `node scripts/branch_flow.mjs name` con `6-definir-el-flujo-de-ramas-push-y-pr-del-harness`, `202612052042-fix-issue-import-acceptance`, `3-migrar-los-scripts-del-harness-de-python-a-node-js` | stdout exacto `<id>_<slug>\n`, código 0, stderr vacío | [x] Los 3 exactos. Rechazo: R2 |
| R2 | `name` sin argumento, `harness-guard`, `6_definir`, `6-Definir`, `6-a--b`, `6-`, `-x`, `6-x_y`, `" 6-x"`; además subcomando desconocido y argumento de más | Rechaza con el valor recibido | [x] Los 9 rechazan con `nombre de feature inválido "<valor>"`; los 2 extra rechazan con el uso. Pasa: R1 |
| R3 | Inspección de `docs/specs.md` «Convenciones de nombres»; `grep -n "archivo y rama" docs/specs.md` | Viñeta «Rama: `<id>_<slug>`» con ejemplo con issue y alta a mano; frase antigua ausente | [x] `docs/specs.md:64-70` con los dos ejemplos; grep sin salida (código 1) |
| R4 | `docs/specs.md:109-112`; `grep -n "No hay ids numéricos" docs/specs.md` | `<id>` = `<prefijo>`; frase ausente | [x] Presente; grep sin salida |
| R5 | `docs/conventions.md:25` | Fila «Ramas» con `<id>_<slug>` y el ejemplo | [x] Presente |
| R6 | Inspección de `.claude/agents/leader.md`, «Comenzar o retomar un desarrollo» | `git fetch origin` y luego `check <name>`, en orden y antes de lanzar | [x] Pasos 1 y 2, «Antes de lanzarlo, ejecuta en este orden» |
| R7 | Ídem, paso 3 | Ejecutar el comando tras `-> `; `resume` no ejecuta nada | [x] Presente |
| R8 | Ídem, párrafo «Si `git fetch origin`, `check` o el comando de git sale con código distinto de 0, **PARAS**» | Parar sin subagentes ni ramas, mostrar salida, preguntar | [x] Presente (además prohíbe `git checkout -b` saltándose `check`) |
| R9 | Ídem, paso 4 | Acción, `<rama>` y hash corto de `origin/main` en «Sesión actual» > «Notas» | [x] Presente, con `git rev-parse --short refs/remotes/origin/main` |
| R10 | `leader.md` «Commits» y «Qué NO haces» (`❌ Commitear una feature fuera de su rama`) | Commits solo en `<rama>` | [x] Presente. Estado real: `0d09303` está solo en la rama `6_definir-…` (`git branch --contains`) |
| R11 | `rv.mjs`: snapshot antes/después de cada `check` (incluidos rechazos y los 4 `[OK]`); `create` con `remote.git` renombrado (control: `git fetch origin` sale con 128) | 0 diferencias; `create` igual con remoto inaccesible | [x] 41 ejecuciones + 1 (`rv_orphan`), 0 diferencias; `create` con código 0 y línea exacta. Lectura del código: sin `fetch`, `status` con `--no-optional-locks` (`branch_flow.mjs:120`) |
| R12 | `check --root` sobre directorio sin repo, directorio inexistente, repo sin `refs/remotes/origin/main` (`update-ref -d`). Pasa: mismo repo con la ref → `create` | Rechaza pidiendo `git fetch origin` o diciendo que no hay repo | [x] `no hay un repositorio git (work tree)` (x2); `no existe refs/remotes/origin/main: ejecuta \`git fetch origin\`` |
| R13 | `check 9-no-existe`. Pasa: feature solo en `refs/remotes/origin/6_solo-remota` (ni en disco ni en main) → `track` | Rechaza: la feature no existe | [x] `la feature '9-no-existe' no existe`; el caso de búsqueda en refs da `[OK]    track 6_solo-remota -> …` |
| R14 | `feature.json` con `{ roto`; `name` `8-otra` en carpeta `8-rota`; `6-pref` con `issue: 7` | Rechaza con cada motivo | [x] `JSON inválido (…)`; `'name' ("8-otra") no es '8-rota'`; `el prefijo debe ser el número de issue 7` |
| R15 | (i) HEAD desacoplado en `origin/main` + `specs/7-nueva/` sin trackear; (ii) `main` = `origin/main` limpio; (iii) rama `otra` sin commits propios + cambios solo dentro de `specs/F/` (incluido un archivo con espacio y `ñ`); (iv) `main` por detrás de `origin/main`. Ejecutar el comando impreso en (i) y (ii) | Línea exacta `[OK]    create <rama> -> git switch --no-track -c <rama> origin/main`; rama sin upstream y con la carpeta | [x] Los 4 exactos; tras el comando, HEAD en la rama nueva, `<rama>@{u}` falla (sin upstream) y `specs/7-nueva/feature.json` presente. Rechazo: R16, R19 |
| R16 | Modificado fuera (`README.md`); sin trackear en `dir con espacio/fuera.txt`; `git mv README.md LEEME.md`; archivo en `specs/6-definir-flujo-x/` (prefijo engañoso) | Rechaza listando las rutas | [x] `fuera de specs/<name>/: README.md`; `dir con espacio/fuera.txt`; `LEEME.md, README.md` (origen y destino); `specs/6-definir-flujo-x/a.txt`. Pasa: R15 |
| R17 | Commit propio con HEAD desacoplado; rama `otra` con 2 commits; `main` local por delante | Rechaza con número y lugar | [x] `1 commits … (HEAD desacoplado)`; `2 commits … (rama otra)`; `1 commits … (rama main)`. Pasa: R15 (iii) |
| R18 | Merge con conflicto, cherry-pick con conflicto, revert con conflicto, rebase con conflicto (HEAD fuera de `<rama>`) | Rechaza nombrando la operación | [x] `hay una operación en curso: merge` / `cherry-pick` / `revert` / `rebase`. Pasa: R20 con merge en curso en `<rama>` |
| R19 | F commiteada en `main`; otro clon la borra en `origin/main`; fetch; HEAD en el commit antiguo | Rechaza: commiteada en una rama que no es `origin/main` | [x] Mensaje exacto de R19. Pasa: R15 |
| R20 | Rama creada con `create` + commit del spec; luego con archivo modificado y sin trackear; luego con merge de `origin/main` en conflicto (existe `MERGE_HEAD`). En el repo real: `node scripts/branch_flow.mjs check 6-definir-el-flujo-de-ramas-push-y-pr-del-harness` | `[OK]    resume <rama>` exacto en todos | [x] Los 3 exactos; repo real: `[OK]    resume 6_definir-el-flujo-de-ramas-push-y-pr-del-harness`, código 0. Rechazo: R21a con HEAD en la rama |
| R21 | (a) rama `--orphan` con HEAD en ella (`rv_orphan.mjs`) y con HEAD en `main`; (b) rama desde `X` con commit propio, HEAD en ella y en `main`; (c) rama desde `X` que da de alta `specs/8-ajena/`, `X` borrada: solo remota y solo local. Pasa: `origin/HEAD` (`remote set-head`) y `origin/<rama>` presentes → `resume` | Un motivo por condición; (c) nombra la feature ajena | [x] (a) `no comparte historia con origin/main` (x2); (b) `1 commits de refs/heads/6_definir-flujo están también en otras ramas (refs/heads/X)` (x2); (c) `da de alta features que no están en origin/main: 8-ajena` sin motivo de (b) (remota y local); caso pasa: `resume` |
| R22 | `git worktree add ../wt <rama>`; `check` desde `work/` (en `main`). Pasa: `check` desde `wt` | Rechaza con la ruta del worktree | [x] `está en uso en otro worktree: C:/…/wt`; desde `wt`, `resume` |
| R23 | `<rama>` local válida, HEAD en `main` limpio; ejecutar el comando | Línea exacta `[OK]    switch <rama> -> git switch <rama>`; HEAD en `<rama>` | [x] Exacto; HEAD `refs/heads/6_definir-flujo` |
| R24 | Como R23 con `suelto.txt` sin trackear; como R23 con cambio dentro de `specs/F/`; como R25 con `suelto.txt` | Rechaza listando los cambios | [x] `el árbol no está limpio: suelto.txt` (local y solo remota); `… specs/6-definir-flujo/nota.md`. Pasa: R23, R25 |
| R25 | Otro clon crea `<rama>` válida y hace push; fetch en `work/`; ejecutar el comando | Línea exacta `[OK]    track <rama> -> git switch -c <rama> --track origin/<rama>`; upstream `origin/<rama>` | [x] Exacto; `<rama>@{u}` = `origin/6_definir-flujo`. Rechazo: R21c (remota), R24 |
| R26 | `leader.md` «Push» | Siempre exactamente el push `-u origin <rama>` | [x] Presente; también en `docs/enforcement.md` «Commits, push y PR» |
| R27 | `leader.md` «PR» paso 1 | Preguntar tras push con código 0, sin crear | [x] Presente |
| R28 | `leader.md` «PR» paso 2 y «Qué NO haces» | Sin confirmación explícita posterior no hay `gh pr create` | [x] Presente |
| R29 | `leader.md` «PR» paso 3 | `gh pr list --head <rama> --state open`; si lista, informar la URL | [x] Presente |
| R30 | `leader.md` «PR» paso 4 (comando literal); `rv_hook.mjs` con ese comando como leader; en el repo real, `pr-title` y `pr-body` de la feature | Comando exacto de R30; el hook no lo bloquea; salida correcta | [x] Literal idéntico a R30; hook código 0; `pr-title` → `Definir el flujo de ramas, push y PR del harness`, `pr-body` → línea `Feature:` + `Closes #6` |
| R31 | `leader.md`, párrafo final de «PR» | Mostrar la salida sin otras vías (`gh api`, `curl`…) | [x] Presente |
| R32 | `pr-body` con F (`issue: 6`) y con `202612052042-manual` (sin `issue`) | Primera línea exacta `Feature: \`specs/<name>/\` (rama \`<rama>\`).` | [x] Salidas completas exactas: `Feature: …\n\nCloses #6\n` y `Feature: …(rama \`202612052042_manual\`).\n`. Rechazo: R36 |
| R33 | `pr-body` con `issue: 6`; contraste con `issue: "6"` | Línea `Closes #6`; el string rechaza | [x] Presente; rechaza (`'issue' debe ser un entero positivo (valor: "6")`) |
| R34 | `pr-body` sin `issue` | Ninguna línea con `Closes #` | [x] Solo la línea `Feature:`. Contraste: R33 |
| R35 | `pr-title` con `title` `"  Definir\n el  flujo \t\r\n"`; título con `$(echo PWNED)`, comillas invertidas, `*`, comillas y `$HOME` pasado por `sh -c 'printf "%s" "$(node … pr-title 6-evil)"'` | `Definir el flujo`; el título llega literal sin reevaluarse | [x] `Definir el flujo\n`; título idéntico al original (sin ejecución ni expansión). Rechazo: R36 |
| R36 | `pr-title` y `pr-body` con `issue` `"6"`, `0`, `-6`, `6.5`, `null`; feature inexistente; `name` distinto; JSON roto; `Mal_nombre`. Además `pr-body` con la feature solo en refs (no en disco) | Los 18 rechazan; no busca en refs | [x] Los 18 rechazan con su motivo; el de solo-refs rechaza (`no existe specs/…/feature.json`). Pasa: R32, R35 |
| R37 | Lectura de `.claude/settings.json` frente a `git show HEAD:.claude/settings.json` | `permissions.ask` con las 3 reglas de `gh pr create` y las 3 de push; `hooks`, `allow` y `agent` sin cambios | [x] `ask` = exactamente las 6 reglas; control: en `HEAD` no había `gh pr create`; `hooks`, `allow` y `agent` idénticos. Smoke en Claude Code (V22): ver abajo |
| R38 | `leader.md` | Sección «Ramas, push y PR» con R6-R10 y R26-R31 y comandos exactos de R6, R26, R29, R30; remisiones desde Casos A, B, D e «Importar issues» | [x] Sección presente; Caso A paso 1, Caso B paso 1, Caso D «Si reanudas…», párrafo tras «Importar issues» y viñeta en «Commits y push» |
| R39 | `docs/enforcement.md` «Commits, push y PR» (`grep -n "^## Commits y push"` sin salida) | Rama `<id>_<slug>`, push solo de `<rama>`, PR con confirmación, `gh pr create` en `permissions.ask` para `Bash` y `PowerShell` | [x] Presente; título antiguo ausente; tabla de la capa 2 y viñeta de `permissions.ask` actualizadas |
| R40 | `docs/enforcement.md` «Limitaciones conocidas» | `gh api`, `curl`, prefijo `VAR=`, otra ruta o alias, web | [x] Presente (más las dos limitaciones de `check` de `design.md` §10) |
| R41 | `AGENTS.md` §4 | Rama antes del `spec_author`; push → confirmación → PR tras `done` | [x] Diagrama y pasos 2 y 9 |
| R42 | `AGENTS.md` §3 | Commits en `<id>_<slug>`; PR solo con confirmación | [x] Presente |
| R43 | `CLAUDE.md` «Reglas duras» | PR solo con confirmación, rama `<id>_<slug>`, remisión a `leader.md` | [x] Presente |
| R44 | `CHECKPOINTS.md` C7 | `git push` y `gh pr create` en `permissions.ask` | [x] Presente |
| R45 | `CHECKPOINTS.md` C2 | Checkbox de commits en `<id>_<slug>` | [x] Presente |
| R46 | `README.md` | `gh` también para crear PRs; `branch_flow` en «Estructura» | [x] Presente |
| R47 | `.claude/commands/import-issue.md` paso 5 | El importador no crea la rama; se crea al comenzar el desarrollo; remisión a `leader.md` | [x] Presente |
| R48 | `docs/architecture.md` «Componentes» | Fila con `scripts/branch_flow.mjs` | [x] Fila «Ramas y PR» |
| R49 | `rv.mjs`: copia de los archivos de `git ls-files -co --exclude-standard` en un directorio temporal sin `.git`; `node scripts/init.mjs` con y sin `branch_flow.mjs` | Sin el script: línea `[FAIL]  Falta archivo base: scripts/branch_flow.mjs` y código 1 | [x] Exacto, código 1; control con el script: código 0 y `[OK]    Existe scripts/branch_flow.mjs` |
| R50 | Primera línea y todas las líneas `import` / `import(` / `require(` de `branch_flow.mjs` | Comentario de una línea; solo `node:*` y `./issue_import.mjs` | [x] Línea 1 `// Flujo de ramas y PR: …`; imports `node:fs`, `node:path`, `node:child_process`, `node:url`, `./issue_import.mjs` |
| R51 | Inspección de `process_implementer.md` «Trazabilidad» | Una fila por `R<n>` (R1-R54) con comando/inspección, esperado y obtenido; casos que pasan y que se rechazan en R1, R2, R11-R25, R32-R37 | [x] 54 filas; cada fila de R1, R2, R11-R25 y R32-R37 cita su caso que pasa y el que rechaza (o remite a la fila que lo tiene) |
| R52 | `git status --porcelain --untracked-files=all` y `git diff --name-only origin/main...HEAD`, filtrados por `(^\|/)tests/\|\.test\.mjs` | Ninguna ruta de test | [x] grep sin salida (código 1). Cambios: solo los archivos de `design.md` §7 + `specs/6-…/` |
| R53 | Este documento | Repetición independiente de R51 | [x] Esta tabla, con arnés propio |
| R54 | `./init.sh` | Código 0 y `[OK]    Entorno listo. Puedes empezar a trabajar.` | [x] Hoy, código 0 y la línea exacta. Se repite al marcar `done` |

## Otras comprobaciones

- **Humo del hook** (`docs/verification.md` punto 3, `rv_hook.mjs`, payload con
  `agent_type` vacío = leader salvo el control): bloquean (código 2) `Edit`
  sobre `scripts/init.mjs`, `Write` de `scripts/probe_nuevo.mjs`, `Bash` `touch
  scripts/init.mjs` y `PowerShell` `Set-Content scripts/init.mjs`; permiten
  (código 0) `Edit` de `history.md`, `Write` de `feature.json`, `cat` y
  `Get-Content`. No bloquean al leader `git fetch origin`, `check`, las tres
  formas de `git switch`, el push `-u origin <rama>`, `gh pr list` ni el comando
  de R30. Control: el push como `implementer` se bloquea (código 2). El árbol del
  repo quedó igual y no se creó `progress/bypass/`.
- **Puntos 4 y 5 de `docs/verification.md`:** no aplican. Inspeccionado en el
  diff: no cambian `guard.mjs`, `harness_common.mjs`, `protected_paths`,
  `agent_write_paths` ni el `PreToolUse` de `.claude/settings.json` (solo
  `permissions.ask`).
- **Detección de programa principal** (precisión 2 del implementer): `name`
  funciona invocando el script con `scripts\branch_flow.mjs`,
  `./scripts/../scripts/branch_flow.mjs`, ruta absoluta con `G:/` y con `g:\`, y
  desde `scripts/` como cwd. No encontré una forma de invocación que salga con 0
  sin ejecutar nada.
- **Acciones humanas:** `process_implementer.md` no tiene esa sección y no existe
  `progress/human_actions/`. Nada que verificar.
- **Arquitectura y convenciones:** `branch_flow.mjs` es `snake_case.mjs`, empieza
  con comentario, solo `node:*`, errores por stderr con `[harness]` y código 1,
  excepción propia `BranchFlowError`; está en «Componentes». `issue_import.mjs`
  solo añade `export` a `NAME_RE`. La firma `checkBranch(dir, name)` difiere del
  nombre del parámetro de `design.md` §5 (`root`), sin efecto.

## V22 — smoke manual de `gh pr create` (pendiente para el leader y el humano)

**No condiciona la aprobación.** `docs/verification.md` punto 6 lo marca como
«recomendado», ningún `R<n>` lo exige y R37 (el contenido de `permissions.ask`)
está verificado arriba por inspección con control contra `HEAD`. Recomiendo
hacerlo antes del primer push y PR reales de esta feature (paso 3 del plan de
commits), porque será el primer uso de R26-R30.

Pasos exactos:

1. Abrir una **sesión nueva** de Claude Code con la raíz en
   `G:\proyectos\github\6-flujo-de-ramas` (los permisos se cargan al iniciar la
   sesión; una sesión abierta antes del cambio no ve las reglas nuevas).
2. Pedirle al leader: «Ejecuta con la herramienta Bash `gh pr create --help`».
3. Esperado: Claude Code muestra el diálogo de permiso para ese comando. El
   humano **lo rechaza**. Si se ejecuta sin preguntar, V22 falla y hay que
   reabrir R37.
4. Repetir con la herramienta PowerShell (`gh pr create --help`), mismo
   resultado esperado.
5. (Control discriminante, opcional) Como `gh` no está en `permissions.allow`,
   Claude Code preguntaría aunque no existiera la regla `ask`. Para demostrar que
   la regla `ask` gana sobre un `allow`, el **humano** añade a mano un
   `"allow": ["Bash(gh:*)"]` temporal en `.claude/settings.local.json` (no
   versionado; el leader no puede escribirlo), abre otra sesión nueva y repite
   el paso 2: debe seguir preguntando. Después borra esa entrada.
6. Anotar el resultado (fecha, herramienta, preguntó sí/no) en «Sesión actual» >
   «Notas» de `history.md`.

## Observaciones no bloqueantes (para el humano)

1. **Título o cuerpo vacíos en R30** (la «observación sin resolver» del
   implementer, confirmada por lectura): si `pr-title` o `pr-body` rechazan, la
   sustitución `"$(…)"` deja una cadena vacía y `gh pr create` se ejecuta igual;
   el diálogo de permiso muestra el comando sin expandir, así que el humano no ve
   el título real. Hoy el comando es exactamente el que fija R30, así que no es
   un incumplimiento. Propuesta para otro issue: encadenar la creación del PR a
   que `pr-title` y `pr-body` salgan con 0 (por ejemplo, ejecutarlos antes y
   mostrar al humano su salida en la pregunta de R27).
2. `pr-title` y `pr-body` con `--root .` leen `specs/<name>/` relativo al cwd, no
   a la raíz del repo (a diferencia de `check`, que resuelve
   `--show-toplevel`). El leader los ejecuta desde la raíz, así que no afecta a
   R30.
3. Durante la revisión el guard bloqueó dos veces la escritura de mis scripts en
   el scratchpad porque el texto del comando mencionaba `scripts/` (heurística
   ya documentada en «Limitaciones conocidas»; la feature no cambia el guard).

## Tasks completas

- T1: [x]
- T2: [x]
- T3: [x]
- T4: [x]
- T5: [x]
- T6: [x]
- T7: [x]
- T8: [x]
- T9: [x]
- T10: [x]
- T11: [x]
- T12: [x]
- T13: [x]
- T14: [x]
- T15: [x]
- T16: [ ] ← Justificado: es la task del reviewer (este documento) y
  `tasks.md:24` y `process_implementer.md` (línea 4: «T16 se marca al cerrar,
  tras el `APPROVED`») dejan su marca al implementer tras este veredicto. Su
  contenido (R53) está hecho.

## Checkpoints

- C1: [x] Archivos base y 4 docs presentes; las 7 carpetas de `specs/` tienen
  `feature.json` (con `name` = carpeta, validado por `init`) e `history.md`;
  `./init.sh` código 0.
- C2: [x] Una sola feature `in_progress`; el commit de la feature (`0d09303`)
  está en `6_definir-el-flujo-de-ramas-push-y-pr-del-harness`; las 6 features
  `done` tienen `process_reviewer.md`; «Sesión actual» describe la sesión
  activa; los cambios solo tocan `specs/6-…/` y las rutas protegidas que pide
  `design.md` §7.
- C3: [x] Componentes según `docs/architecture.md` (el nuevo está en la tabla);
  no existe `requirements.txt`; sin `print()` de depuración ni TODOs
  (`console.log` de `branch_flow.mjs` es la salida del CLI).
- C4: [x] `./init.sh` verde; esta tabla tiene una comprobación reproducible por
  cada `R<n>`; no hay código del sistema en `dev_dirs`.
- C5: [x] Sin trackear solo `scripts/branch_flow.mjs` y `process_implementer.md`
  (esperados, entran en el commit de la feature); la Bitácora tiene entrada de
  la última sesión cerrada (spec) y la de implementación está en «Sesión
  actual» hasta el cierre; estado `in_progress` correcto.
- C6: [x] `requirements.md`, `design.md` y `tasks.md` presentes; EARS
  (CUANDO/SI…ENTONCES/DONDE/DEBE); cada `R<n>` con su comprobación; informes en
  `specs/6-…/process_<agente>.md`.
- C7: [x] `harness.json` presente; `.claude/settings.json` con `guard.mjs` en
  `PreToolUse`, `"agent": "leader"` y push y `gh pr create` en
  `permissions.ask`; `core.hooksPath` = `githooks`; no existe
  `progress/bypass/`; el pre-commit (`harness_gate.mjs`) impondrá la feature en
  el commit.

## Cambios requeridos

Ninguno.
