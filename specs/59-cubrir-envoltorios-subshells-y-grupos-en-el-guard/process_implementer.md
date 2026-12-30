# Implementación — feature 59-cubrir-envoltorios-subshells-y-grupos-en-el-guard

**Resultado:** done

Vuelta 1/3 de la serie nueva (spec rehecho). Tasks hechas en esta vuelta: T18, T3, T19, T6, T20,
T21, T22-T24, T10, T11, T25 y T12. Quedan T13 (promoción y prueba con agentes reales) y T14
(cierre), para después del `APPROVED`. `<name>` es el nombre de la feature.

## Para mirar antes de aprobar

1. **Una corrección al código de `design.md` §9** en `expandCalls` (abajo).
2. **El tope por llamada actúa antes de lo que dice su texto** («Observaciones», 1).
3. **Una llamada vista solo tras un envoltorio o un patrón de `case` puede dar un bloqueo nuevo**
   («Observaciones», 2).

## Archivos

| Archivo | Creado/modificado | Motivo |
|---------|-------------------|--------|
| `specs/<name>/draft/_claude/hooks/guard.mjs.draft` | modificado | Los 5 bloques resueltos y `design.md` §3.3 y §9. Sin promover |
| `docs/enforcement.md` | modificado | `design.md` §4.1 y §4.2 |
| `docs/verification.md` | modificado | `design.md` §4.3: título y 6 filas |
| `specs/<name>/tasks.md`, `history.md`, este informe | modificados | Protocolo |

No toqué el guard activo (`git status --porcelain -- .claude`, sin salida).

## Corrección al prototipo: llamadas repetidas

`design.md` §9 recorre una sola cola en `expandCalls`. Los segmentos adicionales del nivel superior
van antes que los de las sustituciones, así que una llamada adicional podía expandirse primero y la
llamada corriente, con los mismos argumentos, se descartaba por repetida. La definición quedaba como
no llamada y se analizaba tal como está escrita, contra `design.md` §3.3, punto 2, y contra R9.

- Comando (`leader`): `f() { rm "$1"; }; timeout 5 f /fuera/x; echo "$(f /fuera/x)"`.
- Guard anterior 0; con el código de §9, 2; con la corrección, 0 (igual con `implementer` y
  `reviewer`).
- Cambio: las llamadas de los segmentos adicionales van a una segunda cola, que se procesa cuando
  no quedan corrientes. Así las corrientes se expanden como en el guard anterior.
- El corpus, K233 incluido, da lo mismo, y la comparación diferencial se hizo con la corrección.

## Draft de enforcement

- `node scripts/draft_flow.mjs check <name>`: `[PEND]  .claude/hooks/guard.mjs (modificado)`,
  código 1. `stale <name>`: `[OK]    … al día con origin/main`, código 0. `origin/main` sigue en
  `7f07b65`.
- Raíz de verificación:
  `C:\Users\rogar\AppData\Local\Temp\claude\s\468105425575\scratchpad\stage`, creada con `stage` y
  con la rama de la feature. `node --check` del guard, sin errores; `./init.sh`, código 0.
- `./init.sh` en el repositorio, código 0.
- La borré al terminar, con mi arnés (T11): para repetir hay que crear otra con `stage`.
- Comprobación posterior, pendiente: la promoción y la prueba con agentes reales de `design.md`
  §6.3.

## Resultados (T10)

Humo con el `command` real de `PreToolUse` de la raíz de `stage` (`docs/verification.md`, punto 3).
El arnés lee los casos de las tablas de los documentos y completa las filas en prosa según su texto.
Ninguna fila quedó sin leer.

| Conjunto | Resultado |
|----------|-----------|
| Corpus §5.1 (nuevo 2; K15, K75, K163 y K203 con `regla de scope`) | 157/157 |
| Corpus §5.2 (nuevo 0) | 64/64 |
| Ejemplos de limitaciones §5.3 (columna «Nuevo») | 27/27 |
| Feature 24, `design.md` §6 | 64/64 |
| Feature 33, §6.1 y §6.2 | 131/131 |
| Feature 34, §6 | 85/85 |
| Feature 47, §5 | 38/38 |
| Feature 52, §3.6 (L02 y L08 en 2) | 81/81 |
| Feature 64, §6 | 63/63 |
| Catálogo de copias E1-E44 | 44/44 |
| Casos obligatorios del guard (71 filas; el commit multilínea de `Bash`, en sus dos formas) | 72/72 |
| **Total** | **826/826** |
| Casos obligatorios de scope (repositorio temporal) | 11/11 |
| K63 de la feature 64, repetido en `main` del repositorio temporal | 1/1 |

El hook de protocolo no se probó: `protocol.mjs` y `.claude/settings.json` no cambian.

### V11 (R35), agente `reviewer`

| Comando | Código | Tiempo | Mensaje |
|---------|--------|--------|---------|
| `strace ` × 300 + `ls` | 2 | 356 ms | `demasiados comandos envueltos en un segmento` |
| `xargs -z ` × 300 + `ls` | 2 | 258 ms | `demasiados comandos envueltos en un segmento` |
| `f() { strace <200 veces «a»> "$1"; }; f 0; …; f 99` | 2 | 2605 ms | `demasiados comandos envueltos en una llamada` |

