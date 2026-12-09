# Implementación — feature 13-remediacion-automatica-de-vulnerabilidades-y-cobertura-100-de-tests

**Resultado:** done

Vuelta 1/3. Ámbito harness: sin tests; la evidencia son las comprobaciones de
`design.md` §17. **Feature cerrada** tras el `APPROVED` (sección «Cierre»). Las
secciones que siguen a «Cierre» son las de la implementación, anteriores a la
promoción del draft, y se conservan como evidencia.

## Cierre

- Veredicto: `APPROVED`, vuelta 1/3 (`process_reviewer.md`).
- T17 marcada: T1-T19 en `[x]`.
- `node scripts/draft_flow.mjs check 13-remediacion-automatica-de-vulnerabilidades-y-cobertura-100-de-tests`:
  `sin cambios pendientes`, código 0. Después se borró
  `specs/13-remediacion-automatica-de-vulnerabilidades-y-cobertura-100-de-tests/draft/`
  (siete `.draft`).
- No existe `progress/human_actions/13-remediacion-automatica-de-vulnerabilidades-y-cobertura-100-de-tests/`:
  ningún script que borrar.
- `status` → `done` en `feature.json`.
- `history.md`: entrada de cierre al final de la Bitácora, con las 14
  intervenciones del humano copiadas literalmente (comprobado con `diff` contra la
  versión de `HEAD`: idénticas), y «Sesión actual» devuelta a la plantilla.
- Las observaciones no bloqueantes del review no se corrigen (instrucción del
  leader).
- Sin commit: queda para el leader (con `Closes #13`).

Salida de `./init.sh` tras el cierre (código 0, extracto):

```text
[OK]    docs/index.md: 124 enlaces locales apuntan a archivos existentes
[OK]    13 features válidas en specs/*/feature.json
          110  done         13-remediacion-automatica-de-vulnerabilidades-y-cobertura-100-de-tests
[WARN]  frontend/: comando de tests por definir (tbd): no se ejecuta
[WARN]  frontend/: comando de cobertura por definir (tbd): no se ejecuta
[WARN]  frontend/: comando de auditoría por definir (tbd): no se ejecuta
[WARN]  backend/: comando de tests por definir (tbd): no se ejecuta
[WARN]  backend/: comando de cobertura por definir (tbd): no se ejecuta
[WARN]  backend/: comando de auditoría por definir (tbd): no se ejecuta
[OK]    Entorno listo. Puedes empezar a trabajar.
```

## Archivos

**Draft** (`specs/13-remediacion-automatica-de-vulnerabilidades-y-cobertura-100-de-tests/draft/`):

| Destino | Cambio |
|---------|--------|
| `scripts/init.mjs` | Tipo `coverage` y forma `coverage: "test"`, informe de auditoría por `HARNESS_AUDIT_REPORT`, listado de pendientes y avisos; exporta `parseExceptions`, `auditReportError`, `findException`, `unmatchedExceptions` |
| `harness.json` | `coverage: "tbd"` en los dos proyectos y `_comment` |
| `.github/workflows/harness.yml` | Nombre y comentario del paso de `init` |
| `.claude/agents/leader.md` | Remediación de vulnerabilidades, excepción en el arranque, puerta del Caso B |
| `.claude/agents/spec_author.md` | Remediación: versión de destino y excepciones |
| `.claude/agents/implementer.md` | Dependencias, vulnerabilidades y cobertura |
| `.claude/agents/reviewer.md` | Salidas del `[FAIL]`, remediación, tests y forma de la cobertura (pasos 5-9 renumerados) |

**En su sitio:** `docs/{protocol,verification,specs,structure,architecture,index}.md`,
`AGENTS.md`, `README.md`, `frontend/docs/{infrastructure,conventions}.md`,
`backend/docs/{infrastructure,conventions}.md`.

**Nuevos:** `frontend/docs/pending-vulnerabilities.md`,
`backend/docs/pending-vulnerabilities.md`.

## Draft de enforcement

