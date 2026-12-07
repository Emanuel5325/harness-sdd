# Design — 6-definir-el-flujo-de-ramas-push-y-pr-del-harness

> Ámbito: harness, sin tests permanentes. Las decisiones abiertas están en §12.
> Requirements y tasks siguen la opción recomendada de cada una.

## 1. Ámbito y verificación

Es harness por decisión del humano (2026-12-07). La evidencia es la de
`docs/verification.md`, «Verificación del harness»:

1. `./init.sh` en verde.
2. Checklist reproducible por `R<n>` (§11), anotado por el implementer en
   `process_implementer.md` y repetido por el reviewer en `process_reviewer.md`.
3. Humo del hook (V27).

El criterio C7 pide tests. Se traduce en comprobaciones reproducibles (R51-R53),
por la decisión 3 del humano.

No cambian `.claude/hooks/guard.mjs`, `scripts/harness_common.mjs`,
`protected_paths`, `agent_write_paths` ni el `PreToolUse` de
`.claude/settings.json`. Por eso **no** hacen falta la comparación diferencial
(punto 4) ni la prueba de guards con agentes reales (punto 5). En
`.claude/settings.json` solo cambia `permissions.ask`, que no está en la lista del
punto 5. Para ese cambio se recomienda el smoke manual en Claude Code (punto 6,
V22).

## 2. Estado actual

- No hay reglas para crear la rama ni el PR. El push del leader está en
  `permissions.ask` (`Bash(git push:*)`, `Bash(git push)`, `PowerShell(git push*)`)
  y `leader.md` exige `Closes #<issue>` en el commit o en el PR que cierra la
  feature.
- `docs/specs.md` dice que `<name>` se usa «en nombres de carpeta, archivo y
  rama». Con la decisión 4 del humano la rama deja de ser `<name>`.
- `NAME_RE` (`scripts/issue_import.mjs`) ya garantiza que `<name>` no contiene
  `_`. Por eso `<id>_<slug>` se separa sin ambigüedad en el primer `_`, y una rama
  de feature nunca se confunde con un `name`.
- Las ramas remotas antiguas no siguen ninguna convención: `3_node`,
  `4-merger-agent`, `5-normalizar-feature-json`, `github-issue-import`… Esta
  feature ya trabaja en `6_definir-el-flujo-de-ramas-push-y-pr-del-harness`, creada
  por el leader desde `origin/main` (`40d0584`).
- El checkout principal (`harness-sdd`) está en HEAD desacoplado y esta feature
  está en un worktree. Los dos son casos reales que el flujo tiene que cubrir.

## 3. Inventario: dónde el harness define o asume la rama, el id o el prefijo

| Sitio | Hoy | En esta feature |
|-------|-----|-----------------|
| `docs/specs.md`, «Convenciones de nombres» | `<name>` «se usa en nombres de carpeta, archivo y rama» | Rama `<id>_<slug>` con ejemplos (R3) |
| `docs/specs.md`, párrafo «No hay ids numéricos…» | Choca con el término `<id>` del flujo de ramas | Se define `<id>` = `<prefijo>` (R4) |
| `docs/conventions.md`, tabla «Nombres» | Sin fila de ramas | Fila «Ramas» (R5) |
| `scripts/issue_import.mjs` `NAME_RE`, `featureName`, `nameErrors` | Definen `<n>-<slug>` y validan el prefijo | Solo se exporta `NAME_RE`, que `branch_flow` reutiliza (§5) |
| `.claude/agents/leader.md` | Sin reglas de rama ni de PR | Sección «Ramas, push y PR» (R38) |
| `.claude/commands/import-issue.md` | No menciona la rama | El importador no crea la rama (R47) |
| `docs/enforcement.md` | Push con `ask`, sin PR | «Commits, push y PR» y limitaciones (R39, R40) |
| `AGENTS.md` §3 y §4 | Sin rama ni PR | R41, R42 |
| `CLAUDE.md` | Sin rama ni PR | R43 |
| `CHECKPOINTS.md` C2 («en esta rama») y C7 | Asumen una feature por rama; solo `git push` en `ask` | R44, R45 |
| `README.md` | `gh` «solo para importar issues»; lista de scripts | R46 |
| `docs/architecture.md`, «Componentes» | Sin el script nuevo | R48 |
| `scripts/init.mjs` `BASE_FILES` | Sin el script nuevo | R49 |
| `docs/specs.md`, regla «una feature por rama/sesión»; `scripts/init.mjs`, «features en in_progress en esta rama» | Ya son coherentes con una rama por feature | Sin cambios |
| `.claude/commands/sync-main.md`, paso 3 | Deduce `<name>` de las carpetas `specs/` que cambian, no del nombre de rama | **Fuera de alcance** (§8.3) |
| `scripts/harness_gate.mjs`, `githooks/`, `.github/workflows/harness.yml` | No miran el nombre de rama | **Fuera de alcance** (§8.1, D4) |
| `.claude/hooks/guard.mjs` | No mira ramas ni `gh` | **Fuera de alcance** (§8.2, D5) |
| Ramas remotas antiguas | Nombres libres | **Fuera de alcance** (§8.4) |

