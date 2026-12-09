# Design — 26-definir-como-se-verifica-el-harness

> Feature del **harness**: solo cambia documentos y definiciones de agentes. No hay
> código, firmas nuevas ni excepciones nuevas. Los textos de §4 son los que copia el
> `implementer`; puede ajustar el ajuste de línea, no el contenido.

## 1. Estado de partida: inventario de la búsqueda de «test»

Búsqueda de §5.1 sobre el commit `b38924c` (rama recién creada desde `origin/main`
70ed81a); repetida sobre `e991f8c` con la misma salida (los documentos y agentes no
cambiaron). Las líneas son de ese commit. Categorías de §5.2. Además de «test», se
buscó «prueba» en el mismo conjunto: la única exigencia es «pruebas verdes» de X1.

### 1.1 Exigencias de tests sin distinguir ámbito (`X`): se corrigen

| # | Archivo:línea | Texto actual (resumen) | Se corrige con | R |
|---|---------------|------------------------|----------------|---|
| X1 | `AGENTS.md:65-66` | «No declares una tarea `done` sin pruebas verdes. […] el bloque de tests pasa al 100%» | §4.5 | R16 |
| X2 | `AGENTS.md:98` | Paso 7: «El reviewer verifica trazabilidad `R<n>` ↔ test» | §4.5 | R15 |
| X3 | `README.md:74` | `process_implementer.md`: «Cambios + mapa `R<n> → test`» | §4.6 | R17 |
| X4 | `CLAUDE.md:32-33` | `implementer` «escribe código y tests de **una** feature» | §4.8 (draft) | R24 |
| X5 | `docs/specs.md:13` | Regla fija «Tests verdes para cerrar» | §4.1 | R13 |
| X6 | `docs/specs.md:258` | «Cada requirement DEBE ser verificable por al menos un test concreto» | §4.1 | R12 |
| X7 | `docs/specs.md:308` | «Cada `R<n>` debe tener al menos un test concreto» | §4.1 | R9-R11, R14 |
| X8 | `.claude/agents/implementer.md:3` | `description`: «Escribe código, escribe tests y se autoverifica» | §4.9 (draft) | R21 |
| X9 | `.claude/agents/implementer.md:61` | «archivos tocados + mapa `R<n> → test` + output de los tests» | §4.9 (draft) | R19 |
| X10 | `.claude/agents/implementer.md:276-277` | «Toda escritura de código va acompañada de su test» | §4.9 (draft) | R20 |
| X11 | `.claude/agents/reviewer.md:146-149` | Plantilla «Trazabilidad requirements ↔ tests», solo con tests | §4.10 (draft) | R8 |
| X12 | `.claude/agents/reviewer.md:172` | Ejemplo «Añadir test para R3.» | §4.10 (draft) | R37 |
| X13 | `.claude/agents/spec_author.md:115-116` | «Cada `R<n>` que escribes DEBE ser verificable por un test concreto» | §4.11 (draft) | R22 |
| X14 | `docs/specs.md:304-319` (sección) | Trazabilidad: solo el formato de tests | §4.1 | R11 |

### 1.2 Líneas que ya cumplen (no se tocan, salvo las que amplía §4)

| Archivo | Líneas | Categoría | Motivo |
|---------|--------|-----------|--------|
| `docs/verification.md` | 10, 13, 282-283 | `H` | «El desarrollo del harness no lleva tests»; «Sin tests permanentes» |
| `docs/verification.md` | 22-23, 29-113, 233-273, 288, 382-389 | `S` | Tests, cobertura y auditoría de las entradas de `dev_dirs`; anti-patrones de tests del sistema |
| `docs/verification.md` | 355 | `N` | «No se versiona como test» (prueba con agentes reales) |
| `docs/architecture.md` | 19 | `N` | Describe lo que ejecuta `init` |
| `docs/architecture.md` | 34-38 | `H` | Principio 5: «El harness se verifica, el sistema se testea» |
| `docs/conventions.md` | 43-47 | `H` | «El harness no tiene tests» (se amplía con §4.4, R18) |
| `docs/specs.md` | 292-298, 306 | `S` | Ejemplo de `tasks.md` con tests de `backend/`; tests del sistema ↔ `R<n>` |
| `docs/index.md` | 25, 136-138 | `S` | `tbd`, `coverage`, `dev_commands` |
| `docs/index.md` | 156-157 | `H` | `trazabilidad` y `verificación del harness` por ámbito |
| `docs/structure.md` | 39-52, 76 | `S` | Ubicación de los tests del sistema |
| `docs/enforcement.md` | 126, 139 | `N` | Comando `test` y cmdlet `Test-Path` en las listas de comandos inertes |
| `CHECKPOINTS.md` | 20, 45, 64 | `S`/`H` | Ya por ámbito (C2, C4, C6) |
| `README.md` | 36, 60 | `N` | Qué ejecuta `./init.sh`; `tests/` de la raíz no se usa |
| `.claude/agents/implementer.md` | 41 | `N` | Condicional: «Si la task incluye un test, escríbelo» |
| `.claude/agents/implementer.md` | 182-202 | `S` | Cobertura del 100% de `<d>` |
| `.claude/agents/implementer.md` | 59 | `H` | «o, en el harness, por su comprobación reproducible» (se reescribe con X9) |
| `.claude/agents/leader.md` | 178 | `H` | Regla de evidencia por ámbito al lanzar al `reviewer` |
| `.claude/agents/reviewer.md` | 26, 52, 305 | `S`/`H` | Ya por ámbito |
| `.claude/agents/reviewer.md` | 46, 112-132, 165-169 | `S` | Tests de cobertura y forma de la cobertura de `<d>` |
| `.claude/agents/reviewer.md` | 303 | `N` | «Nunca apruebes con tests rojos»: prohíbe, no exige que existan |
| `.claude/agents/spec_author.md` | 3, 19 | `N` | Prohíbe al `spec_author` escribir tests |
| `.claude/agents/spec_author.md` | 76 | `S` | `R<n>` de remediación (código del sistema) |
| `frontend/docs/conventions.md`, `backend/docs/conventions.md` | 13-29 | `S` | Tests de cada proyecto |

