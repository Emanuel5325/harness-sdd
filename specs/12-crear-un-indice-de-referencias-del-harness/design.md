# Design — 12-crear-un-indice-de-referencias-del-harness

> Ámbito: harness. Evidencia por comprobaciones reproducibles
> (`docs/verification.md`, «Verificación del harness»). Las decisiones marcadas
> «Q<n>» esperan al humano (`process_spec_author.md`); el diseño sigue la propuesta
> por defecto de cada una.

## 1. Estado de partida

| Criterio | Ya existe | Falta |
|----------|-----------|-------|
| C1 Índice | Nada. Los términos están repartidos en `docs/specs.md`, `docs/protocol.md`, `docs/enforcement.md`, `docs/verification.md`, `docs/structure.md`, `.claude/agents/` y `.claude/commands/` | `docs/index.md` (R1-R9, R19-R22) |
| C2 Cobertura | — | Lista mínima de términos por categoría (R10-R18, R22) |
| C3 Enlaces | `AGENTS.md` y `README.md` citan documentos con comillas invertidas; `README.md` tiene algunos enlaces Markdown | Fila en el mapa de `AGENTS.md` y sección en `README.md` (R23-R26) |
| C4 Comprobación | `init` comprueba que existen los archivos base (`BASE_FILES`), sin mirar enlaces | `docs/index.md` en `BASE_FILES` y comprobación de sus enlaces (R27-R42) |

**Por qué hace falta el draft.** `scripts/init.mjs` está en `ENFORCEMENT_PATHS`: el
`implementer` no puede editarlo en su sitio. Lo escribe en
`specs/12-crear-un-indice-de-referencias-del-harness/draft/scripts/init.mjs.draft`
y lo promueve el humano (`docs/enforcement.md`, «Draft de enforcement»; subestado
`promoviendo` de `docs/protocol.md`). Ningún otro archivo de enforcement cambia
(R49): ni `harness.json` (`docs/` ya es ruta protegida, así que el índice queda bajo
el flujo SDD sin tocar `protected_paths`), ni `scripts/harness_common.mjs`, ni el
guard, ni `.claude/`.

## 2. Ubicación y nombre (Q1)

**Propuesta: `docs/index.md`**, titulado «Índice de referencias del harness».

- Cumple el nombre que pide el issue (`index.md`).
- Vive junto a los documentos que enlaza: los enlaces son cortos (`protocol.md`,
  `../.claude/agents/leader.md`).
- `docs/` ya es ruta protegida y no es enforcement: lo edita el `implementer` en su
  sitio, sin draft y sin cambiar `harness.json`.
- Riesgo: confusión con `docs/knowledge/index.md`. Se mitiga con el título, con el
  párrafo de R2 en el índice y con la frase de R48 en `docs/knowledge/index.md`. La
  regla «`docs/knowledge/index.md` es el único índice» de `docs/structure.md` habla
  del índice **de la base de conocimiento** y sigue siendo cierta.

Alternativas (ver §7): `index.md` en la raíz; un módulo de la base de conocimiento;
otro nombre (`docs/referencias.md`).

## 3. Estructura del índice

### 3.1 Forma

```markdown
# Índice de referencias del harness

<párrafo: para qué sirve; remite a [docs/knowledge/index.md](knowledge/index.md)
para la base de conocimiento; las rutas de «Dónde se define» son desde la raíz>

## Siglas y notaciones
| Término | Significado | Dónde se define |
|---------|-------------|-----------------|
| `EARS` | Easy Approach to Requirements Syntax: los cinco patrones de `requirements.md` | [docs/specs.md](specs.md), «requirements.md — EARS estricto» |
| `T<n>` | (1) Task numerada de `tasks.md`. (2) Transición `T1`-`T21` del diagrama de estados de una feature | [docs/specs.md](specs.md), «tasks.md — checklist ejecutable»; [docs/protocol.md](protocol.md), «Diagrama de estados» |

## Agentes
## Estados
## Resultados de los informes
## Archivos de una feature
## Capas y piezas de enforcement
## Comandos y skills del leader
## Flujo y configuración
```

Reglas de forma (además de R3-R9):

- Una tabla por sección, en el orden de arriba; dentro de cada tabla, orden
  alfabético del término sin comillas invertidas ni signos iniciales (`/`, `@`, `<`,
  `.`), sin distinguir mayúsculas. Es una pauta de legibilidad, no un `R<n>`.
