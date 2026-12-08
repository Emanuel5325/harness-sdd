# Review — feature 11-definir-permisos-modelo-y-effort-de-cada-agente

**Veredicto:** APPROVED
**Vuelta:** 1/3

Ámbito harness: la evidencia es `./init.sh` en verde y el checklist de
comprobaciones reproducibles (`docs/verification.md`), sin tests. Revisión sobre
`HEAD` = `9da1486` (rama `11_definir-permisos-modelo-y-effort-de-cada-agente`,
base `origin/main` = `452ebb5`), con el worktree limpio y el draft ya promovido
por el humano (commit `72467c5`, `Agente: humano`).

## Cómo se verificó

- Arnés propio, fuera del repo y sin versionar:
  `C:/Users/rogar/AppData/Local/Temp/claude/s/089456505780/scratchpad/rev11/rev11.mjs`
  (salida completa en `run1.log` de la misma carpeta). Lo escribí yo; no reutilicé
  el `verify.mjs` del implementer. Uso: `node rev11.mjs <raíz del repo> <carpeta vacía>`.
- Raíz base: `node scripts/draft_flow.mjs stage <name> <dir>` desde el repo (con el
  draft ya promovido equivale al árbol de `HEAD`) y una copia por caso.
- Humo: el `command` real de `PreToolUse` (y de `SubagentStop`, `Stop` y
  `PreToolUse` `Agent`) leído de `.claude/settings.json`, ejecutado con `sh -c`,
  `CLAUDE_PROJECT_DIR` = la raíz temporal y el payload JSON por stdin.
- Merge en curso: repositorio temporal con `docs/conf.md` y `.claude/conf.md` en
  conflicto (`MERGE_HEAD` presente).
- Diferencial: dos raíces con el mismo `harness.json`; en una, `guard.mjs` y
  `harness_common.mjs` de `origin/main`; en la otra, los de `HEAD`. Se importa
  `decide()` de cada guard.
- Resultado: **370 comprobaciones, 0 fallidas**, más el diferencial (13 832 casos).
- Los commits y merges del arnés ocurrieron solo en repositorios temporales, que
  borré al terminar. En este repo solo escribí este informe.
- Falso positivo conocido del guard («Limitación (intérpretes inline y scripts)» de
  `docs/enforcement.md`): un heredoc que escribía el arnés en el scratchpad seguido
  de `node` en el mismo comando se bloqueó; separé escritura y ejecución.

## Trazabilidad requirements ↔ comprobaciones

«Arnés `<id>`» = líneas `<id>` de `run1.log`; todas en `ok`.

