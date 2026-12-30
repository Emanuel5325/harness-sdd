# Spec author — feature 59-cubrir-envoltorios-subshells-y-grupos-en-el-guard

**Resultado:** spec_ready

## Archivos escritos

- `requirements.md`: R1-R28.
- `design.md`: diseño, textos de la documentación, corpus (§5), verificación (§6) y el
  prototipo completo como diff (§9).
- `tasks.md`: T1-T14.
- `feature.json` (`status`) y `history.md` (Bitácora).

**Qué propone.** El guard analiza, además de lo que ya analizaba, el comando que ejecuta
un envoltorio y los comandos y redirecciones de dentro de `( … )` y `{ …; }`. Solo añade
análisis: no quita ninguno, y por eso no puede dejar de bloquear lo que hoy bloquea.

**Qué comprobé.** Escribí un prototipo en la carpeta temporal de la sesión y lo comparé
con el guard actual sin ejecutar ningún comando del corpus:

- Los casos nuevos de `design.md` §5 dan el resultado que el spec pide.
- 453 casos de las features 24, 33, 34, 47 y 64, los obligatorios y E1-E44: ninguna
  diferencia. Quedan fuera de esta medición 13 filas escritas en prosa o de `Write` y los
  casos obligatorios de scope; las ejecuta el implementer.
- 1927 comandos citados en los documentos y 4047 combinaciones generadas: ningún bloqueo
  perdido. De los citados se bloquean de nuevo 32 decisiones, todas de las formas de esta
  feature.

El guard bloqueó cuatro comandos de mis propias pruebas: dos con código de `node` escrito
en la propia llamada, un `grep` con `->` junto a otro comando y una redirección a una ruta
relativa tras un `cd` a la carpeta temporal. Los rehíce con `Write`, llamadas separadas y
rutas absolutas, como pide `docs/verification.md`.

## Requisitos reemplazados

Todos parciales; el detalle está en `requirements.md`:

- `64-hacer-el-push-de-la-rama-de-la-feature-de-forma-automatica-y-pedir-autorizacion-solo-para-el-alta-del-pr` R28
- `24-corregir-el-guard-con-la-redaccion-de-r55-y-el-readme` R4
- `34-cerrar-el-hueco-de-sort-o-y-output-en-el-guard-y-sus-falsos-positivos-pendientes` R21
- `3-migrar-los-scripts-del-harness-de-python-a-node-js` R51

## Preguntas abiertas para el humano

| Q | Pregunta | Propuesta por defecto |
|---|----------|-----------------------|
| Q1 | ¿Se analizan también las **escrituras** detrás de una palabra reservada (`if …; then rm README.md; fi`)? Los criterios no lo piden. Para `git commit`, `push`, `merge` y `pull` sí se incluye, porque un grupo puede contenerlo | No: queda como limitación. Incluirlo bloquearía los bucles corrientes con una variable (`do sed -i … "$f"`), también al `implementer` |
| Q2 | `xargs` recibe rutas que el guard no ve. ¿Se bloquea siempre una escritura con ellas (`… \| xargs rm`)? Corta también `grep -rl a docs \| xargs sed -i …` del `implementer`, que hoy pasa | Sí, como ya se hace con una variable sin expandir. La alternativa es usar rutas literales o `find <ruta> -exec` |
| Q3 | Los criterios solo nombran `( … )` y `{ …; }` para los subcomandos de git, pero la historia pide que nadie «escriba fuera de su ámbito» por esa vía. ¿Se incluyen también las escrituras (`(rm README.md)`)? | Sí (R13, R14). El mismo análisis cubre `cat <(git push …)` y las líneas que continúan con `\`, que eran limitaciones |
| Q4 | Quedan fuera otros envoltorios (`stdbuf`, `watch`, `exec`, `env -i`, `sudo -u`…) y lo que escribe el propio `find` (`-delete`, `-fprint`) o `time -o`. ¿Se crea un issue? | Sí: «Cubrir en el guard otros envoltorios y las escrituras de `find` y `time`», con scope `harness`, dependiente del #59 y estos criterios: (1) `stdbuf`, `setsid`, `watch`, `exec` y `env`, `sudo` o `command` con opciones se analizan como el comando que envuelven; (2) `find docs -delete`, `find -fprint README.md` y `/usr/bin/time -o README.md` se bloquean; (3) sin regresiones sobre los corpus anteriores. También cabe ampliar el #57 |
