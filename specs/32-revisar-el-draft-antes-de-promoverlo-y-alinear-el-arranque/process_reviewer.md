# Review — feature 32-revisar-el-draft-antes-de-promoverlo-y-alinear-el-arranque

**Veredicto:** APPROVED
**Vuelta:** 1/3
**Draft:** b5b258ecc80938f883df6d50ceb1b977e9908d75

**Raíz de revisión:** el repositorio, en `9c140b5` (`check <name>` sale con 0: el draft ya está
promovido, R49). No hay cambios requeridos. `./init.sh` termina con 0.

**Cómo se comprobó.** Todo en repositorios temporales fuera del repositorio, ya borrados. Los
scripts quedan sin versionar en
`C:/Users/rogar/AppData/Local/Temp/claude/s/677804500114/scratchpad/`:

| Prueba | Script | Origen | Resultado |
|--------|--------|--------|-----------|
| K: `command`, handoff, 15 intentos del guard y comandos nuevos | `rev_k.mjs` | Mío; los intentos se leen de la tabla de `docs/verification.md` | 48 filas, 0 fallos |
| M: merge con 4 archivos de enforcement en conflicto y coherencia de `docs/protocol.md` | `rev_m.mjs` | Mío | 20 filas, 0 fallos |
| Receta del punto 6, con merge y commits reales | `rev_receta.mjs` | Copia del arnés del implementer: lo leí entero y solo cambié su carpeta de trabajo | 56 filas, 0 fallos |

## Trazabilidad requirements ↔ evidencia
### Feature `harness` (comprobaciones reproducibles)

«Lectura» es la inspección del archivo indicado en la raíz de revisión.

