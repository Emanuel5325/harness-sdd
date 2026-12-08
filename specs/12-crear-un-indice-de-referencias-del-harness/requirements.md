# Requirements — 12-crear-un-indice-de-referencias-del-harness

> Origen: issue #12. Ámbito confirmado por el humano (2026-12-08): **harness**, no
> código del sistema. La evidencia de cada `R<n>` es una comprobación reproducible
> (`docs/verification.md`, «Verificación del harness»), no un test.
>
> **Estado de partida.** No existe un índice de términos del harness. Existe
> `docs/knowledge/index.md`, que es el índice de la **base de conocimiento**
> (módulos de conocimiento, hoy `TBD`): no es un glosario y no cambia de función.
> La comprobación de enlaces va en `scripts/init.mjs`, que es un archivo de
> enforcement: su cambio se hace por el **draft** (`docs/enforcement.md`, «Draft de
> enforcement»).
>
> **Decisiones pendientes del humano** (`process_spec_author.md`): Q1 (ubicación y
> nombre del índice), Q2 (alcance de la comprobación de enlaces), Q3 (fragmentos
> `#sección`), Q4 (mención en `.claude/agents/*.md`), Q5 (`draft_flow` en la
> «Estructura» de `README.md`), Q6 (enlaces a directorios). Los `R<n>` están
> redactados con la propuesta por defecto de cada una.

## Cobertura de los criterios de aceptación

| C | Criterio (`acceptance`) | Requirements |
|---|-------------------------|--------------|
| C1 | Existe `index.md` con cada abreviación o término, su significado y un enlace al documento donde se define | R1-R9, R19-R22 |
| C2 | Cubre agentes, estados, archivos de una feature, capas de enforcement y comandos o skills del leader | R10-R18, R22 |
| C3 | `AGENTS.md` y `README.md` enlazan al índice | R23-R26 |
| C4 | `init.sh` (o un test) verifica que los enlaces del índice apunten a archivos existentes | R27-R42, R49-R51 |

R43-R48 mantienen coherentes los documentos que listan los archivos del harness
(`docs/structure.md`, `docs/architecture.md`) y fijan cómo se mantiene el índice.

## Glosario

- **El índice:** el archivo `docs/index.md` (Q1).
- **`init`:** `./init.sh` o, de forma equivalente, `node scripts/init.mjs`, sin
  argumentos, ejecutado desde la raíz del repositorio (o desde la raíz de
  verificación de `draft_flow.mjs stage`).
- **Entrada del índice:** cada fila de datos de una tabla del índice (sin la fila de
  cabecera ni la fila separadora `|---|`).
- **Columnas de una entrada:** `Término`, `Significado` y `Dónde se define`, en ese
  orden.
- **Término cubierto:** un término de la lista de un `R<n>` está cubierto si su
  texto, sin comillas invertidas y sin distinguir mayúsculas, aparece en la columna
  `Término` de al menos una entrada (una entrada puede cubrir varios términos, p. ej.
  `` `ESCALATE` / `escalate` ``).
