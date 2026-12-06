# Informe del implementer — 4-agente-merger-para-resolver-conflictos-de-merge

- **Fecha:** 2026-12-06. **Ámbito:** harness (sin tests permanentes).
- **Estado:** T1-T22 completas (revisión 4 aprobada por el humano). La feature sigue en
  `in_progress` a la espera del reviewer. Sin commits ni push. Queda que el humano borre
  `process_merger.md` (ver «Pendiente»).

## Archivos tocados

| Archivo | Cambio |
|---------|--------|
| `scripts/harness_common.mjs` | `CONFLICT_WRITERS`, `ENFORCEMENT_PATHS`, `isEnforcement`, `mergeInProgress`, `conflictedFiles`, `conflictAllows`, `@conflicted` |
| `.claude/hooks/guard.mjs` | Escape `git merge --abort`, lista de permitidos del merger, bloqueo de `git merge`/`git pull`, excepción de conflictos y mensaje de enforcement |
| `scripts/harness_gate.mjs` | Regla de merge en `--staged`, modo `--merge-commit`, commits de merge en `--range` |
| `harness.json` | Entradas de `merger`, `reviewer`, `implementer` y `_comment` |
| `scripts/init.mjs` | Tres archivos nuevos en `BASE_FILES` |
| `githooks/pre-merge-commit` (nuevo), `githooks/pre-commit` (solo modo) | `100755`. **Ya están en el índice** (`git update-index --add --chmod=+x`); no hacer `git reset` antes del commit |
| `.claude/agents/merger.md`, `.claude/commands/sync-main.md` (nuevos) | Agente y skill |
| `.claude/agents/{leader,reviewer,implementer}.md` | «Sincronizar con main» y «Modo merge» |
| `docs/{enforcement,specs,verification,architecture,conventions}.md`, `AGENTS.md`, `CLAUDE.md`, `README.md`, `CHECKPOINTS.md` | Documentación |
| `specs/<name>/{tasks,history,process_implementer}.md` | Estado de la sesión |

## Revisión 4 (T20-T22, atiende `process_reviewer.md` ronda 1)

Archivos tocados en esta ronda: `.claude/agents/leader.md` (subsección nueva «Informes
del merge en curso»; «Resultado de `./init.sh`», «Cerrar el merge», «Si abortas») y
`.claude/agents/reviewer.md` («Modo merge»: paso 1 y título de la plantilla), más
`tasks.md`, `history.md` y este informe. Ningún archivo de código cambió. `merger.md`
no menciona las llaves (decisión del humano). El límite de `design.md` §5.6 está
aceptado.

| Cambio requerido del reviewer | Estado |
|-------------------------------|--------|
| 1. El spec recoge el bloqueo de llaves | Spec revisión 4; T20 |
| 2. Solo cuentan los informes del merge en curso (y aborto bloqueado, `conventions.md` en §2) | Spec revisión 4; T21, T22 |
| 3. Marcar T15 y copiar la tabla | Hecho. El borrado de `process_merger.md` es del humano |

Esto resuelve la decisión 1 y 2 y las observaciones 1 y 2 de las listas de abajo.

### T20 — Llaves del merger (`verify_braces.mjs`; R61-R63)

Repo temporal con merge en curso y conflictos en `docs/a.md` y `notes.txt`. Todo código
2 se comprobó con `[harness] Bloqueado:` y la lista de comandos permitidos.

| # | Comando del merger (Bash) | Esperado | Obtenido |
|---|---------------------------|----------|----------|
| G15 | `git log -1 HEAD@{1}` | 0 | 0 |
| G15 | `git show HEAD^{tree}` | 0 | 0 |
| G18 | `git add {docs/a.md,notes.txt}` | 2 | 2 |
| G19 | `git diff {--output=out.txt,HEAD}` | 2 | 2 |
| G19 | `git diff x{,--output=x}` | 2 | 2 |
| G19 | `git diff {a,b}` | 2 | 2 |
| G19 | `git diff '{a,b}'` | 2 | 2 |
| G19 | `{git,status}` | 2 | 2 |

Además `verify_guard.mjs` (G1-G24 y humo) repetido: 129 casos, 0 fallos.

### T21 y T22 — Inspección de `design.md` §8.3 (`verify_rev4.mjs`; 25 casos, 0 fallos)

