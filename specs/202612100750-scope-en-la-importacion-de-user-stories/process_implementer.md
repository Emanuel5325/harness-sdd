# Implementación — feature 202612100750-scope-en-la-importacion-de-user-stories

**Resultado:** done

Modo normal, vuelta 1/3. Tasks T9-T12 hechas y marcadas; T13 (cierre) pendiente del `APPROVED` del reviewer, como indica el leader. Feature `harness`: sin tests; la evidencia es el arnés de `design.md` §7, las regresiones de §9 y las inspecciones `V<n>`. Los destinos de enforcement ya están promovidos por el humano (`draft_flow check` sale con 0); esta sesión no tocó ninguno.

## Archivos tocados

| Archivo | Creado/modificado | Motivo |
|---------|-------------------|--------|
| `specs/202612100750-scope-en-la-importacion-de-user-stories/tasks.md` | Modificado | T9-T12 marcadas |
| `specs/202612100750-scope-en-la-importacion-de-user-stories/history.md` | Modificado | Sesión actual: agente, inicio y plan del modo normal |
| `specs/202612100750-scope-en-la-importacion-de-user-stories/process_implementer.md` | Creado | Este informe |

Ningún otro archivo del repositorio cambió (`git status` limpio salvo estos tres). Los scripts del arnés viven fuera del repo (en el directorio temporal de la sesión) y no se versionan.

## Arnés L1-L16 sobre el repositorio (T9; `<S>` = repo, draft ya promovido)

Procedimiento exacto de `design.md` §7, ejecutado en Git Bash (Windows, Node v26.14.0) desde la raíz del repo: directorio temporal fuera del repo con `gh` simulado (`gh.mjs` + `gh.cmd`, lee `issues.json`, registra en `calls.log`), una raíz git por caso (`git init`, `origin` ficticio, `specs/`), los issues 201-213 de la tabla de §7 y `PATH="$T/bin:$PATH" node scripts/issue_import.mjs import <args> --root "$T/rK"`; L11-L13 con `node --input-type=module -e` sobre `createFeature`. Sin red ni el `gh` real; el directorio temporal se borra al terminar. Resultado: **16/16 casos correctos**, código de salida 0 del arnés.

