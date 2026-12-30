# Spec author — feature 52-reconocer-funciones-y-alias-en-el-guard-y-rebasar-los-drafts-de-enforcement-desfasados

**Resultado:** spec_ready

## Archivos escritos

En `specs/52-reconocer-funciones-y-alias-en-el-guard-y-rebasar-los-drafts-de-enforcement-desfasados/`:

- `requirements.md` (R1-R45)
- `design.md`
- `tasks.md` (T1-T17)
- `feature.json` (`status`) y `history.md` (Bitácora)

## Resumen

Los dos problemas del issue siguen en el código actual (`c16e765`).

- **Funciones y alias.** Hoy `f() { mv "$@"; }; f harness.json <dir>/h.json` se permite, igual
  que casi todas sus variantes: 34 de los 52 casos del corpus no dan el resultado esperado. El
  guard pasará a analizar la llamada como si ejecutara el cuerpo con sus argumentos, también
  para `git commit` y `git push`. Solo añade bloqueos.
- **Draft desfasado.** `command` dejará de dar la línea de promoción si `origin/main` cambió un
  archivo del draft. El leader aparta el draft, integra `main` con el merge revisado de siempre
  y rebasa el draft con una fusión de tres vías; después hay otra revisión.

Lo probé con un prototipo desechable fuera del repositorio: el corpus completo del guard y los
pasos D1-D14 de la receta dan el resultado esperado. La comparación con los 6281 comandos
citados en el repositorio no pierde ni añade bloqueos; no cubre los subcomandos de control
(`git commit`, `push`…) y tiene pocas funciones de shell. Con el prototipo no ejecuté la tabla
completa de casos obligatorios, los de scope ni el catálogo E1-E44: quedan para el
implementer (T5).

Durante la investigación el guard bloqueó un `grep` de solo lectura sobre `docs/index.md`
cuyo patrón, entre comillas dobles, llevaba acentos graves escapados y un `>`. Es un falso
positivo previo (issue #41); no lo rodeé y busqué con `Grep`.

La feature cambia archivos de enforcement: hará falta que el humano promueva un draft.

## Requisitos reemplazados

- `32-revisar-el-draft-antes-de-promoverlo-y-alinear-el-arranque` R14 (solo con el draft desfasado)
- `32-revisar-el-draft-antes-de-promoverlo-y-alinear-el-arranque` R15 (solo con el draft desfasado)
- `32-revisar-el-draft-antes-de-promoverlo-y-alinear-el-arranque` R18 (solo con el draft desfasado o con marcadores de conflicto)
- `11-definir-permisos-modelo-y-effort-de-cada-agente` R28 (solo con el draft desfasado o con marcadores de conflicto)
- `11-definir-permisos-modelo-y-effort-de-cada-agente` R9 (solo el leader con `park` y `rebase`)

## Preguntas abiertas para el humano

| Q | Pregunta | Propuesta por defecto |
|---|----------|-----------------------|
| Q1 | Con un draft desfasado, ¿el leader integra `origin/main` y rebasa el draft por su cuenta, avisándote, o te pide permiso antes? | Por su cuenta (R30): el merge pasa por su revisión y la promoción la sigues haciendo tú |
| Q2 | Al medir apareció un hueco previo que el issue no pide: `for a in x; do rm scripts/init.mjs; done` y `if true; then rm …; fi` se permiten hoy, porque el guard no ve el comando que va tras `do` o `then`. ¿Se deja fuera y se añade al issue #59 (envoltorios, subshells y grupos)? | Sí: dentro del cuerpo de una función sí se corrige; fuera, como criterio nuevo del #59: «Un comando tras `do`, `then` o `else` se analiza como el comando escrito directamente» |
| Q3 | Si la función escribe en una variable cuyo valor el guard no conoce, se bloquea cuando algún argumento de la llamada es una ruta protegida, aunque quizá solo se lea (p. ej. `f() { cp "$1" "$DIR/x"; }; f harness.json`). ¿Se acepta ese bloqueo de más? | Sí (R6): se evita con la ruta literal, y es la regla que ya sigue un `cp` con `$` fuera de una función |
| Q4 | Las definiciones que no están en el propio comando (el perfil del usuario o un archivo cargado con `source`) no se detectan. ¿Se quedan como limitación documentada? | Sí (R14): el issue solo pide las del mismo comando |
