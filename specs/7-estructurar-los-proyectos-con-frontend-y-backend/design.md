# Design — 7-estructurar-los-proyectos-con-frontend-y-backend

## 1. Ámbito y verificación

- **Harness** (decisión del humano, 2026-12-07). Sin tests permanentes; evidencia =
  `./init.sh` verde + checklist reproducible por `R<n>` (§12), según
  `docs/verification.md`.
- `frontend/` y `backend/` quedan **sin código**: solo se crean sus documentos, en
  TBD. El único documento con contenido completo de requisitos de instalación es
  el del harness (`docs/installation.md`).
- Los documentos bajo `<d>docs/` son archivos del harness (definición de
  «Archivos del harness» en `.claude/agents/reviewer.md`, modo merge), así que
  crearlos no convierte la feature en una feature del sistema.
- No se cambian `protected_paths`, `agent_write_paths`, `guard.mjs`,
  `harness_common.mjs` ni el `PreToolUse`: **no aplica** la prueba de guards con
  agentes reales (punto 5 de `docs/verification.md`) ni la comparación diferencial
  (punto 4). Sí se hace el humo del hook (punto 3) como control de regresión.
- Todas las decisiones (D1-D10, §13) están resueltas por el humano (2026-12-07).
  R5, R6 y R7 quedan retirados por D2 y conservan su número; las comprobaciones
  V4 y V5 de §12, también.

## 2. Estado actual (inventario)

### Ya contempla `frontend/` y `backend/`

| Archivo | Qué tiene |
|---------|-----------|
| `harness.json` | `dev_dirs: ["frontend/", "backend/"]`; `protected_paths` incluye `frontend/`, `backend/` y `docs/`, sin `src/` ni `tests/` (feature 3, v6). |
| `scripts/init.mjs` | Sección 5 lee `dev_dirs`, informa si cada entrada existe y exige `dev_dirs` ⊆ `protected_paths`. Comentario de tests y vulnerabilidades pendientes. |
| `scripts/harness_common.mjs` | `loadDevDirs`, `validateDevDirs`, `unprotectedDevDirs`, `isProtected`. |
| `docs/verification.md` | Sección «Directorios de desarrollo del sistema» con `dev_dirs`. |
| `docs/enforcement.md` | Ejemplo de `protected_paths` con `frontend/` y `backend/`. |
| `docs/architecture.md` | Principio 5 con `dev_dirs`. |
| `.claude/agents/reviewer.md` | Modo merge: `<entrada>docs/` (hoy `frontend/docs/`, `backend/docs/`) son archivos del harness. |
| `.github/workflows/harness.yml` | Comentario: tests de `frontend/` y `backend/` vía `init` cuando se implementen. |
| `README.md` | «Adoptarlo», paso 2: `frontend/`, `backend/` en `protected_paths`. |
| `CHECKPOINTS.md` | C4: tests del código de `dev_dirs`. |
| Raíz del repo | No hay `src/` ni `tests/`: no existen en el árbol de trabajo ni están trackeados en esta rama (comprobado con `ls -d src tests` y `git ls-files src tests`; los eliminó la feature 3, v5/v6). **No hay nada que borrar** y la feature no incluye ninguna task de borrado. Tampoco existen todavía `frontend/` ni `backend/`. |

### Aún asume `src/`/`tests/` de la raíz o una estructura sin proyectos

| Archivo | Qué asume | Requirement |
|---------|-----------|-------------|
| `docs/specs.md` | Ejemplo de `feature.json` y EARS con `python -m src.cli recent`; ejemplo de `tasks.md` con `src/cli.py` y `tests/test_cli.py`; «Cada test en `tests/`…» en Trazabilidad. | R12, R13 |
| `docs/conventions.md` | Fila `Tests` = `tests/<script>.test.mjs`; sección «Tests» para scripts del harness (que ya no tiene tests). | R10, R11 |
| `.claude/agents/implementer.md` | Ejemplo `ls tests` / `git status --porcelain -- tests` (paso 4.d). | R40 |
| `.claude/agents/{spec_author,implementer,reviewer}.md` | Solo leen `docs/architecture.md` y `docs/conventions.md` de la raíz. | R35, R36, R37 |
| `.claude/agents/merger.md` | Solo cita `docs/` de la raíz. | R38 |
| `.claude/agents/leader.md` | Explorers sin remisión a la base de conocimiento. | R39 |
| `AGENTS.md` | Mapa sin documentos de proyectos; «busca en `docs/`». | R30, R31 |
| `README.md` | «Estructura» sin `frontend/`/`backend/`; «Adoptarlo» solo con docs de raíz y sin decir qué pasa con `src/`/`tests/`; «corre los tests»; requisitos de instalación duplicados aquí. | R2, R22, R32, R33, R34 |
| `CHECKPOINTS.md` | C1 «los 4 docs»; C3 `requirements.txt` (proyecto Python en la raíz, herencia de notes-cli). | R43, R44 |
| `docs/architecture.md` | Principio 1 y «Componentes» sin documentos de proyectos. | R41, R42 |
| `docs/verification.md` | Sin regla de dónde viven los tests; punto 1 sin documentos de proyectos. | R9, R45 |