`.claude/agents/merger.md`, `.claude/commands/*.md`, `docs/protocol.md`,
`docs/installation.md` y `docs/knowledge/index.md` no tienen coincidencias.

### 1.3 Otras constataciones

- **«pruebas verdes»** (`AGENTS.md:65`) no aparece en la búsqueda de «test» pero es la
  misma exigencia que X1: la corrige R16.
- **Features cerradas con criterios «Hay tests…»:** 4, 5, 6, 9, 10, 11,
  `202612051440-harness-guard`, `202612051515-github-issue-import` y
  `202612052042-fix-issue-import-acceptance` tienen en su `feature.json` criterios de
  ese tipo. Son estado de otras features (regla «Toca solo la carpeta de tu
  feature»): **fuera de alcance** (Q3). R14 y R23 evitan que se repita en features
  nuevas.
- **PowerShell en la documentación general:** `AGENTS.md`, `README.md`,
  `docs/architecture.md`, `docs/conventions.md` y `docs/installation.md` no lo
  mencionan. La decisión solo consta en `specs/3-…/design.md` (D2, D4, alternativa 3
  de v8) y, de forma indirecta, en `docs/enforcement.md` («En Windows, Claude Code
  ejecuta los hooks con Git Bash»; «El humano ejecuta la línea en su terminal de Git
  Bash») y en `docs/installation.md` (`sh` POSIX obligatorio, aportado por Git for
  Windows).
- **Qué viaja a un proyecto que adopta el harness** (`README.md`, «Adoptarlo en un
  proyecto»): se copian `docs/specs.md`, `docs/verification.md`,
  `docs/installation.md`, `docs/index.md`, `.claude/`, `CLAUDE.md`, `AGENTS.md` y
  `CHECKPOINTS.md`, entre otros; **no** se copian `docs/architecture.md` ni
  `docs/conventions.md` (el proyecto escribe los suyos) ni `specs/`. Por eso la
  decisión de tests automáticos vive en `docs/verification.md` (viaja) y la de
  PowerShell en `docs/architecture.md` (la del repositorio del harness, como pide
  C5). Llevar también una línea a `docs/installation.md` queda como pregunta (Q4).

## 2. Archivos

| Archivo | Cambio | Quién / cómo | R |
|---------|--------|--------------|---|
| `docs/specs.md` | Regla fija de cierre; regla EARS de verificabilidad; «Trazabilidad (regla dura)» reescrita | `implementer` en su sitio | R9-R14 |
| `docs/verification.md` | «Dos ámbitos» (remisión); «Verificación del harness» (pruebas manuales, formato); subsección nueva «Tests automáticos del harness» | `implementer` en su sitio | R1-R3, R5, R6 |
| `docs/architecture.md` | Sección nueva `## Decisiones` (PowerShell y tests automáticos) | `implementer` en su sitio | R4, R26-R28 |
| `docs/conventions.md` | «Scripts» (sin `.ps1`) y «Tests» | `implementer` en su sitio | R18, R29 |
| `docs/index.md` | Entradas `ámbito` y `comprobación reproducible` | `implementer` en su sitio | R32 |
| `AGENTS.md` | Regla dura de cierre y paso 7 del flujo | `implementer` en su sitio | R15, R16 |
| `README.md` | Fila de `process_implementer.md` | `implementer` en su sitio | R17 |
| `CLAUDE.md` | Línea del `implementer` | **Draft**: `specs/26-…/draft/CLAUDE.md.draft`; promueve el humano | R24, R33, R38 |
| `.claude/agents/implementer.md` | `description`, paso 6, regla de tests | **Draft**: `specs/26-…/draft/_claude/agents/implementer.md.draft` | R19-R21, R25, R33, R38 |
| `.claude/agents/reviewer.md` | Paso 3 y plantilla del veredicto | **Draft**: `specs/26-…/draft/_claude/agents/reviewer.md.draft` | R7, R8, R25, R33, R37, R38 |
| `.claude/agents/spec_author.md` | Regla de verificabilidad | **Draft**: `specs/26-…/draft/_claude/agents/spec_author.md.draft` | R22, R23, R25, R33, R38 |
| `specs/26-…/draft/` | Los cuatro `.draft` (temporal; se borra al cerrar) | `implementer` con `draft_flow.mjs add` + `Edit` | R33, R39 |
| `specs/26-…/{tasks,process_implementer,history,feature}…` | Lo habitual | `implementer` | R31, R34 |

Los cuatro archivos del draft están en `ENFORCEMENT_PATHS`
(`scripts/harness_common.mjs`: `.claude/` y `CLAUDE.md`): ningún agente los edita en
su sitio y el guard lo bloquea (`docs/enforcement.md`, «Draft de enforcement»). Los
demás (`docs/`, `AGENTS.md`, `README.md`) son rutas protegidas sin enforcement: los
edita el `implementer` en su sitio.

No cambian: `.claude/agents/leader.md` (ya aplica la regla, l.34-37 y l.175-179),
`.claude/agents/merger.md`, `.claude/commands/`, `.claude/settings.json`,
`.claude/hooks/`, `scripts/`, `githooks/`, `.github/`, `harness.json`, `init.sh`,
`CHECKPOINTS.md` (ya por ámbito), `docs/enforcement.md`, `docs/protocol.md`,
`docs/structure.md`, `docs/installation.md`, `frontend/`, `backend/` y las carpetas de
otras features.

**Firmas y excepciones:** ninguna (sin código).

## 3. Decisión sobre tests automáticos del harness (Q1: la toma el humano)

### 3.1 Opciones

