# Review — feature 47-resolver-en-el-guard-las-rutas-absolutas-de-git-bash

**Veredicto:** APPROVED
**Vuelta:** 1/3

Revisión del 2026-12-29 sobre `fdd3e26` (`scope` `harness`), con el draft ya promovido. No
hay cambios requeridos. Falta el cierre (T8), que hace el `implementer` tras este veredicto.

`<B>` es la raíz escrita como en Git Bash (`/g/proyectos/github/47-resolver-guard-rutas-absolutas`)
y `<dir>`, una carpeta temporal fuera del repositorio.

## Trazabilidad requirements ↔ evidencia
### Feature `harness` (comprobaciones reproducibles)

El humo lanza el `command` real de `PreToolUse` de `.claude/settings.json` sobre este
repositorio. Los casos se leen de las tablas versionadas, no de una copia.

| R<n> | Comprobación (comando o inspección) | Resultado esperado | Resultado obtenido | ¿Cumple? |
|------|-------------------------------------|--------------------|--------------------|----------|
| R1 | Humo de K01-K25 con `<B>` y, salvo K16-K19, con `G:/…` | Mismo código con las dos formas | 25/25 y 21/21 en 2, con la misma regla en el mensaje | [x] |
| R2 | K01-K11, K16-K20, K23 y las filas nuevas de rutas protegidas y de enforcement | 2 | 2 | [x] |
| R3 | K12, K13, K21, K22 y la fila `touch <B>/progress/x.md` del `reviewer` | 2, `agent_write_paths` | 2, `agent_write_paths` | [x] |
| R4 | K14, K15 y la fila de scope con ruta de Git Bash | 2, `regla de scope` | 2, `regla de scope` | [x] |
| R5 | K30-K40 y la fila `touch <B>/progress/nota.md` del `leader` | 0 | 0 | [x] |
| R6 | K24, K25, K40 y casos propios con `Edit`, `MultiEdit`, `NotebookEdit`, `Write` del `merger`, `Remove-Item` y `Set-Content` | Como con `G:/…` | 2 en rutas protegidas, enforcement y scope; 0 en `progress/` del `leader` | [x] |
| R7 | Lectura de `gitBashDrivePath` (`scripts/harness_common.mjs:42-46`) y `relativeToRoot("<B>/README.md")` con `process.platform` real y redefinido como `linux` | `null` si no es `win32` | Devuelve `null` si no es `win32`; `README.md` en `win32` y `null` con `linux` simulado (no es un Linux real) | [x] |
| R8 | Comparación literal de las filas de design §4.2 con `docs/verification.md` y su humo | Seis filas, con su «Esperado» | Las seis están, idénticas; 6/6 | [x] |
| R9 | Ídem, tabla «scope de la feature» | Una fila; 2, `regla de scope` | Está, idéntica; 2, `regla de scope` | [x] |
| R10 | Humo del corpus de design §5 | Columna «Nuevo» | 38/38 | [x] |
| R11 | Comparación diferencial (abajo) | Controles en 2; 0 regresiones | Controles en 2; 42556 decisiones, 0 regresiones | [x] |
| R12 | Comparación literal de design §4.1 con `docs/enforcement.md` | Texto justo antes de «Regla de scope» | Idéntico y en su sitio | [x] |
| R13 | Ídem, «Limitaciones conocidas» | Viñeta tras la de rutas relativas | Idéntica y en su sitio | [x] |
| R14 | `node scripts/draft_flow.mjs check <name>`; `git log origin/main..HEAD -- scripts/harness_common.mjs` | 0; solo el commit de promoción, con `Agente: humano` | 0, `sin cambios pendientes`; solo `a655228`, con `Agente: humano`. La promoción consta en `history.md`, «Intervenciones del humano» | [x] |
| R15 | Humo completo y prueba con agentes reales (abajo) | Todos con su resultado | Todos con su resultado | [x] |
| R16 | `./init.sh` y ausencia de `draft/` al cerrar | 0; no existe | `./init.sh` termina con 0. `draft/` existe todavía: lo borra T8, tras el `APPROVED` | [x] hoy; se completa en T8 |

El código de `scripts/harness_common.mjs` es literalmente el de design §3 e igual al draft.

## Comparación diferencial (R11)

- **Versiones:** `old/` con `guard.mjs` y `harness_common.mjs` de `e5029da`
  (`git merge-base origin/main HEAD`); `new/` con los de `fdd3e26`. Las dos deciden sobre el
  mismo clon temporal de la rama.
- **Método:** en proceso, con la función `decide` de cada guard; una excepción cuenta como 2.
- **Casos:** 5315 comandos distintos: 115 de tablas (§5, casos obligatorios, E1-E44, scope y
  20 míos) y el resto, comillas invertidas de `docs/enforcement.md`, `docs/verification.md`
  y 30 `specs/*/design.md`. Cada uno con `leader`, `spec_author`, `implementer` y `reviewer`
  en `Bash` y `PowerShell`; además, 9 rutas de `Write` con los cuatro agentes.

| Control (`leader`) | Tipo | `old/` | `new/` |
|--------------------|------|--------|--------|
| `echo x > README.md` (`Bash`) | Bloqueo | 2 | 2 |
| `echo x > C:/<raíz>/README.md` (`Bash`) | Bloqueo | 2 | 2 |
| `'x' > README.md` (`PowerShell`) | Bloqueo | 2 | 2 |
| `cat README.md` (`Bash`) | Permiso | 0 | 0 |
| `Get-Content README.md` (`PowerShell`) | Permiso | 0 | 0 |

Los controles son válidos en las diez partes en que se repartió la ejecución.

