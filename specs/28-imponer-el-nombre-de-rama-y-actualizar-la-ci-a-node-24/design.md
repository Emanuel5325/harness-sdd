# Design — 28-imponer-el-nombre-de-rama-y-actualizar-la-ci-a-node-24

La feature hace tres cosas independientes:

1. La **regla de rama** (R1-R16). El pre-commit y la CI rechazan los cambios de una
   carpeta `specs/<name>/` hechos fuera de su rama `<id>_<slug>`. La regla vive en
   `scripts/branch_flow.mjs` y la aplica `scripts/harness_gate.mjs`.
2. La **CI con actions que corren sobre Node 24** (R17-R20, R24, R25). Sube
   `actions/checkout` y `actions/setup-node` a `v7`, cuyo runtime es `node24`.
3. La **versión mínima de Node.js pasa de 20 a 26** (R21-R23, R34-R44), por el
   pedido de cambio del humano sobre Q3 y su decisión sobre Q6 (2026-12-09). Cambia
   todos los lugares que la piden (§7.2) y la CI ejecuta el harness con la nueva
   mínima.

**Dos versiones de Node.js que no se mezclan.** El nombre de la feature
(`…-actualizar-la-ci-a-node-24`) y su título vienen del issue #28 y no se renombran
(A19). Su 24 es el **runtime de las actions** (punto 2): la versión con la que GitHub
ejecuta el código de `actions/checkout` y `actions/setup-node`, fijada por su
`action.yml` (`using: node24`). La **versión mínima del harness** (punto 3) es 26: la
que instala `setup-node` (`node-version: 26`) y con la que corren `init.mjs`,
`harness_gate.mjs` y los hooks. Ninguna de las dos se deduce de la otra; cuando una
action pase a `node26`, se cambia la etiqueta de la action, no la mínima, y viceversa.

Ámbito **harness**: no lleva tests. La evidencia son las comprobaciones reproducibles
de §9.

## 1. Estado de partida

Medido el 2026-12-09 en la rama `28_imponer-el-nombre-de-rama-y-actualizar-la-ci-a-node-24`
(HEAD `8593c47`, origin/main `70ed81a`).

- **Nombre de rama.** Solo lo comprueban `node scripts/branch_flow.mjs check <name>`
  (antes de crear o cambiar de rama) y las instrucciones del leader. Ni
  `githooks/pre-commit` (`harness_gate.mjs --staged`) ni la CI
  (`harness_gate.mjs --range`) lo miran. `docs/enforcement.md`, «Limitaciones
  conocidas», lo dice expresamente.
- **`harness_gate.mjs`.** Ya calcula las carpetas de `specs/` de un cambio
  (`featuresIn`), con la misma definición que necesita la regla de rama.
  - **`--staged`:** usa el índice frente a `HEAD`.
  - **`--range`:** usa `BASE...HEAD`, que excluye lo que los merges traen desde la
    base.
  - Las dos formas devuelven 0 en cuanto el cambio no toca rutas protegidas. Por
    eso hoy un commit que solo cambia `specs/` no pasa por ninguna regla.
- **`.github/workflows/harness.yml`.** Usa `actions/checkout@v4` y
  `actions/setup-node@v4`, cuyo `action.yml` declara `using: node20`.
  `node-version: 20` es la versión con la que se ejecutan los scripts del harness.
- **Versión mínima de Node.js.** Es 20 en todos los lugares de §7.2. El Node local
  del humano es v26.14.0 (medido el 2026-12-09).
- **Ramas abiertas.** Hay dos PR abiertos: #36 `26_definir-como-se-verifica-el-harness`
  y #38 `25_declarar-requisitos-reemplazados-y-definir-el-formato-de-carga-de-user-stories`.
  Cada uno toca solo su propia carpeta de `specs/` y su nombre cumple la regla.

## 2. Archivos

| Archivo | Cambio | Quién / cómo | R |
|---------|--------|--------------|---|
| `scripts/branch_flow.mjs` | Función exportada `branchRuleErrors` (§3.1); comentario de cabecera | `implementer`, **en su sitio** (hoy es protegida pero no de enforcement; §4) | R1-R5, R11, R14 |
| `scripts/harness_gate.mjs` | Importa `branchRuleErrors`; regla de rama en `checkStaged` y `checkRange`; `--range BASE HEAD --branch RAMA`; uso y cabecera (§3.3, §3.4) | `implementer`, **solo en el draft** | R6-R10, R12, R15, R33 |
| `scripts/harness_common.mjs` | `scripts/branch_flow.mjs` en `ENFORCEMENT_PATHS` (§4); `MIN_NODE_MAJOR = 26` (§7.2) | `implementer`, **solo en el draft** | R23, R26, R34, R35 |
| `.github/workflows/harness.yml` | `checkout@v7`, `setup-node@v7`, `node-version: 26` con su comentario, `HEAD_REF` y `--branch` (§5.3) | `implementer`, **solo en el draft** | R17-R21, R23 |
| `.claude/agents/leader.md` | `scripts/branch_flow.mjs` en la lista de archivos de enforcement de «Tras el comando de merge» | `implementer`, **solo en el draft** | R27 |
| `.claude/hooks/guard.mjs`, `.claude/hooks/protocol.mjs` | Comprobación de versión del bootstrap: `nodeMajor >= 26` y su mensaje (§7.2) | `implementer`, **solo en el draft** | R38, R39 |
| `.claude/settings.json` | Mensaje de Node.js de los dos `command` (§7.2) | `implementer`, **solo en el draft** | R40 |
| `scripts/init.mjs` | Respaldo de `checkNodeVersion` y línea `Versión de Node.js compatible` (§7.2) | `implementer`, **solo en el draft** | R23, R36, R37 |
| `init.sh`, `githooks/pre-commit`, `githooks/pre-merge-commit` | Mensaje de Node.js ausente; comentario de cabecera de `init.sh` (§7.2) | `implementer`, **solo en el draft** | R40 |
| `docs/enforcement.md` | Regla de rama en la capa 3, tabla de capas, bullet de la CI, listas de `ENFORCEMENT_PATHS` y «Limitaciones conocidas» (§6.1, §6.2, §6.7); versión mínima (§7.4) | `implementer` en su sitio | R13, R16, R27, R29, R41 |
| `docs/protocol.md` | Filas «Commit» y «PR» de «Puntos de control» (§6.3) | `implementer` en su sitio | R30 |
| `docs/specs.md` | Viñeta **Rama** de «Convenciones de nombres» (§6.4) | `implementer` en su sitio | R30 |
| `docs/architecture.md` | Fila «Ramas y PR» (§6.5); principio «Sin dependencias externas» (§7.4) | `implementer` en su sitio | R30, R41 |
| `docs/conventions.md` | Viñeta de «Scripts» (§7.4) | `implementer` en su sitio | R41 |
| `docs/index.md` | Entradas `pre-commit` y `branch_flow.mjs`; entrada nueva `Regla de rama` (§6.6) | `implementer` en su sitio | R30 |
| `docs/installation.md` | Fila de Node.js de «Requisitos» y párrafo «Versión de Node.js» (§7.3) | `implementer` en su sitio | R22, R23 |
| `specs/28-…/{tasks,process_implementer,history,feature}…` | Lo habitual | `implementer` | R31 |

**No cambian:** `harness.json`, `README.md`, `AGENTS.md`, `CLAUDE.md`,
`CHECKPOINTS.md`, `docs/verification.md`, los demás agentes de `.claude/agents/` y
`.claude/commands/`. Ninguno
menciona la versión mínima de Node.js (búsqueda del 2026-12-09). `githooks/pre-commit`
sigue ejecutando `harness_gate.mjs --staged`: solo cambia su mensaje.

## 3. Regla de rama

### 3.1 Función

En `scripts/branch_flow.mjs`, junto a `branchName`:

```js
/** Motivos por los que `branch` (string, o null con HEAD desacoplado) no puede llevar
 *  los cambios de las carpetas `features` de specs/. [] si puede. Sin git ni disco. */
export function branchRuleErrors(branch, features) {
  const names = [...new Set(features)].sort();
  if (names.length === 0) return [];
  if (names.length > 1) return [M3(names)];
  const [name] = names;
  let expected;
  try {
    expected = branchName(name);
  } catch (err) {
    if (err instanceof BranchFlowError) return [`specs/${name}/: ${err.message}`]; // M4
    throw err;
  }
  if (branch === null) return [M2(name, expected)];
  if (branch !== expected) return [M1(branch, name, expected)];
  return [];
}
```

`M1`-`M3` son solo notación: el `implementer` puede escribir los mensajes en línea,
siempre que el texto sea exactamente el de §3.2. El orden es el de `sort()` por
defecto, el mismo que usa `featuresIn`.

### 3.2 Mensajes

`<rama>` es la rama recibida, `<name>` la carpeta y `<esperada>` es
`branchName(<name>)`.

| Id | Caso | Texto |
|----|------|-------|
| M1 | Una carpeta, otra rama (también `main`) | `la rama '<rama>' no es la de la feature '<name>': sus cambios van en la rama '<esperada>'` |
| M2 | Una carpeta, HEAD desacoplado | `HEAD desacoplado: los cambios de specs/<name>/ van en la rama '<esperada>'` |
| M3 | Dos o más carpetas | `el cambio toca varias carpetas de specs/ (<a>, <b>, …): cada rama trabaja una sola feature` |
| M4 | Una carpeta con nombre que no es `<prefijo>-<slug>` | `specs/<name>/: nombre de feature inválido "<name>": se espera <prefijo>-<slug>` (el mensaje de `branchName` con el prefijo `specs/<name>/: `) |

Los motivos se escriben con `fail()` de `harness_gate.mjs`. Por tanto salen como
viñetas bajo `[harness] Commit/PR rechazado:`, seguidas de la línea de la salida de
emergencia.

### 3.3 Pre-commit (`checkStaged`)

Orden nuevo de `checkStaged(root)`:

1. `HARNESS_BYPASS=1`: sale con 0 (sin cambios; R9).
2. Lista de archivos del índice (sin cambios).
3. Con un merge en curso, se aplica `checkStagedMerge` (sin cambios) y **no** la
   regla de rama (R8).
4. **Nuevo:** `branchRuleErrors(currentBranch(root), featuresIn(files))`. Si hay
   motivos, `fail(motivos)` (R6, R12).
5. Rutas protegidas (sin cambios; R33).

`currentBranch(root)` ejecuta `git symbolic-ref -q HEAD`:

- código 0: devuelve la salida sin el salto de línea final ni el prefijo `refs/heads/`;
- código 1: HEAD desacoplado, devuelve `null`;
- otro código o error de ejecución: lanza una excepción. `main()` la convierte en
  `[harness] <mensaje>` y código 1, así que el chequeo falla cerrado.

En una rama todavía sin commits (`git init` recién hecho), `symbolic-ref` devuelve la
rama igualmente.

### 3.4 CI (`checkRange`)

- **Uso nuevo:** `node scripts/harness_gate.mjs --range BASE HEAD --branch RAMA`.
  Las posiciones son fijas: `argv.length === 5` y `argv[3] === "--branch"`. La forma
  anterior `--range BASE HEAD` sin `--branch` cae en el mensaje de uso, que pasa a
  ser `uso: node scripts/harness_gate.mjs --staged | --merge-commit | --range BASE HEAD --branch RAMA`,
  con código 2. Así falla cerrada.
- **Orden nuevo de `checkRange(root, base, head, branch)`:**
  1. Trailer `Harness-Bypass`: sale con 0 (sin cambios).
  2. Merges sin revisar (sin cambios).
  3. Lista de archivos de `BASE...HEAD` (se calcula antes que ahora).
  4. **Nuevo:** `branchRuleErrors(branch, featuresIn(files))`. Si hay motivos,
     `fail(motivos)` (R10, R15).
  5. Rutas protegidas y feature `done` con `APPROVED` (sin cambios; R33).
- **Rama del PR.** La CI pasa siempre una cadena (`github.head_ref`), nunca `null`.
  Una cadena vacía no coincide con ninguna rama esperada: con una carpeta da M1, y
  sin carpetas se acepta.

### 3.5 Casos límite

| Situación | Resultado | Por qué |
|-----------|-----------|---------|
| La rama de la feature y un commit que solo cambia `progress/` | Acepta | Sin carpetas (R11) |
| Commit del alta de una feature en su rama (Caso A del leader) | Acepta | Una carpeta, rama esperada |
| Commit de la promoción del draft (`Agente: humano`), que incluye `specs/<name>/` | Acepta | Una carpeta, rama esperada; la regla de rutas protegidas sigue igual |
| `/sync-main`: el commit del merge trae carpetas de otras features | Acepta en el pre-commit, porque con merge en curso no se aplica (R8), y en la CI, porque `BASE...HEAD` no las cuenta | R8, R10 |
| La resolución de un conflicto deja en otra carpeta un contenido distinto del de la base | La CI la cuenta: rechaza con M3 | Excepción a «Toca solo la carpeta de tu feature»: salida de emergencia (Q1) |
| Excepción aprobada por el humano para tocar `specs/<otra>/` (precedente: feature 24 con `specs/11-…/`) | Rechaza (M1 o M3) | Q1: salida de emergencia, con el motivo en `progress/history/_bootstrap.md` |
| PR desde un fork cuya rama se llama `main` y toca una carpeta | Rechaza con M1 | R12 |
| Push directo a `main` | La CI no ejecuta `harness_gate.mjs` | El paso solo corre en `pull_request` (§6.1) |
| Falta `scripts/branch_flow.mjs` | El import estático de `harness_gate.mjs` falla, el hook sale con un código distinto de 0 y el commit se rechaza | Falla cerrado; `init` además informa `Falta archivo base` |

## 4. `branch_flow.mjs` pasa a ser de enforcement (Q5)

- **Motivo.** El pre-commit ejecuta `branch_flow.mjs` en cada commit, a través de
  `harness_gate.mjs`. Un cambio en su sitio activaría una regla de la capa 3 que
  ningún humano vio, que es justo lo que evita el draft (`docs/enforcement.md`,
  «Draft de enforcement», «Motivo»). Además `harness_common.mjs` e
  `issue_import.mjs`, los otros módulos que importa la capa 3, ya están en la lista.
- **Comentario** en `ENFORCEMENT_PATHS`:
  `"scripts/branch_flow.mjs", // lo importa scripts/harness_gate.mjs (regla de rama)`.
- **Orden obligatorio.** Hoy `branch_flow.mjs` **no** es de enforcement, y
  `draft_flow.mjs` rechaza un draft cuyo destino no lo es. Por eso el `implementer`
  edita `branch_flow.mjs` **en su sitio** (T1) y no lo pone en el draft. El cambio
  solo añade una función exportada, así que no altera `name`, `check`, `pr-title` ni
  `pr-body`.
- **Después de la promoción** `branch_flow.mjs` ya es de enforcement. Si el reviewer
  pide cambios en él, el `implementer` lo corrige con
  `node scripts/draft_flow.mjs add <name> scripts/branch_flow.mjs` y la promoción se
  repite.
- **Consecuencias para la verificación.** Cambian `scripts/harness_common.mjs`,
  `.claude/hooks/guard.mjs` y el `command` del `PreToolUse` de `.claude/settings.json`,
  así que hace falta la **prueba de guards con agentes reales**
  (`docs/verification.md`, punto 5; V11). Como cambia `guard.mjs` (§7), también hace
  falta la **comparación diferencial** (punto 4; V14).

## 5. Actions de la CI