| Opción | Qué es | A favor | En contra |
|--------|--------|---------|-----------|
| **A (propuesta)** | Sin tests automáticos para `scripts/*.mjs` ni los hooks; se mantiene la verificación manual reproducible (checklist por `R<n>`, humo del hook con casos obligatorios, comparación diferencial con caso de control, prueba con agentes reales) | Confirma la decisión del issue #3 (v5), que el humano ya tomó; los fallos reales del guard los encontró el uso real y la comparación diferencial, no los 191 tests de entonces (`specs/3-…/design.md`, «Riesgos (pérdida de la red de seguridad)»); no hay que decidir dónde viven los tests del harness (la raíz no usa `tests/`, `docs/structure.md`) ni cómo los ejecutan `init` y la CI; nada nuevo viaja a los proyectos que adoptan el harness | Sin red de regresión automática: un cambio del guard puede reintroducir un caso ya corregido y solo lo detecta el corpus del reviewer en esa revisión |
| B | Suite mínima versionada con `node:test` (módulo `node:*`, sin dependencias) de los casos críticos de `guard.mjs`, `protocol.mjs`, `harness_gate.mjs` y `harness_common.mjs`, ejecutada por `init` y la CI; la implementa **otra feature** (issue nuevo) | Red de regresión para el componente de seguridad; la CI vuelve a comprobar comportamiento | Deshace la decisión del issue #3; exige decidir ubicación, ejecución desde `init`/CI y si se exporta a los proyectos; dos suites con reglas distintas; la feature que los cree tendrá que revisar los textos de esta (R5, R7, R10, R12, `docs/conventions.md`), que hoy dicen que el harness no exige tests |
| C | Corpus de casos versionado como datos + script de humo automático en `init` | Fija casos sin «tests» formales | Es una suite de tests con otro nombre (V2 de la feature 3, ya descartada) y hereda los contras de B |

**Por qué A:** es la decisión vigente del humano, y desde entonces la verificación
manual se ha reforzado (casos obligatorios del guard en el humo, feature 24; prueba
con agentes reales, feature 3 v6). B tiene sentido si el humano valora más la red de
regresión que el coste de mantenerla; en ese caso esta feature solo registra la
decisión y los tests llegan con un issue propio.

**Robustez del spec:** con A o con B esta feature no crea tests y el texto de R5
(«mientras el harness no tenga tests automáticos») es cierto en ambos casos. Solo
cambian el texto de §3.2 y la frase de §4.3 que se copian. Con C, o con otra opción,
el humano pide cambios al spec.

**Registro:** el leader registra la respuesta del humano como intervención
`decisión` en la Sesión actual de `history.md` al aprobar el spec (formato de
`docs/protocol.md`, «Intervenciones del humano»). El `implementer` toma de ahí la
opción y la fecha (R3); si no está, termina `blocked` (T1).

### 3.2 Texto de la subsección (R1, R2)

Va al final de «Verificación del harness» de `docs/verification.md`, después del
párrafo «Scripts de acción humana» y antes de «Anti-patrones (no hacer)».
`<AAAA-MM-DD>` es la fecha de la intervención `decisión`.

**Si el humano elige A:**

~~~markdown
### Tests automáticos del harness

**Decisión** (<AAAA-MM-DD>, del humano, en la feature
`26-definir-como-se-verifica-el-harness`): los scripts del harness
(`scripts/*.mjs`) y sus hooks (`.claude/hooks/guard.mjs` y
`.claude/hooks/protocol.mjs`) **no llevan tests automáticos**. Se verifican con las
pruebas manuales reproducibles de esta sección.

**Motivos:**

1. Confirma la decisión del issue #3 (en el repositorio del harness:
   `specs/3-migrar-los-scripts-del-harness-de-python-a-node-js/design.md`,
   «Ampliación v5 — sin tests del harness»): la suite de tests del harness no
   detectó los fallos reales del guard; los encontraron el uso real del hook y la
   comparación diferencial con caso de control, que esta sección mantiene (puntos 3
   a 5).
2. El harness se copia a cada proyecto: una suite versionada viajaría con él y
   necesitaría una ubicación (la raíz no usa `tests/`, `docs/structure.md`) y un
   sitio en `init` y en la CI, que hoy solo ejecutan los tests del sistema.
3. Evita mantener dos suites (la del harness y la del sistema) con reglas distintas
   de ubicación y de cobertura.

**Riesgo aceptado:** sin red de regresión automática, un cambio del guard puede
reintroducir un caso ya corregido. Lo mitigan los casos obligatorios del humo, la
comparación diferencial y la prueba con agentes reales.

**Alternativas descartadas:**

- Suite mínima versionada con `node:test` de los casos críticos de `guard.mjs`,
  `protocol.mjs`, `harness_gate.mjs` y `harness_common.mjs`, ejecutada por `init` y
  la CI: descartada por los motivos 2 y 3.
- Corpus de casos versionado como datos más un script de humo automático en `init`:
  es una suite de tests con otro nombre y hereda los mismos inconvenientes.

Se reconsidera con un issue nuevo y una decisión del humano.
~~~

**Si el humano elige B:**

~~~markdown
### Tests automáticos del harness

**Decisión** (<AAAA-MM-DD>, del humano, en la feature
`26-definir-como-se-verifica-el-harness`): los scripts del harness
(`scripts/*.mjs`) y sus hooks (`.claude/hooks/guard.mjs` y
`.claude/hooks/protocol.mjs`) **llevarán tests automáticos** con `node:test`. Los
implementa una feature posterior (issue propio), que decide su ubicación y cómo los
ejecutan `init` y la CI. Hasta que existan, se verifican con las pruebas manuales
reproducibles de esta sección.

**Motivos:**

1. El guard es la pieza de seguridad del harness: una red de regresión automática
   fija los casos ya corregidos, que hoy solo protege el corpus del reviewer en cada
   revisión.
2. `node:test` es un módulo `node:*`: no añade dependencias (`docs/architecture.md`,
   principio 2).
3. La CI vuelve a comprobar comportamiento, no solo estructura.

**Alternativas descartadas:**

- Seguir sin tests automáticos (decisión del issue #3; en el repositorio del
  harness, `specs/3-migrar-los-scripts-del-harness-de-python-a-node-js/design.md`,
  «Ampliación v5 — sin tests del harness»): descartada por el motivo 1.