| Caso | Esperado | Obtenido | Resultado |
|------|----------|----------|-----------|
| L1 `201` | Código 0; `"scope": "harness"`; 8 claves de §5.4 en orden | Código 0; scope `harness`; claves `name,order,title,description,status,scope,issue,acceptance` | PASS |
| L2 `202` | Código 1; stderr = `M1` de #202; `specs/` vacío | Código 1; stderr una línea `[harness] el issue #202 no define su scope (línea "- **Scope:** harness\|app" en «Orden y dependencias»): pregunta al humano y reintenta con --scope harness\|app`; `specs/` vacío | PASS |
| L3 `202 --scope app` | Código 0; `app` | Código 0; scope `app` | PASS |
| L4 `201 --scope app` | Código 1; `M6`; `specs/` vacío | Código 1; `[harness] --scope app no coincide con el scope "harness" del body del issue #201`; `specs/` vacío | PASS |
| L5 `206 --scope harness` | Código 0; 206 `harness`, 207 `app`; sin `M6` | Código 0; 206 `harness`; 207 `app`; stderr vacío | PASS |
| L6 `203 --scope app` | Código 1; `M2` #204, `M2` #205, última línea `M3` = `#204, #205`; `specs/` vacío | Código 1; tres líneas: `M2` de #204, `M2` de #205 (comando entre comillas invertidas), `[harness] dependencias sin scope, en el orden en que se importan: #204, #205`; `specs/` vacío | PASS |
| L7 `204 --scope harness`; `205 --scope app`; `203` | Tres códigos 0; `[SKIP]` en la 2.ª y 3.ª; scopes `harness`, `app`, `app`; `order` crecientes | Códigos 0,0,0; 2.ª: `[SKIP]  #204 ya importado en specs/204-dependencia-sin-scope-a/ (dependencia de #205)`; 3.ª: `[SKIP]` de #204 y #205; scopes `harness,app,app`; `order` 10,20,30 | PASS |
| L8 `210` | Código 1; grupo #208 `M4` (`"Harness"`), grupo #209 `M5`; sin `M3` | Código 1; exactamente esas dos líneas; sin `M3` | PASS |
| L9 `212` con `specs/211-errores-en-orden/` previa | Código 1; #211: criterios vacíos, `M2`, carpeta existente; última línea `M3` = `#211` | Código 1; cuatro líneas en ese orden (criterios vacíos, `M2` de #211, `ya existe specs/211-errores-en-orden: importa primero la dependencia #211 con \`node scripts/issue_import.mjs import 211 --name <otro-slug>\` y reintenta`, `M3` `#211`) | PASS |
| L10 `5 --scope bogus` | Código 1; `M7`; `calls.log` sin llamadas nuevas | Código 1; `[harness] --scope debe ser harness o app (valor: "bogus")`; `calls.log` idéntico antes y después | PASS |
| L11 `createFeature` con la plantilla sin modificar | `IssueImportError` = `M4` de #1 con `"harness\|app"`; `specs/` vacío | `IssueImportError "el issue #1 define un scope no válido en el body (valor: \"harness\|app\"): debe ser harness o app"`; `specs/` vacío | PASS |
| L12 plantilla con `harness\|app` → `harness` | Crea `1-plantilla`, `"scope": "harness"` | `CREADA 1-plantilla`; scope `harness` | PASS |
| L13 «Ejemplo completo» de `docs/user-stories.md` | `title`, `acceptance`, `description` de R56 de la 25; `"scope": "app"` | `CREADA 130-exportar-las-notas-a-csv`; scope `app`; título y tres criterios correctos; `description` = body sin espacios en los extremos | PASS |
| L14 `213` | Código 1; «falta la sección obligatoria «Orden y dependencias»» y `M1` de #213 | Código 1; cabecera de formato, `  - falta la sección obligatoria «Orden y dependencias»` y `M1` de #213 | PASS |
| L15 todas las salidas de L1-L14 | Sin `ReferenceError`, `TypeError` ni pila | 16 salidas de stderr revisadas, 0 con error de ese tipo | PASS |
| L16 `node --check scripts/issue_import.mjs` y carga del módulo | Código 0, sin stderr | `--check`: 0, stderr vacío; carga (`await import`): 0, stderr vacío | PASS |

Para repetirlo: el arnés sigue punto por punto `design.md` §7 (la tabla de issues y la de casos son la especificación). Mi implementación está en el directorio de scratchpad de la sesión (`harness_l1_l16.mjs`, uso `node harness_l1_l16.mjs <raíz del repo> repo`); si no está disponible para el reviewer, basta escribir el mismo procedimiento.

### Comprobaciones adicionales de R20 y de regresión sobre las funciones exportadas (sin `gh`)

`node <scratchpad>/extra_r20.mjs <raíz del repo>` importa `scripts/issue_import.mjs` y llama a las funciones con `fetch` inyectado en directorios temporales fuera del repo. Resultado: 8/8.

| Caso | Comprobación | Obtenido |
|------|--------------|----------|
| E1 | `importIssue(r, 1, { slug: "otro", scope: "app", fetch })` con dependencia #2 con scope `harness` | Carpetas `1-otro` (scope `app`) y `2-dep` (scope `harness`): `--scope` solo llega al pedido |
| E2 | `prepareFeature(specsDir, issue, null, { dependency: true })` y con `{ scope: "app" }` | `scopeMissing: true` y un error; con scope `app`, sin errores y `feature.scope = "app"` |
| E3 | `createFeature(r, issue, "mi-slug", null)` y `createFeature(r, issue, "x", "app")` | Devuelve `2-mi-slug` y `1-x`, sin `ReferenceError` |
| E4 | `resolveScope` con línea, con opción, sin ambas (pedido y dependencia) y con discordancia | Valor del body, la opción, `M1`, `M2` y `M6` |
| E5 | R67/R68 de la 25: importar #1 con #2 ya importado | `fetch` llamado solo para `1`; `[SKIP]  #2 ya importado en specs/2-dep/ (dependencia de #1)` |
| E6 | R69 de la 25: dependencia cerrada | `[SKIP]  #2 está cerrado: no se importa (dependencia de #1)`; solo se crea `1-raiz` |
| E7 | R71 de la 25: ciclo `#1 → #2 → #1` | Última línea `[harness] las dependencias forman un ciclo: #1 → #2 → #1; no se importa ningún issue`; sin `M3`; nada creado |
| E8 | R57 de la 25: body precedido por `# <título>` | `description` igual al de R56 y sin la línea del título |

