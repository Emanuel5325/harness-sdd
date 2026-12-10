# Review — feature 202612100750-scope-en-la-importacion-de-user-stories

**Veredicto:** APPROVED
**Vuelta:** 1/3

Feature `scope: harness`: cada `R<n>` se valida con una comprobación reproducible repetida por el reviewer de forma independiente (`docs/specs.md`, «Trazabilidad (regla dura)»), sin tests. Rama `26_definir-como-se-verifica-el-harness` (decisión del humano, `history.md`), `HEAD` = `3334238`, `origin/main` = `ac26ce1`. Entorno: Git Bash en Windows, Node v26.14.0.

## Arnés L1-L16 repetido por el reviewer (R44)

Implementación propia, escrita desde `design.md` §7 sin usar los scripts del implementer. El guard no deja al reviewer escribir archivos, así que el programa se pasó a `node --input-type=module -` por stdin (con `printf '%s' '<programa>'`), con argumentos `scripts/issue_import.mjs .github/ISSUE_TEMPLATE/user-story.md docs/user-stories.md .` y desde la raíz. El directorio temporal `T` lo crea `fs.mkdtempSync(os.tmpdir()/rev-arnes-)`, fuera del repo (`C:\Users\…\AppData\Local\Temp\rev-arnes-GVHa3u`): `gh` simulado (`T/bin/gh.mjs` + `T/bin/gh.cmd`) que lee `T/issues.json` y registra cada llamada en `T/calls.log`; una raíz por caso (`git init -q`, `origin` = `https://github.com/ejemplo/repo.git`, `specs/`); los issues 201-213 de la tabla de §7; `PATH=T/bin:$PATH node scripts/issue_import.mjs import <args> --root T/rK`; L11-L13 importan el módulo y llaman a `createFeature`. Sin red ni el `gh` real. Los mensajes esperados `M1`-`M7` se compararon **línea a línea, de forma literal** con los textos de `design.md` §5.2. Resultado: **16/16 PASS**, `T` borrado y `git status --porcelain` vacío después.

