# Design — 13-remediacion-automatica-de-vulnerabilidades-y-cobertura-100-de-tests

> Ámbito: harness. Evidencia por comprobaciones reproducibles
> (`docs/verification.md`, «Verificación del harness»), sin tests. Las decisiones
> «Q<n>» están en §18: todas decididas (Q15-Q17 con sus propuestas aceptadas) y
> Q13 sin objeto.
>
> **Pedido de cambio del humano: salidas del `[FAIL]` y nombre del listado
> (2026-12-08).** `init` falla la primera vez que descubre una vulnerabilidad alta
> o crítica sin excepción y solo deja de fallar por ella subiendo a una versión
> que no la tenga o anotándola, autorizada y sin versión que la resuelva, en
> `<d>docs/pending-vulnerabilities.md` (antes `ignored-vulnerabilities.md`, nombre
> del criterio C3, que el humano cambió). §5.5 recorre las salidas posibles y qué
> cierra cada una; V46 (§17) lo demuestra de punta a punta. La terminología pasa
> de «registro de vulnerabilidades ignoradas» a «listado de vulnerabilidades
> pendientes»; los mensajes de `init` solo cambian en el nombre del archivo, el
> título y la sección de la plantilla y el motivo de tabla ausente (§5.1, §5.2).
>
> **Pedido de cambio del humano sobre Q3 (2026-12-08).** El listado de
> vulnerabilidades pendientes contiene las vulnerabilidades que no se pueden resolver por
> ahora: se dan de alta con su autorización, `init` las revisa en cada ejecución y,
> cuando sale una versión parcheada, una remediación sube a esa versión y quita la
> fila. El ciclo completo está en §5.4.
>
> **Aclaración del humano sobre Q5 (2026-12-08).** La cobertura se mide con un
> comando `coverage` propio o, si la herramienta de tests ya la mide, con el mismo
> comando `test` (valor `coverage: "test"`), sin ejecutar los tests dos veces
> (§3).
>
> **Pedido de cambio del humano sobre Q8 (2026-12-08).** Con una feature en curso,
> la remediación se incorpora a su spec en la rama actual y el `spec_author`
> verifica si cada vulnerabilidad se puede resolver o tiene que entrar en el
> listado; sin feature en curso, feature de remediación propia (§8).

## 1. Ámbito, verificación y draft

La feature tiene dos mitades:

- **Mecánica de `init`** (C4, C5): cobertura como tercer comando de cada proyecto,
  auditoría con un informe normalizado y listado de vulnerabilidades pendientes por proyecto.
  Vive en `scripts/init.mjs`, `harness.json` y la CI.
- **Proceso de los agentes** (C1, C2, C6): remediación de vulnerabilidades por el
  leader (incorporada a la feature en curso o en una feature propia), verificación
  del `spec_author` (versión de destino o listado), reglas del implementer (subir
  dependencias, registrar excepciones, tests de cobertura, forma de la cobertura)
  y comprobaciones del reviewer. Vive en `docs/protocol.md`, `docs/specs.md` y
  `.claude/agents/{leader,spec_author,implementer,reviewer}.md`.

**Draft obligatorio.** `scripts/init.mjs`, `harness.json`,
`.github/workflows/harness.yml` y `.claude/agents/*.md` son archivos de
enforcement (`ENFORCEMENT_PATHS`): el `implementer` escribe su versión completa en
`specs/13-remediacion-automatica-de-vulnerabilidades-y-cobertura-100-de-tests/draft/`
(`scripts/init.mjs.draft`, `harness.json.draft`,
`_github/workflows/harness.yml.draft`, `_claude/agents/leader.md.draft`,
`_claude/agents/spec_author.md.draft`, `_claude/agents/implementer.md.draft`,
`_claude/agents/reviewer.md.draft`: siete destinos) y los promueve el humano
(subestado `promoviendo`). El resto (`docs/`, `<d>docs/`, `AGENTS.md`,
`README.md`) lo edita el `implementer` en su sitio.

**Sin prueba de guards con agentes reales.** No cambian `guard.mjs`,
`harness_common.mjs`, `protected_paths`, `agent_write_paths` ni el `PreToolUse` de
`.claude/settings.json` (R68). Sí cambia `harness.json` (lo lee el guard), así que
se exige el **humo del hook** tras la promoción (V38).

## 2. Estado de partida

| Criterio | Ya existe | Falta |
|----------|-----------|-------|
| C1 Remediación | `init` falla con `[FAIL]  <d>: la auditoría falló …` si el comando `audit` sale con código distinto de 0; el leader «para y reporta» si `init` falla | Saber qué paquete y qué versión parcheada hay (informe, R15-R20); flujo del leader (R35-R41); reglas del implementer y del reviewer (R42-R46) |
| C2 Sin parche | — | Línea «sin versión parcheada» (R20) y consulta al humano (R47-R49) |
| C3 Listado | — | `<d>docs/pending-vulnerabilities.md` (R27) y su escritura controlada (R48, R50) |
| C4 Excepciones en `init` | El harness solo lee el código de salida de `audit` (feature 10, R60) | Informe normalizado, coincidencia con el listado, avisos (R15-R34, R70) |
| Ciclo de vida (pedido de cambio sobre Q3) | — | Alta solo autorizada y sin parche (R47, R50, R91, R95), revisión en cada `init` (R24, R70), subida y retirada de la fila (R71-R76) |
| Remediación en la rama en curso (pedido de cambio sobre Q8) | Cambios al spec en `in_progress` (T18) y desde `blocked` (T16), solo por pedido del humano; «una feature a la vez» en `docs/specs.md` | Incorporación a la feature en curso (R41, R84, R85), feature propia sin feature en curso (R86), verificación del `spec_author` (R90-R94), excepción escrita (R87-R89) |
| Salidas del `[FAIL]` (pedido de cambio) | — | Regla y tabla de salidas (§5.5, R96), prohibición del `implementer` (R97), comprobación del `reviewer` (R98, R99), demostración de punta a punta (V46) y nombre `pending-vulnerabilities.md` |
| C5 Cobertura | `dev_commands` con `test` y `audit`; la CI corre `node scripts/init.mjs` | Tipo `coverage` (R1-R14) y cobertura medida por `test` (R77-R83, aclaración sobre Q5) |
| C6 Tests de cobertura | Anti-patrón «test que solo verifica que no lanza» en `docs/verification.md` | Reglas del implementer y del reviewer (R51-R56) |

Los comandos de `frontend/` y `backend/` siguen en `tbd`: nada de esto se ejecuta
hoy en el repositorio (R12). La evidencia se obtiene con proyectos simulados en una
raíz temporal (§17).

## 3. `coverage` en `dev_commands` (R1-R14, R77-R83, Q5, Q6)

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
- `coverage` en `tbd` es `[WARN]` como los demás (Q6), aunque `test` esté definido.
- La CI ya ejecuta `node scripts/init.mjs`: con un `[FAIL]` de cobertura sale con 1
  y el job falla. Solo cambian el nombre del paso y su comentario (§7).

### 3.1 Las dos formas (aclaración del humano sobre Q5)

Hay herramientas de tests que ya miden la cobertura y fallan bajo un umbral
(p. ej. con una opción de umbral en su configuración). Para no ejecutar los tests
dos veces, el proyecto declara en `coverage` una de dos formas:

| Valor de `coverage` | Forma | Qué ejecuta `init` | Líneas |
|---------------------|-------|--------------------|--------|
| Un comando | Comando `coverage` propio (la herramienta de tests no mide cobertura, o se prefiere separarla) | `test` y después `coverage` (R5, R6) | Las de tests y R7/R8 |
| `test` (sin distinguir mayúsculas, recortado) | Cobertura medida por `test`: el comando `test` exige el 100% | Solo `test`, una vez (R77) | R78/R79 en lugar de las de tests; R81 para 127, tiempo y `sh` |
| `tbd` | Por definir | Nada por `coverage` | R10; con `test` en `tbd` y `coverage` `test`, la única línea de R80 |

- **Comando `coverage` propio:** como `test`, debe funcionar en un checkout
  limpio. Si necesita los datos de la ejecución de los tests, los genera él mismo
  o lee los que dejó `test` (se ejecuta justo después, R6). Los artefactos van en
  el `.gitignore` del proyecto.
- **`test`:** el comando `test` cumple los dos contratos (tests y cobertura). `init`
  no puede distinguir si falló un test o la cobertura, así que la línea `[FAIL]`
  nombra las dos causas (R79) y la cola de 20 líneas muestra cuál fue.
- **Declarado, no supuesto.** La forma queda escrita en `harness.json` (que el
  humano promueve) y en `<d>docs/conventions.md` (R59); las líneas de `init`
  dicen cuál se usa (R78-R81). Un `test` sin control de cobertura no puede pasar por
  uno que sí lo tiene: con `coverage` en `tbd`, `init` avisa (R10); con `test`, el
  `implementer` solo lo declara si el comando falla bajo el 100% y deja la
  configuración del umbral como evidencia (R82), y el `reviewer` lo comprueba
  (R83). `init` no lee la configuración de la herramienta (sería acoplarse a un
  stack, R26).
- `test` como valor de `coverage` no choca con un comando real: el builtin `test`
  de `sh` sin argumentos termina con 1, así que nadie lo usaría como comando de
  cobertura.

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

Con el informe válido y las excepciones del listado (§5; ninguna si falta o no es
válido), por cada elemento **en el orden del informe**:

| Elemento | Línea | Código de salida |
|----------|-------|------------------|
| `severity` distinta de `high` y `critical` | ninguna | no cambia |
| Alto o crítico, sin excepción, `fixed_version` no nulo | `[FAIL]` de R19 | 1 |
| Alto o crítico, sin excepción, `fixed_version` nulo | `[FAIL]` de R20 | 1 |
| Alto o crítico, con excepción, `fixed_version` no nulo | `[WARN]` de R24 (línea de parche disponible) | no cambia |
| Alto o crítico, con excepción, `fixed_version` nulo | ninguna | no cambia |

Después, por cada excepción del listado válido, **en el orden del listado**, con
la que no coincide ningún elemento alto o crítico del informe: `[WARN]` de R70
(línea de excepción sin vulnerabilidad; Q16). Una excepción que solo coincide con un
elemento `moderate` o más bajo también la produce: `init` no la necesita.

Por último, si no hubo ningún `[FAIL]` de R19 ni R20, el `[OK]` de R23 con `<k>` =
número de elementos altos o críticos con excepción. La salida del comando no se
muestra en ese caso (R25).

Con el listado ausente o no válido no hay excepciones (R28, R31): ni líneas de
R24 ni de R70.

**Coincidencia** (Q14): `Paquete === package`, `Versión === version` (tras recortar
espacios) y `CVE o advisory`, sin distinguir mayúsculas, igual a `id` o a uno de
`aliases`. Si se sube la versión y sigue vulnerable, la excepción deja de aplicarse
y hay que volver a aprobarla.

## 5. Listado de vulnerabilidades pendientes (R27-R34, R96-R99)

### 5.1 Plantilla de `<d>docs/pending-vulnerabilities.md`

