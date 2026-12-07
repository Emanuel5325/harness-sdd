# Review — feature 10-ampliar-init-sh-con-tests-de-front-y-back-y-auditoria-de-vulnerabilidades

**Veredicto:** APPROVED

Revisión del 2026-12-07 sobre el árbol sin commitear encima de `d41ead3` (spec
aprobado), en la rama
`10_ampliar-init-sh-con-tests-de-front-y-back-y-auditoria-de-vulnerabilidades`
(`origin/main` = merge-base = `b8c09ae`). Ámbito **harness** (decisión del humano
en `history.md`): según `docs/verification.md` («Dos ámbitos» y «Verificación del
harness»), la evidencia de cada `R<n>` es una comprobación reproducible de
`design.md` §14, no un test. El criterio de aceptación «Hay tests de la lógica de
verificación» está sustituido por decisión del humano (`requirements.md`, C7; R45).

## Cómo se verificó (independiente del implementer)

No reutilicé los scripts del implementer (ya borrados). Escribí los míos en
`C:\Users\rogar\AppData\Local\Temp\claude\s\362642496683\scratchpad\rv10\`, fuera
del repo y sin versionar; se borraron al terminar:

| Script | Qué hace |
|--------|----------|
| `run.mjs REPO SCR [V,...]` | Copia el árbol de trabajo sin `.git` (`fs.cpSync`, filtro por nombre exacto `.git`) a `SCR/root`; antes de cada V restaura el `harness.json` del repo, borra `<marca>` y `web/`; reescribe `harness.json` según la columna «Config» de §14; ejecuta `node scripts/init.mjs` (con `--summary`/`--tests` donde toca) con `cwd` en la copia y registra código, duración, líneas de la sección 5 y si existe `<marca>`. V0-V15, V17-V19, V32-V34, V37 y casos extra |
| `keys.mjs REPO harness.json` | V20 y V26: `dev_commands`, `_comment`, existencia de `dev_command_timeout_seconds` y comparación de claves con `git show origin/main:harness.json` |
| `hook.mjs ROOT .claude/settings.json scripts/init.mjs specs/10-…/history.md` | V27: `command` real del `PreToolUse` con `sh -c`, `CLAUDE_PROJECT_DIR` = copia temporal y payload por stdin, agente `leader`, para `Edit`, `Write`, `Bash` y `PowerShell` |

V16, V21-V26, V35, V36 y V38 con `git`, `grep` e inspección directa. Entorno:
Windows 11, Node v26.14.0, `sh` de Git, git 2.51.1. No hay distribución de WSL
instalada: V4 y V33 solo se pudieron repetir en win32. Tras las comprobaciones,
`git status --porcelain --untracked-files=all` es idéntico al del inicio (12
modificados y 3 sin trackear) y no existe `progress/bypass/`.

## Comprobaciones (repetición independiente de V0-V28 y V32-V38, R49)

| V | Comando o inspección | Esperado | Obtenido | R |
|---|----------------------|----------|----------|---|
| V0 | Copia sin cambios | 0; exactamente 4 `[WARN]` de `tbd` | [x] Código 0; las 4 líneas `[WARN]  frontend/: comando de tests por definir (tbd): no se ejecuta`, ídem auditoría y `backend/`; ningún `[OK]`/`[FAIL]` de comandos | R22, R23, R26 |
| V1 | `F.test = printf 'RUIDO-%s\n' H10` | `[OK]` de tests; sin `RUIDO-H10`; 0 | [x] `[OK]    frontend/: tests en verde (printf 'RUIDO-%s\n' H10)`; `RUIDO-H10` ausente de stdout; código 0 | R1, R3, R5 |
| V2 | (a) `test -f docs/conventions.md && test ! -e frontend && test "$#" -eq 0 && ! read x`; (b) `read x` | (a) `[OK]`, 0; (b) `[FAIL] (código 1): read x` sin colgarse, 1 | [x] (a) `[OK]`, código 0 (cwd `frontend/`, sin argumentos, stdin en EOF); (b) `[FAIL]  frontend/: los tests fallaron (código 1): read x`, código 1, 283 ms | R2 |
| V3 | 30 líneas, 2 vacías, `exit 3` | `[FAIL] (código 3)` + 20 líneas `linea-10`…`linea-29` | [x] Exactamente 20 líneas `        \| linea-10` … `        \| linea-29` (sin las vacías del final); código 1 | R4, R6 |
| V4 | `kill -TERM $$` | `[FAIL]` de tests con `<estado>`; 1 | [x] win32: `[FAIL]  frontend/: los tests fallaron (código 3840): kill -TERM $$` (previsto en `design.md` §11); código 1. Linux/macOS no repetido | R4 |
| V5 | `F.test = exit 1`, resto `true` | FAIL, OK, OK, OK en ese orden; 1 | [x] `[FAIL]` tests `frontend/`, `[OK]` auditoría `frontend/`, `[OK]` tests `backend/`, `[OK]` auditoría `backend/`; código 1 | R7, R8, R11 |
| V6 | `F.audit = echo 'found 2 high, 1 critical'; exit 1` | `[FAIL] la auditoría falló (código 1)…` + cola; 1 | [x] Línea exacta de R9 seguida de `        \| found 2 high, 1 critical`; código 1 | R6, R9 |
| V7 | `F.audit = printf 'found %s moderate, 1 low\n' 3; exit 0` | `[OK]` de auditoría sin la salida; 0 | [x] `[OK]    frontend/: auditoría sin vulnerabilidades altas ni críticas (…)`; `found 3 moderate` ausente; código 0 | R5, R11 |
| V8 | `F.test = herramienta-inexistente-h10 --run`, `B.audit = herramienta-inexistente-h10` | Dos `[FAIL] (código 127)` con cola; 1 | [x] `[FAIL]  frontend/: herramienta no disponible para tests (código 127): …` y `[FAIL]  backend/: herramienta no disponible para auditoría (código 127): …`, cada una con `        \| sh: line 2: herramienta-inexistente-h10: command not found`; código 1 | R6, R10 |
| V9 | `F.test = true`; Node absoluto con `PATH` = directorio vacío (con `SystemRoot`) | `[FAIL] no se pudo ejecutar sh para tests: <error>`; 1 | [x] `[FAIL]  frontend/: no se pudo ejecutar sh para tests: spawnSync sh ENOENT`, sin cola; código 1 | R13 |
| V10 | `F.test = TBD`, `F.audit = "  tbd  "` | 2 `[WARN]` de `frontend/`; 0 | [x] Las 2 `[WARN]` de `frontend/`; ninguna `[OK]`/`[FAIL]` de comandos; código 0 | R22, R23 |
| V11 | (a) sin `dev_commands`; (b) solo `frontend/` con `test: true`; (c) `F` sin `audit` | (a) 4, (b) 2 + `[OK]` de `frontend/`, (c) 1 línea «no declara»; 1 | [x] (a) 4 líneas `[FAIL]  harness.json: dev_commands no declara '<t>' para '<d>' (declara un comando o "tbd")`; (b) `[OK]    frontend/: tests en verde (true)` y las 2 de `backend/`; (c) 1 para `audit` de `frontend/`; código 1 en los tres. Extra: `frontend/` = `{}` da 2 líneas | R17 |
| V12 | `B.test = touch <marca>` y por turnos `"x"`, `null`, `[]`, clave `web/`, `F` = `"true"`/`null`/`[]`, `F.lint`, `F.test` = `""`/`"   "`/`5`; extra: tres problemas a la vez | Motivo exacto de §3; `<marca>` ausente; 1 | [x] Los 11 casos con el motivo exacto (`no es un objeto`, `'web/' no es una entrada de dev_dirs`, `'frontend/' no es un objeto`, `'frontend/' tiene la clave no permitida 'lint'`, `'frontend/'.test no es una cadena no vacía`); `<marca>` ausente; código 1. Extra: 3 líneas, en el orden de las claves | R16, R18 |
| V13 | `F.test = touch <marca>`, `T = "x"`; (a) sin `dev_dirs`; (b) `dev_dirs = "x"`; extra: `harness.json` no JSON | `<marca>` ausente; ninguna línea con `dev_command` | [x] (a) código 0, `[WARN]` de `dev_dirs`; (b) código 1, `[FAIL]` de `dev_dirs`; extra: código 1; en los tres `<marca>` ausente y 0 líneas con `dev_command` | R19 |
| V14 | `dev_dirs` + `web/` (y en `protected_paths`); (a) `web/` con `touch <marca>`; (b) sin entrada `web/` | Una sola `[WARN]` de `web/`; `<marca>` ausente; `[FAIL]` solo de documentos; (b) + 2 «no declara» | [x] (a) única línea de `web/`: `[WARN]  web/: el proyecto no existe todavía: no se ejecutan sus tests ni su auditoría`; `[FAIL]` solo los 4 `Falta documento obligatorio: web/docs/…` (y el resumen); `<marca>` ausente. (b) además los 2 «no declara» de `web/`. Código 1 | R24, R25 |
| V15 | `web/docs/` copiado; `dev_dirs = ["web/"]`; `web/`: `test: true`, `audit: tbd` | `[OK]` y `[WARN]` de `web/`; nada de `frontend/`/`backend/`; 0 | [x] `[OK]    web/: tests en verde (true)` y `[WARN]  web/: comando de auditoría por definir (tbd): no se ejecuta`; 0 líneas de comandos de `frontend/` o `backend/`; código 0 | R21 |
| V16 | `git grep -nwiE "npm\|npx\|yarn\|pnpm\|pip\|pytest\|poetry\|cargo\|mvn\|gradle\|dotnet\|composer\|bundler" -- scripts/init.mjs` | Sin salida | [x] Sin salida (rc 1) | R20 |
| V17 | `F.test` en verde con `--summary` | stdout exactamente `[harness] init OK`; 0 | [x] stdout `"[harness] init OK\n"`, stderr vacío, código 0 | R42 |
| V18 | `F.test = exit 1` con `--summary` | Primera línea `init FALLÓ`; contiene el `[FAIL]`; 1 | [x] Primera línea `[harness] init FALLÓ — revisa los errores antes de cerrar`; contiene `[FAIL]  frontend/: los tests fallaron (código 1): exit 1`; código 1 | R41 |
| V19 | `F.test = touch <marca>; exit 1` con `--tests` | `<marca>` ausente; sin salida; 0 | [x] `<marca>` ausente; stdout y stderr vacíos; código 0 | R43, R44 |
| V20 | `keys.mjs` sobre `harness.json` | `dev_commands` de §3; `_comment` con R15 y R56, sin «pendientes»; sin la clave de tiempo | [x] `dev_commands` = `frontend/` y `backend/` con `test`/`audit` `tbd`; `_comment` describe forma, `tbd`, contrato de auditoría con remisión a `docs/verification.md` y `dev_command_timeout_seconds` (opcional, segundos, 600, 1-86400); sin «pendiente»; `dev_command_timeout_seconds` no existe; claves cambiadas: solo `_comment` y `dev_commands` | R14, R15, R56, R57 |
| V21 | Inspección de `.github/workflows/harness.yml` | 4 pasos; comentario de R29; nada más | [x] checkout, `setup-node` 20, `node scripts/init.mjs` sin argumentos (`:22-23`), `harness_gate.mjs`; comentario `:18-21` con lo de R29; ningún paso de los proyectos | R27, R28, R29 |
| V22 | Inspección de documentos y comentarios | Textos de §4 y §6 | [x] `docs/verification.md`: `:22-23` mención en «Directorios»; `:52-64` forma, claves = entradas de `dev_dirs`, `tbd`, ejemplo (R30); `:66-71` `sh -c`, cwd, sin stdin, checkout limpio, `.gitignore` (R32); `:73-81` contrato + `npm audit --audit-level=high` (R12) y gestor, kick off, `infrastructure.md`, solo código de salida (R60); `:83-89` tiempo máximo y limitación (R58); `:96-109` tabla de los 12 casos (R31); `:111-113` (R33); `:115-118` hook `Stop` 600 s (R59); `:125-128` punto 1 (R34). `docs/structure.md:51-52` (R35). `frontend/docs/conventions.md:23-25` y `backend/docs/conventions.md:23-25` (R36). `docs/architecture.md:18` (R37). `README.md:33-34` (R38). `scripts/init.mjs:8`, `:11-14` y `:408-420` sin «pendiente» (R39) | R12, R30-R39, R58, R59, R60 |
| V23 | `git grep --untracked -niE "pendiente" -- . ':!specs' ':!progress'` + barrido de «se ejecutarán», «no implementad», «cuando se implemente» | Solo la `description` del `PostToolUse` sobre la ejecución desde `init` | [x] Solo `.claude/settings.json:24` (excepción de R40). El resto: `Decisión pendiente` (ubicación de tests, gestor, comando), «pendiente de acción humana», «feature pendiente», «independiente». Segundo barrido sin coincidencias | R40 |
| V24 | `git ls-files --cached --others --exclude-standard '*.test.*' '*_test.*' '**/test_*'`; `git diff --name-only origin/main...HEAD`; `git status --porcelain` | Ningún archivo de test | [x] Sin salida; la rama solo añade `specs/10-…/` y el árbol de trabajo solo los archivos de §8 | R45 |
| V25 | Inspección de `design.md` §12 y §14 | Cada caso de decisión con su V; solo builtins de `sh` y raíz temporal | [x] Los 12 casos de §12 tienen V (V1, V3-V5, V6, V7, V0/V10, V14, V11, V12, V8, V9, V32/V33, V34), todas repetidas arriba con `echo`, `printf`, `test`, `read`, `exit`, `kill`, `true`, `:`, `while` y `touch` | R46 |
| V26 | `git diff --stat origin/main -- .claude/hooks/guard.mjs scripts/harness_common.mjs .claude/settings.json`; `keys.mjs` | Sin cambios; 3 claves iguales | [x] Sin diferencias; `protected_paths`, `agent_write_paths` y `dev_dirs` iguales a `origin/main` | R50 |
| V27 | `hook.mjs`: `leader` sobre `scripts/init.mjs` y sobre `specs/10-…/history.md` | 2 y 0 en las 4 herramientas | [x] `Edit`, `Write`, `Bash` (`touch`), `PowerShell` (`Set-Content`): 2 con `[harness] Bloqueado: … ruta protegida (harness.json)`; los 4 sobre `history.md`: 0. Además, el hook real bloqueó en esta sesión 2 comandos míos que citaban `harness.json` (el guard carga el `harness.json` nuevo) | R50 |
| V28 | `./init.sh` en el repo | 0, `Entorno listo`, las 4 `[WARN]` | [x] Código 0; `[OK]    Entorno listo. Puedes empezar a trabajar.`; las 4 `[WARN]` de V0; 9 features válidas, `core.hooksPath=githooks` | R26, R47 |
| V29 | `process_implementer.md` | Una fila por V con comando, esperado y obtenido | [x] Filas V0-V29 y V32-V38 con R; R1-R48 y R50-R65 cubiertos; R49 remitido a V30 | R48 |
| V30 | Este informe | V0-V28 y V32-V38 repetidas, todos los `R<n>` | [x] Esta tabla (cobertura abajo) | R49 |
| V32 | `T = 2`, `F.test = echo antes-h10; while :; do :; done`, `F.audit = true` | `[FAIL]` tiempo máximo + `antes-h10`; `[OK]` auditoría; 1; menos de 30 s | [x] `[FAIL]  frontend/: tiempo máximo agotado para tests (2 s): echo antes-h10; while :; do :; done` + `        \| antes-h10`; después `[OK]` de auditoría (`true`); código 1; 2262 ms | R6, R7, R51, R52 |
| V33 | `T = 2`, nieto `(while [ ! -f '<parada>' ]; do :; done) & echo listo-h10`, `B.test = true`; luego se crea `<parada>` | `init` termina en menos de 30 s; `[FAIL]` + `listo-h10`; `[OK]` de `backend/`; 1 | [x] win32: 2274 ms; `[FAIL]  frontend/: tiempo máximo agotado para tests (2 s): …` + `        \| listo-h10`; `[OK]    backend/: tests en verde (true)`; código 1; `<parada>` creado después; ningún `sh.exe` residual | R52, R53 |
| V34 | `B.test = touch <marca>`; `T` = `"60"`, `0`, `-1`, `1.5`, `86401`, `null`, `true`; luego `1` y `86400` | Inválidos: `[FAIL]`, `<marca>` ausente, 1. Válidos: sin la línea, 0 | [x] Los 7 inválidos: `[FAIL]  harness.json: dev_command_timeout_seconds inválido: debe ser un entero entre 1 y 86400`, `<marca>` ausente, código 1. `1` y `86400`: 0 líneas con la clave, código 0 | R54, R55 |
| V35 | Inspección de `scripts/init.mjs` | 600 por defecto; `timeout` en ms; `SIGKILL`; `ETIMEDOUT` antes que `status` | [x] `:109` `DEFAULT_DEV_COMMAND_TIMEOUT_S = 600`, usado en `:142` si falta la clave; `:330` `timeout: timeoutS * 1000`; `:331` `killSignal: "SIGKILL"`; `:336` `timedOut` por `ETIMEDOUT`, que `reportDevCommand` evalúa primero (`:356`) | R51, R53 |
| V36 | Inspección de los dos `infrastructure.md` | Contenido de §6.1 | [x] Ambos idénticos salvo el nombre del proyecto (comparados con `sed` + `diff`): título `# Infraestructura — <nombre>`, cita de ámbito, `## Gestor de paquetes` y `## Auditoría de dependencias` con `Decisión pendiente` (kick off) y `TBD`; remiten a `dev_commands` y al contrato de `docs/verification.md`; advertencia con `yarn audit` y `dotnet list package --vulnerable` como información a verificar, y la salida de la opción del gestor o el script propio | R61, R62 |
| V37 | Copia sin los dos `infrastructure.md` | 0; ninguna línea los menciona | [x] Código 0; `infrastructure.md` ausente de stdout | R63 |
| V38 | Inspección de `docs/structure.md`, `AGENTS.md`, `README.md`; `git ls-files --cached --others --exclude-standard frontend backend` | En los tres sitios, sin fila en la tabla; 10 archivos | [x] `docs/structure.md:26` (árbol, «no obligatorio») y `:75-77` (nota, sin fila en `:60-72`); `AGENTS.md:38`; `README.md:99` y `:101`; 10 archivos (8 obligatorios y 2 `infrastructure.md`, estos sin trackear todavía) | R64, R65 |