## 4. Flujo

```
/import-issue <n>  (o alta a mano)
   └─ crea specs/<name>/ en el checkout actual, sin rama        ← la carpeta puede existir antes que la rama
leader: comenzar el desarrollo (Caso A) o retomarlo (Casos B y D)
   ├─ git fetch origin
   ├─ node scripts/branch_flow.mjs check <name>
   │     ├─ [OK] create|switch|track|resume …  → el leader ejecuta el comando tras "-> "
   │     └─ [harness] …  (código 1)            → el leader para y pregunta al humano
   ├─ anota acción, rama y origin/main en history.md
   └─ lanza spec_author / implementer
commits del leader (spec aprobado, feature done): siempre en <rama>
push (solo si el humano lo pide o lo confirma; ask de Claude Code): git push -u origin <rama>
   └─ el leader pregunta «¿creo el PR?»
        ├─ no → fin
        └─ sí → gh pr list --head <rama> --state open
                 ├─ ya hay PR → informa la URL
                 └─ gh pr create --base main --head <rama> --title "$(… pr-title)" --body "$(… pr-body)"   (ask de Claude Code)
```

La rama se crea al comenzar la fase de spec (D2), así que el commit del spec
aprobado ya va en `<rama>`. El leader crea o cambia la rama **en el worktree
actual**. Crear un worktree por feature lo decide el humano (§8.5).

Casos que pidió considerar el leader:

| Situación al comenzar | Resultado de `check` |
|-----------------------|----------------------|
| HEAD desacoplado en `origin/main` (o en un ancestro) y la carpeta de la feature sin trackear | `create`. La carpeta sin trackear pasa a la rama nueva con `git switch` |
| En `main` local igual a `origin/main` o por detrás, con cambios solo en `specs/<name>/` | `create` |
| En otra rama sin commits propios (`origin/main..HEAD` vacío) | `create` |
| En otra rama con commits propios, o HEAD desacoplado con commits que no están en `origin/main` | Rechaza (R17, D3). Puede ser otro desarrollo en este worktree, o haber commits que quedarían huérfanos |
| Cambios sin commitear fuera de `specs/<name>/` | Rechaza (R16). `git switch` se los llevaría a la rama nueva |
| Merge, rebase, cherry-pick o revert en curso | Rechaza (R18) |
| Carpeta de la feature commiteada en una rama que no es `origin/main` | Rechaza (R19, y normalmente también R17). La rama nueva no la tendría |
| Ya en `<rama>` y parte de `origin/main` | `resume`, aunque haya cambios o un merge en curso (R20) |
| `<rama>` existe y no parte de `origin/main` | Rechaza (R21) y no la toca. Es el criterio C2 |
| `<rama>` existe en otro worktree | Rechaza con la ruta del worktree (R22) |
| `<rama>` existe en local, árbol limpio | `switch` (R23) |
| `<rama>` solo en `origin` (otra máquina) | `track` (R25) |

## 5. Script nuevo `scripts/branch_flow.mjs`

Node >= 20, solo `node:*` y `./issue_import.mjs` (R50). Llama a `git` con
`spawnSync("git", args, { cwd: root, encoding: "utf8" })`, sin shell. Es **de solo
lectura**: no ejecuta `git fetch` ni ninguna orden que escriba. `git status` va con
`--no-optional-locks` para no refrescar el índice (R11).

### CLI

```
node scripts/branch_flow.mjs name <name>
node scripts/branch_flow.mjs check <name> [--root <dir>]
node scripts/branch_flow.mjs pr-title <name> [--root <dir>]
node scripts/branch_flow.mjs pr-body <name> [--root <dir>]
```

Códigos de salida: 0 si todo va bien y 1 si rechaza («rechazar» en el glosario de
`requirements.md`). Un subcomando desconocido o sin argumentos rechaza con el uso.
Cualquier excepción inesperada o fallo imprevisto de `git` se captura en `main`. El
script rechaza entonces con `[harness] error inesperado: <mensaje>` (fail-closed:
el leader para).

### Firmas

