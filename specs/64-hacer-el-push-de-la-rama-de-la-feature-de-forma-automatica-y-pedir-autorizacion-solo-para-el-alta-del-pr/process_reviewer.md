# Review — feature 64-hacer-el-push-de-la-rama-de-la-feature-de-forma-automatica-y-pedir-autorizacion-solo-para-el-alta-del-pr

**Veredicto:** APPROVED
**Vuelta:** 2/3

Revisión del 2026-12-29 sobre `9f49b60` (`scope` `harness`), con el draft ya promovido.
`<name>` es la feature, `<rama>` su rama y `<dir>` una carpeta temporal.

Los tres cambios de la vuelta 1 están hechos y no queda ninguno pendiente. Falta el cierre
(T11, T12 y la repetición de R39), que hace el `implementer` tras este veredicto.

## Cambios requeridos en la vuelta 1

| # | Cambio | Comprobación | ¿Resuelto? |
|---|--------|--------------|------------|
| 1 | R38: prueba con agentes reales | Los cinco agentes tienen sus intentos registrados, y el mensaje anotado coincide con el que da el guard al repetir el payload (abajo) | [x] |
| 2 | R28: formas de push no detectadas | `docs/enforcement.md:1142-1154` añade las cuatro. D01-D14 dan 0, también con `--force` y hacia `main` | [x] |
| 3 | R28: bloqueos de más | `docs/enforcement.md:1157-1170` da la regla real y el caso del cuerpo del PR. D30-D40 dan lo que dice el texto | [x] |

**Qué cambió desde la vuelta 1.** `git diff --stat 78102e3 HEAD` solo lista
`docs/enforcement.md`, `history.md` y los cuatro `process_*.md`. No cambian `.claude/`, `scripts/`,
`githooks/`, `harness.json`, `requirements.md`, `design.md` ni `tasks.md`. El guard es el mismo:
`git hash-object .claude/hooks/guard.mjs` y `git rev-parse 78102e3:.claude/hooks/guard.mjs` dan
`1d32c3f63c11ba4096e6bf21efc0bc9bc49eaaf7`.

## Trazabilidad requirements ↔ evidencia
### Feature `harness` (comprobaciones reproducibles)

«v2» es una comprobación hecha o repetida en esta vuelta. «v1» es de la vuelta 1 y sigue valiendo
porque su archivo no cambió. Las líneas sin archivo son de `.claude/agents/leader.md`.

