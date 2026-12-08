# Design — 13-remediacion-automatica-de-vulnerabilidades-y-cobertura-100-de-tests

> Ámbito: harness. Evidencia por comprobaciones reproducibles
> (`docs/verification.md`, «Verificación del harness»), sin tests. Las decisiones
> marcadas «Q<n>» esperan al humano (`process_spec_author.md`); el diseño sigue la
> propuesta por defecto de cada una.
>
> **Pedido de cambio del humano (2026-12-08).** El registro de excepciones es el
> listado de las vulnerabilidades que no se pueden resolver por ahora: se dan de
> alta con su autorización, `init` las revisa en cada ejecución y, cuando sale una
> versión parcheada, una feature de remediación sube a esa versión y quita la
> fila. El ciclo completo está en §5.4; afecta a §4.4, §5.1, §6, §8, §9, §10, §11,
> §14-§18.

## 1. Ámbito, verificación y draft

La feature tiene dos mitades:

- **Mecánica de `init`** (C4, C5): cobertura como tercer comando de cada proyecto,
  auditoría con un informe normalizado y registro de excepciones por proyecto.
  Vive en `scripts/init.mjs`, `harness.json` y la CI.
- **Proceso de los agentes** (C1, C2, C6): remediación de vulnerabilidades por el
  leader, reglas del implementer (subir dependencias, registrar excepciones, tests
  de cobertura) y comprobaciones del reviewer. Vive en `docs/protocol.md` y en
  `.claude/agents/{leader,implementer,reviewer}.md`.

**Draft obligatorio.** `scripts/init.mjs`, `harness.json`,
`.github/workflows/harness.yml` y `.claude/agents/*.md` son archivos de
enforcement (`ENFORCEMENT_PATHS`): el `implementer` escribe su versión completa en
`specs/13-remediacion-automatica-de-vulnerabilidades-y-cobertura-100-de-tests/draft/`
(`scripts/init.mjs.draft`, `harness.json.draft`,
`_github/workflows/harness.yml.draft`, `_claude/agents/leader.md.draft`,
`_claude/agents/implementer.md.draft`, `_claude/agents/reviewer.md.draft`) y los
promueve el humano (subestado `promoviendo`). El resto (`docs/`, `<d>docs/`,
`AGENTS.md`, `README.md`) lo edita el `implementer` en su sitio.

**Sin prueba de guards con agentes reales.** No cambian `guard.mjs`,
`harness_common.mjs`, `protected_paths`, `agent_write_paths` ni el `PreToolUse` de
`.claude/settings.json` (R68). Sí cambia `harness.json` (lo lee el guard), así que
se exige el **humo del hook** tras la promoción (V38).

## 2. Estado de partida

| Criterio | Ya existe | Falta |
|----------|-----------|-------|
| C1 Remediación | `init` falla con `[FAIL]  <d>: la auditoría falló …` si el comando `audit` sale con código distinto de 0; el leader «para y reporta» si `init` falla | Saber qué paquete y qué versión parcheada hay (informe, R15-R20); flujo del leader (R35-R41); reglas del implementer y del reviewer (R42-R46) |
| C2 Sin parche | — | Línea «sin versión parcheada» (R20) y consulta al humano (R47-R49) |
| C3 Registro | — | `<d>docs/ignored-vulnerabilities.md` (R27) y su escritura controlada (R48, R50) |
| C4 Excepciones en `init` | El harness solo lee el código de salida de `audit` (feature 10, R60) | Informe normalizado, coincidencia con el registro, avisos (R15-R34, R70) |
| Ciclo de vida (pedido de cambio) | — | Alta solo autorizada y sin parche (R47, R50), revisión en cada `init` (R24, R70), subida y retirada de la fila (R71-R76) |
| C5 Cobertura | `dev_commands` con `test` y `audit`; la CI corre `node scripts/init.mjs` | Tipo `coverage` (R1-R14) |
| C6 Tests de cobertura | Anti-patrón «test que solo verifica que no lanza» en `docs/verification.md` | Reglas del implementer y del reviewer (R51-R56) |

Los comandos de `frontend/` y `backend/` siguen en `tbd`: nada de esto se ejecuta
hoy en el repositorio (R12). La evidencia se obtiene con proyectos simulados en una
raíz temporal (§17).

## 3. `coverage` en `dev_commands` (R1-R14, Q5, Q6)

```json
"dev_commands": {
  "frontend/": { "test": "tbd", "coverage": "tbd", "audit": "tbd" },
  "backend/": { "test": "tbd", "coverage": "tbd", "audit": "tbd" }
}
```

- `DEV_COMMAND_KINDS` pasa a `[["test","tests"],["coverage","cobertura"],["audit","auditoría"]]`:
  las reglas genéricas (no declarado, `tbd`, 127, `sh` no disponible, tiempo
  máximo, cola de 20 líneas) se aplican a `coverage` sin código nuevo.
- **Contrato de cobertura** (glosario): código 0 si todas las métricas que mide la
  herramienta están al 100%; distinto de 0 si alguna es menor o no se pudo medir.
  Como `test`, debe funcionar en un checkout limpio: si necesita los datos de la
  ejecución de los tests, el comando `coverage` los genera él mismo o lee los que
  dejó `test` (se ejecuta justo después, R6). Los artefactos van en el
  `.gitignore` del proyecto.
- `coverage` en `tbd` es `[WARN]` como los demás (Q6), aunque `test` esté definido.
- La CI ya ejecuta `node scripts/init.mjs`: con un `[FAIL]` de cobertura sale con 1
  y el job falla. Solo cambian el nombre del paso y su comentario (§7).

## 4. Informe de auditoría y `HARNESS_AUDIT_REPORT` (R15-R25, R70, Q3)

### 4.1 Contrato

