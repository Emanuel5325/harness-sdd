# Corrección de merge — feature 202612100750-scope-en-la-importacion-de-user-stories

**Resultado:** done

## Causa

Merge de `origin/main` (`ac26ce1`) en curso en la rama `26_definir-como-se-verifica-el-harness`, con conflictos en exactamente tres archivos de enforcement (`.claude/agents/leader.md`, `.claude/commands/import-issue.md`, `scripts/issue_import.mjs`), tal como prevé `design.md` §1.1 y §8 (paso 2, desviaciones DA/DB). Esta sesión ejecuta T1-T8: drafts completos de los archivos de enforcement (no se tocan en su sitio), documentación en su sitio sobre el árbol fusionado y arnés L1-L16 sobre una copia temporal del draft. No se abortó el merge, no se ejecutó ningún comando `git` que cambie el índice ni se hizo commit. T9-T13 quedan para el modo normal.

Bases de los drafts (verificadas con `diff`):

- `leader.md.draft`: copia de la resolución manual (`merge-resolucion-26/leader.md`), que coincide con el árbol fusionado fuera de las dos regiones en conflicto; con la frase duplicada del Caso A, paso 5, eliminada y «Importar issues» según `design.md` §6.1.
- `import-issue.md.draft`: la resolución manual con los pasos 1-3 de `design.md` §6.2.
- `issue_import.mjs.draft`: el importador de `origin/main` (`git show :3:`) con las funciones de scope de la 26 integradas según §5 (no la resolución manual: tenía `ReferenceError`, `return slug` sin `;`, `main` sin propagar `--scope`).
- `user-story.md.draft`: la plantilla de `origin/main` más `- **Scope:** harness|app`.

Decisiones menores de implementación (dentro de lo que `design.md` deja libre): `scopeMissing` se detecta con una clase interna no exportada `ScopeMissingError extends IssueImportError` (M1/M2); el resto de nombres internos son los de `design.md` §5.3.

## Archivos
| Archivo | Creado/modificado | Motivo |
|---------|-------------------|--------|
| `specs/202612100750-scope-en-la-importacion-de-user-stories/draft/scripts/issue_import.mjs.draft` | Creado | T1: importador integrado (§5): `resolveScope(number, body, option, { dependency })`, `scopeLinesOf` sobre la sección «Orden y dependencias» (texto normalizado igual), `prepareFeature` con `{ dependency, scope }` → `{ …, scopeMissing }`, `createFeature(root, issue, slug, scope)`, `importIssue` con `scope` solo para `<id>` y la línea `M3`, `main` con `--scope` y `M7`; claves de `feature.json` en el orden de §5.4 |
| `specs/202612100750-scope-en-la-importacion-de-user-stories/draft/_github/ISSUE_TEMPLATE/user-story.md.draft` | Creado | T2: plantilla con `- **Scope:** harness\|app` como primera línea de «Orden y dependencias» |
| `specs/202612100750-scope-en-la-importacion-de-user-stories/draft/_claude/agents/leader.md.draft` | Creado | T3: leader fusionado (25+26+27), Caso A paso 5 sin frase duplicada, «Importar issues» pasos 1-5 de §6.1 |
| `specs/202612100750-scope-en-la-importacion-de-user-stories/draft/_claude/commands/import-issue.md.draft` | Creado | T4: skill según §6.2 (`argument-hint` con `--scope`) |
| `docs/specs.md` | Modificado | T5: `feature.json` (fila y frase de `scope`), «Scope de una feature» (viñeta de features sin `scope`), «Formato de una user story» (punto 4, párrafo «Línea «Scope»», tabla de volcado, «Errores del importador», «Orden y dependencias»), «Scope de un issue importado» (sección, lote, excepción del leader, tabla con filas de dependencia) |
| `docs/conventions.md` | Modificado | T6: `scope` obligatorio en las features nuevas |
| `docs/user-stories.md` | Modificado | T7: «Secciones», «Crear el issue», «Varios issues», «Importar» (opciones solo para el issue pedido y párrafo de la excepción), «Ejemplo completo» (línea Scope y `"scope": "app"`) |
| `specs/202612100750-scope-en-la-importacion-de-user-stories/tasks.md` | Modificado | T1-T8 marcadas |
| `specs/202612100750-scope-en-la-importacion-de-user-stories/history.md` | Modificado | Sesión actual: agente, inicio y plan |
| `specs/202612100750-scope-en-la-importacion-de-user-stories/process_implementer_merge.md` | Creado | Este informe |

Los archivos de enforcement (`.claude/agents/leader.md`, `.claude/commands/import-issue.md`, `scripts/issue_import.mjs`, `.github/ISSUE_TEMPLATE/user-story.md`) **no se tocaron en su sitio**: siguen con los marcadores de conflicto (los tres) o con el contenido de `origin/main` (la plantilla) hasta la promoción.

## Resultados del arnés (T8)