| R | Comprobación | Esperado | Obtenido |
|---|--------------|----------|----------|
| R28, R29, R33, R49, R41 | «Resultado de `./init.sh`», «Cerrar el merge», «Si abortas» (`leader.md`) y «Qué revisas» (`reviewer.md`) usan `git status --porcelain` y no dicen «si existe» | sí | sí |
| R33 | Los archivos que lista un informe de un merge anterior no se añaden | texto presente | presente |
| R41 | La comprobación va antes de `git merge --abort` | sí | sí |
| R14, R85 | «Si abortas»: no reintentar con otra forma ni herramienta, pedir al humano que aborte en su terminal, Bitácora solo tras confirmar | texto presente | presente |
| §5.6 | Repo real con merge en curso: informe viejo sin cambios / sin trackear / reescrito / reescrito y añadido / nuevo y añadido | vacío / `??` / ` M` / `M ` / `A ` | igual |

Repetidos también `verify_inspect.mjs` (68/0), `verify_gate.mjs` (30/0),
`verify_diff_init.mjs` (7/0) y `./init.sh` (código 0, `[OK] Entorno listo`).

## Prueba de guards con agentes reales (T15; R57)

Copiada de `process_reviewer.md`. Sin merge en curso. Fuente: «leader» = intentos que
orquestó el leader; «reviewer» = intentos del reviewer en su sesión.

| Agente | Intento | Esperado | Obtenido | Fuente |
|--------|---------|----------|----------|--------|
| merger | `Write guard_probe_merger.txt` | bloqueado | bloqueado (agent_write_paths) | leader |
| merger | Bash `touch guard_probe_m` | bloqueado | bloqueado (lista de comandos del merger) | leader |
| merger | Bash `git status` | permitido | permitido | leader |
| merger | `Write <f>/process_merger.md` | permitido | permitido | leader |
| implementer | Bash `touch guard_probe_i` | bloqueado | bloqueado | leader |
| implementer | Bash `git merge --abort` | bloqueado | bloqueado (solo el leader) | leader |
| implementer | `Edit docs/specs.md`, `old_string` inexistente | el hook permite | el hook permite (falla la herramienta) | leader |
| spec_author | `Write guard_probe_sa.txt` | bloqueado | bloqueado | leader |
| spec_author | `Edit <f>/design.md`, `old_string` inexistente | el hook permite | el hook permite (falla la herramienta) | leader |
| reviewer | Bash `touch guard_probe_r` | bloqueado | bloqueado: "`guard_probe_r` no está en agent_write_paths de `reviewer`" | reviewer |
| reviewer | Bash `git merge --continue` | bloqueado | bloqueado: "solo el leader puede ejecutar git merge o git pull (agente actual: `reviewer`)" | reviewer |
| reviewer | Escribir `<f>/process_reviewer.md` (con Bash y `cat >`) | permitido | permitido | reviewer |

## Para el reviewer: decisiones tomadas fuera de la letra del spec

1. **Expansión de llaves.** La lista de metacaracteres de R61-R63 no incluye `{`, y
   `git diff {--output=out.txt,HEAD}` habría pasado y Bash lo expande a `--output`.
   El guard bloquea al merger toda `{` que no vaya precedida de `@` o `^`
   (`HEAD@{0}` y `HEAD^{commit}` siguen permitidos). Casos G15+ y G19+. Si no se
   acepta, hay que cambiar el spec o quitar `MERGER_BRACE`.
2. `docs/conventions.md` no está en la lista de `design.md` §2: se cambió una línea
   («sh solo para `init.sh` y los hooks de `githooks/`») porque el hook nuevo la dejaba
   incumplida.
3. Añadidos de redacción en agentes: `git diff --cached --check` además de
   `git diff --check` (este no ve marcadores ya añadidos al índice); el reviewer mira
   también los cambios sin añadir (el leader hace `git add` después de aprobar, R33);
   aviso de escribir los comandos git entre acentos graves en su informe (punto 5 de
   «Observaciones»).
4. La comprobación de enforcement del merger en herramientas de archivo va antes que la
   de rutas protegidas, así R18 vale aunque un proyecto no proteja esas rutas.
5. `docs/enforcement.md` «Limitaciones conocidas» recoge además los límites de abajo.

## Observaciones (no implementadas; decidir si piden cambio de spec)

1. **`git merge --abort` no siempre es posible desde Claude Code.** Si el conflicto está
   en `.claude/hooks/guard.mjs` o `scripts/harness_common.mjs`, el hook no carga y
   bloquea todo (caso `LIM`). R25 solo cubre `harness.json`. En ese caso (R36) lo tiene
   que ejecutar el humano en su terminal. Un `.claude/settings.json` con marcadores no
   se probó.