### Sin cambios (no mencionan `src/`, `tests/` ni la estructura)

`init.sh`, `githooks/*`, `.claude/settings.json`, `.claude/hooks/guard.mjs`,
`scripts/harness_common.mjs`, `scripts/harness_gate.mjs`,
`scripts/issue_import.mjs`, `scripts/branch_flow.mjs`,
`.claude/commands/*.md`, `CLAUDE.md`, `docs/enforcement.md`,
`.github/workflows/harness.yml`, `harness.json` (R28, R29; D7).

## 3. Estructura objetivo

```
.
├── docs/
│   ├── architecture.md, conventions.md, specs.md, verification.md, enforcement.md
│   ├── structure.md            # NUEVO: estructura de un proyecto (fuente única)
│   ├── installation.md         # NUEVO: requisitos de instalación del harness (completo)
│   └── knowledge/
│       ├── index.md            # NUEVO: índice ÚNICO de la base de conocimiento
│       └── <modulo>.md         # módulos transversales (se crean con el primero)
├── frontend/                   # entrada de dev_dirs: proyecto frontend (sin código)
│   └── docs/
│       ├── architecture.md     # TBD
│       ├── conventions.md      # TBD (sección Tests: viven dentro de frontend/; ubicación: decisión pendiente)
│       ├── configuration.md    # TBD (variables de entorno, .env, archivos de config)
│       ├── installation.md     # TBD
│       └── knowledge/
│           └── <modulo>.md     # módulos de frontend/, sin index.md (se crean con el primero)
└── backend/                    # igual que frontend/
```

En este repo, `docs/knowledge/` solo tiene `index.md` y no existe ningún
`<d>docs/knowledge/`: las carpetas de módulos aparecen con el primer módulo (git
no versiona carpetas vacías; no se añaden `.gitkeep`).

En la raíz no se usan `src/` ni `tests/` (D2): no aparecen en el árbol.

`docs/structure.md` es la fuente única de esta estructura. Va en un archivo nuevo y
no en `docs/architecture.md` porque, al adoptar el harness, `docs/architecture.md`
y `docs/conventions.md` los reescribe el proyecto destino (README, «Adoptarlo»,
paso 3), mientras que `docs/structure.md` se copia tal cual (D4).

## 4. Base de conocimiento: ¿todo en `docs/` o dividida? (R26)

La consultan **los agentes** (criterio C5 del issue: «para que los agentes la
consulten ante dudas») y también los humanos. Las reglas que hacen que los agentes
la consulten (R31, R36, R39) se mantienen.

### Alternativas

| | A. Todo en `docs/knowledge/` | B. Dividida (**decidida**) | C. Solo en `<d>docs/knowledge/` |
|---|---|---|---|
| Dónde | `docs/knowledge/frontend/<mod>.md`, `docs/knowledge/backend/<mod>.md`, `docs/knowledge/<mod>.md` | Transversal en `docs/knowledge/`; módulos de cada proyecto en `<d>docs/knowledge/` | `frontend/docs/knowledge/`, `backend/docs/knowledge/` |
| Un solo punto de entrada | Sí | Sí: `docs/knowledge/index.md`, índice único que lista los módulos de `docs/knowledge/` y de cada `<d>docs/knowledge/` (D10) | No |
| Coherente con C3 («cada uno con sus docs») y con «cada uno su propio proyecto» | No: el conocimiento del proyecto vive fuera de él | Sí: los archivos de módulo viven en su proyecto | Sí |
| Lugar para lo transversal (dominio, glosario, contrato API frontend↔backend) | Sí | Sí (`docs/knowledge/`) | No: se duplica en ambos o se pierde |
| Separar un proyecto en otro repositorio | Hay que extraer su parte de `docs/` | Se lleva su `docs/` y sus filas del índice | Se lleva su `docs/` |
| Genérico respecto a `dev_dirs` | Rutas `docs/knowledge/<nombre>/`: posible, pero mezcla nombres de proyecto en `docs/` | Sí: `<d>docs/knowledge/<modulo>.md`; el índice indica el ámbito de cada fila | Sí |
| Encaje con el harness actual | — | `reviewer.md` ya trata `<d>docs/` como documentos del harness; `protected_paths` ya cubre `docs/`, `frontend/`, `backend/` | Igual que B |
| Coste para el agente | Una carpeta | Un salto: índice único → archivo de módulo | Debe adivinar en qué proyecto buscar lo transversal |

### Criterios