Comando: `node <scratchpad>/harness_l1_l16.mjs "$(pwd -W)" draft 202612100750-scope-en-la-importacion-de-user-stories`, desde la raíz del repo en Git Bash (Windows, Node >= 20). El arnés crea un directorio temporal fuera del repo con: `<S>` = copia del draft (`scripts/issue_import.mjs.draft` → `<S>/scripts/issue_import.mjs`, la plantilla del draft y `docs/user-stories.md`), un `gh` simulado (`gh.mjs` + `gh.cmd`, lee `issues.json` y registra en `calls.log`), una raíz git por caso (`git init`, `origin`, `specs/`) y los issues 201-213 de §7; ejecuta `node <S>/scripts/issue_import.mjs import <args> --root <rK>` con el `gh` simulado al frente del `PATH`; L11-L13 con `node --input-type=module -e`. Borra el directorio temporal al terminar. No usa red ni el `gh` real. El script del arnés vive fuera del repo (es parte de este informe, no se versiona).

Resultado: **16/16 casos correctos** (una primera ejecución dio L14 en falso por un error de mi comparación, que añadía dos veces el prefijo `[harness] ` al esperado; el importador ya imprimía lo correcto; corregido el arnés, repetido y 16/16).

| Caso | Esperado | Obtenido | Resultado |
|------|----------|----------|-----------|
| L1 `201` | código 0; `"scope": "harness"`; 8 claves en el orden de §5.4 | código 0; scope `harness`; claves `name,order,title,description,status,scope,issue,acceptance` | PASS |
| L2 `202` | código 1; stderr = `M1` de #202; `specs/` vacío | código 1; stderr una línea `[harness] el issue #202 no define su scope (línea "- **Scope:** harness\|app" en «Orden y dependencias»): pregunta al humano y reintenta con --scope harness\|app`; specs vacío | PASS |
| L3 `202 --scope app` | código 0; `app` | código 0; scope `app` | PASS |
| L4 `201 --scope app` | código 1; `M6`; specs vacío | código 1; `[harness] --scope app no coincide con el scope "harness" del body del issue #201`; specs vacío | PASS |
| L5 `206 --scope harness` | código 0; 206 `harness`, 207 `app`; sin `M6` | código 0; 206 `harness`; 207 `app`; stderr vacío | PASS |
| L6 `203 --scope app` | código 1; `M2` #204, `M2` #205, última línea `M3` = `#204, #205`; specs vacío | código 1; tres líneas: `M2` de #204, `M2` de #205 (con el comando entre comillas invertidas), `[harness] dependencias sin scope, en el orden en que se importan: #204, #205`; specs vacío | PASS |
| L7 `204 --scope harness`; `205 --scope app`; `203` | tres códigos 0; `[SKIP]` en la 2.ª y 3.ª; `harness`, `app`, `app`; `order` crecientes | códigos 0,0,0; 2.ª: `[SKIP]  #204 ya importado…`; 3.ª: `[SKIP]` de #204 y #205; scopes `harness,app,app`; `order` 10,20,30 | PASS |
| L8 `210` | código 1; grupo #208 `M4` (`"Harness"`), grupo #209 `M5`; sin `M3` | código 1; exactamente esas dos líneas; sin `M3` | PASS |
| L9 `212` con `specs/211-errores-en-orden/` previa | código 1; #211: criterios vacíos, `M2`, carpeta existente; última línea `M3` = `#211` | código 1; cuatro líneas en ese orden (criterios vacíos, `M2` de #211, `ya existe specs/211-errores-en-orden: importa primero la dependencia #211…`, `M3` `#211`) | PASS |
| L10 `5 --scope bogus` | código 1; `M7`; `calls.log` sin llamadas nuevas | código 1; `[harness] --scope debe ser harness o app (valor: "bogus")`; `calls.log` idéntico antes y después | PASS |
| L11 `createFeature` con la plantilla sin modificar | `IssueImportError` = `M4` de #1 con `"harness\|app"`; specs vacío | `IssueImportError "el issue #1 define un scope no válido en el body (valor: \"harness\|app\"): debe ser harness o app"`; specs vacío | PASS |
| L12 plantilla con `harness\|app` → `harness` | crea `1-plantilla`, `"scope": "harness"` | `CREADA 1-plantilla`; scope `harness` | PASS |
| L13 «Ejemplo completo» de `docs/user-stories.md` | `title`, `acceptance`, `description` de R56 de la 25; `"scope": "app"` | `CREADA 130-exportar-las-notas-a-csv`; scope `app`; título y tres criterios correctos; `description` = body sin espacios en los extremos | PASS |
| L14 `213` | código 1; «falta la sección obligatoria «Orden y dependencias»» y `M1` de #213 | código 1; cabecera de formato, `  - falta la sección obligatoria «Orden y dependencias»` y `M1` de #213 | PASS |
| L15 todas las salidas de L1-L14 | sin `ReferenceError`, `TypeError` ni pila | 16 salidas de stderr revisadas, 0 con error de ese tipo | PASS |
| L16 `node --check` y carga del módulo | código 0, sin stderr | `--check`: 0, stderr vacío; carga (`await import`): 0, stderr vacío | PASS |

Comprobaciones adicionales:

| Comprobación | Esperado | Obtenido |
|--------------|----------|----------|
| `grep -n "campo es opcional" docs/specs.md` | sin salida (V5) | sin salida (código 1) |
| `grep -c "Si el humano pide cambios, regístralo, commitea" <leader.md.draft>` | `1` (V41) | `1` |
| Sección «Orden y dependencias» de `user-story.md.draft` | primera viñeta `- **Scope:** harness\|app` (V8) | `- **Scope:** harness\|app`, luego Orden de carga, Depende de, Bloquea a |
| `grep -n "scope" docs/conventions.md` | línea de `design.md` §4.3, sin «(opcional)» (V7) | línea 41 con «obligatorio en las features nuevas» |
| `node scripts/draft_flow.mjs check 202612100750-scope-en-la-importacion-de-user-stories` | cuatro destinos pendientes | `[PEND]` `.claude/agents/leader.md`, `.claude/commands/import-issue.md`, `.github/ISSUE_TEMPLATE/user-story.md`, `scripts/issue_import.mjs` (todos «modificado»); código 1 |
| `node scripts/draft_flow.mjs stage <name> <dir temporal>` + `./init.sh` en esa raíz | `init` sin `[FAIL]` | `[OK]    Entorno listo`; el directorio temporal se borró |

## Salida final de ./init.sh

En el repositorio, con el merge sin promover, `./init.sh` termina con código 1 por un único motivo, el archivo en conflicto aún sin resolver, y es lo esperado hasta la promoción:

```text
[FAIL]  No se pudo cargar scripts/issue_import.mjs: Unexpected token '<<'
[FAIL]  Entorno NO está listo. Resuelve los errores antes de avanzar.
```

(No hay ningún otro `[FAIL]`; la causa son los marcadores de conflicto de `scripts/issue_import.mjs`, que solo desaparecen con la promoción del draft.) En la raíz de `stage` (el árbol actual con el draft promovido), `./init.sh` termina con `[OK]    Entorno listo. Puedes empezar a trabajar.`

## Línea de promoción (la ejecuta el humano, fuera de Claude Code)

Generada con `node scripts/draft_flow.mjs command 202612100750-scope-en-la-importacion-de-user-stories` (no la ejecuté). Tras ella, el leader hace `git add` de los cuatro destinos (los tres en conflicto quedan resueltos con ese `add`).

## Texto propuesto de `process_merger.md` (`design.md` §8, paso 3)

Lo crea el humano en `specs/202612100750-scope-en-la-importacion-de-user-stories/process_merger.md`:

```markdown
# Resolución de merge — feature 202612100750-scope-en-la-importacion-de-user-stories

**Resultado:** resolved

## Conflictos

| Archivo | Resolución | Respaldo |
|---------|------------|----------|
| `.claude/agents/leader.md` | Versión del draft `specs/202612100750-scope-en-la-importacion-de-user-stories/draft/_claude/agents/leader.md.draft`, promovida por el humano: fusión de las features 25, 26 y 27 con «Importar issues» de la feature 202612100750 y sin la frase duplicada del Caso A, paso 5 | `design.md` §6.1 y tabla «Requisitos reemplazados» de `requirements.md` (R33-R37, R41) |
| `.claude/commands/import-issue.md` | Versión del draft `…/draft/_claude/commands/import-issue.md.draft`, promovida por el humano | `design.md` §6.2 y tabla «Requisitos reemplazados» (R38-R40) |
| `scripts/issue_import.mjs` | Versión del draft `…/draft/scripts/issue_import.mjs.draft`, promovida por el humano: importador por lotes de `origin/main` con el scope de la 26 integrado (`--scope` solo para el issue pedido, `M1`-`M7`) | `design.md` §5 y tabla «Requisitos reemplazados» (R19-R32) |

La plantilla `.github/ISSUE_TEMPLATE/user-story.md` (sin conflicto) se actualiza en la misma promoción, con la línea `- **Scope:** harness|app` (`design.md` §4.4, R8).

## Notas

Resolución = promoción del draft por el humano (desviación DD de `design.md` §8: el merger no actúa en archivos de enforcement). Comprobación previa: `node scripts/draft_flow.mjs check` sin destinos pendientes y `./init.sh` en 0 tras la promoción.
```

(El formato de `process_merger.md` sigue `docs/specs.md`, «Informes de los agentes»: línea `**Resultado:** resolved`; ajusta las secciones si el pre-commit exige otras.)

## Observaciones para el leader y el reviewer de merge

- `requirements.md` R47 exige `process_reviewer_merge.md` con `**Veredicto:** APPROVED` en el commit del merge; el reviewer debe comparar los drafts con `git merge-tree` (texto fuera de los conflictos idéntico) como prevé `design.md` §10.
- Tras la promoción, `git add` de los cuatro destinos más `docs/specs.md`, `docs/conventions.md`, `docs/user-stories.md`, `tasks.md`, `history.md`, los informes y el `draft/` antes de `git commit --no-edit` (paso 5 de §8). `draft/` debe seguir en el commit del merge hasta T13.
- No se creó `process_implementer.md` (corresponde a T12, modo normal).
