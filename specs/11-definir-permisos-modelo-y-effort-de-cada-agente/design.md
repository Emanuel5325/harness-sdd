# Design — 11-definir-permisos-modelo-y-effort-de-cada-agente

> Ámbito: harness. Evidencia por comprobaciones reproducibles
> (`docs/verification.md`). Las decisiones marcadas «Q<n>» esperan al humano
> (`process_spec_author.md`).

## 1. Estado de partida

| Criterio | Ya existe | Falta |
|----------|-----------|-------|
| C1 Escritura por agente | `agent_write_paths` + guard + `SubagentStop` (feature 3 R61-R69; 4 R80; 9) | Que `init` exija una clave por agente (R2); cerrar el hueco del `implementer` sobre enforcement (R3-R12) |
| C2 `model`/`effort` | `spec_author` y `reviewer` con `opus`/`high` (feature 3 R70, R71) | `implementer`, `merger`; recomendación del leader; comprobación en `init` |
| C3 PowerShell | Resuelto en la feature 3 (R11-R16, R58, R65-R67) | Nada propio; la regla nueva también en PowerShell (R6) |
| C4 Draft | Nada | Todo el bloque D (propuesta, Q1/Q2) |
| C5 Tabla | Dos tablas parciales en `docs/enforcement.md` (una abrevia patrones e ignora `feature.json`/`history.md` del `spec_author`) | Una tabla única y completa |
| C6 Tests | El harness no tiene tests (feature 3 R74) | Checklist reproducible (Q3) |

**El hueco real.** El `implementer` puede escribir todo `@protected`, que incluye
`.claude/hooks/guard.mjs`, `scripts/harness_common.mjs` (lo importa el guard),
`.claude/settings.json` y `harness.json` (su propia lista). El guard se ejecuta como
proceso nuevo en cada llamada (`command` de `PreToolUse` en `.claude/settings.json`),
así que un cambio en él rige desde la llamada siguiente, también para el propio
implementer: puede ampliarse permisos o dejar el harness bloqueado a mitad de
sesión. El de `settings.json` también se recarga en caliente (ver §2).

## 2. Qué admite Claude Code (verificado y no verificado)

Fuente consultada: el changelog local de Claude Code **2.1.339**
(`~/.claude/cache/changelog.md`, versión instalada en esta máquina). No hay
documentación de referencia de subagentes en el disco; no se consultó la web.

**Verificado (entradas del changelog):**

- `model:` en el frontmatter de subagentes: acepta alias (`sonnet`, `opus`, `haiku`)
  y los mismos valores que `--model`, incluidos ids completos («Fixed full model IDs
  ... being silently ignored in agent frontmatter `model:` field ... agents now accept
  the same model values as `--model`»).
- `effort:` en el frontmatter de subagentes («Fixed `effort:` frontmatter on custom
  commands, skills, and subagents being ignored...»; «status bar ... effort level
  applied by skill/agent `effort:` frontmatter»).
- Niveles de effort: `low`, `medium`, `high`, `xhigh`, `max` (`xhigh` solo en algunos
  modelos; «other models fall back to `high`»).
- Un subagente con modelo distinto del de la sesión **no hereda el effort de la
  sesión**: usa el guardado para ese modelo o su valor por defecto. Por eso conviene
  declarar siempre `model` **y** `effort`.
- El ajuste `agent` de `settings.json` configura el hilo principal «with a specific
  agent's system prompt, tool restrictions, and model»: si `leader.md` declarara
  `model`, la sesión principal lo usaría.
- `CLAUDE_CODE_SUBAGENT_MODEL` queda por debajo del `model:` del frontmatter y del
  modelo explícito por lanzamiento. La herramienta `Agent` tiene parámetro `effort`.
- Otros campos existentes (no se usan): `disallowedTools`, `permissionMode`,
  `maxTurns`, `skills`, `mcpServers`, `hooks`, `memory`, `background`, `isolation`,
  `initialPrompt`, `omitClaudeMd`, `autoCompactWindow`, `color`.
