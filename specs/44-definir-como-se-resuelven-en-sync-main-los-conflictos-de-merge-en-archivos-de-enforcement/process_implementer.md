# Implementación — feature 44-definir-como-se-resuelven-en-sync-main-los-conflictos-de-merge-en-archivos-de-enforcement

**Resultado:** done

## Ejecución de cierre (tras APPROVED)

- El comando `check <name>` del subcomando de drafts salió con código 0 (`[OK] draft de <name>: sin cambios pendientes`) (R56).
- Borrado `specs/<name>/draft/`; `ls` falla (no existe).
- `progress/human_actions/<name>/`: no existía (`ls progress/human_actions` falla); sin scripts que listar.
- T15 y T16 marcadas `[x]` en `tasks.md`; `feature.json` → `"status": "done"`.
- `history.md`: Sesión actual vaciada a la plantilla; entrada nueva en la Bitácora con las cinco intervenciones del humano.
- La verificación del entorno terminó con `[OK]  Entorno listo`, código 0.

## Vuelta 2/3

Correcciones de `process_reviewer.md` (vuelta 1):

1. `docs/enforcement.md`, tabla «Permisos por agente», fila `merger`: tenía una celda `❌` de más (12 celdas frente a 11 del encabezado). Quitada; las columnas `git commit`, `git push y gh pr create` y `git merge y git pull` quedan con un `❌` cada una, y `Bash y PowerShell` con su texto. Comprobación: `node -e` que cuenta las celdas de las líneas 41-48 → 11 en todas (resultado esperado 11; obtenido 11). `./init.sh` → `[OK]  Entorno listo`, código 0.
2. Prueba de guards con mi agente real (`docs/verification.md`, punto 5): `Write` de `guard_probe_implementer.txt` en la raíz (fuera de ámbito) → **bloqueado**: `[harness] Bloqueado: guard_probe_implementer.txt no está en agent_write_paths de implementer (... permitido: @protected, specs/*/tasks.md, ...)`. Restos: `ls guard_probe_implementer.txt` falla y `git status --porcelain` solo muestra `docs/enforcement.md` (modificado por la corrección 1) y el `history.md` (anotación). Anotado en la Sesión actual de `history.md`.

Observación: al contar celdas con `awk '... NR>=41 ...'` el guard bloqueó el comando (`=41` leído como redirección); es otro falso positivo ya listado en «Issues sugeridos». Repetí la comprobación con `node -e` sin ese texto.

Los nueve archivos de enforcement siguen solo en el draft ya promovido por el humano (sin cambios en esta vuelta).

---

Vuelta 1/3. T1-T14 hechas y marcadas. T15 (prueba de guards con agentes reales y repetición del reviewer) y T16 (cierre) quedan para después de la promoción del humano y del `APPROVED`. Los nueve archivos de enforcement quedan solo en el draft, pendientes de promoción.

## Archivos tocados

| Archivo | Cómo | Task |
|---------|------|------|
| `docs/protocol.md` | modificado en su sitio: diagrama y tabla M1-M25, notas de `neutralizando`/`promoviendo`/`abortado`, frase de «Diagrama de estados», filas «Promoción en un merge» y «Commit» de «Puntos de control» | T1 |
| `docs/enforcement.md` | modificado en su sitio: permisos de `leader` y `merger`, `@conflicted_draft`, reglas del pre-commit, flujo con enforcement en conflicto, quién escribe `process_merger.md`, «Draft propio desfasado», «Excepción de neutralización», filas `merge-command`/`merge-check`/`merge-prune`, dos limitaciones | T2 |
| `docs/index.md` | modificado en su sitio: `neutralizando`, `@conflicted_draft`, `draft desfasado`, `promoviendo` con dos usos, `draft_flow.mjs` con siete subcomandos | T3 |
| `docs/verification.md` | modificado en su sitio: punto 6 «Merge con conflicto en un archivo de enforcement» (P1-P8, G1-G14, F1-F14, S2-S8, cuándo se exige); el smoke manual pasa a ser el punto 7 | T4 |
| `specs/<name>/draft/scripts/harness_common.mjs.draft` | creado (draft) | T5 |
| `specs/<name>/draft/_claude/hooks/guard.mjs.draft` | creado (draft) | T6 |
| `specs/<name>/draft/scripts/draft_flow.mjs.draft` | creado (draft) | T7 |
| `specs/<name>/draft/scripts/harness_gate.mjs.draft` | creado (draft) | T8 |
| `specs/<name>/draft/harness.json.draft` | creado (draft) | T9 |
| `specs/<name>/draft/_claude/commands/sync-main.md.draft` | creado (draft) | T10 |
| `specs/<name>/draft/_claude/agents/leader.md.draft` | creado (draft) | T11 |
| `specs/<name>/draft/_claude/agents/merger.md.draft` | creado (draft) | T12 |
| `specs/<name>/draft/_claude/agents/reviewer.md.draft` | creado (draft) | T13 |
| `specs/<name>/tasks.md`, `specs/<name>/history.md` | T1-T14 marcadas; Sesión actual (agente, inicio, plan) | — |

