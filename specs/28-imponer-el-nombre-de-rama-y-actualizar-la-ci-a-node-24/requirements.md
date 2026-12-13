# Requirements — 28-imponer-el-nombre-de-rama-y-actualizar-la-ci-a-node-24

> **Ámbito: harness.** El humano confirmó el 2026-12-09 que este desarrollo es del
> harness (`history.md`, «Intervenciones del humano»). La evidencia de cada `R<n>`
> es una comprobación reproducible (`docs/verification.md`, «Verificación del
> harness»), no un test. Las comprobaciones `V<n>` están en `design.md` §9.
>
> **Decisiones del humano** (2026-12-09, `history.md`, «Intervenciones del humano»):
>
> - **Q1, PR que tocan varias carpetas de `specs/`** (aprobada): se rechazan
>   (R14-R16).
> - **Q2, `main` y las ramas que no son de feature** (aprobada): se aceptan mientras
>   el cambio no toque ninguna carpeta de `specs/`. Si toca alguna, solo se acepta en
>   la rama de esa feature (R11-R13).
> - **Q3, `node-version`** (pedido de cambio): la subida de la versión mínima de
>   Node.js se desarrolla **en esta feature**. La mínima cambia en todos los lugares
>   que la piden, y la CI ejecuta el harness con esa mínima (R21-R23, R34-R44;
>   `design.md` §7).
> - **Q6, versión de destino** (decisión): la versión mínima de Node.js es **26**, la
>   LTS activa (soporte hasta el 2029-04-30), no 24 (`design.md` §7.1, §7.6).
> - **Q4, PR de prueba** (aprobada): es el PR de esta misma feature. El reviewer hace
>   una comprobación previa y el leader hace la comprobación final tras el cierre
>   (R24, R25, R43; `design.md` §8).
> - **Q5** (aprobada): `scripts/branch_flow.mjs` pasa a ser archivo de enforcement
>   (R26).
>
> **El «24» del nombre de la feature.** El nombre
> `28-imponer-el-nombre-de-rama-y-actualizar-la-ci-a-node-24` y el título vienen del
> issue #28 y **no** se renombran (la rama `<id>_<slug>` y los commits ya los usan;
> `design.md` §11, A19). Ese 24 es la versión de Node.js con la que **corren las
> actions** de la CI (`using: node24` de `actions/checkout@v7` y
> `actions/setup-node@v7`; C4, R17-R19). La **versión mínima del harness**, con la que
> se ejecutan sus scripts en local y en la CI (`node-version`), es **26** (C5, R21-R23,
> R34-R44). Son dos versiones independientes: ningún requirement ata una a la otra.
>
> **Versiones verificadas el 2026-12-09 en los releases** (`design.md` §5). La última
> versión mayor de `actions/checkout` es **v7** (v7.0.1, 2026-07-20). La de
> `actions/setup-node` también es **v7** (v7.2.0, 2026-12-02). El `action.yml` de la
> etiqueta `v7` de las dos declara `using: node24`. El issue decía que la última
> mayor de `checkout` era v6, pero v7.0.0 salió el 2026-06-18.

## Cobertura de los criterios de aceptación

| C | Criterio (`acceptance`) | Requirements |
|---|-------------------------|--------------|
| C1 | `githooks/pre-commit` o la CI (o ambos) rechazan una rama de feature que no cumple `<id>_<slug>`, reutilizando `scripts/branch_flow.mjs` | R1-R10 |
| C2 | `main` y las ramas que no son de feature tienen una regla explícita (permitidas o rechazadas) documentada | R11-R13 |
| C3 | Hay una decisión registrada sobre los PR que tocan varias carpetas de `specs/`, y la CI la aplica | R14-R16 |
| C4 | `.github/workflows/harness.yml` usa versiones de `actions/checkout` y `actions/setup-node` que corren en Node 24, fijadas a una versión mayor verificada en sus releases | R17-R20 |
| C5 | Hay una decisión registrada sobre `node-version` (mantener 20 o subir a 24 LTS) y, si cambia, `docs/installation.md` y `scripts/init.mjs` piden la misma versión mínima | R21-R23 (decisión: subir a 26, Q6, en lugar de los 24 que planteaba el criterio; `node-version`, registro y los cuatro lugares que nombra el criterio), R34-R42 y R44 (resto de lugares que piden la mínima y su efecto) |
| C6 | La CI de un PR de prueba pasa sin avisos de deprecación de Node 20 | R24, R25, R43 |
| — | Transversales: archivos de enforcement, documentación, draft y verificación | R26-R33 |

## Glosario

