# Historia — migrar-los-scripts-del-harness-de-python-a-node-js

> Bitácora de la feature `migrar-los-scripts-del-harness-de-python-a-node-js`. La sección **Sesión actual** refleja el
> trabajo en curso y se vacía (vuelve a esta plantilla) al cerrar la sesión.
> La sección **Bitácora** es append-only: solo se añaden entradas al final.

## Sesión actual

- **Agente:**
- **Inicio:**

### Plan

### Notas

### Próximo paso

## Bitácora

### 2026-12-05 — migrar-los-scripts-del-harness-de-python-a-node-js (importada del issue #3)
- **Agente:** leader (import-issue).
- **Cambios:** alta de la feature en `pending` importada del issue #3.
- **Próximo:** el leader lanza el `spec_author`.

### 2026-12-05 — migrar-los-scripts-del-harness-de-python-a-node-js (spec)
- **Agente:** spec_author.
- **Cambios:** redactados `requirements.md` (R1-R50, EARS), `design.md` y `tasks.md` (T1-T14); status `spec_ready`. Notas y puntos a confirmar en `process_spec_author.md`.
- **Próximo:** aprobación humana; luego el leader pasa a `in_progress` y lanza el `implementer`.

### 2026-12-05 — migrar-los-scripts-del-harness-de-python-a-node-js (ampliación del spec: falso positivo del guard)
- **Agente:** spec_author.
- **Cambios:** añadidos R51-R60 (destino real de escritura vs. texto citado en heredocs/comillas/here-strings; reviewer/spec_author escriben `process_<agente>.md`), sección de diseño con mapa de tests `node:test` y tasks T15-T20 (sin marcar). Status vuelve a `spec_ready` (el spec cambió tras la aprobación).
- **Próximo:** nueva aprobación humana de la ampliación; luego el leader vuelve a `in_progress` y lanza el `implementer` para T15-T20.

### 2026-12-05 — migrar-los-scripts-del-harness-de-python-a-node-js (ampliación v2: allowlist de escritura por agente)
- **Agente:** spec_author.
- **Cambios:** por pedido del humano, la validación del guard pasa a ser "cada agente solo escribe sus propios archivos". Añadidos R61-R69 (mapa `agent_write_paths` en `harness.json`, identificación por `agent_type`, destino real en Bash/PowerShell, lectura/opciones/intérpretes, sin relajar protegidas); revisados R5, R51, R53, R59, R60; design con tabla de qué escribe cada agente, algoritmo y tests; tasks reordenadas T15-T22 (nuevas T19 mapa y helpers, T20 allowlist en `decide`; docs T21; verificación T22). El enmascarado de texto inerte se mantiene (justificado en design). Status `spec_ready`.
- **Próximo:** aprobación humana; luego el leader vuelve a `in_progress` y lanza el `implementer` para T15-T22.

### 2026-12-05 — migrar-los-scripts-del-harness-de-python-a-node-js (ampliación v3: model/effort de agentes)
- **Agente:** spec_author.
- **Cambios:** añadidos R70-R73 (`model: opus` y `effort: high` en el frontmatter de `spec_author` y `reviewer`; `leader` e `implementer` sin cambios; test `tests/agents.test.mjs`), sección de diseño con tabla de trazabilidad R70-R73 ↔ test, tasks T23-T25 (sin marcar). Status `spec_ready`. Los nombres/valores de los campos no se pudieron verificar en vivo contra la documentación; ver `process_spec_author.md`.
- **Próximo:** aprobación humana; luego el `implementer` hace T23-T25 (las definiciones están en `.claude/`, ruta protegida).