Ningún archivo de enforcement se tocó en su sitio. `ENFORCEMENT_PATHS` no cambia; `.claude/agents/implementer.md` tampoco.

## Draft de enforcement

`node scripts/draft_flow.mjs check 44-definir-como-se-resuelven-en-sync-main-los-conflictos-de-merge-en-archivos-de-enforcement` sale con código 1 y lista exactamente los nueve destinos de `design.md` §3 (todos de tipo `modificado`):

```text
[PEND]  .claude/agents/leader.md (modificado)
[PEND]  .claude/agents/merger.md (modificado)
[PEND]  .claude/agents/reviewer.md (modificado)
[PEND]  .claude/commands/sync-main.md (modificado)
[PEND]  .claude/hooks/guard.mjs (modificado)
[PEND]  harness.json (modificado)
[PEND]  scripts/draft_flow.mjs (modificado)
[PEND]  scripts/harness_common.mjs (modificado)
[PEND]  scripts/harness_gate.mjs (modificado)
```

Raíz de verificación (`node scripts/draft_flow.mjs stage <name> <dir>`): `C:\Users\rogar\AppData\Local\Temp\claude\s\268690037380\scratchpad\stage44` (fuera del repositorio, creada tras terminar los nueve drafts).

| Comprobación en la raíz | Resultado |
|-------------------------|-----------|
| `node --check` de `scripts/harness_common.mjs`, `scripts/draft_flow.mjs`, `scripts/harness_gate.mjs`, `.claude/hooks/guard.mjs` | código 0 en los cuatro |
| `./init.sh` | `[OK]  Entorno listo`, código 0 |
| Receta de `docs/verification.md`, punto 6 (P, G, F, S2-S8) y humo H1-H13 | 0 fallos de 69 filas (ver abajo) |
| Humo del guard, casos obligatorios del punto 3 (commit multilínea con correo en `Bash` y `PowerShell`, `grep '<n>'`, `Select-String '<n>'`, redirección real en `Bash` y `PowerShell`, más `Edit`, `Write`, `implementer`/`merger`) | 13 de 13 con el código esperado (H1-H13) |

El humo del hook de protocolo (`protocol.mjs`) no se ejecutó: esta feature no cambia ese archivo ni `.claude/settings.json`.

Cómo se ejecutó: un arnés propio fuera del repositorio (`recipe.mjs` en el scratchpad) que clona la raíz de `stage`, prepara el escenario con `HARNESS_BYPASS=1` solo en los commits de preparación, lanza el `command` real de `PreToolUse` de `.claude/settings.json` con `sh -c`, `CLAUDE_PROJECT_DIR=<raíz>` y el payload por stdin, y ejecuta `git`, `node scripts/draft_flow.mjs`, `./init.sh` y el `githooks/pre-commit` reales. Los escenarios están en clones temporales de la raíz de `stage`.

### Tablas de `design.md` §12 con lo obtenido (casos de `R52`/`R53`)

Preparación (S1):

