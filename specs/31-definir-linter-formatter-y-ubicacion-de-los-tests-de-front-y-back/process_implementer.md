# Implementación — feature 31-definir-linter-formatter-y-ubicacion-de-los-tests-de-front-y-back

**Resultado:** done

Vuelta 1/3. T1-T12 hechas. El humano promovió el draft de enforcement (`52c8280`), el reviewer dio
`APPROVED` y la feature queda en `done` (ver «Cierre»).
`N=31-definir-linter-formatter-y-ubicacion-de-los-tests-de-front-y-back`.

## Archivos

| Archivo | Creado/modificado | R<n> |
|---------|-------------------|------|
| `specs/$N/draft/scripts/init.mjs.draft` | Creado (draft de `scripts/init.mjs`) | R4-R17, R30, R33 |
| `specs/$N/draft/harness.json.draft` | Creado (draft de `harness.json`) | R1, R2, R33 |
| `specs/$N/draft/_github/workflows/harness.yml.draft` | Creado (draft de `.github/workflows/harness.yml`) | R18, R33 |
| `docs/verification.md` | Modificado | R3, R19, R20, R21, R24 |
| `docs/structure.md` | Modificado | R22, R25 |
| `docs/specs.md` | Modificado | R26 |
| `frontend/docs/conventions.md`, `backend/docs/conventions.md` | Modificados | R23, R27, R28, R29, R34 |
| `docs/architecture.md`, `README.md`, `docs/index.md` | Modificados | R31, R32 |
| `specs/$N/tasks.md`, `specs/$N/history.md` | Modificados (marcas y sesión) | — |

## Draft de enforcement

`node scripts/draft_flow.mjs check $N` (código 1, antes de la promoción):

```text
[PEND]  .github/workflows/harness.yml (modificado)
[PEND]  harness.json (modificado)
[PEND]  scripts/init.mjs (modificado)
```

Directorio de `stage`:
`C:\Users\rogar\AppData\Local\Temp\claude\s\845563986417\scratchpad\s31` (borrado al terminar, con
la raíz de control y los scripts de V1).

| Comprobación en la raíz de `stage` | Resultado |
|------------------------------------|-----------|
| `./init.sh` | Código 0, `Entorno listo`, diez líneas `por definir (tbd)`, 150 enlaces locales de `docs/index.md` |
| V1, casos L1-L13 | 13/13 pasan |
| Control: los mismos casos con el `init.mjs` y el `harness.json` actuales | 1/13: pasa solo L10 (regresión), como prevé `design.md` §6 |
| E1-E3 (adicionales) | 3/3 pasan |

No aplican el humo del hook, la comparación diferencial ni la prueba con agentes reales: no cambian
el guard, las reglas de escritura ni los hooks (`design.md` §6).

La línea de promoción la imprime `node scripts/draft_flow.mjs command $N` (ejecutado: copia los tres
archivos a la vez y termina con `check`). No la he ejecutado.

### Casos L1-L13 (V1)

| Caso | Código | Obtenido | Resultado |
|------|--------|----------|-----------|
| L1 todo `tbd` | 0 | `[WARN]` de `linter` y de `formato` en `frontend/` y `backend/` | Pasa |
| L2 `lint` y `format`: `true` | 0 | `[OK]    frontend/: linter sin errores (true)` y `formato correcto (true)` | Pasa |
| L3 `lint` falla | 1 | `[FAIL]  frontend/: el linter encontró errores o no se pudo completar (código 1): echo a.js: error; exit 1` y `        \| a.js: error` | Pasa |
| L4 `format` falla | 1 | `[FAIL]  frontend/: hay archivos sin formatear o no se pudo comprobar el formato (código 2): echo b.js; exit 2` y `        \| b.js` | Pasa |
| L5 orden | 1 | `orden.txt`: `test coverage lint format audit` | Pasa |
| L6 `no-existe-31` | 1 | `[FAIL]  frontend/: herramienta no disponible para linter (código 127): no-existe-31` | Pasa |
| L7 `sleep 5`, máximo 1 s | 1 | `[FAIL]  frontend/: tiempo máximo agotado para formato (1 s): sleep 5` | Pasa |
| L8 sin `lint` | 1 | `[FAIL]  harness.json: dev_commands no declara 'lint' para 'frontend/' (declara un comando o "tbd")` | Pasa |
| L9 sin `format` | 1 | Ídem con `'format'` | Pasa |
| L10 clave `fix` | 1 | `[FAIL]  harness.json: dev_commands inválido: 'frontend/' tiene la clave no permitida 'fix'`; no hay `orden.txt` | Pasa |
| L11 `coverage`: `test` | 0 | `tests en verde y cobertura al 100% (true)` y `linter sin errores (true)` | Pasa |
| L12 `--tests` y `--summary` | 0 | `--tests`: 0, sin salida ni `orden.txt`; `--summary`: 0, `[harness] init OK`, `orden.txt`: `lint format` | Pasa |
| L13 `frontend/` renombrado | 1 | Una sola línea con `frontend/: `: `[WARN]  frontend/: el proyecto no existe todavía: no se ejecuta ninguno de sus comandos`; no hay `orden.txt` | Pasa |

