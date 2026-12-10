# Spec author — feature 44-definir-como-se-resuelven-en-sync-main-los-conflictos-de-merge-en-archivos-de-enforcement

**Resultado:** spec_ready

## Archivos escritos

- `specs/44-definir-como-se-resuelven-en-sync-main-los-conflictos-de-merge-en-archivos-de-enforcement/requirements.md`:
  R1-R59 en EARS (ámbito harness; R57-R59 parten R31 y R32), tabla de cobertura
  C1-C6, glosario y sección `## Requisitos reemplazados`.
- `specs/44-definir-como-se-resuelven-en-sync-main-los-conflictos-de-merge-en-archivos-de-enforcement/design.md`:
  decisiones D1-D8. Un conflicto en un archivo de enforcement ya no aborta el merge.
  El leader neutraliza esos archivos con `git checkout --ours` (excepción estrecha
  del guard; el humano lo hace si el guard no carga). El `merger` escribe la versión
  resuelta en `specs/<name>/draft/` (patrón nuevo `@conflicted_draft`). El humano
  promueve con la línea de `draft_flow.mjs merge-command`, que también borra esos
  drafts, y el leader comprueba con `merge-check`; nada de esto se commitea aparte.
  El pre-commit exige la fila en `process_merger.md`, el draft fuera del índice y que
  no queden marcadores. También: cinco criterios del reviewer, diagrama del merge
  M1-M23, firmas y mensajes, la comprobación reproducible (P/G/F/S), la verificación
  por `R<n>`, los riesgos y 8 alternativas descartadas.
- `specs/44-definir-como-se-resuelven-en-sync-main-los-conflictos-de-merge-en-archivos-de-enforcement/tasks.md`:
  T1-T16 (T1-T4 en su sitio; T5-T13 solo en el draft de enforcement).
- `specs/44-definir-como-se-resuelven-en-sync-main-los-conflictos-de-merge-en-archivos-de-enforcement/feature.json`:
  `status` → `spec_ready`. Además añadí `"scope": "harness"`, que faltaba aunque el
  humano ya lo había decidido (intervención registrada por el leader en `history.md`).
  El leader debe confirmarlo.
- `specs/44-definir-como-se-resuelven-en-sync-main-los-conflictos-de-merge-en-archivos-de-enforcement/history.md`:
  entrada de la Bitácora.

## Requisitos reemplazados

- `4-agente-merger-para-resolver-conflictos-de-merge` R5 (solo «no escribe ningún archivo que no esté en conflicto salvo su informe»)
- `4-agente-merger-para-resolver-conflictos-de-merge` R14 (solo la referencia a R36)
- `4-agente-merger-para-resolver-conflictos-de-merge` R15 (solo la condición «ninguno es un archivo de enforcement»)
- `4-agente-merger-para-resolver-conflictos-de-merge` R17 (solo las rutas de draft de los archivos de enforcement en conflicto)
- `4-agente-merger-para-resolver-conflictos-de-merge` R18 (solo el mensaje «el leader debe abortar el merge»)
- `4-agente-merger-para-resolver-conflictos-de-merge` R22
- `4-agente-merger-para-resolver-conflictos-de-merge` R26 (solo la neutralización del leader)
- `4-agente-merger-para-resolver-conflictos-de-merge` R36
- `4-agente-merger-para-resolver-conflictos-de-merge` R41 (solo «R36» y «los únicos casos de aborto»)
- `4-agente-merger-para-resolver-conflictos-de-merge` R44 (solo los merges con archivos de enforcement en conflicto)
- `4-agente-merger-para-resolver-conflictos-de-merge` R83 (solo «y un conflicto en ellos aborte el merge (R36)»)
- `4-agente-merger-para-resolver-conflictos-de-merge` R85 (solo la referencia a R36)
- `9-definir-el-protocolo-de-trabajo-entre-agentes` R3 (solo la transición M4 y el conjunto M1-M17)
- `11-definir-permisos-modelo-y-effort-de-cada-agente` R1 (solo `merger`)
- `11-definir-permisos-modelo-y-effort-de-cada-agente` R9 (solo el `merger` sobre la ruta de draft de un archivo de enforcement en conflicto)
- `11-definir-permisos-modelo-y-effort-de-cada-agente` R41 (solo durante un merge)
- `11-definir-permisos-modelo-y-effort-de-cada-agente` R42 (solo durante un merge)
- `11-definir-permisos-modelo-y-effort-de-cada-agente` R43 (solo la neutralización)
- `202612051440-harness-guard` R3 (solo la neutralización del leader)
- `3-migrar-los-scripts-del-harness-de-python-a-node-js` R6 (solo la neutralización del leader)

## Preguntas abiertas para el humano

| Q | Pregunta | Propuesta por defecto |
|---|----------|-----------------------|
| Q1 | Antes de lanzar al `merger`, el árbol tiene marcadores de conflicto en los archivos de enforcement. Si caen en `guard.mjs`, `harness_common.mjs`, `harness.json`, `settings.json`, `protocol.mjs` o `merger.md`, el harness deja de funcionar. Propongo **neutralizarlos**: `git checkout --ours -- <rutas>` restaura la versión del lado propio, que es la que estaba activa antes del merge, y deja las rutas sin resolver. Lo ejecuta el leader gracias a una excepción estrecha del guard, como la de `git merge --abort`; si el guard no carga, lo ejecutas tú. ¿Te parece bien, o prefieres ejecutarlo siempre tú, sin excepción en el guard? | El leader, con la excepción del guard (R5-R7). Tú solo cuando el guard no carga (alternativa 4 de `design.md` §15). |
| Q2 | Si un archivo de enforcement en conflicto se borró en un lado y se modificó en el otro, decidir si se borra o se conserva es elegir entre comportamientos incompatibles. ¿Lo tratamos como conflicto semántico (el `merger` termina con `escalate` y el merge se aborta)? | Sí (R16). |
| Q3 | Los archivos de enforcement que `origin/main` cambia **sin conflicto** los sigue aplicando git en su sitio, sin promoción, como hoy (vienen de `main`, ya revisados). ¿Lo dejamos fuera de esta feature? | Sí, fuera (`design.md` §14). Si quieres que pasen también por el draft, sería un issue aparte. |
| Q4 | Este problema ya existe hoy: una feature tiene un draft ya promovido de un archivo y `main` cambia ese archivo sin conflicto. Tras el merge, `check` ve el draft como pendiente, y promoverlo desharía el cambio de `main`. Esta feature no lo empeora, porque los subcomandos `merge-*` solo miran los archivos en conflicto. ¿Lo propongo como issue aparte? | Sí, issue aparte. Título: «El draft propio queda desfasado cuando un merge de main cambia sus destinos sin conflicto». Criterio: tras un merge, `check` no propone revertir cambios de `main`. |
| Q5 | El guard no sabe cuál es `<name>`, así que `@conflicted_draft` deja al `merger` escribir el draft de un archivo en conflicto en cualquier `specs/<n>/draft/`. Que use `specs/<name>/draft/` lo comprueban el reviewer y el pre-commit. ¿Es suficiente? | Sí (alternativa 8 de `design.md` §15). |
| Q6 | La línea de promoción del merge borra los drafts del merge después de copiarlos. Así una feature `done` no conserva `draft/` (si lo conservara, `./init.sh` fallaría). Si la feature tenía un draft propio ya promovido del mismo archivo, también se borra; queda superado por la versión combinada. Además, `/sync-main` no fusiona mientras la feature tenga un draft sin promover (R1). ¿De acuerdo? | Sí (R1, R31). |

## Motivo del bloqueo (si aplica)

No aplica.
