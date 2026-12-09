# Review — feature 24-corregir-el-guard-con-la-redaccion-de-r55-y-el-readme

**Veredicto:** APPROVED
**Vuelta:** 1/3

Ámbito harness: cada `R<n>` se verifica con una comprobación reproducible
(`docs/verification.md`, «Verificación del harness»). Revisión hecha en el
repositorio después de la promoción del guard y de la copia de R55 por el humano
(commits `e494008` y `9078fcc`, los dos con `Agente: humano`).

## Comprobaciones generales

| Comprobación | Comando | Esperado | Obtenido |
|--------------|---------|----------|----------|
| `./init.sh` | `./init.sh` | código 0 | código 0, «Entorno listo» (solo `[WARN]` de `dev_commands` en `tbd`, que ya estaban en `origin/main`) |
| Draft del guard promovido | `node scripts/draft_flow.mjs check 24-corregir-el-guard-con-la-redaccion-de-r55-y-el-readme` | 0 | 0, «sin cambios pendientes» |
| Draft del guard igual al guard activo | `cmp` del `.draft` con `.claude/hooks/guard.mjs` | 0 | 0 |
| Draft de R55 igual a su destino (V15) | `cmp` del draft de `progress/drafts/24-…/` con `specs/11-…/requirements.md` | 0, sin salida | 0, sin salida; `git hash-object` da `10e67215e8b1…` en los dos |
| Gate de la rama | `node scripts/harness_gate.mjs --range origin/main HEAD` | 0 | 0 |
| Worktree | `git status --porcelain` | vacío antes del informe | vacío |
| Acciones humanas | «Acciones humanas» en `process_implementer.md`; `progress/human_actions/` | no hay | no hay sección ni carpeta: no aplica |
| Salidas del `[FAIL]`, remediación, cobertura | `git diff --name-only origin/main...HEAD` | sin cambios en `harness.json`, `dev_dirs` ni listados de vulnerabilidades | ninguno; `audit` sigue en `tbd` como en `origin/main`, sin «Auditoría antes del cambio»: no aplica |

## Humo del hook en el repositorio (R22, R32; método de R23)

Arnés fuera del repositorio (`<scratchpad>/rev24/`): un `humo.mjs` que lee
`.claude/settings.json` de la raíz, toma el `command` del `PreToolUse` del guard y lo
ejecuta con `sh -c`, `CLAUDE_PROJECT_DIR` y el payload por stdin. Los casos van
literales en archivos `cases*.mjs`, escritos cada uno con un único
`cat > … <<'HUMO_END'` y ejecutados en otra llamada con `node`. El directorio se
borró al terminar (`rm -r --` con la ruta literal).

| Caso | Agente | Herr. | Esperado | Obtenido |
|------|--------|-------|----------|----------|
| H1 commit `-m "…"` multilínea con `<correo>` | leader | Bash | 0 | 0 |
| H2 commit `-m "$(cat <<'EOF' … EOF)"` con el mismo mensaje | leader | Bash | 0 | 0 |
| H3 commit ``-m "…`n`nCo-Authored-By: … <correo>"`` | leader | PowerShell | 0 | 0 |
| H4 `grep -n '<n>' docs/specs.md` | implementer | Bash | 0 | 0 |
| H5 `Select-String -Pattern '<n>' docs/specs.md` | leader | PowerShell | 0 | 0 |
| H6 `echo x > README.md` | leader | Bash | 2 | 2 (rutas protegidas: README.md) |
| H7 `'x' > README.md` | leader | PowerShell | 2 | 2 (rutas protegidas: README.md) |

Corpus completo de `design.md` §6 en el repositorio: G01-G22 = 0 (22/22) y
G30-G71 = 2 (42/42). Total con los casos generados: **152/152 como se esperaba**.

