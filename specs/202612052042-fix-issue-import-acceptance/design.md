# Design — 202612052042-fix-issue-import-acceptance

> Ámbito: **harness** (`docs/architecture.md`, principio 5). Sin tests: la
> evidencia es `./init.sh` en verde, el checklist de comprobaciones
> reproducibles del reviewer y el humo del hook (`docs/verification.md`,
> puntos 1-3). Los puntos 4 y 5 (comparación diferencial del guard y prueba de
> guards con agentes reales) **no aplican** porque esta feature no toca
> `.claude/hooks/guard.mjs`, `scripts/harness_common.mjs`, `protected_paths`,
> `agent_write_paths` ni el `PreToolUse` de `.claude/settings.json`; el
> implementer NO DEBE tocarlos (ver "Alternativas descartadas", A2).

## 1. Causa raíz

`CHECKLIST_RE = /^\s*[-*] \[[ xX]\] (.+)$/gm` en `scripts/issue_import.mjs`
exige viñeta. El body del issue #3 trae `[ ] ...` sin viñeta bajo
`**Criterios de aceptación**`, así que no hay coincidencias y
`extractAcceptance(body, title)` devuelve `[title]` en silencio.

## 2. Archivos

### Modificar

| Archivo | Cambio | R |
|---------|--------|---|
| `scripts/issue_import.mjs` | Nueva extracción por líneas con sección de criterios; `extractAcceptance(body)` sin `title`; error si no hay ítems; nombre `<n>-<slug>`; validación de nombres (`nameErrors`, `checkNames`) | R1-R15, R20-R25 |
| `scripts/init.mjs` | Sección 3: añadir `...checkNames(".")` junto a `checkIssues` (con el mismo `optionalImport` y fallback `() => []`) | R20-R23, R39 |
| `docs/specs.md` | Forma del `name` (sustituye "snake_case"), ejemplo JSON con nombre válido, alta manual con timestamp, nueva subsección «Formato del body de un issue importable» | R18, R26 |
| `docs/conventions.md` | Fila «Features» de la tabla de nombres | R27 |
| `docs/enforcement.md` | Operación `move` en el contrato de scripts de acción humana | R38 |
| `.claude/agents/leader.md` | Paso de importación: nombre `<n>-<slug>`, `--name <slug>`; alta manual con prefijo timestamp | R28 |
| `.claude/commands/import-issue.md` | Igual que `leader.md` para `--name` | R28 |
| `specs/<renombradas>/feature.json` | Campo `name` | R32 |
| `specs/<renombradas>/history.md` | Entrada nueva al final de la Bitácora | R34 |
| `progress/history/_bootstrap.md` | Entrada con la tabla de renombrado | R36 |

### Renombrar (mediante script de acción humana, ver §6)