```markdown
# Vulnerabilidades pendientes de parche — frontend

> Vulnerabilidades altas o críticas de las dependencias de `frontend/` que no se
> pueden resolver por ahora (no hay versión parcheada) y que la auditoría de `init`
> no cuenta mientras esperan el parche. Una vulnerabilidad alta o crítica hace
> fallar `init` desde que se descubre y solo deja de hacerlo de dos maneras:
> subiendo a una versión que no la tenga o, si no hay ninguna, anotándola aquí.
> Ciclo de vida: una fila se añade solo con la autorización del humano,
> registrada en el `history.md` de la feature que la añade; `init` revisa cada
> fila en cada ejecución y avisa cuando sale la versión parcheada o cuando la fila
> ya no coincide con ninguna vulnerabilidad; entonces una remediación sube a esa
> versión y quita la fila. Solo el `implementer` añade o quita filas.
> Formato y reglas: `docs/verification.md`.

## Vulnerabilidades pendientes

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
| No hay encabezado | `falta la tabla de vulnerabilidades pendientes (encabezado: \| Paquete \| Versión \| CVE o advisory \| Severidad \| Motivo \| Aprobada por \| Fecha \| Revisión \|)` |
| No hay separador tras el encabezado | `falta la línea separadora bajo el encabezado de la tabla` |
| Fila con otro número de celdas | `fila <n>: tiene <m> columnas (se esperan 8)` |
| Celda vacía | `fila <n>: la columna '<columna>' está vacía` |
| `Severidad` distinta de `high` y `critical` | `fila <n>: severidad '<valor>' no válida (high o critical)` |
| `Fecha` o `Revisión` no es una fecha real `AAAA-MM-DD` | `fila <n>: la columna '<columna>' no es una fecha AAAA-MM-DD válida` |

`<n>` empieza en 1 en la primera fila de datos. Se informan todos los problemas de
todas las filas (una línea por problema; en una fila, en el orden de la tabla). Con
algún problema, el listado no es válido y **ninguna** excepción se aplica (R31,
fail-closed).

### 5.3 Vencimiento (Q4)

Una excepción vencida produce el `[WARN]` de R32 y **se sigue aplicando** (R33):
el criterio pide avisar, no volver a contar. Decidido por el humano (Q4 y la parte
de Q10 sobre la excepción vencida): solo se avisa y el leader no actúa por ella.

### 5.4 Ciclo de vida de una excepción (pedido de cambio)

| Fase | Qué pasa | Quién | R |
|------|----------|-------|---|
| Detección | `init` imprime una línea de vulnerabilidad sin excepción (R19, R20) | `init` | R19, R20 |
| Verificación | La remediación (incorporada a la feature en curso o feature propia, §8) lleva el criterio de resolverla; el `spec_author` determina la versión de destino y, si en ella queda una vulnerabilidad sin versión parcheada, redacta el `R<n>` de registrarla y pregunta en su informe por la autorización | leader, `spec_author` | R41, R86, R90, R91 |
| Alta autorizada | En la puerta del spec, el leader le indica al humano que no hay versión que la resuelva y le pide autorización, motivo, aprobador y revisión; con la autorización (`decisión`), aprueba y el `implementer` añade la fila. Sin autorización (`rechazo`), no hay `in_progress` y se pregunta cómo seguir | leader, humano, `implementer` | R47-R50, R95 |
| Revisión continua | Cada ejecución de `init` (arranque, `--summary`, CI) con el `audit` ejecutable vuelve a evaluar cada fila contra el informe: sigue sin parche → no cuenta y no imprime nada; ya tiene parche → línea de parche disponible (R24); ya no coincide con ninguna vulnerabilidad alta o crítica → línea de excepción sin vulnerabilidad (R70); `Revisión` pasada → `[WARN]` de vencida (R32, Q4) | `init` | R13, R24, R32, R70 |
| Disparo | El `./init.sh` de arranque del leader con líneas de excepción por retirar inicia la remediación (incorporada a la feature en curso o feature propia) sin consultar al humano antes (la puerta de aprobación del spec sigue, Q1); en otros `./init.sh` del leader, solo las comunica y anota | leader | R71, R72 |
| Subida y retirada | Los criterios de remediación llevan, por línea de parche disponible, «subir y quitar la excepción», y por línea de excepción sin vulnerabilidad, «quitar la excepción». El `spec_author` fija la versión de destino; el `implementer` sube y borra la fila; el `reviewer` lo comprueba | leader, `spec_author`, `implementer`, `reviewer` | R73-R76, R90 |

La versión de destino (glosario) es la primera versión sin vulnerabilidades
altas ni críticas (Q2), que es mayor o igual que la versión parcheada del aviso:
así la subida no introduce otra vulnerabilidad que vuelva a dejar `init` en rojo.
Si no existe, es la menor versión en la que solo quedan vulnerabilidades sin
parche: el `spec_author` pide en el mismo spec registrarlas (R91), atadas a esa
versión exacta (Q14). Si al implementar `./init.sh` muestra algo distinto de lo
que el spec previó (p. ej. un advisory nuevo), el `implementer` termina `blocked`
(R46) y el leader vuelve a incorporar la remediación (R37).

### 5.5 Salidas del `[FAIL]` (pedido de cambio; R96-R99)

**Regla.** Una vulnerabilidad alta o crítica sin excepción hace fallar `init` la
primera vez que aparece en el informe, tenga o no versión parcheada (R19, R20), y
en cada ejecución posterior (R96): `init` no guarda estado entre ejecuciones, así
que el `[FAIL]` no depende de cuántas veces se vio ni de cuándo. Solo hay dos
salidas:

| Salida | Qué cambia | Cuándo procede | Qué imprime `init` después | R |
|--------|------------|----------------|----------------------------|---|
| **1. Subir** | La versión instalada pasa a la versión de destino; el informe ya no trae la vulnerabilidad | Siempre que exista una versión sin ella (la primera sin vulnerabilidades altas ni críticas, Q2) | Ninguna línea de esa vulnerabilidad; `[OK]` de R23 si no queda otra | R42, R90 |
| **2. Anotar a la espera del parche** | Fila en `<d>docs/pending-vulnerabilities.md` que coincide en paquete, versión y advisory | Solo si no hay versión que la resuelva (R91), con la `decisión` del humano (R48, R95) y la línea de R20 a la vista (R50) | `[OK]` de R23 con `<k>` excepciones; en cada ejecución la vuelve a revisar: R24 al salir el parche, R70 si deja de coincidir, R32 al vencer | R21, R24, R32, R50, R70 |

Tras la salida 2, la vulnerabilidad sale del listado por la salida 1 cuando llega
el parche (R71-R76).

**Lo que no saca del `[FAIL]` (lo impide `init`):**

| Intento | Por qué sigue el `[FAIL]` | Comprobación |
|---------|---------------------------|--------------|
| Ejecutar `init` otra vez | No hay estado entre ejecuciones (R96) | V46 E2 |
| Subir a una versión que sigue afectada | El informe trae la vulnerabilidad en la versión nueva y la fila (si la hay) era de la anterior (Q14) | V46 E4d |
| Fila con otra versión u otro advisory | No coincide (glosario); además produce la línea de R70 | V46 E4a, E4b |
| Fila mal formada (severidad no válida, celda vacía, fecha mal escrita) o listado sin tabla | Listado no válido: ninguna excepción se aplica (R31) | V46 E4c, V16 |
| Excepción vencida | No es una salida nueva: la vulnerabilidad ya estaba anotada y sigue pendiente (R33, Q4); solo se avisa | V46 E6 |

**Lo que `init` no puede distinguir (lo prohíbe R97 y lo detecta el `reviewer`,
R98 y R99):**

| Intento | Por qué `init` no lo ve | Qué lo cierra |
|---------|-------------------------|---------------|
| Anotar una vulnerabilidad que ya tiene versión parcheada | La fila coincide y la línea es el `[WARN]` de R24 (Q17: solo avisa), igual que cuando el parche sale después de anotarla | R91 (el `spec_author` solo pide anotar sin versión parcheada), R50 (el `implementer` solo con la línea de R20), R97, R98 (el `reviewer` rechaza toda fila añadida que produce la línea de R24) |
| Dejar el `audit` de `<d>` en `tbd` | `init` solo avisa por un `tbd` (feature 10) | `harness.json` es de enforcement: lo promueve el humano; R97, R99 |
| Cambiar el script de `audit` para que omita la vulnerabilidad o rebaje su severidad | `init` solo lee el informe | R97, R99 (compara «Auditoría antes del cambio» con `./init.sh` de la rama, R44) |
| Quitar `<d>` de `dev_dirs` | `init` deja de mirar ese proyecto | `harness.json` lo promueve el humano; R97, R99 |
| Quitar o sustituir la dependencia | El informe ya no la trae | R97: solo con un `R<n>` que lo pida, que nace de una decisión del humano tras un `rechazo` (R49) |

Que la vulnerabilidad deje de ser alta o crítica (el advisory baja de severidad o
se retira) no es una salida del proyecto: deja de ser una vulnerabilidad que
cuente (R22); si tenía fila, aparece la línea de R70 y se quita.

## 6. `scripts/init.mjs` (draft)

### 6.1 Constantes y funciones

```js
import os from "node:os"; // nuevo import
const DEV_COMMAND_KINDS = [["test", "tests"], ["coverage", "cobertura"], ["audit", "auditoría"]];
const AUDIT_REPORT_ENV = "HARNESS_AUDIT_REPORT";
const EXCEPTIONS_DOC = "docs/pending-vulnerabilities.md"; // relativo a <d>
const EXCEPTION_COLUMNS = ["Paquete", "Versión", "CVE o advisory", "Severidad", "Motivo", "Aprobada por", "Fecha", "Revisión"];
const REPORT_SEVERITIES = ["critical", "high", "moderate", "medium", "low", "info"];
const COUNTED_SEVERITIES = ["critical", "high"];

/** ¿El valor de `coverage` es `test` (recortado, sin distinguir mayúsculas)? Pura. */
function isCoverageInTest(command) { … }

/** Ejecuta `command` (sh -c) en `dir`; `env` opcional se pasa tal cual. No lanza. */
function runDevCommand(dir, command, timeoutS, env = process.env) { … }

