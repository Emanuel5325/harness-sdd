# Implementación — feature 59-cubrir-envoltorios-subshells-y-grupos-en-el-guard

**Resultado:** done

Ejecución de cierre hecha: T13 y T14 marcadas y `status` a `done`. `<name>` es el nombre de la
feature. Desde «Para mirar antes de aprobar» hasta «Observaciones» queda el informe de la vuelta 2/3
(«Cambios requeridos» 1 y 2 y «Recomendado» a y b de `process_reviewer.md`), con las filas R24, R26
y R28 de la trazabilidad actualizadas.

## Cierre

| Comprobación | Esperado | Obtenido |
|--------------|----------|----------|
| `node scripts/draft_flow.mjs check <name>`, antes de borrar el draft | 0 | 0, sin cambios pendientes |
| `git rev-parse HEAD:specs/<name>/draft` contra la nota de `history.md` y el informe del `reviewer` | `5cf7cec7c59ec79b8c1167bab00a9af8ff29d526` | Igual |
| «draft apartado» con su «draft rebasado» en «Notas» | Los dos | Los dos |
| `git log origin/main..HEAD -- .claude/hooks/guard.mjs` | Un commit, con `Agente: humano` | `51507de`, con `Agente: humano` |
| Borrado de `specs/<name>/draft/` y `./init.sh` | 0; la carpeta no existe | 0 (antes y después de marcar `done`); no existe |

- **Archivos:** `docs/enforcement.md` (repartida la línea 269, sin cambiar texto);
  `specs/<name>/tasks.md`, `feature.json`, `history.md` y este informe; borrado
  `specs/<name>/draft/_claude/hooks/guard.mjs.draft`.
- **Scripts de acción humana:** ninguno (`progress/human_actions/` no existe).
- **Bitácora:** entrada «(cierre)» con las 11 intervenciones del humano copiadas literalmente. La
  tabla de intentos por agente que estaba en «Notas» queda en el commit `572c43d`.
- El guard activo bloqueó un `awk` de solo lectura con `>` (leyó `130` como destino de una
  redirección); usé la herramienta `Grep`.

## Para mirar antes de aprobar

1. **La corrección no es la condición de cola propuesta.** Con solo esa condición quedan abiertas
   otras vías 2 → 0, también del draft de la vuelta 1 (abajo). La regresión se cierra con un cupo
   aparte: la expansión se repite sin lo que añade esta feature y las dos se unen (`withPlainScan`).
2. **`docs/enforcement.md` tiene una frase que no pedía nadie**, además de «Recomendado» a y b: la del
   cupo, en «Límites».
3. **El peor caso permitido es más lento:** una función que se llama a sí misma dos veces, con un
   envoltorio y un subshell, pasa de 2,2-2,8 s (draft de la vuelta 1) a 3,0-3,7 s en tres medidas; el
   guard anterior, 0,5-0,6 s.

## Archivos

| Archivo | Creado/modificado | Motivo |
|---------|-------------------|--------|
| `specs/<name>/draft/_claude/hooks/guard.mjs.draft` | modificado | Cambio requerido 1. Sin promover |
| `docs/enforcement.md` | modificado | «Recomendado» a y b y la frase del cupo |
| `specs/<name>/history.md`, este informe | modificados | Protocolo |

No toqué el guard activo (`git status --porcelain -- .claude`, sin salida).

## Cambio requerido 1: la regresión por el cupo (R16, R19)

**Causa, más amplia que la del informe.** El cupo de 200 expansiones y la marca «ya llamada» de cada
definición se comparten con todo lo que añade la feature, no solo con los segmentos adicionales:

- el texto de `eval` tras un envoltorio, `then` o `(` se explora como texto corriente;
- un heredoc que va a un shell envuelto deja de ser inerte y sus líneas son segmentos corrientes;
- los textos de `eval` cambian de orden (los adicionales van antes), y con ello qué llamadas caen
  fuera del cupo;
- con `iex` entre paréntesis pasa lo mismo en `PowerShell`;
- sin llegar al cupo: `f() { cp "$1" "$2"; }; timeout 5 eval f harness.json /fuera/h.json` daba 2 en
  el guard anterior y 0 en el draft de la vuelta 1, porque la llamada nueva quitaba el análisis de
  la definición tal como está escrita.

