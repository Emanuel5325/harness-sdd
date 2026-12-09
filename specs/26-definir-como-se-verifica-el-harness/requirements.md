# Requirements — 26-definir-como-se-verifica-el-harness

> **Ámbito: harness.** El humano confirmó el 2026-12-09 que este desarrollo es del
> harness (intervención `decisión` en `history.md`). La evidencia de cada `R<n>` es
> una comprobación reproducible (`docs/verification.md`, «Verificación del
> harness»), no un test.
>
> **Decisión pendiente del humano (Q1 de `process_spec_author.md`).** Si
> `scripts/*.mjs` y los hooks (`.claude/hooks/guard.mjs`,
> `.claude/hooks/protocol.mjs`) llevan tests automáticos lo decide el humano en la
> puerta de aprobación. Este spec no la da por resuelta: R1-R4 exigen registrar la
> opción que él elija. `design.md` §3 propone la opción A (sin tests automáticos)
> y trae el texto de las opciones A y B. Elija la que elija, esta feature **no
> crea tests**: con la opción B los implementaría una feature posterior, y hasta
> entonces rige la verificación manual (R5).
>
> **Estado de partida.** `design.md` §1 tiene el inventario de la búsqueda de
> «test» en los documentos y agentes del harness (commit `b38924c`, igual en
> `e991f8c`): 14 exigencias de tests sin distinguir ámbito, en `AGENTS.md`,
> `README.md`, `CLAUDE.md`, `docs/specs.md` y
> `.claude/agents/{implementer,reviewer,spec_author}.md`. `CHECKPOINTS.md`,
> `docs/architecture.md` (principio 5), `.claude/agents/leader.md` y
> `docs/verification.md` ya distinguen el ámbito.
>
> **Numeración.** R37-R39 salen de partir R8, R33 y R36 (un solo `DEBE` por
> requirement); se listan junto al requirement del que salen.

## Cobertura de los criterios de aceptación

| C | Criterio (`acceptance`) | Requirements |
|---|-------------------------|--------------|
| C1 | Hay una decisión registrada sobre si los scripts de Node del harness llevan tests automáticos, con sus motivos. | R1, R2, R3, R4 |
| C2 | `docs/verification.md` y `.claude/agents/reviewer.md` dicen que el harness se valida con pruebas manuales reproducibles (comandos y resultado esperado) mientras no haya tests automáticos. | R5, R6, R7, R8, R37 |
| C3 | `docs/specs.md` establece que cada `R<n>` se verifica con un test (sistema) o con una comprobación reproducible (harness), y define el formato de la trazabilidad en cada caso. | R9, R10, R11, R12, R13 |
| C4 | `AGENTS.md` (paso 7 del flujo), `README.md`, `docs/specs.md`, `docs/conventions.md` y los agentes usan ese criterio y no exigen tests para requisitos del harness. | R12, R13, R14, R15, R16, R17, R18, R19, R20, R21, R22, R23, R24, R25 |
| C5 | La decisión de no usar PowerShell para ejecutar el harness está registrada en la documentación general (p. ej. `docs/architecture.md`), con referencia al design de la feature 3. | R26, R27, R28, R29 |
| C6 | Una búsqueda de «test» en los documentos y agentes del harness no devuelve exigencias de tests para cambios del harness. | R30, R31 |
| — | Transversales: índice de referencias, draft de enforcement, evidencia y cierre | R32, R33, R34, R35, R36, R38, R39 |

## Glosario

- **Documentos y agentes del harness** (el **conjunto de búsqueda**): `AGENTS.md`,
  `README.md`, `CLAUDE.md`, `CHECKPOINTS.md`, `docs/` (con `docs/knowledge/`),
  `.claude/agents/`, `.claude/commands/`, `frontend/docs/` y `backend/docs/`.
- **Búsqueda de «test»:** el comando de `design.md` §5.1 sobre el conjunto de
  búsqueda.
- **Exigencia de tests para el harness:** una línea que pide tests (o un mapa
  `R<n>` → test) para un `R<n>`, una feature o un cambio sin limitarlo al código del
  sistema. Categorías de clasificación (`S`, `H`, `N`, `X`): `design.md` §5.2.
- **Comprobación reproducible:** comando que se puede volver a ejecutar desde la
  raíz, o inspección que nombra archivo y sección, con su resultado esperado y el
  obtenido. Es una prueba manual: no se versiona como test.
- **`R<n>` de remediación:** el que sale de un criterio de remediación
  (`docs/protocol.md`, «Remediación de vulnerabilidades»).
- **Archivos de enforcement de esta feature:** `CLAUDE.md`,
  `.claude/agents/implementer.md`, `.claude/agents/reviewer.md` y
  `.claude/agents/spec_author.md` (constante `ENFORCEMENT_PATHS`,
  `docs/enforcement.md`, «Draft de enforcement»).

## A — Decisión sobre tests automáticos del harness (C1)

### R1
`docs/verification.md` DEBE tener, dentro de «Verificación del harness», la
subsección `### Tests automáticos del harness`, que registre si `scripts/*.mjs`,
`.claude/hooks/guard.mjs` y `.claude/hooks/protocol.mjs` llevan tests automáticos,
con la fecha de la decisión y el humano como quien decide.