- El `Significado` es una o dos frases: el índice remite, no repite. Si un término
  tiene varios usos, se numeran en la misma celda (R9, R20, R21).
- `Dónde se define`: enlace al documento con su ruta desde la raíz como texto (R8),
  seguido de la sección entre `«»` (R7). Se enlaza el archivo **sin fragmento**
  (`#...`): los fragmentos no se comprueban (Q3) y la sección se nombra en texto.
- Una entrada puede cubrir variantes de un mismo término (`` `ESCALATE` / `escalate` ``,
  `` `protected_paths` (rutas protegidas) ``).

### 3.2 Dónde se define cada término (guía para el `implementer`)

| Categoría | Términos | Documento y sección |
|-----------|----------|---------------------|
| Siglas | `SDD`, `Kiro-style` | `docs/specs.md` (título y cita inicial) |
| Siglas | `EARS`, `R<n>` | `docs/specs.md`, «requirements.md — EARS estricto» |
| Siglas | `T<n>` | `docs/specs.md`, «tasks.md — checklist ejecutable»; `docs/protocol.md`, «Diagrama de estados» |
| Siglas | `M<n>` | `docs/protocol.md`, «Merge de origin/main» |
| Siglas | `C<n>` | `CHECKPOINTS.md` |
| Siglas | `Q<n>` | `.claude/agents/spec_author.md`, «Informe» |
| Siglas | `TBD` | `docs/structure.md`, «Documentos obligatorios»; `docs/verification.md`, «Tests y auditoría desde `init`» |
| Siglas | `CI` | `docs/enforcement.md`, «Capa 3 — chequeo en git» |
| Siglas | `PR` | `docs/enforcement.md`, «Commits, push y PR» |
| Siglas | `<name>`, `<id>_<slug>` | `docs/specs.md`, «Convenciones de nombres» |
| Agentes | `leader`, `spec_author`, `implementer`, `reviewer`, `merger` | `.claude/agents/<agente>.md` |
| Agentes | `explorer` | `docs/protocol.md`, «Informes y respuestas» |
| Estados | `pending` … `blocked` | `docs/specs.md`, «Estados de una feature» |
| Estados | subestados de `in_progress` | `docs/protocol.md`, «Diagrama de estados» |
| Estados | estados del merge | `docs/protocol.md`, «Merge de origin/main» |
| Resultados | `human_action`, `APPROVED`… | `docs/protocol.md`, «Informes y respuestas» |
| Archivos | `feature.json` … `process_explorer_<tema>.md` | `docs/specs.md`, «Estructura: una carpeta por feature» (y «`feature.json`», «`history.md`») |
| Archivos | `draft/`, `borrar.txt` | `docs/enforcement.md`, «Draft de enforcement» |
| Enforcement | `Capa 1`-`Capa 3` | `docs/enforcement.md`, «Las 3 capas» |
| Enforcement | `guard.mjs`, `agent_write_paths`, `@protected` | `docs/enforcement.md`, «Capa 2 — hook `guard.mjs`» |
| Enforcement | `protocol.mjs` | `docs/enforcement.md`, «Capa 2 — hook de protocolo `protocol.mjs`» |
| Enforcement | `pre-commit`, `pre-merge-commit`, `harness_gate.mjs`, `harness.yml` | `docs/enforcement.md`, «Capa 3 — chequeo en git» |
| Enforcement | `protected_paths` | `docs/enforcement.md`, «Rutas protegidas» |
| Enforcement | `ENFORCEMENT_PATHS`, `@conflicted` | `docs/enforcement.md`, «Merge de `origin/main`» |
| Enforcement | `draft de enforcement`, `promoción` | `docs/enforcement.md`, «Draft de enforcement» |
| Enforcement | `HARNESS_BYPASS`, `Harness-Bypass` | `docs/enforcement.md`, «Salida de emergencia» |
| Enforcement | `fail-closed` | `docs/enforcement.md`, «Sin Node, el hook bloquea (fail-closed)» |
| Enforcement | `acción humana` | `docs/enforcement.md`, «Acciones bloqueadas: las ejecuta el humano» |
| Enforcement | `permissions.ask` | `docs/enforcement.md`, «Commits, push y PR» |
| Enforcement | `vibe coding` | `docs/enforcement.md` (título) |
| Comandos | `/import-issue`, `/sync-main` | `.claude/commands/import-issue.md`, `.claude/commands/sync-main.md` |
| Comandos | `./init.sh` | `docs/verification.md`, «Verificación del harness» |
| Comandos | `branch_flow.mjs` | `docs/specs.md`, «Convenciones de nombres»; `docs/enforcement.md`, «Commits, push y PR» |
| Comandos | `draft_flow.mjs` | `docs/enforcement.md`, «Draft de enforcement» |
| Comandos | `issue_import.mjs` | `docs/specs.md`, «Formato del body de un issue importable» |
| Flujo | `puerta de aprobación humana` | `docs/specs.md`, «La puerta de aprobación humana» |
| Flujo | `vuelta`, `serie`, `Harness-Vueltas` | `docs/protocol.md`, «Vueltas implementer ↔ reviewer» |
| Flujo | `modo merge`, `ronda` | `docs/protocol.md`, «Merge de origin/main»; `.claude/agents/leader.md`, «Sincronizar con main» |
| Flujo | `worktree limpio` | `docs/protocol.md`, «Worktree limpio» |
| Flujo | `intervención del humano` | `docs/protocol.md`, «Intervenciones del humano» |
| Flujo | `informe`, `línea de resultado` | `docs/protocol.md`, «Informes y respuestas» |
| Flujo | `trazabilidad` | `docs/specs.md`, «Trazabilidad (regla dura)» |
| Flujo | `verificación del harness` | `docs/verification.md`, «Verificación del harness» |
| Flujo | `Sesión actual`, `Bitácora` | `docs/specs.md`, «`history.md`» |
| Configuración | `harness.json`, `dev_dirs`, `dev_commands`, `dev_command_timeout_seconds` | `docs/verification.md`, «Directorios de desarrollo del sistema» y «Tests y auditoría desde `init`» |
| Configuración | `base de conocimiento`, `documento obligatorio` | `docs/structure.md`, «Base de conocimiento» y «Documentos obligatorios» |
| Configuración | `order`, `Closes #<issue>` | `docs/specs.md`, «`feature.json`» |
| Configuración | `dogfooding` | `README.md` (cita inicial) |