**Corrección.** `bashAnalysis` y `powershellAnalysis` pasan por `withPlainScan`: si el comando define
funciones o alias, repiten el análisis con `plainScan` (sin `wrappedSegments`, sin `groupSegments` y
sin `parallel` y `su` como consumidores de heredoc) y unen los dos resultados. En la segunda pasada
las llamadas tienen su propio cupo, en el orden del guard anterior. Es la alternativa «un cupo aparte»
del informe, puesta del lado de lo que ya se bloqueaba. Las dos colas de `expandCalls` y la marca
`extra` se quedan (`design.md` §3.3), con su comentario actualizado.

Es una **corrección a `design.md` §9**, que no tiene esa segunda pasada. No añade ningún requisito.

## Cambio requerido 2: evidencia (R16, R19)

Filas de «La regresión», en su orden. Cada celda: guard anterior / draft de la vuelta 1 / draft
corregido, con `decide`; el corregido, además, con el `command` real de `PreToolUse`.

| Fila | Agente | Herr. | n = 199 | n = 200 | Hook real (199 y 200) |
|------|--------|-------|---------|---------|-----------------------|
| 1. `commit`, `timeout 5 h <i>` | `implementer` | `Bash` | 2 / 2 / 2 | 2 / 0 / **2** | 2, 2 |
| 2. `push origin main` | `leader` | `Bash` | 2 / 2 / 2 | 2 / 0 / **2** | 2, 2 |
| 3. `merge`, `case` | `reviewer` | `Bash` | 2 / 2 / 2 | 2 / 0 / **2** | 2, 2 |
| 4. `ls \| xargs h <i>` | `implementer` | `Bash` | 2 / 2 / 2 | 2 / 0 / **2** | 2, 2 |
| 5. `PowerShell` | `implementer` | `PowerShell` | 2 / 2 / 2 | 2 / 0 / **2** | 2, 2 |
| 6. `g rm scripts/init.mjs` | `implementer` | `Bash` | 2 / 2 / 2 | 2 / 2 / **2** | 2, 2 |

Las demás vías, con el comando de la fila 1 (o su equivalente) y el relleno de cada una:

| Vía | n = 199 | n = 200 | Con solo la condición de cola |
|-----|---------|---------|-------------------------------|
| `timeout 5 eval h <i>`; `then eval h <i>`; `(eval h <i>)` | 2 / 2 / 2 | 2 / 0 / **2** | 0 las tres |
| Heredoc `timeout 5 bash <<'EOF'` o `(bash) <<'EOF'` con `h <i>` | 2 / 2 / 2 | 2 / 0 / **2** | 0 las dos |
| `node x.mjs "g commit -m x"` y 200 `eval 'h <i>'` | 2 / 2 / 2 | 2 / 0 / **2** | 0 |
| `PowerShell`, `(iex 'h <i>')` | 2 / 2 / 2 | 2 / 0 / **2** | 0 |
| `f() { cp "$1" "$2"; }; timeout 5 eval f …` y `(eval f …)` (sin cupo) | — | 2 / 0 / **2** | 0 las dos |

«Con solo la condición de cola»: copia del draft de la vuelta 1 fuera del repositorio con la línea
propuesta; cierra las filas 1-5 y deja esas nueve sondas en 0.

## Recomendado (sin cambio de comportamiento)

- **a.** `docs/enforcement.md`, «Envoltorios, subshells y grupos»: los 20 000 suman cada repetición del
  análisis, unas doce por comando; se bloquea desde unos 1700 comandos envueltos. Medido tras la
  corrección con el hook real: 1666 `timeout 5 ls` (y `then ls`) dan 0 y 1667, 2. La segunda pasada no
  cuenta para ese tope.
- **b.** «Sin llamada»: la frase vale también para `time` con opciones, el patrón de un `case` y
  `<( … )`. Medido con `f() { timeout 5 cp "$1" "$2"; }`: las tres formas dan 2 (anterior 0), como en
  el informe.
- **Además**, en «Límites»: la expansión se repite sin lo añadido, con su propio cupo de 200.

Precisan los textos de `design.md` §4.1.

## Draft de enforcement

- `node scripts/draft_flow.mjs check <name>`: `[PEND]  .claude/hooks/guard.mjs (modificado)`,
  código 1. `stale <name>`: `[OK]    … al día con origin/main`, código 0. `origin/main` sigue en
  `7f07b65`.