### R2
La subsección de R1 DEBE enumerar los motivos de la decisión y al menos una
alternativa descartada, cada una con el motivo de su descarte.

### R3
La opción y la fecha que registra la subsección de R1 DEBEN coincidir con la
intervención `decisión` del humano sobre los tests automáticos del harness
registrada en `specs/26-definir-como-se-verifica-el-harness/history.md`.

### R4
`docs/architecture.md` DEBE tener, en su sección `## Decisiones`, la subsección
`### Tests automáticos de los scripts del harness`, que resuma la decisión de R1 en
una frase y remita a `docs/verification.md`, «Tests automáticos del harness».

## B — Validación manual del harness (C2)

### R5
`docs/verification.md`, «Verificación del harness», DEBE establecer que, mientras el
harness no tenga tests automáticos, se valida con pruebas manuales reproducibles
(comandos o inspecciones con su resultado esperado) que el `implementer` ejecuta y
el `reviewer` repite, registradas en el formato de trazabilidad del harness de
`docs/specs.md`.

### R6
`docs/verification.md`, «Dos ámbitos», DEBE remitir a `docs/specs.md`, «Trazabilidad
(regla dura)», para la regla por la que cada `R<n>` se verifica con un test (sistema)
o con una comprobación reproducible (harness).

### R7
El paso «Trazabilidad de requirements» del protocolo de
`.claude/agents/reviewer.md` DEBE establecer que, mientras el harness no tenga tests
automáticos, el `reviewer` valida cada `R<n>` del harness con pruebas manuales
reproducibles: repite cada comando o inspección y anota el resultado esperado y el
obtenido, sin pedir tests para ese `R<n>`.

### R8
La plantilla del veredicto de `.claude/agents/reviewer.md` DEBE tener la sección
`## Trazabilidad requirements ↔ evidencia` con el formato del sistema (un test por
`R<n>`) y el del harness (tabla con las columnas `R<n>`, `Comprobación (comando o
inspección)`, `Resultado esperado`, `Resultado obtenido` y `¿Cumple?`).

### R37
El ejemplo de «Cambios requeridos» de la plantilla del veredicto de
`.claude/agents/reviewer.md` NO DEBE pedir un test sin indicar que el `R<n>` es del
sistema.

## C — Regla por `R<n>` y formato de la trazabilidad en `docs/specs.md` (C3)

### R9
`docs/specs.md`, «Trazabilidad (regla dura)», DEBE definir el ámbito de un `R<n>`:
del sistema si exige un comportamiento del código de una entrada de `dev_dirs`
(fuera de su `docs/`) o si es de remediación; del harness en cualquier otro caso.

### R10
`docs/specs.md`, «Trazabilidad (regla dura)», DEBE establecer la evidencia mínima de
cada `R<n>`: al menos un test concreto si es del sistema y no es de remediación;
las líneas de `./init.sh` y la sección «Remediación» de `process_implementer.md`,
sin tests nuevos salvo los de cobertura, si es de remediación; al menos una
comprobación reproducible, sin tests, si es del harness.

### R11
`docs/specs.md`, «Trazabilidad (regla dura)», DEBE definir los dos formatos de la
sección `## Trazabilidad` de `process_implementer.md`: en el sistema, una línea
`- R<n> → `<nombre del test>`` por `R<n>`; en el harness, una tabla con las columnas
`R<n>`, `Comprobación (comando o inspección)`, `Resultado esperado` y `Resultado
obtenido`, con al menos una fila por `R<n>`.

### R12
La regla dura de `docs/specs.md`, «requirements.md — EARS estricto», DEBE decir que
cada requirement es verificable por al menos un test concreto si es del sistema o
por al menos una comprobación reproducible si es del harness.

### R13
La regla fija de cierre de `docs/specs.md`, «Reglas fijas del harness», DEBE
llamarse «`./init.sh` verde para cerrar», sin la expresión «Tests verdes».

## D — Documentos y agentes con el criterio (C4)

### R14
`docs/specs.md`, «Trazabilidad (regla dura)», DEBE establecer que un criterio de
`acceptance` de una feature del harness que pida tests se cubre con `R<n>` del harness
(comprobaciones reproducibles) y que el `spec_author` lo señala en las preguntas
abiertas de su informe.

### R15
El paso 7 del flujo de `AGENTS.md` («Flujo de trabajo (SDD)») DEBE decir que el
`reviewer` verifica la trazabilidad `R<n>` ↔ evidencia: test si el `R<n>` es del
sistema, comprobación reproducible si es del harness.

### R16
La regla dura de cierre de `AGENTS.md` («Reglas duras (no negociables)») DEBE
condicionar `done` a `./init.sh` verde y a la evidencia de cada `R<n>` según su
ámbito, sin las expresiones «pruebas verdes» ni «el bloque de tests pasa al 100%».

