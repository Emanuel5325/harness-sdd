# Design — 5-normalizar-el-esquema-de-feature-json

> Ámbito harness (sin tests permanentes). Las decisiones abiertas están en §11.
> Requirements y tasks siguen la opción recomendada de cada una.

## 1. Estado real del repo frente al issue

El body del issue #5 se escribió antes de las features
`202612052042-fix-issue-import-acceptance` y `4-agente-merger-...`. Comparado con
el repo en `f6ab3dc`:

| Afirmación del issue | Estado real | Consecuencia |
|----------------------|-------------|--------------|
| «Hoy conviven `harness_guard` (con `_`) y `github-issue-import`» | Ya no. `7d4dce5` renombró `harness_guard` → `202612051440-harness-guard`, `github-issue-import` → `202612051515-github-issue-import` y `migrar-los-...` → `3-migrar-los-...` (tabla en `progress/history/_bootstrap.md`). Las 6 carpetas actuales cumplen `[a-z0-9-]` | C2 ya se cumple en carpeta y `name`. El ejemplo del issue (`harness-guard`) no coincide con el nombre real, que lleva prefijo timestamp (regla del humano en la feature `202612052042`) |
| `name` debe admitir solo `[a-z0-9-]` e `init.sh` debe fallar si no | Ya lo hace `0a3326c`: `checkNames` / `nameErrors` en `scripts/issue_import.mjs` (`NAME_RE = /^(\d+)-([a-z0-9]+(?:-[a-z0-9]+)*)$/`), que `scripts/init.mjs` llama en la sección 3. Es más estricto que `[a-z0-9-]` (prefijo numérico y slug kebab-case) | C1 no exige código nuevo. R1-R3 fijan el comportamiento y se comprueba (§10) |
| «El flag `sdd` se agregó para distinguir las features legacy del ejemplo» | Cierto en su origen (`3346d52`). Las features legacy vivían en `examples/`, que se eliminó en `dc931b4` (v6 de la migración a Node). Hoy las 6 features tienen `"sdd": true` y el importador lo escribe fijo | Base del análisis de §3 |
| «Depende de node-migration y merge-conflicts» | Las dos están en `done` (`3-migrar-...`, `4-agente-merger-...`) | Sin bloqueo |
| Referencias en «docs e informes» | Los archivos del harness revisados ya no tienen nombres anteriores (comprobado con el grep de V3). Quedan menciones en informes `process_*.md`, títulos de spec, cabeceras y Bitácoras de `history.md` de otras features y en `progress/`. La feature `202612052042` las conservó a propósito (su R35, Q5 aprobada por el humano) | Es la decisión D3 (§7) |

## 2. Ámbito y verificación

Es harness según la definición del humano: todo lo que está fuera de `backend/` y
`frontend/`, más las futuras carpetas `docs/` dentro de ellas. `docs/verification.md`
dice que el desarrollo del harness no lleva tests. Su evidencia es `./init.sh`
verde, el checklist reproducible por `R<n>` y el humo del hook. En la feature 4, el
humano eligió comprobaciones reproducibles para un criterio que pedía tests. El
criterio C5 se traduce igual (R23-R25), y es la decisión abierta D2.

No cambian `.claude/hooks/guard.mjs`, `scripts/harness_common.mjs`,
`protected_paths`, `agent_write_paths` ni el `PreToolUse`, así que no hace falta la
prueba de guards con agentes reales (`docs/verification.md`, punto 5) ni la
comparación diferencial (punto 4).

## 3. Análisis del flag `sdd` (decisión D1)

### Consumidores actuales

| Dónde | Uso |
|-------|-----|
| `scripts/init.mjs` `REQUIRED.sdd` | Exige que exista y sea booleano |
| `scripts/init.mjs` línea 179 | Solo si `f.sdd`, exige `requirements.md`, `design.md` y `tasks.md` en `spec_ready`/`in_progress`/`done` |
| `scripts/init.mjs` tabla | Columna `sdd` |
| `scripts/issue_import.mjs` `createFeature` | Escribe `sdd: true` siempre |
| `docs/specs.md` | Reglas fijas, árbol de carpetas, ejemplo, tabla de campos, backlog, «Cuándo NO aplica SDD» |
| `AGENTS.md`, `CLAUDE.md`, `CHECKPOINTS.md` C6, `.claude/agents/leader.md`, `.claude/agents/spec_author.md` | Texto «feature con `"sdd": true`» |
| Guard, gate, CI, `harness_common.mjs`, `import-issue.md` | No lo leen |