- Raíz de verificación:
  `C:\Users\rogar\AppData\Local\Temp\claude\s\468105425575\scratchpad\v2\stage`, creada con `stage` y
  con la rama de la feature. `node --check` del guard, sin errores; `./init.sh`, código 0.
- `./init.sh` en el repositorio, código 0.
- La borré al terminar, con mi arnés: para repetir hay que crear otra con `stage`.
- Comprobación posterior, pendiente: la promoción y la prueba con agentes reales de `design.md`
  §6.3.

## Resultados (T10, repetida con el draft corregido)

Humo de las tablas con el `command` real de `PreToolUse` de la raíz de `stage`; las filas en prosa,
completadas según su texto, también. El lector de las tablas lo partí de un arnés que ya estaba en el
directorio temporal de la sesión, apuntado a mis raíces.

| Conjunto | Resultado |
|----------|-----------|
| Corpus de `design.md` §5 (§5.1, §5.2 y §5.3) | 248/248 |
| Feature 24 | 64/64 |
| Feature 33 | 132/132 (una fila sale dos veces en su `design.md`) |
| Feature 34 | 85/85 |
| Feature 47 | 38/38 |
| Feature 52 (L02 y L08 en 2) | 81/81 |
| Feature 64 | 63/63 |
| Catálogo de copias E1-E44 | 44/44 |
| Casos obligatorios del guard (el commit multilínea de `Bash`, en sus dos formas) | 72/72 |
| **Total** | **827/827** |
| Casos obligatorios de scope (repositorio temporal, con `decide`) | 11/11 |
| K63 de la feature 64, repetido en `main` del repositorio temporal (con `decide`) | 1/1 |

### V11 (R35), agente `reviewer`

| Comando | Código | Tiempo | Mensaje |
|---------|--------|--------|---------|
| `strace ` × 300 + `ls` | 2 | 261 ms | `demasiados comandos envueltos en un segmento` |
| `xargs -z ` × 300 + `ls` | 2 | 309 ms | `demasiados comandos envueltos en un segmento` |
| `f() { strace <200 veces «a»> "$1"; }; f 0; …; f 99` | 2 | 2777 ms (3682 ms con otros procesos en marcha) | `demasiados comandos envueltos en una llamada` |

## Comparación diferencial (T11, repetida)

- **Versiones:** `old/`, `guard.mjs` y `harness_common.mjs` de `7f07b65` (idénticos a los activos);
  `new/`, el draft corregido; y además el draft de la vuelta 1. Deciden con `decide` sobre la misma
  raíz de `stage`, con la rama de la feature; las respuestas de `git` se guardan en memoria. Agentes
  `leader`, `implementer` y `reviewer`.
- **Controles** (guard anterior): `echo x > README.md` (`Bash`) y `'x' > README.md`
  (`PowerShell`), del `leader`: **2 y 2**.

| Origen | Decisiones | 2 → 0 | 0 → 2 | 2 → 0 del draft de la vuelta 1 | Detección de la vuelta 1 perdida |
|--------|------------|-------|-------|--------------------------------|----------------------------------|
| Tablas | 2 439 | 0 | 405 | 0 | 0 |
| Comandos entre comillas invertidas de `docs/`, `.claude/` y `specs/` (10 831) | 64 986 | 0 | 1 036 | 0 | 0 |
| Combinaciones de comandos, envoltorios, subshells, grupos, palabras reservadas, `case`, sustituciones y heredocs | 8 100 | 0 | 3 961 | 0 | 0 |
| Funciones y alias, con llamadas por `eval`, heredoc, `trap`, `xargs` e `iex` (también `PowerShell`) | 6 510 | 0 | 601 | 58 | 0 |
| Definiciones que solo ve lo añadido | 135 | 0 | 29 | — | 0 |
| Más de 200 expansiones (n = 150, 199, 200 y 250) junto a definiciones sin llamada o contadas | 4 230 | 0 | 0 | 319 | 0 |

- **Ninguna regresión** (anterior 2, nuevo 0) y ninguna excepción interna distinta del tope.
- La corrección no añade ningún bloqueo que no estuviera ya en el guard anterior o en el draft de la
  vuelta 1 (0 en todos los orígenes).
- La primera pasada de «comandos citados» encontró un defecto de la corrección: con un alias que solo
  veía lo añadido, la unión lanzaba `expansion.execBodies is not iterable` (bloqueo de más). Corregido;
  las cifras de la tabla son posteriores.
