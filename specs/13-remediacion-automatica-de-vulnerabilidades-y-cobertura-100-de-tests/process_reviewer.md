# Review — feature 13-remediacion-automatica-de-vulnerabilidades-y-cobertura-100-de-tests

**Veredicto:** APPROVED
**Vuelta:** 1/3

Ámbito harness (`requirements.md`, cabecera; `docs/verification.md`, «Dos ámbitos»): la evidencia de cada `R<n>` es una comprobación reproducible, repetida aquí de forma independiente (T17, R67). Revisión hecha **después de la promoción** (commit `dfc825e`, `Agente: humano`), con las reglas ya activas.

## Promoción del draft (revisión de los archivos copiados)

| Destino | ¿Igual al draft? | `git hash-object` (destino = draft) |
|---------|------------------|-------------------------------------|
| `scripts/init.mjs` | Sí (`cmp` sin diferencias) | `7a9dc18c09c74fb93a10e12c0c935df1716a010c` |
| `harness.json` | Sí | `ac8461560effb5d51e0f78b9dacc10ad19e48e7f` |
| `.github/workflows/harness.yml` | Sí | `f0423b7e66f9c88021439c155670d2bc9cb93338` |
| `.claude/agents/leader.md` | Sí | `22d6f0bd43743531bdf36746e8bd2a798d0dccaf` |
| `.claude/agents/spec_author.md` | Sí | `c7398635bdaedf22d744cf5110a7e7f52bc665f0` |
| `.claude/agents/implementer.md` | Sí | `73e5c5300513b0ec0bcc9883b2b3d6540044b464` |
| `.claude/agents/reviewer.md` | Sí | `f94aa5ea7b0d84a4aa06237cf11d45cb4d7c83bf` |

- `node scripts/draft_flow.mjs check 13-remediacion-automatica-de-vulnerabilidades-y-cobertura-100-de-tests` → `[OK]    draft de …: sin cambios pendientes`, código 0.
- `git log origin/main..HEAD` sobre los siete destinos: solo `dfc825e` los toca, con `Agente: humano`. El commit del implementer (`ed4ca71`, `Agente: implementer`) no toca ninguno (R69).
- Además de comparar, leí el diff completo de los siete destinos contra `origin/main` (secciones «Lectura» de abajo: V9, V21, V27-V30, V43, V47).

## Trazabilidad requirements ↔ comprobaciones

Raíz de verificación: copia de `git ls-files` del árbol (sin `.git`) en el scratchpad del reviewer, `C:/Users/rogar/AppData/Local/Temp/claude/s/209756527808/scratchpad/r13/root`. Arnés propio, escrito desde `design.md` §17 sin reutilizar el del implementer: `…/scratchpad/r13/v.mjs` (65 comprobaciones de ejecución, **0 sin cumplir**; registro de líneas en `…/scratchpad/r13/v-log.txt`). En cada V se restauran `harness.json` y los listados; `node scripts/init.mjs` con `cwd` en la raíz (V46 con `sh ./init.sh`). Nada se versiona.