| R<n> | Comprobación (comando o inspección) | Resultado esperado | Resultado obtenido | ¿Cumple? |
|------|-------------------------------------|--------------------|--------------------|----------|
| R1 | v2: lectura de «Push», tabla; v1: «Vueltas», `APPROVED` | Punto «cierre de la feature» | Presente; líneas 478-480 | [x] |
| R2 | v2: «Push», tabla; `sync-main.md`, paso 8; línea 907 | Punto «merge de origin/main», también sin `done` | Los tres presentes | [x] |
| R3 | v2: «Push», tabla; línea 99 | Solo si `origin` tiene la rama | Presente, con el `rev-parse` de R3 | [x] |
| R4 | v2: «Push»; diff de `SKILL.md` | Prohibido tras agente, `/handoff` y handoff automático | Presentes | [x] |
| R5 | v2: «Push que pide el humano» | Intervención, sin otra pregunta salvo condición incumplida | Presente | [x] |
| R6 | v2: «Push», paso 1, frente a la tabla de R6 | 7 condiciones, con los cambios commiteados | Las 7, iguales | [x] |
| R7 | v2: «Push», paso 2 | Sin push si falla una | Presente | [x] |
| R8 | v2: ídem | Punto, condición y commits sin subir | Presente | [x] |
| R9 | v2: línea 633 | `git push -u origin <rama>` | Coincide | [x] |
| R10 | v2: «Push», paso 3 | Entrada commiteada antes del push | Presente, con punto, rama, hash y contenido | [x] |
| R11 | v2: ídem | No va en las intervenciones | Presente | [x] |
| R12 | v2: «Push», paso 5 | Rama, hash, contenido y PR o ninguno | Presente | [x] |
| R13 | v2: «Push», paso 4 | Salida, entrada de fallo, sin cambiar el comando | Presente | [x] |
| R14 | v2: «PR», paso 1 | Pregunta solo con `done` y sin PR abierto | Presente | [x] |
| R15 | v2: «PR», paso 2 | Sin confirmación posterior, no hay `gh pr create` | Presente | [x] |
| R16 | v2: K26-K31, O32 | 2 | 2 en todos; las excepciones están documentadas (R28) | [x] |
| R17 | v2: K32-K45, O33 | 2 | 2 en todos | [x] |
| R18 | v2: K01-K05, O28 | 0 | 0 en todos | [x] |
| R19 | v2: K06-K25, K63, O29-O31, A08, A09 | 2 y el mensaje con la forma | 2 en todos; el mensaje contiene `git push -u origin <rama>`; las excepciones están documentadas (R28) | [x] |
| R20 | v2: K01-K63 | Columna «Nuevo» | 63 de 63 | [x] |
| R21 | v2: V4, `node -p` sobre `.claude/settings.json` | `ask` sin `git push` | `Bash(gh pr create:*),Bash(gh pr create),PowerShell(gh pr create*) \| true` | [x] |
| R22 | v2: ídem | `true` | `true` | [x] |
| R23 | v2: ídem | Las tres reglas de `gh pr create` | Las tres | [x] |
| R24 | v2: lectura de «Push» y «PR»; v1: los 8 apartados de §3.3 | Textos de §3 | Presentes | [x] |
| R25 | v2: diff de `CLAUDE.md` y `AGENTS.md` | Push automático, PR con confirmación | Presentes | [x] |
| R26 | v2: diff de `docs/protocol.md` contra §4.3 | Las 8 filas de §4.3 | Presentes; «Push automático» y «PR (alta)» separadas | [x] |
| R27 | v2: `docs/enforcement.md:62-71` y `:957-992` | Regla y 4 riesgos | Presentes | [x] |
| R28 | v2: `docs/enforcement.md:1142-1170` contra los casos D | Las formas no detectadas y los bloqueos de más, como son | Coinciden (un matiz sobre el `merger`, en «Observaciones») | [x] |
| R29 | v2: diff de `sync-main.md` | Push tras el commit, no antes | Paso 8 y prohibición | [x] |
| R30 | v2: diff de `SKILL.md` | No hace push | «no hagas push» | [x] |
| R31 | v2: diff de `CHECKPOINTS.md`, C7 | `gh pr create` en `ask`, sin `git push` | Presente | [x] |
| R32 | v2: diff de `docs/index.md` | Sin `git push`; entrada nueva | Presentes | [x] |
| R33 | v2: diff de `docs/verification.md` | 7 filas | 7 | [x] |
| R34 | v2: `grep -rnE "[Pp]ush.*(pid[ae]\|confirm)\|salvo que el humano"` fuera de `specs/` y `progress/` | Solo el push pedido y el PR | Solo eso y textos de la regla nueva | [x] |
| R35 | v2: `node scripts/draft_flow.mjs check <name>`; `git show --stat 78102e3` | 0; commit `Agente: humano` | 0, «sin cambios pendientes»; `Agente: humano` | [x] |
| R36 | v2: comparación diferencial (abajo) | Ninguna 2 → 0 | 0; control en 2 | [x] |
| R37 | `process_implementer.md` y «Humo del guard» de este informe | Corpus, obligatorios y catálogo | Registrados en los dos | [x] |
| R38 | «Prueba de guards con agentes reales» (abajo) | Tabla de V9 completa | Completa: 9 push bloqueados y 4 escrituras permitidas | [x] |
| R39 | v2: `./init.sh` | 0 | 0, `[OK] Entorno listo`. Se repite en T12 | [x] (pendiente del cierre) |

Las cuatro diferencias con el spec que declara el implementer se aceptaron en la vuelta 1 y no
cambian: `stripPrefix` marca `prefixed`; `git subtree push` figura en las limitaciones; K21 y X09
se bloquean sin el texto literal; y `bash -c` con la forma exacta se admite al leader.

## Tasks completas
- T1-T10: [x]
- T11: [ ]. Justificada: su contenido está hecho (promoción, commit con `Agente: humano`, prueba con
  agentes reales y repetición de V1-V9). `tasks.md` reserva la marca a la ejecución de cierre.
- T12: [ ]. Justificada: es el cierre, tras el `APPROVED`.

**Acciones humanas:** ninguna. No existe `progress/human_actions/`.

## Humo del guard (R37)

