# Review — feature 31-definir-linter-formatter-y-ubicacion-de-los-tests-de-front-y-back

**Veredicto:** APPROVED
**Vuelta:** 1/3

Revisado sobre `52c8280` (draft ya promovido). Los casos L1-L13 de `design.md` §6 y los adicionales
E1-E5 se repitieron con un arnés propio en un clon temporal fuera del repositorio, ya borrado, sin
reutilizar el del implementer. `N` es el nombre de la feature.

## Trazabilidad requirements ↔ evidencia
### Feature `harness` (comprobaciones reproducibles)
| R<n> | Comprobación (comando o inspección) | Resultado esperado | Resultado obtenido | ¿Cumple? |
|------|-------------------------------------|--------------------|--------------------|----------|
| R1 | V3: `git diff origin/main...HEAD -- harness.json` | `lint` y `format` en `tbd` en los dos `<d>`; `test`, `coverage` y `audit` sin cambios | Solo se añaden esas cuatro líneas y cambia `_comment` | [x] |
| R2 | V3: lectura de `_comment` | Claves, contrato y «ninguno modifica archivos» | Coincide con `design.md` §4.1 | [x] |
| R3 | V5: lectura de `docs/verification.md`, «Comandos de cada proyecto desde `init`»; V6: `grep -rn "Tests, cobertura y auditoría" docs README.md` | Ejemplo, `tbd`, contrato, orden y filas de casos; V6 sin salida, código 1 | Todo presente, y los mensajes de la tabla coinciden con los que imprime `init`; V6 sin salida, código 1 | [x] |
| R4 | L10: clave `fix` y un `lint` que escribe en `orden.txt` | Línea de clave no permitida, código 1, nada ejecutado | Línea exacta, código 1, sin `orden.txt` | [x] |
| R5 | L8 (sin `lint`) y L9 (sin `format`) | Línea de clave no declarada, código 1 | Línea exacta en los dos, código 1 | [x] |
| R6 | L2, L5, L7 y E2 (`basename "$PWD"; cat; echo fin; exit 1`) | `sh -c` en `<d>`, sin entrada estándar, con tiempo máximo propio | E2 imprime `frontend` y `fin`, sin esperar entrada; L7 se corta en 1 s | [x] |
| R7 | L5 (los cinco comandos fallan) y L11 (`coverage`: `test`) | `test coverage lint format audit`; sin `coverage` aparte en L11 | `orden.txt` con ese orden; L11 con una sola línea de tests y cobertura | [x] |
| R8 | L2, L11 | `[OK]    frontend/: linter sin errores (true)` | Línea exacta, código 0 | [x] |
| R9 | L3 (`exit 1`) y E4 (`kill -9 $$`); lectura de `exitState` | `[FAIL]` del linter con `<estado>`, código 1 | L3 exacta con `código 1`; E4 da `[FAIL]` y código 1. En Windows `sh` devuelve un código numérico y no una señal: la forma `señal <SEÑAL>` queda comprobada solo por lectura | [x] |
| R10 | L2 | `[OK]    frontend/: formato correcto (true)` | Línea exacta, código 0 | [x] |
| R11 | L4 (`exit 2`); misma lectura que R9 | `[FAIL]` de formato con `código 2`, código 1 | Línea exacta, código 1; la señal, solo por lectura | [x] |
| R12 | L3, L4 y E1 (25 líneas de salida por comando) | Como máximo las 20 últimas, justo después del `[FAIL]` | E1: de `linea6` a `linea25` en cada comando | [x] |
| R13 | L1 | `[WARN]` de `linter` y de `formato` en los dos proyectos, código 0 | Las cuatro líneas, código 0 | [x] |
| R14 | L6 (127), L7 (tiempo máximo) y E5 (`init` con un `PATH` sin `sh`) | Las líneas comunes con la etiqueta `linter` o `formato`, código 1 | Las tres formas salen, E5 con `no se pudo ejecutar sh para linter` y `para formato`; código 1 | [x] |
| R15 | L13: `frontend/` renombrado | Una sola línea con `frontend/: `, la del proyecto inexistente | Una sola, exacta; sin `orden.txt`. El código 1 viene de los documentos obligatorios que faltan al renombrar | [x] |
| R16 | V2: `./init.sh` en el repositorio, tras la promoción | Diez líneas `por definir (tbd)`, código 0 | Diez, código 0 | [x] |
| R17 | L12 (`--tests` y `--summary`) y E3 (`--summary` con `lint` y con `format` en fallo) | `--summary` los ejecuta con el mismo código de salida; `--tests` no | `lint format` en `orden.txt` e `init OK`; E3 da código 1 en los dos; `--tests` no imprime ni ejecuta nada | [x] |
| R18 | V4: `git diff origin/main...HEAD -- .github/workflows/harness.yml` y lectura del archivo | Solo cambian el comentario y el nombre; `run: node scripts/init.mjs`; sin pasos de proyectos | Como lo esperado | [x] |
| R19 | V5: `docs/verification.md`, «Linter y formato» | `init` comprueba y no corrige, con motivo, también en la CI y con `--summary` | Presente | [x] |
| R20 | V5, mismo apartado | Los comandos no modifican archivos ni llevan corrección automática | Presente | [x] |
| R21 | V5, mismo apartado, «Quién corrige» | El `implementer`, con el comando de «Estilo»; después `./init.sh` | Presente | [x] |
| R22 | V7: `grep -n "Decisión pendiente" docs/structure.md frontend/docs/conventions.md backend/docs/conventions.md`; V8: lectura del árbol y de «Tests» | V7 sin salida, código 1; `<entrada de dev_dirs>tests/` en los dos sitios | Como lo esperado | [x] |
| R23 | V7 y V8 sobre cada `<d>docs/conventions.md` | `<d>tests/`, nunca en la raíz, sin la marca | Línea 26 de cada archivo | [x] |
| R24 | V5: `docs/verification.md`, «Tests del sistema» | Ubicación con remisión a `docs/structure.md`, sin decisión pendiente | Presente | [x] |
| R25 | V8: `docs/structure.md`, «Tests» | Otra ubicación la propone esa feature al humano | Presente | [x] |
| R26 | V8: `grep -n "tests/" docs/specs.md` | Rutas `<d>tests/` y remisión a «Tests» | Líneas 513, 519 y 520 | [x] |
| R27 | V9: `git diff origin/main...HEAD -- frontend/docs/conventions.md backend/docs/conventions.md` | «Estilo» con las claves, el comportamiento de `init` y tres `TBD` | Coincide con `design.md` §5.4 en los dos | [x] |
| R28 | V9 | El párrafo «Cobertura» no aparece como cambiado | No aparece | [x] |
| R29 | V9 | `## Vulnerabilidades pendientes` en los dos, cada uno con su ruta | Presente | [x] |
| R30 | V10: lectura de la cabecera, las constantes y la sección 5 de `scripts/init.mjs` | Linter, formato y orden de R7 | Actualizados | [x] |
| R31 | V10: `git diff origin/main...HEAD -- docs/architecture.md README.md` | Las dos menciones completas | Presentes | [x] |
| R32 | V10: `git diff origin/main...HEAD -- docs/index.md` e `./init.sh` | Entradas `format` y `lint`; `dev_commands` y `TBD` actualizadas; enlaces correctos | Presentes, en orden alfabético; 150 enlaces correctos | [x] |
| R33 | V12: `node scripts/draft_flow.mjs check $N`; `git show --stat 52c8280` | 0 tras la promoción; los tres archivos en un solo commit con `Agente: humano` | 0, `sin cambios pendientes`; los tres archivos y `history.md` | [x] |
| R34 | V11: `git diff --name-only origin/main...HEAD -- frontend backend` | Solo los dos `docs/conventions.md` | Solo esos dos | [x] |
| R35 | V13, al cerrar | Sin `specs/$N/draft/` e `./init.sh` en 0 | Solo se puede comprobar en el cierre (T12). Precondiciones cumplidas: `check` 0 e `./init.sh` 0 | [x] (condicionado a T12) |