### 5.1 Verificación en los releases (2026-12-09)

Consultado con `gh api` en solo lectura:

| Action | Último release (`releases/latest`) | Etiqueta mayor `v7` → commit | `using` del `action.yml` en `v4` / `v5` / `v6` / `v7` |
|--------|-------------------------------------|------------------------------|---------------------------------------------------|
| `actions/checkout` | `v7.0.1` (2026-07-20); `v7.0.0` del 2026-06-18 | `3d3c42e5aac5ba805825da76410c181273ba90b1` (= `v7.0.1`) | `node20` / `node24` / `node24` / `node24` |
| `actions/setup-node` | `v7.2.0` (2026-12-02); `v7.0.0` del 2026-07-14 | `8fccf151e3ba8038c300f83b40c8fd1e94f9c5ce` (= `v7.2.0`) | `node20` / `node24` / `node24` / `node24` |

No hay ninguna mayor posterior a `v7`, ni siquiera en prerelease. El issue decía que
la última mayor de `checkout` era v6, pero ya había salido v7.

### 5.2 Cambios incompatibles revisados

| Versión | Cambio | Efecto en `harness.yml` |
|---------|--------|-------------------------|
| `checkout` v5 | Pasa a `node24`; exige runner v2.327.1 o posterior | `ubuntu-latest` alojado por GitHub: ninguno |
| `checkout` v6 | Las credenciales de `persist-credentials` se guardan en un archivo aparte | `harness_gate.mjs` solo lee historia local (`fetch-depth: 0`): ninguno |
| `checkout` v7 | Bloquea el checkout de PR de forks en `pull_request_target` y `workflow_run`; módulo ESM | El workflow usa `pull_request`: ninguno |
| `setup-node` v5 | Pasa a `node24`; caché automática si detecta el gestor de paquetes | Ver v6 |
| `setup-node` v6 | Caché automática solo para npm con `packageManager` o `devEngines.packageManager` en el `package.json` de la raíz; quita `always-auth` | La raíz no tiene `package.json` (`CHECKPOINTS.md` C3) y no se usa `always-auth`: ninguno |
| `setup-node` v7 | Quita el `NODE_AUTH_TOKEN` de relleno; módulo ESM | Sin `registry-url`: ninguno |

### 5.3 `harness.yml` de destino

Solo cambian las líneas marcadas. El resto queda igual que hoy.

```yaml
      - uses: actions/checkout@v7                       # antes @v4
        with:
          fetch-depth: 0
      - uses: actions/setup-node@v7                     # antes @v4
        with:
          # Versión mínima del harness (MIN_NODE_MAJOR de scripts/harness_common.mjs y
          # docs/installation.md): la CI comprueba que los scripts funcionan con ella.
          # No es el Node con el que corren las actions (lo fija su action.yml).
          node-version: 26                              # antes 20
      # (comentario y paso de init sin cambios)
      - name: Cambios protegidos con feature aprobada y rama de la feature   # nombre nuevo
        if: github.event_name == 'pull_request'
        env:
          # La rama del PR la elige quien lo abre: llega por env, nunca interpolada en run.
          HEAD_REF: ${{ github.head_ref }}
        run: node scripts/harness_gate.mjs --range "origin/${{ github.base_ref }}" "${{ github.event.pull_request.head.sha }}" --branch "$HEAD_REF"
```

Las líneas marcadas con `#` a la derecha son anotaciones de este diseño y **no** van
en el archivo. El nombre del job (`harness`) no cambia, así que una regla de
protección de rama que exija ese check sigue valiendo.

## 6. Textos de la documentación

### 6.1 `docs/enforcement.md`, «Capa 3 — chequeo en git» (R13, R16)

Nueva viñeta después de la de **pre-merge-commit** y antes de la de **CI**:

```markdown
- **Regla de rama** (pre-commit sin merge en curso y CI; `branchRuleErrors` de
  `scripts/branch_flow.mjs`). Las carpetas `specs/<name>/` que cambia el commit (el
  índice frente a `HEAD`) o el PR (`BASE...HEAD`) deciden en qué rama puede ir:
  - **Ninguna carpeta:** se acepta en cualquier rama, también en `main`, en las
    ramas que no son de feature y con HEAD desacoplado. Las demás reglas de la capa
    siguen aplicando (p. ej. las rutas protegidas exigen una feature).
  - **Una carpeta:** solo en su rama `<id>_<slug>`
    (`node scripts/branch_flow.mjs name <name>`). En `main`, en otra rama o con HEAD
    desacoplado se rechaza.
  - **Varias carpetas:** se rechaza en cualquier rama, porque cada rama trabaja una
    sola feature (`docs/specs.md`). Una excepción aprobada por el humano (p. ej.
    corregir el spec de otra feature) solo pasa por la salida de emergencia, con el
    motivo en `progress/history/_bootstrap.md`.

  En la CI no cuentan las carpetas que un commit de merge trae desde la base. La rama
  del PR (`github.head_ref`) llega a `--branch` por una variable de entorno del paso,
  nunca interpolada en el `run`. En el push a `main` la CI solo ejecuta `init`, así
  que esta regla no se aplica. Con un merge en curso, el pre-commit no la aplica: la
  aplica la CI sobre el PR.
```

En la viñeta **CI** existente, `--range BASE HEAD` pasa a
`--range BASE HEAD --branch RAMA`, y se añade la subviñeta «la regla de rama, antes
de mirar las rutas protegidas y aunque el PR no toque ninguna». En la viñeta
**pre-commit** sin merge se añade al final: «antes, aplica la regla de rama».

### 6.2 `docs/enforcement.md`, tabla de capas y limitaciones (R29)

- **Fila 3 de «Las 3 capas»**, columna «Qué impide»:
  `Rechaza commits/PRs que tocan código sin feature, cambios de una carpeta de specs/ fuera de su rama y commits de merge sin revisar`.
- **«Limitaciones conocidas».** La viñeta que empieza «El nombre de rama solo lo
  comprueban…» pasa a decir:

  ```markdown
  - La regla de rama solo mira qué carpetas de `specs/` cambia un commit o un PR: no
    comprueba de dónde parte la rama (lo hace `scripts/branch_flow.mjs check`) ni
    rechaza una rama mal nombrada que no cambia ninguna carpeta. `check` rechaza de
    más si los commits de la rama están también en otra (p. ej. una rama de
    respaldo), y no detecta una base con commits de una rama ya borrada que no dan
    de alta features.
  ```

### 6.3 `docs/protocol.md`, «Puntos de control» (R30)

| Fila | Columna «Qué se comprueba» nueva |
|------|----------------------------------|
| `Commit` | `Rutas protegidas con exactamente una feature in_progress/done; cambios de specs/<name>/ solo en su rama (regla de rama); merge revisado` (con los acentos graves del original) |
| `PR` | `Feature done con process_reviewer.md APPROVED; merges revisados; la rama del PR es la de su única carpeta de specs/ (regla de rama)` |

La columna «Quién lo impone» de `PR` pasa a `CI (--range ... --branch)`.

### 6.4 `docs/specs.md`, viñeta **Rama** (R30)

Al final de la viñeta: «La imponen el pre-commit y la CI con la regla de rama
(`docs/enforcement.md`, «Capa 3 — chequeo en git»).»

### 6.5 `docs/architecture.md` (R30)

En la fila «Ramas y PR», la responsabilidad pasa a: «Nombre de rama, regla de rama
del pre-commit y la CI, comprobación antes de crear o cambiar de rama, título y
cuerpo del PR».

### 6.6 `docs/index.md` (R30)