Salida de `node scripts/draft_flow.mjs check 13-remediacion-automatica-de-vulnerabilidades-y-cobertura-100-de-tests` (código 1):

```text
[PEND]  .claude/agents/implementer.md (modificado)
[PEND]  .claude/agents/leader.md (modificado)
[PEND]  .claude/agents/reviewer.md (modificado)
[PEND]  .claude/agents/spec_author.md (modificado)
[PEND]  .github/workflows/harness.yml (modificado)
[PEND]  harness.json (modificado)
[PEND]  scripts/init.mjs (modificado)
```

Raíz de verificación (`stage`, con el draft final):
`C:\Users\rogar\AppData\Local\Temp\claude\s\379930963034\scratchpad\stage13-final`.
Arneses (fuera del repo, no se versionan), en
`C:\Users\rogar\AppData\Local\Temp\claude\s\379930963034\scratchpad\v13\`:
`verificar.mjs <raíz>` (V0-V8, V10-V21, V37, V39-V42, V46: 27 comprobaciones, 0 sin
cumplir) y `extra.mjs <repo> <raíz>` (V35 y humo del guard).

Humo del guard en la raíz de `stage` (adelanto de V38, que se repite tras la
promoción): con `Edit`, `Write`, `Bash` y `PowerShell`, escribir `scripts/init.mjs`
como leader sale con 2 y escribir `specs/<name>/history.md` sale con 0 (8/8).

## Comprobaciones (design.md §17)

`<c>` = `cat '<scratch>/X.json' > "$HARNESS_AUDIT_REPORT"`. «Ejecución» es
`node scripts/init.mjs` en la raíz de `stage` (V46: `sh ./init.sh`).

| V | Comando o inspección | Esperado | Obtenido | R |
|---|----------------------|----------|----------|---|
| V0 | Ejecución sin cambios | Código 0, 6 `[WARN]` `tbd`, sin mención al listado | Igual: 6 `[WARN]` (tests, cobertura, auditoría × 2), código 0 | R10, R12, R29 |
| V1 | `F.coverage = "exit 0"` | `[OK]` de cobertura | `[OK]    frontend/: cobertura al 100% (exit 0)`, código 0 | R5, R7 |
| V2 | `coverage` que comprueba cwd, `$#` y stdin | `[OK]` | `[OK]` de cobertura | R5 |
| V3 | `test` falla, `coverage` sale 2, `audit` vacío | Tres líneas en orden con cola, código 1 | `los tests fallaron (código 1)`, `la cobertura no llega al 100% o no se pudo medir (código 2)` + `\| cov-h13`, `[OK]` de auditoría; código 1 | R6, R8, R9, R23 |
| V4 | `coverage` `TBD`; inexistente; bucle con tiempo 2 s | `[WARN]` 0; 127 y tiempo con código 1 | Las tres líneas exactas; códigos 0, 1, 1 | R5, R10 |
| V5 | `F` sin `coverage` | `[FAIL]` de no declarado | `dev_commands no declara 'coverage' para 'frontend/' (declara un comando, "tbd" o "test")`, código 1 | R4 |
| V6 | Clave `lint` y `B.test` con marca | `[FAIL]` y nada ejecutado | `'frontend/' tiene la clave no permitida 'lint'`, sin marca, código 1 | R3 |
| V7 | Entrada `web/` inexistente | Una sola línea de `web/` | `[WARN]  web/: el proyecto no existe todavía: no se ejecutan sus tests, su cobertura ni su auditoría`, sin marca (código 1 por los documentos obligatorios que faltan en `web/`) | R11 |
| V8 | `--summary` en verde y con cobertura roja | `[harness] init OK`; `[FAIL]` y código 1 | Igual en ambos | R13 |
| V9 | `git diff --no-index` del workflow con su draft | Solo nombre y comentario del paso de `init` | Solo esas líneas; pasos: checkout, setup-node, `node scripts/init.mjs`, `harness_gate.mjs` | R14 |
| V10 | `audit` que guarda la ruta y exige que no exista | Absoluta, con `/`, `/report.json`, fuera de la raíz, borrada | `C:/Users/rogar/AppData/Local/Temp/harness-audit-*/report.json`; el directorio no existe tras `init` | R15, R16 |
| V11 | `audit` sale 3 | `[FAIL]` de no completada con cola | Línea exacta + `\| audit-h13`, sin líneas de vulnerabilidad, código 1 | R9, R17 |
| V12 | 9 informes no válidos | Motivo de §4.3 de cada uno | Los 9 motivos exactos, código 1 | R9, R18 |
| V13 | `mix.json` sin listado | `[FAIL]` de `paquete-a` y `paquete-b` | Las dos líneas; nada de `c` ni `d`; sin mención al listado; código 1 | R19, R20, R22, R28 |
| V14 | `mix.json` con `ab.md` y ruido en la salida | Sin `[FAIL]`, aviso de parche, `[OK]` con 2 | Igual; la salida del comando no se muestra; código 0 | R21, R23, R24, R25, R70 |
| V15 | Fila de `paquete-a` con versión `0.9.0` | `[FAIL]` solo de `a` | Igual (y la línea de excepción sin vulnerabilidad de esa fila); código 1 | R19, R21 |
| V16 | 6 listados no válidos | Un `[FAIL]` con el motivo; ninguna excepción | 7 columnas, `Motivo` vacío, `moderate`, `2026-02-30`, sin encabezado y sin separador: motivo exacto, `[FAIL]` de `a` y `b`, sin avisos, código 1 | R30, R31, R70 |
| V17 | `Revisión` 2000-01-02, hoy, ayer | Aviso en a y c; sin aviso en b; código 0 | Igual; la excepción se sigue aplicando | R32, R33 |
| V18 | Listado roto con `audit` `tbd` y con proyecto inexistente | Sin mención al listado | Sin mención en ambos | R29 |
| V19 | Plantillas del repo con informe vacío | `[OK]` en ambos, sin líneas del listado | Igual, código 0 | R23, R27 |
| V20 | `git grep -nwiE "npm\|npx\|...\|bundler" -- scripts/init.mjs` | Sin salida | Sin salida (código 1) | R26 |
| V21 | `dev_commands` y `_comment` del `harness.json` de `stage` | §3 y las menciones de R2 | Igual | R1, R2 |
| V22 | Lectura de los dos `pending-vulnerabilities.md`; `git ls-files --cached --others --exclude-standard frontend backend` | Plantilla de §5.1; 12 archivos | Título, cita con las dos salidas y el ciclo de vida, `## Vulnerabilidades pendientes`, encabezado exacto sin filas; 12 archivos | R27 |
| V23 | Lectura de `docs/verification.md` | Contenido de §11 | Subsección «Tests, cobertura y auditoría desde `init`» con «Cobertura», «Auditoría: contrato e informe», «Listado de vulnerabilidades pendientes» (columnas, fechas, severidades, coincidencia, vencimiento, ciclo de vida, dos salidas y lo que no saca del `[FAIL]`), tabla de casos con las líneas de §6.4 y anti-patrones | R34, R56, R57, R96 |
| V24 | Lectura de `infrastructure.md` y `conventions.md` (×2); `git grep -n "no lee la salida" -- frontend backend` | §11; sin salida | Contrato con `HARNESS_AUDIT_REPORT`, script adaptador, remisión al listado; cobertura 100% y forma declarada; grep sin salida | R58, R59 |
| V25 | Lectura de `architecture.md`, `README.md`, `structure.md`, `AGENTS.md` | §11 | Cobertura en la fila «Verificación» y el comentario; árbol y párrafo con `pending-vulnerabilities.md` | R60, R61 |
| V26 | Lectura de `docs/index.md`; `./init.sh` | Filas nuevas y modificadas, enlaces válidos | **Seis** filas nuevas (las de R62; V26 dice «cinco») y las de `dev_commands` y `TBD` modificadas; `124 enlaces locales apuntan a archivos existentes` | R62 |
| V27 | Lectura de los comentarios del draft de `init.mjs` (cabecera y sección 5) | Tres tipos, cobertura, informe, listado, avisos | Están | R63 |
| V28 | Lectura de `docs/protocol.md` y del draft de `leader.md` | Lista de §17 | `leader.md`: arranque (pasos 1-3), «Remediación de vulnerabilidades» (cuándo, dónde, criterios literales de §8.3, feature de remediación, incorporación en 6 pasos, autorización en la puerta), «No pases a `in_progress`» en el Caso B. `protocol.md`: sección homónima, T16/T18 en diagrama y tabla, fila de commits, tres puntos de control | R35, R36, R37, R38, R39, R40, R41, R47, R48, R49, R71, R72, R73, R84, R85, R86, R89, R95 |
| V29 | Lectura del draft de `implementer.md` | §9 | Apartado «Dependencias, vulnerabilidades y cobertura» con dos salidas y prohibiciones, subida, «Remediación» con las dos auditorías, `blocked` por líneas no cubiertas, alta, retirada, cobertura, forma | R42, R43, R44, R46, R50, R51, R52, R53, R74, R75, R82, R97 |
| V30 | Lectura del draft de `reviewer.md` | §10 | Secciones «Salidas del `[FAIL]`», «Remediación», «Tests de cobertura», «Forma de la cobertura» y sus tablas en el formato del veredicto | R45, R54, R55, R76, R83, R98, R99 |
| V31 | `git diff --name-only origin/main` y no versionados (los cambios aún no están commiteados) | Ningún archivo de test | Ninguno | R64 |
| V32 | `./init.sh` en el repo | Código 0 y `[OK]    Entorno listo.`; 6 `[WARN]` tras la promoción | Antes de la promoción: código 0, `[OK]    Entorno listo. Puedes empezar a trabajar.`, 4 `[WARN]` (init actual). **Las 6 `[WARN]` quedan para después de la promoción** (V0 ya las muestra en `stage`) | R12, R65 |
| V33 | Esta tabla | Una fila por V con todos los `R<n>` | R1-R99 aparecen en alguna fila | R66 |
| V34 | `process_reviewer.md` | El reviewer repite V0-V32 y V35-V47 | Pendiente del reviewer (T17) | R67 |
| V35 | `extra.mjs` y `git status` | Sin tocar guard, protocol, harness_common ni settings; claves iguales | Ninguno de los cuatro cambia; `protected_paths`, `agent_write_paths` y `dev_dirs` iguales a `origin/main` | R68 |
| V36 | `draft_flow.mjs check` tras la promoción | Código 0, destinos con `Agente: humano` | **Pendiente de la promoción** (hoy código 1, 7 destinos) | R69 |
| V37 | Funciones puras importadas del `init.mjs` de `stage` | Mismos resultados que V12-V17 y V39 | Coinciden | R18, R21, R30, R70 |
| V38 | Humo del hook tras la promoción | Códigos 2 y 0 | **Pendiente de la promoción** (adelanto del guard en `stage`: 8/8) | R68 |
| V39 | `abz.md` con `mix.json`; `ab.md` con informe vacío | Líneas de excepción sin vulnerabilidad en orden | Igual, código 0 | R70 |
| V40 | `coverage = "test"`, `test` que deja marca | Una ejecución, `[OK]` combinado | `tests en verde y cobertura al 100%`; marca con una línea | R77, R78 |
| V41 | `coverage = " TEST "`, `test` sale 3 | `[FAIL]` combinado con cola | Línea exacta + `\| cov-low-h13`, código 1 | R9, R79 |
| V42 | `coverage = "test"` con `tbd`, inexistente y tiempo | Líneas con `tests y cobertura` | Las tres exactas; códigos 0, 1, 1 | R80, R81 |
| V43 | Lectura del draft de `spec_author.md` | §8.5 | Sección «Remediación de vulnerabilidades» y ampliación del relanzamiento y del paso 2 | R90, R91, R92, R93, R94 |
| V44 | Lectura de `docs/specs.md` | Filas modificadas | «Una feature a la vez» con la excepción; `acceptance` con criterios de remediación | R87, R88 |
| V45 | Lectura de `verification.md`, `conventions.md` (×2), `_comment`, `index.md` | Dos formas de la cobertura | Están, con las líneas de R77-R81 y el anti-patrón de `test` sin umbral | R2, R56, R57, R59, R62 |
| V46 | De punta a punta con gestor simulado, `sh ./init.sh` | E1-E10 de §17.1 | E1, E2: dos `[FAIL]` (1). E3: solo `b` (1). E4a-E4d: sigue el `[FAIL]` de `b` (1). E4e, E4f: código 0 (lo que `init` no distingue). E5: `[OK]` con 1 excepción (0). E5b: `[FAIL]` de `GHSA-eeee` (1). E6: vencida (0). E7: parche disponible (0). E8: sin vulnerabilidad (0). E9: solo `[OK]` (0). E10: `[FAIL]` nuevo (1) | R19, R20, R21, R23, R24, R31, R32, R33, R70, R96 |
| V47 | Contraste de §5.5 con `implementer.md`, `reviewer.md` y `verification.md` | Cada intento prohibido y comprobado | Anotar con parche, `audit` en `tbd`, cambiar el script, quitar de `dev_dirs` y quitar la dependencia: prohibidos en «Las dos salidas del `[FAIL]`» y con `CHANGES_REQUESTED` en «Salidas del `[FAIL]`»; las dos auditorías en `implementer.md`; las dos salidas en `verification.md` | R44, R97, R98, R99 |

