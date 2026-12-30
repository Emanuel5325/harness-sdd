# Review — feature 59-cubrir-envoltorios-subshells-y-grupos-en-el-guard

**Veredicto:** CHANGES_REQUESTED
**Vuelta:** 1/3
**Draft:** 2f84e3efe9affb21c160a03607456b3af36f9dd6

**Motivo:** hay llamadas que el guard anterior bloquea y el nuevo permite (R16 y R19). Las
llamadas vistas tras un envoltorio gastan el cupo de 200 expansiones antes de que se analicen las
definiciones sin llamada. Con 200 o más, un `git commit`, un `git merge` o un `git push origin main`
que hoy se bloquea pasa. Es un orden de proceso en `expandCalls`; el arreglo es pequeño («Cambios
requeridos», 1). Todo lo demás cumple.

Revisado sobre una raíz propia de `stage`, con la rama de la feature activa. No reutilicé la del
implementer. El guard anterior es el de `7f07b65` (`git merge-base origin/main HEAD`).

## La regresión

Con el `command` real de `PreToolUse`: el guard anterior en el repositorio y el nuevo en la raíz de
`stage`. `<n>` es el número de llamadas `timeout 5 h 0; timeout 5 h 1; …`, cada una con un argumento
distinto.

| Agente | Herr. | Comando | n = 1 y n = 199 | n = 200 |
|--------|-------|---------|-----------------|---------|
| `implementer` | `Bash` | `g() { git "$@"; }; f() { g commit -m x; }; h() { :; }; trap f EXIT; <n llamadas>` | 2 → 2 | **2 → 0** |
| `leader` | `Bash` | Igual, con `g push origin main` en `f` | 2 → 2 | **2 → 0** |
| `reviewer` | `Bash` | Igual, con `g merge x` en `f` y las llamadas en un `case` (`0) h 0;; 1) h 1;; …`) | 2 → 2 | **2 → 0** |
| `implementer` | `Bash` | Como la primera, con `ls \| xargs h <i>` en lugar de `timeout 5 h <i>` | 2 → 2 | **2 → 0** |
| `implementer` | `PowerShell` | `function g { git @args }; function f { g commit -m x }; function h { 1 }; <n llamadas>` | 2 → 2 | **2 → 0** |
| `implementer` | `Bash` | Como la primera, con `g rm scripts/init.mjs` y `g() { "$@"; }` | 2 → 2 | 2 → 2 |

- **Causa.** `expandCalls` procesa la cola `extras` antes de buscar las definiciones sin llamada
  (`uncalled`), y las dos comparten `done` y `MAX_EXPANSIONS`. Con el cupo gastado, `g commit -m x`
  no se expande: sus argumentos van a `callArgs`, que solo cuentan como rutas. Por eso las
  escrituras se siguen bloqueando y los subcomandos de control, no.
- **Por qué cuenta.** El guard anterior no veía esas llamadas, así que no gastaban cupo. `trap f EXIT`
  ejecuta `f` de verdad. El caso es rebuscado, pero R16 no tiene excepciones y el draft dice que el
  análisis «solo añade» (`docs/enforcement.md`).
- **No la introduce la corrección del implementer.** El código de `design.md` §9 comparte el mismo
  cupo. Las comparaciones diferenciales no la ven porque no generan 200 llamadas.

## Trazabilidad requirements ↔ evidencia

### Feature `harness` (comprobaciones reproducibles)

`K<n>` y `L<n>` son los casos de `design.md` §5, lanzados con el `command` real del hook sobre la raíz
de `stage` (`docs/verification.md`, punto 3). «Nuevo» es la columna de §5.