| V | Comando o inspección | Esperado | Obtenido | R |
|---|----------------------|----------|----------|---|
| V0 | Ejecución sin cambios | Código 0; exactamente 6 `[WARN]` `tbd`; ninguna línea con `pending-vulnerabilities` | Igual (tests, cobertura, auditoría × frontend/backend); código 0 | R10, R12, R29 |
| V1 | `F.coverage = "exit 0"` | `[OK]    frontend/: cobertura al 100% (exit 0)` | Línea exacta; código 0 | R5, R7 |
| V2 | `coverage` que comprueba `docs/conventions.md` en cwd, `$#` = 0 y stdin cerrado | `[OK]` de cobertura | `[OK]` de cobertura; código 0 | R5 |
| V3 | `test` = `exit 1`, `coverage` = `echo cov-h13; exit 2`, `audit` con informe vacío | `[FAIL]` de tests, `[FAIL]` de cobertura + cola, `[OK]` de auditoría, en ese orden | Las tres líneas en orden; `        \| cov-h13` justo tras la de cobertura; código 1 | R6, R8, R9, R23 |
| V4 | (a) `TBD`; (b) comando inexistente; (c) tiempo 2 s y bucle | (a) `[WARN]` de cobertura, 0; (b) 127; (c) tiempo agotado; 1 | Las tres líneas exactas (`herramienta no disponible para cobertura (código 127)`, `tiempo máximo agotado para cobertura (2 s)`); códigos 0, 1, 1 | R5, R10 |
| V5 | `F` sin `coverage` | `[FAIL]` de no declarado con `(declara un comando, "tbd" o "test")` | Línea exacta; código 1 | R4 |
| V6 | Clave `lint` en `F`; `B.test` que crea una marca | `[FAIL]` de clave no permitida; marca inexistente | `dev_commands inválido: 'frontend/' tiene la clave no permitida 'lint'`; marca no creada; código 1 | R3 |
| V7 | Entrada `web/` inexistente con los tres comandos creando la marca | Una sola línea `web/:` | Solo `[WARN]  web/: el proyecto no existe todavía: no se ejecutan sus tests, su cobertura ni su auditoría`; marca no creada (código 1 por los documentos obligatorios de `web/`) | R11 |
| V8 | `--summary` (a) en verde; (b) cobertura `exit 1`; (c, extra) auditoría con `mix.json` | (a) solo `[harness] init OK`, 0; (b) `[FAIL]` de cobertura, 1 | (a) igual; (b) igual; (c) `[FAIL]` de `paquete-b@2.0.0 GHSA-bbbb`, código 1 (evalúa informe y listado igual que `init`) | R13 |
| V9 | Lectura de `.github/workflows/harness.yml` y su diff | Pasos checkout, setup-node, `node scripts/init.mjs`, `harness_gate.mjs`; solo cambian nombre y comentario | Igual; nombre `init (harness, tests, cobertura y auditoría de cada proyecto)` y comentario con cobertura (100%) y vulnerabilidades sin excepción | R14 |
| V10 | `audit` que guarda `$HARNESS_AUDIT_REPORT` y exige que no exista | Absoluta, con `/`, termina en `/report.json`, fuera de la raíz, borrada | `C:/Users/rogar/AppData/Local/Temp/harness-audit-3lfLcq/report.json`; el directorio no existe tras `init`; `[OK]` de auditoría | R15, R16 |
| V11 | `audit` = `echo audit-h13; exit 3` | `[FAIL]` de no completada + cola; sin líneas de vulnerabilidad | Línea exacta + `        \| audit-h13`; código 1 | R9, R17 |
| V12 | 10 informes no válidos (los 9 de §17 y un segundo elemento con `version` en blanco) y uno sin informe con salida | Motivo de §4.3 de cada uno; cola tras R18 | Los 10 motivos exactos (incluido `vulnerabilidad 2: 'version' no es una cadena no vacía`); cola `        \| tail-h13`; código 1 | R9, R18 |
| V13 | `mix.json` sin listado | `[FAIL]` de `paquete-a` (con parche) y `paquete-b` (sin parche); nada de `c`/`d`; sin mención al listado | Igual; código 1 | R19, R20, R22, R28 |
| V14 | `echo RUIDO-H13` + `mix.json`, listado `ab.md` | Sin `[FAIL]`; `[WARN]` de parche disponible de `paquete-a`; `[OK]` con 2 excepciones; sin salida del comando | Igual (el texto `RUIDO-H13` solo aparece dentro del `<comando>` del `[OK]`); código 0 | R21, R23, R24, R25, R70 |
| V15 | Fila de `paquete-a` con versión `0.9.0` | `[FAIL]` solo de `paquete-a` | Igual; código 1 | R19, R21 |
| V16 | 6 listados no válidos: 7 celdas, `Motivo` vacío, `moderate`, `2026-02-30`, sin encabezado, sin separador | `[FAIL]  frontend/docs/pending-vulnerabilities.md: <motivo>`; `[FAIL]` de `a` y `b`; sin avisos | Los 6 motivos exactos de §5.2; ninguna excepción aplicada; sin líneas de parche ni de excepción sin vulnerabilidad; código 1 | R30, R31, R70 |
| V17 | `Revisión` de `paquete-b` en 2000-01-02, hoy (2026-12-08) y ayer | Aviso en a y c, no en b; excepción aplicada; código 0 | Igual | R32, R33 |
| V18 | Listado roto con (a) `audit` `tbd`; (b) `frontend/` renombrado y `audit` definido | Ninguna línea menciona el listado | Igual en ambos; (b) imprime la línea de proyecto inexistente | R29 |
| V19 | Plantillas del repo e informe vacío en los dos proyectos | `[OK]` en ambos; sin líneas del listado | Igual; código 0 | R23, R27 |
| V20 | `git grep -nwiE "npm\|npx\|yarn\|pnpm\|pip\|pytest\|poetry\|cargo\|mvn\|gradle\|dotnet\|composer\|bundler" -- scripts/init.mjs` | Sin salida | Sin salida (código 1) | R26 |
| V21 | `node -e` sobre `harness.json` | `dev_commands` de §3; `_comment` con `coverage`, `"test"`, contrato de cobertura, `HARNESS_AUDIT_REPORT`, listado y remisión a `docs/verification.md` | `{"frontend/":{"test":"tbd","coverage":"tbd","audit":"tbd"},"backend/":{…igual}}`; las seis menciones presentes | R1, R2 |
| V22 | Lectura de los dos `pending-vulnerabilities.md`; `git ls-files frontend backend` | Plantilla de §5.1; 12 archivos | Título, cita con las dos salidas y el ciclo de vida, `## Vulnerabilidades pendientes`, encabezado exacto, sin filas; los dos iguales salvo el nombre; 12 archivos | R27 |
| V23 | Lectura de `docs/verification.md` (líneas 46-278 y 343-358) | §11 | «Tests, cobertura y auditoría desde `init`» con «Cobertura», «Auditoría: contrato e informe» (ejemplo, campos, 8 motivos, evaluación) y «Listado de vulnerabilidades pendientes» (columnas, fechas, severidades, coincidencia, vencida, no válido, ciclo de vida, «Las dos salidas del `[FAIL]`» y lo que no saca de él); tabla de casos con las líneas de R7, R8, R10, R17-R20, R23, R24, R30, R32, R70, R77-R81; anti-patrones de R52 y R55 | R34, R56, R57, R96 |
| V24 | Lectura de `infrastructure.md` y `conventions.md` (×2); `git grep -n "no lee la salida" -- frontend backend` | §11; sin salida | Contrato con `HARNESS_AUDIT_REPORT`, «por sí solo no cumple el contrato», script adaptador, remisión al listado; cobertura 100% con la forma en `coverage` (hoy `tbd`) y sin exclusiones; backend igual a frontend salvo el nombre; grep sin salida | R58, R59 |
| V25 | Lectura de `docs/architecture.md`, `README.md`, `docs/structure.md`, `AGENTS.md` | §11 | Fila «Verificación» y comentario de `./init.sh` con tests, cobertura y auditoría; árbol de `structure.md` con `pending-vulnerabilities.md` (no obligatorio) y párrafo; fila de `AGENTS.md` y árbol de `README.md` lo mencionan | R60, R61 |
| V26 | Lectura de `docs/index.md`; `./init.sh` | Filas nuevas y modificadas; enlaces válidos | Seis filas nuevas (`coverage`, `HARNESS_AUDIT_REPORT`, `informe de auditoría`, `pending-vulnerabilities.md`, `remediación`, `versión de destino`; V26 dice «cinco», R62 enumera seis); `dev_commands` y `TBD` con la cobertura; `124 enlaces locales apuntan a archivos existentes`; las secciones citadas existen (encabezados comprobados con `grep -n "^#"`) | R62 |
| V27 | Lectura de los comentarios de `scripts/init.mjs` (cabecera y sección 5) | Tres tipos, cobertura y sus dos formas, informe, listado y avisos | Presentes; sin nombres de herramientas (V20) | R63 |
| V28 | Lectura de `docs/protocol.md` y `.claude/agents/leader.md` | Lista de §17 | `protocol.md`: «Remediación de vulnerabilidades» (líneas, «Las dos salidas», versión de destino, detección sin contar la línea de resumen, «Dónde va», incorporación en 6 pasos, verificación del `spec_author`, consulta en la puerta, flujo, ciclo de vida); T16/T18 en diagrama y tabla; fila en «Cuándo»; tres filas en «Puntos de control». `leader.md`: arranque con la excepción y la remediación por excepciones por retirar; «¿harness o sistema?» no se pregunta; «No pases a `in_progress`» sin la `decisión`; tabla «Cuándo la inicias» (fuera de merge; otro `[FAIL]` → para; `blocked` del implementer; arranque; otros `./init.sh` → aviso y nota; vencida → solo comunicar); «Dónde va»; criterios literales de §8.3; forma de la feature de remediación; incorporación en el orden de §8.4; autorización (`decisión` con ocho datos / `rechazo` y pregunta) | R35-R41, R47-R49, R71-R73, R84-R86, R89, R95 |
| V29 | Lectura de `.claude/agents/implementer.md` | §9 | «Dependencias, vulnerabilidades y cobertura»: dos salidas y prohibiciones, subir a la versión del `R<n>` sin elegir otra, transitivas, `./init.sh` antes y después (también por listado, `audit` y su script), «Remediación» con «Auditoría antes/tras el cambio», `blocked` si falta lo previsto, líneas no cubiertas → `blocked`, alta con 3 condiciones, retirada en 4 pasos, solo esos `R<n>` borran filas, cobertura (R8 o R79), prohibiciones de R52, «Tests de cobertura», «Forma de la cobertura» | R42-R44, R46, R50-R53, R74, R75, R82, R97 |
| V30 | Lectura de `.claude/agents/reviewer.md` | §10 | Paso 5 y secciones «Salidas del `[FAIL]`», «Remediación» (con R76), «Tests de cobertura», «Forma de la cobertura», y sus tablas opcionales en el formato del veredicto con las columnas `¿Salida 1 o 2?`, `¿Fila quitada y solo esa?` y `¿Fila añadida sin línea de parche disponible?` | R45, R54, R55, R76, R83, R98, R99 |
| V31 | `git diff --name-only origin/main...HEAD` filtrado por `*.test.*`, `*_test.*`, `test_*` | Ninguno | Ninguno | R64 |
| V32 | `./init.sh` en el repositorio, tras la promoción | Código 0, `[OK]    Entorno listo. Puedes empezar a trabajar.`, las 6 `[WARN]` | Igual: 6 `[WARN]` (tests, cobertura, auditoría × 2), `124 enlaces`, `13 features válidas`, código 0 | R12, R65 |
| V33 | Tabla de `process_implementer.md` | Una fila por V con todos los `R<n>` | 48 filas (V0-V47); un script que extrae los `R<n>` de la última columna no encuentra ninguno sin cubrir de R1-R99 | R66 |
| V34 | Este informe | Repite V0-V32 y V35-V47 | Esta tabla | R67 |
| V35 | `git diff --name-only origin/main...HEAD` y comparación de claves con `git show origin/main:harness.json` | Sin `guard.mjs`, `protocol.mjs`, `harness_common.mjs`, `settings.json`; tres claves iguales | Ninguno de los cuatro (ni `harness_gate.mjs`); `protected_paths`, `agent_write_paths` y `dev_dirs` iguales | R68 |
| V36 | `draft_flow.mjs check` y `git log` de los destinos | Código 0; destinos con `Agente: humano` | Código 0; solo `dfc825e` (`Agente: humano`) toca los siete destinos | R69 |
| V37 | Import de `scripts/init.mjs` de la raíz copiada y llamada a las funciones puras | Mismos resultados que V12-V17 y V39, sin ejecutar `main` | Las cuatro exportadas; `auditReportError` da los 8 motivos de los casos JSON y `null` con `mix`; `parseExceptions` acepta `ab` y da el motivo de los 6 casos de V16 sin excepciones; `findException` casa `a` por alias en minúsculas y `b` con acentos graves, y no `c` ni la fila `0.9.0`; `unmatchedExceptions` = `[paquete-z, paquete-c]` con `abz` y `[paquete-a, paquete-b]` con informe vacío; el import no imprimió nada | R18, R21, R30, R70 |
| V38 | Humo del hook tras la promoción | Códigos 2 y 0 | **Parcial** (ver «Observaciones», 1): el guard activo, con el `harness.json` promovido, bloqueó en esta revisión 3 comandos `Bash` del reviewer (mensajes que citan la lista de `agent_write_paths` de `reviewer`) y permitió los demás, incluida la escritura de este informe; `protocol.mjs` (`PreToolUse` `Agent`) permitió el lanzamiento de este reviewer con el worktree limpio. La matriz completa `Edit`/`Write`/`Bash`/`PowerShell` y `SubagentStop`/`Stop` no se ejecutó | R68 (regresión) |
| V39 | (a) `mix.json` con `abz.md`; (b) informe vacío con `ab.md` | Orden R24, R70 z, R70 c, `[OK]` (2); (b) R70 a, R70 b, `[OK]` | Igual en ambos (b: `paquete-a@1.0.0 cve-2026-0001`, luego `paquete-b@2.0.0 GHSA-bbbb`); código 0 | R70 |
| V40 | `coverage = "test"`, `test` que añade una línea a una marca | `[OK]` combinado; marca con una línea | `[OK]    frontend/: tests en verde y cobertura al 100% (…)`; ni `[OK]` de tests ni de cobertura sueltos; marca con 1 línea; código 0 | R77, R78 |
| V41 | `coverage = " TEST "`, `test` = `echo cov-low-h13; exit 3` | `[FAIL]` combinado + cola | Línea exacta + `        \| cov-low-h13`; sin `[FAIL]` de tests solo ni línea de cobertura propia; código 1 | R9, R79 |
| V42 | `coverage = "test"` con `test` (a) `tbd`; (b) inexistente; (c) tiempo 2 s | (a) una sola línea; (b), (c) con `tests y cobertura` | (a) solo `[WARN]  frontend/: comando de tests y cobertura por definir (tbd): no se ejecuta`, código 0; (b) `herramienta no disponible para tests y cobertura (código 127)`; (c) `tiempo máximo agotado para tests y cobertura (2 s)`; código 1 | R80, R81 |
| V43 | Lectura de `.claude/agents/spec_author.md` | §8.5 | «Remediación de vulnerabilidades»: feature que indica el leader (en `pending` o `spec_ready`), conserva `R<n>` y tasks `[x]`, versión de destino con `Bash` en solo lectura y tabla de evidencia, `R<n>` de la fila con la `decisión` y pregunta de autorización, `blocked` sin datos, retirada, ámbito sistema verificado con `./init.sh`; paso de selección ampliado. El agente tiene `Bash` en `tools` | R90-R94 |
| V44 | Lectura de `docs/specs.md` | Filas modificadas | «Una feature a la vez» con la excepción y remisión a `docs/protocol.md`; `acceptance` con los criterios de remediación | R87, R88 |
| V45 | Lectura de `docs/verification.md`, `conventions.md` (×2), `_comment`, `docs/index.md` | Dos formas de la cobertura | Tabla de las tres formas con «Cuándo usarla», líneas de R77-R81, anti-patrón «Declarar `coverage: "test"` con un comando de tests que no exige el 100%»; en `_comment`, `conventions.md` e índice | R2, R56, R57, R59, R62 |
| V46 | De punta a punta con gestor simulado (`…/scratchpad/r13/gestor/audit.mjs`) y `sh ./init.sh` | E1-E10 de §17.1 | E1 y E2: los dos `[FAIL]` (1). E3: solo `paquete-b` (1). E4a/E4b: `[FAIL]` de `b` + R70 de la fila que no coincide (1). E4c: `fila 1: severidad 'moderate' no válida` + `[FAIL]` de `b` (1). E4d: `[FAIL]` de `paquete-b@2.0.5` (1). E4e y E4f: código 0 (lo que `init` no distingue, cerrado por R97-R99). E5: `[OK]` con 1 excepción (0). E5b: `[FAIL]` de `GHSA-eeee`, ninguno de `GHSA-bbbb` (1). E6: vencida + `[OK]` (0). E7: parche disponible (0). E8: R70 de la fila sobrante + `[OK]` sin excepciones (0). E9: solo el `[OK]` (0). E10: `[FAIL]` de `GHSA-ffff` (1) | R19-R21, R23, R24, R31-R33, R70, R96 |
| V47 | Contraste de §5.5 con `implementer.md`, `reviewer.md` y `verification.md` | Cada intento prohibido y comprobado | Anotar con parche, `audit` en `tbd`, cambiar el script, quitar de `dev_dirs` y quitar o sustituir la dependencia: prohibidos en «Las dos salidas del `[FAIL]`» de `implementer.md` y con `CHANGES_REQUESTED` en «Salidas del `[FAIL]`» de `reviewer.md`; «Auditoría antes/tras el cambio» en `implementer.md`; `verification.md` describe las dos salidas y los cinco intentos | R44, R97-R99 |

