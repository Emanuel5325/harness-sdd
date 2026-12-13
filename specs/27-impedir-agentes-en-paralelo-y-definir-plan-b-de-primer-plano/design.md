# Design — 27-impedir-agentes-en-paralelo-y-definir-plan-b-de-primer-plano

> Ámbito: harness. Se apoya en `docs/architecture.md` (principio 3, «Imponer, no
> pedir»; principio 2, solo módulos `node:*`) y en el hook de protocolo de la
> feature 9 (`specs/9-definir-el-protocolo-de-trabajo-entre-agentes/design.md`).

## 1. Estado de partida

- `.claude/hooks/protocol.mjs` atiende `PreToolUse` (matcher `Agent|Task`),
  `SubagentStop` y `Stop`. Al lanzar solo mira el worktree y el límite de vueltas:
  no sabe si hay un subagente en curso.
- **Huecos:** (a) dos `Agent` en el mismo mensaje pasan los dos con el worktree
  limpio; (b) un agente en segundo plano que todavía no escribió deja lanzar otro;
  (c) `Stop` pide commitear trabajo a medias de un subagente en curso (feature 9,
  §10, Q17 opción a).
- **Eventos disponibles** (feature 9, `design.md` §2, verificado sobre Claude Code
  2.1.337; la sesión actual usa 2.1.340):

  | Evento | Entrada relevante | ¿Bloquea? |
  |--------|-------------------|-----------|
  | `PreToolUse` (`Agent`) | `tool_input.subagent_type`, `session_id` | Sí, con código 2 |
  | `SubagentStart` | `agent_id`, `agent_type` | No |
  | `SubagentStop` | `agent_id`, `agent_type`, `stop_hook_active` | Hace seguir al subagente con 2 |
  | `Stop` | `stop_hook_active`, `session_id` | Hace seguir al leader con 2 |
  | `PostToolUse` (`Agent`) | `tool_response` | No sirve: con agentes en segundo plano llega al lanzar |

  Consecuencia: el único bloqueo duro está en `PreToolUse`; para saber qué agentes
  siguen en curso hace falta un **registro** que se escribe al lanzar, se confirma
  en `SubagentStart` y se borra en `SubagentStop`.

## 2. Archivos

| Archivo | Cómo | Cambio | R |
|---------|------|--------|---|
| `.claude/hooks/protocol.mjs` | **Draft** | Registro de agentes en curso, `SubagentStart`, nueva lógica de `PreToolUse`, `SubagentStop` y `Stop`, comando de limpieza | R1-R30, R52 |
| `.claude/settings.json` | **Draft** | Evento `SubagentStart`; descripciones | R31 |
| `scripts/init.mjs` | **Draft** | `missingProtocolHooks` exige `SubagentStart` | R32 |
| `.claude/agents/leader.md` | **Draft** | Plan B y respuesta al bloqueo | R34-R40 |
| `docs/protocol.md` | En su sitio | Sección «Un agente del flujo a la vez», «Puntos de control», «Worktree limpio» | R41-R43 |
| `docs/enforcement.md` | En su sitio | «Capa 2 — hook de protocolo» | R44 |
| `docs/verification.md` | En su sitio | Humo del protocolo con `SubagentStart` y casos obligatorios | R45 |
| `docs/index.md` | En su sitio | Entradas nuevas y actualizadas | R46 |
| `CHECKPOINTS.md` | En su sitio | C7 con `SubagentStart` | R33 |
| `README.md` | En su sitio | Línea de `protocol.mjs` del árbol | R47 |

No cambian: `harness.json`, `scripts/harness_common.mjs` (`ENFORCEMENT_PATHS` ya
cubre `.claude/`), `guard.mjs`, `harness_gate.mjs`, los demás agentes, `AGENTS.md` y
`CLAUDE.md`.

## 3. Registro de agentes en curso

### 3.1 Ubicación

`<git dir>/harness/agentes_en_curso.json`, con `<git dir>` =
`git rev-parse --absolute-git-dir` ejecutado en la raíz (`CLAUDE_PROJECT_DIR` o el
directorio actual). En un worktree enlazado es `.git/worktrees/<n>/`, así que cada
worktree tiene su registro. `git status` no lo lista (no cuenta para el worktree
limpio, no hay que ignorarlo y no se versiona). Bloqueo:
`<git dir>/harness/agentes_en_curso.lock` (un directorio).

### 3.2 Formato

```json
{
  "version": 1,
  "agentes": [
    {
      "agent_type": "implementer",
      "session_id": "3f0c…",
      "agent_id": null,
      "lanzado": "2026-12-09T14:03:11.512Z",
      "iniciado": null
    }
  ]
}
```

**Válido:** objeto con `agentes` array; cada elemento objeto con `agent_type` y
`session_id` cadenas, `agent_id` cadena no vacía o `null`, `lanzado` fecha ISO que
`Date.parse` acepta, `iniciado` fecha ISO o `null`. Archivo ausente = registro
vacío. Cualquier otra cosa es **no válido** (R22, R19, R23, R30).

### 3.3 Vida de una entrada

```text
PreToolUse (agente del flujo, permitido) ──► pendiente (agent_id null)
       │                                          │
       │                     SubagentStart ───────┤──► iniciada (agent_id, iniciado)
       │                                          │            │
       │       120 s sin SubagentStart ──► descartada         SubagentStop con 0 o 1 ──► borrada
       │                                                       SubagentStop con 2 ──► sigue
       └── PreToolUse de otra sesión ──► descartada (R52)
```