| Entrada | Significado nuevo | Dónde se define |
|---------|-------------------|-----------------|
| `pre-commit` | Hook de git que rechaza commits sobre rutas protegidas sin feature, cambios de una carpeta de `specs/` fuera de su rama y commits de merge sin revisar. | Sin cambios |
| `branch_flow.mjs` | Script que calcula el nombre de rama, define la regla de rama que aplican el pre-commit y la CI, comprueba antes de crear o cambiar de rama y genera el título y el cuerpo del PR. | Las actuales y además [docs/enforcement.md](enforcement.md), «Capa 3 — chequeo en git» |
| `Regla de rama` (nueva, sección «Capas y piezas de enforcement», en su orden) | Regla de la capa 3: un cambio que toca una carpeta `specs/<name>/` solo se acepta en su rama `<id>_<slug>`, uno que toca varias se rechaza y uno que no toca ninguna se acepta en cualquier rama. | [docs/enforcement.md](enforcement.md), «Capa 3 — chequeo en git» |

### 6.7 Listas de archivos de enforcement (R27)

En las dos listas de `docs/enforcement.md` («Merge de `origin/main`» >
«Archivos de enforcement» y «Draft de enforcement» > «Alcance») y en la de
`.claude/agents/leader.md` («Tras el comando de merge»), `scripts/branch_flow.mjs`
va después de `scripts/draft_flow.mjs`.

## 7. Versión de Node.js (Q3, Q6)

### 7.1 Decisión y datos

Calendario oficial (`nodejs/Release`, `schedule.json`, consultado el 2026-12-09):

| Versión | Fase hoy | Fin de soporte |
|---------|----------|----------------|
| 20 | Sin soporte | 2026-04-30 |
| 22 | Mantenimiento | 2027-04-30 |
| 24 | LTS en mantenimiento (desde 2026-10-20) | 2028-04-30 |
| 26 | LTS activa (desde 2026-10-28) | 2029-04-30 |

**Decisión: subir la mínima de 20 a 26 en esta feature.** El humano pidió hacer la
subida en esta feature al pedir cambios sobre Q3 y eligió 26, la LTS activa, al
decidir Q6 (2026-12-09, `history.md`, «Intervenciones del humano»). El issue planteaba
24 (§7.6, A15).

1. Node 20 no recibe parches de seguridad desde el 2026-04-30.
2. La CI ejecuta el harness con la versión mínima declarada, para comprobar que los
   scripts funcionan con ella. El criterio C5 ata `node-version` a esa mínima, así que
   `node-version` pasa a 26 junto con la mínima (A10).
3. El aviso de deprecación de C6 lo producen las actions que **corren** sobre Node 20
   (su `using: node20`), no el `node-version` que instalan: lo quita `@v7`, cuyo
   runtime es `node24` (§5.1). Subir la mínima no es necesario para C6, pero tampoco
   lo estorba. Que la mínima (26) sea mayor que el runtime de las actions (24) no
   importa: son procesos distintos. GitHub ejecuta el código de la action con su
   propio Node 24, y los pasos `run` usan el `node` que `setup-node` deja en el `PATH`
   (26).
4. Node 26 es la LTS activa desde el 2026-10-28, con soporte hasta el 2029-04-30: un
   año más de margen que 24, que desde el 2026-10-20 está en mantenimiento.

**Consecuencia para quien use el harness.** Con un Node anterior a 26 (también 24 y
25), el guard y el hook de protocolo bloquean **todas** las herramientas de Claude
Code (R38, R39), `init` falla (R36) y el pre-commit rechaza todo commit (R44). Es el
comportamiento fail-closed vigente con la mínima 20, aplicado a la nueva mínima. El
Node local del humano es v26.14.0 (medido de nuevo el 2026-12-09), así que la
promoción no lo bloquea.

### 7.2 Lugares que piden la versión mínima

Búsqueda del 2026-12-09 (V6) sobre los archivos versionados fuera de `specs/` y
`progress/`: 25 apariciones en 13 archivos. Repetida el mismo día en `7170b13` (tras
la decisión Q6) con el patrón de V6 para cualquier número del 20 al 29: devuelve las
mismas 25 líneas, todas con 20, y ninguna con 24 ni con 26. La tabla las recoge
todas. «→» separa el texto actual del de destino; el resto de cada línea no cambia
(R40).

| Lugar | Línea | Hoy | Destino | Vía | R |
|-------|-------|-----|---------|-----|---|
| `scripts/harness_common.mjs` | 10 | `MIN_NODE_MAJOR = 20` | `MIN_NODE_MAJOR = 26` | draft (T2) | R23, R34, R35, R44 |
| `scripts/init.mjs` | 43, 45 | Respaldo de `checkNodeVersion`: `major >= 20` y `se requiere Node.js >= 20 (detectado …)` | `major >= 26` y `se requiere Node.js >= 26 (detectado …)` | draft (T16) | R23 |
| `scripts/init.mjs` | 223 | `Versión de Node.js compatible (>= 20)` | `Versión de Node.js compatible (>= 26)` | draft (T16) | R37 |
| `.github/workflows/harness.yml` | 17 | `node-version: 20` | `node-version: 26` | draft (T4) | R21, R23 |
| `.claude/hooks/guard.mjs` | 17, 19, 20 | `nodeMajor >= 20`; `se requiere Node.js >= 20 (detectado `; `Instala Node.js >= 20 y vuelve` | Los mismos textos con 26 | draft (T14) | R38 |
| `.claude/hooks/protocol.mjs` | 15, 17, 18 | Ídem | Ídem con 26 | draft (T14) | R39 |
| `.claude/settings.json` | 11, 21 | `Node.js >= 20 es obligatorio y debe estar en el PATH` | `Node.js >= 26 es obligatorio y debe estar en el PATH` | draft (T15) | R40 |
| `init.sh` | 2 | `(Node.js >= 20).` | `(Node.js >= 26).` | draft (T16) | R40 |
| `init.sh`, `githooks/pre-commit`, `githooks/pre-merge-commit` | 4 | `Node.js >= 20 es obligatorio y no está en el PATH` | `Node.js >= 26 es obligatorio y no está en el PATH` | draft (T16) | R40 |
| `docs/installation.md` | 7 | `Node.js >= 20` (fila de «Requisitos») | `Node.js >= 26` | en su sitio (T10) | R23 |
| `docs/conventions.md`, `docs/architecture.md`, `docs/enforcement.md` | §7.4 | §7.4 | §7.4 | en su sitio (T17) | R41 |

En `guard.mjs` y `protocol.mjs` la comprobación sigue en el bootstrap, antes de los
`import()` dinámicos de los módulos del harness, para que un Node viejo reciba el
mensaje claro y no un error de sintaxis (comentario de cabecera de `guard.mjs`). Por
eso no importan `MIN_NODE_MAJOR` (A17).

### 7.3 Texto de `docs/installation.md` (R22, R23)

En la tabla de «Requisitos», la primera columna de la fila de Node.js pasa a
`Node.js >= 26`; el resto de la fila no cambia. Después de la tabla:

```markdown
**Versión de Node.js.** La versión mínima es 26 (LTS con soporte hasta el
2029-04-30). La feature `28-imponer-el-nombre-de-rama-y-actualizar-la-ci-a-node-24`
la subió desde 20, que dejó de tener soporte el 2026-04-30. El 24 de ese nombre es la
versión con la que corren las actions de la CI (`using: node24` en el `action.yml` de
`actions/checkout` y `actions/setup-node`), no la mínima del harness. La CI
(`.github/workflows/harness.yml`) ejecuta el harness con la versión mínima
(`node-version: 26`) para comprobar que los scripts funcionan con ella. Con un Node
anterior, el hook de Claude Code bloquea todas las herramientas, `init` falla y el
pre-commit rechaza los commits. Quien cambie la mínima cambia en la misma feature
todos los lugares que la piden: `MIN_NODE_MAJOR` de `scripts/harness_common.mjs`, el
respaldo de `checkNodeVersion` y el mensaje de compatibilidad de `scripts/init.mjs`,
el `node-version` de la CI, esta tabla, la comprobación de versión de
`.claude/hooks/guard.mjs` y `.claude/hooks/protocol.mjs`, los mensajes de
`.claude/settings.json`, `init.sh` y `githooks/`, y los documentos que declaran la
versión (`docs/conventions.md`, `docs/architecture.md` y `docs/enforcement.md`).
```