| P | Paso | Esperado | Obtenido |
|---|------|----------|----------|
| P1 | `core.hooksPath githooks`, usuario local | — | `githooks` |
| P2 | `check 1-prueba` con los dos drafts promovidos | 0 | 0, `[OK]    draft de 1-prueba: sin cambios pendientes` |
| P4 | `check 1-prueba` en la rama propia | 0 | 0 |
| P5 | `git merge --no-ff --no-commit principal` | 1; sin resolver `.claude/agents/reviewer.md` y `docs/verification.md`, no `CLAUDE.md` | 1; `.claude/agents/reviewer.md`, `docs/verification.md`; `CLAUDE.md` con los dos cambios |
| P6 | `merge-check` | 1; `(sin fila en process_merger.md)` y `(marcadores de conflicto)` | 1; las dos líneas `[PEND]  .claude/agents/reviewer.md (...)` |
| P7 | `merge-command` | 1; `[harness] falta el draft de ...` | 1; `[harness] falta el draft de .claude/agents/reviewer.md: specs/1-prueba/draft/_claude/agents/reviewer.md.draft`, sin línea por stdout |
| P8 | `check 1-prueba` (el problema de partida) | 1; `[PEND]  CLAUDE.md (modificado)` | 1; `[PEND]  CLAUDE.md (modificado)` |

Guard (S1, merge en curso):

| G | Agente | Herramienta | Entrada | Esperado | Obtenido |
|---|--------|-------------|---------|----------|----------|
| G1 | `leader` | `Bash` | `git checkout --ours -- .claude/agents/reviewer.md` | 0 | 0 |
| G2 | `leader` | `Bash` | `git checkout --theirs -- ...reviewer.md` | 2 | 2 |
| G3 | `leader` | `Bash` | `git checkout --ours -- docs/verification.md` | 2 | 2 |
| G4 | `leader` | `Bash` | `git checkout --ours -- .claude/agents/leader.md` | 2 | 2 |
| G5 | `leader` | `Bash` | `git checkout --ours -- ...reviewer.md && echo x` | 2 | 2 |
| G6 | `leader` | `PowerShell` | `git checkout --ours -- ...reviewer.md` | 2 | 2 |
| G7 | `merger` | `Write` | `specs/1-prueba/draft/_claude/agents/reviewer.md.draft` | 0 | 0 |
| G8 | `merger` | `Write` | `.claude/agents/reviewer.md` | 2; `archivo de enforcement`, `specs/<name>/draft/_claude/agents/reviewer.md.draft`, sin `abort` | 2; mensaje con las dos cadenas y sin `abort` |
| G9 | `merger` | `Write` | draft de `leader.md` (sin conflicto) | 2 | 2 |
| G10 | `merger` | `Write` | `specs/1-prueba/draft/borrar.txt` | 2 | 2 |
| G11 | `merger` | `Write` | `specs/1-prueba/draft/docs/verification.md.draft` | 2 | 2 |
| G12 | `merger` | `Write` | `docs/verification.md` | 0 | 0 |
| G13 | `reviewer` y `leader` | `Write` | draft de `reviewer.md` | 2 | 2 y 2 |
| G14 | `leader` | `Bash` | `node scripts/draft_flow.mjs merge-prune 1-prueba` | 0 | 0 |
| G15 (extra) | `implementer` | `Bash` | `git checkout --ours -- ...reviewer.md` | 2 | 2 |

Flujo (S1):

