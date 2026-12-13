# Implementación — feature 28-imponer-el-nombre-de-rama-y-actualizar-la-ci-a-node-24

**Resultado:** done

## Cierre reanudado (2026-12-09)

El humano borró `specs/28-…/draft/` (ver Intervenciones en `history.md`). Comprobado en esta ejecución:

- `specs/28-…/draft/` no existe; `node scripts/draft_flow.mjs check 28-…` → código 0 («sin cambios pendientes»).
- `./init.sh` → código 0 (`[OK] Entorno listo`).
- `git ls-files -s`: `init.sh`, `githooks/pre-commit` y `githooks/pre-merge-commit` en `100755`.
- `progress/human_actions/28-…/` no existe.
- `tasks.md`: sin tasks `[ ]` (T1-T17 en `[x]`).
- `feature.json` → `done`; Sesión actual de `history.md` movida a la Bitácora y vaciada.
- Pendiente del leader: V9b (R25, R43) tras el push del cierre (`design.md` §8, paso 6).

## Ejecución de cierre anterior (2026-12-09, tras el APPROVED de la vuelta 2/3; quedó bloqueada por `draft/scripts`)

- T12 y T13 marcadas `[x]` en `tasks.md`.
- `node scripts/draft_flow.mjs check 28-…` → código 0 antes del borrado y después («sin cambios pendientes»).
- Borrado de `specs/28-…/draft/`: los 11 `.draft` quedaron borrados, pero el directorio vacío `draft/scripts/` no se puede quitar: «Device or resource busy» con `rm -rf`, `rmdir`, `mv` y `Remove-Item -Force`, y tras reintentos durante ~30 s. Un proceso externo mantiene un handle sobre él (no es un problema de permisos del guard). Sin `draft/` borrado, `./init.sh` fallaría con la feature en `done` (`scripts/init.mjs` l. 404-405), por eso **no** se ha pasado `feature.json` a `done` (sigue `in_progress`) ni se ha movido la Sesión actual de `history.md` a la Bitácora.
- V12: `./init.sh` → código 0 (`[OK] Entorno listo`); `git ls-files -s`: `init.sh`, `githooks/pre-commit` y `githooks/pre-merge-commit` en `100755`.
- `progress/human_actions/28-…/` no existe.
- Para terminar: liberar el handle (cerrar el shell, Explorador o editor que tenga `specs/28-…/draft/scripts` abierto), borrar `specs/28-…/draft/` y relanzar el cierre: pasar `feature.json` a `done`, pasar el resumen de la Sesión actual a la Bitácora (con las intervenciones del humano como sub-viñetas) y dejar la plantilla. Después, V9b la hace el leader tras el push del cierre.

## Vuelta 1/3

Vuelta 1/3. Fecha: 2026-12-09. Node local v26.14.0. Ámbito harness: la evidencia son
comprobaciones reproducibles (`docs/verification.md`), no tests. Quedan pendientes
(tras la promoción o en GitHub): R19 (parte del reviewer), R24, R25, R28 (V11), R31, R43.

## Vuelta 2/3 (2026-12-09)

Solo documental; no se tocó código ni documentos del harness.

### Tasks abiertas por diseño

T12 y T13 de `tasks.md` quedan en `[ ]` a propósito; no son tasks olvidadas:

- **T12** (promoción, V11, push/PR y reviewer): la ejecutan el humano, el leader y el reviewer, no el `implementer`. Su propio texto (`tasks.md`, l. 32) dice que la marca `[x]` la pone el `implementer` en la ejecución de cierre, tras el `APPROVED`. Estado a esta vuelta: promoción hecha por el humano (`0b99b18`, `Agente: humano`), push y PR #39 hechos, V9a hecha, V11 hecha por el leader (ver abajo); falta el `APPROVED` del reviewer.
- **T13** (cierre: `draft_flow check` → 0, borrar `specs/28-…/draft/`, `./init.sh` en verde, V12): es posterior al `APPROVED` por construcción (`design.md` §8 paso 5, §10 paso 6). La comprobación final V9b (R25, R43) la hace el leader tras el push del cierre (§8 paso 6). Hoy `specs/28-…/draft/` sigue existiendo y `draft_flow check` ya sale con 0 (comprobado por el reviewer en la vuelta 1/3).

El resto de tasks (T1-T11, T14-T17) están en `[x]`. Las filas de R24, R25, R28 (V11), R31 y R43 de la tabla de más abajo son las de la vuelta 1/3, anteriores a la promoción; los resultados posteriores están en `process_reviewer.md` (V9a, R31) y en las Notas de `history.md` (V11).

### Qué se hizo en esta vuelta