```js
// Rechazo de branch_flow (motivos para stderr).
export class BranchFlowError extends Error {}

/** "<id>_<slug>" a partir de un name con la forma NAME_RE. Lanza BranchFlowError si no la cumple. R1, R2 */
export function branchName(name)

/** Primer feature.json encontrado: disco, refs/heads/<rama>, refs/remotes/origin/<rama>, refs/remotes/origin/main.
 *  Devuelve { text, source } o null. R13 */
export function readFeature(root, name, branch)

/** Motivos por los que `ref` no parte de origin/main (condiciones a, b, c). [] si parte. R20, R21, R23, R25 */
export function startsFromMain(root, ref, name, branch)

/** { ok: true, action, branch, command } | { ok: false, reasons: string[] }. R11-R25 */
export function checkBranch(root, name)

/** Título del PR en una línea. R35, R36 */
export function prTitle(root, name)

/** Cuerpo del PR. R32-R34, R36 */
export function prBody(root, name)

export function main(argv) // devuelve el código de salida
```

`scripts/issue_import.mjs` solo cambia en una cosa: `const NAME_RE` pasa a
`export const NAME_RE`. `branch_flow` importa `NAME_RE` y `nameErrors`.

### Algoritmo de `check`

Los motivos se **acumulan**, para que el humano los vea todos. La última línea de
un rechazo es siempre
`[harness] el leader no crea ni cambia de rama: pregunta al humano qué hacer.`

1. `branch = branchName(name)`. Si lanza, rechaza (motivo de R2).
2. `git rev-parse --show-toplevel` y `git show-ref --verify --quiet refs/remotes/origin/main`.
   Si falla alguno, rechaza (R12).
3. `readFeature`. Si devuelve `null`, rechaza (R13). Si el JSON no es válido, el
   `name` no coincide o `nameErrors` da algún motivo, rechaza (R14).
4. Estado: `onBranch` (`git symbolic-ref -q HEAD`), `local`
   (`show-ref refs/heads/<rama>`) y `remote` (`show-ref refs/remotes/origin/<rama>`).
5. **`onBranch`**: con `startsFromMain(refs/heads/<rama>)` vacío, sale `resume`
   (R20). Si no, rechaza (R21). No mira el árbol ni las operaciones en curso.
6. **Si no está en la rama**, siempre se comprueba:
   - la operación en curso: `git rev-parse --git-path` de cada marcador más
     `fs.existsSync` (R18);
   - `git rev-list refs/remotes/origin/main..HEAD`. Si imprime algo, añade el
     motivo de R17 con el número de commits y `HEAD desacoplado` o
     `rama <actual>`.
7. **`local`**: el worktree que la usa, sacado de `git worktree list --porcelain`
   comparando rutas normalizadas (R22); `startsFromMain(refs/heads/<rama>)` (R21);
   y un árbol no limpio (R24). Sin motivos, sale `switch` (R23).
8. **Si no, `remote`**: `startsFromMain(refs/remotes/origin/<rama>)` (R21) y un
   árbol no limpio (R24). Sin motivos, sale `track` (R25).
9. **Si no** (la rama no existe): los cambios del árbol fuera de `specs/<name>/`
   (R16). Después, si la feature es trasladable:
   `git cat-file -e refs/remotes/origin/main:specs/<name>/feature.json`, o el
   archivo existe en disco y `git cat-file -e HEAD:specs/<name>/feature.json`
   falla. Si no lo es, añade el motivo de R19. Sin motivos, sale `create` (R15).

Los cambios del árbol salen de
`git --no-optional-locks status --porcelain=v1 -z --untracked-files=all`. En las
entradas `R`/`C` el campo siguiente separado por NUL es la ruta de origen, y
cuenta también.

Salidas exactas en stdout:

```text
[OK]    create <rama> -> git switch --no-track -c <rama> origin/main
[OK]    switch <rama> -> git switch <rama>
[OK]    track <rama> -> git switch -c <rama> --track origin/<rama>
[OK]    resume <rama>
```

`--no-track` evita que `git switch -c … origin/main` configure `origin/main` como
upstream de la rama. El upstream correcto lo fija después `git push -u origin <rama>`
(R26).

### `startsFromMain(root, ref, name, branch)` — definición D1

- **(a)** Si `git merge-base refs/remotes/origin/main <ref>` falla, el motivo es
  `<ref> no comparte historia con origin/main` y la función devuelve sin mirar
  (b) ni (c).
