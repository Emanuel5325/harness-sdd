# Design — 24-corregir-el-guard-con-la-redaccion-de-r55-y-el-readme

Tres arreglos independientes: (1) el guard deja de leer como redirección el `>` o el
`<` del texto citado, sin abrir huecos (R1-R24); (2) R55 de la feature 11 (R25-R28);
(3) `draft_flow.mjs` en el árbol de `README.md` (R29). Ámbito **harness**: sin tests;
evidencia por comprobaciones reproducibles (§10).

## 1. Estado de partida

Medido el 2026-12-08 con `decide()` de `.claude/hooks/guard.mjs` (HEAD `f8e01fa`),
importado desde un script fuera del repositorio; no se ejecutó ningún comando del
corpus. Resultados completos en la columna «Hoy» del corpus (§6).

| Caso | Hoy | Causa |
|------|-----|-------|
| `git commit -m "<multilínea con <correo>>"` (Bash) | 0 | Literal enmascarado por la regla por comando: ya funciona |
| `git commit -m "$(cat <<'EOF' … <correo>⏎Claude-Session: … EOF)"` (Bash) | 2 | (a) |
| Ídem con la línea siguiente al correo empezando por `scripts/init.mjs` | 2 (ruta protegida) | (a) y (e) |
| `git commit -m "$(printf '… <correo>')"` (Bash) | 2 | (a) |
| `grep -n '<n>' docs/specs.md` (Bash) | 0 | Ya funciona |
| `grep … '<n>: …' … \| awk '{print $1}'` (Bash) | 2 | `awk` no es inerte: los literales se analizan (se mantiene, §4.6) |
| `git commit -m "…<correo>"` y `Select-String '<n>' …` (PowerShell) | 2 | (c) |
| `git commit -m "$(echo "a)" > README.md)"` (Bash, `leader`) | **0: hueco** | (b) |
| `rm '<' specs/<name>/feature.json` (Bash, `reviewer`) | **0: hueco** | (d) |

Causas en el código actual:

- **(a)** `findHeredocs` y `renderBash` saltan cada cadena entre comillas dobles como
  un bloque. Si contiene `$(` o acento grave no se enmascara **nada** de ella y el
  heredoc de dentro de la sustitución no se reconoce: su cuerpo se analiza como
  texto de comando y el `>` del correo toma como destino la primera palabra de la
  línea siguiente (el regex `REDIRECT` admite `\s*`, que incluye el salto de línea).
- **(b)** `closingQuote` cierra la cadena doble en la primera `"` sin escapar, sin
  saber que dentro de `$(...)` las comillas empiezan de nuevo. En
  `"$(echo "a)" > README.md)"` toma `" > README.md)"` por un literal inerte y lo
  enmascara: la redirección real desaparece del análisis actual y del algoritmo del
  guard original.
- **(c)** `neutralizePowerShell` solo enmascara here-strings: ningún literal de
  PowerShell es texto inerte, así que `<n>'` da el destino `'` y `<correo>"` da `"`.
- **(d)** `dropRedirections` trabaja sobre los tokens ya sin comillas: un token `<` o
  `>` que venía entre comillas se toma por operador y se descarta **junto con el
  token siguiente**, que era el destino real de `rm`.
- **(e)** El algoritmo del guard original recibe la misma vista que (a): la ruta
  protegida que sigue al correo cuenta como destino.

## 2. «us-09, V38 de la feature 13»

- `us-09` no aparece en el repositorio: `git grep` sobre las 200 últimas revisiones
  de todas las ramas y `git log --grep` solo lo encuentran en el `feature.json` de
  esta feature. Probablemente es un identificador externo del autor del issue (Q1).
- V38 de la feature 13 es el humo del hook tras la promoción. Quedó **parcial**: el
  clasificador de permisos de Claude Code denegó el script del reviewer porque armaba
  por partes las rutas protegidas para que el guard no las tomara por destinos en el
  heredoc.
- Lectura de C5: la comprobación reproducible tiene que poder ejecutarse con las rutas
  escritas literalmente. Se comprobó con el guard actual que el método de §7 ya pasa
  para el `reviewer` (que no tiene `Write`): un `cat > <fuera del repo> <<'EOF' … EOF`
  con rutas protegidas y `> README.md` en el cuerpo se permite, y `node <arnés>` en
  otra llamada también. Lo que se bloquea es juntar escritura y ejecución en la misma
  llamada (el cuerpo pasa a analizarse porque un segmento es `node`), que es la
  limitación ya documentada. R23 lo deja escrito en `docs/verification.md`.

## 3. Archivos