| R<n> | Comprobación (comando o inspección) | Resultado esperado | Resultado obtenido | ¿Cumple? |
|------|-------------------------------------|--------------------|--------------------|----------|
| R1 | Humo de K01-K04, K06-K10, K13-K15, K19, K21, K22, K30, K31 | 2 | 17/17 | [x] |
| R2 | Humo de K05 | 2 | 2 | [x] |
| R3 | Humo de K40, K43, K44, K47 | 2 | 4/4 | [x] |
| R4 | Humo de K41, K42, K45, K46, K48, K49, K100, K101 | Nuevo | 8/8 | [x] |
| R5 | Humo de K32-K34, K81, K98 | Nuevo | 5/5 | [x] |
| R6 | Humo de K11, K12, K36, K63, K145, K171, K208 | 2 | 7/7 | [x] |
| R7 | Humo de K20, K65, K125, K148 | 2 | 4/4 | [x] |
| R8 | Humo de K79, K149, K173 | 2 | 3/3 | [x] |
| R9 | Humo de K90-K94, K96-K101, K111, K119, K180-K186, K191, K193, K194 y 73 decisiones propias con comandos inofensivos | 0 | 23/23 y 73/73. Ver «Puntos del implementer», 2 | [x] |
| R10 | Humo de K50-K59, K61-K63, K65, K146, K103 | Nuevo | 16/16 | [x] |
| R11 | Humo de K66, K232 y ocho formas propias (`$x = (…)`, `@(…)`, `$(…)`, bloques) | 2 | 2/2 y 8/8 | [x] |
| R12 | Humo de K16-K18, K35, K47, K59, K60, K131, K137, K142, K144, K147, K156, K159 | 2 | 14/14 | [x] |
| R13 | Humo de K64, K70-K77, K95, K102-K104, K109, K110, K118, K120-K124, K172, K209, K214, K215, K224, K230 | Nuevo | 27/27 | [x] |
| R14 | Humo de K78, K80, K112, K117 | Nuevo | 4/4 | [x] |
| R15 | Humo de K105-K108, K113, K120, K192, K245, K246 | 0 | 9/9 | [x] |
| R16 | Humo de K21, K23, K57, K67, K114-K116, K138, K150, K216, K229, K233; comparación diferencial; tabla «La regresión» | Ninguna llamada 2 → 0 | 12/12 y 0 en 123 413 decisiones, pero **cinco comandos 2 → 0** en la tabla | [ ] |
| R17 | Humo de §5.1 y §5.2 | Nuevo; K15, K75, K163 y K203 con `regla de scope` | 157/157 y 64/64 | [x] |
| R18 | Humo de los corpus 24, 33, 34, 47, 52 y 64, de los casos obligatorios, de los de scope y de E1-E44 | El esperado de cada uno; L02 y L08 de la 52, 2 | Sin fallos (tabla de resultados) | [x] |
| R19 | «Comparación diferencial» de este informe | Controles en 2, totales y **ninguna regresión** | Controles en 2 y totales presentes; hay regresiones | [ ] |
| R20 | Lectura de `git diff origin/main...HEAD -- docs/enforcement.md` | Textos de `design.md` §4.1 | Presentes | [x] |
| R21 | Lectura de «Limitaciones conocidas» y humo de §5.3 | Textos de §4.2; Nuevo | Presentes; 27/27 | [x] |
| R22 | `grep -n "#59" docs/enforcement.md`; `grep -nE "no fuera de él\|detrás de una palabra reservada o de" docs/enforcement.md`; lectura de «Funciones y alias que no se detectan» | Sin salida, código 1 los dos; texto nuevo | Sin salida, código 1 los dos; texto nuevo | [x] |
| R23 | Lectura de `git diff origin/main...HEAD -- docs/verification.md` y humo de la tabla | 23 filas añadidas, el título cambiado y ninguna otra fila tocada | Igual; 72/72 | [x] |
| R24 | `node scripts/draft_flow.mjs check <name>`; `git log origin/main..HEAD -- .claude scripts harness.json` | 1 con el guard en `[PEND]`; ningún commit | Igual. La promoción, pendiente: comprobación posterior | [x] |
| R25 | «Resultados del humo» de los dos informes | Resultado de R17 y R18 sobre `stage` | Presentes | [x] |
| R26 | Prueba con agentes reales, `design.md` §6.3 | Una fila por intento | pendiente: comprobación posterior | — |
| R27 | Lectura de los dos informes | Una fila por `R<n>` | R1-R42 en los dos | [x] |
| R28 | `./init.sh` y existencia de `draft/` al cerrar | 0; no existe | pendiente: cierre (T14). Hoy `./init.sh` da 0 | — |
| R29 | Humo de K130-K137, K140-K149 | 2 | 18/18 | [x] |
| R30 | Humo de K138, K139, K150, K151, K234 | 2 | 5/5 | [x] |
| R31 | Humo de K152, K153, K155-K157 | 2 | 5/5 | [x] |
| R32 | Humo de K158, K159, K195 | Nuevo | 3/3 | [x] |
| R33 | Humo de K160-K163, K171-K173, K187, K190, K219 | Nuevo | 10/10 | [x] |
| R34 | Humo de K164-K170, K188, K189, K210 | Nuevo | 10/10 | [x] |
| R35 | V11, agente `reviewer`: 300 `strace` y `ls`; 300 `xargs -z` y `ls`; 100 llamadas a `f` | 2 con `demasiados comandos envueltos`, menos de 10 s | 2 los tres; 341 ms, 384 ms y 3001 ms. Ver «Puntos del implementer», 2 | [x] |
| R36 | Humo de K154, K174 | 2 | 2/2 | [x] |
| R37 | Humo de K200-K213, K217-K219, K225, K240-K244, K247 | Nuevo | 24/24 | [x] |
| R38 | Humo de K220-K223, K226-K229, K231 | 2 | 9/9 | [x] |
| R39 | Humo de K250-K256 y tres cuerpos llamados de 20 formas | 0 | 7/7. Ver «Puntos del implementer», 3 | [x] |
| R40 | `Grep` de `^(<{7}\|={7}\|>{7})` en el draft; `node scripts/draft_flow.mjs stale <name>`; corpus de la 52 | 0 coincidencias; código 0; su esperado | 0; 0; 81/81 | [x] |
| R41 | Humo de K260, K261 | 0 | 2/2 | [x] |
| R42 | Humo de K262, K263 | 0 | 2/2 | [x] |