### Argumentos

- **No hay ninguna feature con `false`.** Las legacy desaparecieron con
  `examples/` (`dc931b4`). El flag es constante y no aporta información.
- **Nadie puede crear una feature `false` dentro del flujo.** El importador escribe
  `true` fijo. `CLAUDE.md` dice que cualquier cambio fuera del estado pasa por el
  flujo SDD. La tabla de escalado de `leader.md` incluye `spec_author` incluso para
  lo trivial. Una feature `false` sería una forma de saltarse el spec, que las
  reglas duras prohíben.
- **Debilita una comprobación.** Con `"sdd": false`, `init` deja de exigir los
  archivos de spec a una feature `done`. Quitar el flag hace que esa comprobación
  aplique siempre: refuerza el enforcement en vez de debilitarlo.
- **Ruido.** Obliga a repetir «con `"sdd": true`» en 5 documentos y en los
  agentes, como si existiera otro camino.
- **No es el campo para «harness o sistema».** Hay una tarea pendiente para
  distinguir los cambios del harness de los del sistema. Es otro eje (cómo se
  verifica, no si hay spec). Reutilizar `sdd` para eso mezclaría significados.
  Si hace falta, será un campo nuevo en otra feature.
- **A favor de mantenerlo:** sirve de interruptor si un proyecto destino quisiera
  importar features antiguas sin spec. Ese caso no existe hoy y se puede volver a
  añadir con su propio spec si aparece.

### Recomendación

**Quitar `sdd`** de todos los `feature.json`, de `init`, del importador, de los
agentes y de la documentación (R8-R13). La regla pasa a ser «toda feature pasa
por SDD». Si el humano decide mantenerlo, R8-R13, R18, R19 y R26 se sustituyen por
dos requirements: `init` mantiene la validación booleana y un `sdd` no booleano
da `[FAIL]` (con su comprobación reproducible). También se documentaría para qué
sirve `false`.

## 4. Archivos

### Modificar (rutas protegidas, implementer)

| Archivo | Cambio | R |
|---------|--------|---|
| `scripts/init.mjs` | Quitar `sdd` de `REQUIRED`. Nueva constante `ALLOWED_FIELDS` y error por campo no vigente. La comprobación de archivos de spec deja de depender de `f.sdd`. Tabla con columnas `order`, `status`, `name` | R8, R9, R10, R14 |
| `scripts/issue_import.mjs` | Quitar `sdd: true` de `createFeature` | R11 |
| `docs/specs.md` | Reglas fijas: la fila «Spec aprobado para implementar» pasa a «Ninguna feature pasa a `in_progress` sin aprobación humana del spec» y la fila «Cuándo aplica SDD» pasa a «A todas las features». Árbol: el comentario de los 3 archivos pasa a «desde `spec_ready`». Convenciones de nombres: frase explícita «`<name>` solo admite minúsculas, números y `-` (`[a-z0-9-]`), porque se usa en nombres de carpeta, archivo y rama». Ejemplo JSON sin `sdd`. Tabla de campos sin `sdd` y con la frase «`init.sh` falla si aparece un campo que no está en esta tabla». Backlog: «`order`, `status` y `name`». Se elimina la sección «Cuándo NO aplica SDD» | R15-R20 |
| `docs/conventions.md` | Fila «Features» de la tabla de nombres: «`<prefijo>-<slug>`, solo `[a-z0-9-]` …». Nueva sección breve `## feature.json` con los campos vigentes y una remisión a `docs/specs.md` | R21, R22 |
| `AGENTS.md` | Líneas 17, 27, 52 y 72: quitar «con `"sdd": true`» | R13 |
| `CLAUDE.md` | Líneas 21 y 30: ídem | R13 |
| `CHECKPOINTS.md` | C6, líneas 57 y 61: «Toda feature en estado …» / «Toda feature `done` …» | R13 |
| `.claude/agents/leader.md` | Línea 21-22: «Toda feature pasa por dos fases…» | R13 |
| `.claude/agents/spec_author.md` | `description` y líneas 12 y 26: «feature `pending`» sin el flag | R13 |