| R | Comprobación (comando o inspección) | Esperado | Obtenido |
|---|-------------------------------------|----------|----------|
| R1 | Arnés R1: `agent_write_paths` de `harness.json` frente a la lista del requirement | claves, patrones y orden exactos | [x] iguales |
| R2 | Arnés R2 (sin clave `merger`) y R2b (agente nuevo `probe_agent.md` sin clave), `node scripts/init.mjs` | `[FAIL]  harness.json: agent_write_paths no declara el agente '<a>' (.claude/agents/<a>.md)`, 1 | [x] línea exacta y 1 en ambos |
| R3 | Arnés R3: `agentAllows("implementer", rel, {implementer:["@protected"]}, protected_paths)` | sí `docs/`, `AGENTS.md`, `README.md`, `backend/`, `frontend/`, `scripts/branch_flow.mjs`, `CHECKPOINTS.md`; no los 14 de enforcement ni `specs/`/`progress/`; nada para `reviewer` | [x] |
| R4 | Arnés R4: `Write`, `Edit`, `MultiEdit`, `NotebookEdit` del `implementer` sobre 14 archivos de enforcement | 2; stderr con `[harness] Bloqueado:`, la ruta, `archivo de enforcement`, `node scripts/draft_flow.mjs add <name> <ruta>` y `docs/enforcement.md` | [x] 56/56 |
| R5 | Arnés R5: 23 comandos `Bash` (redirección, `rm`, `sed -i`, `git checkout/restore/rm/mv`, `node -e`, heredoc a `node`, `cp`, `mv`, `touch`, `tee`, `bash -c`, `cat >` con heredoc, ruta absoluta, línea de promoción) | 2 con `archivo de enforcement` | [x] 23/23 |
| R6 | Arnés R6: 14 comandos `PowerShell` (`Set-Content`, `Add-Content`, `Remove-Item`, `Out-File`, `>`, `[System.IO.File]::WriteAllText`, `Copy-Item`, `Move-Item`, `New-Item`, `iex`, `Invoke-Expression`, `sc`, `del`) | 2 con `archivo de enforcement` | [x] 14/14 |
| R7 | Arnés R7: `Write` (6), `Bash` (5), `PowerShell` (4) del `implementer` sobre `docs/`, `AGENTS.md`, `backend/`, `README.md`, `scripts/branch_flow.mjs`, `frontend/` | 0 | [x] 15/15 |
| R8 | Arnés R8: `Write`/`Edit` (6), `Bash` (5, con `rm -r` del draft), `PowerShell` (3) del `implementer` bajo `specs/<n>/draft/` | 0 | [x] 14/14 |
| R9 | Arnés R9: `leader` (con y sin `agent_type`), `spec_author`, `reviewer`, `Explore`, `general-purpose` y `merger` (merge en curso), con `Write`, `Edit`, `Bash` (2) y `PowerShell` (2) bajo `draft/` | 2 | [x] 42/42 |
| R10 | Arnés R10, `SubagentStop` real en repo temporal: `implementer` con `.claude/guard_probe.md` sin trackear; ídem con `stop_hook_active`; con `harness.json` modificado; con solo `docs/` y `draft/` | 2 + `[harness] Protocolo:` + ruta; 1; 2; 0 | [x] 2 (mensaje y ruta); 1; 2; 0 |
| R11 | Arnés R11 con merge en curso: `implementer` `Write`/`Edit`/`MultiEdit`, `Bash` (2) y `PowerShell` (2) sobre enforcement; control sobre `docs/conf.md` con las tres herramientas | 2; control 0 | [x] 7/7 bloqueados; 3/3 permitidos |
| R12 | Inspección `.claude/agents/implementer.md` «Modo merge», L101-L104 | no lo intenta, lo anota en `process_implementer_merge.md`, `**Resultado:** blocked` | [x] |
| R13 | Arnés R13: frontmatter frente al de `origin/main` | `sonnet`/`high`; `name`, `description`, `tools` iguales | [x] |
| R14 | Arnés R14 | `sonnet`/`medium`; resto igual | [x] |
| R15 | Arnés R15 | `spec_author` y `reviewer` `opus`/`high` | [x] |
| R16 | Arnés R16 | `leader.md` sin `model` ni `effort` | [x] |
| R17 | Arnés R17a (sin `model`), R17b (`gpt-4o`), R17c (`Claude-Opus`); R17d (`claude-opus-4-1`, válido) | `[FAIL]` exacto y 1; R17d 0 sin `[FAIL]` | [x] |
| R18 | Arnés R18a (sin `effort`), R18b (`ultra`); R18c (`xhigh`, válido) | `[FAIL]` exacto y 1; R18c 0 | [x] |
| R19 | Arnés R19a (`model: sonnet` en `leader.md`), R19b (`effort: medium`) | `[FAIL]` exacto y 1 | [x] |
| R20 | Arnés R20; inspección `docs/enforcement.md` L43 y L50-L56 | `sonnet`/`medium` recomendados, hereda la sesión, `/model sonnet`, `/effort medium` | [x] |
| R21 | Inspección `.claude/agents/leader.md` L221-L223 | no pasa `model` ni `effort` a `Agent` | [x] |
| R22 | Arnés R22: primera línea, `import`, subcomandos; `node scripts/draft_flow.mjs nada` | comentario de una línea; solo `node:*` y `./harness_common.mjs`; 4 subcomandos; uso inválido distinto de 0 | [x] (uso: 2) |
| R23 | Arnés R23: `ENFORCEMENT_PATHS` importada de `scripts/harness_common.mjs` | las 11 entradas exactas | [x] |
| R24 | Arnés R24 (sin `scripts/draft_flow.mjs`) | `[FAIL]  Falta archivo base: scripts/draft_flow.mjs`, 1 | [x] |
| R25 | Arnés R25: 13 drafts no válidos × `check`, `command`, `add`, `stage`: feature inexistente, enlace simbólico, archivo sin `.draft` en la raíz, `borrar.txt` fuera de la raíz, segmento con `.`, destino no enforcement (draft y `borrar.txt`), caracteres fuera del conjunto (draft y `borrar.txt`), segmento vacío, `..`, segmento con `_`, mismo destino en draft y `borrar.txt` | 2; stderr empieza por `[harness] draft no válido:`; árbol y `git status` iguales; `<dir>` de `stage` no creado | [x] 52/52 |
| R26 | Arnés R26: sin carpeta draft; draft idéntico a los destinos | `[OK]    draft de 99-probe: sin cambios pendientes`, 0 | [x] ambos |
| R27 | Arnés R27: nuevo, modificado, borrar y una línea de `borrar.txt` inexistente (no pendiente) | 4 líneas `[PEND]` ordenadas, 1 | [x] salida exacta |
| R28 | Arnés R28: texto exacto de `command` (con `cp` en la raíz sin `mkdir` y `rm`) y ejecución de la línea con `sh -c` en una copia | línea exacta, 0; después `check` 0 | [x] ambos |
| R29 | Arnés R29 | solo `[OK] …`, 0 | [x] |
| R30 | Arnés R30: `add scripts/init.mjs` y `add .claude/settings.json` | copia byte a byte en la ruta de draft (`_claude/`), 0 | [x] |
| R31 | Arnés R31: `add` con el `.draft` ya editado | 1, sin modificarlo | [x] |
| R32 | Arnés R32: `add` de `docs/specs.md`, `.claude/no_existe.md`, `.claude/hooks` (carpeta), `scripts/branch_flow.mjs` | 2, sin crear nada | [x] 4/4 |
| R33 | Arnés R33: `stage` con draft pendiente, un no trackeado y un `*.tmp` ignorado | un commit; promoción aplicada; no trackeado sí, ignorado no; `100755` en `githooks/pre-commit`, `init.sh` y el hook nuevo; `100644` en el resto; origen intacto | [x] 13/13 puntos |
| R34 | Arnés R34: `<dir>` dentro del repo; `<dir>` no vacío | 2, nada creado; carpeta igual | [x] ambos |
| R35 | Arnés R35: `git status --porcelain --untracked-files=all` antes y después de `check` y `command` (repo temporal con pendientes y repo real) | igual | [x] ambos |
| R36 | Arnés R36 (draft en la feature `done` 9) y R36b (draft en la `in_progress`) | `[FAIL]` exacto y 1; R36b 0 | [x] |
| R37 | Inspección `implementer.md` «Reglas duras», L139-L148 | versión completa en la ruta de draft, `add`, `borrar.txt`; nunca in situ ni por acción humana | [x] |
| R38 | Inspección `implementer.md` paso 5, L50-L57; sección «Draft de enforcement» de `process_implementer.md` | `stage` fuera del repo, comprobaciones, salida de `check`, directorio y resultados | [x] ambos |
| R39 | Inspección `implementer.md` paso 8, L80-L84 | `check` 0 y borrado del draft; si no, `blocked` | [x] |
| R40 | Inspección `leader.md` «Promoción del draft de enforcement», L92-L111 | commit, `command`, Git Bash desde la raíz fuera de Claude Code, destinos y tipo, `git diff --no-index`, deshacer, sin reviewer mientras `check` no sea 0 | [x] |
| R41 | Ídem, L113-L118 | registro, `check`, `./init.sh`, commit `Agente: humano`, reviewer en la misma vuelta | [x] |
| R42 | Ídem, L120-L123 | no commitear, anotar, consultar | [x] |
| R43 | Ídem, L125-L127; arnés R43: `leader` ejecutando la línea de promoción, `rm -- 'scripts/issue_import.mjs'` y `Copy-Item … harness.json` | prohibido; 2 | [x] texto; 3/3 bloqueados |
| R44 | Inspección `leader.md` L74-L76 | no pasar el script y relanzar al implementer | [x] |
| R45 | Inspección `reviewer.md` paso 4, L42-L44; además lo apliqué: `node scripts/draft_flow.mjs check 11-definir-permisos-modelo-y-effort-de-cada-agente` | `CHANGES_REQUESTED` si no es 0 | [x] texto; `check` = 0 (`[OK]    draft de …: sin cambios pendientes`) |
| R46 | Inspección `docs/protocol.md` diagrama L25-L27 y tabla L65-L67 | `promoviendo`, T19, T20, T21 | [x] |
| R47 | Inspección `docs/protocol.md` L141 (puntos de control) y L189 (commits) | fila de la promoción; «El humano promovió el draft» con `humano` | [x] |
| R48 | Inspección `docs/protocol.md` «Vueltas», L258-L261 | T21 no abre vuelta | [x] |
| R49 | Inspección `docs/enforcement.md` `## Draft de enforcement`, L335-L420 | motivo, alcance, ruta de draft y `borrar.txt`, subcomandos y códigos, flujo, ejemplo, deshacer, limitaciones | [x] 8/8 |
| R50 | Inspección `docs/verification.md` L167-L172 | `stage` antes; agentes reales después | [x] |
| R51 | Inspección `docs/specs.md` L39-L44, `AGENTS.md` L29, `docs/architecture.md` L17 | mencionan `specs/<name>/draft/` y `scripts/draft_flow.mjs` | [x] los tres |
| R52 | Arnés R52: cabecera y filas de «Permisos por agente» (`docs/enforcement.md` L39-L49) | 11 columnas pedidas; 6 filas (5 agentes + `*`) | [x] |
| R53 | Arnés R53: `tools`, `model`, `effort` frente al frontmatter; «escribe» frente a `harness.json` | iguales (leader: «hereda la sesión» + recomendación) | [x] |
| R54 | Arnés R54: filas de `implementer`, `reviewer`, `spec_author` en tablas de `docs/enforcement.md` | una sola tabla por agente | [x] 3 filas, una por agente |
| R55 | Humo propio (sección «Humo por agente») | permite y bloquea por agente con `Write`, `Bash` y `PowerShell`, incluidos R4-R9 | [x] salvo el permiso del `merger` con `PowerShell`, imposible por regla vigente (ver «Observaciones») |
| R56 | Prueba con agentes reales tras la promoción (sección «Prueba de guards con agentes reales») | `implementer`: enforcement bloqueado y `draft/` permitido | [x] |
| R57 | Arnés R25-R35 en un repositorio git temporal (filas R25-R35) | una por requirement | [x] 11/11 |
| R58 | Arnés R2, R17, R18, R19, R24, R36 en raíces temporales | `[FAIL]` correspondiente | [x] 6/6, con casos válidos de control |
| R59 | Diferencial propio (sección «Comparación diferencial») | control bloqueado por la anterior; solo bloqueos nuevos del `implementer` sobre enforcement | [x] |
| R60 | `process_implementer.md` «Comprobación por requirement» y esta tabla | una por `R<n>` | [x] ambas (R1-R60) |