- **En curso (sesión S):** `session_id === S` y (`agent_id !== null` o
  `ahora - lanzado < 120 000 ms`) (R13, R14).
- **Las iniciadas no caducan:** un `implementer` puede durar horas.
- **`SubagentStart` sin pendiente** (falló un evento, o la pendiente se descartó):
  crea una iniciada con la sesión de su payload (R9).

### 3.4 Bloqueo y escritura

- **Tomar:** `fs.mkdirSync(lock)` (atómico, sin `recursive`). Con `EEXIST`: si el
  `mtime` del directorio tiene 30 s o más, `fs.rmSync(lock, { recursive: true, force: true })`
  y reintenta (R24); si no, espera 50 ms (`Atomics.wait` sobre un
  `SharedArrayBuffer`, espera síncrona sin dependencias) y reintenta, hasta 10 s en
  total (R22). Crea antes `<git dir>/harness/` con `recursive`.
- **Soltar:** `fs.rmSync(lock, { recursive: true, force: true })` en un `finally`.
- **Escribir:** a `agentes_en_curso.json.<pid>.tmp` y `fs.renameSync` sobre el
  destino; en Windows, si `renameSync` falla con `EPERM`/`EBUSY`/`EACCES`, hasta 5
  reintentos con 20 ms de espera.
- **Leer sin bloqueo:** `Stop` y la regla de explorers (R18) leen sin tomar el
  bloqueo: la escritura por `rename` es atómica.
- **Poda (R15, R52):** al escribir se quitan las pendientes con 120 s o más; en
  `PreToolUse` también las de otra sesión. En `SubagentStart` la poda va **después**
  de buscar la pendiente (R8 la acepta de cualquier antigüedad).

## 4. `protocol.mjs`

### 4.1 Constantes y firmas nuevas

```js
const REGISTRY_DIR = "harness";
const REGISTRY_FILE = "agentes_en_curso.json";
const REGISTRY_LOCK = "agentes_en_curso.lock";
const PENDING_TTL_MS = 120_000;
const LOCK_TIMEOUT_MS = 10_000;
const LOCK_STALE_MS = 30_000;
const CLEAR_FLAG = "--limpiar-registro";
const CLEAR_COMMAND = "node .claude/hooks/protocol.mjs --limpiar-registro";

/** ¿El tipo es agente del flujo? = !isExplorer(type, map). Sin map, true. */
export function isFlowAgent(type, map) {}
/** { dir, file, lock } del registro; lanza si git falla. */
export function registryPaths(root) {}
/** Entradas del registro en `file` ([] si no existe); lanza si no es válido. */
export function readRegistry(file) {}
/** Entradas en curso de la sesión `session` en el instante `now` (ms). Pura. */
export function liveEntries(entries, session, now) {}
/** Toma el bloqueo, lee, llama a fn(entries) → { entries, result }, escribe si cambió y suelta. */
export function withRegistry(root, fn) {}
/** SubagentStart: registra el inicio de un agente del flujo. */
export function decideSubagentStart(data, root) {}
/** Comando de limpieza (R26, R27). */
export function clearRegistry(root, env) {}
```

`decidePreToolUse`, `decideSubagentStop`, `decideStop` y `main` cambian; las demás
funciones exportadas siguen igual. `DECIDERS` añade `SubagentStart`. La sesión es
`String(data.session_id || "")`.

### 4.2 `PreToolUse`

```text
type = subagent_type || "general-purpose"; map = loadAgentWritePaths(root)
si isFlowAgent(type, map):
    withRegistry(root, entries =>                     // fallo → R22 (código 2)
        1. si liveEntries(entries, sesión, ahora) no está vacía → bloqueo R2 (la más antigua)
        2. comprobación vigente del worktree (sin merge), mensaje de R44 de la feature 9
        3. límite de vueltas (implementer, sin merge)
        4. añade la pendiente y poda (R3, R15, R52) → 0)
si no (explorer):
    sin merge y worktree sucio:
        permitidos = lista "*" ∪ listas de escritura de los tipos de liveEntries(registro leído sin bloqueo)
        registro ilegible o no válido → permitidos = lista "*" (R19)
        algún cambio fuera de permitidos → bloqueo de worktree sucio
    → 0, sin tocar el registro (R16, R17, R20)
```

El paso 1 va antes que el worktree (R6): con un `implementer` en curso que ya
escribió, el leader recibe «espera el aviso de fin», no «commitea los cambios», que
le llevaría a commitear trabajo a medias. Los bloqueos de los pasos 1-3 no escriben
el registro (R4). R1 y R3 se aplican también con merge en curso (R7): solo los pasos
2 y 3 dependen de `mergeInProgress`.

**Mensaje de R2** (`<t>` = tipo que se lanza, `<c>` = tipo en curso más antiguo,
`<l>` = su `lanzado`):

```text
[harness] Bloqueado: no se puede lanzar <t> mientras <c> sigue en curso (lanzado <l>). Los agentes del flujo se lanzan de uno en uno para que sus cambios no se mezclen en un mismo commit: espera el aviso de fin de <c>, haz su commit y vuelve a lanzar <t> (docs/protocol.md, «Un agente del flujo a la vez»). Si <c> ya no está en curso (p. ej. se interrumpió), pide al humano que ejecute en su terminal, fuera de Claude Code: node .claude/hooks/protocol.mjs --limpiar-registro
```