`init` crea, por cada ejecución del comando `audit`, un directorio con
`fs.mkdtempSync(path.join(os.tmpdir(), "harness-audit-"))` y pasa al comando, en
su entorno (copia de `process.env` más esta variable),
`HARNESS_AUDIT_REPORT=<directorio>/report.json` con `\` sustituidas por `/` (así la
entienden igual Node y `sh` en Windows). El archivo no existe al lanzar el comando.
Al terminar la evaluación, `init` borra el directorio (`fs.rmSync(dir, { recursive:
true, force: true })` en un `finally`).

El comando:

1. Audita las dependencias de `<d>` con su gestor de paquetes.
2. Escribe en `$HARNESS_AUDIT_REPORT` **todas** las vulnerabilidades conocidas
   (cualquier severidad), con la forma de §4.2.
3. Termina con código 0 si la auditoría se completó, haya o no vulnerabilidades, y
   con un código distinto de 0 si no se pudo completar.

El umbral (`high` y `critical`) y las excepciones los aplica `init`, no el
comando. El gestor de paquetes no cumple este contrato por sí solo: el proyecto
declara en `audit` un script propio de `<d>` que ejecuta la auditoría del gestor y
traduce su salida (p. ej. `node scripts/audit-report.mjs`). Ese script es código
del sistema: lleva sus tests y cuenta para la cobertura.

### 4.2 Forma del informe

```json
{
  "vulnerabilities": [
    {
      "package": "paquete-a",
      "version": "1.0.0",
      "id": "GHSA-xxxx-xxxx-xxxx",
      "aliases": ["CVE-2026-0001"],
      "severity": "high",
      "fixed_version": "1.0.1"
    }
  ]
}
```

| Campo | Tipo | Significado |
|-------|------|-------------|
| `vulnerabilities` | array (obligatorio) | Una entrada por vulnerabilidad y paquete afectado; vacío si no hay ninguna |
| `package` | cadena no vacía | Nombre del paquete afectado, tal como lo nombra el gestor |
| `version` | cadena no vacía | Versión instalada del paquete |
| `id` | cadena no vacía | Identificador del advisory (GHSA, CVE u otro) |
| `aliases` | array de cadenas no vacías (opcional) | Otros identificadores del mismo advisory |
| `severity` | `critical`, `high`, `moderate`, `medium`, `low` o `info` | Severidad (en minúsculas) |
| `fixed_version` | cadena no vacía o `null` (obligatorio) | Primera versión no afectada por **este** advisory, o `null` si no hay parche |

Se ignoran las claves adicionales del objeto raíz y de cada elemento.

### 4.3 Validación y motivos (R18)

Se valida en este orden y se informa **el primer** motivo (`<i>` empieza en 1):

| Problema | `<motivo>` |
|----------|------------|
| El archivo no existe | `no se escribió el archivo de HARNESS_AUDIT_REPORT` |
| No es JSON | `no es JSON válido` |
| La raíz no es un objeto o `vulnerabilities` no es un array | `falta el array 'vulnerabilities'` |
| Un elemento no es un objeto | `vulnerabilidad <i>: no es un objeto` |
| `package`, `version` o `id` no es una cadena con algún carácter distinto de espacio | `vulnerabilidad <i>: '<campo>' no es una cadena no vacía` |
| `aliases` presente y no es un array de cadenas no vacías | `vulnerabilidad <i>: 'aliases' no es una lista de cadenas no vacías` |
| `severity` fuera de la lista | `vulnerabilidad <i>: 'severity' no válida ('<valor>')` (`<valor>` = `String(valor)`) |
| `fixed_version` ausente, o ni `null` ni cadena no vacía | `vulnerabilidad <i>: 'fixed_version' no es una cadena no vacía ni null` |

### 4.4 Evaluación

Con el informe válido y las excepciones del registro (§5; ninguna si falta o no es
válido), por cada elemento **en el orden del informe**:

| Elemento | Línea | Código de salida |
|----------|-------|------------------|
| `severity` distinta de `high` y `critical` | ninguna | no cambia |
| Alto o crítico, sin excepción, `fixed_version` no nulo | `[FAIL]` de R19 | 1 |
| Alto o crítico, sin excepción, `fixed_version` nulo | `[FAIL]` de R20 | 1 |
| Alto o crítico, con excepción, `fixed_version` no nulo | `[WARN]` de R24 (línea de parche disponible) | no cambia |
| Alto o crítico, con excepción, `fixed_version` nulo | ninguna | no cambia |

Después, por cada excepción del registro válido, **en el orden del registro**, con
la que no coincide ningún elemento alto o crítico del informe: `[WARN]` de R70
(línea de excepción sin vulnerabilidad; Q16). Una excepción que solo coincide con un
elemento `moderate` o más bajo también la produce: `init` no la necesita.

Por último, si no hubo ningún `[FAIL]` de R19 ni R20, el `[OK]` de R23 con `<k>` =
número de elementos altos o críticos con excepción. La salida del comando no se
muestra en ese caso (R25).

Con el registro ausente o no válido no hay excepciones (R28, R31): ni líneas de
R24 ni de R70.

**Coincidencia** (Q14): `Paquete === package`, `Versión === version` (tras recortar
espacios) y `CVE o advisory`, sin distinguir mayúsculas, igual a `id` o a uno de
`aliases`. Si se sube la versión y sigue vulnerable, la excepción deja de aplicarse
y hay que volver a aprobarla.

## 5. Registro de excepciones (R27-R34)

### 5.1 Plantilla de `<d>docs/ignored-vulnerabilities.md`

```markdown
# Vulnerabilidades ignoradas — frontend

> Vulnerabilidades altas o críticas de las dependencias de `frontend/` que no se
> pueden resolver por ahora (no hay versión parcheada) y que la auditoría de `init`
> no cuenta. Ciclo de vida: una fila se añade solo con la autorización del humano,
> registrada en el `history.md` de la feature que la añade; `init` revisa cada
> fila en cada ejecución y avisa cuando sale la versión parcheada o cuando la fila
> ya no coincide con ninguna vulnerabilidad; entonces una feature de remediación
> sube a esa versión y quita la fila. Solo el `implementer` añade o quita filas.
> Formato y reglas: `docs/verification.md`.

## Excepciones

| Paquete | Versión | CVE o advisory | Severidad | Motivo | Aprobada por | Fecha | Revisión |
|---------|---------|----------------|-----------|--------|--------------|-------|----------|
```

### 5.2 Lectura y validación

- Se lee solo cuando `<d>` existe y su `audit` es ejecutable (R29), **antes** de
  lanzar el comando; sus líneas (`[FAIL]` de R30 y `[WARN]` de R32) salen antes que
  las del comando.
- **Tabla:** la primera línea cuyas celdas (quitando los `|` de los extremos,
  separando por `|` y recortando espacios) son exactamente las ocho columnas en ese
  orden. La línea siguiente debe ser un separador (todas sus celdas cumplen
  `^:?-{3,}:?$`). Las filas de datos son las líneas consecutivas posteriores que
  empiezan por `|` (tras recortar espacios); la primera que no empieza por `|` cierra
  la tabla. No se admite `\|` dentro de una celda.
- **Celdas:** se recortan espacios y, si una celda empieza y termina por un acento
  grave, se quitan ambos (`` `paquete-a` `` → `paquete-a`).
- **Fecha local de hoy:** `AAAA-MM-DD` con `getFullYear`, `getMonth` y `getDate` de
  `new Date()`. Vencida si `Revisión < hoy` (comparación de cadenas `AAAA-MM-DD`): el
  mismo día de la revisión no está vencida.

| Problema | `<motivo>` de R30 |
|----------|-------------------|
| No hay encabezado | `falta la tabla de excepciones (encabezado: \| Paquete \| Versión \| CVE o advisory \| Severidad \| Motivo \| Aprobada por \| Fecha \| Revisión \|)` |
| No hay separador tras el encabezado | `falta la línea separadora bajo el encabezado de la tabla` |
| Fila con otro número de celdas | `fila <n>: tiene <m> columnas (se esperan 8)` |
| Celda vacía | `fila <n>: la columna '<columna>' está vacía` |
| `Severidad` distinta de `high` y `critical` | `fila <n>: severidad '<valor>' no válida (high o critical)` |
| `Fecha` o `Revisión` no es una fecha real `AAAA-MM-DD` | `fila <n>: la columna '<columna>' no es una fecha AAAA-MM-DD válida` |

`<n>` empieza en 1 en la primera fila de datos. Se informan todos los problemas de
todas las filas (una línea por problema; en una fila, en el orden de la tabla). Con
algún problema, el registro no es válido y **ninguna** excepción se aplica (R31,
fail-closed).

### 5.3 Vencimiento (Q4)

Una excepción vencida produce el `[WARN]` de R32 y **se sigue aplicando** (R33):
el criterio pide avisar, no volver a contar. Si el humano prefiere que una
excepción vencida vuelva a contar, R33 cambia a «… DEBE tratar como sin excepción»
y el aviso pasa a ser el `[FAIL]` de R19/R20. Q4 sigue abierta: el pedido de
cambio del humano no decide el trato de la excepción vencida.

### 5.4 Ciclo de vida de una excepción (pedido de cambio)

| Fase | Qué pasa | Quién | R |
|------|----------|-------|---|
| Detección | `init` imprime la línea sin versión parcheada (R20) | `init` | R20 |
| Alta autorizada | El leader le indica al humano que no hay versión que la resuelva y le pide autorización para registrarla; con la autorización (`decisión`), la feature de remediación lleva el criterio de registrarla y el `implementer` añade la fila. Sin autorización (`rechazo`), no hay fila | leader, humano, `implementer` | R47-R50 |
| Revisión continua | Cada ejecución de `init` (arranque, `--summary`, CI) con el `audit` ejecutable vuelve a evaluar cada fila contra el informe: sigue sin parche → no cuenta y no imprime nada; ya tiene parche → línea de parche disponible (R24); ya no coincide con ninguna vulnerabilidad alta o crítica → línea de excepción sin vulnerabilidad (R70); `Revisión` pasada → `[WARN]` de vencida (R32, Q4) | `init` | R13, R24, R32, R70 |
| Disparo | El `./init.sh` de arranque del leader con líneas de excepción por retirar inicia la remediación sin consultar al humano antes del alta (la puerta de aprobación del spec sigue, Q1); en otros `./init.sh` del leader, solo las comunica y anota | leader | R71, R72 |
| Subida y retirada | La feature de remediación lleva, por línea de parche disponible, «subir y quitar la excepción», y por línea de excepción sin vulnerabilidad, «quitar la excepción». El `implementer` sube (regla de R42) y borra la fila; el `reviewer` lo comprueba | leader, `implementer`, `reviewer` | R73-R76 |

La versión de destino de la subida es la de R42 (primera versión sin
vulnerabilidades altas ni críticas, Q2), que es mayor o igual que la versión
parcheada del aviso: así la subida no introduce otra vulnerabilidad que vuelva a
dejar `init` en rojo. Si tras subir aparece otra vulnerabilidad sin parche en la
versión nueva, no hay versión candidata: el `implementer` termina `blocked` y el
leader vuelve a la fase «Alta autorizada» para la versión nueva (la excepción está
atada a la versión exacta, Q14).

## 6. `scripts/init.mjs` (draft)

### 6.1 Constantes y funciones

```js
import os from "node:os"; // nuevo import
const DEV_COMMAND_KINDS = [["test", "tests"], ["coverage", "cobertura"], ["audit", "auditoría"]];
const AUDIT_REPORT_ENV = "HARNESS_AUDIT_REPORT";
const EXCEPTIONS_DOC = "docs/ignored-vulnerabilities.md"; // relativo a <d>
const EXCEPTION_COLUMNS = ["Paquete", "Versión", "CVE o advisory", "Severidad", "Motivo", "Aprobada por", "Fecha", "Revisión"];
const REPORT_SEVERITIES = ["critical", "high", "moderate", "medium", "low", "info"];
const COUNTED_SEVERITIES = ["critical", "high"];