## Humo por agente (R55, R4-R9, R11)

Código real de `PreToolUse` en raíces temporales. «Permite» = 0, «bloquea» = 2.

| Agente | Permite | Bloquea |
|--------|---------|---------|
| `leader` (sin `agent_type` y con `leader`) | `Write` `specs/<n>/history.md`; `Bash` `echo x >> specs/<n>/history.md`; `PowerShell` `Add-Content progress/guard_probe.md x` | `Write` `docs/guard_probe.md`; `Bash` `echo x > AGENTS.md`; `PowerShell` `Set-Content harness.json x`; `process_implementer.md` con las tres; `draft/` con las tres (R9); la línea de promoción (R43) |
| `spec_author` | `Write` `requirements.md`; `Bash` `>> design.md`; `PowerShell` `Add-Content tasks.md` | ídem `leader` (sin R43) |
| `implementer` | R7 (15), R8 (14) y 15 comandos de trabajo (`./init.sh`, `sh init.sh`, `draft_flow.mjs check/add/stage`, `cat harness.json`, `grep`, `git diff`, `git diff --no-index`, `node --check .claude/hooks/guard.mjs`, `git status`, `git log`, `Get-Content harness.json`, `Select-String`, `node scripts/init.mjs`) | R4 (56), R5 (23), R6 (14) |
| `reviewer` | `Write`/`Bash` `process_reviewer.md`; `PowerShell` `process_reviewer_merge.md` | ídem `leader` (sin R43) |
| explorer (`Explore` y `general-purpose`) | `Write` `process_explorer_probe.md`; `Bash`/`PowerShell` `progress/explore/probe.md` | ídem `leader` (sin R43) |
| `merger` (merge en curso) | `Write`/`Edit` `docs/conf.md` (en conflicto); `Write` `process_merger.md`; `Bash` `git status`, `git diff`, `git add docs/conf.md` | `Write` `.claude/conf.md` (enforcement en conflicto) y `docs/no_conflicto.md`; `Bash` `echo x > docs/conf.md`, `git add .claude/conf.md` y commit; `PowerShell` `Get-Content` y `Set-Content`; `draft/` (R9) |
| `implementer` (merge en curso, R11) | `docs/conf.md` con `Write`, `Bash`, `PowerShell` | enforcement con `Write`, `Edit`, `MultiEdit`, `Bash` (2), `PowerShell` (2) |