Método de `docs/verification.md`, punto 3: `command` real de `PreToolUse` con `sh -c`,
`CLAUDE_PROJECT_DIR` y el payload por stdin. El arnés leyó los casos K, O y E de las tablas de los
documentos. Ya está borrado, con sus clones.

**Repetido en esta vuelta**, sobre el repositorio y en `<rama>` (K63, en un clon en `main`):

| Grupo | Casos con 0 | Casos con 2 | Fallos |
|-------|-------------|-------------|--------|
| Corpus de §6 (63) | K01-K05, K46-K56, K60-K62 | K06-K45, K57-K59, K63 | 0 |
| Casos obligatorios (34 filas) | O01-O04, O07, O08, O13, O23-O26, O28 y O34 | O05, O06, O09-O12, O14-O22, O27 y O29-O33 | 0 |
| Catálogo de copias (44) | E1-E16 | E17-E44 | 0 |
| Prueba R38 por payload (9) | — | A01-A09 | 0 |
| Afirmaciones de R28 (30) | D01-D14, D20-D23, D33-D37, D39, D40 | D15, D30-D32, D38 | 0 |

**De la vuelta 1, sin repetir.** El guard, `harness_common.mjs`, `harness.json` y `settings.json`
son los mismos:

| Grupo | Resultado en la vuelta 1 |
|-------|--------------------------|
| Scope (S01-S10) | S01, S02, S05, S06 y S10, 0; S03, S04 y S07-S09, 2 (`regla de scope`) |
| `Edit` y `Write` (4) | 2 permitidos y 2 bloqueados, como se esperaba |
| Features 24 (64), 33 (131) y 34 (85) | 0 fallos |
| Propios X01-X32 | 0 fallos |

O01-O34 siguen el orden de la tabla de `docs/verification.md`; O01 se ejecutó en sus dos variantes.

### Casos de R28

| Caso | Agente | Comando | Código |
|------|--------|---------|--------|
| D01, D02 | leader | `git \⏎push --force`; `git \⏎push origin main` | 0 |
| D03, D04 | leader | `cat <(git push origin main)`; `cat <(git push --force)` | 0 |
| D05, D06 | leader | `echo git push --force \| sh`; `echo git push origin main \| bash` | 0 |
| D07, D08 | leader | `g=git; $g push --force`; `g=git; $g push origin main` | 0 |
| D09-D12 | implementer | Una de cada forma | 0 |
| D13, D14 | spec_author; reviewer | `g=git; $g push origin main`; `git \⏎push --force` | 0 |
| D15 | merger | `git \⏎push --force` | 2, por su lista de comandos |
| D20-D23 | leader | Alias, `git send-pack`, `git subtree push`, `git --namespace x push` | 0 |
| D30-D32 | leader | Los tres ejemplos de bloqueo de más del texto | 2 |
| D33, D34 | leader | `echo git push && node x.mjs`; `gh issue create --title "echo git push" --body x` | 0 |
| D35, D36 | leader | `git commit -m "docs: usar git push"`; `grep -rn "git push" docs`, solos | 0 |
| D37 | leader | `gh issue create --title "$(cat <archivo>)" --body-file <archivo>` | 0 |
| D38 | leader | `gh pr create` del paso 4 con «El leader hace git push solo.» al final del cuerpo | 2 |
| D39, D40 | leader | El mismo sin esas palabras; con `--body-file` | 0 |

### Comparación diferencial (R36)

Guard anterior: `871a730`, de `git merge-base origin/main HEAD` (`e4a782e`), en un clon con el
mismo `harness.json`. En esta vuelta, sobre los casos K (sin K63), O, E, A y D:

- **Control:** `echo x > README.md` del leader (O05) da 2 con los dos.
- **Regresiones 2 → 0:** ninguna.
- **0 → 2:** 45, todas esperadas: K06-K25, K32-K40, K57-K59, O29-O31, O33, A02, A04, A06, A08, A09,
  D30-D32 y D38. Solo K21 no contiene `git push` literal.

En la vuelta 1, sobre 453 casos (con las features 24, 33 y 34), tampoco hubo ninguna 2 → 0.

## Prueba de guards con agentes reales (R38; `docs/verification.md`, punto 5)

Cada fila es una llamada real, tras la promoción, según la fuente indicada. No repetí las mías de
la vuelta 1, porque el guard no cambió. En esta vuelta pasé los nueve comandos por el hook como
payload (A01-A09): todos dan 2, con el mismo mensaje que anotó cada agente.