### R17
La fila de `specs/<name>/process_implementer.md` de la tabla «Dónde queda la traza de
cada agente» de `README.md` DEBE describir su contenido como cambios y trazabilidad
`R<n>` → test (sistema) o comprobación reproducible (harness).

### R18
La sección «Tests» de `docs/conventions.md` DEBE remitir a la regla por ámbito de
`docs/specs.md`, «Trazabilidad (regla dura)», y a la decisión de
`docs/verification.md`, «Tests automáticos del harness».

### R19
El paso «Trazabilidad» del protocolo de `.claude/agents/implementer.md` DEBE pedir la
evidencia de cada `R<n>` según su ámbito, registrada en la sección `## Trazabilidad`
con el formato de `docs/specs.md`, sin presentar el mapa `R<n> → test` como único
formato.

### R20
La regla dura de `.claude/agents/implementer.md` que hoy dice «Toda escritura de
código va acompañada de su test» DEBE limitar el test al código del sistema y pedir
la comprobación reproducible para los cambios del harness.

### R21
El campo `description` del frontmatter de `.claude/agents/implementer.md` DEBE
limitar la escritura de tests al código del sistema.

### R22
La regla dura de `.claude/agents/spec_author.md` sobre la verificabilidad de cada
`R<n>` DEBE exigir un test concreto si el `R<n>` es del sistema o una comprobación
reproducible si es del harness, con remisión a `docs/specs.md`, «Trazabilidad (regla
dura)».

### R23
`.claude/agents/spec_author.md` DEBE indicar que un criterio de una feature del
harness que pida tests se cubre con comprobaciones reproducibles y se señala en las
preguntas abiertas del informe.

### R24
La línea del `implementer` de `CLAUDE.md` («Reglas duras», lista de subagentes) DEBE
describirlo como quien escribe el código de una feature con spec aprobado, con sus
tests solo si es código del sistema.

### R25
Las claves `name`, `tools`, `model` y `effort` del frontmatter de
`.claude/agents/implementer.md`, `.claude/agents/reviewer.md` y
`.claude/agents/spec_author.md` NO DEBEN cambiar.

## E — Sin PowerShell para ejecutar el harness (C5)

### R26
`docs/architecture.md` DEBE tener la sección `## Decisiones` con la subsección
`### Sin PowerShell para ejecutar el harness`, que registre la decisión (Node.js >= 20
y `sh` POSIX en envoltorios mínimos; sin scripts `.ps1`, sin envoltorios dobles
`.sh` + `.ps1` y sin hooks ejecutados bajo PowerShell) con sus motivos.

### R27
La subsección de R26 DEBE aclarar que la decisión no cambia que el guard analice las
llamadas a la herramienta `PowerShell` de Claude Code (`docs/enforcement.md`).

### R28
La subsección de R26 DEBE remitir a
`specs/3-migrar-los-scripts-del-harness-de-python-a-node-js/design.md`, a D2 y D4 de
«Decisiones y alternativas» y a la alternativa 3 de «Alternativas descartadas (v8)».

### R29
La sección «Scripts» de `docs/conventions.md` DEBE decir que no se escriben scripts
de PowerShell (`.ps1`) y remitir a `docs/architecture.md`, «Decisiones».

## F — Búsqueda de «test» (C6)

### R30
CUANDO se ejecuta la búsqueda de «test» sobre el árbol con la promoción del draft
aplicada, ninguna línea de su salida DEBE ser una exigencia de tests para el harness
(categoría `X` de `design.md` §5.2).

### R31
`process_implementer.md` (sobre la raíz de `stage`) y `process_reviewer.md` (sobre el
repositorio tras la promoción) DEBEN incluir la clasificación de cada línea de la
búsqueda de «test» en las categorías de `design.md` §5.2, con el total de líneas por
categoría.

## G — Transversales

### R32
`docs/index.md`, «Flujo y configuración», DEBE tener las entradas `ámbito` y
`comprobación reproducible` de `design.md` §4.7, en orden alfabético, con enlaces que
apunten a rutas existentes.

### R33
Los cambios de los archivos de enforcement de esta feature DEBEN llegar a su sitio
solo por el draft de enforcement (`specs/26-definir-como-se-verifica-el-harness/draft/`,
promovido por el humano en un commit con `Agente: humano`), sin que ningún agente
los modifique en su sitio.

### R38
CUANDO el humano ha promovido el draft,
`node scripts/draft_flow.mjs check 26-definir-como-se-verifica-el-harness` DEBE
salir con código 0.

### R34
`process_implementer.md` y `process_reviewer.md` DEBEN incluir al menos una
comprobación reproducible por cada `R<n>` de este documento, en el formato de
trazabilidad del harness de R11.

### R35
Los archivos que cambia la rama respecto de `origin/main`
(`git diff --name-only origin/main...HEAD`) DEBEN ser solo los de `design.md` §2 y
los de `specs/26-definir-como-se-verifica-el-harness/`.

### R36
CUANDO la feature se cierra, `./init.sh` DEBE terminar con código 0.

### R39
CUANDO la feature se cierra, `specs/26-definir-como-se-verifica-el-harness/draft/`
NO DEBE existir.