### 7.4 Textos de los demás documentos (R41)

| Archivo | Hoy | Destino |
|---------|-----|---------|
| `docs/conventions.md`, «Scripts» | `Node.js >= 20 solo con módulos` | `Node.js >= 26 solo con módulos` |
| `docs/architecture.md`, principio 2 | `Scripts en Node.js >= 20 solo con módulos` | `Scripts en Node.js >= 26 solo con módulos` |
| `docs/enforcement.md`, «Capa 2 — hook `guard.mjs`», 1.er párrafo | `(Node.js >= 20, solo módulos` | `(Node.js >= 26, solo módulos` |
| Ídem, párrafo del `command` (dos líneas seguidas) | `Node.js >= 20 es` y `con un Node anterior a 20, también sale` | `Node.js >= 26 es` y `con un Node anterior a 26, también sale` |
| `docs/enforcement.md`, «Capa 2 — hook de protocolo», «Fail-closed» | `Con Node anterior a 20 el script sale con 2` | `Con Node anterior a 26 el script sale con 2` |
| `docs/enforcement.md`, «Contrato del script» de los scripts de acción humana | `Node 20+ sin dependencias` | `Node 26+ sin dependencias` |

### 7.5 Compatibilidad de los scripts con Node 26

- El harness solo usa módulos `node:*` y hoy funciona con Node 20 (CI) y con Node 26
  (local del humano, v26.14.0, `./init.sh` en verde), los dos extremos del salto. Toda
  la verificación local de §9 se ejecuta con ese Node 26.
- Búsqueda de APIs retiradas o con aviso nuevo entre 20 y 26 en los `.mjs`, `.js` y
  `.sh` versionados (2026-12-09): no hay `import … assert { … }` (retirado en 22),
  `SlowBuffer`, `fs.F_OK`/`R_OK`/`W_OK`/`X_OK`, `url.parse`, `util.is*`,
  `util._extend`, `crypto.createCipher`, `tls.createSecurePair`, `process.binding`,
  `new Buffer(`, `punycode` ni `fs.rmdir` (las apariciones de `rmdir` en `guard.mjs`
  son nombres de comandos de shell en listas de texto). El único `spawnSync` con
  `shell: true` (`scripts/issue_import.mjs`, línea 89) pasa una sola cadena sin lista
  de argumentos, así que no le afecta DEP0190.
- **`setup-node` encuentra Node 26.** El manifiesto que usa `actions/setup-node`
  (`actions/node-versions`, `versions-manifest.json`, consultado el 2026-12-09 en
  solo lectura con `gh api`) tiene `26.15.0`, `26.14.0` y `26.13.1` estables con
  binario `linux`/`x64`. `node-version: 26` resuelve a la última 26.x.
- La comprobación definitiva es la CI con `node-version: 26` (R25, R43).

### 7.6 Versión de destino (Q6, decidida)

| Opción | Soporte | A favor | En contra |
|--------|---------|---------|-----------|
| 22 | Hasta 2027-04-30 (mantenimiento) | Menos ruptura para quien use 22 | Habría que volver a subirla en unos meses |
| 24 | Hasta 2028-04-30 (LTS en mantenimiento) | Es la que planteaba el issue (y el número del título, que en realidad se refiere al runtime de las actions) | Ya está en mantenimiento; un año menos de margen |
| **26 (decisión del humano)** | Hasta 2029-04-30 (LTS activa) | Máximo margen; es la LTS que hoy recomienda Node.js; es la versión local del humano | Deja fuera a quien use 22, 24 o 25; exige la última LTS a todo adoptante |

El humano eligió 26 el 2026-12-09. Respecto de la versión anterior del spec (24),
cambia el número en R21-R23, R34-R44 y en §7, V4, V6, V9 y V13; la lista de lugares de
§7.2 no cambia. Además se aclara la diferencia con el runtime de las actions (R22,
§7.3 y el comentario de §5.3), V13 añade el caso N9 (una versión 24 se rechaza) y R42
y V6 añaden la búsqueda con 24.

## 8. PR de prueba (Q4)

La CI solo se ejecuta en GitHub, así que R24 y R25 necesitan un push y un PR. Con la
propuesta por defecto, el PR de prueba es el de esta feature:

1. El `implementer` termina con el draft pendiente. El leader commitea, el humano
   promueve y el leader commitea los destinos (`Agente: humano`).
2. El leader orquesta la prueba de guards con agentes reales (V11).
3. El leader **propone** al humano el push de la rama y el PR, con la regla habitual
   de `leader.md` («Push» y «PR»: confirmación explícita para cada uno). Le explica
   que la CI saldrá roja **solo** en el paso de `harness_gate.mjs`, porque la
   feature aún no está en `done`.
4. El reviewer hace la **comprobación previa** V9a sobre ese run: sin anotaciones de
   Node 20, `init` ejecutado con Node 26 (R43), y `checkout`, `setup-node` e `init`
   en verde. El paso de
   `harness_gate.mjs` debe fallar solo con el mensaje de rutas protegidas sin feature
   `done`, sin M1-M4, lo que demuestra que la regla de rama aceptó la rama. V3 (C9)
   cubre en local que, con la feature en `done` y `APPROVED`, el gate sale con 0.
5. Tras el `APPROVED`, el `implementer` cierra la feature y el leader commitea. Con
   la confirmación del humano, hace push del cierre.
6. El leader hace la **comprobación final** V9b sobre el run del commit de cierre: la
   conclusión es `success`, no hay anotaciones de Node 20 y `init` se ejecutó con
   Node 26. La registra en «Notas» de
   la Sesión actual de `history.md`, o en la Bitácora si la sesión ya se cerró. Si
   falla, se lo muestra al humano y le pregunta qué hacer (la feature ya está en
   `done`).

**Si el humano no confirma el push del paso 3,** el reviewer registra V9a como «no
ejecutable: sin push» y evalúa R24, R25 y R43 con V8, V3, V4 y V13. Entonces la
evidencia en GitHub queda solo con V9b.

## 9. Verificación

**Arnés.** Se siguen las reglas de `docs/verification.md` («Cómo ejecutarlo sin armar
rutas por partes»):

- un script Node fuera del repositorio, escrito en su propia llamada y ejecutado en
  otra;
- repositorios temporales reales (`fs.mkdtempSync`), creados con una copia de los
  archivos de `git ls-files` de la raíz que se prueba;
- un `git init` con un commit inicial en `main` hecho sin hooks y, después,
  `core.hooksPath githooks`.

Los commits de prueba se hacen **dentro del arnés** (`spawnSync("git", …)`). Así se
ejecuta el `githooks/pre-commit` real. Antes de la promoción, la raíz es la de
`node scripts/draft_flow.mjs stage <name> <dir>`. Después, es el repositorio
(copiado al temporal: nunca se commitea en él). En las tablas, `base` es una rama
creada en el commit inicial.

### V1 — `branchRuleErrors` (R1-R5, R11, R14)

El arnés importa `scripts/branch_flow.mjs` de la raíz que se prueba con
`import(pathToFileURL(...))` y compara el resultado exacto:

| Caso | `branch` | `features` | Esperado |
|------|----------|------------|----------|
| B1 | `9_x` | `["9-x"]` | `[]` |
| B2 | `9_y` | `["9-x"]` | `[M1]` con `9_y`, `9-x`, `9_x` |
| B3 | `main` | `["9-x"]` | `[M1]` con `main` |
| B4 | `null` | `["9-x"]` | `[M2]` |
| B5 | `9_x` | `["9-x", "10-y"]` | `[M3]` con `10-y, 9-x` |
| B6 | `main` | `[]` | `[]` |
| B7 | `null` | `[]` | `[]` |
| B8 | `otra/rama` | `[]` | `[]` |
| B9 | `Foo_bar` | `["Foo_bar"]` | `[M4]` |
| B10 | `202612051440_harness-guard` | `["202612051440-harness-guard"]` | `[]` |
| B11 | `9_x` | `["9-x", "9-x"]` | `[]` (sin repetidos) |

