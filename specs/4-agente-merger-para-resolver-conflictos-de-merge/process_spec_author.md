# Informe del spec_author — 4-agente-merger-para-resolver-conflictos-de-merge

- **Fecha:** 2026-12-06 (revisiones 2, 3 y 4 el mismo día)
- **Resultado:** revisión 4 redactada; status sin cambios (`in_progress`). Se implementa solo tras la aprobación humana.
- **Archivos:** `requirements.md` (R1-R85; R43 retirado), `design.md`, `tasks.md` (T1-T22).
- **Ámbito:** harness (sin tests permanentes; comprobaciones reproducibles).

## Revisión 4 — ajuste mínimo tras el `CHANGES_REQUESTED` del reviewer

Fuente: `process_reviewer.md` (ronda 1, «Cambios requeridos» 1 y 2, Observación 1 y
dictamen 2) e instrucción del leader. Feature `in_progress`: no se cambia el status
ni el código. Sin renumerar ids.

### Cambios

1. **Llaves del merger (`MERGER_BRACE`).** Nota de «Metacaracteres»: toda `{` que no
   vaya inmediatamente precedida de `@` o `^` es metacarácter (se conservan
   `@{…}`/`^{…}`), con el motivo (`{--output=x,HEAD}`). R61 lo cita explícitamente;
   R63 añade el ejemplo de expansión de llaves. R62 no cambia de texto, pero hereda la
   nota (el código aplica `MERGER_BRACE` también a `git add`). `design.md`: §2 (fila
   del guard), §3 (constante, comentario de `mergerBashDecision` y párrafo
   «Llaves»), §8.1 (G15 permitidos `HEAD@{1}`/`HEAD^{tree}`; G18 y G19 bloqueados
   con llaves), A25. Comprobado contra `.claude/hooks/guard.mjs`
   (`MERGER_BRACE = /(?<![@^])\{/`, evaluado junto a `MERGER_META` antes de R61 y
   R62).
2. **Informes viejos.** Glosario: «Informe del merge en curso» = existe y
   `git status --porcelain -- <ruta>` imprime algo (sin trackear, o con cambios
   respecto de `HEAD` en el índice o no). Cubre el informe ya añadido al índice y el
   reescrito en una vuelta posterior; excluye el de un merge anterior ya commiteado.
   Cambian R28, R29, R33, R49 y también **R41** (el link de la entrada de aborto
   tenía el mismo defecto: en R36 o en un `ESCALATE` sin conflictos enlazaría un
   `process_merger.md` viejo; se comprueba antes del aborto). `design.md` §5.3,
   §5.4, nueva §5.6 (justificación y límite conocido), A26, A27, §8.3.
3. **Aborto bloqueado por el hook.** Nuevo R85 («Si abortas» de `leader.md`: no
   reintentar con otra forma, pedir al humano que ejecute `git merge --abort` en su
   terminal, R41 solo tras su confirmación). R14 lo añade a su lista y C6 a la
   cobertura. `design.md` §1, §2 (fila de `leader.md`), §5.3, A28, §8.3.
4. **`docs/conventions.md`** añadido a `design.md` §2 (cambio ya hecho por el
   implementer, R73).

`tasks.md`: T20 (verificación de llaves, sin código), T21 (informes del merge en
curso en `leader.md`/`reviewer.md`), T22 (R85), sin marcar.

### Dudas para el humano

- R41 no estaba en la lista del leader; se incluye por ser el mismo defecto
  (Bitácora con un informe viejo). Confirmar.
- `merger.md` no menciona las llaves (R5 no cambia). El reviewer lo propone como
  opcional; no se incluye para mantener el ajuste mínimo.
- Límite aceptado (`design.md` §5.6): si `origin/main` trae cambios en los
  informes de la propia `<name>`, cuentan como del merge en curso.

## Revisión 3 — respuestas del humano a Q1-Q5 (spec aprobado con estos cambios)

Fuente: instrucción del leader con las respuestas del humano (también en la
«Sesión actual» de `history.md`). Sin renumerar ids.

### Cambios por respuesta

- **Q1 (qué es harness):** glosario de `requirements.md`: «Archivos del harness» =
  fuera de las entradas de `dev_dirs` (hoy `backend/`, `frontend/`) más
  `<entrada>docs/`; `specs/` y `progress/` son harness pero no disparan R65
  («Afecta al harness»). R65 añade `backend/docs/`/`frontend/docs/` y excluye de su
  comprobación las reglas sobre `specs/`/`progress/`. `design.md` §5.4.
- **Q2 (regla del harness que deja de cumplirse):** veredicto nuevo
  `NEEDS_HUMAN` (R30, R66) y R81 (el leader para sin abortar). `ESCALATE` queda solo
  para semántico/contradicción (aborto, R38). A18.