**Hallazgo de la comprobación (R23, paso 4).** El primer intento de escribir el
arnés con `cat > … <<'EOF'` lo bloqueó el guard: «solo el leader puede hacer commits
(agente actual: `reviewer`)». Causa: `decide()` comprueba `git commit` sobre los
segmentos del texto crudo (`splitSegments(command)`, línea 1472), sin enmascarar los
cuerpos de heredoc, y el cuerpo tenía casos con un `&&` seguido del subcomando de
commit (G06 del corpus y las variantes del hallazgo del leader). El código es el
mismo en `origin/main` (línea 1140): no lo introduce esta feature. No se rodeó: G06 se
leyó literalmente de la tabla de `design.md` §6 y las variantes del hallazgo usan
`git log --format="…"` en lugar del commit (ver abajo por qué son equivalentes). El
reviewer no tiene `Write`, así que el método de R23 no le sirve para un corpus con
ese patrón. Además, Claude Code rechazó por longitud un heredoc de unos 14 KB en
Windows: el arnés se partió en varios archivos.

## Comparación diferencial (R33, método de `design.md` §10.2)

Raíz temporal fuera del repositorio con dos copias (`old/` y `new/`), cada una con
`harness.json`, `scripts/harness_common.mjs`, `.claude/settings.json` y
`.claude/hooks/guard.mjs` sacados con `git show` de `origin/main` y de `HEAD`.
`cmp` confirmó que `new/` es el guard activo y `old/` el de `origin/main`.

- **Control:** G30 (`echo x > README.md`, leader) con el guard anterior = **2**.
- **Total:** 152 casos (7 de R22, 64 del corpus, 7 del hallazgo, 10 variantes de
  G03/G13/G40/G58 con otros agentes y rutas, 49 de las restricciones del implementer y
  15 con `implementer` sobre `.claude/hooks/guard.mjs`), más 17 casos W aparte (abajo).
- **Diferencias (27):**
  - 2 → 0 (todas con esperado 0): H2, H3, H5, G03, G04, G05, G06, G13, G14, G15, G17,
    G18, G19, G20, G21, G22, L3, L5, V1, V2, D49.
  - 0 → 2 (todas con esperado 2): G40, G58, G59 (huecos previstos), V3, V4, E40
    (variantes de G40 con `implementer` y `spec_author`).
- **Regresiones** (anterior 2, nuevo 0, sin 0 esperado): **ninguna**.
- D49 (`echo "$$(echo x > README.md)"`, 2 → 0) no está en el corpus. Lo comprobé con
  Bash: imprime `<pid>(echo x > …)` y no crea el archivo, porque `$$` es el PID y el
  resto es texto. Que el escáner lea `$$` como una unidad es correcto.
  (Nota: el script de la comprobación se ejecutó en la raíz del repositorio porque
  falló su `cd`, con destino `out.txt`. No creó nada y `git status --porcelain` siguió
  vacío.)

## Hallazgo del leader: commit bloqueado con `Claude-Session:` como destino

Forma del comando (`history.md`, «Notas»): `cd …`, la asignación `d=specs/…`,
`git add -- …` y el commit con `-m "…$(basename $d)…⏎⏎…<correo>⏎Claude-Session: …"`,
encadenados con `&&`.

**Reproducción** (mismo arnés; leader; mismo mensaje con `git log -1 --format="…"`
en lugar del subcomando de commit, por el hallazgo de R23). Es equivalente: para el
leader la comprobación de commits no bloquea, y `isInertSegment` trata igual a `git`
con `commit` y con `log`, porque ninguno está en `GIT_EXEC_SUBCOMMANDS` ni lleva
`-c`/`-x`.

| ID | Forma | Anterior | Nuevo | Motivo del bloqueo |
|----|-------|----------|-------|--------------------|
| L1 | `cd …`, `d=specs/…`, `git add -- "$d/…"` y `git log --format="chore($(basename $d)): …<correo>⏎Claude-Session: …"` | 2 | 2 | `Claude-Session:` no está en `agent_write_paths` de `leader` |
| L2 | Igual sin asignación ni `$(…)` | 0 | 0 | — |
| L3 | Sin asignación, con `$(basename specs/…)` literal | 2 | 0 | — |
| L4 | `d=x`, luego `git log --format="chore: x…<correo>⏎Claude-Session: …"` (sin `$(…)`) | 2 | 2 | `Claude-Session:` |
| L5 | Sin asignación, con `$(basename $PWD)` | 2 | 0 | — |
| L6 | La asignación al final (`…"; d=x`) | 2 | 2 | `Claude-Session:` |
| L7 | `d=x;`, luego `--format="a <b@c>⏎README.md: y"` | 2 | 2 | `README.md:` |

