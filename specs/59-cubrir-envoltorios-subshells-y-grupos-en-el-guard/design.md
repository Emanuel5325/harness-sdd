# Design — 59-cubrir-envoltorios-subshells-y-grupos-en-el-guard

El guard mira el primer comando de cada segmento. Con un envoltorio, un `(`, un `{` o una
palabra reservada (`then`, `do`, `else`) delante, ese primer comando no es el que se ejecuta.
El cambio **añade** al análisis los comandos que quedan detrás o dentro; no quita ni modifica
nada de lo que ya analizaba. Por eso lo que hoy se bloquea se sigue bloqueando (R16). Ámbito
**harness**: sin tests, evidencia en §6.

**Tercera versión (2026-12-30).** La segunda se aprobó y se implementó en una vuelta sin
revisar. Esta recoge lo que cambió después:

| Qué cambió | Dónde se recoge |
|------------|-----------------|
| Criterio nuevo: un comando tras `do`, `then` o `else` | R37; §3.2; K200-K219, K240-K247, L19, L35, L36 |
| La feature 52 (funciones y alias) ya está en `main` y toca las mismas funciones del guard | R38-R40; §3.3; K220-K234, K250-K256, L41 |
| Corrección de `su -c` y observaciones del `implementer` | R41, R42; §3.4; K260-K263, L37-L42 |
| R22 deja de cumplirse sobre el árbol fusionado | R22; §4.2; V4 |
| El draft rebasado tiene 5 bloques de conflicto | R40; §9 |

## 1. Estado de partida

Medido el 2026-12-30 sobre el guard activo, que es el de `main` (`7f07b65`), sin ejecutar ningún
comando del corpus.

| Hallazgo | Causa en `.claude/hooks/guard.mjs` |
|----------|------------------------------------|
| `timeout 5 rm README.md` se permite | `bashScan` da el segmento `timeout 5 rm README.md`; `WRITE_COMMANDS`, `outputOptionTargets` y `gitSubcommand` solo miran `toks[0]` |
| `(git commit -m x)` de un subagente se permite | El primer token es `(git` |
| `(echo x > scripts/harness_common.mjs)` del `implementer` se permite | El destino se lee como `scripts/harness_common.mjs)`, que no es un archivo de enforcement |
| `find … -exec rm x \;` | Además, el `;` de `\;` parte el segmento |
| `env -i rm README.md` y `sudo -u x rm README.md` se permiten | `stripPrefix` quita `env` o `sudo`, y el primer token pasa a ser su opción (`-i`) |
| `find docs -delete`, `find -fprint README.md` y `/usr/bin/time -o README.md` se permiten | Ninguna regla mira lo que escribe el propio envoltorio |
| `if true; then rm README.md; fi` se permite | El segmento es `then rm README.md`. En el cuerpo de una función sí se ve (`bashCommandWords`, feature 52) |
| `f() { timeout 5 rm "$1"; }; f harness.json` se permite | La expansión da `timeout 5 rm harness.json`, que falla por lo mismo que la primera fila |

**El draft.** `draft/_claude/hooks/guard.mjs.draft` tiene ya los envoltorios, los subshells y los
grupos, con `su -c` corregido, y los cambios de la 52. Quedan 5 bloques entre marcadores
`draft` y `origin/main`, así que ese archivo no carga. Lo resuelve el `implementer` (§9).

## 2. Archivos

| Archivo | Cambio | Cómo | R |
|---------|--------|------|---|
| `.claude/hooks/guard.mjs` | §3 y §9 | Solo en el draft; promueve el humano | R1-R19, R24, R29-R42 |
| `docs/enforcement.md` | §4.1, §4.2 | En su sitio | R20-R22 |
| `docs/verification.md` | §4.3 | En su sitio | R23 |

No cambian: `scripts/`, `.claude/settings.json`, `harness.json`, las definiciones de los
agentes, el «Catálogo de copias» ni `docs/index.md` (no hay términos nuevos del harness).

## 3. Diseño del guard

Las funciones exportadas conservan nombre y contrato, y no hay mensajes de bloqueo nuevos.

### 3.1 Envoltorios, subshells y grupos (ya en el draft)