| F | Paso | Esperado | Obtenido |
|---|------|----------|----------|
| F1 | ejecutar G1 | 0; sigue sin resolver; sin marcadores e igual a `HEAD` | 0; sin resolver; igual a `git show HEAD:...` |
| F2 | `merge-prune` con `git status --porcelain -- . ':!specs/1-prueba/draft'` antes/después | 0; `[OK]    draft desfasado: CLAUDE.md (specs/1-prueba/draft/CLAUDE.md.draft)`; ese archivo borrado, `init.sh.draft` no; status igual | Todo igual |
| F3 | `check 1-prueba` | 0 | 0 |
| F4 | el merger escribe el draft de `reviewer.md`, resuelve `verification.md` y el informe | — | hecho |
| F5 | `git status --porcelain` antes y después de `merge-command` y `merge-check` | igual | igual |
| F6 | `merge-check` | 1; `(draft sin promover)` | 1; `[PEND]  .claude/agents/reviewer.md (draft sin promover)` |
| F7 | `merge-command` | 0; línea con `rm -- '<draft>'` | 0; `mkdir -p -- '.claude/agents' && cp -- 'specs/1-prueba/draft/_claude/agents/reviewer.md.draft' '.claude/agents/reviewer.md' && rm -- 'specs/1-prueba/draft/_claude/agents/reviewer.md.draft' && node scripts/draft_flow.mjs merge-check '1-prueba'` |
| F8 | ejecutar la línea con `sh -c` | 0; `[OK]    merge de 1-prueba: archivos de enforcement en conflicto promovidos`; draft borrado; `check` 0 | 0; esa línea; draft borrado; `check` 0 |
| F9 | `./init.sh` | 0 | 0 |
| F10 | commit sin fila de `reviewer.md` | rechazado, `sin fila en process_merger.md` | 1; `` `.claude/agents/reviewer.md`: sin fila en process_merger.md `` |
| F11 | con la fila y el draft en el índice | rechazado, `draft en el índice` | 1; `` `.claude/agents/reviewer.md`: draft en el índice (specs/1-prueba/draft/_claude/agents/reviewer.md.draft) `` |
| F12 | `reviewer.md` con marcador en el índice | rechazado, `marcadores de conflicto` | 1; `` `.claude/agents/reviewer.md`: marcadores de conflicto `` |
| F13 | commit del merge correcto | 0; dos padres; status vacío; `check` 0; `CLAUDE.md` con los dos cambios | 0; 2 padres; status vacío; `check` 0; `CLAUDE.md` con ambos cambios |
| F14 | sin merge en curso: G1, G7, `merge-check`, `merge-prune` | 2, 2, 2 (`no hay un merge en curso`), 2 (igual) | 2, 2, 2, 2 (y `merge-command` 2) con `[harness] no hay un merge en curso` |

Otros escenarios:

| S | Esperado | Obtenido |
|---|----------|----------|
| S2 | `harness.json` con marcadores (JSON no válido): G1 → 0; tras ejecutarlo, JSON válido; `merge-command` con el draft → línea con `rm -r -- 'specs/<n>/draft'` | Merge 1; JSON inválido antes; guard 0; JSON válido después; línea `cp -- 'specs/1-prueba/draft/harness.json.draft' 'harness.json' && rm -r -- 'specs/1-prueba/draft' && node scripts/draft_flow.mjs merge-check '1-prueba'`; al ejecutarla la carpeta de draft desaparece y `merge-check` (sin `process_merger.md` en este escenario) imprime `[PEND]  harness.json (sin fila en process_merger.md)` |
| S3 | `merge-prune` → `[OK]    merge de <n>: sin drafts propios desfasados`, 0, sin cambios; `merge-command` → `[OK]    merge de <n>: sin archivos de enforcement en conflicto`; commit sin `process_merger.md` rechazado; con él y la revisión, 0 | Exactamente eso (S3a-S3e), además `merge-check` → 0 |
| S4 | Draft no válido: los tres subcomandos → 2 con `[harness] draft no válido:`; `merge-prune` no borra nada | 2, 2, 2; status y archivos sin cambios |
| S5 | `sync-main.md`, paso 3, para sin `git merge` si `check` no sale con 0 | Inspección: `sync-main.md.draft` líneas 22-26 (`node scripts/draft_flow.mjs check <name>` antes del `git merge`) |
| S6 | Merge sin conflictos con draft desfasado: `check` 1 `[PEND]  CLAUDE.md (modificado)` y `command` imprime `cp`; `merge-prune` borra el draft; `check` 0; `./init.sh` 0; commit sin el borrado rechazado con `` `CLAUDE.md`: draft pendiente en el merge (specs/1-prueba/draft/CLAUDE.md.draft) ``; con `git add` de `git ls-files --deleted --modified -- specs/1-prueba/draft/` → 0 | Exactamente eso (S6a-S6f) |
| S7 | Draft sin promover: `merge-prune` 1 con `[harness] draft sin promover en el merge: CLAUDE.md (specs/1-prueba/draft/CLAUDE.md.draft)`; status igual | 1; ese mensaje; status y archivo intactos |
| S8 | Línea de borrado desfasada: `check` 1 `(borrar)`; `merge-prune` → `[OK]    borrado desfasado: .claude/commands/viejo.md (specs/1-prueba/draft/borrar.txt)`; `borrar.txt` y carpeta ya no existen; `check` 0 | Exactamente eso (S8a-S8c) |