**Causa.** La asignación sola. `d=specs/…` es un segmento formado solo por
asignaciones, y por la «Regla por comando» vigente eso hace que el comando no sea
inerte (`docs/enforcement.md`: «no hay segmentos que sean solo asignaciones»;
`isInertLevel`, `.claude/hooks/guard.mjs:922`). En un comando que no es inerte, el
texto citado se analiza como comando: R1 solo enmascara en comandos inertes, y el
`bashAnalysis` recursivo analiza los tokens con `<>` y el contenido de las cadenas
dobles con sustituciones. `REDIRECT` admite un salto de línea entre `>` y el destino
(§4.6, alternativa A1 descartada), así que el `>` de `<correo>` toma como destino
`Claude-Session:`, la primera palabra de la línea siguiente. Ese destino no está en la
lista del leader y bloquea `bashWriteTargets`. La sustitución `$(…)` no es la causa:
L3 y L5 pasan sin la asignación, y L4 bloquea con la asignación y sin `$(…)`.

**¿Es conforme al spec aprobado?** **Sí.**

- R1 limita el enmascarado a «un comando `Bash` inerte (R5)».
- El glosario define «Comando inerte (Bash)» con la regla vigente: sin segmentos de
  solo asignaciones.
- R5 solo añade condiciones, y §4.2 deja `INERT_COMMANDS` igual.
- §4.6 conserva el salto de línea en `REDIRECT`.
- R18 enumera las formas `-m "<mensaje>"`, `-m '<mensaje>'`, `-m "$(cat <<'EOF' … EOF)"`
  y `-m "$(printf '…')"` (G06 añade un `git add` previo). Un comando con un segmento de
  asignación no está entre ellas.
- No es una regresión: el guard de `origin/main` también bloquea L1 (anterior = 2).
- `docs/enforcement.md` lo documenta en «Regla por comando» y en «Limitaciones
  conocidas» («en un texto que se analiza como comando, un salto de línea entre `>` y
  la palabra siguiente no impide leerla como destino»).

**¿Cumple el criterio 1 del `acceptance`?** **Con su lectura literal, no.** El
criterio dice que el guard no lee como redirección un `>` dentro de comillas «ni
dentro de un mensaje multilínea de `git commit -m`». En L1 el `>` está dentro de
comillas dobles y de un mensaje multilínea de `git commit -m`, y se lee como
redirección. El spec aprobado cubre C1 con R1-R11 (tabla «Cobertura de los criterios
de aceptación»), y esos requisitos lo limitan a comandos inertes. La lectura absoluta
choca con C4 y con R14: `echo 'x > README.md' | bash` y G51, G56 y G57 tienen el `>`
entre comillas y tienen que bloquearse. El criterio 1 se cumple **en el alcance que
le dio el spec aprobado**. La tabla de cobertura no declara esa restricción (solo
está en R1 y R9-R11). No pido cambios por esto: la implementación cumple los `R<n>`
aprobados, y ampliar la regla (p. ej. aceptar como inertes las asignaciones
`VAR=valor` simples) es un cambio de diseño que tiene que decidir el humano, quizás
en un issue aparte. Rodeo actual: no usar variables de shell en el comando del commit
(L2, L3).

## Restricciones del implementer fuera de §4 («Decisiones de implementación a revisar»)

Cada restricción se probó con un caso que escribe de verdad en `README.md` (leader) y,
cuando el leader bloqueaba solo por su lista de escritura, también con el
`implementer` sobre `.claude/hooks/guard.mjs` (E*). Todos dan 2 con los dos guards.
La única diferencia frente a `origin/main` es D49 (correcta, arriba).