1. Un agente encuentra la respuesta desde un único punto de entrada.
2. El conocimiento vive junto al código que describe (C3, «su propio proyecto»).
3. Lo transversal tiene un sitio sin duplicarse.
4. Las rutas no dependen de nombres fijos de proyecto (genérico respecto a
   `dev_dirs`).
5. No exige tocar `protected_paths` ni el guard.

### Decisión (D1)

**B — dividida** (aprobada por el humano, 2026-12-07). Es la única que cumple los
cinco criterios. `docs/knowledge/` guarda lo que afecta a más de un proyecto o al
conjunto (dominio, glosario, contratos entre `frontend/` y `backend/`).
`<d>docs/knowledge/` guarda los módulos de ese proyecto. La regla de organización
vive en `docs/structure.md` (R24, R25, R27).

### Índice: único o uno por proyecto (D10)

| | Único: `docs/knowledge/index.md` (**decidido**) | Uno por proyecto: `docs/knowledge/index.md` enlaza `<d>docs/knowledge/index.md` |
|---|---|---|
| Saltos hasta el módulo | Uno | Dos |
| Documentos obligatorios por `<d>` | Cuatro | Cinco |
| Separar un proyecto en otro repositorio | Hay que llevarse sus filas del índice | Se lleva su índice |
| Features de `frontend/` y `backend/` en paralelo que añaden módulos | Editan el mismo archivo: conflicto textual previsible al final de la tabla (lo resuelve el merger) | Cada una edita su índice |

Decisión del humano (2026-12-07): **índice único**. Las razones de la otra opción
(autonomía de cada proyecto y menos conflictos de merge) no compensan un salto más
y un documento obligatorio más por proyecto mientras los proyectos viven en el
mismo repositorio. Los archivos de módulo siguen divididos según D1.

## 5. Documentos nuevos

En todos, `<d>` y `<nombre>` se sustituyen por `frontend/`/`frontend` y
`backend/`/`backend`. Los documentos TBD contienen exactamente estas secciones, en
este orden, y nada más que la marca `TBD` (y las frases indicadas) en cada una.

### `<d>docs/architecture.md` (R14)

```markdown
# Arquitectura — <nombre>

> Proyecto `<d>` (entrada de `dev_dirs` de `harness.json`). Estructura: `docs/structure.md`.

## Stack

TBD

## Componentes

TBD

## Dependencias

TBD
```

### `<d>docs/conventions.md` (R15, R16)

```markdown
# Convenciones — <nombre>

> Convenciones del proyecto `<d>`. Las del harness están en `docs/conventions.md`.

## Estilo

TBD

## Nombres

TBD

## Tests

Los tests de `<d>` viven dentro de `<d>`, nunca en un `tests/` de la raíz.

**Decisión pendiente:** su ubicación exacta dentro de `<d>` (y lo que dependa de
ella) se decide al generar la primera feature de desarrollo de la app, y se
registra aquí.

Framework y comando: TBD

## Errores

TBD
```

### `<d>docs/configuration.md` (R17)

```markdown
# Configuración — <nombre>

> Variables de entorno, archivo `.env` y archivos de configuración del proyecto `<d>`.

## Variables de entorno

| Variable | Obligatoria | Valor por defecto | Descripción |
|----------|-------------|-------------------|-------------|
| TBD | TBD | TBD | TBD |

## Archivo .env

TBD

## Archivos de configuración

TBD
```

### `<d>docs/installation.md` (R21)

```markdown
# Requisitos de instalación — <nombre>

> Requisitos del harness: `docs/installation.md`.

## Requisitos

TBD

## Instalación

TBD

## Verificación

TBD
```

### `docs/knowledge/index.md` (R23)

Completo salvo las filas de módulos:

- Título `# Base de conocimiento — índice`.
- Propósito: antes de inventar una respuesta o de bloquearse por una duda, el
  agente (y también el humano) consulta este índice y abre los archivos de módulo
  del asunto. Es el **único** índice: lista los módulos transversales
  (`docs/knowledge/`) y los de cada proyecto (`<d>docs/knowledge/`).
  Organización y plantilla de módulo: `docs/structure.md`.
- `## Módulos`: tabla `Ámbito | Módulo | Archivo | Qué cubre`, con `Archivo` como
  ruta desde la raíz, y estas filas:

  | Ámbito | Módulo | Archivo | Qué cubre |
  |---|---|---|---|
  | transversal | TBD | TBD | TBD |
  | `frontend/` | TBD | TBD | TBD |
  | `backend/` | TBD | TBD | TBD |

  (una fila de ámbito `<d>` por entrada de `dev_dirs`; al añadir un módulo, su fila
  sustituye a la `TBD` de su ámbito o se añade debajo).

No se crea ningún `<d>docs/knowledge/index.md` (D10).

### `docs/installation.md` (R18-R20)

Completo, sin `TBD`:

- `# Requisitos de instalación — harness`.
- `## Requisitos`: tabla

  | Herramienta | Obligatoria | Para qué | Cómo comprobarlo |
  |---|---|---|---|
  | Node.js >= 20 | Sí | `init`, hooks y scripts (solo módulos `node:*`, sin `npm install`). Sin Node, el hook de Claude Code bloquea | `node --version` |
  | git | Sí | Commits, pre-commit/pre-merge-commit, `branch_flow`, CI | `git --version` |
  | `sh` POSIX | Sí | `init.sh`, `githooks/*` y el `command` del hook de `.claude/settings.json`. En Windows la aporta Git for Windows | `sh -c 'echo ok'` |
  | Claude Code | Sí, para trabajar con los agentes | Agentes de `.claude/agents/`, hook `guard.mjs`, `"agent": "leader"` | `claude --version` |
  | `gh` (GitHub CLI) | No | `/import-issue` y crear PRs | `gh auth status` |

- Una línea: sistemas soportados Windows, Linux y macOS; sin Python ni bash.
- `## Instalación`: pasos numerados de R19 (copiar según «Adoptarlo en un
  proyecto» de `README.md`; `./init.sh` o `node scripts/init.mjs`; esperar
  `Entorno listo` y código 0; `git config core.hooksPath` imprime `githooks`, que
  instala `init`).
- Una línea final: los requisitos de cada proyecto están en
  `<entrada de dev_dirs>docs/installation.md`.

El contenido sale de `README.md` («Requisitos de instalación») y de lo que ya hace
`init`; no añade requisitos nuevos salvo explicitar `sh` y Claude Code, que hoy ya
son necesarios (wrappers `sh` y `claude` en «Para empezar»).

### `docs/structure.md` (R3, R4, R8, R24, R25, R27, R52)

Completo:

1. `# Estructura de un proyecto`, con una línea: es la fuente única; `init`
   valida que existan los documentos obligatorios.
2. `## Árbol`: el árbol de §3 (genérico: `<entrada de dev_dirs>/`, con
   `frontend/` y `backend/` como valor de este repo).
3. `## Proyectos (dev_dirs)`: cada entrada de `dev_dirs` es un proyecto
   independiente con su código, su manifiesto de dependencias, sus tests, su
   configuración y su `docs/` (R3). En la raíz no se usan `src/` ni `tests/`: el
   código y los tests del sistema viven en las entradas de `dev_dirs` (R4). Es una
   regla documental: `init` no la comprueba (D2).
4. `## Tests`: viven dentro de su `<d>`. **Decisión pendiente:** su ubicación
   exacta dentro de `<d>` (y lo que dependa de ella, p. ej. cómo los encuentran
   `init` y la CI) se decide al generar la primera feature de desarrollo de la app
   y se registra en `<d>docs/conventions.md` > «Tests» (R8). Su ejecución desde
   `init` sigue pendiente (`docs/verification.md`).
5. `## Documentos obligatorios`: tabla `Ruta | Contenido | Estado en este repo`
   con los documentos de `docs/` que valida `init` (`architecture.md`,
   `conventions.md`, `specs.md`, `verification.md`, `enforcement.md`,
   `structure.md`, `installation.md`, `knowledge/index.md`) y los cuatro de cada
   `<d>` (R52). Define «documento TBD» (marca `TBD` en cada sección por definir).
6. `## Base de conocimiento`: decisión B de §4 (R27); índice único
   `docs/knowledge/index.md`, sin `index.md` en ningún `<d>docs/knowledge/` (R24);
   organización (un `<modulo>.md` kebab-case por módulo, en `docs/knowledge/` si
   es transversal o en `<d>docs/knowledge/` si es del proyecto `<d>`, y una fila
   por módulo en el índice único); plantilla de módulo con `## Propósito`,
   `## Ubicación en el código`, `## Interfaces`, `## Decisiones`,
   `## Dudas frecuentes` (R25); quién la consulta y cuándo (los agentes y los
   humanos, ante una duda, antes de inventar) y quién la escribe (el
   `implementer`: `docs/`, `frontend/` y `backend/` son rutas protegidas).

## 6. `scripts/init.mjs` (R47-R51)

- `BASE_FILES`: añadir `"docs/structure.md"`, `"docs/installation.md"` y
  `"docs/knowledge/index.md"` tras `"docs/enforcement.md"`. Mensajes y código de
  salida: los existentes de la sección 2 (R47).
- Constante nueva (módulo, no exportada):

  ```js
  // Documentos obligatorios de cada entrada de dev_dirs, relativos a la entrada (R48-R50).
  const DEV_DIR_DOCS = [
    "docs/architecture.md",
    "docs/conventions.md",
    "docs/configuration.md",
    "docs/installation.md",
  ];
  ```