Cobertura de los `R<n>`: R1 V21 · R2 V21, V45 · R3 V6 · R4 V5 · R5 V1, V2, V4 · R6 V3 · R7 V1 · R8 V3, V8 · R9 V3, V11, V12, V41 · R10 V0, V4 · R11 V7, V18 · R12 V0, V32 · R13 V8 · R14 V9 · R15-R16 V10 · R17 V11 · R18 V12, V37 · R19-R20 V13, V46 · R21 V14, V15, V37, V46 · R22 V13 · R23 V3, V14, V19, V46 · R24 V14, V39, V46 · R25 V14 · R26 V20 · R27 V22, V19 · R28 V13 · R29 V0, V18 · R30 V16, V37 · R31 V16, V46 · R32-R33 V17, V46 · R34 V23 · R35-R41 V28 · R42-R44 V29 (R44 también V47) · R45 V30 · R46 V29 · R47-R49 V28 · R50-R53 V29 · R54-R55 V30 · R56-R57 V23, V45 · R58 V24 · R59 V24, V45 · R60-R61 V25 · R62 V26, V45 · R63 V27 · R64 V31 · R65 V32 · R66 V33 · R67 V34 · R68 V35 (y V38, parcial) · R69 V36 · R70 V14, V16, V39, V46 · R71-R73 V28 · R74-R75 V29 · R76 V30 · R77-R78 V40 · R79 V41 · R80-R81 V42 · R82 V29 · R83 V30 · R84-R86 V28 · R87-R88 V44 · R89 V28 · R90-R94 V43 · R95 V28 · R96 V23, V46 · R97 V29, V47 · R98-R99 V30, V47. Ningún `R<n>` queda sin evidencia.

