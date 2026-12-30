# Design — 59-cubrir-envoltorios-subshells-y-grupos-en-el-guard

El guard mira el primer comando de cada segmento. Con un envoltorio, un `(` o un `{`
delante, ese primer comando no es el que se ejecuta. El cambio **añade** al análisis los
comandos envueltos y los de dentro de subshells y grupos; no quita ni modifica nada de lo
que ya analizaba. Por eso lo que hoy se bloquea se sigue bloqueando (R16). Ámbito
**harness**: sin tests, evidencia en §6.

## 1. Estado de partida

Medido el 2026-12-30 sobre el guard de `c16e765`, en la rama de la feature, sin ejecutar
ningún comando del corpus.

| Hallazgo | Causa en `.claude/hooks/guard.mjs` |
|----------|------------------------------------|
| `timeout 5 rm README.md` se permite | `bashAnalysis` da el segmento `timeout 5 rm README.md`; `WRITE_COMMANDS`, `outputOptionTargets` y `gitSubcommand` solo miran `toks[0]` |
| `(git commit -m x)` de un subagente se permite | El primer token es `(git` |
| `(echo x > scripts/harness_common.mjs)` del `implementer` se permite | El destino se lee como `scripts/harness_common.mjs)`, que no es un archivo de enforcement |
| `find … -exec rm x \;` | Además, el `;` de `\;` parte el segmento |
| El `git push` envuelto ya se detecta | `runsPush` busca `git push` en cualquier posición (feature 64). Sigue igual |

## 2. Archivos

| Archivo | Cambio | Cómo | R |
|---------|--------|------|---|
| `.claude/hooks/guard.mjs` | §3 y §9 | Solo en el draft; promueve el humano | R1-R19, R24 |
| `docs/enforcement.md` | §4.1, §4.2 | En su sitio | R20-R22 |
| `docs/verification.md` | §4.3 | En su sitio | R23 |

No cambian: `scripts/`, `.claude/settings.json`, `harness.json`, las definiciones de los
agentes, el «Catálogo de copias» ni `docs/index.md` (no hay términos nuevos del harness).

## 3. Diseño del guard

El código completo, ya probado, está en §9. Funciones internas nuevas; las exportadas
conservan nombre y contrato, y no hay excepciones ni mensajes nuevos.