### Modificar (fuera de rutas protegidas)

| Archivo | Quién | Cambio | R |
|---------|-------|--------|---|
| `specs/{202612051440-harness-guard,202612051515-github-issue-import,202612052042-fix-issue-import-acceptance,3-migrar-...,4-agente-merger-...}/feature.json` | implementer | Quitar la línea `"sdd": true,` y nada más | R12 |
| `specs/5-normalizar-el-esquema-de-feature-json/feature.json` | implementer | Ídem (no lo quita el spec_author: el `init` actual todavía lo exige) | R12 |
| `progress/history/_bootstrap.md` | implementer | Entrada nueva al final: «Retirada del campo `sdd`», con la lista de las 6 features y la remisión a esta feature | R26 |

### Sin cambios (justificado)

- `.claude/hooks/guard.mjs`, `scripts/harness_common.mjs`, `scripts/harness_gate.mjs`,
  `harness.json`, `.claude/settings.json`, `githooks/*`, `.github/workflows/harness.yml`:
  no leen `sdd` ni validan `name`.
- `nameErrors`/`checkNames` en `scripts/issue_import.mjs`: ya cumplen C1 (§1).
- `docs/enforcement.md`, `docs/verification.md`, `docs/architecture.md`, `README.md`,
  `.claude/commands/import-issue.md`: no mencionan el flag (el `harness-sdd` del
  título de `README.md` es el nombre del proyecto).
- Las Bitácoras y los informes de otras features (D3, R6).

## 5. Firmas

### `scripts/init.mjs`

```js
const REQUIRED = { name: "string", order: "int", title: "string",
                   description: "string", status: "string", acceptance: "list" };
// Campos vigentes de feature.json: los obligatorios más el opcional `issue` (R14).
const ALLOWED_FIELDS = new Set([...Object.keys(REQUIRED), "issue"]);
```

En `sectionFeatures`, después de la comprobación de tipos:

```js
for (const key of Object.keys(f)) {
  if (!ALLOWED_FIELDS.has(key)) {
    errors.push(`${shown}: campo no permitido '${key}' (campos vigentes: ${[...ALLOWED_FIELDS].join(", ")})`);
  }
}
```

Y `if (REQUIRES_SPEC.has(f.status)) { … }` sin `f.sdd`. La cabecera de la tabla es
`order  status       name`, con el mismo relleno que hoy, sin la columna `sdd`.

### `scripts/issue_import.mjs`

`createFeature` construye `{ name, order, title, description, status, issue, acceptance }`.
No cambian la firma ni los mensajes.

### Excepciones

No se añaden. `init` acumula mensajes y no lanza. El importador sigue usando
`IssueImportError`.

## 6. Carpetas de otras features: permisos, gate, CI y orden de commits

**Qué se toca.** Solo `feature.json` de las otras 5 features, para quitar `sdd`
(R12). Con D3 recomendada, nada más.

**`agent_write_paths` / guard.** El `implementer` tiene `specs/*/feature.json`
(cualquier carpeta) y `progress/`, y ninguno es ruta protegida. Puede hacerlo con
`Edit` sin script de acción humana. El `leader` también tiene `specs/*/feature.json`,
pero no implementa. Si el humano eligiera la alternativa de D3 (reescribir títulos
e informes), el implementer **no** podría: `requirements.md`, `design.md` y
`process_spec_author.md` de otra feature solo los escribe el `spec_author`,
`process_reviewer.md` solo el `reviewer`. Haría falta un script de acción humana
con operaciones `replace` (`docs/enforcement.md`, «Acciones bloqueadas»).

**Regla «toca solo la carpeta de tu feature»** (`AGENTS.md` §3). Esta feature la
excepciona de forma puntual porque C3 lo exige («se quita de todos los
`feature.json`»), igual que hizo la `202612052042` (su §6). Queda registrada en
`_bootstrap.md` (R26).