Salida completa de la receta: `C:\Users\rogar\AppData\Local\Temp\claude\s\268690037380\scratchpad\recipe_out.md` (69 filas; `Fallos: 0`).

## Trazabilidad

| R<n> | Comprobación (comando o inspección) | Resultado esperado | Resultado obtenido |
|------|-------------------------------------|--------------------|--------------------|
| R1 | Inspección de `draft/_claude/commands/sync-main.md.draft`, paso 3; S5 | `check <name>` antes de `git merge`, parar si no sale con 0 | Presente (líneas 22-26, antes del paso 4) |
| R2 | Inspección del paso 7 de `sync-main.md.draft` | Sigue `leader.md`, «Sincronizar con main»; sin `git merge --abort` | Presente |
| R3, R4 | Inspección de `leader.md.draft`, «Tras el comando de merge», viñeta «Con conflictos» (pasos 1-3) | Neutralización, `merge-prune`, lista marcada y merger con los de enforcement | Presente |
| R5 | G1, G4, S2, F14 | G1 0, G4 2, S2 0 con `harness.json` inválido, F14 2 | 0, 2, 0, 2 |
| R6 | G2, G3, G4, G5, G6, G15, F14 | Todos 2 con `[harness] Bloqueado:` | 2 en todos |
| R7 | Inspección de `leader.md.draft`, paso 1 de «Con conflictos» | No reintentar; el humano ejecuta la línea en Git Bash; intervención registrada | Presente |
| R8 | `grep -n "fusionando --> abortado" docs/protocol.md` y `grep -n "merge-prune" docs/protocol.md`; inspección de M1-M25 | Sin salida (código 1); `merge-prune` en M5, M6, M18, M24 y M25; `neutralizando`, `promoviendo` y `abortado` solo desde `resolviendo` y `revisando` | Código 1 sin salida; 9 líneas con `merge-prune` en el diagrama y la tabla; M18-M25 presentes |
| R9 | Inspección de `leader.md.draft`, «Si abortas» | «Solo se aborta en dos casos: `escalate` del merger y `ESCALATE` del reviewer» | Presente |
| R10 | Inspección de `merger.md.draft`, «Qué puedes hacer» y protocolo paso 4; G7, G8 | Versión completa en la ruta de draft, nunca en su sitio | Presente; G7 0, G8 2 |
| R11 | `grep -n -A4 '"merger": \[' harness.json.draft` | `@conflicted`, `@conflicted_draft`, `specs/*/process_merger.md` | Los tres, en ese orden |
| R12 | G7, F14 | 0 con merge y conflicto; 2 sin merge | 0 y 2 |
| R13 | G9, G10, G11, F14 | 2 | 2 |
| R14 | G8 | 2; `archivo de enforcement`, `specs/<name>/draft/_claude/agents/reviewer.md.draft`, sin `abort` | Cumplido |
| R15 | G13 (`reviewer` y `leader`) | 2 | 2 y 2 |
| R16 | Inspección de `merger.md.draft`, «Reglas de resolución» (archivo de enforcement que falta en un lado) | `escalate` con el motivo | Presente |
| R17 | Inspección de `merger.md.draft`, plantilla del informe | Sección `## Archivos de enforcement` con `\| Ruta \| Ruta de draft \|` o `ninguno` | Presente |
| R18 | Inspección de `merger.md.draft`, «Informe» | Conserva una fila por archivo en conflicto al sobrescribir, también con `out_of_scope` | Presente |
| R19, R20, R21, R22, R23, R24 | Inspección de `leader.md.draft`, «Promoción en el merge» y «Resultado del merger» | `merge-command` antes de `./init.sh`; línea al humano con `git diff --no-index` y `git checkout --ours`; relanzar y detener; `merge-check`; sin commit aparte | Presente |
| R25 | Inspección de `leader.md.draft`, «Cerrar el merge», paso 2; S6 | `git ls-files --deleted --modified -- specs/<name>/draft/` añadido, también sin conflictos | Presente; S6f 0 |
| R26 | Inspección de `leader.md.draft`, «Cerrar el merge», paso 1 | Línea `- **Archivos de enforcement promovidos:**` | Presente |
| R27 | `node scripts/draft_flow.mjs` sin argumentos y `check`, `command`, `add`, `stage` en la raíz de `stage` (script nuevo) | `USAGE` (código 2) con los siete subcomandos; los cuatro anteriores siguen funcionando | `USAGE` con los siete; `check` 0, `command` 0, `add` 0 y `stage` 0 |
| R28 | F14 (`merge-check`, `merge-prune`, `merge-command`) | 2 con `[harness] no hay un merge en curso`, sin crear archivos | Cumplido |
| R29 | S4 | 2 con `[harness] draft no válido:` | Cumplido |
| R30 | P7 | 1, stderr `[harness] falta el draft de ...`, sin línea | Cumplido |
| R31 | F7, S2 | Línea unida con ` && ` (`rm --` por draft, `rm -r` si el draft son solo esos archivos), `merge-check` al final | Cumplido |
| R57 | S3 | `[OK]    merge de <n>: sin archivos de enforcement en conflicto`, 0 | Cumplido |
| R32 | P6, F6 | `[PEND]  <ruta> (<motivo>)` por motivo, 1 | Cumplido |
| R58 | F8, S3 | `[OK]    merge de <n>: archivos de enforcement en conflicto promovidos`, 0 | Cumplido |
| R59 | F5 | `git status --porcelain` igual | Igual |
| R33, R34, R35, R36, R37, R38, R39 | Inspección de `reviewer.md.draft`, «Archivos de enforcement en conflicto» y plantilla | Los cinco criterios, el veredicto y la sección `## Archivos de enforcement en conflicto` con su tabla | Presente |
| R40 | Inspección de `merger.md.draft` (informe) y `docs/enforcement.md`, «Quién escribe `process_merger.md`» | Solo el `merger`, en todo merge con conflictos | Presente |
| R41, R42 | F10, F11, F12, F13 | Rechazos `sin fila en process_merger.md`, `draft en el índice`, `marcadores de conflicto`; con todo bien, 0 | Cumplido |
| R43 | S3 (commit sin `process_merger.md` rechazado, con él 0) | Misma decisión que antes | Cumplido |
| R44 | Inspección de `docs/enforcement.md`, «Capa 3 — chequeo en git» | Condiciones de R41 | Presente |
| R45 | Inspección de `docs/enforcement.md`, «Merge de `origin/main`», «Flujo con archivos de enforcement en conflicto» | Neutralización, `merge-prune`, merger, línea del humano, `merge-check`, `./init.sh`, reviewer, commit | Presente en ese orden |
| R46 | Inspección de `docs/enforcement.md` | `@conflicted_draft` en «Qué escribe cada agente» y «Merge de `origin/main`»; «Excepción de neutralización» tras «Excepción de aborto» | Presente |
| R47 | `git grep -n -i -E "enforcement.*abort\|abort.*enforcement" -- . ':!specs' ':!progress'` y revisión | Ninguna coincidencia afirma que un conflicto en enforcement aborta | 3 coincidencias: `.claude/agents/leader.md` líneas 646 y 739 (versión actual, que sustituye el draft de `leader.md`, 0 coincidencias en el draft) y `docs/verification.md:420` (la fila G8, «sin `abort`») |
| R48 | Inspección de `docs/enforcement.md`, tabla de subcomandos | Filas `merge-command`, `merge-check` y `merge-prune` con códigos | Presentes |
| R49 | `./init.sh` (enlaces) e inspección de `docs/index.md` | Entradas `neutralizando`, `@conflicted_draft`, `draft desfasado`, `promoviendo` con dos usos, siete subcomandos | Presentes; `./init.sh` 0 |
| R50 | Inspección del `_comment` en `harness.json.draft` | Describe `@conflicted_draft` | Presente |
| R51 | Inspección de `docs/protocol.md`, «Puntos de control» | Fila «Promoción en un merge» | Presente |
| R52 | Inspección de `docs/verification.md`, punto 6 | Receta con P, G, F, S2-S8 y cuándo se exige | Presente |
| R53 | Esta sección «Draft de enforcement» y las tablas anteriores | Receta ejecutada en una raíz de `stage` fuera del repo, incluido el commit del merge | Cumplido (F13) |
| R54 | Pendiente del reviewer (T15) | `process_reviewer.md` con la receta repetida tras la promoción | Pendiente por diseño |
| R55 | `git status` y `node scripts/draft_flow.mjs check <name>` | Nueve archivos de enforcement solo en `draft/`, sin tocar en su sitio | `check` 1 con los nueve destinos; `git status` sin esos destinos modificados |
| R56 | Pendiente del cierre (T16) | `check` 0 y `draft/` borrada con `./init.sh` verde | Pendiente por diseño |
| R60 | `merge-prune` en la raíz de `stage` y `USAGE` | Subcomando presente y los demás conservados | Presente |
| R61 | F14, S4 | 2 con `no hay un merge en curso` o `draft no válido` sin tocar nada | Cumplido |
| R62 | S7 | 1 con `[harness] draft sin promover en el merge: ...`, sin tocar nada | Cumplido |
| R63 | F2, S6, S8 | Borra drafts y líneas desfasadas, poda carpetas, imprime `[OK]` por cada una | Cumplido |
| R64 | S3 | `[OK]    merge de <n>: sin drafts propios desfasados`, 0 | Cumplido |
| R65 | F2 | `git status --porcelain -- . ':!specs/1-prueba/draft'` igual | Igual |
| R66 | F3, S6c, S8c | `check` 0 tras `merge-prune` | 0 en los tres |
| R67, R68 | Inspección de `leader.md.draft` (viñeta «Draft propio desfasado»); G14 | `merge-prune` tras la neutralización y antes del merger o de `./init.sh`; detener sin abortar si no sale con 0; G14 permitido | Presente; G14 0 |
| R69 | Inspección de `sync-main.md.draft`, paso 6 | `merge-prune` antes de `./init.sh`, detener si falla | Presente |
| R70 | Inspección de `leader.md.draft`, «Cerrar el merge» | Línea `- **Drafts desfasados borrados:**` | Presente |
| R71 | Inspección de `reviewer.md.draft`, paso 9 y fila `NEEDS_HUMAN` | `check <name>` en todo merge, sección `## Draft de la feature`, `NEEDS_HUMAN` si no sale con 0 | Presente |
| R72 | S6e, S6f | Rechazo `` `<destino>`: draft pendiente en el merge (<ruta>) ``; con el borrado añadido, 0 | Cumplido |
| R73 | Inspección de `docs/enforcement.md` | «Draft propio desfasado», fila `merge-prune` y condición de R72 en «Capa 3» | Presentes |
| R74 | Inspección de `docs/protocol.md`, fila «Commit» | Incluye la condición de R72 | Presente |
| R75 | Inspección de `docs/verification.md`, punto 6 | Incluye S6-S8 y se exige también al cambiar `merge-prune` o la condición de R72 | Presente |

## Issues sugeridos

Ninguno bloqueante. Observaciones del trabajo:

| Título | Criterios de aceptación | Contradicción que lo origina |
|--------|-------------------------|------------------------------|
| El guard bloquea comandos de solo lectura por su texto | `git grep`/`grep` con un patrón que contiene `git merge --abort` o `harness.json` entre comillas, y `node -e` que solo lee `harness.json`, no se bloquean para el `implementer`; `grep -n "git merge --abort" ...` hoy se rechaza con «solo el leader puede ejecutar git merge» | Falsos positivos observados durante esta feature (patrón de texto citado en un comando de búsqueda; ver `docs/enforcement.md`, «Limitaciones conocidas») |
| `merge-command` deja carpetas vacías bajo `draft/` | Tras ejecutar la línea de promoción con `rm -- <draft>` no quedan carpetas vacías `_claude/...` bajo `specs/<name>/draft/` | `design.md` §7 fija `rm --` por archivo, con lo que quedan carpetas vacías (git no las versiona, así que no afecta a commits ni a `./init.sh`) |