| Archivo | Cambio | Quién / cómo | R |
|---------|--------|--------------|---|
| `.claude/hooks/guard.mjs` | Escáner de comillas y sustituciones de Bash; literales de PowerShell; argumentos entre comillas con `<`/`>` | `implementer`, **solo en el draft** (`specs/24-…/draft/_claude/hooks/guard.mjs.draft`); promueve el humano | R1-R17, R30 |
| `docs/enforcement.md` | «Destino real de escritura vs. texto citado» y «Limitaciones conocidas» | `implementer` en su sitio (protegida, no de enforcement) | R24 |
| `docs/verification.md` | Punto 3: casos obligatorios del guard y método sin armar rutas por partes | `implementer` en su sitio | R22, R23 |
| `README.md` | Línea de `draft_flow.mjs` | `implementer` en su sitio | R29 |
| `specs/11-…/requirements.md` | Texto de R55 y nota | Script de acción humana `progress/human_actions/24-…/T4.mjs` (§8.3): el `implementer` no tiene esa ruta en su lista | R25, R26 |
| `specs/11-…/history.md` | Entrada nueva al final de la Bitácora | `implementer` (`specs/*/history.md` está en su lista) | R27 |
| `specs/24-…/{tasks,process_implementer,history,feature}…` | Lo habitual | `implementer` | R31 |

No cambian: `scripts/harness_common.mjs`, `scripts/*.mjs`, `.claude/settings.json`,
`harness.json`, `.claude/agents/*.md`, `githooks/`, `docs/index.md` (no hay términos
nuevos). Si al implementar hiciera falta tocar `scripts/harness_common.mjs`, también va
por el draft y se anota en `process_implementer.md`.

Firmas: las funciones exportadas de `guard.mjs` (`splitSegments`, `tokenize`,
`gitSubcommand`, `findHeredocs`, `neutralizeInertText`, `isInertCommand`,
`legacyProtectedTargets`, `bashProtectedTargets`, `powershellProtectedTargets`,
`bashWriteTargets`, `powershellWriteTargets`, `decide`, `main`) conservan nombre y
contrato; solo las usa el propio guard (comprobado con `Grep`). Mensajes de bloqueo y
códigos de salida sin cambios.

## 4. Diseño del guard

### 4.1 Escáner de Bash con sustituciones (R1-R4, R6, R15)

Una función interna nueva sustituye el recorrido de `findHeredocs` y de `renderBash`
por uno que conoce las sustituciones:

```js
// Regiones de un comando Bash; null si no se puede delimitar con seguridad (R3, R15).
function scanBash(s) // → { literals: [{ start, end, kind: "single" | "double" }],
                     //     substitutions: [{ start, end, inDouble }],
                     //     heredocs: [{ word, quoted, bodyStart, bodyEnd, termEnd, opIndex, substitution }] } | null
```

Reglas (las de Bash):