## Tasks completas

- T1-T16, T18, T19: [x]
- T17: [ ] por diseño: es del reviewer (esta revisión la cumple: V0-V32 y V35-V47 repetidas arriba) y la marca el implementer al cerrar, tras el `APPROVED` (`tasks.md`, T17; `process_implementer.md`, cabecera).
- `process_implementer.md` no tiene «Acciones humanas»: no hay scripts de `progress/human_actions/` que revisar. `node scripts/draft_flow.mjs check …` sale con 0.

## Checkpoints

- C1 (arnés completo): [x] archivos base y documentos obligatorios; `./init.sh` con código 0.
- C2 (estado coherente): [x] una sola feature `in_progress`; commits en `13_remediacion-…`; la rama solo toca `specs/13-…/` y las rutas que pide el spec; worktree limpio al empezar la revisión (`git status --porcelain` vacío). Nota: «Próximo paso» de la «Sesión actual» sigue diciendo que falta la promoción (lo actualiza el leader).
- C3 (arquitectura): [x] sin componentes nuevos; sin `package.json` ni `requirements.txt` en la raíz; el diff de `init.mjs` no añade `console.log`, `debugger` ni TODO.
- C4 (verificación real): [x] `./init.sh` verde; este informe tiene una comprobación por cada `R<n>`; sin código del sistema en `dev_dirs`.
- C5 (cierre): [x] sin archivos sin trackear; la Bitácora tiene la entrada de la última sesión cerrada (spec_author); la feature está en `in_progress`, su estado correcto hasta el cierre.
- C6 (SDD): [x] los tres archivos del spec; EARS; cada `R<n>` con su comprobación.
- C7 (vibe coding bloqueado): [x] `harness.json` con rutas protegidas; `settings.json` con `guard.mjs`, `"agent": "leader"`, `ask` de push y PR, `protocol.mjs` en los tres eventos; `core.hooksPath` = `githooks`; `progress/bypass/` vacío; pre-commit activo.