## Comparación diferencial (T11)

- **Versiones:** `old/`, `guard.mjs` y `harness_common.mjs` de `7f07b65`
  (`git merge-base origin/main HEAD`); `new/`, el draft final. Las dos deciden con `decide` sobre la
  raíz de `stage`, con la rama de la feature. Las respuestas de `git` se guardan en memoria durante
  la corrida.
- **Controles** (guard anterior): `echo x > README.md` (`Bash`) y `'x' > README.md`
  (`PowerShell`), del `leader`: **2 y 2**.

| Origen | Decisiones | 2 → 0 | 0 → 2 |
|--------|------------|-------|-------|
| Tablas (§5, corpus anteriores, obligatorios y E1-E44; cada comando también con `leader`, `implementer` y `reviewer`) | 2 140 | 0 | 371 |
| Comandos entre comillas invertidas de `docs/`, `.claude/` y `specs/` (10 648), en `Bash` y `PowerShell`, con tres agentes | 62 580 | 0 | 747 |
| Combinaciones de comandos, envoltorios, subshells, grupos, palabras reservadas, `case`, sustituciones y heredocs, con tres agentes | 24 267 | 0 | 11 301 |
| Combinaciones con funciones y alias (también `PowerShell`), con tres agentes | 31 071 | 0 | 6 088 |
| **Total** | **120 058** | **0** | **18 507** |