## Regresiones de `design.md` §9 (vigentes, no reemplazadas)

| Regresión | Comprobación | Esperado | Obtenido |
|-----------|--------------|----------|----------|
| R44, R45 de la 26 | `scripts/init.mjs` en una raíz temporal (`git archive HEAD`) con una feature `202601010101-prueba` sin `scope`, con `harness`, con `app` y con `bogus` | Sin `[FAIL]` sobre `'scope'` en los tres primeros; con `bogus`, `[FAIL]` que nombra el archivo y `'scope'` y código distinto de 0 | Sin `scope`, `harness` y `app`: código 0 y ningún `[FAIL]`; `bogus`: `[FAIL]  specs/202601010101-prueba/feature.json: 'scope' debe ser "harness" o "app" (valor: "bogus")`, código 1 |
| R50 de la 26 | L10 | `M7`, sin llamadas a `gh` | Cumplido (L10) |
| R57 de la 26 | `grep -rn "harness o sistema" AGENTS.md README.md CLAUDE.md CHECKPOINTS.md docs .claude/agents .claude/commands frontend/docs backend/docs` | Sin salida, código 1 | Sin salida, código 1 |
| R65 de la 26 | `grep -n "^argument-hint" .claude/commands/import-issue.md` | `argument-hint: <id del issue> [--scope harness\|app]` | `3:argument-hint: <id del issue> [--scope harness\|app]` |
| R37 de la 25 | Inspección de «Orden y dependencias» de `.github/ISSUE_TEMPLATE/user-story.md` y del body del «Ejemplo completo» de `docs/user-stories.md` | Mismas cuatro secciones, mismo orden y mismos rótulos | Ambos: Historia, Contexto, Criterios de aceptación, Orden y dependencias con `Scope`, `Orden de carga`, `Depende de`, `Bloquea a` |
| R53, R54 de la 25 | Inspección de la plantilla; `grep -n "<!--\|<[a-z]" .github/ISSUE_TEMPLATE/user-story.md` | Cuatro secciones `##` en orden, sin título y con un criterio; sin salida | Cumplido; sin salida, código 1 |
| R56, R57 de la 25 | L13 y E8 | Según la tabla anterior | Cumplido |
| R67-R72, R75 de la 25 | L5-L9, E5-E7 | Según R67-R72 y R75 | Cumplido: consulta con `gh issue view <n> --json number,title,body,state` solo para el lote (`calls.log` de L10 sin llamadas nuevas; E5), `[SKIP]` de importado y de cerrado, orden topológico (L7: `order` 10,20,30), ciclo, atomicidad (L6, L8: `specs/` vacío) y carpeta existente de una dependencia (L9) |
| R79 de la 25 | Inspección de `.claude/commands/import-issue.md` y de `.claude/agents/leader.md`, «Importar issues» | Lote, `[SKIP]`, atomicidad, carpeta existente de una dependencia e informe de creadas y omitidas | Presentes (pasos 1 y 4 de ambos) |
| Búsqueda de «test» (§6.1 de la 26) | `grep -rn -i "test" AGENTS.md README.md CLAUDE.md CHECKPOINTS.md docs .claude/agents .claude/commands frontend/docs backend/docs` y comparación con los árboles de `72e5de0^1` y `72e5de0^2` (`git grep -h -i test`) | Ninguna línea nueva respecto a los dos lados del merge, es decir, ninguna exigencia nueva de tests | 145 líneas distintas hoy; 0 que no existan en alguno de los dos árboles padre. `docs/user-stories.md` y `.claude/commands/import-issue.md` no contienen «test» |