El `implementer` confirma cada fila contra el documento real al redactar (R6, R7); si
un término resulta no definido en ningún documento, lo anota en
`process_implementer.md` en lugar de inventar la definición.

## 4. Comprobación de enlaces en `scripts/init.mjs` (draft)

### 4.1 Dónde

En la sección 2 de `init` («Verificando archivos base del arnés»), al final de
`sectionBaseFiles(r)`. Se ejecuta en `init` sin argumentos y con `--summary` (hook
`Stop`); con `--tests` no se ejecuta nada (comportamiento actual).

### 4.2 Cambios

- `BASE_FILES`: añadir `"docs/index.md"` tras `"docs/protocol.md"` (R27, R28).
- Constantes nuevas:

```js
const INDEX_FILE = "docs/index.md";
const EXTERNAL_LINK = /^[A-Za-z][A-Za-z0-9+.-]+:/; // esquema de 2+ caracteres (`C:` no cuenta)
```

- Funciones nuevas (puras salvo `existsExactCase` y `checkIndexLinks`; ninguna lanza):

```js
/** Enlaces de `text`: [{ line, destination }] (en línea, imágenes y definiciones de referencia),
 *  sin los de bloques de código cercados ni spans de código en línea. Pura. */
export function markdownLinks(text) { ... }

/** Clasifica un destino del índice: "external" | "fragment" | "absolute" | "outside" | "ok" | "broken". */
export function classifyLink(destination, root, baseDir) { ... }

/** ¿`rel` (relativa a `root`, separador `/`) existe con mayúsculas exactas en cada segmento? */
function existsExactCase(root, rel) { ... }

/** Sección 2: comprueba los enlaces locales de docs/index.md (R29-R40). */
function checkIndexLinks(r) { ... }
```

`markdownLinks` y `classifyLink` se exportan para que el `implementer` y el
`reviewer` puedan comprobar casos sueltos con `node --input-type=module -e` sin
tocar el índice. `init.mjs` ya exporta `main`, así que importarlo no ejecuta nada.