**Pre-commit** (`harness_gate.mjs --staged`, sin merge). Si el commit toca rutas
protegidas, exige **exactamente una** carpeta `specs/<n>/` tocada en `in_progress`
o `done`. Las otras 5 están en `done`, así que un commit único con todo daría 6 y
el pre-commit lo rechazaría. Un commit que solo toca `specs/*/feature.json` y
`progress/` no toca rutas protegidas y pasa.

**CI** (`--range`). Exige que al menos una feature tocada esté en `done` con
`process_reviewer.md` APPROVED. Esta feature lo cumplirá al cerrar, y las otras 5
también lo tienen (comprobado). Acepta el PR.

**Plan de commits del leader** (al cerrar la feature):

1. **Feature**: rutas protegidas de §4 + `specs/5-normalizar-el-esquema-de-feature-json/`
   (incluido su `feature.json` sin `sdd`). Mensaje con `Closes #5`.
2. **Limpieza**: los 5 `feature.json` de las otras features +
   `progress/history/_bootstrap.md`.

El orden importa. Con D4, entre los commits 1 y 2 `init` queda en rojo: las otras
features todavía tienen `sdd` y el nuevo `init` lo rechaza. En el orden inverso
también hay rojo, porque el `init` antiguo exige `sdd`. El rojo intermedio no se
puede evitar sin bypass, pero dura un solo commit. Ni el pre-commit ni la CI lo
ven: la CI valida la cabeza del PR y el merge a `main`. Sin D4, el orden 1 → 2
queda verde en todo momento.

## 7. Referencias a nombres anteriores (decisión D3)

Menciones fuera de los archivos del harness revisados (inventario con el grep de
V3 ampliado a `specs/` y `progress/`):

- Títulos y cabeceras: `# Design/Requirements/Tasks/Implementación/Review —
  harness_guard`. También los títulos equivalentes de `github-issue-import` y la
  cabecera de sus dos `history.md`.
- Rutas que ya no existen en informes: `specs/harness_guard/tasks.md`
  (`202612051440-harness-guard/process_reviewer.md`) y
  `specs/github-issue-import/tasks.md`
  (`202612051515-github-issue-import/process_implementer.md`).
- Textos que **narran** el renombrado (spec e informes de la `202612052042`,
  entradas «Renombrado de la feature»): tienen que conservar el nombre antiguo
  para tener sentido.
- Bitácoras append-only (`history.md`, `_bootstrap.md`) y `progress/explore/`.

**Recomendación: no reescribir nada (R6).** Razones: el humano ya lo decidió en la
`202612052042` (Q5 → R35). Las Bitácoras son append-only. Los informes son
instantáneas aprobadas, y cambiarlos los falsearía. La correspondencia ya está en
`_bootstrap.md` y en las entradas «Renombrado de la feature». Además, la
alternativa exige un script de acción humana (§6). C2 queda cubierto así: la
carpeta y el `name` por R4, la documentación (archivos del harness) por R5 y los
informes como registro histórico por R6.

**Alternativa (si el humano la elige):** reescribir solo títulos, cabeceras de
`history.md` (lo que va antes de `## Bitácora`) y las dos rutas rotas, con un
script `progress/human_actions/5-normalizar-el-esquema-de-feature-json/T<n>.mjs`
de operaciones `replace`. No se tocarían las Bitácoras ni los textos que narran
el renombrado. R6 se reescribiría y se añadirían los `R<n>` de cada sustitución.

## 8. Alternativas descartadas

- **A1. Mover `nameErrors`/`checkNames` a `scripts/init.mjs` o a
  `harness_common.mjs`.** C1 ya se cumple. Moverlos no cambia el comportamiento.
  Además, tocar `harness_common.mjs` obligaría a la prueba de guards con agentes
  reales. Es la misma razón que la A2 de la `202612052042`.
- **A2. Relajar la validación a `^[a-z0-9-]+$` literal.** Perdería la regla
  `<prefijo>-<slug>` aprobada en la `202612052042`. R3 la mantiene.