- **Enlace del índice:** cada enlace Markdown en línea `[texto](destino)` o
  `[texto](destino "título")`, cada imagen `![texto](destino)` y cada definición de
  referencia `[etiqueta]: destino` del índice, fuera de los bloques de código
  cercados (líneas entre ```` ``` ```` o `~~~`) y de los spans de código en línea
  (`` `...` ``). Su **línea** es el número de línea (desde 1) del índice en el que
  está.
- **Enlace externo:** un enlace cuyo destino empieza por un esquema de dos o más
  caracteres (`^[A-Za-z][A-Za-z0-9+.-]+:`, p. ej. `https:` o `mailto:`).
- **Enlace de fragmento:** un enlace cuyo destino empieza por `#`.
- **Enlace local:** un enlace del índice que no es externo ni de fragmento.
- **Ruta de un enlace local:** su destino sin la parte desde el primer `#` o `?`,
  decodificado como URL (`%20` → espacio; si la decodificación falla, se usa tal
  cual) y resuelto respecto del directorio del índice (`docs/`).
- **Enlace absoluto:** un enlace local cuyo destino empieza por `/`, por `\` o por
  una letra de unidad seguida de `:` (p. ej. `C:/x`).
- **Ruta existente:** una ruta dentro de la raíz del repositorio en la que cada
  segmento coincide **exactamente** (también en mayúsculas y minúsculas) con el
  nombre de una entrada de su directorio padre, y cuyo último segmento es un archivo
  o un directorio (Q6).
- **Archivos de enforcement:** los de la constante `ENFORCEMENT_PATHS` de
  `scripts/harness_common.mjs` (`docs/enforcement.md`, «Draft de enforcement»).

## A — El índice (C1)

### R1
`docs/index.md` DEBE existir y tener como primera línea
`# Índice de referencias del harness`.

### R2
El índice DEBE contener, antes de su primera tabla, un párrafo que indique que
`docs/knowledge/index.md` es el índice de la base de conocimiento y que enlace a
`knowledge/index.md`.

### R3
Cada tabla del índice DEBE tener exactamente la cabecera
`| Término | Significado | Dónde se define |`.

### R4
Cada entrada del índice DEBE tener texto no vacío en las columnas `Término` y
`Significado`.

### R5
La columna `Dónde se define` de cada entrada DEBE contener al menos un enlace local.

### R6
El primer enlace local de la columna `Dónde se define` de cada entrada DEBE apuntar
a un documento que contiene la definición o la descripción del término.

### R7
DONDE el documento al que apunta el primer enlace local de una entrada tiene más de
una sección `## `, la columna `Dónde se define` de esa entrada DEBE nombrar entre
`«»` el título de la sección (o subsección) que define el término.

### R8
El texto de cada enlace local de la columna `Dónde se define` DEBE ser la ruta de su
destino desde la raíz del repositorio (p. ej. `[docs/protocol.md](protocol.md)`,
`[.claude/agents/leader.md](../.claude/agents/leader.md)`).

### R9
El índice NO DEBE tener dos entradas con el mismo texto en la columna `Término`.

## B — Cobertura (C2)

### R10
El índice DEBE cubrir estos agentes: `leader`, `spec_author`, `implementer`,
`reviewer`, `merger` y `explorer`.

### R11
El índice DEBE cubrir estos estados de una feature: `pending`, `spec_ready`,
`in_progress`, `done` y `blocked`.

### R12
El índice DEBE cubrir estos subestados de `in_progress`: `implementando`,
`revisando`, `promoviendo`, `accion_humana` y `cerrando`.

### R13
El índice DEBE cubrir estos estados del merge de `origin/main`: `limpio`,
`fusionando`, `resolviendo`, `corrigiendo`, `verificando`, `detenido` y `abortado`
(`revisando` lo cubre la entrada de R12, que describe sus dos usos).

### R14
El índice DEBE cubrir estos valores de resultado y veredicto de los informes:
`human_action`, `APPROVED`, `CHANGES_REQUESTED`, `ESCALATE`, `NEEDS_HUMAN`,
`resolved`, `escalate` y `out_of_scope`.

### R15
El índice DEBE cubrir estos archivos de una feature: `feature.json`, `history.md`,
`requirements.md`, `design.md`, `tasks.md`, `process_spec_author.md`,
`process_implementer.md`, `process_reviewer.md`, `process_merger.md`,
`process_reviewer_merge.md`, `process_implementer_merge.md`,
`process_explorer_<tema>.md`, `draft/` y `borrar.txt`.

### R16
El índice DEBE cubrir las tres capas de enforcement con los términos `Capa 1`,
`Capa 2` y `Capa 3`.

### R17
El índice DEBE cubrir estas piezas y conceptos de enforcement: `guard.mjs`,
`protocol.mjs`, `pre-commit`, `pre-merge-commit`, `harness_gate.mjs`, `harness.yml`,
`protected_paths`, `ENFORCEMENT_PATHS`, `agent_write_paths`, `@protected`,
`@conflicted`, `draft de enforcement`, `promoción`, `HARNESS_BYPASS`,
`Harness-Bypass`, `fail-closed`, `acción humana`, `permissions.ask` y `vibe coding`.

### R18
El índice DEBE cubrir estos comandos y skills del leader: `/import-issue`,
`/sync-main`, `./init.sh`, `branch_flow.mjs`, `draft_flow.mjs` e `issue_import.mjs`.

### R19
El índice DEBE cubrir estas siglas y notaciones: `SDD`, `EARS`, `R<n>`, `T<n>`,
`M<n>`, `C<n>`, `Q<n>`, `TBD`, `CI`, `PR`, `<name>` e `<id>_<slug>`.

### R20
La columna `Significado` de la entrada que cubre `T<n>` DEBE describir sus dos usos:
la task de `tasks.md` y la transición `T1`-`T21` del diagrama de estados de
`docs/protocol.md`.

### R21
La columna `Significado` de la entrada que cubre `TBD` DEBE describir sus dos usos:
el documento TBD de `docs/structure.md` y el valor `tbd` de `dev_commands`.

### R22
El índice DEBE cubrir estos términos del flujo y la configuración: `puerta de
aprobación humana`, `vuelta`, `serie`, `Harness-Vueltas`, `modo merge`, `ronda`,
`worktree limpio`, `intervención del humano`, `informe`, `línea de resultado`,
`trazabilidad`, `verificación del harness`, `Sesión actual`, `Bitácora`,
`harness.json`, `dev_dirs`, `dev_commands`, `dev_command_timeout_seconds`,
`base de conocimiento`, `documento obligatorio`, `order`, `Closes #<issue>`,
`Kiro-style` y `dogfooding`.

## C — Enlaces desde `AGENTS.md` y `README.md` (C3)

### R23
La tabla «Mapa del repositorio» de `AGENTS.md` DEBE tener una fila cuya primera
columna contenga el enlace `[docs/index.md](docs/index.md)`.

### R24
`README.md` DEBE tener, inmediatamente después de la sección `## Pilares`, una
sección `## Índice de referencias` que contenga el enlace
`[docs/index.md](docs/index.md)`.

### R25
La sección «Adoptarlo en un proyecto» de `README.md` DEBE incluir `docs/index.md`
entre los archivos que se copian al proyecto.

### R26
El árbol de la sección «Estructura» de `README.md` DEBE mostrar `docs/index.md`
dentro de `docs/`.

## D — Comprobación de enlaces en `init` (C4)

### R27
SI `docs/index.md` no existe o no es un archivo regular ENTONCES `init` DEBE imprimir
`[FAIL]  Falta archivo base: docs/index.md` y terminar con código 1.

### R28
CUANDO `docs/index.md` existe como archivo, `init` DEBE imprimir
`[OK]    Existe docs/index.md`.

### R29
CUANDO `init` se ejecuta, el índice tiene al menos un enlace local y la ruta de cada
enlace local es una ruta existente, `init` DEBE imprimir
`[OK]    docs/index.md: <n> enlaces locales apuntan a archivos existentes`, donde
`<n>` es el número de enlaces locales del índice (los repetidos cuentan cada vez).

### R30
SI la ruta de un enlace local del índice no es una ruta existente ENTONCES `init`
DEBE imprimir `[FAIL]  docs/index.md:<línea>: enlace roto: <destino>` (con el destino
tal como está escrito) por ese enlace y terminar con código 1.

### R31
SI la ruta de un enlace local solo difiere de un archivo existente en mayúsculas y
minúsculas (p. ej. `Protocol.md` frente a `protocol.md`) ENTONCES `init` DEBE
tratarlo como enlace roto (R30), también en sistemas de archivos que no distinguen
mayúsculas.

### R32
SI la ruta de un enlace local que no es absoluto queda fuera de la raíz del
repositorio ENTONCES `init` DEBE imprimir
`[FAIL]  docs/index.md:<línea>: enlace fuera del repositorio: <destino>` y terminar
con código 1.

### R33
SI un enlace local es absoluto ENTONCES `init` DEBE imprimir
`[FAIL]  docs/index.md:<línea>: enlace absoluto (usa una ruta relativa): <destino>`
y terminar con código 1.

### R34
SI `docs/index.md` existe como archivo y no tiene ningún enlace local ENTONCES
`init` DEBE imprimir `[FAIL]  docs/index.md: no contiene enlaces locales` y terminar
con código 1.

### R35
`init` NO DEBE comprobar ni contar los enlaces externos ni los enlaces de fragmento.

### R36
`init` NO DEBE comprobar ni contar los enlaces que están dentro de bloques de código
cercados o de spans de código en línea del índice.

### R37
CUANDO el destino de un enlace local lleva un fragmento o una consulta (p. ej.
`protocol.md#diagrama-de-estados`), `init` DEBE comprobar solo la ruta sin ese
sufijo (el fragmento no se valida; Q3).

### R38
CUANDO la ruta de un enlace local es un directorio existente (p. ej.
`../.claude/agents/`), `init` DEBE tratar el enlace como válido (Q6).

### R39
CUANDO el índice tiene una definición de referencia `[etiqueta]: destino`, `init`
DEBE comprobar su destino como el de un enlace en línea.

### R40
MIENTRAS `docs/index.md` no existe o no es un archivo regular, `init` NO DEBE
imprimir líneas que empiecen por `docs/index.md:` tras la etiqueta `[OK]` o
`[FAIL]`.

### R41
CUANDO se ejecuta `node scripts/init.mjs --summary` con un enlace local roto en el
índice, `init` DEBE imprimir `[harness] init FALLÓ` y terminar con código 1.

### R42
CUANDO se ejecuta `./init.sh` en el repositorio con la feature implementada y el
draft promovido, `init` DEBE terminar con código 0 e imprimir la línea `[OK]` de R29.

## E — Documentación, mantenimiento y alcance

### R43
El árbol de la sección «Árbol» de `docs/structure.md` DEBE mostrar `index.md`
directamente dentro de `docs/`.

### R44
La tabla «Documentos obligatorios» de `docs/structure.md` DEBE tener una fila para
`docs/index.md` con el contenido «Índice de referencias del harness» y el estado
«Completo».

### R45
La fila «Mapa y reglas» de la tabla «Componentes» de `docs/architecture.md` DEBE
incluir `docs/index.md` en la columna de archivos.

### R46
`docs/conventions.md` DEBE tener una sección `## Índice de referencias` que
establezca que la feature que añade, renombra o retira un término, sigla, agente,
estado, archivo de feature, capa o pieza de enforcement, comando o skill del harness
actualiza su entrada en `docs/index.md` en la misma feature.

### R47
El punto 1 («`./init.sh` en verde») de la sección «Verificación del harness» de
`docs/verification.md` DEBE nombrar la comprobación de los enlaces de
`docs/index.md`.

### R48
`docs/knowledge/index.md` DEBE contener, antes de la sección `## Módulos`, una frase
que remita a `docs/index.md` para las siglas y los términos del harness.

### R49
La feature NO DEBE modificar ningún archivo de enforcement distinto de
`scripts/init.mjs`.

### R50
La feature NO DEBE añadir archivos de test (`*.test.*`, `*_test.*`, `test_*`) al
repositorio.

### R51
El cambio de `scripts/init.mjs` DEBE llegar al repositorio por la promoción del
draft (`specs/12-crear-un-indice-de-referencias-del-harness/draft/scripts/init.mjs.draft`),
en un commit con la línea `Agente: humano`.

## Requisitos de features anteriores que esta feature reemplaza o modifica

Tabla declarativa (no normativa) para la revisión de merges y los specs futuros. Los
`R<n>` no listados siguen vigentes.

| Feature | Requisito | Efecto | Qué cambia | Lo reemplaza |
|---------|-----------|--------|------------|--------------|
| `3-migrar-los-scripts-del-harness-de-python-a-node-js` | R77, R78 | **Ampliados** | La lista de archivos base de `init` incluye además `docs/index.md` | R27, R28 |
| `7-estructurar-los-proyectos-con-frontend-y-backend` | R33 | **Ampliado** | «Adoptarlo en un proyecto» copia además `docs/index.md` | R25 |
| `7-estructurar-los-proyectos-con-frontend-y-backend` | R52 | **Sigue vigente** | La tabla de `docs/structure.md` y los documentos de `docs/` de `BASE_FILES` siguen coincidiendo: ambos ganan `docs/index.md` | R27, R44 |