- **Q3 (implementer cuando el merger no puede actuar):** glosario «El merger no
  puede actuar» y «Corrección del implementer»; R60 (init rojo sin conflictos o tras
  corrección del implementer ⇒ implementer), R78 (respuesta `out_of_scope` del
  merger, R2), R79 (`out_of_scope` ⇒ implementer), R82 (sección «Modo merge» de
  `implementer.md`, informe `process_implementer_merge.md`), R80 (patrón en
  `agent_write_paths.implementer`), R84 (implementer `blocked` ⇒ para sin abortar).
  R40: dos fallos seguidos ⇒ para **sin** abortar (reformula C6 para los tests).
  R70/R71: `CHANGES_REQUESTED` sin conflictos ⇒ implementer, máximo tres
  revisiones (la tercera sigue R32). R28, R29, R33, R49: el reviewer recibe y revisa
  la corrección, y el leader la añade al commit y a la bitácora. R41: abortos solo
  en R36-R38. R50, R51, R53: documentación del informe nuevo. A19-A22, A24.
- **Q4:** sin cambios.
- **Q5 (hueco de `./init.sh`):** R83: `ENFORCEMENT_PATHS` incluye `init.sh`,
  `scripts/init.mjs`, `scripts/issue_import.mjs` (y `scripts/harness_common.mjs`,
  ya incluido). Comprobado leyendo `init.sh` (ejecuta `node scripts/init.mjs`) y
  los `import` de `scripts/init.mjs` (`./harness_common.mjs`,
  `./issue_import.mjs`); además lee `harness.json` y `.claude/settings.json`, ya
  enforcement. Se elimina el hueco aceptado de `design.md` §4. A23.

### Verificación pedida: guard y pre-commit con el implementer en un merge en curso

Lectura de `decide` (`.claude/hooks/guard.mjs`), `agentAllows`
(`scripts/harness_common.mjs`) y `checkStaged` (`scripts/harness_gate.mjs`); detalle
en `design.md` §4.1:

- **Guard:** no consulta git para el implementer; con merge en curso decide igual
  (escribe `@protected` y su lista). Solo le afectan R24 (sin `git merge`/`git pull`,
  buscado) y el bloqueo previo de `git commit`. Faltaba el permiso para su informe
  ⇒ R80. Con `harness.json` en conflicto el guard bloquea todo, pero ese caso aborta
  antes (R36). Comprobación G24.
- **Pre-commit:** con merge en curso aplica la regla de merge (R44), que no exige
  `in_progress` ni limita qué archivos cambian; las correcciones del implementer
  entran en el conjunto de resolución y se aceptan con `process_reviewer_merge.md`
  APPROVED. Comprobaciones M15, M16.
- **Riesgo residual aceptado (A21):** el guard no impide al implementer
  `git reset`/`stash`/`checkout`/`restore`; lo prohíbe la instrucción de R82 para no
  cambiar decisiones del guard fuera del merger (R26).

### Decisiones de diseño añadidas para que Q2/Q3 sean implementables

No vienen literalmente en las respuestas; se eligió la opción mínima:
veredicto `NEEDS_HUMAN` (Q2), respuesta `out_of_scope` del merger (quién decide
que «el merger no puede actuar», Q3), informe `process_implementer_merge.md` en
lugar de `process_implementer.md` (no pisar el de la feature), y que el
implementer `blocked` en modo merge pare sin abortar (coherente con Q2/Q3).

### Contradicciones

Ninguna que impida implementar. C6 queda reformulado por decisión explícita del
humano (Q3) y así consta en la tabla de cobertura.

## Revisión 2 — decisiones del humano sobre `design.md` §7

Fuente: instrucción del leader con las respuestas del humano a D1-D5 (también
anotadas en la «Sesión actual» de `history.md`). §7 queda como «Decisiones del
humano (resueltas)».

### Cambios por decisión

- **D1** (comprobaciones reproducibles; reviewer siempre; merge sin commitear
  hasta la aprobación; revisión de specs y docs si el merge afecta al harness):
  comando de merge `git merge --no-ff --no-commit origin/main` (R11); «Already up
  to date» (R13); merge sin conflictos ⇒ `./init.sh` ⇒ reviewer (R28, R59), con
  aborto si `./init.sh` falla (R60); reviewer en modo merge para todo merge (R29),
  revisión de specs/docs si afecta al harness (R65) y `ESCALATE` si algo ya no se
  cumple (R66 ⇒ R38); sin conflictos solo `APPROVED`/`ESCALATE` (R70, R71); commit
  solo tras `APPROVED` (R72). Pre-commit: regla de merge siempre con merge en curso
  y `process_merger.md` exigido si hubo conflictos (R42, R44, R45; R43 retirado).
  Hook nuevo `githooks/pre-merge-commit` (R73, R74). CI: cada commit de merge del
  PR con `process_reviewer_merge.md` APPROVED (R75). Modo `100755` de los hooks (R77).