- Recarga en caliente de la configuración: existe el evento de hook `ConfigChange`
  («fires when configuration files change during a session ... optional blocking of
  settings changes») y «settings hot-reload».
- Los `CLAUDE.md` anidados se cargan al acceder a archivos de su subárbol («rules and
  nested CLAUDE.md files loaded on file access»).

**No verificado (se declara, no se da por hecho):**

- Si el hilo principal con `"agent": "leader"` aplica también el `effort:` del
  frontmatter (el changelog solo nombra el modelo).
- La precedencia entre los parámetros `model`/`effort` de la herramienta `Agent` y el
  frontmatter (de ahí R21: el leader no los pasa).
- Si un cambio en `.claude/agents/*.md` se aplica a la sesión en curso sin reiniciar.
- Si un `.claude/` anidado bajo `specs/` provoca descubrimiento de skills o avisos de
  permisos (de ahí el `_` de la ruta de draft, §5.3).

## 3. Modelos y effort (C2)

| Agente | Sugerencia del issue | Propuesta | Motivo |
|--------|----------------------|-----------|--------|
| `leader` | sonnet / medium | **De acuerdo** (recomendación documentada, no frontmatter) | Muchos turnos cortos de orquestación; lo crítico (worktree limpio, vueltas, commits solo del leader, pre-commit, CI) lo imponen hooks. Sin frontmatter el humano lo elige con `/model` y `/effort` (Q5) |
| `spec_author` | opus / high | **De acuerdo** (ya está) | El spec determina todo lo demás; textos largos y trazabilidad |
| `implementer` | sonnet / high | **De acuerdo**, con observación (Q4) | Sonnet con high rinde bien en código; en este repo toca un guard heurístico de 1200 líneas y cada vuelta perdida cuesta implementer + reviewer (máximo 3). Si las vueltas suben, valorar `opus` para features que cambian el guard |
| `reviewer` | opus / high | **De acuerdo** (ya está) | Es la puerta de calidad; tiene que encontrar lo que el implementer no vio |
| `merger` | sonnet / medium | **De acuerdo** | Tarea acotada (combinar dos lados, comandos en lista blanca) y el reviewer revisa todo merge |

Se usan alias (`sonnet`, `opus`) y no ids completos: siguen al último modelo de cada
familia sin tocar los agentes; el coste es menos reproducibilidad. No se recomienda
`xhigh`/`max`: coste y disponibilidad por modelo.

`init` comprueba el frontmatter (R17-R19) para que la regla sea impuesta y no solo
escrita (`docs/architecture.md`, principio 3). El leader queda sin `model`/`effort`
(R16, R19) porque el criterio dice que hereda los del chat.

## 4. Permisos (C1)

### 4.1 `scripts/harness_common.mjs`

- `ENFORCEMENT_PATHS`: se añade `scripts/draft_flow.mjs` (R23). Lo que genera la línea
  que ejecuta el humano y lo que la comprueba no debe poder cambiarlo in situ el
  implementer.
- `agentAllows(agent, rel, map, protectedPaths, conflicted)`: `@protected` pasa a ser
  `isProtected(rel, protectedPaths) && !isEnforcement(rel)` (R3). Como lo usan el
  guard (archivos y destinos de `Bash`/`PowerShell`) y el hook de protocolo
  (`SubagentStop`, línea `protectedOk && agentAllows(...)`), R10 sale sin tocar
  `protocol.mjs`. Además, el leader solo commitea lo que está en la lista del agente
  que terminó (`docs/protocol.md`, «Qué entra en el índice»): un cambio de
  enforcement que deje el implementer ya no se commitea sin consultar al humano.
- No se añaden aquí las funciones de correspondencia del draft: viven en
  `draft_flow.mjs` (§5.4). Así `draft_flow.mjs`, que se escribe in situ antes de la
  promoción (§5.6), no depende de una versión de `harness_common.mjs` que todavía no
  está activa, y el guard no necesita importarlas (su mensaje nombra el subcomando
  `add`, no la ruta de draft).