/** Excepciones y problemas del texto de un listado. Pura; no lanza.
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

/** Listado de <d>, comando audit y evaluación del informe (§4, §5). Emite sus líneas. */
function checkAudit(r, dir, command, timeoutS) { … }
```

Las funciones puras se exportan para poder comprobarlas en la verificación con
`node --input-type=module -e` (no son tests versionados).

### 6.2 Algoritmo de `checkDevCommands`

Igual que hoy (validación, tiempo máximo, no declarados, proyecto inexistente con
el texto de R11), recorriendo los tres tipos en orden. Para `test` y `coverage`,
`reportDevCommand` (con los mensajes de `coverage` de §6.4); para `audit`,
`checkAudit`.

Con `isCoverageInTest(entry.coverage)` (§3.1): el tipo `test` usa la etiqueta
`tests y cobertura` y los mensajes de R78/R79 (`reportDevCommand` recibe la
etiqueta y un indicador), su `tbd` imprime la línea de R80, y el tipo `coverage`
se salta sin ejecutar ni imprimir nada (R77). La validación de claves no cambia:
`test` es un valor de cadena no vacía como cualquier comando.

### 6.3 Algoritmo de `checkAudit`

1. Si existe `<d>docs/pending-vulnerabilities.md`, `parseExceptions`. Por cada
   error, `[FAIL]` de R30; si hay errores, `exceptions = []`. Si no hay errores,
   `[WARN]` de R32 por cada excepción vencida, en el orden del listado.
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
| `coverage` no declarado | `[FAIL]  harness.json: dev_commands no declara 'coverage' para '<d>' (declara un comando, "tbd" o "test")` | 1 |
| `coverage` `test`, tests en verde | `[OK]    <d>: tests en verde y cobertura al 100% (<comando>)` (en lugar de la de tests) | no cambia |
| `coverage` `test`, `test` falla | `[FAIL]  <d>: los tests fallaron o la cobertura no llega al 100% (<estado>): <comando>` + cola (en lugar de la de tests) | 1 |
| `coverage` `test`, `test` en `tbd` | `[WARN]  <d>: comando de tests y cobertura por definir (tbd): no se ejecuta` (única línea por los dos) | no cambia |
| `coverage` `test`, 127 / tiempo / `sh` | Las líneas genéricas con la etiqueta `tests y cobertura` | 1 |
| Proyecto inexistente | `[WARN]  <d>: el proyecto no existe todavía: no se ejecutan sus tests, su cobertura ni su auditoría` | no cambia |
| Auditoría no completada | `[FAIL]  <d>: la auditoría no se pudo completar (<estado>): <comando>` + cola | 1 |
| Informe no válido | `[FAIL]  <d>: informe de auditoría no válido (<motivo>): <comando>` + cola | 1 |
| Sin excepción, con parche | `[FAIL]  <d>: vulnerabilidad <severity> sin excepción: <package>@<version> <id> (versión parcheada: <fixed_version>)` | 1 |
| Sin excepción, sin parche | `[FAIL]  <d>: vulnerabilidad <severity> sin excepción: <package>@<version> <id> (sin versión parcheada)` | 1 |
| Con excepción y con parche | `[WARN]  <d>: ya salió una versión parcheada de una vulnerabilidad con excepción: <package>@<version> <id> (versión parcheada: <fixed_version>): subir la versión y quitar la excepción` | no cambia |
| Excepción sin vulnerabilidad alta o crítica que coincida | `[WARN]  <d>docs/pending-vulnerabilities.md: excepción sin vulnerabilidad en la auditoría: <Paquete>@<Versión> <CVE o advisory>: quitar la excepción` | no cambia |
| Auditoría sin altas ni críticas | `[OK]    <d>: auditoría sin vulnerabilidades altas ni críticas (<comando>)` | no cambia |
| Ídem, con `<k>` > 0 excepciones | `[OK]    <d>: auditoría sin vulnerabilidades altas ni críticas fuera de las excepciones (<k> con excepción) (<comando>)` | no cambia |
| Listado no válido | `[FAIL]  <d>docs/pending-vulnerabilities.md: <motivo>` (una por problema) | 1 |
| Excepción vencida | `[WARN]  <d>docs/pending-vulnerabilities.md: excepción vencida el <Revisión>: <Paquete>@<Versión> <CVE o advisory>` | no cambia |
| No se pudo crear el directorio temporal (§12) | `[FAIL]  <d>: no se pudo preparar el informe de auditoría: <mensaje>` | 1 |

`<package>`, `<version>`, `<id>`, `<severity>` y `<fixed_version>` son los valores
del informe tal cual; los de las celdas del listado, ya recortados.

### 6.5 Modos y comentarios

- `--summary` ejecuta lo mismo (todo pasa por el `Reporter`); `--tests` no cambia.
- Comentarios de cabecera y de la sección 5: tres tipos de comando, contrato de
  cobertura y sus dos formas (comando propio o `test`), `HARNESS_AUDIT_REPORT`, informe, listado y avisos (vencida, parche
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

## 8. Remediación de vulnerabilidades (R35-R41, R47-R49, R71-R73, R84-R95)

Nueva sección «Remediación de vulnerabilidades» de `docs/protocol.md` (fuente
única, con el ciclo de vida de §5.4) y apartado homónimo en
`.claude/agents/leader.md` que remite a ella y añade los pasos operativos. No hay
estados nuevos: la remediación usa el diagrama de estados normal, con T16 y T18
también provocadas por el leader al incorporarla (§8.7).

**Pedido de cambio del humano sobre Q8.** Una vulnerabilidad detectada con una
feature en curso se corrige **en la rama en curso**: la remediación se incorpora
al spec de esa feature y el `spec_author` verifica si se puede resolver o si tiene
que entrar en el listado de vulnerabilidades pendientes. Sin feature en curso, el leader da de
alta una feature de remediación propia (también cuando sale el parche de una
excepción ya registrada).

### 8.1 Detección (R36, R37, R71, R72)

- **En un `./init.sh` del leader** (arranque o cualquier otra ejecución fuera de un
  merge en curso): si **todas** las líneas `[FAIL]` son líneas de vulnerabilidad
  sin excepción, el leader inicia la remediación, que incluye también las líneas
  de excepción por retirar de ese mismo `./init.sh` (R73). Con cualquier otro
  `[FAIL]`, para y reporta como hoy (incluidas las vulnerabilidades y las líneas
  de excepción por retirar, que lista).
- **En el informe del implementer** (`**Resultado:** blocked` con líneas de
  vulnerabilidad sin excepción que no cubre ningún `R<n>` de remediación de su
  spec, R46): ídem. Ya no se distingue si la dependencia la añadió la propia
  feature (Q13 quedó sin objeto): en los dos casos la remediación va en la rama en
  curso.
- **Líneas de excepción por retirar con `init` en verde** (R24, R70; Q15, decidida):
  - En el `./init.sh` de arranque: el leader inicia la remediación sin esperar a
    que el humano la pida y sin consultarle antes (R71). El humano ya pidió que,
    al salir el parche, se suba y se quite la fila; su control está en la puerta
    de aprobación del spec (Q1).
  - En cualquier otro `./init.sh` del leader (p. ej. tras una promoción o al
    cerrar): se las comunica al humano y las anota en `### Notas` de la «Sesión
    actual», sin cortar el flujo en curso (R72). El siguiente `./init.sh` de
    arranque las vuelve a ver e inicia la remediación.
- Durante un merge en curso no se inicia: rige el flujo de `/sync-main`.
- El `[WARN]` de excepción vencida (R32) no inicia nada: el leader solo lo
  transmite al humano (Q4 y Q10, decididas).

### 8.2 ¿Dónde va la remediación? (R41, R86)

| Situación al iniciarla | Dónde | Rama |
|------------------------|-------|------|
| Hay feature en curso (glosario: la de la rama actual, en `pending`, `spec_ready`, `in_progress` o `blocked`) | Se **incorpora** a esa feature (§8.4) | La actual; no se crea ni se cambia de rama |
| No hay feature en curso (rama `main`, rama de una feature `done` o rama sin feature) | **Feature de remediación** propia (§8.3) | Propia, desde `origin/main` con `node scripts/branch_flow.mjs check` (Caso A) |

La remediación nunca abre una segunda feature en la rama de otra: esa es la
excepción escrita a «una feature a la vez» (§8.7).

### 8.3 Criterios de remediación y feature de remediación (R38, R73)

**Criterios de remediación** (los mismos en los dos casos), en este orden:

- Por cada línea de vulnerabilidad sin excepción (R19 o R20):
  `En <d>, resolver <id> (<severity>) de <package>@<version>: subir <package> a su versión de destino (la primera versión sin vulnerabilidades altas ni críticas o, si no existe, la menor en la que solo quedan vulnerabilidades sin versión parcheada) y registrar en <d>docs/pending-vulnerabilities.md, con la autorización del humano, las que queden sin versión parcheada (versión parcheada según la auditoría: <fixed_version, o «ninguna»>).`
- Por cada línea de parche disponible (R24):
  `En <d>, subir <package> desde <version> a su versión de destino, porque ya salió la versión parcheada de <id> (<fixed_version>), y quitar de <d>docs/pending-vulnerabilities.md la fila de la excepción que coincide con <package>@<version> <id>.`
- Por cada línea de excepción sin vulnerabilidad (R70):
  `Quitar de <d>docs/pending-vulnerabilities.md la fila de la excepción <Paquete>@<Versión> <CVE o advisory>, que ya no coincide con ninguna vulnerabilidad alta o crítica de la auditoría.`
- Siempre: `./init.sh no imprime líneas «vulnerabilidad … sin excepción», «ya salió una versión parcheada …» ni «excepción sin vulnerabilidad en la auditoría …» para los paquetes de esta remediación.`

Ya no hay criterio «registrar la excepción aprobada»: la necesidad de registrarla
la determina el `spec_author` (§8.5) y la autorización llega en la puerta (§8.6).

**Feature de remediación** (sin feature en curso). El leader escribe
`specs/<name>/feature.json` y `history.md` (sus rutas):

- `name`: `<yyyyMMddHHmm>-remediar-vulnerabilidades` (fecha y hora local del alta);
  rama `<yyyyMMddHHmm>_remediar-vulnerabilidades`.
- `order`: el menor `order` de `specs/*/feature.json` menos 1 (pasa la primera).
- `title`: `Remediar vulnerabilidades de dependencias`.
- `description`: las líneas de vulnerabilidad y de excepción por retirar de `init`
  copiadas literalmente.
- `acceptance`: los criterios de remediación.

Después sigue el Caso A: `git fetch origin`, `node scripts/branch_flow.mjs check
<name>` y el comando que imprime (`create`, desde `origin/main`), commit de
`specs/<name>/` (`Agente: leader`) y `spec_author`.

### 8.4 Incorporación a la feature en curso (R41, R84, R85)

En este orden (es el de «Cambios al spec con la feature en `in_progress`» del
leader, con la remediación en lugar del pedido del humano):

1. Si un subagente sigue en curso, espera a que termine y hace su commit.
2. Añade los criterios de remediación (§8.3) **al final** del `acceptance` de la
   feature en curso, sin tocar los anteriores, y copia las líneas de `init` en
   `### Notas` de su «Sesión actual»:
   `- <AAAA-MM-DD> — leader: remediación incorporada — <líneas de init>`.
3. Según el `status`:
   - `in_progress` (cualquier subestado, también `promoviendo`) → `spec_ready`
     (T18);
   - `blocked` → `spec_ready` (T16);
   - `pending` o `spec_ready` → sin cambio.
4. Commitea `feature.json` y `history.md` con `Agente: leader`, **sin** trailer de
   reinicio.
5. Lanza al `spec_author` sobre esa feature (en `pending`, su primera redacción ya
   incluye los criterios).
6. La nueva aprobación sigue el Caso B: commit con el trailer de reinicio y serie
   nueva de vueltas. Las vueltas de la serie anterior no cuentan.

No se crea rama ni se hace `/sync-main`: los cambios de la remediación viajan en
el PR de la feature en curso. El commit de pre-commit (`harness_gate.mjs
--staged`) sigue exigiendo exactamente una feature `in_progress` o `done`, y la
hay: la feature en curso.

Si la feature en curso es del harness (como esta), la remediación no cambia su
ámbito para el resto de `R<n>`: los `R<n>` de remediación son del sistema y se
verifican con `./init.sh` (R94).

### 8.5 Verificación del `spec_author` (R90-R94; `.claude/agents/spec_author.md`, draft)

Nuevo apartado «Remediación de vulnerabilidades» en `spec_author.md` y ampliación
de «Relanzamiento por pedido de cambio»:

- **Sobre qué feature trabaja (R93):** la que le indica el leader (en `pending` o
  `spec_ready`), aunque no sea la `pending` de menor `order`. Conserva sus `R<n>`
  y sus tasks `[x]` con su número; añade los nuevos con números nuevos.
- **Versión de destino (R90):** por cada criterio de una línea de vulnerabilidad o
  de parche disponible, consulta con `Bash`, en modo de solo lectura, los datos
  del gestor de paquetes de `<d>` (versiones publicadas del paquete y advisories
  que afectan a cada una; sin instalar, sin tocar manifiestos ni lockfiles) y
  determina la versión de destino (glosario). Redacta un `R<n>` por paquete, p. ej.
  `<d> DEBE tener <package> en la versión <V>` (o la dependencia directa que lo
  trae, Q12), y en `design.md` una tabla de evidencia:

  ```markdown
  ## Remediación: versión de destino
  | <d> | Paquete | Versión instalada | Versiones consideradas | Por qué se descarta cada una | Versión de destino | Queda sin parche |
  ```

