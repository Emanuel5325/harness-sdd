# Review — feature 59-cubrir-envoltorios-subshells-y-grupos-en-el-guard

**Veredicto:** APPROVED
**Vuelta:** 2/3
**Draft:** 5cf7cec7c59ec79b8c1167bab00a9af8ff29d526

**Motivo:** la regresión de la vuelta 1 está cerrada y no encontré ninguna otra: 0 casos 2 → 0 en
103 299 decisiones. Los corpus, las filas obligatorias y los tres casos de R35 dan lo esperado. La
solución distinta de la que propuse está justificada y no exige cambiar el spec.

Revisado sin promover, sobre una raíz propia de `stage` con la rama de la feature activa. El guard
anterior es el de `7f07b65` (`git merge-base origin/main HEAD`), idéntico al activo.

## Cambios requeridos de la vuelta 1

| # | Pedido | Resultado |
|---|--------|-----------|
| 1 | Las llamadas adicionales no pueden quitar cupo a lo que ya se expandía | Hecho con `withPlainScan` |
| 2 | Las seis filas de «La regresión» con n = 199 y 200, y repetir corpus, V11 y diferencial | Están en `process_implementer.md`; las repetí |
| a, b | Precisiones de `docs/enforcement.md` | Hechas y ciertas (abajo) |

Con el `command` real del hook y n = 1, 199, 200 y 260, estas formas dan 2 en el guard anterior y 2 en
el nuevo:

- las seis filas de «La regresión»;
- `timeout 5 eval`, `then eval`, `(eval …)`, heredoc a `timeout 5 bash` y a `(bash)`, un literal con
  200 `eval`, `(iex …)` de PowerShell y alias tras un envoltorio;
- sin llegar al cupo: `f() { cp "$1" "$2"; }; timeout 5 eval f harness.json <fuera>/h.json`, y la
  misma con `(eval f …)`.

## Valoración de lo que cambió

1. **`withPlainScan` en lugar de mi condición de cola: aceptado.** El implementer tiene razón: mi
   condición no bastaba. La apliqué al draft de la vuelta 1 y siguen quedando 64 casos 2 → 0 en mis
   combinaciones; con el draft nuevo, 0. La segunda pasada repite el análisis sin lo añadido y une los
   resultados. Lo comprobé también por dentro: todo lo que ve el análisis anterior (segmentos,
   redirecciones, textos y argumentos) está en el nuevo en los 34 433 comandos de la comparación (salvo los que llegan al tope, que se bloquean).
2. **No hace falta cambiar el spec.** Ningún `R<n>` cambia: la corrección es lo que hace cumplir R16 y
   R19. La vuelta 1 ya admitía «un cupo aparte». `design.md` recoge las decisiones de **antes** de
   tocar código (`docs/specs.md`), y la diferencia con su §9 está en `process_implementer.md`. Conviene
   que el leader la mencione al pedir la promoción.
3. **La frase del cupo en «Límites» de `docs/enforcement.md`: aceptada.** Es cierta y hace falta: sin
   ella, «como máximo 200 expansiones» no describe el guard nuevo. Los textos de `design.md` §4.1
   siguen presentes.