### Resultados del humo

| Conjunto | Resultado |
|----------|-----------|
| §5.1 / §5.2 / §5.3 de esta feature | 157/157, 64/64, 27/27 |
| Feature 24 / 33 / 34 | 64/64, 131/131, 85/85 |
| Feature 47 / 52 | 38/38, 81/81 (L02 y L08 en 2) |
| Feature 64 | 62/62, y K63 en la rama `main` de un repositorio temporal, 2 |
| Catálogo E1-E44 | 44/44 |
| Casos obligatorios del guard (71 filas, el commit multilínea en sus dos formas) | 72/72 |
| **Total** | **826/826** |
| Casos obligatorios de scope | 11/11 |
| Tres casos propios de scope (`then`, `timeout` y una función con envoltorio) | 3/3 |
| 230 sondas propias de detección y de comandos inofensivos, con hasta cinco agentes (también `merger`) | 230/230 |

El hook de protocolo no se probó: `protocol.mjs` y `.claude/settings.json` no cambian.

### Comparación diferencial

- **Método:** `decide` de los dos guards sobre la misma raíz de `stage`. Generador propio, no el del
  implementer. Agentes `leader`, `implementer`, `reviewer` y, salvo en los comandos citados, `merger`.
- **Controles** con el guard anterior: `echo x > README.md` (`Bash`) y `'x' > README.md`
  (`PowerShell`): 2 y 2.

| Origen | Decisiones | 2 → 0 | 0 → 2 |
|--------|------------|-------|-------|
| Tablas | 5 584 | 0 | 735 |
| Comandos citados en `docs/`, `.claude/` y `specs/` (11 109) | 63 132 | 0 | 332 |
| Combinaciones generadas de `Bash`, sin funciones | 21 492 | 0 | 2 700 |
| Combinaciones generadas de `Bash`, con funciones y alias | 19 183 | 0 | 1 872 |
| Combinaciones generadas de `PowerShell` | 14 022 | 0 | 1 581 |
| **Total** | **123 413** | **0** | **7 220** |
| Casos dirigidos al cupo de expansiones (tabla «La regresión», n = 200) | 6 | **5** | 0 |

Una sola diferencia 0 → 2 no tiene una forma de la feature: `touch /fuera/a \;` (`leader`). Es un
bloqueo correcto: `\;` es un argumento, y el comando crea un archivo `;` en el repositorio.

## Puntos del implementer

1. **Corrección a `design.md` §9 en `expandCalls`: aceptada.** Reproduje su caso: anterior 0, nuevo 0.
   K233 sigue en 2. Las dos colas van en la buena dirección, pero no bastan: falta que las llamadas
   adicionales vayan también detrás de las definiciones sin llamada.
2. **Tope por llamada: no es motivo de rechazo.** Lo confirmé con el hook real: 1666 `timeout 5 ls`
   seguidos dan 0 y 1667 dan 2. Es el contador que fija el `design.md` aprobado y R35 se cumple: por
   encima de 20 000 siempre se bloquea. El texto de `docs/enforcement.md` sí engaña: quien lo lea
   esperará 20 000 comandos y se bloquea con unas doce veces menos. Recomiendo aclararlo
   («Recomendado», a).
3. **Llamada vista solo en un segmento adicional: no es motivo de rechazo.** Tras `timeout`, `f` no es
   una llamada real, porque un programa externo no ejecuta funciones del shell. `design.md` §3.3 y
   `docs/enforcement.md` dicen que no cuenta como llamada. Medí tres formas más que sí ejecutan la
   función y dan el mismo bloqueo nuevo (0 → 2) con `f() { timeout 5 cp "$1" "$2"; }`: el patrón de un
   `case`, `cat <(f …)` y `time -p f …`. Las otras 16 formas que probé (subshell, grupo, `then`, `do`, `!`,
   `time`, `command`, sustitución…) dan 0. Solo bloquea de más, pero el documento no lo dice
   («Recomendado», b).