- **(b)** `S = git rev-list refs/remotes/origin/main..<ref>`. `otras` =
  `git for-each-ref --format=%(refname) refs/heads refs/remotes`, sin
  `refs/heads/<rama>`, `refs/remotes/origin/<rama>` ni `refs/remotes/origin/HEAD`.
  Después, `T = git rev-list --stdin` con `<ref>`, `--not`,
  `refs/remotes/origin/main` y las `otras` por stdin. Si `|T| < |S|`, el motivo es
  `<k> commits de <ref> están también en otras ramas (<lista de hasta 3 refs>)`.
  Las refs salen de `git for-each-ref --contains <primer commit compartido>` sin
  las excluidas.
- **(c)** `git log --no-renames --diff-filter=A --name-only --format= refs/remotes/origin/main..<ref> -- specs`.
  Las rutas `specs/<x>/feature.json` con `<x> ≠ <name>` dan el motivo
  `<ref> da de alta features que no están en origin/main: <x>, …`.

Los commits de merge no muestran diff en `git log` sin `-m`. Un merge de
`origin/main` (`/sync-main`) no aporta nada a (b) ni a (c). Los commits de otra
rama que se fusionó sí están en `origin/main..<ref>` y se detectan.

### `pr-title` y `pr-body`

Leen solo `<root>/specs/<name>/feature.json` del disco: al crear el PR, el leader
está en la rama. Validan la forma de `<name>`, el JSON, que `name === <name>` y,
si hay `issue`, que sea un entero positivo (R36).

```text
Feature: `specs/<name>/` (rama `<rama>`).

Closes #<issue>
```

La línea en blanco y `Closes #<issue>` solo aparecen si hay `issue` (R33, R34).
`pr-title` imprime `title.replace(/\s+/g, " ").trim()` (R35).

**Inyección.** `title` viene del título del issue y es dato. Con
`--title "$(node … pr-title <name>)"` la shell no vuelve a evaluar el resultado de
la sustitución entre comillas dobles: ni `$(…)`, ni comillas invertidas, ni
comodines. El leader nunca copia el título a mano dentro del comando.

### Errores

`BranchFlowError` es nueva y propia del script, como `IssueImportError` en el
importador. No se reutilizan excepciones de otros módulos.

## 6. Permisos y documentación

### `.claude/settings.json` (R37)

```json
"ask": [
  "Bash(git push:*)",
  "Bash(git push)",
  "PowerShell(git push*)",
  "Bash(gh pr create:*)",
  "Bash(gh pr create)",
  "PowerShell(gh pr create*)"
]
```

Claude Code evalúa los permisos en cada llamada a herramienta, también en la de un
subagente. Una regla `ask` tiene prioridad sobre `allow`. Así la confirmación queda
impuesta por Claude Code y no depende de que el leader siga sus instrucciones.
Esto es el «permisos» del criterio C5. Los huecos van en R40.

### `.claude/agents/leader.md` (R38)

Sección nueva **«Ramas, push y PR»**, después de «Importar issues»:

- **Nombre:** `<id>_<slug>`. `node scripts/branch_flow.mjs name <name>` lo calcula.
- **Comenzar o retomar** (R6-R9): los comandos de R6, qué hacer con cada acción de
  `check` (R7), parar ante cualquier fallo (R8) y la nota en `history.md` (R9).
  Prohibido usar `git checkout -b` o crear la rama a mano saltándose `check`.
- **Commits** (R10): solo en `<rama>`.
- **Push** (R26): solo si el humano lo pide o lo confirma, y siempre
  `git push -u origin <rama>`. Ni `main` ni otras refs.
- **PR** (R27-R31): la pregunta, la confirmación explícita, `gh pr list`, el
  comando exacto de R30 y la prohibición de otras vías. La confirmación del humano
  se anota en `history.md`, como dice «Decisiones del humano».

Más cambios:

- Casos A, B y D: un paso inicial «Comprueba la rama (sección "Ramas, push y PR")».
- «Importar issues»: el importador no crea la rama, y la carpeta puede quedar sin
  trackear hasta comenzar el desarrollo.
- «Commits y push»: remite a la sección nueva y conserva `Closes #<issue>`.
- «Qué NO haces»: dos viñetas nuevas, «Crear un PR sin confirmación del humano» y
  «Commitear una feature fuera de su rama».

### Resto de documentos

