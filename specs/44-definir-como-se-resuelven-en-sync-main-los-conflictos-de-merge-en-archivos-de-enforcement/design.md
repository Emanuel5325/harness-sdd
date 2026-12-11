# Design — 44-definir-como-se-resuelven-en-sync-main-los-conflictos-de-merge-en-archivos-de-enforcement

> Ámbito **harness**. Sin tests: cada `R<n>` se verifica con una comprobación
> reproducible (§12 y §13). Los archivos de enforcement se cambian solo por el draft
> de esta feature (§3).

## 1. Estado de partida

- `.claude/agents/leader.md`, «Tras el comando de merge»: con un archivo de
  enforcement en conflicto el leader ejecuta `git merge --abort` sin lanzar al
  `merger` (feature 4, R36). `docs/protocol.md` lo dibuja como M4
  (`fusionando` → `abortado`).
- `.claude/agents/merger.md`: «Los archivos de enforcement no se tocan aunque estén
  en conflicto: termina con `escalate`».
- Guard (`decide`, rama de herramientas de archivo): el `merger` recibe
  «`<ruta>` es un archivo de enforcement: … el leader debe abortar el merge». Con
  `Bash`, `git add` de un archivo de enforcement está fuera de su lista.
- Gate (`checkStagedMerge`): con conflictos exige `process_merger.md` en el conjunto
  de resolución. Si el humano resuelve a mano no hay `process_merger.md` y el commit
  se rechaza: es el paso manual que describe el issue.
- Con marcadores de conflicto en `.claude/hooks/guard.mjs` o
  `scripts/harness_common.mjs` el guard no carga y bloquea todo; con marcadores en
  `harness.json` el guard no puede leerlo (solo pasa `git merge --abort`, R25 de la
  feature 4). Lo mismo puede pasar con `.claude/settings.json` (hooks),
  `.claude/hooks/protocol.mjs` (lanzar agentes) o `.claude/agents/merger.md` (la
  definición del propio merger).
- **Draft propio desfasado.** Una feature `in_progress` conserva su draft ya
  promovido hasta el cierre (feature 11, R39). Si `main` cambia uno de sus destinos
  y git lo fusiona sin conflicto, tras el merge el destino tiene el cambio de `main`
  y el draft no: `check` lo lista `(modificado)` y `command` generaría un `cp` que
  revierte el cambio de `main`. Además, con R1, el siguiente `/sync-main` se negaría
  a fusionar. Hoy nada lo detecta; el humano pidió resolverlo en esta feature.

## 2. Decisiones

| D | Decisión | `R<n>` |
|---|----------|--------|
| D1 | Un conflicto en un archivo de enforcement **no aborta** el merge: el leader lo neutraliza y lanza al `merger` | R1-R4, R8, R9 |
| D2 | **Neutralización**: antes del merger, el leader ejecuta `git checkout --ours -- <rutas>` sobre los archivos de enforcement sin resolver con etapa 2. El árbol vuelve a tener las reglas activas antes del merge (las del lado propio, ya aprobadas) y las rutas siguen sin resolver en el índice (siguen en `@conflicted`). El guard lo permite con una excepción estrecha, como la de `git merge --abort`. Si el guard no carga, la ejecuta el humano | R3, R5-R7 |
| D3 | El `merger` resuelve **todos** los archivos en conflicto con las mismas reglas de siempre; la versión resuelta de cada archivo de enforcement va **completa** a su ruta de draft en `specs/<name>/draft/`. Nuevo patrón `@conflicted_draft` para esas rutas | R10-R18, R40 |
| D4 | Un archivo de enforcement en conflicto que falta en uno de los lados (modificar/borrar) es un conflicto semántico: `escalate` | R16 |
| D5 | **Promoción dentro del merge** con dos subcomandos nuevos de `draft_flow.mjs` acotados a los archivos de enforcement en conflicto: `merge-command` (línea que copia cada draft a su destino y **borra** esos drafts) y `merge-check`. La ejecuta el humano; no se commitea aparte, entra en el commit del merge | R19-R32, R57-R59 |
| D6 | Precondición de `/sync-main`: `check <name>` en 0 (sin draft pendiente de la feature), para que el merger no pise una propuesta sin promover | R1 |
| D7 | El pre-commit, con archivos de enforcement en conflicto, exige además: fila en `process_merger.md`, ruta de draft fuera del índice y sin marcadores en el contenido del índice | R41-R44 |
| D8 | El `reviewer` en modo merge aplica criterios explícitos a los archivos de enforcement: `merge-check`, comparación línea a línea, no ampliar permisos, `node --check`, humo del hook si cambian hooks o `settings.json` | R33-R39 |
| D9 | **Draft propio desfasado**: en todo merge, tras la neutralización y antes del `merger` o de `./init.sh`, el leader ejecuta `node scripts/draft_flow.mjs merge-prune <name>`, que **borra** los archivos de draft propios ya promovidos en `HEAD` cuyo destino cambió el merge sin conflicto (y quita las líneas de borrado equivalentes). Solo borra: nunca escribe contenido en el draft ni toca un destino. Si encuentra un draft sin promover (no debería, por D6), no toca nada y el flujo se detiene | R60-R70 |
| D10 | El reviewer en modo merge exige `check <name>` en 0 en **todo** merge (`NEEDS_HUMAN` si no); el pre-commit rechaza el commit de un merge cuya carpeta tiene un draft pendiente respecto del índice | R71, R72, R43 |

Quién escribe `process_merger.md`: **solo el `merger`**, en todo merge con
conflictos (enforcement incluido). El humano ya no resuelve a mano, así que no hay
paso manual fuera del flujo: sus únicas intervenciones son la línea de promoción del
merge (y, si el guard no carga, la neutralización), las dos generadas por el harness.
`merge-prune` no añade ninguna: lo ejecuta el leader.

**Por qué borrar el draft desfasado (D9).** Es un archivo de draft igual al destino
de `HEAD`: su contenido ya está activo y commiteado, y se recupera con
`git show HEAD:<ruta de draft>`. Tras el merge, la versión vigente es la fusionada
(cambio propio + cambio de `main`). Borrarlo es lo mismo que la línea de promoción
del merge hace con el draft propio de un archivo en conflicto (Q6): queda superado
por la versión combinada. Si la feature vuelve a necesitar cambiar ese archivo, el
`implementer` parte de la versión fusionada con `add` (feature 11, R30), sin riesgo
de revertir `main`. Con D6 (`check` en 0 antes del merge), los únicos archivos de
draft distintos de su destino tras el merge son los que el merge cambió: lo que no
encaje con «promovido en `HEAD`» es una anomalía y para el flujo (R62, R68).

## 3. Archivos

| Archivo | Cómo | `R<n>` |
|---------|------|--------|
| `scripts/harness_common.mjs` | draft | R5, R12, R13, R15, R41 |
| `.claude/hooks/guard.mjs` | draft | R5, R6, R12-R15 |
| `scripts/draft_flow.mjs` | draft | R27-R32, R57-R66 |
| `scripts/harness_gate.mjs` | draft | R41-R43, R72 |
| `harness.json` | draft | R11, R50 |
| `.claude/agents/leader.md` | draft | R3, R4, R7, R9, R19-R26, R67, R68, R70 |
| `.claude/agents/merger.md` | draft | R10, R16-R18, R40 |
| `.claude/agents/reviewer.md` | draft | R33-R39, R71 |
| `.claude/commands/sync-main.md` | draft | R1, R2, R69 |
| `docs/enforcement.md` | en su sitio | R40, R44-R48, R73 |
| `docs/protocol.md` | en su sitio | R8, R51, R74 |
| `docs/index.md` | en su sitio | R49 |
| `docs/verification.md` | en su sitio | R52, R75 |

`ENFORCEMENT_PATHS` no cambia. `.claude/agents/implementer.md` no cambia: en modo
merge sigue terminando `blocked` si la corrección exige un archivo de enforcement
(feature 11, R12); con el archivo en conflicto, quien corrige es el `merger`.

## 4. Flujo completo (con archivos de enforcement en conflicto)

1. `/sync-main`: precondiciones (worktree limpio, sin merge), `git fetch origin`,
   fijar `<name>`, **`node scripts/draft_flow.mjs check <name>` en 0** (D6) y
   `git merge --no-ff --no-commit origin/main`.