El código 1 de L13 viene de los `[FAIL]` de documento obligatorio que aparecen al renombrar la
carpeta; la tabla de `design.md` solo fija la línea.

### Casos adicionales

| Caso | Qué hace | Obtenido |
|------|----------|----------|
| E1 | `lint` y `format` imprimen 25 líneas y salen con 1 | 20 líneas `        \| ` por comando, de `linea6` a `linea25` |
| E2 | `lint` y `format`: `basename "$PWD"; cat; echo fin; exit 1` | `frontend`, `fin` en cada uno: directorio `<d>` y sin entrada estándar |
| E3 | `--summary` con `lint` en fallo y con `format` en fallo | Código 1 en los dos |

## Trazabilidad

| R<n> | Comprobación | Esperado | Obtenido |
|------|--------------|----------|----------|
| R1 | V2 y V3: `git diff --no-index -- harness.json specs/$N/draft/harness.json.draft` | `lint` y `format` en `tbd` en los dos `<d>`; `test`, `coverage` y `audit` sin cambios | Como lo esperado |
| R2 | V3, mismo diff, campo `_comment` | Claves, contrato y «ninguno modifica archivos» | Textos de `design.md` §4.1 |
| R3 | V5: lectura de `docs/verification.md`, «Comandos de cada proyecto desde `init`»; V6: `grep -rn "Tests, cobertura y auditoría" docs README.md` | Ejemplo, `tbd`, contrato, orden y filas de casos; V6 sin salida y código 1 | Presentes; V6 sin salida, código 1 |
| R4 | L10 | Línea de clave no permitida, código 1, sin ejecutar nada | Pasa |
| R5 | L8, L9 | Línea por clave que falta, código 1 | Pasa |
| R6 | L2, L5, L7, E2 | `sh -c` en `<d>`, sin entrada estándar, tiempo máximo propio | Pasa |
| R7 | L5, L11 | Orden `test coverage lint format audit`, aunque fallen; sin `coverage` con `test` | Pasa |
| R8 | L2, L11 | `[OK]` de linter | Pasa |
| R9 | L3; lectura de `exitState` (la señal da `señal <S>`, sin cambios) | `[FAIL]` de linter, código 1 | Pasa (la señal, solo por inspección) |
| R10 | L2 | `[OK]` de formato | Pasa |
| R11 | L4; misma inspección que R9 | `[FAIL]` de formato, código 1 | Pasa (la señal, solo por inspección) |
| R12 | L3, L4, E1 | Últimas 20 líneas como máximo, con `        \| ` | Pasa |
| R13 | L1 | `[WARN]` por `tbd`, código 0 | Pasa |
| R14 | L6, L7; lectura de `reportLaunchFailure` (rama «no se pudo ejecutar sh», sin cambios) | Líneas comunes con la etiqueta `linter` o `formato` | Pasa (`sh` no lanzable, solo por inspección) |
| R15 | L13 | Una sola línea de proyecto inexistente | Pasa |
| R16 | V2: `./init.sh` en la raíz de `stage` y en el repositorio | Diez `[WARN]` de `tbd`, código 0 | Pasa en `stage` y, tras la promoción, en el repositorio |
| R17 | L12, E3 | `--summary` ejecuta `lint` y `format` con el mismo código | Pasa |
| R18 | V4: `git diff --no-index -- .github/workflows/harness.yml specs/$N/draft/_github/workflows/harness.yml.draft` | Solo comentario y nombre; `run` sin cambios; sin pasos de proyectos | Como lo esperado |
| R19 | V5: `docs/verification.md`, «Linter y formato» | `init` comprueba y no corrige, con motivo, también en CI y `--summary` | Presente |
| R20 | V5, mismo apartado | Los comandos no modifican archivos | Presente |
| R21 | V5, mismo apartado | Corrige el `implementer` con el comando de «Estilo» y repite `./init.sh` | Presente |
| R22 | V7: `grep -n "Decisión pendiente" docs/structure.md frontend/docs/conventions.md backend/docs/conventions.md`; V8: `grep -n "tests/" …` | V7 sin salida, código 1; árbol y «Tests» con `<d>tests/` | Como lo esperado |
| R23 | V7, V8, V9 | `<d>tests/` en cada `conventions.md`, sin la marca | Como lo esperado |
| R24 | V5: `docs/verification.md`, «Tests del sistema» | `<entrada de dev_dirs>tests/` con remisión, sin decisión pendiente | Presente |
| R25 | V8: lectura de `docs/structure.md`, «Tests» | Otra ubicación la propone la feature al humano | Presente |
| R26 | V8: `docs/specs.md`, frase del ejemplo de `tasks.md` | `<d>tests/` con remisión a `docs/structure.md`, «Tests» | Presente |
| R27 | V9: `git diff -- frontend/docs/conventions.md backend/docs/conventions.md` | «Estilo» con claves, comportamiento de `init` y tres `TBD` | Textos de `design.md` §5.4 |
| R28 | V9 | El párrafo «Cobertura» no aparece como cambiado | No aparece |
| R29 | V9 | Sección «Vulnerabilidades pendientes» en los dos | Presente |
| R30 | V10: lectura del diff de `init.mjs.draft` | Cabecera, constantes y sección 5 con linter, formato y orden | Actualizados |
| R31 | V10: `git diff -- docs/architecture.md README.md` | Las dos menciones con linter y formato | Presentes |
| R32 | V10: `git diff -- docs/index.md`; `./init.sh`; V6 | Entradas `format` y `lint`; `dev_commands` y `TBD` actualizadas; enlaces correctos | Presentes; 150 enlaces correctos |
| R33 | V12: `node scripts/draft_flow.mjs check $N` | Antes: 1 con los tres archivos; después: 0 | Antes: como lo esperado; después: 0, `sin cambios pendientes` |
| R34 | V11: `git diff --name-only origin/main -- frontend backend` (con el worktree, aún sin commit) | Solo los dos `docs/conventions.md` | Solo esos dos |
| R35 | V13 | `specs/$N/draft/` no existe y `./init.sh` en 0 | Como lo esperado (ver «Cierre») |