### 4.2 `.claude/hooks/guard.mjs`, `decide()`

- Herramientas de archivo: si `CODE_WRITERS.has(agent)` e `isEnforcement(rel)`,
  bloquea con `enforcementMessage(rel)` (R4) **antes** de la comprobación de
  `agent_write_paths`, para que el mensaje explique el draft y no dependa de que
  exista el mapa.
- `Bash`/`PowerShell`: para `CODE_WRITERS`, `bashProtectedTargets(command,
  ENFORCEMENT_PATHS, root)` / `powershellProtectedTargets(...)`; si hay aciertos,
  bloquea (R5, R6). Reutiliza el análisis existente (incluido el algoritmo original
  unido), así que hereda sus falsos positivos: `cp .claude/x specs/...` se bloquea
  porque el algoritmo original cuenta también el origen de `cp`. Por eso existe
  `draft_flow.mjs add`.
- Merge en curso: no hay excepción (R11). El merger no cambia.
- Mensaje (R4):
  `[harness] Bloqueado: \`<ruta>\` es un archivo de enforcement: ningún agente lo modifica en su sitio. Escribe su versión en el draft de la feature (node scripts/draft_flow.mjs add <name> <ruta>) y el humano la promueve (docs/enforcement.md, «Draft de enforcement»).`
  (`<ruta>` es la ruta bloqueada; `<name>` queda literal: el guard no sabe la feature.)

### 4.3 `scripts/init.mjs`

Funciones nuevas: `parseFrontmatter(text)` → objeto `clave → valor` del bloque
`---` inicial (líneas `clave: valor`, sin YAML anidado); `checkAgents(r)` → R2,
R17-R19; en la validación de features, R36. `BASE_FILES` añade
`scripts/draft_flow.mjs` (R24).

## 5. Draft de los archivos de enforcement (C4)

### 5.1 Análisis

Riesgos que ataca: (a) el implementer cambia en caliente las reglas que lo
controlan; (b) un error en el guard deja el harness bloqueado a mitad de sesión;
(c) se activan reglas que ningún humano vio. El draft separa **escribir** una regla
de **activarla**: el implementer solo escribe en `specs/<name>/draft/`; la
activación es una promoción que ejecuta el humano.

### 5.2 Comparación con las acciones humanas por script

| Aspecto | Acción humana (`progress/human_actions/<name>/T<n>.mjs`) | Promoción del draft (propuesta) |
|---------|----------------------------------------------------------|--------------------------------|
| Cuándo | El guard bloqueó al implementer en una ruta fuera de su lista | Siempre que la feature cambia un archivo de enforcement |
| Qué cambia | `remove`, `replace` (texto exacto) y `move` | Archivos completos (nuevo o reemplazo) y borrados |
| Artefacto | Script `.mjs` generado por el implementer, distinto en cada caso | Archivos de draft + línea generada por `draft_flow.mjs command`, siempre igual de forma |
| Ejecución | `node <script>` (prueba) y `--apply`, rechaza `CLAUDECODE` | Línea de Git Bash (`mkdir -p`, `cp`, `rm`) + `check` al final |
| Revisión | Leader revisa `OPERATIONS`; reviewer hash y operaciones | Humano ve destinos y diferencias (`git diff --no-index`); `check` byte a byte; reviewer |
| Ningún agente puede ejecutarlo | Por instrucción y `CLAUDECODE` | Por el guard: `cp`/`rm` sobre enforcement se bloquea a todos |
| Momento | Durante la implementación (estado `accion_humana`) | Entre implementer y reviewer (estado `promoviendo`) |

Conclusión: son dos mecanismos para dos casos. El de acciones humanas sigue para
rutas no protegidas fuera de la lista del implementer; para enforcement se usa solo
el draft (R37, R44). La propuesta del humano (copia manual con un comando de Git
Bash) encaja: copiar archivos completos no necesita el contrato de `replace`, y la
línea es legible antes de ejecutarla. Lo que aporta el script `draft_flow.mjs` es
que la línea no la redacta un agente (sin erratas ni rutas inventadas) y que hay una
comprobación objetiva antes y después (`check`).