/** Ejecuta `command` (sh -c) en `dir`; `env` opcional se pasa tal cual. No lanza. */
function runDevCommand(dir, command, timeoutS, env = process.env) { … }

/** Excepciones y problemas del texto de un registro. Pura; no lanza.
 *  → { exceptions: [{ row, pkg, version, advisory, severity, reason, approver, date, review }], errors: string[] } */
export function parseExceptions(text) { … }

/** Primer motivo por el que `value` (JSON ya parseado) no es un informe válido, o null. Pura. */
export function auditReportError(value) { … }

/** Excepción que coincide con la vulnerabilidad `vuln`, o null. Pura. */
export function findException(vuln, exceptions) { … }

/** Excepciones de `exceptions`, en su orden, con las que no coincide ningún elemento
 *  `high` o `critical` de `vulnerabilities` (R70). Pura. */
export function unmatchedExceptions(vulnerabilities, exceptions) { … }

/** Fecha local de `date` como "AAAA-MM-DD". Pura. */
function localDate(date) { … }

/** ¿`text` es una fecha real "AAAA-MM-DD"? Pura. */
function isIsoDate(text) { … }

/** Registro de <d>, comando audit y evaluación del informe (§4, §5). Emite sus líneas. */
function checkAudit(r, dir, command, timeoutS) { … }
```

Las funciones puras se exportan para poder comprobarlas en la verificación con
`node --input-type=module -e` (no son tests versionados).

### 6.2 Algoritmo de `checkDevCommands`

Igual que hoy (validación, tiempo máximo, no declarados, proyecto inexistente con
el texto de R11), recorriendo los tres tipos en orden. Para `test` y `coverage`,
`reportDevCommand` (con los mensajes de `coverage` de §6.4); para `audit`,
`checkAudit`.

### 6.3 Algoritmo de `checkAudit`

1. Si existe `<d>docs/ignored-vulnerabilities.md`, `parseExceptions`. Por cada
   error, `[FAIL]` de R30; si hay errores, `exceptions = []`. Si no hay errores,
   `[WARN]` de R32 por cada excepción vencida, en el orden del registro.
2. `mkdtempSync`; ruta del informe; `runDevCommand(dir, command, timeoutS, { ...process.env, HARNESS_AUDIT_REPORT })`.
3. Tiempo agotado, `sh` no disponible, 127: líneas genéricas (etiqueta
   `auditoría`) y fin.
4. Código distinto de 0 o señal: `[FAIL]` de R17 + cola y fin.
5. Leer y parsear el informe; `auditReportError`. Si hay motivo: `[FAIL]` de R18 +
   cola y fin.
6. Evaluación de §4.4: líneas por elemento (R19, R20, R24), después las de R70
   (`unmatchedExceptions`) y por último el `[OK]` de R23 si corresponde.
7. `finally`: borrar el directorio temporal.

### 6.4 Mensajes exactos

| Caso | Línea | Código |
|------|-------|--------|
| Cobertura en verde | `[OK]    <d>: cobertura al 100% (<comando>)` | no cambia |
| Cobertura por debajo o sin medir | `[FAIL]  <d>: la cobertura no llega al 100% o no se pudo medir (<estado>): <comando>` + cola | 1 |
| `coverage` en `tbd` | `[WARN]  <d>: comando de cobertura por definir (tbd): no se ejecuta` | no cambia |
| `coverage` no declarado | `[FAIL]  harness.json: dev_commands no declara 'coverage' para '<d>' (declara un comando o "tbd")` | 1 |
| Proyecto inexistente | `[WARN]  <d>: el proyecto no existe todavía: no se ejecutan sus tests, su cobertura ni su auditoría` | no cambia |
| Auditoría no completada | `[FAIL]  <d>: la auditoría no se pudo completar (<estado>): <comando>` + cola | 1 |
| Informe no válido | `[FAIL]  <d>: informe de auditoría no válido (<motivo>): <comando>` + cola | 1 |
| Sin excepción, con parche | `[FAIL]  <d>: vulnerabilidad <severity> sin excepción: <package>@<version> <id> (versión parcheada: <fixed_version>)` | 1 |
| Sin excepción, sin parche | `[FAIL]  <d>: vulnerabilidad <severity> sin excepción: <package>@<version> <id> (sin versión parcheada)` | 1 |
| Con excepción y con parche | `[WARN]  <d>: ya salió una versión parcheada de una vulnerabilidad con excepción: <package>@<version> <id> (versión parcheada: <fixed_version>): subir la versión y quitar la excepción` | no cambia |
| Excepción sin vulnerabilidad alta o crítica que coincida | `[WARN]  <d>docs/ignored-vulnerabilities.md: excepción sin vulnerabilidad en la auditoría: <Paquete>@<Versión> <CVE o advisory>: quitar la excepción` | no cambia |
| Auditoría sin altas ni críticas | `[OK]    <d>: auditoría sin vulnerabilidades altas ni críticas (<comando>)` | no cambia |
| Ídem, con `<k>` > 0 excepciones | `[OK]    <d>: auditoría sin vulnerabilidades altas ni críticas fuera de las excepciones (<k> con excepción) (<comando>)` | no cambia |
| Registro no válido | `[FAIL]  <d>docs/ignored-vulnerabilities.md: <motivo>` (una por problema) | 1 |
| Excepción vencida | `[WARN]  <d>docs/ignored-vulnerabilities.md: excepción vencida el <Revisión>: <Paquete>@<Versión> <CVE o advisory>` | no cambia |
| No se pudo crear el directorio temporal (§12) | `[FAIL]  <d>: no se pudo preparar el informe de auditoría: <mensaje>` | 1 |

`<package>`, `<version>`, `<id>`, `<severity>` y `<fixed_version>` son los valores
del informe tal cual; los de las celdas del registro, ya recortados.

### 6.5 Modos y comentarios

- `--summary` ejecuta lo mismo (todo pasa por el `Reporter`); `--tests` no cambia.
- Comentarios de cabecera y de la sección 5: tres tipos de comando, contrato de
  cobertura, `HARNESS_AUDIT_REPORT`, informe, registro y avisos (vencida, parche
  disponible y excepción sin vulnerabilidad); sin nombres de
  herramientas de un stack (R26, R63; el ejemplo del script adaptador no nombra
  gestores).

## 7. CI (R14)

Solo el paso de `init`:

```yaml
      # init corre los tests, la cobertura (100%) y la auditoría de cada entrada de dev_dirs con
      # los comandos de harness.json > dev_commands; falla si la cobertura baja del 100% o hay
      # vulnerabilidades altas o críticas sin excepción. Si el stack de un proyecto necesita
      # herramientas que el runner no trae, el proyecto que adopta el harness añade su
      # instalación (p. ej. actions/setup-python) antes de este paso.
      - name: init (harness, tests, cobertura y auditoría de cada proyecto)
        run: node scripts/init.mjs