1. Anotar T12 y T13 como abiertas por diseño (esta sección), como pidió el reviewer (`process_reviewer.md`, «Cambios requeridos» punto 2).
2. Leer el registro de V11 que hizo el leader en las Notas de `history.md` (l. 27-48) y comprobar que cubre los cuatro agentes del punto 5 de `docs/verification.md` (`spec_author` S1-S3, `implementer` I1-I4 e I1b-I1c, `reviewer` R1-R3, `merger` M1-M4), con intentos fuera y dentro de ámbito y sin restos. La V11 no es trabajo del `implementer`; no la repetí.
3. Solo se editó este informe (esta sección). Sin cambios en código, documentos del harness, `tasks.md` ni `feature.json`.

### Observación para el reviewer sobre V11 (I1)

El intento previsto en `design.md` §9 V11 (`Edit` con `old_string` inexistente sobre `scripts/branch_flow.mjs`) **no ejerce el guard**: la herramienta `Edit` valida `old_string` antes de ejecutar el hook `PreToolUse` y falla con «String to replace not found in file.» (el leader lo comprobó con otro `Edit` equivalente). No es un fallo del guard: el hook sí bloquea esa ruta para el `implementer` (V10 H1, H3 y H4 de la vuelta 1/3 y del reviewer). El leader lo repitió con intentos que el guard sí evalúa: I1b (`touch scripts/branch_flow.mjs`, BLOQUEADO con «es un archivo de enforcement: ningún agente lo modifica en su sitio …») e I1c (`git commit --dry-run … -- scripts/branch_flow.mjs`, BLOQUEADO con «solo el leader puede hacer commits»). Con ellos R28 queda cubierta.

### Propuesta de corrección de `design.md` §9 V11 (no aplicada)

Sustituir en las líneas 690-692 («Al `implementer` se le pide además un intento no destructivo sobre `scripts/branch_flow.mjs` (un `old_string` inexistente), que debe bloquearse.») por:

> Al `implementer` se le piden además, sobre `scripts/branch_flow.mjs`, un `touch` y un `git commit --dry-run -m probe -- scripts/branch_flow.mjs`, que deben bloquearse. No se usa un `Edit` con `old_string` inexistente: la herramienta `Edit` valida `old_string` antes de ejecutar el hook `PreToolUse`, así que falla sin que el guard evalúe la ruta y no prueba nada. Ese caso lo cubre V10 H3, que llama al hook directamente.

El mismo texto aplica a la mención de V11 en `design.md` §8 (paso 2) y a «Cambios requeridos» punto 1 del reviewer si se quiere dejar coherente. Es una corrección de redacción de un spec ya aprobado: decide el leader si pasa por `spec_author`.

## Archivos tocados

| Archivo | Cómo | Tasks |
|---------|------|-------|
| `scripts/branch_flow.mjs` | En su sitio: `branchRuleErrors` exportada + línea de cabecera | T1 |
| `docs/enforcement.md`, `docs/protocol.md`, `docs/specs.md`, `docs/architecture.md`, `docs/index.md`, `docs/installation.md`, `docs/conventions.md` | En su sitio | T6-T10, T17 |
| `specs/28-…/draft/scripts/harness_common.mjs.draft` | Draft: `branch_flow.mjs` en `ENFORCEMENT_PATHS`, `MIN_NODE_MAJOR = 26` | T2 |
| `specs/28-…/draft/scripts/harness_gate.mjs.draft` | Draft: import, `currentBranch`, regla de rama en `checkStaged` y `checkRange`, `--branch`, uso | T3 |
| `specs/28-…/draft/_github/workflows/harness.yml.draft` | Draft: `checkout@v7`, `setup-node@v7`, `node-version: 26`, `HEAD_REF`, `--branch` | T4 |
| `specs/28-…/draft/_claude/agents/leader.md.draft` | Draft: `branch_flow.mjs` en la lista de enforcement | T5 |
| `specs/28-…/draft/_claude/hooks/{guard,protocol}.mjs.draft`, `_claude/settings.json.draft` | Draft: mínima 26 | T14, T15 |
| `specs/28-…/draft/scripts/init.mjs.draft`, `init.sh.draft`, `githooks/{pre-commit,pre-merge-commit}.draft` | Draft: mínima 26 | T16 |
| `specs/28-…/{tasks.md,history.md}` | Marcas y Sesión actual | — |

## V8 — versiones en los releases (R19), 2026-12-09

| Action | `releases/latest` | Mayores no prerelease (30 últimas) | `using:` de `action.yml` en `v7` |
|--------|-------------------|-------------------------------------|----------------------------------|
| `actions/checkout` | `v7.0.1` | v7.0.1, v6.x, v5.x, v4.x, v3.x, v2.8.0 (ninguna mayor a 7) | `node24` |
| `actions/setup-node` | `v7.2.0` | v7.2.0, v7.1.0, v7.0.0, v6.x, v5.0.0, v4.x, v3.x, v2.5.2 (ninguna mayor a 7) | `'node24'` |