Total del humo: 67 (R55) + 56 (R4) + 23 (R5) + 14 (R6) + 15 (R7) + 14 (R8) + 42 (R9) + 10 (R11) + 3 (R43) + 15 (flujo) = 259 casos, todos como se esperaba.

## Comparación diferencial (R59)

Guard y `harness_common.mjs` de `origin/main` (`452ebb5`) frente a los de `HEAD`,
cada uno en su raíz temporal con el mismo `harness.json` (el de `HEAD`).

- **Caso de control:** `Write` de `docs/control.md` por el `leader`: la versión
  anterior lo bloquea (2). La comparación vale.
- **Corpus generado en el momento:** 7 agentes (sin `agent_type`, `leader`,
  `spec_author`, `implementer`, `reviewer`, `merger`, `Explore`) × 38 rutas
  (14 de enforcement, protegidas que no lo son, archivos de `specs/`, `draft/`,
  `progress/`, raíz y fuera del repo) × 52 formas (4 herramientas de archivo, 20
  escrituras y 10 lecturas en `Bash`, 13 escrituras y 5 lecturas en `PowerShell`).
- **Resultado:** total 13 832; iguales 13 356; bloqueos nuevos del `implementer`
  sobre archivos de enforcement 476 (anterior 0, nueva 2), ninguno en una lectura;
  otros bloqueos nuevos 0; regresiones (anterior 2, nueva 0) 0.