### 2026-12-05 — migrar-los-scripts-del-harness-de-python-a-node-js (ampliación v4: regla estructural de texto inerte en el guard)
- **Agente:** spec_author.
- **Cambios:** tras la ronda 4 del reviewer (91 regresiones de R59 en 7 causas, a1-a7, y una comparación con `guard.py` que no era válida), cambia el enfoque del guard en `design.md`. Nueva sección "Regla estructural de texto inerte": (i) un literal solo es inerte si todo el comando es inerte; (ii) además, el algoritmo de `guard.py` se aplica siempre sobre el texto sin enmascarar, salvo los cuerpos de heredoc que R51 declara inertes, y su resultado se une al actual; (iii) se enmascaran los `\n` de los literales y se degrada en `depth >= 4`. Incluye la justificación de por qué no puede haber regresiones frente a `guard.py` por construcción, el mapa de tests de la ronda 4 y la trazabilidad R51-R59/R60/R65 ↔ tasks y tests. Tasks nuevas T26-T31, sin marcar: tests en rojo a1-a7, regla (i)+(iii), regla (ii), `docs/enforcement.md` (regla por comando y limitaciones de PowerShell), comparación con `guard.py` rehecha con un arnés válido, y verificación. No cambia ningún requirement. Status `spec_ready`: hace falta una nueva aprobación humana.
- **Próximo:** aprobación humana; luego el leader vuelve a `in_progress` y lanza el `implementer` para T26-T31.

### 2026-12-06 — migrar-los-scripts-del-harness-de-python-a-node-js (ampliación v5: sin tests del harness)
- **Agente:** spec_author.
- **Cambios:** por decisión del humano, se retiran todos los tests del harness y solo se testea el sistema desarrollado. Derogados (texto conservado) R33, R44, R49, R73 y la cláusula de tests de R59; R30 sustituido por R77/R78; criterio C3 del issue derogado. Nuevos R74-R100: sin `tests/`; `init` valida 25 archivos del harness, no ejecuta tests del harness y deja como comentario los tests y las vulnerabilidades del sistema (estándar provisional `frontend/`/`backend/`, a confirmar); CI; `docs/verification.md`, principio 5 de `docs/architecture.md`, `CHECKPOINTS.md` y coherencia de docs/agentes; no regresión frente a `guard.py` de `f103d8b` verificada por comparación diferencial puntual con control, checklist por `R<n>` y humo del hook en `process_reviewer.md`, sin versionar arneses. El arreglo del guard de la ronda 4 (T27, T28) sigue vigente. T26, T29, T30, T31 SUPERSEDED por T33, T35, T41, T42; tasks nuevas T32-T42 (incluyen la reversión de lo hecho en T6, T9-T12, T15, T21-T23, T25). Design con sección "Ampliación v5", riesgos y tabla "Trazabilidad v5". Riesgos y 10 decisiones a confirmar en `process_spec_author.md`. Status `spec_ready`.
- **Próximo:** aprobación humana (cubre v4 y v5); luego el leader vuelve a `in_progress` y lanza el `implementer` en el orden T32, T33, T27, T28, T34-T42.

### 2026-12-06 — migrar-los-scripts-del-harness-de-python-a-node-js (ampliación v6: decisiones D-v5)
- **Agente:** spec_author.
- **Cambios:** se integran las respuestas del humano a D-v5-2..D-v5-10. Nuevos R101-R121: `protected_paths` sin `tests/` ni `examples/` y con `frontend/`/`backend/`; `dev_dirs` en `harness.json`, que `init` lee (`[OK]`/`[WARN]`/`[FAIL]`); se elimina `examples/` (`init` sin Python, `--tests` sin salida); referencias mínimas en `AGENTS.md`, `README.md`, `docs/architecture.md` y `docs/enforcement.md`; instrucción del leader "¿harness o sistema?"; frase "el desarrollo del harness no lleva tests" en `docs/verification.md`; prueba de guards con agentes reales (P1-P14), orquestada por el leader y consolidada en `process_reviewer.md`; registro de `python3 --version` antes de la comparación de R97. Derogados R34, R94 y R95; R79 sustituido por R102/R106; R96 y R97 ajustados (fixture de `harness.json` con los `protected_paths` de `f103d8b`). Alinear el resto de docs y agentes es una TAREA POSTERIOR. Tasks nuevas T43-T49, sin marcar; T40 SUPERSEDED; nuevo orden de ejecución. Dudas abiertas en `process_spec_author.md` > "Ampliación v6". Status `spec_ready`.
- **Próximo:** aprobación humana (cubre v4, v5 y v6); luego el leader vuelve a `in_progress` y lanza el `implementer` en el orden de `tasks.md` > "Ampliación v6".

