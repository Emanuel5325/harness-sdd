# Implementación — feature 11-definir-permisos-modelo-y-effort-de-cada-agente

**Resultado:** done

Ejecución de cierre tras el `APPROVED` de la vuelta 1/3 (no abre vuelta). T1-T16
en `[x]` y feature en `done`. Las secciones que siguen a «Cierre» son el registro
de la vuelta 1/3, anterior a la promoción.

## Cierre

| Paso | Resultado |
|------|-----------|
| `node scripts/draft_flow.mjs check <name>` antes de borrar | `[OK]` sin cambios pendientes, código 0 |
| Borrado de `specs/<name>/draft/` (T15) | `guard.mjs.draft` y `harness_common.mjs.draft` borrados |
| `./init.sh` tras el borrado | código 0 |
| T16 | marcada: prueba con agentes reales en `history.md` y `process_reviewer.md`; el reviewer repitió R55 y R57-R59 |
| `feature.json` | `"status": "done"` |
| `history.md` | entrada en la Bitácora con las intervenciones del humano; «Sesión actual» en plantilla |
| `progress/human_actions/<name>/` | no existe: nada que borrar |
| `process_merger.md` | sin tocar |

`./init.sh` con la feature ya en `done`: código 0,
`[OK]    Entorno listo. Puedes empezar a trabajar.` (4 `[WARN]` de `dev_commands`
en `tbd`).

## Promoción (ejecutada por el humano, commit `72467c5`)

En su terminal de **Git Bash**, desde la raíz del repo
(`G:/proyectos/github/11-permisos-modelo-effort-de-agentes`) y fuera de Claude Code,
después del commit del implementer:

```bash
mkdir -p -- '.claude/hooks' && cp -- 'specs/11-definir-permisos-modelo-y-effort-de-cada-agente/draft/_claude/hooks/guard.mjs.draft' '.claude/hooks/guard.mjs' && mkdir -p -- 'scripts' && cp -- 'specs/11-definir-permisos-modelo-y-effort-de-cada-agente/draft/scripts/harness_common.mjs.draft' 'scripts/harness_common.mjs' && node scripts/draft_flow.mjs check '11-definir-permisos-modelo-y-effort-de-cada-agente'
```

**Qué hace:** copia dos archivos y comprueba el resultado. Debe terminar con
`[OK]    draft de ...: sin cambios pendientes`.

| Destino | Tipo | Cambio |
|---------|------|--------|
| `.claude/hooks/guard.mjs` | modificado | Bloquea al `implementer` los archivos de enforcement (herramientas de archivo, `Bash` y `PowerShell`) |
| `scripts/harness_common.mjs` | modificado | `ENFORCEMENT_PATHS` suma `scripts/draft_flow.mjs`; `@protected` excluye enforcement |

**Ver las diferencias antes:**

```bash
git diff --no-index -- .claude/hooks/guard.mjs specs/11-definir-permisos-modelo-y-effort-de-cada-agente/draft/_claude/hooks/guard.mjs.draft
git diff --no-index -- scripts/harness_common.mjs specs/11-definir-permisos-modelo-y-effort-de-cada-agente/draft/scripts/harness_common.mjs.draft
```

**Deshacer (antes del commit de la promoción):**
`git checkout -- .claude/hooks/guard.mjs scripts/harness_common.mjs`

**Después de ejecutarlo:** el leader registra la intervención, ejecuta `check` y
`./init.sh`, commitea los dos destinos y `history.md` con `Agente: humano` y lanza al
reviewer (misma vuelta). Quedan pendientes T16 (prueba con agentes reales y
repetición del reviewer) y T15 (borrar `draft/` en el cierre); ambas se marcan en la
ejecución de cierre, tras el `APPROVED`.

## Draft de enforcement

Salida de `node scripts/draft_flow.mjs check <name>` en el repo (código 1):

```text
[PEND]  .claude/hooks/guard.mjs (modificado)
[PEND]  scripts/harness_common.mjs (modificado)
```

Directorio de `stage`:
`C:/Users/rogar/AppData/Local/Temp/claude/s/089456505780/scratchpad/f11-AjzT5h/stage`

Arnés (fuera del repo, no versionado):
`C:/Users/rogar/AppData/Local/Temp/claude/s/089456505780/scratchpad/verify.mjs`, con
su salida completa en `verify.log` de la misma carpeta. Se ejecuta con
`node <arnés> <raíz del repo>`.