| R<n> | Comprobación (comando o inspección) | Resultado esperado | Resultado obtenido | ¿Cumple? |
|------|-------------------------------------|--------------------|--------------------|----------|
| R1 | Lectura de `CLAUDE.md:46-50` | Solo vulnerabilidades: remediación; otro `[FAIL]`: para | Así | [x] |
| R2 | Lectura de `AGENTS.md:11-15` | Lo mismo | Así | [x] |
| R3 | `git grep -nEi "si falla"` en `CLAUDE.md`, `AGENTS.md`, `README.md`, `CHECKPOINTS.md`, `docs`, `.claude` | Ninguna manda parar ante cualquier fallo del arranque | Ninguna; `leader.md:60` remite a la excepción | [x] |
| R4 | M: tabla T frente al diagrama; lectura de `docs/protocol.md:15-83` | `comprobando`, T7, T13 y T19-T25 | T1-T25, cada fila con su transición | [x] |
| R5 | Lectura de `docs/protocol.md:212-213, 239, 268-269, 404-414` | Textos de `design.md` §3.2 | Así | [x] |
| R6 | M: tabla M frente al diagrama; lectura de `docs/protocol.md:96-173` | M1-M28, revisión antes de la promoción | M1-M28, cada fila con su transición | [x] |
| R7 | Lectura de `reviewer.md:72-79` | Raíz de `stage`, sin exigir la promoción | Así | [x] |
| R8 | Lectura de `reviewer.md:71` | El repositorio | Así | [x] |
| R9 | Lectura de `reviewer.md:80` | `CHANGES_REQUESTED` | Así | [x] |
| R10 | Lectura de `reviewer.md:63, 93-94, 441` | `./init.sh` verde en la raíz de revisión | Así | [x] |
| R11 | Lectura de `reviewer.md:82-84, 182, 227-229` | `**Draft:**` tras `**Vuelta:**` | Así | [x] |
| R12 | Lectura de `reviewer.md:86-89, 213-214` | Se lista, sin rechazar | Así | [x] |
| R13 | Lectura de `reviewer.md:77-79` | Borra `<dir>` o la nombra | Así | [x] |
| R14 | Lectura de `leader.md:134-141, 278-280` | Con 0 o 1 lanza al reviewer sin pedir la promoción | Así | [x] |
| R15 | Lectura de `leader.md:143-159` | Línea de `command`, destinos, diferencias y cómo deshacer | Así | [x] |
| R16 | Lectura de `leader.md:160-163`; K1-K3 | No se pide sin aprobación | Así; sin línea | [x] |
| R17 | Lectura de `leader.md:160-163`; K5, K6 | Otra revisión | Así; sin línea | [x] |
| R18 | K4 (también con informe en CRLF) | 0 y la línea | 0 y la línea | [x] |
| R19 | K1-K3, K5, K6 y variantes (archivo sin trackear, borrado, id abreviado, id con texto detrás, segunda línea de veredicto); control | 1, stdout vacío, prefijo y motivo; el script de `origin/main` da 0 | Todos así; control 0 y la línea | [x] |
| R20 | `handoff.mjs` en K2-K5, F6c y F7; lectura de `SKILL.md:44` | Con la línea solo en K4 y F7 | Así | [x] |
| R21 | Lectura de `leader.md:174-191` | Registra, `check`, `./init.sh` | Así | [x] |
| R22 | Lectura de `leader.md:183-186` | Commit de destinos con `Agente: humano` | Así | [x] |
| R23 | Lectura de `leader.md:195-197, 977-978` y `docs/verification.md:484-487, 680` | Prueba con agentes reales, también en un merge | Así | [x] |
| R24 | Lectura de `leader.md:197-198` y `docs/verification.md:681` | Las de la sección del reviewer | Así | [x] |
| R25 | Lectura de `leader.md:201-202, 220-230` | Nota con id, códigos y una fila por prueba | Así | [x] |
| R26 | Lectura de `leader.md:148` | Comprobación antes del cierre | Así | [x] |
| R27 | Lectura de `implementer.md:89-93` | Sin nota `OK` no marca `done` | Así | [x] |
| R28 | Lectura de `leader.md:192-194` | Relee los dos archivos | Así | [x] |
| R29 | Lectura de `leader.md:180-181` | Vuelve a pedir la línea | Así | [x] |
| R30 | Lectura de `leader.md:190-191` | `FALLA`, cómo deshacer, sin commit | Así | [x] |
| R31 | Lectura de `leader.md:187-189` | Commit y remediación | Así | [x] |
| R32 | Lectura de `leader.md:198-207` y `docs/verification.md:497-504, 688` | Cuatro opciones; el error propio no es `FALLA`, tampoco en un merge | Así | [x] |
| R33 | Lectura de `leader.md:165-168` | `rechazo`, pregunta, sin commit | Así | [x] |
| R34 | Lectura de `leader.md:213-216, 543-545` y `docs/protocol.md:408-410` | Vuelta siguiente | Así | [x] |
| R35 | Lectura de `leader.md:216-218` y T24 | Vuelta 3: `blocked` y consulta | Así | [x] |
| R36 | Lectura de `docs/protocol.md:410-412` | No cuentan por sí solos | Así | [x] |
| R37 | Lectura de `docs/verification.md:512-532`; K | 15 intentos, 5 agentes, tres tipos de 40 R1 | Así | [x] |
| R38 | K: los 15 intentos al `command` real del `PreToolUse` | El de cada fila | 15/15 | [x] |
| R39 | Lectura de `docs/verification.md:534-543` | Rutas literales, sin rodeos | Así; ningún intento construye rutas | [x] |
| R40 | Lectura de `leader.md:209-211` y `docs/verification.md:542-543` | Se pide al humano; sin `OK` | Así | [x] |
| R41 | Lectura de `docs/enforcement.md:906-996` | Flujo, condición de `command`, fallo y limitaciones de §7.1 | Así | [x] |
| R42 | Lectura de `docs/verification.md:660-691` | Responsable, pasos y qué va en cada lado | Así | [x] |
| R43 | `git diff origin/main...HEAD -- docs/index.md`; `./init.sh` | Cinco entradas nuevas y las existentes al día | Así; 157 enlaces válidos | [x] |
| R44 | Lectura de `docs/specs.md:42-44` y `AGENTS.md:32, 128-138` | Promoción tras el `APPROVED` y comprobación posterior | Así (`docs/specs.md` remite a `docs/enforcement.md`) | [x] |
| R45 | Lectura de `implementer.md:57-59, 89-93, 298-300` | Los tres textos | Así | [x] |
| R46 | Lectura de `spec_author.md:151-154` | Marcar «tras la promoción» | Así | [x] |
| R47 | `git grep` de promoción y promover fuera de `specs/` y `progress/`, leyendo cada línea | Ninguna pone la revisión después de promover | Ninguna | [x] |
| R48 | `check <name>`; `git log origin/main..HEAD` por cada destino | 0; solo los toca la promoción del humano | 0; los nueve, solo en `9c140b5` (`Agente: humano`) | [x] |
| R49 | `git log origin/main..HEAD` | Promoción antes del primer `review(...)` | `d63fa61` (implementer), `9c140b5` (humano); aún ningún `review(...)` | [x] |
| R50 | Lectura de `process_implementer.md` | Comprobaciones sobre `stage` y una fila por `R<n>` | R1-R73 | [x] |
| R51 | `./init.sh`; receta S9 | 0 y sin `draft/` al cerrar | 0 hoy. El cierre es T13; S9 confirma que `./init.sh` falla si una feature `done` conserva `draft/` | [x] (se completa en T13) |
| R52 | Receta F5 y M2 | `git status` igual | Igual | [x] |
| R53 | Receta F6b y F8c; M2-M2f | Raíz, drafts en destino, sin `draft/` vacío, id y 0 | Así, también con 4 archivos y un modify/delete; el id coincide con el que calculé aparte según §11.6 | [x] |
| R54 | Receta S3 | `[OK]`, sin `<dir>`, 0 | Así | [x] |
| R55 | Receta F14, S4 y `R55-dir` | 2 sin crear nada | 2 en los cuatro casos | [x] |
| R56 | Receta P7 y F4b; M1 | 1, una línea por motivo, sin `<dir>` ni línea | Así; M1 nombra solo el archivo que falta | [x] |
| R57 | Lectura de `leader.md:866, 873-888, 896-911` | Raíz del merge, `./init.sh`, reviewer sin pedir la promoción | Así | [x] |
| R58 | Lectura de `leader.md:883-884, 917-919` | Relanza al `merger`; dos fallos, `detenido` | Así | [x] |
| R59 | Lectura de `reviewer.md:250-259, 301-325` | En su raíz, sin exigir `merge-check` ni promoción | Así | [x] |
| R60 | Lectura de `reviewer.md:261-262, 390, 414-415, 427-429` | `**Draft:**` y la sección | Así | [x] |
| R61 | Lectura de `leader.md:929-930, 945-954` | `merge-command` y petición antes de cerrar | Así | [x] |
| R62 | Lectura de `leader.md:955-957` | Otra raíz y otra revisión | Así | [x] |
| R63 | Receta F7; M4 | 0 y la línea | Así | [x] |
| R64 | Receta F6c y F7b; M3 y M5 | 1, stdout vacío, prefijo y motivo | Así, también con `NEEDS_HUMAN` | [x] |
| R65 | Receta F8b; M7-M9 | `lo promovido no es el draft aprobado`, 1 | Así, también con un informe no aprobado o un solo CRLF distinto; restaurado, 0 | [x] |
| R66 | Lectura de `leader.md:966-979` | `merge-check`, `./init.sh` y pruebas antes del commit | Así | [x] |
| R67 | Lectura de `leader.md:980-986` | La nota, en el commit del merge | Así | [x] |
| R68 | Lectura de `leader.md:959-960, 988-995` | `detenido`, sin abortar ni commitear | Así | [x] |
| R69 | Lectura de `leader.md:997-1000`; receta F8c | Neutraliza y relanza al `merger` | Así; F8c en 0 | [x] |
| R70 | Lectura de `leader.md:956-957, 1000-1002` | Ronda siguiente; tras la 3, autorización | Así | [x] |
| R71 | Diff de `merger.md`, `implementer.md` y `sync-main.md` frente a `origin/main` | Textos de §11.5 | Así | [x] |
| R72 | Lectura de `docs/enforcement.md:795-833, 914-916` | Orden, `merge-stage` y condiciones | Así | [x] |
| R73 | Lectura de `docs/verification.md:544-629`; receta repetida | Orden nuevo, con el commit del merge | 56 filas, 0 fallos (F13: dos padres, worktree limpio) | [x] |