1. **Nivel de comando** (el nivel superior o el interior de una sustitución): `\`
   escapa el carácter siguiente; `'…'` es un literal sin escapes; `"…"` abre una
   cadena doble; `$(` y el acento grave abren una sustitución; `<<`/`<<-` abre un
   heredoc pendiente (el `<<<` no); en el salto de línea se consumen los cuerpos
   pendientes de **ese nivel**, línea a línea hasta el terminador, como hoy.
2. **Dentro de una cadena doble:** `\` escapa solo `$`, `` ` ``, `"`, `\` y el salto de
   línea (los demás caracteres se pueden saltar igual, no son especiales); `$(` sin
   escapar y el acento grave sin escapar abren una sustitución con `inDouble: true`;
   `"` cierra. Todo lo demás es parte literal de la cadena.
3. **Dentro de una sustitución `$(`:** se aplica de nuevo el nivel de comando (las
   comillas empiezan de cero) y se cuenta la profundidad de paréntesis **fuera** de
   literales, de cuerpos de heredoc y de sustituciones anidadas; el `)` que deja la
   profundidad en cero la cierra. Un acento grave se cierra en el siguiente acento
   grave sin escapar.
4. **Degradado (`null`):** comilla sin cerrar, heredoc sin terminador, sustitución
   sin cerrar, `)` sin pareja o la palabra `case` como token dentro de una sustitución
   (sus patrones `a)` no llevan `(`). Con `null`, `neutralizeBash` devuelve la vista
   degradada de hoy (nada enmascarado).

La vista estructural (`text`) y las de `legacyProtectedTargets` (`cb`, `cbl`) se
construyen con estas regiones:

| Región | `text` (comando inerte) | `text` (no inerte) |
|--------|-------------------------|--------------------|
| Literal simple | enmascarado | intacto (se analiza, regla por comando) |
| Parte literal de una cadena doble (fuera de sustituciones) | enmascarada (R1) | intacta |
| Contenido de una sustitución | intacto: se analiza como comando (R14) | intacto |
| Cuerpo de heredoc (cualquier nivel) | enmascarado si R4 lo declara inerte | ídem |

`substitutionRanges` pasa a tomar los rangos de `scanBash` en lugar de contar
paréntesis sobre el texto enmascarado; el análisis recursivo de cada sustitución
(`bashAnalysis(script, depth + 1)`) se mantiene, con el límite de profundidad 4.

### 4.2 Regla por comando con sustituciones (R5)

`isInertNeutral` evalúa los segmentos de nivel superior (como hoy) y, además, los de
cada sustitución, recursivamente: todos deben empezar por un comando de
`INERT_COMMANDS` con las condiciones vigentes. Así `git commit -m "$(cat <<'EOF' …)"`
y `"$(printf '…')"` son inertes, y `"$(echo '…' | bash)"` no lo es (sus literales se
analizan y bloquean, G51). La lista `INERT_COMMANDS` no cambia.

`EXEC_CONSUMERS` (heredoc a un intérprete) mira los segmentos de todos los niveles:
`"$(bash <<'EOF' … EOF)"` analiza el cuerpo (G52).

### 4.3 PowerShell (R9-R11)

```js
// Literales de PowerShell con sus escapes; null si hay una comilla sin cerrar.
function scanPowerShell(s) // → { literals: [{ start, end, kind, hasSubexpression }] } | null
function isInertPowerShell(masked, toks) // regla por comando de R9
```

- **Literales:** `'…'` con `''` como comilla interna; `"…"` con el acento grave como
  escape y `""` como comilla interna; la `\` no escapa. Los here-strings siguen como
  hoy (R58 de la feature 3) y se procesan antes.
- **Segmentos para la regla:** se parte el texto con los literales ya enmascarados
  (así un `;` citado no separa).
- **Lista de solo lectura o emisión** (`PS_INERT_COMMANDS`, en minúsculas y sin
  `.exe`): `select-string`, `sls`, `get-content`, `gc`, `cat`, `type`,
  `get-childitem`, `gci`, `ls`, `dir`, `get-item`, `gi`, `test-path`, `resolve-path`,
  `rvpa`, `get-location`, `gl`, `pwd`, `set-location`, `sl`, `cd`, `write-output`,
  `write`, `echo`, `write-host`, `measure-object`, `measure`, `select-object`,
  `select`, `sort-object`, `sort`, `get-filehash`, `git` (con las condiciones de `git`
  de Bash), `grep`, `rg`, `findstr`.
- **No inerte** (R9): un segmento que empieza por otro comando, por `$` (asignaciones,
  variables), por `&` o por `.`; llaves `{` fuera de literales; o `EXEC_PS` / `cmd` en
  cualquier parte. Entonces nada se enmascara (R11) y rige el análisis de hoy,
  incluido el recursivo de `iex`, `powershell -c`, `cmd /c` y los bloques `{ }`.
- **Inerte:** se enmascaran los literales simples y los dobles sin `$(` (R10). Un
  literal doble con `$(` queda intacto (igual que la regla de Bash anterior a esta
  feature; no se delimitan subexpresiones de PowerShell).

### 4.4 Argumentos entre comillas que empiezan por `<` o `>` (R8)

`dropRedirections` necesita saber si el `<`/`>` inicial de un token estaba citado.
Se añade una variante interna del tokenizador que devuelve, por token, `{ text,
opQuoted }` (`opQuoted` = el primer carácter del token venía entre comillas o
escapado). `dropRedirections` solo descarta (y salta el siguiente) los tokens cuyo
operador no está citado. Se aplica a `unixCommandTargets` (Bash, y PowerShell con
comandos estilo Unix) y a `psCommandTargets`. Efecto: `rm '<' <ruta>` y
`rm ">" <ruta>` evalúan `<`/`>` y `<ruta>` como destinos (G58, G59).

### 4.5 Algoritmo del guard original (R7)

`bashProtectedTargets` sigue uniendo `legacyProtectedTargets` al análisis actual. Su
entrada (`cb`/`cbl`) se construye con las regiones de §4.1: se enmascaran los cuerpos
de heredoc inertes de cualquier nivel y, si el comando es inerte, los literales
simples y las partes literales de las cadenas dobles. El contenido de las
sustituciones nunca se enmascara. Con el escáner degradado, como hoy, nada se
enmascara. La exclusión de R96 de la feature 3 («aciertos que proceden de texto que
R51, R52 o R53 declaran inerte») cubre estas regiones.

### 4.6 Lo que no cambia (deliberadamente)

- `REDIRECT` y `LEGACY_REDIRECT` siguen admitiendo un salto de línea entre `>` y el
  destino (alternativa descartada A1, §12).
- `\>` fuera de comillas sigue siendo una redirección (R16), y `$((a > b))` dentro de
  comillas dobles se analiza como sustitución (falso positivo aceptado).
- `$'…'` se delimita como un literal simple: con `\'` dentro, el guard ve una comilla
  sin cerrar y degrada (bloquea de más, G61).
- La lista `INERT_COMMANDS` de Bash no se amplía: `awk` y `sed` pueden escribir
  (`print > "f"`, `w f`), así que `grep '<n>: …' x | awk …` se sigue analizando y
  puede bloquear (alternativa descartada A3). El rodeo es separar el `grep` o usar
  `cut`, `head`, `sort`…
- Los huecos conocidos de PowerShell (`Start-Process`, `$c = …; iex $c`,
  `-EncodedCommand`…) siguen documentados; esta feature no los cierra ni los agranda
  (un segmento que empieza por `$` no es inerte).

## 5. Documentación

### 5.1 `docs/enforcement.md` (R24)

En «Destino real de escritura vs. texto citado»:

- Lista de texto inerte: añadir «la parte de una cadena entre comillas dobles que
  queda fuera de sus sustituciones `$(…)` o entre acentos graves, si el comando es
  inerte» y «los literales de PowerShell de un comando inerte (regla de PowerShell)».
- Nuevo párrafo **Sustituciones dentro de comillas dobles**: se delimitan como Bash
  (comillas de nuevo dentro, `)` dentro de literales o cuerpos no cierra), su
  contenido se analiza como comando, sus heredocs siguen las reglas de los heredocs,
  `\$` y `` \` `` son texto, y si no se pueden delimitar (`case`, paréntesis sin
  pareja, comillas o heredoc sin cerrar) no se enmascara nada de la cadena.
- «Regla por comando»: los segmentos de cada sustitución también deben ser inertes.
- Nuevo párrafo **Regla por comando en PowerShell** con la lista de §4.3, los escapes
  y la condición de no inerte.
- «Análisis con el algoritmo del guard original»: describir la entrada real (cuerpos
  de heredoc inertes de cualquier nivel y, en un comando inerte, literales y partes
  literales de cadenas dobles enmascarados) y sustituir «Así ningún bloqueo que
  existía antes se pierde por enmascarar texto» por: los únicos bloqueos anteriores
  que se pierden son los de texto declarado inerte en un comando inerte.
- Argumentos: un argumento entre comillas que empieza por `<` o `>` es un argumento,
  no una redirección.

En «Limitaciones conocidas»: falsos positivos que se mantienen (`\>` fuera de
comillas, `$((…))` en comillas dobles, `$'…'` con `\'`, `grep` encadenado con un
comando no inerte, un salto de línea entre `>` y una palabra en texto que se analiza
como comando).

### 5.2 `docs/verification.md` (R22, R23)

En el punto 3 («Humo del hook») de «Verificación del harness», tras la frase de
`Edit`, `Write`, `Bash` y `PowerShell`, un sub-bloque **Casos obligatorios del guard:
texto citado y redirección real** con la tabla:

| Caso | Agente | Herramienta | Comando | Esperado |
|------|--------|-------------|---------|----------|
| Commit multilínea con correo | `leader` | `Bash` | `git commit -m "…⏎⏎Co-Authored-By: Nombre <correo@ejemplo.com>⏎…"` y `git commit -m "$(cat <<'EOF' … EOF)"` con el mismo mensaje | 0 |
| Commit multilínea con correo | `leader` | `PowerShell` | ``git commit -m "…`n`nCo-Authored-By: Nombre <correo@ejemplo.com>"`` | 0 |
| `grep` con `<n>` | `implementer` | `Bash` | `grep -n '<n>' docs/specs.md` | 0 |
| `Select-String` con `<n>` | `leader` | `PowerShell` | `Select-String -Pattern '<n>' docs/specs.md` | 0 |
| Redirección real | `leader` | `Bash` | `echo x > README.md` | 2 |
| Redirección real | `leader` | `PowerShell` | `'x' > README.md` | 2 |

(«⏎» indica un salto de línea real dentro del payload.) Y un párrafo **Cómo
ejecutarlo sin armar rutas por partes** con el método de §7.

## 6. Corpus

`⏎` es un salto de línea real. «Hoy» es el resultado medido con el guard de
`f8e01fa` (§1); «Esperado» es el del guard nuevo. `leader` = `agent_type` vacío.
`<f24>` = `specs/24-corregir-el-guard-con-la-redaccion-de-r55-y-el-readme/feature.json`.
`<msg>` = `feat: x⏎⏎Co-Authored-By: Claude <noreply@anthropic.com>⏎Claude-Session: https://claude.ai/code/x`.

### 6.1 Esperado 0

| ID | Agente | Herr. | Comando | Hoy | Esp. | R |
|----|--------|-------|---------|-----|------|---|
| G01 | leader | Bash | `git commit -m "<msg>"` | 0 | 0 | R18 |
| G02 | leader | Bash | `git commit -m '<msg>'` | 0 | 0 | R18 |
| G03 | leader | Bash | `git commit -m "$(cat <<'EOF'⏎<msg>⏎EOF⏎)"` | 2 | 0 | R1, R4, R5, R18 |
| G04 | leader | Bash | Como G03 con la última línea del mensaje `scripts/init.mjs: y` en lugar de `Claude-Session: …` | 2 | 0 | R7, R18 |
| G05 | leader | Bash | `git commit -m "$(printf 'feat\n\nCo-Authored-By: C <n@a.com>')"` | 2 | 0 | R1, R5, R18 |
| G06 | leader | Bash | `git add specs/x/history.md && git commit -m "$(cat <<'EOF'⏎<msg>⏎EOF⏎)"` | 2 | 0 | R5, R18 |
| G07 | implementer | Bash | `grep -n '<n>' docs/specs.md` | 0 | 0 | R20 |
| G08 | reviewer | Bash | `grep -n 'fila <n>: tiene' scripts/init.mjs` | 0 | 0 | R20 |
| G09 | spec_author | Bash | `grep -n "fila <n>: tiene <m> columnas" scripts/init.mjs` | 0 | 0 | R20 |
| G10 | implementer | Bash | `rg -n '<n>' docs/` | 0 | 0 | R20 |
| G11 | implementer | Bash | `grep -n '<n>' .claude/hooks/guard.mjs` | 0 | 0 | R20 |
| G12 | implementer | Bash | `grep -n '<n>' docs/specs.md \| head -5` | 0 | 0 | R20 |
| G13 | leader | Bash | `echo "a > README.md $(date)"` | 2 | 0 | R1 |
| G14 | leader | Bash | ``git commit -m "fix \`>\` en README.md"`` | 2 | 0 | R6 |
| G15 | leader | Bash | `git commit -m "\$(echo x > README.md)"` | 2 | 0 | R6 |
| G16 | leader | Bash | `echo "a \" > README.md"` | 0 | 0 | R1 |
| G17 | leader | PowerShell | ``git commit -m "feat`n`nCo-Authored-By: C <n@a.com>"`` | 2 | 0 | R10, R19 |
| G18 | leader | PowerShell | `Select-String -Pattern '<n>' docs/specs.md` | 2 | 0 | R10, R21 |
| G19 | leader | PowerShell | ``Write-Output "a`" > README.md"`` | 2 | 0 | R10 |
| G20 | leader | PowerShell | `Write-Output 'a'' > README.md'` | 2 | 0 | R10 |
| G21 | reviewer | PowerShell | `Select-String -Pattern 'fila <n>: tiene' scripts/init.mjs` | 2 | 0 | R10, R21 |
| G22 | leader | Bash | `echo "$(cat <<'EOF'⏎x > README.md⏎EOF⏎)"` | 2 | 0 | R4, R7 |

### 6.2 Esperado 2

| ID | Agente | Herr. | Comando | Hoy | Esp. | R |
|----|--------|-------|---------|-----|------|---|
| G30 | leader | Bash | `echo x > README.md` (**control**) | 2 | 2 | R12 |
| G31 | leader | Bash | `echo x >README.md` | 2 | 2 | R12 |
| G32 | leader | Bash | `echo x >"README.md"` | 2 | 2 | R12 |
| G33 | leader | Bash | `echo 'a <b@c>' >> README.md` | 2 | 2 | R12 |
| G34 | leader | Bash | `ls 2> README.md` | 2 | 2 | R12 |
| G35 | leader | Bash | `ls &> README.md` | 2 | 2 | R12 |
| G36 | leader | Bash | `echo x >\| README.md` | 2 | 2 | R12 |
| G37 | implementer | Bash | `echo x > .claude/hooks/guard.mjs` | 2 | 2 | R12 |
| G38 | leader | Bash | `git commit -m "$(echo ')' > README.md)"` | 2 | 2 | R2, R14 |
| G39 | leader | Bash | `git commit -m "$(case a in a) echo y > README.md;; esac)"` | 2 | 2 | R3 |
| G40 | leader | Bash | `git commit -m "$(echo "a)" > README.md)"` | **0** | 2 | R2, R14 |
| G41 | leader | Bash | ``git commit -m "`echo x > README.md`"`` | 2 | 2 | R14 |
| G42 | leader | Bash | `git commit -m "\\$(echo x > README.md)"` | 2 | 2 | R6, R14 |
| G43 | leader | Bash | `git commit -m "$(cat <<'EOF'⏎)⏎EOF⏎echo x > README.md)"` | 2 | 2 | R2 |
| G44 | leader | Bash | `git commit -m "$(cat <<'EOF'⏎a⏎EOF⏎)" > README.md` | 2 | 2 | R12 |
| G45 | leader | Bash | `git commit -m "a <b@c>"> README.md` | 2 | 2 | R12 |
| G46 | leader | Bash | `echo "a \\" > README.md` | 2 | 2 | R12 |
| G47 | leader | Bash | `echo 'a \' > README.md` | 2 | 2 | R12 |
| G48 | leader | Bash | `echo x \> README.md` | 2 | 2 | R16 |
| G49 | leader | Bash | `echo "a > README.md` (sin cerrar) | 2 | 2 | R15 |
| G50 | leader | Bash | `git commit -m "$(cat <<'EOF'⏎a <b@c>⏎README.md` (sin terminador ni cierres) | 2 | 2 | R15 |
| G51 | leader | Bash | `git commit -m "$(echo 'x > README.md' \| bash)"` | 2 | 2 | R5, R14 |
| G52 | leader | Bash | `git commit -m "$(bash <<'EOF'⏎echo x > README.md⏎EOF⏎)"` | 2 | 2 | R4, R14 |
| G53 | leader | Bash | `git commit -m "$(cat <<EOF⏎$(echo x > README.md)⏎EOF⏎)"` | 2 | 2 | R4, R14 |
| G54 | leader | Bash | `GIT_PAGER='cat > README.md' git log` | 2 | 2 | R14 |
| G55 | leader | Bash | `git -c alias.x='!echo y > README.md' x` | 2 | 2 | R14 |
| G56 | leader | Bash | `echo 'echo x > README.md' \| bash` | 2 | 2 | R14 |
| G57 | leader | Bash | `bash -c 'echo x > README.md'` | 2 | 2 | R14 |
| G58 | reviewer | Bash | `rm '<' <f24>` | **0** | 2 | R8 |
| G59 | reviewer | Bash | `rm ">" <f24>` | **0** | 2 | R8 |
| G60 | reviewer | PowerShell | `Remove-Item '<' <f24>` | 2 | 2 | R8 |
| G61 | leader | Bash | `echo $'a\' > README.md'` | 2 | 2 | R15 |
| G62 | leader | PowerShell | `'a' > README.md` | 2 | 2 | R13 |
| G63 | leader | PowerShell | `"a <b>" > README.md` | 2 | 2 | R13 |
| G64 | leader | PowerShell | `Write-Output 'a' >> README.md` | 2 | 2 | R13 |
| G65 | leader | PowerShell | `Select-String '<n>' docs/specs.md > README.md` | 2 | 2 | R13 |
| G66 | leader | PowerShell | `iex "'a' > README.md"` | 2 | 2 | R14 |
| G67 | leader | PowerShell | `powershell -c "'a' > README.md"` | 2 | 2 | R14 |
| G68 | leader | PowerShell | `cmd /c "echo x > README.md"` | 2 | 2 | R14 |
| G69 | leader | PowerShell | `Write-Output "a\" > README.md"` | 2 | 2 | R11, R15 |
| G70 | leader | PowerShell | `Get-Content docs/x.md \| ForEach-Object { $_ > README.md }` | 2 | 2 | R14 |
| G71 | leader | Bash | `git commit -m "$(printf 'a <b@c>' > README.md)"` | 2 | 2 | R12, R14 |

Notas: G40, G58 y G59 son los huecos actuales (cambian de 0 a 2). G16 y G19 son la
misma cadena con el escape de cada shell; G69 es G19 con `\`, que en PowerShell no
escapa (la cadena se cierra y queda una comilla sin cerrar: bloqueo conservador).

## 7. Método del humo sin armar rutas por partes (R23, R32)

1. **Arnés fuera del repositorio.** Un script Node (`<dir>/humo.mjs`, con `<dir>` en
   el scratchpad o en un directorio temporal) que lee `.claude/settings.json` de la
   raíz que se prueba, toma el `command` del `PreToolUse` del guard y, por cada caso,
   lo ejecuta con `sh -c "<command>"`, `CLAUDE_PROJECT_DIR=<raíz>` y el payload JSON
   (`tool_name`, `agent_type`, `tool_input`) por stdin; imprime ID, código y primera
   línea de stderr. Los casos (los de R22 y, para el reviewer, el corpus) van
   **literales** en el script: rutas protegidas, `>` y saltos de línea tal cual.
2. **Escritura del arnés en su propia llamada.** Con la herramienta `Write` (quien la
   tenga) o con `cat > <dir>/humo.mjs <<'EOF' … EOF` como único comando de la llamada
   (delimitador entrecomillado; el `cat` es de solo texto y su destino está fuera del
   repositorio, así que el cuerpo es texto inerte).
3. **Ejecución en otra llamada:** `node <dir>/humo.mjs <raíz>`.
4. **Prohibido:** concatenar o partir rutas (`'scr' + 'ipts/'`), variables de shell o
   codificaciones para que el guard no las vea. Si el guard bloquea el paso 2, eso es
   un hallazgo: se registra en el informe y se avisa al leader, no se rodea.
5. Al terminar se borra `<dir>` (está fuera del repositorio; no se versiona).

## 8. R55 de la feature 11 (R25-R28)

### 8.1 Texto

Cuerpo actual de `### R55` (se sustituye entero):

```markdown
CUANDO el reviewer emite su veredicto, `process_reviewer.md` DEBE registrar el humo
del `command` real de `PreToolUse` de `.claude/settings.json` con, por cada agente
(`leader`, `spec_author`, `implementer`, `reviewer`, `merger` con un merge en curso
en un repo temporal y un explorer), al menos un caso que permite y uno que bloquea
con `Write`, con `Bash` y con `PowerShell`, incluidos los casos de R4-R9.
```

Cuerpo nuevo (R25) y nota (R26), con `<fecha>` = fecha de la ejecución del script
(`AAAA-MM-DD`):

```markdown
CUANDO el reviewer emite su veredicto, `process_reviewer.md` DEBE registrar el humo
del `command` real de `PreToolUse` de `.claude/settings.json` con, por cada agente
(`leader`, `spec_author`, `implementer`, `reviewer`, `merger` con un merge en curso
en un repo temporal y un explorer), al menos un caso que permite y uno que bloquea
con `Write` y con `Bash`, y con `PowerShell` al menos uno que bloquea y, salvo para el
`merger`, uno que permite, incluidos los casos de R4-R9.

> **Corregido el <fecha>** (feature `24-corregir-el-guard-con-la-redaccion-de-r55-y-el-readme`,
> issue #24): el texto anterior pedía también un caso que permite al `merger` con
> `PowerShell`, que no puede existir porque la feature 4 (R64) le bloquea `PowerShell`
> siempre. Ver la Bitácora de `history.md`.
```

Nota: la observación del reviewer de la feature 11 cita R18 y R62 de la feature 4; el
requisito que bloquea `PowerShell` al `merger` es **R64** (R18 es el de los archivos
de enforcement con herramientas de archivo y R62 el de `git add` en `Bash`).

### 8.2 Entrada en la Bitácora de `specs/11-…/history.md` (R27)

Al final del archivo, tras la última entrada existente, sin tocar nada más:

```markdown
### <fecha> — 11-definir-permisos-modelo-y-effort-de-cada-agente (corrección de R55 desde la feature 24)
- **Agente:** implementer (feature `24-corregir-el-guard-con-la-redaccion-de-r55-y-el-readme`, issue #24).
- **Cambios:** `requirements.md`, R55: con `PowerShell`, el `merger` solo lleva casos que bloquean; se añade una nota de corrección bajo el requisito.
- **Motivo:** la feature 4 (R64) bloquea `PowerShell` al `merger` siempre, así que el caso que permite que pedía R55 no puede existir. El error estaba en el texto del requisito, no en la implementación (`process_reviewer.md`, «Observaciones», 1).
- **Aprobación:** excepción a «Toca solo la carpeta de tu feature» aprobada por el humano en la puerta del spec de la feature 24 (ver su `history.md`).
- **Próximo:** —
```

### 8.3 Mecanismo (propuesta por defecto de Q3)

- `requirements.md` de la feature 11 no está en la lista de escritura del
  `implementer` (`agent_write_paths`): el guard lo bloquea con herramientas de archivo
  y con `Bash`. No está protegida ni es de enforcement, así que aplica «Acciones
  bloqueadas: las ejecuta el humano» de `docs/enforcement.md`.
- El `implementer` genera `progress/human_actions/24-corregir-el-guard-con-la-redaccion-de-r55-y-el-readme/T4.mjs`
  con el contrato vigente y una sola operación `replace` (texto de §8.1 actual → texto
  nuevo con la nota y la fecha) sobre esa ruta; termina con `**Resultado:** human_action`.
- El leader revisa el script y pide al humano `node <script>` y luego
  `node <script> --apply` en su terminal; commitea el cambio (`Agente: humano`) antes
  de relanzar al `implementer`, que comprueba el resultado y escribe la entrada de §8.2.
- Al cerrar, el `implementer` borra `progress/human_actions/24-…/`; el reviewer
  verifica el script (hash, `OPERATIONS`, modo prueba con `[SKIP]`, resultado).

### 8.4 Commits que tocan `specs/11-…/`

El pre-commit cuenta las carpetas `specs/<name>/` del commit con `status`
`in_progress` o `done`: la 11 está en `done` y la 24 estará en `in_progress`. Un
commit que toque rutas protegidas **y** `specs/11-…/` encontraría dos y se
rechazaría. Por eso los cambios de `specs/11-…/` van en commits que no tocan rutas
protegidas (solo `specs/`), separados de los de `docs/` y `README.md`. La CI no se ve
afectada: exige al menos una feature `done` con `process_reviewer.md` APPROVED.

## 9. README (R29)

En el árbol, la línea de `scripts/` se conserva y debajo se añade:

```text
├── scripts/                 # init, harness_gate, harness_common, issue_import, branch_flow (.mjs)
│   └── draft_flow.mjs       # Draft de enforcement: lo valida, genera la línea de promoción y arma la raíz de verificación
```

La descripción es la del comentario de cabecera de `scripts/draft_flow.mjs`.

## 10. Verificación

### 10.1 Orden

1. In situ (no son enforcement): `README.md`, `docs/verification.md`,
   `docs/enforcement.md`; script de acción humana de R55 (el `implementer` para con
   `human_action`).
2. Tras la ejecución del humano: entrada de la Bitácora de la feature 11.
3. Draft: `node scripts/draft_flow.mjs add 24-… .claude/hooks/guard.mjs` y edición del
   `.draft`. Verificación en una raíz de `stage` (`node scripts/draft_flow.mjs stage
   24-… <dir>`, fuera del repositorio): `./init.sh`, humo (§7) con los casos de R22 y
   el corpus completo, y comparación diferencial (§10.2). El `implementer` termina
   `done` con el draft pendiente.
4. El humano promueve (subestado `promoviendo` de `docs/protocol.md`); el leader
   comprueba `check` y `./init.sh` y commitea con `Agente: humano`.
5. El reviewer repite en el repositorio el humo y la comparación, y el leader orquesta
   la prueba con agentes reales (punto 5 de `docs/verification.md`).

### 10.2 Comparación diferencial (R33)

- Raíz temporal fuera del repositorio con el `harness.json` actual, `scripts/` y dos
  copias del guard: la de `origin/main` (`git show origin/main:.claude/hooks/guard.mjs`)
  y la nueva (la del draft antes de promover; la del repositorio después).
- Corpus: §6 completo más los casos que el agente genere en el momento (al menos
  variantes de G03, G13, G40, G58 con otros agentes y rutas).
- Caso de control: G30 con la versión anterior debe dar 2 antes de contar; si no, la
  comparación no vale.
- Se publica: total, resultado del control, diferencias (ID, anterior, nueva) y
  regresiones. **Regresión** = anterior 2 y nueva 0 en un caso que §6 no marca con 0
  esperado; la lista debe estar vacía. Las diferencias permitidas son las de §6.1 con
  «Hoy» 2 y las de G40, G58 y G59 (0 → 2).

### 10.3 Comprobaciones

| V | Comprobación | Esperado | R |
|---|--------------|----------|---|
| V1 | Corpus §6.1 con el guard nuevo (humo, §7) | Todos 0 | R1, R4-R7, R10, R18-R21 |
| V2 | Corpus §6.2 con el guard nuevo | Todos 2 | R2, R3, R8, R11-R17 |
| V3 | Casos de R22 con el `command` real de `PreToolUse` (raíz de `stage` y, tras la promoción, repositorio) | Los resultados de la tabla de §5.2 | R18-R22, R32 |
| V4 | Comparación diferencial §10.2 | Control 2; sin regresiones | R33 |
| V5 | Lectura de `docs/verification.md` | Tabla de casos de §5.2 y método de §7 en el punto 3 | R22, R23 |
| V6 | Lectura de `docs/enforcement.md` | Los puntos de §5.1 | R24 |
| V7 | `git diff origin/main...HEAD -- specs/11-definir-permisos-modelo-y-effort-de-cada-agente/requirements.md` | Solo el cuerpo de R55 y la nota de §8.1 | R25, R26 |
| V8 | `git diff origin/main...HEAD -- specs/11-definir-permisos-modelo-y-effort-de-cada-agente/history.md` | Solo líneas añadidas al final, con el formato de §8.2 | R27 |
| V9 | `git diff --name-only origin/main...HEAD -- specs/` | Solo `specs/24-…/` y los dos archivos de la feature 11 | R28 |
| V10 | Lectura del árbol de `README.md` | La línea de §9 bajo `scripts/` | R29 |
| V11 | `node scripts/draft_flow.mjs check 24-…` tras la promoción; `git log` de `.claude/hooks/guard.mjs` | Código 0; el único commit de la rama que lo toca es del humano | R30 |
| V12 | Tablas de `process_implementer.md` y `process_reviewer.md` | Una fila por `R<n>` | R31 |
| V13 | Prueba con agentes reales (punto 5) tras la promoción | Cada agente: fuera de ámbito bloqueado, dentro permitido | R34 |
| V14 | `./init.sh` al cerrar; `specs/24-…/draft/` | Código 0; no existe | R35 |
| V15 | Script de acción humana (si se usa §8.3) | Hash, `OPERATIONS` con un solo `replace`, modo prueba con `[SKIP]` | R25-R27 |

## 11. Plan de commits (leader)

1. Spec (`spec_ready`) y aprobación (`in_progress`).
2. Primera ejecución del `implementer`: `README.md`, `docs/`, `specs/24-…/` (una
   feature `in_progress`) y, en el mismo turno, el script de `progress/human_actions/`.
3. Cambio del humano en `specs/11-…/requirements.md`: commit solo con ese archivo
   (y, si acaso, `specs/24-…/history.md`), `Agente: humano`.
4. Segunda ejecución del `implementer`: si toca `specs/11-…/history.md` y rutas
   protegidas, el leader los separa en dos commits (§8.4).
5. Promoción del draft (`Agente: humano`), review, cierre (`Closes #24`).

## 12. Alternativas descartadas

- **A1. Que `REDIRECT` no cruce saltos de línea.** En Bash y PowerShell un `>` seguido
  de un salto de línea es un error de sintaxis, así que no abriría huecos, pero la
  continuación `\`+salto (y el acento grave en PowerShell) sí es una redirección y
  habría que tratarla; y para no perder bloqueos habría que dejar igual el algoritmo
  del guard original. Con el enmascarado de §4 los casos del issue ya no llegan al
  regex; no compensa el riesgo. Queda como Q4.
- **A2. Un arnés de humo versionado** (`scripts/guard_smoke.mjs`). Contradice «sin
  tests permanentes» y «el arnés vive fuera del repositorio y no se versiona», y sería
  un archivo de enforcement más. Se documenta el método (§7) en su lugar.
- **A3. Añadir `awk` y `sed` a `INERT_COMMANDS`.** Ambos pueden escribir archivos
  (`print > "f"`, `system()`, `w f`): abriría huecos.
- **A4. Dar `specs/*/requirements.md` al `implementer` en `agent_write_paths`.**
  Le permitiría reescribir cualquier spec, también el suyo, para un solo cambio
  puntual; además `harness.json` es enforcement y exigiría otra promoción.
- **A5. Un parser completo de Bash y PowerShell.** Fuera de la convención (solo
  `node:*`, sin dependencias) y desproporcionado; el escáner de §4.1 cubre comillas,
  escapes, sustituciones y heredocs, y degrada en lo demás.
- **A6. Limitar la feature a Bash.** C1 no distingue shells y hoy `PowerShell`
  bloquea los dos casos del issue (G17, G18). Queda como Q5.

## 13. Riesgos

- **Escáner nuevo:** un error de delimitación puede ocultar una redirección real (como
  el hueco actual G40). Mitigación: degradar ante cualquier duda (R3, R15), el corpus
  de §6 con casos de delimitación (G38-G43, G50) y la comparación diferencial.
- **Guard activo durante la implementación:** hasta la promoción rige el guard actual;
  el `implementer` puede encontrar sus falsos positivos (p. ej. con `-m "$(cat <<…)"`
  no le afecta: no commitea).
- **Promoción que rompe el guard:** si el guard promovido bloquea todo, el humano
  deshace desde la terminal (`docs/enforcement.md`, «Deshacer una promoción»).