Control: con `init.mjs` y `harness.json` de `origin/main` (`e4a782e`), de L1-L13 solo pasa completo
L10, que es de regresión, como prevé `design.md` §6.

## Tasks completas
- T1-T10: [x]
- T11: [ ] justificada (`tasks.md` y `process_implementer.md`): la promoción está hecha y esta
  revisión repite V1-V12; la marca la pone el implementer en el cierre.
- T12: [ ] justificada: es el cierre, posterior a este veredicto.

`process_implementer.md` no tiene «Acciones humanas» y no existe `progress/human_actions/`. La
intervención de la promoción está en `history.md`.

## Checkpoints
- C1: [x] `./init.sh` termina con código 0.
- C2: [x] Una sola feature `in_progress`; rama correcta (`branch_flow.mjs check` 0); worktree limpio
  antes de escribir este informe; ningún cambio en carpetas de otras features.
- C3: [x]
- C4: [x] Una comprobación por cada `R<n>`; no hay código del sistema.
- C5: [x] Sin archivos sospechosos. La entrada de la Bitácora de la sesión y el estado `done` son del cierre.
- C6: [x] Los tres archivos del spec, EARS y trazabilidad completa. T11 y T12 se marcan en el cierre.
- C7: [x] `harness_gate.mjs --range origin/main HEAD` solo rechaza porque la feature aún no está
  `done` con este informe; no señala nada de la regla de scope.

## Salidas del `[FAIL]`
No aplica: `audit` ya estaba en `tbd` en los dos proyectos y no cambia, no hay líneas de
vulnerabilidad y `pending-vulnerabilities.md` no cambia. La feature tampoco cambia `coverage` ni
añade tests.

## Archivos modificados
Respetan `docs/architecture.md` (sin dependencias nuevas, sin herramientas de un stack en `init`) y
`docs/conventions.md` (índice actualizado en la misma feature). Los requisitos reemplazados de las
features 7 y 13 están declarados y no encontré otros `R<n>` que dejen de cumplirse.

## Issues sugeridos
No bloquea. El implementer lo anotó en sus observaciones y lo comparto.

| Título | Criterios de aceptación | Contradicción que lo origina |
|--------|-------------------------|------------------------------|
| Prohibir volver `lint` o `format` a `tbd` para evitar su `[FAIL]` | `docs/verification.md` lo prohíbe al `implementer`; `reviewer.md` lo rechaza si ningún `R<n>` lo pide | Ninguna con código: la prohibición equivalente solo existe para `audit` |