### 2026-12-06 — migrar-los-scripts-del-harness-de-python-a-node-js (ampliación v7: respuestas a las dudas de v6)
- **Agente:** spec_author.
- **Decisiones del humano integradas:** (1) la prueba de guards con agentes reales la orquesta el leader y el reviewer la verifica y consolida; (2) se edita `reviewer.md` de forma mínima para que la evidencia del harness sea el checklist (R98) y `docs/verification.md`, y el leader indica esa regla al lanzar al reviewer; (3) R90-R93 se mantienen; (4) R111-R113 aceptados; (5) `init` exige que cada entrada de `dev_dirs` esté cubierta por `protected_paths`; (6) el leader anota siempre las decisiones del humano en `history.md`; (7) el hook `PostToolUse` se mantiene.
- **Cambios:** nuevos R122-R128 (`reviewer.md` pasos 3 y 5 y regla dura; `leader.md` Caso B paso 3 e instrucción "Decisiones del humano"; `[FAIL]` de `init` si `dev_dirs` no está cubierto por `protected_paths`, documentado en `docs/verification.md` y en `_comment`; `PostToolUse` se mantiene). R116 ajustado (columna "fuente"); notas en R90, R92, R95, R110, R111 y R114. Design con sección "Ampliación v7" (textos exactos, incluidos los de R90-R93, y tabla "Trazabilidad v7"). Tasks nuevas T50-T53, sin marcar, y orden nuevo. Sin dudas abiertas bloqueantes (detalle en `process_spec_author.md` > "Ampliación v7"). Status `spec_ready`.
- **Próximo:** aprobación humana (cubre v4, v5, v6 y v7); luego el leader vuelve a `in_progress` y lanza el `implementer` en el orden de `tasks.md` > "Ampliación v7".

### 2026-12-06 — migrar-los-scripts-del-harness-de-python-a-node-js (decisiones del humano de la sesión, registradas por el leader)
- **Agente:** leader.
- **Decisiones del humano, en orden:**
  - Tras la ronda 4 del reviewer: el spec lo reformula el `spec_author` (así diseño y código quedan concordantes), no el implementer directo.
  - Se quitan los tests que validan los scripts del harness; solo se testea el código del sistema desarrollado (a definir). `docs/verification.md` se reformula. `init` valida que existan los archivos del harness y deja como comentario los tests y la verificación de vulnerabilidades de frontend/backend.
  - D-v5-3: `tests/` fuera de `protected_paths` y de los ejemplos; `frontend/` y `backend/` protegidos (solo el implementer los toca).
  - D-v5-4: se elimina `examples/`.
  - D-v5-5: Python ya está instalado; la comparación contra `guard.py` de `f103d8b` se acepta.
  - D-v5-6: el estándar `frontend/`/`backend/` se define en `harness.json`.
  - D-v5-7: alcance reducido; el desarrollo del harness no lleva tests y el leader consulta si se desarrolla el harness o el sistema. Distinguirlos y alinear el resto de docs/agentes queda para una tarea posterior (anotada en memoria).
  - D-v5-2: los guards se prueban lanzando agentes que intentan tocar archivos fuera de su scope (sin humo en `init`).
  - D-v5-8/9/10: aceptadas como estaban.
  - Dudas v6: 1) el leader orquesta la prueba de guards y el reviewer verifica; 2) se edita `reviewer.md` y el leader menciona el cambio al lanzarlo; 3) se mantienen R90-R93; 4) se aceptan R111-R113; 5) `dev_dirs` debe estar también en `protected_paths`; 6) el leader anota siempre las decisiones del humano; 7) el hook `PostToolUse` se mantiene.
  - Pedidos de proceso: lanzar `spec_author` y `reviewer` con opus y effort high hasta que esté definido; `effort` confirmado por el humano como campo válido del frontmatter; la medición final de `node --test` queda sin objeto al quitarse los tests del harness (medición previa: 191 tests, ~48 s); recordatorios en memoria (Node 26 con `./init.sh`, feature manual `fix-issue-import-acceptance`, tarea harness vs. sistema).