```

## 8. Remediación de vulnerabilidades (R35-R50, R71-R73)

Nueva sección «Remediación de vulnerabilidades» de `docs/protocol.md` (fuente
única, con el ciclo de vida de §5.4) y apartado homónimo en
`.claude/agents/leader.md` que remite a ella y añade los pasos operativos. La feature de remediación usa el diagrama de estados normal:
no hay estados nuevos.

### 8.1 Detección (R36, R37, R71, R72)

- **En un `./init.sh` del leader** (arranque o cualquier otra ejecución fuera de un
  merge en curso): si **todas** las líneas `[FAIL]` son líneas de vulnerabilidad
  sin excepción, el leader inicia la remediación, que incluye también las líneas
  de excepción por retirar de ese mismo `./init.sh` (R73). Con cualquier otro
  `[FAIL]`, para y reporta como hoy (incluidas las vulnerabilidades y las líneas
  de excepción por retirar, que lista).
- **En el informe del implementer** (`**Resultado:** blocked` con líneas de
  vulnerabilidad ajenas a su feature, R46): ídem.
- **Líneas de excepción por retirar con `init` en verde** (R24, R70; pedido de
  cambio del humano, Q15):
  - En el `./init.sh` de arranque: el leader inicia la remediación sin esperar a
    que el humano la pida y sin consultarle antes del alta (R71). El humano ya
    pidió que, al salir el parche, se suba y se quite la fila; su control está en
    la puerta de aprobación del spec (Q1).
  - En cualquier otro `./init.sh` del leader (p. ej. tras una promoción o al
    cerrar): se las comunica al humano y las anota en `### Notas` de la «Sesión
    actual», sin cortar el flujo en curso (R72). El siguiente `./init.sh` de
    arranque las vuelve a ver e inicia la remediación.
- Durante un merge en curso no se inicia: rige el flujo de `/sync-main`.
- El `[WARN]` de excepción vencida (R32) no inicia nada: el leader lo transmite al
  humano (Q10, solo en su parte de la excepción vencida; Q4).

### 8.2 Consulta al humano (R47-R49)

Por cada línea **sin versión parcheada**, antes del alta, el leader le indica al
humano que no hay versión que resuelva esa vulnerabilidad y le pregunta si
autoriza registrarla en `<d>docs/ignored-vulnerabilities.md` hasta que salga el
parche. Le explica el ciclo (§5.4): `init` la revisa en cada ejecución y, cuando
salga la versión parcheada, una feature de remediación sube a esa versión y quita
la fila. Si la autoriza, le pide el motivo, quién la aprueba (nombre que dé el
humano, Q11) y la fecha de revisión (`AAAA-MM-DD`). Una sola pregunta puede cubrir
varias vulnerabilidades.

Las líneas de excepción por retirar no llevan consulta previa: el alta de la
feature es directa (R71) y el humano decide en la puerta del spec.

- **Aprueba:** intervención `decisión` con los ocho datos (paquete, versión,
  advisory, severidad, motivo, aprobada por, fecha de hoy y revisión) y criterio de
  excepción en la feature (§8.3).
- **No aprueba:** intervención `rechazo`; sin criterio para ella. El leader
  pregunta cómo seguir (p. ej. quitar o sustituir la dependencia como feature
  normal). Si no queda ninguna vulnerabilidad con parche ni excepción aprobada, no
  se da de alta la feature.

Las intervenciones se registran en la «Sesión actual» del `history.md` de la
feature de remediación al crearla, antes de lanzar al `spec_author`.

### 8.3 Alta de la feature de remediación (R38, R73)

El leader escribe `specs/<name>/feature.json` y `history.md` (sus rutas):

- `name`: `<yyyyMMddHHmm>-remediar-vulnerabilidades` (fecha y hora local del alta);
  rama `<yyyyMMddHHmm>_remediar-vulnerabilidades`.
- `order`: el menor `order` de `specs/*/feature.json` menos 1 (pasa la primera).
- `title`: `Remediar vulnerabilidades de dependencias`.
- `description`: las líneas de vulnerabilidad y de excepción por retirar de `init`
  copiadas literalmente.
- `acceptance`, en este orden:
  - Por cada línea con versión parcheada:
    `En <d>, subir <package> desde <version> a la primera versión sin vulnerabilidades altas ni críticas, para corregir <id> (<severity>; versión parcheada según la auditoría: <fixed_version>).`
  - Por cada excepción aprobada:
    `Registrar en <d>docs/ignored-vulnerabilities.md la excepción aprobada por el humano el <fecha>: paquete <package>, versión <version>, advisory <id>, severidad <severity>, motivo «<motivo>», aprobada por <quién>, revisión <revisión>.`
  - Por cada línea de parche disponible (R24):
    `En <d>, subir <package> desde <version> a la primera versión sin vulnerabilidades altas ni críticas, porque ya salió la versión parcheada de <id> (<fixed_version>), y quitar de <d>docs/ignored-vulnerabilities.md la fila de la excepción que coincide con <package>@<version> <id>.`
  - Por cada línea de excepción sin vulnerabilidad (R70):
    `Quitar de <d>docs/ignored-vulnerabilities.md la fila de la excepción <Paquete>@<Versión> <CVE o advisory>, que ya no coincide con ninguna vulnerabilidad alta o crítica de la auditoría.`
  - Siempre: `./init.sh no imprime líneas «vulnerabilidad … sin excepción», «ya salió una versión parcheada …» ni «excepción sin vulnerabilidad en la auditoría …» para los paquetes de esta feature.`

### 8.4 Rama (R41, Q8)

1. Si había una feature en curso, el leader commitea su estado (sus rutas) y anota
   en su «Sesión actual» que queda en espera de la remediación `<name>`.
2. Crea la feature (§8.3), `git fetch origin`, `node scripts/branch_flow.mjs check <name>`
   y el comando que imprime (`create`): la rama sale de `origin/main`.
3. Commitea `specs/<name>/` (`Agente: leader`).
4. Cuando la remediación esté en `done`, push y PR solo con confirmación del humano.
   La feature en espera se retoma (Caso D/B del leader) y, cuando la remediación
   esté en `main`, el humano pide `/sync-main` en su rama.

Si la vulnerabilidad no se reproduce en `origin/main` (la introdujo la feature en
curso), el `implementer` de la remediación lo detecta (`./init.sh` sin esas
líneas), termina `blocked` y el leader consulta al humano (§16).

### 8.5 Flujo (R39, R40)

Sin preguntar «¿harness o sistema?» (es sistema, Q9): `spec_author` → puerta de
aprobación humana → `implementer` (sube, ejecuta `./init.sh`, registra) →
`reviewer` → `done` (Q1). Las vueltas, el draft y las acciones humanas siguen
igual.

## 9. Implementer (`.claude/agents/implementer.md`, draft; R42-R53, R74, R75)

Nuevo apartado «Dependencias, vulnerabilidades y cobertura»:

- **Feature de remediación (R42-R44):** por cada criterio de subida, determinar la
  primera versión sin vulnerabilidades (glosario, Q2) con los datos del gestor de
  paquetes (versiones publicadas y advisories que las afectan); subirla (directa,
  o la dependencia directa que la trae, o forzado del gestor, Q12); ejecutar
  `./init.sh`; registrar la sección «Remediación» de `process_implementer.md`:

  ```markdown
  ## Remediación
  | <d> | Paquete | Vulnerabilidad | Versión anterior | Versión elegida | Por qué es la primera sin vulnerabilidades | Mecanismo |
  ### Auditoría tras el cambio
  <líneas de ./init.sh de la auditoría de cada <d> afectada>
  ```

  Con criterios de quitar una excepción (R73, R74), la tabla lleva una columna
  más, `Excepción quitada` (`<Paquete>@<Versión> <CVE o advisory>` de la fila
  borrada, o `—`); en los de una línea de excepción sin vulnerabilidad, `Versión
  anterior` y `Versión elegida` son `—` y `Mecanismo` es `fila borrada`.

  Si una vulnerabilidad o una línea de excepción por retirar no aparece en
  `./init.sh` antes del cambio, no inventa nada: termina `blocked` y lo anota.