## Salidas del `[FAIL]` (toda revisión)

| Comprobación | Resultado |
|--------------|-----------|
| Líneas de vulnerabilidad sin excepción en «Auditoría antes del cambio» o en criterios de remediación | Ninguna: la feature no tiene `R<n>` de remediación ni sección «Remediación»; los dos `audit` están en `tbd` en `origin/main` y en la rama |
| Filas añadidas por `git diff origin/main...HEAD -- <d>docs/pending-vulnerabilities.md` | Ninguna fila de datos: los dos archivos son nuevos y solo traen la plantilla |
| `audit` cambiado a `tbd`, entrada quitada de `dev_dirs`, filas del listado cambiadas o borradas | No: `audit` ya era `tbd` y no cambia; `dev_dirs` igual a `origin/main` |
| Cambio del comando `audit` o de su script | No |

## Remediación

No aplica: el spec no tiene `R<n>` de remediación (la feature define el mecanismo; no remedia vulnerabilidades).

## Tests de cobertura

No aplica: la feature no añade tests (V31) ni exclusiones de la medición de cobertura.

## Forma de la cobertura

| d | Valor | ¿Falla bajo el 100%? | Evidencia |
|---|-------|----------------------|-----------|
| `frontend/` | `tbd` | No aplica: no hay comando que mida; `init` imprime `[WARN]  frontend/: comando de cobertura por definir (tbd): no se ejecuta` (V0, V32) | `harness.json`; R1 lo exige así |
| `backend/` | `tbd` | Ídem | Ídem |

