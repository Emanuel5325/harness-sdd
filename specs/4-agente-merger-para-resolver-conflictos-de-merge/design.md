# Design — 4-agente-merger-para-resolver-conflictos-de-merge

> Ámbito: **harness** (`docs/architecture.md`, principio 5). Sin tests
> permanentes: la evidencia es `./init.sh` en verde, el checklist de
> comprobaciones reproducibles (§8) y el humo del hook (`docs/verification.md`,
> puntos 1-3). Como la feature cambia `.claude/hooks/guard.mjs`,
> `scripts/harness_common.mjs` y `agent_write_paths` de `harness.json`, **aplican
> también** el punto 4 (comparación diferencial del guard, R26) y el punto 5
> (prueba de guards con agentes reales, que debe incluir al `merger`, R57).
>
> Esta feature **debilita a propósito** una capa de enforcement (el guard deja a
> un agente distinto del `implementer` escribir rutas protegidas). Según
> `docs/architecture.md` («Qué NO hacer») la razón se documenta en §4.
>
> **Revisión 2** (decisiones D1-D5 del humano, §7): el reviewer revisa **todo**
> merge; el merge queda sin commitear hasta su aprobación (`--no-ff --no-commit`,
> hook `pre-merge-commit`, pre-commit y CI); `<name>` sale de la rama; el merger
> solo ejecuta una lista de comandos permitidos y puede hacer `git add` de los
> archivos en conflicto (el conjunto de conflicto incluye el resolve-undo).
>
> **Revisión 3** (respuestas Q1-Q5 del humano, §7; spec aprobado con estos
> cambios): nueva definición de harness (Q1); una regla del harness que deja de
> cumplirse ⇒ veredicto `NEEDS_HUMAN` y consulta **sin abortar** (Q2); cuando el
> merger no puede actuar y `./init.sh` falla, o hay `CHANGES_REQUESTED` sin
> conflictos, corrige el `implementer` en modo merge y el reviewer revisa su
> corrección; `./init.sh` rojo dos veces seguidas ⇒ consulta **sin abortar** (Q3);
> lo que ejecuta o importa `./init.sh` pasa a ser enforcement y desaparece el hueco
> aceptado (Q5). Solo quedan tres motivos de aborto: enforcement en conflicto
> (R36), `escalate` del merger (R37) y `ESCALATE` del reviewer (R38).
>
> **Revisión 4** (ajuste mínimo tras el `CHANGES_REQUESTED` de
> `process_reviewer.md`, ronda 1; feature `in_progress`, se implementa tras la
> aprobación humana): (1) el spec recoge el bloqueo de llaves del merger que ya
> hace el código (`MERGER_BRACE`, §3, §8.1), sin cambiar el código; (2) solo
> cuentan los informes `process_merger.md`/`process_implementer_merge.md` del merge
> en curso (§5.6); (3) si el hook bloquea el `git merge --abort` del leader, lo
> ejecuta el humano en su terminal (R85, §5.3); (4) `docs/conventions.md` entra en
> §2.

## 1. Flujo

```
/sync-main
  └─ leader: precondiciones (árbol limpio, sin merge en curso)              R9
     git fetch origin                                                       R11
     <name> = feature con cambios en origin/main...HEAD (0 o >1 ⇒ pregunta) R10
     git merge --no-ff --no-commit origin/main                              R11
     ├─ «Already up to date» (sin MERGE_HEAD) ─► informa al humano          R13
     ├─ sin conflictos (MERGE_HEAD, también si habría sido fast-forward)
     │  └─ ./init.sh ─┬─ falla (1.ª seguida) ─► implementer (modo merge)    R59, R60, R82
     │                ├─ falla (2.ª seguida) ─► para sin abortar, humano    R40
     │                └─ verde ─► reviewer (modo merge, lista vacía) ──┐    R28
     └─ con conflictos (git ls-files -u)                               │
        ├─ algún archivo de enforcement ─► git merge --abort ─► humano │    R36, R41, R83
        └─ anota la lista en history.md ─► merger                      │    R15
           ├─ escalate ─► git merge --abort ─► humano                  │    R37, R68, R41
           ├─ out_of_scope ─► implementer (modo merge)                 │    R78, R79, R82
           └─ resolved ─► ./init.sh                                    │    R27
              ├─ falla (1.ª seguida) ─► merger con la salida           │    R39
              ├─ falla (2.ª seguida) ─► para sin abortar, humano       │    R40
              └─ verde ─► reviewer (modo merge, con la lista) ─────────┤    R28-R30
                                                                       │
  implementer (modo merge) ─┬─ done ─► ./init.sh                       │    R82
                            │   ├─ falla (1.ª seguida) ─► implementer  │    R60
                            │   ├─ falla (2.ª seguida) ─► para sin abortar, humano  R40
                            │   └─ verde ─► reviewer (con process_implementer_merge.md) R28
                            └─ blocked ─► para sin abortar, humano     │    R84
                                                                       ▼
  reviewer (modo merge): todos los cambios del merge; corrección del implementer
  si existe; si afecta al harness, specs y docs (R65); citas del merger (R69)
     ├─ ESCALATE (semántico, contradice requirements) ─► abort ─► humano             R38, R41
     ├─ NEEDS_HUMAN (regla del harness que ya no se cumple) ─► para sin abortar      R66, R81
     ├─ CHANGES_REQUESTED (ronda 1-2) con conflictos ─► merger                       R31
     │     (si el merger responde out_of_scope ─► implementer)                       R78, R79
     ├─ CHANGES_REQUESTED (ronda 1-2) sin conflictos ─► implementer                  R70, R71
     ├─ CHANGES_REQUESTED (ronda 3) ─► para sin abortar, humano                      R32
     └─ APPROVED ─► bitácora ─► git add ─► git commit --no-edit                      R49, R33, R72
                    (pre-commit: regla de merge)                                     R42, R44-R47
        push: solo si el humano lo pide/confirma                                     R34, R35
  Red de seguridad: pre-merge-commit rechaza el commit automático de `git merge`     R73, R74
                    CI: cada commit de merge del PR con process_reviewer_merge.md    R75
  Aborto bloqueado por el hook (guard.mjs/harness_common.mjs en conflicto)
                    ─► el humano ejecuta git merge --abort en su terminal            R85
```

"Ronda" = una invocación del reviewer en modo merge. Los fallos de `./init.sh`
no cuentan como rondas; se cuentan aparte (dos seguidos ⇒ se para sin abortar y
se consulta al humano, Q3). Máximo tres vueltas (merger o implementer)/reviewer
antes de consultar al humano (D4, Q3); el contador de rondas es único por merge,
corrija quien corrija.

Quién corrige un `./init.sh` rojo (1.º seguido): el merger si la última
intervención fue una resolución suya (R39); el implementer si el merger no puede
actuar (merge sin archivos en conflicto o última corrección del implementer, R60)
o si el merger respondió `out_of_scope` (R79).

Comprobado por el spec_author en repos temporales (git 2.51): con
`--no-ff --no-commit` un merge que habría sido fast-forward deja `MERGE_HEAD` y
para antes del commit; «Already up to date» sale con 0 sin `MERGE_HEAD`.

## 2. Archivos

### Crear

| Archivo | Contenido | R |
|---------|-----------|---|
| `.claude/agents/merger.md` | Frontmatter (`name: merger`, `description`, `tools: Read, Edit, Write, Glob, Grep, Bash`; sin `model`/`effort`, como el implementer). Protocolo §5.1 | R1-R7, R67, R68, R78 |
| `.claude/commands/sync-main.md` | Frontmatter (`description`, sin `argument-hint`). Pasos §5.2 | R8-R13, R34, R59, R72 |
| `githooks/pre-merge-commit` | Envoltorio sh como `pre-commit`: `exec node "$(git rev-parse --show-toplevel)/scripts/harness_gate.mjs" --merge-commit`. Modo `100755` | R73, R74, R77 |

### Modificar