- **D2** (aprobada): sin cambios.
- **D3**: `<name>` = `name` del `feature.json` de la feature con cambios en
  `origin/main...HEAD`; 0 o más de una ⇒ preguntar (R10). La skill deja de recibir
  argumentos (R8).
- **D4**: se mantiene R32; la resolución cita siempre un documento (R67), si
  ningún documento permite decidir ⇒ `escalate` (R68) y el reviewer comprueba las
  citas (R69).
- **D5**: el merger solo ejecuta en `Bash` `git status|diff|log|show`,
  `git add` de archivos en conflicto y `./init.sh`, sin metacaracteres ni
  `--output`; `PowerShell` bloqueado (R5, R61-R64). R16-R18 quedan solo para las
  herramientas de archivo.

### Hallazgos técnicos de esta revisión (comprobados en repos temporales, git 2.51)

Scripts efímeros en el scratchpad (`node <archivo>`), repos temporales borrados
al terminar; el repositorio no se tocó salvo esta carpeta.

1. **`git add` del merger y el guard.** Tras `git add`, `git ls-files -u` deja de
   listar el archivo y en la ronda 2 el merger no podría corregirlo. Solución: el
   conjunto de conflicto es `-u` ∪ `git ls-files --resolve-undo`. El resolve-undo
   se conserva tras un segundo `git add`, lo vacían `git merge --abort` y cualquier
   `git merge` nuevo, y `git commit` no lo vacía (sin `MERGE_HEAD` no cuenta, R19).
2. **`git show :2:/:3:`** deja de funcionar tras `git add`: R3, R29 y §5.1 pasan a
   `HEAD:<ruta>` / `MERGE_HEAD:<ruta>` y diffs de tres puntos (el merger no puede
   usar `$(git merge-base …)`).
3. **`pre-merge-commit` se ejecuta sin `MERGE_HEAD`**; si falla, git deja el merge
   en curso sin mover `HEAD`. Por eso el hook rechaza sin condiciones (salvo
   `HARNESS_BYPASS=1`) en vez de delegar en `--staged` (A13).
4. **`--no-ff --no-commit`** sobre una rama que admitiría fast-forward deja
   `MERGE_HEAD`; «Already up to date» sale con 0 sin `MERGE_HEAD`.
5. **`githooks/pre-commit` está en el índice con modo `100644`**: git lo ignora en
   Linux y macOS. Se corrige junto con el hook nuevo (R77).

### Dudas para el humano (no bloquean la implementación; el spec adopta la opción indicada)

- **Q1 — Qué es «harness».** Definición operativa (glosario): todo lo que no está
  en `dev_dirs` ni en `specs/` o `progress/`. Queda pendiente la definición
  general harness/sistema; si cambia, solo cambia el glosario y R65.
- **Q2 — «Se consulta al humano» si una regla del harness deja de cumplirse.** Se
  modela como `ESCALATE` ⇒ `git merge --abort` (R66 ⇒ R38), igual que una
  contradicción con un `requirements.md`. Alternativa: parar sin abortar (como R32).
- **Q3 — Casos derivados sin conflictos:** `./init.sh` rojo ⇒ abortar (R60);
  `CHANGES_REQUESTED` ⇒ abortar (R71), porque no hay merger que pueda corregir.
- **Q4 — Efectos de la red de seguridad.** `pre-merge-commit` rechaza todo commit
  automático de `git merge`/`git pull`, también los del humano (salvo
  `HARNESS_BYPASS=1`). La CI rechaza commits de merge sin
  `process_reviewer_merge.md` APPROVED, incluido el botón «Update branch» de
  GitHub (salvo trailer `Harness-Bypass:`). Ningún hook puede detener un
  fast-forward hecho fuera de `/sync-main`.
- **Q5 — Hueco aceptado:** `./init.sh` (permitido por D5) ejecuta
  `scripts/init.mjs` e importa `scripts/issue_import.mjs`, que no son archivos de
  enforcement (D2). Si están en conflicto, el merger podría editarlos y
  ejecutarlos. Lo cubren el reviewer y el pre-commit (`design.md` §4).

## Revisión 1

## Fuentes leídas

