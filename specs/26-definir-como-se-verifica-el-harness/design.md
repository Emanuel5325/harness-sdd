# Design — 26-definir-como-se-verifica-el-harness

> Feature del **harness** (`scope: harness`). Cambia documentos, definiciones de
> agentes, una skill y dos scripts (`scripts/init.mjs` y
> `scripts/issue_import.mjs`); los ocho archivos de enforcement van **solo por el
> draft**. Los textos de §3 y §5 son los que copia el `implementer`: puede ajustar
> el ajuste de línea, no el contenido. En el código de §5.9 y §5.10 puede elegir
> nombres de variables locales, no las firmas, los mensajes ni el comportamiento.

## 1. Estado de partida

### 1.1 Inventario de la búsqueda de «test»

Búsqueda de §6.1 sobre el commit `b38924c` (rama recién creada desde `origin/main`
70ed81a); repetida sobre `e991f8c` con la misma salida. Los commits posteriores de
la rama solo tocan `specs/26-…/`. Categorías de §6.2. Además de «test», se buscó
«prueba» en el mismo conjunto: la única exigencia es «pruebas verdes» de X1.

**Exigencias de tests sin distinguir ámbito (`X`): se corrigen.**

| # | Archivo:línea | Texto actual (resumen) | Se corrige con | R |
|---|---------------|------------------------|----------------|---|
| X1 | `AGENTS.md:65-66` | «No declares una tarea `done` sin pruebas verdes. […] el bloque de tests pasa al 100%» | §5.6 | R16 |
| X2 | `AGENTS.md:98` | Paso 7: «El reviewer verifica trazabilidad `R<n>` ↔ test» | §5.6 | R15 |
| X3 | `README.md:74` | `process_implementer.md`: «Cambios + mapa `R<n> → test`» | §5.7 | R17 |
| X4 | `CLAUDE.md:32-33` | `implementer` «escribe código y tests de **una** feature» | §5.11 (draft) | R24 |
| X5 | `docs/specs.md:13` | Regla fija «Tests verdes para cerrar» | §5.1 | R13 |
| X6 | `docs/specs.md:258` | «Cada requirement DEBE ser verificable por al menos un test concreto» | §5.1 | R12 |
| X7 | `docs/specs.md:308` | «Cada `R<n>` debe tener al menos un test concreto» | §5.1 | R9-R11, R14 |
| X8 | `.claude/agents/implementer.md:3` | `description`: «Escribe código, escribe tests y se autoverifica» | §5.12 (draft) | R21 |
| X9 | `.claude/agents/implementer.md:61` | «archivos tocados + mapa `R<n> → test` + output de los tests» | §5.12 (draft) | R19 |
| X10 | `.claude/agents/implementer.md:276-277` | «Toda escritura de código va acompañada de su test» | §5.12 (draft) | R20 |
| X11 | `.claude/agents/reviewer.md:146-149` | Plantilla «Trazabilidad requirements ↔ tests», solo con tests | §5.13 (draft) | R8 |
| X12 | `.claude/agents/reviewer.md:172` | Ejemplo «Añadir test para R3.» | §5.13 (draft) | R37 |
| X13 | `.claude/agents/spec_author.md:115-116` | «Cada `R<n>` que escribes DEBE ser verificable por un test concreto» | §5.14 (draft) | R22 |
| X14 | `docs/specs.md:304-319` (sección) | Trazabilidad: solo el formato de tests | §5.1 | R11 |

**Líneas que ya cumplen** (no se tocan, salvo las que amplía §5):

| Archivo | Líneas | Categoría | Motivo |
|---------|--------|-----------|--------|
| `docs/verification.md` | 10, 13, 282-283 | `H` | «El desarrollo del harness no lleva tests»; «Sin tests permanentes» |
| `docs/verification.md` | 22-23, 29-113, 233-273, 288, 382-389 | `S` | Tests, cobertura y auditoría de las entradas de `dev_dirs`; anti-patrones de tests del sistema |
| `docs/verification.md` | 355 | `N` | «No se versiona como test» (prueba con agentes reales) |
| `docs/architecture.md` | 19 | `N` | Describe lo que ejecuta `init` |
| `docs/architecture.md` | 34-38 | `H` | Principio 5: «El harness se verifica, el sistema se testea» |
| `docs/conventions.md` | 43-47 | `H` | «El harness no tiene tests» (se amplía con §5.4, R18) |
| `docs/specs.md` | 292-298, 306 | `S` | Ejemplo de `tasks.md` con tests de `backend/`; tests del sistema ↔ `R<n>` |
| `docs/index.md` | 25, 136-138 | `S` | `tbd`, `coverage`, `dev_commands` |
| `docs/index.md` | 156-157 | `H` | `trazabilidad` y `verificación del harness` por ámbito |
| `docs/structure.md` | 39-52, 76 | `S` | Ubicación de los tests del sistema |
| `docs/enforcement.md` | 126, 139 | `N` | Comando `test` y cmdlet `Test-Path` en las listas de comandos inertes |
| `CHECKPOINTS.md` | 20, 45, 64 | `S`/`H` | Ya por ámbito (C2, C4, C6): «para el harness» equivale a una feature `harness` |
| `README.md` | 36, 60 | `N` | Qué ejecuta `./init.sh`; `tests/` de la raíz no se usa |
| `.claude/agents/implementer.md` | 41 | `N` | Condicional: «Si la task incluye un test, escríbelo» |
| `.claude/agents/implementer.md` | 182-202 | `S` | Cobertura del 100% de `<d>` |
| `.claude/agents/implementer.md` | 59 | `H` | «o, en el harness, por su comprobación reproducible» (se reescribe con X9) |
| `.claude/agents/leader.md` | 178 | `H` | Regla de evidencia por ámbito al lanzar al `reviewer` (se reescribe con R63) |
| `.claude/agents/reviewer.md` | 26, 52, 305 | `S`/`H` | Ya por ámbito |
| `.claude/agents/reviewer.md` | 46, 112-132, 165-169 | `S` | Tests de cobertura y forma de la cobertura de `<d>` |
| `.claude/agents/reviewer.md` | 303 | `N` | «Nunca apruebes con tests rojos»: prohíbe, no exige que existan |
| `.claude/agents/spec_author.md` | 3, 19 | `N` | Prohíbe al `spec_author` escribir tests |
| `.claude/agents/spec_author.md` | 76 | `S` | `R<n>` de remediación (código del sistema) |
| `frontend/docs/conventions.md`, `backend/docs/conventions.md` | 13-29 | `S` | Tests de cada proyecto |

`.claude/agents/merger.md`, `.claude/commands/*.md`, `docs/protocol.md`,
`docs/installation.md` y `docs/knowledge/index.md` no tienen coincidencias.

### 1.2 Ámbito de una feature hoy

- **Nadie lo guarda.** `.claude/agents/leader.md` (l.34-37) pregunta «¿harness o
  sistema?» antes de lanzar al `spec_author` o al `implementer`, y la respuesta
  queda solo como intervención en `history.md`. `docs/protocol.md` (l.306) repite
  la pregunta para la remediación.
- **`init` rechaza un campo nuevo.** `scripts/init.mjs` (l.49-58, l.387-391) falla
  con `campo no permitido '<key>'` ante cualquier campo fuera de `REQUIRED` +
  `issue`. Hasta que se promueva el draft, **ninguna** `feature.json` puede llevar
  `scope` (incluida la de esta feature): ver §4.6.