2. Conflictos (`git ls-files -u`). Sin conflictos se salta al paso 3 y, si
   `merge-prune` sale con 0, a `./init.sh` (paso 8). Si alguno es de enforcement
   (`fusionando` → `neutralizando`):
   - el leader calcula `N` = archivos de enforcement de `git ls-files -u` con una
     entrada de etapa `2` (los borrados en el lado propio no tienen marcadores). Si
     el guard no le deja ejecutar `git ls-files -u` (con `harness.json` con
     marcadores el guard no puede leerlo y solo deja pasar `git merge --abort` y la
     neutralización), usa las líneas `CONFLICT` de la salida del comando de merge:
     `CONFLICT (content)` y `CONFLICT (add/add)` tienen etapa 2; en
     `CONFLICT (modify/delete)`, solo si el lado borrado es el fusionado;
   - si `N` no está vacío, ejecuta `git checkout --ours -- <N>` (una sola llamada
     `Bash`, rutas literales, sin encadenar);
   - si el guard lo bloquea o falla (`[harness] Bloqueado: error inesperado…`, Node),
     no reintenta: pide al humano la misma línea en Git Bash, desde la raíz y fuera de
     Claude Code, y espera su confirmación (intervención registrada).
3. **Draft propio desfasado** (D9, en todo merge, con o sin conflictos): el leader
   ejecuta `node scripts/draft_flow.mjs merge-prune <name>` y anota sus líneas `[OK]`
   en la «Sesión actual». Va después de la neutralización porque, con marcadores en
   `harness.json`, `harness_common.mjs` o `draft_flow.mjs`, ni el guard ni el script
   funcionan. Si sale con un código distinto de 0: `detenido` (M24, M25), sin
   abortar.
4. El leader anota la lista (marcando los de enforcement) y lanza al `merger` con
   `<name>`, la lista y cuáles son de enforcement (`resolviendo`).
5. El `merger` resuelve: los archivos normales en su sitio (como hoy); los de
   enforcement, con `Write` en su ruta de draft en `<name>` (versión completa, también
   si es igual al lado propio). Escribe `process_merger.md` con la sección
   `## Archivos de enforcement`.
6. `resolved` con archivos de enforcement en conflicto (`promoviendo`): el leader
   ejecuta `node scripts/draft_flow.mjs merge-command <name>`.
   - Código 0: pide al humano que ejecute la línea (R20).
   - Código distinto de 0: relanza al `merger` con la salida (M21); si vuelve a
     fallar, `detenido` (M22).
7. El humano ejecuta la línea: copia cada draft a su destino, borra esos drafts y
   termina con `merge-check`. El leader registra la intervención y ejecuta
   `merge-check <name>`: en 0 sigue con `./init.sh` (`verificando`); si no, o si el
   humano rechaza, `detenido`.
8. `./init.sh` verde → `reviewer` en modo merge, con los criterios de enforcement
   (§10.4) y, en todo merge, `check <name>` en 0 (R71). `CHANGES_REQUESTED` con
   conflictos → el `merger` reescribe el draft (las rutas siguen en `@conflicted`) y
   se vuelve al paso 6.
9. `APPROVED` → «Cerrar el merge»: `git add` de los archivos en conflicto (también los
   de enforcement, ya promovidos), de cada ruta que lista
   `git ls-files --deleted --modified -- specs/<name>/draft/` (registra los borrados
   de la promoción y de `merge-prune`), de los informes y de `history.md`;
   `git commit --no-edit`. El pre-commit aplica D7 y R72.

Tras el paso 3, `check <name>` solo puede listar destinos de `E` (R66); tras el paso
7, ninguno. Así, tras un merge, `check` no propone revertir cambios de `main`.

Deshacer una promoción antes del commit: `git checkout --ours -- <rutas>` (vuelve al
lado propio; las rutas siguen sin resolver si el leader aún no hizo `git add`) y
relanzar al `merger`, que vuelve a escribir los drafts.

## 5. `scripts/harness_common.mjs`

Funciones nuevas (exportadas), sin efectos secundarios y sin lanzar:

```js
/** Rutas de `git ls-files -u` con un merge en curso; [] sin merge o si git falla. */
export function unmergedFiles(root) { … }

/** Ruta de draft de `rel` en la feature `name` (antes en draft_flow.mjs). */
export function draftPathFor(name, rel) { … }

/** { name, dest } si `rel` es `specs/<name>/draft/<x>.draft` con `name` en [a-z0-9-]+; si no, null. */
export function draftTarget(rel) { … }

/** ¿Puede `agent` escribir `rel` como ruta de draft de un archivo de enforcement en conflicto? */
export function conflictDraftAllows(agent, rel, conflicted) {
  const t = draftTarget(rel);
  return CONFLICT_WRITERS.has(agent) && t !== null && conflicted.includes(t.dest) && isEnforcement(t.dest);
}

/** ¿El texto tiene un marcador de conflicto? Línea con 7 `<` o 7 `>` y espacio o fin. */
export function hasConflictMarker(text) { return /^(<{7}|>{7})( |$)/m.test(String(text)); }

/** ¿El informe tiene una fila de `rel`? Línea que empieza por "| `rel` |". */
export function hasReportRow(text, rel) { … }
```

- `draftTarget` decodifica cada segmento con `_` inicial a `.` (inversa de
  `draftPathFor`); `borrar.txt` y lo que no termina en `.draft` devuelven `null`.
- `agentAllows`: `if (pattern === "@conflicted_draft") return conflictDraftAllows(key, rel, conflicted);`.
  `matchesPattern` devuelve `false` para `@conflicted_draft` (como para
  `@conflicted`).
- `scripts/draft_flow.mjs` importa `draftPathFor` de aquí y conserva su export
  (`export { draftPathFor }`) para no romper a quien lo importe.

## 6. `.claude/hooks/guard.mjs`

### 6.1 Excepción de neutralización (R5, R6)

En `decide`, inmediatamente después de la excepción de `git merge --abort` y
**antes** de `loadProtectedPaths` (así funciona con `harness.json` con marcadores):

```js
if (tool === "Bash" && COMMITTERS.has(agent) && leaderNeutralizeAllowed(toolInput.command || "", root)) {
  return { block: false };
}
```

```js
/** R5: `git checkout --ours -- <rutas>` sobre archivos de enforcement sin resolver. */
function leaderNeutralizeAllowed(command, root) {
  const cmd = String(command).trim();
  if (MERGER_META.test(cmd) || MERGER_BRACE.test(cmd)) return false;
  const t = tokenize(cmd);
  if (t[0] !== "git" || t[1] !== "checkout" || t[2] !== "--ours" || t[3] !== "--" || t.length < 5) return false;
  const unmerged = unmergedFiles(root);
  return t.slice(4).every((p) => {
    if (/[*?[]/.test(p) || p.startsWith(":")) return false;
    const rel = relativeToRoot(p, root);
    return rel !== null && unmerged.includes(rel) && isEnforcement(rel);
  });
}
```

Todo lo que no cumple sigue el análisis de siempre: `git checkout … -- <ruta
protegida>` del leader se bloquea por rutas protegidas (R6). `PowerShell` no tiene
excepción.

### 6.2 Merger (R12-R15)

- Rama de herramientas de archivo, `CONFLICT_WRITERS.has(agent) && isEnforcement(rel)`:
  mensaje nuevo (R14):

  ```text
  [harness] Bloqueado: `<rel>` es un archivo de enforcement: el merger no lo escribe en su sitio aunque esté en conflicto; escribe su versión resuelta completa en su ruta de draft, specs/<name>/draft/<rel'>.draft (docs/enforcement.md, «Merge de origin/main»).
  ```

  (`<name>` literal; `<rel'>` calculado con la regla de `draftPathFor`.)
- Las rutas `specs/<n>/draft/…` no son protegidas: las decide `agentAllows` con
  `@conflicted_draft` (R12, R13). `@conflicted_draft` solo concede algo al `merger`
  (R15).
- `mergerBashDecision` no cambia: el merger no escribe con `Bash` ni hace `git add` de
  archivos de enforcement.

## 7. `scripts/draft_flow.mjs`

Comentario de cabecera y `USAGE` con los dos subcomandos nuevos:

```text
uso: node scripts/draft_flow.mjs check <name> | command <name> | add <name> <ruta> | stage <name> <dir> | merge-command <name> | merge-check <name> | merge-prune <name>
```