| Archivo | Cambio | R |
|---------|--------|---|
| `docs/enforcement.md` | «Commits y push» pasa a «Commits, push y PR», con el contenido de R39. Tabla de la capa 2, columna `git push` de la fila del leader: «⚠️ pide confirmación (también `gh pr create`)». Viñeta de `permissions.ask` ampliada. «Limitaciones conocidas»: viñeta de R40 | R39, R40 |
| `AGENTS.md` | §3: la viñeta «Solo el leader hace commits…» añade la rama y el PR con confirmación. §4: diagrama y pasos con «rama `<id>_<slug>`» antes del spec_author y «push → ¿PR? → PR» tras `done` | R41, R42 |
| `CLAUDE.md` | «Reglas duras»: una viñeta de rama y PR con remisión a `leader.md` | R43 |
| `CHECKPOINTS.md` | C7: «`git push` y `gh pr create` en `permissions.ask`». C2: checkbox nuevo «Los commits de la feature trabajada están en su rama `<id>_<slug>`» | R44, R45 |
| `README.md` | Requisitos: `gh` para `/import-issue` y para crear PRs. Estructura: `scripts/` incluye `branch_flow` | R46 |
| `.claude/commands/import-issue.md` | Paso 5: el importador no crea la rama; se crea al comenzar el desarrollo (`leader.md`) | R47 |
| `docs/architecture.md` | Fila nueva en «Componentes»: «Ramas y PR \| `scripts/branch_flow.mjs`, `permissions.ask` de `.claude/settings.json` \| Nombre de rama, comprobación antes de crear o cambiar de rama, título y cuerpo del PR» | R48 |
| `docs/specs.md` | «Convenciones de nombres»: viñeta «Rama: `<id>_<slug>`» con los ejemplos `6_definir-el-flujo-de-ramas-push-y-pr-del-harness` y `202612052042_fix-issue-import-acceptance`, y la explicación del `_`. La frase de `[a-z0-9-]` pasa a «… nombres de carpeta y archivo, y en la rama derivada». El párrafo «No hay ids numéricos…» pasa a «No hay un campo de id: el `<id>` de una feature es el prefijo de su `name`…» | R3, R4 |
| `docs/conventions.md` | Fila «Ramas \| `<id>_<slug>` (prefijo de la feature, `_`, slug) \| `6_definir-el-flujo-de-ramas-push-y-pr-del-harness`» | R5 |
| `scripts/init.mjs` | `"scripts/branch_flow.mjs"` en `BASE_FILES`, después de `scripts/issue_import.mjs` | R49 |

## 7. Archivos

### Crear (ruta protegida, implementer)

- `scripts/branch_flow.mjs` (§5).

### Modificar (rutas protegidas, implementer)

`scripts/issue_import.mjs` (solo el `export`), `scripts/init.mjs`,
`.claude/settings.json`, `.claude/agents/leader.md`,
`.claude/commands/import-issue.md`, `docs/enforcement.md`, `docs/specs.md`,
`docs/conventions.md`, `docs/architecture.md`, `AGENTS.md`, `CLAUDE.md`,
`CHECKPOINTS.md`, `README.md`.

### Sin cambios (justificado)

- `.claude/hooks/guard.mjs` y `scripts/harness_common.mjs`: ver §8.2.
  `ENFORCEMENT_PATHS` tampoco cambia, porque `init` no importa ni ejecuta
  `branch_flow.mjs`: solo comprueba que existe. Si en el futuro lo importa, habrá
  que añadirlo (`docs/enforcement.md`).
- `scripts/harness_gate.mjs`, `githooks/*`, `.github/workflows/harness.yml`: §8.1.
- `.claude/commands/sync-main.md`: §8.3.
- `.claude/agents/{spec_author,implementer,reviewer,merger}.md`: §8.2.
- `docs/verification.md`: la regla de evidencia del harness no cambia.

### Plan de commits del leader

1. Spec aprobado: `specs/6-…/` en `6_definir-el-flujo-de-ramas-push-y-pr-del-harness`.
2. Feature `done`: rutas protegidas + `specs/6-…/`, con `Closes #6`. El pre-commit
   exige exactamente una carpeta de `specs/` en `in_progress`/`done`, y la cumple.
3. Con permiso del humano: push y PR con el flujo nuevo. Es el primer uso real de
   R26-R30.

## 8. Fuera de alcance (explícito)

1. **Imponer el nombre de rama en el pre-commit o en la CI (D4).** Exige definir a
   qué feature pertenece un commit o un PR que toca varias carpetas de `specs/`. El
   PR #16 tocó seis `feature.json`. También exige cambiar `harness_gate.mjs` y la
   CI, con su propia verificación. En esta feature el nombre se impone con `check`
   y con las instrucciones. Se propone un issue aparte.
2. **Que el guard bloquee `gh pr create` a los subagentes (D5).** Tocar
   `guard.mjs` obliga a la comparación diferencial y a la prueba con agentes reales
   (`docs/verification.md`, puntos 4 y 5). `permissions.ask` ya pide confirmación
   al humano en cualquier llamada, también en la de un subagente. Por la misma
   razón no se tocan las reglas duras de los subagentes.