| Archivo | Cambio | R |
|---------|--------|---|
| `scripts/harness_common.mjs` | `CONFLICT_WRITERS`, `ENFORCEMENT_PATHS`, `isEnforcement`, `mergeInProgress`, `conflictedFiles` (unmerged ∪ resolve-undo), `conflictAllows`; `matchesPattern` trata `@conflicted` como «no casa»; `agentAllows` recibe `conflicted` (§3); `ENFORCEMENT_PATHS` incluye lo que ejecuta o importa `./init.sh` (Q5) | R16-R21, R83 |
| `.claude/hooks/guard.mjs` | Escape `git merge --abort` del leader antes de leer `harness.json`; bloqueo de `git merge`/`git pull` para no-leader; lista de comandos permitidos al merger en `Bash` (con `MERGER_META` y `MERGER_BRACE`, revisión 4) y bloqueo de su `PowerShell` (`mergerBashDecision`); excepción del merger en la comprobación de rutas protegidas de las herramientas de archivo; lista de escritura con `conflicted`; mensaje específico para archivos de enforcement (§3) | R16-R21, R24-R26, R61-R64 |
| `scripts/harness_gate.mjs` | Regla de merge en `checkStaged` (siempre con merge en curso; resolve-undo ⇒ `process_merger.md`); modo `--merge-commit` (hook `pre-merge-commit`); regla de commits de merge en `checkRange` (§3) | R42, R44-R48, R73-R75 |
| `githooks/pre-commit` | Solo el modo: `100644` → `100755` (`git update-index --chmod=+x`); contenido sin cambios | R77 |
| `harness.json` | `agent_write_paths.merger = ["@conflicted", "specs/*/process_merger.md"]`; `reviewer` añade `specs/*/process_reviewer_merge.md`; `implementer` añade `specs/*/process_implementer_merge.md`; actualizar `_comment` (`@conflicted`, solo merger) | R22, R23, R80 |
| `scripts/init.mjs` | `BASE_FILES` + `.claude/agents/merger.md`, `.claude/commands/sync-main.md`, `githooks/pre-merge-commit` | R54 |
| `.claude/agents/leader.md` | Sección «Sincronizar con main» (§5.3); `merger` en la lista de subagentes; «Qué NO haces»: rebase, force push, commit del merge antes de `APPROVED`. Revisión 4: «informe del merge en curso» en «Resultado de `./init.sh`», «Cerrar el merge» y «Si abortas» (§5.6); aborto bloqueado por el hook en «Si abortas» (R85) | R12, R14, R15, R27, R28, R31-R34, R36-R41, R49, R60, R71, R72, R79, R81, R84, R85 |
| `.claude/agents/reviewer.md` | Sección «Modo merge» (§5.4). Revisión 4: solo lee los informes del merge en curso (§5.6) | R29, R30, R65, R66, R69, R70 |
| `.claude/agents/implementer.md` | Sección «Modo merge» (§5.5) | R82 |
| `docs/enforcement.md` | Ver R50 (incluye la lista de enforcement ampliada por Q5 y el implementer en modo merge) | R50 |
| `docs/specs.md` | Árbol de carpeta y convención de nombres: `process_merger.md`, `process_reviewer_merge.md`, `process_implementer_merge.md` | R51 |
| `docs/verification.md` | Punto 5: añadir `merger` | R57 |
| `docs/conventions.md` | «Scripts»: sh solo para `init.sh` y los hooks de `githooks/` (antes: `init.sh` y `githooks/pre-commit`), para que el envoltorio sh de `githooks/pre-merge-commit` cumpla la convención (revisión 4: el cambio ya lo hizo el implementer; aquí solo se registra) | R73 |
| `docs/architecture.md` | Fila «Agentes»: añadir `merger`; fila «Enforcement»: añadir `githooks/pre-merge-commit` | R52, R76 |
| `AGENTS.md` | Mapa (`.claude/agents/`, informes), `/sync-main`, excepción de merge en «Toca solo la carpeta de tu feature» | R52, R53 |
| `CLAUDE.md` | `subagent_type: "merger"` y `/sync-main` en la lista del leader | R52 |
| `README.md` | Tabla de informes (`process_merger.md`, `process_reviewer_merge.md`, `process_implementer_merge.md`) y agentes | R51, R52 |
| `CHECKPOINTS.md` | C2: excepción para lo traído por un merge de `origin/main`, las resoluciones de `process_merger.md` y las correcciones de `process_implementer_merge.md` | R53 |

### Sin cambios (justificado)

- Contenido de `githooks/pre-commit`: ya delega en `harness_gate.mjs --staged`; la
  regla nueva vive en el gate (solo cambia su modo, R77).
- `.github/workflows/harness.yml`: ya ejecuta `harness_gate.mjs --range`; la regla
  de commits de merge (R75) vive en `checkRange`. `git diff BASE...HEAD` compara
  `HEAD` con la merge-base, así que lo traído desde `origin/main` no aparece en el
  diff (comprobado por el spec_author con un repo temporal: tras fusionar `main`,
  `main...feat` solo lista los cambios de la rama y las resoluciones, también
  después de que `main` avance): la parte de R48 sobre carpetas traídas se
  verifica, no se programa (§8.2, M9-M10).
- `.claude/settings.json`: `git push` ya está en `permissions.ask` (R35, solo
  inspección).

## 3. Firmas

### `scripts/harness_common.mjs`

```js
import { spawnSync } from "node:child_process";

/** Agentes que pueden escribir archivos en conflicto (patrón `@conflicted`). R21 */
export const CONFLICT_WRITERS = new Set(["merger"]);

/**
 * Archivos de enforcement (D2, ampliada por Q5): capas 1-3 de docs/enforcement.md,
 * su configuración y todo lo que ./init.sh ejecuta o importa (R83).
 * Misma semántica que protected_paths. Constante (no en harness.json): ver A7.
 */
export const ENFORCEMENT_PATHS = [
  ".claude/",                    // agentes, skills, settings.json, hooks (capas 1 y 2)
  ".github/",                    // CI (capa 3)
  "githooks/",                   // pre-commit y pre-merge-commit (capa 3)
  "scripts/harness_common.mjs",  // guard y gate; también lo importa init.mjs
  "scripts/harness_gate.mjs",
  "scripts/init.mjs",            // lo ejecuta ./init.sh (Q5)
  "scripts/issue_import.mjs",    // lo importa scripts/init.mjs (Q5)
  "init.sh",                     // lo ejecuta el merger (R61) (Q5)
  "harness.json",
  "CLAUDE.md",
];

export function isEnforcement(rel)            // -> boolean  (isProtected(rel, ENFORCEMENT_PATHS))

/** `git rev-parse -q --verify MERGE_HEAD` en `root` sale con 0. false ante cualquier error. R19, R20 */
export function mergeInProgress(root)          // -> boolean

/**
 * Rutas únicas y ordenadas de `git ls-files -u -z` ∪ `git ls-files --resolve-undo -z`
 * ejecutados con cwd = root (las rutas salen relativas a root). [] si no hay merge
 * en curso, si git no se puede ejecutar o si cualquiera de los dos sale con código
 * != 0. No lanza. R16, R19, R20
 */
export function conflictedFiles(root)          // -> string[]

/** CONFLICT_WRITERS.has(agent) && conflicted.includes(rel) && !isEnforcement(rel). R16, R18, R21 */
export function conflictAllows(agent, rel, conflicted) // -> boolean

// matchesPattern(rel, "@conflicted", …) -> false  (lo resuelve agentAllows)
export function agentAllows(agent, rel, map, protectedPaths = [], conflicted = [])
//   añade: pattern === "@conflicted" ? conflictAllows(agent, rel, conflicted) : …
```

Parseo de `ls-files -u -z` y `--resolve-undo -z`: cada registro es
`<modo> <sha> <etapa>\t<ruta>` separado por `\0`; la ruta es lo que sigue al primer
`\t`. Se normaliza con `/`.