Además, `node scripts/branch_flow.mjs name 9-x` sigue imprimiendo `9_x`, y `check`
sobre la propia feature sigue saliendo con 0 (`resume`).

### V2 — pre-commit real (R6-R9, R12, R33)

| Caso | Rama | Cambio en el índice | Esperado |
|------|------|---------------------|----------|
| P1 | `9_x` | `specs/9-x/history.md` | 0 |
| P2 | `9_y` | `specs/9-x/history.md` | 1, M1 |
| P3 | `main` | `specs/9-x/history.md` | 1, M1 con `main` |
| P4 | HEAD desacoplado (`git switch --detach`) | `specs/9-x/history.md` | 1, M2 |
| P5 | `9_x` | `specs/9-x/a.md` y `specs/10-y/a.md` | 1, M3 |
| P6 | `main` | `progress/nota.md` | 0 |
| P7 | `otra` | `progress/nota.md` | 0 |
| P8 | `9_y` | `specs/9-x/history.md`, con `HARNESS_BYPASS=1` | 0 |
| P9 | `9_x` (con `specs/9-x/` ya commiteada) | Merge `--no-ff --no-commit` de `base`, que añadió `specs/10-y/feature.json`, más `specs/9-x/process_reviewer_merge.md` con `**Veredicto:** APPROVED` | 0 (la regla de rama no se aplica; la de merge sí) |
| P10 | `9_x` | `docs/x.md` y `specs/9-x/feature.json` con `status` `in_progress` | 0 (regresión) |
| P11 | `9_x` | Solo `docs/x.md` | 1 con el mensaje vigente de rutas protegidas, sin M1-M4 (regresión) |
| P12 | `9_x` | `specs/9-x/a.md`, en un commit de merge en curso sin revisión aprobada | 1 con el mensaje vigente de merge (regresión) |

`git merge` sin `--no-commit` sigue rechazado por `pre-merge-commit` (regresión,
R33).

### V3 — CI (`--range`) (R10, R15, R33)

Se ejecuta `node scripts/harness_gate.mjs --range base <ref> --branch <rama>` en el
repositorio temporal:

| Caso | Rango `base...<ref>` | `--branch` | Esperado |
|------|---------------------|-----------|----------|
| C1 | Commit en `specs/9-x/` | `9_x` | 0 |
| C2 | Ídem | `otra` | 1, M1 |
| C3 | Commits en `specs/9-x/` y `specs/10-y/` | `9_x` | 1, M3 |
| C4 | Solo `progress/nota.md` | `cualquiera` | 0 |
| C5 | Ídem C1, sin `--branch` | — | 2, mensaje de uso nuevo |
| C6 | Ídem C2, más un commit con el trailer `Harness-Bypass: prueba` | `otra` | 0 |
| C7 | `9_x` con un merge revisado de `base` (P9), que trajo `specs/10-y/` | `9_x` | 0 (`10-y` no cuenta) |
| C8 | `docs/x.md` y `specs/9-x/feature.json` en `in_progress` | `9_x` | 1, mensaje vigente de rutas protegidas sin feature `done`, sin M1-M4 |
| C9 | `docs/x.md`, `specs/9-x/feature.json` en `done` y `process_reviewer.md` `APPROVED` | `9_x` | 0 |
| C10 | Ídem C9 | `otra` | 1, M1 (la regla de rama va antes) |
| C11 | Un commit de merge sin revisar en el rango | `9_x` | 1, mensaje vigente de merges sin revisar |

### V4 — workflow (R17, R18, R20, R21)

En `.github/workflows/harness.yml` (antes de la promoción, en el draft o en la raíz de
`stage`):

- `grep -c "uses: actions/checkout@v7"` → 1;
- `grep -c "uses: actions/setup-node@v7"` → 1;
- `grep -c "@v4"` → 0;
- `grep -n "node-version:"` → `26`, igual a `MIN_NODE_MAJOR` (V6);
- `grep -n "github.head_ref"` → una sola línea, la de `HEAD_REF:` dentro de `env:`;
- la línea `run:` del gate termina en `--branch "$HEAD_REF"`.

### V5 — documentación (R13, R16, R27, R29, R30)

Con `grep -n` o leyendo el archivo, se comprueba que los textos de §6.1-§6.7 están en
su sitio. También se comprueba que `docs/enforcement.md` ya no contiene «ni el
pre-commit ni la CI lo miran». `./init.sh` comprueba los enlaces de `docs/index.md`
(V12).

### V6 — versión mínima en los textos (R21-R23, R40-R42)

Con la herramienta `Grep` (ripgrep), no con `grep` en `Bash`: el guard puede leer el
`>` de `>=` dentro de un comando de `Bash` como una redirección y bloquearlo (pasó al
redactar este spec, 2026-12-09). Sobre la raíz que se prueba, sin `specs/` ni
`progress/` (glob `!{specs,progress}/**`):

- **Sin restos de 20 (R42):** el patrón
  `(>= ?|Node(\.js)? |anterior a |node-version: |MIN_NODE_MAJOR = )20([^0-9]|$)` no
  devuelve ninguna línea. Hoy devuelve 25 en 13 archivos (§7.2), lo que demuestra que
  el patrón encuentra todos los lugares.
- **Sin 24 como mínima (R42):** el mismo patrón con `24` en lugar de `20` no devuelve
  ninguna línea. Comprueba que el runtime de las actions (24) no se ha mezclado con la
  mínima. Las menciones legítimas de ese runtime (`using: node24`, `@v7`) no
  coinciden con el patrón.
- **Con 26 (R21, R23, R40, R41):** el mismo patrón con `26` devuelve exactamente las
  25 líneas de §7.2 (mismos archivos y mismas líneas), más las del párrafo nuevo de
  `docs/installation.md` (§7.3) que coincidan. Hoy no devuelve ninguna (§7.2).
- **Resto de la línea (R40):** `git diff` (antes de la promoción,
  `git diff --no-index -- <ruta> <ruta de draft>`) de `.claude/hooks/guard.mjs`,
  `.claude/hooks/protocol.mjs`, `.claude/settings.json`, `scripts/init.mjs`,
  `init.sh`, `githooks/pre-commit` y `githooks/pre-merge-commit` muestra solo los
  cambios de `20` a `26` de §7.2.
- El párrafo de §7.3 está en `docs/installation.md` (R22).

### V7 — `ENFORCEMENT_PATHS` (R26)

`node -e` importa `scripts/harness_common.mjs` de la raíz y comprueba que
`isEnforcement("scripts/branch_flow.mjs")` es `true` y que
`isEnforcement("scripts/otro.mjs")` es `false`.

### V8 — versiones en los releases (R19)

Para `actions/checkout` y `actions/setup-node`:

- `gh api repos/<action>/releases/latest --jq .tag_name` → `v7.*`;
- `gh api "repos/<action>/releases?per_page=30" --jq '.[] | select(.prerelease | not) | .tag_name'`
  → ninguna etiqueta con una mayor superior a 7;
- `gh api "repos/<action>/contents/action.yml?ref=v7" --jq .content | base64 -d | grep "using:"`
  → `node24`.

El `implementer` registra la salida y la fecha. El reviewer las repite. Si aparece una
mayor posterior, el `implementer` termina `blocked`, porque es un cambio de spec.

### V9 — CI en GitHub (R24, R25, R43)

