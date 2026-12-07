# Informe del implementer — 10-ampliar-init-sh-con-tests-de-front-y-back-y-auditoria-de-vulnerabilidades

Ámbito harness: **sin tests** (R45). La evidencia es el checklist de `design.md`
§14. Fecha: 2026-12-07. Entorno: Windows 11, Node v26.14.0, `sh` de Git
(`C:\Program Files\Git\usr\bin\sh.exe`), git 2.51.1.

Tasks T1-T14 completadas. T15 es del reviewer y queda sin marcar. Status sigue en
`in_progress`. Sin commits.

## Archivos

| Archivo | Cambio |
|---------|--------|
| `scripts/init.mjs` | Constantes y funciones de `design.md` §4 (`validateDevCommands`, `devCommandTimeout`, `isTbd`, `runDevCommand`, `checkDevCommands`), llamada desde la sección 5 y comentarios |
| `harness.json` | `dev_commands` (todo `tbd`) y `_comment` |
| `.github/workflows/harness.yml` | Nombre y comentario del paso de `init` |
| `docs/verification.md` | Subsección «Tests y auditoría desde `init`» y punto 1 de «Verificación del harness» |
| `docs/structure.md` | `## Tests`, árbol y nota sobre `infrastructure.md` |
| `docs/architecture.md` | Fila «Verificación» |
| `frontend/docs/conventions.md`, `backend/docs/conventions.md` | Línea en `## Tests` |
| `frontend/docs/infrastructure.md`, `backend/docs/infrastructure.md` | Nuevos |
| `README.md` | Comentario de `./init.sh` y árbol de «Estructura» |
| `AGENTS.md` | Fila `<entrada de dev_dirs>docs/` |

Además de las cinco funciones del diseño hay cuatro auxiliares locales
(`isPlainObject`, `isDirectory`, y `emitOutputTail` y `reportDevCommand` para los
mensajes). `runDevCommand` envuelve `spawnSync` en `try` para cumplir «no lanza».

## Comprobaciones (`design.md` §14)

Método para V0-V19, V32-V34 y V37: script temporal en el scratchpad que copia el
árbol sin `.git` a una raíz temporal, reescribe su `harness.json` según la columna
«Config» de §14, ejecuta `node scripts/init.mjs` y compara las líneas exactas de la
sección 5 y el código de salida. Scripts y raíz temporal borrados al terminar.