- **Carpetas del cambio:** los `<name>` distintos de las rutas `specs/<name>/<…>` de
  un cambio. Solo cuentan las rutas con al menos un `/` después de `<name>`, como
  `featuresIn` de `scripts/harness_gate.mjs`.
  - En el **pre-commit**, el cambio son las rutas del índice frente a `HEAD`
    (`git diff --cached --name-only --no-renames`).
  - En la **CI**, el cambio son las rutas de
    `git diff --name-only --no-renames BASE...HEAD`. Las carpetas que un commit de
    merge trae desde la base no cuentan.
- **Rama esperada** de una carpeta `<name>`: `branchName(<name>)` de
  `scripts/branch_flow.mjs` (`<id>_<slug>`).
- **Rama actual** (pre-commit): la que da `git symbolic-ref -q HEAD` sin el prefijo
  `refs/heads/`. Con HEAD desacoplado no hay rama actual (`null`).
- **Rama del PR** (CI): `github.head_ref`, que llega a `harness_gate.mjs` como valor
  de `--branch`.
- **Regla de rama:** la función `branchRuleErrors(branch, features)` (R1) y su
  aplicación en el pre-commit (R6-R9) y en la CI (R10).
- **M1-M4:** los mensajes de rechazo de `design.md` §3.2, con sus marcadores
  sustituidos.
- **Rechaza / acepta:** `harness_gate.mjs` sale con código 1 y escribe por stderr el
  bloque `[harness] Commit/PR rechazado:` con los motivos (rechaza), o sale con
  código 0 (acepta).
- **Draft:** el draft de enforcement de esta feature, en `specs/<name>/draft/`
  (`docs/enforcement.md`, «Draft de enforcement»).
- **Versión mínima:** la versión mayor mínima de Node.js que pide el harness para
  ejecutar sus scripts. Hoy es 20; esta feature la sube a 26 (Q3, Q6).
- **Runtime de las actions:** la versión de Node.js con la que GitHub ejecuta el
  código de una action (`runs.using` de su `action.yml`). En `@v7` es `node24`. No
  depende de la versión mínima ni de `node-version`.
- **Versión simulada:** la que ve un script ejecutado con
  `node --import 'data:text/javascript,Object.defineProperty(process.versions,"node",{value:"<v>"})' <script>`.
  `process.versions.node` es configurable, así que el script ve `<v>` sin instalar
  otro Node (`design.md` §9, V13).

## A — Regla de rama compartida (C1)

### R1
El sistema DEBE exportar desde `scripts/branch_flow.mjs` la función
`branchRuleErrors(branch, features)`. Recibe la rama (`string` o `null`) y la lista
de carpetas del cambio, y devuelve la lista de motivos de rechazo de la regla de
rama, vacía si la regla acepta. No accede a git ni al disco.

### R2
CUANDO `branchRuleErrors` recibe exactamente una carpeta `<name>` con la forma
`<prefijo>-<slug>` y `branch` es igual a su rama esperada, el sistema DEBE devolver
una lista vacía.

### R3
CUANDO `branchRuleErrors` recibe exactamente una carpeta `<name>` con la forma
`<prefijo>-<slug>` y `branch` es una cadena distinta de su rama esperada, el sistema
DEBE devolver como único motivo el mensaje M1.

### R4
CUANDO `branchRuleErrors` recibe exactamente una carpeta `<name>` con la forma
`<prefijo>-<slug>` y `branch` es `null`, el sistema DEBE devolver como único motivo
el mensaje M2.

### R5
SI la única carpeta que recibe `branchRuleErrors` no tiene la forma
`<prefijo>-<slug>` (`NAME_RE`) ENTONCES el sistema DEBE devolver como único motivo
el mensaje M4.

## B — Pre-commit (C1)

### R6
CUANDO el pre-commit se ejecuta sin un merge en curso y la regla de rama no acepta
la rama actual con las carpetas del cambio, `harness_gate.mjs --staged` DEBE
rechazar el commit con los motivos de `branchRuleErrors`, toque o no el commit
rutas protegidas.

### R7
CUANDO el pre-commit se ejecuta sin un merge en curso, en la rama esperada de la
única carpeta del cambio y sin rutas protegidas en el commit,
`harness_gate.mjs --staged` DEBE aceptar el commit.

### R8
MIENTRAS hay un merge en curso (`MERGE_HEAD`), el pre-commit NO DEBE aplicar la
regla de rama. Sigue aplicando solo la regla de los commits de merge vigente.

### R9
MIENTRAS la variable de entorno `HARNESS_BYPASS` vale `1`, el pre-commit NO DEBE
aplicar la regla de rama.