## Inspecciones V1-V18 y V33-V42 (T10)

| V | Comprobación | Obtenido |
|---|--------------|----------|
| V1 | `docs/specs.md`, «Formato de una user story», punto 4 | «**Orden y dependencias**: las líneas **Scope**, **Orden de carga**, **Depende de** y **Bloquea a**.» (L223-224) |
| V2 | Ídem, párrafo «Línea «Scope»» | Obligatoria, `- **Scope:** harness` o `- **Scope:** app`, remite a «Scope de un issue importado» (L254-256) |
| V3 | Ídem, tabla de volcado | Fila «Línea **Scope** de «Orden y dependencias»» → `scope` con `--scope` solo para el issue pedido; «Orden y dependencias (salvo **Scope**)» (L266-267) |
| V4 | Ídem, «Errores del importador» | Viñeta de errores de scope con `no define su scope` (pedido o dependencia), no válido, repetido, no coincide y la línea `dependencias sin scope…`; párrafo siguiente con la excepción (el leader pregunta el scope y reimporta) (L284-299) |
| V5 | `docs/specs.md`, «`feature.json`»; `grep -n "campo es opcional" docs/specs.md` | Fila de `scope` (L129) y frase (L133-136) de `design.md` §4.1 a-b; grep sin salida, código 1 |
| V6 | Frase de §4.1 b + `init` sin `scope` | Frase presente; `init` sin `[FAIL]` por `scope` (regresión R44/R45 de arriba) |
| V7 | `grep -n "scope" docs/conventions.md`; `grep -n "(opcional)" docs/conventions.md` | L41-42 con «`scope` (obligatorio en las features nuevas; las anteriores pueden no tenerlo) e `issue` (opcional)»; sin «`scope` (opcional)» |
| V8 | `sed -n '/^## Orden y dependencias/,$p' .github/ISSUE_TEMPLATE/user-story.md` | Primera viñeta `- **Scope:** harness\|app`, luego Orden de carga, Depende de, Bloquea a |
| V9 | `docs/user-stories.md`, «Secciones», punto 4 | Cuatro líneas; **Scope** obligatoria con el significado de `harness` y `app` y remisión a `docs/specs.md`, «Scope de una feature» |
| V10 | Ídem, «Crear el issue» | «En la línea `- **Scope:** harness\|app` deja solo uno de los dos valores: con `harness\|app` el importador rechaza el issue por scope no válido.» (equivale a `M4`, L11 lo confirma) |
| V11 | Ídem, «Ejemplo completo», body | «Orden y dependencias» empieza por `- **Scope:** app` |
| V12 | Ídem, `feature.json` resultante | `"scope": "app"` entre `order` y `acceptance`; frase «`scope` sale de la línea **Scope**» |
| V13 | Ídem, «Importar» | `--name` y `--scope harness\|app`, ambos solo para el issue pedido; «Varios issues», punto 2: «Cada issue del lote necesita su propia línea **Scope**.» |
| V14 | Ídem, «Importar», párrafo de la excepción | Pregunta «¿harness o app?» por cada uno, dependencias sin scope primero con su `--scope`, después el pedido; `--scope` nunca a las dependencias; sin pedir corrección en GitHub |
| V15 | `docs/specs.md`, «Scope de un issue importado», viñeta **Sección** | Texto normalizado igual a «orden y dependencias» (L336-338) |
| V16 | Ídem, viñeta **Lote** | `--scope` solo al pedido, nunca a una dependencia (L347-349) |
| V17 | Ídem, tabla | Filas «Dependencia del lote: una línea de scope…» y «no lo define» (código 1, `M2`, línea `M3`); cabecera «`--scope` (solo el issue pedido)» (L363-373) |
| V18 | Ídem, párrafo «Si un issue del lote no define su scope…» | Única excepción, pregunta por cada uno, orden de `M3`, reintento y registro como `decisión` (L351-361) |
| V33 | `.claude/agents/leader.md`, «Importar issues», paso 1 | `scope` de cada feature sale de la línea del body de su issue; `--scope` solo a `<id>` (L466-481) |
| V34 | Ídem, paso 2, 1.ª y 2.ª viñeta | Una pregunta «¿harness o app?» por issue sin scope, sin deducirlo ni aplicar una respuesta a otro (L482-490) |
| V35 | Ídem, paso 2, 3.ª viñeta | Importa cada dependencia en el orden de `M3` con `--scope <valor>` y reintenta `<id>` con `--scope` si no lo define (L491-496) |
| V36 | Ídem, paso 2, 4.ª viñeta | Cada respuesta como intervención `decisión` en la «Sesión actual» del `history.md` creado (L497-498) |
| V37 | Ídem, pasos 2-3 | Excepción única; con otros errores se aplica el paso 3 a todos y la pregunta de scope va en el mismo mensaje (L482-485, L516-519) |
| V38 | `.claude/commands/import-issue.md`, pasos 1-2 | `scope` de la línea del body de su issue; `--name` y `--scope` solo al pedido |
| V39 | Ídem, paso 2 | Una pregunta por issue sin scope, dependencias primero en el orden de `M3` con su `--scope`, reintento y registro de cada respuesta |
| V40 | Ídem, pasos 2-3 | Excepción solo para «no define su scope»/«dependencias sin scope»; con cualquier otro error, la conducta del paso 3 a todos |
| V41 | `grep -c "Si el humano pide cambios, regístralo, commitea" .claude/agents/leader.md` | `1` |
| V42 | `requirements.md`, `## Requisitos reemplazados` | Última sección (L324); columnas `Feature de origen`, `R<n> reemplazado`, `R<n> que lo sustituye`, `Motivo`; filas de la 25 (R19, R28, R35, R55, R59, R60, R73), de la 26 (R35, R40, R41, R43, R46-R49, R73, R60, R64) y de la 5 (R16, R22) |
| `argument-hint` (R65 de la 26) | `grep -n "^argument-hint" .claude/commands/import-issue.md` | `<id del issue> [--scope harness\|app]` |

