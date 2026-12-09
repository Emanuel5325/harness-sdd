# Review — feature 25-declarar-requisitos-reemplazados-y-definir-el-formato-de-carga-de-user-stories

**Veredicto:** CHANGES_REQUESTED
**Vuelta:** 1/3

Feature del **harness** (`docs/verification.md`, «Verificación del harness»): la
evidencia de cada `R<n>` es una comprobación reproducible, repetida por el reviewer
de forma independiente sobre el repo **ya promovido** (commit `4378506`,
`Agente: humano`).

Herramientas propias del reviewer, fuera del repo (no versionadas), en
`C:\Users\rogar\AppData\Local\Temp\claude\s\822639626762\scratchpad\rev25\`:

- `rv.mjs <raíz del repo>`: importa `scripts/issue_import.mjs` del repo y prueba
  `createFeature`, `importIssue` (con un `fetch` falso que registra los números
  pedidos), `formatProblems`, `dependencies` y `topoOrder` en raíces temporales
  (`fs.mkdtempSync`), más la plantilla y el ejemplo de `docs/user-stories.md`.
  Resultado: **81 PASS, 1 FAIL** (R51 con body CRLF, ver «Cambios requeridos»).
- `r57crlf.mjs <raíz del repo>`: ejemplo de la guía con saltos CRLF, con y sin
  línea `# <título>`.
- `mkroot.mjs <repo> <dest>`: raíz temporal con los `feature.json` del repo salvo el
  del #25, `git init` y `origin` = el remoto del repo, para la importación real con
  `gh` (`--root`).

## Trazabilidad requirements ↔ comprobaciones

«Insp.» = inspección del archivo indicado (línea citada). «rv» = caso de `rv.mjs`.