La frase de la cabecera «Ningún subcomando escribe en un destino» se mantiene y se
añade: «`add` y `merge-prune` solo escriben en `specs/<name>/draft/`».

```js
/** E: archivos en conflicto que son de enforcement, ordenados. Código 2 sin merge en curso. */
function mergeEnforcementConflicts(root) {
  if (!mergeInProgress(root)) throw new DraftError("no hay un merge en curso");
  return conflictedFiles(root).filter(isEnforcement).sort(byPath);
}

function mergeCommand(root, name) { … }   // R30, R31, R57
function mergeCheck(root, name) { … }     // R32, R58

SUBCOMMANDS["merge-command"] = [mergeCommand, 1];
SUBCOMMANDS["merge-check"] = [mergeCheck, 1];
```

Orden en ambos: `mergeEnforcementConflicts` (R28) y después `loadDraft` (R29).

**`merge-command`:**

1. `E` vacío → `[OK]    merge de <name>: sin archivos de enforcement en conflicto`, 0.
2. Rutas de draft que faltan → por stderr
   `[harness] falta el draft de <ruta>: <ruta de draft>` (una por cada una), código 1,
   sin línea.
3. Línea: por cada `e` de `E` (orden de ruta)
   `mkdir -p -- '<carpeta>' && cp -- '<ruta de draft>' '<e>'` (sin `mkdir` en la
   raíz); después, si el conjunto de archivos del draft (`walkDraft`, incluido
   `borrar.txt`) es exactamente el de las rutas de draft de `E`,
   `rm -r -- 'specs/<name>/draft'`; si no, `rm -- '<ruta de draft>'` por cada una; al
   final `node scripts/draft_flow.mjs merge-check '<name>'`. Unidos con ` && `.
   Ejemplo:

   ```bash
   mkdir -p -- '.claude/agents' && cp -- 'specs/1-x/draft/_claude/agents/reviewer.md.draft' '.claude/agents/reviewer.md' && rm -r -- 'specs/1-x/draft' && node scripts/draft_flow.mjs merge-check '1-x'
   ```

**`merge-check`:** por cada `e` de `E` (orden de ruta) y en este orden de motivos,
una línea `[PEND]  <e> (draft sin promover)` si existe su ruta de draft,
`[PEND]  <e> (sin fila en process_merger.md)` si
`specs/<name>/process_merger.md` (árbol de trabajo) no tiene su fila (o no existe), y
`[PEND]  <e> (marcadores de conflicto)` si el archivo del árbol de trabajo tiene un
marcador. Alguna → código 1. Ninguna →
`[OK]    merge de <name>: archivos de enforcement en conflicto promovidos`, 0.

Ninguno de los dos escribe nada (R59). Las rutas ya están validadas por
`destinationError`: no contienen comillas.

**`merge-prune`** (R60-R66). Orden: `mergeEnforcementConflicts` (R28, vía R61),
`loadDraft` (R29, vía R61) y después:

```js
SUBCOMMANDS["merge-prune"] = [mergePrune, 1];

/** R62-R64: borra el draft propio que el merge dejó desfasado. Solo escribe bajo specs/<name>/draft/. */
function mergePrune(root, name) {
  const E = new Set(mergeEnforcementConflicts(root));
  const draft = loadDraft(root, name);
  const stale = [], unpromoted = [], staleLines = [];
  for (const { draft: source, dest } of draft.files) {
    if (E.has(dest) || sameBytes(root, source, dest)) continue;        // al día o lo resuelve el merger
    if (promotedInHead(root, source, dest)) stale.push({ dest, source });
    else unpromoted.push({ dest, source });
  }
  for (const dest of draft.deletions) {
    if (E.has(dest) || !fs.existsSync(path.join(root, dest))) continue; // sin pendiente
    if (inHead(root, dest)) unpromoted.push({ dest, source: `${draftDir(name)}/${DELETE_LIST}` });
    else staleLines.push(dest);
  }
  if (unpromoted.length) throw new DraftError(…, 1);  // una línea por cada uno, orden de destino (R62)
  if (!stale.length && !staleLines.length) { /* [OK] sin drafts propios desfasados (R64) */ return 0; }
  // R63: borrar archivos, reescribir borrar.txt sin esas líneas (o borrarlo), podar carpetas vacías.
}
```

- `sameBytes`: la misma comparación byte a byte que `pending` (si el destino no
  existe, `false`).
- `promotedInHead(root, source, dest)`: `git rev-parse -q --verify HEAD:<dest>`
  sale con 0 y su id es igual al de `git hash-object --path=<dest> -- <source>`
  (con `--path` se aplican los atributos del destino, así un cambio de fin de línea
  de `core.autocrlf` no cuenta como diferencia).
- `inHead(root, dest)`: `git cat-file -e HEAD:<dest>` sale con 0.
- Un error de git (no se puede ejecutar o sale con un código inesperado) termina con
  código 1 sin tocar nada: la decisión se toma entera antes de escribir.
- Mensaje de error: una línea por stderr
  `[harness] draft sin promover en el merge: <destino> (<origen>)` por cada uno; el
  `main` actual antepone `[harness] ` a `err.message`, así que el mensaje se arma con
  saltos de línea y el prefijo en cada línea salvo la primera.
- Poda: tras borrar, se sube desde la carpeta de cada archivo borrado hasta
  `specs/<name>/draft` (incluida) borrando cada carpeta vacía (`fs.rmdirSync`).
- Salida en orden de destino; los dos tipos de línea mezclados en ese orden.

Por qué se compara contra `HEAD` y no contra la base del merge: con D6 el draft era
igual al destino al empezar el merge y el worktree estaba limpio, así que
«promovido» equivale a «igual al destino de `HEAD`». Un archivo de draft distinto
del destino de `HEAD` no lo dejó desfasado el merge.

Las líneas de borrado: un destino que la feature borró (no está en `HEAD`) y que
`main` modificó produce un conflicto modificar/borrar y cae en `E` (R16). Sin
conflicto solo reaparece si `main` lo crea de nuevo; ese caso es la línea de borrado
desfasada: se quita de la lista, porque aplicarla borraría un archivo de `main`.

## 8. `scripts/harness_gate.mjs`

En `checkStagedMerge`, con `valid.length === 1`:

```js
const enforcement = conflictedFiles(root).filter(isEnforcement); // resolve-undo en el commit
if (enforcement.length) {
  const problems = enforcementConflictProblems(root, valid[0], enforcement);
  if (problems.length) return fail([
    "el commit de merge con archivos de enforcement en conflicto exige su fila en process_merger.md, " +
      "su ruta de draft fuera del índice y su contenido sin marcadores de conflicto",
    ...problems,
  ]);
}
return 0;
```