- **A3. Conservar `sdd` y documentarlo mejor.** Ver §3. Se mantiene un campo
  constante que solo sirve para debilitar una comprobación.
- **A4. Rechazar solo `sdd` como «campo obsoleto» en vez de cualquier campo no
  vigente (variante de D4).** Arregla el caso de hoy pero no evita la próxima
  deriva del esquema. La lista blanca aplica «Imponer, no pedir»
  (`docs/architecture.md`, principio 3).
- **A5. Un solo commit con bypass para evitar el rojo intermedio.**
  `HARNESS_BYPASS` está reservado para un harness roto (`docs/enforcement.md`).
- **A6. Añadir una entrada en la Bitácora de cada otra feature por la retirada de
  `sdd`.** Toca 5 `history.md` más sin aportar nada a esas features. Basta con la
  entrada en `_bootstrap.md` (R26), que es la bitácora del propio harness.

## 9. Riesgos

| Riesgo | Impacto | Mitigación |
|--------|---------|------------|
| Ramas o worktrees abiertos que den de alta features con `sdd` (importador antiguo) | Con D4, `init` en rojo tras mergear `main`; `/sync-main` para tras dos fallos de `init` | El mensaje de `[FAIL]` nombra el campo. Se quita la línea `sdd` de la feature entrante (implementer en modo merge). Avisar en el PR |
| Conflicto de merge en un `feature.json` de otra feature si otra rama cambia su `status` a la vez | Conflicto trivial (líneas adyacentes) | Lo resuelve el merger: `feature.json` no es archivo de enforcement |
| Rojo intermedio entre los commits 1 y 2 | `git bisect` ve un commit rojo | Documentado (§6). La CI valida la cabeza |
| `name` no string | `checkNames` lo ignora | Ya lo captura la comprobación de tipos de `REQUIRED` |

## 10. Verificación reproducible

Los scripts viven fuera del repo (scratchpad) y no se versionan. «Copia temporal»
significa copiar el árbol del repo sin `.git` a un `fs.mkdtempSync` y ejecutar
`node scripts/init.mjs` con ese directorio como `cwd`. Fuera de git, `init` solo
avisa con `[WARN]` en la sección 4.