| Actual | Nuevo | Origen del prefijo |
|--------|-------|--------------------|
| `specs/harness_guard/` | `specs/202612051440-harness-guard/` | primer commit que añade `feature.json`: `40b3cb9`, autor 2026-12-05 14:40:14 -0300 |
| `specs/github-issue-import/` | `specs/202612051515-github-issue-import/` | `4274add`, autor 2026-12-05 15:15:40 -0300 (sin campo `issue`; vino del PR #8, no de un issue) |
| `specs/migrar-los-scripts-del-harness-de-python-a-node-js/` | `specs/3-migrar-los-scripts-del-harness-de-python-a-node-js/` | `"issue": 3` |
| `specs/202612052042-fix-issue-import-acceptance/` | sin cambios | timestamp válido (2026-12-05 20:42), sin `issue` |

Comando para recalcular las fechas (R37):
`git log --diff-filter=A --format="%h %ad" --date=format:%Y%m%d%H%M -- specs/<nombre>/feature.json | tail -1`
(`%ad` con `--date=format:` usa la zona del propio commit).

### No se crean archivos permanentes

Ni tests ni arneses en el repo. Las comprobaciones de R16/R17 son scripts
efímeros fuera del repositorio (directorio temporal), como pide
`docs/verification.md`. Nota práctica: el guard trata `=>` dentro de
`node -e "..."` como redirección; escribir el script en un archivo temporal
fuera del repo y lanzarlo con `node <archivo> <args>`.

## 3. Firmas (`scripts/issue_import.mjs`)

```js
// Constantes
const CHECKBOX_RE = /^[ \t]*(?:[-*][ \t]+)?\[[ xX]\](?:[ \t]+(.*))?$/;   // R1, R2
const ATX_RE      = /^[ \t]{0,3}(#{1,6})[ \t]+(.*?)[ \t#]*$/;            // R3, R5
const BOLD_RE     = /^[ \t]*\*\*(.+?):?\*\*:?[ \t]*$/;                    // R3, R5
const SLUG_RE     = /^[a-z0-9]+(?:-[a-z0-9]+)*$/;                         // R20, R25 (sustituye NAME_RE)
const NAME_RE     = /^(\d+)-([a-z0-9]+(?:-[a-z0-9]+)*)$/;                 // R20
export const NO_CRITERIA_MSG = "no tiene criterios de aceptación en formato checklist"; // R13

/** Nivel de encabezado de una línea (1-6 ATX, 7 negrita) y su texto, o null. R3, R5 */
export function headingOf(line) // -> { level: number, text: string } | null

/** true si el texto normalizado (NFKD sin \p{M}, minúsculas, espacios colapsados)
 *  contiene "criterios de aceptacion" o "acceptance criteria". R3 */
export function isCriteriaHeading(text) // -> boolean

/** Ítems de checklist del body según R1-R11. Puede devolver []. Pura, sin E/S. */
export function extractAcceptance(body) // -> string[]   (antes: extractAcceptance(body, title))

/** "<n>-<slug>". R24, R25 */
export function featureName(number, slug) // -> string

/** true si s es yyyyMMddHHmm válido (12 dígitos, fecha y hora reales). R22 */
export function isValidTimestamp(s) // -> boolean

/** Motivos por los que `name` incumple R20-R22 dado `issue` (undefined si no hay). [] si es válido. */
export function nameErrors(name, issue) // -> string[]

/** Errores de nombre en specs/*/feature.json, formato "<archivo>: 'name' (<name>) <motivo>". R23 */
export function checkNames(root = ".") // -> string[]

/** Cambia: el tercer parámetro es el slug (de --name), no el nombre completo. */
export function createFeature(root, issue, slug = null) // -> name
```

`createFeature` calcula `acceptance` **antes** de cualquier escritura; si es
`[]` lanza `IssueImportError(\`el issue #${n} ${NO_CRITERIA_MSG} del body\`)`
(R12, R13). El orden de validaciones pasa a ser: slug válido → duplicado de
`issue` → `acceptance` no vacío → carpeta inexistente → escribir.

`main`: el uso de `import` pasa a `import <id> [--name <slug>] [--root <dir>]`.
El subcomando `slug` no cambia.

### Algoritmo de `extractAcceptance(body)`

1. `lines = (body || "").split(/\r\n|\r|\n/)` (los bodies de GitHub pueden
   traer CRLF).
2. Buscar el **primer** `i` con `h = headingOf(lines[i])` no nulo e
   `isCriteriaHeading(h.text)` (R3, R6).
3. Si existe: `fin` = primer `j > i` con `headingOf(lines[j])?.level <= h.level`,
   o `lines.length` (R4, R5). Rango = `(i, fin)`. Si no existe: rango = todo el
   body (R7).
4. Para cada línea del rango, en orden, `m = CHECKBOX_RE.exec(línea)`; si
   coincide, `t = (m[1] ?? "").trim()` y se conserva si `t !== ""` (R8-R10).
5. Devuelve la lista; nunca añade el título (R11).

Consecuencias del nivel 7 para la negrita (R5): una sección abierta por
`**Criterios de aceptación**` termina en la siguiente línea en negrita o en
cualquier encabezado ATX; una abierta por `## Criterios...` termina en el
siguiente `#` o `##`, y las líneas en negrita y los `###` dentro de ella no la
cierran. En el issue #3 la sección es la última, así que llega hasta el final.

Una línea de checklist nunca es encabezado (no empieza por `#` ni es negrita
completa), así que no hay ambigüedad entre los pasos 2-4.

**Limitaciones conocidas** (no cubiertas por los criterios): las líneas dentro
de bloques de código cercados (```` ``` ````) se tratan igual que el resto (Q14);
una línea como `**a** y **b**` coincide con `BOLD_RE` y cuenta como encabezado
de nivel 7.

### Validación de nombres (`nameErrors`)

1. Si `name` no cumple `NAME_RE` → «no cumple `<prefijo>-<slug>`» (R20).
2. Si `issue` es entero (`checkIssues` ya valida que sea positivo): si
   `prefijo !== String(issue)` → «el prefijo debe ser el número de issue
   `<issue>`» (R21).
3. Si no hay `issue`: si `!isValidTimestamp(prefijo)` → «el prefijo debe ser un
   timestamp yyyyMMddHHmm válido o, si viene de un issue, el campo `issue`»
   (R22).

`isValidTimestamp`: `/^\d{12}$/`, y `new Date(Date.UTC(y, M-1, d, H, m))`
devuelve los mismos `y, M, d, H, m` (descarta 31 de abril, 29 de febrero de
años no bisiestos, hora 24, minuto 60). No se valida si la fecha es futura.

`checkNames` recorre `readFeatures` igual que `checkIssues`; solo valida
objetos con `name` de tipo string (si falta o no es string, ya lo reporta
`init` en `REQUIRED`).

## 4. `scripts/init.mjs`

```js
const checkNames = ISSUES.mod ? ISSUES.mod.checkNames : () => [];
// sectionFeatures, junto a checkIssues:
errors.push(...checkIssues("."));
errors.push(...checkNames("."));
```

Cada error se emite como `[FAIL]` y `init` termina con código 1 (R23). No se
añade nada a `BASE_FILES`.

## 5. Excepciones

Se reutiliza `IssueImportError` para el error de R13 y el de `--name` inválido
(R25). No se añaden clases nuevas. `init` no lanza: acumula mensajes.

## 6. Renombrado: mecanismo y orden

### Por qué un script de acción humana

El `implementer` no puede mover las carpetas: `git mv specs/harness_guard ...`
escribe `requirements.md`, `design.md`, `process_reviewer.md`… de otra
feature, que no están en su `agent_write_paths`, y el guard lo bloquea. Ningún
agente tiene esos archivos en su lista salvo `spec_author` (solo `.md` de
spec) y `reviewer` (solo su informe). `HARNESS_BYPASS` está reservado para un
harness roto (`docs/enforcement.md`). El contrato actual de los scripts de
acción humana solo tiene `remove` y `replace`, que no sirven para renombrar
sin perder contenido. Por eso se añade la operación `move` (R38, Q6):

```js
{ op: "move", from: "specs/harness_guard", to: "specs/202612051440-harness-guard" }
```

- `from` y `to` se validan con las mismas reglas que las demás rutas
  (relativas, sin `..`, `\`, `*`, ni `.git/`, dentro de la raíz).
- Sin `--apply` muestra lo que haría. Con `--apply` usa `fs.renameSync`.
- Idempotente: si `from` no existe y `to` sí → `[SKIP]`.
- Falla (código 1, se detiene) si `to` ya existe y `from` también, o si no
  existe ninguno.

El script de esta feature (`progress/human_actions/202612052042-fix-issue-import-acceptance/T<n>.mjs`)
lleva, en este orden: los tres `move` de §2 y un `replace` sobre
`specs/202612051515-github-issue-import/requirements.md` que sustituye
`"## R13\n"` por la nota de R19 seguida de `"## R13\n"` (una sola aparición):

```markdown
> **Sustituidos:** R13 y R14 quedan sustituidos por R1-R13 de
> `specs/202612052042-fix-issue-import-acceptance/requirements.md`
> (extracción por sección de criterios, sin fallback al título).

## R13
```

Tras la ejecución del humano, el `implementer` (que sí puede escribir
`specs/*/feature.json`, `specs/*/history.md` y `progress/`) cambia los `name`
(R32), añade las entradas de Bitácora (R34) y la de `_bootstrap.md` (R36).

**Excepción a "toca solo la carpeta de tu feature"** (`AGENTS.md`): esta
feature, por su criterio C11, toca las carpetas de otras tres features. Se
limita a lo de R19, R29-R34; el resto del contenido queda igual (R33).

### Plan de commits para el leader (riesgo del gate)

`harness_gate.mjs --staged` exige, si hay rutas protegidas staged, que haya
**exactamente una** feature tocada en `in_progress`/`done`. Las tres carpetas
renombradas aparecen como features nuevas en `done` (con `--no-renames`), así
que un único commit con todo daría 4 features válidas y el pre-commit lo
rechazaría. El leader debe hacer **dos commits**:

1. **Renombrado** (solo `specs/` y `progress/history/_bootstrap.md`, ninguna
   ruta protegida → el gate no aplica): los tres `move`, la nota de R19, los
   `name` de R32 y las entradas de R34/R36.
2. **Feature** (rutas protegidas + `specs/202612052042-fix-issue-import-acceptance/`):
   `scripts/`, `docs/`, `.claude/` y la carpeta de esta feature.

Orden: primero el 1 y después el 2. Tras el commit 1, `init` todavía no
valida nombres, así que no hay estado rojo intermedio; en el orden inverso, el
commit 2 dejaría `init` en rojo hasta el 1. En el PR, `--range` acepta porque
esta feature y las renombradas estarán en `done` con `APPROVED`.

## 7. Riesgos

| Riesgo | Impacto | Mitigación |
|--------|---------|------------|
| Gate `--staged` con varias features `done` | Pre-commit rechaza el commit | Plan de dos commits (§6) |
| Guard bloquea el `git mv` del implementer | El implementer no puede renombrar | Operación `move` en script de acción humana (R38, Q6) |
| Ramas o worktrees abiertos que tocan las carpetas antiguas (p. ej. otros worktrees de este repo) | Conflictos rename/modify al mergear; `init` en rojo en esas ramas si dan de alta features con nombre antiguo | Mergear o rebasar las ramas abiertas antes; avisar en el PR; `git` detecta renombrados por similitud |
| Referencias históricas a nombres antiguos (Bitácoras, `process_*.md`, `_bootstrap.md`, `progress/explore/t49_leader_probes.md`, mensajes de commit y PRs #1, #2, #8) | Rutas que ya no existen en textos históricos | Se conservan como registro (R35, Q5); la tabla de `_bootstrap.md` (R36) y las entradas de R34 dan la correspondencia |
| `git log -- specs/<nuevo>/` no muestra la historia previa | Pérdida aparente de historia | Usar `git log --follow` por archivo o incluir ambas rutas |
| Ambigüedad `hh` (12 h) vs `HH` (24 h) del criterio | Prefijos distintos | Se interpreta 24 h (`2042` en el nombre de esta feature lo confirma) |
| Fuente de la fecha: el issue #3 se importó el 2026-12-05 (Bitácora) pero su carpeta entró en git el 2026-12-06 | Prefijo distinto según la fuente | No afecta: esa feature usa el prefijo de issue. Las otras dos tienen fecha de Bitácora igual a la del commit |
| Solapamiento con el issue #5 «Normalizar el esquema de feature.json» | Decisiones de nombre que ese issue podría revisar | Q13 |
| `init` en rojo para cualquier feature futura con nombre antiguo | Bloquea ramas que no se actualicen | Es el efecto buscado por C11; documentado en `docs/specs.md` (R26) |
| Cambiar `extractAcceptance(body, title)` de firma | Otros llamadores rotos | Solo la usa `createFeature` (comprobado con grep) |

## 8. Alternativas descartadas

- **A1. Mantener el fallback al título con un aviso.** Contradice C5 y C6: el
  fallo silencioso es justo el bug.
- **A2. Poner `nameErrors`/`checkNames` en `scripts/harness_common.mjs`.** Ese
  módulo es enforcement (guard y gate); tocarlo obliga a la prueba de guards con
  agentes reales (`docs/verification.md`, punto 5) sin aportar nada. Se deja en
  `issue_import.mjs`, que `init` ya importa para `checkIssues`.
- **A3. Que el implementer renombre con `git mv` o con `HARNESS_BYPASS`.** El
  guard lo bloquea por diseño y el bypass es solo para un harness roto.
- **A4. Reescribir todas las referencias a los nombres antiguos.** Rompe la
  regla append-only de las Bitácoras, falsea informes aprobados y exigiría
  decenas de `replace` humanos.
- **A5. Si la sección de criterios no tiene ítems, caer a todo el body.** C2
  dice que con sección "solo se toman los ítems de esa sección"; caer a todo el
  body inventaría criterios de otras partes (Q10).
- **A6. Un parser de Markdown completo.** Prohibido por "sin dependencias"
  (`docs/architecture.md`) y desproporcionado: basta con reconocer encabezados
  y casillas por líneas.

## 9. Verificación por requirement (checklist del reviewer)

Todas en un directorio temporal (`fs.mkdtempSync`) o sobre archivos del repo
en solo lectura; nada se versiona.

| R | Comprobación reproducible | Esperado |
|---|---------------------------|----------|
| R1, R2, R8-R10, R17 | Script temporal que importa `extractAcceptance` y la llama con bodies sintéticos: cada variante (`- [ ] a`, `* [ ] a`, `[ ] a`, `- [x] a`, `- [X] a`, `"  - [ ] a"`, `"\t[ ] a"`), negativos (`+ [ ] a`, `1. [ ] a`, `[-] a`, `[ x] a`, `[ ]a`), `[ ]   ` vacío, orden de 3 ítems, CRLF | Variantes → `["a"]`; negativos → `[]`; vacío descartado; orden igual al body |
| R3, R5 | `headingOf` / `isCriteriaHeading` con `## Criterios de aceptación`, `### ACCEPTANCE CRITERIA`, `**Criterios de aceptacion**`, `**Criterios de aceptación:**`, `# Criterios de Aceptación`, `Criterios de aceptación` (sin marca) | Los cinco primeros son encabezados de criterios (niveles 2, 3, 7, 7, 1); el último no |
| R4, R5, R17 | Body con checklist antes de `## Criterios`, ítems dentro, `### Sub` con ítems, luego `## Otra` con ítems | Solo los de dentro y los de `### Sub` |
| R4, R5 | Body con `**Criterios de aceptación**`, ítems, `**Notas**`, ítems | Solo los primeros |
| R6 | Dos secciones de criterios con ítems distintos | Solo los de la primera |
| R7, R17 | Body sin sección con ítems dispersos | Todos, en orden |
| R11 | Body cuyo título no aparece en el body | El título no está en el resultado |
| R12, R13, R17 | (a) `createFeature(tmp, {number: 99, title: "T", body: "sin checklist"})` → `IssueImportError` y `specs/` sin carpetas nuevas; (b) `main(["import","99","--root",tmp])` con un `gh` falso en un `PATH` temporal (en Windows `gh.cmd`) y un repo git temporal con `origin` | (a) error con `#99` y `NO_CRITERIA_MSG`; (b) código 1, stderr `[harness] ... #99 ... no tiene criterios de aceptación en formato checklist`, sin carpeta |
| R12 | Body con sección de criterios sin ítems y ítems fuera | Error de R13 (no cae a todo el body) |
| R14 | Inspección de `run(...)`/`spawnSync` en `issue_import.mjs` | Solo argumentos literales y el id entero; nunca `title`/`body` |
| R15 | Ítem con Markdown inline (`` `code` ``, `**b**`, `«»`) | Texto idéntico al del body tras R8 |
| R16 | `extractAcceptance(description)` del `feature.json` con `"issue": 3` | 7 entradas, idénticas y en el orden del body; ninguna igual al título |
| R18, R26 | Lectura de `docs/specs.md` | Secciones presentes con lo exigido |
| R19 | Lectura de `specs/202612051515-github-issue-import/requirements.md` | Nota inmediatamente antes de `## R13` |
| R20-R23 | `node scripts/init.mjs` en una copia temporal del repo con `feature.json` alterados: `name` con `_`, prefijo de issue distinto de `issue`, timestamp `202602301200`, `202612052460`, nombre sin prefijo | `[FAIL]` con el archivo y el motivo; código 1 |
| R21, R22 | `nameErrors` con casos válidos (`3-a`/issue 3, `202602291200-a` falla por no bisiesto, `202402291200-a` válido) | Según R21/R22 |
| R24, R25 | `createFeature` en tmp con body válido, sin y con `--name` (`foo-bar`, `Foo`, `-x`, `a_b`) | `99-<slugify(title)>`, `99-foo-bar`; los inválidos → error sin crear nada |
| R27, R28, R38 | Lectura de `docs/conventions.md`, `leader.md`, `import-issue.md`, `docs/enforcement.md` | Texto actualizado |
| R29-R33 | `git status --porcelain` / `git diff -M --stat` tras el commit 1; `git diff -M` de cada archivo renombrado | Renombrados al 100 % salvo `feature.json` (`name`), `history.md` (entrada nueva) y el `requirements.md` de R19 |
| R34, R36 | Lectura de los `history.md` renombrados y `_bootstrap.md` | Entradas nuevas al final |
| R35 | `git diff -M` de entradas anteriores, `process_*.md`, `progress/explore/` | Sin cambios |
| R37 | Comando de §2 por cada carpeta | Coincide con el prefijo |
| R39 | `./init.sh` | Código 0 y `[OK] Entorno listo` |
| — | Humo del hook (`docs/verification.md`, punto 3) | Bloquea y permite como antes |
| — | Script de acción humana: hash, `OPERATIONS` (3 `move` + 1 `replace`), modo prueba, aplicación | Según `docs/verification.md` |

## 10. Preguntas abiertas para el humano

Cada una tiene una opción propuesta, que es la que reflejan requirements y
tasks. Si el humano elige otra, el spec_author ajusta los `R<n>` marcados.

- **Q1 — Forma del prefijo de issue.** Propuesto: `<n>-<slug>`
  (`3-migrar-...`). Alternativas: `issue-<n>-<slug>`, `gh<n>-<slug>`.
  Afecta R20, R21, R24, R31.
- **Q2 — `snake_case` frente a `kebab-case`.** `docs/specs.md` y
  `docs/conventions.md` dicen `snake_case`, pero el importador ya genera
  `[a-z0-9-]` y solo `harness_guard` usa `_`. Propuesto: slug en kebab-case y
  renombrar `harness_guard` → `202612051440-harness-guard`. Alternativa:
  permitir `_` en el slug y dejar `202612051440-harness_guard`. Afecta R20,
  R27, R29.
- **Q3 — Fuente de la "fecha de creación".** Propuesto: fecha de autor del
  primer commit que añadió `specs/<name>/feature.json`, en la zona horaria del
  propio commit (-0300). Alternativas: fecha de la primera entrada de la
  Bitácora (no tiene hora), UTC, o fecha de commit en vez de autor. Afecta R29,
  R30, R37. Resultado propuesto: `202612051440` y `202612051515`.
- **Q4 — Feature con `issue` y prefijo timestamp.** Propuesto: `[FAIL]` (si
  hay `issue`, el prefijo es el issue). Alternativa: aceptar cualquiera de los
  dos prefijos cuando hay `issue` (útil si una feature manual se enlaza después
  a un issue). Afecta R21.
- **Q5 — Referencias históricas.** Propuesto: no reescribir nada histórico
  (Bitácoras, `process_*.md`, `_bootstrap.md`, `progress/explore/`, títulos
  `# Requirements — <nombre anterior>`, el título `# Historia — ...` de
  `history.md`); solo `name`, entrada nueva de Bitácora y tabla en
  `_bootstrap.md`. Alternativa: actualizar también los títulos de `history.md`
  y de los archivos de spec (los de spec requerirían más `replace` humanos).
  Afecta R33, R35.
- **Q6 — Mecanismo del renombrado.** Propuesto: añadir `move` al contrato de
  scripts de acción humana (R38). Alternativas: que el humano ejecute a mano
  los `git mv` de una lista (sin script, fuera del mecanismo documentado y sin
  hash que verificar), o usar `HARNESS_BYPASS` (desaconsejado). Afecta R38 y
  las tasks T7-T8.
- **Q7 — Nota en `github-issue-import/requirements.md`.** Propuesto: un
  `replace` en el mismo script de acción humana. Alternativas: que el leader
  relance al `spec_author` sobre esa carpeta, o no tocarla y que la sustitución
  conste solo en este spec (el criterio C10 admite "reemplazados"). Afecta R19.
- **Q8 — Niveles de encabezado.** El criterio dice "como `## ...`, `### ...` o
  negrita". Propuesto: cualquier ATX de nivel 1 a 6 y negrita como nivel 7.
  Alternativa: solo `##`, `###` y negrita. Afecta R3, R5.
- **Q9 — Varias secciones de criterios.** Propuesto: solo la primera.
  Alternativa: unir los ítems de todas, en orden. Afecta R6.
- **Q10 — Sección de criterios sin ítems.** Propuesto: error de R13 (no cae a
  todo el body). Alternativa: tratarla como "sin sección" (R7). Afecta R12.
- **Q11 — Otras viñetas.** Propuesto: no aceptar `+ [ ]` ni listas numeradas
  `1. [ ]` (el criterio no las menciona). Alternativa: aceptarlas. Afecta R1,
  R2.
- **Q12 — Significado de `--name`.** Propuesto: `--name` es solo el slug y el
  importador antepone `<n>-`. Alternativa: `--name` es el nombre completo y
  debe empezar por `<n>-`. Con la propuesta, una colisión de carpeta solo
  puede darse con el mismo número de issue, que ya detecta el chequeo de
  duplicados, así que el reintento con `--name` queda para elegir otro slug.
  Afecta R25, R28.
- **Q13 — Solapamiento con el issue #5** («Normalizar el esquema de
  feature.json», abierto). ¿Se resuelve aquí la forma del `name` o se deja a
  ese issue? Propuesto: resolverla aquí, porque C11 lo exige.
- **Q14 — Checklists dentro de bloques de código.** Propuesto: tratarlos como
  ítems (limitación documentada). Alternativa: ignorar las líneas entre
  ```` ``` ````.