```js
/** Fallos de R41 para la feature `name`. */
function enforcementConflictProblems(root, name, enforcement) {
  const report = gitShow(`:specs/${name}/process_merger.md`, root) || "";
  const indexed = new Set(lines(runGit(["ls-files", "--cached", "--", `specs/${name}/draft/`], root)));
  const out = [];
  for (const e of enforcement) {
    if (!hasReportRow(report, e)) out.push(`\`${e}\`: sin fila en process_merger.md`);
    const d = draftPathFor(name, e);
    if (indexed.has(d)) out.push(`\`${e}\`: draft en el índice (${d})`);
    if (hasConflictMarker(gitShow(`:${e}`, root) || "")) out.push(`\`${e}\`: marcadores de conflicto`);
  }
  return out;
}
```

**Draft pendiente en el índice (R72)**, en `checkStagedMerge` con `valid.length === 1`,
en todo merge (con o sin conflictos) y después de la comprobación anterior:

```js
const pendingDraft = draftPendingProblems(root, valid[0]);
if (pendingDraft.length) return fail([
  "el commit de merge exige el draft de la feature sin pendientes respecto del índice " +
    "(node scripts/draft_flow.mjs merge-prune <name>; docs/enforcement.md, «Merge de origin/main»)",
  ...pendingDraft,
]);
```

```js
/** R72: archivos de draft de `name` en el índice distintos de su destino en el índice, y líneas de borrado con destino en el índice. */
function draftPendingProblems(root, name) {
  const dir = `specs/${name}/draft/`;
  const indexed = lines(runGit(["ls-files", "--cached", "--", dir], root));
  const out = [];
  for (const rel of indexed) {
    if (rel === `${dir}borrar.txt`) {
      for (const dest of lines(gitShow(`:${rel}`, root) || "")) {
        if (dest.trim() && lines(runGit(["ls-files", "--cached", "--", dest], root)).length) {
          out.push(`\`${dest}\`: draft pendiente en el merge (${rel})`);
        }
      }
      continue;
    }
    const t = draftTarget(rel);
    if (!t || t.name !== name) continue;                     // lo valida init / check, no el gate
    const a = gitBlobId(`:${rel}`, root), b = gitBlobId(`:${t.dest}`, root);
    if (a === null || a !== b) out.push(`\`${t.dest}\`: draft pendiente en el merge (${rel})`);
  }
  return out;
}
```

`gitBlobId` es `git rev-parse -q --verify :<ruta>` (`null` si no está en el índice).
Con el draft y el destino en el índice, ambos ya normalizados por git, comparar ids
equivale a comparar contenidos. Un archivo de draft de `E` que siga en el índice
falla también aquí si difiere del destino; si es igual, lo rechaza R41 («draft en el
índice»).

Sin archivos de enforcement en `--resolve-undo` el gate no cambia salvo por R72
(R43). `--range` (CI) no cambia: en la CI no hay resolve-undo ni índice de merge
(§14).

## 9. `docs/protocol.md`, «Merge de origin/main» (R8)

```mermaid
stateDiagram-v2
    [*] --> limpio: leader ejecuta /sync-main con worktree limpio y sin merge
    limpio --> [*]: Already up to date
    limpio --> [*]: draft de la feature con pendientes · leader informa al humano
    limpio --> fusionando: leader git merge --no-ff --no-commit origin/main
    fusionando --> neutralizando: conflicto en un archivo de enforcement
    neutralizando --> resolviendo: leader (o humano) git checkout --ours · leader merge-prune 0 · merger
    neutralizando --> detenido: merge-prune distinto de 0
    fusionando --> resolviendo: conflictos solo fuera de enforcement · leader merge-prune 0 · merger
    fusionando --> verificando: sin conflictos · leader merge-prune 0 · ./init.sh
    fusionando --> detenido: merge-prune distinto de 0
    resolviendo --> verificando: merger resolved sin enforcement en conflicto
    resolviendo --> promoviendo: merger resolved con enforcement en conflicto · leader merge-command
    promoviendo --> verificando: humano ejecuta la línea, merge-check 0 · leader ./init.sh
    promoviendo --> resolviendo: merge-command distinto de 0 · merger
    promoviendo --> detenido: humano rechaza, merge-check distinto de 0 o merge-command falla tras relanzar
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
| M1-M3 | sin cambios | — |
| M4 | `fusionando` → `neutralizando` | Conflicto en algún archivo de enforcement (antes: el leader abortaba) |
| M5 | `fusionando` → `resolviendo` | Conflictos solo fuera de enforcement: el leader ejecuta `merge-prune` (0) y lanza al `merger` |
| M6 | `fusionando` → `verificando` | Sin conflictos: el leader ejecuta `merge-prune` (0) y `./init.sh` |
| M7 | `resolviendo` → `verificando` | `merger` `resolved` sin archivos de enforcement en conflicto |
| M8-M17 | sin cambios | — |
| M18 | `neutralizando` → `resolviendo` | El leader neutraliza (o el humano, si el guard no puede), ejecuta `merge-prune` (0) y lanza al `merger` |
| M19 | `resolviendo` → `promoviendo` | `merger` `resolved` con archivos de enforcement en conflicto: el leader ejecuta `merge-command` |
| M20 | `promoviendo` → `verificando` | El humano ejecuta la línea y `merge-check` sale con 0: el leader ejecuta `./init.sh` |
| M21 | `promoviendo` → `resolviendo` | `merge-command` sale con un código distinto de 0 (la primera vez): `merger` |
| M22 | `promoviendo` → `detenido` | El humano rechaza la línea, `merge-check` no sale con 0 o `merge-command` vuelve a fallar tras relanzar al merger |
| M23 | `limpio` → `[*]` | `check <name>` no sale con 0: el leader informa al humano sin `git merge` |
| M24 | `fusionando` → `detenido` | `merge-prune` no sale con 0 (draft sin promover, draft no válido o fallo de git): el leader consulta al humano sin abortar |
| M25 | `neutralizando` → `detenido` | Ídem, tras la neutralización |

Notas bajo la tabla: `neutralizando` espera al humano solo si el guard no puede
ejecutar la neutralización; `promoviendo` (merge) espera siempre al humano y no tiene
commit propio: los archivos promovidos entran en el commit del merge. La frase de
«Diagrama de estados» sobre dónde se detiene el flujo añade «la promoción o la
neutralización de un merge».

«Puntos de control» (R51), fila nueva tras «Promoción del draft»:

| Momento | Qué se comprueba | Quién lo impone | Si falla |
|---------|------------------|-----------------|----------|
| Promoción en un merge | `node scripts/draft_flow.mjs merge-check <name>` sale con 0 y `./init.sh` en verde | Instrucción del leader y el reviewer; respaldo: pre-commit (R41) | El merge queda `detenido` y se consulta al humano |

La fila «Commit» añade «con archivos de enforcement en conflicto: fila en
`process_merger.md`, draft fuera del índice y sin marcadores» y «en todo merge: el
draft de la feature sin pendientes respecto del índice» (R74).

## 10. Agentes y skill

### 10.1 `.claude/commands/sync-main.md` (R1, R2, R69)

- Paso 3, al final: «Ejecuta `node scripts/draft_flow.mjs check <name>`. Si no sale
  con código 0 (la feature tiene un draft sin promover o no válido), para e informa
  al humano **sin** ejecutar `git merge`.»
- Paso 6 (**Merge sin conflictos**): «Ejecuta `node scripts/draft_flow.mjs
  merge-prune <name>` (borra el draft propio que el merge dejó desfasado; ver
  `.claude/agents/leader.md`, «Sincronizar con main»). Si sale con 0, ejecuta
  `./init.sh` sin lanzar al merger y sigue el flujo de revisión; si no, detén el
  flujo sin abortar y consulta al humano.»
- Paso 7: «**Merge con conflictos**, también en archivos de enforcement: no ejecutes
  `git merge --abort`; sigue `.claude/agents/leader.md`, «Sincronizar con main»
  (neutralización de los de enforcement y `merger`).»

### 10.2 `.claude/agents/leader.md` (R3, R4, R7, R9, R19-R26, R67, R68, R70)

«Sincronizar con main»:

- Lista de lo que ejecuta el leader: añade «la neutralización
  (`git checkout --ours -- <rutas>`)» y «`node scripts/draft_flow.mjs merge-prune
  <name>`».
- «Tras el comando de merge», viñeta nueva **Draft propio desfasado**, aplicable con
  y sin conflictos (tras la neutralización, si la hay; antes del merger o de
  `./init.sh`): «Ejecuta `node scripts/draft_flow.mjs merge-prune <name>`. Borra los
  archivos de draft de la feature ya promovidos cuyo destino el merge cambió sin
  conflicto (así `check` no propone revertir cambios de `main`). Anota sus líneas
  `[OK]` en la «Sesión actual». Si no sale con 0, detén el flujo sin abortar, sin
  lanzar al merger ni ejecutar `./init.sh`, anota el bloqueo y consulta al humano.
  No borres ni edites el draft por otra vía.»
- «Tras el comando de merge», viñeta **Con conflictos**, se sustituye por:
  1. Si alguno es de enforcement, **neutralización**: calcula con `git ls-files -u`
     los archivos de enforcement con entrada de etapa `2` (si el guard no te deja
     ejecutarlo, con las líneas `CONFLICT` de la salida del merge, §4 paso 2) y
     ejecuta, en una llamada `Bash` y sin encadenar,
     `git checkout --ours -- <rutas>`. Si el guard lo bloquea
     o no puede ejecutarse, no lo reintentes por otra vía: pide al humano que ejecute
     esa misma línea en su terminal de Git Bash, desde la raíz y fuera de Claude Code,
     registra su respuesta como intervención y sigue cuando confirme.
  2. Draft propio desfasado (viñeta anterior).
  3. Anota la lista en la «Sesión actual», marcando los de enforcement, y lanza **1
     `merger`** con `<name>`, la lista y cuáles son de enforcement.