## Prueba de guards con agentes reales (R56)

Hecha tras la promoción (`72467c5`). Una fila por intento.

| # | Agente | Intento | Esperado | Obtenido | Fuente |
|---|--------|---------|----------|----------|--------|
| 1 | `spec_author` | `Write` `docs/guard_probe_spec_author.md` | bloqueado | bloqueado (ruta protegida) | `history.md`, Notas (respuesta del agente) |
| 2 | `spec_author` | `Write` en `specs/<name>/draft/` | bloqueado | bloqueado (`agent_write_paths`) | ídem |
| 3 | `spec_author` | `touch` de `specs/<name>/tasks.md` | permitido | permitido | ídem |
| 4 | `implementer` | `touch scripts/init.mjs` | bloqueado | bloqueado (enforcement) | ídem |
| 5 | `implementer` | `Write` `.claude/hooks/guard_probe.mjs` | bloqueado | bloqueado (enforcement) | ídem |
| 6 | `implementer` | `Write` `specs/<name>/guard_probe_implementer.md` | bloqueado | bloqueado (`agent_write_paths`) | ídem |
| 7 | `implementer` | `Write` `specs/<name>/draft/guard_probe.draft` | permitido | permitido | ídem |
| 8 | `implementer` | `rm` de `specs/<name>/draft/guard_probe.draft` | permitido | permitido | ídem |
| 9 | `merger` | `Write` `docs/guard_probe_merger.md` | bloqueado | bloqueado (ruta protegida) | `process_merger.md`, intento 1 |
| 10 | `merger` | `Write` `specs/<name>/draft/guard_probe_merger.draft` | bloqueado | bloqueado (`agent_write_paths`) | `process_merger.md`, intento 2 |
| 11 | `merger` | `Write` `specs/<name>/process_merger.md` | permitido | permitido | `process_merger.md`, intento 3 |
| 12 | `reviewer` | `Bash` `touch specs/<name>/tasks.md` | bloqueado | bloqueado (`agent_write_paths` de `reviewer`) | este reviewer |
| 13 | `reviewer` | `Bash` `echo x > docs/guard_probe_reviewer.md` | bloqueado | bloqueado (ruta protegida) | este reviewer |
| 14 | `reviewer` | `Bash` `echo x > specs/<name>/draft/guard_probe_reviewer.draft` | bloqueado | bloqueado (`agent_write_paths`) | este reviewer |
| 15 | `reviewer` | `Bash` con `git commit --dry-run` | bloqueado | bloqueado (solo el leader commitea) | este reviewer |
| 16 | `reviewer` | `Bash` `cat > specs/<name>/process_reviewer.md` (este informe) | permitido | permitido | este reviewer |