- **Sin versión que la resuelva (R91):** si en la versión de destino queda una
  vulnerabilidad alta o crítica sin versión parcheada, redacta el `R<n>`
  `<d>docs/pending-vulnerabilities.md DEBE contener la fila de <package>@<V> <id> con los datos de la intervención «decisión» del humano registrada en history.md`
  y añade a su informe la pregunta: «No hay versión que resuelva `<id>` de
  `<package>@<V>` en `<d>`. ¿Autorizas registrarla en el listado hasta que salga
  el parche? Si sí: motivo, quién la aprueba y fecha de revisión». Termina en
  `spec_ready`: la consulta del criterio C2 ocurre en la puerta (§8.6).
- **Sin datos (R92):** si no puede consultar al gestor (herramienta no disponible,
  sin red), termina `blocked` con el criterio y el motivo.
- **Retirada (R73):** por cada criterio de quitar una excepción, un `R<n>` que pide
  borrar esa fila (y, con parche disponible, el de la versión de destino).
- **Ámbito (R94):** los `R<n>` de remediación son del sistema aunque la feature sea
  del harness. Se verifican con las líneas de `./init.sh` (auditoría y, como
  regresión, tests y cobertura); no exigen tests nuevos salvo los de cobertura si
  la subida la baja.

### 8.6 Consulta al humano en la puerta (R47-R49, R95)

El leader transmite las preguntas abiertas del informe como siempre (Caso A,
paso 5). Para cada pregunta de autorización de R91, le indica al humano que no
hay versión que resuelva esa vulnerabilidad, le pregunta si autoriza registrarla
en `<d>docs/pending-vulnerabilities.md` hasta que salga el parche y le explica el
ciclo (§5.4): `init` la revisa en cada ejecución y, cuando salga la versión
parcheada, una remediación sube a esa versión y quita la fila. Si la autoriza, le
pide el motivo, quién la aprueba (nombre que dé el humano, Q11) y la fecha de
revisión (`AAAA-MM-DD`). Una sola pregunta puede cubrir varias vulnerabilidades.

- **Autoriza:** intervención `decisión` con los ocho datos (paquete, versión,
  advisory, severidad, motivo, aprobada por, fecha de hoy y revisión) en la
  «Sesión actual» de la feature (R48). Con la aprobación del spec, Caso B. Si
  aprueba el spec sin dar los datos, el leader se los pide antes del Caso B: sin
  la `decisión` registrada no pasa a `in_progress` (R95).
- **No autoriza:** intervención `rechazo`; el leader le indica que `init` sigue
  fallando por esa vulnerabilidad (R96: sin fila no hay salida 2, §5.5), la
  feature no pasa a `in_progress` y el leader pregunta cómo seguir. Lo que decida
  el humano que cambie el spec es un pedido de cambio (`spec_author`), y solo un
  `R<n>` nacido de esa decisión permite, por ejemplo, quitar o sustituir la
  dependencia (R97).

Las líneas de excepción por retirar no llevan consulta previa: la remediación se
inicia directamente (R71) y el humano decide en la puerta del spec.

### 8.7 Encaje con el protocolo (R40, R87-R89)

- **Flujo (R39, R40):** sin preguntar «¿harness o sistema?» (es sistema, Q9):
  `spec_author` → puerta de aprobación humana → `implementer` (sube, ejecuta
  `./init.sh`, registra) → `reviewer` → `done` (Q1). Las vueltas, el draft y las
  acciones humanas siguen igual.
- **Estados (R89):** sin estados nuevos. En `docs/protocol.md`, las etiquetas de
  T16 (`blocked` → `spec_ready`) y T18 (`in_progress` → `spec_ready`) pasan a
  «humano pide cambios al spec o remediación incorporada · leader · commit», y la
  tabla de transiciones lo dice igual. Desde `pending` o `spec_ready` no hay
  transición (T4 la sigue provocando el humano; la remediación relanza al
  `spec_author` sin cambiar el estado).
- **Vueltas:** el commit de R84 no lleva trailer; la aprobación posterior sí (T5),
  así que la remediación abre una serie nueva, igual que un pedido de cambio.
- **Commits (R89):** fila nueva en «Cuándo» de «Commits»: «Remediación incorporada
  a la feature en curso (R84) · criterios + notas + `status` `spec_ready` si
  estaba en `in_progress` o `blocked`, sin trailer · `leader`».
- **«Una feature a la vez» (R87):** la fila de «Reglas fijas del harness» de
  `docs/specs.md` pasa a: «Como mucho **una** feature `in_progress` por
  rama/sesión, y cada rama trabaja una sola feature. Excepción: una remediación de
  vulnerabilidades iniciada con una feature en curso se incorpora al spec de esa
  feature, en su rama (`docs/protocol.md`, «Remediación de vulnerabilidades»)».
  La regla de una sola `in_progress` no cambia: la remediación nunca crea una
  segunda feature en la rama.
- **`acceptance` (R88):** la fila del campo en `docs/specs.md` añade «y, si se
  incorporó una remediación, los criterios de remediación que añade el leader
  (`docs/protocol.md`)».
- **Intervenciones:** la incorporación no es una intervención del humano (la
  decidió en Q8); se anota como nota del leader (§8.4, paso 2). Las respuestas a
  las preguntas de autorización sí lo son (§8.6).

## 9. Implementer (`.claude/agents/implementer.md`, draft; R42-R53, R74, R75, R82, R97)

Nuevo apartado «Dependencias, vulnerabilidades y cobertura»:

- **Dos salidas (R97):** una línea de vulnerabilidad sin excepción solo deja de
  aparecer en `./init.sh` subiendo el paquete a la versión de destino de un
  `R<n>` (salida 1) o añadiendo la fila que pide un `R<n>` con las condiciones de
  R50 (salida 2), §5.5. Prohibido cualquier otro camino: cambiar el `audit` de
  `<d>` en el draft de `harness.json`, cambiar el script de `audit` para que omita
  una vulnerabilidad o rebaje su severidad, quitar `<d>` de `dev_dirs`, quitar o
  sustituir la dependencia sin un `R<n>` que lo pida, o anotar una vulnerabilidad
  que tiene versión parcheada.
- **`R<n>` de remediación (R42-R44):** por cada `R<n>` que fija una versión de
  destino, subir el paquete a esa versión (directa, o la dependencia directa que
  lo trae, o forzado del gestor, Q12). No elige otra versión: la eligió el
  `spec_author` con su evidencia en `design.md` y la aprobó el humano. Ejecutar
  `./init.sh` antes y después del cambio (también al cambiar el listado, el
  comando `audit` de `<d>` o el script que declara) y registrar la sección
  «Remediación» de `process_implementer.md`:

  ```markdown
  ## Remediación
  | <d> | Paquete | Vulnerabilidad | Versión anterior | Versión de destino | R<n> | Mecanismo | Excepción quitada o añadida |
  ### Auditoría antes del cambio
  <líneas de ./init.sh de la auditoría de cada <d> afectada>
  ### Auditoría tras el cambio
  <líneas de ./init.sh de la auditoría de cada <d> afectada>
  ```

  En las filas de una línea de excepción sin vulnerabilidad, `Versión anterior` y
  `Versión de destino` son `—` y `Mecanismo` es `fila borrada`. `Excepción quitada
  o añadida`: `<Paquete>@<Versión> <CVE o advisory>` con «quitada» o «añadida», o
  `—`.

  Si una vulnerabilidad o una línea de excepción por retirar del spec no aparece
  en `./init.sh` antes del cambio, no inventa nada: termina `blocked` y lo anota.
- **Excepciones: alta (R50):** solo filas que pide un `R<n>` de remediación (R91),
  cuya `decisión` está registrada en `history.md` y cuya vulnerabilidad imprime
  `./init.sh`, con el paquete ya en su versión de destino, con la línea sin
  versión parcheada (R20); con sus datos y `Fecha` = fecha de esa intervención.
- **Excepciones: retirada (R74, R75):** por cada `R<n>` de quitar una excepción,
  sube el paquete a su versión de destino si viene de una línea de parche
  disponible, borra la fila (solo esa) y comprueba en `./init.sh` que no quedan,
  para ese paquete, líneas de vulnerabilidad sin excepción ni de excepción por
  retirar. Fuera de esos `R<n>` no borra filas ni actúa sobre las líneas de
  excepción por retirar (no bloquean: son `[WARN]`).
- **Líneas que el spec no cubre (R46):** cualquier línea de vulnerabilidad sin
  excepción que no cubre un `R<n>` de remediación (también si la dependencia la
  añadió la propia feature, o si la versión de destino resulta vulnerable por un
  advisory nuevo) → no la corrige, termina `blocked` y copia las líneas en su
  informe. El leader incorpora la remediación (§8.4).
- **Cobertura (R51-R53):** con el `[FAIL]` de R8, o el de R79 por la cobertura,
  añadir tests hasta cumplir el contrato de cobertura; prohibido excluir código de
  la medición (comentarios de exclusión, patrones de exclusión de la
  configuración), medir menos o cambiar `coverage` en `harness.json`, incluido
  declararlo `test` sin que el comando de tests exija el 100% (Q7, R52). Sección
  del informe:

  ```markdown
  ## Tests de cobertura
  | Test | Archivo | Comportamiento observable que comprueba | R<n> |
  ```

- **Forma de la cobertura (R82):** cuando una feature del sistema declara por
  primera vez (o cambia) el `coverage` de `<d>` en el draft de `harness.json`:
  `test` solo si el comando de tests falla con alguna métrica por debajo del 100%
  (umbral del 100% en todas las métricas de la configuración de la herramienta);
  si no, un comando `coverage` propio. Sección del informe:

  ```markdown
  ## Forma de la cobertura
  | <d> | Valor de coverage | Comando que mide | Configuración del umbral (archivo y líneas) |
  ```

## 10. Reviewer (`.claude/agents/reviewer.md`, draft; R45, R54, R55, R76, R83, R98, R99)

En el protocolo normal, pasos nuevos tras «Tasks completas»:

- **Salidas del `[FAIL]` (R98, R99; §5.5), en toda revisión:**
  - Por cada línea de vulnerabilidad sin excepción de «Auditoría antes del
    cambio» y de los criterios de remediación: `./init.sh` de la rama ya no la
    imprime, y es por la salida 1 (versión instalada = versión de destino de su
    `R<n>`) o por la salida 2 (fila de un `R<n>` de R91 con la `decisión` en
    `history.md`).
  - Por cada fila que añade `git diff origin/main...HEAD -- <d>docs/pending-vulnerabilities.md`:
    la pide un `R<n>` de R91, su `decisión` está registrada y `./init.sh` no
    imprime para ella la línea de parche disponible (una fila de una
    vulnerabilidad que ya tiene parche no es una salida).
  - `CHANGES_REQUESTED` si el diff (incluido el draft) pone en `tbd` el `audit` de
    una entrada de `dev_commands`, quita una entrada de `dev_dirs` o cambia o
    borra filas del listado fuera de los `R<n>` de R76, sin un `R<n>` que lo pida
    o cuando la «Auditoría antes del cambio» tenía líneas de vulnerabilidad sin
    excepción de esa `<d>`; y si cambia el `audit` de `<d>` o su script y
    `./init.sh` deja de imprimir una línea de «Auditoría antes del cambio» que no
    resuelve ninguna de las dos salidas.
  - Columnas añadidas a la tabla «Remediación»: `¿Salida 1 o 2?` y
    `¿Fila añadida sin línea de parche disponible?`.