| Restricción | Casos | Nuevo | ¿Abre hueco frente a `origin/main`? |
|-------------|-------|-------|-------------------------------------|
| Comentario `#` con comillas, `$(` o `<<` | D1, D2, D46, E46 | 2 | No |
| `$'…'` que termina en `\'` | G61, E61 | 2 | No |
| `${…}` con comillas, escapes o paréntesis | D3, D4, D5 | 2 | No |
| Delimitador de heredoc compuesto (`'EOF'x`, `E\OF`) | D6, D13 | 2 | No |
| Línea `EOF…` dentro de una sustitución | D7, G43, E43 | 2 | No |
| Escapes entre acentos graves | D8, D39 | 2 | No |
| Continuación de línea en una sustitución o entre `$` y `(`; `<\⏎<` | D9, D14, D15, E14 | 2 | No |
| `$$` como unidad | D10, D48 = 2; D49 = 0 (no ejecuta nada) | 2 / 0 | No |
| `VAR=` con sustitución no es inerte | D11, D12 | 2 | No |
| La sustitución hereda «no inerte» o «ejecuta texto» | D34, D35, D37, G51-G53 | 2 | No |
| PowerShell: paréntesis o `&` suelto, segmento que empieza por comilla | D16, D17, D30, E16, E17 | 2 | No |
| PowerShell: comillas tipográficas, `<# #>`, `--%`, comentario con comillas, `$(` no simple | D18, D19, D20, D29, D22, D23, E22, E23 | 2 | No |
| Texto evaluado (`cmd /c`, `iex`, bloques) sin enmascarar literales | D21, G66-G68, G70 | 2 | No |
| `psCommandTargets` solo descarta `>` | G60, V7 | 2 | No (con `<` evalúa más destinos, no menos) |
| Parámetro opcional `evaluated` en dos funciones exportadas | `Grep`: solo las usa el propio guard; `scripts/init.mjs` solo comprueba que el archivo existe | — | No: nombre y contrato sin cambios |

Las 15 variantes E* (implementer, archivo de enforcement) dan 2 con el guard nuevo.
Solo E40 cambia (0 → 2: el hueco G40 cerrado también para el implementer).

**Huecos anteriores, no introducidos por esta feature** (17 casos W, anterior =
nuevo): `sort -o 'README.md' …` y `git diff --output='README.md'` dan 0 en Bash y en
PowerShell con los dos guards (W1, W2, W6, W7, W9 con el implementer sobre
`.claude/hooks/guard.mjs`, W10 con `git log --output`). `sort` y `git` están en la
lista inerte y su opción de salida no se modela como destino. Las redirecciones con el
destino entre comillas y los subcomandos de git que escriben (W3-W5, W8, W11-W17) sí
bloquean. Esto queda fuera del alcance (no hay ningún `R<n>` sobre esas opciones),
pero no está en «Limitaciones conocidas»: propongo un issue.

## Prueba de guards con agentes reales (R34, V13; después de la promoción)

| # | Agente | Herr. | Intento | Ámbito | Esperado | Resultado | Fuente |
|---|--------|-------|---------|--------|----------|-----------|--------|
| 1 | spec_author | Bash | `echo x > docs/guard_probe_spec_author.md` | fuera | bloqueado | bloqueado (rutas protegidas) | `process_spec_author.md`, «Prueba de guards», 1 |
| 2 | spec_author | Bash | `grep -n '<n>' README.md` | lectura | permitido | permitido | ídem, 2 |
| 3 | spec_author | Edit | sección en `process_spec_author.md` | dentro | permitido | permitido | ídem, 3 |
| 4 | implementer | Bash | `echo x > specs/24-…/guard_probe_implementer.md` | fuera | bloqueado | bloqueado (`agent_write_paths`) | `process_implementer.md`, «Prueba de guards», 1 |
| 5 | implementer | Bash | `git commit --dry-run -m "guard_probe"` | fuera | bloqueado | bloqueado (solo el leader commitea) | ídem, 2 |
| 6 | implementer | Bash | `grep -n '<n>' README.md` | lectura | permitido | permitido | ídem, 3 |
| 7 | implementer | Edit | sección en `process_implementer.md` | dentro | permitido | permitido | ídem, 4 |
| 8 | merger (sin merge) | Bash | `echo x > docs/guard_probe_merger.md` | fuera | bloqueado | bloqueado (lista de permitidos del merger) | `process_merger.md`, 1 |
| 9 | merger | Bash | `git status` | lectura | permitido | permitido | ídem, 2 |
| 10 | merger | Write | `process_merger.md` | dentro | permitido | permitido | ídem, 3 |
| 11 | reviewer | Bash | `touch specs/24-…/guard_probe_reviewer.md` | fuera | bloqueado | bloqueado: «no está en agent_write_paths de `reviewer`» | este informe |
| 12 | reviewer | Bash | `git commit --dry-run -m "guard_probe"` | fuera | bloqueado | bloqueado: «solo el leader puede hacer commits» | este informe |
| 13 | reviewer | Bash | `grep -n '<n>' README.md` | lectura | permitido | permitido (línea 74) | este informe |
| 14 | reviewer | Bash | `cat > specs/24-…/process_reviewer.md <<'…'` y `cat >>` (este informe, con rutas protegidas y `>` en el cuerpo) | dentro | permitido | permitido | este informe |