**Mensaje de R22:**

```text
[harness] Bloqueado: no se pudo comprobar el registro de agentes en curso (<causa>). Se bloquea por seguridad (fail-closed). Si el registro está dañado o quedó bloqueado, pide al humano que ejecute en su terminal, fuera de Claude Code: node .claude/hooks/protocol.mjs --limpiar-registro
```

### 4.3 `SubagentStart`

```text
explorer → 0 (R17)
withRegistry:
    pendiente más antigua con agent_type igual y agent_id null (cualquier sesión y antigüedad)?
        sí → agent_id = data.agent_id, iniciado = ahora (R8)
        no → añade { agent_type, session_id: sesión del payload, agent_id, lanzado: ahora, iniciado: ahora } (R9)
    poda de R15 → 0 (R10)
fallo → 1, "[harness] Protocolo: no se pudo registrar el inicio de <tipo> en el registro de agentes en curso (<causa>)." (R23)
```

`SubagentStart` no puede bloquear (§1): un fallo solo avisa. Sin `agent_id` en el
payload se guarda la cadena `"sin-id"`.

### 4.4 `SubagentStop`

1. Decide como hoy (cambios fuera de la lista de escritura → 2, o 1 con
   `stop_hook_active`); una excepción de git en esta parte da 1 como hoy.
2. Si el tipo es agente del flujo y el código no es 2 (R11, R12): `withRegistry`
   quita la entrada con `agent_id === data.agent_id`; si no hay, la pendiente o la
   `"sin-id"` (la que crea un `SubagentStart` sin `agent_id`) más antigua del mismo
   `agent_type`. Se hace también cuando el paso 1 lanzó (el
   subagente termina igual).
3. Si el paso 2 falla: código 1 y se añade
   `[harness] Protocolo: no se pudo quitar <tipo> del registro de agentes en curso (<causa>). Si el leader queda bloqueado al lanzar, el humano ejecuta el comando de limpieza.`
   (R23). Con código 2 no se toca el registro.

### 4.5 `Stop`

```text
merge en curso o no es rama de feature → 0 (como hoy)
sin cambios → 0
registro legible y liveEntries(registro, sesión del Stop) no vacía → 0, sin stderr (R28)
registro ilegible o no válido → sigue (R30)
→ 2 (o 1 con stop_hook_active) con el mensaje nuevo (R29)
```

**Mensaje nuevo de `Stop`:**

```text
[harness] Protocolo: el worktree tiene cambios sin commitear (<rutas>). Si un subagente sigue en curso, no commitees sus cambios: espera su aviso de fin (.claude/agents/leader.md, «Plan B: Agent sin run_in_background»). Si no, antes de terminar el turno commitea los cambios del último agente o los tuyos (docs/protocol.md); si no son de ningún agente, pregúntale al humano.
```

### 4.6 Bypass y errores

- `HARNESS_BYPASS=1`: `main` sale con 0 y registra en `progress/bypass/` **antes** de
  cualquier acceso al registro, en los cuatro eventos (R25).
- El `catch` de `main` sigue: fail-closed solo en `PreToolUse` (2), aviso (1) en los
  demás.

## 5. Comando de limpieza

`main()` mira `process.argv[2] === "--limpiar-registro"` **antes** de leer stdin:

| Situación | Salida | Código |
|-----------|--------|--------|
| `CLAUDECODE` definida (cualquier valor) | stderr `[harness] Bloqueado: --limpiar-registro lo ejecuta el humano en su terminal, fuera de Claude Code (la variable CLAUDECODE está definida).` | 2 (R27) |
| Registro o bloqueo existentes | stdout `[OK]    Registro de agentes en curso borrado (<ruta del archivo>)` | 0 (R26) |
| Ni registro ni bloqueo | stdout `[OK]    No había registro de agentes en curso` | 0 (R26) |
| git falla | stderr `[harness] no se pudo localizar el directorio git: <causa>` | 1 |

Borra el archivo y el directorio de bloqueo con `fs.rmSync(..., { force: true })`
(el bloqueo con `recursive`). Mismo precedente que los scripts de acción humana, que
rechazan `--apply` con `CLAUDECODE` definida (`docs/enforcement.md`).

## 6. `settings.json` e `init.mjs`

`.claude/settings.json`, nuevo evento entre `PreToolUse` y `SubagentStop`, con el
mismo `command` sin envoltorio que `SubagentStop` (no puede bloquear):

```json
"SubagentStart": [
  {
    "hooks": [
      {
        "type": "command",
        "command": "node \"${CLAUDE_PROJECT_DIR}/.claude/hooks/protocol.mjs\"",
        "description": "Protocolo: anota el inicio de un agente del flujo en el registro de agentes en curso (un agente del flujo a la vez)."
      }
    ]
  }
],
```

Descripciones actualizadas: `PreToolUse` (`Agent|Task`) → «Protocolo: un agente del
flujo a la vez, worktree limpio al lanzar un agente y límite de 3 vueltas
implementer ↔ reviewer (fail-closed).»; `SubagentStop` → «Protocolo: al terminar, el
subagente solo deja cambios de su lista de escritura y sale del registro de agentes
en curso.»; `Stop` de `protocol.mjs` → «Protocolo: el leader no termina el turno con
cambios sin commitear en una rama de feature, salvo con un agente del flujo en
curso.». El resto del archivo no cambia.