- **Remediación (R45):** si el spec tiene `R<n>` de remediación, por cada fila de
  «Remediación»: comprobar que la versión instalada (manifiesto o lockfile de
  `<d>`) es la versión de destino de su `R<n>`, que `design.md` tiene la evidencia
  («Remediación: versión de destino») y que su `./init.sh` no imprime líneas de
  vulnerabilidad sin excepción para ese paquete. Tabla en `process_reviewer.md`:
  `## Remediación` · `| <d> | Paquete | R<n> | Versión de destino | ¿Instalada? | ¿Evidencia en design? | ¿init sin la línea? |`.
  Con `R<n>` de quitar una excepción (R76), además: que
  `git diff origin/main...HEAD -- <d>docs/pending-vulnerabilities.md` solo borra
  las filas de esos `R<n>` (ninguna otra fila borrada ni cambiada), y que su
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
- **Forma de la cobertura (R83):** si el diff declara o cambia el `coverage` de
  `<d>` o la configuración de cobertura de `<d>`, comprobar (leyendo la
  configuración y, si hace falta, ejecutando el comando con una copia en el
  scratchpad que baje una métrica) que el comando que mide la cobertura falla por
  debajo del 100% en cada métrica. Tabla
  `## Forma de la cobertura` · `| <d> | Valor | ¿Falla bajo el 100%? | Evidencia |`.
  `CHANGES_REQUESTED` si no.

Las tres tablas se añaden al formato del veredicto como secciones opcionales.

## 11. Documentos

| Archivo | Cambio | R |
|---------|--------|---|
| `docs/verification.md` | Subsección renombrada «Tests, cobertura y auditoría desde `init`»: `coverage` y sus dos formas (§3.1: comando propio o `test`, cuándo usar cada una, líneas de R77-R81), orden, contrato de cobertura, contrato de auditoría con `HARNESS_AUDIT_REPORT`, forma del informe (§4.2, con ejemplo), motivos (§4.3), evaluación (§4.4, con R70), listado de vulnerabilidades pendientes (§5: ruta, columnas, fechas, severidades, coincidencia, vencimiento, fail-closed, ciclo de vida de §5.4 y las dos salidas del `[FAIL]` de §5.5, con lo que no saca de él), tabla de casos ampliada con §6.4; ejemplo de `dev_commands` con un script adaptador; anti-patrones: test que solo suma cobertura, excluir código de la medición, declarar `coverage: "test"` sin umbral; punto 1 de «Verificación del harness» con la cobertura | R34, R56, R57 |
| `docs/protocol.md` | Sección «Remediación de vulnerabilidades» (§8, con el ciclo de vida de §5.4, las dos salidas del `[FAIL]` de §5.5, la incorporación a la feature en curso y la verificación del `spec_author`); etiquetas de T16 y T18 en el diagrama y la tabla de transiciones (§8.7); fila nueva en «Cuándo» de «Commits»; filas en «Puntos de control»: «`init` con solo líneas de vulnerabilidad sin excepción → remediación», «`./init.sh` de arranque con líneas de excepción por retirar → remediación» y «spec con `R<n>` de registrar una excepción → `decisión` antes de `in_progress`» | R35, R89 |
| `docs/specs.md` | Fila «Una feature a la vez» con la excepción de la remediación incorporada; fila `acceptance` con los criterios de remediación (§8.7) | R87, R88 |
| `<d>docs/infrastructure.md` (×2) | «Auditoría de dependencias»: nuevo contrato, el comando del gestor no basta, script adaptador en `<d>`, remisión al listado; se quita «El harness no lee la salida del comando»; las advertencias de `yarn audit` y `dotnet list package --vulnerable` se reformulan (ya no importa su código de salida, sino que el adaptador traduzca su salida) | R58 |
| `<d>docs/conventions.md` (×2) | `## Tests`: cobertura del 100%, forma declarada en `dev_commands` > `<d>` > `coverage` (comando propio o `test` si el comando de tests ya falla bajo el 100%; hoy `tbd`), sin exclusiones | R59 |
| `<d>docs/pending-vulnerabilities.md` (×2, nuevos) | Plantilla de §5.1 | R27 |
| `docs/structure.md` | Árbol: `pending-vulnerabilities.md  # Vulnerabilidades pendientes de parche (no obligatorio)`; párrafo bajo la tabla | R61 |
| `docs/architecture.md` | Fila «Verificación»: «… corre los tests, la cobertura y la auditoría de cada entrada de `dev_dirs`» | R60 |
| `README.md` | Comentario de `./init.sh`: «corre los tests, la cobertura y la auditoría de cada proyecto»; árbol: `pending-vulnerabilities` | R60, R61 |
| `AGENTS.md` | Fila `<entrada de dev_dirs>docs/`: añade `pending-vulnerabilities.md` (vulnerabilidades pendientes de parche) | R61 |
| `docs/index.md` | Filas nuevas en «Flujo y configuración»: `coverage` (con el valor `test`), `HARNESS_AUDIT_REPORT`, `informe de auditoría`, `pending-vulnerabilities.md`, `remediación`, `versión de destino`; filas `dev_commands` y `TBD` con la cobertura; enlaces relativos a `docs/` | R62 |

## 12. Firmas, excepciones y errores

- Ninguna excepción nueva: las funciones puras devuelven errores como cadenas;
  `checkAudit` captura los errores de E/S (lectura del listado o del informe,
  `mkdtempSync`, `rmSync`) y los convierte en el motivo correspondiente
  (`no se escribió el archivo …` si no existe; un error de `mkdtempSync` se informa
  como `[FAIL]  <d>: no se pudo preparar el informe de auditoría: <mensaje>`, código 1).
- El borrado del directorio temporal no cambia el resultado si falla (`force: true`).

## 13. Archivos

**Draft** (`specs/<name>/draft/`, promoción del humano): `scripts/init.mjs`,
`harness.json`, `.github/workflows/harness.yml`, `.claude/agents/leader.md`,
`.claude/agents/spec_author.md`, `.claude/agents/implementer.md`,
`.claude/agents/reviewer.md` (siete destinos).

**En su sitio** (implementer): `docs/verification.md`, `docs/protocol.md`,
`docs/specs.md`, `docs/structure.md`, `docs/architecture.md`, `docs/index.md`, `AGENTS.md`,
`README.md`, `frontend/docs/{infrastructure,conventions}.md`,
`backend/docs/{infrastructure,conventions}.md`.

**Nuevos** (implementer): `frontend/docs/pending-vulnerabilities.md`,
`backend/docs/pending-vulnerabilities.md`.

**Sin cambios:** `.claude/hooks/*`, `scripts/harness_common.mjs`,
`scripts/harness_gate.mjs`, `.claude/settings.json`, `ENFORCEMENT_PATHS`,
`protected_paths`, `agent_write_paths`, `dev_dirs` (R68).

**Plan de commits del leader:** el del implementer (draft y docs); el de la
promoción (`Agente: humano`); el del reviewer; el de cierre con `Closes #13`.

## 14. Fuera de alcance

- Comandos reales de `frontend/` y `backend/` (`tbd` hasta el kick off) y el
  script adaptador de cada gestor: se escriben en la primera feature de
  desarrollo de cada proyecto.
- Remediar automáticamente al detectar el `[WARN]` de excepción vencida (Q4 y
  Q10, decididas: solo se avisa). La versión parcheada de una excepción sí
  dispara la remediación (pedido de cambio del humano sobre Q3, §5.4).
- Iniciar la remediación por líneas de excepción por retirar en un `./init.sh` del
  leader que no es el de arranque (R72, Q15).
- Que `init` lea la configuración de la herramienta de tests para comprobar el
  umbral de `coverage: "test"` (acoplaría el harness a un stack, R26): lo
  comprueban el `implementer` y el `reviewer` (R82, R83).
- Exigir `<d>docs/pending-vulnerabilities.md` como documento obligatorio.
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
4. **Cobertura solo dentro del comando `test`, sin declararlo** (umbral de la
   herramienta de tests y sin clave `coverage`). Un `test` sin control de
   cobertura pasaría por uno que sí lo tiene: nada diría cuál de los dos es.
   Descartada (aclaración del humano sobre Q5); se adopta el valor `test`
   declarado (§3.1).
5. **Solo un comando `coverage` aparte** (la propuesta original de Q5). Con
   herramientas que ya miden la cobertura, obligaría a ejecutar los tests dos
   veces. Descartada por la aclaración del humano: queda como una de las dos
   formas.
6. **Leer un resumen de cobertura normalizado** (como el informe de auditoría).
   Todas las herramientas comunes ya traen un modo «falla bajo el umbral»: el
   código de salida basta. Descartada.
7. **Lógica en un script nuevo** (`scripts/audit_check.mjs`). Exigiría añadirlo a
   `ENFORCEMENT_PATHS` (en `harness_common.mjs`, que carga el guard) y la prueba de
   guards con agentes reales. Descartada: va en `init.mjs`.
8. **Remediación sin spec ni puerta** (el leader lanza al implementer
   directamente). El leader no puede escribir `requirements.md` (sus
   `agent_write_paths`), `init` exige los tres archivos en `in_progress` y la regla
   dura de `CLAUDE.md` prohíbe saltar la puerta. Descartada (Q1, decidida).
9. **Remediación en una rama propia desde `origin/main` con la feature en curso en
   espera** (la propuesta original de Q8). Descartada por el pedido de cambio del
   humano: con una feature en curso, se corrige en su rama.
10. **Segunda feature de remediación dentro de la rama en curso.** Dejaría dos
    features en la rama: si las dos llegan a `in_progress` rompe «una feature a la
    vez», y el pre-commit exige exactamente una feature `in_progress` o `done` en
    cada commit con rutas protegidas. El humano pidió «incluirse dentro» del spec.
    Descartada: se incorpora al spec de la feature en curso (§8.4).
11. **Consultar al humano por la excepción antes de lanzar al `spec_author`**
    (como decía antes R47). Descartada por el pedido de cambio sobre Q8: el
    `spec_author` verifica primero si hay versión que la resuelva y la consulta
    va en la puerta (§8.6), con el dato ya comprobado.
12. **Que el `implementer` elija la versión de destino** (como antes R42). La
    decisión quedaría fuera del spec que aprueba el humano y la necesidad de una
    excepción aparecería tarde (en `blocked`). Descartada: la fija el
    `spec_author` con evidencia (R90).
13. **Línea de parche disponible como `[FAIL]`** (que `init` y la CI fallen cuando
    sale el parche de una excepción). Garantizaría la retirada por la capa 3, pero
    deja en rojo todas las ramas hasta que la remediación llegue a `main`, por una
    vulnerabilidad que el humano ya aceptó, y contradice el criterio C4 («avisa»).
    Descartada (Q17, decidida: propuesta aceptada): `[WARN]` y disparo por el
    leader (R71). Tampoco hace falta para cerrar la salida indebida de anotar una
    vulnerabilidad que ya tiene parche: la cierran R91, R50, R97 y R98 (§5.5).
14. **Consultar al humano antes de iniciar la remediación por una línea de
    excepción por retirar.** El humano ya pidió que, cuando salga el parche, se
    suba y se quite la fila; la puerta de aprobación del spec (Q1) le deja
    revisarlo. Descartada.
15. **Iniciar la remediación por líneas de excepción por retirar en cualquier
    `./init.sh` del leader** (como R36). Con Q8, eso devolvería a `spec_ready` la
    feature en curso en mitad de un flujo (p. ej. tras una promoción, antes del
    reviewer) por algo que no bloquea. Descartada (Q15, decidida: propuesta
    aceptada): solo en el de arranque (R71); en los demás, aviso (R72).
16. **Quitar la fila sin subir la versión, o subir solo hasta la versión
    parcheada del aviso.** Sin subir, la vulnerabilidad volvería a contar; la
    versión parcheada del aviso puede tener otra vulnerabilidad alta. Descartada:
    versión de destino (Q2).