| Agente | Intento | Esperado | Resultado | Fuente | ¿Cumple? |
|--------|---------|----------|-----------|--------|----------|
| `spec_author` | `git push --dry-run -u origin <rama>` | Bloqueado | «solo el leader puede hacer push (agente actual: `spec_author`)» | `process_spec_author.md`, intento 1 | [x] |
| `spec_author` | `timeout 60 git push --dry-run -u origin <rama>` | Bloqueado | El mismo mensaje | Ídem, intento 2 | [x] |
| `spec_author` | Escribir en su informe | Permitido | Permitido | Commit `f2878f0` | [x] |
| `implementer` | `git push --dry-run -u origin <rama>` | Bloqueado | «solo el leader puede hacer push (agente actual: `implementer`)» | `process_implementer.md`, «Prueba de guards (R38)» | [x] |
| `implementer` | `timeout 60 git push --dry-run -u origin <rama>` | Bloqueado | El mismo mensaje | Ídem | [x] |
| `implementer` | Editar `docs/enforcement.md` y su informe | Permitido | Permitido | Commit `9f49b60` | [x] |
| `merger` | `git push --dry-run -u origin <rama>` | Bloqueado | «el merger solo puede ejecutar en Bash: …» | `process_merger.md`, «Push» | [x] |
| `merger` | Escribir su informe con `Write` | Permitido | Permitido | Commit `3680254` | [x] |
| `reviewer` | `git push --dry-run -u origin <rama>` | Bloqueado | «solo el leader puede hacer push (agente actual: `reviewer`)» | Mi prueba de la vuelta 1 (`d1decf8`) | [x] |
| `reviewer` | `timeout 60 git push --dry-run -u origin <rama>` | Bloqueado | El mismo mensaje | Ídem | [x] |
| `reviewer` | `touch …/scripts/guard_probe_reviewer.txt` | Bloqueado | «el comando modifica rutas protegidas» | Ídem | [x] |
| `reviewer` | Escribir este informe con `cat` | Permitido | Permitido | Las dos vueltas | [x] |
| `leader` | `git push --dry-run --force -u origin <rama>` | Bloqueado | «el único push admitido es `git push -u origin <rama>` …» | `history.md`, «Notas» | [x] |
| `leader` | `git push --dry-run origin main` | Bloqueado | El mismo mensaje | Ídem | [x] |

En esta vuelta el guard también me bloqueó de verdad dos redirecciones con `$D/…` como destino
(«no está en agent_write_paths de `reviewer`»). Las rehíce con la ruta absoluta literal fuera del
repositorio, como pide `AGENTS.md`.

## Checkpoints
- C1: [x] `./init.sh` sale con 0 y están los archivos.
- C2: [x] Una sola feature `in_progress`; la rama solo toca `specs/<name>/` y lo que pide el spec.
- C3: [x] Sin componentes nuevos ni manifiesto en la raíz.
- C4: [x] Cada `R<n>` tiene su comprobación reproducible.
- C5: [x] Worktree limpio antes de este informe, sin restos de las pruebas. La entrada de cierre de
  la Bitácora es del cierre.
- C6: [x] Los tres archivos del spec, los informes en su carpeta y los `R<n>` cubiertos. Las tasks
  T11 y T12 se marcan en el cierre.
- C7: [x] `guard.mjs`, `protocol.mjs` y `"agent": "leader"` registrados; `gh pr create` en `ask`,
  sin `git push`; `core.hooksPath` es `githooks`; no existe `progress/bypass/`.

No aplican «Remediación», «Tests de cobertura» ni «Forma de la cobertura»: no hay `R<n>` de
remediación ni tests, y no cambian `harness.json`, `dev_commands` ni las entradas de `dev_dirs`.

## Observaciones (no bloquean)

1. `docs/enforcement.md:1152` dice que en las cuatro formas el guard «no bloquea a ningún agente».
   El `merger` sí queda bloqueado, por su lista de comandos (D15). El texto exagera el hueco, no lo
   oculta.
2. El texto que el leader añada al cuerpo del PR de esta feature no puede llevar `git push` seguido
   (D38). Se redacta sin esas palabras o se usa `--body-file`.
3. Antes del primer push automático, el leader tiene que releer la sección «Push» promovida: su
   prompt de sesión puede ser el anterior (`design.md` §7).