Extras (no exigidos): salida con CRLF y línea solo de espacios al final
(`printf 'a\r\nb\r\n  \r\n'; exit 2`) da cola `a`, `b`; `"  exit 0  "` se muestra
recortado (`tests en verde (exit 0)`); `exit 127` en `audit` da la línea de R10;
stderr (`echo err` a stderr; `exit 4`) aparece en la cola.

## Trazabilidad requirements ↔ comprobaciones

- R1: [x] V1 · R2: [x] V2 · R3: [x] V1 · R4: [x] V3, V4 · R5: [x] V1, V7
- R6: [x] V3, V6, V8, V32 · R7: [x] V5, V32 · R8: [x] V5 · R9: [x] V6
- R10: [x] V8 · R11: [x] V5, V7 · R12: [x] V22 · R13: [x] V9
- R14: [x] V20 · R15: [x] V20 · R16: [x] V12 · R17: [x] V11 · R18: [x] V12
- R19: [x] V13 · R20: [x] V16 · R21: [x] V15 · R22: [x] V0, V10
- R23: [x] V0, V10 · R24: [x] V14 · R25: [x] V14 · R26: [x] V0, V28
- R27: [x] V21 · R28: [x] V21 · R29: [x] V21
- R30-R34: [x] V22 · R35-R39: [x] V22 · R40: [x] V23
- R41: [x] V18 · R42: [x] V17 · R43: [x] V19 · R44: [x] V19
- R45: [x] V24 · R46: [x] V25 · R47: [x] V28 · R48: [x] V29 · R49: [x] V30 (este informe)
- R50: [x] V26, V27 · R51: [x] V32, V35 · R52: [x] V32, V33 · R53: [x] V33, V35
- R54: [x] V34 · R55: [x] V34 · R56: [x] V20 · R57: [x] V20
- R58: [x] V22 · R59: [x] V22 · R60: [x] V22 · R61: [x] V36 · R62: [x] V36
- R63: [x] V37 · R64: [x] V38 · R65: [x] V38