4. **El tiempo: no bloquea, pero el peor caso es mayor que el del informe.** R35 se cumple. Su límite
   de 10 segundos (V11) es para lo que supera los topes. Entre lo permitido hay casos peores que los
   3,0-3,7 s declarados:

   | Comando (`decide`, agente `reviewer`) | Anterior | Vuelta 1 | Nuevo |
   |---------------------------------------|----------|----------|-------|
   | `f() { f a "$@" b; f "$@"; }; f 1` | 0,7 s | 2,7 s | 3,4 s |
   | Función que se llama a sí misma cuatro veces | 1,2 s | 4,6 s | 5,7 s |
   | 200 llamadas a una función con 40 lecturas | 1,0 s | 3,7 s | 5,7 s |
   | 200 llamadas a una función con 160 lecturas | 3,6 s | 13,0 s | 16,7 s |

   Son comandos rebuscados, y casi todo el aumento ya estaba en la vuelta 1. Un comando corriente
   tarda unos milisegundos más.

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
| R9 | Humo de K90-K94, K96-K101, K111, K119, K180-K186, K191, K193, K194 | 0 | 23/23 | [x] |
| R10 | Humo de K50-K59, K61-K63, K65, K146, K103 | Nuevo | 16/16 | [x] |
| R11 | Humo de K66, K232 | 2 | 2/2 | [x] |
| R12 | Humo de K16-K18, K35, K47, K59, K60, K131, K137, K142, K144, K147, K156, K159 | 2 | 14/14 | [x] |
| R13 | Humo de K64, K70-K77, K95, K102-K104, K109, K110, K118, K120-K124, K172, K209, K214, K215, K224, K230 | Nuevo | 27/27 | [x] |
| R14 | Humo de K78, K80, K112, K117 | Nuevo | 4/4 | [x] |
| R15 | Humo de K105-K108, K113, K120, K192, K245, K246 | 0 | 9/9 | [x] |
| R16 | Humo de K21, K23, K57, K67, K114-K116, K138, K150, K216, K229, K233; comparación diferencial; formas de «Cambios requeridos de la vuelta 1» | Ninguna llamada 2 → 0 | 12/12; 0 en 103 299 decisiones; todas en 2 | [x] |
| R17 | Humo de §5.1 y §5.2 | Nuevo; K15, K75, K163 y K203 con `regla de scope` | 157/157 y 64/64; los cuatro, con ese mensaje | [x] |
| R18 | Humo de los corpus 24, 33, 34, 47, 52 y 64, de los casos obligatorios, de los de scope y de E1-E44 | El esperado de cada uno; L02 y L08 de la 52, 2 | Sin fallos (tabla de resultados) | [x] |
| R19 | «Comparación diferencial» de los dos informes | Controles en 2, totales, diferencias y ninguna regresión | Presentes en los dos; 0 regresiones | [x] |
| R20 | Lectura de `git diff origin/main...HEAD -- docs/enforcement.md` | Textos de `design.md` §4.1 | Presentes, con las precisiones a y b y la frase del cupo | [x] |
| R21 | Lectura de «Limitaciones conocidas» y humo de §5.3 | Textos de §4.2; Nuevo | Presentes; 27/27 | [x] |
| R22 | `grep -n "#59" docs/enforcement.md`; `grep -nE "no fuera de él\|detrás de una palabra reservada o de" docs/enforcement.md`; lectura de «Funciones y alias que no se detectan» | Sin salida, código 1 los dos; texto nuevo | Sin salida, código 1 los dos; texto nuevo | [x] |
| R23 | Lectura de `git diff origin/main...HEAD -- docs/verification.md` y humo de la tabla | 23 filas añadidas, el título cambiado y ninguna otra fila tocada | Igual; 72/72 | [x] |
| R24 | `node scripts/draft_flow.mjs check <name>`; `git log origin/main..HEAD -- .claude scripts harness.json` | 1 con el guard en `[PEND]`; ningún commit | Igual. La promoción, pendiente: comprobación posterior | [x] |
| R25 | «Resultados del humo» de los dos informes | Resultado de R17 y R18 sobre `stage` | Presentes | [x] |
| R26 | Prueba con agentes reales, `design.md` §6.3 | Una fila por intento | pendiente: comprobación posterior | — |
| R27 | Lectura de los dos informes | Una fila por `R<n>` | R1-R42 en los dos | [x] |
| R28 | `./init.sh` y existencia de `draft/` al cerrar | 0; no existe | pendiente: comprobación posterior (cierre, T14). Hoy `./init.sh` da 0 | — |
| R29 | Humo de K130-K137, K140-K149 | 2 | 18/18 | [x] |
| R30 | Humo de K138, K139, K150, K151, K234 | 2 | 5/5 | [x] |
| R31 | Humo de K152, K153, K155-K157 | 2 | 5/5 | [x] |
| R32 | Humo de K158, K159, K195 | Nuevo | 3/3 | [x] |
| R33 | Humo de K160-K163, K171-K173, K187, K190, K219 | Nuevo | 10/10 | [x] |
| R34 | Humo de K164-K170, K188, K189, K210 | Nuevo | 10/10 | [x] |
| R35 | V11, agente `reviewer`: 300 `strace` y `ls`; 300 `xargs -z` y `ls`; 100 llamadas a `f` | 2 con `demasiados comandos envueltos`, menos de 10 s | 2 los tres, con ese mensaje; 227 ms, 255 ms y 2310 ms | [x] |
| R36 | Humo de K154, K174 | 2 | 2/2 | [x] |
| R37 | Humo de K200-K213, K217-K219, K225, K240-K244, K247 | Nuevo | 24/24 | [x] |
| R38 | Humo de K220-K223, K226-K229, K231 | 2 | 9/9 | [x] |
| R39 | Humo de K250-K256 | 0 | 7/7 | [x] |
| R40 | `grep -cE '^(<{7}\|={7}\|>{7})'` sobre el draft; `node scripts/draft_flow.mjs stale <name>`; corpus de la 52 | `0`, código 1; código 0; su esperado | Igual; 81/81 | [x] |
| R41 | Humo de K260, K261 | 0 | 2/2 | [x] |
| R42 | Humo de K262, K263 | 0 | 2/2 | [x] |