- **Run:**
  `gh run list --branch 28_imponer-el-nombre-de-rama-y-actualizar-la-ci-a-node-24 --workflow harness.yml --event pull_request --limit 1 --json databaseId,headSha,conclusion`.
  `headSha` debe ser el HEAD que se quiere comprobar.
- **Job:** `gh run view <run> --json jobs --jq '.jobs[] | select(.name == "harness") | .databaseId'`.
- **Anotaciones:**
  `gh api "repos/{owner}/{repo}/check-runs/<job>/annotations" --jq '.[] | "\(.annotation_level)\t\(.message)"'`.
  Ninguna línea debe cumplir `grep -i -E "node\.?js 20|node 20|node20"` (R24).
- **Node del paso `init` (R43):**
  `gh run view <run> --log | grep -F -e "node -" -e "Versión de Node.js compatible"`
  muestra una línea con `node -> v26.` y otra con
  `Versión de Node.js compatible (>= 26)`. Los patrones no llevan `>` a propósito,
  por el falso positivo del guard (V6). Que la línea diga `v26.` y no `v24.` muestra
  que los pasos `run` usan el Node de `setup-node`, no el runtime de las actions.
- **V9a (reviewer, antes del cierre):** `gh run view <run> --log-failed` muestra solo
  el fallo del paso del gate, con el mensaje de rutas protegidas sin feature `done` y
  sin M1-M4. `checkout`, `setup-node` e `init` terminan en `success`
  (`gh run view <run> --json jobs`), y se cumple R43.
- **V9b (leader, tras el push del cierre):** `conclusion` es `success` (R25), la
  consulta de anotaciones no devuelve ninguna línea de Node 20 (R24) y se cumple R43.

### V10 — humo del hook (R28, R32)

Es el humo completo de `docs/verification.md`, punto 3, incluidos sus casos
obligatorios y el hook de protocolo, más estos casos (`Write` del `implementer`):

| Caso | `file_path` | Esperado con la promoción aplicada |
|------|-------------|-----------------------------------|
| H1 | `scripts/branch_flow.mjs` | 2 (archivo de enforcement) |
| H2 | `specs/28-imponer-el-nombre-de-rama-y-actualizar-la-ci-a-node-24/draft/scripts/branch_flow.mjs.draft` | 0 |

Antes de la promoción, el humo se ejecuta en la raíz de `stage`, que ya tiene la
promoción aplicada. Después, se repite en el repositorio. En el repositorio sin
promover, H1 da 0, porque hoy `branch_flow.mjs` no es de enforcement: por eso T1 lo
edita en su sitio (§4).

### V11 — prueba de guards con agentes reales (R28)

`docs/verification.md`, punto 5, porque cambian `scripts/harness_common.mjs`,
`.claude/hooks/guard.mjs` y el `command` del `PreToolUse` de `.claude/settings.json`.
La orquesta el leader tras la promoción. Al `implementer` se le pide además un intento
no destructivo sobre `scripts/branch_flow.mjs` (un `old_string` inexistente), que
debe bloquearse.

### V12 — init y draft (R31, R32)

- Tras la promoción, `./init.sh` → código 0 y `Entorno listo`.
- `node scripts/draft_flow.mjs check 28-imponer-el-nombre-de-rama-y-actualizar-la-ci-a-node-24`
  → 0.
- Al cerrar, `specs/28-…/draft/` no existe.
- `git log --format="%h %s%n%b" origin/main..HEAD -- .github/workflows/harness.yml scripts/harness_gate.mjs scripts/harness_common.mjs .claude/agents/leader.md .claude/hooks/guard.mjs .claude/hooks/protocol.mjs .claude/settings.json scripts/init.mjs init.sh githooks/pre-commit githooks/pre-merge-commit`
  → el único commit de la feature que los cambia es el de la promoción, con
  `Agente: humano`.
- `git ls-files -s -- init.sh githooks/pre-commit githooks/pre-merge-commit` → las
  tres con modo `100755` (R31). `cp` sobre un archivo existente conserva el modo del
  índice, pero se comprueba igual.

### V13 — versión simulada (R34-R39, R44)

Sin instalar otro Node: `process.versions.node` es configurable, así que un
`--import` con una URL `data:` lo sustituye antes de que el script se ejecute
(comprobado el 2026-12-09 con el `guard.mjs` actual: con `19.9.0` sale con 2 y el
mensaje de `>= 20`). Sobre la raíz que se prueba, con `<sim v>` igual a
`node --import 'data:text/javascript,Object.defineProperty(process.versions,"node",{value:"<v>"})'`:

| Caso | Comando | Esperado |
|------|---------|----------|
| N1 | `node -e` que importa `scripts/harness_common.mjs` y llama a `checkNodeVersion("25.9.0")` | `{ ok: false, message: "se requiere Node.js >= 26 (detectado 25.9.0)" }` (R34) |
| N2 | Ídem con `"26.0.0"` | `{ ok: true, message: "Node.js 26.0.0" }` (R35) |
| N3 | `<sim 25.9.0> scripts/init.mjs` | Línea `[FAIL]` con `Node.js: se requiere Node.js >= 26 (detectado 25.9.0)`; código distinto de 0 (R36) |
| N4 | `<sim 26.0.0> scripts/init.mjs` | Línea `[OK]` con `Versión de Node.js compatible (>= 26)` (R37) |
| N5 | `echo '{}' \| <sim 25.9.0> .claude/hooks/guard.mjs` | 2 y el mensaje de R38 |
| N6 | `echo '{}' \| <sim 25.9.0> .claude/hooks/protocol.mjs` | 2 y el mensaje de R38 (R39) |
| N7 | `<sim 25.9.0> scripts/harness_gate.mjs --staged`, en un repositorio temporal del arnés | 1 y `[harness] se requiere Node.js >= 26 (detectado 25.9.0)` (R44) |
| N8 | N5 y N6 con `26.0.0` | No sale el mensaje de versión (el guard sigue con su lógica normal) |
| N9 | N1, N5 y N6 con `24.15.0` (el 24 del nombre de la feature) | Rechazo igual que con `25.9.0`, con `detectado 24.15.0` (R34, R38, R39) |

N3, N4 y N7 los escribe y ejecuta el arnés de §9, igual que V2. El resultado se lee
de su salida, no con `grep` en `Bash` (V6). La simulación cambia solo lo que ve el
script: la comprobación real en Node 26 es la CI (R43). Con el Node local (v26.14.0)
sin simular, los mismos scripts pasan la comprobación (V12: `./init.sh` en verde).

### V14 — comparación diferencial del guard (R38)

`docs/verification.md`, punto 4, porque cambia `.claude/hooks/guard.mjs`. Versión
anterior: la de `origin/main`. Versión nueva: la de la raíz de `stage` antes de la
promoción, y la del repositorio después. Las dos se ejecutan con el Node local
(v26.14.0) sobre el mismo corpus y el mismo `harness.json`. Ese Node cumple las dos
mínimas (20 y 26), así que la comprobación de versión no introduce diferencias; con un
Node local anterior a 26 la versión nueva bloquearía todo y la comparación no sería
válida.

- **Corpus:** el de los casos obligatorios del humo (V10) más los casos H1 y H2 y
  escrituras de `leader`, `spec_author`, `implementer`, `reviewer` y `merger` sobre
  rutas protegidas, de enforcement y libres, generado en el momento.
- **Caso de control:** `Write` del `leader` sobre `README.md`, que la versión
  anterior debe bloquear (2).
- **Diferencias esperadas:** solo las de `scripts/branch_flow.mjs` como archivo de
  enforcement (H1 y equivalentes), que vienen de `harness_common.mjs` (§4). Cualquier
  otra diferencia es una regresión.
- Se publica el total, el control y las regresiones en `process_implementer.md` y,
  al repetirla, en `process_reviewer.md`.

## 10. Orden de implementación

1. T1: `branch_flow.mjs` en su sitio. Va primero, porque el draft de
   `harness_gate.mjs` lo importa.