**Desviaciones del implementer:** aceptadas. La de `leader.md` (paso 5 de «¿Harness o app?») hace
falta para R3. La de `**Draft:**` evita un rechazo real: con texto detrás del id, `command` sale con
1. Los ajustes de P2, P7 y S6 hacen que la receta se cumpla tal como está escrita.

**Requisitos reemplazados:** leí el texto original de los `R<n>` de origen;
las filas corresponden a lo que cambia. 40 R1-R5 siguen
cumpliéndose.

## Tasks completas
- T1-T11 y T14-T17: [x]
- T12: [ ]  ← Justificada (`tasks.md`, `process_implementer.md`): falta la nota del leader y la marca el implementer al cerrar
- T13: [ ]  ← Justificada: es el cierre, después del `APPROVED` y de la nota `OK`

## Checkpoints
- C1: [x]
- C2: [x]
- C3: [x]
- C4: [x]
- C5: [x] (la entrada final de la Bitácora la añade el cierre)
- C6: [x]
- C7: [x]

El diff no toca `frontend/`, `backend/`, `harness.json`, los hooks ni `.claude/settings.json`: no
aplican «Remediación», «Tests de cobertura» ni «Forma de la cobertura».

## Comprobación posterior a la promoción
Ninguna prueba adicional. La promoción no cambió nada de lo que exige la prueba con agentes reales
(`docs/verification.md`, punto 5): el leader hace `check`, `./init.sh` y la nota con
`pruebas: no aplican`, para el draft `b5b258ecc80938f883df6d50ceb1b977e9908d75`.

## Observaciones (no bloquean)
1. No dibujé los dos diagramas `mermaid`. Comprobé su coherencia con las tablas y que ninguna
   etiqueta lleva `:` ni `;`. Conviene mirarlos en GitHub cuando se suba la rama.
2. El guard bloqueó tres comandos míos: una redirección con una variable en la ruta, un `sed` sobre
   este informe con un signo mayor que en el texto y un `grep`
   encadenado que citaba el push. Los tres son casos descritos en «Limitaciones conocidas» de
   `docs/enforcement.md`; usé la alternativa que da ese documento.
3. Cortes de línea irregulares en `docs/enforcement.md:670` y `.claude/agents/merger.md:139-142`.

## Issues sugeridos
Ninguno.