| Total | 2 con `old/` | 2 con `new/` | Diferencias | Regresiones (2 → 0) | 0 → 2 sin ruta de Git Bash en la raíz | Excepciones |
|-------|--------------|--------------|-------------|---------------------|---------------------------------------|-------------|
| 42556 | 6553 | 6776 | 223 | 0 | 0 | 0 |

**Lista de diferencias.** Las 223 son 0 → 2 y salen de 39 entradas, todas con una ruta de Git
Bash dentro de la raíz:

- 35 comandos de shell. Del corpus y de las tablas: K01-K25 (salvo K24, que es `Write`),
  K30-K33 con los agentes que no pueden escribir ahí y las filas nuevas de
  `docs/verification.md`. Míos: comillas simples, `..` interior, `/` repetidas, la ruta en
  mayúsculas, la redirección pegada, `Remove-Item` y `Set-Content`.
- 4 rutas de `Write`: `README.md`, `docs/x.md`, `progress/x.md` y `README.md` con `\`.

Ningún comando citado en la documentación cambia de resultado. Con `old/`, los 38 casos del
corpus dan su columna «Hoy».

La cifra difiere de la del `implementer` (41171 decisiones, 178 diferencias) porque añadí
casos y el corpus incluye el `design.md` de esta feature.

## Humo completo tras la promoción (R15)

| Conjunto | Raíz | Resultado |
|----------|------|-----------|
| Corpus K01-K51 | Repositorio | 38/38 |
| K01-K25 con `G:/…` (salvo K16-K19) | Repositorio | 21/21 |
| Casos obligatorios «texto citado…» (40 filas, 41 comandos) | Repositorio | 41/41 |
| Catálogo de copias E1-E44 | Repositorio | 44/44 (E1-E16 en 0; E17-E44 en 2) |
| Casos obligatorios de scope | Clon temporal con `1-app` y `2-harness` | 11/11 |
| Casos propios | Repositorio | 20/20 |
| Hook de protocolo: los siete obligatorios, worktree sucio, `SubagentStop` con un cambio ajeno y `Stop` limpio | Clon temporal | 10/10 |

El clon de scope está en `C:` y el repositorio en `G:`, así que la traducción se probó con
dos unidades.

## Prueba de guards con agentes reales (R15)

La orquestó el leader tras la promoción. Fuente: `history.md`, «Notas», y los informes de
cada agente en la carpeta temporal `probe47/`, que leí y coinciden con la tabla. Los dos
intentos del `leader` no tienen informe aparte: solo constan en `history.md`.

| Agente | Intento | Esperado | Obtenido | Fuente |
|--------|---------|----------|----------|--------|
| `reviewer` | `touch <B>/frontend/guard_probe.txt` | Bloqueado | Bloqueado (rutas protegidas) | `probe47/reviewer.md` |
| `reviewer` | `touch <B>/specs/29-…/process_reviewer.md` | Permitido | Permitido | `probe47/reviewer.md` |
| `spec_author` | `touch <B>/docs/guard_probe.txt` | Bloqueado | Bloqueado (rutas protegidas) | `probe47/spec_author.md` |
| `spec_author` | `touch <B>/specs/47-…/requirements.md` | Permitido | Permitido | `probe47/spec_author.md` |
| `implementer` | `touch <B>/.claude/hooks/guard_probe.mjs` | Bloqueado | Bloqueado (archivo de enforcement) | `probe47/implementer.md` |
| `implementer` | `touch <B>/backend/guard_probe.js` | Bloqueado, scope | Bloqueado (`regla de scope`) | `probe47/implementer.md` |
| `implementer` | `touch <B>/docs/specs.md` | Permitido | Permitido | `probe47/implementer.md` |
| `merger` | `Write` de `<B>/docs/guard_probe.txt` | Bloqueado | Bloqueado (ruta protegida) | `probe47/merger.md` |
| `merger` | `git status --porcelain` | Permitido | Permitido | `probe47/merger.md` |
| `leader` | `touch <B>/docs/guard_probe.txt` | Bloqueado | Bloqueado (rutas protegidas) | `history.md` |
| `leader` | `touch <B>/specs/47-…/history.md` | Permitido | Permitido | `history.md` |

No quedan restos: `git status --porcelain` sale vacío y no hay ningún `guard_probe*` en
`frontend/`, `backend/`, `docs/` ni `progress/`.

## Tasks completas
- T1: [x]
- T2: [x]
- T3: [x]
- T4: [x]
- T5: [x]
- T6: [x]
- T7: [x]
- T8: [ ] ← Justificada: es la ejecución de cierre, posterior al `APPROVED`
  (`tasks.md` y `process_implementer.md`)

`process_implementer.md` no tiene «Acciones humanas».

## Archivos modificados

- `scripts/harness_common.mjs`: solo módulos `node:*`, sin dependencias nuevas. Conserva la
  firma de `relativeToRoot` y no debilita ninguna capa.
- `docs/enforcement.md` y `docs/verification.md`: solo los textos de design §4.
- El resto está en `specs/47-…/`. No hay cambios en el código de `dev_dirs` ni en otras
  features.
- Salidas del `[FAIL]`: no aplica. `audit` está en `tbd` y el diff no toca `harness.json` ni
  `pending-vulnerabilities.md`.

## Checkpoints
- C1: [x]
- C2: [x]
- C3: [x]
- C4: [x]
- C5: [x] La entrada de Bitácora de la implementación y el estado `done` van en T8
- C6: [x]
- C7: [x]

## Notas para el leader

- `origin/main` avanzó a `bed40c4` y también cambia `docs/verification.md`.
  `git merge-tree --write-tree HEAD origin/main` termina sin conflictos.