## Tasks completas

- T1-T14: [x]
- T15: [ ] justificado: es la task del reviewer (este informe); `tasks.md:25`
  dice que la marca el implementer al cerrar, tras el `APPROVED`, y
  `process_implementer.md:7` lo registra («T15 es del reviewer y queda sin
  marcar»).

## Revisión por archivo

- `scripts/init.mjs`: respeta `docs/architecture.md` (lógica en `init.mjs`, D1;
  sin tocar `harness_common.mjs`) y `docs/conventions.md` (solo `node:*`; sin
  dependencias). Firmas y mensajes de `design.md` §4; las 4 auxiliares
  (`isPlainObject`, `isDirectory`, `emitOutputTail`, `reportDevCommand`) están
  declaradas en `process_implementer.md:25-27` y no añaden comportamiento. Sin
  `print()` ni TODOs. Comprobaciones: V1-V19, V32-V35, V37.
- `harness.json`: solo `_comment` y `dev_commands` (V20, V26).
- `.github/workflows/harness.yml`: V21.
- `docs/verification.md`, `docs/structure.md`, `docs/architecture.md`,
  `README.md`, `AGENTS.md`: V22, V23, V38.
- `frontend/docs/conventions.md`, `backend/docs/conventions.md`,
  `frontend/docs/infrastructure.md`, `backend/docs/infrastructure.md`: bajo
  `dev_dirs`, documentales; siguen el estilo de los documentos TBD del proyecto
  (`<d>docs/conventions.md` > «Tests»: `Decisión pendiente` en negrita y `TBD`).
  `<d>docs/architecture.md` y `<d>docs/configuration.md` son TBD y no imponen
  nada más. V22, V36.