- Las diferencias 0 → 2 siguen siendo las de la feature; no repetí la expresión regular ni el barrido
  de inofensivos de la vuelta 1. La segunda pasada solo aporta lo que ya daba el guard anterior.

## Comprobaciones de T25

| V | Comando o inspección | Esperado | Obtenido |
|---|----------------------|----------|----------|
| V4 | `grep -n "#59" docs/enforcement.md` | Sin salida, código 1 | Sin salida, 1 |
| V4 | `grep -nE "no fuera de él\|detrás de una palabra reservada o de" docs/enforcement.md` | Sin salida, código 1 | Sin salida, 1 |
| V4 | `git diff origin/main -- docs/enforcement.md` | Sin cambios en el catálogo | Sin cambios en el catálogo |
| V12 | Herramienta `Grep` con `^(<{7}\|={7}\|>{7})` sobre el draft | 0 coincidencias | 0 |
| V12 | `node scripts/draft_flow.mjs stale <name>` | Código 0 | 0 |
| V12 | Corpus de la 52 (T10) | El de V2 | 81/81 |

## Trazabilidad

`K<n>` y `L<n>` son los casos de `design.md` §5; «=2» y «=0», el código obtenido en el humo de T10.
Cada uno se repite con el método de `docs/verification.md`, punto 3, sobre una raíz de `stage` con la
rama de la feature.