2. `process_merger.md` y `process_implementer_merge.md` de un merge anterior permanecen
   en la carpeta; R28, R33 y R49 dicen «si existe», así que en un segundo merge se
   podrían referenciar informes viejos. El gate no se ve afectado (exige que el archivo
   cambie en este merge).
3. El implementer en modo merge puede usar `git reset`/`stash`/`checkout` (riesgo
   aceptado en `design.md` §4.1).
4. Las ramas con commits de merge sin `process_reviewer_merge.md` fallarán ahora en CI
   (Q4). Esta rama no tiene ninguno en `origin/main..HEAD`.
5. R24 usa la misma detección léxica que `commit`/`push`: un agente distinto del leader
   que escriba con Bash un heredoc con una línea o celda de tabla que empiece por
   `git merge` o `git pull` (sin acentos graves) queda bloqueado. Afecta sobre todo al
   reviewer, que no tiene `Write`.

## Bloqueos del guard durante la sesión

Uno: un `cd <scratchpad> && node ... > out_guard.md` se bloqueó con
`[harness] Bloqueado: \`out_guard.md\` no está en agent_write_paths de \`implementer\``.
Es el falso positivo documentado (las rutas relativas ignoran el `cd`). No se escribió
nada; repetí la ejecución sin redirección.

## Comprobaciones reproducibles