- `specs/10-…/tasks.md`, `history.md`, `process_implementer.md`: dentro de la
  carpeta de la feature.

## Checkpoints

- C1: [x] `AGENTS.md`, `init.sh` y los documentos obligatorios de
  `docs/structure.md` presentes (sección 2 y 5 de `init`); las 9 carpetas de
  `specs/` con `feature.json` (validado por `init`) e `history.md`; `./init.sh`
  código 0.
- C2: [x] Una sola feature `in_progress`; el commit del spec (`d41ead3`) está en
  la rama `10_…`; las 8 features `done` tienen su `process_reviewer.md`; «Sesión
  actual» describe la sesión activa; los cambios solo tocan `specs/10-…/` y las
  rutas de `design.md` §8.
- C3: [x] Sin componentes nuevos (la lógica vive en `scripts/init.mjs`,
  componente «Verificación» de `docs/architecture.md:18`); no hay `package.json`
  ni `requirements.txt` en la raíz; sin `print()` ni TODOs.
- C4: [x] `./init.sh` verde; este informe tiene una comprobación reproducible por
  cada `R<n>`; no hay código del sistema en `dev_dirs`.
- C5: [x] Sin trackear solo los 2 `infrastructure.md` y `process_implementer.md`
  (entran en el commit de la feature); la Bitácora tiene la entrada de la última
  sesión cerrada (spec, revisión 2) y la de implementación está en «Sesión actual»
  hasta el cierre (`implementer.md`, paso 8); estado `in_progress` correcto.
