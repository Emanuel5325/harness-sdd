# Implementación — feature 47-resolver-en-el-guard-las-rutas-absolutas-de-git-bash

**Resultado:** done

Vuelta 1/3. `scope` `harness`: sin tests; cada `R<n>` con su comprobación reproducible.
T1-T8 hechas. El humano promovió el draft de `scripts/harness_common.mjs` (`a655228`) y el
`reviewer` dio `APPROVED`; la feature queda `done` (ver «Cierre (T8)»). Las secciones «Draft de
enforcement» y «Comparación diferencial» describen la ejecución anterior a la promoción.

## Archivos

| Archivo | Creado/modificado | Motivo |
|---------|-------------------|--------|
| `specs/47-resolver-en-el-guard-las-rutas-absolutas-de-git-bash/draft/scripts/harness_common.mjs.draft` | Creado | `gitBashDrivePath`, `relativeInside` y `relativeToRoot` (design §3) |
| `docs/enforcement.md` | Modificado | Subsección «Rutas absolutas de Git Bash» y limitación «Otras formas de una ruta en Git Bash» |
| `docs/verification.md` | Modificado | Definición de `/<unidad>/<raíz>`, seis filas en «texto citado…» y una en «scope de la feature» |
| `specs/47-resolver-en-el-guard-las-rutas-absolutas-de-git-bash/{tasks.md,history.md,process_implementer.md}` | Modificado | Flujo |

## Draft de enforcement

- `node scripts/draft_flow.mjs check 47-resolver-en-el-guard-las-rutas-absolutas-de-git-bash` →
  código 1: `[PEND]  scripts/harness_common.mjs (modificado)`.