| Comprobación en la raíz de `stage` | Resultado |
|------------------------------------|-----------|
| `check` dentro de la raíz | código 0, sin pendientes |
| `sh init.sh` | verde |
| `init` con defectos provocados (R2, R17-R19, R24, R36) | `[FAIL]` exacto y código 1 en cada caso |
| Humo del `command` real de `PreToolUse` por agente (R4-R9, R11, R55) | como se esperaba |
| Hook de protocolo: `PreToolUse` `Agent`, `SubagentStop`, `Stop` (R10) | como se esperaba |
| `draft_flow.mjs` en repos temporales (R22, R25-R35) | como se esperaba |
| Comparación diferencial `origin/main` frente a la nueva (R59) | total 5985; control bloqueado por la versión anterior; bloqueos nuevos del implementer sobre enforcement 351; otros bloqueos nuevos 0; regresiones 0 |
| **Total** | **242 comprobaciones, 0 fallidas** |

## Archivos tocados

| Archivo | Cambio |
|---------|--------|
| `harness.json` | `specs/*/draft/` en `implementer` |
| `scripts/draft_flow.mjs` | nuevo |
| `scripts/init.mjs` | `parseFrontmatter`, `checkAgents`, archivo base, draft en `done` |
| `.claude/agents/implementer.md` | `model`/`effort`, reglas del draft, modo merge, cierre |
| `.claude/agents/merger.md` | `model`/`effort` |
| `.claude/agents/leader.md` | promoción, `Agent` sin `model`/`effort`, acciones humanas, lista de enforcement |
| `.claude/agents/reviewer.md` | `check` |
| `docs/protocol.md`, `docs/enforcement.md`, `docs/verification.md`, `docs/specs.md`, `docs/architecture.md`, `AGENTS.md` | documentación |
| `specs/<name>/draft/` | `guard.mjs.draft` y `harness_common.mjs.draft` |
| `specs/<name>/{tasks,history,process_implementer}.md` | estado |

## Comprobación por requirement

«Arnés Rn» son las líneas `ok Rn ...` de `verify.log`.