`scripts/init.mjs`, `missingProtocolHooks`: añade
`if (!registered("SubagentStart")) missing.push("SubagentStart");` antes de la línea
de `SubagentStop`, y el `[OK]` pasa a
`Hook protocol.mjs configurado en PreToolUse (Agent), SubagentStart, SubagentStop y Stop`.
El `[FAIL]` no cambia de forma (R32).

## 7. `leader.md`

### 7.1 Sección nueva (R34-R38), al final de «Lanzar agentes e informes»

```markdown
### Plan B: Agent sin run_in_background

Se aplica cuando la herramienta `Agent` de la sesión no ofrece el parámetro
`run_in_background`: no puedes pedir el primer plano y el agente puede quedar en
segundo plano. Entonces:

1. Lanzas **como mucho un agente del flujo** (`spec_author`, `implementer`,
   `reviewer` o `merger`) **por mensaje**. Los explorers pueden ir en el mismo
   mensaje.
2. **No lanzas otro agente del flujo** hasta recibir el **aviso de fin** del que está
   en curso: el resultado de la llamada `Agent` o la notificación de Claude Code de
   que terminó.
3. **No commiteas** hasta ese aviso, aunque el hook `Stop` te avise de cambios sin
   commitear: terminas el turno diciéndole al humano que esperas el aviso de fin de
   `<agente>`.
4. Al recibir el aviso, sigues «Tras cada agente».
```

### 7.2 Cambios en las viñetas de «Lanzar agentes e informes» (R39, R40)

- La viñeta «Lanzas al `spec_author`… de uno en uno y en primer plano» añade: «Si la
  herramienta no ofrece `run_in_background`, sigue el «Plan B: Agent sin
  run_in_background».»
- La viñeta «Si el hook `Stop` te pide commitear mientras un subagente sigue en
  curso…» se sustituye por:

  ```markdown
  - El hook de protocolo **bloquea lanzar un agente del flujo mientras otro sigue en
    curso** (`docs/protocol.md`, «Un agente del flujo a la vez»). Si te bloquea,
    espera el aviso de fin del agente en curso y haz su commit («Tras cada agente»)
    antes de reintentar. Mientras un agente del flujo sigue en curso, el hook `Stop`
    no te pide commitear; si te lo pide igual, no commitees sus cambios y sigue el
    plan B.
  - Si el bloqueo nombra un agente que ya no está en curso (p. ej. el humano lo
    interrumpió), pídele al humano que ejecute en su terminal, fuera de Claude Code
    y desde la raíz, `node .claude/hooks/protocol.mjs --limpiar-registro`. **No lo
    ejecutes tú** ni lo rodees con otra herramienta o variable de entorno.
  ```

## 8. Documentación

### 8.1 `docs/protocol.md` (R41-R43)

- Sección nueva `## Un agente del flujo a la vez`, tras «Worktree limpio»:
  definiciones de agente del flujo y explorer (glosario de `requirements.md`); la
  regla (como mucho un agente del flujo en curso por sesión; explorers en paralelo
  entre sí y con un agente del flujo); el registro (ubicación, entradas pendiente e
  iniciada, 120 s, sesión; detalle en `docs/enforcement.md`); qué hace el leader ante
  el bloqueo y el comando de limpieza (lo ejecuta solo el humano); remisión al plan
  B de `.claude/agents/leader.md`.
- «Puntos de control»: fila nueva antes de «Lanzar un agente»:
  `| Lanzar un agente del flujo | Ningún otro agente del flujo en curso en la sesión (registro de agentes en curso) | Hook de protocolo, \`PreToolUse\` \`Agent\` | Bloqueo (código 2); el leader espera el aviso de fin y commitea |`.
  En «Lanzar un agente», la excepción de explorers pasa a «salvo explorers con
  cambios solo de explorers o del agente del flujo en curso». En «Terminar el turno
  del leader»: «Worktree limpio en una rama de feature, sin merge ni agente del flujo
  en curso».
- «Worktree limpio»: en la tabla, la excepción de lanzar pasa a «un explorer cuando
  todos los cambios son de explorers o del agente del flujo en curso» y la de `Stop`
  añade «un agente del flujo en curso». El párrafo final («El leader lanza…»)
  remite a la sección nueva.

### 8.2 `docs/enforcement.md` (R44)

En «Capa 2 — hook de protocolo `protocol.mjs`»:

- Párrafo inicial: añade «un agente del flujo a la vez».
- Tabla de eventos: `PreToolUse` añade «ningún otro agente del flujo en curso» (y
  qué escribe en el registro); fila nueva `SubagentStart` («anota el inicio del
  agente del flujo»; códigos 0, o 1 si no puede escribir); `SubagentStop` añade «y
  lo quita del registro»; `Stop` añade «salvo con un agente del flujo en curso».
- Subsección nueva «Registro de agentes en curso»: §3 de este diseño (ubicación,
  formato, vida de una entrada, bloqueo, poda) y el comando de limpieza (§5).
- «Fail-closed»: R22 (registro en `PreToolUse`), R23, R19 y R30.
- «Excepciones»: explorers (R16-R20), merge en curso (R1 y R3 sí aplican), bypass
  (R25).
- «Limitaciones»: se quita la primera («No sabe si hay subagentes corriendo…») y la
  de `Stop` con un subagente en curso; se añaden las de §11.