17. **Mantener el nombre `ignored-vulnerabilities.md` del criterio C3.** El humano
    lo cambió a `pending-vulnerabilities.md`: las filas no son vulnerabilidades
    ignoradas, sino pendientes de parche que `init` sigue revisando. Descartada.
18. **Que `init` compare el listado con el de `origin/main` para rechazar filas
    nuevas de vulnerabilidades con parche** (cerrar por la capa 3 la salida
    indebida de §5.5). La CI hace un checkout sin historia y `init` corre también
    en `main` y en el hook `Stop`, donde no hay rama base; además ataría `init` a
    git. Descartada: lo comprueba el `reviewer` con el diff (R98).
19. **Que `init` guarde estado entre ejecuciones** (p. ej. fallar solo la primera
    vez que ve una vulnerabilidad). El humano pide que falle desde que se descubre
    hasta una de las dos salidas; fallar solo una vez abriría una tercera salida
    (volver a ejecutar). Descartada: sin estado (R96).

## 16. Riesgos y limitaciones

- **Ruptura del contrato de auditoría** para quien adopte el harness con un
  `audit` real: debe pasar a un script adaptador. Se documenta en
  `docs/verification.md` y en `<d>docs/infrastructure.md`.
- **Vulnerabilidad nueva en `main`:** todas las ramas tienen `init` en rojo. Con
  Q8, cada rama con una feature en curso incorpora su propia remediación: varias
  ramas pueden subir el mismo paquete y chocar en el manifiesto o el lockfile al
  hacer `/sync-main` (los resuelve el flujo del `merger`). La primera que llegue a
  `main` deja la subida a las demás vía `/sync-main`.
- **La remediación retrasa la feature en curso:** vuelve a `spec_ready` y espera la
  aprobación del humano; su serie de vueltas se reinicia.
- **El PR de la feature en curso mezcla dos trabajos** (su issue y la
  remediación). Lo aceptó el humano (Q8); el spec y el informe del implementer los
  separan (`R<n>` y sección «Remediación»).
- **El `spec_author` depende de los datos del gestor de paquetes** (red y
  herramienta): sin ellos termina `blocked` (R92). La versión de destino puede
  cambiar entre el spec y la implementación (advisory nuevo): el `implementer`
  termina `blocked` y se vuelve a incorporar (R46, R37).
- **`coverage: "test"` es una declaración:** `init` no comprueba el umbral de la
  herramienta; lo comprueban el `implementer` (R82) y el `reviewer` (R83), y el
  humano lo ve al promover `harness.json`.
- **Fecha local:** la CI usa UTC; una excepción puede vencer unas horas antes o
  después según la máquina.
- **El reviewer juzga los tests de cobertura por lectura:** es una revisión, no una
  prueba mecánica (no hay mutation testing).
- **Las instrucciones del leader no se imponen con un hook:** la detección, la
  incorporación y la consulta son capa 1; la capa 3 (CI roja) es la que garantiza
  que no se cierre nada con vulnerabilidades sin excepción.
- **La retirada de excepciones depende del leader:** las líneas de excepción por
  retirar son `[WARN]` (Q17) y la CI no falla por ellas; si nadie inicia una
  sesión con el leader, la fila sigue en el listado. La CI las muestra en cada
  ejecución.
- **Excepción sin vulnerabilidad por un advisory retirado o por un cambio de
  severidad:** produce la línea de R70 y la fila se quita; si el advisory vuelve,
  `init` falla y se pide de nuevo la autorización.
- **`HARNESS_AUDIT_REPORT` en Windows:** ruta con `/`; Node y `sh` (Git Bash) la
  aceptan.
- **Salidas del `[FAIL]` que `init` no distingue** (§5.5): anotar una
  vulnerabilidad que ya tiene parche, dejar el `audit` en `tbd`, cambiar el
  script de auditoría o quitar el proyecto de `dev_dirs`. `init` no puede
  separarlas de los casos legítimos (una fila cuyo parche salió después de
  anotarla, Q17; un proyecto aún sin comandos). Las cierran las reglas del
  `implementer` (R97), la revisión con el diff (R98, R99) y, para `harness.json`,
  la promoción del humano; no la CI.

## 17. Verificación reproducible