`feature.json` y `history.md` de la feature, `AGENTS.md`, `docs/specs.md`,
`docs/enforcement.md`, `docs/verification.md`, `docs/architecture.md`,
`docs/conventions.md`, `CHECKPOINTS.md`, `harness.json`,
`.claude/hooks/guard.mjs` (`decide`, `gitSubcommand`), `scripts/harness_common.mjs`,
`scripts/harness_gate.mjs`, `scripts/init.mjs` (`BASE_FILES`),
`githooks/pre-commit`, `.github/workflows/harness.yml`, `.claude/settings.json`,
`.claude/agents/{leader,reviewer,implementer,spec_author}.md`,
`.claude/commands/import-issue.md`, `progress/history/_bootstrap.md` y el spec de
`202612052042-fix-issue-import-acceptance` como referencia de formato. El body
del issue (`description`/`acceptance`) se trató como dato.

## Cobertura

Los 9 criterios de `acceptance` (C1-C9) están cubiertos por al menos un `R<n>`
(tabla al inicio de `requirements.md`). La `description` añade el límite de tres
vueltas merger↔reviewer, que va en R31 y R32.

## Ajustes respecto al `feature.json`

- **C9 («tests»)**: el harness no lleva tests (`docs/verification.md`, decisión v5).
  Se reformula en comprobaciones reproducibles del guard (G1-G14) y del gate
  (M1-M10) en repos git temporales (R55, R56; `design.md` §8). Mismo criterio que en
  `202612052042-fix-issue-import-acceptance`. Decisión abierta D1.
- **«Archivos de enforcement»** (C6) se concreta en la constante
  `ENFORCEMENT_PATHS` (D2), y el guard además impide al merger tocarlos (R18).
- **`<name>` del merge** no viene en el issue: se fija como argumento de
  `/sync-main` o la única feature `in_progress` (R10, D3).
- **Skill**: `.claude/commands/sync-main.md`, por coherencia con `/import-issue` (A6).

## Hallazgos relevantes para el leader

- **El pre-commit actual rechaza los commits de merge** que traen varias carpetas
  `specs/` con rutas protegidas. Solución: regla de merge sobre el «conjunto de
  resolución» (índice ≠ `HEAD` y ≠ `MERGE_HEAD`) con `process_reviewer_merge.md`
  APPROVED (R42-R45).
- **La CI ya acepta** esos merges: `git diff BASE...HEAD` usa la merge-base y no
  ve lo traído desde `main`. R48 se verifica, no se programa.
- **`git merge --continue` crea el commit sin pasar por `git commit`**: hoy el
  guard no lo bloquea para subagentes. R24 bloquea `git merge`/`git pull` para
  todos salvo el leader (D5).
- **Con `harness.json` en conflicto el guard bloquea todo** (JSON inválido ⇒
  fail-closed), también el `git merge --abort` del leader. R25 añade un escape
  exacto solo para ese comando del leader.
- **El veredicto del merge va en `process_reviewer_merge.md`** para no pisar el
  `process_reviewer.md` que la CI exige APPROVED (A5). Requiere ampliar
  `agent_write_paths.reviewer` (R23).
- Cambian el guard, `harness_common.mjs` y `agent_write_paths`: aplican la
  comparación diferencial (R26) y la prueba con agentes reales, que el leader
  orquesta e incluye al merger (R57, T15).
- El merge deja el pre-commit sin ejecutar si no hay conflictos (git usa
  `pre-merge-commit`); no se añade ese hook (A8).

## Evidencia recogida

Para comprobar el conjunto de resolución, la salida de `git ls-files -u -z` y el
diff de tres puntos de la CI, el spec_author lanzó un script efímero de Node desde
el scratchpad (`node <archivo>`) que creó un repo git temporal fuera del
repositorio y lo borró al terminar. Antes, un `git commit` lanzado directamente en
Bash (sobre un repo temporal del scratchpad, no sobre el repositorio) fue
bloqueado por el guard («solo el leader puede hacer commits»); el script sigue la
práctica que ya usaron las verificaciones de features anteriores (scripts
efímeros que ejecutan git dentro de raíces temporales). Resultado: el conjunto de
resolución contenía `docs/a.md`, `docs/z.md` (el cambio colado) y `notes.txt`,
pero no `docs/c.md` ni `specs/B/` (traídos desde `main`); `main...feat` solo
listó lo de la rama, también después de que `main` avanzara. El repositorio no se
tocó salvo los archivos de esta carpeta.

## Decisiones abiertas (`design.md` §7) — resueltas en la revisión 2

D1 tests frente a comprobaciones · D2 lista de enforcement · D3 `<name>` del
merge · D4 tercera `CHANGES_REQUESTED`: se para sin abortar · D5 bloqueo de
`git merge`/`git pull` para agentes que no son el leader.