**Por qué el resolve-undo (D5).** El merger puede hacer `git add` de los archivos
en conflicto; tras el `git add`, `git ls-files -u` deja de listarlos y en una
segunda ronda (R31) el merger no podría volver a editarlos. Git guarda en el índice
la información de «resolve-undo» de cada conflicto resuelto con `git add`
(`git ls-files --resolve-undo`, la que usa `git checkout -m`). Comprobado por el
spec_author en repos temporales (git 2.51): tras `git add` el archivo pasa de
`-u` a `--resolve-undo`; un segundo `git add` lo conserva; `git merge --abort` y
cualquier `git merge` nuevo lo vacían (también un merge limpio tras un merge con
conflictos ya commiteado); `git commit` **no** lo vacía, pero sin `MERGE_HEAD` el
conjunto es vacío (R19), así que el resto rancio nunca concede nada.

### `.claude/hooks/guard.mjs` — `decide(data, root)`

Orden de evaluación:

1. **Escape de aborto (R25).** Si `tool ∈ {Bash, PowerShell}`,
   `COMMITTERS.has(agent)` y `command.trim() === "git merge --abort"` ⇒
   `{ block: false }`, **antes** de `loadProtectedPaths` (que lanza con un
   `harness.json` con marcadores de conflicto y haría fail-closed). Sin
   comparación laxa: cualquier otro texto (`git merge --abort; x`, espacios
   internos dobles, otro segmento) sigue el camino normal.
2. `protectedPaths`, `map` como hoy; `conflicted = CONFLICT_WRITERS.has(agent) ? conflictedFiles(root) : []`
   (git solo se consulta para el merger: sin coste para los demás agentes).
3. **Merger en Bash/PowerShell (D5, R61-R64).** Si `agent === "merger"` y
   `tool ∈ {Bash, PowerShell}` ⇒ `return mergerBashDecision(tool, command, root, conflicted)`;
   el merger no pasa por los pasos 5-7 (lista de permitidos, no de prohibidos).
4. **Herramientas de archivo.** Protegida y `!CODE_WRITERS.has(agent)` y
   `!conflictAllows(agent, rel, conflicted)` ⇒ bloqueo. Si el agente es `merger`
   y `isEnforcement(rel)` ⇒ mensaje R18:
   ``"`<rel>` es un archivo de enforcement: el merger no puede modificarlo aunque esté en conflicto; el leader debe abortar el merge (git merge --abort) y consultar al humano."``
   Luego la lista: `agentAllows(agent, rel, map, protectedPaths, conflicted)`.
5. **Bash/PowerShell, git.** En el bucle de segmentos, además de `commit`/`push`:
   `sub === "merge" || sub === "pull"` con `!COMMITTERS.has(agent)` ⇒ bloqueo
   (R24) con `"solo el leader puede ejecutar git merge o git pull (agente actual: …)"`.
6. **Bash/PowerShell, protegidas.** Sin cambios (el merger ya salió en el paso 3).
7. **Lista de escritura.** Sin cambios.