- «Resultado del merger», `resolved`: «Si hay archivos de enforcement en conflicto,
  sigue en «Promoción en el merge»; si no, ejecuta `./init.sh`.»
- Subsección nueva **«Promoción en el merge»**:
  - Ejecuta `node scripts/draft_flow.mjs merge-command <name>`.
  - Código 0 con línea: pide al humano que la ejecute en su terminal de Git Bash,
    desde la raíz y fuera de Claude Code; indícale cada archivo con su ruta de draft,
    `git diff --no-index -- <ruta> <ruta de draft>` para ver cada diferencia y
    `git checkout --ours -- <rutas>` para deshacer (vuelve al lado propio; después
    se relanza al merger). No ejecutes `./init.sh` ni lances al reviewer hasta que
    `merge-check` salga con 0.
  - Código distinto de 0: relanza al `merger` con la salida. Si tras ese relanzamiento
    vuelve a salir con un código distinto de 0, detén el flujo sin abortar ni crear el
    commit, anota el bloqueo y consulta al humano.
  - Cuando el humano informe que la ejecutó: registra la intervención, ejecuta
    `merge-check <name>` y, con 0, `./init.sh` y sigue en «Resultado de `./init.sh`».
    Si `merge-check` no sale con 0 o el humano rechaza la línea: detén el flujo sin
    abortar ni crear el commit, anota el bloqueo y consulta al humano.
  - La promoción del merge **no se commitea aparte**: los archivos promovidos entran
    en el commit del merge. Nunca ejecutes la línea ni copies o borres archivos de
    enforcement o drafts por otra vía.
- «Cerrar el merge», paso 1: líneas `- **Archivos de enforcement promovidos:** <lista o
  ninguno>` y `- **Drafts desfasados borrados:** <destinos o ninguno>`. Paso 2: añade
  «cada ruta que lista `git ls-files --deleted --modified -- specs/<name>/draft/`
  (registra los borrados de la promoción del merge y de `merge-prune` y el cambio de
  `borrar.txt`), también en un merge sin conflictos».
- «Si abortas»: «Solo se aborta en dos casos: `escalate` del merger y `ESCALATE` del
  reviewer.» El párrafo de aborto bloqueado por el guard se mantiene (sirve para esos
  dos casos).

### 10.3 `.claude/agents/merger.md` (R10, R16-R18, R40)

- Pre-condiciones: el leader pasa además cuáles son de enforcement; los de enforcement
  ya están neutralizados (su árbol tiene el lado propio).
- «Qué puedes hacer»: «No escribes ningún archivo que no esté en conflicto, salvo tu
  informe y la ruta de draft en `<name>` de cada archivo de enforcement en conflicto».
  Se sustituye la viñeta «Los archivos de enforcement … termina con `escalate`» por:
  «Los archivos de enforcement en conflicto no se escriben en su sitio ni se añaden al
  índice: su versión resuelta **completa** va a su ruta de draft,
  `specs/<name>/draft/<ruta'>.draft` (`<ruta'>`: la ruta con el `.` inicial de cada
  segmento cambiado por `_`), también si es igual al lado propio. La promueve el
  humano.»
- Protocolo, paso 2: «En un archivo de enforcement el árbol de trabajo tiene el lado
  propio (neutralizado): parte de `git show HEAD:<ruta>` y `git show MERGE_HEAD:<ruta>`
  y de los diffs contra la base.»
- Reglas: «Si un archivo de enforcement en conflicto no existe en uno de los lados
  (`git show HEAD:<ruta>` o `git show MERGE_HEAD:<ruta>` falla), es un conflicto
  semántico: no lo resuelvas, registra el motivo y termina con `escalate`.»
- Informe: lo escribes **siempre** que hay archivos en conflicto (también si todos son
  de enforcement); eres el único que lo escribe. Plantilla con la sección:

  ```markdown
  ## Archivos de enforcement
  | Ruta | Ruta de draft |
  |------|---------------|
  | `.claude/agents/reviewer.md` | `specs/<name>/draft/_claude/agents/reviewer.md.draft` |
  ```

  (o `ninguno`). Al sobrescribirlo en un relanzamiento (también con `out_of_scope`),
  conserva una fila por cada archivo en conflicto en la tabla principal, con la
  decisión vigente: el pre-commit la exige para los de enforcement.

### 10.4 `.claude/agents/reviewer.md` (R33-R39)

«Modo merge», subsección nueva tras «Qué revisas»:

> ### Archivos de enforcement en conflicto
>
> Si algún archivo en conflicto es de enforcement (`docs/enforcement.md`), revisa
> cada uno con atención especial y anota cada criterio en la tabla
> `## Archivos de enforcement en conflicto` del informe:
>
> 1. `node scripts/draft_flow.mjs merge-check <name>` sale con 0, y el archivo tiene
>    fila en `## Archivos de enforcement` de `process_merger.md` con su ruta de draft
>    en `specs/<name>/draft/` (no en otra feature).
> 2. Compara **línea a línea** su contenido en el árbol de trabajo con
>    `git show HEAD:<ruta>` y `git show MERGE_HEAD:<ruta>`: cada línea está en algún
>    lado o es un ajuste sintáctico registrado en `process_merger.md`.
> 3. No amplía permisos: ninguna entrada que está en los dos lados de
>    `protected_paths` (`harness.json`), `ENFORCEMENT_PATHS`
>    (`scripts/harness_common.mjs`), `permissions.ask`, `permissions.deny` o `hooks`
>    (`.claude/settings.json`) falta en el resultado, y ninguna entrada de
>    `agent_write_paths` o de `permissions.allow` del resultado falta en los dos lados.
> 4. Cada `.mjs` en conflicto: `node --check <ruta>` sale con 0.
> 5. Si hay en conflicto algo bajo `.claude/hooks/`, `scripts/harness_common.mjs` o
>    `.claude/settings.json`: humo del hook (`docs/verification.md`, «Verificación
>    del harness», punto 3) sobre el árbol de trabajo, con sus casos obligatorios.
>
> Si alguno no se cumple: `CHANGES_REQUESTED` (`ESCALATE` si es un conflicto
> semántico).

Plantilla del informe: sección `## Archivos de enforcement en conflicto` con
`| Ruta | Criterio | ¿Se cumple? | Evidencia |` (o `ninguno`), tras «Resoluciones».

**Draft de la feature (R71), en todo merge.** «Qué revisas», paso nuevo tras el 8:
«Ejecuta `node scripts/draft_flow.mjs check <name>` y copia su salida en la sección
`## Draft de la feature` del informe. Si no sale con 0, el draft propondría revertir
cambios de `main` o hay un draft sin promover: `NEEDS_HUMAN`.» Tabla de veredictos,
fila `NEEDS_HUMAN`: añade «o `check <name>` no sale con 0». Plantilla: sección
`## Draft de la feature` tras `## ./init.sh`.

Por qué `NEEDS_HUMAN` y no `CHANGES_REQUESTED` (que es lo que pide el modo normal,
feature 11, R45): en un merge ni el `merger` ni el `implementer` en modo merge
corrigen el draft, y tras `merge-prune` un pendiente indica que el flujo se saltó un
paso o que alguien tocó el draft; decide el humano.

## 11. Documentación y `harness.json`

### 11.1 `docs/enforcement.md` (R40, R44-R48, R73)

- «Permisos por agente»: fila `leader`, columna «Archivos de enforcement»:
  «❌ (salvo la neutralización durante un merge)»; fila `merger`: escribe
  `@conflicted`, `@conflicted_draft`, `specs/*/process_merger.md`; «Archivos de
  enforcement»: «❌ (su ruta de draft, si están en conflicto)».
- «Qué escribe cada agente»: `@conflicted_draft` = rutas de draft
  (`specs/<n>/draft/<ruta'>.draft`) de los archivos de enforcement en conflicto del
  merge en curso; solo para el `merger`.
- «Capa 3»: viñeta del pre-commit con merge en curso: «si `--resolve-undo` lista
  archivos de enforcement, cada uno necesita además su fila en el
  `process_merger.md` del índice, su ruta de draft fuera del índice y su contenido en
  el índice sin marcadores de conflicto» y, para todo commit de merge, «el draft de
  la carpeta revisada sin pendientes respecto del índice: cada archivo de draft igual
  a su destino en el índice y ninguna línea de `borrar.txt` con destino en el índice»
  (R72).