## Merge y promoción (T11)

| V | Comprobación | Esperado | Obtenido |
|---|--------------|----------|----------|
| V43 | `git log --format='%H %P' -1 72e5de0`; `git show --stat 72e5de0`; `git log --oneline 72e5de0..HEAD -- scripts/issue_import.mjs .claude/agents/leader.md .claude/commands/import-issue.md .github/ISSUE_TEMPLATE/user-story.md` | Los destinos cambian solo en el commit del merge, con `process_merger.md`; ningún commit posterior | `72e5de0` tiene dos padres (`8e66502` y `ac26ce1`) e incluye los cuatro destinos, `process_merger.md`, `process_reviewer_merge.md` y los demás informes; el `git log 72e5de0..HEAD` de los cuatro destinos devuelve 0 commits |
| V46 | `git merge-base --is-ancestor ac26ce1 HEAD; echo $?` | `0` | `0` |
| V47 | `git show 72e5de0:specs/202612100750-scope-en-la-importacion-de-user-stories/process_reviewer_merge.md \| grep -m1 '^\*\*Veredicto:\*\*'` | `**Veredicto:** APPROVED` | `**Veredicto:** APPROVED` |
| V48 | `git diff --name-only origin/main...HEAD` (`origin/main` = `ac26ce1`) | Solo `design.md` §2 de la 26 y de esta feature y las dos carpetas de `specs/` | Fuera de `specs/26-…/` y `specs/202612100750-…/`: `.claude/agents/{implementer,leader,reviewer,spec_author}.md`, `.claude/commands/import-issue.md`, `.github/ISSUE_TEMPLATE/user-story.md`, `AGENTS.md`, `CLAUDE.md`, `README.md`, `docs/{architecture,conventions,index,protocol,specs,user-stories,verification}.md`, `scripts/{init,issue_import}.mjs`; todos están en §2 de la 26 o de esta feature |
| — | `node scripts/draft_flow.mjs check 202612100750-scope-en-la-importacion-de-user-stories; echo $?` | Código 0 | `[OK]    draft de 202612100750-scope-en-la-importacion-de-user-stories: sin cambios pendientes`; código 0 |
| V49 (previa al cierre) | `./init.sh; echo $?` | `0` | `[OK]    Entorno listo. Puedes empezar a trabajar.`; código 0 (solo `[WARN]` por los comandos `tbd` de `frontend/` y `backend/`) |