3. **Que `/sync-main` deduzca `<name>` del nombre de rama.** Hoy lo deduce de las
   carpetas `specs/` que cambian respecto de `origin/main`. Con una rama recién
   creada y sin commits pregunta al humano, que es seguro. Cambiarlo es otra mejora.
4. **Renombrar las ramas remotas antiguas** (`3_node`, `4-merger-agent`…). Ya están
   fusionadas, y renombrarlas rompería las referencias de sus PRs.
5. **Crear un worktree por feature.** El leader crea o cambia la rama en el
   worktree actual. Usar otro worktree lo decide el humano. Si la carpeta se creó
   en otro worktree, `check` no la encuentra y rechaza (R13).
6. **Borrar la rama tras el merge, `gh pr merge` o revisar el PR en GitHub.**
7. **Que el importador cree la rama o imprima su nombre** (alternativa de D2).

## 9. Alternativas descartadas

- **A1. Un script que también crea la rama.** Mezcla la comprobación con el efecto.
  Además, el humano y los permisos verían `node …` en lugar del comando de git real.
  Con un `check` de solo lectura cada caso se comprueba en un repo temporal sin
  efectos, y el leader ejecuta un comando de git visible y exacto.
- **A2. Un script que ejecuta `gh pr create` con `spawnSync`.** El permiso `ask`
  de Claude Code coincide con el comando de la herramienta (`node …`), no con lo que
  lance el script por dentro. Esquivaría la confirmación de C5.
- **A3. Solo instrucciones en `leader.md`, sin script.** No es reproducible e
  incumple «Imponer, no pedir» (`docs/architecture.md`, principio 3). Además, C7
  pide verificar la validación del nombre.
- **A4. Poner `branchName` y `check` en `issue_import.mjs`.** `init` importa ese
  módulo y es de enforcement: un fallo en la lógica de git rompería `init` y el
  merger no podría resolver sus conflictos. Mezclaría además la importación de
  issues con el flujo de git.
- **A5. Copiar `NAME_RE` en `branch_flow.mjs`.** Las dos copias podrían divergir.
  Exportarla es un cambio de una palabra.
- **A6. «Parte de `origin/main`» = `git merge-base --is-ancestor origin/main <rama>`.**
  Eso mide si la rama está al día, no de dónde parte. Obligaría a sincronizar antes
  de cada reanudación. `git merge-base --fork-point` depende del reflog local y no
  es reproducible entre clones.
- **A7. Mantener la rama `<name>` o usar `<id>_<name>`.** El humano lo descartó
  (decisión 4): `<id>_<name>` repite el id.
- **A8. `git checkout -b`.** El guard analiza `git checkout` en busca de rutas, y
  `git switch` deja explícita la intención.
- **A9. Cuerpo del PR con `--body-file` en un archivo temporal.** Exige una ruta
  literal fuera del repo (el guard trata como del repo un destino con variable sin
  expandir). Con `"$(…)"` el resultado tampoco se reevalúa y no deja archivos.
- **A10. Un `[WARN]` de `init` si la rama no coincide con la feature.** `init` se
  ejecuta en cualquier rama (`main`, HEAD desacoplado, durante `/sync-main`) y el
  aviso sería ruido.

## 10. Riesgos y limitaciones

| Riesgo | Impacto | Mitigación |
|--------|---------|------------|
| Huecos de `permissions.ask`: `gh api`, `curl`, `GH_X=1 gh pr create`, `gh.exe`, alias, la web | Un PR sin confirmación | R31 prohíbe otras vías. Se documentan en «Limitaciones conocidas» (R40) |
| Falso positivo de (b): una rama de respaldo creada desde `<rama>`, o `<rama>` fusionada en otra rama sin fusionar | `check` rechaza y el leader pregunta | Fallo seguro (preguntar). Documentado |
| (c) no detecta una base con commits de una rama ya borrada que no dan de alta features | Una rama mal basada pasa | Limitación documentada. La CI sigue revisando el PR |
| `<rama>` local y `origin/<rama>` divergentes | El push se rechaza por no ser fast-forward | Sin force push (regla vigente). El leader muestra el error y pregunta (R8 por analogía, R31) |
| `git switch` no existe en git < 2.23 | El comando falla | R8: el leader para y pregunta |
| `check` con un `origin/main` desactualizado | Decisión sobre datos viejos | R6 exige `git fetch origin` antes |
| El permiso `ask` en subagentes depende de Claude Code | Si cambiara, un subagente podría crear un PR | §8.2. Smoke manual V22 |

## 11. Verificación reproducible

Los scripts de comprobación viven en el scratchpad y no se versionan. **Repo
temporal** significa:

1. Crear con `fs.mkdtempSync` un `remote.git` (`git init --bare`) y clonarlo en
   `work/`.
2. Copiar a `work/` `scripts/branch_flow.mjs` y `scripts/issue_import.mjs`.
3. Hacer un commit inicial con `specs/<f>/feature.json` (feature `pending` con
   `issue`) y hacer push a `main`.

Cada caso parte de una copia nueva. Para R11, cada caso compara
`git for-each-ref`, `git rev-parse HEAD` y
`git status --porcelain=v1 --untracked-files=all` antes y después.

| Id | R | Comprobación | Esperado |
|----|---|--------------|----------|
| V0 | — | `./init.sh` antes de empezar | Código 0 (control) |
| V1 | R1 | `name` con `6-definir-el-flujo-de-ramas-push-y-pr-del-harness`, `202612052042-fix-issue-import-acceptance`, `3-migrar-los-scripts-del-harness-de-python-a-node-js` | `6_definir-…`, `202612052042_fix-issue-import-acceptance`, `3_migrar-…`, con código 0 |
| V2 | R2 | `name` sin argumento y con `harness-guard`, `6_definir`, `6-Definir`, `6-a--b`, `6-` | Rechaza (código 1, stdout vacío, `[harness]` con el valor) |
| V3 | R11 | Cada caso de `check` de V4-V18: estado antes y después. Además, un `create` con `remote.git` renombrado (remoto inaccesible) | Estado idéntico. El `create` con el remoto inaccesible sale igual |
| V4 | R12 | `check --root` sobre un directorio que no es repo, y sobre un repo sin `refs/remotes/origin/main` | Rechaza con el motivo de R12 |
| V5 | R13, R14 | Feature inexistente. `feature.json` con JSON roto. `name` distinto de la carpeta. `issue: 7` con prefijo `6` | Rechaza con el motivo de cada caso |
| V6 | R15 | (i) HEAD desacoplado en `origin/main` con `specs/<g>/` sin trackear (carpeta antes que la rama). (ii) En `main` = `origin/main`, árbol limpio, feature en `origin/main`. (iii) En otra rama sin commits propios. Después, ejecutar el comando impreso | Línea exacta `create` y código 0. El comando crea `<rama>` sin upstream (`git rev-parse --abbrev-ref <rama>@{u}` falla) y con `specs/<g>/` en el árbol |
| V7 | R16 | Como V6 (i), más un archivo modificado fuera (`README`) y, en otra copia, uno sin trackear fuera | Rechaza listando las rutas |
| V8 | R17 | (i) HEAD desacoplado con un commit propio. (ii) Otra rama con un commit propio. (iii) `main` local por delante de `origin/main` | Rechaza con el número de commits y `HEAD desacoplado` o el nombre de la rama |
| V9 | R18 | Merge con conflicto en curso en `main`; en otra copia, cherry-pick con conflicto | Rechaza nombrando la operación |
| V10 | R19 | La feature se commitea en `main`, se hace push, otro clon la borra en `origin/main` y se hace fetch, con HEAD en el commit antiguo | Rechaza con el motivo de R19 |
| V11 | R20 | En `<rama>` creada con V6 y con un commit del spec. Después, la misma rama con un archivo modificado y con un merge de `origin/main` en curso | `[OK]    resume <rama>` en los tres casos |
| V12 | R21 (a) | `<rama>` creada con `git switch --orphan` y un commit | Rechaza: no comparte historia |
| V13 | R21 (b) | `<rama>` creada desde otra rama `X` con commits propios (existe `X`), con HEAD en `<rama>` y, en otra copia, con HEAD en `main` | Rechaza nombrando `X` |
| V14 | R21 (c) | `<rama>` creada desde `X`, que da de alta `specs/<x>/`. Se borra `X` (local y remota) y se hace push de `<rama>` a `origin`; se borra la local (caso remoto) | Rechaza nombrando `<x>` |
| V15 | R22 | `git worktree add ../wt <rama>` y `check` desde `work/` | Rechaza con la ruta de `wt` |
| V16 | R23 | `<rama>` local válida, HEAD en `main` = `origin/main`, árbol limpio. Ejecutar el comando | Línea exacta `switch` y HEAD en `<rama>` |
| V17 | R24 | Como V16 y como V18, con un archivo sin trackear | Rechaza listándolo |
| V18 | R25 | Otro clon crea `<rama>` válida y hace push; en `work/`, fetch sin rama local. Ejecutar el comando | Línea exacta `track` y `<rama>@{u}` = `origin/<rama>` |
| V19 | R32-R34, R36 | `pr-body` con una feature con `issue: 6`, con una sin `issue`, con `issue: "6"`, con una inexistente y con `name` inválido | Primera línea exacta. `Closes #6` solo en la primera. Ninguna línea con `Closes #` en la segunda. Las tres últimas rechazan |
| V20 | R35, R36 | `pr-title` con `title` `"  Definir\n el  flujo "` y con una feature inexistente | `Definir el flujo`; rechaza |
| V21 | R37 | `node -e` que lee `.claude/settings.json` y comprueba las 6 reglas de `permissions.ask` | Las tres reglas de `gh pr create` y las tres de `git push` presentes |
| V22 | R37 | Smoke manual recomendado (`docs/verification.md`, punto 6): pedir al leader `gh pr create --help` | Claude Code pide confirmación. El humano la rechaza |
| V23 | R6-R10, R26-R31, R38 | Inspección de `.claude/agents/leader.md`: sección «Ramas, push y PR», comandos exactos y remisiones desde los Casos A, B y D y desde «Importar issues» | Cada regla presente |
| V24 | R3-R5, R39-R48 | `grep` e inspección de cada documento (§6). `grep -n "No hay ids numéricos" docs/specs.md` sin salida. `grep -n "archivo y rama" docs/specs.md` sin salida | Cada texto presente o ausente según su R |
| V25 | R49, R50 | Copia temporal del repo sin `.git` y sin `scripts/branch_flow.mjs`, con `node scripts/init.mjs`. `head -1` y `grep -n "^import"` de `branch_flow.mjs` | `[FAIL]  Falta archivo base: scripts/branch_flow.mjs` y código 1. Comentario en la primera línea. Solo `node:*` y `./issue_import.mjs` |
| V26 | R51-R53 | Inspección de `process_implementer.md` y `process_reviewer.md`. `git diff --name-only origin/main...HEAD` y `git status --porcelain` | Una fila por `R<n>`, con casos que pasan y que se rechazan donde R51 los exige. Ninguna ruta `tests/` ni `*.test.mjs` |
| V27 | — | Humo del hook (punto 3): `Edit`, `Write`, `Bash` y `PowerShell` con un caso que bloquea y otro que permite. Además, para el leader (`agent_type` vacío): el comando exacto de R30 y `node scripts/branch_flow.mjs check <name>` | Igual que antes. Los dos comandos del leader no se bloquean |
| V28 | R54 | `./init.sh` | Código 0 y `[OK]    Entorno listo. Puedes empezar a trabajar.` |