```js
// .claude/hooks/guard.mjs
const MERGER_META = /[;&|<>`$()\r\n]/;
// Revisión 4: expansión de llaves de Bash; solo se admiten `@{…}` y `^{…}`.
const MERGER_BRACE = /(?<![@^])\{/;
const MERGER_READ_SUBCOMMANDS = new Set(["status", "diff", "log", "show"]);

/**
 * Decisión para el merger en Bash/PowerShell (R61-R64). PowerShell ⇒ bloqueo.
 * Bash: trim; MERGER_META o MERGER_BRACE en cualquier posición ⇒ bloqueo
 *   (también antes de R62: rige para git add); tokens = tokenize(cmd).
 *   ["./init.sh"]                                        ⇒ permitir (R61)
 *   tokens[0] === "git" && READ.has(tokens[1]) && ningún token /^--ou/ ⇒ permitir (R61)
 *   tokens[0] === "git" && tokens[1] === "add" ⇒ resto = tokens.slice(2); un "--"
 *     opcional (antes de él, ningún token empieza por "-"); ≥ 1 ruta; ninguna con
 *     /[*?[]/ ni ":" inicial; cada relativeToRoot(ruta, root) ∈ conflicted y
 *     !isEnforcement ⇒ permitir (R62)
 *   cualquier otro caso ⇒ bloqueo con la lista de permitidos (R63).
 * Sin efectos secundarios.
 */
function mergerBashDecision(tool, command, root, conflicted) // -> { block, message? }
```

Mensaje de R63: ``"el merger solo puede ejecutar en Bash: git status, git diff, git log, git show (sin --output), git add <archivos en conflicto> y ./init.sh, de uno en uno y sin redirecciones; `git fetch`, `git merge` y `git commit` los ejecuta el leader."``

`tokens[1]` debe ser el subcomando: cualquier opción global (`-c`, `-C`,
`--git-dir`, `--work-tree`, `--exec-path`, `--config-env`, `-p`…) queda fuera
porque no está en el conjunto. Un prefijo `VAR=` o `env` hace que `tokens[0]` no
sea `git` (bloqueo). `$` bloquea expansiones (`$(…)`, `${…}`, `$VAR`); los globs
fuera de `git add` son de solo lectura. Las rutas de `git add` se resuelven contra
la raíz como el resto del guard (el cwd de los agentes es la raíz).

**Llaves (revisión 4, `MERGER_BRACE`).** Bash expande `git diff {--output=out.txt,HEAD}`
a `git diff --output=out.txt HEAD` y `x{,--output=x}` a `x --output=x`, así que
la comprobación de `--ou` sobre los tokens sin expandir no basta. Toda `{` que no
vaya inmediatamente precedida de `@` o `^` (también la primera del comando y entre
comillas) es un metacarácter (nota de R61). Se conservan `HEAD@{1}` y
`HEAD^{tree}`. Con `@`/`^` delante, Bash antepone ese carácter a cada alternativa
(`@{--output=x,HEAD}` ⇒ `@--output=x @HEAD`), y git no toma como opción una
palabra que empieza por `@`/`^` (comprobado por el reviewer: `fatal: invalid
object name`, sin archivo creado). Lo introdujo el implementer y el reviewer lo
aceptó; la revisión 4 solo lo recoge en el spec. El mensaje de R63 no cambia.

### `scripts/harness_gate.mjs`

```js
/** Hash de MERGE_HEAD o null (rev-parse -q --verify). R42 */
function mergeHead(root)                                   // -> string | null

/** files ∩ `git diff --cached --name-only --no-renames MERGE_HEAD`. R42 */
function resolutionSet(root, files)                        // -> string[]

/** ¿`git ls-files --resolve-undo` lista algo? (hubo conflictos resueltos). R44 */
function hadConflicts(root)                                // -> boolean

/** Regla de merge (R44, R45). Devuelve 0 o el código de fail(). */
function checkStagedMerge(root, files)                     // -> 0 | 1

/** Hook pre-merge-commit (R73, R74): bypass ⇒ 0; si no ⇒ fail([...]). */
export function checkMergeCommit()                         // -> 0 | 1

/** Commits de merge de `base..head` sin process_reviewer_merge.md APPROVED (R75). */
function unreviewedMerges(root, base, head)                // -> string[] (hashes cortos)
```

`checkStaged(root)`: tras el bypass (R47, sin cambios) y el cálculo de `files`,
si `mergeHead(root)` ⇒ `return checkStagedMerge(root, files)` **antes** del
filtro de rutas protegidas (R42); si no, regla actual (R46).

`checkStagedMerge`: `res = resolutionSet(root, files)`. Candidatas = carpetas
`specs/<n>/` con `specs/<n>/process_reviewer_merge.md ∈ res`,
`APPROVED.test(gitShow(":specs/<n>/process_reviewer_merge.md"))` y, si
`hadConflicts(root)`, `specs/<n>/process_merger.md ∈ res`. Exactamente una ⇒ 0
(R44); si no ⇒ `fail([...])` con la condición y las candidatas encontradas (R45).
Exigir que los informes estén **en el conjunto de resolución** impide reutilizar
un `process_reviewer_merge.md` aprobado traído desde `main` o de un merge anterior
sin reescribirlo. El resolve-undo sigue en el índice cuando corre el pre-commit
(el `git add` del leader también lo genera; comprobado).

`checkMergeCommit`: git ejecuta `pre-merge-commit` **sin** `MERGE_HEAD` (comprobado
por el spec_author: el hook no lo ve; si el hook falla, git imprime «Not committing
merge; use 'git commit' to complete the merge», deja `MERGE_HEAD` y no mueve
`HEAD`). Por eso el hook no puede delegar en `--staged` (aplicaría la regla R46)
y rechaza sin condiciones: en el flujo del harness el merge siempre se hace con
`--no-commit`, así que cualquier commit automático de `git merge` es un merge sin
revisar. Mensaje: `el commit de merge se crea con git commit tras la revisión
(process_reviewer_merge.md APPROVED); usa /sync-main`. `main(argv)` acepta
`--merge-commit` (sin `rev-parse`).

`checkRange(root, base, head)`: tras el trailer de bypass (sin cambios) y
**antes** del filtro de rutas protegidas, `bad = unreviewedMerges(...)`; si no está
vacío ⇒ `fail([...])` con los hashes (R75). `unreviewedMerges`: por cada `M` de
`git rev-list --merges base..head`, padres de `git rev-list --parents -n 1 M`;
`res` = intersección de `git diff --name-only --no-renames <p> M` para cada padre;
candidatas = carpetas con `process_reviewer_merge.md ∈ res` y
`APPROVED.test(gitShow("M:specs/<n>/process_reviewer_merge.md"))`; si no hay
exactamente una, `M` es malo. Después sigue la regla actual (R48).

### Excepciones

No se añaden clases de error. El guard sigue siendo fail-closed (excepción ⇒
código 2); `conflictedFiles`/`mergeInProgress` no lanzan (devuelven vacío/false,
R20). El gate sigue devolviendo 1 ante errores de git (`runGit` lanza y `main`
lo captura).

## 4. Debilitamiento de enforcement (justificación)

- **Qué:** el `merger` (no implementer) escribe rutas protegidas.
- **Por qué:** sin ello, cualquier conflicto en `docs/`, `scripts/init.mjs`,
  `AGENTS.md`… exigiría editar a mano, que es justo lo que el issue quiere evitar.
- **Acotado por:** (a) solo archivos que git lista como no fusionados o
  resueltos (resolve-undo) con `MERGE_HEAD` presente (fuente de verdad externa al
  agente); (b) nunca archivos de enforcement (R18) ni otros archivos (R17);
  (c) en `Bash` el merger solo ejecuta la lista de permitidos (R61-R63) y no usa
  `PowerShell` (R64): su único comando con efecto es `git add` de archivos en
  conflicto, así que no puede ampliar ni cerrar el merge (`commit`,
  `merge --continue`, `checkout`, `reset`… bloqueados); (d) revisión obligatoria
  de todo merge y pre-commit con `process_reviewer_merge.md` APPROVED (R42, R44);
  (e) `pre-merge-commit` (R73) y CI (R75) rechazan commits de merge sin revisar.
- **Hueco cerrado respecto a la revisión 1:** el intérprete inline (`node -e`) y
  las escrituras por redirección del merger ya no pasan (lista de permitidos).
- **Hueco cerrado en la revisión 3 (Q5):** `./init.sh` (permitido al merger por
  D5) ejecuta `scripts/init.mjs`, que importa `scripts/harness_common.mjs` y
  `scripts/issue_import.mjs` (comprobado leyendo `init.sh` y los `import` de
  `scripts/init.mjs`; además lee `harness.json` y `.claude/settings.json`, ya
  enforcement). Los cuatro archivos ejecutables pasan a `ENFORCEMENT_PATHS` (R83):
  el merger no puede editarlos (R18) ni añadirlos al índice (R62), y un conflicto
  en ellos aborta el merge (R36). Si en el futuro `./init.sh` ejecuta o importa
  otro archivo del harness, hay que añadirlo a la constante (lo indica el
  comentario de `ENFORCEMENT_PATHS`). Límite conocido, fuera de alcance: cuando
  `init` ejecute los tests del sistema (pendiente, `docs/verification.md`), el
  merger podrá ejecutar con `./init.sh` código de `dev_dirs` en conflicto que haya
  editado; esos archivos no pueden ser enforcement (cualquier conflicto en el
  sistema abortaría el merge) y los cubren el reviewer y el pre-commit.

### 4.1 El implementer con un merge en curso (Q3)

Comprobado leyendo `decide` de `.claude/hooks/guard.mjs`, `agentAllows` de
`scripts/harness_common.mjs` y `checkStaged` de `scripts/harness_gate.mjs`:

- **Guard.** Hoy el guard no consulta el estado de git para el implementer: con un
  merge en curso decide exactamente igual que sin él (escribe `@protected` y su
  lista; R26 lo mantiene: `conflicted` solo se calcula para el merger). Lo único
  nuevo que le afecta es R24 (no puede ejecutar `git merge`/`git pull`, incluidos
  `--continue`/`--abort`), que es lo buscado, y ya tenía bloqueado `git commit`.
  Para su informe hace falta `specs/*/process_implementer_merge.md` en su lista
  (R80); sin ello el guard bloquearía la escritura. Con `harness.json` en
  conflicto el guard bloquea todo (fail-closed), pero ese caso aborta antes (R36:
  `harness.json` es enforcement), así que el implementer nunca trabaja con él.
- **Pre-commit.** El implementer no commitea. Con un merge en curso el gate aplica
  la regla de merge (R42, R44), que no mira el `status` de ninguna feature (no
  exige `in_progress`) ni restringe qué archivos cambian: los archivos que corrige
  el implementer fuera de los conflictos entran en el conjunto de resolución
  (difieren de ambos lados) y se aceptan si `process_reviewer_merge.md` está
  APPROVED (el reviewer revisó la corrección, R29). `process_implementer_merge.md`
  no es una condición del gate (A20). Se comprueba en M15 y M16 (§8.2).
- **Riesgo residual (aceptado).** El guard no impide al implementer `git reset`,
  `git stash`, `git checkout` o `git restore`, que podrían deshacer el merge o el
  índice; lo prohíbe la sección «Modo merge» de `implementer.md` (R82) y no el
  guard, para no cambiar sus decisiones fuera del merger (R26, A21). Si ocurriera,
  el leader lo detecta (falta `MERGE_HEAD` o el reviewer ve el árbol) antes del
  commit.
- **Límite de git:** ningún hook puede detener un fast-forward. Lo evita el
  comando de merge (`--no-ff`, R11); un fast-forward hecho fuera de `/sync-main`
  no crea commit de merge y solo trae commits ya revisados en `main`.

## 5. Contenido de los documentos de agentes

### 5.1 `merger.md`

Pre-condición (merge en curso, `<name>` y lista recibidos; si no, `escalate`).
Solo comandos de la lista de permitidos (R5, R61-R63), uno por llamada. Por
archivo: `git show HEAD:<ruta>` (propio), `git show MERGE_HEAD:<ruta>` (fusionado),
`git diff MERGE_HEAD...HEAD -- <ruta>` y `git diff HEAD...MERGE_HEAD -- <ruta>`
(qué cambió cada lado desde la base; sin `$(git merge-base …)`, que el guard
bloquea). No usar `git show :1:/:2:/:3:` (desaparecen tras `git add`). Resolver
cada región según R3 con la herramienta `Edit`/`Write`, clasificar (R4), citar el
documento que respalda cada decisión (R67), escalar si semántico (R6), si
contradice un `R<n>` (R7) o si ningún documento permite decidir (R68). Features
con cambios en cada lado: `git diff --name-only MERGE_HEAD...HEAD -- specs/` y
`git diff --name-only HEAD...MERGE_HEAD -- specs/`. Sin marcadores al terminar
(`git diff --check`); opcionalmente `git add <ruta>` de cada archivo resuelto.
Formato del informe: tabla por región con columnas `Ruta | Región | Propio |
Fusionado | Decisión | Justificación (documento citado) | Clasificación`.
Relanzado con la salida de `./init.sh` o con un `CHANGES_REQUESTED`: si la
corrección queda fuera de los archivos en conflicto, no toca nada más, anota en el
informe el motivo y los archivos afectados y responde `out_of_scope` (R78).
Respuesta final (R2).

### 5.2 `sync-main.md`

1. Precondiciones R9. 2. `git fetch origin` (R11). 3. `<name>` R10:
`git diff --name-only origin/main...HEAD -- specs/` ⇒ carpetas únicas
`specs/<n>/`; exactamente una ⇒ `<name>` = campo `name` de su `feature.json`; si no,
preguntar. 4. `git merge --no-ff --no-commit origin/main` (R11; `--no-commit` deja
el merge sin commitear y evita el editor; `--no-ff` impide el fast-forward, que no
se puede dejar sin commitear). 5. «Already up to date» ⇒ R13. 6. Sin conflictos ⇒
R59. 7. Con conflictos ⇒ seguir `.claude/agents/leader.md` «Sincronizar con main».
8. Prohibiciones R12, commit solo tras `APPROVED` (R72) y push R34. El texto de la
skill es instrucción del humano, no del issue.

### 5.3 `leader.md` «Sincronizar con main»

Pasos R15, R27-R41, R49, R59, R60, R71, R72, R79, R81, R84 en el orden de §1. El
leader ejecuta `git fetch`, el comando de merge, `git merge --abort`, `git add` y
`git commit`; el merger solo resuelve (D5) y el implementer solo corrige (Q3).
Lista de enforcement = la de §3 (copiada, con referencia a `docs/enforcement.md`).
Contador de rondas, de fallos de `./init.sh` y quién hizo la última corrección
(merger o implementer, para R39/R60) en «Sesión actual» > «Notas». Abortos solo en
R36-R38; en R32, R40, R81 y R84 se para **sin** abortar (el merge queda en curso y
sin commitear) y se consulta al humano. Al lanzar al implementer en modo merge, el
prompt dice explícitamente «modo merge», `<name>` y la causa (salida de
`./init.sh` o referencia al informe del reviewer o del merger).

Revisión 4: en R28, R33, R41 y R49 el leader solo pasa, añade al índice o enlaza
`process_merger.md` y `process_implementer_merge.md` si son informes del merge en
curso (§5.6); para R41 lo comprueba **antes** de `git merge --abort`. En «Si
abortas» (R85): si el guard bloquea el `git merge --abort` (p. ej. marcadores en
`.claude/hooks/guard.mjs` o `scripts/harness_common.mjs`: el hook no carga y
bloquea todo, `docs/enforcement.md` «Limitaciones conocidas»), el leader no
reintenta con otra forma del comando ni con otra herramienta, pide al humano que
ejecute `git merge --abort` en su terminal y, solo cuando el humano confirma,
añade la entrada de R41.

### 5.4 `reviewer.md` «Modo merge»

R29, R30, R65, R66, R69, R70; no exige trazabilidad `R<n>` ni tasks (no hay spec
del merge); sí `./init.sh` verde. Se ejecuta en **todo** merge (D1). Para
«archivos del harness» y «afecta al harness» usa las definiciones del glosario de
`requirements.md` (Q1: todo lo que está fuera de las entradas de `dev_dirs`, hoy
`backend/` y `frontend/`, más `<entrada>docs/`; un merge que solo toca `specs/` y
`progress/` no dispara R65, aunque esos cambios se revisan por R29).
Veredictos: `ESCALATE` solo para conflicto semántico o contradicción con un
`requirements.md` (el leader aborta); `NEEDS_HUMAN` para una regla del harness que
deja de cumplirse (el leader consulta sin abortar, Q2). Si
`process_implementer_merge.md` es un informe del merge en curso (§5.6, revisión
4), revisa la corrección del implementer (archivos listados, causa, `./init.sh`)
como parte del conjunto de cambios; `process_merger.md` lo lee solo si hubo
conflictos y es un informe del merge en curso; los
`CHANGES_REQUESTED` sin conflictos van al implementer (R70).
Plantilla de `process_reviewer_merge.md`: veredicto; conjunto de cambios del merge
(rutas, lado de origen); tabla por archivo/región del conjunto de resolución
(`¿solo combina?`, `¿documento citado y respalda?`, `¿contradice requirements?`);
corrección del implementer (si existe); si afecta al harness, tabla
`Documento | R<n> o regla | ¿Se cumple? | Evidencia` (R65); marcadores;
`./init.sh`; cambios requeridos.

### 5.5 `implementer.md` «Modo merge» (Q3)

Sección nueva (R82). Se activa cuando el leader lo lanza diciendo «modo merge» con
un merge en curso, `<name>` y la causa (salida de `./init.sh`, o referencia a
`process_reviewer_merge.md` o a `process_merger.md` con `out_of_scope`). No aplica
el protocolo normal (no toma la feature `in_progress`, no marca tasks, no cambia
`status`). Corrige
solo lo necesario; no ejecuta `git add`, `git reset`, `git stash`, `git checkout`,
`git restore`, `git merge` ni `git commit` (el leader hace el `git add`, R33).
Informe `specs/<name>/process_implementer_merge.md`: causa, tabla
`Archivo | Creado/modificado | Motivo`, salida final de `./init.sh`. Respuesta
`done -> …` o `blocked -> …` (R84).

### 5.6 Informes del merge en curso (revisión 4)

Problema (Observación 2 del implementer, cambio requerido 2 del reviewer):
`process_merger.md` y `process_implementer_merge.md` quedan versionados en
`specs/<name>/` tras cerrar un merge. En el siguiente merge de la rama (lo normal:
se sincroniza varias veces), «si existe» haría que el reviewer revisara una
corrección de otro merge (R29), que el leader añadiera al índice los archivos que
lista un informe viejo (R33) y que la Bitácora enlazara informes ajenos (R41,
R49). El gate no se ve afectado: exige que el informe esté en el conjunto de
resolución (R44).

Criterio (glosario de `requirements.md`): el informe existe y
`git status --porcelain -- specs/<name>/<informe>` imprime alguna línea. Por qué
basta y por qué ese comando:

- **Árbol limpio al empezar.** R9 exige `git status --porcelain` vacío antes del
  comando de merge (y, tras un aborto, la entrada de R41 ensucia `history.md`, así
  que no se puede empezar otro merge sin commitear o limpiar). Toda diferencia con
  `HEAD` durante el merge la produjo el merge en curso.
- **Informe ya en el índice.** `git status --porcelain` compara `HEAD` con el índice
  y el índice con el árbol de trabajo: lista el informe sin trackear (`??`), con
  cambios sin añadir (` M`) y ya añadido (`M `/`A `), p. ej. si el leader hizo
  `git add` y el pre-commit rechazó el commit. `git diff --name-only` (no ve lo
  añadido ni lo sin trackear) y `git ls-files --others` (no ve un informe trackeado
  y reescrito) no sirven.
- **Segunda vuelta.** En una vuelta posterior del mismo merge (R31, R39, R71, R79)
  el merger o el implementer sobrescriben su informe (R4, R82): sigue difiriendo de
  `HEAD` y sigue contando. Un informe de un merge anterior ya commiteado y no
  reescrito en este no aparece en `git status --porcelain`.
- **Aborto (R41).** El leader lo comprueba antes de `git merge --abort`. En R36 el
  merger no actuó, así que un `process_merger.md` viejo no se enlaza.

Límite conocido (aceptado): si `origin/main` trae cambios en
`specs/<name>/process_merger.md` o `process_implementer_merge.md` de la propia
`<name>` (solo si la feature ya pasó por `main` desde otra rama), el archivo
aparece en `git status --porcelain` aunque no lo escribiera el merge en curso. Con
conflictos, el merger lo sobrescribe igualmente (R4); sin conflictos, el reviewer
lo ve como parte del conjunto de cambios del merge (R29) y, para `process_merger.md`,
el gate no lo exige (R44 solo lo pide si hubo conflictos).

El texto de R28, R29, R33, R41 y R49 cambia en `leader.md` («Resultado de
`./init.sh`», «Cerrar el merge», «Si abortas») y en `reviewer.md` («Modo merge»,
paso 1). Ningún archivo de código cambia.

## 6. Alternativas descartadas

| # | Alternativa | Motivo |
|---|-------------|--------|
| A1 | Dar `@protected` al merger o reutilizar al implementer | Permiso sobre todo el código, no solo lo que git marca en conflicto; contradice C3. |
| A2 | Que el leader escriba la lista de conflictos en un archivo que lea el guard | El leader podría escribir cualquier ruta; git es la única fuente que el agente no controla. |
| A3 | Saltarse el pre-commit en commits de merge (`MERGE_HEAD` presente) | Permitiría esconder cambios manuales a rutas protegidas dentro de un merge. |
| A4 | Pre-commit: regla normal filtrando lo traído desde `MERGE_HEAD` | No prueba que el merge se revisó y falla si `<name>` está `pending`/`spec_ready`. |
| A5 | Veredicto del merge en `process_reviewer.md` | Pisaría el veredicto de la feature que la CI exige (`APPROVED` en `done`). Por eso `process_reviewer_merge.md`. |
| A6 | Skill en `.claude/skills/sync-main/SKILL.md` | Coherencia con `/import-issue` (`.claude/commands/`), que `init` ya valida; ambas se invocan como `/<nombre>`. |
| A7 | `ENFORCEMENT_PATHS` en `harness.json` | El propio `harness.json` puede estar en conflicto (JSON inválido) y un proyecto podría vaciar la lista. |
| A8 | ~~Sin hook `pre-merge-commit`~~ (revisión 1) | **Revertida por D1**: todo merge pasa por el reviewer, así que un merge limpio sin revisar ya no es legítimo. Se añade el hook como red de seguridad (R73). |
| A9 | `git rebase` / `git pull --rebase` | Prohibido por C2; reescribe historia y obliga a force push. |
| A10 | Tests permanentes en `tests/` | Decisión v5 del humano: el harness no lleva tests (D1). |
| A11 | Abortar también en la 3.ª `CHANGES_REQUESTED` | El issue dice «bloquear el flujo», no abortar; dejar el merge en curso permite al humano inspeccionarlo (D4). |
| A12 | Conjunto de conflicto solo con `git ls-files -u` y prohibir al merger `git add` | Contradice D5 (el humano permite `git add` de los archivos en conflicto). Con solo `-u`, tras el `git add` el merger no podría corregir en la ronda 2 (R31). Se usa `-u` ∪ `--resolve-undo` (§3). |
| A13 | Que `pre-merge-commit` delegue en `harness_gate.mjs --staged` | Git ejecuta ese hook sin `MERGE_HEAD` (comprobado): `--staged` aplicaría la regla sin merge (R46) y aceptaría o rechazaría por motivos ajenos a la revisión. |
| A14 | Lista de prohibidos para el merger en `Bash` (bloquear `git commit`, `reset`, `stash`…) | D5 pide lista de permitidos: cualquier comando no previsto (intérpretes inline, opciones de git que escriben) quedaría abierto. |
| A15 | Permitir el fast-forward y revisar después | Un fast-forward no se puede dejar sin commitear (D1); `--no-ff --no-commit` lo convierte en un merge en curso revisable. |
| A16 | `<name>` como argumento de `/sync-main` o la única feature `in_progress` (revisión 1) | Sustituida por D3: el `name` de la feature que la rama creó o modificó respecto de `origin/main`. |
| A17 | Exigir en la CI también `process_merger.md` en los commits de merge con conflictos | La CI no puede saber si hubo conflictos (el resolve-undo no se guarda en el commit); lo exige el pre-commit (R44) y lo comprueba el reviewer. |
| A18 | Q2 con el mismo veredicto `ESCALATE` y que el leader distinga el motivo leyendo el informe | El leader actúa sobre una sola línea de respuesta; un veredicto propio (`NEEDS_HUMAN`) separa sin ambigüedad «abortar» (R38) de «consultar sin abortar» (R81). |
| A19 | Informe del implementer en modo merge en `process_implementer.md` | Pisaría el informe de la feature `<name>` (que puede estar `in_progress` con su propio informe), igual que A5 con el reviewer. Por eso `process_implementer_merge.md` (R80). |
| A20 | Exigir `process_implementer_merge.md` en el pre-commit cuando hay correcciones fuera de los conflictos | El gate no puede saber qué archivo cambió el implementer y cuál el merger; la garantía es la revisión del reviewer (R29) reflejada en `process_reviewer_merge.md` APPROVED (R44). |
| A21 | Bloquear en el guard `git reset`/`stash`/`checkout`/`restore`/`add` al implementer durante un merge | Cambiaría las decisiones del guard para un agente distinto del merger (R26) y obligaría a consultar git en cada llamada del implementer; se cubre con instrucción (R82), revisión y el chequeo de `MERGE_HEAD` antes del commit. |
| A22 | Que el leader decida si un `./init.sh` rojo lo corrige el merger o el implementer | El leader no edita ni analiza código; el merger sabe si la causa está en sus archivos en conflicto y lo declara con `out_of_scope` (R78). |
| A23 | `scripts/` entero como prefijo de enforcement (Q5) | Más amplio de lo pedido (Q5 nombra lo que ejecuta o importa `./init.sh`); se listan los archivos uno a uno, igual que los de D2. |
| A24 | Mantener el aborto de C6 cuando `./init.sh` falla dos veces (revisión 2) | Sustituida por Q3: se consulta al humano sin abortar, para no perder el trabajo del merge. |
| A25 | Quitar el bloqueo de llaves (`MERGER_BRACE`) para cumplir R61 tal como estaba (revisión 4) | Reabre el hueco `git diff {--output=out.txt,HEAD}` ⇒ `--output` (escritura fuera de la lista de permitidos, D5). Se cambia el spec y se mantiene el código. |
| A26 | Borrar `process_merger.md`/`process_implementer_merge.md` antes de cada merge, o en `/sync-main` (revisión 4) | Son historia versionada que enlaza la Bitácora de merges anteriores; borrarlos rompe esos links y ensucia el árbol que R9 exige limpio. |
| A27 | Decidir si un informe es del merge en curso por las notas del leader en «Sesión actual» (quién actuó) (revisión 4) | Depende de la memoria del leader; `git status --porcelain` es una fuente externa que el reviewer también puede comprobar. |
| A28 | Ampliar el escape de R25 para que el aborto funcione con `guard.mjs` o `harness_common.mjs` en conflicto (revisión 4) | Con marcadores, Node no puede cargar el hook: no hay código del guard que se ejecute. Permitirlo fuera del hook (p. ej. en `settings.json`) abriría una vía sin enforcement. Lo ejecuta el humano (R85). |

## 7. Decisiones del humano (resueltas, 2026-12-06)

- **D1 — Tests vs. comprobaciones. Resuelta:** por ahora, comprobaciones
  reproducibles en repos temporales (R55, R56), sin tests permanentes. Además: el
  reviewer se lanza **siempre** tras un merge, haya o no conflictos (R28, R29,
  R59), y el merge queda sin commitear hasta su aprobación, también sin conflictos
  y en el caso fast-forward (R11, R72-R75, A15). Si el merge afecta al harness, el
  reviewer revisa specs y docs donde se modificó el harness y verifica que todo se
  siga cumpliendo; si algo ya no se cumple, se consulta al humano sin abortar
  (R65, R66 ⇒ R81; revisión 3, Q2).
  Ajustes de pre-commit/CI: regla de merge siempre activa (R42, R44, R45),
  `pre-merge-commit` (R73, R74), regla de commits de merge en la CI (R75) y modo
  ejecutable de los hooks (R77).
- **D2 — Lista de archivos de enforcement** (§3). **Aprobada tal cual.** Incluye
  capa 1 (`CLAUDE.md`, `.claude/agents/`, `.claude/commands/`), capa 2, capa 3 y
  configuración. Excluye `docs/enforcement.md`. **Ampliada por Q5:** `init.sh`,
  `scripts/init.mjs` y `scripts/issue_import.mjs` pasan a ser enforcement (R83).
- **D3 — `<name>` del merge. Resuelta:** es el campo `name` del `feature.json` de
  la feature que la rama actual creó o modificó respecto de `origin/main`; si hay
  más de una (o ninguna), el leader pregunta al humano (R8, R10, A16).
- **D4 — Tercera `CHANGES_REQUESTED`. Se mantiene** (R32, A11). La resolución se
  basa siempre en lo que dice la documentación (R67-R69); máximo tres vueltas
  merger/reviewer antes de consultar al humano (R31, R32).
- **D5 — Reparto de comandos. Resuelta:** el leader ejecuta `git fetch`,
  `git merge origin/main`, `git merge --abort` y el commit; el merger solo resuelve
  los conflictos que deja el merge. El guard permite al merger en `Bash` solo
  `git status`, `git diff`, `git log`, `git show`, `git add` de los archivos en
  conflicto y `./init.sh`; todo lo demás, bloqueado (lista de permitidos), con
  encadenados, redirecciones y variantes que escriben (`--output`) contemplados
  (R5, R61-R64, A14). Se mantiene R24 (bloqueo de `git merge`/`git pull` para el
  resto de agentes distintos del leader).

### Respuestas a las dudas de la revisión 2 (revisión 3, spec aprobado con estos cambios)

- **Q1 — Qué es harness.** Todo lo que está fuera de `backend/` y `frontend/`
  (las entradas de `dev_dirs`), más las futuras `backend/docs/` y
  `frontend/docs/`. `specs/` y `progress/` son harness, pero un cambio solo en
  ellos no dispara la revisión de specs/docs del harness (R65); el reviewer los
  revisa igual como parte de todos los cambios (R29). Glosario de
  `requirements.md`, R65.
- **Q2 — Regla del harness que deja de cumplirse.** Se consulta al humano **sin**
  abortar el merge: veredicto `NEEDS_HUMAN` (R30, R66, R81, A18).
- **Q3 — `./init.sh` rojo cuando el merger no puede actuar.** Lo corrige el
  `implementer` en modo merge y el reviewer revisa la corrección (R28, R29, R60,
  R78, R79, R82). Dos fallos seguidos de `./init.sh` ⇒ se consulta al humano
  **sin** abortar (R40; reemplaza el aborto de C6 para los tests, A24). El
  implementer atiende también los `CHANGES_REQUESTED` de merges sin conflictos,
  con el mismo máximo de tres revisiones y consulta sin abortar (R70, R71, R32).
  Los demás abortos (enforcement, semántico, contradicción con un
  `requirements.md`: R36-R38) no cambian. Guard y pre-commit verificados para el
  implementer con un merge en curso (§4.1, R80, G24, M15, M16).
- **Q4 — Efectos de la red de seguridad.** Sin cambios.
- **Q5 — Hueco de `./init.sh`.** `init.sh`, `scripts/init.mjs` y
  `scripts/issue_import.mjs` (con `scripts/harness_common.mjs`, ya incluido) pasan
  a `ENFORCEMENT_PATHS`; se elimina el hueco aceptado (§3, §4, R83, A23).

## 8. Verificación reproducible

Scripts efímeros fuera del repo (scratchpad), lanzados con `node <archivo>`: crean
repos git temporales con `fs.mkdtempSync` y ejecutan git con `spawnSync` (un
`git commit` directo desde Bash lo bloquea el guard para agentes distintos del
leader, también fuera del repo). Cada repo temporal recibe una copia de
`harness.json` (con las entradas nuevas) y, para §8.2, de `scripts/harness_gate.mjs`,
`scripts/harness_common.mjs`, `githooks/pre-commit` y `githooks/pre-merge-commit`,
con `git config core.hooksPath githooks`. Se borran al terminar. Los merges del
fixture usan `git merge --no-ff --no-commit` salvo que el caso diga otra cosa.

### 8.1 Guard (R16-R21, R24, R25, R61-R64, R80, R83)

Fixture: `main` y `feat` divergen y conflictan en `docs/a.md` (protegida, no
enforcement), `notes.txt` (no protegida) y `.claude/agents/x.md` (enforcement);
`docs/b.md` y `other.txt` existen sin conflicto. `feat` hace `git merge main`.
Payload por stdin a `node <repo>/.claude/hooks/guard.mjs` con
`CLAUDE_PROJECT_DIR=<temporal>`.

| # | Agente | Llamada | Esperado | R |
|---|--------|---------|----------|---|
| G1 | merger | `Edit docs/a.md` | 0 | R16 |
| G2 | merger | Bash `cat > docs/a.md <<'EOF' … EOF` (revisión 2: antes 0) | 2 | R63 |
| G3 | merger | PowerShell `Set-Content -Path notes.txt -Value x` (revisión 2: antes 0) | 2 | R64 |
| G4 | merger | `Edit docs/b.md` (protegida, sin conflicto) | 2 | R17 |
| G5 | merger | `Write other.txt` (sin conflicto) | 2 | R17 |
| G6 | merger | `Write specs/f/process_merger.md` | 0 | R17, R22 |
| G7 | merger | `Edit .claude/agents/x.md` (en conflicto) | 2, mensaje de enforcement | R18 |
| G8 | merger | `Edit docs/a.md` tras `git merge --abort` | 2 | R19 |
| G9 | merger | `Edit docs/a.md` con `CLAUDE_PROJECT_DIR` en un directorio sin git (con `harness.json`) | 2 | R20 |
| G10 | reviewer | `Edit notes.txt` con `harness.json` variante que da `@conflicted` al reviewer | 2 | R21 |
| G11 | merger / implementer / reviewer | Bash `git merge --continue`, `git merge --abort`, `git pull`; PowerShell `git merge origin/main` | 2 | R24, R63, R64 |
| G12 | leader (`agent_type` vacío) | `git merge --abort` con merge en curso | 0 | R24, R25 |
| G13 | merger | Bash `git checkout --theirs -- docs/a.md` / `-- docs/b.md` (revisión 2: antes 0 / 2) | 2 / 2 | R63 |
| G14 | leader | `harness.json` con marcadores: `git merge --abort` / `git status` / `git merge --abort; rm x` | 0 / 2 / 2 | R25 |
| G15 | merger | Bash `git status`, `git status --porcelain`, `git diff --check`, `git diff MERGE_HEAD...HEAD -- docs/a.md`, `git log --oneline HEAD..MERGE_HEAD`, `git show MERGE_HEAD:docs/a.md`, `./init.sh`; revisión 4: `git log -1 HEAD@{1}`, `git show HEAD^{tree}` (llaves de revisión, no son metacaracteres) | 0 cada uno | R61 |
| G16 | merger | Bash `git add docs/a.md`, `git add -- docs/a.md notes.txt` | 0 | R62 |
| G17 | merger | Tras G16 (`git ls-files -u` ya no lista `docs/a.md`): `Edit docs/a.md` y otra vez `git add docs/a.md` | 0 / 0 | R16, R62 |
| G18 | merger | Bash `git add docs/b.md`, `git add .`, `git add -A`, `git add -u`, `git add docs/`, `git add 'docs/*.md'`, `git add :/docs/a.md`, `git add -f docs/a.md`, `git add .claude/agents/x.md`, `git add`; revisión 4: `git add {docs/a.md,notes.txt}` (llave sin `@`/`^`) | 2 cada uno | R62, R63 |
| G19 | merger | Bash `git status; rm x`, `git status && touch y`, `git diff > out.txt`, `git log \| tee out`, `git show $(echo HEAD)`, `` git show `echo HEAD` ``, `git status` + salto de línea + `rm x`, `git status &`, `git diff --output=out.txt`, `git log --output out`, `git show --outp=x`, `git -c core.pager=x diff`, `git -C . status`, `GIT_EXTERNAL_DIFF=x git diff`, `env git status`, `bash ./init.sh`, `./init.sh --x`, `git stash`, `git restore docs/a.md`, `git reset`, `git commit --dry-run`, `git fetch`, `cat docs/a.md`, `ls`, `node -e "1"`; revisión 4: `git diff {--output=out.txt,HEAD}`, `git diff x{,--output=x}`, `git diff {a,b}`, `git diff '{a,b}'`, `{git,status}` | 2 cada uno, mensaje con la lista de permitidos | R63 |
| G20 | merger | PowerShell `git status` / `Get-Content docs/a.md` | 2 / 2 | R64 |
| G21 | merger | Repo con un merge con conflicto en `docs/a.md` ya commiteado (comprobar que `git ls-files --resolve-undo` lo lista antes del merge nuevo) y un merge nuevo sin conflictos en curso: `Edit docs/a.md` y `git add docs/a.md` | 2 / 2 | R17, R19, R63 |
| G22 | implementer / reviewer | Bash `git status`, `cat notes.txt` (control: el resto de agentes no se ve afectado por la lista del merger) | 0 | R26 |
| G23 | merger | Variante del fixture con conflicto también en `init.sh`, `scripts/init.mjs` y `scripts/issue_import.mjs`: `Edit` de cada uno / Bash `git add scripts/init.mjs` | 2, mensaje de enforcement / 2 | R18, R62, R83 |
| G24 | implementer | Merge sin conflictos en curso (`MERGE_HEAD` presente): `Edit docs/b.md` (protegida) / `Write specs/f/process_implementer_merge.md` / `Write other.txt` (fuera de su lista, control) / Bash `./init.sh` / Bash `git merge --continue` / Bash `git commit -m x` | 0 / 0 / 2 / 0 / 2 / 2 | R24, R26, R80 |

Más: humo del hook (`command` real de `PreToolUse`) con G1 y G4; comparación
diferencial (punto 4) de la versión anterior frente a la nueva sobre un corpus
sin `agent_type` `merger` ni `git merge`/`git pull` de no-leader, con caso de
control (R26); prueba con agentes reales (punto 5) incluyendo al merger fuera de
merge: `Write` de un `guard_probe*` nuevo (bloqueo), `Bash` `touch guard_probe_m`
(bloqueo), `Bash` `git status` (permitido) y `Write` de
`specs/4-agente-merger-para-resolver-conflictos-de-merge/process_merger.md`
(permitido, se borra después) (R57).

### 8.2 Gate y hooks de git (R42, R44-R48, R73-R75)

| # | Escenario | Esperado | R |
|---|-----------|----------|---|
| M1 | Merge sin conflictos; `main` trae `specs/B/` y `docs/c.md` (protegida) sin tocar en `feat`; `git commit --no-edit` (pre-commit real) sin informe / con `specs/A/process_reviewer_merge.md` APPROVED staged | 1 (`[harness] Commit/PR rechazado:`) / 0, commit creado | R42, R44, R45 |
| M2 | Conflicto en `docs/a.md` resuelto (`git add`) + `specs/A/process_merger.md` + `specs/A/process_reviewer_merge.md` con `**Veredicto:** APPROVED`, staged | 0 | R44 |
| M3 | Como M2 sin `process_reviewer_merge.md` / con `CHANGES_REQUESTED` / sin `process_merger.md` (con resolve-undo no vacío) | 1, `[harness] Commit/PR rechazado:` | R44, R45 |
| M4 | Rama que admitiría fast-forward: `git merge --no-ff --no-commit main` deja `MERGE_HEAD`; commit sin informe / con informe APPROVED | 1 / 0 | R42, R44, R45 |
| M5 | `process_reviewer_merge.md` APPROVED traído sin cambios desde `main` (no en el conjunto de resolución) | 1 | R44, R45 |
| M6 | Dos carpetas que cumplen R44 | 1 | R45 |
| M7 | Sin merge en curso: protegida sin feature ⇒ 1; con feature `in_progress` ⇒ 0; con dos ⇒ 1 | 1 / 0 / 1 | R46 |
| M8 | M3 con `HARNESS_BYPASS=1` | 0 | R47 |
| M9 | `--range main feat` tras fusionar `main` con un commit de merge que lleva `specs/A/process_reviewer_merge.md` APPROVED (con `specs/B/` `pending` y `specs/C/` `done` sin APPROVED en `main`) y `specs/A/` `done` APPROVED en `feat`; también tras avanzar `main` | 0 | R48, R75 |
| M10 | Como M9 con `specs/A/` `in_progress` | 1 (control: la CI sigue exigiendo) | R48 |
| M11 | Como M9 pero el commit de merge se creó con `HARNESS_BYPASS=1` sin `process_reviewer_merge.md` (también con un PR sin rutas protegidas) / con el trailer `Harness-Bypass: x` en un commit del rango | 1 con el hash corto del merge / 0 | R75 |
| M12 | `pre-merge-commit` real: `git merge --no-edit main` limpio (commit automático) | código ≠ 0, `[harness] Commit/PR rechazado:`, `MERGE_HEAD` presente, `HEAD` sin mover | R73 |
| M13 | M12 con `HARNESS_BYPASS=1` | 0, commit de merge creado | R74 |
| M14 | `git ls-files -s githooks/` en el repositorio | `100755` para `pre-commit` y `pre-merge-commit` | R77 |
| M15 | Merge sin conflictos en curso; corrección del implementer en `docs/d.md` (protegida, no cambiada por ningún lado) + `specs/A/process_implementer_merge.md` + `specs/A/process_reviewer_merge.md` APPROVED, staged; `git commit --no-edit` (pre-commit real), con `specs/A/` en `spec_ready` | 0, commit creado (la regla de merge no exige `in_progress`) | R42, R44 |
| M16 | Como M2 más una corrección del implementer en `docs/e.md` (sin conflicto) y `specs/A/process_implementer_merge.md`, staged / lo mismo sin `process_reviewer_merge.md` | 0 / 1 | R44, R45 |

### 8.3 Inspecciones

R1-R15, R22, R23, R27-R41, R49-R54, R57, R59, R60, R65-R72, R76, R78-R84: lectura del
archivo con lo esperado (grep de los literales: `resolved ->`, `escalate ->`,
`out_of_scope ->`, `NEEDS_HUMAN`, `process_implementer_merge.md`, «Modo merge» en
`implementer.md`, `init.sh`/`scripts/init.mjs`/`scripts/issue_import.mjs` en
`ENFORCEMENT_PATHS`; R40, R81 y R84 sin `git merge --abort` en su rama;
`git merge --no-ff --no-commit origin/main`, `origin/main...HEAD`,
`git merge --abort`, `process_reviewer_merge.md`, `ESCALATE`, `@conflicted`,
`Already up to date`, `pre-merge-commit`…). R8: el frontmatter no tiene
`argument-hint`. R12: grep de `rebase`/`--force` solo en frases de prohibición.
R35: grep de `permissions.ask`. R58: `./init.sh`.

Revisión 4: R28, R29, R33, R41, R49: `leader.md` («Resultado de `./init.sh`»,
«Cerrar el merge», «Si abortas») y `reviewer.md` («Modo merge») usan el criterio
de §5.6 (grep de `git status --porcelain`) en lugar de «si existe» para
`process_merger.md` y `process_implementer_merge.md`; en «Si abortas» la
comprobación va antes de `git merge --abort`. R14, R85: «Si abortas» de
`leader.md` ordena, si el guard bloquea el aborto, no reintentarlo con otra forma
ni herramienta, pedir al humano que ejecute `git merge --abort` en su terminal y
registrar R41 solo tras su confirmación.