## Draft de enforcement

`node scripts/draft_flow.mjs check 202612100750-scope-en-la-importacion-de-user-stories` sale con 0: los cuatro destinos (`.claude/agents/leader.md`, `.claude/commands/import-issue.md`, `.github/ISSUE_TEMPLATE/user-story.md`, `scripts/issue_import.mjs`) ya coinciden con su draft porque el humano lo promovió antes del commit del merge. No hay destinos pendientes, por lo que no hacía falta una raíz de `stage`. `specs/…/draft/` se borró en el cierre (T13), tras el `APPROVED`.

## Cierre (T13, tras el `APPROVED` de la vuelta 1/3)

| Paso | Comprobación | Esperado | Obtenido |
|------|--------------|----------|----------|
| 1 | `node scripts/draft_flow.mjs check 202612100750-scope-en-la-importacion-de-user-stories; echo $?` (antes de borrar) | Código 0 | `[OK]    draft de 202612100750-scope-en-la-importacion-de-user-stories: sin cambios pendientes`; código 0 |
| 2 | Borrado de `specs/202612100750-scope-en-la-importacion-de-user-stories/draft/`; `ls` de la carpeta | Sin `draft/` | Sin `draft/` |
| 3 | `ls progress/human_actions/202612100750-scope-en-la-importacion-de-user-stories` | No existe (no hubo acciones humanas), nada que borrar | `No such file or directory` |
| 4 | `./init.sh; echo $?` | `0` | `[OK]    Entorno listo. Puedes empezar a trabajar.`; código 0 (solo `[WARN]` por los comandos `tbd` de `frontend/` y `backend/`) |
| 5 | `feature.json` → `"status": "done"`; T13 marcada; Bitácora de `history.md` con la entrada de cierre y la «Sesión actual» devuelta a la plantilla | Hecho | Hecho |

## Trazabilidad

