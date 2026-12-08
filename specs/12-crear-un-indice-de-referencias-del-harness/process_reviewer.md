# Review — feature 12-crear-un-indice-de-referencias-del-harness

**Veredicto:** APPROVED
**Vuelta:** 1/3

Ámbito: harness (`docs/verification.md`, «Verificación del harness»): la evidencia
de cada `R<n>` es una comprobación reproducible, no un test. Revisión sobre `HEAD`
= `6cdd67c` (draft de `scripts/init.mjs` ya promovido por el humano), con las
reglas activas en el repositorio y, para los casos de error, en una raíz de
verificación propia fuera del repositorio.

## Comprobaciones usadas (independientes de las del implementer)

Arnés fuera del repositorio, no versionado (`C:\Users\rogar\AppData\Local\Temp\claude\s\845251534028\scratchpad\rev\`):

- **[I]** `rcheck.mjs . docs/index.md specs/12-…/requirements.md` (solo lectura):
  parte las tablas del índice; comprueba cabecera, 3 columnas, celdas no vacías,
  enlace local en «Dónde se define», texto del enlace = ruta desde la raíz,
  cada título entre `«»` es un encabezado real del documento enlazado, regla
  «más de una sección `## `» de R7, términos únicos, y la cobertura de R10-R19 y
  R22 **leyendo las listas de `requirements.md`** (no copiadas a mano).
- **[S]** `r6check.mjs . docs/index.md` (solo lectura): por cada entrada, ¿aparece
  el término en el texto de la sección citada? 95/107 sí; las 12 restantes se
  inspeccionaron a mano (ver R6).
- **[C]** `rcases.mjs <stage> docs/index.md`: raíz creada con
  `node scripts/draft_flow.mjs stage 12-crear-un-indice-de-referencias-del-harness …\rev\stage`
  (código 0); modifica **la copia** del índice en esa raíz, ejecuta
  `node scripts/init.mjs` y la restaura (`índice restaurado: true`). 18/18 casos pasan.
- **[R]** `./init.sh` en el repositorio: código 0.

## Trazabilidad requirements ↔ comprobaciones

| R | Comprobación | Esperado | Obtenido |
|---|--------------|----------|----------|
| R1 | [I], primera línea | `# Índice de referencias del harness` | Igual |
| R2 | [I] + inspección de `docs/index.md:3-7` | Párrafo previo a la primera tabla que dice que `docs/knowledge/index.md` es el de la base de conocimiento y enlaza `knowledge/index.md` | «Este índice no es el de la base de conocimiento: ese es [docs/knowledge/index.md](knowledge/index.md)» [x] |
| R3 | [I] | Toda tabla con `\| Término \| Significado \| Dónde se define \|` | 8 tablas, 0 cabeceras distintas [x] |
| R4 | [I] | Término y Significado no vacíos | 107 entradas, 0 incumplen [x] |
| R5 | [I] | ≥1 enlace local en la 3.ª columna | 0 incumplen; 117 enlaces locales en tablas (+1 del párrafo = 118) [x] |
| R6 | [S] + inspección de los 12 restantes | El primer documento enlazado define o describe el término | 95 automáticos; a mano: `C<n>` (`CHECKPOINTS.md` C1-C7), `M<n>` (`docs/protocol.md:112`, filas M1…), `Q<n>` (tabla `\| Q \| Pregunta \|` de «Informe…» en `spec_author.md`), `R<n>` (`docs/specs.md:257` «id estable: R1, R2…»), `T<n>` (`docs/specs.md:295`, `docs/protocol.md:47`), `acción humana` (`docs/enforcement.md:450-456`), `Capa 1` (tabla de «Las 3 capas», fila 1), `harness_gate.mjs` (`docs/enforcement.md:30`, tabla de «Las 3 capas»; la subsección citada describe sus modos `--staged`/`--merge-commit`/`--range`), `/import-issue` y `/sync-main` (sus propios archivos de skill), `documento obligatorio` (`docs/structure.md:56-58`), `intervención del humano` (`docs/protocol.md:294-297`) [x] |
| R7 | [I] | Si el documento tiene >1 sección `## `, se nombra entre `«»` una sección que exista | 0 incumplen; solo `.claude/commands/import-issue.md` (0 `## `) y `sync-main.md` (1 `## `) van sin `«»`, permitido [x] |
| R8 | [I] | Texto del enlace = ruta normalizada desde la raíz | 0 incumplen [x] |
| R9 | [I] | Sin términos repetidos | 0 repetidos [x] |
| R10 | [I] | 6 agentes cubiertos | 6/6 [x] |
| R11 | [I] | 5 estados | 5/5 [x] |
| R12 | [I] | 5 subestados | 5/5 [x] |
| R13 | [I] | 7 estados del merge | 7/7 [x] (`revisando` en `docs/index.md:56`, con sus dos usos) |
| R14 | [I] | 8 valores | 8/8 [x] |
| R15 | [I] | 14 archivos | 14/14 [x] |
| R16 | [I] | `Capa 1`-`Capa 3` | 3/3 [x] |
| R17 | [I] | 19 piezas | 19/19 [x] |
| R18 | [I] | 6 comandos/skills | 6/6 [x] |
| R19 | [I] | 12 siglas | 12/12 [x] |
| R20 | Inspección `docs/index.md:24` | Dos usos de `T<n>` | «(1) Task numerada de `tasks.md`. (2) Transición `T1`-`T21`…» [x] |
| R21 | Inspección `docs/index.md:25` | Dos usos de `TBD` | «(1) Documento TBD… (2) Valor `tbd` de `dev_commands`…» [x] |
| R22 | [I] | 24 términos | 24/24 [x] |
| R23 | Grep `AGENTS.md` | Fila con `[docs/index.md](docs/index.md)` en «Mapa del repositorio» (`## 2.`, l. 21-48) | Línea 40 [x] |
| R24 | Grep de `^## ` en `README.md` | `## Índice de referencias` es la sección siguiente a `## Pilares` y contiene el enlace | `## Pilares` l. 12, `## Índice de referencias` l. 22, enlace l. 25 [x] |
| R25 | Inspección `README.md:44-51` | `docs/index.md` en la lista de copia | Línea 49 [x] |
| R26 | Inspección `README.md:83-102` | `index.md` dentro de `docs/` en el árbol | Línea 100 [x] |
| R27 | [C] índice renombrado y sustituido por un directorio | `[FAIL]  Falta archivo base: docs/index.md`, código 1 | Ambos casos: esa línea, código 1 [x] |
| R28 | [C] base y [R] | `[OK]    Existe docs/index.md` | Presente [x] |
| R29 | [C] base; dos enlaces repetidos añadidos | `[OK]    docs/index.md: <n> enlaces locales…`, repetidos cuentan | 118 (= 117 + 1 de [I]); con `[a](protocol.md) [a](protocol.md)` → 120 [x] |
| R30 | [C] dos rotos en una línea y uno en la siguiente | Un `[FAIL]  docs/index.md:<línea>: enlace roto: <destino>` por enlace, código 1, sin `[OK]` de R29 | `:155: …noexiste.md`, `:155: …otro_noexiste.md`, `:156: …tampoco.md`; código 1; sin línea R29 [x] |
| R31 | [C] `Protocol.md`, `../Docs/protocol.md` (Windows, FS sin mayúsculas) | Enlace roto, código 1 | Ambos rotos, código 1 [x] |
| R32 | [C] `../../fuera.md`, `..%2F..%2Ffuera.md` | `enlace fuera del repositorio`, código 1 | Ambos, con el destino tal como está escrito; código 1 [x] |
| R33 | [C] `/docs/specs.md`, `C:/x.md`, `\docs\specs.md` | `enlace absoluto (usa una ruta relativa)`, código 1 | Los tres, código 1 [x] |
| R34 | [C] índice con solo `https:`, `#y` y `mailto:` | `[FAIL]  docs/index.md: no contiene enlaces locales`, código 1 | Igual [x] |
| R35 | [C] `https://…/noexiste`, `#noexiste`, `ftp://x/y` | No cuentan ni fallan | Código 0, n = 118 [x] |
| R36 | [C] rotos dentro de ```` ``` ````, de `~~~text`, de `` `…` `` y de ``` ``…`` ```; y un roto tras cerrar un bloque | Los de código no cuentan; el posterior sí | Código 0 y n = 118; el posterior: `:<n+3>: enlace roto`, código 1 [x] |
| R37 | [C] `protocol.md#no-existe-esta-seccion`, `specs.md?x=1`, `%70rotocol.md` | Válidos | Código 0, n = 121 [x] |
| R38 | [C] `../.claude/agents/`, `knowledge` | Válidos | Código 0, n = 120 [x] |
| R39 | [C] `[ref1]: noexiste.md` + `[ref2]: protocol.md`; solo `[ref2]: protocol.md` | El primero roto; el segundo cuenta | Roto en su línea, sin error en la de `ref2`; solo `ref2` → n = 119, código 0 [x] |
| R40 | [C] casos de R27 | Ninguna línea `[OK]`/`[FAIL]` seguida de `docs/index.md:` | 0 líneas en ambos casos [x] |
| R41 | [C] `node scripts/init.mjs --summary` con enlace roto (y sin él) | `[harness] init FALLÓ`, código 1 | Primera línea `[harness] init FALLÓ — revisa los errores antes de cerrar`, código 1; sin roto `[harness] init OK`, código 0 [x] |
| R42 | [R] `./init.sh` en el repositorio tras la promoción | Código 0 y la línea de R29 | Código 0; `[OK]    docs/index.md: 118 enlaces locales apuntan a archivos existentes` [x] |
| R43 | Inspección `docs/structure.md:11-22` | `index.md` directamente bajo `docs/` | Línea 15 (el de l. 20 es `knowledge/index.md`) [x] |
| R44 | Inspección `docs/structure.md:72` | Fila `docs/index.md` · «Índice de referencias del harness» · «Completo» | Igual [x] |
| R45 | Inspección `docs/architecture.md:11` | `docs/index.md` en «Mapa y reglas» | Presente [x] |
| R46 | Inspección `docs/conventions.md` | Sección `## Índice de referencias` con la regla de mantenimiento en la misma feature | Presente, con la lista completa de categorías del `R<n>` [x] |
| R47 | Inspección `docs/verification.md:125-129` | El punto 1 nombra la comprobación de enlaces de `docs/index.md` | «que los enlaces locales de `docs/index.md` apunten a rutas existentes (con las mayúsculas exactas)» [x] |
| R48 | Inspección `docs/knowledge/index.md:10-12` | Frase antes de `## Módulos` que remite a `docs/index.md` | Línea 10; `## Módulos` en l. 12 [x] |
| R49 | `git diff --name-status origin/main...HEAD` (`origin/main` = `ad0c0ef`) contra `ENFORCEMENT_PATHS` de `scripts/harness_common.mjs:169-181` | Solo `scripts/init.mjs` | Único archivo de enforcement cambiado: `scripts/init.mjs` [x] |
| R50 | Mismo diff, archivos añadidos | Ningún `*.test.*`, `*_test.*`, `test_*` | Añadidos: `docs/index.md` y `specs/12-…/*` [x] |
| R51 | `git log origin/main..HEAD -- scripts/init.mjs`; `diff` del draft contra `scripts/init.mjs`; `node scripts/draft_flow.mjs check 12-crear-un-indice-de-referencias-del-harness` | Un commit con `Agente: humano`; contenido = draft; `check` = 0 | Único commit `6cdd67c` con `Agente: humano`; draft idéntico al archivo; `check` → `[OK] … sin cambios pendientes`, código 0 [x] |

## Tasks completas

- T1: [x]
- T2: [x]
- T3: [x]
- T4: [x]
- T5: [x]
- T6: [x]
- T7: [x]
- T8: [ ]  ← justificada en `process_implementer.md:8-9`: es la ejecución de cierre (borrar `draft/`, `check` = 0, `./init.sh`), posterior a este `APPROVED`. Su `check` y el `./init.sh` ya están en verde (R42, R51).

Acciones humanas: `process_implementer.md` no tiene «Acciones humanas» y no existe
`progress/human_actions/`. `node scripts/draft_flow.mjs check 12-crear-un-indice-de-referencias-del-harness`:
código 0.

## Revisión de archivos

| Archivo | Arquitectura / convenciones | Evidencia |
|---------|-----------------------------|-----------|
| `scripts/init.mjs` | Solo `node:*`; sin dependencias nuevas; funciones puras que no lanzan; `existsExactCase` con `readdirSync` hace el resultado igual en Windows y en la CI (principio 2); los mensajes coinciden con `design.md` §4.3; limitaciones de §4.4 en el comentario de `checkIndexLinks`; cabecera del script actualizada. Contenido idéntico al draft | R27-R42 ([C], [R]) |
| `docs/index.md` | Tablas, español, rutas desde la raíz | R1-R22 ([I], [S]) |
| `AGENTS.md`, `README.md` | Filas/secciones nuevas en el formato existente | R23-R26 |
| `docs/structure.md`, `docs/architecture.md`, `docs/conventions.md`, `docs/verification.md`, `docs/knowledge/index.md` | Coherentes con `BASE_FILES` (feature 7, R52: los 10 documentos de `docs/` de `BASE_FILES` siguen en la tabla «Documentos obligatorios») | R43-R48 |

## Checkpoints

- C1: [x] `AGENTS.md`, `init.sh`; [x] documentos obligatorios (incluido `docs/index.md`); [x] 12 `specs/<name>/` con `feature.json` e `history.md`; [x] `./init.sh` código 0.
- C2: [x] una sola `in_progress` (12); [x] commits en `12_crear-un-indice-de-referencias-del-harness`; [x] features `done` sin cambios en esta rama; [x] «Sesión actual» describe la sesión activa; [x] la rama solo toca `specs/12-…/` y las rutas protegidas que pide el spec; [x] worktree limpio (salvo este informe).
- C3: [x] solo componentes previstos (`docs/index.md` añadido a «Mapa y reglas»); [x] sin `package.json`/`requirements.txt` en la raíz; [x] sin `console.log` de depuración ni TODO en el cambio.
- C4: [x] `./init.sh` verde; [x] una comprobación reproducible por `R<n>` (tabla de arriba); [x] sin código del sistema (`dev_commands` en `tbd`).
- C5: [x] sin archivos sin trackear sospechosos; [x] Bitácora con entrada de cada sesión cerrada (la sesión en curso la cierra el implementer en T8); [x] la feature está en `in_progress`, su estado correcto.
- C6: [x] `requirements.md`, `design.md`, `tasks.md`; [x] EARS (DEBE, SI/ENTONCES, CUANDO, MIENTRAS, DONDE); [x] (no está en `done`; T8 justificada); [x] cada `R<n>` con comprobación; [x] informes en `specs/<name>/process_<agente>.md`.
- C7: [x] `harness.json` con rutas protegidas; [x] `guard.mjs` en `PreToolUse`, `"agent": "leader"`, `permissions.ask` (`./init.sh`, sección 4); [x] `protocol.mjs` en `PreToolUse`, `SubagentStop` y `Stop`; [x] `core.hooksPath` = `githooks`; [x] `progress/bypass/` no existe; [x] los commits que tocan rutas protegidas (`78f82e3`, `6cdd67c`) incluyen `specs/12-…/`.

## ./init.sh

En el repositorio, sobre `HEAD` (`6cdd67c`): código 0, `[OK]    Entorno listo. Puedes
empezar a trabajar.`, con `[OK]    Existe docs/index.md` y
`[OK]    docs/index.md: 118 enlaces locales apuntan a archivos existentes`
(4 `[WARN]` de `dev_commands` en `tbd`, esperados). También verde en la raíz de
`stage` (caso base de [C]).

## Observaciones (no bloquean)

1. `design.md` §4.2 dice que `markdownLinks` y `classifyLink` se exportan para que
   el reviewer compruebe casos con `node --input-type=module -e`. El guard bloquea
   esa orden al `reviewer` (lee `import('./scripts/init.mjs')` como escritura de una
   ruta protegida). Es el mismo tipo de falso positivo que anota el implementer en
   `process_implementer.md:155-157`; los casos se cubrieron ejecutando `init` en la
   raíz de `stage`. Posible issue del guard.
2. `harness_gate.mjs` (`docs/index.md:108`) cita «Capa 3 — chequeo en git», que
   describe sus modos pero no nombra el script; el nombre aparece en la tabla de su
   sección padre «Las 3 capas» (`docs/enforcement.md:30`). Cumple R6/R7.
3. La raíz de verificación `…\scratchpad\rev\stage` y los scripts del arnés quedan
   en el scratchpad, fuera del repositorio.

## Cambios requeridos

Ninguno.