### 4.3 Algoritmo

1. Si `docs/index.md` no existe o no es archivo regular: no hace nada (la falta ya
   la marca el bucle de `BASE_FILES`; R40).
2. Lee el archivo (UTF-8). Si la lectura falla: `[FAIL]  docs/index.md: no se pudo
   leer: <mensaje>` (fail-closed; sin `R<n>` propio porque no se puede provocar de
   forma portable).
3. `markdownLinks`: recorre línea a línea. Una línea cuyo inicio (tras hasta 3
   espacios) es ```` ``` ```` o `~~~` abre o cierra un bloque cercado; las líneas
   dentro del bloque se saltan. En las demás, elimina los spans de código en línea
   (secuencias de comillas invertidas de la misma longitud y lo que encierran) y
   busca:
   - en línea: `!?\[[^\]]*\]\(\s*([^)\s]+)(?:\s+"[^"]*")?\s*\)`;
   - definición de referencia: `^\s{0,3}\[[^\]]+\]:\s*(\S+)`.
4. `classifyLink(destination, root, "docs")`:
   - `EXTERNAL_LINK` → `external`; empieza por `#` → `fragment` (ninguno se cuenta; R35).
   - Quita desde el primer `#` o `?` (R37) y decodifica con `decodeURIComponent`
     (si lanza, se usa el texto sin decodificar).
   - Empieza por `/`, por `\` o casa `^[A-Za-z]:` → `absolute` (R33).
   - `path.posix.normalize(path.posix.join("docs", ruta))`; si empieza por `../` o
     es `..` → `outside` (R32).
   - `existsExactCase(root, rel)` → `ok` o `broken` (R30, R31, R38).
5. `existsExactCase`: parte `rel` por `/` (ignorando un `/` final de directorio) y,
   segmento a segmento, comprueba con `fs.readdirSync(dir)` que el nombre está en
   la lista con las mismas mayúsculas. Cualquier error de `fs` → `false`. Así el
   resultado es el mismo en Windows, macOS y Linux (principio 2 de
   `docs/architecture.md`) y la CI (Linux) no rompe un enlace que pasó en Windows.
6. Mensajes (vía `r.fail`/`r.ok`, en el orden de las líneas del índice):

| Caso | Línea | `R<n>` |
|------|-------|--------|
| Ruta inexistente o con otras mayúsculas | `[FAIL]  docs/index.md:<línea>: enlace roto: <destino>` | R30, R31 |
| Fuera de la raíz | `[FAIL]  docs/index.md:<línea>: enlace fuera del repositorio: <destino>` | R32 |
| Absoluto | `[FAIL]  docs/index.md:<línea>: enlace absoluto (usa una ruta relativa): <destino>` | R33 |
| Sin enlaces locales | `[FAIL]  docs/index.md: no contiene enlaces locales` | R34 |
| Todo correcto | `[OK]    docs/index.md: <n> enlaces locales apuntan a archivos existentes` | R29 |

`<destino>` es el destino tal como está escrito en el índice. Si hay algún `[FAIL]`
no se imprime la línea `[OK]`.

### 4.4 Limitaciones (se documentan en el comentario de la función)

- No se valida el fragmento `#sección` (Q3).
- No se reconocen destinos entre `<...>` con espacios, ni enlaces cuyo texto o
  destino ocupa varias líneas, ni enlaces en HTML (`<a href>`). El índice no los usa.
- Solo se comprueba `docs/index.md` (Q2).

## 5. Documentación

| Archivo | Cambio | `R<n>` |
|---------|--------|--------|
| `docs/index.md` (nuevo) | El índice (§3) | R1-R22 |
| `AGENTS.md` | Fila del mapa: `[docs/index.md](docs/index.md)` · «Índice de siglas, términos y referencias del harness» · «Ante un término o una sigla que no conoces» | R23 |
| `README.md` | Sección `## Índice de referencias` tras `## Pilares` con el enlace; `docs/index.md` en «Adoptarlo en un proyecto» y en el árbol de «Estructura» | R24-R26 |
| `docs/structure.md` | `index.md` en el árbol de `docs/`; fila en «Documentos obligatorios» (Completo) | R43, R44 |
| `docs/architecture.md` | `docs/index.md` en la fila «Mapa y reglas» | R45 |
| `docs/conventions.md` | Sección `## Índice de referencias` (mantenimiento) | R46 |
| `docs/verification.md` | Punto 1 de «Verificación del harness»: «los enlaces de `docs/index.md`» | R47 |
| `docs/knowledge/index.md` | Frase que remite a `docs/index.md` | R48 |
| `scripts/init.mjs` (draft) | §4 | R27-R41 |