### 5.3 Forma del draft

```
specs/<name>/draft/
├── _claude/hooks/guard.mjs.draft      → .claude/hooks/guard.mjs
├── scripts/harness_common.mjs.draft   → scripts/harness_common.mjs
├── harness.json.draft                 → harness.json
└── borrar.txt                         → una ruta de destino por línea (opcional)
```

- **Sufijo `.draft`:** un `CLAUDE.md`, un agente `.md`, un `settings.json` o un hook
  del draft no se cargan como tales (Claude Code carga `CLAUDE.md` anidados al leer su
  subárbol), y un `.mjs` del draft no se puede importar por error.
- **`_` en lugar del `.` inicial de segmento:** evita carpetas ocultas (`rg`, y por
  tanto `Grep`, las salta por defecto: el reviewer no vería el draft) y un `.claude/`
  anidado. Ningún archivo de enforcement tiene un segmento que empiece por `_`, así
  que la correspondencia es biyectiva (R25 lo exige).
- **Alcance (Q2):** `ENFORCEMENT_PATHS`, no solo `.claude/`, `harness.json` y
  `githooks/` del criterio: `scripts/harness_common.mjs` lo importa el guard e
  `init.mjs` lo ejecutan los hooks `PostToolUse` y `Stop`, así que también se aplican
  en caliente. Las demás rutas protegidas (`docs/`, `AGENTS.md`, `README.md`,
  `frontend/`, `backend/`, `scripts/branch_flow.mjs`) se siguen editando in situ.

### 5.4 `scripts/draft_flow.mjs`

```text
node scripts/draft_flow.mjs check   <name>          0 sin pendientes · 1 pendientes · 2 draft no válido
node scripts/draft_flow.mjs command <name>          0 (imprime la línea o «sin cambios pendientes») · 2
node scripts/draft_flow.mjs add     <name> <ruta>   0 copiado · 1 ya existe · 2 ruta no válida
node scripts/draft_flow.mjs stage   <name> <dir>    0 raíz creada · 2 <dir> no válido · 1 fallo de git
```

- Funciones exportadas: `draftPathFor(name, rel)` → ruta de draft;
  `draftDestination(name, draftRel)` → destino o `null` si no es archivo de draft.
- Funciones internas: `validateDraft(root, name)` → `{ files: [{draft, dest}], deletions, errors }`;
  `pending(root, draft)` → `[{dest, kind: "nuevo"|"modificado"|"borrar"}]`;
  `promotionCommand(name, pending)` → string; `stage(root, name, dir)`.
- Comparación byte a byte (`fs.readFileSync` + `Buffer.equals`).
- `stage`: `git ls-files -z --cached --others --exclude-standard` en la raíz, copia
  de cada archivo existente a `<dir>`, promoción aplicada en `<dir>`, `git init -q`,
  `git add -A`, `git update-index --chmod=+x` para los modos `100755` del índice de
  origen (`git ls-files -s`) y los destinos nuevos bajo `githooks/`, y
  `git -c user.name=harness -c user.email=harness@localhost commit -q --no-verify`.
  Usa `node:child_process` solo para `git`, como `init.mjs` y `branch_flow.mjs`.
- Errores por stderr con `[harness]`; ningún subcomando lee la red ni pide entrada.

Ejemplo de línea de promoción (una sola línea, para pegar en Git Bash):

```bash
mkdir -p -- '.claude/hooks' && cp -- 'specs/12-x/draft/_claude/hooks/guard.mjs.draft' '.claude/hooks/guard.mjs' && cp -- 'specs/12-x/draft/harness.json.draft' 'harness.json' && rm -- 'scripts/viejo.mjs' && node scripts/draft_flow.mjs check '12-x'
```

Deshacer (antes del commit): `git checkout -- <rutas modificadas o borradas>` y
borrar a mano los destinos nuevos.

### 5.5 Flujo (Q1: promoción antes del reviewer)