## C — CI (C1)

### R10
CUANDO `harness_gate.mjs --range BASE HEAD --branch <rama>` se ejecuta sin trailer
`Harness-Bypass` en el rango y sin commits de merge sin revisar, y la regla de rama
no acepta `<rama>` con las carpetas del cambio, el sistema DEBE rechazar el PR con
los motivos de `branchRuleErrors`. Lo hace antes de evaluar las rutas protegidas y
aunque el PR no toque ninguna.

## D — `main` y las ramas que no son de feature (C2)

### R11
CUANDO `branchRuleErrors` recibe una lista vacía de carpetas, el sistema DEBE
devolver una lista vacía, sea cual sea `branch` (`main`, otra rama cualquiera o
`null`).

### R12
CUANDO el pre-commit se ejecuta en `main` sin un merge en curso y el commit cambia
alguna ruta de exactamente una carpeta `specs/<name>/`, `harness_gate.mjs --staged`
DEBE rechazar el commit con el mensaje M1.

### R13
`docs/enforcement.md`, sección «Capa 3 — chequeo en git», DEBE contener la regla de
rama completa del texto de `design.md` §6.1. Esa regla dice qué cambios se aceptan
en `main` y en las ramas que no son de feature, y que en el push a `main` la CI no
la aplica.

## E — PR que tocan varias carpetas de `specs/` (C3)

### R14
CUANDO `branchRuleErrors` recibe dos o más carpetas, el sistema DEBE devolver como
único motivo el mensaje M3, con las carpetas ordenadas y separadas por `, `.

### R15
CUANDO el rango `BASE...HEAD` de un PR cambia rutas de dos o más carpetas de
`specs/`, `harness_gate.mjs --range BASE HEAD --branch <rama>` DEBE rechazar el PR
con el mensaje M3, sea cual sea `<rama>`.

### R16
`docs/enforcement.md`, en la regla de rama de R13, DEBE registrar la decisión sobre
los PR que tocan varias carpetas de `specs/` con el texto de `design.md` §6.1:
rechazo, y excepción aprobada por el humano solo por la salida de emergencia.

## F — Actions de la CI (C1, C4)

### R17
`.github/workflows/harness.yml` DEBE usar `actions/checkout@v7`.

### R18
`.github/workflows/harness.yml` DEBE usar `actions/setup-node@v7`.

### R19
CUANDO el `implementer` escribe el draft de `.github/workflows/harness.yml`, el
sistema DEBE tener registrado en `process_implementer.md`, con fecha, que `v7` es la
última versión mayor publicada (no prerelease) de `actions/checkout` y de
`actions/setup-node` en sus releases de GitHub, y que el `action.yml` de la etiqueta
`v7` de cada una declara `using: node24` (V8).

### R20
El paso de `.github/workflows/harness.yml` que ejecuta
`harness_gate.mjs --range` DEBE pasar la rama del PR como `--branch "$HEAD_REF"`,
con `HEAD_REF` definida en el `env` del paso a partir de `${{ github.head_ref }}`.
La expresión `${{ github.head_ref }}` NO DEBE aparecer en ningún `run`.

## G — Versión de Node.js (C5)

### R21
`.github/workflows/harness.yml` DEBE fijar en `actions/setup-node`
`node-version: 26`, igual a `MIN_NODE_MAJOR` de `scripts/harness_common.mjs`.

### R22
`docs/installation.md` DEBE registrar la decisión sobre `node-version` con el texto
de `design.md` §7.3: la versión mínima es 26, la CI ejecuta el harness con esa
mínima, el 24 del nombre de esta feature es el runtime de las actions y no la mínima,
y quien cambie la mínima cambia en la misma feature todos los lugares de la tabla de
`design.md` §7.2.

### R23
La versión mínima de Node.js DEBE ser 26 en la fila de Node.js de
`docs/installation.md` (`Node.js >= 26`), en `MIN_NODE_MAJOR` de
`scripts/harness_common.mjs`, en el valor de respaldo de `checkNodeVersion` de
`scripts/init.mjs` (`major >= 26` y su mensaje `se requiere Node.js >= 26 (detectado …)`)
y en el `node-version` de `.github/workflows/harness.yml`.

## H — CI de un PR de prueba (C6)

### R24
CUANDO la CI se ejecuta sobre el PR de la rama de esta feature, el sistema NO DEBE
producir en el job `harness` ninguna anotación que mencione Node.js 20 (`Node.js 20`,
`Node 20` o `node20`, sin distinguir mayúsculas).