No se cambian `docs/enforcement.md` (la lista de enforcement no cambia),
`CHECKPOINTS.md` (C1 ya exige los documentos de `docs/structure.md`) ni
`.claude/agents/*.md` (Q4).

## 6. Orden y flujo de la implementación

1. **In situ primero** (rutas protegidas que no son enforcement): `docs/index.md`
   y los demás documentos de §5. Con `init` actual el repositorio sigue en verde.
2. **Draft** de `scripts/init.mjs`: `node scripts/draft_flow.mjs add
   12-crear-un-indice-de-referencias-del-harness scripts/init.mjs` y edición del
   `.draft`.
3. **Raíz de verificación** (`node scripts/draft_flow.mjs stage <name> <dir>`, `<dir>`
   fuera del repositorio): `stage` copia el worktree (incluido el índice nuevo) con
   la promoción aplicada. Ahí se ejecuta `./init.sh` (verde, R42 previo) y los casos
   de error de R27-R41 modificando **copias** del índice dentro de `<dir>`, nunca el
   del repositorio. Se registran en `process_implementer.md`.
4. El `implementer` termina `done` con el draft pendiente → `promoviendo`; el humano
   ejecuta la línea de `draft_flow.mjs command` en Git Bash; el leader comprueba
   `check` en 0 y `./init.sh` en verde y commitea con `Agente: humano` (R51).
5. El `reviewer` repite las comprobaciones con las reglas activas.
6. Cierre: el `implementer` borra `specs/<name>/draft/` (`./init.sh` falla si una
   feature `done` lo conserva).

**Qué verificación aplica** (`docs/verification.md`): `./init.sh` en verde y el
checklist del reviewer. No cambia el guard, `harness_common.mjs`, `protected_paths`,
`agent_write_paths` ni el `PreToolUse`, así que **no** se exigen la comparación
diferencial ni la prueba de guards con agentes reales. El humo de hooks se limita
al `Stop` (`node scripts/init.mjs --summary`, R41), que es el único hook cuyo
comportamiento cambia.

## 7. Alternativas descartadas

| Alternativa | Por qué se descarta |
|-------------|---------------------|
| **Script aparte** (`scripts/index_links.mjs`) que `init` importa o ejecuta | `docs/enforcement.md` exige añadir a `ENFORCEMENT_PATHS` todo lo que `init` importa o ejecuta: cambiaría `scripts/harness_common.mjs` y, con él, haría falta la prueba de guards con agentes reales (`docs/verification.md`, punto 5). Dentro de `init.mjs` el draft toca un solo archivo |
| **Test** (`node --test`) en lugar de `init` | El harness no tiene tests (`docs/verification.md`, «Dos ámbitos»; `docs/conventions.md`). `init` corre en local, en el hook `Stop` y en la CI |
| **`index.md` en la raíz** | Habría que añadirlo a `protected_paths` de `harness.json` (enforcement: draft) para que quede bajo el flujo SDD; enlaces más largos hacia `docs/` |
| **Módulo de la base de conocimiento** (`docs/knowledge/glosario.md`) | La plantilla de módulo (Propósito, Ubicación en el código, Interfaces…) no encaja con un glosario; la base de conocimiento es del sistema que se desarrolla, y el issue pide un `index.md` |
| **Validar fragmentos `#sección`** | Exige reproducir el algoritmo de anclas de GitHub (acentos, `«»`, comillas invertidas, duplicados): frágil y fuera del criterio, que habla de archivos. Se nombra la sección en texto (R7) |
| **Generar el índice automáticamente** desde los documentos | Los documentos no marcan sus definiciones de forma uniforme; el resultado necesitaría revisión manual igualmente |
| **Comprobar con `fs.existsSync`** sin mirar mayúsculas | En Windows y macOS pasaría un enlace que en Linux (CI, GitHub) está roto (R31) |

