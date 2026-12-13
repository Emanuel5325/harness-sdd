# Spec author — feature 202612100750-scope-en-la-importacion-de-user-stories

**Resultado:** spec_ready

## Archivos escritos

- `specs/202612100750-scope-en-la-importacion-de-user-stories/requirements.md` — R1-R50 (EARS). Termina con `## Requisitos reemplazados`.
- `specs/202612100750-scope-en-la-importacion-de-user-stories/design.md` — estado de partida (simulación del merge con `git merge-tree`, contradicciones 25/26), textos de documentación (§4), importador (§5: mensajes `M1`-`M7`, firmas), leader y skill (§6), arnés L1-L16 con `gh` simulado (§7), secuencia de entrega (§8), matriz V1-V50 (§9).
- `specs/202612100750-scope-en-la-importacion-de-user-stories/tasks.md` — T1-T13 (T1-T8 en modo merge, T9-T13 en modo normal).
- `specs/202612100750-scope-en-la-importacion-de-user-stories/feature.json` — `status` → `spec_ready`.
- `specs/202612100750-scope-en-la-importacion-de-user-stories/history.md` — entrada de Bitácora.

Notas para el leader:

- La feature 25 no está en `specs/25-formato-de-carga-de-user-stories/` (esa ruta no existe): es `specs/25-declarar-requisitos-reemplazados-y-definir-el-formato-de-carga-de-user-stories/` y solo está en `origin/main`. La leí con `git show origin/main:<ruta>`.
- El merge simulado (`git merge-tree --write-tree HEAD origin/main`, `HEAD` `cc30424`, `origin/main` `ac26ce1`) solo tiene conflictos en `leader.md`, `import-issue.md` e `issue_import.mjs`.
- Acceptance 7 pide una comprobación reproducible, no tests: se cubre con el arnés de `design.md` §7. No se versiona.

## Requisitos reemplazados

- `25-declarar-requisitos-reemplazados-y-definir-el-formato-de-carga-de-user-stories` R19 (solo las líneas de «Orden y dependencias»)
- `25-declarar-requisitos-reemplazados-y-definir-el-formato-de-carga-de-user-stories` R28
- `25-declarar-requisitos-reemplazados-y-definir-el-formato-de-carga-de-user-stories` R35 (solo el error «no define su scope»)
- `25-declarar-requisitos-reemplazados-y-definir-el-formato-de-carga-de-user-stories` R55
- `25-declarar-requisitos-reemplazados-y-definir-el-formato-de-carga-de-user-stories` R59 (solo los errores «no define su scope»)
- `25-declarar-requisitos-reemplazados-y-definir-el-formato-de-carga-de-user-stories` R60 (solo los errores «no define su scope»)
- `25-declarar-requisitos-reemplazados-y-definir-el-formato-de-carga-de-user-stories` R73 (solo el orden dentro de cada issue y la última línea)
- `26-definir-como-se-verifica-el-harness` R35 (solo la lista de archivos)
- `26-definir-como-se-verifica-el-harness` R40 (solo «string opcional»)
- `26-definir-como-se-verifica-el-harness` R41 (solo «`issue` y `scope` son los campos opcionales»)
- `26-definir-como-se-verifica-el-harness` R43 (solo «(opcional)» de `scope`)
- `26-definir-como-se-verifica-el-harness` R46, R47, R49, R73 (solo la sección donde se busca la línea de scope)
- `26-definir-como-se-verifica-el-harness` R48 (solo esa sección y el mensaje para una dependencia)
- `26-definir-como-se-verifica-el-harness` R60, R64 (solo para las dependencias del lote)
- `5-normalizar-el-esquema-de-feature-json` R16, R22 (solo `scope`)

Al aprobar el spec, el humano aprueba también estos reemplazos (tabla completa con lo que sustituye a cada uno y el motivo al final de `requirements.md`).

## Preguntas abiertas para el humano

| Q | Pregunta | Propuesta por defecto |
|---|----------|-----------------------|
| Q1 | **Secuencia de entrega.** El merge de `origin/main` siempre choca en tres archivos de enforcement, y `docs/user-stories.md` solo existe tras el merge. ¿Se acepta que la resolución del merge sea la implementación de esta feature (`design.md` §8), con cuatro desviaciones del protocolo? **DA**: el leader no aborta ante esos tres conflictos. **DB**: el `implementer` en modo merge escribe los drafts y la documentación y marca T1-T8. **DC**: el humano promueve el draft dentro del merge, que va en el commit del merge. **DD**: el humano crea `process_merger.md` (el pre-commit lo exige si hubo conflictos y el merger no actúa en enforcement). | Sí, secuencia A de §8. Alternativa B (`design.md` §12.2): primero un merge sin conflictos, alineando la rama con `origin/main`, y después otra promoción. Evita DA-DD, pero deja la rama un tiempo sin importación con scope. |
| Q2 | **Alcance de «scope obligatorio en `feature.json`».** ¿Obligatorio solo en las features nuevas (docs) y sin que `init` lo exija, o también en `init`, lo que obliga a migrar las features sin `scope` (25, 27 y anteriores)? Migrarlas tocaría carpetas de otras features. | Solo en las features nuevas, sin cambiar `init` ni migrar (R5, R6). |
| Q3 | **«Notificar por cada uno».** ¿Una pregunta «¿harness o app?» por issue dentro de un mismo mensaje, o un mensaje aparte por issue? | Un mensaje con una pregunta por issue. El leader no aplica la respuesta de uno a otro y vuelve a preguntar por los que queden sin respuesta (R34). |
| Q4 | **Línea `M3`.** Para importar antes las dependencias sin scope sin chocar entre ellas, el importador añade al final `[harness] dependencias sin scope, en el orden en que se importan: #<a>, #<b>` (orden topológico). Es una salida nueva. ¿Se acepta? | Sí (R26). Sin ella, el leader tendría que deducir el orden o reintentar a ciegas. |
| Q5 | **Plantilla sin modificar.** `- **Scope:** harness\|app` sin tocar, ¿es «scope no válido» (se corrige en GitHub) o «no define su scope» (el leader pregunta)? | Scope no válido (`M4`, R30): el valor existe pero no es `harness` ni `app`. |
| Q6 | **Feature 5.** La 26 añadió `scope` a la tabla de campos y a `docs/conventions.md` sin declarar R16 y R22 de `5-normalizar-el-esquema-de-feature-json` (antes de la regla). Esta feature cambia esas mismas filas. ¿Se listan aquí como reemplazados? | Sí, parciales («solo `scope`»), como ya están en la tabla. Si prefieres no listarlos, se quitan esas dos filas. |
| Q7 | **Hueco del protocolo.** `/sync-main` no tiene camino para un conflicto en un archivo de enforcement: el leader aborta, el merger escala y el commit del merge exige `process_merger.md`. ¿Creo un issue? | Sí, issue «Definir cómo se resuelven en `/sync-main` los conflictos de merge en archivos de enforcement». Criterios: (1) el flujo de `leader.md`/`docs/protocol.md` dice quién escribe la resolución (draft) y quién la promueve dentro del merge; (2) dice quién registra `process_merger.md` o adapta el pre-commit a ese caso; (3) `docs/enforcement.md`, «Merge de `origin/main`», lo documenta. Se crea solo con tu confirmación. |

## Motivo del bloqueo (si aplica)

No aplica.