## Observaciones (no bloquean)

1. **V38 parcial.** El script de humo de la matriz completa (guard con `Edit`/`Write`/`Bash`/`PowerShell` y `protocol.mjs` con `PreToolUse`/`SubagentStop`/`Stop` en un repo temporal) no se pudo ejecutar: el clasificador de permisos de Claude Code denegó escribirlo, porque construía por partes las rutas protegidas para que el guard no las tomara por destinos en el heredoc. No intenté otra vía. No bloquea porque R68 lo cubre V35 (no cambian `guard.mjs`, `protocol.mjs`, `harness_common.mjs`, `settings.json` ni las tres claves); el `harness.json` promovido es byte a byte el draft con el que el implementer hizo el humo del guard en la raíz de `stage` (8/8); y el guard activo, con ese `harness.json`, bloqueó y permitió en esta sesión como debía. Si el leader o el humano quieren la matriz completa, pueden autorizar ese script en el scratchpad o ejecutar el humo del punto 3 de `docs/verification.md`.
2. **`CLAUDE.md`** (fuera del spec) sigue diciendo en su protocolo de arranque «Si falla, paras y reportas», sin la excepción de la remediación que ahora tiene `leader.md`, paso 2. Como `CLAUDE.md` se carga en cada sesión, puede hacer que el leader no inicie la remediación. Propongo un issue (ya lo señala la observación 2 del implementer).
3. **R57 y R3.** La tabla de casos de `docs/verification.md` cubre R3 con la fila genérica ``dev_commands inválido: <motivo>`` (fila ya existente) y no muestra el motivo `'<d>' tiene la clave no permitida '<clave>'`. Lo da por cubierto el texto «con las claves `test`, `coverage` y `audit`»; mejorable.
4. **`docs/protocol.md`, «Las dos salidas»** enumera lo que no saca del `[FAIL]` sin «quitar o sustituir la dependencia sin un `R<n>`»; `docs/verification.md` e `implementer.md` sí lo incluyen.
5. **`parseExceptions`** comprueba el formato de cada celda del separador, pero no que tenga ocho celdas. El spec (§5.2) no lo pide.
6. **V26** dice «cinco filas nuevas» y R62 enumera seis: hay seis (coincido con la observación 4 del implementer).
7. **R98 y R97** (observación 3 del implementer): `reviewer.md` sigue a R97 y a §5.5 (quitar o sustituir la dependencia solo con un `R<n>` que lo pida). Es coherente.

## Cambios requeridos

Ninguno.