- Función nueva (interna):
  - `checkDevDirDocs(r, dirs)`: por cada `dir` de `dirs` (en orden) y cada `doc` de
    `DEV_DIR_DOCS` (en orden), `ruta = dir + doc`; si
    `fs.existsSync(ruta) && fs.statSync(ruta).isFile()` → `r.ok(\`Existe ${ruta}\`)`;
    si no → `r.fail(\`Falta documento obligatorio: ${ruta}\`)`.
- `sectionSystem(r)`:
  - `status === "ok"`: tras el bucle actual y la comprobación de `protected_paths`,
    `checkDevDirDocs(r, dev.dirs)`.
  - `undefined`, `invalid`, `invalid-json`, `missing-file`: sin cambios (R51).
- `init` **no** comprueba si existen `src/` o `tests/` en la raíz (D2): no hay
  constante ni función para ello.
- Sin cambios: `--tests`, `--summary`, secciones 1, 3, 4 y 6, los imports. `init`
  sigue sin ejecutar procesos dentro de las entradas de `dev_dirs`.
- Excepciones: ninguna nueva; `existsSync`/`statSync` sobre rutas que existen no
  lanzan (mismo patrón que `sectionBaseFiles`).

## 7. Cambios en documentos y agentes

| Archivo | Cambio | R |
|---------|--------|---|
| `docs/verification.md` | «Tests del sistema»: viñeta «viven dentro de su entrada de `dev_dirs`; su ubicación exacta es una decisión pendiente (ver `docs/structure.md` > «Tests»)». «Verificación del harness», punto 1: añadir «documentos obligatorios de la raíz y de cada entrada de `dev_dirs` (`docs/structure.md`)». | R9, R45 |
| `docs/conventions.md` | Quitar la fila `Tests` de «Nombres». Sustituir la sección «Tests» por: el harness no tiene tests (`docs/verification.md`); los del sistema siguen `<d>docs/conventions.md` > «Tests». | R10, R11 |
| `docs/specs.md` | Ejemplos con `backend/`: `acceptance` «`GET /notes/recent` devuelve las 5 notas más recientes por defecto»; EARS R1 «CUANDO el cliente pide `GET /notes/recent` sin parámetros, el sistema DEBE responder con hasta 5 notas ordenadas por `created_at` descendente.» y R2 «SI el parámetro `limit` recibe un valor <= 0 ENTONCES el sistema DEBE responder con estado 400 y un mensaje de error.»; tasks T1-T4 con `backend/src/notes.mjs` y `backend/tests/notes.test.mjs`, con la aclaración «(rutas de ejemplo: ver `docs/structure.md` > «Tests»)». Trazabilidad: «Cada test del sistema (dentro de una entrada de `dev_dirs`)…». | R12, R13 |
| `docs/architecture.md` | Fila «Estructura de proyectos» en «Componentes»; principio 1 con `<entrada de dev_dirs>docs/`. | R41, R42 |
| `AGENTS.md` | Filas del mapa para `docs/structure.md`, `docs/installation.md`, `docs/knowledge/index.md` (índice único de la base de conocimiento) y `<entrada de dev_dirs>docs/` (cuatro documentos obligatorios y módulos en `knowledge/`). §3: regla de consulta (docs, docs del proyecto, base de conocimiento empezando por `docs/knowledge/index.md`) antes de inventar. | R30, R31 |
| `README.md` | «Requisitos de instalación» → enlaces a `docs/installation.md` y `frontend/docs/installation.md`, `backend/docs/installation.md`. «Para empezar»: comentario de `./init.sh`. «Adoptarlo»: paso 1 añade `docs/structure.md`, `docs/installation.md`, `docs/knowledge/index.md`; paso 3 pasa a «Crea por cada entrada de `dev_dirs` sus documentos obligatorios (`docs/structure.md`) partiendo de los de `frontend/docs/`, ajusta las filas por proyecto de `docs/knowledge/index.md` y escribe `docs/architecture.md` y `docs/conventions.md` transversales»; y una indicación: `src/` y `tests/` de la raíz no se usan; si el proyecto los tiene, su contenido pasa a la entrada de `dev_dirs` que corresponda y se eliminan. «Estructura»: `frontend/`, `backend/` y los docs nuevos. | R2, R22, R32, R33, R34 |
| `CHECKPOINTS.md` | C1: «Existen los documentos obligatorios de `docs/structure.md`». C3: casilla de manifiesto en la raíz (D6). | R43, R44 |
| `.claude/agents/spec_author.md` | Paso 1: «y, por cada entrada de `dev_dirs` que toque la feature, `<d>docs/architecture.md`, `<d>docs/conventions.md` y `<d>docs/configuration.md`». Regla: ante una duda, consultar `docs/knowledge/index.md` (índice único) y los archivos de módulo que liste para ese asunto antes de inventar o de bloquearse. | R35, R36 |
| `.claude/agents/implementer.md` | Mismo paso 1 y regla. Paso 4.d: `ls <ruta>` / `git status --porcelain -- <ruta>`. | R35, R36, R40 |
| `.claude/agents/reviewer.md` | Mismo paso 1 y regla. Paso 5: archivos bajo `<d>` contra `<d>docs/architecture.md` y `<d>docs/conventions.md`. | R35, R36, R37 |
| `.claude/agents/merger.md` | Paso 3 y regla «Cada decisión cita un documento»: añadir `<entrada de dev_dirs>docs/`. | R38 |
| `.claude/agents/leader.md` | «Regla anti-teléfono-descompuesto»: a los explorers se les pide consultar primero `docs/knowledge/index.md`. | R39 |