## Tasks completas

- T1-T12 y T15-T25: [x]
- T13: [ ] — justificada: promoción y prueba con agentes reales, tras el `APPROVED`.
- T14: [ ] — justificada: cierre, tras la nota `OK`.

## Checkpoints

- C1: [x] `./init.sh` da 0 en la raíz de `stage` y en el repositorio.
- C2: [x] Una sola feature `in_progress`, en su rama. Aviso para el leader: «Próximo paso» de
  `history.md` está atrasado (dice que hay que esperar a la #52 y no lanzar al `reviewer`).
- C3: [x] Sin componentes, dependencias ni restos de depuración nuevos.
- C4: [ ] Hay comprobación para cada `R<n>`, pero R16 y R19 no se cumplen.
- C5: [ ] Corresponde al cierre.
- C6: [ ] R16 y R19; T13 y T14 van tras la promoción.
- C7: [x] Hooks, permisos y `core.hooksPath` sin cambios; nada en `progress/bypass/`.

`git diff --name-only origin/main...HEAD` solo tiene `docs/enforcement.md`, `docs/verification.md` y la
carpeta de la feature. No toca `dev_dirs`, dependencias, cobertura, linter ni formato: esas secciones
no aplican. El catálogo de copias es idéntico al de `origin/main`.

## Comprobación posterior a la promoción

Para cuando haya un `APPROVED`. No se promueve con este informe.

| R<n> | Comprobación | Resultado esperado |
|------|--------------|--------------------|
| R24 | `node scripts/draft_flow.mjs check <name>`; `git log origin/main..HEAD -- .claude/hooks/guard.mjs` | 0; un solo commit, con `Agente: humano` |
| R26 | Prueba con agentes reales: intentos de `docs/verification.md`, punto 5, y de `design.md` §6.3 | El de cada fila, en la nota de `history.md`; ningún resto en `git status --porcelain` |
| R28 | `./init.sh` y existencia de `draft/` al cerrar | 0; no existe |

## Cambios requeridos

1. **`expandCalls` del draft (R16, R19).** Las llamadas adicionales (`extras`) no pueden quitar cupo a
   lo que el guard anterior ya expandía. Procesa primero las corrientes, después las definiciones sin
   llamada con sus llamadas y solo al final las adicionales. Lo probé en una copia fuera del
   repositorio con esta condición en el bucle interior:

   ```js
   while (at < items.length || (atExtra < extras.length && ![...known.values()].some((d) => !d.expanded))) {
   ```

   Las formas de la primera y la quinta fila de «La regresión» vuelven a 2, K233 sigue en 2, tu caso
   de `f /fuera/x` sigue en 0 y los 822 casos de shell del corpus dan lo esperado. Un cupo aparte para
   las adicionales también vale. Actualiza el comentario de las dos colas.
2. **Evidencia (R16, R19).** Añade a `process_implementer.md` las seis filas de «La regresión» con
   n = 199 y n = 200, y repite el corpus, V11 y la comparación diferencial con el draft corregido.
   Incluye en las combinaciones llamadas adicionales que superen las 200 expansiones, junto a
   definiciones sin llamada.

### Recomendado en la misma vuelta (no bloquea)

- a. `docs/enforcement.md`, «Envoltorios, subshells y grupos»: aclarar que los 20 000 suman cada
  repetición del análisis, unas doce por comando, así que una llamada se bloquea desde unos 1700
  comandos envueltos.
- b. `docs/enforcement.md`, «Sin llamada»: la frase «Una llamada que solo aparece tras un envoltorio»
  vale también para el patrón de un `case`, `<( … )` y `time` con opciones.

Las dos precisan textos de `design.md` §4.1 sin cambiar el comportamiento: si se aplican, se anotan en
`process_implementer.md`.

## Notas

- El guard activo bloqueó tres comandos míos que no escribían en el repositorio: un `sed` con `>>` en
  su expresión y dos lecturas con `node -e` y `=>`. No los rodeé: usé un archivo con `cat` y las
  herramientas de lectura. Son falsos positivos conocidos.
- Algún archivo de mi arnés pasó de los 6 KB que recomienda `docs/verification.md`; ninguno se rechazó.
- Borré mi raíz de revisión y el arnés. En la carpeta temporal de la sesión quedan archivos de otros
  agentes (`corpus.mjs`, `lib.mjs`, `resolve.mjs`…), que no toqué.