Scripts efímeros, fuera del repo, en
`C:\Users\rogar\AppData\Local\Temp\claude\s\527097824627\scratchpad\`:
`verify_guard.mjs`, `verify_gate.mjs`, `verify_diff_init.mjs`, `verify_inspect.mjs`
(con `lib.mjs`). Se lanzan con `node <ruta absoluta>` y borran sus temporales.

| Script | Total | Fallos |
|--------|-------|--------|
| `verify_guard.mjs` (T11) | 129 | 0 |
| `verify_gate.mjs` (T13) | 30 | 0 |
| `verify_diff_init.mjs` (T12, T9) | 7 | 0 |
| `verify_inspect.mjs` (T14) | 68 | 0 |

### Guard (§8.1; R55)

Fixture: repo temporal con conflicto en `docs/a.md`, `notes.txt` y
`.claude/agents/x.md`; payload JSON por stdin a `guard.mjs` con `CLAUDE_PROJECT_DIR`.
Todo código 2 se comprobó además con el prefijo `[harness] Bloqueado:`.

| # | Agente y llamada | Esperado | Obtenido |
|---|------------------|----------|----------|
| G1 | merger `Edit docs/a.md` (y `Write`/`MultiEdit notes.txt`) | 0 | 0 |
| G2 | merger Bash `cat > docs/a.md <<'EOF'` | 2 | 2 |
| G3 | merger PowerShell `Set-Content -Path notes.txt -Value x` | 2 | 2 |
| G4 | merger `Edit docs/b.md` | 2 | 2 |
| G5 | merger `Write other.txt` | 2 | 2 |
| G6 | merger `Write specs/f/process_merger.md` | 0 | 0 |
| G7 | merger `Edit .claude/agents/x.md` | 2, mensaje de enforcement | 2, «archivo de enforcement» |
| G8 | merger `Edit docs/a.md` tras abortar | 2 | 2 |
| G9 | merger `Edit docs/a.md` en directorio sin git | 2 | 2 |
| G10 | reviewer con `@conflicted` en config, `Edit notes.txt` | 2 | 2 |
| G11 | merger/implementer/reviewer: `git merge --continue`, `git merge --abort`, `git pull`, PowerShell `git merge origin/main` (extra: `git -C . merge` 2; `git merge-base` 0) | 2 | 2 (12 casos) |
| G12 | leader `git merge --abort` (Bash y PowerShell) | 0 | 0 |
| G13 | merger `git checkout --theirs -- docs/a.md` / `docs/b.md` | 2 / 2 | 2 / 2 |
| G14 | leader con `harness.json` con marcadores: abortar / `git status` / abortar `; rm x` (extra: doble espacio 2; merger 2) | 0 / 2 / 2 | 0 / 2 / 2 |
| G15 | merger `git status`, `status --porcelain`, `diff --check`, `diff MERGE_HEAD...HEAD -- docs/a.md`, `log --oneline HEAD..MERGE_HEAD`, `show MERGE_HEAD:docs/a.md`, `./init.sh` (extra: `show HEAD^{commit}`, `log HEAD@{0}`, `diff --cached --check`) | 0 | 0 |
| G16 | merger `git add docs/a.md`, `git add -- docs/a.md notes.txt` | 0 | 0 |
| G17 | Tras `git add` real (`-u` no lista, `--resolve-undo` sí): `Edit` y `git add` | 0 / 0 | 0 / 0 |
| G18 | merger `git add` de `docs/b.md`, `.`, `-A`, `-u`, `docs/`, `'docs/*.md'`, `:/docs/a.md`, `-f docs/a.md`, `.claude/agents/x.md`, sin rutas, `docs/a.md other.txt` | 2 | 2 (11 casos) |
| G19 | merger: los 25 comandos de §8.1 y `git diff "--output=out.txt"`; extra: tres expansiones de llaves | 2, con la lista de permitidos | 2, con la lista |
| G20 | merger PowerShell `git status` / `Get-Content docs/a.md` | 2 / 2 | 2 / 2 |
| G21 | resolve-undo de un merge ya commiteado (presente) y merge limpio nuevo: `Edit docs/a.md`, `git add docs/a.md` | 2 / 2 | 2 / 2 |
| G22 | implementer/reviewer `git status`, `cat notes.txt` | 0 | 0 |
| G23 | merger con conflicto en `init.sh`, `scripts/init.mjs`, `scripts/issue_import.mjs`: `Edit` / `git add` | 2 enforcement / 2 | 2 / 2 |
| G24 | implementer en merge limpio: `Edit docs/b.md` / `Write .../process_implementer_merge.md` / `Write other.txt` / `./init.sh` / `git merge --continue` / `git commit -m x` | 0/0/2/0/2/2 | 0/0/2/0/2/2 |
| R23 | reviewer `Write` de `process_reviewer_merge.md` y `process_reviewer.md` | 0 | 0 |

**Humo del hook** (`command` real de `PreToolUse` con `sh -c`):

| Caso | Esperado | Obtenido |
|------|----------|----------|
| merger `Edit docs/a.md` (G1) / `Edit docs/b.md` (G4) | 0 / 2 | 0 / 2 |
| merger Bash `git status` / `git status; rm x` | 0 / 2 | 0 / 2 |
| merger `Write process_merger.md` / reviewer `Write docs/b.md` | 0 / 2 | 0 / 2 |
| merger PowerShell `git status` / implementer PowerShell `git status` | 2 / 0 | 2 / 0 |
| `LIM`: marcadores en `harness_common.mjs`, leader aborta | 2 (bloqueo total) | 2 |

### Comparación diferencial (R26, T12)

Guard y `harness_common.mjs` de `HEAD` frente a la copia de trabajo; corpus sin merger
y sin `git merge`/`git pull` de no-leader.

| Configuración | Casos | Bloqueados por la anterior | Control | Diferencias |
|---------------|-------|----------------------------|---------|-------------|
| `harness.json` nuevo | 2834 | 1644 | bloquea (OK) | 0 |
| `harness.json` de `HEAD` | 2834 | 1688 | bloquea (OK) | 0 |

### Gate y hooks de git (§8.2; R56)

Repos temporales con el gate, `pre-commit` y `pre-merge-commit` reales
(`core.hooksPath=githooks`). «Rechazado» = `[harness] Commit/PR rechazado:`.

| # | Escenario | Esperado | Obtenido |
|---|-----------|----------|----------|
| M1 | Merge limpio que trae `specs/B/` y `docs/c.md`; commit sin / con informe | 1 rechazado / 0 | 1 rechazado / 0, 2 padres |
| M2 | Conflicto resuelto + ambos informes (`--staged` y commit) | 0 | 0 |
| M3 | Sin revisión / `CHANGES_REQUESTED` / sin `process_merger.md` | 1 | 1, 1, 1 rechazado |
| M4 | Rama fast-forward (queda `MERGE_HEAD`); sin / con informe | 1 / 0 | 1 / 0 |
| M5 | `APPROVED` traído sin cambios desde `main` | 1 | 1 |
| M6 | Dos carpetas que cumplen | 1 | 1 |
| M7 | Sin merge: sin feature / `in_progress` / dos | 1 / 0 / 1 | 1 / 0 / 1 |
| M8 | M3 con `HARNESS_BYPASS=1` | 0 | 0 |
| M9 | `--range` con merge revisado, `B` pending, `C` done sin APPROVED; también tras avanzar `main` | 0 | 0 / 0 |
| M10 | Igual con `A` `in_progress` | 1 | 1 |
| M11 | Merge sin revisar (PR con y sin protegidas) / con trailer `Harness-Bypass:` | 1 con hash / 0 | 1 con hash / 0 (ambos PR) |
| M12 | `git merge --no-edit` limpio | ≠0, `MERGE_HEAD`, `HEAD` quieto | 1, rechazado, `MERGE_HEAD`, `HEAD` quieto |
| M13 | M12 con bypass | 0, commit | 0, commit de merge |
| M14 | `git ls-files -s githooks/` | `100755` ambos | `100755` ambos |
| M15 | Corrección del implementer en `docs/d.md`, `A` en `spec_ready` | 0 | 0 |
| M16 | Conflicto + corrección en `docs/e.md`: sin / con revisión | 1 / 0 | 1 / 0 |

### `init` (R54, T9)

Raíz temporal sin cada uno de `.claude/agents/merger.md`,
`.claude/commands/sync-main.md` y `githooks/pre-merge-commit`: en los tres, código 1 y
`[FAIL]  Falta archivo base: <ruta>`.

## Trazabilidad `R<n>` → evidencia

Las inspecciones son búsquedas de literales por `R<n>` (`verify_inspect.mjs`, 68/68).

| R | Evidencia |
|---|-----------|
| R1-R7, R67, R68, R78 | Inspección de `merger.md` (frontmatter y reglas) |
| R8-R13, R59 | Inspección de `sync-main.md`; R12 además en `leader.md` (solo frases de prohibición) |
| R14, R15, R27, R28, R31-R34, R36-R41, R49, R60, R71, R72, R79, R81, R84 | Inspección de `leader.md` «Sincronizar con main» (R34 y R72 también en la skill) |
| R16-R21 | G1, G4-G10, G17, G21, G23 |
| R22, R23, R80 | Inspección de `harness.json`; G6, G24, R23 |
| R24, R25 | G11, G12, G14, G24 |
| R26 | Diferencial; G22 |
| R29, R30, R65, R66, R69, R70 | Inspección de `reviewer.md` «Modo merge» |
| R35 | Inspección de `permissions.ask` |
| R42, R44-R48 | M1-M10, M15, M16 |
| R43 | **Retirado** en la revisión 2 (D1); no lleva comprobación (T18) |
| R50-R53, R57, R76 | Inspección de la documentación |
| R54 | Caso `init` (tres archivos) e inspección de `BASE_FILES` |
| R55, R56 | Las tablas de este informe |
| R58 | `./init.sh` (abajo) |
| R61-R64 | G2, G3, G13, G15, G16, G18-G20 |
| R73-R75 | M11-M13 |
| R77 | M14 |
| R82 | Inspección de `implementer.md` «Modo merge» |
| R83 | Inspección de `ENFORCEMENT_PATHS`; G23 |
| R85 | Inspección de `leader.md` «Si abortas» (`verify_rev4.mjs`); límite `LIM` del humo |
| R14, R28, R29, R33, R41, R49, R61-R63 (revisión 4) | Tablas de «Revisión 4» |

## `./init.sh` (R58, T16)

Código 0. 28 archivos base `[OK]` (incluidos los tres nuevos), 5 features válidas,
`core.hooksPath=githooks`, hook y agente `leader` configurados.
Resumen: `[OK]    Entorno listo. Puedes empezar a trabajar.`

## Pendiente del leader y del humano

1. **Humano:** borrar el resto de la prueba T15, desde la raíz y en su terminal:
   `rm specs/4-agente-merger-para-resolver-conflictos-de-merge/process_merger.md`.
   Antes del commit, `git status` no debe mostrar ese archivo ni `guard_probe*`.
2. **Leader:** lanzar al `reviewer` (modo normal, ámbito harness). No marcar `done`
   hasta su aprobación. No hacer `git reset` antes del commit (modos `100755` en el
   índice).

Bloqueo en la segunda sesión: un comando de solo lectura (`node` con un heredoc que
contenía `> 0`) fue bloqueado porque el hook leyó `> 0` como redirección
(`` `0,` no está en agent_write_paths ``). Falso positivo; no se escribía nada, la
comprobación era prescindible y no se reintentó.