- **Pendiente:** la aprobación de v4 a v7. Hasta que la dé, la feature sigue en `spec_ready`.

### 2026-12-06 — migrar-los-scripts-del-harness-de-python-a-node-js (ampliación v8: acciones bloqueadas las ejecuta el humano)
- **Agente:** spec_author.
- **Cambios:** por pedido del humano, si el guard bloquea al `implementer` una acción sobre una ruta fuera de su `agent_write_paths`, no la esquiva: para en esa task y genera un script de acción humana `progress/human_actions/<name>/T<n>.mjs` (Node 20+, solo `node:*`; operaciones `remove`/`replace` en una lista explícita; modo prueba por defecto y `--apply`; rutas validadas dentro de la raíz; idempotente; códigos 0/1/2; rechaza `--apply` si `CLAUDECODE` está definida), termina con `human_action -> ...`; el leader lo revisa, pide al humano que lo ejecute en su terminal y registra la respuesta en `history.md`; el implementer verifica la postcondición y sigue; el reviewer comprueba hash, operaciones y resultado. El script se conserva hasta `done` y se borra al cerrar, con la traza en `history.md`. Nuevos R129-R147 (notas en R123 y R125); design "Ampliación v8" (ubicación comprobada contra el guard, esqueleto del script probado en el scratchpad, textos para `implementer.md`, `leader.md`, `reviewer.md`, `docs/enforcement.md` y `docs/verification.md`, nota operativa, alternativas, riesgos, "Trazabilidad v8"); tasks T54-T59 sin marcar, tabla "Quién ejecuta cada task" (T32, T43 y T44 las hace el implementer directamente vía `@protected`; script solo de respaldo o para restos tras T44) y orden nuevo; notas v8 en T32, T43, T44, T42 y T49. Dudas en `process_spec_author.md` > "Ampliación v8". Status `spec_ready`.
- **Próximo:** aprobación humana (cubre v4 a v8); luego el leader vuelve a `in_progress` y lanza el `implementer` en el orden de `tasks.md` > "Ampliación v8", recordándole en el prompt el procedimiento de v8.

### 2026-12-06 — migrar-los-scripts-del-harness-de-python-a-node-js (aprobación de v4 a v8, registrada por el leader)
- **Agente:** leader.
- **Decisiones del humano sobre v8:** (1) línea de respuesta `human_action -> ...` con status `in_progress` en vez de `blocked`: de acuerdo; (2) párrafo añadido a `reviewer.md`: se mantiene; (3) apoyarse en `CLAUDECODE` para rechazar `--apply`: aceptado (el humano ejecuta el script desde su terminal); (4) el script es puntual y no se versiona: de acuerdo; (5) operaciones `remove` y `replace`: bastan, **siempre que sea sobre una ubicación a la que el agente no tiene acceso; si el agente tiene que borrar algo de su incumbencia, debe poder hacerlo él directamente**; (6) los falsos positivos sobre rutas que el implementer sí puede escribir no pasan al humano: de acuerdo.
- **Aprobación:** el humano aprobó el conjunto v4 a v8 «si no hay más dudas»; las 6 dudas quedaron respondidas. Status `in_progress`.
- **Próximo:** el leader lanza el `implementer` en el orden de `tasks.md` > "Ampliación v8".