### Resultados del humo

| Conjunto | Resultado |
|----------|-----------|
| §5.1 / §5.2 / §5.3 de esta feature | 157/157, 64/64, 27/27 |
| Feature 24 / 33 / 34 | 64/64, 132/132, 85/85 |
| Feature 47 / 52 | 38/38, 81/81 (L02 y L08 en 2) |
| Feature 64 | 63/63, y K63 repetido en `main` de un repositorio temporal, 2 |
| Catálogo E1-E44 | 44/44 |
| Casos obligatorios del guard, con las filas de la 52 y de la 59 (el commit multilínea, en sus dos formas) | 72/72 |
| **Total** | **827/827** |
| Casos obligatorios de scope | 11/11 |
| Tres casos propios de scope (`then`, `timeout` y una función con envoltorio) | 3/3 |

El hook de protocolo no se probó: `protocol.mjs` y `.claude/settings.json` no cambian.

### Comparación diferencial

- **Método:** `decide` de los dos guards sobre la misma raíz de `stage`, con `leader`, `implementer` y
  `reviewer`. Generador propio, no el del implementer; las respuestas de `git`, en memoria.
- **Controles** con el guard anterior: `echo x > README.md` (`Bash`) y `'x' > README.md`
  (`PowerShell`): 2 y 2.
- Las dos últimas columnas prueban que el generador detecta la regresión. «—»: no medido.

| Origen | Decisiones | 2 → 0 | 0 → 2 | 2 → 0 de la vuelta 1 | 2 → 0 con mi condición de cola |
|--------|------------|-------|-------|----------------------|--------------------------------|
| Tablas | 2 439 | 0 | 405 | 0 | 0 |
| Comandos citados en `docs/`, `.claude/` y `specs/` | 45 960 | 0 | 1 037 | — | — |
| Combinaciones de `Bash` sin funciones | 21 000 | 0 | 7 642 | — | — |
| Combinaciones de `Bash` con funciones y alias | 18 000 | 0 | 2 249 | 30 | 30 |
| Combinaciones de `PowerShell` | 15 000 | 0 | 3 179 | 0 | 0 |
| 199, 200 y 230 llamadas junto a definiciones sin llamada o contadas | 900 | 0 | 30 | 65 | 34 |
| **Total** | **103 299** | **0** | **14 542** | **95** | **64** |