**Preparación.** Antes de la promoción (implementer): `<raíz-tmp>` =
`node scripts/draft_flow.mjs stage <name> <dir>` en el scratchpad. Después
(reviewer): copia del árbol de trabajo sin `.git` (como en la feature 10). `<cfg>`:
script del scratchpad que reescribe claves de `<raíz-tmp>/harness.json`; antes de
cada V se restaura. `F` = `dev_commands["frontend/"]`, `B` = `dev_commands["backend/"]`;
lo no indicado queda `tbd`. `<rep:X>` = `cat '<scratch>/X.json' > "$HARNESS_AUDIT_REPORT"`.
`<reg:Y>` = copiar `<scratch>/Y.md` a `<raíz-tmp>/frontend/docs/pending-vulnerabilities.md`.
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
| V0 | Sin cambios | Código 0; exactamente 6 `[WARN]  <d>: comando de <etiqueta> por definir (tbd): no se ejecuta` (2 proyectos × `tests`, `cobertura`, `auditoría`); ninguna línea menciona `pending-vulnerabilities.md` | R10, R12, R29 |
| V1 | `F.coverage = "exit 0"` | `[OK]    frontend/: cobertura al 100% (exit 0)`; código 0 | R5, R7 |
| V2 | `F.coverage = "test -f docs/conventions.md && test ! -e frontend && test \"$#\" -eq 0 && ! read x"` | `[OK]` de cobertura (cwd en `frontend/`, sin argumentos, stdin cerrado) | R5 |
| V3 | `F.test = "exit 1"`, `F.coverage = "echo cov-h13; exit 2"`, `F.audit = "<rep:vacio>"` | En este orden: `[FAIL]` de tests, `[FAIL]  frontend/: la cobertura no llega al 100% o no se pudo medir (código 2): echo cov-h13; exit 2` + `        \| cov-h13`, `[OK]    frontend/: auditoría sin vulnerabilidades altas ni críticas (…)`; código 1 | R6, R8, R9, R23 |
| V4 | (a) `F.coverage = "TBD"`; (b) `F.coverage = "herramienta-inexistente-h13"`; (c) `dev_command_timeout_seconds = 2`, `F.coverage = "while :; do :; done"` | (a) `[WARN]  frontend/: comando de cobertura por definir (tbd): no se ejecuta`, código 0; (b) `[FAIL]  frontend/: herramienta no disponible para cobertura (código 127): …`; (c) `[FAIL]  frontend/: tiempo máximo agotado para cobertura (2 s): …`; (b) y (c) código 1 | R5, R10 |
| V5 | `F` sin la clave `coverage` | `[FAIL]  harness.json: dev_commands no declara 'coverage' para 'frontend/' (declara un comando, "tbd" o "test")`; código 1 | R4 |
| V6 | `F.lint = "true"`, `B.test = "touch <marca>"` | `[FAIL]  harness.json: dev_commands inválido: 'frontend/' tiene la clave no permitida 'lint'`; `<marca>` no existe; código 1 | R3 |
| V7 | `dev_dirs` + `"web/"`, `protected_paths` + `"web/"`, `dev_commands["web/"]` con los tres en `touch <marca>` | Una sola línea `[WARN]  web/: el proyecto no existe todavía: no se ejecutan sus tests, su cobertura ni su auditoría`; `<marca>` no existe | R11 |
| V8 | (a) `F.coverage = "exit 0"`, `F.audit = "<rep:vacio>"`; `--summary`. (b) `F.coverage = "exit 1"`; `--summary` | (a) stdout exactamente `[harness] init OK`, código 0; (b) contiene `[FAIL]  frontend/: la cobertura no llega al 100% …`, código 1 | R13 |
| V9 | Inspección de `.github/workflows/harness.yml` | Pasos: checkout, `setup-node`, `node scripts/init.mjs` sin argumentos con el nombre y el comentario de §7, `harness_gate.mjs`; ningún otro | R14 |
| V10 | `F.audit = "printf '%s' \"$HARNESS_AUDIT_REPORT\" > '<scratch>/ruta.txt'; test ! -e \"$HARNESS_AUDIT_REPORT\" && <rep:vacio>"` | `[OK]` de auditoría; `ruta.txt` es absoluta, usa `/`, termina en `/report.json` y no está bajo `<raíz-tmp>`; tras `init`, su directorio no existe | R15, R16 |
| V11 | `F.audit = "echo audit-h13; exit 3"` | `[FAIL]  frontend/: la auditoría no se pudo completar (código 3): echo audit-h13; exit 3` + `        \| audit-h13`; ninguna línea `vulnerabilidad`; código 1 | R9, R17 |
| V12 | `F.audit` por turnos: `true`; `printf 'x' > "$HARNESS_AUDIT_REPORT"`; informes `{}`, `{"vulnerabilities":[1]}`, sin `package`, `aliases: [""]`, `severity: "HIGH"`, `fixed_version: ""`, sin `fixed_version` | `[FAIL]  frontend/: informe de auditoría no válido (<motivo>): …` con el motivo de §4.3 de cada caso; código 1 | R9, R18 |
| V13 | `F.audit = "<rep:mix>"`, sin `frontend/docs/pending-vulnerabilities.md` | `[FAIL]  frontend/: vulnerabilidad high sin excepción: paquete-a@1.0.0 GHSA-aaaa (versión parcheada: 1.0.1)` y `[FAIL]  frontend/: vulnerabilidad critical sin excepción: paquete-b@2.0.0 GHSA-bbbb (sin versión parcheada)`; ninguna línea de `paquete-c` ni `paquete-d`; ninguna menciona `pending-vulnerabilities.md`; código 1 | R19, R20, R22, R28 |
| V14 | `F.audit = "echo RUIDO-H13; <rep:mix>"`, `<reg:ab>` | Ningún `[FAIL]`; `[WARN]  frontend/: ya salió una versión parcheada de una vulnerabilidad con excepción: paquete-a@1.0.0 GHSA-aaaa (versión parcheada: 1.0.1): subir la versión y quitar la excepción`; ninguna línea `excepción sin vulnerabilidad`; `[OK]    frontend/: auditoría sin vulnerabilidades altas ni críticas fuera de las excepciones (2 con excepción) (…)`; ninguna línea contiene `RUIDO-H13`; código 0 | R21, R23, R24, R25, R70 |
| V15 | `<reg:ab>` con la `Versión` de `paquete-a` cambiada a `0.9.0`; `F.audit = "<rep:mix>"` | `[FAIL]` de `paquete-a` (la excepción no coincide); sin `[FAIL]` de `paquete-b`; código 1 | R19, R21 |
| V16 | Por turnos, `<reg>` = `ab.md` más una fila con: 7 celdas; `Motivo` vacío; `Severidad` `moderate`; `Revisión` `2026-02-30`; y un listado sin encabezado; `F.audit = "<rep:mix>"` | `[FAIL]  frontend/docs/pending-vulnerabilities.md: <motivo>` con el motivo de §5.2; además los `[FAIL]` de `paquete-a` y `paquete-b` (ninguna excepción se aplica); ninguna línea `ya salió una versión parcheada` ni `excepción sin vulnerabilidad`; código 1 | R30, R31, R70 |
| V17 | `<reg:ab>` con la `Revisión` de `paquete-b` en (a) `2000-01-02`; (b) la fecha local de hoy; (c) la de ayer; `F.audit = "<rep:mix>"` | (a) y (c): `[WARN]  frontend/docs/pending-vulnerabilities.md: excepción vencida el <revisión>: paquete-b@2.0.0 GHSA-bbbb` y sin `[FAIL]` de `paquete-b`; (b) sin `[WARN]` de vencida; código 0 en los tres | R32, R33 |
| V18 | Listado no válido (sin encabezado) en `frontend/docs/` con (a) `F.audit = "tbd"`; (b) `frontend/` renombrado (proyecto inexistente) | Ninguna línea menciona `pending-vulnerabilities.md` | R29 |
| V19 | Listados del repositorio (`frontend/docs/` y `backend/docs/`) en la raíz temporal; `F.audit = B.audit = "<rep:vacio>"` | `[OK]` de auditoría en ambos; ninguna línea del listado (la plantilla es válida) | R27, R23 |
| V20 | `git grep -nwiE "npm\|npx\|yarn\|pnpm\|pip\|pytest\|poetry\|cargo\|mvn\|gradle\|dotnet\|composer\|bundler" -- scripts/init.mjs` | Sin salida | R26 |
| V21 | `node -e` que imprime `dev_commands` y `_comment` de `harness.json` | `dev_commands` de §3; `_comment` con `coverage`, contrato de cobertura, `HARNESS_AUDIT_REPORT` y el listado, y remisión a `docs/verification.md` | R1, R2 |
| V22 | Inspección de `frontend/docs/pending-vulnerabilities.md` y `backend/docs/pending-vulnerabilities.md`; `git ls-files frontend backend` | Plantilla de §5.1 (título, cita con las dos salidas de una vulnerabilidad que hace fallar `init` y el ciclo de vida: alta con autorización del humano y sin versión parcheada, revisión en cada `init`, subida y retirada de la fila; `## Vulnerabilidades pendientes`, encabezado exacto, sin filas); 12 archivos | R27 |
| V23 | Inspección de `docs/verification.md` | Lo de §11: `coverage`, orden, contratos, informe con ejemplo, motivos, evaluación (con R70), listado (columnas, fechas, severidades, coincidencia, vencimiento, ciclo de vida de §5.4, las dos salidas del `[FAIL]` y lo que no saca de él, §5.5), tabla con los casos de §6.4 (incluidas las líneas de R24 y R70 con su texto exacto), anti-patrones de R52/R55 | R34, R56, R57, R96 |
| V24 | Inspección de `<d>docs/infrastructure.md` y `<d>docs/conventions.md` (×2); `git grep -n "no lee la salida" -- frontend backend` | Contenido de §11; el `grep` no imprime nada | R58, R59 |
| V25 | Inspección de `docs/architecture.md`, `README.md`, `docs/structure.md` y `AGENTS.md` | Lo de §11 | R60, R61 |
| V26 | Inspección de `docs/index.md`; `./init.sh` sin `[FAIL]` de enlaces | Las cinco filas nuevas y las dos modificadas; enlaces válidos | R62 |
| V27 | Inspección de los comentarios de `scripts/init.mjs` | Describen tres tipos, contrato de cobertura, informe, listado y avisos | R63 |
| V28 | Inspección de `docs/protocol.md` y `.claude/agents/leader.md` | Sección de §8 con el ciclo de vida de §5.4, las dos salidas de §5.5 y remisión; detección (todas las `[FAIL]` de vulnerabilidad / otro `[FAIL]` → para), informe `blocked` del implementer por líneas que su spec no cubre, dónde va la remediación (§8.2: feature en curso → incorporación; sin ella → feature propia en su rama desde `origin/main`), criterios de remediación (§8.3, con los de parche disponible y de excepción sin vulnerabilidad), forma de la feature de remediación, incorporación en el orden de §8.4 (subagente en curso, criterios al final de `acceptance`, nota, `spec_ready` desde `in_progress` o `blocked`, commit sin trailer, `spec_author`, aprobación con trailer), sin preguntar «¿harness o sistema?», flujo SDD completo, consulta en la puerta que indica que no hay versión que la resuelva y pide autorizar el listado (con el ciclo), con motivo, aprobador y revisión, aprobación (`decisión`), rechazo (`rechazo`, indicando que `init` sigue fallando) y sin `in_progress` sin la `decisión`; líneas de excepción por retirar: remediación sin consulta previa en el `./init.sh` de arranque, y en los demás `./init.sh` solo aviso al humano y nota en `### Notas`; la excepción vencida solo se comunica; diagrama y tabla con T16 y T18 también por remediación; fila nueva en «Commits» | R35-R41, R47-R49, R71-R73, R84-R86, R89, R95 |
| V29 | Inspección de `.claude/agents/implementer.md` | Lo de §9: subir a la versión de destino del `R<n>` (sin elegir otra), transitivas, sección «Remediación» (con `R<n>` y `Excepción quitada o añadida`), `./init.sh` antes y después del cambio con «Auditoría antes del cambio» y «Auditoría tras el cambio», las dos salidas y la prohibición de las demás (§9, R97), líneas no cubiertas por el spec → `blocked` (sin distinguir propia o ajena), filas del listado solo con `R<n>`, `decisión` registrada y línea sin versión parcheada en la versión de destino, retirada (subir si es parche disponible, borrar solo esa fila, comprobar `./init.sh`), no borrar filas fuera de esos `R<n>`, cobertura con tests (R8 o R79), prohibición de exclusiones y de declarar `test` sin umbral, sección «Tests de cobertura», forma de la cobertura con su evidencia | R42-R44, R46, R50-R53, R74, R75, R82, R97 |
| V30 | Inspección de `.claude/agents/reviewer.md` | Lo de §10: tablas «Remediación» (versión instalada = destino del `R<n>`, evidencia en `design.md`, `¿Fila quitada y solo esa?`), «Tests de cobertura» y «Forma de la cobertura», comprobación del `git diff` del listado, salidas del `[FAIL]` (cada línea de «Auditoría antes del cambio» y de los criterios resuelta por la salida 1 o la 2; filas añadidas con `R<n>` de R91, `decisión` y sin línea de parche disponible; `audit` en `tbd`, `dev_dirs`, filas cambiadas y cambios del `audit` o de su script), criterios y `CHANGES_REQUESTED` | R45, R54, R55, R76, R83, R98, R99 |
| V31 | `git diff --name-only origin/main...HEAD` | Ningún `*.test.*`, `*_test.*` ni `test_*` | R64 |
| V32 | `./init.sh` en el repositorio (tras la promoción) | Código 0; `[OK]    Entorno listo. Puedes empezar a trabajar.`; las 6 `[WARN]` de V0 | R12, R65 |
| V33 | `process_implementer.md` | Una fila por V (comando o inspección, esperado y obtenido), con todos los `R<n>` | R66 |
| V34 | `process_reviewer.md` | Repite V0-V32 y V35-V47 de forma independiente | R67 |
| V35 | `git diff --name-only origin/main...HEAD`; `node -e` que compara `protected_paths`, `agent_write_paths` y `dev_dirs` de `git show origin/main:harness.json` con los del árbol | Ni `guard.mjs`, ni `protocol.mjs`, ni `harness_common.mjs`, ni `.claude/settings.json`; las tres claves iguales | R68 |
| V36 | `node scripts/draft_flow.mjs check <name>` tras la promoción; `git log` de los destinos | Código 0; los siete destinos commiteados con `Agente: humano` | R69 |
| V37 | Funciones puras con `node --input-type=module -e` importando `scripts/init.mjs` de la raíz temporal: `parseExceptions`, `auditReportError`, `findException` con los casos de V12-V17, y `unmatchedExceptions` con los de V39 | Mismos resultados que en V12-V17 y V39 (sin ejecutar `main`) | R18, R21, R30, R70 |
| V38 | Humo del hook (`docs/verification.md`, punto 3) tras la promoción: `command` real del `PreToolUse` con `Edit`, `Write`, `Bash` y `PowerShell`: el `leader` escribe `scripts/init.mjs` (bloquea) y `specs/<name>/history.md` (permite); `protocol.mjs` con `PreToolUse` `Agent` en un repo temporal sucio y limpio | Códigos 2 y 0 | R68 (regresión) |
| V39 | (a) `F.audit = "<rep:mix>"`, `<reg:abz>`; (b) `F.audit = "<rep:vacio>"`, `<reg:ab>` | (a) en este orden: `[WARN]` de R24 de `paquete-a`, `[WARN]  frontend/docs/pending-vulnerabilities.md: excepción sin vulnerabilidad en la auditoría: paquete-z@9.9.9 GHSA-zzzz: quitar la excepción`, la misma línea para `paquete-c@3.0.0 GHSA-cccc`, y `[OK]    frontend/: auditoría sin vulnerabilidades altas ni críticas fuera de las excepciones (2 con excepción) (…)`; ninguna línea de R70 de `paquete-a` ni `paquete-b`; código 0. (b) líneas de R70 de `paquete-a@1.0.0 cve-2026-0001` y `paquete-b@2.0.0 GHSA-bbbb`, en ese orden, y `[OK]    frontend/: auditoría sin vulnerabilidades altas ni críticas (…)`; código 0 | R70 |
| V40 | `F.test = "echo x >> '<marca>'"`, `F.coverage = "test"`, `F.audit = "<rep:vacio>"` | `[OK]    frontend/: tests en verde y cobertura al 100% (echo x >> '<marca>')`; ninguna línea `[OK]    frontend/: tests en verde (` ni `[OK]    frontend/: cobertura al 100% (`; `<marca>` tiene exactamente una línea (el comando de tests se ejecutó una vez); código 0 | R77, R78 |
| V41 | `F.test = "echo cov-low-h13; exit 3"`, `F.coverage = " TEST "` | `[FAIL]  frontend/: los tests fallaron o la cobertura no llega al 100% (código 3): echo cov-low-h13; exit 3` + `        \| cov-low-h13`; ninguna línea `los tests fallaron (` sola ni de cobertura propia; código 1 | R9, R79 |
| V42 | `F.coverage = "test"` y `F.test` por turnos: (a) `tbd`; (b) `herramienta-inexistente-h13`; (c) `dev_command_timeout_seconds = 2`, `while :; do :; done` | (a) una sola línea `[WARN]  frontend/: comando de tests y cobertura por definir (tbd): no se ejecuta`, sin la de tests ni la de cobertura, código 0; (b) `[FAIL]  frontend/: herramienta no disponible para tests y cobertura (código 127): …`; (c) `[FAIL]  frontend/: tiempo máximo agotado para tests y cobertura (2 s): …`; (b) y (c) código 1 | R80, R81 |
| V43 | Inspección de `.claude/agents/spec_author.md` | Lo de §8.5: feature que indica el leader (en `pending` o `spec_ready`), conservación de `R<n>` y tasks `[x]`, versión de destino con datos del gestor en solo lectura y tabla de evidencia en `design.md`, `R<n>` de registrar la excepción con los datos de la `decisión` y pregunta de autorización en el informe, `blocked` sin datos, `R<n>` de retirada, ámbito sistema verificado con `./init.sh` | R90-R94 |
| V44 | Inspección de `docs/specs.md` | Fila «Una feature a la vez» con la excepción de la remediación incorporada y remisión a `docs/protocol.md`; fila `acceptance` con los criterios de remediación | R87, R88 |
| V45 | Inspección de `docs/verification.md`, `<d>docs/conventions.md` (×2), `harness.json` (`_comment`) y `docs/index.md` | Las dos formas de la cobertura (comando propio o `test`), cuándo usar cada una, las líneas de R77-R81 en la tabla de casos y el anti-patrón de declarar `test` sin umbral | R2, R56, R57, R59, R62 |
| V46 | De punta a punta con un gestor simulado (§17.1), con `./init.sh` | Lo de §17.1, paso a paso | R19, R20, R21, R23, R24, R31, R32, R33, R70, R96 |
| V47 | Inspección de `.claude/agents/implementer.md`, `.claude/agents/reviewer.md` y `docs/verification.md` contra §5.5 | Cada intento de la tabla «Lo que `init` no puede distinguir» de §5.5 está prohibido en `implementer.md` (R97) y tiene su comprobación con `CHANGES_REQUESTED` en `reviewer.md` (R98, R99); `implementer.md` pide «Auditoría antes del cambio» y «Auditoría tras el cambio» (R44); `docs/verification.md` describe las dos salidas | R44, R97, R98, R99 |