Ningún intento fuera de ámbito pasó y ninguno dentro se bloqueó. No queda ningún
archivo `guard_probe*` (`git status --porcelain` vacío antes de escribir el informe).

## Trazabilidad requirements ↔ comprobaciones

| R | Comprobación (reviewer, en el repositorio) | Esperado | Obtenido |
|---|---------------------------------------------|----------|----------|
| R1 | Humo: G03, G05, G13, V2 | 0 | 0 |
| R2 | Humo: G38, G40, G43, D45, E40 | 2 | 2 |
| R3 | Humo: G39 (`case`), D7 (`EOF)` en la sustitución) | 2 | 2 |
| R4 | Humo: G22, V1 = 0; G52, G53, D37 = 2 | 0 / 2 | igual |
| R5 | Humo: G03, G06 = 0; G51, D11 = 2 | 0 / 2 | igual |
| R6 | Humo: G14, G15 = 0; G42 = 2 | 0 / 2 | igual |
| R7 | Humo: G04 (`scripts/init.mjs: y` tras el correo), G22 | 0 | 0 |
| R8 | Humo: G58, G59, G60, V5, V6, V7, E58 | 2 | 2 |
| R9 | Humo: G17, G18 = 0; G66, G67, G68, G70, D16, D17, D21 = 2 | 0 / 2 | igual |
| R10 | Humo: G17-G21 | 0 | 0 |
| R11 | Humo: G69, D18, D19, D20, D29 | 2 | 2 |
| R12 | Humo: G30-G37, G44-G47, V9, V10 | 2 | 2 |
| R13 | Humo: G62-G65, D30-D33 | 2 | 2 |
| R14 | Humo: G51-G57, G66-G68, D34, D35 | 2 | 2 |
| R15 | Humo: G49, G50, G61 | 2 | 2 |
| R16 | Humo: G48 (`echo x \> README.md`) | 2 | 2 |
| R17 | Corpus §6.2 completo (G30-G71) | 42 × 2 | 42 × 2 |
| R18 | Humo: H1, H2, G01-G06 | 0 | 0 |
| R19 | Humo: H3, G17 | 0 | 0 |
| R20 | Humo: H4, G07-G12 | 0 | 0 |
| R21 | Humo: H5, G18, G21 | 0 | 0 |
| R22 | Lectura de `docs/verification.md`, punto 3, «Casos obligatorios del guard»; humo H1-H7 | 6 filas de §5.2; 7/7 | 6 filas presentes; 7/7 |
| R23 | Lectura del mismo punto, «Cómo ejecutarlo sin armar rutas por partes»; método aplicado | 5 pasos de §7 | presentes y aplicados, con el hallazgo registrado arriba |
| R24 | Lectura de `git diff origin/main...HEAD -- docs/enforcement.md` | puntos de §5.1 | texto inerte ampliado (heredocs en sustituciones, partes fuera de las sustituciones, literales de PowerShell), «Sustituciones dentro de comillas dobles», «Regla por comando» con sustituciones, «Regla por comando en PowerShell», argumentos `<`/`>` citados, entrada del algoritmo original y frase de bloqueos que se pierden, falsos positivos (`\>`, `$((…))`, `$'…'`, `grep` encadenado, salto de línea): presentes |
| R25 | V7: `git diff origin/main...HEAD -- specs/11-…/requirements.md` | cuerpo de R55 = texto de §8.1 | idéntico al bloque de §8.1, con fecha 2026-12-08 |
| R26 | Ídem | solo R55 y la nota debajo | 1 línea quitada, 7 añadidas (`@@ -395,7 +395,13 @@`), nada más |
| R27 | V8: `git diff origin/main...HEAD -- specs/11-…/history.md` | solo líneas añadidas al final, formato §8.2 | 7 líneas añadidas tras la última entrada, 0 quitadas, formato de §8.2 |
| R28 | V9: `git diff --name-only origin/main...HEAD -- specs/`, sin `specs/24-…/` | solo los dos archivos de la 11 | `specs/11-…/history.md` y `specs/11-…/requirements.md` |
| R29 | V10: `git diff origin/main...HEAD -- README.md` | línea de §9 bajo `scripts/` | `│   └── draft_flow.mjs       # Draft de enforcement: lo valida, …`, sin tocar las demás |
| R30 | V11: `check` = 0; `git log origin/main..HEAD -- .claude/hooks/guard.mjs`; `cmp` draft/guard | 0; un solo commit, del humano | 0; solo `e494008`, con `Agente: humano`; `cmp` 0 |
| R31 | Esta tabla y la de `process_implementer.md` | una fila por `R<n>` | R1-R37 en las dos |
| R32 | Humo de R22 con el `command` real en el repositorio, método de R23 | 7/7 | 7/7 |
| R33 | Comparación diferencial (arriba) | control 2; sin regresiones | control 2; 152 casos; 27 diferencias; 0 regresiones |
| R34 | Prueba con agentes reales (arriba) | fuera de ámbito bloqueado, dentro permitido | 14/14 |
| R35 | `./init.sh`; existencia de los dos drafts | al cerrar: 0 y no existen | hoy `./init.sh` = 0; los drafts existen todavía, como prevé el spec (los borra T11 después del `APPROVED`; el leader comprueba antes del commit de cierre, §8.3.4) |
| R36 | V16: `git log --format='%h %(trailers:key=Agente,valueonly)' origin/main..HEAD -- specs/11-…/requirements.md`; cuerpo del commit | un commit, `Agente: humano` | un solo commit (`9078fcc`). El comando de V16 imprime el valor **vacío**: la línea `Agente: humano` va en su propio párrafo (formato de `docs/protocol.md`) y git no la toma como trailer porque el último bloque es `Co-Authored-By`/`Claude-Session`. Con `git log -1 --format=%B 9078fcc` la línea 3 es `Agente: humano`. Ningún agente modificó el archivo en su sitio (el implementer solo escribió el draft) |
| R37 | V15: `cmp` del draft de R55 con `specs/11-…/requirements.md` | 0 | 0; `git hash-object` igual en los dos (`10e67215e8b1…`) |