## 12. Decisiones abiertas para el humano

- **D1 — Qué significa «la rama parte de `origin/main`».** Recomendado: las tres
  condiciones (a) historia común, (b) sin commits compartidos con otras ramas y
  (c) sin altas de otras features (§5). Detectan una rama creada desde otra feature
  o desde un `main` local con commits sin publicar. Alternativas: solo (a)+(c), más
  simple pero ciega a bases sin features nuevas; o anotar el commit base en
  `history.md` al crear la rama y comprobarlo después, que es frágil porque depende
  de leer texto libre. Afecta al glosario y a R20, R21, R23 y R25.
- **D2 — Cuándo se crea la rama.** Recomendado: al comenzar la fase de spec (Caso A),
  para que el commit del spec aprobado ya vaya en la rama. Alternativas: al importar
  (el importador crearía la rama, pero las altas a mano no pasan por él y se puede
  importar estando en otra rama) o al pasar a `in_progress` (el commit del spec
  quedaría fuera de la rama). Afecta al glosario y a R6.
- **D3 — HEAD con commits fuera de `origin/main`.** Recomendado: rechazar siempre
  que HEAD no esté en `<rama>` y tenga commits fuera de `origin/main`. Con HEAD
  desacoplado esos commits quedarían huérfanos. En otra rama, probablemente es otro
  desarrollo en este worktree. Alternativa: rechazar solo con HEAD desacoplado y
  permitir salir de otra rama, ya que sus commits quedan en ella. Afecta a R17.
- **D4 — Imponer el nombre de rama en el pre-commit o en la CI.** Recomendado:
  fuera de esta feature (§8.1), con un issue aparte. Alternativa: incluirlo ahora
  con su regla para PRs de varias features.
- **D5 — Que el guard bloquee `gh pr create` a los subagentes.** Recomendado: no;
  basta `permissions.ask` (§8.2). Alternativa: añadirlo al guard con su comparación
  diferencial y su prueba con agentes reales.
- **D6 — Título del PR.** Recomendado: el `title` de `feature.json`. Alternativas:
  `<rama>` o `feat(<name>): <title>`, como los commits. Afecta a R35.