| Caso | Comando (args) | Esperado (`design.md` §7) | Obtenido por el reviewer | ¿Cumple? |
|------|----------------|---------------------------|--------------------------|----------|
| L1 | `201` | Código 0; `"scope": "harness"`; solo las 8 claves de §5.4, en ese orden | Código 0; `[OK]    feature specs/201-issue-con-scope/ creada desde el issue #201 (pending, order 10)`; scope `harness`; claves `name,order,title,description,status,scope,issue,acceptance`; stderr vacío | [x] |
| L2 | `202` | Código 1; stderr = una línea, `M1` de #202; `specs/` vacío | Código 1; stderr exactamente `M1` de #202; `specs/` vacío | [x] |
| L3 | `202 --scope app` | Código 0; `"scope": "app"` | Código 0; scope `app` | [x] |
| L4 | `201 --scope app` | Código 1; `M6`; `specs/` vacío | Código 1; `[harness] --scope app no coincide con el scope "harness" del body del issue #201`; `specs/` vacío | [x] |
| L5 | `206 --scope harness` | Código 0; 206 `harness`, 207 `app`; sin `M6` para 207 | Código 0; 206 `harness`; 207 `app`; stderr vacío | [x] |
| L6 | `203 --scope app` | Código 1; `M2` de #204, `M2` de #205 y última línea `M3` = `#204, #205`; `specs/` vacío | Código 1; exactamente esas tres líneas en ese orden (el comando de `M2` entre comillas invertidas); `specs/` vacío | [x] |
| L7 | `204 --scope harness`; `205 --scope app`; `203` (misma raíz) | Tres códigos 0; `[SKIP]` de #204 en la 2.ª; `[SKIP]` de #204 y #205 en la 3.ª; scopes `harness`, `app`, `app`; `order` crecientes | Códigos 0,0,0; 2.ª: `[SKIP]  #204 ya importado en specs/204-dependencia-sin-scope-a/ (dependencia de #205)`; 3.ª: `[SKIP]` de #204 y de #205; scopes `harness,app,app`; `order` 10, 20, 30 | [x] |
| L8 | `210` | Código 1; grupo #208 con `M4` (`"Harness"`), grupo #209 con `M5`; sin `M3` | Código 1; exactamente `M4` de #208 (valor `"Harness"`) y `M5` de #209; sin `M3`; `specs/` vacío | [x] |
| L9 | `212` con `specs/211-errores-en-orden/` creada antes | Código 1; grupo #211: criterios vacíos, `M2`, carpeta existente; última línea `M3` = `#211` | Código 1; cuatro líneas en este orden: `…#211 no tiene criterios de aceptación en formato checklist del body`, `M2` de #211, `ya existe specs/211-errores-en-orden: importa primero la dependencia #211 con …--name <otro-slug>… y reintenta`, `M3` = `#211`; `specs/` solo con la carpeta previa | [x] |
| L10 | `5 --scope bogus` | Código 1; `M7`; `calls.log` sin llamadas nuevas | Código 1; `[harness] --scope debe ser harness o app (valor: "bogus")`; `calls.log` idéntico antes y después (17 llamadas previas) | [x] |
| L11 | `createFeature(T/r11, { number: 1, title: "Plantilla", body: <plantilla sin front matter> })` | `IssueImportError` = `M4` de #1 con `"harness\|app"`; `specs/` vacío | `IssueImportError "el issue #1 define un scope no válido en el body (valor: \"harness\|app\"): debe ser harness o app"`; `specs/` vacío | [x] |
| L12 | Ídem con `harness\|app` → `harness` | Crea `1-plantilla`, `"scope": "harness"` | Devuelve `1-plantilla`; scope `harness` | [x] |
| L13 | Ídem con título y body del «Ejemplo completo» de `docs/user-stories.md` | `title`, `acceptance` y `description` de R56 de la 25; `"scope": "app"` | `130-exportar-las-notas-a-csv`; `title` `Exportar las notas a CSV`; los tres criterios de la guía; `description` = body recortado; scope `app` | [x] |
| L14 | `213` | Código 1; bloque de formato con «falta la sección obligatoria «Orden y dependencias»» y `M1` de #213 | Código 1; cabecera `…no sigue el formato de user story…`, `  - falta la sección obligatoria «Orden y dependencias»` y `M1` de #213 como última línea | [x] |
| L15 | Salidas de L1-L14 | Códigos 0 o 1; stderr sin `ReferenceError`, `TypeError` ni líneas de pila | 13 ejecuciones del CLI revisadas: 0 con `ReferenceError`/`TypeError`/`    at ` | [x] |
| L16 | `node --check scripts/issue_import.mjs` y `node --input-type=module -e "await import('./scripts/issue_import.mjs')"` | Código 0, sin stderr | `--check`: 0, stderr vacío; carga: 0, stderr vacío | [x] |

## Trazabilidad requirements ↔ evidencia

### Feature `harness` (comprobaciones reproducibles)