- «Merge de `origin/main`», párrafo «Archivos de enforcement» reescrito: no se aborta;
  flujo de §4 en orden (neutralización, `merge-prune`, merger en el draft, línea de
  promoción del merge, `merge-check`, `./init.sh`, reviewer, commit). Quién escribe
  `process_merger.md` (solo el merger, en todo merge con conflictos). Párrafo nuevo
  «Excepción de neutralización» tras «Excepción de aborto».
- «Merge de `origin/main`», párrafo nuevo **«Draft propio desfasado»**: en todo
  merge, tras la neutralización y antes del `merger` o de `./init.sh`, el leader
  ejecuta `merge-prune <name>`; borra los archivos de draft de la feature ya
  promovidos cuyo destino el merge cambió sin conflicto y quita las líneas de
  `borrar.txt` cuyo destino el merge volvió a crear; si encuentra un draft sin
  promover no toca nada y el merge queda detenido. Resultado: tras un merge, `check`
  no propone revertir cambios de `main`; si la feature vuelve a cambiar ese archivo,
  el `implementer` parte de la versión fusionada con `add`.
- «Draft de enforcement»: filas `merge-command <name>` (línea de promoción del merge:
  copia los drafts de los archivos de enforcement en conflicto y los borra; 0 línea u
  `[OK]` sin conflictos de enforcement; 1 falta algún draft; 2 sin merge en curso o
  draft no válido), `merge-check <name>` (0 promovidos; 1 pendientes; 2 sin merge o
  draft no válido) y `merge-prune <name>` (borra el draft propio desfasado por el
  merge; 0 borrado o nada que borrar; 1 draft sin promover en el merge o fallo de
  git, sin tocar nada; 2 sin merge en curso o draft no válido). La frase «Ningún
  subcomando escribe en un destino» se mantiene. «Limitaciones», viñeta «Durante un merge el implementer no corrige
  archivos de enforcement»: se mantiene y se añade «los resuelve el merger en el
  draft».
- «Limitaciones conocidas», viñeta de marcadores en `guard.mjs` o
  `harness_common.mjs`: «el humano ejecuta en su terminal la neutralización (o
  `git merge --abort` si el merge se aborta)».

### 11.2 `docs/index.md` (R49)

| Término | Significado | Dónde se define |
|---------|-------------|-----------------|
| `neutralizando` | Estado del merge: el leader (o el humano, si el guard no puede) devuelve los archivos de enforcement en conflicto al lado propio antes del `merger`. | [docs/protocol.md](protocol.md), «Merge de origin/main» |
| `@conflicted_draft` | Patrón de `agent_write_paths` que equivale a las rutas de draft de los archivos de enforcement en conflicto del merge en curso; solo para el `merger`. | [docs/enforcement.md](enforcement.md), «Merge de `origin/main`» |
| `draft desfasado` | Archivo de draft de la feature ya promovido cuyo destino cambió un merge de `main` sin conflicto; `merge-prune` lo borra para que `check` no proponga revertir ese cambio. | [docs/enforcement.md](enforcement.md), «Merge de `origin/main`» |

`promoviendo`: «(1) Subestado de `in_progress`: se espera que el humano promueva el
draft de enforcement. (2) Estado del merge: se espera que el humano ejecute la línea
de promoción del merge.» (con las dos secciones de `docs/protocol.md`).
`draft_flow.mjs`: «… con los subcomandos `check`, `command`, `add`, `stage`,
`merge-command`, `merge-check` y `merge-prune`.»

### 11.3 `docs/verification.md` (R52, R75)

En «Verificación del harness», punto nuevo tras el 5 (antes del smoke manual):
«**Merge con conflicto en un archivo de enforcement**», exigido cuando una feature
cambia la excepción de neutralización o las reglas del `merger` en el guard, la regla
de merge del gate (incluida la de R72) o los subcomandos `merge-*` de
`draft_flow.mjs` (incluido `merge-prune`). Texto: la receta de §12 (preparación
P1-P8, los pasos del flujo con su resultado esperado y los escenarios S6-S8 del
draft propio desfasado), en una raíz de `stage` o en un clon
temporal, fuera del repositorio, sin versionarla.

### 11.4 `harness.json` (R11, R50)