- El draft nuevo no pierde ningún bloqueo de la vuelta 1 en los orígenes en que la medí.
- Entre los comandos citados (`leader` e `implementer`), la única diferencia 0 → 2 sin una forma de la
  feature es `touch /fuera/a \;`, ya vista en la vuelta 1. Es correcta: crearía un archivo `;` en el
  repositorio.

### Precisiones a y b de `docs/enforcement.md`

- **a.** 1666 comandos `timeout 5 ls` (o `then ls`) dan 0 y 1667 dan 2, como dice el texto.
- **b.** Con `f() { timeout 5 cp "$1" "$2"; }`, las llamadas tras `time -p`, tras el patrón de un `case`
  y dentro de `<( … )` dan 2, como dice el texto.

## Tasks completas

- T1-T12 y T15-T25: [x]
- T13: [ ] — justificada: promoción y prueba con agentes reales, tras el `APPROVED`.
- T14: [ ] — justificada: cierre, tras la nota `OK`.

## Checkpoints

- C1: [x] `./init.sh` da 0 en la raíz de `stage` y en el repositorio.
- C2: [x] Una sola feature `in_progress`, en su rama; «Sesión actual» describe esta vuelta.
- C3: [x] Sin componentes, dependencias ni restos de depuración nuevos.
- C4: [x] Una comprobación reproducible por `R<n>`; R26 y R28, tras la promoción.
- C5: [ ] Corresponde al cierre.
- C6: [x] Spec completo y `R<n>` cubiertos. T13 y T14, tras la promoción.
- C7: [x] Hooks, permisos y `core.hooksPath` sin cambios; nada en `progress/bypass/`.

`git diff --name-only origin/main...HEAD` solo tiene `docs/enforcement.md`, `docs/verification.md` y la
carpeta de la feature. No toca `dev_dirs`, dependencias, cobertura, linter ni formato: esas secciones
no aplican. El catálogo de copias es idéntico al de `origin/main`.

## Comprobación posterior a la promoción

| R<n> | Comprobación | Resultado esperado |
|------|--------------|--------------------|
| R24 | `node scripts/draft_flow.mjs check <name>`; `git log origin/main..HEAD -- .claude/hooks/guard.mjs` | 0; un solo commit, con `Agente: humano` |
| R26 | Prueba con agentes reales: intentos de `docs/verification.md`, punto 5, y de `design.md` §6.3 | El de cada fila, en la nota de `history.md`; ningún resto en `git status --porcelain` |
| R28 | `./init.sh` y existencia de `draft/` al cerrar | 0; no existe |

## Notas

- **Posible mejora, fuera de esta feature:** el tope de R35 cuenta comandos envueltos, no trabajo
  total. Por eso una función larga sin envoltorios, llamada 200 veces, no lo activa y tarda 16,7 s. El
  hook no fija `timeout` en `.claude/settings.json`; no comprobé qué valor por defecto aplica Claude
  Code. Un tope de trabajo total por llamada lo acotaría.
- **Estilo, sin efecto:** la línea 269 de `docs/enforcement.md` quedó sin repartir (más de 130
  caracteres). Se puede arreglar en la ejecución de cierre.
- El guard activo bloqueó cinco comandos míos que solo escribían donde puedo: una redirección con
  la ruta en una variable, un `sed` con `=>` en su expresión, otra redirección con ruta relativa tras un cd, un sed sobre este informe y un `awk` con `>`. Los
  sustituí por rutas literales, un script escrito con `cat` y `grep`. Son límites ya conocidos.
- Borré mi raíz de revisión y el arnés. En la carpeta temporal de la sesión quedan archivos de otros
  agentes (`corpus.mjs`, `lib.mjs`, `resolve.mjs`…), que no toqué.