| R<n> | Comprobación (comando o inspección) | Resultado esperado | Resultado obtenido |
|------|-------------------------------------|--------------------|--------------------|
| R1 | Humo de K01-K04, K06-K10, K13-K15, K19, K21, K22, K30, K31 | 2 | 17/17 =2 |
| R2 | Humo de K05 (`timeout --sig KILL 5 rm README.md`) | 2 | =2 |
| R3 | Humo de K40, K43, K44, K47 | 2 | 4/4 =2 |
| R4 | Humo de K41, K42, K45, K46, K48, K49 (2) y K100, K101 (0) | Columna «Nuevo» | 8/8 |
| R5 | Humo de K32-K34, K81 (2) y K98 (0) | Columna «Nuevo» | 5/5 |
| R6 | Humo de K11, K12, K36, K63, K145, K171, K208 | 2 | 7/7 =2 |
| R7 | Humo de K20, K65, K125, K148 | 2 | 4/4 =2 |
| R8 | Humo de K79, K149, K173 (`PowerShell`) | 2 | 3/3 =2 |
| R9 | Humo de K90-K94, K96-K101, K111, K119, K180-K186, K191, K193, K194 | 0 | 23/23 =0; el barrido de inofensivos es el de la vuelta 1 |
| R10 | Humo de K50-K59, K61-K63, K65, K146 (2) y K103 (0) | Columna «Nuevo» | 16/16 |
| R11 | Humo de K66, K232 | 2 | 2/2 =2 |
| R12 | Humo de K16-K18, K35, K47, K59, K60, K131, K137, K142, K144, K147, K156, K159 | 2 | 14/14 =2 |
| R13 | Humo de K64, K70-K77, K121-K124, K172, K209, K214, K215, K224, K230 (2) y K95, K102-K104, K109, K110, K118, K120 (0) | Columna «Nuevo» | 27/27 |
| R14 | Humo de K78, K80 (2) y K112, K117 (0) | Columna «Nuevo» | 4/4 |
| R15 | Humo de K105-K108, K113, K120, K192, K245, K246 | 0 | 9/9 =0 |
| R16 | Comparación diferencial; las dos tablas de «Cambio requerido 2»; humo de K21, K23, K57, K67, K115, K116, K138, K150, K216, K229, K233 (2) y K114 (0) | Ninguna diferencia 2 → 0; columna «Nuevo» | 0 en todos los orígenes; 2 con n = 199 y 200; 12/12 |
| R17 | Humo de §5.1 y §5.2 | Columna «Nuevo» | 221/221 |
| R18 | Humo de los corpus 24, 33, 34, 47, 52 y 64, de los casos obligatorios (con los de scope) y de E1-E44 | El esperado de cada uno; L02 y L08 de la 52, 2 | 579/579, 11/11 de scope y K63 en `main` |
| R19 | Lectura de «Comparación diferencial» | Controles en 2, total, diferencias y ninguna regresión | Presentes. Falta la del `reviewer` |
| R20 | Lectura de `git diff origin/main -- docs/enforcement.md`: análisis, heredoc y «Sin llamada» | Textos de `design.md` §4.1 | Presentes, con las precisiones de «Recomendado» |
| R21 | Lectura de «Limitaciones conocidas» y humo de §5.3 | Textos de §4.2; columna «Nuevo» | Presentes; 27/27 |
| R22 | Los dos `grep` de V4 y lectura de la viñeta «Funciones y alias que no se detectan» | Sin salida; sin el envoltorio en un cuerpo, la palabra reservada ni el `case` | Cumplido |
| R23 | `git diff origin/main --numstat -- docs/verification.md` (no cambia en esta vuelta) y humo de sus filas | 6 filas nuevas sobre las de `main` de esta feature y el título; ninguna otra cambia | 24 añadidas y 1 cambiada (el título), sumando las de vueltas anteriores; 72/72 |
| R24 | `git status --porcelain -- .claude` y `check <name>`; tras la promoción, `git log origin/main..HEAD -- .claude/hooks/guard.mjs` | Antes: sin salida y código 1. Después: 0 y un commit `Agente: humano` | Antes: sin salida; `[PEND]`, 1. Después: 0; `51507de` |
| R25 | Lectura de «Resultados (T10)» | Un resultado por conjunto de R17 y R18 sobre `stage` | 827/827, más 11/11 y 1/1. Falta la del `reviewer` |
| R26 | Prueba con agentes reales (`design.md` §6.3): nota de `history.md` en el commit `572c43d` | Una fila por intento | OK, 27/27 (`leader`) |
| R27 | Lectura de esta tabla | Una fila por `R<n>` | R1-R42. Falta la del `reviewer` |
| R28 | `./init.sh` y existencia de `draft/` al cerrar | 0; no existe | 0; no existe |
| R29 | Humo de K130-K137, K140-K149 | 2 | 18/18 =2 |
| R30 | Humo de K138, K139, K150, K151, K234 | 2 | 5/5 =2 |
| R31 | Humo de K152, K153, K155-K157 | 2 | 5/5 =2 |
| R32 | Humo de K158, K159 (2) y K195 (0) | Columna «Nuevo» | 3/3 |
| R33 | Humo de K160-K163, K171-K173, K219 (2) y K187, K190 (0) | Columna «Nuevo» | 10/10 |
| R34 | Humo de K164-K170, K210 (2) y K188, K189 (0) | Columna «Nuevo» | 10/10 |
| R35 | V11 | 2 con `demasiados comandos envueltos`, en menos de 10 s | 3/3 |
| R36 | Humo de K154, K174 | 2 | 2/2 =2 |
| R37 | Humo de K200-K213, K217-K219, K225 (2) y K240-K244, K247 (0) | Columna «Nuevo» | 24/24 |
| R38 | Humo de K220-K223, K226-K229, K231 | 2 | 9/9 =2 |
| R39 | Humo de K250-K256 | 0 | 7/7 =0; ver «Observaciones», 1 |
| R40 | V12 | Sin marcadores, al día y corpus de la 52 | Cumplido |
| R41 | Humo de K260, K261 | 0 | 2/2 =0 |
| R42 | Humo de K262, K263 | 0 | 2/2 =0 |

## Observaciones

1. **Llamada solo vista en un segmento adicional.** Sigue como la aceptó el `reviewer`: bloquea de más
   y ahora el documento nombra las formas.
2. **Lo añadido sigue teniendo un cupo.** Pasadas 200 expansiones, una llamada que solo se ve tras un
   envoltorio o en un grupo puede quedar sin expandir (sus argumentos cuentan como rutas). No es una
   regresión: el guard anterior no la veía. Lo cubre la viñeta «Límites».
3. **La corrección del prototipo de la vuelta 1 sigue:** las dos colas de `expandCalls`
   (`f() { rm "$1"; }; timeout 5 f /fuera/x; echo "$(f /fuera/x)"` da 0).
4. El guard activo bloqueó dos llamadas mías que no escribían en el repositorio: una `cp` con destino
   relativo tras un `cd` fuera de él y un `node -e` con `=>`. Las repetí con rutas absolutas
   literales y con `Edit` sobre mi arnés.
5. En el directorio temporal de la sesión quedan archivos que no creé (`corpus.mjs`, `lib.mjs`,
   `resolve*.mjs`…); no los borré.