- Corpus de casos versionado como datos más un script de humo automático: es una
  suite de tests sin las garantías de `node:test`.
~~~

## 4. Textos nuevos por archivo

### 4.1 `docs/specs.md` (R9-R14)

**Regla fija (R13)**, fila de la tabla de «Reglas fijas del harness»: cambia solo la
primera celda.

```markdown
| `./init.sh` verde para cerrar        | Ninguna feature pasa a `done` sin `./init.sh` verde.                  |
```

**Regla EARS (R12)**, en «requirements.md — EARS estricto», sustituye la viñeta
«Cada requirement DEBE ser verificable por al menos un test concreto.»:

```markdown
- Cada requirement DEBE ser verificable: por al menos un test concreto si es del
  sistema, o por al menos una comprobación reproducible si es del harness (ver
  «Trazabilidad (regla dura)»).
```

**«Trazabilidad (regla dura)» (R9-R11, R14)** sustituye todo el cuerpo de la sección
(el título se conserva: lo enlaza `docs/index.md`):

~~~markdown
## Trazabilidad (regla dura)

Cada `R<n>` tiene evidencia según su **ámbito** (`docs/verification.md`, «Dos
ámbitos»):

| Ámbito del `R<n>` | Cuándo | Evidencia |
|-------------------|--------|-----------|
| Sistema | Exige un comportamiento del código de una entrada de `dev_dirs` (fuera de su `docs/`). | Al menos un test concreto |
| Sistema (remediación) | Sale de un criterio de remediación (`docs/protocol.md`, «Remediación de vulnerabilidades»), aunque la feature sea del harness. | Las líneas de `./init.sh` (auditoría y, como regresión, tests y cobertura) y la sección «Remediación» de `process_implementer.md`; sin tests nuevos salvo los de cobertura |
| Harness | Cualquier otro: documentos (incluidos los `<entrada de dev_dirs>docs/`), agentes, hooks, `scripts/`, `githooks/`, CI y configuración del harness. | Al menos una comprobación reproducible |

Una **comprobación reproducible** es un comando que se puede volver a ejecutar desde
la raíz, o una inspección que nombra archivo y sección, con el resultado esperado y
el obtenido. Es una prueba manual: no se versiona como test (`docs/verification.md`,
«Verificación del harness»).

- Cada test del sistema (dentro de una entrada de `dev_dirs`) debe poder mapearse a
  un `R<n>` de su spec.
- Cada `R<n>` del sistema que no es de remediación debe tener al menos un test
  concreto; cada `R<n>` de remediación, la evidencia de su fila; y cada `R<n>` del
  harness, al menos una comprobación reproducible. Un `R<n>` del harness no exige
  tests.
- Un criterio de `acceptance` de una feature del harness que pida tests se cubre con
  `R<n>` del harness (comprobaciones reproducibles); el `spec_author` lo señala en
  las preguntas abiertas de su informe.
- El `reviewer` comprueba esta correspondencia explícitamente y rechaza si falta.

El `implementer` documenta el mapa en la sección `## Trazabilidad` de
`specs/<name>/process_implementer.md`, con el formato de cada ámbito (una feature
con `R<n>` de los dos ámbitos usa los dos):

**Sistema:** una línea por `R<n>` con el nombre del test. Los `R<n>` de
remediación no van aquí: su evidencia es su fila de la sección «Remediación».

```markdown
## Trazabilidad
- R1 → `usa el límite por defecto`
- R2 → `rechaza un límite no válido`
- R3 → `respeta un límite indicado`
```

**Harness:** una tabla con al menos una fila por `R<n>`.

```markdown
## Trazabilidad
| R<n> | Comprobación (comando o inspección) | Resultado esperado | Resultado obtenido |
|------|-------------------------------------|--------------------|--------------------|
| R1 | `grep -n "Tests verdes" docs/specs.md` | Sin salida, código 1 | Sin salida, código 1 |
| R2 | Lectura de `docs/specs.md`, «Trazabilidad (regla dura)» | Tabla de ámbitos y los dos formatos | Presentes |
```

El `reviewer` repite cada comprobación de forma independiente y anota su propio
resultado obtenido en `process_reviewer.md`.
~~~

### 4.2 `docs/verification.md` (R1-R3, R5, R6)

**«Dos ámbitos» (R6):** se añade, tras las dos viñetas, el párrafo:

```markdown
Cada `R<n>` se verifica según su ámbito: con un test si es del sistema y con una
comprobación reproducible si es del harness. Cómo se decide el ámbito y el formato
de la trazabilidad de cada uno: `docs/specs.md`, «Trazabilidad (regla dura)».
```

**«Verificación del harness» (R5):** el párrafo de entrada («Sin tests permanentes.
La evidencia de cada `R<n>` […] no un test:») pasa a ser:

```markdown
Sin tests permanentes. **Mientras el harness no tenga tests automáticos** (decisión
en «Tests automáticos del harness», abajo), se valida con **pruebas manuales
reproducibles**: comandos o inspecciones con su resultado esperado, que el
`implementer` ejecuta y el `reviewer` repite. La evidencia de cada `R<n>` de una
feature que solo modifica el harness es una de esas comprobaciones, no un test:
```

y el punto 2 («Checklist del reviewer») queda:

```markdown
2. **Checklist del reviewer:** una comprobación reproducible por cada `R<n>`
   (comando o inspección, resultado esperado y resultado obtenido), en el formato de
   trazabilidad del harness de `docs/specs.md`, «Trazabilidad (regla dura)»,
   registrada en `specs/<name>/process_reviewer.md`. El implementer la ejecuta antes
   y la anota en `process_implementer.md`; el reviewer la repite de forma
   independiente.
```

**Subsección nueva (R1-R3):** la de §3.2 que corresponda a la opción del humano.

### 4.3 `docs/architecture.md` (R4, R26-R28)

Sección nueva entre «Principios» y «Qué NO hacer». La frase de la segunda subsección
depende de la opción: con A, la primera variante; con B, la segunda.

~~~markdown
## Decisiones

### Sin PowerShell para ejecutar el harness