- **Excepciones: alta (R50):** solo filas cuya aprobación está registrada en
  `history.md` y cuya vulnerabilidad imprime `./init.sh` con la línea sin versión
  parcheada (R20), con sus datos y `Fecha` = fecha de esa intervención.
- **Excepciones: retirada (R74, R75):** por cada criterio de quitar una excepción,
  sube el paquete con la regla de R42 si viene de una línea de parche disponible,
  borra la fila (solo esa) y comprueba en `./init.sh` que no quedan, para ese
  paquete, líneas de vulnerabilidad sin excepción ni de excepción por retirar. Si
  tras subir aparece una vulnerabilidad sin parche en la versión nueva, termina
  `blocked` (§5.4). Fuera de esos criterios no borra filas ni actúa sobre las
  líneas de excepción por retirar (no bloquean: son `[WARN]`).
- **Vulnerabilidades en otra feature (R46, Q13):** propia (la feature añadió la
  dependencia o cambió su versión; se ve en
  `git diff origin/main...HEAD -- <manifiesto de <d>>`) → la corrige con la regla
  de R42 y la registra en «Remediación»; ajena → no la corrige, termina `blocked`
  y copia las líneas en su informe.
- **Cobertura (R51-R53):** con el `[FAIL]` de R8, añadir tests hasta que
  `coverage` salga con 0; prohibido excluir código de la medición (comentarios de
  exclusión, patrones de exclusión de la configuración), medir menos o tocar
  `coverage` en `harness.json` (Q7). Sección del informe:

  ```markdown
  ## Tests de cobertura
  | Test | Archivo | Comportamiento observable que comprueba | R<n> |
  ```

## 10. Reviewer (`.claude/agents/reviewer.md`, draft; R45, R54, R55, R76)

En el protocolo normal, dos pasos nuevos tras «Tasks completas»:

- **Remediación (R45):** si la feature es de remediación, por cada fila de
  «Remediación»: rehacer la comprobación de «primera versión sin
  vulnerabilidades» con los datos del gestor y comprobar en su `./init.sh` que no
  hay líneas de vulnerabilidad sin excepción para ella. Tabla en
  `process_reviewer.md`:
  `## Remediación` · `| <d> | Paquete | Versión elegida | ¿Es la primera sin vulnerabilidades? | ¿init sin la línea? | Evidencia |`.
  Con criterios de quitar una excepción (R76), además: que
  `git diff origin/main...HEAD -- <d>docs/ignored-vulnerabilities.md` solo borra
  las filas de esos criterios (ninguna otra fila borrada ni cambiada), y que su
  `./init.sh` no imprime para ese paquete líneas de vulnerabilidad sin excepción
  ni de excepción por retirar. La tabla lleva entonces la columna
  `¿Fila quitada y solo esa?`. `CHANGES_REQUESTED` si algo no se cumple.
- **Tests de cobertura (R54, R55):** por cada fila de «Tests de cobertura» y cada
  test nuevo de la feature (en `git diff --name-only origin/main...HEAD`), leer el
  test y decidir si afirma un resultado o efecto observable. Tabla
  `## Tests de cobertura` · `| Test | ¿Afirma un resultado o efecto observable? | Motivo |`.
  `CHANGES_REQUESTED` si alguno no lo hace (sin aserciones, aserción trivial como
  `expect(true)`, solo «no lanza», aserción sobre un mock que el test mismo
  configura) o si el diff añade exclusiones de cobertura.

Ambas tablas se añaden al formato del veredicto como secciones opcionales.

## 11. Documentos

| Archivo | Cambio | R |
|---------|--------|---|
| `docs/verification.md` | Subsección renombrada «Tests, cobertura y auditoría desde `init`»: `coverage`, orden, contrato de cobertura, contrato de auditoría con `HARNESS_AUDIT_REPORT`, forma del informe (§4.2, con ejemplo), motivos (§4.3), evaluación (§4.4, con R70), registro de excepciones (§5: ruta, columnas, fechas, severidades, coincidencia, vencimiento, fail-closed, ciclo de vida de §5.4), tabla de casos ampliada con §6.4; ejemplo de `dev_commands` con un script adaptador; anti-patrones: test que solo suma cobertura, excluir código de la medición; punto 1 de «Verificación del harness» con la cobertura | R34, R56, R57 |
| `docs/protocol.md` | Sección «Remediación de vulnerabilidades» (§8, con el ciclo de vida de §5.4); filas en «Puntos de control»: «`init` con solo líneas de vulnerabilidad sin excepción → remediación» y «`./init.sh` de arranque con líneas de excepción por retirar → remediación» | R35 |
| `<d>docs/infrastructure.md` (×2) | «Auditoría de dependencias»: nuevo contrato, el comando del gestor no basta, script adaptador en `<d>`, remisión al registro; se quita «El harness no lee la salida del comando»; las advertencias de `yarn audit` y `dotnet list package --vulnerable` se reformulan (ya no importa su código de salida, sino que el adaptador traduzca su salida) | R58 |
| `<d>docs/conventions.md` (×2) | `## Tests`: cobertura del 100%, comando en `dev_commands` > `<d>` > `coverage` (hoy `tbd`), sin exclusiones | R59 |
| `<d>docs/ignored-vulnerabilities.md` (×2, nuevos) | Plantilla de §5.1 | R27 |
| `docs/structure.md` | Árbol: `ignored-vulnerabilities.md  # Excepciones de vulnerabilidades (no obligatorio)`; párrafo bajo la tabla | R61 |
| `docs/architecture.md` | Fila «Verificación»: «… corre los tests, la cobertura y la auditoría de cada entrada de `dev_dirs`» | R60 |
| `README.md` | Comentario de `./init.sh`: «corre los tests, la cobertura y la auditoría de cada proyecto»; árbol: `ignored-vulnerabilities` | R60, R61 |
| `AGENTS.md` | Fila `<entrada de dev_dirs>docs/`: añade `ignored-vulnerabilities.md` (excepciones de vulnerabilidades) | R61 |
| `docs/index.md` | Filas nuevas en «Flujo y configuración»: `coverage`, `HARNESS_AUDIT_REPORT`, `informe de auditoría`, `ignored-vulnerabilities.md`, `feature de remediación`; filas `dev_commands` y `TBD` con la cobertura; enlaces relativos a `docs/` | R62 |

## 12. Firmas, excepciones y errores

- Ninguna excepción nueva: las funciones puras devuelven errores como cadenas;
  `checkAudit` captura los errores de E/S (lectura del registro o del informe,
  `mkdtempSync`, `rmSync`) y los convierte en el motivo correspondiente
  (`no se escribió el archivo …` si no existe; un error de `mkdtempSync` se informa
  como `[FAIL]  <d>: no se pudo preparar el informe de auditoría: <mensaje>`, código 1).
- El borrado del directorio temporal no cambia el resultado si falla (`force: true`).

## 13. Archivos

**Draft** (`specs/<name>/draft/`, promoción del humano): `scripts/init.mjs`,
`harness.json`, `.github/workflows/harness.yml`, `.claude/agents/leader.md`,
`.claude/agents/implementer.md`, `.claude/agents/reviewer.md`.

**En su sitio** (implementer): `docs/verification.md`, `docs/protocol.md`,
`docs/structure.md`, `docs/architecture.md`, `docs/index.md`, `AGENTS.md`,
`README.md`, `frontend/docs/{infrastructure,conventions}.md`,
`backend/docs/{infrastructure,conventions}.md`.

**Nuevos** (implementer): `frontend/docs/ignored-vulnerabilities.md`,
`backend/docs/ignored-vulnerabilities.md`.

**Sin cambios:** `.claude/hooks/*`, `scripts/harness_common.mjs`,
`scripts/harness_gate.mjs`, `.claude/settings.json`, `ENFORCEMENT_PATHS`,
`protected_paths`, `agent_write_paths`, `dev_dirs` (R68).

**Plan de commits del leader:** el del implementer (draft y docs); el de la
promoción (`Agente: humano`); el del reviewer; el de cierre con `Closes #13`.

## 14. Fuera de alcance

- Comandos reales de `frontend/` y `backend/` (`tbd` hasta el kick off) y el
  script adaptador de cada gestor: se escriben en la primera feature de
  desarrollo de cada proyecto.