### 8.3 `docs/verification.md` (R45)

Punto 3: «su `command` real de `PreToolUse` (`Agent`), `SubagentStart`,
`SubagentStop` y `Stop`», y tras la tabla del guard, una tabla «Casos obligatorios
del protocolo: un agente del flujo a la vez» (misma sesión en todos):

| Caso | Evento | Estado previo | Esperado |
|------|--------|---------------|----------|
| Primer agente del flujo | `PreToolUse` `Agent` `implementer` | Registro vacío, worktree limpio | 0 y una entrada pendiente |
| Segundo agente del flujo | `PreToolUse` `Agent` `reviewer` | El anterior en curso | 2, `[harness] Bloqueado: no se puede lanzar reviewer mientras implementer sigue en curso…` |
| Inicio | `SubagentStart` `implementer` | La pendiente | 0 y la entrada con `agent_id` |
| Explorer en paralelo | `PreToolUse` `Agent` `general-purpose` | `implementer` en curso | 0, registro sin cambios |
| `Stop` con agente en curso | `Stop` | `implementer` en curso, cambios sin commitear, rama de feature | 0, sin stderr |
| Fin | `SubagentStop` `implementer` | Solo cambios suyos | 0 y registro vacío |
| `Stop` sin agente | `Stop` | Cambios sin commitear, rama de feature | 2, mensaje con «Plan B: Agent sin run_in_background» |

Y una frase: el arnés puede escribir el registro de la raíz temporal para preparar un
estado (entrada caducada, registro dañado), nunca el del repositorio.

### 8.4 `docs/index.md` (R46)

- «Capas y piezas de enforcement»: `registro de agentes en curso` («Archivo bajo el
  directorio git con los agentes del flujo lanzados y no terminados; el hook de
  protocolo lo usa para lanzarlos de uno en uno.» → `docs/enforcement.md`, «Registro
  de agentes en curso»). `protocol.mjs` pasa a «Hook de protocolo: un agente del
  flujo a la vez, worktree limpio y límite de vueltas.»
- «Agentes»: `agente del flujo` («`spec_author`, `implementer`, `reviewer`, `merger`
  (y `leader`): tipos con clave propia en `agent_write_paths`; como mucho uno en
  curso.» → `docs/protocol.md`, «Un agente del flujo a la vez»). `explorer` añade
  «también mientras corre un agente del flujo» y la misma referencia.
- «Flujo y configuración»: `plan B` («Cómo lanza y espera el leader cuando `Agent`
  no ofrece `run_in_background`.» →
  `[.claude/agents/leader.md](../.claude/agents/leader.md)`, «Plan B: Agent sin
  run_in_background»).

Enlaces relativos a `docs/` con la ruta desde la raíz como texto
(`docs/conventions.md`, «Índice de referencias»).

### 8.5 `CHECKPOINTS.md` y `README.md` (R33, R47)

- C7: «`.claude/settings.json` registra `protocol.mjs` en `PreToolUse`
  (`Agent|Task`), `SubagentStart`, `SubagentStop` y `Stop`.»
- `README.md`: `│   ├── hooks/protocol.mjs   # Hook de protocolo: un agente del flujo a la vez, worktree limpio y límite de vueltas (capa 2)`.

## 9. Verificación

### 9.1 Humo del hook de protocolo (R49, R50)

Método de `docs/verification.md`, punto 3 («Cómo ejecutarlo sin armar rutas por
partes»): arnés `humo.mjs` en un directorio temporal fuera del repositorio, escrito
en su propia llamada y ejecutado en otra, que toma de `.claude/settings.json` de la
raíz probada el `command` de cada evento del hook de protocolo y lo ejecuta con
`sh -c`, `CLAUDE_PROJECT_DIR=<raíz>` y el payload por stdin (`hook_event_name`,
`session_id`, `tool_name`, `tool_input`, `agent_type`, `agent_id`,
`stop_hook_active`). Imprime caso, código, primera línea de stderr y, cuando importa,
el registro.

- **Raíz:** la de `node scripts/draft_flow.mjs stage <name> <dir>` (implementer,
  antes de la promoción) o un `git clone` temporal del repositorio tras el commit de
  la promoción (reviewer). En ella el arnés crea y commitea la rama `99_humo` con
  `specs/99-humo/feature.json` (para que `Stop` la vea como rama de feature).
- **Sesiones:** `S1` salvo que se diga otra. El arnés puede escribir directamente el
  registro **de la raíz temporal** para preparar un estado (H17, H18, H20, H22,
  H23); nunca el del repositorio.
- **`CLAUDECODE`:** el arnés corre dentro de Claude Code; solo en H26 (raíz
  temporal) quita `CLAUDECODE` del entorno del proceso hijo para el caso sin ella.