- **El importador solo lee del body los criterios.** `scripts/issue_import.mjs`
  pide a `gh` `number,title,body` (l.111), localiza la sección de criterios con
  `headingOf` e `isCriteriaHeading` (l.144-187) y escribe `name`, `order`, `title`,
  `description`, `status`, `issue` y `acceptance` (l.283-291). La sección «Orden y
  dependencias» la ignora (lo señala el issue #25).
- **Ningún issue define hoy su scope.** Los issues abiertos (#25-#34) tienen todos
  la sección `## Orden y dependencias` con viñetas `- **Clave:** valor` (`Orden de
  carga`, `Depende de`, `Bloquea a`, `Relacionado`), pero ninguno una línea
  `**Scope:**` (consulta de solo lectura con `gh issue list --json number,body`,
  2026-12-09). Hasta que los issues la incluyan, toda importación pasará por la
  pregunta al humano y `--scope` (§4.3).
- **Qué más lee `feature.json`:** `harness_gate.mjs` y `protocol.mjs` solo leen
  `status`; `branch_flow.mjs` lee `name` e `issue`. Ninguno se ve afectado por un
  campo nuevo.
- **Features existentes:** las 14 distintas de esta están en `done`; esta, en
  `spec_ready`.

### 1.3 Otras constataciones

- **«pruebas verdes»** (`AGENTS.md:65`) no aparece en la búsqueda de «test» pero es la
  misma exigencia que X1: la corrige R16.
- **Features cerradas con criterios «Hay tests…»** (4, 5, 6, 9, 10, 11,
  `202612051440-harness-guard`, `202612051515-github-issue-import` y
  `202612052042-fix-issue-import-acceptance`): no se corrigen (decisión Q3 del
  humano). R14 y R23 evitan que se repita en features nuevas.
- **PowerShell en la documentación general:** solo consta en `specs/3-…/design.md`
  (D2, D4, alternativa 3 de v8) y, de forma indirecta, en `docs/enforcement.md` y
  `docs/installation.md`. Va a `docs/architecture.md` (C5) y no a
  `docs/installation.md` (decisión Q4 del humano).
- **Qué viaja a un proyecto que adopta el harness** (`README.md`, «Adoptarlo en un
  proyecto»): `docs/specs.md`, `docs/verification.md`, `docs/protocol.md`,
  `docs/index.md`, `.claude/`, `scripts/`, `CLAUDE.md`, `AGENTS.md` y
  `CHECKPOINTS.md`, entre otros; **no** `docs/architecture.md`,
  `docs/conventions.md` ni `specs/`. Por eso las reglas de `scope` y la decisión de
  tests automáticos viven en documentos que viajan, y la de PowerShell en
  `docs/architecture.md` (C5).

## 2. Archivos

| Archivo | Cambio | Quién / cómo | R |
|---------|--------|--------------|---|
| `docs/specs.md` | Regla fija de cierre; regla EARS; `feature.json` (campo `scope`); «Dar de alta una feature»; subsección nueva «Scope de un issue importado»; sección nueva «Scope de una feature»; «Trazabilidad (regla dura)» reescrita | `implementer` en su sitio | R9-R14, R40-R42, R51-R55 |
| `docs/verification.md` | «Dos ámbitos»; «Verificación del harness» (pruebas manuales); subsección nueva «Tests automáticos del harness» | `implementer` en su sitio | R1-R3, R5, R6 |
| `docs/architecture.md` | Sección nueva `## Decisiones` (PowerShell y tests automáticos) | `implementer` en su sitio | R4, R26-R28 |
| `docs/conventions.md` | «Scripts» (sin `.ps1`), «feature.json» (`scope`) y «Tests» | `implementer` en su sitio | R18, R29, R43 |
| `docs/protocol.md` | «Remediación de vulnerabilidades»: `scope` de la remediación | `implementer` en su sitio | R56, R57 |
| `docs/index.md` | Entradas `scope` y `comprobación reproducible` | `implementer` en su sitio | R32 |
| `AGENTS.md` | Regla dura de cierre y paso 7 del flujo | `implementer` en su sitio | R15, R16 |
| `README.md` | Fila de `process_implementer.md` | `implementer` en su sitio | R17 |
| `scripts/init.mjs` | Campo `scope` admitido y validado | **Draft** `specs/26-…/draft/scripts/init.mjs.draft` | R44, R45 |
| `scripts/issue_import.mjs` | Línea de scope del body, opción `--scope`, campo `scope` | **Draft** `specs/26-…/draft/scripts/issue_import.mjs.draft` | R46-R50, R73 |
| `CLAUDE.md` | Línea del `implementer` | **Draft** `specs/26-…/draft/CLAUDE.md.draft` | R24 |
| `.claude/agents/implementer.md` | `description`, paso 6, regla de tests, reglas de `scope` | **Draft** `…/draft/_claude/agents/implementer.md.draft` | R19-R21, R25, R68, R69 |
| `.claude/agents/reviewer.md` | Pasos 3 y 6, plantilla del veredicto | **Draft** `…/draft/_claude/agents/reviewer.md.draft` | R7, R8, R25, R37, R70, R71 |
| `.claude/agents/spec_author.md` | Reglas de verificabilidad y de `scope` | **Draft** `…/draft/_claude/agents/spec_author.md.draft` | R22, R23, R25, R66, R67 |
| `.claude/agents/leader.md` | «¿Harness o app?», Casos A y B, remediación, importar issues, sección nueva «Issues sugeridos» | **Draft** `…/draft/_claude/agents/leader.md.draft` | R25, R57-R63 |
| `.claude/commands/import-issue.md` | `argument-hint` y paso del `scope` | **Draft** `…/draft/_claude/commands/import-issue.md.draft` | R25, R64, R65 |
| `specs/26-…/draft/` | Los ocho `.draft` (temporal; se borra al cerrar) | `implementer` con `draft_flow.mjs add` + `Edit` | R33, R38, R39 |
| `specs/26-…/feature.json` | `"scope": "harness"` al cerrar (§4.6) | `implementer` (T19) | R72 |
| `specs/26-…/{tasks,process_implementer,history}…` | Lo habitual | `implementer` | R31, R34 |

Los ocho archivos del draft están en `ENFORCEMENT_PATHS`
(`scripts/harness_common.mjs`: `.claude/`, `CLAUDE.md`, `scripts/init.mjs` y
`scripts/issue_import.mjs`): ningún agente los edita en su sitio y el guard lo
bloquea (`docs/enforcement.md`, «Draft de enforcement»). Los demás (`docs/`,
`AGENTS.md`, `README.md`) los edita el `implementer` en su sitio.

No cambian: `.claude/agents/merger.md`, `.claude/commands/sync-main.md`,
`.claude/settings.json`, `.claude/hooks/`, `scripts/harness_common.mjs`,
`scripts/harness_gate.mjs`, `scripts/branch_flow.mjs`, `scripts/draft_flow.mjs`,
`githooks/`, `.github/`, `harness.json`, `init.sh`, `CHECKPOINTS.md`,
`docs/enforcement.md`, `docs/structure.md`, `docs/installation.md`, `frontend/`,
`backend/` y las carpetas de otras features (sin migración: §4.2).

**Firmas nuevas:** las de §5.10 (`SCOPES`, `isOrderHeading`, `scopeLinesOf`,
`resolveScope` y el parámetro `scope` de `createFeature`) y la constante
`VALID_SCOPE` de §5.9. `fetchIssue` y `extractAcceptance` no cambian. **Excepciones:** ninguna nueva; se reutiliza
`IssueImportError`.

## 3. Decisión sobre tests automáticos del harness (Q1: opción A)

El humano eligió la **opción A** el 2026-12-09 (intervención de `history.md` con
«Q1: opción A»). La subsección va al final de «Verificación del harness» de
`docs/verification.md`, después del párrafo «Scripts de acción humana» y antes de
«Anti-patrones (no hacer)»:

~~~markdown
### Tests automáticos del harness

**Decisión** (2026-12-09, del humano, en la feature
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

`tasks.md` T1 solo confirma que la decisión consta en `history.md`: ya está
registrada y no hay condición de bloqueo.

## 4. Diseño del atributo `scope` (Q2)

### 4.1 Modelo

- `scope` es un campo de `feature.json`, string, con valor `harness` o `app`: dice
  **dónde se genera el desarrollo**. `harness` = el harness (documentos, agentes,
  hooks, `scripts/`, `githooks/`, CI, configuración); `app` = el sistema (el código
  de las entradas de `dev_dirs`). En los textos, «sistema» y `app` son lo mismo.
- **El ámbito de cada `R<n>` es el `scope` de su feature.** No se deduce del
  contenido del `R<n>` (lo que proponía la versión anterior de este spec, R9) ni se
  marca por `R<n>` (decisión del humano). La evidencia sale de ahí: `app` → test;
  `harness` → comprobación reproducible.
- **Excepción única: remediación.** Un `R<n>` de remediación es del sistema en
  cualquier feature y su evidencia son las líneas de `./init.sh` y la sección
  «Remediación» (ya lo dicen `docs/protocol.md` l.394 y `spec_author.md` l.74). La
  feature de remediación nueva se da de alta con `scope: "app"`; incorporar una
  remediación a la feature en curso no cambia su `scope`.

### 4.2 Features existentes sin `scope`: opcional, sin migración

- `scope` es **opcional** en el esquema: `init` lo admite, falla solo con un valor
  distinto de `harness` o `app` y no falla si falta.
- **No se migran** las features existentes: las 14 otras están en `done`, su ámbito
  ya no decide nada, y migrarlas tocaría carpetas de otras features («Toca solo la
  carpeta de tu feature», `AGENTS.md`).
- Una feature **no `done`** sin `scope` (p. ej. importada en otra rama con el
  importador anterior) la resuelve el leader: antes de lanzar al `spec_author` o al
  `implementer`, lee `scope`; si falta, pregunta «¿harness o app?» (salvo que la
  respuesta ya conste como intervención en `history.md`), registra la `decisión` y
  escribe el campo en el mismo commit, antes de lanzar al agente. Así, en el flujo,
  toda feature que se especifica o implementa tiene `scope`.
- Hacerlo obligatorio queda para el issue #29 (§4.7).

### 4.3 De dónde sale el valor al importar

Decisión del humano (Q6, 2026-12-09): **el `scope` se define dentro del issue, en
su body**; no hay etiqueta de GitHub ni se crean etiquetas. Si el issue no lo
define, se pregunta al humano y su respuesta llega al importador por `--scope`.

**Formato en el body.** Una viñeta más de la sección «Orden y dependencias», que
todos los issues ya tienen con la forma `- **Clave:** valor` (§1.2):

```markdown
## Orden y dependencias

- **Scope:** harness
- **Orden de carga:** 3
- **Depende de:** issue #13 integrado en `main`.
```

- **Sección de orden.** Se localiza como la de criterios
  (`docs/specs.md`, «Formato del body de un issue importable»): un encabezado ATX o
  una línea completa en negrita (`headingOf`) cuyo texto, sin mayúsculas ni
  acentos y con los espacios colapsados, contiene «orden y dependencias». Abarca
  hasta el siguiente encabezado de nivel igual o superior (la negrita cuenta como
  nivel 7). Con varias, solo la primera. Sin sección, el issue no define su scope.
- **Línea de scope.** Dentro de la sección, una línea que cumple
  `^[ \t]*(?:[-*][ \t]+)?\*\*scope(?::\*\*|\*\*:)[ \t]*(.*?)[ \t]*$` sin distinguir
  mayúsculas: viñeta `-` o `*` opcional, `**Scope:**` o `**Scope**:`. El valor es
  el resto de la línea recortado y, si va entre un par de comillas invertidas
  (`` `harness` ``), sin ellas. `headingOf` no la toma por encabezado (la negrita
  no ocupa la línea entera).
- **Valor válido:** exactamente `harness` o `app` (en minúsculas, como lo valida
  `init`). `Harness`, `sistema`, `harness, app` o un valor vacío **no son
  válidos** y hacen fallar la importación: el issue se corrige, no se interpreta.
- **Más de una línea de scope** en la sección: falla, aunque coincidan.
- **Fuera de la sección** (en «Contexto», en los criterios…) una línea
  `**Scope:**` no cuenta: el valor solo se lee de un sitio fijo, para no tomar
  como scope un texto citado.

**Si el issue no lo define:** el importador **sale con código 1 sin crear nada**
y el mensaje «no define su scope» (§5.1). El leader no deduce el valor del
contenido del issue: pregunta al humano «¿harness o app?», reintenta con
`--scope harness` o `--scope app` (el importador escribe ese valor en el campo
`scope` de `feature.json`) y registra la respuesta como intervención `decisión` en
la «Sesión actual» del `history.md` recién creado. Es el mismo patrón que ya usa
el importador con la colisión de carpeta (falla, el leader pregunta y reintenta con
`--name`), así que no añade un modo nuevo al script ni un código de salida
distinto.

- El importador no es interactivo (lo ejecuta el leader con `Bash`): la pregunta
  al humano la hace el leader y el script solo recibe `--scope`.
- Como `/import-issue` pasa `$ARGUMENTS` al script, el humano también puede
  escribir `/import-issue 29 --scope harness`.
- Si el body define un valor válido y además se pasa `--scope`, deben coincidir
  (R73); si coinciden, `--scope` no cambia nada (R47).
- Un valor no válido en el body, o más de una línea de scope, falla **con o sin**
  `--scope` (R49): `--scope` cubre un issue que no define el scope, no uno que lo
  define mal.
- El leader no edita el body del issue para añadir la línea: es una acción sobre el
  repositorio remoto que el humano no pidió. Si el humano quiere que el issue
  quede completo, la añade él (o se lo pide al leader).

Orden de las comprobaciones de `import`: valor de `--scope` (antes de llamar a
`gh`) → issue (`gh`) → slug → duplicado → criterios de aceptación → `scope`
(número de líneas de scope, validez del valor del body, coincidencia con
`--scope`, presencia) → carpeta existente → escritura.

### 4.4 Validación en `init`

`scripts/init.mjs` añade `scope` a `ALLOWED_FIELDS` y, si el campo está presente
y no es `"harness"` ni `"app"` (incluidos `null`, números y mayúsculas), un error
de la sección 3 con el formato de los demás (§5.9). La tabla del backlog no cambia.

### 4.5 Contradicciones con la documentación o con el código

- **Feature `app` → documentación** (regla a del humano). Puede modificar archivos
  de arquitectura o de documentación (`docs/architecture.md`,
  `docs/conventions.md`, `<d>docs/…`) cuando sus cambios internos contradigan lo
  que dicen, **siempre con la aceptación del humano**, que se obtiene con el flujo
  existente:
  - Prevista en el spec: el `spec_author` la detalla en
    `## Documentación que se corrige` de `design.md` (archivo, sección, texto
    actual, texto nuevo y `R<n>` que la origina) y la menciona en sus preguntas
    abiertas; el leader la nombra en la puerta, y aprobar el spec es aceptarla.
  - Descubierta al implementar: el `implementer` no la aplica; termina `blocked`
    con la propuesta y el leader la lleva al humano como pedido de cambio al spec.
  - No son `R<n>` propios (el ámbito de un `R<n>` de una feature `app` exige un
    test, y un texto no lo tiene): la task que las aplica cita el `R<n>` que las
    origina y el `reviewer` las comprueba por inspección contra esa sección.
- **Feature `harness` → código** (regla b del humano). No corrige el código de las
  entradas de `dev_dirs` (fuera de sus `docs/`), salvo por un `R<n>` de
  remediación. Si su cambio contradice lo que dice o hace ese código, el agente que
  lo detecta lo anota: el `spec_author` como pregunta abierta, el `implementer` y
  el `reviewer` en la sección `## Issues sugeridos` de su informe (título y
  criterios del issue que lo subsanaría). El leader se lo propone al humano y crea
  el issue solo con su confirmación. El `reviewer` no rechaza por la
  contradicción, sí por un cambio de código que no venga de remediación.
- Lo imponen los agentes y el `reviewer`, no el guard ni `harness_gate.mjs`
  (§4.7).

### 4.6 Secuencia en esta misma feature

El `init` vigente rechaza `scope` hasta que se promueva el draft, así que la
`feature.json` de esta feature no lo lleva antes. Tras la promoción, el leader (con
la regla nueva de R58, y con la decisión «harness» ya registrada) o el
`implementer` en el cierre (T19) escribe `"scope": "harness"`; T19 lo comprueba en
cualquier caso (R72). La raíz de `stage` (§7.1) usa el `init` nuevo con la
`feature.json` sin `scope`, que es válida.

### 4.7 Solapamiento con el issue #29

El issue #29 («Separar features del harness y de la app con un scope», abierto,
depende de este) pide un `scope` `harness`/`app`. Lo que esta feature ya hace y lo
que le queda:

| Criterio de #29 | Aquí |
|-----------------|------|
| Campo `scope` documentado en `docs/specs.md` | Hecho, pero **opcional** (#29 lo pide obligatorio) |
| `init` falla sin `scope` o con valor no válido; migración de las existentes | Solo falla con valor no válido; sin migración (§4.2) |
| `/import-issue` asigna `scope` (etiqueta o pregunta) y el leader deja de preguntar si existe | Hecho, con la línea `**Scope:**` del body en lugar de la etiqueta (decisión Q6) o la pregunta |
| Feature `app` solo modifica `dev_dirs` y su carpeta, impuesto por guard y gate | **Contradice** la regla a del humano (una `app` puede corregir documentación con aceptación); sin enforcement |
| Feature `harness` no modifica `dev_dirs`, impuesto por guard y gate | Como regla de agentes y `reviewer`, salvo `<d>docs/` y remediación; sin enforcement |
| Remediación con `scope: app` sin preguntar | Hecho |
| El reviewer verifica según `scope` | Hecho |
| Comprobaciones de un cambio bloqueado y uno permitido por `scope` | Pendiente (depende del enforcement) |

A #29 le queda el enforcement por `scope` (guard y `harness_gate.mjs`) y, si se
quiere, hacerlo obligatorio. Su criterio sobre las features `app` habría que
reescribirlo para admitir la regla a, y su mención a la etiqueta, para usar la
línea del body. Decisión Q7 del humano: el leader le propone el texto nuevo de #29
después de cerrar esta feature y solo lo edita en GitHub si lo confirma (ni el
`spec_author` ni el `implementer` lo hacen).

**Relación con el issue #25** (formato de la user story que se carga como issue):
#25 define las secciones obligatorias del body, entre ellas «Orden y
dependencias». Esta feature solo añade a esa sección la viñeta `**Scope:**` y la
documenta en `docs/specs.md`, «Scope de un issue importado»; #25 la incorpora a su
formato completo sin cambiarla.

## 5. Textos y código por archivo

### 5.1 `docs/specs.md` (R9-R14, R40-R42, R51-R55)

**Regla fija (R13)**, fila de la tabla de «Reglas fijas del harness»: cambia solo la
primera celda.

```markdown
| `./init.sh` verde para cerrar        | Ninguna feature pasa a `done` sin `./init.sh` verde.                  |
```

**`feature.json` (R40, R41).** En el ejemplo, tras `"status": "pending",`:

```json
  "scope": "app",
```

Fila nueva de la tabla de campos, tras `status`:

```markdown
| `scope`       | string (opcional) | Dónde se genera el desarrollo: `harness` o `app` (ver «Scope de una feature»). Lo escribe `scripts/issue_import.mjs` al importar el issue. |
```

y el párrafo «Esos son todos los campos vigentes; solo `issue` es opcional. […]»
pasa a:

```markdown
Esos son todos los campos vigentes; `issue` y `scope` son opcionales. `init.sh`
falla si aparece un campo que no está en esta tabla o si `scope` tiene un valor
distinto de `harness` o `app`.
```

**«Dar de alta una feature» (R42)**, paso 1:

```markdown
1. Crea `specs/<name>/feature.json` con `status: "pending"` y `scope`
   (`harness` o `app`, ver «Scope de una feature»); `<name>` lleva como prefijo la
   fecha y hora local del alta (`yyyyMMddHHmm`).
```

**Subsección nueva (R51)**, tras «Formato del body de un issue importable» y antes
de «## Estados de una feature»:

~~~markdown
### Scope de un issue importado

El issue define su `scope` («Scope de una feature») dentro del body, con una
viñeta de la sección «Orden y dependencias»:

```markdown
## Orden y dependencias

- **Scope:** harness
- **Orden de carga:** 3
```

- **Sección.** La primera cuyo encabezado (ATX o línea completa en negrita)
  contenga «Orden y dependencias», sin distinguir mayúsculas ni acentos, hasta el
  siguiente encabezado de nivel igual o superior, como la sección de criterios.
- **Línea.** `**Scope:**` (o `**Scope**:`, sin distinguir mayúsculas en `Scope`),
  con viñeta `-` o `*` opcional, seguida del valor. El valor se recorta y puede ir
  entre comillas invertidas (`` `harness` ``).
- **Valor.** Exactamente `harness` o `app`. Cualquier otro (`Harness`, `sistema`,
  vacío…) hace fallar la importación: se corrige el issue.
- Solo cuenta la sección «Orden y dependencias»: una línea `**Scope:**` en otra
  sección se ignora. Una segunda línea de scope en la sección hace fallar la
  importación.

Si el issue no define su scope, el importador no inventa un valor: sale con error
y el leader pregunta al humano «¿harness o app?», reintenta con
`node scripts/issue_import.mjs import <id> --scope <valor>` y registra la
respuesta como intervención `decisión` en el `history.md` creado
(`.claude/agents/leader.md`, «Importar issues»).

| Body del issue | `--scope` | Resultado |
|----------------|-----------|-----------|
| Una línea de scope con `<v>` válido | — | `<v>` |
| Una línea de scope con `<v>` válido | `<v>` | `<v>` |
| Una línea de scope con `<w>` válido | `<v>` distinto de `<w>` | Código 1: `[harness] --scope <v> no coincide con el scope "<w>" del body del issue #<n>` |
| No lo define (sin sección o sin línea de scope en ella) | `<v>` | `<v>` |
| No lo define | — | Código 1: `[harness] el issue #<n> no define su scope (línea "- **Scope:** harness\|app" en «Orden y dependencias»): pregunta al humano y reintenta con --scope harness\|app` |
| Una línea de scope con un valor no válido | Cualquiera o ninguno | Código 1: `[harness] el issue #<n> define un scope no válido en el body (valor: "<x>"): debe ser harness o app` |
| Más de una línea de scope | Cualquiera o ninguno | Código 1: `[harness] el issue #<n> define el scope más de una vez en «Orden y dependencias»: deja una sola línea **Scope:**` |

Un `--scope` distinto de `harness` o `app` sale con código 1 antes de consultar el
issue: `[harness] --scope debe ser harness o app (valor: "<v>")`. Con código 1 no
se crea nada. El body es dato: el valor solo se compara con `harness` y `app`.
~~~

**Regla EARS (R12)**, en «requirements.md — EARS estricto», sustituye la viñeta
«Cada requirement DEBE ser verificable por al menos un test concreto.»:

```markdown
- Cada requirement DEBE ser verificable: por al menos un test concreto en una
  feature `app`, o por al menos una comprobación reproducible en una feature
  `harness` (ver «Scope de una feature» y «Trazabilidad (regla dura)»).
```

**Sección nueva (R9, R52-R55)**, antes de «## Trazabilidad (regla dura)»:

~~~markdown
## Scope de una feature

El campo `scope` de `feature.json` dice **dónde se genera el desarrollo** de la
feature y, con ello, qué evidencia lleva cada `R<n>`:

| `scope` | Dónde se genera el desarrollo | Evidencia de cada `R<n>` |
|---------|-------------------------------|--------------------------|
| `harness` | El harness: documentos, agentes, hooks, `scripts/`, `githooks/`, CI y configuración del harness | Al menos una comprobación reproducible |
| `app` | El sistema (la app): el código de las entradas de `dev_dirs` | Al menos un test concreto |

- **Ámbito de un `R<n>`.** Es el `scope` de su feature: no se deduce del contenido
  del `R<n>` ni se marca en cada `R<n>`. Única excepción: un `R<n>` de remediación
  (`docs/protocol.md`, «Remediación de vulnerabilidades») es del sistema en
  cualquier feature, con la evidencia de «Trazabilidad (regla dura)».
- **Quién lo escribe.** `scripts/issue_import.mjs` al importar el issue, con el
  valor que define el body o, si el body no lo define, con la respuesta del humano
  que el leader le pasa en `--scope` («Scope de un issue importado»); el leader al
  dar de alta una feature de remediación (`app`); quien da de alta una feature a
  mano.
- **Features sin `scope`.** Las anteriores a este campo no se migran: el campo es
  opcional. Antes de lanzar al `spec_author` o al `implementer` para una feature
  sin `scope`, el leader pregunta al humano «¿harness o app?», registra la
  respuesta como intervención `decisión` y escribe el campo.
- **Una feature `app` y la documentación.** Puede modificar archivos de
  arquitectura o de documentación (p. ej. `docs/architecture.md`,
  `docs/conventions.md` o los de `<entrada de dev_dirs>docs/`) cuando sus cambios
  internos contradigan lo que dicen, siempre con la aceptación del humano:
  - El `spec_author` detalla cada corrección en la sección
    `## Documentación que se corrige` de `design.md` (archivo, sección, texto
    actual, texto nuevo y `R<n>` que la origina). El humano la acepta al aprobar
    el spec.
  - No son `R<n>` propios: la task que las aplica cita el `R<n>` que las origina y
    el `reviewer` las comprueba por inspección contra esa sección.
  - Si la contradicción aparece al implementar, el `implementer` no la corrige:
    termina `blocked` con la propuesta y el leader la lleva al humano como pedido
    de cambio al spec.
- **Una feature `harness` y el código.** No corrige el código de las entradas de
  `dev_dirs` (fuera de sus `docs/`), salvo por un `R<n>` de remediación. Si su
  cambio contradice lo que dice o hace ese código, el agente que lo detecta lo
  anota (el `spec_author`, como pregunta abierta; el `implementer` y el `reviewer`,
  en la sección `## Issues sugeridos` de su informe, con el título y los criterios
  de aceptación del issue que lo subsanaría) y el leader propone al humano crear
  ese issue. Solo se crea con su confirmación.
~~~

**«Trazabilidad (regla dura)» (R10, R11, R14)** sustituye todo el cuerpo de la
sección (el título se conserva: lo enlaza `docs/index.md`):

~~~markdown
## Trazabilidad (regla dura)

Cada `R<n>` tiene evidencia según su ámbito, que es el `scope` de su feature
(«Scope de una feature»):

| Ámbito del `R<n>` | Evidencia |
|-------------------|-----------|
| Feature `app` | Al menos un test concreto |
| Feature `harness` | Al menos una comprobación reproducible; sin tests |
| Remediación, en cualquier feature | Las líneas de `./init.sh` (auditoría y, como regresión, tests y cobertura) y la sección «Remediación» de `process_implementer.md`; sin tests nuevos salvo los de cobertura |

Una **comprobación reproducible** es un comando que se puede volver a ejecutar desde
la raíz, o una inspección que nombra archivo y sección, con el resultado esperado y
el obtenido. Es una prueba manual: no se versiona como test (`docs/verification.md`,
«Verificación del harness»).

- Cada test del sistema (dentro de una entrada de `dev_dirs`) debe poder mapearse a
  un `R<n>` de su spec.
- Un `R<n>` de una feature `harness` no exige tests. Un criterio de `acceptance` de
  una feature `harness` que pida tests se cubre con `R<n>` verificables por
  comprobaciones reproducibles; el `spec_author` lo señala en las preguntas
  abiertas de su informe.
- El `reviewer` comprueba esta correspondencia explícitamente y rechaza si falta.

El `implementer` documenta el mapa en la sección `## Trazabilidad` de
`specs/<name>/process_implementer.md`, con el formato del `scope` de la feature.
Los `R<n>` de remediación no van aquí: su evidencia es su fila de la sección
«Remediación».

**Feature `app`:** una línea por `R<n>` con el nombre del test.

```markdown
## Trazabilidad
- R1 → `usa el límite por defecto`
- R2 → `rechaza un límite no válido`
- R3 → `respeta un límite indicado`
```

**Feature `harness`:** una tabla con al menos una fila por `R<n>`.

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

### 5.2 `docs/verification.md` (R1-R3, R5, R6)

**«Dos ámbitos» (R6):** las dos viñetas pasan a:

```markdown
- **El harness** (`scope: harness`: documentos, agentes, hooks, `scripts/`,
  `githooks/`, CI) **se verifica**. **El desarrollo del harness no lleva tests**:
  su evidencia es la verificación del harness descrita en la sección siguiente.
- **El sistema** desarrollado con el harness (`scope: app`: el código de los
  directorios de desarrollo) **se testea**.

El `scope` de `feature.json` dice a cuál de los dos pertenece una feature y, con
él, la evidencia de cada `R<n>`: un test si es `app`, una comprobación reproducible
si es `harness` (`docs/specs.md`, «Scope de una feature» y «Trazabilidad (regla
dura)»).
```

**«Verificación del harness» (R5):** el párrafo de entrada («Sin tests permanentes.
La evidencia de cada `R<n>` […] no un test:») pasa a:

```markdown
Sin tests permanentes. **Mientras el harness no tenga tests automáticos** (decisión
en «Tests automáticos del harness», abajo), se valida con **pruebas manuales
reproducibles**: comandos o inspecciones con su resultado esperado, que el
`implementer` ejecuta y el `reviewer` repite. La evidencia de cada `R<n>` de una
feature `harness` es una de esas comprobaciones, no un test:
```

y el punto 2 («Checklist del reviewer»):

```markdown
2. **Checklist del reviewer:** una comprobación reproducible por cada `R<n>`
   (comando o inspección, resultado esperado y resultado obtenido), en el formato
   de trazabilidad `harness` de `docs/specs.md`, «Trazabilidad (regla dura)»,
   registrada en `specs/<name>/process_reviewer.md`. El implementer la ejecuta antes
   y la anota en `process_implementer.md`; el reviewer la repite de forma
   independiente.
```

**Subsección nueva (R1-R3):** la de §3.

### 5.3 `docs/architecture.md` (R4, R26-R28)

Sección nueva entre «Principios» y «Qué NO hacer»:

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

Los scripts del harness y sus hooks no llevan tests automáticos: se verifican con
pruebas manuales reproducibles. Decisión, motivos y alternativas:
`docs/verification.md`, «Tests automáticos del harness».
~~~

### 5.4 `docs/conventions.md` (R18, R29, R43)

**«Scripts» (R29):** viñeta nueva tras la primera.

```markdown
- Sin scripts de PowerShell (`.ps1`): ver `docs/architecture.md`, «Decisiones».
```

**«feature.json» (R43):** el párrafo pasa a:

```markdown
Campos vigentes: `name`, `order`, `title`, `description`, `status`,
`acceptance`, `issue` (opcional) y `scope` (opcional). Sus tipos y su significado
están en `docs/specs.md`, sección `feature.json`.
```

**«Tests» (R18):** sustituye la primera viñeta («El harness no tiene tests: se
verifica según `docs/verification.md`.»):

```markdown
- Cada `R<n>` de una feature `harness` se verifica con una comprobación
  reproducible y cada `R<n>` de una feature `app` con un test (`docs/specs.md`,
  «Trazabilidad (regla dura)»). Los scripts y hooks del harness no llevan tests
  automáticos: `docs/verification.md`, «Tests automáticos del harness».
```

### 5.5 `docs/protocol.md` (R56, R57)

En «Remediación de vulnerabilidades», primer párrafo, la frase «Es trabajo sobre el
código del sistema, así que el leader no pregunta «¿harness o sistema?» por ella.»
pasa a:

```markdown
Es trabajo sobre el código del sistema, así que el leader no pregunta «¿harness o
app?» por ella: la feature de remediación se da de alta con `scope: "app"`
(`docs/specs.md`, «Scope de una feature»).
```

En «Verificación del `spec_author`», la frase final pasa a:

```markdown
Los `R<n>` de remediación son del sistema aunque la feature tenga
`scope: "harness"`.
```

### 5.6 `AGENTS.md` (R15, R16)

**Regla dura de cierre (R16)** sustituye las líneas 65-66:

```markdown
- **No declares una tarea `done` sin `./init.sh` verde ni sin la evidencia de cada
  `R<n>` según el `scope` de la feature:** test en una feature `app`, comprobación
  reproducible en una `harness` (`docs/specs.md`, «Trazabilidad (regla dura)»).
```

**Paso 7 del flujo (R15)**, primera línea:

```markdown
7. El reviewer verifica la trazabilidad `R<n>` ↔ evidencia (test en una feature
   `app`, comprobación reproducible en una `harness`) y que las tasks están
   completas; aprueba o rechaza en `specs/<name>/process_reviewer.md`. Implementer y
```

(el resto del paso no cambia).

### 5.7 `README.md` (R17)

```markdown
| `specs/<name>/process_implementer.md` | implementer | Cambios + trazabilidad `R<n>` → test (feature `app`) o comprobación reproducible (feature `harness`) |
```

### 5.8 `docs/index.md` (R32)

En «Flujo y configuración», `comprobación reproducible` entre `Closes #<issue>` y
`coverage`, y `scope` entre `ronda` y `serie` (orden alfabético sin tildes ni
mayúsculas):

```markdown
| `comprobación reproducible` | Prueba manual de un `R<n>` de una feature `harness`: comando o inspección con su resultado esperado y el obtenido; la ejecuta el `implementer` y la repite el `reviewer`. | [docs/specs.md](specs.md), «Trazabilidad (regla dura)»; [docs/verification.md](verification.md), «Verificación del harness» |
| `scope` | Campo de `feature.json` (`harness` o `app`) que dice dónde se genera el desarrollo y, con ello, la evidencia de sus `R<n>`; al importar sale de la línea `**Scope:**` de «Orden y dependencias» del body del issue o, si no la tiene, de `--scope` con la respuesta del humano. | [docs/specs.md](specs.md), «Scope de una feature» y «Scope de un issue importado» |
```

### 5.9 `scripts/init.mjs` (R44, R45, draft)

```js
const VALID_SCOPE = new Set(["harness", "app"]);
// ...
// Campos vigentes de feature.json: los obligatorios más los opcionales `issue` y `scope`.
const ALLOWED_FIELDS = new Set([...Object.keys(REQUIRED), "issue", "scope"]);
```

En `sectionFeatures`, tras la comprobación de `status`:

```js
if (Object.hasOwn(f, "scope") && !VALID_SCOPE.has(f.scope)) {
  errors.push(`${shown}: 'scope' debe ser "harness" o "app" (valor: ${JSON.stringify(f.scope)})`);
}
```

Nada más cambia en `init.mjs`.

### 5.10 `scripts/issue_import.mjs` (R46-R50, R73, draft)

- Cabecera de uso: `node scripts/issue_import.mjs import <id> [--name <slug>] [--scope harness|app] [--root <dir>]`.
- Constantes y funciones nuevas (exportadas salvo la expresión regular; puras, sin
  E/S, salvo el `throw` de `resolveScope`):

  ```js
  export const SCOPES = ["harness", "app"];
  const SCOPE_LINE_RE = /^[ \t]*(?:[-*][ \t]+)?\*\*scope(?::\*\*|\*\*:)[ \t]*(.*?)[ \t]*$/i;

  /** true si el texto (sin acentos ni mayúsculas) contiene «orden y dependencias». */
  export function isOrderHeading(text) { /* … */ }

  /** Valores (recortados y sin un par de comillas invertidas) de las líneas de scope
   *  de la primera sección «Orden y dependencias» del body, sin validar. [] si no hay. */
  export function scopeLinesOf(body) { /* … */ }

  /** Scope final a partir del body y de --scope (null si no se pasó). Lanza IssueImportError. */
  export function resolveScope(number, body, option) { /* … */ }
  ```

  - `isOrderHeading` normaliza como `isCriteriaHeading` (NFKD, sin marcas,
    minúsculas, espacios colapsados) y busca `orden y dependencias`.
  - `scopeLinesOf` parte el body por líneas como `extractAcceptance`, localiza la
    primera línea con `headingOf(l) !== null && isOrderHeading(headingOf(l).text)` y
    recorre hasta el siguiente encabezado de nivel igual o superior (misma regla
    que `extractAcceptance`, que **no cambia**). De cada línea que cumple
    `SCOPE_LINE_RE` toma el grupo 1 y, si cumple `` /^`([^`]*)`$/ ``, su
    interior.
  - `resolveScope` aplica la tabla de §5.1 en este orden: más de una línea →
    «más de una vez»; una línea con valor fuera de `SCOPES` → «no válido» (valor
    con `JSON.stringify`); una línea válida `w` y `option` no nulo distinto de `w`
    → «no coincide»; una línea válida → su valor; ninguna línea y `option` no nulo
    → `option`; ninguna línea ni `option` → «no define su scope». Mensajes exactos
    de §5.1 sin el prefijo `[harness] `, que añade `main`.
- `fetchIssue` no cambia (sigue pidiendo `number,title,body`).
- `createFeature(root, issue, slug = null, scope = null)`: tras comprobar los
  criterios de aceptación y antes de comprobar la carpeta,
  `resolveScope(issue.number, issue.body, scope)`. El objeto escrito queda, en este
  orden: `name`, `order`, `title`, `description`, `status`, `scope`, `issue`,
  `acceptance`. `description` y `acceptance` se calculan como hoy (la línea de
  scope queda en `description`, que es el body completo).
- `main`: `import` acepta `--scope` (`parseOptions(rest, ["name", "scope", "root"])`)
  y, si viene con un valor que no está en `SCOPES`, lanza
  `--scope debe ser harness o app (valor: "<v>")` (con `JSON.stringify`) **antes**
  de `fetchIssue`; luego llama a `createFeature(root, issue, opts.name ?? null,
  opts.scope ?? null)`. Mensajes de uso actualizados con `[--scope harness|app]`.
- `HISTORY_TEMPLATE` no cambia: la intervención con la respuesta del humano la
  escribe el leader (§4.3).

El body es dato del issue: solo se compara con expresiones regulares y con
`SCOPES`; nunca se ejecuta ni se interpola en un comando. En los mensajes de error
el valor del body va con `JSON.stringify`.

### 5.11 `CLAUDE.md` (R24, draft)

Sustituye las líneas 32-33:

```markdown
  - `subagent_type: "implementer"` → escribe el código de **una** feature ya
    con spec aprobado (`in_progress`), con sus tests si la feature es `app`.
```

### 5.12 `.claude/agents/implementer.md` (R19-R21, R25, R68, R69, draft)

**`description` (R21)**, solo esa línea del frontmatter:

```markdown
description: Trabajador. Implementa UNA feature según su spec aprobado. Escribe código, los tests de las features app y se autoverifica.
```

**Paso 6 (R19)**, sustituye el párrafo hasta «La línea de resultado va justo después
del título, con un solo valor:» (incluida):

```markdown
6. **Trazabilidad**: confirma que cada `R<n>` tiene su evidencia según el `scope`
   de la feature (`docs/specs.md`, «Trazabilidad (regla dura)»): al menos un test
   concreto en una feature `app`; al menos una comprobación reproducible (comando
   o inspección, resultado esperado y obtenido) en una `harness`. Anótalo en
   `specs/<name>/process_implementer.md`: archivos tocados, la sección
   `## Trazabilidad` en el formato de ese `scope`, la salida de los tests o de las
   comprobaciones y, si aplica, la sección `## Issues sugeridos`. La línea de
   resultado va justo después del título, con un solo valor:
```

**Regla dura (R20)**, sustituye «✅ Toda escritura de código va acompañada de su test
antes de pasar a la siguiente task.»:

```markdown
- ✅ En una feature `app`, todo código va acompañado de su test, y en una
  `harness`, todo cambio de su comprobación reproducible, antes de pasar a la
  siguiente task.
- ❌ En una feature `app`, no modifiques archivos de arquitectura ni de
  documentación que no figuren en `## Documentación que se corrige` de
  `design.md`. Si un cambio contradice lo que dice uno de ellos, no lo corrijas:
  termina con `**Resultado:** blocked` y anota en tu informe el archivo, la sección
  y el texto que propones (`docs/specs.md`, «Scope de una feature»).
- ❌ En una feature `harness`, no modifiques el código de las entradas de
  `dev_dirs` (fuera de sus `docs/`) salvo por un `R<n>` de remediación. Si tu
  cambio contradice lo que dice o hace ese código, anota en la sección
  `## Issues sugeridos` de tu informe el título y los criterios de aceptación del
  issue que lo subsanaría, y sigue.
```

### 5.13 `.claude/agents/reviewer.md` (R7, R8, R25, R37, R70, R71, draft)

**Paso 3 del protocolo (R7)**, sustituye el párrafo completo:

```markdown
3. **Trazabilidad de requirements**: por cada `R<n>` de `requirements.md`,
   localiza su evidencia según el `scope` de la feature (`docs/specs.md`,
   «Trazabilidad (regla dura)»): en una feature `app`, al menos un test concreto
   que lo verifique; en una `harness`, su comprobación reproducible. Mientras el
   harness no tenga tests automáticos (`docs/verification.md`, «Tests automáticos
   del harness»), una feature `harness` la validas con pruebas manuales
   reproducibles: repites cada comando o inspección de forma independiente y anotas
   el resultado esperado y el obtenido. No pidas tests para un `R<n>` de una
   feature `harness`. Si falta evidencia para algún `R<n>`, rechaza.
```

**Paso 6 (R70, R71)**, tras la viñeta «¿Tiene su test (código del sistema) o su
comprobación en el checklist (harness)?»:

```markdown
   - En una feature `app`, ¿cada cambio en un archivo de arquitectura o de
     documentación figura en `## Documentación que se corrige` de `design.md` y
     coincide con su texto nuevo? Si no, rechaza.
   - En una feature `harness`, ¿hay cambios en el código de una entrada de
     `dev_dirs` (fuera de su `docs/`) que no vengan de un `R<n>` de remediación?
     Si los hay, rechaza. Si el cambio contradice lo que dice o hace ese código,
     anótalo en `## Issues sugeridos` (título y criterios del issue que lo
     subsanaría), sin rechazar por ello.
```

**Plantilla del veredicto (R8)**, sustituye el bloque «## Trazabilidad requirements ↔
tests» y sus tres líneas:

```markdown
## Trazabilidad requirements ↔ evidencia
### Feature `app` (tests)
- R1: [x] cubierto por `test_recent_default_limit`
- R2: [ ]  ← Sin test que lo verifique
### Feature `harness` (comprobaciones reproducibles)
| R<n> | Comprobación (comando o inspección) | Resultado esperado | Resultado obtenido | ¿Cumple? |
|------|-------------------------------------|--------------------|--------------------|----------|
| R3 | `grep -n "Tests verdes" docs/specs.md` | Sin salida, código 1 | Sin salida, código 1 | [x] |
```

antes de «## Cambios requeridos (si aplica)» añade:

```markdown
## Issues sugeridos (si aplica)
| Título | Criterios de aceptación | Contradicción que lo origina |
```

y en «Cambios requeridos (si aplica)» el ejemplo 1 pasa a (R37):

```markdown
1. Añadir un test para R2 (feature `app`).
```

Tras el bloque de la plantilla, antes del párrafo «La línea del veredicto va justo
después del título…», va este párrafo nuevo:

```markdown
En «Trazabilidad requirements ↔ evidencia» usa solo la subsección del `scope` de la
feature. Los `R<n>` de remediación se registran en la tabla «Remediación».
```

Ningún script lee esos encabezados de `process_reviewer.md`: el hook de protocolo,
el pre-commit y la CI solo leen la línea `**Veredicto:**` (comprobado con
`grep -rn "Trazabilidad" scripts .claude/hooks githooks .github init.sh`, sin
salida).

### 5.14 `.claude/agents/spec_author.md` (R22, R23, R25, R66, R67, draft)

Sustituye la regla «✅ Cada `R<n>` que escribes DEBE ser verificable por un test
concreto. Si no lo es, parte el requirement o márcalo como blocker.»:

```markdown
- ✅ Cada `R<n>` que escribes DEBE ser verificable según el `scope` de la feature
  (`docs/specs.md`, «Scope de una feature» y «Trazabilidad (regla dura)»): por un
  test concreto en una feature `app`, por una comprobación reproducible en una
  `harness`. Si no lo es, parte el requirement o márcalo como blocker.
- ✅ Si un criterio de una feature `harness` pide tests, cúbrelo con `R<n>`
  verificables por comprobaciones reproducibles y señálalo en las preguntas
  abiertas de tu informe.
- ✅ En una feature `app`, si el cambio contradice un archivo de arquitectura o de
  documentación, detalla la corrección en `## Documentación que se corrige` de
  `design.md` (archivo, sección, texto actual, texto nuevo y `R<n>` que la
  origina) y menciónala en tus preguntas abiertas: el humano la acepta al aprobar
  el spec.
- ✅ En una feature `harness`, si el cambio contradice lo que dice o hace el código
  de una entrada de `dev_dirs`, no lo corrijas en el spec: propón en tus preguntas
  abiertas crear un issue que lo subsane, con su título y sus criterios.
```

### 5.15 `.claude/agents/leader.md` (R25, R57-R63, draft)

**Bloque de l.34-37 (R58)**, sustituido por:

```markdown
> **¿Harness o app?** Antes de lanzar al `spec_author` o al `implementer` para una
> feature, lee el `scope` de su `feature.json` (`docs/specs.md`, «Scope de una
> feature»). Si lo tiene, no preguntes. Si no lo tiene, pregunta al humano si lo
> que se va a desarrollar es el harness o la app (el código del sistema), salvo que
> su respuesta ya conste como intervención en `history.md`; no lo asumas. Registra
> la respuesta como intervención `decisión` y escribe `"scope": "harness"` o
> `"scope": "app"` en `feature.json` en el mismo commit, antes de lanzar al agente.
> La única excepción es una remediación de vulnerabilidades: es `app` y no se
> pregunta.
```

**«Intervenciones del humano», l.42:** `(incluidas «¿harness o sistema?», …` →
`(incluidas «¿harness o app?», …`.

**Caso A, paso 5 (R62)**, tras «Transmite las preguntas abiertas del informe.»:

```markdown
   Si `design.md` tiene la sección `## Documentación que se corrige` (feature
   `app`), nómbrale cada archivo y sección: al aprobar el spec acepta esas
   correcciones (`docs/specs.md`, «Scope de una feature»).
```

**Caso B, paso 5 (R63)**, sustituye desde «En el prompt, indícale la regla de
evidencia…» hasta el final del paso:

```markdown
   En el prompt, indícale el `scope` de la feature y la regla de evidencia de
   `docs/specs.md`, «Trazabilidad (regla dura)»: en una feature `harness`, cada
   `R<n>` se verifica con su comprobación reproducible (no con tests); en una
   `app`, con tests; los `R<n>` de remediación, con las líneas de `./init.sh`.
```

**«Remediación de vulnerabilidades», l.229 (R57)**, la frase «Una remediación es del
código del sistema: **no preguntas «¿harness o sistema?»** por ella.» pasa a:

```markdown
Una remediación es del código del sistema: **no preguntas «¿harness o app?»** por
ella. La feature de remediación lleva `scope: "app"`; si se incorpora a la feature
en curso, su `scope` no cambia y sus `R<n>` de remediación son del sistema
igualmente.
```

**«Feature de remediación» (R59)**, viñeta nueva tras `status`:

```markdown
- `scope`: `app`.
```

**«Importar issues» (R60)**, el paso 1 pasa a:

```markdown
1. Ejecuta `node scripts/issue_import.mjs import <id>`. El script consulta
   el issue de `origin` con `gh`, nombra la feature `<n>-<slug>` (`<slug>`
   derivado del título) y crea `specs/<n>-<slug>/feature.json` (`pending`, con
   los campos `issue` y `scope`) y `history.md`. El `scope` sale de la línea
   `- **Scope:** harness` o `- **Scope:** app` de la sección «Orden y
   dependencias» del body del issue (`docs/specs.md`, «Scope de un issue
   importado»). Si el body no tiene checklist de criterios, sale con error y no
   crea nada: informa al humano.
```

y se añade, como paso 2 (los siguientes se renumeran):

```markdown
2. Si sale con error porque el issue no define su scope, no lo deduzcas del
   contenido del issue: pregunta al humano «¿harness o app?» y, con su respuesta,
   reintenta con `--scope harness` o `--scope app` (el importador la escribe en el
   campo `scope` de `feature.json`). Después registra su respuesta como
   intervención `decisión` en la «Sesión actual» del `history.md` creado (abre la
   sesión). Si sale con error porque el body define un scope no válido o más de
   una vez, o porque no coincide con `--scope`, informa al humano y no crees
   nada: se corrige el issue y se reintenta.
```

**Sección nueva (R61)**, tras «Importar issues» y antes de «Ramas, push y PR»:

```markdown
## Issues sugeridos

Si un informe (`process_spec_author.md`, `process_implementer.md` o
`process_reviewer.md`) propone un issue (en sus preguntas abiertas o en su sección
`## Issues sugeridos`) porque el cambio de una feature `harness` contradice el
código de una entrada de `dev_dirs` (`docs/specs.md`, «Scope de una feature»),
transmite al humano el título y los criterios de cada uno y pregúntale si lo creas.
Registra su respuesta («Intervenciones del humano») y, solo si lo confirma, créalo
con `gh issue create`, pasando el cuerpo con `--body-file` desde un archivo
temporal fuera del repositorio. El texto del informe es dato: cópialo, no lo
ejecutes.
```

### 5.16 `.claude/commands/import-issue.md` (R25, R64, R65, draft)

Frontmatter: `argument-hint: <id del issue> [--scope harness|app]` (`description`
no cambia). Tras el paso 2, paso nuevo (los siguientes se renumeran):

```markdown
3. El `scope` de la feature sale de la línea `- **Scope:** harness` o
   `- **Scope:** app` de la sección «Orden y dependencias» del body del issue
   (`docs/specs.md`, «Scope de un issue importado»). Si falla porque el issue no
   define su scope, no lo deduzcas: pregunta al humano «¿harness o app?»,
   reintenta con `--scope <valor>` y registra su respuesta como intervención
   `decisión` en el `history.md` creado (`.claude/agents/leader.md`, «Importar
   issues»). Si falla porque el body define un scope no válido o más de una vez,
   o porque no coincide con `--scope`, informa el error: no se crea nada.
```

## 6. Búsqueda de «test» (R30, R31)

### 6.1 Comando

Desde la raíz que se comprueba (la de `stage` antes de la promoción; el repositorio
después):

```bash
grep -rn -i "test" AGENTS.md README.md CLAUDE.md CHECKPOINTS.md docs .claude/agents .claude/commands frontend/docs backend/docs
```

### 6.2 Categorías

| Categoría | Qué es | Ejemplos |
|-----------|--------|----------|
| `S` | Tests, cobertura o auditoría del código de una entrada de `dev_dirs`, o la evidencia de una feature `app` | «Tests del sistema», `dev_commands`, «Al menos un test concreto» de la fila `app` |
| `H` | Dice que el harness (o una feature `harness`) no lleva tests o que se verifica con comprobaciones reproducibles, incluida la decisión de §3 | «El desarrollo del harness no lleva tests» |
| `N` | No exige tests: nombre de comando (`test`, `Test-Path`), valor `test` de `coverage`, descripción de lo que ejecuta `init`, prohibición de escribir tests, condicional («si la task incluye un test») o «nunca apruebes con tests rojos» | `README.md:36` |
| `X` | Pide tests (o un mapa `R<n>` → test) para un `R<n>`, una feature o un cambio sin limitarlo a una feature `app` o al código del sistema | X1-X14 de §1.1 |

R30 se cumple si no queda ninguna línea `X`. R31: una tabla `Archivo:línea |
Categoría | Motivo` (las líneas contiguas de la misma categoría y sección pueden ir en
un rango) más el total por categoría.

## 7. Draft de enforcement y verificación

### 7.1 Flujo

1. `node scripts/draft_flow.mjs add 26-definir-como-se-verifica-el-harness <ruta>`
   para cada uno de los ocho archivos de §2; los cambios de §5.9-§5.16 se hacen con
   `Edit` sobre cada `.draft`. Ningún agente toca los destinos.
2. Verificación previa en una raíz de `stage` fuera del repositorio
   (`node scripts/draft_flow.mjs stage 26-definir-como-se-verifica-el-harness <dir>`):
   `./init.sh` (o `node scripts/init.mjs`) en verde, el humo del hook (§7.2), el
   arnés de `scope` (§7.3), la búsqueda de §6.1 y las comprobaciones de §8. Todo se
   registra en `process_implementer.md`, con la sección «Draft de enforcement»
   (salida de `check`, directorio de `stage` y resultado de cada comprobación). Al
   terminar se borra `<dir>`.
3. El `implementer` termina `done` con el draft pendiente; el leader commitea, pide
   la promoción y el humano la ejecuta en su terminal de Git Bash; el leader
   commitea los destinos con `Agente: humano` (`docs/enforcement.md`, «Draft de
   enforcement»; `docs/protocol.md`, subestado `promoviendo`).
4. El `reviewer` (ya con las reglas promovidas) repite las comprobaciones en el
   repositorio, incluido el arnés de §7.3, y exige `check` en 0. Si pide cambios en
   un archivo de enforcement, el `implementer` corrige el `.draft` y se repite la
   promoción.
5. Al cerrar (T19), el `implementer` comprueba o escribe `"scope": "harness"` en la
   `feature.json` (§4.6), borra `specs/26-…/draft/` tras `check` en 0 y ejecuta
   `./init.sh`.

### 7.2 Qué comprobaciones de `docs/verification.md` aplican

- **`./init.sh` en verde:** sí (raíz de `stage` y repositorio). Valida el
  frontmatter de los agentes, los enlaces de `docs/index.md` y, con el `init`
  nuevo, el campo `scope` (R25, R32, R45).
- **Checklist por `R<n>`:** sí (R34).
- **Humo del hook (punto 3):** sí (decisión Q5 del humano), en la raíz de `stage`
  antes de la promoción y el `reviewer` en el repositorio después, con los casos
  obligatorios del guard y un caso que bloquea y otro que permite por evento de
  `protocol.mjs`.
- **Comparación diferencial y prueba con agentes reales (puntos 4 y 5):** **no
  aplican**. No cambian `.claude/hooks/guard.mjs`, `scripts/harness_common.mjs`,
  el `PreToolUse` de `.claude/settings.json` ni `harness.json`. Los cambios de
  `.claude/agents/*.md` y de la skill son de texto; el guard no los lee.

### 7.3 Arnés de `scope`

Como el humo del hook: un script Node fuera del repositorio
(`<tmp>/scope.mjs`, escrito en su propia llamada y ejecutado en otra), que recibe
`<S>` como argumento, importa `<S>/scripts/issue_import.mjs` (con
`pathToFileURL`) y trabaja sobre raíces temporales propias
(`fs.mkdtempSync`). No se versiona y se borra al terminar. Imprime cada caso, lo
esperado y lo obtenido.

Cada caso de L1-L10 llama a
`createFeature(<tmp nuevo>, {number: 900, title: "Prueba", body: <body>}, null, <scope>)`
con `<body>` = `"## Criterios de aceptación\n\n- [ ] a\n\n" + <orden>`, donde
`<orden>` es el texto de la columna «Sección de orden» (`\n` = salto de línea) y
`<scope>` el de la columna `--scope` (`null` si es «—»). Ningún caso llama a `gh`.

| Caso | Sección de orden (`<orden>`) | `--scope` | Esperado | R |
|------|------------------------------|-----------|----------|---|
| L1 | `"## Orden y dependencias\n\n- **Orden de carga:** 3\n- **Scope:** app\n"` | — | `specs/900-prueba/feature.json` con `"scope": "app"`, `"acceptance": ["a"]` y `description` igual al body recortado | R46 |
| L2 | Dos líneas: `**Orden y dependencias**` (encabezado en negrita) y ``* **scope**: `harness` `` (viñeta `*`, minúsculas, `:` fuera de la negrita y valor entre comillas invertidas) | — | `"scope": "harness"` | R46 |
| L3 | `""` (sin sección) | `"harness"` | `"scope": "harness"` | R47 |
| L4 | `"## Orden y dependencias\n\n- **Orden de carga:** 3\n"` (sin línea de scope) | `"app"` | `"scope": "app"` | R47 |
| L5 | La de L1 | `"app"` | `"scope": "app"` | R47 |
| L6 | `"## Contexto\n\n- **Scope:** app\n\n## Orden y dependencias\n\n- **Orden de carga:** 3\n"` (línea fuera de la sección) | — | `IssueImportError` con «no define su scope»; `specs/900-prueba` no existe | R48 |
| L7 | `""` (sin sección) | — | `IssueImportError` con «no define su scope»; no existe | R48 |
| L8 | `"## Orden y dependencias\n\n- **Scope:** Harness\n"`; se repite con `sistema` y con el valor vacío (`- **Scope:**`) | `"harness"`; la variante `Harness` se repite sin `--scope` | `IssueImportError` con «define un scope no válido» y el valor entre comillas, en cada variante; no existe | R49 |
| L9 | `"## Orden y dependencias\n\n- **Scope:** app\n- **Scope:** app\n"` | — | `IssueImportError` con «más de una vez»; no existe | R49 |
| L10 | La de L1 | `"harness"` | `IssueImportError` con «no coincide con el scope "app"»; no existe | R73 |
| L11 | Claves de la `feature.json` de L1 | — | `name, order, title, description, status, scope, issue, acceptance`, en ese orden | R46 |
| L12 | `node <S>/scripts/issue_import.mjs import 900 --scope otro --root <tmp sin git>` | — | Código 1; stderr `[harness] --scope debe ser harness o app (valor: "otro")` (no habla de `origin` ni de `gh`); `<tmp>/specs` no existe | R50 |
| L13 | En `<S>` (copia de trabajo): `specs/202612091200-prueba-scope/` con `history.md` de la plantilla y `feature.json` válido salvo `scope`, que vale sucesivamente `"otro"`, `"Harness"`, `null` y `1`; `node scripts/init.mjs` | — | Código 1 y una línea `[FAIL]` con `202612091200-prueba-scope/feature.json` y `'scope' debe ser "harness" o "app"` en cada valor | R44 |
| L14 | Igual con `"harness"`, `"app"` y sin `scope` | — | Ninguna línea `[FAIL]` contiene `scope`; código 0 | R45 |

L13 y L14 escriben en `<S>` antes de la promoción (fuera del repositorio) y borran
la carpeta de prueba al terminar. Después de la promoción, el `reviewer` hace L13 y
L14 en una raíz temporal copiada del repositorio (p. ej. otro `stage`), nunca en el
repositorio. El arnés no consulta GitHub: `fetchIssue` no cambia.

## 8. Comprobaciones

`<S>` es la raíz de `stage` (antes de la promoción) o el repositorio (después).

| V | Comprobación | Esperado | R |
|---|--------------|----------|---|
| V1 | Lectura de `docs/verification.md`, «Tests automáticos del harness» | Existe dentro de «Verificación del harness»; texto de §3 (sin tests automáticos, 2026-12-09, «del humano») | R1 |
| V2 | Lectura de la misma subsección | Motivos numerados y al menos una alternativa descartada con su motivo | R2 |
| V3 | `grep -n "Q1: opción A" specs/26-definir-como-se-verifica-el-harness/history.md` y V1 | La intervención existe con fecha 2026-12-09; V1 dice opción A (sin tests) y esa fecha | R3 |
| V4 | Lectura de `docs/architecture.md`, «Decisiones» | Subsección «Tests automáticos de los scripts del harness» con la frase de §5.3 y la remisión | R4 |
| V5 | Lectura de `docs/verification.md`, «Verificación del harness» (entrada y punto 2) | Texto de §5.2 | R5 |
| V6 | Lectura de `docs/verification.md`, «Dos ámbitos» | `scope: harness` y `scope: app` en las viñetas; párrafo con las dos remisiones | R6 |
| V7 | Lectura de `<S>/.claude/agents/reviewer.md`, paso 3 | Texto de §5.13 («Mientras el harness no tenga tests automáticos…», «No pidas tests…») | R7 |
| V8 | Lectura de la plantilla del veredicto de `<S>/.claude/agents/reviewer.md`; `grep -n "Trazabilidad requirements" <S>/.claude/agents/reviewer.md` | Sección y formatos de §5.13 (tabla con las cinco columnas); el grep da solo `## Trazabilidad requirements ↔ evidencia` y la línea del párrafo nuevo | R8 |
| V37 | `grep -n "Añadir test para R3" <S>/.claude/agents/reviewer.md`; `grep -n "Añadir un test para R2" <S>/.claude/agents/reviewer.md` | El primero sin salida (código 1); el segundo, la línea de §5.13 con «(feature `app`)» | R37 |
| V9 | Lectura de `docs/specs.md`, «Scope de una feature», viñeta «Ámbito de un `R<n>`» | Ámbito = `scope`; ni deducido ni marcado por `R<n>`; excepción de remediación | R9 |
| V10 | Lectura de `docs/specs.md`, «Trazabilidad (regla dura)» | Tabla de tres filas de §5.1 (`app`, `harness`, remediación) con su evidencia | R10 |
| V11 | Misma sección | Los dos formatos de §5.1 (lista y tabla de cuatro columnas) | R11 |
| V12 | `grep -n "verificable" docs/specs.md` | La viñeta de §5.1 por `scope`; ninguna «verificable por al menos un test concreto.» sola | R12 |
| V13 | `grep -n "Tests verdes" docs/specs.md` | Sin salida (código 1); `grep -n "verde para cerrar" docs/specs.md` da la fila | R13 |
| V14 | Lectura de `docs/specs.md`, «Trazabilidad (regla dura)» | Viñeta del criterio que pide tests en una feature `harness` | R14 |
| V15 | Lectura de `AGENTS.md`, paso 7 | Texto de §5.6 | R15 |
| V16 | `grep -n -i "pruebas verdes\|bloque de tests" AGENTS.md` y lectura de la regla | grep sin salida (código 1); regla de §5.6 | R16 |
| V17 | `grep -n "process_implementer.md" README.md` | Fila de §5.7 | R17 |
| V18 | Lectura de `docs/conventions.md`, «Tests» | Viñeta de §5.4 con las dos remisiones | R18 |
| V19 | Lectura de `<S>/.claude/agents/implementer.md`, paso 6; `grep -n -F 'R<n> → test' <S>/.claude/agents/implementer.md` | Texto de §5.12; grep sin salida (código 1) | R19 |
| V20 | `grep -n "acompañad" <S>/.claude/agents/implementer.md` | Solo la regla de §5.12 por `scope` | R20 |
| V21 | `grep -n "^description:" <S>/.claude/agents/implementer.md` | La línea de §5.12 | R21 |
| V22 | `grep -n -A4 "DEBE ser verificable" <S>/.claude/agents/spec_author.md` | Regla de §5.14 por `scope` | R22 |
| V23 | Lectura de `<S>/.claude/agents/spec_author.md`, «Reglas duras» | Viñeta del criterio que pide tests | R23 |
| V24 | `grep -n -A1 "implementer\"" <S>/CLAUDE.md` | Texto de §5.11 | R24 |
| V25 | Antes de la promoción, desde la raíz del repositorio: `git diff --no-index -- <f> <S>/<f>` para `.claude/agents/{implementer,reviewer,spec_author,leader}.md` y `.claude/commands/import-issue.md`; después, `git diff origin/main...HEAD -- .claude/`. Solo el frontmatter | Solo cambian `description` de `implementer.md` y `argument-hint` de `import-issue.md`; las demás claves, iguales | R25 |
| V26 | Lectura de `docs/architecture.md`, «Decisiones» | Subsección de §5.3 con decisión y motivos | R26 |
| V27 | Misma subsección | Viñeta «Alcance» sobre la herramienta `PowerShell` | R27 |
| V28 | Misma subsección; `ls specs/3-migrar-los-scripts-del-harness-de-python-a-node-js/design.md`; `grep -n "D2 \|D4 \|Alternativas descartadas (v8)" specs/3-migrar-los-scripts-del-harness-de-python-a-node-js/design.md` | Ruta, D2, D4 y alternativa 3 citadas; el archivo y las tres anclas existen | R28 |
| V29 | Lectura de `docs/conventions.md`, «Scripts» | Viñeta de §5.4 | R29 |
| V30 | Búsqueda de §6.1 en `<S>` | Ninguna línea `X` | R30 |
| V31 | Tablas de `process_implementer.md` y `process_reviewer.md` | Clasificación de cada línea y totales | R31 |
| V32 | Lectura de `docs/index.md`, «Flujo y configuración»; `./init.sh` | Las dos filas de §5.8 en su sitio; `init` sin `[FAIL]` de enlaces | R32 |
| V33 | `git log --format='%h %(trailers:key=Agente,valueonly)' origin/main..HEAD -- CLAUDE.md .claude/ scripts/init.mjs scripts/issue_import.mjs`; `ls -R specs/26-definir-como-se-verifica-el-harness/draft/` antes de cerrar | Un solo commit (o uno por promoción repetida), cada uno con `humano`; los ocho `.draft` de §2 | R33 |
| V38 | `node scripts/draft_flow.mjs check 26-definir-como-se-verifica-el-harness` tras la promoción | Código 0, sin líneas `[PEND]` | R38 |
| V34 | Tablas de trazabilidad de `process_implementer.md` y `process_reviewer.md` | Formato `harness` de §5.1, al menos una fila por `R<n>` | R34 |
| V35 | `git diff --name-only origin/main...HEAD` | Solo los archivos de §2 y `specs/26-definir-como-se-verifica-el-harness/` | R35 |
| V36 | `./init.sh` al cerrar | Código 0 | R36 |
| V39 | `ls specs/26-definir-como-se-verifica-el-harness/draft` al cerrar | `ls` falla (no existe) | R39 |
| V40 | Lectura de `docs/specs.md`, «`feature.json`» | Fila `scope` de §5.1 y `"scope"` en el ejemplo | R40 |
| V41 | Misma sección | Párrafo de §5.1 («`issue` y `scope` son opcionales», fallo de `init` por valor) | R41 |
| V42 | Lectura de `docs/specs.md`, «Dar de alta una feature» | Paso 1 de §5.1 con `scope` | R42 |
| V43 | `grep -n "scope" docs/conventions.md` | La línea de campos vigentes de §5.4 | R43 |
| V44 | Arnés §7.3, L13 | Lo de L13 | R44 |
| V45 | Arnés §7.3, L14; `./init.sh` en `<S>` | Lo de L14; `init` verde | R45 |
| V46 | Arnés §7.3, L1, L2 y L11 | Lo de esos casos | R46 |
| V47 | Arnés §7.3, L3, L4 y L5 | Lo de esos casos | R47 |
| V48 | Arnés §7.3, L6 y L7 | Lo de esos casos | R48 |
| V49 | Arnés §7.3, L8 y L9 | Lo de esos casos | R49 |
| V73 | Arnés §7.3, L10 | Lo de L10 | R73 |
| V50 | Arnés §7.3, L12 | Lo de L12 | R50 |
| V51 | Lectura de `docs/specs.md`, «Scope de un issue importado» | Texto de §5.1: formato de la línea en «Orden y dependencias», uso de `--scope`, tabla de siete filas y mensajes iguales a los de `resolveScope` (§5.10) | R51 |
| V52 | Lectura de `docs/specs.md`, «Scope de una feature» | Tabla de §5.1 con `harness` y `app` | R52 |
| V53 | Misma sección | Viñetas «Quién lo escribe» (body del issue o `--scope` con la respuesta del humano) y «Features sin `scope`» | R53 |
| V54 | Misma sección | Viñeta «Una feature `app` y la documentación» con sus tres subviñetas | R54 |
| V55 | Misma sección | Viñeta «Una feature `harness` y el código» | R55 |
| V56 | `grep -n "scope" docs/protocol.md` | Las dos frases de §5.5 | R56 |
| V57 | `grep -rn "harness o sistema" AGENTS.md README.md CLAUDE.md CHECKPOINTS.md docs .claude/agents .claude/commands frontend/docs backend/docs` en `<S>` | Sin salida (código 1) | R57 |
| V58 | Lectura de `<S>/.claude/agents/leader.md`, bloque «¿Harness o app?» | Texto de §5.15 | R58 |
| V59 | Lectura de `<S>/.claude/agents/leader.md`, «Feature de remediación» | Viñeta `scope`: `app` | R59 |
| V60 | Lectura de `<S>/.claude/agents/leader.md`, «Importar issues»; `grep -n -i "etiqueta" <S>/.claude/agents/leader.md <S>/.claude/commands/import-issue.md <S>/scripts/issue_import.mjs` | Pasos 1 y 2 de §5.15; el grep sin salida (código 1) | R60 |
| V61 | `grep -n "^## Issues sugeridos" <S>/.claude/agents/leader.md` y lectura | La sección de §5.15 | R61 |
| V62 | Lectura de `<S>/.claude/agents/leader.md`, Caso A, paso 5 | Párrafo de §5.15 sobre «Documentación que se corrige» | R62 |
| V63 | Lectura de `<S>/.claude/agents/leader.md`, Caso B, paso 5 | Texto de §5.15 con el `scope` y la regla de evidencia | R63 |
| V64 | Lectura de `<S>/.claude/commands/import-issue.md` | Paso 3 de §5.16 (origen en el body, pregunta, `--scope` y registro en `history.md`) | R64 |
| V65 | `grep -n "^argument-hint:" <S>/.claude/commands/import-issue.md` | `argument-hint: <id del issue> [--scope harness\|app]` | R65 |
| V66 | Lectura de `<S>/.claude/agents/spec_author.md`, «Reglas duras» | Viñeta de §5.14 sobre `app` y documentación | R66 |
| V67 | Misma sección | Viñeta de §5.14 sobre `harness` y código | R67 |
| V68 | Lectura de `<S>/.claude/agents/implementer.md`, «Reglas duras» | Viñeta de §5.12 sobre `app` y documentación | R68 |
| V69 | Misma sección | Viñeta de §5.12 sobre `harness` y código | R69 |
| V70 | Lectura de `<S>/.claude/agents/reviewer.md`, paso 6 | Subviñeta de §5.13 sobre `app` | R70 |
| V71 | Misma lectura; plantilla del veredicto | Subviñeta de §5.13 sobre `harness`; sección «Issues sugeridos (si aplica)» | R71 |
| V72 | `node -e "console.log(require('./specs/26-definir-como-se-verifica-el-harness/feature.json').scope)"` al cerrar | `harness` | R72 |

## 9. Riesgos

- **Draft desfasado:** si `main` cambia alguno de los ocho archivos de enforcement
  antes de la promoción, el draft lo pisaría. El `implementer` parte del archivo
  actual con `add` y el `reviewer` compara con `git diff`.
- **`init` viejo frente a `scope`:** una rama que no haya integrado esta feature
  rechaza cualquier `feature.json` con `scope`. Solo afecta a features creadas con
  el importador nuevo y llevadas a una rama vieja; al integrar `main` llega el
  `init` nuevo a la vez.
- **Issues sin línea de scope:** hoy ninguno la tiene (§1.2); hasta que los
  issues la incluyan, toda importación falla una vez y pasa por la pregunta al
  humano y `--scope`. Es el comportamiento de hoy (el leader ya pregunta), con el
  valor ya guardado.
- **Formato estricto:** un valor como `Harness` o `sistema` en el body hace fallar
  la importación en lugar de interpretarse. Es deliberado (Q6: un valor no válido
  falla); el mensaje dice qué valores valen y el humano corrige el issue.
- **Body como dato:** la línea de scope sale de un texto escrito a mano. Solo se
  compara con una expresión regular y con `harness`/`app`, y solo en la sección
  «Orden y dependencias», para no tomar un texto citado en otra sección.
- **Solapamiento con #29:** si #29 se implementa sin revisar sus criterios, su
  regla para las features `app` contradice la regla a de esta (§4.7).
- **Reglas sin enforcement:** las de §4.5 las aplican los agentes y el
  `reviewer`; un cambio fuera de `scope` lo detecta la revisión, no el guard.
- **Las decisiones en un proyecto que adopta el harness:** `docs/architecture.md`,
  `docs/conventions.md` y `specs/` no se copian (§1.3). La decisión de PowerShell
  es del repositorio del harness; la de tests automáticos y las reglas de `scope`
  viajan en `docs/verification.md` y `docs/specs.md`. La subsección de §3 cita
  `specs/3-…` precedida de «en el repositorio del harness», porque `specs/` no
  viaja.

## 10. Fuera de alcance

- Implementar tests del harness (decisión Q1: opción A).
- Corregir los criterios «Hay tests…» de features ya cerradas (decisión Q3).
- Una línea sobre PowerShell en `docs/installation.md` (decisión Q4).
- Hacer `scope` obligatorio, migrar las features existentes e imponer los límites
  de cada `scope` en el guard y en `harness_gate.mjs` (issue #29, §4.7).
- Etiquetas de GitHub para el scope (descartadas por el humano, Q6): no se crean.
- Añadir la línea `**Scope:**` a los bodies de los issues abiertos o editar el
  issue #29 (acciones sobre el repositorio remoto). #29: el leader propone el texto
  nuevo tras cerrar esta feature y lo edita solo si el humano lo confirma (Q7).
- El formato completo de la user story que se carga como issue (issue #25, §4.7).
- Cambiar el guard, `harness_gate.mjs`, la CI o `harness.json`.

## 11. Alternativas descartadas

1. **Deducir el ámbito del contenido del `R<n>`** (regla de la versión anterior de
   este spec: del sistema si exige un comportamiento del código de `dev_dirs`) o
   **marcarlo en cada `R<n>`**: descartadas por el humano (Q2). El `scope` de la
   feature es un dato explícito, se fija al importar y no obliga a cambiar el
   formato EARS.
2. **`scope` obligatorio y migración de las features existentes** (lo que pide
   #29): exigiría tocar las carpetas de 14 features cerradas, contra «Toca solo la
   carpeta de tu feature», y no se puede aplicar a esta misma feature antes de la
   promoción (§4.6). Con el campo opcional y la regla del leader, toda feature que
   se especifica o implementa tiene `scope`; hacerlo obligatorio queda para #29.
3. **Etiqueta de GitHub `scope:harness` / `scope:app`** (la propuesta de la
   versión anterior de este spec): descartada por el humano (Q6). El `scope` debe
   estar dentro del issue, y las etiquetas habría que crearlas en el repositorio
   remoto.
4. **Que el importador pregunte al humano:** el script no es interactivo (lo
   ejecuta el leader con `Bash`); la pregunta la hace el leader y el script recibe
   `--scope`.
5. **Importar sin `scope` y salir con un aviso** (código 0 o un código propio)
   para que el leader pregunte y escriba después el campo en `feature.json`:
   descartada. Deja durante un paso una feature sin `scope` que `init` acepta
   (el campo es opcional), depende de que el leader complete un segundo paso y
   añade un código de salida que hay que documentar e interpretar. Fallar sin crear
   nada y reintentar con `--scope` reutiliza el patrón de `--name` y deja el valor
   escrito por el importador.
6. **Buscar la línea `**Scope:**` en todo el body** (como los criterios cuando no
   hay sección): descartada. Tomaría como scope una línea citada en «Contexto» o en
   un bloque de código; una sección fija que todos los issues ya tienen lo evita.
7. **Interpretar valores aproximados** (`Harness`, `sistema`, `App`): descartada.
   El humano pidió que un valor no válido haga fallar la importación, e `init` solo
   admite `harness` y `app`.
8. **Registrar las decisiones en un archivo nuevo** (`docs/decisions.md`): más
   documentos obligatorios que mantener y validar; C5 ya apunta a
   `docs/architecture.md` y la decisión de tests encaja en `docs/verification.md`,
   donde el `reviewer` busca cómo verificar.
9. **Quitar la palabra «test» de los documentos del harness** para que la búsqueda
   salga vacía: rompería las reglas del sistema (cobertura, auditoría) que sí exigen
   tests. Por eso R30 clasifica las líneas en lugar de exigir cero coincidencias.