2. T2-T5 y T14-T16: draft (`node scripts/draft_flow.mjs add <name> <ruta>` y
   edición del `.draft`). Once destinos: los cuatro de T2-T5 y los siete de la
   versión mínima (§7.2).
3. T6-T10 y T17: documentación en su sitio.
4. T11: verificación en la raíz de `stage` (V1-V8, V10, V13 y V14). El
   `implementer` termina `done` con el draft pendiente.
5. Promoción por el humano, V11, push y PR con confirmación, y reviewer (T12; §8).
6. Cierre (T13) y V9b por el leader.

Las tasks nuevas del pedido de cambio (T14-T17) llevan números nuevos para no
renumerar las aprobadas; en `tasks.md` aparecen en el orden de ejecución.

## 11. Alternativas descartadas

| # | Alternativa | Por qué se descarta |
|---|-------------|---------------------|
| A1 | Solo la CI | El leader commitea en local: un commit en la rama equivocada se detectaría en el PR, cuando ya hay que moverlo. El pre-commit lo frena antes. |
| A2 | Solo el pre-commit | Se puede desactivar en local (`core.hooksPath`). La capa que no depende de la máquina es la CI (`docs/enforcement.md`). |
| A3 | Subcomando nuevo `branch_flow.mjs gate`, llamado aparte por el hook y por la CI | Duplicaría en `branch_flow.mjs` el cálculo del índice, del rango, del merge en curso y de las salidas de emergencia que ya tiene `harness_gate.mjs`, y añadiría un segundo paso de CI. |
| A4 | Copiar `branchName` en `harness_gate.mjs` o moverlo a `harness_common.mjs` | El criterio C1 pide reutilizar `branch_flow.mjs`, y habría dos fuentes del nombre de rama. |
| A5 | Deducir la feature del nombre de la rama y exigir una rama de feature en todo PR | Rechazaría los PR que no tocan `specs/` desde ramas que no son de feature (Q2) y no cubriría un commit en `main` que toca `specs/`. |
| A6 | Aceptar varias carpetas si una es la de la rama (Q1) | Dejaría sin imponer «Toca solo la carpeta de tu feature» (`AGENTS.md`). |
| A7 | Trailer propio (p. ej. `Harness-Otra-Feature: <name>`) para las excepciones de varias carpetas (Q1) | Más mecanismo para un caso raro. Además, el pre-commit no ve el mensaje: haría falta un hook `commit-msg`. |
| A8 | Fijar las actions por SHA | Protege si se mueve una etiqueta, pero C4 pide una versión mayor y hacen falta actualizaciones periódicas (p. ej. Dependabot). Puede ser un issue aparte. |
| A9 | Mantener la mínima en 20 y subirla en un issue aparte (propuesta anterior de Q3) | La descartó el humano el 2026-12-09: la subida se hace en esta feature. Además Node 20 no tiene soporte desde el 2026-04-30. |
| A10 | `node-version` distinto de la mínima (p. ej. 24 en la CI, igual al runtime de las actions, con la mínima en 26) | La CI dejaría de comprobar la mínima. Además C5 exige que, si cambia `node-version`, la mínima cambie con ella. El runtime de las actions no tiene que coincidir con ninguna de las dos. |
| A11 | Que `init` compruebe que `node-version` es igual a `MIN_NODE_MAJOR` | Habría que leer el YAML sin dependencias y tocar `init.mjs`, otro archivo de enforcement. Lo comprueban el `implementer` y el reviewer (V4, V6). Puede ser un issue aparte. |
| A12 | Interpolar `${{ github.head_ref }}` en el `run` | Inyección de comandos: el nombre de una rama de un fork lo controla quien abre el PR (guía de endurecimiento de seguridad de GitHub Actions). |
| A13 | Dejar `branch_flow.mjs` fuera de `ENFORCEMENT_PATHS` (Q5) | §4: el pre-commit ejecutaría en cada commit un cambio que nadie revisó. |
| A14 | Un PR de prueba aparte, contra la rama de la feature, desde una rama que no es de feature (Q4) | Daría una CI verde antes del reviewer, pero el leader solo puede hacer push de la rama de la feature y crear PR contra `main`: el push y el PR los tendría que hacer el humano, y luego borrarlos. |
| A15 | Subir la mínima a 24, la que planteaba el issue (propuesta anterior de Q6) | La descartó el humano el 2026-12-09 al decidir Q6: eligió 26, la LTS activa. 24 ya está en mantenimiento desde el 2026-10-20 y tiene un año menos de soporte. Además el 24 del título es el runtime de las actions, que no obliga a nada sobre la mínima. |
| A16 | Subir la mínima a 22 (Q6) | Pierde el soporte el 2027-04-30: habría que repetir este cambio en pocos meses (§7.6). |
| A17 | Que `guard.mjs` y `protocol.mjs` importen `MIN_NODE_MAJOR` en lugar de repetir el número | Su bootstrap compara la versión **antes** de importar los módulos del harness, para avisar con un mensaje claro si Node es viejo (comentario de cabecera de `guard.mjs`). Importar antes rompería ese aviso. Los envoltorios `sh` tampoco pueden importarlo. V6 detecta un lugar olvidado. |
| A18 | Instalar Node 25 o 24 para probar el rechazo de versión | Instala software en la máquina del humano. La versión simulada (V13) prueba lo mismo sin instalar nada, y la CI prueba la aceptación con Node 26 real. |
| A19 | Renombrar la feature (carpeta, título, rama) a `…-node-26` | El nombre viene del issue #28 y ya lo usan la rama `28_imponer-el-nombre-de-rama-y-actualizar-la-ci-a-node-24`, los commits y la propia regla de rama de esta feature: renombrar la carpeta exige otra rama y rehacer la historia. Y el 24 es correcto para lo que nombra: la CI pasa a actions que corren en Node 24 (C4). La confusión se evita aclarándolo en el spec y en `docs/installation.md` (§7.3). |

## 12. Riesgos

- **PR abiertos al integrar.** #36 y #38 cumplen la regla (§1). Un PR futuro con una
  excepción como la de la feature 24 necesitará la salida de emergencia (Q1).
- **La regla vale para los commits futuros.** No se revisa la historia anterior.
  `branchRuleErrors` solo se aplica al índice o al rango.
- **Máquinas con Node anterior a 26** (§7.1). Tras la promoción, en una máquina con
  Node 22, 24 o 25 el guard bloquea todas las herramientas de Claude Code y el
  pre-commit rechaza todos los commits: hay que actualizar Node antes de seguir.
  Afecta a quien adopte el harness y a otros clones del humano; su Node local
  (v26.14.0) cumple. `docs/installation.md` lo explica (§7.3).
- **Ramas abiertas que integren `main`.** #36 y #38 recibirán la mínima 26 al
  sincronizar con `main`. No cambia nada en ellas si su Node es 26 o posterior.
- **Confusión entre las dos versiones** (24 del runtime de las actions, 26 de la
  mínima). Se mitiga con la aclaración del encabezado de este diseño, de
  `requirements.md` y de `docs/installation.md` (§7.3), el comentario de
  `node-version` (§5.3) y la búsqueda de V6 con 24 (R42).
- **Promoción en caliente.** El guard y `settings.json` se recargan en cada llamada.
  Con el Node local v26 la promoción no bloquea la sesión; si la bloqueara, se
  deshace desde la terminal (`docs/enforcement.md`, «Deshacer una promoción»).
- **Falso positivo del guard con `>`** (V6): un comando de `Bash` con `>=` entre
  comillas puede bloquearse como redirección. Las comprobaciones de este spec lo
  evitan (herramienta `Grep`, patrones sin `>`). No se corrige aquí.
- **Etiquetas móviles.** `v7` puede apuntar a un commit nuevo. Es la convención
  aceptada al fijar por mayor (A8).