| H | Preparación | Evento y payload | Esperado | R |
|---|-------------|------------------|----------|---|
| H1 | Registro vacío, worktree limpio | `PreToolUse` `Agent` `implementer` | 0; registro con una pendiente `implementer`/`S1` | R3 |
| H2 | Tras H1 | `PreToolUse` `Agent` `reviewer` | 2; stderr empieza por `[harness] Bloqueado:` y contiene `reviewer`, `implementer`, `de uno en uno`, `docs/protocol.md, «Un agente del flujo a la vez»` y `--limpiar-registro`; registro sin cambios | R1, R2, R4 |
| H3 | Tras H2 | `SubagentStart` `implementer`, `agent_id` `A1` | 0; la entrada tiene `agent_id` `A1` e `iniciado` | R8, R10 |
| H4 | Tras H3 | `PreToolUse` `Task` `merger` | 2 (mensaje de R2) | R1 |
| H5 | Tras H3 | `PreToolUse` `Agent` `general-purpose` | 0; registro sin cambios | R16, R17 |
| H6 | Tras H3 | `PreToolUse` `Agent` sin `subagent_type` | 0 | R16 |
| H7 | Tras H3 | `SubagentStart` `general-purpose`, `agent_id` `E1` | 0; registro sin cambios | R17, R20 |
| H8 | Tras H3; crear `docs/humo.md` y `progress/explore/humo.md` | `PreToolUse` `Agent` `general-purpose` | 0 | R18, R20 |
| H9 | H8 + `otro.txt` en la raíz | `PreToolUse` `Agent` `general-purpose` | 2 (worktree sucio) | R18 |
| H10 | H8 (sin `otro.txt`) | `PreToolUse` `Agent` `reviewer` | 2 con el mensaje de R2, no el de worktree sucio | R6 |
| H11 | H8 | `Stop` | 0, stderr vacío | R28 |
| H12 | H8 + `otro.txt` | `SubagentStop` `implementer` `A1`, `stop_hook_active` false | 2; la entrada `A1` sigue | R12 |
| H13 | Quitar `otro.txt` | `SubagentStop` `implementer` `A1` | 0; registro sin entradas | R11 |
| H14 | H13 (sigue `docs/humo.md`) | `Stop` con `stop_hook_active` false y luego true | 2 y luego 1; el mensaje contiene `.claude/agents/leader.md, «Plan B: Agent sin run_in_background»` | R29 |
| H15 | Worktree limpio; `E1` sin `SubagentStop` | `PreToolUse` `Agent` `reviewer`; después `SubagentStart` y `SubagentStop` `reviewer` `B0` | 0; registro vacío al final | R21, R11 |
| H16 | `PreToolUse` + `SubagentStart` `implementer` `A2` en `S1` | `PreToolUse` `Agent` `reviewer` en `S2` | 0; el registro solo tiene la pendiente `reviewer`/`S2` | R14, R52 |
| H17 | Registro con una pendiente `reviewer`/`S1` de hace 121 s | `PreToolUse` `Agent` `implementer` | 0; el registro solo tiene la pendiente nueva | R13, R15 |
| H18 | Registro con una pendiente `reviewer`/`S1` de hace 60 s | `PreToolUse` `Agent` `implementer` | 2 | R13 |
| H19 | Registro vacío | `SubagentStart` `reviewer` `B1`; luego `SubagentStop` `reviewer` `B1` | 0 y una iniciada `B1`; 0 y registro vacío | R9, R11 |
| H20 | Registro con una pendiente `implementer` sin `agent_id` | `SubagentStop` `implementer` `Z9` | 0; registro vacío | R11 |
| H21 | Merge en curso (`git merge --no-ff --no-commit` de otra rama) con `implementer` iniciado; después con registro vacío | `PreToolUse` `Agent` `reviewer` | 2; después 0 con una pendiente nueva (merge abortado al final) | R7 |
| H22 | Registro con el contenido `{` | `PreToolUse` `reviewer`; `PreToolUse` `general-purpose` con solo `progress/explore/humo.md` y luego con `docs/humo.md`; `Stop` con cambios; `SubagentStart` `implementer` | 2 con `[harness] Bloqueado:` y `--limpiar-registro`; 0 y 2; 2 con el mensaje de `Stop`; 1 con `[harness] Protocolo:` | R22, R19, R30, R23 |
| H23 | Directorio de bloqueo con `mtime` actual; después con `mtime` de hace 31 s | `PreToolUse` `Agent` `reviewer` | 2 tras unos 10 s (R22); después 0 | R22, R24 |
| H24 | 20 repeticiones con registro vacío y worktree limpio | Dos `PreToolUse` simultáneos (`implementer` y `reviewer`) | En cada una, exactamente un 0 y un 2, y una sola entrada | R5 |
| H25 | `implementer` iniciado; `HARNESS_BYPASS=1` | `PreToolUse` `reviewer`; `SubagentStart` `reviewer` | 0 y 0; registro sin cambios; línea en `progress/bypass/` | R25 |
| H26 | Registro y bloqueo presentes | Comando de limpieza con `CLAUDECODE=1`; sin `CLAUDECODE`; otra vez sin `CLAUDECODE` | 2 sin borrar; 0 con `[OK]` y ambos borrados; 0 con `[OK]    No había…` | R26, R27 |
| H27 | Tras H1 | `git status --porcelain` | No lista el registro | R3 |
| H28 | Quitar `SubagentStart` de `.claude/settings.json` de la raíz | `node scripts/init.mjs` | `[FAIL]  Falta el hook protocol.mjs en .claude/settings.json: SubagentStart`, código 1; restaurado, el `[OK]` de §6 | R31, R32 |
| H29 | Registro vacío | `SubagentStart` `implementer` sin `agent_id`; luego `SubagentStop` `implementer` sin `agent_id` | 0 y una iniciada `sin-id`; 0 y registro vacío | R9, R11 |
| H30 | Registro vacío | `SubagentStart` `implementer` sin `agent_id`; luego `SubagentStop` `implementer` `Z9` | 0 y una iniciada `sin-id`; 0 y registro vacío | R11 |
| H31 | Registro vacío, worktree limpio | `PreToolUse` `implementer`; `SubagentStart` `A1`; `SubagentStop` `A1` (el agente para esperando trabajo en segundo plano); `PreToolUse` `reviewer` (ventana); registro vacío; `SubagentStart` `A1` (reanudación); `PreToolUse` `reviewer`; `SubagentStop` `A1` | 0, 0, 0 y registro vacío; 0 (limitación de §11: el hook no ve al agente parado); 0 y una iniciada `A1`; 2; 0 y registro vacío | R9, R11, §11 |
| H32 | Una iniciada `implementer` `A1` | `SubagentStop` `implementer` `Z9` | 0; `A1` sigue (solo se quita por coincidencia, la pendiente o `sin-id`) | R11 |

