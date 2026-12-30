# Review — feature 70-proteger-main-en-github-contra-el-push-directo-y-el-force-push

**Veredicto:** APPROVED
**Vuelta:** 1/3

Raíz de revisión: el repositorio (`node scripts/draft_flow.mjs check <name>` sale con 0, sin
draft). En GitHub solo se hicieron consultas de lectura. Fecha: 2026-12-30.

## Trazabilidad requirements ↔ evidencia
### Feature `harness` (comprobaciones reproducibles)
| R<n> | Comprobación (comando o inspección) | Resultado esperado | Resultado obtenido | ¿Cumple? |
|------|-------------------------------------|--------------------|--------------------|----------|
| R1 | V1: consulta 1 de `docs/verification.md`, «Protección de `main` en GitHub» | `deletion`, `non_fast_forward`, `pull_request 0`, `required_status_checks harness 15368` | Esas cuatro líneas | [x] |
| R2 | V1, línea `required_status_checks` | `harness 15368` | `required_status_checks harness 15368` | [x] |
| R3 | V1 y V2 de `design.md` §6 | 0 aprobaciones; `false`, `false`; lista con `merge` | `pull_request 0`; `require_code_owner_review` y `require_last_push_approval` en `false`; `merge`, `squash`, `rebase` | [x] |
| R4 | V3: consultas 2 y 3, con el id 30893905 | `proteger-main active`; `bypass_actors` `[]`, `never`, `refs/heads/main` | Igual | [x] |
| R5 | V4: lectura de `history.md`, «Intervenciones del humano» y «Notas» | La aplicación del ruleset registrada como intervención | Línea `decisión` del 2026-12-30 con la autorización del humano y la cita de su mensaje; nota del leader con la creación (id 30893905). Ver «Excepción en R5» | [x] |
| R6 | V5: `diff` entre la sección de `docs/installation.md` y `design.md` §4.1; lectura de la fila de `gh` | Solo difiere el marcador, sustituido por el comando de §3 | Igual; fila de `gh` actualizada | [x] |
| R7 | V5: `diff` del comando con el de `design.md` §3 y contraste del JSON con `gh api 'repos/{owner}/{repo}/rulesets/30893905'` | Comando idéntico; todo lo que define el JSON coincide con el ruleset activo | Idéntico y coincide. GitHub añade `required_reviewers: []`, `do_not_enforce_on_create: false` y `require_extra_approval_for_unattributed_changes: true` (ver Observaciones) | [x] |
| R8 | V6: lectura de `README.md`, «Adoptarlo en un proyecto» | Paso 5 de §4.4 y las features en el 6 | Presentes | [x] |
| R9 | V7: `diff` de la sección con §4.2 y ejecución de sus tres comandos extraídos del archivo | Texto igual y los resultados que declara | Texto igual (salvo la línea en blanco final); los tres comandos dan lo declarado | [x] |
| R10 | V8: lectura de `docs/enforcement.md`, «Las 3 capas» y «Capa 3 — protección de `main` en GitHub» | Fila en la tabla y sección propia antes de «Merge de `origin/main`» | Línea 31 y sección en la línea 768 | [x] |
| R11 | V8: lectura de esa sección | Nadie se la salta, tampoco los administradores, con el motivo | Presente | [x] |
| R12 | V8: lectura de «Push que el guard no detecta» | Qué cubre la protección y qué no | Los dos apartados presentes; se retiró la frase que ya no era cierta (el push hacia `main` «pasa») | [x] |
| R13 | V8: lectura de «Qué no cubre» | Incluye el cambio del ruleset y la fusión con las credenciales del humano | Cuatro viñetas; ambos casos en la segunda | [x] |
| R14 | V8: lectura de «Salida de emergencia» | Viñeta «CI rota» | Presente, con la vuelta a `Active` y la comprobación posterior | [x] |
| R15 | V9: lectura de `AGENTS.md`, «Reglas duras (no negociables)» | Viñeta de §4.5 | Presente tras «Solo el leader hace commits» | [x] |
| R16 | V10: lectura de `docs/index.md` | Entrada `protección de main` y mención en `Capa 3` | Presentes; `./init.sh`: 159 enlaces válidos | [x] |
| R17 | V11: archivos fuera de `specs/` en el diff `origin/main...HEAD` | Solo los seis de R17 | `AGENTS.md`, `README.md`, `docs/enforcement.md`, `docs/index.md`, `docs/installation.md`, `docs/verification.md` | [x] |
| R18 | V12: `./init.sh` | Código 0 | Código 0, sin `[FAIL]` | [x] |

Para R8 y R10-R16, además, `grep -vxFf` de los bloques de `design.md` §4.3-§4.6 contra los
documentos: ninguna línea del spec falta.

**Excepción en R5.** El ruleset lo creó el leader, no el humano, con una autorización
expresa y puntual registrada antes de actuar. R5 pide dejar constancia de la aplicación y
la hay, con quién la ejecutó. La regla documentada («la aplica solo el humano») no cambia.

**Criterio C2, confirmado con un PR real.** El PR #74, de otra feature, se fusionó el
2026-12-30 a las 13:20:19Z, 80 segundos después de crear el ruleset (13:18:58Z). Autor y
quien fusiona: el mismo usuario; 0 revisiones; `harness` en `SUCCESS`. GitHub evaluó el
ruleset en esa fusión con resultado `pass`
(`gh api 'repos/{owner}/{repo}/rulesets/rule-suites?ref=refs/heads/main&time_period=day'`).

**Sin comprobar.** El rechazo real de un push a `main`: es la prueba opcional de
`design.md` §6 y solo la hace el humano.

## Tasks completas
- T1: [x] (con la excepción de R5)
- T2: [x]
- T3: [x]
- T4: [x]
- T5: [x]
- T6: [x]
- T7: [x]
- T8: [x]

No hay «Acciones humanas» en `process_implementer.md` ni carpeta en
`progress/human_actions/`.

## Checkpoints
- C1: [x]
- C2: [x] Una sola feature `in_progress`; los 9 commits están en su rama y solo tocan `specs/70-…/` y los seis archivos de R17; worktree limpio antes de este informe.
- C3: [x]
- C4: [x]
- C5: [x] La sesión sigue abierta: la entrada de cierre en la Bitácora y el estado `done` los pone el implementer tras este veredicto.
- C6: [x] Las tasks `[ ]` de la feature 3 son anteriores y están marcadas `SUPERSEDED`.
- C7: [x] `harness_gate.mjs --range` sobre la rama sale con 1 solo porque la feature aún no está `done` con este informe; es lo esperado hasta el cierre.

## Dependencias y cobertura
No aplica: la feature no toca `dev_dirs`, `harness.json` ni el listado de vulnerabilidades,
y no añade tests.

## Issues sugeridos
El de `design.md` §7 ya existe: #73, abierto, con los tres criterios del spec.

## Observaciones (no bloquean)
1. `require_extra_approval_for_unattributed_changes`: la documentación de GitHub
   (`github/docs`, `available-rules-for-rulesets.md`) confirma lo que dice el implementer:
   viene activado por defecto y no tiene efecto con 0 aprobaciones. No afecta a R3 ni a R7.
2. `process_implementer.md` dice que ningún PR se ha fusionado con el ruleset activo. Ya no
   es así: ver «Criterio C2».
3. `origin/main` avanzó a `e839b40` (PR #74) durante la revisión. El único archivo cambiado
   en ambos lados es `docs/verification.md`, y `git merge-tree` no da conflictos. Esta
   revisión no cubre ese merge.