## Salida de `./init.sh` en el repositorio (antes de la promoción)

Código 0; `[OK]    docs/index.md: 150 enlaces locales apuntan a archivos existentes`; seis `[WARN]`
de `tbd` (los del `init.mjs` actual); `[OK]    Entorno listo. Puedes empezar a trabajar.`

## Cierre

| Paso | Resultado |
|------|-----------|
| `node scripts/draft_flow.mjs check $N` antes de borrar | Código 0, `sin cambios pendientes` |
| Borrado de `specs/$N/draft/` (tres archivos `.draft`) | Hecho |
| `./init.sh` sin el draft, antes de marcar `done` (V13) | Código 0, `Entorno listo`, diez líneas `por definir (tbd)`, 150 enlaces locales de `docs/index.md` |
| `status` en `feature.json` | `done` |
| `history.md` | Entrada añadida a la Bitácora con las tres intervenciones del humano; «Sesión actual» en la plantilla |
| `./init.sh` tras marcar `done` | Código 0 |

No existe `progress/human_actions/$N/`: no hay scripts que borrar. Sin commits: el borrado del draft
y los cambios del cierre quedan en el worktree para el leader.

## Observaciones

- El guard bloqueó una vez la copia de la raíz de control porque el destino, fuera del repositorio,
  iba escrito con una variable de shell (`$P/ctrl`). Es la limitación documentada en
  `docs/enforcement.md`, «Limitaciones conocidas»; la repetí con las rutas literales.
- Fuera del alcance del spec: `.claude/agents/reviewer.md` y `docs/verification.md` prohíben evitar
  el `[FAIL]` de una vulnerabilidad dejando `audit` en `tbd`, pero no hay una regla equivalente para
  volver `lint` o `format` a `tbd` con el fin de evitar su `[FAIL]`. Puede merecer un issue.