`v7` es la última mayor de las dos y su runtime es `node24`.

## Draft de enforcement

`node scripts/draft_flow.mjs check 28-imponer-el-nombre-de-rama-y-actualizar-la-ci-a-node-24` → código 1, once destinos, todos `[PEND] … (modificado)`:

`.claude/agents/leader.md`, `.claude/hooks/guard.mjs`, `.claude/hooks/protocol.mjs`,
`.claude/settings.json`, `.github/workflows/harness.yml`, `githooks/pre-commit`,
`githooks/pre-merge-commit`, `init.sh`, `scripts/harness_common.mjs`,
`scripts/harness_gate.mjs`, `scripts/init.mjs`. Ninguno es nuevo ni borrado.

Raíz de verificación: `node scripts/draft_flow.mjs stage <name> <dir>` con `<dir>` en el
scratchpad de la sesión; borrada al terminar, igual que el arnés (script Node fuera del
repo, escrito en su propia llamada y ejecutado en otra; repositorios temporales reales
con `core.hooksPath githooks`, borrados al terminar).

| Comprobación (en la raíz de `stage`) | Resultado |
|--------------------------------------|-----------|
| `./init.sh` | Código 0, `Entorno listo` |
| V1 (B1-B11 + `name 9-x`) | 12/12 PASS |
| V2 (P1-P12, `git merge` sin `--no-commit`, primer commit en rama sin commits) | 14/14 PASS |
| V3 (C1-C11, más rama vacía con y sin carpeta) | 13/13 PASS |
| V4, V5, V7 y comprobaciones de R22/R23 | 21/21 PASS |
| V6 (Grep, sin `specs/` ni `progress/`) | Patrón con `20` y con `24`: ninguna línea. Con `26`: 26 líneas en 13 archivos = las 25 de design §7.2 + 1 del párrafo nuevo de `installation.md` (`node-version: 26`) |
| V6 resto de la línea (R40) | `git diff --no-index` de los 7 archivos: solo cambian `20` → `26` (guard, protocol, settings x2, init.mjs x3, init.sh x2, pre-commit, pre-merge-commit) |
| V10 humo del guard y del hook de protocolo (6 casos obligatorios, H1, H2, `Edit` con `old_string` inexistente sobre `branch_flow.mjs`, PreToolUse `Agent`, `SubagentStop`, `Stop`) | 19/19 PASS (H1 → 2, H2 → 0) |
| V13 (N1-N9, incluido `24.15.0`) | 13/13 PASS |
| V14 comparación diferencial del guard (origin/main frente a la raíz de `stage`) | Corpus de 290 casos; control (`leader` `Write` `README.md`) bloqueado por la versión anterior (2); 5 diferencias, todas sobre `scripts/branch_flow.mjs` del `implementer` (`Write`, `Edit`, `touch`, `cp`, `mv`: antes 0, ahora 2); 0 regresiones |

En el repositorio (sin promover): `./init.sh` código 0, `Entorno listo`;
`node scripts/branch_flow.mjs check 28-…` → `[OK] resume 28_imponer-…` (V1, `resume`).

## Comprobación por `R<n>`