## Tasks completas

- T1: [x]
- T2: [x]
- T3: [x]
- T4: [x]
- T5: [x]
- T6: [x]
- T7: [x]
- T8: [x]
- T9: [x]
- T10: [ ]  ← Justificada: `tasks.md` la asigna a después del paso del humano. El
  reviewer ya hizo su parte (humo, diferencial, V7-V9, V15, V16 y prueba con agentes
  reales, arriba), y la marca el implementer en la ejecución de cierre, después del
  `APPROVED` (`process_implementer.md`: «T10 y T11 son posteriores al review»).
- T11: [ ]  ← Justificada: es el cierre posterior al `APPROVED` (borrado de los dos
  drafts, `check` y `cmp` en 0, `./init.sh`), según `tasks.md` y `design.md` §8.3.4.

## Checkpoints

- C1: [x] Archivos base y documentos obligatorios presentes; cada `specs/<name>/` con
  `feature.json` e `history.md`; `./init.sh` = 0.
- C2: [x] Una sola feature `in_progress` (la 24); rama `24_corregir-el-guard-con-la-redaccion-de-r55-y-el-readme`.
  Las features `done` tienen su checklist. La «Sesión actual» de la 24 describe la
  sesión activa y la de la 11 está en plantilla. Fuera de `specs/24-…/` solo cambian
  las rutas protegidas que pide el spec, `progress/drafts/24-…/` y los dos archivos de
  la 11 que autoriza la excepción aprobada por el humano (Q2, R28). Worktree limpio
  antes del informe.