### R25
CUANDO la CI se ejecuta sobre el PR de esta feature con el commit de cierre (la
feature en `done` y `process_reviewer.md` con `**Veredicto:** APPROVED`), el run del
workflow `harness` DEBE terminar con conclusión `success`.

## I — Transversales

### R26
`ENFORCEMENT_PATHS` de `scripts/harness_common.mjs` DEBE incluir
`scripts/branch_flow.mjs`.

### R27
Las listas de archivos de enforcement de `docs/enforcement.md` («Merge de
`origin/main`» y «Draft de enforcement») y de `.claude/agents/leader.md` («Sincronizar
con main» > «Tras el comando de merge») DEBEN incluir `scripts/branch_flow.mjs`.

### R28
CUANDO el `implementer` intenta escribir `scripts/branch_flow.mjs` en su sitio después
de la promoción, el guard DEBE bloquearlo (código 2). También DEBE permitirle escribir
`specs/<name>/draft/scripts/branch_flow.mjs.draft`.

### R29
`docs/enforcement.md` NO DEBE afirmar en «Limitaciones conocidas» que ni el pre-commit
ni la CI miran el nombre de rama. La tabla de «Las 3 capas» DEBE nombrar la regla de
rama en la fila de la capa 3 (`design.md` §6.2).

### R30
`docs/protocol.md`, «Puntos de control», `docs/specs.md`, «Convenciones de nombres»
(viñeta **Rama**), `docs/architecture.md` (fila «Ramas y PR») y `docs/index.md`
(entradas `pre-commit`, `branch_flow.mjs` y la entrada nueva `Regla de rama`) DEBEN
contener los textos de `design.md` §6.3-§6.6.

### R31
Los cambios de `.github/workflows/harness.yml`, `scripts/harness_gate.mjs`,
`scripts/harness_common.mjs`, `.claude/agents/leader.md`, `.claude/hooks/guard.mjs`,
`.claude/hooks/protocol.mjs`, `.claude/settings.json`, `scripts/init.mjs`, `init.sh`,
`githooks/pre-commit` y `githooks/pre-merge-commit` DEBEN llegar a su destino solo por
la promoción del draft que hace el humano, y `init.sh` y los dos `githooks/` DEBEN
conservar el modo `100755` en el índice. Al cerrar la feature,
`node scripts/draft_flow.mjs check 28-imponer-el-nombre-de-rama-y-actualizar-la-ci-a-node-24`
DEBE salir con código 0 y `specs/28-imponer-el-nombre-de-rama-y-actualizar-la-ci-a-node-24/draft/`
NO DEBE existir.

### R32
CUANDO se ejecuta `./init.sh` con los cambios de esta feature promovidos, el sistema
DEBE terminar con código 0 y la línea `Entorno listo`.

### R33
CUANDO se ejecuta `harness_gate.mjs` con los cambios de esta feature, el sistema DEBE
conservar las reglas vigentes de la capa 3: rutas protegidas con exactamente una
feature `in_progress`/`done` en el pre-commit, merges revisados y feature `done` con
`APPROVED` en la CI, `--merge-commit` y las salidas de emergencia (casos de regresión
de V2 y V3).

## J — Subida de la versión mínima de Node.js a 26 (C5, C6)

Añadida por el pedido de cambio sobre Q3 (2026-12-09), con la versión de destino que
decidió el humano en Q6 (26). Los lugares son los de `design.md` §7.2. «Menor que 26»
incluye las versiones 24 y 25: el 24 del nombre de la feature no es una versión
aceptada como mínima.

### R34
SI `checkNodeVersion(version)` de `scripts/harness_common.mjs` recibe una versión cuya
mayor es menor que 26 (p. ej. `25.9.0` o `24.15.0`) ENTONCES el sistema DEBE devolver
`{ ok: false, message: "se requiere Node.js >= 26 (detectado <version>)" }`, con
`<version>` igual a la recibida.

### R35
CUANDO `checkNodeVersion(version)` de `scripts/harness_common.mjs` recibe una versión
cuya mayor es 26 o superior (p. ej. `26.0.0`), el sistema DEBE devolver
`{ ok: true, message: "Node.js 26.0.0" }`.

### R36
SI `node scripts/init.mjs` se ejecuta con una versión simulada cuya mayor es menor que
26 ENTONCES el sistema DEBE escribir una línea con la etiqueta `[FAIL]` y el texto
`Node.js: se requiere Node.js >= 26 (detectado <v>)`, y terminar con un código
distinto de 0.

### R37
CUANDO `node scripts/init.mjs` supera la comprobación de versión, el sistema DEBE
escribir una línea con la etiqueta `[OK]` y el texto
`Versión de Node.js compatible (>= 26)`.