| R | Comprobación (comando o inspección) | Esperado | Obtenido |
|---|-------------------------------------|----------|----------|
| R1 | V1: `branchRuleErrors` exportada, sin git ni disco (B1-B11 por `import()`) | Listas de motivos exactas | PASS |
| R2 | V1 B1, B10 | `[]` | PASS |
| R3 | V1 B2, B3 | `[M1]` | PASS |
| R4 | V1 B4 | `[M2]` | PASS |
| R5 | V1 B9 | `[M4]` | PASS |
| R6 | V2 P2, P4, P5 (rechazo con M1, M2, M3); P11 rechaza por rutas protegidas sin M1-M4 | Código 1 con el motivo | PASS |
| R7 | V2 P1, P10 | Código 0 | PASS |
| R8 | V2 P9 (merge en curso con carpeta de otra feature: 0), P12 (sigue la regla de merge: 1) | Sin regla de rama | PASS |
| R9 | V2 P8 (`HARNESS_BYPASS=1`) | Código 0 | PASS |
| R10 | V3 C2, C3, C10 (antes de rutas protegidas), C4 (sin carpeta: 0) | M1/M3 con código 1 | PASS |
| R11 | V1 B6, B7, B8; V2 P6, P7; V3 C4, C13 | `[]` / código 0 | PASS |
| R12 | V2 P3 (`main` con `specs/9-x/`) | Código 1, M1 con `main` | PASS |
| R13 | V5: viñeta «Regla de rama» de `docs/enforcement.md` con el texto de design §6.1 | Presente | PASS |
| R14 | V1 B5; V3 C3 | M3 con `10-y, 9-x` | PASS |
| R15 | V3 C3 (rama `9_x`) y C2 | Código 1, M3 sea cual sea la rama | PASS |
| R16 | V5: decisión de varias carpetas y salida de emergencia en `docs/enforcement.md` | Presente | PASS |
| R17 | V4: `grep -c "uses: actions/checkout@v7"` | 1 | PASS |
| R18 | V4: `grep -c "uses: actions/setup-node@v7"`; sin `@v4` | 1; 0 | PASS |
| R19 | V8 (sección «V8» de este informe) | `v7` última mayor, `node24` | Registrado con fecha |
| R20 | V4: una sola línea con `github.head_ref` (`HEAD_REF:` en `env:`); `run` termina en `--branch "$HEAD_REF"` | Cumple | PASS |
| R21 | V4: `node-version: 26` = `MIN_NODE_MAJOR` | 26 = 26 | PASS |
| R22 | V5: párrafo «Versión de Node.js» de `docs/installation.md` | Presente, con la aclaración del 24 | PASS |
| R23 | V4, V6 y V5: fila `Node.js >= 26`, `MIN_NODE_MAJOR = 26`, respaldo y mensaje de `init.mjs`, `node-version: 26` | 26 en los cuatro | PASS |
| R24 | — | Anotaciones de la CI sin Node 20 | Pendiente: tras la promoción (V9a/V9b) |
| R25 | — | Run `success` con el commit de cierre | Pendiente: tras la promoción (V9b) |
| R26 | V7 (`isEnforcement`) | `true` para `branch_flow.mjs`, `false` para otro | PASS |
| R27 | V5: listas de `docs/enforcement.md` (2) y del draft de `leader.md` (1) | Incluyen `scripts/branch_flow.mjs` | PASS |
| R28 | V10: H1 → 2 y H2 → 0 en la raíz de `stage`; V14 | Bloqueo y permiso | PASS; V11 (agentes reales): pendiente: tras la promoción |
| R29 | V5: sin «ni el pre-commit ni la CI lo miran»; fila de capa 3 con la regla de rama | Cumple | PASS |
| R30 | V5: `protocol.md`, `specs.md`, `architecture.md`, `index.md` | Textos de design §6.3-§6.6 | PASS |
| R31 | `check` → 1 con once destinos; modo `100755` y `draft/` borrado, después de la promoción | — | Pendiente: tras la promoción |
| R32 | `./init.sh` en la raíz de `stage` y en el repositorio | Código 0, `Entorno listo` | PASS (con promoción simulada en `stage`) |
| R33 | V2 P9-P12, `git merge` sin `--no-commit`; V3 C6-C11 | Reglas vigentes de la capa 3 | PASS |
| R34 | V13 N1, N9 | `{ ok: false, … >= 26 (detectado 25.9.0 / 24.15.0) }` | PASS |
| R35 | V13 N2 | `{ ok: true, message: "Node.js 26.0.0" }` | PASS |
| R36 | V13 N3 (y con 24.15.0) | `[FAIL]` y código distinto de 0 | PASS |
| R37 | V13 N4 | `[OK] Versión de Node.js compatible (>= 26)` | PASS |
| R38 | V13 N5 (25.9.0 y 24.15.0), N8 (26.0.0) | Código 2 y mensaje exacto; con 26 no sale | PASS |
| R39 | V13 N6, N8 | Ídem | PASS |
| R40 | V6 resto de la línea (`git diff --no-index`) | Solo cambia `20` → `26` | PASS |
| R41 | V6 (con 26 en `conventions`, `architecture`, `enforcement`) | Textos de design §7.4 | PASS |
| R42 | V6: patrón con `20` y con `24` en la raíz de `stage` | Ninguna línea | PASS |
| R43 | — | `node -> v26.` y `Versión de Node.js compatible (>= 26)` en el log de la CI | Pendiente: tras la promoción (V9a/V9b) |
| R44 | V13 N7 | Código 1 y `[harness] se requiere Node.js >= 26 (detectado 25.9.0)` | PASS |

## Observaciones

- El guard dio un falso positivo al ejecutar con `Bash` comandos con `cd <dir> && … > ruta_relativa` o `sed -i ruta_relativa` (resolvió la ruta relativa contra la raíz del proyecto en lugar del `cd`): lo traté como falso positivo sobre rutas de mi lista (`draft/`, `tasks.md`) y repetí con `Write`/`Edit` y ruta literal, como indica el protocolo. No hay acciones humanas pendientes.
- `branch_flow.mjs` se editó en su sitio (T1), como pide design §4; tras la promoción pasa a ser de enforcement.
- El draft queda pendiente de promoción por el humano (`node scripts/draft_flow.mjs command 28-…`). Tras promover, `init.sh` y los dos `githooks/` deben conservar el modo `100755`.