| R<n> | Comprobación (comando o inspección) | Resultado esperado | Resultado obtenido | ¿Cumple? |
|------|-------------------------------------|--------------------|--------------------|----------|
| R1 | Inspección de `docs/specs.md`, «Formato de una user story», punto 4 (L223-224) | **Scope**, **Orden de carga**, **Depende de**, **Bloquea a**, en ese orden | «las líneas **Scope**, **Orden de carga**, **Depende de** y **Bloquea a**» | [x] |
| R2 | Ídem, párrafo «**Línea «Scope».**» (L254-256) | Obligatoria, `harness` o `app`, remite a «Scope de un issue importado» | Presente con los tres elementos | [x] |
| R3 | Ídem, tabla «Volcado a `feature.json`» (L266-267) | Fila **Scope** → `scope`; `--scope` solo para el issue pedido sin línea | Fila «Línea **Scope** de «Orden y dependencias»» → `scope`, «si el body del issue pedido no la tiene, el valor de `--scope` (solo para el issue pedido…)»; fila siguiente «(salvo **Scope**)» | [x] |
| R4 | Ídem, «Errores del importador» (L284-299) | Errores de scope `M1`-`M6`; si solo hay `M1`/`M2`/`M3`, no se corrige en GitHub y el leader pregunta | Viñeta con «no define su scope» (pedido o dependencia), no válido, repetido, no coincide con `--scope` y la línea final `dependencias sin scope…`; L297-299: «salvo que los únicos errores sean de issues que no definen su scope: entonces el leader pregunta el scope al humano y reimporta» | [x] |
| R5 | Inspección de `docs/specs.md`, «`feature.json`» (L129, L133-136); `grep -n "campo es opcional" docs/specs.md` | Obligatorio en toda feature nueva (importada, remediación, a mano); anteriores sin migrar; grep sin salida | Fila de `scope` con las tres vías y «Las features anteriores a este campo pueden no tenerlo (no se migran)»; grep sin salida, código 1 | [x] |
| R6 | `docs/specs.md` L133-136 + `scripts/init.mjs` en una copia temporal del repo (fuera del repo, `git init`, `core.hooksPath=githooks`) con `specs/202601010101-prueba/feature.json` sin `scope`, `harness`, `app` y `bogus` | Frase presente; `init` falla solo con valor no válido | Frase presente; sin `scope`/`harness`/`app`: código 0 y ningún `[FAIL]`; `bogus`: código 1 con `[FAIL]  specs/202601010101-prueba/feature.json: 'scope' debe ser "harness" o "app" (valor: "bogus")`. Además, `./init.sh` del repo valida 18 features, incluidas varias anteriores sin `scope`, con código 0 | [x] |
| R7 | `grep -n "scope" docs/conventions.md` y lectura de «feature.json» (L40-43) | `scope` obligatorio en las features nuevas, sin «(opcional)» | L41: «`scope` (obligatorio en las features nuevas; las anteriores pueden no tenerlo)»; «(opcional)» solo tras `issue` | [x] |
| R8 | `sed -n '/^## Orden y dependencias/,$p' .github/ISSUE_TEMPLATE/user-story.md` | Primera línea `- **Scope:** harness\|app` | `- **Scope:** harness\|app`, luego Orden de carga, Depende de y Bloquea a | [x] |
| R9 | Inspección de `docs/user-stories.md`, «Secciones», punto 4 | **Scope** obligatoria, significado de `harness` y `app`, referencia a «Scope de una feature» | Presente: «**Scope** es obligatoria… `harness` (el propio harness…) o `app` (el código del sistema); ver `docs/specs.md`, «Scope de una feature»» | [x] |
| R10 | Ídem, «Crear el issue» + L11 | Dejar uno de los dos valores; sin cambiarla, rechazo con `M4` | «deja solo uno de los dos valores: con `harness\|app` el importador rechaza el issue por scope no válido»; L11 confirma `M4` | [x] |
| R11 | Ídem, «Ejemplo completo», body | `- **Scope:** app` primera línea de «Orden y dependencias» | Presente | [x] |
| R12 | Ídem, `feature.json` resultante + L13 | `"scope": "app"` | Presente (entre `order` y `acceptance`); L13 produce `"scope": "app"` con ese body | [x] |
| R13 | Ídem, «Importar» y «Varios issues», punto 2 | `--scope`, como `--name`, solo para el issue pedido; cada issue del lote necesita su línea **Scope** | «(opcionalmente `--name <slug>` y `--scope harness\|app`, ambos solo para el issue pedido)»; «Cada issue del lote necesita su propia línea **Scope**.» | [x] |
| R14 | Ídem, «Importar», párrafo «Única excepción» | Pregunta «¿harness o app?» por cada uno; dependencias primero con su `--scope`, luego el pedido; sin corregir en GitHub | Presente con los cuatro elementos y «`--scope` nunca se aplica a las dependencias» | [x] |
| R15 | Inspección de `docs/specs.md`, «Scope de un issue importado», viñeta **Sección** (L336-338) | Texto normalizado igual a «orden y dependencias» | Presente | [x] |
| R16 | Ídem, viñeta **Lote** (L347-349) | `--scope` solo al pedido; cada dependencia usa la línea de su body | Presente («nunca a una dependencia, ni para escribir su `scope` ni para compararlo») | [x] |
| R17 | Ídem, tabla (L363-373) | Fila de dependencia sin scope: código 1, `M2` y línea `M3` | L371 con `M2` completo y «como última línea (sin ciclo)» `M3`; cabecera «`--scope` (solo el issue pedido)» | [x] |
| R18 | Ídem, párrafo «Si un issue del lote no define su scope…» (L351-361) | Una pregunta por issue, dependencias en el orden de `M3` con su `--scope`, reintento, registro `decisión`, como excepción | Presente, «Es la **única excepción** a la conducta ante errores del importador» | [x] |
| R19 | L16 | Código 0, stderr vacío | Código 0, stderr vacío (`--check` y carga) | [x] |
| R20 | L15 (CLI: `main` → `importIssue` → `prepareFeature`) y L11-L13 (`createFeature` → `prepareFeature`) | Ningún error que no sea `IssueImportError`; sin `ReferenceError` | 13 ejecuciones del CLI sin `ReferenceError`/`TypeError`/pila; L11 lanza `IssueImportError`; L12-L13 sin excepción | [x] |
| R21 | L1, L5 | Cada feature con el scope de la línea de su body | L1 `harness`; L5 206 `harness`, 207 `app` | [x] |
| R22 | L3, L7 | `"scope": "<v>"` en `<id>` sin línea con `--scope <v>` | L3 `app`; L7 204 `harness`, 205 `app` | [x] |
| R23 | L5, L6 | `--scope` no escribe ni se compara con ninguna dependencia | L5: `--scope harness` con 207 `app` sin `M6` y 207 queda `app`; L6: `--scope app` no cubre a 204/205 (salen con `M2`) | [x] |
| R24 | L6 | Código 1 sin crear nada, también con `--scope` | Código 1; `specs/` vacío con `--scope app` | [x] |
| R25 | L6, L9 | `M2` en el grupo de errores de la dependencia | `M2` de #204 y #205 (L6) y de #211 dentro de su grupo (L9) | [x] |
| R26 | L6, L9 | Sin ciclo, última línea `M3` en orden topológico | `#204, #205` (L6) y `#211` (L9) como última línea; código: `importIssue` solo añade `M3` si `cycle === null` (`scripts/issue_import.mjs` L623-629) | [x] |
| R27 | L9, L8 | Error de scope tras el de criterios vacíos y antes del de carpeta existente, en una ejecución | L9: criterios vacíos → `M2` → carpeta existente; L8: `M4` y `M5` de dos issues en la misma ejecución | [x] |
| R28 | L14 + inspección de `scopeLinesOf` (`scripts/issue_import.mjs` L212-224: `sectionRange(lines, isDependenciesHeading)`, con `isDependenciesHeading` = texto normalizado **igual**, L206) | «Orden y dependencias del issue» no cuenta como sección: la línea de scope no se lee | L14: «falta la sección obligatoria «Orden y dependencias»» y `M1` aunque el body tenga `- **Scope:** harness` bajo ese encabezado | [x] |
| R29 | L1 | Solo `name, order, title, description, status, scope, issue, acceptance` | Exactamente esas ocho claves, en ese orden | [x] |
| R30 | L11 | `IssueImportError` con único error `M4` (`"harness\|app"`), sin crear nada | Cumplido; mensaje con un solo error; `specs/` vacío | [x] |
| R31 | L12 | Crea la feature con `"scope": "harness"` | `1-plantilla`, scope `harness` | [x] |
| R32 | L7 | Las tres importaciones terminan con código 0 | 0, 0, 0 | [x] |
| R33 | Inspección de `.claude/agents/leader.md`, «Importar issues», paso 1 (L466-481) | `scope` de la línea del body de su issue; `--scope` solo para `<id>` | Presente | [x] |
| R34 | Ídem, paso 2, viñetas 1-2 (L482-490) | Una pregunta «¿harness o app?» por issue, sin deducirla ni aplicar la respuesta de uno a otro, cuando todas las líneas son `M1`/`M2`/`M3` | Presente | [x] |
| R35 | Ídem, paso 2, viñeta 3 | Dependencias en el orden de `M3` con `import <d> --scope <valor>`; después `<id>` con sus opciones y `--scope` si no lo define | Presente | [x] |
| R36 | Ídem, paso 2, viñeta 4 | Cada respuesta como intervención `decisión` en la «Sesión actual» del `history.md` creado | Presente | [x] |
| R37 | Ídem, pasos 2-3 | Única excepción; con otro error, conducta del paso 3 para todos y la pregunta de scope en el mismo mensaje | «es la **única excepción** a la conducta del paso 3»; párrafo final del paso 3: «Si entre los errores hay también issues que no definen su scope, en ese mismo mensaje pregunta…» | [x] |
| R38 | Inspección de `.claude/commands/import-issue.md`, pasos 1-2 | `scope` de la línea de su issue; `--scope` solo al pedido | Presente (paso 1: «`--name` y `--scope`, si se dan, se aplican solo al issue pedido»; paso 2) | [x] |
| R39 | Ídem, paso 2 | Una pregunta por issue, dependencias primero en el orden de `M3` con su `--scope`, reintento y registro | Presente | [x] |
| R40 | Ídem, pasos 2-3 | Solo `M1`/`M2`/`M3` reintentan sin corrección; otro error, conducta del paso 3 | «**única excepción** al paso 3»; paso 3 con «el paso 2 es la excepción explícita» y la pregunta en el mismo mensaje | [x] |
| R41 | `grep -c "Si el humano pide cambios, regístralo, commitea" .claude/agents/leader.md` | `1` | `1` | [x] |
| R42 | Inspección de `requirements.md`, `## Requisitos reemplazados` (L324-347) | Última sección; columnas de `docs/specs.md`; filas de la 25 (incl. R59/R60), la 26 y la 5 | Última sección `##` (L324); columnas `Feature de origen \| R<n> reemplazado \| R<n> que lo sustituye \| Motivo`; 20 filas: 25 (R19, R28, R35, R55, R59, R60, R73), 26 (R35, R40, R41, R43, R46-R49, R73, R60, R64), 5 (R16, R22) | [x] |
| R43 | `node scripts/draft_flow.mjs check 202612100750-scope-en-la-importacion-de-user-stories; echo $?`; `cmp` de cada destino con su `.draft`; `git log --oneline 72e5de0..HEAD -- <4 destinos> \| wc -l`; `git show 72e5de0:specs/…/process_merger.md` | `check` 0; destinos = drafts; destinos solo cambiados en el merge con la promoción del humano | `[OK]    draft de …: sin cambios pendientes`, código 0; los 4 `cmp` iguales; 0 commits posteriores al merge; `process_merger.md` del merge: «Resolución = promoción del draft por el humano»; intervención `aclaración — agente: humano` en `history.md` | [x] |
| R44 | Sección «Arnés L1-L16» de este informe y de `process_implementer.md` | Esperado y obtenido de cada caso, incluidos L1, L3, L6 y L7 | Ambos informes con los 16 casos; repetido aquí de forma independiente, 16/16 | [x] |
| R45 | Esta tabla y `## Trazabilidad` de `process_implementer.md` | Al menos una comprobación reproducible por cada `R<n>` de R1 a R50 | Una fila por `R<n>` en los dos informes | [x] |
| R46 | `git merge-base --is-ancestor ac26ce1 HEAD; echo $?` | `0` | `0` | [x] |
| R47 | `git show 72e5de0:specs/202612100750-scope-en-la-importacion-de-user-stories/process_reviewer_merge.md \| grep -m1 '^\*\*Veredicto:\*\*'`; `git log --format='%H %P' -1 72e5de0` | `**Veredicto:** APPROVED` en el commit del merge | `**Veredicto:** APPROVED`; `72e5de0` tiene dos padres (`8e66502`, `ac26ce1` = `origin/main`) | [x] |
| R48 | `git diff --name-only origin/main...HEAD` contrastado con §2 de `design.md` de la 26 y de esta feature | Fuera de las dos carpetas de `specs/`, solo archivos de esos §2 | 18 rutas fuera de `specs/`; cada una figura en §2 de la 26 (`.claude/agents/{implementer,leader,reviewer,spec_author}.md`, `import-issue.md`, `AGENTS.md`, `CLAUDE.md`, `README.md`, `docs/{architecture,conventions,index,protocol,specs,verification}.md`, `scripts/{init,issue_import}.mjs`) o en §2 de esta (`.github/ISSUE_TEMPLATE/user-story.md`, `docs/user-stories.md`); dentro de `specs/` solo `26-definir-como-se-verifica-el-harness/` y `202612100750-…/` | [x] |
| R49 | `./init.sh; echo $?` | `0` al cerrar | `0` ahora (solo `[WARN]` por los comandos `tbd`); el implementer lo repite en T13 | [x] (comando verificado; se repite al cierre) |
| R50 | `test -e specs/202612100750-scope-en-la-importacion-de-user-stories/draft; echo $?` | `1` al cerrar | `0` ahora: `draft/` sigue presente porque T13 (borrarlo) va después de este `APPROVED` (`tasks.md`, T13; `design.md` §8, paso 7) | [x] (condición del cierre; comprobar en T13) |