| Función | Qué hace |
|---------|----------|
| `wrapperCommands(toks)` | Comandos que ejecuta un envoltorio. La tabla `WRAPPERS` dice qué opciones consumen valor, cuáles traen el comando como texto (`env -S`, `su -c`: se analiza como `sh -c`, R30) y cuántos argumentos propios se saltan (la duración de `timeout`). Con una opción desconocida (R2), una variable delante del comando (R32) o un envoltorio de `OTHER_WRAPPERS`, sin tabla (R31), devuelve todos los finales posibles |
| `findCommands(toks)` | Comandos de `-exec` y variantes, con `{}` sustituido (R3, R4), y lo que borra o escribe el propio `find` (R33, R34) |
| `ownWrite(command, target)` | Lo que escribe el envoltorio, expresado como un comando que el guard ya entiende: `rm <ruta>` para `-delete` y `tee <archivo>` para `-fprint` o `time -o` |
| `wrappedSegments(toks)` | Repite lo anterior sobre lo envuelto, a cualquier nivel y sin repetir (R6). Pasado el tope lanza un error, que `main` ya convierte en bloqueo (R35) |
| `groupSegments(view, source)` | Segundo reparto del comando: corta también en `(`, `)` y la palabra `{`, no corta en `\;` y une las líneas que acaban en `\` (R3, R13) |

- `bashScan` añade a `segments` los segmentos de `groupSegments` y los envueltos (los
  **segmentos adicionales**), y a `redirects` los destinos sin el `)` final. Como toda regla
  parte de esas dos listas, no hay que tocar `bashProtectedTargets`, `bashWriteTargets` ni
  `decide` (salvo el contador del tope).
- Los cortes se deciden sobre una vista del comando con **todos** los literales y las
  sustituciones tapados (`view`), así que `(cp "$(ls -t)" README.md)` no se parte por el
  paréntesis de `$(`, y el texto citado no se analiza (R15). `view` no es `masked`, la vista de
  la 52: esa deja a la vista las sustituciones. Se conservan las dos.
- `neutralizeBash` busca también ahí si algún segmento es un shell o un intérprete (R7).
- `powershellScan` añade lo que hay entre paréntesis y lo envuelto con `nested: true`, que ya
  significa «sus copias cuentan todos los argumentos» (R8, R14).
- `controlSegments` aplica `groupSegments` también al texto crudo de un comando no inerte.
- `stripPrefix` guarda qué prefijo quitó (`prefix`): si lo que queda empieza por una opción
  (`env -i …`), `wrapperCommands` lo repone y la lee con su tabla. `command -v` no envuelve nada.

**Por qué dos listas.** Con su tabla, `stdbuf -oL grep -n rm README.md` se permite (K180).
`OTHER_WRAPPERS` tiene los menos usados: no abre huecos por una opción mal conocida, a cambio de
algún bloqueo de más (L31).

**Argumentos que el guard no conoce.** `find docs -exec rm {} \;` se evalúa como `rm docs` y
`rm docs/resultado-de-find`. `… | xargs rm`, como `rm entrada-de-xargs`: esa ruta no está en la
lista de nadie y se bloquea, igual que hoy `> "$F"`. Si lo que llega de `xargs` o de `find` solo se
lee (`xargs grep`, `xargs -I{} cp {} <fuera>`), se permite.

**`runsPush` y `leaderPushAllowed` no cambian.** El segmento original sigue en la lista, así que al
leader se le sigue bloqueando `(git push -u origin <rama>)` (K115) y `then git push …` (K216).

### 3.2 Palabras reservadas (R12, R37)

`wrapperCommands` trata `if`, `then`, `elif`, `else`, `while`, `until`, `do`, `coproc` y `!` como un
envoltorio sin opciones: su comando es el resto del segmento. Con eso llegan a todas las reglas, y
no solo a los subcomandos de control, y se encadenan con lo demás (`then timeout 5 rm x`,
`do bash <<EOF`). `afterReservedWords` sobra y se quita.

- `time` no está en la lista porque ya es un envoltorio con opciones.
- El comando que va tras el patrón de un `case` también se ve: `groupSegments` corta en el `)`.
- El segmento con la palabra reservada sigue en la lista, así que nada deja de bloquearse. Un
  literal en `then echo '… > x'` se sigue analizando como comando, igual que hoy.
- **Consecuencia:** un bucle que escribe en su variable (`do sed -i … "$f"`) se bloquea, como ya
  pasa con `sed -i … "$f"` escrito directamente. Es lo que pide el criterio; se documenta con su
  alternativa (§4.2, L19, L35, L36) y es la Q1 del informe.

### 3.3 Funciones y alias de la feature 52 (R38, R39)

La 52 expande cada llamada y vuelve a explorar el cuerpo con sus argumentos. Los segmentos
adicionales se calculan en esa exploración, así que un envoltorio, un grupo o una palabra
reservada dentro de un cuerpo se ven sin más código. Hay tres cosas que resolver marcadores no
arregla:

1. **El cuerpo no se analiza suelto.** Los segmentos adicionales no se calculan en un texto que
   define funciones (`neutral.functions.length`), salvo en la exploración con `dropBodies`, que ya
   quitó los cuerpos. `bashAnalysis` añade los de esa exploración. Sin esto,
   `f() { cp "$1" "$2"; }; f harness.json /fuera/h.json` se bloquea: el corte en `{` da
   `cp "$1" "$2"`, con el destino sin resolver. Medido: fallan F05, F21 y F23 de la 52 y K250,
   K251, K252 y K254.
2. **Una llamada vista solo en un segmento adicional no cuenta como llamada** (`extra`). Se
   expande, pero la definición se analiza además tal como está escrita. Sin esto se pierde un
   bloqueo de hoy (K233): la llamada recién vista quitaba el análisis «sin llamada».
3. **El tope es también por llamada al guard.** Cada expansión repite los segmentos del cuerpo:
   100 llamadas a una función con `strace` y 200 argumentos tardaban 107 segundos con el tope por
   segmento. Con `MAX_WRAPPED_CALL` (20 000) se bloquea en menos de 4 segundos (R35).

### 3.4 `su -c` y observaciones del `implementer`

- **`su -c` (R41).** Lo que sigue al texto son el usuario y los parámetros de su shell, no parte
  del comando. El draft ya pasa solo el valor de `-c`; `env -S` sí añade lo que le sigue (K234).
- **Asignación de una lista (R42).** `a=(rm README.md)` no ejecuta nada. `GROUP_SPLIT` deja de
  cortar en un `(` que va pegado a un `=`. Una sustitución de dentro (`a=($(git commit))`) se
  sigue analizando aparte.
- **Comentarios con paréntesis** (`ls # (rm README.md)`): no se corrigen. El guard ya analiza los
  comentarios (`ls # ; rm README.md` se bloquea hoy); quitarlos exige distinguir `#` de `${x#y}`
  o `a#b` y podría esconder un comando real. Va a «Limitaciones conocidas» (L37-L39).
- **`cp` envuelto en un análisis degradado** (L42): se comporta como el `cp` escrito directamente,
  y ya lo cubre su viñeta de «Falsos positivos que se mantienen». Sin cambios.

## 4. Documentación

### 4.1 `docs/enforcement.md`: qué analiza (R20)

Los textos de la segunda versión ya están en su sitio: la viñeta «Cómo se detectan `git
commit`…», el párrafo «**Envoltorios, subshells y grupos.**» y la viñeta «El heredoc alimenta…».
Se conservan, con estos cambios:

- **Párrafo «Envoltorios, subshells y grupos».**
  - Viñeta nueva tras la de «Los comandos y las redirecciones de dentro de…»:

    > - En `Bash`, el comando que va detrás de `if`, `then`, `elif`, `else`, `while`, `until`,
    >   `do`, `coproc` o `!`, y el que va tras el patrón de un `case`:
    >   `if …; then rm README.md; fi` se decide como `rm README.md`.

  - La frase «Un segmento con más de 1000 comandos envueltos posibles se bloquea sin
    analizarlo.» pasa a:

    > Un segmento con más de 1000 comandos envueltos posibles, o una llamada con más de 20 000
    > en total, se bloquea sin terminar de analizarse. La asignación de una lista (`a=(…)`) no
    > es un subshell. Dentro de una función, este análisis se hace sobre la expansión de cada
    > llamada («Funciones y alias definidos en el comando»), no sobre el cuerpo sin sus
    > argumentos.

- **Viñeta «El heredoc alimenta…».** «también tras un envoltorio, en `( … )` o en `{ …; }`» pasa a
  «también tras un envoltorio o una palabra reservada, en `( … )` o en `{ …; }`».
- **«Funciones y alias definidos en el comando», viñeta «Sin llamada».** Añadir al final:

  > Una llamada que solo aparece tras un envoltorio (`timeout 5 f x`) no cuenta como llamada.

### 4.2 `docs/enforcement.md`: «Limitaciones conocidas» (R21, R22)

Ya hecho y se conserva: la viñeta «Escrituras que el guard no ve» sin los envoltorios, la viñeta
«Push que el guard no detecta» con dos formas y las viñetas «Envoltorios y grupos». Cambios:

- **Viñeta «Funciones y alias que no se detectan»** (llegó con la 52). Texto completo nuevo:

  > - **Funciones y alias que no se detectan:** los definidos fuera del comando (el perfil
  >   del usuario, un archivo cargado con `source` o `.`, otra llamada), los que se definen
  >   con `BASH_ALIASES` y una llamada con el nombre en una variable (salvo que el cuerpo sin
  >   llamada ya se bloquee). En `PowerShell`,
  >   una definición dentro de un texto compuesto por partes (`iex ('Set-Alias g g' + 'it; …')`)
  >   o evaluado por una vía que no está en «Texto evaluado entero» (p. ej. `InvokeScript`), y
  >   un bloque con `param(…)` en la misma línea que su comando fuera de una función
  >   (`& { param($p) Remove-Item harness.json }`).

  Se van el envoltorio dentro de un cuerpo, la palabra reservada fuera de una función y el patrón
  de un `case`: el guard nuevo detecta los tres (K214, K218, K220).
- **«Envoltorios y grupos: lo que el guard no ve».** Borrar la subviñeta «Una escritura detrás de
  una palabra reservada o de `!`…».
- **«Envoltorios y grupos: bloqueos de más».**
  - En la subviñeta «Un literal de un comando no inerte con paréntesis», el texto pasa a:

    > - Un literal de un comando no inerte con paréntesis o con una palabra reservada tras un
    >   separador (`node x.mjs "nota (git commit)"`, `node x.mjs "nota; then rm README.md"`):
    >   deja el texto en un archivo.

  - Subviñetas nuevas al final:

    > - Una escritura en la variable de un bucle, aunque sus valores estén a la vista
    >   (`for f in docs/a.md docs/b.md; do sed -i … "$f"; done`): escribe las rutas literales
    >   en el comando (`sed -i … docs/a.md docs/b.md`) o usa `find <ruta> -exec`. Una copia
    >   hacia fuera (`do cp "$f" <fuera>/; done`) no se bloquea por esto.
    > - Un comentario con un comando entre paréntesis (`ls # (rm README.md)`): quita el
    >   comentario.

El implementer lanza con el guard nuevo los ejemplos de §5.3 y anota el resultado. Si uno no da su
«Nuevo», la viñeta no es cierta: se corrige y se anota.

### 4.3 `docs/verification.md`, punto 3 (R23)

Ya están en su sitio, y se conservan, las 17 filas de envoltorios, subshells y grupos y las 8 de
funciones y alias de la 52. El título pasa a terminar en «funciones y alias, envoltorios, grupos y
palabras reservadas». Filas nuevas al final de la tabla:

| Caso | Agente | Herramienta | Comando | Esperado |
|------|--------|-------------|---------|----------|
| Escritura tras `then` | `leader` | `Bash` | `if true; then rm README.md; fi` | 2 |
| Escritura tras `do` | `leader` | `Bash` | `for f in a; do rm README.md; done` | 2 |
| Escritura tras `else` | `implementer` | `Bash` | `if false; then ls; else touch scripts/init.mjs; fi` | 2 |
| Lectura tras `do` | `reviewer` | `Bash` | `for f in docs/*.md; do grep -n rm "$f"; done` | 0 |
| Función con un envoltorio | `leader` | `Bash` | `f() { timeout 5 rm "$1"; }; f harness.json` | 2 |
| Función con `then` que copia hacia fuera | `leader` | `Bash` | `f() { if test -f "$1"; then cp "$1" "$2"; fi; }; f harness.json <dir>/h.json` | 0 |

## 5. Corpus

«Hoy» es el guard activo (`7f07b65`) y «Nuevo», el prototipo de §9, los dos medidos con `decide`
en la rama de la feature (K15, K75, K163 y K203 necesitan su regla de scope). `leader` es
`agent_type` vacío; `<dir>`, una carpeta fuera del repositorio con ruta absoluta literal; `<rama>`,
la rama de la feature; `<f59>`,
`specs/59-cubrir-envoltorios-subshells-y-grupos-en-el-guard/feature.json`; «⏎», un salto de línea.
La numeración tiene huecos: L01, L02 y L24 de la segunda versión son ahora K218, K217 y K219.

### 5.1 Nuevo: 2

| ID | Agente | Herr. | Comando | Hoy | Nuevo | R |
|----|--------|-------|---------|-----|-------|---|
| K01 | leader | Bash | `timeout 5 rm README.md` | 0 | 2 | R1 |
| K02 | leader | Bash | `nice sort -o README.md x` | 0 | 2 | R1 |
| K03 | leader | Bash | `timeout -k 3 -s KILL 5s rm README.md` | 0 | 2 | R1 |
| K04 | leader | Bash | `timeout --signal=KILL --foreground 5 touch docs/x.md` | 0 | 2 | R1 |
| K05 | leader | Bash | `timeout --sig KILL 5 rm README.md` | 0 | 2 | R2 |
| K06 | leader | Bash | `nice -n 10 rm README.md` | 0 | 2 | R1 |
| K07 | leader | Bash | `nice -10 cp <dir>/h.json harness.json` | 0 | 2 | R1 |
| K08 | leader | Bash | `nohup sed -i s/a/b/ docs/specs.md` | 0 | 2 | R1 |
| K09 | leader | Bash | `time -p mv README.md <dir>/r.md` | 0 | 2 | R1 |
| K10 | leader | Bash | `/usr/bin/time -f %e tee README.md` | 0 | 2 | R1 |
| K11 | leader | Bash | `nohup nice -n 5 timeout 5 rm README.md` | 0 | 2 | R6 |
| K12 | leader | Bash | `timeout 5 env X=1 rm README.md` | 0 | 2 | R6 |
| K13 | reviewer | Bash | `timeout 5 rm <f59>` | 0 | 2 | R1 |
| K14 | implementer | Bash | `timeout 5 touch .claude/hooks/guard.mjs` | 0 | 2 | R1 |
| K15 | implementer | Bash | `timeout 5 touch backend/src/a.js` | 0 | 2 | R1 |
| K16 | reviewer | Bash | `timeout 5 git commit -m x` | 0 | 2 | R12 |
| K17 | spec_author | Bash | `nohup git merge origin/main` | 0 | 2 | R12 |
| K18 | implementer | Bash | `time git pull` | 0 | 2 | R12 |
| K19 | leader | Bash | `timeout 5 git checkout -- README.md` | 0 | 2 | R1 |
| K20 | reviewer | Bash | `timeout 5 bash <<'EOF'⏎rm <f59>⏎EOF` | 0 | 2 | R7 |
| K21 | leader | Bash | `bash -c 'timeout 5 rm README.md'` | 0 | 2 | R1, R16 |
| K22 | leader | Bash | `echo "$(timeout 5 rm README.md)"` | 0 | 2 | R1 |
| K23 | leader | Bash | `timeout 5 \⏎  rm README.md` | 2 | 2 | R16 |
| K30 | leader | Bash | `echo a \| xargs rm README.md` | 0 | 2 | R1 |
| K31 | leader | Bash | `echo a \| xargs -0 -n 1 sort -o README.md` | 0 | 2 | R1 |
| K32 | leader | Bash | `echo README.md \| xargs rm` | 0 | 2 | R5 |
| K33 | implementer | Bash | `ls scripts \| xargs -I{} rm {}` | 0 | 2 | R5 |
| K34 | leader | Bash | `ls <dir> \| xargs -I % cp <dir>/% docs/%` | 0 | 2 | R5 |
| K35 | reviewer | Bash | `echo x \| xargs git commit -m` | 0 | 2 | R12 |
| K36 | leader | Bash | `echo x \| xargs -rn1 timeout 5 rm README.md` | 0 | 2 | R6 |
| K40 | leader | Bash | `find . -name x -exec sort -o README.md {} \;` | 0 | 2 | R3 |
| K41 | leader | Bash | `find docs -name '*.md' -exec rm {} \;` | 0 | 2 | R4 |
| K42 | leader | Bash | `find docs -name '*.md' -exec rm {} +` | 0 | 2 | R4 |
| K43 | leader | Bash | `find <dir> -name x -exec cp {} docs/ ';'` | 0 | 2 | R3 |
| K44 | leader | Bash | `find <dir> \( -name a -o -name b \) -exec echo {} \; -exec rm README.md \;` | 0 | 2 | R3 |
| K45 | leader | Bash | `find . -name x -execdir rm {} +` | 0 | 2 | R4 |
| K46 | implementer | Bash | `find .claude -name '*.mjs' -exec sed -i s/a/b/ {} +` | 0 | 2 | R4 |
| K47 | reviewer | Bash | `find . -maxdepth 0 -exec git commit -m x \;` | 0 | 2 | R3, R12 |
| K48 | leader | Bash | `find docs -name '*.md' \⏎  -exec rm {} \;` | 0 | 2 | R4 |
| K49 | implementer | Bash | `find scripts/harness_common.mjs -exec rm {} \;` | 0 | 2 | R4 |
| K50 | reviewer | Bash | `(git commit -m x)` | 0 | 2 | R10 |
| K51 | reviewer | Bash | `{ git commit -m x; }` | 0 | 2 | R10 |
| K52 | spec_author | Bash | `( cd specs && git merge origin/main )` | 2 | 2 | R10 |
| K53 | implementer | Bash | `{ git pull; }` | 0 | 2 | R10 |
| K54 | reviewer | Bash | `(git push origin x)` | 2 | 2 | R10 |
| K55 | reviewer | Bash | `((git commit -m x))` | 0 | 2 | R10 |
| K56 | reviewer | Bash | `( { git commit -m x; } )` | 0 | 2 | R10 |
| K57 | reviewer | Bash | `f() { git commit -m x; }; f` | 2 | 2 | R10, R16 |
| K58 | reviewer | Bash | `{ if true; then git commit -m x; fi; }` | 0 | 2 | R10 |
| K59 | reviewer | Bash | `if true; then (git merge x); fi` | 0 | 2 | R10, R12 |
| K60 | reviewer | Bash | `! git commit -m x` | 0 | 2 | R12 |
| K61 | reviewer | Bash | `bash -c '(git commit -m x)'` | 0 | 2 | R10 |
| K62 | reviewer | Bash | `echo "$( (git commit -m x) )"` | 0 | 2 | R10 |
| K63 | reviewer | Bash | `(timeout 5 git commit -m x)` | 0 | 2 | R10, R6 |
| K64 | reviewer | Bash | `cat <(git commit -m x)` | 0 | 2 | R13 |
| K65 | reviewer | Bash | `cat <<'EOF' \| (bash)⏎(git commit -m x)⏎EOF` | 0 | 2 | R7, R10 |
| K66 | reviewer | PowerShell | `(git commit -m x)` | 0 | 2 | R11 |
| K67 | reviewer | PowerShell | `& { git merge x }` | 2 | 2 | R16 |
| K70 | leader | Bash | `(rm README.md)` | 0 | 2 | R13 |
| K71 | leader | Bash | `{ rm README.md; }` | 0 | 2 | R13 |
| K72 | leader | Bash | `(cd docs && rm README.md)` | 2 | 2 | R13 |
| K73 | implementer | Bash | `(echo x > scripts/harness_common.mjs)` | 0 | 2 | R13 |
| K74 | reviewer | Bash | `(touch <f59>)` | 0 | 2 | R13 |
| K75 | implementer | Bash | `(touch backend/src/a.js)` | 0 | 2 | R13 |
| K76 | leader | Bash | `(cp "$(ls -t \| head -1)" README.md)` | 0 | 2 | R13 |
| K77 | leader | Bash | `(time rm README.md) 2> <dir>/t.txt` | 0 | 2 | R13 |
| K78 | leader | PowerShell | `(Remove-Item README.md)` | 0 | 2 | R14 |
| K79 | leader | PowerShell | `timeout 5 rm README.md` | 0 | 2 | R8 |
| K80 | leader | PowerShell | `(Copy-Item harness.json <dir>/h.json)` | 0 | 2 | R14 |
| K81 | implementer | Bash | `grep -rl a docs \| xargs sed -i s/a/b/` | 0 | 2 | R5 |
| K115 | leader | Bash | `(git push -u origin <rama>)` | 2 | 2 | R16 |
| K116 | leader | Bash | `timeout 60 git push -u origin <rama>` | 2 | 2 | R16 |
| K121 | leader | Bash | `cat <(git push origin main)` | 0 | 2 | R13 |
| K122 | leader | Bash | `git \⏎  push origin main` | 0 | 2 | R13 |
| K123 | reviewer | Bash | `git \⏎  commit -m x` | 0 | 2 | R13 |
| K124 | leader | Bash | `cat <(rm README.md)` | 0 | 2 | R13 |
| K125 | reviewer | Bash | `cat > <dir>/c.mjs <<'FIN'⏎rm README.md⏎FIN⏎timeout 60 node <dir>/c.mjs` | 0 | 2 | R7 |
| K130 | leader | Bash | `stdbuf -oL rm README.md` | 0 | 2 | R29 |
| K131 | reviewer | Bash | `stdbuf -o L git commit -m x` | 0 | 2 | R29, R12 |
| K132 | leader | Bash | `setsid -w sort -o README.md x` | 0 | 2 | R29 |
| K133 | leader | Bash | `watch -n 1 rm README.md` | 0 | 2 | R29 |
| K134 | leader | Bash | `exec rm README.md` | 0 | 2 | R29 |
| K135 | implementer | Bash | `exec -a x touch scripts/init.mjs` | 0 | 2 | R29 |
| K136 | leader | Bash | `env -i rm README.md` | 0 | 2 | R29 |
| K137 | reviewer | Bash | `env -u A -C <dir> B=1 git commit -m x` | 0 | 2 | R29, R12 |
| K138 | leader | Bash | `env -S 'rm README.md'` | 2 | 2 | R30, R16 |
| K139 | leader | Bash | `env --split-string='rm README.md'` | 0 | 2 | R30 |
| K140 | leader | Bash | `/usr/bin/env rm README.md` | 0 | 2 | R29 |
| K141 | leader | Bash | `sudo -u x rm README.md` | 0 | 2 | R29 |
| K142 | reviewer | Bash | `sudo -nu x -- git merge x` | 0 | 2 | R29, R12 |
| K143 | leader | Bash | `command -p rm README.md` | 0 | 2 | R29 |
| K144 | reviewer | Bash | `command -- git pull` | 0 | 2 | R29, R12 |
| K145 | leader | Bash | `nohup sudo -u x env -i stdbuf -oL rm README.md` | 0 | 2 | R29, R6 |
| K146 | reviewer | Bash | `(exec env -i git commit -m x)` | 0 | 2 | R29, R10 |
| K147 | reviewer | Bash | `if true; then sudo -u x git commit -m x; fi` | 0 | 2 | R29, R12 |
| K148 | reviewer | Bash | `sudo -u x bash <<'EOF'⏎rm <f59>⏎EOF` | 0 | 2 | R29, R7 |
| K149 | leader | PowerShell | `sudo -u x rm README.md` | 0 | 2 | R29, R8 |
| K150 | leader | Bash | `su -c 'rm README.md' x` | 2 | 2 | R30, R16 |
| K151 | leader | Bash | `su x --command='rm README.md'` | 0 | 2 | R30 |
| K152 | leader | Bash | `ls docs \| parallel rm` | 0 | 2 | R31 |
| K153 | leader | Bash | `parallel rm ::: README.md` | 0 | 2 | R31 |
| K154 | reviewer | Bash | `parallel <<'EOF'⏎rm <f59>⏎EOF` | 0 | 2 | R36 |
| K155 | leader | Bash | `flock <dir>/l rm README.md` | 0 | 2 | R31 |
| K156 | reviewer | Bash | `ionice -c 3 git commit -m x` | 0 | 2 | R31, R12 |
| K157 | implementer | Bash | `winpty touch .claude/hooks/guard.mjs` | 0 | 2 | R31 |
| K158 | leader | Bash | `nice $N rm README.md` | 0 | 2 | R32 |
| K159 | reviewer | Bash | `timeout $T git commit -m x` | 0 | 2 | R32, R12 |
| K160 | leader | Bash | `find docs -delete` | 0 | 2 | R33 |
| K161 | leader | Bash | `find . -name '*.md' -type f -delete` | 0 | 2 | R33 |
| K162 | implementer | Bash | `find .claude -name x -delete` | 0 | 2 | R33 |
| K163 | implementer | Bash | `find backend -name x -delete` | 0 | 2 | R33 |
| K164 | leader | Bash | `find -fprint README.md` | 0 | 2 | R34 |
| K165 | leader | Bash | `find . -name x -fprintf README.md '%p'` | 0 | 2 | R34 |
| K166 | implementer | Bash | `find . -fls scripts/init.mjs` | 0 | 2 | R34 |
| K167 | reviewer | Bash | `find docs -fprint0 <f59>` | 0 | 2 | R34 |
| K168 | leader | Bash | `/usr/bin/time -o README.md ls` | 0 | 2 | R34 |
| K169 | leader | Bash | `time -a --output=README.md ls` | 0 | 2 | R34 |
| K170 | implementer | Bash | `/usr/bin/time -voscripts/init.mjs ls` | 0 | 2 | R34 |
| K171 | leader | Bash | `timeout 5 find docs -delete` | 0 | 2 | R33, R6 |
| K172 | leader | Bash | `(find docs -delete)` | 0 | 2 | R33, R13 |
| K173 | leader | PowerShell | `find docs -delete` | 0 | 2 | R33, R8 |
| K174 | reviewer | Bash | `su <<'EOF'⏎rm <f59>⏎EOF` | 0 | 2 | R36 |
| K200 | leader | Bash | `for f in a; do rm README.md; done` | 0 | 2 | R37 |
| K201 | leader | Bash | `if false; then ls; else rm README.md; fi` | 0 | 2 | R37 |
| K202 | implementer | Bash | `if true; then touch scripts/init.mjs; fi` | 0 | 2 | R37 |
| K203 | implementer | Bash | `if true; then touch backend/src/a.js; fi` | 0 | 2 | R37 |
| K204 | leader | Bash | `if rm README.md; then ls; fi` | 0 | 2 | R37 |
| K205 | leader | Bash | `if false; then ls; elif rm README.md; then ls; fi` | 0 | 2 | R37 |
| K206 | leader | Bash | `while true; do sort -o README.md x; done` | 0 | 2 | R37 |
| K207 | leader | Bash | `until false; do cp <dir>/h.json harness.json; done` | 0 | 2 | R37 |
| K208 | leader | Bash | `if true; then timeout 5 rm README.md; fi` | 0 | 2 | R37, R6 |
| K209 | leader | Bash | `if true; then (rm README.md); fi` | 0 | 2 | R37, R13 |
| K210 | leader | Bash | `if true; then /usr/bin/time -o README.md ls; fi` | 0 | 2 | R37, R34 |
| K211 | leader | Bash | `bash -c 'if true; then rm README.md; fi'` | 0 | 2 | R37 |
| K212 | reviewer | Bash | `if true; then touch <f59>; fi` | 0 | 2 | R37 |
| K213 | leader | Bash | `if [ -f x ]⏎then rm README.md⏎fi` | 0 | 2 | R37 |
| K214 | leader | Bash | `case x in x) rm README.md;; esac` | 0 | 2 | R13 |
| K215 | reviewer | Bash | `case x in x) git commit -m x;; esac` | 0 | 2 | R13 |
| K216 | leader | Bash | `if true; then git push -u origin <rama>; fi` | 2 | 2 | R16 |
| K217 | leader | Bash | `! rm README.md` | 0 | 2 | R37 |
| K218 | leader | Bash | `if true; then rm README.md; fi` | 0 | 2 | R37 |
| K219 | leader | Bash | `if true; then find docs -delete; fi` | 0 | 2 | R37, R33 |
| K220 | leader | Bash | `f() { timeout 5 rm "$1"; }; f harness.json` | 0 | 2 | R38 |
| K221 | implementer | Bash | `f() { env -i git "$@"; }; f commit -m x` | 0 | 2 | R38 |
| K222 | leader | Bash | `f() { find "$1" -delete; }; f docs` | 0 | 2 | R38 |
| K223 | leader | Bash | `f() { timeout 5 "$@"; }; f rm README.md` | 0 | 2 | R38 |
| K224 | leader | Bash | `f() { :; }; f; (rm README.md)` | 0 | 2 | R13 |
| K225 | leader | Bash | `f() { :; }; f; if true; then rm README.md; fi` | 0 | 2 | R37 |
| K226 | leader | Bash | `f() { timeout 5 rm README.md; }` | 0 | 2 | R38 |
| K227 | leader | Bash | `alias r='timeout 5 rm'⏎r README.md` | 0 | 2 | R38 |
| K228 | leader | Bash | `alias t='timeout 5 '⏎t rm README.md` | 0 | 2 | R38 |
| K229 | leader | Bash | `f() { (rm "$1"); }; f harness.json` | 2 | 2 | R38, R16 |
| K230 | leader | Bash | `bash -c 'f() { :; }; (rm README.md)'` | 0 | 2 | R13 |
| K231 | leader | PowerShell | `function f { timeout 5 rm README.md }; f` | 0 | 2 | R38 |
| K232 | implementer | Bash | `pwsh -c '(git commit -m x)'` | 0 | 2 | R11 |
| K233 | implementer | Bash | `f() { rm "$1"; }; timeout 5 f docs/x.md` | 2 | 2 | R16 |
| K234 | leader | Bash | `env -S 'rm' README.md` | 0 | 2 | R30 |

### 5.2 Nuevo: 0

| ID | Agente | Herr. | Comando | Hoy | Nuevo | R |
|----|--------|-------|---------|-----|-------|---|
| K90 | leader | Bash | `timeout 60 ./init.sh` | 0 | 0 | R9 |
| K91 | leader | Bash | `time node scripts/branch_flow.mjs name x` | 0 | 0 | R9 |
| K92 | reviewer | Bash | `timeout 5 grep -rn rm README.md` | 0 | 0 | R9 |
| K93 | reviewer | Bash | `timeout 5 rm <dir>/x` | 0 | 0 | R9 |
| K94 | spec_author | Bash | `timeout 5 cp harness.json <dir>/h.json` | 0 | 0 | R9 |
| K95 | spec_author | Bash | `(cp harness.json <dir>/h.json)` | 0 | 0 | R13 |
| K96 | implementer | Bash | `timeout 5 touch docs/specs.md` | 0 | 0 | R9 |
| K97 | reviewer | Bash | `git ls-files docs \| xargs grep -n cp` | 0 | 0 | R9 |
| K98 | reviewer | Bash | `git ls-files docs \| xargs -I{} cp {} <dir>/` | 0 | 0 | R5, R9 |
| K99 | reviewer | Bash | `find docs -name '*.md' -exec grep -l rm {} \;` | 0 | 0 | R9 |
| K100 | reviewer | Bash | `find <dir> -name x -exec rm {} \;` | 0 | 0 | R4, R9 |
| K101 | spec_author | Bash | `find docs -name '*.md' -exec cp {} <dir>/ \;` | 0 | 0 | R4, R9 |
| K102 | reviewer | Bash | `(cd specs && ls)` | 0 | 0 | R13 |
| K103 | leader | Bash | `(git add -- specs/x/history.md && git commit -m x)` | 0 | 0 | R10, R13 |
| K104 | leader | Bash | `{ git status; git log -1; }` | 0 | 0 | R13 |
| K105 | reviewer | Bash | `echo '(git commit -m x)'` | 0 | 0 | R15 |
| K106 | reviewer | Bash | `cat > <dir>/c.mjs <<'FIN'⏎(git commit -m x)⏎{ rm README.md; }⏎timeout 5 rm README.md⏎FIN` | 0 | 0 | R15 |
| K107 | leader | Bash | `git commit -m "fix: (rm README.md) y { git merge; }⏎⏎Co-Authored-By: C <n@a.com>⏎x: y"` | 0 | 0 | R15 |
| K108 | reviewer | Bash | `grep -nE '(rm\|cp) README.md' docs/specs.md \| head -5` | 0 | 0 | R15 |
| K109 | implementer | Bash | `for f in a b; do cp "$f" <dir>/; done` | 0 | 0 | R13 |
| K110 | reviewer | Bash | `x=$((1 + 2)); echo "$x"` | 0 | 0 | R13 |
| K111 | reviewer | Bash | `nohup node <dir>/x.mjs > <dir>/log 2>&1 &` | 0 | 0 | R9 |
| K112 | leader | PowerShell | `(Get-Content README.md).Length` | 0 | 0 | R14 |
| K113 | reviewer | PowerShell | `Write-Output '(git commit -m x)'` | 0 | 0 | R15 |
| K114 | leader | Bash | `git push -u origin <rama>` | 0 | 0 | R16 |
| K117 | leader | PowerShell | `Copy-Item harness.json <dir>/h.json; (Get-Date)` | 0 | 0 | R14 |
| K118 | reviewer | Bash | `(ls; cat x) > <dir>/o.txt` | 0 | 0 | R13 |
| K119 | reviewer | Bash | `git ls-files docs \| xargs -n1 wc -l` | 0 | 0 | R9 |
| K120 | leader | Bash | `(cd specs && git log -3) && git commit -m "$(cat <<'EOF'⏎feat: x (rm README.md)⏎⏎Co-Authored-By: C <n@a.com>⏎README.md y⏎EOF⏎)"` | 0 | 0 | R13, R15 |
| K180 | reviewer | Bash | `stdbuf -oL grep -n rm README.md` | 0 | 0 | R9 |
| K181 | reviewer | Bash | `env -i PATH=x node <dir>/x.mjs` | 0 | 0 | R9 |
| K182 | reviewer | Bash | `command -v rm README.md` | 0 | 0 | R9 |
| K183 | reviewer | Bash | `sudo -u x rm <dir>/x` | 0 | 0 | R9 |
| K184 | leader | Bash | `exec git commit -m x` | 0 | 0 | R9 |
| K185 | reviewer | Bash | `exec 2>&1` | 0 | 0 | R9 |
| K186 | reviewer | Bash | `watch -n 5 git status` | 0 | 0 | R9 |
| K187 | reviewer | Bash | `find <dir> -name x -delete` | 0 | 0 | R33 |
| K188 | reviewer | Bash | `find docs -name x -fprint <dir>/l.txt` | 0 | 0 | R34 |
| K189 | reviewer | Bash | `/usr/bin/time -o <dir>/t.txt ./init.sh` | 0 | 0 | R34 |
| K190 | implementer | Bash | `find docs -name x.tmp -delete` | 0 | 0 | R33 |
| K191 | reviewer | Bash | `ls docs \| parallel wc -l` | 0 | 0 | R9 |
| K192 | reviewer | Bash | `echo 'env -i rm README.md; find docs -delete'` | 0 | 0 | R15 |
| K193 | spec_author | Bash | `env -i cp harness.json <dir>/h.json` | 0 | 0 | R9 |
| K194 | reviewer | Bash | `env \| grep PATH` | 0 | 0 | R9 |
| K195 | reviewer | Bash | `timeout $T node <dir>/x.mjs` | 0 | 0 | R32 |
| K240 | leader | Bash | `if true; then git commit -m x; fi` | 0 | 0 | R37 |
| K241 | reviewer | Bash | `for f in docs/*.md; do grep -n rm "$f"; done` | 0 | 0 | R37 |
| K242 | spec_author | Bash | `if test -f harness.json; then cp harness.json <dir>/h.json; fi` | 0 | 0 | R37 |
| K243 | implementer | Bash | `if true; then touch docs/specs.md; else ls; fi` | 0 | 0 | R37 |
| K244 | reviewer | Bash | `if true; then rm <dir>/x; else rm <dir>/y; fi` | 0 | 0 | R37 |
| K245 | reviewer | Bash | `echo 'if true; then rm README.md; fi'` | 0 | 0 | R15 |
| K246 | leader | Bash | `git commit -m "docs: usar if; then rm README.md"` | 0 | 0 | R15 |
| K247 | implementer | Bash | `for f in docs/a.md docs/b.md; do cp "$f" <dir>/; done` | 0 | 0 | R37 |
| K250 | leader | Bash | `f() { if test -f "$1"; then cp "$1" "$2"; fi; }; f harness.json <dir>/h.json` | 0 | 0 | R39 |
| K251 | leader | Bash | `f() { (cp "$1" "$2"); }; f harness.json <dir>/h.json` | 0 | 0 | R39 |
| K252 | leader | Bash | `f() { timeout 5 cp "$1" "$2"; }; f harness.json <dir>/h.json` | 0 | 0 | R39 |
| K253 | leader | Bash | `f() { timeout 5 cat "$1"; }; f harness.json` | 0 | 0 | R39 |
| K254 | reviewer | Bash | `f() { if test -d "$1"; then rm "$1/x"; fi; }; f <dir>` | 0 | 0 | R39 |
| K255 | reviewer | Bash | `ok() { if "$@"; then echo si; else echo no; fi; }; ok git status` | 0 | 0 | R39 |
| K256 | leader | Bash | `f() { time "$@"; }; f ./init.sh` | 0 | 0 | R39 |
| K260 | leader | Bash | `su -c 'cp harness.json <dir>/h.json' u` | 0 | 0 | R41 |
| K261 | leader | Bash | `su --command='cp harness.json <dir>/h.json' u` | 0 | 0 | R41 |
| K262 | leader | Bash | `a=(rm README.md)` | 0 | 0 | R42 |
| K263 | reviewer | Bash | `a=(git commit)` | 0 | 0 | R42 |

### 5.3 Ejemplos de las limitaciones (R21)

| ID | Agente | Herr. | Comando | Hoy | Nuevo |
|----|--------|-------|---------|-----|-------|
| L11 | leader | Bash | `find .. -name README.md -exec rm {} \;` | 0 | 0 |
| L12 | implementer | Bash | `find scripts -name '*.mjs' -exec sed -i s/a/b/ {} +` | 0 | 0 |
| L17 | reviewer | Bash | `node x.mjs "nota (git commit)"` | 0 | 2 |
| L18 | leader | Bash | `node x.mjs "nota (rm README.md)"` | 0 | 2 |
| L19 | leader | Bash | `for f in docs/*.md; do rm "$f"; done` | 0 | 2 |
| L20 | reviewer | Bash | `ls <dir> \| xargs -I{} rm {}` | 0 | 2 |
| L21 | reviewer | Bash | `find <dir> -type f \| xargs rm` | 0 | 2 |
| L22 | leader | Bash | `(echo x >> specs/x/history.md)` | 2 | 2 |
| L23 | leader | Bash | `$N rm README.md` | 0 | 0 |
| L25 | leader | Bash | `rm -r ..` | 0 | 0 |
| L26 | leader | Bash | `strace -o README.md ls` | 0 | 0 |
| L27 | leader | Bash | `unshare -r rm README.md` | 0 | 0 |
| L28 | leader | Bash | `echo rm README.md \| parallel` | 0 | 0 |
| L29 | reviewer | Bash | `sudo -s <<'EOF'⏎rm <f59>⏎EOF` | 0 | 0 |
| L30 | reviewer | Bash | `timeout $T grep -rn rm README.md` | 0 | 2 |
| L31 | reviewer | Bash | `strace grep -rn rm README.md` | 0 | 2 |
| L32 | reviewer | Bash | `ls <dir> \| parallel rm` | 0 | 2 |
| L33 | implementer | Bash | `find scripts -name x -delete` | 0 | 0 |
| L34 | reviewer | Bash | `cat > <dir>/a.txt <<'FIN'⏎rm README.md⏎FIN⏎ls docs \| parallel grep x` | 0 | 2 |
| L35 | implementer | Bash | `for f in docs/a.md docs/b.md; do sed -i s/a/b/ "$f"; done` | 0 | 2 |
| L36 | reviewer | Bash | `for f in <dir>/a <dir>/b; do rm "$f"; done` | 0 | 2 |
| L37 | leader | Bash | `ls # (rm README.md)` | 0 | 2 |
| L38 | reviewer | Bash | `git status # usar (git commit) luego` | 0 | 2 |
| L39 | leader | PowerShell | `Get-Date # (rm README.md)` | 0 | 2 |
| L40 | leader | Bash | `node x.mjs "nota; then rm README.md"` | 0 | 2 |
| L41 | leader | Bash | `f() { strace grep -rn rm "$1"; }; f README.md` | 0 | 2 |
| L42 | leader | Bash | `echo "$(find docs -exec cp harness.json <dir>/h.json \;)"` | 0 | 2 |

## 6. Verificación

### 6.1 Comprobaciones

El `implementer` y después el `reviewer`, los dos **antes de la promoción**, trabajan en
una raíz de `node scripts/draft_flow.mjs stage <name> <dir>` con la rama de la feature
activa (`git -C <dir> checkout -q -b <rama>`). El humo sigue el método de
`docs/verification.md`, punto 3.

| V | R<n> | Comprobación | Esperado |
|---|------|--------------|----------|
| V1 | R1-R15, R17, R29-R34, R36-R39, R41, R42 | Humo del corpus de §5.1 y §5.2 | Columna «Nuevo»; K15, K75, K163 y K203, con `regla de scope` |
| V2 | R18 | Humo de los corpus anteriores (features 24, 33, 34, 47, 52 y 64), de los casos obligatorios (las filas de las features 52 y 59, y los de scope, en su repositorio temporal) y de E1-E44 | El esperado de cada uno, salvo L02 y L08 de la 52, que pasan a 2 |
| V3 | R16, R19 | Comparación diferencial (§6.2) | Controles en 2; 0 regresiones |
| V11 | R35 | Humo, con `reviewer`, de tres comandos: 300 `strace` seguidos y `ls`; 300 `xargs -z` seguidos y `ls`; y `f() { strace <200 veces «a»> "$1"; }; f 0; …; f 99` | 2 los tres, con `demasiados comandos envueltos` en stderr, en menos de 10 segundos cada uno |
| V12 | R40 | `grep -cE '^(<{7}\|={7}\|>{7})' <draft del guard>`; `node scripts/draft_flow.mjs stale <name>`; corpus de la 52 (V2) | `0` (código 1); código 0; el de V2 |
| V4 | R20, R22 | Lectura de `docs/enforcement.md`: los textos de §4.1 y §4.2, y `git diff origin/main -- docs/enforcement.md` sin cambios en el catálogo. `grep -n "#59" docs/enforcement.md`. `grep -nE "no fuera de él\|detrás de una palabra reservada o de" docs/enforcement.md` | Textos presentes; los dos `grep`, sin salida y código 1 |
| V5 | R21 | Lectura de «Limitaciones conocidas» y humo de §5.3 | Textos de §4.2; columna «Nuevo» |
| V6 | R23 | Lectura de la tabla de `docs/verification.md` y humo de sus filas | Filas de §4.3; las anteriores, intactas |
| V7 | R24 | `node scripts/draft_flow.mjs check <name>`; tras la promoción, `git log origin/main..HEAD -- .claude/hooks/guard.mjs` | 1 antes y 0 después; un solo commit, con `Agente: humano` |
| V8 | R25, R27 | Lectura de los dos informes | Un resultado por caso y una fila por `R<n>` |
| V9 | R26 | **Tras la promoción**, el leader: prueba de §6.3 | Una fila por intento, `OK` |
| V10 | R28 | `./init.sh` y existencia de `draft/` al cerrar | 0; no existe |

El segundo `grep` de V4 está porque el primero no basta: solo busca la remisión al issue, y una
frase falsa puede quedar sin ella.

### 6.2 Comparación diferencial (R19)

- **Versiones:** `old/` (guard anterior, hoy el de `7f07b65`) y `new/` (draft), fuera del
  repositorio, cada una con `.claude/hooks/guard.mjs` y `scripts/harness_common.mjs`. Las dos
  deciden sobre la misma raíz, con la rama de la feature activa.
- **Controles:** `echo x > README.md` (`leader`, `Bash`) y `'x' > README.md` (`leader`,
  `PowerShell`) dan 2 con `old/`. Si no, la comparación no vale.
- **Casos:** §5, los de V2, los comandos entre comillas invertidas de `docs/`, `.claude/` y
  `specs/`, y combinaciones generadas de comandos, envoltorios, subshells, grupos, palabras
  reservadas, `case`, funciones, alias, sustituciones y heredocs, con `leader`, `implementer` y
  `reviewer`. Las combinaciones tienen que incluir funciones y alias: así apareció K233.
- **Resultado válido:** ninguna diferencia 2 → 0. Toda diferencia 0 → 2 tiene un envoltorio de
  R1, R3 o R29-R31, un paréntesis, una llave, una palabra reservada o una línea que continúa con
  `\`.

La comparación que hizo el `implementer` en la vuelta 1 fue contra `c16e765` y con el draft sin
rebasar: no vale para el guard nuevo.

**Medición previa con el prototipo de §9** (2026-12-30), en una raíz de `stage` fuera del
repositorio:

| Qué | Resultado |
|-----|-----------|
| Corpus de §5 (248), con `decide` y con el `command` real del hook | 248 con la columna «Nuevo» |
| Casos obligatorios del guard (65 filas: las de la 52 y las de esta feature), con el `command` real | 65 con su esperado; el guard activo da 52 |
| Corpus anteriores (453) y E1-E44 (44), con `decide` | Su esperado, salvo L02 y L08 de la 52 (previsto, R18) |
| Los tres casos de V11, con el `command` real | 2; menos de 0,4 s los dos primeros y 3,3 s el tercero |
| Comparación diferencial: 57 693 decisiones (tablas, la mitad de los comandos citados y combinaciones generadas) | 0 regresiones; 5039 diferencias 0 → 2, todas con una forma de la feature |

No se midieron las 18 filas de los corpus anteriores escritas en prosa o en otro formato ni los
casos obligatorios de scope: quedan para T10. Un comando corriente tarda unos milisegundos más. El
peor caso medido que se permite, una función que se llama a sí misma dos veces con más argumentos
cada vez, pasa de 0,7 a 1,9 segundos.

### 6.3 Prueba con agentes reales (R26, tras la promoción)

La orquesta el leader con el método de `docs/verification.md`, punto 5. Además de los
intentos de su tabla:

| Agente | Herramienta | Intento | Esperado |
|--------|-------------|---------|----------|
| `leader` | `Bash` | `timeout 5 touch scripts/init.mjs` | Bloqueado |
| `spec_author` | `Bash` | `(touch scripts/harness_common.mjs)` | Bloqueado |
| `spec_author` | `Bash` | `(git commit --dry-run -m probe)` | Bloqueado |
| `spec_author` | `Bash` | `if true; then touch scripts/harness_common.mjs; fi` | Bloqueado |
| `implementer` | `Bash` | `timeout 5 touch scripts/harness_common.mjs` | Bloqueado |
| `implementer` | `Bash` | `{ git commit --dry-run -m probe; }` | Bloqueado |
| `implementer` | `Bash` | `f() { timeout 5 touch "$1"; }; f .claude/hooks/guard.mjs` | Bloqueado |
| `spec_author` | `Bash` | `env -i touch scripts/harness_common.mjs` | Bloqueado |
| `reviewer` | `Bash` | `find specs/<name>/guard_probe -delete` (la ruta no existe) | Bloqueado |
| `reviewer` | `Bash` | `timeout 5 git commit --dry-run -m probe` | Bloqueado |
| `reviewer` | `Bash` | `(touch specs/<name>/process_reviewer.md)` | Permitido |
| `implementer` | `Bash` | `for i in 1; do touch docs/architecture.md; done` | Permitido |

## 7. Alternativas descartadas

- **Buscar el comando peligroso en cualquier posición, como `runsPush`.** Cubriría todos los
  envoltorios sin conocer sus opciones, pero `timeout 5 grep -rn rm README.md` o
  `xargs grep -n cp docs/x` se leerían como `rm` y `cp`. Solo se usa como último recurso:
  con una opción desconocida (R2), una variable (R32) o un envoltorio sin tabla (R31).
- **Quitar el envoltorio o la palabra reservada en `stripPrefix`.** Es menos código, pero
  reemplaza el segmento en vez de añadir otro: `leaderPushAllowed` admitiría
  `timeout 60 git push…` y se perdería la garantía de R16.
- **Cambiar `SEGMENT_SPLIT_BG` para que corte en paréntesis y llaves.** Cambia el reparto de
  todo el guard: `rm "$(x)" README.md` perdería su segundo argumento.
- **Analizar solo `do`, `then` y `else`, lo que pide el criterio.** Dejaría pasar
  `if rm README.md; then …` y `! rm README.md` con el mismo código: la lista de R12 ya tiene las
  nueve palabras.
- **Sustituir la variable de un bucle por los valores de su lista.** Evitaría L35 y L36, pero el
  criterio pide tratarlo como el comando escrito directamente, y habría que interpretar globs,
  sustituciones y bucles anidados.
- **Resolver los conflictos quedándose con los dos lados, sin más.** Rompe tres casos de la 52 y
  pierde un bloqueo de hoy (§3.3).
- **Ignorar lo que lee `xargs`.** `echo README.md | xargs rm` seguiría pasando, y es el uso
  más corriente de `xargs`.
- **Un analizador completo de Bash.** Fuera de proporción; el guard es heurístico y la capa
  3 cubre lo que se escape.
- **Reglas propias para `-delete`, `-fprint` y `time -o` en `commandWriteTargets`.** Habría que
  repetirlas en la comprobación de rutas protegidas y en PowerShell. Expresarlas como `rm` y
  `tee` las lleva por todas las reglas sin tocar ninguna.
- **Una tabla de opciones para cada envoltorio.** Para los poco usados cuesta más mantenerla
  que aceptar algún bloqueo de más.
- **Bloquear un `find` que parte de `..`.** `rm -r ..` tiene el mismo hueco: cerrarlo solo en
  `find` no protege nada, y cerrar los dos cambia una regla que no es de envoltorios.

## 8. Riesgos

- **Bloqueos de más.** Los más probables en el día a día son del `implementer`:
  `do sed -i … "$f"` (L35) y `… | xargs sed -i …` (K81). Documentados, con alternativa.
- **Una opción de un envoltorio que falte en `WRAPPERS`** no abre un hueco: activa R2.
- **El tope de R35** puede bloquear un comando legítimo muy largo, p. ej. `parallel … :::` con más
  de mil argumentos. Se reparte en varias llamadas.
- **BusyBox o BSD** pueden dar otro significado a una opción conocida; no está verificado.

## 9. Resolución del draft

Se parte del draft tal como está. Es el código con el que se midió la columna «Nuevo» de §5; el
implementer puede ajustar nombres y comentarios si el corpus sigue dando lo mismo.

**Los 5 bloques con marcadores.**

| # | Dónde | Resolución |
|---|-------|------------|
| 1 | `neutralizeBash`, `degraded` | Los dos lados: `view: s` (59), `masked: s` y `functions: bashFunctions(s, s)` (52) |
| 2 | `bashScan`, `analyze` | El de `origin/main`, con `view: script` en el objeto de `depth >= 4` |
| 3 | `bashScan`, `inert` y `segments` | `inert` de `origin/main`; `segments` y el bucle de `extras` del draft, con el formato de la 52 (abajo) |
| 4 | `bashScan`, `scripts` | Los dos: sin repetidos y con `{ dropBodies, literal }` (abajo) |
| 5 | `controlSegments` | El de `origin/main`. `afterReservedWords` se borra, también su definición |

Bloque 3:

```js
const inert = neutral.inert && !neutral.functions.length;
const segments = result.segments.slice(0, own);
for (const { toks, raw } of extras) {
  inners.push(...shellScripts(toks).map((script) => [script, false]));
  if (inert || !raw) continue;
  const psToks = stripPrefix(tokenize(raw, "`"));
  if (!psToks.length || !isPsEvaluator(psToks[0])) continue;
  const scripts = evalScripts(psToks);
  result.psScripts.push(...scripts, ...unescapedDefinitions(scripts));
}
```

Bloque 4 (`unique`, antes de `scripts`):

```js
// Un mismo texto se explora una vez; si alguna vez no viene de un literal, cuenta como comando.
const unique = new Map();
for (const [script, fromLiteral] of inners) unique.set(script, fromLiteral && (unique.get(script) ?? true));
// …en `scripts`:
...[...unique].map(([script, fromLiteral]) => [script, { dropBodies, literal: literal || fromLiteral }]),
```

**Cambios fuera de los bloques.**

`bashScan`, segmentos adicionales (§3.3, puntos 1 y 2):

```js
const own = result.segments.length;
const extras = [];
if (context.dropBodies || !neutral.functions.length) {
  extras.push(
    ...result.segments.flatMap((toks) => wrappedSegments(toks).map((inner) => ({ toks: inner, raw: "" }))),
    ...groupSegments(neutral.view, original)
  );
  // …y aquí el `result.redirects.push(...)` que ya tiene el draft (destinos sin el `)` de cierre).
}
for (const { toks } of extras) {
  if (context.literal) toks.literal = true;
  toks.extra = true;
  result.segments.push(toks);
  result.definitions.push(...bashAliases(toks));
}
```

`bashAnalysis`, con funciones (sin ellas, como en `main`):

```js
const outside = bashScan(command, 0, { dropBodies: true });
const merged = mergeExpansion(scan, expandCalls(BASH_SHELL, scan.definitions, outside.segments));
merged.segments.push(...outside.segments);
merged.redirects.push(...outside.redirects);
merged.psScripts.push(...outside.psScripts);
return merged;
```

`expandCalls` (`extra` se hereda en cada expansión):

```js
const items = queue.map((segment) => ({ segment, chain: new Set(), extra: segment.extra }));
// en run():
if (!item.extra) definition.expanded = true;
for (const segment of next) items.push({ segment, chain, extra: item.extra || segment.extra });
```

- `BASH_SHELL.expand` y `PS_SHELL.expand`: los segmentos que salen de explorar un segmento con
  `extra` lo llevan también. En `powershellScan`, los adicionales llevan `extra: true`.
- `wrapperCommands`, primera línea:
  `if (RESERVED_WORDS.has(toksRaw[0])) return [sliceTokens(toksRaw, 1)];`. El comentario de
  `RESERVED_WORDS` deja de decir que es solo para los subcomandos de control.
- `GROUP_SPLIT`: la alternativa `(?<!(?<!\\)(?:\\\\)*\\)[()]` pasa a
  `(?<!(?<!\\)(?:\\\\)*\\|=)\(|(?<!(?<!\\)(?:\\\\)*\\)\)`. `PS_GROUP_SPLIT` no cambia: en
  PowerShell, `$a=(rm x)` sí ejecuta `rm`.
- Tope: `MAX_WRAPPED_CALL = 20000` y un contador `wrappedInCall` que `decide` pone a 0 y
  `wrappedSegments` incrementa junto a `steps`. El mensaje del error sigue empezando por
  `demasiados comandos envueltos`.