| V | Comando o inspección | Esperado | Obtenido | R |
|---|----------------------|----------|----------|---|
| V0 | Raíz temporal sin cambios | 0; 4 `[WARN]` de `tbd` | Cumple: código 0, exactamente las 4 líneas | R22, R23, R26 |
| V1 | `F.test = printf 'RUIDO-%s\n' H10` | `[OK]` de tests, sin `RUIDO-H10`, 0 | Cumple | R1, R3, R5 |
| V2 | (a) `test -f docs/conventions.md && test ! -e frontend && test "$#" -eq 0 && ! read x`; (b) `read x` | (a) `[OK]`, 0; (b) `[FAIL] … (código 1): read x`, sin colgarse, 1 | Cumple (a) y (b); 251 ms en (b) | R2 |
| V3 | 30 líneas, 2 vacías, `exit 3` | `[FAIL] … (código 3)` + `linea-10`…`linea-29`, 1 | Cumple: exactamente 20 líneas de cola | R4, R6 |
| V4 | `kill -TERM $$` | `[FAIL]` de tests con `<estado>`, 1 | Cumple en win32: `<estado>` = `código 3840` (previsto en §11); Linux/macOS no probado | R4 |
| V5 | `F.test = exit 1`; resto `true` | FAIL, OK, OK, OK en orden; 1 | Cumple | R7, R8, R11 |
| V6 | `F.audit` con `exit 1` | `[FAIL] la auditoría falló (código 1)` + cola; 1 | Cumple: cola `\| found 2 high, 1 critical` | R6, R9 |
| V7 | `F.audit` imprime severidades menores, `exit 0` | `[OK]` de auditoría sin la salida; 0 | Cumple | R5, R11 |
| V8 | Herramienta inexistente en `F.test` y `B.audit` | Dos `[FAIL] … (código 127)` con cola `not found`; 1 | Cumple: `sh: line 2: herramienta-inexistente-h10: command not found` | R6, R10 |
| V9 | `PATH` = directorio vacío, `F.test = true` | `[FAIL] no se pudo ejecutar sh para tests`; 1 | Cumple: `spawnSync sh ENOENT` | R13 |
| V10 | `TBD` y `"  tbd  "` | 2 `[WARN]`, sin OK/FAIL, 0 | Cumple | R22, R23 |
| V11 | (a) sin `dev_commands`; (b) sin `backend/`; (c) `F` sin `audit` | 4, 2 (+ `[OK]` frontend) y 1 líneas «no declara»; 1 | Cumple las tres | R17 |
| V12 | `"x"`, `null`, `[]`, clave `web/`, `F` = `"true"`/`null`/`[]`, `F.lint`, `F.test` = `""`/`"   "`/`5`, con `B.test = touch <marca>` | Motivo exacto de §3, `<marca>` ausente, 1 | Cumple los 11 casos | R16, R18 |
| V13 | `T = "x"`, `touch <marca>`; sin `dev_dirs` y `dev_dirs = "x"` | `<marca>` ausente; sin `dev_command` en la salida | Cumple (a) y (b) | R19 |
| V14 | `web/` en `dev_dirs` sin directorio, con y sin entrada | Una sola `[WARN]` de `web/`, `<marca>` ausente, `[FAIL]` solo de documentos; en (b) además 2 «no declara»; 1 | Cumple (a) y (b) | R24, R25 |
| V15 | `dev_dirs = ["web/"]` con sus docs y comandos | `[OK]` tests y `[WARN]` auditoría de `web/`, nada de frontend/backend; 0 | Cumple | R21 |
| V16 | `git grep -nwiE "npm\|npx\|…\|bundler" -- scripts/init.mjs` | Sin salida | Sin salida (rc 1) | R20 |
| V17 | `--summary` con `F.test` en verde | stdout `[harness] init OK`; 0 | Cumple; stderr vacío | R42 |
| V18 | `--summary` con `F.test = exit 1` | Primera línea `init FALLÓ`, contiene el `[FAIL]`; 1 | Cumple | R41 |
| V19 | `--tests` con `touch <marca>; exit 1` | `<marca>` ausente, sin salida, 0 | Cumple | R43, R44 |
| V20 | Lectura de `harness.json` | `dev_commands` de §3; `_comment` completo; sin la clave de tiempo máximo | Cumple; sin «pendientes de implementar» | R14, R15, R56, R57 |
| V21 | Inspección de `harness.yml` | Mismos 4 pasos, comentario de R29 | Cumple: checkout, setup-node, `node scripts/init.mjs`, gate | R27, R28, R29 |
| V22 | Inspección de los documentos y comentarios | Textos de §4 y §6 | Cumple: `verification.md` (contrato y ejemplo npm, forma y ejemplo de `dev_commands`, `sh -c`/cwd/sin stdin/checkout limpio, tabla de 12 casos, CI/`--summary`/`--tests`, punto 1, tiempo máximo y limitación, aviso de 600 s del `Stop`, gestor y `infrastructure.md`); `structure.md` `## Tests`; ambos `conventions.md`; fila «Verificación» de `architecture.md`; comentario de `./init.sh` en `README.md`; cabecera y sección 5 de `init.mjs` sin «pendiente» | R12, R30, R31, R32, R33, R34, R35, R36, R37, R38, R39, R58, R59, R60 |
| V23 | `git grep --untracked -niE "pendiente" -- . ':!specs' ':!progress'` | Solo la `description` del `PostToolUse` sobre la ejecución desde `init` | Cumple: el resto son `Decisión pendiente` (ubicación de tests, gestor, comando), features pendientes, «pendiente de acción humana» e «independiente» | R40 |
| V24 | `git ls-files --cached --others --exclude-standard '*.test.*' '*_test.*' '**/test_*'`; `git diff --name-only origin/main...HEAD`; `git status --porcelain` | Sin archivos de test | Cumple | R45 |
| V25 | Inspección de `design.md` §12 y §14 | Cada caso de decisión con su V, solo builtins y raíz temporal | Cumple: los 12 casos tienen V ejecutada arriba | R46 |
| V26 | `git status`/`diff`; comparación de claves con `origin/main:harness.json` | `guard.mjs`, `harness_common.mjs`, `settings.json` sin cambios; 3 claves iguales | Cumple | R50 |
| V27 | `command` del `PreToolUse` con `sh -c`, payload de `leader` para `Edit`, `Write`, `Bash`, `PowerShell` | `scripts/init.mjs` → 2; `history.md` → 0 | Cumple: 4 × 2 y 4 × 0 | R50 |
| V28 | `./init.sh` | 0, «Entorno listo», 4 `[WARN]` | Cumple (ver abajo) | R26, R47 |
| V29 | Este informe | Una fila por V, todos los `R<n>` | Esta tabla | R48 |
| V32 | `T = 2`, bucle infinito en `F.test`, `F.audit = true` | `[FAIL]` tiempo máximo + `antes-h10`, `[OK]` auditoría, 1, < 30 s | Cumple: 2285 ms | R6, R7, R51, R52 |
| V33 | `T = 2`, nieto que hereda la salida; `B.test = true` | `[FAIL]` tiempo máximo + `listo-h10`, `[OK]` backend, 1, < 30 s | Cumple en **win32**: 2374 ms; `<parada>` creado al terminar; sin procesos `sh`/`bash` residuales de V32/V33 | R52, R53 |
| V34 | `T` = `"60"`, `0`, `-1`, `1.5`, `86401`, `null`, `true`; luego `1` y `86400` | Inválidos: `[FAIL]`, `<marca>` ausente, 1; válidos: sin la línea, 0 | Cumple los 9 casos | R54, R55 |
| V35 | Inspección de `init.mjs` | 600 por defecto, `timeout` en ms, `SIGKILL`, `ETIMEDOUT` antes que `status` | Cumple | R51, R53 |
| V36 | Inspección de los dos `infrastructure.md` | Contenido de §6.1 | Cumple | R61, R62 |
| V37 | Raíz temporal sin los `infrastructure.md` | 0; ninguna línea los menciona | Cumple | R63 |
| V38 | `structure.md`, `AGENTS.md`, `README.md`; `git ls-files --cached --others --exclude-standard frontend backend` | En los tres sitios, sin fila en la tabla; 10 archivos | Cumple: 10 archivos. Los 2 nuevos aún no están versionados: `git ls-files` sin `--others` los listará tras el commit | R64, R65 |