**Regresiones de `design.md` §9 repetidas:** `grep -rn "harness o sistema" AGENTS.md README.md CLAUDE.md CHECKPOINTS.md docs .claude/agents .claude/commands frontend/docs backend/docs` → sin salida, código 1 (R57 de la 26); `argument-hint: <id del issue> [--scope harness|app]` en `import-issue.md` (R65 de la 26); L10 sin llamadas a `gh` (R50 de la 26); L13 (R56 de la 25); L5-L9 (R67-R72, R75 de la 25); líneas con «test» en `AGENTS.md README.md CLAUDE.md CHECKPOINTS.md docs .claude/agents .claude/commands frontend/docs backend/docs` en `HEAD` que no están en ningún padre del merge (`72e5de0^1`, `72e5de0^2`), con `comm -23`: **0** (ninguna exigencia nueva de tests para el harness).

## Tasks completas
- T1: [x]
- T2: [x]
- T3: [x]
- T4: [x]
- T5: [x]
- T6: [x]
- T7: [x]
- T8: [x]
- T9: [x]
- T10: [x]
- T11: [x]
- T12: [x]
- T13: [ ]  ← Justificada: es el cierre tras este `APPROVED` (borrar `draft/`, `./init.sh`, `done`, Bitácora; `tasks.md` T13, `design.md` §8 paso 7, `process_implementer.md` «Resultado»).