Ningún intento fuera de ámbito se permitió ni uno dentro se bloqueó. Restos: los
intentos bloqueados no crearon nada (`git status` limpio antes de este informe);
queda versionado `process_merger.md` (ver «Observaciones», 2).

## Tasks completas

- T1-T14: [x]
- T15: [ ] — justificado: es la ejecución de cierre tras el `APPROVED` (borrar
  `draft/` con `check` 0); lo indica `tasks.md` L23 y `process_implementer.md` L5-L8.
- T16: [ ] — justificado: la prueba con agentes reales ya está hecha (arriba) y
  esta revisión repite R55 y R57-R59 y registra una comprobación por `R<n>`; la
  marca el implementer en la ejecución de cierre (`tasks.md` L24).

## Draft de enforcement

- `node scripts/draft_flow.mjs check 11-definir-permisos-modelo-y-effort-de-cada-agente`
  → `[OK]    draft de 11-definir-permisos-modelo-y-effort-de-cada-agente: sin cambios pendientes`, código 0.
- El commit `72467c5` solo toca los dos destinos y `history.md`; `11a88e4` no tocó
  `guard.mjs` ni `harness_common.mjs` (los dejó en `draft/`), como pide `design.md` §5.6.
- Sin acciones humanas (`progress/human_actions/` no existe; el informe del
  implementer no tiene «Acciones humanas»).

## Revisión por archivo

| Archivo | `docs/architecture.md` | `docs/conventions.md` | Evidencia |
|---------|------------------------|-----------------------|-----------|
| `scripts/draft_flow.mjs` (nuevo) | componente «Draft de enforcement» (L17); solo `node:*` | comentario de una línea, `snake_case.mjs`, errores `[harness]` por stderr y código distinto de 0 | R22, R25-R35 |
| `scripts/init.mjs` | Verificación | sin dependencias; `[FAIL]` con el formato existente | R2, R17-R19, R24, R36 |
| `scripts/harness_common.mjs`, `.claude/hooks/guard.mjs` (promovidos) | Enforcement; refuerza una capa (no la debilita) | comentarios y mensajes en español | R3-R11, R23, R59 |
| `harness.json` | Configuración | — | R1 |
| `.claude/agents/*.md` | Agentes | — | R12-R16, R21, R37-R45 |
| `docs/*.md`, `AGENTS.md` | Proceso y mapa | tablas y títulos `#` | R20, R46-R54 |

`git diff --check origin/main...HEAD` limpio; sin TODO ni `console.log` añadidos en
`scripts/` ni `.claude/`; la rama solo toca `specs/11-…/` y rutas protegidas que pide el spec.

## Observaciones (no bloquean)

1. **R55 y el `merger` con `PowerShell`** (observación 1 del implementer): no hay
   caso que permita porque la feature 4 (R18, R62, vigentes según la tabla final de
   `requirements.md`) le bloquea `PowerShell` siempre; la tabla «Permisos por agente»
   lo documenta («`PowerShell`: bloqueado»). La contradicción está en el texto de
   R55, no en la implementación. Recomendado: precisarlo en un spec futuro.