```
implementando ──implementer done, check 1──▶ promoviendo ──humano promueve, check 0, init verde──▶ revisando
      ▲                                           │
      └───────humano rechaza o check ≠ 0──────────┘
```

1. El implementer escribe el draft, crea una raíz con `stage`, verifica allí (init,
   humo, diferencial) y termina `done` con la sección «Draft de enforcement» (R38).
2. El leader commitea, ve `check` = 1, ejecuta `command` y pide al humano la
   promoción (R40). No la ejecuta él (R43; el guard lo impide igualmente).
3. El humano la ejecuta en Git Bash. El leader registra la intervención, comprueba
   `check` y `./init.sh` y commitea con `Agente: humano` (R41). El pre-commit acepta
   el commit: toca rutas protegidas e incluye `specs/<name>/history.md` con la feature
   `in_progress`.
4. El reviewer revisa las reglas **ya activas**, con todas las comprobaciones de
   `docs/verification.md`, incluida la prueba con agentes reales (que necesita el
   guard activo), y exige `check` = 0 (R45).
5. Con `CHANGES_REQUESTED`, el implementer corrige en el draft y se repite la
   promoción. Al cerrar, borra el draft (R39); `init` falla si queda (R36).

**Por qué antes del reviewer y no «con el review aprobado» (texto del criterio):** la
prueba con agentes reales y el humo con el `command` real solo valen con el guard
activo; tras un `APPROVED` haría falta otra revisión después de copiar (otro estado y
otro modo del reviewer). Promoviendo antes, el reviewer aprueba exactamente lo que
quedó activo y el humano sigue siendo quien activa cada cambio. Coste: las reglas se
activan antes del veredicto; el humano las puede deshacer (§5.4). La alternativa
«después de `APPROVED`» queda en Q1.

### 5.6 Arranque en esta feature

El draft no existe hasta que esta feature lo crea, y el primer cambio de bloqueo
(sea en `harness_common.mjs` o en `guard.mjs`) impide al implementer escribir el
otro. Por eso:

- Se escriben **in situ**, antes de activar nada: `harness.json` (R1),
  `scripts/draft_flow.mjs`, `scripts/init.mjs`, los cinco agentes y los documentos.
- Los dos archivos que activan el bloqueo, `scripts/harness_common.mjs` y
  `.claude/hooks/guard.mjs`, se escriben **en el draft** y se promueven con el flujo
  de §5.5: la feature usa su propio mecanismo y el reviewer revisa una promoción real.
- El leader de la sesión en curso puede tener cargado el `leader.md` anterior; para la
  promoción sigue la sección nueva de `leader.md` (ya en el worktree) y este diseño.

### 5.7 Limitaciones

- Destinos nuevos bajo `githooks/`: el leader los añade con
  `git add --chmod=+x -- <ruta>` (en Windows `cp` no marca el bit en el índice).
- `check` compara bytes: una conversión de fin de línea entre draft y destino cuenta
  como diferencia (hoy no hay `.gitattributes` y `core.autocrlf` es `false`).
- El guard sigue siendo heurístico: un `node <script>` del implementer que escriba en
  enforcement no se detecta al ejecutarlo; lo detectan `SubagentStop` (R10) y la regla
  de commits del leader.
- `HARNESS_BYPASS=1` sigue siendo la salida de emergencia.

## 6. Tabla de permisos (C5)

En «Capa 2 — hook `guard.mjs`» se sustituye la tabla de agentes por una tabla
«Permisos por agente» con las columnas de R52; «Qué escribe cada agente» conserva
su texto (semántica de los patrones e identificación del agente) y remite a la
tabla en lugar de repetirla (R54). La fila del leader: herramientas
`Read, Edit, Write, Glob, Grep, Bash, Agent`; `model`/`effort`: «hereda la sesión;
recomendado `sonnet` / `medium`» (R20).

## 7. Archivos