- C6: [x] `requirements.md`, `design.md` y `tasks.md` presentes; EARS (DEBE / NO
  DEBE / CUANDO / SI…ENTONCES / MIENTRAS); cada `R<n>` con su comprobación;
  informes en `specs/10-…/process_<agente>.md`.
- C7: [x] `harness.json` con `protected_paths`; `.claude/settings.json` con
  `guard.mjs` en `PreToolUse`, `"agent": "leader"`, `git push` y
  `gh pr create` en `permissions.ask` (sin cambios); `core.hooksPath` =
  `githooks`; no existe `progress/bypass/`; el pre-commit impondrá la feature en
  el commit.

## Observaciones (no bloquean)

1. **R61 y V38 dependen del `git add` del leader.** `frontend/docs/infrastructure.md`
   y `backend/docs/infrastructure.md` están sin trackear: el commit de la
   implementación debe incluirlos (`git ls-files frontend backend` debe listar 10).
2. **Solo probado en win32.** V4 da `código 3840` (previsto en §11) y V33 se
   comprobó con Git `sh` en Windows; en Linux/macOS (la CI) no se pudo repetir
   aquí (sin WSL). Con todo `tbd`, la CI no ejecuta ningún comando hoy.
3. `docs/verification.md:44-45`: dos líneas en blanco seguidas antes de
   «### Tests y auditoría desde `init`» (cosmético).
4. `history.md:27`: línea en blanco entre las notas de la Sesión actual
   (cosmético).
5. Riesgo conocido y documentado (R59): el hook `Stop` (600 s por defecto) puede
   cancelarse con varios comandos reales; la referencia es `./init.sh` o la CI.

## Cambios requeridos

Ninguno.