## 8. Archivos

### Crear (rutas protegidas, implementer)

`docs/structure.md`, `docs/installation.md`, `docs/knowledge/index.md`,
`frontend/docs/{architecture,conventions,configuration,installation}.md` y los
mismos cuatro bajo `backend/docs/`. Ningún `<d>docs/knowledge/index.md` (D10).

### Modificar (rutas protegidas, implementer)

`scripts/init.mjs`, `docs/verification.md`, `docs/conventions.md`,
`docs/specs.md`, `docs/architecture.md`, `AGENTS.md`, `README.md`,
`CHECKPOINTS.md`, `.claude/agents/{spec_author,implementer,reviewer,merger,leader}.md`.

### Borrar

Nada. `src/` y `tests/` no existen en la raíz de esta rama ni están trackeados
(§2), así que no hay borrado que hacer (D2).

### Sin cambios

Ver §2, «Sin cambios».

### Plan de commits del leader

1. Spec aprobado: `specs/7-…/` (requirements, design, tasks, feature.json,
   history.md).
2. Feature `done`: todos los archivos de §8 + `specs/7-…/`, con `Closes #7`. Push y
   PR solo con confirmación del humano.

## 9. Fuera de alcance

- **Validar con `init` que no existan `src/` ni `tests/` en la raíz**: descartado
  por el humano (D2). Solo se documenta que no se usan (R2, R4).
- **Fijar dónde van los tests dentro de cada `<d>`**: decisión pendiente (D3). Se
  toma al generar la primera feature de desarrollo de la app y se registra en
  `<d>docs/conventions.md` > «Tests». No la toma esta feature ni `init-checks`.