| Archivo | Cambio | R |
|---------|--------|---|
| `harness.json` | `specs/*/draft/` en `implementer` | R1 |
| `scripts/harness_common.mjs` (por draft) | `ENFORCEMENT_PATHS`, `@protected` | R3, R10, R23 |
| `.claude/hooks/guard.mjs` (por draft) | Bloqueo de enforcement al implementer | R4-R9, R11 |
| `scripts/draft_flow.mjs` (nuevo) | Subcomandos | R22, R25-R35 |
| `scripts/init.mjs` | Agentes, frontmatter, archivo base, draft en `done` | R2, R17-R19, R24, R36 |
| `.claude/agents/implementer.md` | Frontmatter; reglas de draft; modo merge | R12, R13, R37-R39 |
| `.claude/agents/merger.md` | Frontmatter | R14 |
| `.claude/agents/leader.md` | Promoción; `Agent` sin `model`/`effort`; acciones humanas | R21, R40-R44 |
| `.claude/agents/reviewer.md` | `check` | R45 |
| `docs/protocol.md` | `promoviendo`, T19-T21, puntos de control, commits, vueltas | R46-R48 |
| `docs/enforcement.md` | Tabla única, leader recomendado, sección del draft | R20, R49, R52-R54 |
| `docs/verification.md` | Draft: `stage` antes y agentes reales después | R50 |
| `docs/specs.md`, `AGENTS.md`, `docs/architecture.md` | Menciones | R51 |

Sin excepciones nuevas: códigos de salida y prefijos `[harness]` / `[FAIL]` / `[OK]`
existentes; `[PEND]` es nuevo y solo lo imprime `check`.

## 8. Alternativas descartadas

1. **Sin draft; bloquear solo `harness.json` y el guard al implementer.** Deja fuera
   `harness_common.mjs`, `settings.json`, `init.mjs` y los agentes, y el implementer
   no podría hacer features del harness. Descartada.
2. **Hook `ConfigChange` para bloquear cambios de configuración en caliente.** Solo
   cubre archivos de configuración, no scripts de hooks ni agentes. Insuficiente solo.
3. **Promoción con una operación `copy` en los scripts de acción humana.** Amplía un
   contrato pensado para otra cosa, no es Git Bash (propuesta del humano) y obliga a
   revisar un script nuevo por cada feature. Descartada (§5.2).
4. **Subcomando `apply` en `draft_flow.mjs` que rechaza `CLAUDECODE`.** Cómodo, pero
   la línea de Git Bash es más legible para el humano y el guard ya impide a los
   agentes ejecutarla. Descartada.
5. **Ruta de draft espejo literal (`specs/<name>/draft/.claude/...`).** Lo que dice el
   criterio, pero carpetas ocultas que `Grep` no ve y archivos que Claude Code podría
   cargar (`CLAUDE.md`). Descartada (§5.3).
6. **Fijar `model`/`effort` del leader en su frontmatter.** Contradice el criterio
   («hereda los del chat») y quita al humano la elección por sesión. Queda en Q5.

## 9. Comprobaciones (checklist de R60)

| R | Comprobación | Esperado |
|---|--------------|----------|
| R1, R13-R16, R23 | Inspección de `harness.json`, frontmatter y `ENFORCEMENT_PATHS` | Valores exactos |
| R2, R17-R19, R24, R36 | `init` en raíz temporal (copia con `stage`) con el defecto provocado | `[FAIL]` exacto, código 1 |
| R3-R9, R11 | Humo: payload JSON por stdin al `command` real de `PreToolUse` con `CLAUDE_PROJECT_DIR` | 0 / 2 según el R |
| R10 | `protocol.mjs` con `SubagentStop`, `agent_type: implementer` y un cambio en `.claude/x` en un repo temporal | 2, `[harness] Protocolo:` |
| R25-R35 | `draft_flow.mjs` en un repo temporal con drafts válidos y no válidos | Códigos y salidas de cada R |
| R12, R20, R21, R37-R54 | Inspección de los textos | Presentes |
| R55-R59 | Registros en `process_reviewer.md` | Presentes y coherentes |