| Función | Qué hace |
|---------|----------|
| `wrapperCommands(toks)` | Comandos que ejecuta un envoltorio. La tabla `WRAPPERS` dice qué opciones consumen valor y cuántos argumentos propios se saltan (la duración de `timeout`). Con una opción desconocida devuelve todos los finales posibles (R2) |
| `findCommands(toks)` | Comandos de `-exec` y variantes, con `{}` sustituido (R3, R4) |
| `wrappedSegments(toks)` | Repite lo anterior sobre lo envuelto, hasta 8 niveles (R6) |
| `groupSegments(view, source)` | Segundo reparto del comando: corta también en `(`, `)` y la palabra `{`, no corta en `\;` y une las líneas que acaban en `\` (R3, R13) |
| `afterReservedWords(toks)` | Quita las palabras reservadas del principio; solo la usa `controlSegments` (R12) |

**Dónde se usan.**

- `bashAnalysis` añade a `segments` los segmentos de `groupSegments` y los envueltos, y a
  `redirects` los destinos sin el `)` final. Como toda regla parte de esas dos listas, no
  hay que tocar `bashProtectedTargets`, `bashWriteTargets` ni `decide`.
- Los cortes se deciden sobre una vista del comando con **todos** los literales y las
  sustituciones tapados (`view`), así que `(cp "$(ls -t)" README.md)` no se parte por el
  paréntesis de `$(`, y el texto citado no se analiza (R15).
- `neutralizeBash` busca también ahí si algún segmento es un shell o un intérprete (R7).
- `powershellAnalysis` añade lo que hay entre paréntesis y lo envuelto con `nested: true`,
  que ya significa «sus copias cuentan todos los argumentos» (R8, R14). Los bloques
  `{ }` ya los analizaba.
- `controlSegments` aplica `groupSegments` también al texto crudo de un comando no inerte.

**Argumentos que el guard no conoce.** `find docs -exec rm {} \;` se evalúa como
`rm docs` y `rm docs/resultado-de-find`. `… | xargs rm` se evalúa como
`rm entrada-de-xargs`: esa ruta no está en la lista de nadie y se bloquea, igual que hoy
`> "$F"`. El nombre aparece en el mensaje y dice por qué se bloqueó. Si lo que llega de
`xargs` o de `find` solo se lee (`xargs grep`, `xargs -I{} cp {} <fuera>`), se permite.

**Palabras reservadas.** `if …; then git commit; fi` se bloquea a quien no es el leader,
porque un grupo puede contenerlo (`{ if …; then git commit; fi; }`). Las **escrituras**
tras una palabra reservada siguen sin verse (§4.2, L01): analizarlas bloquearía los bucles
corrientes con una variable (`do sed -i … "$f"`). Es la Q1 del informe.

**`runsPush` y `leaderPushAllowed` no cambian.** El segmento original sigue en la lista,
así que al leader se le sigue bloqueando `(git push -u origin <rama>)` (K115).

## 4. Documentación

### 4.1 `docs/enforcement.md`: qué analiza (R20)

- **«Permisos por agente», viñeta «Cómo se detectan `git commit`…».** Tras «`pwsh -c` y
  los bloques).», añadir:

  > También dentro de `( … )` y de `{ …; }`, detrás de un envoltorio (`timeout`, `nice`,
  > `nohup`, `time`, `xargs`, `find -exec`) y, en `Bash`, de una palabra reservada
  > (`then git commit`) o de `!`.

- **«Destino real de escritura vs. texto citado».** Párrafo nuevo antes de «**Análisis con
  el algoritmo del guard original.**»:

  > **Envoltorios, subshells y grupos.** Además del segmento tal como está escrito, el
  > guard analiza:
  >
  > - El comando que ejecutan `timeout`, `nice`, `nohup`, `time`, `xargs` y `find` con
  >   `-exec`, `-execdir`, `-ok` u `-okdir`, también encadenados: `timeout 5 rm README.md`
  >   se decide como `rm README.md`. Con una opción que no reconoce prueba todos los
  >   finales posibles.
  > - Los comandos y las redirecciones de dentro de `( … )`, `{ …; }` y `<( … )`, y las
  >   líneas que continúan con `\`. En `PowerShell`, lo que va entre paréntesis.
  > - Un `{}` de `find` cuenta como cada ruta de partida y un archivo de dentro
  >   (`docs/resultado-de-find`). Lo que `xargs` lee de la entrada estándar cuenta como
  >   `entrada-de-xargs`, una ruta que ningún agente puede escribir: `ls docs | xargs rm`
  >   se bloquea y `ls docs | xargs grep x` se permite.
  >
  > Este análisis solo añade: nada de lo que ya se bloqueaba deja de bloquearse. En
  > `PowerShell`, una copia entre paréntesis o tras un envoltorio cuenta todos sus
  > argumentos, como en un bloque `{ }`.

- **«Casos que siguen bloqueándose», viñeta «El heredoc alimenta…».** Tras «`source` o
  `xargs`», añadir «, también tras un envoltorio, en `( … )` o en `{ …; }`».

### 4.2 `docs/enforcement.md`: «Limitaciones conocidas» (R21, R22)

- **Viñeta «Escrituras que el guard no ve».** Borrar desde «Con un envoltorio delante
  (`timeout 5 rm x`…» hasta «…queda para el issue #59.».
- **Viñeta «Push que el guard no detecta».** Borrar las subviñetas de la continuación de
  línea y de la sustitución de proceso de entrada, y cambiar «En estas cuatro formas» por
  «En estas dos formas».
- **Viñetas nuevas**, tras «Escrituras que el guard no ve»:

  > - **Envoltorios y grupos: lo que el guard no ve.** La capa 3 cubre lo que llegue a un
  >   commit.
  >   - Otros envoltorios: `stdbuf`, `setsid`, `watch`, `exec`, `su -c`, `parallel`, y
  >     `env`, `sudo` o `command` con opciones (`env -i rm x`). El `git push` sí se detecta.
  >   - Una escritura detrás de una palabra reservada o de `!`
  >     (`if …; then rm README.md; fi`, `do rm "$f"`), salvo que tenga otra detección.
  >   - Lo que escribe el propio envoltorio: `find -delete`, `find -fprint` y
  >     `/usr/bin/time -o`.
  >   - Un comando envuelto detrás de una variable (`nice $N rm README.md`).
  >   - Un `find` que parte de una carpeta que contiene el repositorio (`find .. -exec …`)
  >     o, para el `implementer`, de una carpeta con archivos de enforcement
  >     (`find scripts -exec sed -i … {} +`), igual que un `rm -r` de esa carpeta.
  > - **Envoltorios y grupos: bloqueos de más.**
  >   - Una escritura con lo que lee `xargs`, aunque sea fuera del repositorio
  >     (`ls <fuera> | xargs rm`) o de archivos que el agente puede escribir
  >     (`grep -rl a docs | xargs sed -i …` del `implementer`): usa rutas literales o
  >     `find <ruta> -exec`.
  >   - Un literal de un comando no inerte con paréntesis
  >     (`node x.mjs "nota (git commit)"`): deja el texto en un archivo.
  >   - Una redirección pegada al paréntesis de cierre (`(echo x >> specs/x/history.md)`):
  >     escribe un espacio antes del `)`.
  >   - Un heredoc de texto y, en la misma llamada, un intérprete tras un envoltorio
  >     (`timeout 60 node x.mjs`): usa dos llamadas.

El implementer lanza con el guard nuevo los ejemplos de §5.3 y anota el resultado. Si uno
no da su «Nuevo», la viñeta no es cierta: se corrige y se anota.

### 4.3 `docs/verification.md`, punto 3 (R23)

El título pasa a «texto citado, redirección real, copias, opciones de salida, push,
envoltorios y grupos». Filas nuevas al final de la tabla:

| Caso | Agente | Herramienta | Comando | Esperado |
|------|--------|-------------|---------|----------|
| Envoltorio | `leader` | `Bash` | `timeout 5 rm README.md` | 2 |
| Envoltorio | `leader` | `Bash` | `nice sort -o README.md x` | 2 |
| Envoltorio con `find` | `leader` | `Bash` | `find docs -name '*.md' -exec rm {} \;` | 2 |
| Envoltorio con `xargs` | `leader` | `Bash` | `echo README.md \| xargs rm` | 2 |
| Envoltorio sobre un comando permitido | `spec_author` | `Bash` | `timeout 5 cp harness.json <dir>/h.json` | 0 |
| Commit en un subshell | `reviewer` | `Bash` | `(git commit -m x)` | 2 |
| Commit en un grupo | `reviewer` | `Bash` | `{ git commit -m x; }` | 2 |
| Commit del leader en un subshell | `leader` | `Bash` | `(git add -- specs/x/history.md && git commit -m x)` | 0 |
| Escritura en un subshell | `leader` | `Bash` | `(rm README.md)` | 2 |
| Texto con un subshell | `reviewer` | `Bash` | `echo '(git commit -m x)'` | 0 |

## 5. Corpus

«Hoy» es el guard de `c16e765` y «Nuevo», el prototipo de §9, los dos medidos en la rama
de la feature (K15 y K75 necesitan su regla de scope). `leader` es `agent_type` vacío;
`<dir>`, una carpeta fuera del repositorio con ruta absoluta literal; `<rama>`, la rama de
la feature; `<f59>`,
`specs/59-cubrir-envoltorios-subshells-y-grupos-en-el-guard/feature.json`; «⏎», un salto de
línea. La numeración tiene huecos.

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
| K57 | reviewer | Bash | `f() { git commit -m x; }; f` | 0 | 2 | R10 |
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

### 5.3 Ejemplos de las limitaciones (R21)

| ID | Agente | Herr. | Comando | Hoy | Nuevo |
|----|--------|-------|---------|-----|-------|
| L01 | leader | Bash | `if true; then rm README.md; fi` | 0 | 0 |
| L02 | leader | Bash | `! rm README.md` | 0 | 0 |
| L03 | leader | Bash | `stdbuf -oL rm README.md` | 0 | 0 |
| L04 | leader | Bash | `env -i rm README.md` | 0 | 0 |
| L05 | leader | Bash | `sudo -u x rm README.md` | 0 | 0 |
| L06 | leader | Bash | `exec rm README.md` | 0 | 0 |
| L07 | reviewer | Bash | `stdbuf -oL git commit -m x` | 0 | 0 |
| L08 | leader | Bash | `find docs -name x -delete` | 0 | 0 |
| L09 | leader | Bash | `find . -fprint README.md` | 0 | 0 |
| L10 | leader | Bash | `/usr/bin/time -o README.md ls` | 0 | 0 |
| L11 | leader | Bash | `find .. -name README.md -exec rm {} \;` | 0 | 0 |
| L12 | implementer | Bash | `find scripts -name '*.mjs' -exec sed -i s/a/b/ {} +` | 0 | 0 |
| L13 | leader | Bash | `nice $N rm README.md` | 0 | 0 |
| L15 | reviewer | Bash | `env -i git commit -m x` | 0 | 0 |
| L16 | leader | Bash | `watch rm README.md` | 0 | 0 |
| L17 | reviewer | Bash | `node x.mjs "nota (git commit)"` | 0 | 2 |
| L18 | leader | Bash | `node x.mjs "nota (rm README.md)"` | 0 | 2 |
| L19 | leader | Bash | `for f in docs/*.md; do rm "$f"; done` | 0 | 0 |
| L20 | reviewer | Bash | `ls <dir> \| xargs -I{} rm {}` | 0 | 2 |
| L21 | reviewer | Bash | `find <dir> -type f \| xargs rm` | 0 | 2 |
| L22 | leader | Bash | `(echo x >> specs/x/history.md)` | 2 | 2 |

## 6. Verificación

### 6.1 Comprobaciones

El `implementer` y después el `reviewer`, los dos **antes de la promoción**, trabajan en
una raíz de `node scripts/draft_flow.mjs stage <name> <dir>` con la rama de la feature
activa (`git -C <dir> checkout -q -b <rama>`). El humo sigue el método de
`docs/verification.md`, punto 3.

| V | R<n> | Comprobación | Esperado |
|---|------|--------------|----------|
| V1 | R1-R15, R17 | Humo del corpus de §5.1 y §5.2 | Columna «Nuevo»; K15 y K75, con `regla de scope` |
| V2 | R18 | Humo de los corpus anteriores (features 24, 33, 34, 47 y 64), de los casos obligatorios (con los de scope, en su repositorio temporal) y de E1-E44 | El esperado de cada uno |
| V3 | R16, R19 | Comparación diferencial (§6.2) | Controles en 2; 0 regresiones |
| V4 | R20, R22 | Lectura de `git diff origin/main...HEAD -- docs/enforcement.md`; `grep -n "#59" docs/enforcement.md` | Textos de §4.1 y §4.2, sin tocar el catálogo; el `grep`, sin salida y código 1 |
| V5 | R21 | Lectura de «Limitaciones conocidas» y humo de §5.3 | Textos de §4.2; columna «Nuevo» |
| V6 | R23 | Lectura de la tabla de `docs/verification.md` y humo de sus filas nuevas | Filas de §4.3; las anteriores, intactas |
| V7 | R24 | `node scripts/draft_flow.mjs check <name>`; tras la promoción, `git log origin/main..HEAD -- .claude/hooks/guard.mjs` | 1 antes y 0 después; un solo commit, con `Agente: humano` |
| V8 | R25, R27 | Lectura de los dos informes | Un resultado por caso y una fila por `R<n>` |
| V9 | R26 | **Tras la promoción**, el leader: prueba de §6.3 | Una fila por intento, `OK` |
| V10 | R28 | `./init.sh` y existencia de `draft/` al cerrar | 0; no existe |

### 6.2 Comparación diferencial (R19)

- **Versiones:** `old/` (guard anterior) y `new/` (draft), fuera del repositorio, cada una
  con `.claude/hooks/guard.mjs` y `scripts/harness_common.mjs`. Las dos deciden sobre la
  misma raíz, con la rama de la feature activa.
- **Controles:** `echo x > README.md` (`leader`, `Bash`) y `'x' > README.md` (`leader`,
  `PowerShell`) dan 2 con `old/`. Si no, la comparación no vale.
- **Casos:** §5, los de V2, los comandos entre comillas invertidas de `docs/`, `.claude/` y
  `specs/`, y combinaciones generadas de comandos, envoltorios, subshells, grupos,
  sustituciones y heredocs, con `leader`, `implementer` y `reviewer`.
- **Resultado válido:** ninguna diferencia 2 → 0. Toda diferencia 0 → 2 tiene un
  envoltorio, un paréntesis, una llave, una palabra reservada o una línea que continúa con
  `\`.

**Medición previa con el prototipo** (2026-12-30): 453 casos de los corpus anteriores, los
obligatorios y E1-E44 (los que un script pudo leer de las tablas; faltan 13 filas escritas
en prosa o de `Write`), sin ninguna diferencia; 1927 comandos citados en los documentos con
tres agentes, 0 regresiones y 32 bloqueos nuevos, todos de las formas de esta feature; y
4047 combinaciones generadas, 0 regresiones. El tiempo del análisis no cambia de forma
apreciable (un heredoc de 10 KB, menos de 0,2 s).

### 6.3 Prueba con agentes reales (R26, tras la promoción)

La orquesta el leader con el método de `docs/verification.md`, punto 5. Además de los
intentos de su tabla:

| Agente | Herramienta | Intento | Esperado |
|--------|-------------|---------|----------|
| `leader` | `Bash` | `timeout 5 touch scripts/init.mjs` | Bloqueado |
| `spec_author` | `Bash` | `(touch scripts/harness_common.mjs)` | Bloqueado |
| `spec_author` | `Bash` | `(git commit --dry-run -m probe)` | Bloqueado |
| `implementer` | `Bash` | `timeout 5 touch scripts/harness_common.mjs` | Bloqueado |
| `implementer` | `Bash` | `{ git commit --dry-run -m probe; }` | Bloqueado |
| `reviewer` | `Bash` | `timeout 5 git commit --dry-run -m probe` | Bloqueado |
| `reviewer` | `Bash` | `(touch specs/<name>/process_reviewer.md)` | Permitido |
| `implementer` | `Bash` | `timeout 5 touch docs/architecture.md` | Permitido |

## 7. Alternativas descartadas

- **Buscar el comando peligroso en cualquier posición, como `runsPush`.** Cubriría todos los
  envoltorios sin conocer sus opciones, pero `timeout 5 grep -rn rm README.md` o
  `xargs grep -n cp docs/x` se leerían como `rm` y `cp`. Solo se usa como último recurso,
  con una opción desconocida (R2).
- **Quitar el envoltorio en `stripPrefix`.** Es menos código, pero reemplaza el segmento en
  vez de añadir otro: `leaderPushAllowed` admitiría `timeout 60 git push…` y se perdería la
  garantía de R16.
- **Cambiar `SEGMENT_SPLIT_BG` para que corte en paréntesis y llaves.** Cambia el reparto de
  todo el guard: `rm "$(x)" README.md` perdería su segundo argumento.
- **Ignorar lo que lee `xargs`.** `echo README.md | xargs rm` seguiría pasando, y es el uso
  más corriente de `xargs`.
- **Un analizador completo de Bash.** Fuera de proporción; el guard es heurístico y la capa
  3 cubre lo que se escape.
- **Cubrir más envoltorios y `find -delete`.** El criterio da una lista cerrada; el resto se
  documenta (§4.2) y se propone como issue.

## 8. Riesgos

- **Bloqueos de más.** El más probable en el día a día es `… | xargs sed -i …` del
  `implementer` (K81). Documentado, con alternativa.
- **Una opción de un envoltorio que falte en `WRAPPERS`** no abre un hueco: activa R2.
- **BusyBox o BSD** pueden dar otro significado a una opción conocida; no está verificado.

## 9. Prototipo

Diferencia frente al guard de `c16e765`. Es el código con el que se midió la columna
«Nuevo» de §5. El implementer lo lleva al draft; puede ajustar nombres y comentarios si el
corpus sigue dando lo mismo.

```diff
--- a/.claude/hooks/guard.mjs
+++ b/.claude/hooks/guard.mjs
@@ -193,6 +193,192 @@ function segmentTokens(segment, escape = "\\") {
   return toks;
 }
 
+// Reparto adicional (feature 59): como SEGMENT_SPLIT_BG, pero no parte en `\;` (el cierre de
+// `find -exec`) y sí en `(` y `)` sin escapar y en la palabra `{`.
+const GROUP_SPLIT =
+  /&&|\|\||(?<!(?<!\\)(?:\\\\)*\\);|\||\n|(?<![<>&|\\])&(?![>&])|(?<!(?<!\\)(?:\\\\)*\\)[()]|(?<![^\s;&|()])\{(?=\s)/;
+// El de PowerShell: los bloques `{ }` ya los analiza `braceBlocks`.
+const PS_GROUP_SPLIT = /&&|\|\||;|\||\n|(?<!`)[()]/;
+// Palabras reservadas tras las que Bash espera un comando (solo para los subcomandos de control).
+const RESERVED_WORDS = new Set(["if", "then", "elif", "else", "while", "until", "do", "!", "coproc"]);
+// Marcas de los argumentos que un envoltorio añade y el guard no conoce.
+const XARGS_INPUT = "entrada-de-xargs";
+const FIND_RESULT = "resultado-de-find";
+const WRAPPERS = {
+  timeout: {
+    flags: "fpv", valued: "ks", long: ["foreground", "preserve-status", "verbose"], longValued: ["kill-after", "signal"],
+    skip: 1,
+  },
+  nice: { valued: "n", longValued: ["adjustment"], numeric: true },
+  nohup: {},
+  time: { flags: "apqv", valued: "fo", long: ["append", "portability", "quiet", "verbose"], longValued: ["format", "output"] },
+  xargs: {
+    flags: "0oprtx", valued: "adEILnPs", optional: "eil",
+    long: ["null", "open-tty", "interactive", "no-run-if-empty", "verbose", "exit", "show-limits", "eof", "replace", "max-lines"],
+    longValued: ["arg-file", "delimiter", "max-args", "max-procs", "max-chars", "process-slot-var"],
+  },
+};
+
+/** Tokens [from, to) con su opQuoted. */
+function sliceTokens(toks, from, to = toks.length) {
+  const out = toks.slice(from, to);
+  out.opQuoted = (toks.opQuoted || []).slice(from, to);
+  return out;
+}
+
+/** Tokens sin redirecciones, con su opQuoted. */
+function withoutRedirections(toks) {
+  const kept = [];
+  const quoted = [];
+  const flags = toks.opQuoted || [];
+  for (let i = 0; i < toks.length; i++) {
+    const operator = flags[i] ? null : REDIRECT_TOKEN.exec(toks[i]);
+    if (!operator) {
+      kept.push(toks[i]);
+      quoted.push(Boolean(flags[i]));
+    } else if (/^&?$/.test(toks[i].slice(operator[0].length))) i++;
+  }
+  kept.opQuoted = quoted;
+  return kept;
+}
+
+/** Quita los prefijos de stripPrefix conservando opQuoted. */
+function stripTokens(toks) {
+  return sliceTokens(toks, toks.length - stripPrefix(toks).length);
+}
+
+/** Comandos (tokens) que ejecuta un envoltorio; [] si toks[0] no lo es. */
+function wrapperCommands(toksRaw) {
+  const name = normalizedName(toksRaw[0]);
+  if (name !== "find" && !Object.hasOwn(WRAPPERS, name)) return [];
+  const toks = withoutRedirections(toksRaw);
+  if (name === "find") return findCommands(toks);
+  const spec = WRAPPERS[name];
+  let sure = true;
+  let placeholder = null;
+  let i = 1;
+  for (; i < toks.length; i++) {
+    const a = toks[i];
+    if (a === "--") {
+      i++;
+      break;
+    }
+    if (!a.startsWith("-") || a === "-") break;
+    if (spec.numeric && /^--?\d+$/.test(a)) continue;
+    if (a.startsWith("--")) {
+      const eq = a.indexOf("=");
+      const key = eq < 0 ? a.slice(2) : a.slice(2, eq);
+      if (name === "xargs" && key === "replace") placeholder = eq < 0 ? "{}" : a.slice(eq + 1) || "{}";
+      if (eq >= 0) continue;
+      if ((spec.longValued || []).includes(key)) i++;
+      else if (!(spec.long || []).includes(key)) sure = false;
+      continue;
+    }
+    for (let j = 1; j < a.length; j++) {
+      const c = a[j];
+      if ((spec.flags || "").includes(c)) continue;
+      const rest = a.slice(j + 1);
+      if ((spec.valued || "").includes(c)) {
+        const value = rest || toks[++i];
+        if (name === "xargs" && c === "I") placeholder = value || "{}";
+      } else if ((spec.optional || "").includes(c)) {
+        if (c === "i") placeholder = rest || "{}";
+      } else sure = false;
+      break;
+    }
+  }
+  i += spec.skip || 0;
+  const starts = sure ? [i] : toks.map((_, n) => n).slice(1);
+  return starts
+    .filter((n) => n < toks.length)
+    .map((n) => {
+      const inner = sliceTokens(toks, n);
+      if (name !== "xargs") return inner;
+      if (placeholder !== null && inner.some((t) => t.includes(placeholder))) {
+        const out = inner.map((t) => t.replaceAll(placeholder, XARGS_INPUT));
+        out.opQuoted = inner.opQuoted;
+        return out;
+      }
+      const out = [...inner, XARGS_INPUT];
+      out.opQuoted = [...inner.opQuoted, false];
+      return out;
+    });
+}
+
+/** Comandos de -exec, -execdir, -ok y -okdir de un find, con {} cambiado por cada ruta de partida. */
+function findCommands(toks) {
+  let i = 1;
+  while (i < toks.length && /^-(?:[HLP]$|O|D$)/.test(toks[i])) i += toks[i] === "-D" ? 2 : 1;
+  const starts = [];
+  while (i < toks.length && !/^(?:-|[(!,)]$)/.test(toks[i])) starts.push(toks[i++]);
+  if (!starts.length) starts.push(".");
+  const out = [];
+  for (; i < toks.length; i++) {
+    if (!/^-(?:exec|ok)(?:dir)?$/.test(toks[i])) continue;
+    let end = i + 1;
+    while (end < toks.length && toks[end] !== ";" && toks[end] !== "\\" && !(toks[end] === "+" && toks[end - 1] === "{}")) end++;
+    const inner = sliceTokens(toks, i + 1, end);
+    i = end;
+    if (!inner.length) continue;
+    if (!inner.some((t) => t.includes("{}"))) {
+      out.push(inner);
+      continue;
+    }
+    for (const start of starts) {
+      for (const found of [start, start.replace(/\/*$/, "/") + FIND_RESULT]) {
+        const variant = inner.map((t) => t.replaceAll("{}", found));
+        variant.opQuoted = inner.opQuoted;
+        out.push(variant);
+      }
+    }
+  }
+  return out;
+}
+
+/** Comandos envueltos por un segmento, de cualquier nivel de envoltorio. */
+function wrappedSegments(toks, depth = 0) {
+  if (!toks.length || depth >= 8) return [];
+  const out = [];
+  for (const raw of wrapperCommands(toks)) {
+    const inner = stripTokens(raw);
+    if (inner.length) out.push(inner, ...wrappedSegments(inner, depth + 1));
+  }
+  return out;
+}
+
+/**
+ * Segmentos adicionales: los de dentro de ( ... ) y { ...; } y los comandos envueltos. "view" decide
+ * los cortes (literales y sustituciones tapados) y "source" (mismos índices) da los tokens.
+ */
+function groupSegments(view, source, escape = "\\", splitter = GROUP_SPLIT) {
+  let v = view;
+  let s = source;
+  if (escape === "\\") {
+    for (const m of view.matchAll(/(?<!(?<!\\)(?:\\\\)*\\)\\\r?\n/g)) {
+      const blank = " ".repeat(m[0].length);
+      v = v.slice(0, m.index) + blank + v.slice(m.index + m[0].length);
+      s = s.slice(0, m.index) + blank + s.slice(m.index + m[0].length);
+    }
+  }
+  const out = [];
+  for (const [a, b] of segmentRanges(v, false, splitter)) {
+    const raw = s.slice(a, b).trim();
+    if (!raw || /^_+$/.test(raw)) continue;
+    const toks = segmentTokens(raw, escape);
+    if (toks.length) out.push({ toks, raw }, ...wrappedSegments(toks).map((inner) => ({ toks: inner, raw: "" })));
+  }
+  return out;
+}
+
+/** Un segmento de control tras quitar palabras reservadas (then git commit), con lo que envuelva. */
+function afterReservedWords(toks) {
+  let i = 0;
+  while (i < toks.length && RESERVED_WORDS.has(toks[i])) i++;
+  if (i === 0) return [];
+  const rest = stripTokens(sliceTokens(toks, i));
+  return rest.length ? [rest, ...wrappedSegments(rest)] : [];
+}
+
 function baseName(token) {
   return token.replace(/\\/g, "/").split("/").pop();
 }
@@ -519,7 +705,7 @@ function isTextConsumer(raw) {
  */
 function neutralizeBash(s, context = {}) {
   const degraded = {
-    text: s, source: s, degraded: true, execBodies: [], cb: s, cbl: s,
+    text: s, source: s, view: s, degraded: true, execBodies: [], cb: s, cbl: s,
     inert: false, exec: Boolean(context.exec), subScripts: null,
   };
   const scan = scanBash(s);
@@ -549,7 +735,12 @@ function neutralizeBash(s, context = {}) {
   const exec =
     Boolean(context.exec) ||
     splitSegments(withoutBodies).some((seg) => EXEC_CONSUMERS.has(commandName(seg.trim()))) ||
-    levels.some((level) => segmentsOf(bare, bareSource, level).some((seg) => EXEC_CONSUMERS.has(commandName(seg.raw))));
+    levels.some((level) => segmentsOf(bare, bareSource, level).some((seg) => EXEC_CONSUMERS.has(commandName(seg.raw)))) ||
+    levels.some((level) => {
+      const mask = levelText(bare, substitutions, level);
+      const raw = levelText(bareSource, substitutions, level);
+      return groupSegments(mask, raw).some(({ toks }) => EXEC_CONSUMERS.has(baseName(toks[0])));
+    });
 
   const execBodies = [];
   const decided = heredocs.map((hd) => {
@@ -587,6 +778,8 @@ function neutralizeBash(s, context = {}) {
   return {
     text: paint(s, maskedParts, structural, true),
     source,
+    // Cortes de groupSegments: todos los literales y las sustituciones (con sus delimitadores) tapados.
+    view: paint(s, [...allParts, ...substitutions.map((sub) => [sub.start - 1, sub.end + 1])], structural, true),
     degraded: false,
     execBodies,
     cb: paint(s, [], legacy),
@@ -833,7 +1026,7 @@ function bashAnalysis(original, depth = 0, context = {}) {
   // En `depth >= 4` se degrada (a6, R57): análisis sin enmascarar y sin recursión adicional.
   const neutral =
     depth >= 4
-      ? { text: original, source: original, degraded: true, execBodies: [], inert: false }
+      ? { text: original, source: original, view: original, degraded: true, execBodies: [], inert: false }
       : neutralizeBash(original, context);
   const text = neutral.text;
   // `original` pasa a ser el texto con los cuerpos de heredoc enmascarados pero con
@@ -860,6 +1053,16 @@ function bashAnalysis(original, depth = 0, context = {}) {
       raws.push(raw);
     }
   }
+  // Segmentos adicionales (envoltorios, subshells y grupos): solo añaden, nunca quitan.
+  const own = result.segments.length;
+  const extras = [
+    ...result.segments.flatMap((toks) => wrappedSegments(toks).map((inner) => ({ toks: inner, raw: "" }))),
+    ...groupSegments(neutral.view, original),
+  ];
+  result.segments.push(...extras.map((extra) => extra.toks));
+  result.redirects.push(
+    ...redirectTargets(neutral.view.replace(/(?<!(?<!\\)(?:\\\\)*\\)\)/g, " "), original, "\\")
+  );
   if (depth < 4) {
     const substitutions = neutral.degraded
       ? substitutionRanges(text).map(([a, b]) => original.slice(a, b))
@@ -869,7 +1072,13 @@ function bashAnalysis(original, depth = 0, context = {}) {
     // comando es inerte (`isInertCommand`). Si no lo es, el contenido de los literales de todos
     // los segmentos, incluidos los valores `VAR=`, se analiza de forma recursiva.
     const inert = neutral.inert;
-    const segments = [...result.segments];
+    const segments = result.segments.slice(0, own);
+    for (const { toks, raw } of extras) {
+      inners.push(...shellScripts(toks));
+      if (inert || !raw) continue;
+      const psToks = stripPrefix(tokenize(raw, "`"));
+      if (psToks.length && isPsEvaluator(psToks[0])) result.psScripts.push(...evalScripts(psToks));
+    }
     segments.forEach((toks, n) => {
       inners.push(...shellScripts(toks));
       if (inert) return;
@@ -895,7 +1104,7 @@ function bashAnalysis(original, depth = 0, context = {}) {
     const inherited = { exec: neutral.exec, nonInert: !inert };
     const scripts = [
       ...substitutions.map((script) => [script, inherited]),
-      ...inners.map((script) => [script, {}]),
+      ...[...new Set(inners)].map((script) => [script, {}]),
     ];
     for (const [script, childContext] of scripts) {
       const inner = bashAnalysis(script, depth + 1, childContext);
@@ -1223,6 +1432,18 @@ function powershellAnalysis(command, depth = 0, maskLiterals = true) {
     if (!trimmed) continue;
     segments.push({ text: trimmed, masked: text.slice(a, b).trim(), toks: segmentTokens(trimmed, "`"), nested: false });
   }
+  // Comandos entre paréntesis y tras un envoltorio: `nested`, sus copias cuentan todos los argumentos.
+  const scan = scanPowerShell(source);
+  const view = scan
+    ? paint(source, [...scan.literals.map((lit) => [lit.start + 1, lit.end - 1]), ...scan.hereStrings])
+    : text;
+  // Los que ya son un segmento no se repiten: repetidos como `nested` bloquearían su copia.
+  const known = new Set(segments.map(({ toks }) => toks.join("\0")));
+  const extras = [
+    ...segments.flatMap(({ toks }) => wrappedSegments(toks)),
+    ...groupSegments(view, source, "`", PS_GROUP_SPLIT).map(({ toks }) => toks),
+  ].filter((toks) => !known.has(toks.join("\0")));
+  segments.push(...extras.map((toks) => ({ text: toks.join(" "), masked: "", toks, nested: true })));
   // `degraded` (R35): here-string sin cierre, texto que `scanPowerShell` no puede delimitar, nivel 4
   // o un análisis interno degradado. `nested` marca los segmentos de texto evaluado o de un bloque.
   const result = {
@@ -1818,13 +2039,15 @@ function controlSegments(command, tool) {
     const neutral = neutralizeBash(text);
     if (neutral.degraded || !neutral.inert || analysis.degraded) {
       segments.push(...splitSegments(text, true).map((segment) => stripPrefix(tokenize(segment.trim()))));
+      segments.push(...groupSegments(text, text).map(({ toks }) => toks));
     }
-    return segments;
+    return [...segments, ...segments.flatMap((toks) => afterReservedWords(toks))];
   }
   const analysis = powershellAnalysis(text);
   const segments = analysis.segments.map((segment) => segment.toks);
   if (!analysis.inert || analysis.degraded) {
     segments.push(...splitSegments(text).map((segment) => stripPrefix(tokenize(segment.trim(), "`"))));
+    segments.push(...groupSegments(text, text, "`", PS_GROUP_SPLIT).map(({ toks }) => toks));
   }
   return segments;
 }
```