- **Decisión:** el harness se ejecuta con Node.js >= 20 (`scripts/*.mjs` y
  `.claude/hooks/*.mjs`) y con `sh` POSIX en los envoltorios mínimos (`init.sh`,
  `githooks/*` y el `command` de los hooks de `.claude/settings.json`). No hay
  scripts de PowerShell (`.ps1`) ni envoltorios dobles `.sh` + `.ps1`, y los hooks no
  se ejecutan bajo PowerShell. En Windows, `sh` lo aporta Git for Windows (Git
  Bash), que es también donde el humano ejecuta las líneas que le da el harness
  (p. ej. la de promoción del draft, `docs/enforcement.md`).
- **Motivos:** una sola implementación que funciona igual en Windows, Linux y macOS
  (principio 2); dos implementaciones (`.sh` y `.ps1`) habría que mantenerlas a la
  par; PowerShell 5.1 no entiende la sintaxis POSIX del `command` de los hooks, de la
  que depende el bloqueo sin Node (`docs/enforcement.md`, «Sin Node, el hook bloquea
  (fail-closed)»).
- **Alcance:** no cambia que el guard analice las llamadas a la herramienta
  `PowerShell` de Claude Code (`docs/enforcement.md`, «Capa 2 — hook `guard.mjs`»).
- **Referencia:** se analizó y descartó en la feature 3:
  `specs/3-migrar-los-scripts-del-harness-de-python-a-node-js/design.md`,
  «Decisiones y alternativas» (D2 y D4) y «Alternativas descartadas (v8)»
  (alternativa 3).

### Tests automáticos de los scripts del harness

<A> Los scripts del harness y sus hooks no llevan tests automáticos: se verifican con
pruebas manuales reproducibles.
<B> Los scripts del harness y sus hooks llevarán tests automáticos, que implementa una
feature posterior; hasta entonces se verifican con pruebas manuales reproducibles.

Decisión, motivos y alternativas: `docs/verification.md`, «Tests automáticos del
harness».
~~~

(`<A>`/`<B>`: se copia solo la frase de la opción elegida, sin el marcador.)

### 4.4 `docs/conventions.md` (R18, R29)

**«Scripts» (R29):** viñeta nueva tras la primera.

```markdown
- Sin scripts de PowerShell (`.ps1`): ver `docs/architecture.md`, «Decisiones».
```

**«Tests» (R18):** sustituye la primera viñeta («El harness no tiene tests: se
verifica según `docs/verification.md`.»). El texto vale para la opción A y para la B.

```markdown
- Cada `R<n>` del harness se verifica con una comprobación reproducible y cada
  `R<n>` del sistema con un test (`docs/specs.md`, «Trazabilidad (regla dura)»).
  Si los scripts y hooks del harness llevan tests automáticos lo dice
  `docs/verification.md`, «Tests automáticos del harness».
```

### 4.5 `AGENTS.md` (R15, R16)

**Regla dura de cierre (R16)** sustituye las líneas 65-66:

```markdown
- **No declares una tarea `done` sin `./init.sh` verde ni sin la evidencia de cada
  `R<n>` según su ámbito:** test si es del sistema, comprobación reproducible si es
  del harness (`docs/specs.md`, «Trazabilidad (regla dura)»).
```

**Paso 7 del flujo (R15)**, primera línea:

```markdown
7. El reviewer verifica la trazabilidad `R<n>` ↔ evidencia (test si el `R<n>` es del
   sistema, comprobación reproducible si es del harness) y que las tasks están
   completas; aprueba o rechaza en `specs/<name>/process_reviewer.md`. Implementer y
```

(el resto del paso no cambia).

### 4.6 `README.md` (R17)

```markdown
| `specs/<name>/process_implementer.md` | implementer | Cambios + trazabilidad `R<n>` → test (sistema) o comprobación reproducible (harness) |
```

### 4.7 `docs/index.md` (R32)

En «Flujo y configuración»: `ámbito` como primera fila (antes de `base de
conocimiento`; orden alfabético sin tildes) y `comprobación reproducible` entre
`Closes #<issue>` y `coverage`.

```markdown
| `ámbito` | Harness o sistema. Decide la evidencia de un `R<n>`: comprobación reproducible (harness) o test (sistema). | [docs/specs.md](specs.md), «Trazabilidad (regla dura)» |
| `comprobación reproducible` | Prueba manual de un `R<n>` del harness: comando o inspección con su resultado esperado y el obtenido; la ejecuta el `implementer` y la repite el `reviewer`. | [docs/specs.md](specs.md), «Trazabilidad (regla dura)»; [docs/verification.md](verification.md), «Verificación del harness» |
```

### 4.8 `CLAUDE.md` (R24, draft)

Sustituye las líneas 32-33:

```markdown
  - `subagent_type: "implementer"` → escribe el código de **una** feature ya
    con spec aprobado (`in_progress`), con sus tests si es código del sistema.
```

### 4.9 `.claude/agents/implementer.md` (R19-R21, R25, draft)

**`description` (R21)**, solo esa línea del frontmatter:

```markdown
description: Trabajador. Implementa UNA feature según su spec aprobado. Escribe código, los tests del código del sistema y se autoverifica.
```

**Paso 6 (R19)**, sustituye el párrafo hasta «La línea de resultado va justo después
del título, con un solo valor:» (incluida):

```markdown
6. **Trazabilidad**: confirma que cada `R<n>` tiene su evidencia según su ámbito
   (`docs/specs.md`, «Trazabilidad (regla dura)»): al menos un test concreto si es
   del sistema; al menos una comprobación reproducible (comando o inspección,
   resultado esperado y obtenido) si es del harness. Anótalo en
   `specs/<name>/process_implementer.md`: archivos tocados, la sección
   `## Trazabilidad` en el formato de cada ámbito y la salida de los tests o de las
   comprobaciones. La línea de resultado va justo después del título, con un solo
   valor:
```

**Regla dura (R20)**, sustituye «✅ Toda escritura de código va acompañada de su test
antes de pasar a la siguiente task.»:

```markdown
- ✅ Todo código del sistema (entradas de `dev_dirs`) va acompañado de su test, y
  todo cambio del harness de su comprobación reproducible, antes de pasar a la
  siguiente task.
```

### 4.10 `.claude/agents/reviewer.md` (R7, R8, R25, R37, draft)

**Paso 3 del protocolo (R7)**, sustituye el párrafo completo:

```markdown
3. **Trazabilidad de requirements**: por cada `R<n>` de `requirements.md`,
   localiza su evidencia según su ámbito (`docs/specs.md`, «Trazabilidad (regla
   dura)»): si es del sistema, al menos un test concreto que lo verifique; si es del
   harness, su comprobación reproducible. Mientras el harness no tenga tests
   automáticos (`docs/verification.md`, «Tests automáticos del harness»), lo validas
   con pruebas manuales reproducibles: repites cada comando o inspección de forma
   independiente y anotas el resultado esperado y el obtenido. No pidas tests para un
   `R<n>` del harness. Si falta evidencia para algún `R<n>`, rechaza.
```

**Plantilla del veredicto (R8)**, sustituye el bloque «## Trazabilidad requirements ↔
tests» y sus tres líneas:

```markdown
## Trazabilidad requirements ↔ evidencia
### Sistema (tests)
- R1: [x] cubierto por `test_recent_default_limit`
- R2: [ ]  ← Sin test que lo verifique
### Harness (comprobaciones reproducibles)
| R<n> | Comprobación (comando o inspección) | Resultado esperado | Resultado obtenido | ¿Cumple? |
|------|-------------------------------------|--------------------|--------------------|----------|
| R3 | `grep -n "Tests verdes" docs/specs.md` | Sin salida, código 1 | Sin salida, código 1 | [x] |
```

y en «Cambios requeridos (si aplica)» el ejemplo 1 pasa a (R37):

```markdown
1. Añadir un test para R2 (código del sistema).
```

Tras el bloque de la plantilla, antes del párrafo «La línea del veredicto va justo
después del título…», va este párrafo nuevo:

```markdown
En «Trazabilidad requirements ↔ evidencia» omite la subsección del ámbito que no
tenga `R<n>`. Los `R<n>` de remediación se registran en la tabla «Remediación».
```

Ningún script lee esos encabezados de `process_reviewer.md`: el hook de protocolo,
el pre-commit y la CI solo leen la línea `**Veredicto:**` (comprobado con
`grep -rn "Trazabilidad" scripts .claude/hooks githooks .github init.sh`, sin
salida).

### 4.11 `.claude/agents/spec_author.md` (R22, R23, R25, draft)

Sustituye la regla «✅ Cada `R<n>` que escribes DEBE ser verificable por un test
concreto. Si no lo es, parte el requirement o márcalo como blocker.»:

```markdown
- ✅ Cada `R<n>` que escribes DEBE ser verificable según su ámbito (`docs/specs.md`,
  «Trazabilidad (regla dura)»): por un test concreto si es del sistema, por una
  comprobación reproducible si es del harness. Si no lo es, parte el requirement o
  márcalo como blocker.
- ✅ Si un criterio de una feature del harness pide tests, cúbrelo con `R<n>`
  verificables por comprobaciones reproducibles y señálalo en las preguntas
  abiertas de tu informe.