- Raíces de verificación (`node scripts/draft_flow.mjs stage <name> <dir>`), en
  `C:\Users\rogar\AppData\Local\Temp\claude\s\780925251888\scratchpad\`:
  - `stage47`, con `git switch -c` a la rama de la feature: `./init.sh`, corpus, casos
    obligatorios, catálogo, protocolo y comparación.
  - `scope47`, con las features `1-app` y `2-harness`: casos de scope.
- Arnés (no versionado), en `...\scratchpad\humo47\`, borrado al terminar junto con las dos
  raíces. Sustituye los marcadores de las tablas
  (`<B>`, `<dir>`, `<rama>`…) por sus valores al ejecutar; solo lanza el hook, no ejecuta los
  comandos.

| Comprobación | Resultado |
|--------------|-----------|
| `./init.sh` en `stage47` | `[OK] Entorno listo` (solo `[WARN]` de `dev_commands` en `tbd`) |
| Corpus de design §5 (V1) | 38/38 con su código de «Nuevo» |
| K01-K25 con `<UNIDAD>:/<raíz>` (salvo K16-K19) | 21/21, mismo código que con `<B>` |
| Casos obligatorios «texto citado…», con las filas nuevas | 41/41 |
| Catálogo de copias E1-E44 | 44/44 |
| Casos obligatorios de scope, con la fila nueva | 11/11 |
| Hook de protocolo (carga; 1 permite, 2 bloquean) | 3/3 |
| Estado de partida: corpus sobre el guard activo del worktree (raíz `G:`) | K01-K25 dan 0; K30-K51 dan 0 |
| `./init.sh` en el worktree | `[OK] Entorno listo`, código 0 |

La prueba de guards con agentes reales (design §6.3) va tras la promoción (la orquesta el
leader).

## Comparación diferencial (design §6.2)

- **Versiones:** `old/` con `.claude/hooks/guard.mjs` y `scripts/harness_common.mjs` de
  `e5029da` (`git merge-base origin/main HEAD`); `new/` con los de `stage47`. Las dos deciden
  sobre `stage47`.
- **Método:** en proceso, con `decide(data, root)` que exporta cada `guard.mjs` (excepción =
  2, como `main()`), no con un `node` por decisión. El `command` real de `PreToolUse` se probó
  en el humo de la sección anterior.
- **Controles de bloqueo con `old/`:** los tres de design §6.2 dan 2.
- **Control de permiso añadido** (`cat README.md` del `leader`): 0 con `old/` y con `new/`.
- **Casos:** 5146 comandos distintos (104 de §5, casos obligatorios, E1-E44 y scope; el resto,
  comillas invertidas de `docs/enforcement.md`, `docs/verification.md` y 30
  `specs/*/design.md`), con 4 agentes y 2 herramientas de shell, más 3 casos de `Write`.

| Total de decisiones | 2 con `old/` | 2 con `new/` | Diferencias | Regresiones (2 → 0) | 0 → 2 sin ruta de Git Bash en la raíz | Excepciones |
|---------------------|--------------|--------------|-------------|---------------------|---------------------------------------|-------------|
| 41171 | 6412 | 6590 | 178 | 0 | 0 | 0 |

Las 178 diferencias son 0 → 2 y todas salen de comandos del corpus de §5 con la ruta de Git
Bash de `stage47` (incluidas `/<U>/../`, `/usr/../`, `///` y la unidad en mayúscula). Ningún
comando citado en la documentación cambia de resultado.

Una primera pasada no fue válida y se descartó: las partes en paralelo reescribían `old/` y
`new/`, una de ellas dio 2 en todas sus decisiones y los controles de bloqueo no lo
detectaban. Se corrigió el arnés (preparar aparte, contar excepciones y control de permiso) y
se repitieron las seis partes. Conviene que el `reviewer` incluya un control de permiso al
repetirla.

## Trazabilidad

| R<n> | Comprobación (comando o inspección) | Resultado esperado | Resultado obtenido |
|------|-------------------------------------|--------------------|--------------------|
| R1 | Humo K01-K25 con `<B>` y con `<UNIDAD>:/<raíz>` en `stage47` | Mismo código y mensaje de regla con las dos formas | 2 con las dos formas; K14 y K15, `regla de scope` en las dos |
| R2 | Humo K01-K05, K10, K11, K20-K23 y filas N01-N03 | 2 | 2 |
| R3 | Humo K12, K13 y fila N04 | 2 | 2 |
| R4 | Humo K14, K15 y fila de scope con `rm <B>/backend/src/a.js` | 2, `regla de scope` | 2, `regla de scope` |
| R5 | Humo K30-K40 y fila N06 | 0 | 0 |
| R6 | Humo K24 y N05 (`Write`), K25 (`PowerShell`), K40 (`Write` permitido); comparación (`PowerShell` y `Write`) | 2, 2, 2, 0 | 2, 2, 2, 0. `Edit`, `MultiEdit` y `NotebookEdit` no se lanzaron: usan la misma llamada a `relativeToRoot` que `Write` (`guard.mjs`, `FILE_TOOLS`) |
| R7 | Lectura de `gitBashDrivePath`; `relativeToRoot` del draft con `/c/<raíz>/README.md`, con la plataforma real y con `process.platform` redefinido como `linux` (simulación, no un Linux real) | `null` si no es `win32`; `README.md` y `null` | Devuelve `null` si `process.platform !== "win32"`; `README.md` y `null` |
| R8 | Lectura de la tabla «texto citado…» de `docs/verification.md` y humo N01-N06 | Seis filas de design §4.2, cada una con su «Esperado» | Presentes; 6/6 |
| R9 | Lectura de la tabla «scope de la feature» y humo en `scope47` | Fila con `rm /<unidad>/<raíz>/backend/src/a.js`, 2 `regla de scope` | Presente; 2 `regla de scope` |
| R10 | Humo del corpus de design §5 | Columna «Nuevo» | 38/38 |
| R11 | Comparación diferencial previa (arriba); la registra el `reviewer` en `process_reviewer.md` | Controles en 2; 0 regresiones | Controles en 2; 41171 decisiones, 178 diferencias (todas 0 → 2), 0 regresiones |
| R12 | Lectura de `docs/enforcement.md`, «Rutas absolutas de Git Bash» (antes de «Regla de scope») | Texto de design §4.1 | Presente |
| R13 | Lectura de `docs/enforcement.md`, «Limitaciones conocidas» | Viñeta de design §4.1 tras la de rutas relativas | Presente |
| R14 | `git status --porcelain` y `draft_flow.mjs check` antes de la promoción | `scripts/harness_common.mjs` sin modificar; 1 pendiente | Sin modificar; `[PEND]  scripts/harness_common.mjs (modificado)` |
| R15 | La registra el `reviewer` tras la promoción | Humo y prueba con agentes reales, todos con su resultado | Cumple (`process_reviewer.md`, «Humo completo» y «Prueba de guards con agentes reales») |
| R16 | `./init.sh` y `draft/` al cerrar (T8) | 0; `draft/` no existe | 0; `draft/` no existe |

## Notas

- El guard activo bloqueó una redirección con ruta relativa tras un `cd` a la carpeta
  temporal (limitación documentada de rutas relativas). Se repitió con la ruta absoluta del
  mismo destino, fuera del repositorio.

## Cierre (T8)

- `node scripts/draft_flow.mjs check 47-resolver-en-el-guard-las-rutas-absolutas-de-git-bash` →
  código 0: `[OK]    draft de 47-…: sin cambios pendientes`.
- Borrado `specs/47-resolver-en-el-guard-las-rutas-absolutas-de-git-bash/draft/`. El primer
  intento, con la ruta en una variable de shell, lo bloqueó el guard (`[harness] Bloqueado:
  $F/draft no está en agent_write_paths`), sin borrar nada. La carpeta está en la lista del
  `implementer` (`specs/*/draft/`): se repitió con la ruta literal.
- `./init.sh` → código 0, `[OK] Entorno listo` (solo `[WARN]` de `dev_commands` en `tbd`).
- `progress/human_actions/47-…/` no existe: ningún script que borrar.
- T8 marcada, `status` → `done` y sesión cerrada en `history.md`, con las tres intervenciones
  del humano copiadas en la Bitácora.
- Sin commits.

## Issues sugeridos

Ninguno.