- Remediar automáticamente al detectar el `[WARN]` de excepción vencida (Q10, en
  su parte de la excepción vencida; Q4). La versión parcheada de una excepción sí
  dispara la remediación (pedido de cambio del humano, §5.4).
- Iniciar la remediación por líneas de excepción por retirar en un `./init.sh` del
  leader que no es el de arranque (R72, Q15).
- Exigir `<d>docs/ignored-vulnerabilities.md` como documento obligatorio.
- Saltar la puerta de aprobación humana en las remediaciones (Q1).

## 15. Alternativas descartadas

1. **Variable con la lista de excepciones y filtrado en el comando del proyecto**
   (se mantiene el contrato por código de salida). Cada proyecto reimplementaría la
   coincidencia y el vencimiento, `init` no podría comprobar que «no cuenta» las
   registradas ni sabría si hay versión parcheada para avisar. Descartada (Q3).
2. **Parsear en `init` la salida de cada gestor** (`npm audit --json`…). Acopla el
   harness a herramientas concretas (rompe R26 y el principio «Genérico»).
   Descartada; el informe normalizado deja la traducción en el proyecto.
3. **Contrato doble** (código de salida si no hay informe, informe si lo hay).
   Dos caminos que documentar y verificar, y un proyecto sin informe no tendría
   excepciones ni avisos. Descartada: hoy los dos proyectos están en `tbd`, no hay
   adopciones que romper en este repositorio; el cambio se documenta en
   «Requisitos anteriores» y en `docs/verification.md`.
4. **Cobertura dentro del comando `test`** (umbral de la herramienta de tests).
   No habría línea propia en `init` ni comprobación de que el umbral es 100%.
   Descartada (Q5).
5. **Leer un resumen de cobertura normalizado** (como el informe de auditoría).
   Todas las herramientas comunes ya traen un modo «falla bajo el umbral»: el
   código de salida basta. Descartada.
6. **Lógica en un script nuevo** (`scripts/audit_check.mjs`). Exigiría añadirlo a
   `ENFORCEMENT_PATHS` (en `harness_common.mjs`, que carga el guard) y la prueba de
   guards con agentes reales. Descartada: va en `init.mjs`.
7. **Remediación sin spec ni puerta** (el leader lanza al implementer
   directamente). El leader no puede escribir `requirements.md` (sus
   `agent_write_paths`), `init` exige los tres archivos en `in_progress` y la regla
   dura de `CLAUDE.md` prohíbe saltar la puerta. Cambiarlo exige tocar
   `agent_write_paths` y la regla, con la prueba de guards. Descartada por defecto
   (Q1).
8. **Remediar dentro de la feature en curso.** Mezcla cambios de dos tareas en una
   rama y en un spec que no los recoge. Descartada (Q8), salvo cuando la propia
   feature introdujo la dependencia (R46).
9. **Línea de parche disponible como `[FAIL]`** (que `init` y la CI fallen cuando
   sale el parche de una excepción). Garantizaría la retirada por la capa 3, pero
   deja en rojo todas las ramas hasta que la remediación llegue a `main`, por una
   vulnerabilidad que el humano ya aceptó, y contradice el criterio C4 («avisa»).
   Descartada por defecto (Q17): `[WARN]` y disparo por el leader (R71).
10. **Consultar al humano antes de dar de alta la remediación por una línea de
    excepción por retirar.** El humano ya pidió que, cuando salga el parche, se
    suba y se quite la fila; la puerta de aprobación del spec (Q1) le deja
    revisarlo. Descartada.
11. **Iniciar la remediación por líneas de excepción por retirar en cualquier
    `./init.sh` del leader** (como R36). Cortaría flujos en marcha (p. ej. tras
    una promoción, antes del reviewer) por algo que no bloquea. Descartada por
    defecto (Q15): solo en el de arranque (R71); en los demás, aviso (R72).
12. **Quitar la fila sin subir la versión, o subir solo hasta la versión
    parcheada del aviso.** Sin subir, la vulnerabilidad volvería a contar; la
    versión parcheada del aviso puede tener otra vulnerabilidad alta. Descartada:
    regla de R42 (Q2).

## 16. Riesgos y limitaciones

- **Ruptura del contrato de auditoría** para quien adopte el harness con un
  `audit` real: debe pasar a un script adaptador. Se documenta en
  `docs/verification.md` y en `<d>docs/infrastructure.md`.
- **Vulnerabilidad nueva en `main`:** todas las ramas tienen `init` en rojo hasta
  que la remediación llegue a `main` y cada una haga `/sync-main`.
- **Vulnerabilidad que no se reproduce en `origin/main`:** la remediación termina
  `blocked` y decide el humano (§8.4).
- **Fecha local:** la CI usa UTC; una excepción puede vencer unas horas antes o
  después según la máquina.
- **El reviewer juzga los tests de cobertura por lectura:** es una revisión, no una
  prueba mecánica (no hay mutation testing).
- **Las instrucciones del leader no se imponen con un hook:** la detección y la
  consulta son capa 1; la capa 3 (CI roja) es la que garantiza que no se cierre
  nada con vulnerabilidades sin excepción.
- **La retirada de excepciones depende del leader:** las líneas de excepción por
  retirar son `[WARN]` (Q17) y la CI no falla por ellas; si nadie inicia una
  sesión con el leader, la fila sigue en el registro. La CI las muestra en cada
  ejecución.
- **Sin versión candidata al retirar:** si la versión parcheada del aviso y las
  siguientes tienen otra vulnerabilidad alta o crítica sin parche, el
  `implementer` termina `blocked` y el leader vuelve a pedir autorización para la
  versión nueva (§5.4).
- **Excepción sin vulnerabilidad por un advisory retirado o por un cambio de
  severidad:** produce la línea de R70 y la fila se quita; si el advisory vuelve,
  `init` falla y se pide de nuevo la autorización.
- **`HARNESS_AUDIT_REPORT` en Windows:** ruta con `/`; Node y `sh` (Git Bash) la
  aceptan.

## 17. Verificación reproducible

**Preparación.** Antes de la promoción (implementer): `<raíz-tmp>` =
`node scripts/draft_flow.mjs stage <name> <dir>` en el scratchpad. Después
(reviewer): copia del árbol de trabajo sin `.git` (como en la feature 10). `<cfg>`:
script del scratchpad que reescribe claves de `<raíz-tmp>/harness.json`; antes de
cada V se restaura. `F` = `dev_commands["frontend/"]`, `B` = `dev_commands["backend/"]`;
lo no indicado queda `tbd`. `<rep:X>` = `cat '<scratch>/X.json' > "$HARNESS_AUDIT_REPORT"`.
`<reg:Y>` = copiar `<scratch>/Y.md` a `<raíz-tmp>/frontend/docs/ignored-vulnerabilities.md`.
`<marca>`: archivo del scratchpad que se borra antes de cada V. Se ejecuta
`node scripts/init.mjs` con `cwd = <raíz-tmp>` y se registran el código y las
líneas de la sección 5. Nada de esto se versiona.

**Fixtures.** `vacio.json` = `{"vulnerabilities":[]}`. `mix.json`: (1) `paquete-a`
`1.0.0` `GHSA-aaaa` alias `CVE-2026-0001` `high` `fixed_version` `1.0.1`;
(2) `paquete-b` `2.0.0` `GHSA-bbbb` `critical` `null`; (3) `paquete-c` `3.0.0`
`GHSA-cccc` `moderate` `3.0.1`; (4) `paquete-d` `4.0.0` `GHSA-dddd` `low` `null`.
`ab.md`: plantilla con filas `paquete-a | 1.0.0 | cve-2026-0001 | high | … | 2026-12-01 | 2999-12-31`
y `` `paquete-b` | 2.0.0 | GHSA-bbbb | critical | … | 2026-12-01 | 2999-12-31 ``.
`abz.md`: `ab.md` con dos filas más al final, en este orden:
`paquete-z | 9.9.9 | GHSA-zzzz | high | … | 2026-12-01 | 2999-12-31` (no está en
`mix.json`) y `paquete-c | 3.0.0 | GHSA-cccc | high | … | 2026-12-01 | 2999-12-31`
(en `mix.json` es `moderate`).