| Id | R | Comprobación | Esperado |
|----|---|--------------|----------|
| V0 | — | Copia temporal sin cambios | Código 0 (control de V1, V7 y V12) |
| V1 | R1, R2 | Copias temporales: renombrar `specs/202612051440-harness-guard/` y su `name` a `202612051440-harness_guard`, `202612051440-Harness-guard`, `202612051440-harness.guard`, `202612051440-harness guard`, `202612051440-harnéss-guard` (una copia por caso) | En cada caso, `[FAIL]` con la ruta del `feature.json` y el `name`, y código 1 |
| V2 | R3, R2 | Ídem con `harness-guard` (sin prefijo), `202612051440-harness--guard`, `202612051440-harness-guard-` y `9-harness-guard` (prefijo que no es timestamp ni issue) | `[FAIL]` con la ruta y el `name`, y código 1 |
| V3 | R5 | `grep -rnE 'harness_guard\|(^\|[^0-9-])github-issue-import\|(^\|[^0-9a-z-])migrar-los-scripts' AGENTS.md CLAUDE.md README.md CHECKPOINTS.md docs .claude scripts githooks .github harness.json init.sh` | Sin salida (código 1 de grep) |
| V4 | R4 | `node` que recorre `specs/*/feature.json` y comprueba `name === carpeta` y `/^[a-z0-9-]+$/` | Todas OK |
| V5 | R6 | `git diff --numstat HEAD -- 'specs/*/history.md' 'specs/*/process_*.md' progress/history progress/explore`, excluida la carpeta de esta feature | 0 líneas borradas. Solo hay líneas añadidas, en `_bootstrap.md` |
| V6 | R7 | Inspección de este `design.md` §3 y de la decisión D1 anotada por el leader en `history.md` | Análisis, consumidores, recomendación, alternativa y decisión del humano |
| V7 | R9, R2 | Copias temporales: quitar `tasks.md` de una feature `done`, `design.md` de otra puesta en `in_progress` y `requirements.md` de otra puesta en `spec_ready`. Control: carpeta nueva `pending` con solo `feature.json` + `history.md` | Un `[FAIL]` por archivo que falta y código 1. El control pasa |
| V8 | R10 | `./init.sh` y su cabecera de tabla | Columnas `order`, `status`, `name`. `./init.sh \| grep -c sdd` → 0 |
| V9 | R11 | `node --input-type=module -e` que importa `createFeature` de `scripts/issue_import.mjs` y la llama con una raíz temporal, `{ number: 99, title: "Prueba", body: "- [ ] a" }` | El `feature.json` creado no tiene `sdd`. Sus claves son las vigentes |
| V10 | R12, R8 | `grep -l '"sdd"' specs/*/feature.json` y `./init.sh` | Sin salida e `init` verde |
| V11 | R13 | `grep -rnE '(^\|[^-A-Za-z])sdd([^A-Za-z]\|$)'` sobre los archivos del harness revisados | Sin salida |
| V12 | R14, R2 | Copias temporales: añadir `"sdd": true` a un `feature.json`; añadir `"foo": 1` a otro | `[FAIL]` con la ruta y `'sdd'` / `'foo'`, y código 1. Una feature con `issue` válido sigue pasando (V0) |
| V13 | R15-R22 | Inspección de `docs/specs.md` y `docs/conventions.md` (grep de `[a-z0-9-]`, tabla de campos, ejemplo, reglas fijas, ausencia de «Cuándo NO aplica SDD») | Cada texto presente o ausente según su R |
| V14 | R23, R24 | Inspección de `process_implementer.md` y `process_reviewer.md` | Una fila por `R<n>`, con casos que fallan y que pasan para R1, R3 y R14 |
| V15 | R25 | `git diff --name-only HEAD` y `git status --porcelain` | Ninguna ruta `tests/` ni `*.test.mjs` |
| V16 | R26 | `tail` de `progress/history/_bootstrap.md` | Entrada nueva al final con las 6 features |
| V17 | R27 | `./init.sh` | Código 0 y `[OK]    Entorno listo. Puedes empezar a trabajar.` |
| V18 | — | Humo del hook (`docs/verification.md`, punto 3): `Edit`, `Write`, `Bash`, `PowerShell`, cada uno con un caso que bloquea y uno que permite | Igual que antes (no regresión) |

## 11. Decisiones abiertas para el humano

- **D1 — ¿Se quita `sdd`?** Recomendado: **quitarlo** (§3): es constante desde que
  se eliminó `examples/`, nadie puede crear una feature `false` dentro del flujo y
  solo sirve para saltarse la comprobación de archivos de spec. Alternativa:
  mantenerlo con validación booleana y su comprobación reproducible. Afecta R8-R13,
  R18, R19, R26 y T1-T6.
- **D2 — ¿Tests o comprobaciones reproducibles?** El criterio C5 pide tests, pero
  `docs/verification.md` dice que el harness no lleva tests, y en la feature 4 el
  humano eligió comprobaciones reproducibles. Recomendado: **comprobaciones
  reproducibles** (§10, R23-R25). Alternativa: tests permanentes con `node:test`,
  lo que contradice `docs/verification.md` y exigiría cambiarlo en esta feature.
  Afecta R23-R25 y T8.
- **D3 — ¿Se reescriben las menciones a nombres anteriores en informes, títulos y
  cabeceras de otras features?** Recomendado: **no** (§7, R6), coherente con la Q5
  ya aprobada en la `202612052042`. Alternativa: reescribir títulos, cabeceras y
  las dos rutas rotas con un script de acción humana. Afecta R6 y añadiría tasks.
- **D4 — ¿`init` rechaza campos fuera del esquema?** Recomendado: **sí, lista
  blanca** con los campos vigentes (R14, R20). Hace cumplir «sin campos
  innecesarios» y detecta un `sdd` que llegue en un merge. Coste: un commit rojo
  intermedio (§6) y que cada campo futuro se añada a `ALLOWED_FIELDS`.
  Alternativas: rechazar solo `sdd` (A4), o no validar campos extra. Afecta R14,
  R20 y T1.