Sin «Acciones humanas» en `process_implementer.md` (la promoción del draft la hizo el humano durante el merge, registrada como intervención en `history.md`). `node scripts/draft_flow.mjs check 202612100750-scope-en-la-importacion-de-user-stories` → código 0.

## Checkpoints
- C1: [x] `AGENTS.md` e `init.sh` existen; `./init.sh` valida documentos y las 18 features y termina con código 0.
- C2: [x] Una sola feature `in_progress` (tabla de `./init.sh`: solo esta). La feature se trabaja en `26_definir-como-se-verifica-el-harness`, no en su propia rama, por decisión del humano registrada en `history.md` y aprobada en el spec (R48, reemplazo de R35 de la 26). La feature 26 (`done`) tiene `process_reviewer.md` `APPROVED`. «Sesión actual» describe la sesión activa. Árbol limpio antes de este informe.
- C3: [x] Sin componentes nuevos; sin `package.json` ni `requirements.txt` en la raíz; ninguna línea `TODO` añadida fuera de `specs/`.
- C4: [x] `./init.sh` verde; este informe tiene una comprobación reproducible por `R<n>`; no hay código del sistema en `frontend/` ni `backend/` (diff vacío).
- C5: [x] Sin archivos sin trackear; la Bitácora tiene la entrada del merge; la entrada de esta sesión y `done` van en T13.
- C6: [x] `requirements.md`, `design.md` y `tasks.md` presentes; EARS (`DEBE`/`NO DEBE`, `CUANDO`, `SI … ENTONCES`); cada `R<n>` tiene comprobación; informes en `specs/<name>/`; la feature 26 (`done`) tiene todas sus tasks en `[x]`.
- C7: [x] `harness.json` con `protected_paths`; `init` confirma guard, agente leader y `protocol.mjs`; `core.hooksPath` = `githooks`; no existe `progress/bypass/`; pre-commit activo.

## Salidas del `[FAIL]`

No aplica: `dev_commands` tiene `audit: "tbd"` en `frontend/` y `backend/` (sin líneas de vulnerabilidad); `process_implementer.md` no tiene «Auditoría antes del cambio»; el diff no toca `harness.json` ni ningún `pending-vulnerabilities.md`.

## Cambios requeridos (si aplica)

Ninguno. Al cerrar (T13), el implementer debe dejar `test -e specs/202612100750-scope-en-la-importacion-de-user-stories/draft` con código 1 (R50) y `./init.sh` con código 0 (R49).