```

## 5. Búsqueda de «test» (R30, R31)

### 5.1 Comando

Desde la raíz que se comprueba (la de `stage` antes de la promoción; el repositorio
después):

```bash
grep -rn -i "test" AGENTS.md README.md CLAUDE.md CHECKPOINTS.md docs .claude/agents .claude/commands frontend/docs backend/docs
```

### 5.2 Categorías

| Categoría | Qué es | Ejemplos |
|-----------|--------|----------|
| `S` | Tests, cobertura o auditoría del código de una entrada de `dev_dirs` | «Tests del sistema», `dev_commands`, «Tests de cobertura» |
| `H` | Dice que el harness no lleva tests o que se verifica con comprobaciones reproducibles, incluida la decisión de §3 | «El desarrollo del harness no lleva tests» |
| `N` | No exige tests: nombre de comando (`test`, `Test-Path`), valor `test` de `coverage`, descripción de lo que ejecuta `init`, prohibición de escribir tests, condicional («si la task incluye un test») o «nunca apruebes con tests rojos» | `README.md:36` |
| `X` | Pide tests (o un mapa `R<n>` → test) para un `R<n>`, una feature o un cambio sin limitarlo al código del sistema | X1-X14 de §1.1 |

R30 se cumple si no queda ninguna línea `X`. R31: una tabla `Archivo:línea |
Categoría | Motivo` (las líneas contiguas de la misma categoría y sección pueden ir en
un rango) más el total por categoría.

## 6. Draft de enforcement y verificación

### 6.1 Flujo

1. `node scripts/draft_flow.mjs add 26-definir-como-se-verifica-el-harness <ruta>`
   para `CLAUDE.md`, `.claude/agents/implementer.md`, `.claude/agents/reviewer.md` y
   `.claude/agents/spec_author.md`; los cambios de §4.8-§4.11 se hacen con `Edit`
   sobre cada `.draft`. Ningún agente toca los destinos.
2. Verificación previa en una raíz de `stage` fuera del repositorio
   (`node scripts/draft_flow.mjs stage 26-definir-como-se-verifica-el-harness <dir>`):
   `./init.sh` (o `node scripts/init.mjs`) en verde, el humo del hook (§6.2), la
   búsqueda de §5.1 y las comprobaciones de §7. Todo se registra en
   `process_implementer.md`, con la sección «Draft de enforcement» (salida de
   `check`, directorio de `stage` y resultado de cada comprobación). Al terminar se
   borra `<dir>`.
3. El `implementer` termina `done` con el draft pendiente; el leader commitea, pide
   la promoción y el humano la ejecuta en su terminal de Git Bash; el leader
   commitea los destinos con `Agente: humano` (`docs/enforcement.md`, «Draft de
   enforcement»; `docs/protocol.md`, subestado `promoviendo`).
4. El `reviewer` (ya con el `reviewer.md` promovido) repite las comprobaciones en el
   repositorio y exige `check` en 0. Si pide cambios en un archivo de enforcement,
   el `implementer` corrige el `.draft` y se repite la promoción.
5. Al cerrar, el `implementer` borra `specs/26-…/draft/` tras `check` en 0 y
   ejecuta `./init.sh`.

### 6.2 Qué comprobaciones de `docs/verification.md` aplican

- **`./init.sh` en verde:** sí (raíz de `stage` y repositorio). Valida, entre otras
  cosas, el frontmatter de los agentes (`model`, `effort`) y los enlaces de
  `docs/index.md` (R25, R32).
- **Checklist por `R<n>`:** sí (R34).
- **Humo del hook (punto 3):** sí, en la raíz de `stage` antes de la promoción y el
  `reviewer` en el repositorio después. `docs/verification.md` lo incluye en la
  evidencia previa de toda feature con draft de enforcement; es barato y confirma
  que los cuatro archivos promovidos no alteran el guard ni el hook de protocolo.
  Con los casos obligatorios del guard y un caso que bloquea y otro que permite por
  evento de `protocol.mjs`.
- **Comparación diferencial y prueba con agentes reales (puntos 4 y 5):** **no
  aplican**. No cambian `.claude/hooks/guard.mjs`, `scripts/harness_common.mjs`,
  el `PreToolUse` de `.claude/settings.json` ni `harness.json` (`protected_paths`,
  `agent_write_paths`). Los cambios de `.claude/agents/*.md` son de cuerpo y de
  `description`; el guard no los lee (lee `harness.json`). Si el `reviewer` discrepa,
  lo pide como cambio.

## 7. Comprobaciones

`<S>` es la raíz de `stage` (antes de la promoción) o el repositorio (después).

| V | Comprobación | Esperado | R |
|---|--------------|----------|---|
| V1 | Lectura de `docs/verification.md`, «Tests automáticos del harness» | Existe dentro de «Verificación del harness»; opción, fecha y «del humano»; texto de §3.2 de la opción elegida | R1 |
| V2 | Lectura de la misma subsección | Motivos numerados y al menos una alternativa descartada con su motivo | R2 |
| V3 | `grep -n "decisión" specs/26-definir-como-se-verifica-el-harness/history.md` y V1 | La intervención `decisión` sobre los tests automáticos existe; misma opción y misma fecha que V1 | R3 |
| V4 | Lectura de `docs/architecture.md`, «Decisiones» | Subsección «Tests automáticos de los scripts del harness» con una frase y la remisión | R4 |
| V5 | Lectura de `docs/verification.md`, «Verificación del harness» (entrada y punto 2) | Texto de §4.2 | R5 |
| V6 | Lectura de `docs/verification.md`, «Dos ámbitos» | Párrafo de §4.2 con la remisión a `docs/specs.md` | R6 |
| V7 | Lectura de `<S>/.claude/agents/reviewer.md`, paso 3 | Texto de §4.10 («Mientras el harness no tenga tests automáticos…», «No pidas tests…») | R7 |
| V8 | Lectura de `<S>/.claude/agents/reviewer.md`, plantilla del veredicto; `grep -n "Trazabilidad requirements" <S>/.claude/agents/reviewer.md` | Sección y formatos de §4.10 (tabla con las cinco columnas); el grep da solo `## Trazabilidad requirements ↔ evidencia` y la línea del párrafo nuevo | R8 |
| V37 | `grep -n "Añadir test para R3" <S>/.claude/agents/reviewer.md`; `grep -n "Añadir un test para R2" <S>/.claude/agents/reviewer.md` | El primero sin salida (código 1); el segundo, la línea de §4.10 con «(código del sistema)» | R37 |
| V9 | Lectura de `docs/specs.md`, «Trazabilidad (regla dura)» | Tabla de ámbitos de §4.1: sistema, sistema (remediación) y harness | R9 |
| V10 | Misma sección | Columna «Evidencia» de la tabla y viñeta «Cada `R<n>` del sistema que no es de remediación… Un `R<n>` del harness no exige tests.» | R10 |
| V11 | Misma sección | Los dos formatos de §4.1 (lista y tabla de cuatro columnas) | R11 |
| V12 | `grep -n "verificable" docs/specs.md` | La viñeta de §4.1 por ámbito; ninguna «verificable por al menos un test concreto.» sola | R12 |
| V13 | `grep -n "Tests verdes" docs/specs.md` | Sin salida (código 1); `grep -n "verde para cerrar" docs/specs.md` da la fila | R13 |
| V14 | Lectura de `docs/specs.md`, «Trazabilidad (regla dura)» | Viñeta del criterio que pide tests en una feature del harness | R14 |
| V15 | Lectura de `AGENTS.md`, paso 7 | Texto de §4.5 | R15 |
| V16 | `grep -n -i "pruebas verdes\|bloque de tests" AGENTS.md` y lectura de la regla | grep sin salida (código 1); regla de §4.5 | R16 |
| V17 | `grep -n "process_implementer.md" README.md` | Fila de §4.6 | R17 |
| V18 | Lectura de `docs/conventions.md`, «Tests» | Viñeta de §4.4 con las dos remisiones | R18 |
| V19 | Lectura de `<S>/.claude/agents/implementer.md`, paso 6; `grep -n -F 'R<n> → test' <S>/.claude/agents/implementer.md` | Texto de §4.9; grep sin salida (código 1) | R19 |
| V20 | `grep -n "acompañad" <S>/.claude/agents/implementer.md` | Solo la regla de §4.9 | R20 |
| V21 | `grep -n "^description:" <S>/.claude/agents/implementer.md` | La línea de §4.9 | R21 |
| V22 | `grep -n -A3 "DEBE ser verificable" <S>/.claude/agents/spec_author.md` | Regla de §4.11 por ámbito | R22 |
| V23 | Lectura de `<S>/.claude/agents/spec_author.md`, «Reglas duras» | Viñeta del criterio que pide tests | R23 |
| V24 | `grep -n "implementer\"" <S>/CLAUDE.md` y la línea siguiente | Texto de §4.8 | R24 |
| V25 | Antes de la promoción, desde la raíz del repositorio: `git diff --no-index -- .claude/agents/<f> <S>/.claude/agents/<f>` para `implementer.md`, `reviewer.md` y `spec_author.md`; después, `git diff origin/main...HEAD -- .claude/agents/`. Solo las líneas 1-7 (frontmatter) de cada archivo | Solo cambia `description` de `implementer.md`; `name`, `tools`, `model`, `effort` iguales en los tres | R25 |
| V26 | Lectura de `docs/architecture.md`, «Decisiones» | Subsección de §4.3 con decisión y motivos | R26 |
| V27 | Misma subsección | Viñeta «Alcance» sobre la herramienta `PowerShell` | R27 |
| V28 | Misma subsección; `ls specs/3-migrar-los-scripts-del-harness-de-python-a-node-js/design.md`; `grep -n "D2 \|D4 \|Alternativas descartadas (v8)" specs/3-migrar-los-scripts-del-harness-de-python-a-node-js/design.md` | Ruta, D2, D4 y alternativa 3 citadas; el archivo y las tres anclas existen | R28 |
| V29 | Lectura de `docs/conventions.md`, «Scripts» | Viñeta de §4.4 | R29 |
| V30 | Búsqueda de §5.1 en `<S>` | Ninguna línea `X` | R30 |
| V31 | Tablas de `process_implementer.md` y `process_reviewer.md` | Clasificación de cada línea y totales | R31 |
| V32 | Lectura de `docs/index.md`, «Flujo y configuración»; `./init.sh` | Las dos filas de §4.7 en su sitio; `init` sin `[FAIL]` de enlaces | R32 |
| V33 | `git log --format='%h %(trailers:key=Agente,valueonly)' origin/main..HEAD -- CLAUDE.md .claude/agents/`; `ls specs/26-definir-como-se-verifica-el-harness/draft/` antes de cerrar | Un solo commit (o uno por promoción repetida), cada uno con `humano`; los cuatro `.draft` de §2 | R33 |
| V38 | `node scripts/draft_flow.mjs check 26-definir-como-se-verifica-el-harness` tras la promoción | Código 0, sin líneas `[PEND]` | R38 |
| V34 | Tablas de trazabilidad de `process_implementer.md` y `process_reviewer.md` | Formato de §4.1 (harness), al menos una fila por `R<n>` | R34 |
| V35 | `git diff --name-only origin/main...HEAD` | Solo los archivos de §2 y `specs/26-definir-como-se-verifica-el-harness/` | R35 |
| V36 | `./init.sh` al cerrar | Código 0 | R36 |
| V39 | `ls specs/26-definir-como-se-verifica-el-harness/draft` al cerrar | `ls` falla (no existe) | R39 |

## 8. Fuera de alcance

- Implementar tests del harness (con la opción B, un issue propio).
- Corregir los criterios «Hay tests…» de features ya cerradas (§1.3; Q3).
- Afinar la frontera harness/sistema más allá de la regla de R9 (issue #29, que
  depende de este).
- Cambiar el guard, `init`, la CI o `harness.json`.
- Una línea sobre PowerShell en `docs/installation.md` (Q4; por defecto no).

## 9. Alternativas descartadas

1. **Registrar las decisiones en un archivo nuevo** (`docs/decisions.md`): más
   documentos obligatorios que mantener y que `init` tendría que validar; el criterio
   C5 ya apunta a `docs/architecture.md`, y la decisión de tests encaja en
   `docs/verification.md`, que es donde el `reviewer` busca cómo verificar.
2. **Marcar el ámbito por `R<n>` en `requirements.md`** (p. ej. `R1 [harness]`): más
   preciso, pero cambia el formato EARS de todas las features y se solapa con el
   issue #29. Se usa una regla deducible del contenido del `R<n>` (R9).
3. **Quitar la palabra «test» de los documentos del harness** para que la búsqueda
   salga vacía: rompería las reglas del sistema (cobertura, auditoría) que sí exigen
   tests. Por eso R30 clasifica las líneas en lugar de exigir cero coincidencias.
4. **Editar `.claude/agents/leader.md`:** ya aplica la regla (l.34-37 y l.175-179);
   tocarlo añadiría un destino al draft sin beneficio.

## 10. Riesgos

- **Decisión sin registrar:** si el leader no anota la intervención `decisión` al
  aprobar, el `implementer` se bloquea (T1). Es intencionado (R3).
- **Draft desfasado:** si `main` cambia alguno de los cuatro archivos de enforcement
  antes de la promoción, el draft lo pisaría. El `implementer` parte del archivo
  actual con `add` y el `reviewer` compara con `git diff`.
- **Las decisiones en un proyecto que adopta el harness:** `docs/architecture.md`,
  `docs/conventions.md` y `specs/` no se copian (`README.md`, «Adoptarlo en un
  proyecto»; §1.3). La decisión de PowerShell, con su referencia a `specs/3-…`, es
  del repositorio del harness, donde se desarrolla; al proyecto le llegan sus
  efectos (solo `.mjs` y `sh`, y los requisitos de `docs/installation.md`). La de
  tests automáticos sí viaja, en `docs/verification.md`. Si el humano quiere que la
  de PowerShell también viaje, Q4.
- **Remisiones de los textos nuevos de `docs/verification.md`, `docs/specs.md` y
  los agentes:** remiten entre sí y a `docs/protocol.md`, que viajan juntos; ninguno
  remite a `docs/architecture.md`. La subsección de §3.2 cita `specs/3-…` como
  antecedente, precedida de «en el repositorio del harness», porque `specs/` no
  viaja.
- **Opción B y criterio C6:** con B, la subsección de §3.2 anuncia tests futuros del
  harness. Se clasifica `H` (registra la decisión, no exige tests a ningún cambio
  actual); la feature que los cree revisará los textos (ver §3.1).