## 8. Comprobaciones (checklist de la verificación)

Cada `R<n>` con su comprobación reproducible. `<raíz>` es la raíz de verificación
de `stage` (antes de la promoción) o el repositorio (después). Los casos de error se
provocan siempre en `<raíz>` de `stage` o en un directorio temporal, nunca en el
repositorio.

| `R<n>` | Comprobación | Esperado |
|--------|--------------|----------|
| R1 | `head -1 docs/index.md` | `# Índice de referencias del harness` |
| R2 | Inspección del texto antes de la primera tabla | Remite a `[...](knowledge/index.md)` como índice de la base de conocimiento |
| R3, R4, R5, R9 | Script de solo lectura (`node --input-type=module -e`) que parte las tablas del índice: cabecera exacta, celdas no vacías, al menos un enlace local en la 3.ª columna, términos únicos | Ninguna fila incumple |
| R6, R7, R8 | Inspección fila a fila (o muestreo de al menos una fila por sección y todas las de `T<n>` y `TBD`): el documento enlazado define el término, la sección nombrada existe, el texto del enlace es la ruta desde la raíz | Todas las revisadas cumplen |
| R10-R19, R22 | Script de solo lectura: para cada término de la lista del `R<n>`, buscarlo (sin comillas invertidas, sin mayúsculas) en la columna `Término` | Todos cubiertos |
| R20, R21 | Inspección de las dos celdas `Significado` | Los dos usos descritos |
| R23 | `grep -n "\[docs/index.md\](docs/index.md)" AGENTS.md` | Una fila de la tabla «Mapa del repositorio» |
| R24 | Inspección de `README.md` | `## Índice de referencias` justo tras `## Pilares`, con el enlace |
| R25, R26 | `grep -n "docs/index.md" README.md` | Presente en «Adoptarlo» y en el árbol |
| R27 | En `<raíz>` de `stage`: renombrar `docs/index.md` y ejecutar `node scripts/init.mjs` | `[FAIL]  Falta archivo base: docs/index.md`, código 1 |
| R28, R29, R42 | `./init.sh` en `<raíz>` y, tras la promoción, en el repositorio | `[OK]    Existe docs/index.md`, línea `[OK]` de R29 con `<n>` igual al conteo del script, código 0 |
| R30 | En una copia del índice en `<raíz>`, cambiar un destino a `noexiste.md` | `[FAIL]  docs/index.md:<línea>: enlace roto: noexiste.md`, código 1 |
| R31 | Cambiar `protocol.md` por `Protocol.md` (en Windows) | Enlace roto, código 1 |
| R32 | Destino `../../fuera.md` | `enlace fuera del repositorio`, código 1 |
| R33 | Destinos `/docs/specs.md` y `C:/x.md` | `enlace absoluto (usa una ruta relativa)`, código 1 |
| R34 | Índice sin enlaces locales (solo `https://...` y `#x`) | `[FAIL]  docs/index.md: no contiene enlaces locales` |
| R35 | Añadir `[a](https://example.com/noexiste)` y `[b](#noexiste)` | No aparecen en la salida; `<n>` no cambia |
| R36 | Añadir `[c](noexiste.md)` dentro de un bloque ```` ``` ```` y dentro de `` `...` `` | Sin `[FAIL]`; `<n>` no cambia |
| R37 | Destino `protocol.md#no-existe-esta-seccion` | Válido |
| R38 | Destino `../.claude/agents/` | Válido |
| R39 | Línea `[ref]: noexiste.md` | `enlace roto: noexiste.md` |
| R40 | Con el índice renombrado (caso R27) | Ninguna línea `docs/index.md:` |
| R41 | Con un enlace roto: `node scripts/init.mjs --summary` | `[harness] init FALLÓ`, código 1 |
| R43-R48 | Inspección de cada documento | Texto pedido presente |
| R49 | `git diff --name-only origin/main...HEAD` filtrado por `ENFORCEMENT_PATHS` | Solo `scripts/init.mjs` |
| R50 | `git diff --name-only --diff-filter=A origin/main...HEAD` | Ningún archivo de test |
| R51 | `git log --format=%B -- scripts/init.mjs` en la rama | El commit que lo cambia lleva `Agente: humano`; `draft_flow.mjs check` sale con 0 |