## Después de la promoción

Quedan V32 (las 6 `[WARN]` en el repo), V36 (`check` en 0 y destinos con
`Agente: humano`) y V38 (humo del hook, incluido `protocol.mjs`). T17 es del
reviewer. R69 pide `check` en 0 antes de la revisión: se cumple con la promoción.

## Plan de commits del leader (design.md §13)

1. El del `implementer` (draft y documentos).
2. El de la promoción (`Agente: humano`).
3. El del `reviewer`.
4. El de cierre, con `Closes #13`.

## Observaciones para el reviewer y el leader

1. **Línea de resumen de `init`.** R36 y R71 hablan de «todas las líneas
   `[FAIL]`», pero `init` añade siempre `[FAIL]  Entorno NO está listo. …` cuando
   algo falla. `leader.md` y `protocol.md` dicen que esa línea no cuenta; sin eso
   la remediación no se iniciaría nunca.
2. **`CLAUDE.md` no está en el spec** y su protocolo de arranque sigue diciendo
   «Si falla, paras y reportas», sin la excepción de la remediación que ahora tiene
   `leader.md`. No lo he cambiado; conviene decidir si merece un issue.
3. **R98 y R97.** R97 admite quitar o sustituir una dependencia si un `R<n>` lo
   pide; R98, leído literalmente, solo admite las dos salidas. `reviewer.md` sigue
   a R97 y `design.md` §5.5 y §8.6: válido solo con ese `R<n>`.
4. **V26** dice «cinco filas nuevas»; R62 y §11 enumeran seis, y son las que hay.
5. **Dos falsos positivos del guard** durante la sesión, sin escritura real fuera
   de mi lista: un `echo` con el texto `->` (leído como redirección) y un heredoc
   de Python que mencionaba `harness.json`. En el primero repetí sin el texto
   decorativo; en el segundo edité el draft con `Edit`. Sin `HARNESS_BYPASS`.

## Salida de `./init.sh` en el repo (antes de la promoción)

```text
[OK]    docs/index.md: 124 enlaces locales apuntan a archivos existentes
[WARN]  frontend/: comando de tests por definir (tbd): no se ejecuta
[WARN]  frontend/: comando de auditoría por definir (tbd): no se ejecuta
[WARN]  backend/: comando de tests por definir (tbd): no se ejecuta
[WARN]  backend/: comando de auditoría por definir (tbd): no se ejecuta
[OK]    Entorno listo. Puedes empezar a trabajar.
```