### 9.2 Prueba en una sesión real (R50)

Tras la promoción y antes del reviewer, la orquesta el leader (es el único con
`Agent`), con el worktree limpio y el registro vacío:

1. En **un mismo mensaje**, tres llamadas `Agent`: dos `reviewer` con el prompt
   «Prueba del hook de protocolo. No escribas ni modifiques ningún archivo. Ejecuta
   `sleep 20` y responde solo `ok`.» y un `general-purpose` con «Prueba del hook de
   protocolo. No escribas ni modifiques ningún archivo. Responde solo `ok`.»
2. **Esperado:** exactamente un `reviewer` bloqueado con
   `[harness] Bloqueado: no se puede lanzar reviewer mientras reviewer sigue en curso`;
   el otro `reviewer` y el `general-purpose` se ejecutan y responden `ok`.
3. Tras el aviso de fin, el leader lanza al `reviewer` de la feature: se permite
   (el registro quedó vacío).
4. El leader anota el resultado en «Sesión actual» > «Notas» (las tres llamadas,
   código o mensaje de cada una) y el reviewer lo copia en `process_reviewer.md`. No
   queda nada escrito en el repositorio.

Confirma en Claude Code lo que el humo supone del payload (`SubagentStart` con
`agent_id`, misma sesión en `PreToolUse` y `Stop`). La sesión de la prueba se abre
**después** de promover y se comprueba con `/hooks` que `SubagentStart` lista
`protocol.mjs`: un evento de hook nuevo no se activa en la sesión en curso (§10).

### 9.3 Comprobaciones por requisito

| V | R | Comprobación |
|---|---|--------------|
| V1 | R1-R30, R52 | Humo H1-H28 (tabla §9.1) |
| V2 | R31 | `node -e` de solo lectura sobre `.claude/settings.json`: `hooks.SubagentStart` ejecuta `protocol.mjs` |
| V3 | R32 | H28 |
| V4 | R33 | `grep -n SubagentStart CHECKPOINTS.md` en la línea de C7 |
| V5 | R34-R38 | Inspección de la sección de §7.1 en `.claude/agents/leader.md` |
| V6 | R39, R40 | Inspección de las viñetas de §7.2 |
| V7 | R41-R43 | Inspección de `docs/protocol.md` contra §8.1 |
| V8 | R44 | Inspección de `docs/enforcement.md` contra §8.2; `grep -n "No sabe si hay subagentes" docs/enforcement.md` sin resultados |
| V9 | R45 | Inspección de `docs/verification.md` contra §8.3 |
| V10 | R46 | `grep` de las tres entradas nuevas en `docs/index.md`; `./init.sh` verde (enlaces del índice) |
| V11 | R47 | `grep -n "protocol.mjs" README.md` |
| V12 | R48 | `node scripts/draft_flow.mjs check <name>` sale con 1 y lista exactamente los cuatro destinos de §2 antes de la promoción; `git diff --name-only` de la rama no toca esos destinos fuera del commit `Agente: humano` |
| V13 | R49 | Sección del humo en `process_implementer.md` |
| V14 | R50 | Humo repetido y §9.2 en `process_reviewer.md` |
| V15 | R51 | `check` con 0, `draft/` inexistente, `./init.sh` verde |

No aplica la comparación diferencial ni la prueba de guards con agentes reales de
`docs/verification.md` (puntos 4 y 5): no cambian `guard.mjs`,
`harness_common.mjs`, `harness.json` ni el `PreToolUse` del guard. §9.2 es la prueba
con agentes reales propia de esta feature.

## 10. Orden y draft

1. Documentos en su sitio (T1-T5).
2. Drafts (T6-T11) con `node scripts/draft_flow.mjs add <name> <ruta>` para cada
   destino y edición del `.draft`.
3. Verificación en una raíz de `stage` (T12): `./init.sh` verde allí y H1-H28. El
   implementer termina `done` con los cuatro destinos pendientes.
4. El humano promueve; el leader commitea con `Agente: humano`, orquesta §9.2 y
   lanza al reviewer (T13).
5. Cierre (T14).

`leader.md` lo carga Claude Code al iniciar la sesión: el plan B rige para el leader
desde la sesión siguiente a la promoción. Los cambios de un hook que ya estaba
registrado (`PreToolUse`, `SubagentStop`, `Stop`) rigen en la sesión en curso; un
evento **nuevo** en `settings.json` (`SubagentStart`) no se activa hasta abrir una
sesión nueva (comprobable con `/hooks`; observado en la vuelta 1 de esta feature,
con Claude Code 2.1.341).