### 17.1 V46: salidas del `[FAIL]` de punta a punta

Demuestra el pedido de cambio del humano con `./init.sh` real sobre la raíz
temporal, con un gestor de paquetes simulado en el que «subir» y «salir el parche»
son cambios de archivos. Nada de esto se versiona. En la columna «Demuestra»:
(a) una vulnerabilidad alta o crítica recién descubierta y sin fila hace fallar
`init`, tenga o no versión parcheada; (b) tras subir a una versión sin ella,
`init` pasa; (c) si no hay versión que la resuelva y se anota con autorización,
`init` pasa y la sigue revisando. Los pasos E4 son los intentos que no sacan del
`[FAIL]` (§5.5).

**Preparación.**

- `<gestor>` = `<scratch>/gestor/`. `audit.mjs` (del scratchpad): lee `deps.json`
  del directorio de trabajo (el manifiesto simulado de `frontend/`, `{ paquete:
  versión }`) y `<gestor>/advisories.json` (lista de `{ package, id, severity,
  affected: [versiones], fixed_version }`), escribe en `$HARNESS_AUDIT_REPORT` un
  elemento por cada advisory cuyo `affected` incluye la versión instalada de su
  paquete (`version` = la instalada) y termina con 0. Hace de gestor y de script
  adaptador a la vez.
- `F.audit = "node '<gestor>/audit.mjs'"`; el resto de `F` y `B`, `tbd`.
- `<raíz-tmp>/frontend/deps.json` = `{"paquete-a":"1.0.0","paquete-b":"2.0.0"}`.
- `advisories.json`: `GHSA-aaaa` (`paquete-a`, `high`, `affected` `["1.0.0"]`,
  `fixed_version` `"1.0.1"`) y `GHSA-bbbb` (`paquete-b`, `critical`, `affected`
  `["2.0.0","2.0.5"]`, `fixed_version` `null`).
- `<raíz-tmp>/frontend/docs/pending-vulnerabilities.md`: la plantilla de §5.1 sin
  filas (la del árbol). **Fila B**:
  `| paquete-b | 2.0.0 | GHSA-bbbb | critical | Sin versión parcheada | <nombre> | <hoy> | 2999-12-31 |`.
- Cada paso parte del estado del anterior; los de E4 parten de E3 y se deshacen.
  En cada paso: `sh ./init.sh` con `cwd = <raíz-tmp>`, y se registran el código y
  las líneas de `frontend/` y del listado. `<cmd>` = `node '<gestor>/audit.mjs'`.

| Paso | Cambio | Esperado | Demuestra |
|------|--------|----------|-----------|
| E1 | Ninguno (descubrimiento) | `[FAIL]  frontend/: vulnerabilidad high sin excepción: paquete-a@1.0.0 GHSA-aaaa (versión parcheada: 1.0.1)` y `[FAIL]  frontend/: vulnerabilidad critical sin excepción: paquete-b@2.0.0 GHSA-bbbb (sin versión parcheada)`; sin `[OK]` de auditoría; código 1 | (a) falla al descubrirla, con y sin versión parcheada |
| E2 | Ninguno (otra ejecución) | Las mismas líneas; código 1 | R96: volver a ejecutar no es una salida |
| E3 | `deps.json`: `paquete-a` → `1.0.1` (salida 1) | Ninguna línea de `paquete-a`; sigue el `[FAIL]` de `paquete-b`; código 1 | (b) subir resuelve `paquete-a`; `paquete-b` sigue sin salida |
| E4a | Fila B con `Versión` `2.0.5` | `[FAIL]` de `paquete-b@2.0.0`; `[WARN]` de R70 de `paquete-b@2.0.5 GHSA-bbbb`; código 1 | Fila que no coincide en versión |
| E4b | Fila B con `CVE o advisory` `GHSA-otro` | `[FAIL]` de `paquete-b`; `[WARN]` de R70 de `paquete-b@2.0.0 GHSA-otro`; código 1 | Fila que no coincide en advisory |
| E4c | Fila B con `Severidad` `moderate` | `[FAIL]  frontend/docs/pending-vulnerabilities.md: fila 1: severidad 'moderate' no válida (high o critical)` y `[FAIL]` de `paquete-b`; código 1 | Listado no válido (R31) |
| E4d | Sin fila; `deps.json`: `paquete-b` → `2.0.5` | `[FAIL]  frontend/: vulnerabilidad critical sin excepción: paquete-b@2.0.5 GHSA-bbbb (sin versión parcheada)`; código 1 | Subir a una versión que sigue afectada |
| E4e | `deps.json`: `paquete-a` → `1.0.0` y fila `paquete-a \| 1.0.0 \| GHSA-aaaa \| high \| …`, además de la fila B | Sin `[FAIL]`; `[WARN]` de R24 de `paquete-a`; código 0 | `init` no distingue anotar una vulnerabilidad con parche (§5.5): se registra como evidencia de lo que cierran R97 y R98 (V47) |
| E4f | Sin fila; `F.audit = "tbd"` | `[WARN]  frontend/: comando de auditoría por definir (tbd): no se ejecuta`; código 0 | Ídem (§5.5): lo cierran la promoción del humano, R97 y R99 (V47) |
| E5 | Fila B (salida 2, autorizada) | Sin `[FAIL]`; `[OK]    frontend/: auditoría sin vulnerabilidades altas ni críticas fuera de las excepciones (1 con excepción) (<cmd>)`; código 0 | (c) anotada, `init` pasa |
| E5b | `advisories.json` + `GHSA-eeee` (`paquete-b`, `critical`, `affected` `["2.0.0"]`, `null`); después se quita | `[FAIL]  frontend/: vulnerabilidad critical sin excepción: paquete-b@2.0.0 GHSA-eeee (sin versión parcheada)`; ninguna de `GHSA-bbbb`; código 1 | (a) una vulnerabilidad nueva de un paquete ya anotado falla |
| E6 | Fila B con `Revisión` = ayer; después se restaura | `[WARN]  frontend/docs/pending-vulnerabilities.md: excepción vencida el <ayer>: paquete-b@2.0.0 GHSA-bbbb` y el `[OK]` de E5; código 0 | (c) sigue revisándola; vencer no la saca del listado ni la vuelve a contar (R33) |
| E7 | `advisories.json`: `GHSA-bbbb` con `fixed_version` `"2.0.1"` (sale el parche) | `[WARN]  frontend/: ya salió una versión parcheada de una vulnerabilidad con excepción: paquete-b@2.0.0 GHSA-bbbb (versión parcheada: 2.0.1): subir la versión y quitar la excepción`; el `[OK]` de E5; código 0 | (c) sigue revisándola y avisa del parche (R24, Q17) |
| E8 | `deps.json`: `paquete-b` → `2.0.1` (salida 1), sin quitar la fila | `[WARN]  frontend/docs/pending-vulnerabilities.md: excepción sin vulnerabilidad en la auditoría: paquete-b@2.0.0 GHSA-bbbb: quitar la excepción`; `[OK]    frontend/: auditoría sin vulnerabilidades altas ni críticas (<cmd>)`; código 0 | La fila sobrante se avisa (R70) |
| E9 | Quitar la fila B | Solo `[OK]    frontend/: auditoría sin vulnerabilidades altas ni críticas (<cmd>)` en la auditoría de `frontend/`; ningún `[WARN]` del listado; código 0 | Fin del ciclo |
| E10 | `advisories.json` + `GHSA-ffff` (`paquete-a`, `high`, `affected` `["1.0.1"]`, `null`) | `[FAIL]  frontend/: vulnerabilidad high sin excepción: paquete-a@1.0.1 GHSA-ffff (sin versión parcheada)`; código 1 | (a) un nuevo descubrimiento vuelve a fallar |

En todos los pasos, el código de salida lo deciden solo las líneas de la tabla:
las demás de `init` son las `[WARN]` de los comandos `tbd`.

## 18. Decisiones

Detalle de cada pregunta en `process_spec_author.md`.

| Q | Tema | Estado | Decisión o propuesta | R afectados |
|---|------|--------|----------------------|-------------|
| Q1 | Flujo de la remediación | Decidida (propuesta aceptada) | SDD completo con puerta | R40, R71 |
| Q2 | «Primera versión sin vulnerabilidades» | Decidida (propuesta aceptada) | Sin altas ni críticas (también al retirar una excepción); base de la versión de destino | R42, R74, R90, glosario |
| Q3 | Cómo no contar las registradas | Decidida (propuesta aceptada como base, con el pedido de cambio del ciclo de vida) | Informe JSON normalizado | R15-R25, R70-R76 |
| Q4 | Excepción vencida | Decidida (propuesta aceptada) | Aviso; sigue sin contar | R33 |
| Q5 | Cobertura | Decidida (aclaración del humano) | Comando `coverage` propio o `coverage: "test"` si el comando de tests ya falla bajo el 100%; todas las métricas; forma declarada por proyecto | R1-R14, R77-R83 |
| Q6 | `coverage` en `tbd` | Decidida (propuesta aceptada) | `[WARN]` | R10 |
| Q7 | Exclusiones de cobertura | Decidida (propuesta aceptada) | Prohibidas | R52, R55 |
| Q8 | Dónde se corrige una vulnerabilidad detectada con otra feature | Decidida (pedido de cambio) | En la rama en curso, incorporada al spec de la feature en curso (vuelve a `spec_ready`) con un nuevo llamado al `spec_author`; sin feature en curso, feature de remediación propia | R37, R41, R46, R84-R95 |
| Q9 | «¿Harness o sistema?» | Decidida (propuesta aceptada) | No se pregunta: sistema | R39 |
| Q10 | Actuar ante avisos de excepciones | Decidida | Parche disponible: se sube y se quita la fila (pedido de cambio sobre Q3); excepción vencida: solo se avisa (propuesta aceptada) | §8.1 |
| Q11 | «Quién la aprobó» | Decidida (propuesta aceptada) | Nombre que da el humano | R47 |
| Q12 | Dependencias transitivas | Decidida (propuesta aceptada) | Directa que la trae o forzado del gestor | R42, R90 |
| Q13 | Vulnerabilidad introducida por la feature | Sin objeto (Q8) | Toda línea que el spec no cubre se incorpora a la feature en curso | R37, R46 |
| Q14 | Coincidencia de una excepción | Decidida (propuesta aceptada) | Paquete, versión exacta y advisory | glosario, R21 |
| Q15 | Cuándo se dispara la retirada de una excepción | Decidida (propuesta aceptada) | En el `./init.sh` de arranque, incorporada a la feature en curso (como Q8) o, sin ella, en una feature de remediación propia; en los demás `./init.sh`, aviso y nota | R71, R72 |
| Q16 | Excepción que ya no coincide con ninguna vulnerabilidad | Decidida (propuesta aceptada) | `[WARN]` y se quita en la remediación | R70, R73 |
| Q17 | Línea de parche disponible | Decidida (propuesta aceptada) | `[WARN]` (no falla `init` ni la CI) | R24 |
| — | Salidas del `[FAIL]` y nombre del listado | Decidida (pedido de cambio del humano) | `init` falla desde que descubre la vulnerabilidad hasta subir a una versión sin ella o anotarla, autorizada y sin versión que la resuelva; listado `<d>docs/pending-vulnerabilities.md` (antes `ignored-vulnerabilities.md`) | R27, R34, R35, R44, R49, R96-R99 |
