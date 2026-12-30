# Spec author — feature 59-cubrir-envoltorios-subshells-y-grupos-en-el-guard

**Resultado:** spec_ready

Segunda versión, tras el pedido de cambio del 2026-12-30: la Q4 anterior se resuelve en esta
feature, sin issue nuevo.

## Archivos escritos

- `requirements.md`: R1-R36. Nuevos, R29-R36; cambian R2, R9, el glosario, la cobertura y la
  acotación de los requisitos reemplazados.
- `design.md`: §3, §4, el corpus (§5, casos K130-K195 y L23-L34), la verificación (§6) y el
  prototipo completo como diff (§9).
- `tasks.md`: T1-T17. Nuevas, T15-T17, que se hacen después de T6.
- `history.md` (Bitácora). `feature.json` sigue en `spec_ready`.

**Qué se añade.**

- `stdbuf`, `setsid`, `watch`, `exec`, y `env`, `sudo` o `command` con opciones, se analizan
  como el comando que envuelven.
- `find docs -delete`, `find -fprint README.md` y `/usr/bin/time -o README.md` se bloquean.
  También `-fprint0`, `-fprintf` y `-fls`.

**Qué más cubrí de lo que la primera versión dejaba fuera.**

- `su -c`: su forma habitual ya se bloqueaba, y la primera versión decía lo contrario por
  error. Se cubre la que se escapaba (`--command='…'`).
- `parallel`, y un envoltorio con una variable delante del comando (`nice $N rm README.md`).
- Por decisión mía, otros diez de la misma familia que nadie había nombrado: `flock`,
  `ionice`, `chrt`, `taskset`, `chroot`, `doas`, `strace`, `busybox`, `winpty` y `builtin`.
  Son una sola lista; si no los quieres, se quita.
- Un tope: un segmento con más de 1000 comandos envueltos posibles se bloquea. Sin él, un
  comando con cientos de envoltorios anidados dejaba al guard calculando sin terminar.

**Qué queda sin cubrir** (todo irá a «Limitaciones conocidas» de `docs/enforcement.md`):

- Envoltorios fuera de las listas (`unshare`, `npx`, un script propio). La lista no puede ser
  completa.
- Escrituras detrás de una palabra reservada, también `then find docs -delete`: es la Q1.
- Lo que escriben otros envoltorios con sus opciones (`strace -o`, `parallel --joblog`).
- Comandos que llegan como texto a un shell que abre el envoltorio (`sudo -s <<EOF`) o por una
  tubería (`echo rm README.md | parallel`).
- El comando en una variable (`$N rm README.md`).
- Un `find` que parte de una carpeta que contiene el repositorio (`find .. -delete`) o, para el
  `implementer`, de una con archivos de enforcement (`find scripts … -delete`). `rm -r ..` y
  `rm -r scripts` tienen hoy el mismo hueco.
- Lo del issue #57, que sigue fuera de alcance.

**Qué comprobé.** Amplié el prototipo en la carpeta temporal de la sesión y lo comparé con el
guard actual, sin ejecutar ningún comando del corpus:

- Los 189 casos de `design.md` §5 dan el resultado que pide el spec.
- 453 casos de las features 24, 33, 34, 47 y 64, los obligatorios y E1-E44: ninguna
  diferencia. Faltan 13 filas escritas en prosa o de `Write` y los casos obligatorios de
  scope; las ejecuta el implementer.
- 2060 comandos citados en los documentos y 4964 combinaciones generadas: ningún bloqueo
  perdido.
- El diff de `design.md` §9, aplicado al guard actual, reproduce el prototipo byte a byte.
- El peor caso de tiempo medido (`strace` con 900 argumentos) tarda unos 3 segundos; un
  comando corriente no cambia de forma apreciable.

El guard bloqueó tres comandos de mis propias pruebas: dos con una ruta relativa tras un `cd` a
la carpeta temporal y uno con la ruta en una variable. Los rehíce con rutas absolutas
literales.

## Requisitos reemplazados

Todos parciales; el detalle está en `requirements.md`. Son los mismos cuatro de la primera
versión; en los tres últimos la acotación incluye ahora los heredocs con `parallel` o `su`:

- `64-hacer-el-push-de-la-rama-de-la-feature-de-forma-automatica-y-pedir-autorizacion-solo-para-el-alta-del-pr` R28
- `24-corregir-el-guard-con-la-redaccion-de-r55-y-el-readme` R4
- `34-cerrar-el-hueco-de-sort-o-y-output-en-el-guard-y-sus-falsos-positivos-pendientes` R21
- `3-migrar-los-scripts-del-harness-de-python-a-node-js` R51

## Preguntas abiertas para el humano

La Q4 queda resuelta. Q1, Q2 y Q3 siguen sin respuesta; el spec aplica la propuesta por
defecto de cada una.

| Q | Pregunta | Propuesta por defecto | ¿La afecta la ampliación? |
|---|----------|-----------------------|---------------------------|
| Q1 | ¿Se analizan también las **escrituras** detrás de una palabra reservada (`if …; then rm README.md; fi`)? Los criterios no lo piden. Para `git commit`, `push`, `merge` y `pull` sí se incluye, porque un grupo puede contenerlo | No: queda como limitación. Incluirlo bloquearía los bucles corrientes con una variable (`do sed -i … "$f"`), también al `implementer` | Sí: con «no», las formas nuevas tampoco se ven ahí (`then find docs -delete`). Es el hueco más visible que queda si buscas que esto quede «totalmente resuelto» |
| Q2 | `xargs` recibe rutas que el guard no ve. ¿Se bloquea siempre una escritura con ellas (`… \| xargs rm`)? Corta también `grep -rl a docs \| xargs sed -i …` del `implementer`, que hoy pasa | Sí, como ya se hace con una variable sin expandir. La alternativa es usar rutas literales o `find <ruta> -exec` | Sí: la respuesta vale también para `parallel` |
| Q3 | Los criterios solo nombran `( … )` y `{ …; }` para los subcomandos de git, pero la historia pide que nadie «escriba fuera de su ámbito» por esa vía. ¿Se incluyen también las escrituras (`(rm README.md)`)? | Sí (R13, R14). El mismo análisis cubre `cat <(git push …)` y las líneas que continúan con `\`, que eran limitaciones | No |