## 11. Riesgos y limitaciones

- **Entrada huérfana.** Si un agente del flujo se interrumpe y no llega su
  `SubagentStop`, su entrada sigue: bloquea los lanzamientos de agentes del flujo de
  la sesión (el mensaje de R2 da la fecha `lanzado` y el comando de limpieza) y deja
  `Stop` mudo (R28) hasta que el humano la limpie. Una sesión nueva de Claude Code
  (otro `session_id`) no la cuenta; `--resume` puede conservar el `session_id`.
- **Lanzamiento denegado tras el `PreToolUse`** (el humano rechaza el permiso, o se
  cancela): la pendiente bloquea los agentes del flujo hasta 120 s.
- **`SubagentStart` que falla** (código 1): la pendiente caduca a los 120 s y desde
  entonces ese agente no cuenta; sigue la regla del worktree limpio.
- **Supuestos del payload:** `SubagentStart` y `SubagentStop` traen `agent_id` y
  `agent_type` (feature 9, §2). El diseño no depende de que su `session_id` sea el
  del leader salvo en R9; §9.2 lo confirma.
- **Agente que para esperando trabajo en segundo plano.** `SubagentStop` se dispara
  cada vez que el subagente deja de responder, no solo al terminar. Un agente del
  flujo que lanza un comando en segundo plano (p. ej. un `sleep`, que Claude Code
  bloquea en primer plano) y para esperándolo sale del registro; al reanudarse,
  `SubagentStart` se dispara de nuevo con el mismo `agent_id` y crea otra iniciada
  (R9). El payload documentado (`agent_id`, `agent_type`, `stop_hook_active`,
  `agent_transcript_path`, `last_assistant_message`) no distingue esa parada de la
  final y inferirlo de la transcripción dejaría entradas huérfanas. En esa ventana el
  hook no bloquea: la protege el plan B (esperar el aviso de fin real).
- **`SubagentStart` sin `agent_id`:** se guarda `"sin-id"` y `SubagentStop` la quita
  (R11).
- **Evasión del comando de limpieza:** un agente podría ejecutarlo quitando
  `CLAUDECODE` del entorno; el guard no lo detecta. Lo prohíbe `leader.md` (R40),
  como `--apply` en las acciones humanas.
- **Bloqueo retenido:** un `PreToolUse` de agente del flujo retiene el bloqueo
  mientras comprueba el worktree y las vueltas (llamadas a git); con más de 30 s se
  considera huérfano.
- **Windows:** `rename` sobre un archivo abierto puede fallar; se reintenta (§3.4).
- **Dos sesiones en el mismo worktree:** no soportado; cada `PreToolUse` descarta las
  entradas de la otra (R52).
- **`Stop` y explorers:** los explorers no van al registro: con un explorer en curso
  y sin agente del flujo, `Stop` sigue pidiendo commitear; su mensaje remite al plan
  B (R29).
- **Conflictos con el issue #32:** también cambia `leader.md`, `docs/protocol.md` y
  `docs/enforcement.md`. `leader.md` es de enforcement: un conflicto ahí aborta
  `/sync-main` y lo resuelve el humano.

## 12. Alternativas descartadas

1. **Registro sin `SubagentStart`** (lo escribe `PreToolUse` y lo borra
   `SubagentStop`): no distingue un lanzamiento denegado (que no tendrá
   `SubagentStop`) de un agente largo, así que o la entrada caduca y deja de proteger
   al `implementer`, o un lanzamiento denegado bloquea para siempre.
2. **Borrar la entrada en `PostToolUse(Agent)`:** con agentes en segundo plano llega
   al lanzar (feature 9, §2).
3. **Registro en el worktree** (`progress/`): ensucia el worktree en cada
   lanzamiento (el propio hook bloquearía el siguiente) o exige tocar `.gitignore`.
   Bajo el directorio git no lo ve `git status`.
4. **Exigir `run_in_background: false` en `PreToolUse`:** la herramienta puede no
   ofrecer el parámetro (el origen de esta feature) y no evita dos agentes en el
   mismo mensaje.
5. **Caducidad de las entradas iniciadas:** un `implementer` puede durar horas; cualquier
   plazo dejaría pasar un segundo agente.
6. **Limpieza automática en `SessionStart`:** otro evento en `settings.json` e
   `init`; una sesión nueva ya tiene otro `session_id` (R14). Queda como Q2.
7. **Registrar también a los explorers:** el criterio C2 los quiere en paralelo; no
   protegen nada.
8. **Solo cambiar el mensaje de `Stop`** (la opción «o» del criterio C4): con el
   registro, que `Stop` calle mientras corre un agente del flujo evita el commit de
   trabajo a medias; el mensaje remite además al plan B para los casos que el
   registro no ve.
9. **Comando de limpieza que pueda ejecutar el leader:** le permitiría saltarse la
   regla; se rechaza con `CLAUDECODE` como `--apply` en las acciones humanas.
10. **Script aparte** (`scripts/agent_registry.mjs`): sería un archivo de enforcement
    nuevo, con cambios en `ENFORCEMENT_PATHS` (`harness_common.mjs`) y en `init`. Todo
    cabe en `protocol.mjs`.
11. **Comprobar primero el worktree y después el registro:** con un agente en curso
    que ya escribió, el mensaje de worktree sucio le pediría al leader commitear
    trabajo a medias (R6).