| R<n> | Comprobación (comando o inspección) | Resultado esperado | Resultado obtenido |
|------|-------------------------------------|--------------------|--------------------|
| R1 | V1: `docs/specs.md`, «Formato de una user story», punto 4 | Las cuatro líneas en el orden Scope, Orden de carga, Depende de, Bloquea a | Presente (L223-224) |
| R2 | V2: Ídem, párrafo «Línea «Scope»» | Obligatoria, `harness`/`app`, remite a «Scope de un issue importado» | Presente (L254-256) |
| R3 | V3: Ídem, tabla de volcado | Fila de **Scope** → `scope`, con `--scope` solo para el pedido | Presente (L266) |
| R4 | V4: Ídem, «Errores del importador» | `M1`-`M6` y excepción de `M1`/`M2`/`M3` (el leader pregunta) | Presente (L284-299) |
| R5 | V5: `docs/specs.md`, «`feature.json`»; `grep -n "campo es opcional" docs/specs.md` | Fila y frase de §4.1 a-b: obligatorio en features nuevas, anteriores sin migrar; grep sin salida | Presente (L129, L133-136); grep sin salida, código 1 |
| R6 | V6: frase de `docs/specs.md` L133-136 + `init` con features con `harness`, `app`, sin `scope` y con `bogus` | `init` falla solo con valor no válido; sin `scope` no falla | Frase presente; sin `scope`/`harness`/`app`: código 0 sin `[FAIL]`; `bogus`: `[FAIL]` y código 1 |
| R7 | V7: `grep -n "scope" docs/conventions.md` | `scope` obligatorio en las features nuevas, sin «(opcional)» | L41-42; sin «(opcional)» tras `scope` |
| R8 | V8: `sed -n '/^## Orden y dependencias/,$p' .github/ISSUE_TEMPLATE/user-story.md` | Primera línea `- **Scope:** harness\|app` | Cumplido |
| R9 | V9: `docs/user-stories.md`, «Secciones», punto 4 | **Scope** obligatoria con significado y referencia a «Scope de una feature» | Presente |
| R10 | V10: `docs/user-stories.md`, «Crear el issue» | Deja uno de los dos valores; sin cambiarla, rechazo por scope no válido (`M4`) | Presente; L11 confirma el rechazo con `M4` |
| R11 | V11: `docs/user-stories.md`, «Ejemplo completo», body | `- **Scope:** app` primera línea de «Orden y dependencias» | Presente |
| R12 | V12: Ídem, `feature.json` resultante | `"scope": "app"` | Presente; L13 produce `"scope": "app"` con ese body |
| R13 | V13: `docs/user-stories.md`, «Importar» y «Varios issues» | `--scope` como `--name` solo al pedido; cada issue necesita su línea **Scope** | Presente |
| R14 | V14: `docs/user-stories.md`, «Importar», párrafo de la excepción | Pregunta por cada uno, dependencias primero con su `--scope`, luego el pedido; sin corregir en GitHub | Presente |
| R15 | V15: `docs/specs.md`, «Scope de un issue importado», viñeta **Sección** | Texto normalizado igual a «orden y dependencias» | Presente (L336-338) |
| R16 | V16: Ídem, viñeta **Lote** | `--scope` solo al pedido; cada dependencia, el scope de su body | Presente (L347-349) |
| R17 | V17: Ídem, tabla | Fila de dependencia sin scope con código 1, `M2` y `M3` | Presente (L371) |
| R18 | V18: Ídem, párrafo «Si un issue del lote no define su scope…» | Conducta del leader (pregunta por issue, orden de `M3`, reintento, registro) como excepción | Presente (L351-361) |
| R19 | L16: `node --check scripts/issue_import.mjs` y `node --input-type=module -e "await import('./scripts/issue_import.mjs')"` | Código 0 y stderr vacío | Código 0, stderr vacío (ambos) |
| R20 | L15 y E1-E8 (llamadas a `prepareFeature`, `createFeature`, `importIssue` y `main` en rutas con slug, scope y dependencia) | Ningún error que no sea `IssueImportError`; sin `ReferenceError` | 16 salidas de stderr sin `ReferenceError`/`TypeError`/pila; E1-E8 sin excepciones inesperadas |
| R21 | L1, L5 | Cada feature con el scope de la línea de su body | L1 `harness`; L5 206 `harness` y 207 `app` |
| R22 | L3, L7 | Con `--scope <v>` y sin línea en `<id>`, `"scope": "<v>"` | L3 `app`; L7 `204` `harness` y `205` `app` |
| R23 | L5, L6, E1 | `--scope` no se usa para ninguna dependencia (ni escribir ni comparar) | L5 sin `M6` para 207 (`app` con `--scope harness`); L6 `--scope app` no cubre a 204/205; E1 dependencia con su scope |
| R24 | L6, L2 | Código 1 sin crear nada, también con `--scope` | L6 código 1 y `specs/` vacío con `--scope app`; L2 igual |
| R25 | L6, L9 | `M2` en el grupo de la dependencia | `M2` de #204, #205 (L6) y #211 (L9) en sus grupos |
| R26 | L6, L9, E7 | Última línea `M3` en orden topológico, sin ciclo; con ciclo, sin `M3` | `M3` = `#204, #205` y `#211` como última línea; E7 sin `M3` con ciclo |
| R27 | L9 | Orden: criterios vacíos, scope, carpeta existente; todo en una ejecución | Cuatro líneas en ese orden, grupo de #211 |
| R28 | L14 y `scopeLinesOf` (lee `sectionRange(…, isDependenciesHeading)`) | Solo cuenta la sección de texto normalizado igual; «Orden y dependencias del issue» no la reconoce | L14: falta la sección y `M1` de #213 |
| R29 | L1 | Claves `name, order, title, description, status, scope, issue, acceptance` y ninguna otra | Exactamente esas ocho, en ese orden |
| R30 | L11 | `IssueImportError` con único error `M4` (`"harness\|app"`), sin crear nada | Cumplido; `specs/` vacío |
| R31 | L12 | Crea `1-plantilla` con `"scope": "harness"` | `CREADA 1-plantilla`; scope `harness` |
| R32 | L7 | Las tres importaciones (`204`, `205`, `203`) terminan con código 0 | Códigos 0, 0, 0 |
| R33 | V33: `leader.md`, «Importar issues», paso 1 | `scope` de la línea del body de su issue; `--scope` solo a `<id>` | Presente (L466-481) |
| R34 | V34: Ídem, paso 2 | Una pregunta «¿harness o app?» por issue, sin deducirlo ni aplicar una respuesta a otro | Presente (L482-490) |
| R35 | V35: Ídem, paso 2 | Dependencias en el orden de `M3` con `--scope`, luego `<id>` | Presente (L491-496) |
| R36 | V36: Ídem, paso 2 | Registro como intervención `decisión` en el `history.md` creado | Presente (L497-498) |
| R37 | V37: Ídem, pasos 2-3 | Única excepción; con otros errores, conducta del paso 3 y pregunta en el mismo mensaje | Presente (L482-485, L516-519) |
| R38 | V38: `import-issue.md`, pasos 1-2 | `scope` de la línea del body de su issue; `--scope` solo al pedido | Presente |
| R39 | V39: Ídem, paso 2 | Conducta de R34-R36 | Presente |
| R40 | V40: Ídem, pasos 2-3 | Solo `M1`/`M2`/`M3` reintentan sin corrección; otro error, conducta del paso 3 | Presente |
| R41 | V41: `grep -c "Si el humano pide cambios, regístralo, commitea" .claude/agents/leader.md` | `1` | `1` |
| R42 | V42: `requirements.md`, `## Requisitos reemplazados` | Última sección, columnas de `docs/specs.md`, filas de las features 25, 26 y 5 | Cumplido (L324-347; 20 filas) |
| R43 | V43 + `node scripts/draft_flow.mjs check 202612100750-scope-en-la-importacion-de-user-stories; echo $?` | Destinos cambiados solo en el merge `72e5de0` (con la promoción del humano); `check` en 0 | Cuatro destinos solo en `72e5de0`; 0 commits posteriores; `check` código 0 |
| R44 | Esta sección «Arnés L1-L16»; `process_reviewer.md` lo repite | Resultado esperado y obtenido de cada caso, incluidos L1, L3, L6 y L7 | 16/16 casos con esperado y obtenido |
| R45 | Esta sección «Trazabilidad»; `process_reviewer.md` la repite | Al menos una comprobación por cada `R<n>` en formato `harness` | Una fila por cada `R<n>` de R1 a R50 |
| R46 | V46: `git merge-base --is-ancestor ac26ce1 HEAD; echo $?` | `0` | `0` |
| R47 | V47: `git show 72e5de0:specs/202612100750-scope-en-la-importacion-de-user-stories/process_reviewer_merge.md \| grep -m1 '^\*\*Veredicto:\*\*'` | `**Veredicto:** APPROVED` | `**Veredicto:** APPROVED` |
| R48 | V48: `git diff --name-only origin/main...HEAD` | Solo archivos de §2 de la 26, de §2 de esta feature y las dos carpetas de `specs/` | Cumplido (lista en «Merge y promoción») |
| R49 | V49: `./init.sh; echo $?` | `0` al cerrar | `0` ahora; se repite en T13 al cierre |
| R50 | V50: `test -e specs/202612100750-scope-en-la-importacion-de-user-stories/draft; echo $?` | `1` al cerrar (T13 borra el draft) | `0` ahora: `draft/` sigue presente por diseño hasta T13; el reviewer lo comprobará tras el cierre |

R49 y R50 solo quedan satisfechos al cerrar la feature (T13, tras el `APPROVED`); hoy están verificados los comandos y el estado previo, como acuerda `tasks.md`.

## Issues sugeridos

Ninguno. (Las observaciones sobre el proceso de `/sync-main` y los conflictos de enforcement ya están registradas en el issue #44, referido en `history.md`.)