- **Ninguna regresión** (anterior 2, nuevo 0) y ninguna excepción interna distinta del tope.
- Todas las diferencias 0 → 2 tienen un envoltorio, un paréntesis, una llave, una palabra
  reservada, `!` o una línea que continúa con `\` (comprobado por expresión regular: 0 sin ninguna).
- **Barrido de comandos inofensivos** (R9, R39; 8 406 decisiones: once comandos con 20 envoltorios,
  nueve estructuras y funciones, y siete cuerpos con argumentos). Bloqueos nuevos: `grep -n rm
  README.md` tras los envoltorios sin tabla (R31) y tras `nice $N` (R32), y el caso de
  «Observaciones», 2.

## Comprobaciones de T25

| V | Comando o inspección | Esperado | Obtenido |
|---|----------------------|----------|----------|
| V4 | `grep -n "#59" docs/enforcement.md` | Sin salida, código 1 | Sin salida, 1 |
| V4 | `grep -nE "no fuera de él\|detrás de una palabra reservada o de" docs/enforcement.md` | Sin salida, código 1 | Sin salida, 1 |
| V4 | `git diff origin/main -- docs/enforcement.md` | Sin cambios en el catálogo | Sin cambios en el catálogo |
| V12 | Herramienta `Grep` con `^(<{7}\|={7}\|>{7})` sobre el draft | 0 coincidencias | 0 (ver «Observaciones», 3) |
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
| R9 | Humo de K90-K94, K96-K101, K111, K119, K180-K186, K191, K193, K194; barrido de inofensivos | 0; solo bloqueos de R2, R5, R31, R32 y R35 | 23/23 =0; el barrido, además, «Observaciones», 2 |
| R10 | Humo de K50-K59, K61-K63, K65, K146 (2) y K103 (0) | Columna «Nuevo» | 16/16 |
| R11 | Humo de K66, K232 | 2 | 2/2 =2 |
| R12 | Humo de K16-K18, K35, K47, K59, K60, K131, K137, K142, K144, K147, K156, K159 | 2 | 14/14 =2 |
| R13 | Humo de K64, K70-K77, K121-K124, K172, K209, K214, K215, K224, K230 (2) y K95, K102-K104, K109, K110, K118, K120 (0) | Columna «Nuevo» | 27/27 |
| R14 | Humo de K78, K80 (2) y K112, K117 (0) | Columna «Nuevo» | 4/4 |
| R15 | Humo de K105-K108, K113, K120, K192, K245, K246 | 0 | 9/9 =0 |
| R16 | Comparación diferencial; humo de K21, K23, K57, K67, K115, K116, K138, K150, K216, K229, K233 (2) y K114 (0) | Ninguna diferencia 2 → 0; columna «Nuevo» | 0 de 120 058; 12/12 |
| R17 | Humo de §5.1 y §5.2 | Columna «Nuevo» | 221/221 |
| R18 | Humo de los corpus 24, 33, 34, 47, 52 y 64, de los casos obligatorios (con los de scope) y de E1-E44 | El esperado de cada uno; L02 y L08 de la 52, 2 | 578/578, 11/11 de scope y K63 en `main` |
| R19 | Lectura de «Comparación diferencial» | Controles en 2, total, diferencias y ninguna regresión | Presentes. Falta la del `reviewer` |
| R20 | Lectura de `git diff origin/main -- docs/enforcement.md`: análisis, heredoc y «Sin llamada» | Textos de `design.md` §4.1 | Presentes |
| R21 | Lectura de «Limitaciones conocidas» y humo de §5.3 | Textos de §4.2; columna «Nuevo» | Presentes; 27/27 |
| R22 | Los dos `grep` de V4 y lectura de la viñeta «Funciones y alias que no se detectan» | Sin salida; sin el envoltorio en un cuerpo, la palabra reservada ni el `case` | Cumplido |
| R23 | `git diff origin/main --numstat -- docs/verification.md` y humo de sus filas | 6 filas nuevas sobre las de `main` de esta feature y el título; ninguna otra cambia | 24 añadidas y 1 cambiada (el título), sumando las de la vuelta anterior; 72/72 |
| R24 | `git status --porcelain -- .claude` y `check <name>` | Sin salida; código 1 con el guard pendiente | Sin salida; `[PEND]`, 1. Promoción: comprobación posterior |
| R25 | Lectura de «Resultados (T10)» | Un resultado por conjunto de R17 y R18 sobre `stage` | 826/826, más 11/11 y 1/1. Falta la del `reviewer` |
| R26 | Prueba con agentes reales (`design.md` §6.3) | Una fila por intento en la nota de `history.md` | Pendiente: comprobación posterior |
| R27 | Lectura de esta tabla | Una fila por `R<n>` | R1-R42. Falta la del `reviewer` |
| R28 | `./init.sh` y existencia de `draft/` al cerrar | 0; no existe | Pendiente: cierre (T14). Hoy `./init.sh` da 0 y el draft existe |
| R29 | Humo de K130-K137, K140-K149 | 2 | 18/18 =2 |
| R30 | Humo de K138, K139, K150, K151, K234 | 2 | 5/5 =2 |
| R31 | Humo de K152, K153, K155-K157 | 2 | 5/5 =2 |
| R32 | Humo de K158, K159 (2) y K195 (0) | Columna «Nuevo» | 3/3 |
| R33 | Humo de K160-K163, K171-K173, K219 (2) y K187, K190 (0) | Columna «Nuevo» | 10/10 |
| R34 | Humo de K164-K170, K210 (2) y K188, K189 (0) | Columna «Nuevo» | 10/10 |
| R35 | V11 | 2 con `demasiados comandos envueltos`, en menos de 10 s | 3/3; 2,6 s como máximo. Ver «Observaciones», 1 |
| R36 | Humo de K154, K174 | 2 | 2/2 =2 |
| R37 | Humo de K200-K213, K217-K219, K225 (2) y K240-K244, K247 (0) | Columna «Nuevo» | 24/24 |
| R38 | Humo de K220-K223, K226-K229, K231 | 2 | 9/9 =2 |
| R39 | Humo de K250-K256; barrido de inofensivos | 0 | 7/7 =0; ver «Observaciones», 2 |
| R40 | V12 | Sin marcadores, al día y corpus de la 52 | Cumplido |
| R41 | Humo de K260, K261 | 0 | 2/2 =0 |
| R42 | Humo de K262, K263 | 0 | 2/2 =0 |

## Observaciones

1. **El tope por llamada suma los análisis repetidos.** `decide` analiza el mismo comando varias
   veces y el contador de `design.md` §9 solo se pone a 0 al empezar `decide`. Medido con
   `reviewer`: `timeout 5 ls; ` repetido (y `then ls; `) se bloquea desde **1667** comandos
   envueltos, no desde 20 000; con 1666 tarda 265 ms. Es el diseño aprobado y bloquea de más, no de
   menos, pero R35 y el texto de `docs/enforcement.md` hablan de «más de 20 000 en total». No lo
   cambié: poner el contador a 0 en cada análisis es otra decisión, y habría que volver a medir el
   tercer caso de V11, que queda justo por encima de 20 000.
2. **Llamada solo vista en un segmento adicional.**
   `f() { timeout 5 cp "$1" "$2"; }; timeout 5 f harness.json /fuera/h.json`, y la misma función
   llamada con `case x in x) f …;; esac`, dan 2 (guard anterior 0): la definición se analiza además
   tal como está escrita y el destino `$2` queda sin resolver. Es lo que fija `design.md` §3.3,
   punto 2 (esa llamada no cuenta), y entra en la limitación «una función sin llamada que escribe en
   `$1`». Si el `reviewer` entiende que R39 incluye esas llamadas, es un cambio del spec. El texto de
   `design.md` §4.1 solo nombra el envoltorio, no el patrón de `case`.
3. **El guard activo bloquea el comando de V12.** `grep -cE '^(<{7}|={7}|>{7})' <draft>` se
   rechaza: el `>{7}` del patrón se lee como redirección. Es una lectura; la hice con la herramienta
   `Grep`.
4. El guard activo bloqueó además dos llamadas mías de preparación, las dos con destino fuera del
   repositorio: un `cat >` con ruta relativa tras un `cd` y unas copias con el destino en una
   variable. Las repetí de la forma que indica la documentación (`Write` y rutas absolutas
   literales).
5. En el directorio temporal de la sesión quedan archivos que no creé (`corpus.mjs`, `lib.mjs`,
   `resolve*.mjs`…); no los borré.