- **Ejecutar los tests y la verificación de vulnerabilidades** de cada `<d>` desde
  `init`/CI: feature `init-checks` (según el issue #7, bloqueada por esta). Esta
  feature solo fija que los tests viven dentro de `<d>`; cómo los encuentra `init`
  depende de la ubicación (D3). Ver duda abierta en `process_spec_author.md`.
- **`.gitignore` con `.env`** (y limpieza de restos de Python: `__pycache__/`,
  `*.py[cod]`, `.notes*.json`, `.venv/`). `.gitignore` no está en
  `protected_paths` ni en la lista de escritura de ningún agente: el guard lo
  bloquea a todos. Requiere decisión del humano (issue aparte o acción humana).
- Restos de Python en `CHECKPOINTS.md` C3 (`print()`) y C5 (`__pycache__`), y el
  texto «el bloque de tests pasa al 100%» de `AGENTS.md` §3: no asumen `src/` ni
  `tests/`; issue aparte.
- Contenido real de los documentos TBD y de la base de conocimiento.
- Validar el contenido de los documentos (p. ej. que no queden `TBD`): `init` solo
  comprueba existencia.

## 10. Alternativas descartadas

1. **Estructura en `docs/architecture.md`** en lugar de `docs/structure.md`: el
   proyecto destino reescribe ese archivo al adoptar el harness y la regla se
   perdería.
2. **Lista de documentos obligatorios configurable en `harness.json`** (p. ej.
   `required_docs`): obliga a tocar `harness.json`, a validar otra clave y abre la
   puerta a vaciar la lista; el issue pide una estructura estándar. Constante en
   `init.mjs` + `docs/structure.md`.
3. **Crear `<d>tests/` con `.gitkeep`**: fija la ubicación de los tests, que es una
   decisión pendiente (D3), y una convención de lenguaje (muchos frontends colocan
   `*.test.*` junto al componente; Java usa `src/test/`), contra el principio
   «Genérico».
4. **Nombre `requirements.md`** para los requisitos de instalación: choca con
   `specs/<name>/requirements.md`. Se usa `installation.md`.
5. **`README.md` como índice de la base de conocimiento**: un agente puede
   confundirlo con el `README.md` raíz; `index.md` es explícito.
6. **Base de conocimiento A o C** (§4).
7. **`init` falla (`[FAIL]`) si existen `src/` o `tests/` en la raíz** (propuesta
   inicial de D2): descartada por el humano. No se usan y no hace falta
   validarlos; en este repo no existen. Se queda en regla documental (R2, R4).
8. **Un `index.md` por proyecto en `<d>docs/knowledge/`** enlazado desde
   `docs/knowledge/index.md` (propuesta inicial): descartada por el humano en
   favor del índice único (D10, §4).

## 11. Riesgos y limitaciones

- Un proyecto destino con `dev_dirs` distinto (p. ej. `["web/", "api/"]`) debe
  crear sus cuatro documentos por entrada antes de que `init` pase y ajustar las
  filas por proyecto de `docs/knowledge/index.md`: está documentado en
  `README.md` > «Adoptarlo» y `docs/structure.md`. `init` no comprueba esas filas.
- Índice único: dos ramas que añaden módulos a la vez (p. ej. una de `frontend/` y
  otra de `backend/`) editan el mismo `docs/knowledge/index.md` y pueden chocar al
  final de la tabla; es un conflicto textual sencillo que resuelve el merger.
- `src/` y `tests/` en la raíz no se validan (D2): si alguien los crea, `init` no
  lo detecta; solo lo impiden la documentación y la revisión.
- Merge con otras features que toquen `scripts/init.mjs` (`init-checks`) o los
  agentes: conflictos textuales previsibles en la sección 5 y en el paso 1.

## 12. Verificación reproducible

`<raíz-tmp>`: copia del árbol de trabajo **sin** la carpeta `.git` (p. ej. con
`fs.cpSync` y un filtro por nombre exacto `.git`, que conserve `.github` y
`.gitignore`), en el scratchpad. En ella se ejecuta `node scripts/init.mjs` con
`cwd = <raíz-tmp>`. Los scripts auxiliares viven en el scratchpad y no se
versionan; la raíz temporal se borra al terminar. V4 y V5 están retiradas (D2) y
conservan su número.

| V | Comprobación | Esperado | R |
|---|--------------|----------|---|
| V0 | `<raíz-tmp>` sin cambios: `node scripts/init.mjs` | Código 0 (control de que la copia sirve; git puede dar `[WARN]`) | — |
| V1 | `git ls-files frontend backend` | Exactamente los 8 documentos obligatorios | R1 |
| V2 | Inspección de `README.md` > «Adoptarlo en un proyecto» | Indicación de R2 sobre `src/` y `tests/` | R2 |
| V3 | Inspección de `docs/structure.md` | Secciones de §5 con R3, R4, R8 (marca `Decisión pendiente` y el momento: primera feature de desarrollo de la app), R24, R25, R27 | R3, R4, R8, R24, R25, R27 |
| V4 | Retirada (D2) | — | — |
| V5 | Retirada (D2) | — | — |
| V6 | `<raíz-tmp>` con `dev_dirs: "x"` → `init` | `[FAIL]  harness.json: dev_dirs inválido…`; sin `Falta documento obligatorio` | R51 |
| V7 | `<raíz-tmp>` sin la clave `dev_dirs` → `init` | `[WARN]` de `dev_dirs`; sin `Falta documento obligatorio` | R51 |
| V8 | Inspección de `docs/verification.md`, `docs/conventions.md`, `docs/specs.md` | Textos de §7 | R9-R13, R45 |
| V9 | Script de scratchpad: por cada `<d>` y documento TBD, título exacto, secciones `##` en orden y `TBD` en el cuerpo de cada una; tabla de columnas de R17; frase de R16 con la marca `Decisión pendiente` y el momento; remisión de R21 | Todo correcto para los 8 | R14-R17, R21 |
| V10 | Inspección de `docs/installation.md` + `grep -c TBD docs/installation.md` | Tabla y pasos de R18/R19; `0` | R18, R19, R20 |
| V11 | Inspección de `README.md` (secciones «Requisitos de instalación», «Para empezar», «Adoptarlo», «Estructura») | R22, R32, R33, R34 | R22, R32-R34 |
| V12 | Inspección de `docs/knowledge/index.md`; `git ls-files -- '*docs/knowledge/index.md'` | Contenido de R23 (tabla `## Módulos` con filas `transversal`, `frontend/`, `backend/`); `git ls-files` imprime solo `docs/knowledge/index.md` | R23, R24 |
| V13 | Inspección de este `design.md` §4 | Alternativas, criterios y decisión | R26 |
| V14 | `node -e` que importa `scripts/harness_common.mjs` y evalúa `isProtected` sobre los 11 documentos con `loadProtectedPaths('.')` | `true` para los 11 | R28 |
| V15 | `git diff --name-only origin/main...HEAD` + `git status --porcelain` | Ninguno de los archivos de R29 | R29 |
| V16 | Inspección de `AGENTS.md` | Filas de R30 y regla de R31 | R30, R31 |
| V17 | Inspección (o `grep -n`) de los cinco agentes | Textos de R35-R40 | R35-R40 |
| V18 | Inspección de `docs/architecture.md` y `CHECKPOINTS.md` | R41-R44 | R41-R44 |
| V19 | `git grep -nE "(^|[^A-Za-z0-9_./-])(src|tests)/" -- . ':!specs' ':!progress'` y `` git grep -nE '`(src|tests)`|-- (src|tests)\b' -- . ':!specs' ':!progress' ``; inspección de cada coincidencia | Cada una es la regla de R2/R4 (no se usan), un ejemplo bajo `backend/` o una ruta interna de un proyecto | R46 |
| V20 | `<raíz-tmp>` sin `docs/installation.md` → `init`; ídem `docs/structure.md`, `docs/knowledge/index.md` | `[FAIL]  Falta archivo base: <ruta>`; código 1 | R47 |
| V21 | `<raíz-tmp>` sin `frontend/docs/configuration.md` → `init` | `[FAIL]  Falta documento obligatorio: frontend/docs/configuration.md`; código 1 | R48 |
| V22 | `<raíz-tmp>` sin el directorio `backend/` → `init` | 4 líneas `Falta documento obligatorio: backend/docs/…`; código 1 | R48 |
| V23 | `init` en el repo | `[OK]    Existe <ruta>` para los 8 documentos de `<d>` | R49 |
| V24 | `<raíz-tmp>` con `dev_dirs: ["web/"]` y `protected_paths` con `web/` | 4 `Falta documento obligatorio: web/docs/…`; ninguna línea con `frontend/docs/` en la sección 5 | R50 |
| V25 | Comparar la tabla de `docs/structure.md` con `BASE_FILES` (`docs/*`) y `DEV_DIR_DOCS` | Coinciden | R52 |
| V26 | `git ls-files '*.test.*' '*_test.*' '**/test_*'` | Sin salida | R53 |
| V27 | Humo del hook (`docs/verification.md`, punto 3): `command` real de `PreToolUse` con `sh -c`, `CLAUDE_PROJECT_DIR` y payload por stdin para `Edit`, `Write`, `Bash` y `PowerShell`; un caso que bloquea (agente `leader` escribe `frontend/docs/x.md`) y uno que permite (`leader` escribe `specs/7-…/history.md`) | 2 / 0 respectivamente | R29 (regresión) |
| V28 | `./init.sh` en el repo | Código 0, `Entorno listo` | R54 |
| V29 | `process_implementer.md` tiene una fila por `R<n>` no retirado (V0-V28, salvo V4 y V5) | R1-R4 y R8-R56 cubiertos | R55 |
| V30 | `process_reviewer.md` repite V0-V28 (salvo V4 y V5) de forma independiente | R1-R4 y R8-R56 cubiertos | R56 |

## 13. Decisiones del humano (resueltas, 2026-12-07)

| Id | Pregunta | Decisión | Afecta |
|----|----------|----------|--------|
| D1 | ¿Dónde va la base de conocimiento? | B: archivos de módulo transversales en `docs/knowledge/` y los de cada proyecto en `<d>docs/knowledge/` (§4). Aprobada | R23-R27 |
| D2 | ¿`init` falla si hay `src/` o `tests/` en la raíz? | **No.** No se usan y no se validan: solo se documenta que no se usan. En esta rama no existen ni están trackeados, así que no hay nada que borrar. R5-R7 retirados | R2, R4, (R5-R7) |
| D3 | ¿Dónde exactamente van los tests dentro de `<d>`? | **Decisión pendiente**: la ubicación (y lo que dependa de ella) se decide al generar la primera feature de desarrollo de la app y se registra en `<d>docs/conventions.md` > «Tests». `docs/structure.md` y cada `<d>docs/conventions.md` lo marcan como `Decisión pendiente` | R8, R16 |
| D4 | Nombres: `docs/structure.md`, `installation.md`, `knowledge/index.md` | Esos. Aprobada | R3, R18, R23 |
| D5 | ¿`README.md` mantiene la lista de requisitos? | No: enlaza `docs/installation.md` (fuente única). Aprobada | R22 |
| D6 | ¿Se cambia CHECKPOINTS C3 (`requirements.txt`)? | Sí: «sin manifiesto de dependencias en la raíz». Aprobada | R44 |
| D7 | ¿Se modifica `harness.json`? | No: `dev_dirs` y `protected_paths` ya reflejan la estructura y cubren los documentos nuevos. Aprobada | R28, R29 |
| D8 | ¿Los documentos de `<d>` se exigen aunque `<d>` no exista? | Sí. Aprobada | R48 |
| D9 | ¿`docs/knowledge/index.md` y `docs/structure.md` llevan contenido real? | Sí, solo lo estructural (organización, plantilla, filas por ámbito); los módulos quedan `TBD`. Aprobada | R23, R25 |
| D10 | ¿Índice de la base de conocimiento único o uno por proyecto? | **Único**: `docs/knowledge/index.md` lista todos los módulos; ningún `<d>docs/knowledge/` tiene `index.md` (§4). Los agentes siguen obligados a consultarla (R31, R36, R39) | R23, R24, R25, R30, R33, R36 |