| R | Comprobación | Esperado | Obtenido |
|---|--------------|----------|----------|
| R1 | Arnés R1: compara `agent_write_paths` | claves, patrones y orden exactos | igual |
| R2 | Arnés R2: agente sin clave | `[FAIL]` exacto, código 1 | igual |
| R3 | Arnés R3: `agentAllows` solo con `@protected` | sí protegidas, no enforcement | igual |
| R4 | Arnés R4: `Write`/`Edit`/`MultiEdit`/`NotebookEdit` y mensaje | código 2 y mensaje | igual |
| R5 | Arnés R5: redirecciones, `rm`, `sed -i`, `git`, `node -e`, heredoc, `bash -c` | código 2 | igual |
| R6 | Arnés R6: cmdlets, redirección, .NET, `iex` | código 2 | igual |
| R7 | Arnés R7: `docs/`, `AGENTS.md`, `backend/` | código 0 | igual |
| R8 | Arnés R8: escritura bajo `draft/` | código 0 | igual |
| R9 | Arnés R9: los otros 5 agentes sobre `draft/` | código 2 | igual |
| R10 | Arnés R10: `SubagentStop` con `.claude/x`, y con `stop_hook_active` | 2 con `[harness] Protocolo:` y la ruta; 1 | igual |
| R11 | Arnés R11: merge en curso en repo temporal | código 2 | igual |
| R12 | Inspección de `implementer.md` > «Modo merge» | `blocked` si exige enforcement | presente |
| R13 | Arnés R13 | `sonnet`/`high`, resto sin cambios | igual |
| R14 | Arnés R14 | `sonnet`/`medium`, resto sin cambios | igual |
| R15 | Arnés R15 | `opus`/`high` | igual |
| R16 | Arnés R16 | leader sin `model` ni `effort` | igual |
| R17 | Arnés R17 (ausente, no válido, id válido) | `[FAIL]` o pasa | igual |
| R18 | Arnés R18 | `[FAIL]` exacto | igual |
| R19 | Arnés R19 | `[FAIL]` exacto | igual |
| R20 | Inspección de `enforcement.md` > «Permisos por agente» | `sonnet`/`medium`, herencia, `/model`, `/effort` | presente |
| R21 | Inspección de `leader.md` > «Lanzar agentes e informes» | no pasa `model` ni `effort` | presente |
| R22 | Arnés R22 y cabecera del script | subcomandos, imports permitidos | igual |
| R23 | Arnés R23 (sobre el draft) | lista exacta | igual |
| R24 | Arnés R24 | `[FAIL]` exacto | igual |
| R25 | Arnés R25: 12 casos del requirement más destino carpeta, con los 4 subcomandos | código 2, prefijo, nada cambia | igual |
| R26 | Arnés R26 | `[OK]`, código 0 | igual |
| R27 | Arnés R27 | `[PEND]` ordenados, código 1 | igual |
| R28 | Arnés R28: texto exacto, destino en raíz y ejecución en copia temporal | línea exacta; `check` 0 | igual |
| R29 | Arnés R29 | sin comando, código 0 | igual |
| R30 | Arnés R30 | copia, código 0 | igual |
| R31 | Arnés R31 | código 1 sin modificar | igual |
| R32 | Arnés R32 | código 2 sin crear | igual |
| R33 | Arnés R33: un commit, contenido, ignorados, modos | como el requirement | igual |
| R34 | Arnés R34 | código 2 sin crear | igual |
| R35 | Arnés R35 (repo real y temporal) | `git status` igual | igual |
| R36 | Arnés R36 | `[FAIL]` exacto | igual |
| R37 | Inspección de `implementer.md` > «Reglas duras» | regla del draft y borrado; sin acción humana | presente |
| R38 | Inspección de `implementer.md`, paso 5 | `stage` y sección «Draft de enforcement» | presente |
| R39 | Inspección del paso 8; arnés `cierre` (`rm -r` del draft permitido) | `check` 0 y borrado | presente |
| R40 | Inspección de `leader.md` > «Promoción del draft de enforcement» | commit, `command`, petición, diff, deshacer, sin reviewer | presente |
| R41 | Ídem | registro, `check`, `init`, commit `humano`, reviewer | presente |
| R42 | Ídem | no commitear, anotar, consultar | presente |
| R43 | Ídem; arnés R43 (`cp` del leader bloqueado) | prohibido | presente, código 2 |
| R44 | Inspección de `leader.md` > «Acciones que el guard bloquea» | no pasar el script, relanzar | presente |
| R45 | Inspección de `reviewer.md`, paso 4 | `CHANGES_REQUESTED` | presente |
| R46 | Inspección de `protocol.md` > diagrama y tabla | `promoviendo`, T19-T21 | presente |
| R47 | Inspección de «Puntos de control» y «Commits» | filas nuevas | presentes |
| R48 | Inspección de «Vueltas» | T21 no abre vuelta | presente |
| R49 | Inspección de `enforcement.md` > `## Draft de enforcement` | todos los puntos | presente |
| R50 | Inspección de `verification.md` | `stage` antes, agentes reales después | presente |
| R51 | Inspección de `specs.md`, `AGENTS.md`, `architecture.md` | mencionan `draft/` y `draft_flow.mjs` | presentes |
| R52 | Arnés R52 | una fila por agente y `*`, columnas pedidas | igual |
| R53 | Arnés R53 | coincide con frontmatter y `harness.json` | igual |
| R54 | Arnés R54 | solo una tabla por agente | igual |
| R55 | Arnés R55 (del implementer; el registro del reviewer es suyo) | permite y bloquea por agente y herramienta | igual, salvo la observación 1 |
| R56 | Pendiente: prueba con agentes reales tras la promoción (T16) | bloqueo en enforcement, permiso en `draft/` | no ejecutada |
| R57 | Arnés R25-R35 (el reviewer la repite) | una por requirement | ejecutada |
| R58 | Arnés R2, R17-R19, R24, R36 (el reviewer la repite) | `[FAIL]` en cada una | ejecutada |
| R59 | Arnés R59 (el reviewer la repite) | solo bloqueos nuevos del implementer | igual |
| R60 | Esta tabla; la del reviewer queda pendiente | una por `R<n>` | cumplida en este informe |

## Observaciones para el leader y el reviewer

1. **R55 y el `merger` con `PowerShell`:** no existe caso que permita, porque la
   feature 4 le bloquea `PowerShell` siempre. Solo está el caso que bloquea.
2. **R9, caso teórico:** si un archivo de `draft/` quedara en conflicto en un merge,
   `@conflicted` permitiría al `merger` escribirlo. No se añadió regla (el diseño no
   la pide).
3. **Condición añadida en `draft_flow.mjs`:** un destino que es una carpeta también
   es «draft no válido» (R25 no lo lista; sin ella el script fallaría al leerlo).
4. **`README.md`** (árbol de `scripts/`) no menciona `draft_flow.mjs`: no está en
   las tasks y no se tocó.
5. **Falsos positivos del guard actual**, con destino real en el scratchpad, fuera
   del repo: una redirección relativa tras `cd` (repetida con ruta absoluta) y un
   `node -e` que editaba el arnés (hecho después con `Edit`).
6. La sesión en curso puede tener cargado el `leader.md` anterior: para la
   promoción rige la sección nueva (`design.md` §5.6). Con los `model`/`effort` ya
   en el frontmatter, el leader no los pasa al lanzar al reviewer (R21).
7. `./init.sh` en el repo: verde antes de la promoción.