| R | Comprobación | Esperado | Obtenido |
|---|--------------|----------|----------|
| R1 | Insp. `docs/specs.md:360-369` | Sección «Requisitos reemplazados»; todo `requirements.md` termina con `## Requisitos reemplazados` de nivel 2 | [x] Presente («Obligación») |
| R2 | Insp. `docs/specs.md:377-389` | Cuatro columnas en orden, `ninguno`, ejemplo con al menos una fila | [x] Columnas exactas, «uno o más `R<n>` … o `ninguno`», ejemplo con 2 filas |
| R3 | Insp. `docs/specs.md:391-395` | Frase exacta | [x] «Esta feature no reemplaza requisitos de features anteriores.» |
| R4 | Insp. `docs/specs.md:371-376` | Definición, «(solo …)», no listados vigentes | [x] |
| R5 | Insp. `docs/specs.md:397-401` | Aprobación del spec aprueba reemplazos; solo `in_progress`/`done` | [x] |
| R6 | Insp. `docs/specs.md:403-408` | Tres títulos históricos equivalentes | [x] Los tres, literales |
| R7 | Insp. `.claude/agents/spec_author.md:31-33`, `:80-82`, `:99-105` (paso 4) | Buscar y completar la sección; también relanzamientos y remediación | [x] |
| R8 | Insp. `spec_author.md:142-143`, `:152-154`; `docs/specs.md:90-92` | `## Requisitos reemplazados` en el informe con `<feature> R<n>` o `ninguno` | [x] |
| R9 | Insp. `.claude/agents/leader.md:154-158` (Caso A) | Transmitir la sección del informe con las preguntas | [x] |
| R10 | Insp. `.claude/agents/reviewer.md:248-263` | `reemplazado por <feature> <R<m>>` en `¿Se cumple?`, sin `NEEDS_HUMAN` | [x] |
| R11 | Insp. `reviewer.md:264`, tabla `:279` | No figura → `NEEDS_HUMAN` | [x] |
| R12 | Insp. `reviewer.md:222-226` (paso 7), `:265-266`, tabla `:278` | Contradicción con listado no es `ESCALATE` | [x] |
| R13 | Insp. `.claude/agents/merger.md:88-95` | Listado → sin `escalate`, cita feature y fila | [x] |
| R14 | Insp. `merger.md:96-100` | No listado → no aplicar, registrar, `escalate` | [x] |
| R15 | Insp. `docs/protocol.md:157-159`, `reviewer.md:268-270`, `merger.md:101-103` | Regla de filas parciales en los tres | [x] |
| R16 | Insp. `docs/protocol.md:133-159` | Quién completa/aprueba/usa y efecto con y sin fila | [x] Dos tablas Quién/Qué y Efecto |
| R17 | `grep -rn "Formato del body de un issue importable"` fuera de `specs/`; insp. `docs/specs.md:201` | 0 coincidencias; existe «Formato de una user story» | [x] 0 coincidencias |
| R18 | Insp. `docs/specs.md:209-211` | Título en el título del issue; el body no lo repite | [x] |
| R19 | Insp. `docs/specs.md:213-220` | Cuatro secciones en orden, Como/quiero/para y tres rótulos | [x] |
| R20 | Insp. `docs/specs.md:221-229` | Reconocimiento por texto normalizado (igualdad / contiene) | [x] |
| R21 | Insp. `docs/specs.md:231-232` | Opcionales como texto en `description` | [x] |
| R22 | Insp. `docs/specs.md:234-240`; rv «R22/R45/R46» | Cinco ejemplos de línea no válida; el importador las rechaza | [x] Los cinco y el párrafo; rechazadas con su `<k>` |
| R23 | Insp. `docs/specs.md:249-257` | Tabla de volcado con `title`/slug, `description`, `acceptance`, `issue`, lote, `order` no del body | [x] |
| R24 | Insp. `docs/specs.md:259-281` | Errores, nada creado, todos a la vez | [x] |
| R25 | Insp. `docs/specs.md:205-207` | Menciona la plantilla y enlaza la guía | [x] |
| R26 | Insp. `docs/specs.md:283-296` | Decisión registrada (texto, lote, no se leen «Bloquea a»/«Orden de carga», 10 en 10) | [x] |
| R27 | rv «R27 order = máximo 130 + 10», «raíz vacía: order 10», lote C→B→A, «order 60»; importación real del #25 | Mayor + 10, de 10 en 10; 10 sin features | [x] 140; 10; 140/150/160; 60; real: `order 130` (máximo de la copia 120) |
| R28 | rv «R28 claves exactas» | `name,order,title,description,status,issue,acceptance` | [x] |
| R29 | `ls docs/user-stories.md` | Existe | [x] |
| R30 | Insp. `docs/user-stories.md` «Título y body» (l. 7) | Título vs body | [x] |
| R31 | Insp. «Secciones» (l. 14-31) | Obligatorias, opcionales, remite a `docs/specs.md` | [x] |
| R32 | Insp. «Criterios» (l. 33-57) | 1 aceptada, 3 o más rechazadas | [x] 1 y 6 |
| R33 | Insp. «Crear el issue» (l. 59-65) | Crear con la plantilla | [x] |
| R34 | Insp. «Varios issues» (l. 67-90) | Dependencias primero, `#<n>`, importar el último, 10 en 10, `[SKIP]`, «Bloquea a» no se sigue | [x] Con ejemplo A ← B ← C (140/150/160) |
| R35 | Insp. «Importar» (l. 98-108) | Todos los errores a la vez, corregir en GitHub, reimportar | [x] |
| R36 | rv «R36 …» (3 casos) | Un único bloque `markdown` con 4 + 1 secciones; `json` con `title`, `acceptance`, `order` | [x] |
| R37 | rv «R37 …» (2 casos) | Mismas secciones, orden y rótulos que la plantilla | [x] |
| R38 | `grep -n user-stories README.md` | Enlace | [x] `README.md:49` |
| R39 | Insp. `docs/knowledge/index.md:12-13` | Enlace fuera de la tabla (antes de «## Módulos») | [x] |
| R40 | Insp. `docs/index.md:126`, `:128`, `:154`, `:159` | Tres entradas; `issue_import.mjs` → «Formato de una user story» | [x]; `./init.sh`: «129 enlaces locales apuntan a archivos existentes» |
| R41 | Insp. `AGENTS.md:38` | Fila de `docs/user-stories.md` | [x] |
| R42 | Insp. `docs/structure.md:19` | Árbol con `user-stories.md` | [x] |
| R43 | rv «R43/R44 …», «R43 sin carpeta»; real `import 4` | Código 1, sin carpeta | [x]; real: `EXIT=1`, sin `specs/4-*` |
| R44 | rv «R43/R44 …», «R44 cuatro secciones …»; real `import 4` | Cabecera exacta + `  - falta la sección obligatoria «…»` en orden | [x] Mensaje exacto |
| R45 | rv «R22/R45/R46», «R45 sin carpeta» | Código 1, sin carpeta | [x] |
| R46 | rv «R22/R45/R46» (incluye línea con espacios finales); real `import 4` | `  - línea <k>: «<texto sin espacios finales>» no es un criterio …` | [x] |
| R47 | rv «R47/R65 orden …» | Secciones, «Depende de», líneas | [x] |
| R48 | rv «R48 criterios vacíos», «R48/R73 …», «R48 nada creado» | Mensaje de R13 de `202612052042-…`, tras el bloque de formato | [x] |
| R49 | rv «R49 otro orden + opcional» | Crea | [x] |
| R50 | rv «R50 acceptance recortado y en orden» | `["Primero","Segundo"]` | [x] |
| R51 | rv «R51 sin la línea # título», «título distinto», «CRLF: …» | Body sin la línea `# <título>`, recortado | [ ] **FAIL con CRLF**: el resto del body pasa de `\r\n` a `\n` (ver «Cambios requeridos» 1). Con LF: PASS |
| R52 | rv «R52 …» | Front matter `---` con `name`, `about`, `title`, `labels` | [x] |
| R53 | rv «R53 …» | Cuatro `##` en orden, sin título, un criterio válido | [x] |
| R54 | rv «R54 sin <!-- ni <...>» | Sin comentarios HTML ni `<…>` en el body | [x] |
| R55 | rv «R55 plantilla sin modificar» | Crea sin error | [x] |
| R56 | rv «R56 title/acceptance/description/order» | Igual al ejemplo de la guía | [x] |
| R57 | rv «R57 precedido de # título»; `r57crlf.mjs` | `description` igual a R56 | [x] con el ejemplo tal cual (LF). Con el mismo ejemplo en CRLF: `R57 description igual a R56: false` (consecuencia de R51) |
| R58 | Insp. `README.md:44-51`, `:56-60` | Menciona la plantilla; «Adoptarlo» lista plantilla y guía | [x] |
| R59 | Insp. `.claude/commands/import-issue.md:18-29` | Todo el stderr tal cual, no tocar `specs/`, no reintentar, único pedido | [x] |
| R60 | Insp. `leader.md:436-449` | Misma conducta | [x] |
| R61 | `git show --stat 4378506` (7 destinos, trailer `Agente: humano`); `git show --stat 620b733` (solo `draft/` y docs no de enforcement); `node scripts/draft_flow.mjs check <name>` | Destinos solo por la promoción; `check` 0 | [x] `check`: «sin cambios pendientes», código 0 |
| R62 | `process_implementer.md` «Checklist por R<n>» y este informe | Una comprobación por `R<n>` | [x] |
| R63 | — | `draft/` borrado y `./init.sh` 0 al cerrar (T17) | Pendiente del cierre, según indica el leader; hoy `./init.sh` 0 |
| R64 | Insp. `docs/specs.md:242-247`; rv `dependencies(…)` (11 casos) y «sin seguir #n fuera de Depende de» | `#<n>` o «ninguna», texto libre, solo «Depende de» | [x] `[13]`, `[3,4]`, `[]` para `owner/repo#12`, `abc#12`, `#012`, `#12a`, `_#12`, URL |
| R65 | rv «R47/R65 …»; «Depende de» sin negrita reconocida | Línea de R65 | [x] |
| R66 | rv «R66 …» (5 casos) | Línea de R66; «ninguna», «Ninguno.», «NINGUNA.», «Ningúna» válidas | [x] |
| R67 | rv «R67 fetch 3,2,1», «fetch no pide importados»; real `import 25` (`gh issue view 25 --json number,title,body,state`) | Consulta el lote desde `<id>`, no los importados | [x] |
| R68 | rv «R68 [SKIP] importado»; real `import 25` | `[SKIP]  #<d> ya importado en specs/<name>/ (dependencia de #<m>)` | [x] real: `[SKIP]  #13 ya importado en specs/13-remediacion-…/ (dependencia de #25)` |
| R69 | rv «R69 …» (2 casos) | `[SKIP]` de cerrado; no recorre sus dependencias | [x] `fetch` `20,5` |
| R70 | rv lote C→B→A, «desempate 4, 9, 20», «topoOrder diamante» | Topológico con desempate por número | [x] |
| R71 | rv «R71 ciclo …» (4 casos: A↔B, auto-cita, ciclo sin el `<id>`, ciclo de 3) | Mensaje exacto, empieza y termina por el menor, nada creado | [x] `#3 → #5 → #4 → #3` |
| R72 | rv «R72 …» (dependencia inexistente, formato inválido, lote mixto); limpieza de E/S por inspección (`scripts/issue_import.mjs:550-553`) | Código 1 sin crear nada | [x] |
| R73 | rv «R73/R81 informe único …» | Por issue en orden creciente (consulta, slug, formato, R48, carpeta) y ciclo al final, cada error con `[harness] ` | [x] Seis errores, orden exacto |
| R74 | rv «R74 --name solo para <id>» | `1-uno-dep`, `2-x` | [x] |
| R75 | rv «R75 carpeta de dependencia ocupada» | Mensaje con `import <n> --name <otro-slug>`, nada creado | [x] |
| R76 | Real `node scripts/issue_import.mjs import 25 --root <copia>`; rv «R76 formato de línea» | `[OK]    feature specs/<name>/ creada desde el issue #<n> (pending, order <order>)` | [x] real: `[OK]    feature specs/25-…/ creada desde el issue #25 (pending, order 130)`, `EXIT=0` |
| R77 | rv «R77 no consulta #77» | `fetch` solo `[1]` | [x] |
| R78 | rv «R78 a fetch solo enteros»; inspección `fetchIssue` (`String(number)`, l. 121) | Solo enteros positivos | [x] `[1,2,3]` con `#2; rm -rf / #3 \`x\` $(y)` |
| R79 | Insp. `import-issue.md:8-17`, `:30-38`; `leader.md:424-435`, `:450-457` | Lote, `[SKIP]`, atomicidad, R75, informe de creadas y omitidas | [x] |
| R80 | Insp. `docs/specs.md:298-303` (y enlace desde la fila `order`, l. 124); `docs/user-stories.md:92-96` | Motivo del + 10 con el ejemplo 145 | [x] |
| R81 | rv «R73/R81 …», «IssueEnvError en dependencia», «<id> ya importado», «fetch(<id>) lanza»; real `import 99999` | Acumula; corta solo por entorno o `<id>` | [x] real: `[harness] el issue #99999 no existe: …`, `EXIT=1` |

Importaciones reales con `gh` (design §8), con `--root` sobre la copia de `mkroot.mjs`
(`git status --porcelain` del repo vacío después): `import 25` → código 0 con las
líneas de R68 y R76; `import 4` (con `specs/3-*` y `specs/4-*` quitadas de la copia)
→ código 1, cabecera de R44, dos secciones que faltan y nueve líneas `[ ] …` de R46,
sin carpeta; `import 99999` → código 1; `import 4` con la feature presente → «ya fue
importado», código 1.

## Tasks completas

- T1-T15, T18, T19: [x]
- T16: [ ] en `tasks.md`, justificada en `process_implementer.md` («Tasks»). Su
  condición ya se cumple: `node scripts/draft_flow.mjs check <name>` sale con 0 y el
  commit `4378506` (`Agente: humano`) contiene los siete destinos.
- T17: [ ] justificada (cierre tras `APPROVED`; R63).

## Checkpoints

- C1: [x] Archivos base y documentos obligatorios presentes; 15 features con
  `feature.json` e `history.md`; `./init.sh` código 0.
- C2: [x] Una sola `in_progress`; commits en `25_declarar-…`; «Sesión actual»
  describe la sesión activa; `git diff --name-only origin/main...HEAD` solo toca
  `specs/25-…/` y las rutas de design §2; worktree limpio antes de este informe.
- C3: [x] Sin manifiestos en la raíz; sin `TODO` ni trazas de depuración (los
  `console.log` de `main` son la salida de R68/R76).
- C4: [x] `./init.sh` verde; una comprobación por `R<n>` en este informe; sin
  código del sistema.
- C5: [x] Sin archivos sospechosos. La entrada de Bitácora del implementer y el
  cierre se hacen tras `APPROVED` (`implementer.md`, paso 8).
- C6: [x] Tres archivos del spec; EARS; cada `R<n>` con comprobación; informes en
  `specs/<name>/`.
- C7: [x] `harness.json`, `guard.mjs`, `protocol.mjs`, `"agent": "leader"`,
  `permissions.ask` con `git push` y `gh pr create`, `core.hooksPath=githooks`; no
  existe `progress/bypass/`.

## `./init.sh`

Código 0 («[OK] Entorno listo»); solo los seis `[WARN]` de `tbd` de
`dev_commands`. `node scripts/draft_flow.mjs check <name>`: código 0.

## Salidas del `[FAIL]` y Remediación

No aplica: sin `R<n>` de remediación; `harness.json` y los listados de
vulnerabilidades no cambian; `audit` en `tbd` (sin líneas de vulnerabilidad).

## Tests de cobertura

No aplica: feature del harness, sin tests ni cambios de cobertura.

## Forma de la cobertura

No aplica: no cambia `coverage` ni su configuración.

## Cambios requeridos

1. **R51 (y R57 con CRLF): `stripTitleLine` altera los saltos de línea del body.**
   `scripts/issue_import.mjs:286-292` devuelve `lines.slice(i + 1).join("\n")`
   tras partir por `\r\n|\r|\n`: cuando quita la línea `# <título>`, convierte todos
   los `\r\n` del resto del body en `\n`, mientras que sin esa línea `description`
   conserva el body tal cual. R51 pide «el body sin esa línea» (el body es «tal como
   lo devuelve `gh`»), y R57 exige que el `description` sea igual al de R56.
   Evidencia (`r57crlf.mjs`, ejemplo de `docs/user-stories.md` con `\r\n`):
   `R56 (CRLF) contiene \r\n: true`, `R57 (CRLF) contiene \r\n: false`,
   `R57 description igual a R56: false`; `rv.mjs`: «FAIL R51 CRLF: resto del body
   intacto». Los bodies de issues escritos en la web de GitHub (el flujo de R33 con
   la plantilla) suelen llegar con `\r\n`. Corrección esperada: quitar solo la
   línea del título y su terminador, conservando el resto del body byte a byte
   (p. ej. cortar el string original tras el terminador de esa línea). Como
   `scripts/issue_import.mjs` es de enforcement, el cambio va por el draft
   (`node scripts/draft_flow.mjs add <name> scripts/issue_import.mjs`) y requiere
   una nueva promoción humana. Añadir a `process_implementer.md` la comprobación
   con CRLF que verifique el resto del body intacto (la fila actual «LF y CRLF …
   idéntico» no lo detectó).

Observación no bloqueante: el término «lote» (`docs/specs.md:283-296`,
`.claude/agents/leader.md`, `.claude/commands/import-issue.md`) es nuevo y no tiene
entrada en `docs/index.md` (`docs/conventions.md`, «Índice de referencias»). R40 no
la exige; queda a criterio del leader y el humano.