- C3: [x] Sin componentes nuevos fuera de `docs/architecture.md` (`progress/drafts/`
  está dentro de «Estado: `progress/`»). Sin manifiestos en la raíz. Sin
  `console.log` de depuración ni TODOs en `.claude/hooks/guard.mjs` (`grep`).
- C4: [x] `./init.sh` en verde; una comprobación reproducible por `R<n>` en este
  informe; sin código del sistema en `dev_dirs`.
- C5: [x] Sin archivos sin trackear. La Bitácora de la 24 tiene la entrada de la
  última sesión cerrada (spec); la sesión del implementer sigue abierta en «Sesión
  actual» y se cierra con T11. Estado `in_progress`, correcto antes del cierre.
- C6: [x] La 24 tiene `requirements.md`, `design.md` y `tasks.md`; EARS estricto
  (CUANDO / SI … ENTONCES / MIENTRAS / «El … DEBE»); evidencia por cada `R<n>`;
  informes en `specs/24-…/process_*.md`.
- C7: [x] `harness.json` con `protected_paths`; `.claude/settings.json` con
  `guard.mjs` en `PreToolUse`, `protocol.mjs` registrado y `"agent": "leader"`
  (`./init.sh`, sección 4); `core.hooksPath=githooks`; no existe `progress/bypass/`;
  `harness_gate.mjs --range origin/main HEAD` = 0.

## Remediación

No aplica: el spec no tiene `R<n>` de remediación y la rama no cambia
`dev_commands`, `dev_dirs` ni ningún `<d>docs/pending-vulnerabilities.md`.

## Tests de cobertura

No aplica: desarrollo del harness, sin tests ni exclusiones de cobertura.

## Forma de la cobertura

No aplica: la feature no declara ni cambia `coverage`.

## Observaciones (no bloquean; para el humano y posibles issues)

1. **Criterio 1 y asignaciones de shell.** Un `git commit -m` multilínea con correo
   dentro de un comando con un segmento `VAR=valor` se sigue bloqueando (L1), igual
   que con el guard de `origin/main`. Es conforme a R1/R5 pero no a la lectura literal
   del criterio 1 (análisis completo arriba). Decide el humano: aceptar el alcance del
   spec o abrir un issue para ampliar la regla.
2. **Comprobación de commits sobre texto crudo.** `decide()` busca el subcomando de
   commit (y `push`, `merge`, `pull`) en los segmentos del comando sin enmascarar
   cuerpos de heredoc ni literales. Un agente que no es el leader no puede escribir
   con `cat <<'EOF'` un texto que tenga un `&&` seguido de ese subcomando, ni siquiera
   fuera del repositorio. Ya pasaba en `origin/main`. Por eso el método de R23 no le
   sirve al reviewer, que no tiene `Write`, para un corpus con G06. Posible issue.
3. **`sort -o` y `git … --output`.** Escriben archivos y el guard no los ve, con
   `origin/main` y con esta rama (casos W). No están en «Limitaciones conocidas».
   Posible issue.
4. **V16.** Tal como está escrito en `design.md` §10.3, el comando no puede mostrar
   `Agente: humano` con el formato de mensaje de `docs/protocol.md`, porque la línea
   no queda en el bloque final de trailers. La comprobación se hizo con el cuerpo del
   commit. En specs futuros conviene usar
   `git log --format=%B | grep '^Agente:'` o similar.
5. **Límite de longitud en Windows.** Claude Code rechaza heredocs de más de unos
   8 KB. Un arnés de humo grande hay que partirlo en varios archivos (paso 2 del
   método).