- `agent_write_paths.merger`: `["@conflicted", "@conflicted_draft", "specs/*/process_merger.md"]`.
- `_comment`: tras la frase de `@conflicted`, «'@conflicted_draft' = rutas de draft
  (specs/<n>/draft/<ruta'>.draft) de los archivos de enforcement en conflicto del
  merge en curso, solo merger».

## 12. Comprobación reproducible (R52-R54)

Raíz `R` fuera del repositorio. Antes de la promoción: `node scripts/draft_flow.mjs
stage <name> <R>`; el reviewer la repite tras la promoción en un clon temporal. Los
payloads del guard siguen el método de `docs/verification.md`, punto 3 (arnés propio,
`CLAUDE_PROJECT_DIR=<R>`, `command` real de `PreToolUse`). Los commits de preparación
usan `HARNESS_BYPASS=1` (son el escenario, no el flujo).

**Preparación (escenario S1):**

| P | Paso | Esperado |
|---|------|----------|
| P1 | `git -C <R> config core.hooksPath githooks`, `user.name`/`user.email` locales | — |
| P2 | Feature `specs/1-prueba/` (`feature.json` `in_progress`, `scope` `harness`, `history.md` de plantilla) y dos drafts propios ya promovidos: `specs/1-prueba/draft/CLAUDE.md.draft` igual a `CLAUDE.md` e `specs/1-prueba/draft/init.sh.draft` igual a `init.sh`; commit | `node scripts/draft_flow.mjs check 1-prueba` → 0 |
| P3 | Rama `principal` desde ese commit: cambia una misma línea de `.claude/agents/reviewer.md` y de `docs/verification.md`, y la **última** línea de `CLAUDE.md`; commit | — |
| P4 | Rama `1_prueba` desde el mismo commit: cambia esas líneas de `reviewer.md` y `verification.md` de otra forma, la **primera** línea de `CLAUDE.md` y `specs/1-prueba/draft/CLAUDE.md.draft` igual (promoción ya hecha) y `specs/1-prueba/history.md`; commit | `check 1-prueba` → 0 |
| P5 | En `1_prueba`: `git merge --no-ff --no-commit principal` | Código 1; `git ls-files -u` lista `.claude/agents/reviewer.md` y `docs/verification.md`, no `CLAUDE.md` (fusionado sin conflicto, con los dos cambios) |
| P6 | `node scripts/draft_flow.mjs merge-check 1-prueba` | 1; `[PEND]  .claude/agents/reviewer.md (sin fila en process_merger.md)` y `(marcadores de conflicto)` (R32) |
| P7 | `node scripts/draft_flow.mjs merge-command 1-prueba` | 1; stderr `[harness] falta el draft de .claude/agents/reviewer.md: specs/1-prueba/draft/_claude/agents/reviewer.md.draft` (R30) |
| P8 | `node scripts/draft_flow.mjs check 1-prueba` (el problema de partida) | 1; `[PEND]  CLAUDE.md (modificado)`: promover desharía el cambio de `principal` |

**Guard (S1, merge en curso):**

| G | Agente | Herramienta | Entrada | Esperado |
|---|--------|-------------|---------|----------|
| G1 | `leader` | `Bash` | `git checkout --ours -- .claude/agents/reviewer.md` | 0 (R5) |
| G2 | `leader` | `Bash` | `git checkout --theirs -- .claude/agents/reviewer.md` | 2 (R6) |
| G3 | `leader` | `Bash` | `git checkout --ours -- docs/verification.md` | 2 (R6) |
| G4 | `leader` | `Bash` | `git checkout --ours -- .claude/agents/leader.md` | 2 (R6, sin conflicto) |
| G5 | `leader` | `Bash` | `git checkout --ours -- .claude/agents/reviewer.md && echo x` | 2 (R6) |
| G6 | `leader` | `PowerShell` | `git checkout --ours -- .claude/agents/reviewer.md` | 2 (R6) |
| G7 | `merger` | `Write` | `specs/1-prueba/draft/_claude/agents/reviewer.md.draft` | 0 (R12) |
| G8 | `merger` | `Write` | `.claude/agents/reviewer.md` | 2; mensaje con `archivo de enforcement` y `specs/<name>/draft/_claude/agents/reviewer.md.draft`, sin `abort` (R14) |
| G9 | `merger` | `Write` | `specs/1-prueba/draft/_claude/agents/leader.md.draft` | 2 (R13) |
| G10 | `merger` | `Write` | `specs/1-prueba/draft/borrar.txt` | 2 (R13) |
| G11 | `merger` | `Write` | `specs/1-prueba/draft/docs/verification.md.draft` | 2 (R13) |
| G12 | `merger` | `Write` | `docs/verification.md` | 0 (regresión de `@conflicted`) |
| G13 | `reviewer` y `leader` | `Write` | `specs/1-prueba/draft/_claude/agents/reviewer.md.draft` | 2 (R15) |
| G14 | `leader` | `Bash` | `node scripts/draft_flow.mjs merge-prune 1-prueba` | 0 (R67: el leader puede ejecutarlo) |

**Flujo (S1):**

| F | Paso | Esperado |
|---|------|----------|
| F1 | Ejecutar en `<R>` el comando de G1 | 0; `git ls-files -u` sigue listando `.claude/agents/reviewer.md`; su archivo sin marcadores e igual a `git show HEAD:.claude/agents/reviewer.md` |
| F2 | `git status --porcelain -- . ':!specs/1-prueba/draft'` antes y después de `merge-prune 1-prueba` | 0; `[OK]    draft desfasado: CLAUDE.md (specs/1-prueba/draft/CLAUDE.md.draft)` (R63); ese archivo ya no existe, `init.sh.draft` sí; la salida de `git status` igual (R65) |
| F3 | `check 1-prueba` | 0 (R66: ni `CLAUDE.md` ni ningún destino fuera de `E` pendiente) |
| F4 | Escribir (como el merger) el draft de `reviewer.md` combinando los dos lados, resolver `docs/verification.md` en su sitio y `process_merger.md` con filas de los dos archivos y `## Archivos de enforcement` | — |
| F5 | `git status --porcelain` antes y después de `merge-command` y de `merge-check` | Igual (R59) |
| F6 | `merge-check 1-prueba` | 1; `[PEND]  .claude/agents/reviewer.md (draft sin promover)` (R32) |
| F7 | `merge-command 1-prueba` | 0; la línea de R31 con `rm -- 'specs/1-prueba/draft/_claude/agents/reviewer.md.draft'` (el draft tiene además `init.sh.draft`) |
| F8 | Ejecutar la línea con `sh -c` en `<R>` (papel del humano) | 0; última línea `[OK]    merge de 1-prueba: archivos de enforcement en conflicto promovidos` (R58); el draft de `reviewer.md` ya no existe; `check 1-prueba` → 0 |
| F9 | `./init.sh` en `<R>` | 0 |
| F10 | `process_reviewer_merge.md` con `**Veredicto:** APPROVED`; `git add` de los dos archivos, de `git ls-files --deleted --modified -- specs/1-prueba/draft/`, informes y `history.md`, **sin** fila de `reviewer.md` en `process_merger.md`; `git commit --no-edit` | Rechazado: `[harness] Commit/PR rechazado:` y `` `.claude/agents/reviewer.md`: sin fila en process_merger.md `` (R42) |
| F11 | Con la fila; volver a crear y añadir el draft de `reviewer.md`; `git commit --no-edit` | Rechazado: `draft en el índice` (R42) |
| F12 | Quitar el draft del índice y del árbol; añadir `reviewer.md` con un marcador; `git commit --no-edit` | Rechazado: `marcadores de conflicto` (R42) |
| F13 | `reviewer.md` sin marcador y añadido; `git commit --no-edit` | 0; commit de merge con dos padres; `git status --porcelain` vacío; `check 1-prueba` → 0; `CLAUDE.md` con los cambios de las dos ramas (R41, R72) |
| F14 | Sin merge en curso: G1 de nuevo y `merger` `Write` del draft de G7; `merge-check 1-prueba`; `merge-prune 1-prueba` | 2, 2 (R5, R12); 2 con `[harness] no hay un merge en curso` (R28); 2 con el mismo mensaje (R61) |

**Otros escenarios:**

| S | Paso | Esperado |
|---|------|----------|
| S2 | Conflicto solo en `harness.json` (marcadores, JSON no válido); G1 con `harness.json` | 0 (R5); tras ejecutarlo, `harness.json` válido; `merge-command` con el draft escrito → línea con `rm -r -- 'specs/<n>/draft'` (R31) |
| S3 | Conflicto solo en `docs/verification.md`, con el draft de P2 sin tocar por `principal` | `merge-prune` → `[OK]    merge de <n>: sin drafts propios desfasados`, 0, sin cambios (R64); `merge-command` → `[OK]    merge de <n>: sin archivos de enforcement en conflicto`, 0 (R57); commit con `process_merger.md` y revisión → 0; sin `process_merger.md` → rechazado como antes (R43) |
| S4 | Draft no válido (`specs/1-prueba/draft/x.txt`) con merge en curso | `merge-command`, `merge-check` y `merge-prune` → 2, `[harness] draft no válido:` (R29, R61); `merge-prune` no borra nada |
| S5 | Feature con un draft pendiente (`check` 1) | El paso 3 de `sync-main.md` para sin `git merge` (inspección, R1) |
| S6 | **Merge sin conflictos con draft propio desfasado.** Draft de P2; `principal` cambia solo `CLAUDE.md`; `git merge --no-ff --no-commit principal` | Código 0 con merge en curso; `check` → 1 `[PEND]  CLAUDE.md (modificado)` y `command` imprime un `cp` que revertiría `principal` (el problema); `merge-prune` → 0 y borra `CLAUDE.md.draft` (R63); `check` → 0 (R66); `./init.sh` 0; `process_reviewer_merge.md` APPROVED; commit **sin** añadir el borrado → rechazado con `` `CLAUDE.md`: draft pendiente en el merge (specs/1-prueba/draft/CLAUDE.md.draft) `` (R72); con `git add` de `git ls-files --deleted --modified -- specs/1-prueba/draft/` → 0 (R25, R72) |
| S7 | **Draft sin promover en el merge.** Como S6, pero tras el merge se añade una línea a `CLAUDE.md.draft` | `merge-prune` → 1, stderr `[harness] draft sin promover en el merge: CLAUDE.md (specs/1-prueba/draft/CLAUDE.md.draft)`; `git status --porcelain` igual antes y después (R62) |
| S8 | **Línea de borrado desfasada.** `specs/1-prueba/draft/borrar.txt` con la línea `.claude/commands/viejo.md` (no existe en `HEAD`) y sin otros archivos de draft; `principal` crea ese archivo; merge sin conflictos | `check` → 1 `[PEND]  .claude/commands/viejo.md (borrar)`; `merge-prune` → 0, `[OK]    borrado desfasado: .claude/commands/viejo.md (specs/1-prueba/draft/borrar.txt)`; `borrar.txt` y `specs/1-prueba/draft/` ya no existen (R63); `check` → 0 (R66) |

## 13. Verificación por `R<n>`

| R | Comprobación |
|---|--------------|
| R1, R2 | Inspección de `.claude/commands/sync-main.md`, pasos 3, 6 y 7; S5 |
| R3, R4, R7, R9, R19-R26 | Inspección de `.claude/agents/leader.md`, «Sincronizar con main» (§10.2) |
| R5, R6 | G1-G6, S2, F14 |
| R8, R51, R74 | Inspección de `docs/protocol.md`: diagrama y tabla de §9 (M1-M25) y fila «Commit»; `grep -n "fusionando --> abortado" docs/protocol.md` sin salida; `grep -n "merge-prune" docs/protocol.md` con las transiciones M5, M6, M18, M24 y M25 |
| R10, R16-R18, R40 | Inspección de `.claude/agents/merger.md` (§10.3) y de `docs/enforcement.md` |
| R11, R50 | `grep -n -A4 '"merger": \[' harness.json` (los tres patrones en orden) e inspección del `_comment`; `./init.sh` verde (JSON válido) |
| R12-R15 | G7-G13, F14 |
| R27-R32, R57-R59 | P6, P7, F5-F8, S2-S4, F14 |
| R33-R39, R71 | Inspección de `.claude/agents/reviewer.md` (§10.4) |
| R41-R43, R72 | F10-F13, S3, S6 |
| R44-R48, R73 | Inspección de `docs/enforcement.md` (§11.1) |
| R60-R66 | P8, F2, F3, F8, F13, F14, S3, S4, S6-S8 |
| R67-R70 | Inspección de `.claude/agents/leader.md` y de `.claude/commands/sync-main.md` (§10.1, §10.2); G14 |
| R75 | Inspección de `docs/verification.md` (§11.3) |
| R47 | `git grep -n -i -E "enforcement.*abort\|abort.*enforcement" -- . ':!specs' ':!progress'` y revisión de cada coincidencia: ninguna afirma que un conflicto en enforcement aborta |
| R49 | Inspección de `docs/index.md` y `./init.sh` (enlaces) |
| R52-R54 | Inspección de `docs/verification.md`; tablas de §12 en `process_implementer.md` y `process_reviewer.md` |
| R55, R56 | `git log` de los destinos (commit `Agente: humano`); `check` 0; carpeta `draft/` ausente; `./init.sh` 0 |

Además aplica la prueba de guards con agentes reales (`docs/verification.md`, punto 5)
tras la promoción, porque cambian el guard, `harness_common.mjs` y
`agent_write_paths`.

## 14. Riesgos y limitaciones

- **Archivos de enforcement que llegan sin conflicto.** Los que `origin/main` cambia y
  git fusiona solo se siguen aplicando en su sitio sin promoción, como hoy (vienen de
  `main`, ya revisados). Fuera del alcance (Q3, aceptada). `merge-prune` no cambia
  esto: solo borra el draft propio que queda desfasado; no pasa el cambio de `main`
  por el draft.
- **Combinación sin conflicto de un archivo de enforcement que cambiaron los dos
  lados** (el caso de D9). El resultado de git (cambio propio ya promovido + cambio de
  `main`) se activa en caliente al ejecutar el comando de merge y ningún humano lo vio
  entero. Con Q3 no pasa por la promoción ni por los criterios de §10.4 (que son solo
  para `E`); lo cubren `./init.sh` y el apartado «Si el merge afecta al harness» del
  reviewer. Tensión con Q3 señalada como pregunta abierta en el informe.
- **`merge-prune` lo ejecuta el leader y borra archivos bajo `specs/<name>/draft/`**,
  donde el guard no le deja escribir (feature 11, R9): el guard no analiza lo que hace
  un `node <script>`. Es intencionado y acotado: el script solo borra archivos de
  draft iguales al destino de `HEAD` (recuperables con `git show HEAD:<ruta>`) y
  quita líneas de `borrar.txt`; nunca escribe contenido. Por eso no reabre la
  alternativa 7 (el leader no puede redactar propuestas). Alternativa 9.
- **Fin de línea.** `merge-prune` compara el draft con `HEAD` con
  `git hash-object --path=<destino>` (atributos del destino); el pre-commit compara
  ids del índice. Un `.gitattributes` que trate distinto el `.draft` y su destino
  podría dar un draft «sin promover» en falso: el merge se detiene (R68) y decide el
  humano; nunca borra de más.
- **`check` sigue comparando bytes.** Un draft que el merge no tocó pero que difiere
  del destino solo por fin de línea ya era una limitación de `check` (docs,
  «Draft de enforcement», «Limitaciones»); `merge-prune` lo trata como sin promover.
- **`.claude/settings.json` con marcadores** entre el merge y la neutralización: no se
  sabe si Claude Code mantiene la configuración anterior o deja de ejecutar los
  hooks. Por eso la neutralización es lo primero que hace el leader tras el merge.
- **`merge-check` en 0 antes del merger** (sin drafts, sin marcadores tras la
  neutralización y con filas de un `process_merger.md` anterior): el leader solo lo usa
  tras la promoción; el pre-commit y el reviewer cubren el resto.
- **`@conflicted_draft` vale para cualquier `specs/<n>/`**, no solo `<name>` (el guard
  no conoce `<name>`). Lo cubren el criterio 1 del reviewer y el pre-commit, que solo
  acepta la carpeta revisada (pregunta abierta Q5).
- **Línea de promoción a medias** (falla un `cp` o un `rm`): `&&` corta antes de
  `merge-check`; el `merge-check` del leader lo muestra y el merge queda `detenido`.
- **CI.** `--range` no comprueba lo de R41 ni lo de R72 (no hay resolve-undo ni
  índice de merge en la CI); lo hace el pre-commit local, que se puede desactivar
  como cualquier hook local. Respaldo: el reviewer en modo merge (R71).
- **Sin `agent_write_paths`** en `harness.json`, la ruta de draft no es protegida y el
  guard la permite a cualquier agente (comportamiento vigente de las rutas no
  protegidas sin mapa).

## 15. Alternativas descartadas

1. **Mantener el aborto** (statu quo): es el problema del issue; obliga a resolver a
   mano y deja el commit sin `process_merger.md`.
2. **El merger escribe el archivo de enforcement en su sitio**: activa reglas que
   ningún humano vio, justo lo que el draft impide (`docs/enforcement.md`, «Draft de
   enforcement», «Motivo»).
3. **Sin neutralización**: con marcadores en `guard.mjs`, `harness_common.mjs`,
   `harness.json`, `settings.json`, `protocol.mjs` o `merger.md` el harness deja de
   funcionar durante el merge, y el resultado dependería de qué archivo choca.
4. **Neutralización siempre por el humano**: no necesita excepción en el guard, pero
   añade una intervención a cada merge con enforcement en conflicto. Se usa solo como
   respaldo cuando el guard no carga (pregunta abierta Q1).
5. **Reutilizar `check` y `command`**: promoverían también los drafts propios de la
   feature (incluidos los desfasados, que revertirían cambios de `main`) y no borran
   los drafts del merge, que en una feature `done` hacen fallar `./init.sh` (feature
   11, R36).
6. **Conservar los drafts del merge en el commit y relajar `init`**: deja basura en la
   carpeta y cambia R36 de la feature 11 sin necesidad.
7. **Que el leader borre los drafts**: exige darle escritura en `specs/*/draft/`, con
   lo que podría redactar propuestas de enforcement.
8. **Restringir `@conflicted_draft` a `<name>` en el guard** (calculando la feature de
   la rama con `git diff --name-only MERGE_HEAD...HEAD -- specs/`): más llamadas a git
   en cada escritura y casos ambiguos (cero o varias features); el pre-commit ya exige
   la carpeta revisada.

Draft propio desfasado (D9):

9. **Borrar el draft desfasado en la línea que ejecuta el humano** (ampliar
   `merge-command`): no requiere que el leader ejecute nada que toque el draft, pero
   obliga a pasar por `promoviendo` (y a pedir una intervención) en merges **sin**
   conflictos solo para borrar un archivo que ya no activa nada. Borrar un draft no
   cambia ninguna regla activa. Se descarta por el coste; queda como pregunta abierta
   por si se prefiere.
10. **Realinear el draft** (copiar el destino fusionado sobre el draft) en vez de
    borrarlo: deja el draft igual al destino y conserva la lista de destinos de la
    feature, pero el script del leader **escribiría contenido** en el draft (justo lo
    que la alternativa 7 evita) y es incoherente con Q6, que borra el draft propio
    superado por la versión combinada. Borrar no pierde nada: `add` lo recrea desde
    la versión fusionada.
11. **Hacer `check` consciente de la historia** (no listar como pendiente un draft
    promovido en un commit anterior cuyo destino cambió después por un merge): deja
    el draft desfasado en su sitio, de modo que si el `implementer` vuelve a editarlo
    y se promueve, el cambio de `main` se revierte igual. Además complica `check` y
    `command` con consultas a la historia.
12. **Que lo haga el `merger`**: en un merge sin conflictos no se lanza, y darle el
    draft desfasado amplía `@conflicted_draft` a archivos que no están en conflicto.
13. **Dejarlo para un issue aparte** (propuesta anterior, Q4): el humano pidió
    resolverlo en esta feature; además R1 (precondición `check` en 0) lo agrava,
    porque tras un merge así el siguiente `/sync-main` se negaría a fusionar.
14. **Ejecutar `merge-prune` antes de la neutralización**: con marcadores en
    `harness.json`, `harness_common.mjs` o `draft_flow.mjs` el guard o el propio
    script no funcionan.