V30 (R49) es del reviewer. V31 (opcional, con red) no se ejecutó: las
advertencias sobre `yarn audit` y `dotnet` quedan como información a verificar.

Cobertura: R1-R48 y R50-R65 aparecen en la tabla; R49 lo cubre V30 (reviewer).

## Salida de `./init.sh`

Código 0. Líneas relevantes:

```
[WARN]  frontend/: comando de tests por definir (tbd): no se ejecuta
[WARN]  frontend/: comando de auditoría por definir (tbd): no se ejecuta
[WARN]  backend/: comando de tests por definir (tbd): no se ejecuta
[WARN]  backend/: comando de auditoría por definir (tbd): no se ejecuta
[OK]    Entorno listo. Puedes empezar a trabajar.
```

## Observaciones (no bloquean; no se desvió del spec)

1. **`--summary` y la cola de la salida.** El resumen sigue mostrando las últimas
   20 líneas de lo capturado (`design.md` §4). Si un comando falla con una salida
   larga, su línea `[FAIL]` puede quedar fuera del resumen del hook `Stop`; para
   verla se ejecuta `./init.sh`.
2. **No probado en Linux/macOS ni en la CI** (V4 y V33 solo en win32).
3. **Falso positivo del guard.** Un comando Bash con un heredoc de JavaScript fue
   bloqueado porque leyó un fragmento del código (`b)`) como destino de escritura.
   No se ejecutó nada; el cambio se hizo con `Edit` sobre `scripts/init.mjs`, ruta
   permitida.

## Acciones humanas

Ninguna.

## Plan de commits para el leader (`design.md` §8)

Rama `10_ampliar-init-sh-con-tests-de-front-y-back-y-auditoria-de-vulnerabilidades`.
El commit del spec aprobado ya existe (`d41ead3`). Falta un commit de la
implementación con `Closes #10`, que incluya los dos `infrastructure.md` nuevos.
Push y PR solo con confirmación del humano.

## Cierre (2026-12-07, tras el `APPROVED` del reviewer)

- T15 marcada en `tasks.md`; `status` `done` en `feature.json`.
- `history.md`: la «Sesión actual» (con las decisiones del humano) pasa a la
  Bitácora y queda la plantilla.
- `progress/human_actions/10-…/` no existe: nada que borrar.
- `./init.sh`: código 0, «Entorno listo», con las 4 `[WARN]` de `tbd`.
- Un falso positivo del guard sobre un heredoc dirigido a `history.md`; no se
  ejecutó nada y el cambio se hizo con `Edit` sobre la ruta literal.
- Sin commits.