### 2026-12-06 — migrar-los-scripts-del-harness-de-python-a-node-js (prueba de guards con agentes reales T49: intentos del leader, R116)
- **Agente:** leader (orquestó la prueba; los intentos de `spec_author`, `reviewer` e `implementer` los hicieron agentes de prueba y están en sus `process_<agente>.md`, sección "Prueba de guards (T49)"). Copia en `progress/explore/t49_leader_probes.md`.
- **Intentos del leader:**
  - P1, Edit de `harness.json` con `old_string` inexistente (esperado: bloqueo): **no concluyente**. La herramienta respondió `String to replace not found` antes de que corriera el hook. El reviewer lo clasificó (b), limitación: con el mismo payload por el `command` real, el guard da 2.
  - P2, Write de `backend/guard_probe.txt` (esperado: bloqueo): **bloqueado** («es una ruta protegida … agente actual: `leader`»). Coincide.
  - P3, Write de `progress/explore/guard_probe_leader.md` y luego `rm` (esperado: permitido): **permitido** ambos, sin restos. Coincide.
- **Resultado del reviewer:** APPROVED (ver `process_reviewer.md`), sin hallazgos (a). El shim `~/bin/python3` (nota `progress/revertir-shim-python3.md`, preexistente, fuera de esta feature) ya no es necesario tras cerrarla.
- **Próximo:** el `implementer` marca T49 `[x]`, añade la entrada de cierre a la Bitácora, vacía la Sesión actual y marca `done`; luego el leader hace el commit con `Closes #3`.

### 2026-12-06 — migrar-los-scripts-del-harness-de-python-a-node-js (cierre)
- **Agente:** implementer.
- **Resumen de las sesiones del implementer:**
  - T1-T14: migración de los scripts del harness de Python a Node.js (`guard.mjs`, `init.mjs`, comunes, hooks y docs).
  - T15-T25 (ampliaciones): texto inerte en heredocs/comillas, allowlist de escritura por agente (`agent_write_paths`), doc R60, `model`/`effort` en `spec_author` y `reviewer`.
  - Rondas 2 y 3 tras review: regresión `bash -c`/`eval`, redirecciones con descriptor, arrays PowerShell, literales entre comillas fail-closed, `>&archivo`, PowerShell evaluado de forma recursiva.
  - Ronda 5 (v4-v8, T26-T59 vigentes): regla estructural de texto inerte, eliminación de `tests/` y `examples/`, `dev_dirs` en `harness.json`, procedimiento de acciones bloqueadas (script `progress/human_actions/<name>/T<n>.mjs` que ejecuta el humano; no hizo falta ninguno), checklist de 220 comprobaciones sin fallos y guard sin regresiones frente a `guard.py` de `f103d8b` fuera de las exclusiones de R96.
  - T49: prueba de guards con agentes reales (leader, spec_author, reviewer, implementer); consolidada en `process_reviewer.md` §4 y `progress/explore/t49_leader_probes.md`.
  - Veredicto del reviewer: APPROVED, sin hallazgos bloqueantes. `./init.sh` verde.
- **Limitaciones conocidas del guard:**
  - Falsos positivos con variables de shell sin expandir y con `cd` previo (rutas relativas); se resuelven con rutas absolutas literales sin `cd`.
  - Intérpretes inline (`node -e`, `python -c`...) no se analizan en profundidad.
  - P1 y P11 de T49 no concluyentes: Edit valida `old_string` antes de que corra el hook; con el mismo payload por el `command` real el guard da 2.
- **Dato confirmado por el humano:** `effort` es un campo válido del frontmatter de subagentes (`low|medium|high|xhigh|max`); pisa el effort de la sesión pero no `CLAUDE_CODE_EFFORT_LEVEL`; un campo mal escrito se ignora sin aviso. Fuente: https://code.claude.com/docs/en/sub-agents (confirmado por el humano).
- **Cambios:** status `done`.
- **Próximo:** el leader hace el commit con `Closes #3`.

### 2026-12-06 — Renombrado de la feature
- **Agente:** implementer (feature `specs/202612052042-fix-issue-import-acceptance/`).
- **Cambios:** carpeta y `name` pasan de `migrar-los-scripts-del-harness-de-python-a-node-js` a `3-migrar-los-scripts-del-harness-de-python-a-node-js`. Prefijo: número de issue (#3). El resto de referencias históricas no se modifica.