### R38
SI `.claude/hooks/guard.mjs` se ejecuta con una versión simulada cuya mayor es menor
que 26 ENTONCES el sistema DEBE salir con código 2 y escribir por stderr
`[harness] Bloqueado: se requiere Node.js >= 26 (detectado <v>). Instala Node.js >= 26 y vuelve a intentarlo (ver README.md).`

### R39
SI `.claude/hooks/protocol.mjs` se ejecuta con una versión simulada cuya mayor es
menor que 26 ENTONCES el sistema DEBE salir con código 2 y escribir por stderr el
mismo mensaje de R38.

### R40
Los mensajes de Node.js ausente o fallido de los dos `command` de
`.claude/settings.json`, de `init.sh`, de `githooks/pre-commit` y de
`githooks/pre-merge-commit`, y el comentario de cabecera de `init.sh`, DEBEN decir
`Node.js >= 26` con el texto de `design.md` §7.2. El resto de cada línea NO DEBE
cambiar.

### R41
`docs/conventions.md` («Scripts»), `docs/architecture.md` (principio «Sin
dependencias externas») y `docs/enforcement.md` («Capa 2 — hook `guard.mjs`», «Capa 2
— hook de protocolo `protocol.mjs`» y el contrato de los scripts de acción humana)
DEBEN declarar 26 como versión mínima con los textos de `design.md` §7.4.

### R42
Ningún archivo versionado fuera de `specs/` y `progress/` DEBE declarar 20 ni 24 como
versión mínima de Node.js: las búsquedas de V6 con 20 y con 24 NO DEBEN devolver
ninguna línea.

### R43
CUANDO la CI se ejecuta sobre el PR de la rama de esta feature, el paso `init` del job
`harness` DEBE escribir una línea que contenga `node -> v26.` y otra que contenga
`Versión de Node.js compatible (>= 26)`.

### R44
SI `node scripts/harness_gate.mjs --staged` se ejecuta con una versión simulada cuya
mayor es menor que 26 ENTONCES el sistema DEBE salir con código 1 y escribir por
stderr `[harness] se requiere Node.js >= 26 (detectado <v>)`.

## Requisitos reemplazados

| Feature de origen | R<n> reemplazado | R<n> que lo sustituye | Motivo |
|-------------------|------------------|-----------------------|--------|
| `3-migrar-los-scripts-del-harness-de-python-a-node-js` | R2 (solo la versión mínima: «menor que 20» y «Node.js >= 20») | R38 | La mínima del harness sube a 26: el guard rechaza las versiones menores que 26 y su mensaje pide Node.js >= 26 |
| `3-migrar-los-scripts-del-harness-de-python-a-node-js` | R3 (solo «Node.js >= 20») | R40 | El mensaje de Node.js ausente o fallido del `command` del guard en `.claude/settings.json` dice Node.js >= 26 |
| `3-migrar-los-scripts-del-harness-de-python-a-node-js` | R38 (solo «Node.js >= 20») | R40 | Los mensajes de Node.js ausente de `githooks/pre-commit` e `init.sh` dicen Node.js >= 26 |
| `3-migrar-los-scripts-del-harness-de-python-a-node-js` | R46 (solo «con Node 20») | R21, R23 | `actions/setup-node` fija `node-version: 26`, igual a la mínima |
| `3-migrar-los-scripts-del-harness-de-python-a-node-js` | R133 (solo «en Node 20+») | R41 | El contrato de los scripts de acción humana de `docs/enforcement.md` pasa a Node 26+ |
| `7-estructurar-los-proyectos-con-frontend-y-backend` | R18 (solo «Node.js >= 20» de la fila de Node.js) | R23 | La fila de Node.js de `docs/installation.md` pide Node.js >= 26 |
| `9-definir-el-protocolo-de-trabajo-entre-agentes` | R40 (solo «Node.js >= 20») | R40 | El mensaje fail-closed del `command` de `protocol.mjs` en `.claude/settings.json` dice Node.js >= 26 |
| `9-definir-el-protocolo-de-trabajo-entre-agentes` | R54 (solo la versión mínima: «anterior a 20» y «Node.js >= 20») | R39 | El hook de protocolo rechaza las versiones menores que 26 con el mensaje de Node.js >= 26 |
| `26-definir-como-se-verifica-el-harness` | R26 (solo la versión mínima de Node.js: «Node.js >= 20») | R41, R42 | La mínima del harness sube a 26; la subsección «Sin PowerShell para ejecutar el harness» de `docs/architecture.md` declara Node.js >= 26 (decisión del humano del 2026-12-13, `history.md`) |