| V | Config / comando | Esperado | R |
|---|------------------|----------|---|
| V0 | Sin cambios | Código 0; exactamente 6 `[WARN]  <d>: comando de <etiqueta> por definir (tbd): no se ejecuta` (2 proyectos × `tests`, `cobertura`, `auditoría`); ninguna línea menciona `ignored-vulnerabilities.md` | R10, R12, R29 |
| V1 | `F.coverage = "exit 0"` | `[OK]    frontend/: cobertura al 100% (exit 0)`; código 0 | R5, R7 |
| V2 | `F.coverage = "test -f docs/conventions.md && test ! -e frontend && test \"$#\" -eq 0 && ! read x"` | `[OK]` de cobertura (cwd en `frontend/`, sin argumentos, stdin cerrado) | R5 |
| V3 | `F.test = "exit 1"`, `F.coverage = "echo cov-h13; exit 2"`, `F.audit = "<rep:vacio>"` | En este orden: `[FAIL]` de tests, `[FAIL]  frontend/: la cobertura no llega al 100% o no se pudo medir (código 2): echo cov-h13; exit 2` + `        \| cov-h13`, `[OK]    frontend/: auditoría sin vulnerabilidades altas ni críticas (…)`; código 1 | R6, R8, R9, R23 |
| V4 | (a) `F.coverage = "TBD"`; (b) `F.coverage = "herramienta-inexistente-h13"`; (c) `dev_command_timeout_seconds = 2`, `F.coverage = "while :; do :; done"` | (a) `[WARN]  frontend/: comando de cobertura por definir (tbd): no se ejecuta`, código 0; (b) `[FAIL]  frontend/: herramienta no disponible para cobertura (código 127): …`; (c) `[FAIL]  frontend/: tiempo máximo agotado para cobertura (2 s): …`; (b) y (c) código 1 | R5, R10 |
| V5 | `F` sin la clave `coverage` | `[FAIL]  harness.json: dev_commands no declara 'coverage' para 'frontend/' (declara un comando o "tbd")`; código 1 | R4 |
| V6 | `F.lint = "true"`, `B.test = "touch <marca>"` | `[FAIL]  harness.json: dev_commands inválido: 'frontend/' tiene la clave no permitida 'lint'`; `<marca>` no existe; código 1 | R3 |
| V7 | `dev_dirs` + `"web/"`, `protected_paths` + `"web/"`, `dev_commands["web/"]` con los tres en `touch <marca>` | Una sola línea `[WARN]  web/: el proyecto no existe todavía: no se ejecutan sus tests, su cobertura ni su auditoría`; `<marca>` no existe | R11 |
| V8 | (a) `F.coverage = "exit 0"`, `F.audit = "<rep:vacio>"`; `--summary`. (b) `F.coverage = "exit 1"`; `--summary` | (a) stdout exactamente `[harness] init OK`, código 0; (b) contiene `[FAIL]  frontend/: la cobertura no llega al 100% …`, código 1 | R13 |
| V9 | Inspección de `.github/workflows/harness.yml` | Pasos: checkout, `setup-node`, `node scripts/init.mjs` sin argumentos con el nombre y el comentario de §7, `harness_gate.mjs`; ningún otro | R14 |
| V10 | `F.audit = "printf '%s' \"$HARNESS_AUDIT_REPORT\" > '<scratch>/ruta.txt'; test ! -e \"$HARNESS_AUDIT_REPORT\" && <rep:vacio>"` | `[OK]` de auditoría; `ruta.txt` es absoluta, usa `/`, termina en `/report.json` y no está bajo `<raíz-tmp>`; tras `init`, su directorio no existe | R15, R16 |
| V11 | `F.audit = "echo audit-h13; exit 3"` | `[FAIL]  frontend/: la auditoría no se pudo completar (código 3): echo audit-h13; exit 3` + `        \| audit-h13`; ninguna línea `vulnerabilidad`; código 1 | R9, R17 |
| V12 | `F.audit` por turnos: `true`; `printf 'x' > "$HARNESS_AUDIT_REPORT"`; informes `{}`, `{"vulnerabilities":[1]}`, sin `package`, `aliases: [""]`, `severity: "HIGH"`, `fixed_version: ""`, sin `fixed_version` | `[FAIL]  frontend/: informe de auditoría no válido (<motivo>): …` con el motivo de §4.3 de cada caso; código 1 | R9, R18 |
| V13 | `F.audit = "<rep:mix>"`, sin `frontend/docs/ignored-vulnerabilities.md` | `[FAIL]  frontend/: vulnerabilidad high sin excepción: paquete-a@1.0.0 GHSA-aaaa (versión parcheada: 1.0.1)` y `[FAIL]  frontend/: vulnerabilidad critical sin excepción: paquete-b@2.0.0 GHSA-bbbb (sin versión parcheada)`; ninguna línea de `paquete-c` ni `paquete-d`; ninguna menciona `ignored-vulnerabilities.md`; código 1 | R19, R20, R22, R28 |
| V14 | `F.audit = "echo RUIDO-H13; <rep:mix>"`, `<reg:ab>` | Ningún `[FAIL]`; `[WARN]  frontend/: ya salió una versión parcheada de una vulnerabilidad con excepción: paquete-a@1.0.0 GHSA-aaaa (versión parcheada: 1.0.1): subir la versión y quitar la excepción`; ninguna línea `excepción sin vulnerabilidad`; `[OK]    frontend/: auditoría sin vulnerabilidades altas ni críticas fuera de las excepciones (2 con excepción) (…)`; ninguna línea contiene `RUIDO-H13`; código 0 | R21, R23, R24, R25, R70 |
| V15 | `<reg:ab>` con la `Versión` de `paquete-a` cambiada a `0.9.0`; `F.audit = "<rep:mix>"` | `[FAIL]` de `paquete-a` (la excepción no coincide); sin `[FAIL]` de `paquete-b`; código 1 | R19, R21 |
| V16 | Por turnos, `<reg>` = `ab.md` más una fila con: 7 celdas; `Motivo` vacío; `Severidad` `moderate`; `Revisión` `2026-02-30`; y un registro sin encabezado; `F.audit = "<rep:mix>"` | `[FAIL]  frontend/docs/ignored-vulnerabilities.md: <motivo>` con el motivo de §5.2; además los `[FAIL]` de `paquete-a` y `paquete-b` (ninguna excepción se aplica); ninguna línea `ya salió una versión parcheada` ni `excepción sin vulnerabilidad`; código 1 | R30, R31, R70 |
| V17 | `<reg:ab>` con la `Revisión` de `paquete-b` en (a) `2000-01-02`; (b) la fecha local de hoy; (c) la de ayer; `F.audit = "<rep:mix>"` | (a) y (c): `[WARN]  frontend/docs/ignored-vulnerabilities.md: excepción vencida el <revisión>: paquete-b@2.0.0 GHSA-bbbb` y sin `[FAIL]` de `paquete-b`; (b) sin `[WARN]` de vencida; código 0 en los tres | R32, R33 |
| V18 | Registro no válido (sin encabezado) en `frontend/docs/` con (a) `F.audit = "tbd"`; (b) `frontend/` renombrado (proyecto inexistente) | Ninguna línea menciona `ignored-vulnerabilities.md` | R29 |
| V19 | Registros del repositorio (`frontend/docs/` y `backend/docs/`) en la raíz temporal; `F.audit = B.audit = "<rep:vacio>"` | `[OK]` de auditoría en ambos; ninguna línea del registro (la plantilla es válida) | R27, R23 |
| V20 | `git grep -nwiE "npm\|npx\|yarn\|pnpm\|pip\|pytest\|poetry\|cargo\|mvn\|gradle\|dotnet\|composer\|bundler" -- scripts/init.mjs` | Sin salida | R26 |
| V21 | `node -e` que imprime `dev_commands` y `_comment` de `harness.json` | `dev_commands` de §3; `_comment` con `coverage`, contrato de cobertura, `HARNESS_AUDIT_REPORT` y el registro, y remisión a `docs/verification.md` | R1, R2 |
| V22 | Inspección de `frontend/docs/ignored-vulnerabilities.md` y `backend/docs/ignored-vulnerabilities.md`; `git ls-files frontend backend` | Plantilla de §5.1 (título, cita con el ciclo de vida: alta con autorización del humano y sin versión parcheada, revisión en cada `init`, subida y retirada de la fila; `## Excepciones`, encabezado exacto, sin filas); 12 archivos | R27 |
| V23 | Inspección de `docs/verification.md` | Lo de §11: `coverage`, orden, contratos, informe con ejemplo, motivos, evaluación (con R70), registro (columnas, fechas, severidades, coincidencia, vencimiento, ciclo de vida de §5.4), tabla con los casos de §6.4 (incluidas las líneas de R24 y R70 con su texto exacto), anti-patrones de R52/R55 | R34, R56, R57 |
| V24 | Inspección de `<d>docs/infrastructure.md` y `<d>docs/conventions.md` (×2); `git grep -n "no lee la salida" -- frontend backend` | Contenido de §11; el `grep` no imprime nada | R58, R59 |
| V25 | Inspección de `docs/architecture.md`, `README.md`, `docs/structure.md` y `AGENTS.md` | Lo de §11 | R60, R61 |
| V26 | Inspección de `docs/index.md`; `./init.sh` sin `[FAIL]` de enlaces | Las cinco filas nuevas y las dos modificadas; enlaces válidos | R62 |
| V27 | Inspección de los comentarios de `scripts/init.mjs` | Describen tres tipos, contrato de cobertura, informe, registro y avisos | R63 |
| V28 | Inspección de `docs/protocol.md` y `.claude/agents/leader.md` | Sección de §8 con el ciclo de vida de §5.4 y remisión; detección (todas las `[FAIL]` de vulnerabilidad / otro `[FAIL]` → para), informe `blocked` del implementer, forma de la feature (§8.3, con los criterios de parche disponible y de excepción sin vulnerabilidad), sin preguntar «¿harness o sistema?», flujo SDD completo, rama desde `origin/main` y espera de la feature en curso, consulta que indica que no hay versión que la resuelva y pide autorizar el registro (con el ciclo), con motivo, aprobador y revisión, aprobación (`decisión`) y rechazo (`rechazo`); líneas de excepción por retirar: remediación sin consulta previa en el `./init.sh` de arranque, y en los demás `./init.sh` solo aviso al humano y nota en `### Notas`; la excepción vencida solo se comunica | R35-R41, R47-R49, R71-R73 |
| V29 | Inspección de `.claude/agents/implementer.md` | Lo de §9: primera versión sin vulnerabilidades, transitivas, sección «Remediación» (con la columna `Excepción quitada`), `./init.sh` tras subir, propia/ajena, filas del registro solo con intervención registrada y línea sin versión parcheada, retirada (subir si es parche disponible, borrar solo esa fila, comprobar `./init.sh`, `blocked` sin versión candidata), no borrar filas fuera de los criterios de R73, cobertura con tests, prohibición de exclusiones, sección «Tests de cobertura» | R42-R44, R46, R50-R53, R74, R75 |
| V30 | Inspección de `.claude/agents/reviewer.md` | Lo de §10: tablas «Remediación» (con `¿Fila quitada y solo esa?`) y «Tests de cobertura», comprobación del `git diff` del registro, criterios y `CHANGES_REQUESTED` | R45, R54, R55, R76 |
| V31 | `git diff --name-only origin/main...HEAD` | Ningún `*.test.*`, `*_test.*` ni `test_*` | R64 |
| V32 | `./init.sh` en el repositorio (tras la promoción) | Código 0; `[OK]    Entorno listo. Puedes empezar a trabajar.`; las 6 `[WARN]` de V0 | R12, R65 |
| V33 | `process_implementer.md` | Una fila por V (comando o inspección, esperado y obtenido), con todos los `R<n>` | R66 |
| V34 | `process_reviewer.md` | Repite V0-V32 y V35-V39 de forma independiente | R67 |
| V35 | `git diff --name-only origin/main...HEAD`; `node -e` que compara `protected_paths`, `agent_write_paths` y `dev_dirs` de `git show origin/main:harness.json` con los del árbol | Ni `guard.mjs`, ni `protocol.mjs`, ni `harness_common.mjs`, ni `.claude/settings.json`; las tres claves iguales | R68 |
| V36 | `node scripts/draft_flow.mjs check <name>` tras la promoción; `git log` de los destinos | Código 0; los seis destinos commiteados con `Agente: humano` | R69 |
| V37 | Funciones puras con `node --input-type=module -e` importando `scripts/init.mjs` de la raíz temporal: `parseExceptions`, `auditReportError`, `findException` con los casos de V12-V17, y `unmatchedExceptions` con los de V39 | Mismos resultados que en V12-V17 y V39 (sin ejecutar `main`) | R18, R21, R30, R70 |
| V38 | Humo del hook (`docs/verification.md`, punto 3) tras la promoción: `command` real del `PreToolUse` con `Edit`, `Write`, `Bash` y `PowerShell`: el `leader` escribe `scripts/init.mjs` (bloquea) y `specs/<name>/history.md` (permite); `protocol.mjs` con `PreToolUse` `Agent` en un repo temporal sucio y limpio | Códigos 2 y 0 | R68 (regresión) |
| V39 | (a) `F.audit = "<rep:mix>"`, `<reg:abz>`; (b) `F.audit = "<rep:vacio>"`, `<reg:ab>` | (a) en este orden: `[WARN]` de R24 de `paquete-a`, `[WARN]  frontend/docs/ignored-vulnerabilities.md: excepción sin vulnerabilidad en la auditoría: paquete-z@9.9.9 GHSA-zzzz: quitar la excepción`, la misma línea para `paquete-c@3.0.0 GHSA-cccc`, y `[OK]    frontend/: auditoría sin vulnerabilidades altas ni críticas fuera de las excepciones (2 con excepción) (…)`; ninguna línea de R70 de `paquete-a` ni `paquete-b`; código 0. (b) líneas de R70 de `paquete-a@1.0.0 cve-2026-0001` y `paquete-b@2.0.0 GHSA-bbbb`, en ese orden, y `[OK]    frontend/: auditoría sin vulnerabilidades altas ni críticas (…)`; código 0 | R70 |