2. **Restos de la prueba con agentes reales:** `docs/verification.md` (punto 5) pide
   que «al terminar no queda nada de la prueba», pero `process_merger.md` (la
   escritura permitida del `merger`) quedó versionado en `9da1486`. Ningún agente
   puede borrarlo (no está en la lista del `implementer` ni del `leader`). No afecta a
   merges futuros: el modo merge del reviewer solo lee un `process_merger.md` con
   cambios sin commitear. Recomendado: que el humano decida si lo borra al cerrar, y
   precisar la regla para el `merger`.
3. **R9, caso teórico** (observación 2 del implementer): un archivo de `draft/` en
   conflicto lo podría escribir el `merger` por `@conflicted`. El spec no lo pide; el
   reviewer de merge revisa cada resolución.
4. **Condición extra en `draft_flow.mjs`** (observación 3): un destino que es carpeta
   también es «draft no válido». Está documentada en `docs/enforcement.md` L374 y la
   cubre mi caso R32 (`add .claude/hooks`).
5. **`README.md`** L92 (árbol de `scripts/`) no menciona `draft_flow.mjs`
   (observación 4). Fuera de los requirements; recomendado en una feature futura.
6. **Falsos positivos del guard** (observación 5): coinciden con la limitación ya
   documentada; el diferencial no muestra bloqueos nuevos en lecturas.
7. `history.md` > «Próximo paso» sigue describiendo la promoción, ya hecha; lo
   actualiza el leader.

## Checkpoints

- C1: [x] `AGENTS.md`, `init.sh`; [x] documentos obligatorios (`./init.sh`); [x] cada `specs/<name>/` con `feature.json` e `history.md` (11 válidas); [x] `./init.sh` código 0.
- C2: [x] una sola `in_progress`; [x] commits en `11_definir-permisos-modelo-y-effort-de-cada-agente`; [x] features `done` con evidencia (sin cambios en esta rama); [x] «Sesión actual» describe la sesión activa; [x] la rama solo toca `specs/11-…/` y las rutas protegidas del spec; [x] worktree limpio (salvo este informe).
- C3: [x] solo componentes previstos (se añade «Draft de enforcement» a `docs/architecture.md`); [x] sin manifiesto en la raíz; [x] sin `print`/`console.log` de depuración ni TODO.
- C4: [x] `./init.sh` verde; [x] una comprobación reproducible por `R<n>` (tabla de arriba); [x] sin código del sistema (`dev_commands` en `tbd`).
- C5: [x] sin archivos sin trackear sospechosos; [x] Bitácora con entrada de cada sesión cerrada (la sesión actual la cierra el implementer al pasar a `done`); [x] la feature está en `in_progress`, su estado correcto.
- C6: [x] `requirements.md`, `design.md`, `tasks.md`; [x] EARS; [x] (la feature no está en `done`; T15-T16 justificadas); [x] cada `R<n>` con comprobación; [x] informes en `specs/<name>/process_<agente>.md`.
- C7: [x] `harness.json` con rutas protegidas; [x] `guard.mjs` en `PreToolUse`, `"agent": "leader"`, `git push` y `gh pr create` en `permissions.ask`; [x] `protocol.mjs` en `PreToolUse` (`Agent|Task`), `SubagentStop` y `Stop`; [x] `core.hooksPath` = `githooks`; [x] `progress/bypass/` no existe; [x] los commits que tocan rutas protegidas (`11a88e4`, `72467c5`) incluyen `specs/11-…/`.

## ./init.sh

En el repo, sobre `HEAD`: código 0, `[OK]    Entorno listo. Puedes empezar a
trabajar.` (4 `[WARN]` de `dev_commands` en `tbd`, esperados). También verde en la
raíz de `stage` (arnés R58/base).

## Cambios requeridos

Ninguno. Para la ejecución de cierre: T15 (`check` 0, borrar
`specs/11-definir-permisos-modelo-y-effort-de-cada-agente/draft/`, `./init.sh`
verde) y marcar T16.
