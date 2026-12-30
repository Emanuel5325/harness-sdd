# Spec author — feature 59-cubrir-envoltorios-subshells-y-grupos-en-el-guard

**Resultado:** spec_ready

Tercera versión del spec. Sustituye a la que se aprobó e implementó en la vuelta 1, que no llegó a
revisarse.

## Archivos escritos

- `requirements.md`: R1-R42. Nuevos, R37-R42; cambian R7, R12, R15, R16, R18, R20-R23, R30, R35 y
  R36, y la tabla de requisitos reemplazados.
- `design.md`: reescrito. Cómo encajan las palabras reservadas y la feature 52 (§3.2 y §3.3), los
  textos de los documentos (§4), el corpus (§5, 248 casos) y cómo resolver el draft (§9).
- `tasks.md`: 10 tasks siguen marcadas. T3, T6, T10, T11 y T12 vuelven a quedar sin marcar porque
  hay que rehacerlas, y se añaden T18-T25.
- `history.md` (Bitácora). `feature.json` sigue en `spec_ready`.

## Qué cambia respecto del spec aprobado

- **`do`, `then` y `else`.** `if …; then rm README.md; fi` se bloquea. La regla vale también para
  `if`, `elif`, `while`, `until`, `coproc` y `!`: es la misma lista que ya se usaba para
  `git commit` y sale con el mismo código. De paso se ve lo que va tras el patrón de un `case`.
- **Feature 52.** Un envoltorio, un subshell o un `then` dentro de una función o de un alias
  también se analiza: `f() { timeout 5 rm "$1"; }; f harness.json` se bloquea.
- **`su -c`.** Los argumentos que siguen al texto del comando ya no cuentan como parte de él.
- **Observaciones del `implementer`.** La asignación de una lista (`a=(rm README.md)`) deja de
  bloquearse. Un comentario con paréntesis (`ls # (rm README.md)`) se sigue bloqueando de más y va
  a «Limitaciones conocidas».
- **R22.** La viñeta «Funciones y alias que no se detectan» tiene texto nuevo. V4 busca ahora
  también las dos frases que quedarían falsas, no solo la remisión al issue.
- **Tope de tiempo.** Con funciones, el tope anterior no bastaba: 100 llamadas a una función con
  `strace` y 200 argumentos tardaban 107 segundos. Hay un segundo tope por llamada al guard, y
  ese caso se bloquea en 3,3 segundos.

**Aviso para el `implementer`:** quitar los marcadores del draft quedándose con los dos lados no
basta. Rompe tres casos de la feature 52 y deja pasar un comando que hoy se bloquea. `design.md`
§3.3 explica por qué y §9 trae el código.

## Qué comprobé

Resolví los conflictos en una copia fuera del repositorio; el draft y el guard activo no se han
tocado. Contra el guard de `main` (`7f07b65`):

- Los 248 casos del corpus y las 65 filas obligatorias, las de las dos features, dan lo esperado
  con el `command` real del hook. El guard activo da 52 de esas 65.
- Los corpus de las features 24, 33, 34, 47 y 64 y las filas E1-E44 no cambian. Del de la 52
  cambian dos casos, L02 y L08, que eran los huecos que esta feature cierra.
- En 57 693 decisiones comparadas no se pierde ningún bloqueo.

No comprobé 18 filas de los corpus anteriores escritas en prosa o en otro formato ni los casos
obligatorios de scope: las ejecuta el `implementer` (T10).

El guard bloqueó un comando mío, un heredoc que creaba un script de prueba en la carpeta temporal.
Lo repetí con `Write`.

## Requisitos reemplazados

Todos parciales; el detalle está en `requirements.md`. Los dos de la 52 son nuevos. En los de la
24, la 34 y la 3, la acotación incluye ahora un shell o un intérprete tras una palabra reservada.

- `52-reconocer-funciones-y-alias-en-el-guard-y-rebasar-los-drafts-de-enforcement-desfasados` R14
- `52-reconocer-funciones-y-alias-en-el-guard-y-rebasar-los-drafts-de-enforcement-desfasados` R9
- `64-hacer-el-push-de-la-rama-de-la-feature-de-forma-automatica-y-pedir-autorizacion-solo-para-el-alta-del-pr` R28
- `24-corregir-el-guard-con-la-redaccion-de-r55-y-el-readme` R4
- `34-cerrar-el-hueco-de-sort-o-y-output-en-el-guard-y-sus-falsos-positivos-pendientes` R21
- `3-migrar-los-scripts-del-harness-de-python-a-node-js` R51

## Preguntas abiertas para el humano

| Q | Pregunta | Propuesta por defecto |
|---|----------|-----------------------|
| Q1 | El criterio nuevo bloquea también los bucles que escriben en su variable, aunque las rutas estén a la vista: `for f in docs/a.md docs/b.md; do sed -i … "$f"; done` del `implementer`, que hoy pasa. ¿Se acepta? | Sí: `sed -i … "$f"` escrito directamente ya se bloquea, y el criterio pide tratarlo igual. La alternativa es escribir las rutas en el comando o usar `find <ruta> -exec`. Queda documentado |
| Q2 | El criterio nombra `do`, `then` y `else`. ¿Se incluyen también `if`, `elif`, `while`, `until`, `coproc` y `!` para las escrituras? | Sí: sin ellas, `if rm README.md; then …` seguiría pasando, y no cuesta código |
| Q3 | ¿Se deja como limitación el bloqueo de más de un comentario con paréntesis (`ls # (rm README.md)`)? | Sí: el guard ya analiza los comentarios, y quitarlos bien podría esconder un comando real |

La aprobación anterior ya resolvió las preguntas sobre `xargs`, las escrituras en subshells y los
diez envoltorios adicionales: el spec las mantiene igual.