## 18. Decisiones

Todas pendientes del humano; el spec sigue la propuesta por defecto. Detalle en
`process_spec_author.md`. El pedido de cambio del humano (2026-12-08) decidió una
parte de Q10: la versión parcheada de una excepción se sube y la fila se quita
(§5.4); el resto de Q10 (excepción vencida) sigue abierto.

| Q | Tema | Propuesta por defecto | R afectados |
|---|------|-----------------------|-------------|
| Q1 | Flujo de la remediación | SDD completo con puerta | R40, R71 |
| Q2 | «Primera versión sin vulnerabilidades» | Sin altas ni críticas (también al retirar una excepción) | R42, R74, glosario |
| Q3 | Cómo no contar las registradas | Informe normalizado | R15-R25 |
| Q4 | Excepción vencida | Aviso; sigue sin contar | R33 |
| Q5 | Cobertura | Comando `coverage` propio; todas las métricas | R1-R14 |
| Q6 | `coverage` en `tbd` | `[WARN]` | R10 |
| Q7 | Exclusiones de cobertura | Prohibidas | R52, R55 |
| Q8 | Rama de la remediación | Propia desde `origin/main` | R41 |
| Q9 | «¿Harness o sistema?» | No se pregunta: sistema | R39 |
| Q10 | `[WARN]` de excepción vencida (la parte del parche la decidió el pedido de cambio) | Solo se informa al humano | §8.1 |
| Q11 | «Quién la aprobó» | Nombre que da el humano | R47 |
| Q12 | Dependencias transitivas | Directa que la trae o forzado del gestor | R42 |
| Q13 | Vulnerabilidad introducida por la feature | Se corrige en la feature | R37, R46 |
| Q14 | Coincidencia de una excepción | Paquete, versión exacta y advisory | glosario, R21 |
| Q15 | Cuándo se dispara la retirada de una excepción | En el `./init.sh` de arranque (con la feature en curso en espera, como Q8); en los demás, aviso y nota | R71, R72 |
| Q16 | Excepción que ya no coincide con ninguna vulnerabilidad | `[WARN]` y se quita en la remediación | R70, R73 |
| Q17 | Línea de parche disponible | `[WARN]` (no falla `init` ni la CI) | R24 |
