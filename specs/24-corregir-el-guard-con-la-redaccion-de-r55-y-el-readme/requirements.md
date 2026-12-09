# Requirements — 24-corregir-el-guard-con-la-redaccion-de-r55-y-el-readme

> **Ámbito: harness.** El humano confirmó el 2026-12-08 que este desarrollo es del
> harness. La evidencia de cada `R<n>` es una comprobación reproducible
> (`docs/verification.md`, «Verificación del harness»), no un test.
>
> **Estado de partida, medido sobre el guard actual** (`design.md` §1, con la
> función `decide` del guard, sin ejecutar los comandos):
>
> - Con `Bash`, un `git commit -m "<multilínea>"` con un correo entre `<>` **ya se
>   permite**. Lo que se bloquea es la forma `-m "$(cat <<'EOF' … EOF)"` (la de la
>   observación 3 de la feature 9) y `-m "$(printf '…')"`. Con `PowerShell` se bloquea
>   cualquier `git commit -m` con un correo entre `<>`.
> - Con `Bash`, un `grep -n '<n>' <ruta>` suelto **ya se permite**. Se bloquea si
>   comparte comando con otro que no es de solo texto (p. ej. `| awk …`) y, con
>   `PowerShell`, se bloquea `Select-String -Pattern '<n>' <ruta>`.
> - **Dos huecos actuales** que esta feature cierra: `git commit -m "$(echo "a)" > README.md)"`
>   se permite al `leader` (escribe `README.md`), y `rm '<' specs/<name>/feature.json`
>   se permite al `reviewer` (el `'<'` entre comillas se descarta como redirección
>   junto con el argumento siguiente).
>
> **«us-09, V38 de la feature 13».** En el repositorio no existe `us-09` (ni en los
> archivos ni en el historial de git). V38 de la feature 13 es el humo del hook tras la
> promoción; quedó parcial porque el clasificador de permisos de Claude Code denegó un
> script que armaba por partes las rutas protegidas para que el guard no las tomara por
> destinos (`specs/13-…/process_reviewer.md`, «Observaciones», 1). Este spec interpreta
> el criterio C5 con V38 e ignora `us-09` (Q1: el humano aceptó la propuesta por
> defecto el 2026-12-08).
>
> **Excepción a «Toca solo la carpeta de tu feature».** C6 exige modificar
> `specs/11-definir-permisos-modelo-y-effort-de-cada-agente/requirements.md` y
> `history.md`. El humano aprobó la excepción el 2026-12-08 (Q2), solo para esos dos
> archivos y solo para R55, su nota y la entrada de la Bitácora.
>
> **Mecanismo de R55 (Q3, pedido de cambio del humano del 2026-12-08).** El
> `implementer` prepara el archivo completo como draft en `progress/drafts/` y el
> humano lo copia sobre el destino con un comando que le pasa el leader, en el mismo
> paso que la promoción del draft de enforcement (`design.md` §8.3). Ningún agente
> modifica `specs/11-…/requirements.md`.

## Cobertura de los criterios de aceptación

| C | Criterio (`acceptance`) | Requirements |
|---|-------------------------|--------------|
| C1 | El guard no interpreta como redirección un `>` o un `<` dentro de comillas (simples o dobles) ni dentro de un mensaje multilínea de `git commit -m` | R1-R11 |
| C2 | Un `git commit -m` multilínea con un correo entre `<>` se permite sin `git commit -F` | R18, R19 |
| C3 | Un `grep` de solo lectura con un patrón como `'<n>'` entre comillas simples se permite | R20, R21 |
| C4 | Una redirección real fuera de comillas hacia una ruta protegida se sigue bloqueando | R3, R11, R12-R17, R33 |
| C5 | La comprobación reproducible del guard (`docs/verification.md`) incluye los tres casos y se ejecuta sin armar rutas protegidas por partes | R22, R23, R32 |
| C6 | R55 de la feature 11 refleja que el `merger` solo tiene casos bloqueados con `PowerShell`, con una nota en su `history.md` | R25-R28, R36, R37 |
| C7 | El árbol de `scripts/` de `README.md` menciona `draft_flow.mjs` con una descripción de una línea | R29 |
| — | Transversales: documentación del guard, draft de enforcement y verificación | R24, R30, R31, R34, R35 |

## Glosario

- **Sustitución:** una sustitución de comandos de Bash, `$(...)` o entre acentos
  graves. «Sin escapar» excluye `\$(` y `` \` `` (R6).
- **Comando inerte (Bash):** el de la «Regla por comando» vigente de
  `docs/enforcement.md` (cada segmento empieza por un comando de `INERT_COMMANDS`,
  `git` sin `-c`/`--config` ni subcomandos que ejecutan texto, sin segmentos de solo
  asignaciones ni prefijos `VAR=` con espacios o `<>;&|`), ampliada por R5.
- **Comando inerte (PowerShell):** R9.
- **Texto inerte:** contenido que el guard enmascara antes de buscar redirecciones y
  destinos de escritura, porque el shell no lo ejecuta ni lo usa como destino.
- **Algoritmo del guard original:** `legacyProtectedTargets` de `.claude/hooks/guard.mjs`
  (port de `guard.py` de `f103d8b`), cuyo resultado se une siempre al análisis actual
  en la comprobación de rutas protegidas.
- **Bloquea / permite:** el guard sale con código 2 / 0 para esa llamada.
- **Corpus:** la tabla de casos de `design.md` §6.
- **Draft de R55:** el archivo
  `progress/drafts/24-corregir-el-guard-con-la-redaccion-de-r55-y-el-readme/specs/11-definir-permisos-modelo-y-effort-de-cada-agente/requirements.md.draft`:
  la versión completa de `specs/11-definir-permisos-modelo-y-effort-de-cada-agente/requirements.md`
  con R55 corregido. No es un draft de enforcement: `scripts/draft_flow.mjs` no lo
  lee ni lo promueve (`design.md` §8.3).

## A — Texto citado en Bash (C1)

### R1
CUANDO un comando `Bash` inerte (R5) contiene una cadena entre comillas dobles con
una o más sustituciones sin escapar, el guard DEBE tratar como texto inerte el
contenido de esa cadena que queda fuera de las sustituciones.

### R2
CUANDO un comando `Bash` contiene una sustitución dentro de una cadena entre comillas
dobles, el guard DEBE delimitarla como Bash, de modo que un `)`, una comilla o un
acento grave que están dentro de un literal, de una sustitución anidada o de un cuerpo
de heredoc de esa sustitución no la cierran (p. ej. `git commit -m "$(echo "a)" > README.md)"`
y `git commit -m "$(cat <<'EOF'⏎)⏎EOF⏎echo x > README.md)"` bloquean al `leader`).

### R3
SI el guard no puede delimitar con seguridad una sustitución dentro de comillas dobles
(paréntesis sin pareja, la palabra `case` en ella, o una comilla o un heredoc sin
cerrar dentro de ella) ENTONCES el guard NO DEBE enmascarar ninguna parte de esa cadena.

### R4
CUANDO una sustitución (dentro o fuera de comillas dobles) contiene un heredoc, el
guard DEBE aplicarle las reglas vigentes de los heredocs de nivel superior: su cuerpo
es texto inerte si su consumidor es de solo texto (`cat`, `tee`, `echo`, `printf`,
`grep`, `wc`, `head`, `tail`), ningún segmento del comando es un shell o un intérprete
y, con el delimitador sin entrecomillar, el cuerpo no contiene `$(` ni acento grave;
en otro caso su cuerpo se analiza como comandos.

### R5
El guard DEBE considerar inerte un comando `Bash` con sustituciones solo si, además
de cumplir la regla por comando vigente en sus segmentos de nivel superior, cada
segmento de cada sustitución (también de las anidadas) la cumple.

### R6
CUANDO dentro de una cadena entre comillas dobles aparece `\$` o `` \` ``, el guard
DEBE tratarlo como texto y no como el inicio de una sustitución (un `\\` seguido de
`$(` sí inicia una sustitución).

### R7
CUANDO el guard aplica a la comprobación de rutas protegidas el algoritmo del guard
original, DEBE pasarle el texto con enmascaradas también las regiones que R1 y R4
declaran inertes, además de las que ya enmascara hoy.

### R8
SI un argumento de un comando `Bash` o `PowerShell` va entre comillas simples o dobles
y su texto empieza por `<` o `>` (p. ej. `'<'`, `">"`, `'<n>'`) ENTONCES el guard DEBE
tratarlo como un argumento, sin descartarlo como operador de redirección ni descartar
el argumento siguiente, al calcular los destinos de escritura (p. ej.
`rm '<' specs/<name>/feature.json` del `reviewer` se bloquea).

## B — Texto citado en PowerShell (C1)

### R9
El guard DEBE considerar inerte un comando `PowerShell` solo si cada segmento
(separado, fuera de literales, por `;`, `|`, `&&`, `||` o salto de línea) empieza por
un comando de la lista de solo lectura o emisión de `design.md` §4.3, ningún segmento
empieza por `$`, `&` o `.`, no hay llaves `{` fuera de literales, el comando no
contiene `Invoke-Expression`, `iex`, `powershell`, `pwsh` ni `cmd`, y cada `git`
cumple las condiciones de `git` de la regla por comando de Bash.

### R10
MIENTRAS un comando `PowerShell` es inerte (R9), el guard DEBE tratar como texto
inerte el contenido de sus literales entre comillas simples y el de sus literales
entre comillas dobles sin `$(`, delimitados con las reglas de PowerShell (`''` es una
comilla dentro de un literal simple; en uno doble, el acento grave escapa el carácter
siguiente y `""` es una comilla; la barra invertida no escapa).

### R11
SI un comando `PowerShell` no es inerte o tiene una comilla sin cerrar ENTONCES el
guard NO DEBE enmascarar sus literales.

## C — Redirecciones reales y casos que siguen bloqueándose (C4)

### R12
SI un comando `Bash` tiene, fuera de comillas y de cuerpos de heredoc inertes, una
redirección a archivo (`>`, `>>`, `N>`, `&>`, `>|`, `>&archivo`; destino con o sin
comillas, pegado o no al operador) cuyo destino es una ruta protegida ENTONCES el
guard DEBE bloquear la llamada de un agente que no es el `implementer`, y la del
`implementer` si el destino es un archivo de enforcement, también cuando el mismo
comando contiene texto citado con `>` o `<`, sustituciones o heredocs.

### R13
SI un comando `PowerShell` tiene, fuera de literales y de here-strings no evaluados,
una redirección `>`, `>>` o `N>` cuyo destino es una ruta protegida ENTONCES el guard
DEBE bloquear la llamada en los mismos casos que R12, también cuando el comando es
inerte.

### R14
SI un texto citado puede ejecutarse (argumento de `bash -c`, `sh -c` o `eval`; texto
que llega por tubería o heredoc a un shell o un intérprete; valor de un prefijo `VAR=`
o de `git -c`; contenido de una sustitución; texto de `cmd /c`, `powershell -c`,
`pwsh -c`, `iex` o `Invoke-Expression`; bloque `{ }` de PowerShell) ENTONCES el guard
DEBE analizarlo como comandos y bloquear la llamada si escribe en una ruta protegida.

### R15
SI un comando tiene comillas sin cerrar o un heredoc sin terminador, también dentro de
una sustitución, ENTONCES el guard DEBE analizarlo de forma conservadora, sin
enmascarar nada.

### R16
CUANDO un comando `Bash` tiene fuera de comillas un `>` escapado con `\`
(`echo x \> README.md`), el guard DEBE seguir tratándolo como una redirección
(falso positivo aceptado: fail-closed).

### R17
CUANDO un comando del corpus tiene en `design.md` §6 el resultado esperado 2, el guard
nuevo DEBE bloquearlo.

## D — Los casos del issue (C2, C3)

### R18
CUANDO el `leader` ejecuta con `Bash` un `git commit -m` cuyo mensaje es multilínea y
tiene un correo entre `<>` seguido de otra línea (p. ej. el trailer `Co-Authored-By`),
en las formas `-m "<mensaje>"`, `-m '<mensaje>'`, `-m "$(cat <<'EOF' … EOF)"` o
`-m "$(printf '…')"`, el guard DEBE permitirlo, también si la línea que sigue al correo
empieza por una ruta protegida.

### R19
CUANDO el `leader` ejecuta con `PowerShell` un `git commit -m "<mensaje>"` con saltos
de línea `` `n `` y un correo entre `<>`, el guard DEBE permitirlo.

### R20
CUANDO un agente ejecuta con `Bash` un `grep` o un `rg` de solo lectura, solo o
encadenado con comandos inertes, con un patrón entre comillas simples o dobles que
contiene `<` o `>` (p. ej. `'<n>'`, `'fila <n>: tiene'`), sobre una ruta protegida o
no, el guard DEBE permitirlo.

### R21
CUANDO un agente ejecuta con `PowerShell` `Select-String` con un patrón entre comillas
que contiene `<` o `>` (p. ej. `Select-String -Pattern '<n>' docs/specs.md`), el
guard DEBE permitirlo.

## E — Documentación y comprobación reproducible (C5)

### R22
`docs/verification.md`, en el punto 3 («Humo del hook») de «Verificación del harness»,
DEBE incluir como casos obligatorios del guard, con su resultado esperado: (a) el
`leader` con un `git commit -m` multilínea con un correo entre `<>`, en `Bash` con las
formas `-m "…"` y `-m "$(cat <<'EOF' … EOF)"` y en `PowerShell` con `-m "…`n…"`,
permitido; (b) un `grep -n '<n>'` sobre una ruta protegida en `Bash` y un
`Select-String -Pattern '<n>'` en `PowerShell`, permitidos; (c) una redirección real
fuera de comillas a una ruta protegida del `leader` en `Bash` (`echo x > README.md`) y
en `PowerShell` (`'x' > README.md`), bloqueada.

### R23
`docs/verification.md` DEBE describir cómo se ejecuta el humo del hook sin armar
rutas protegidas por partes: los payloads y el arnés se escriben fuera del repositorio
en una llamada (herramienta `Write`, o un heredoc con delimitador entrecomillado
consumido por `cat`, sin otro comando en la misma llamada), con las rutas protegidas
escritas literalmente; se ejecutan con `node <arnés>` en otra llamada; no se
construyen rutas con concatenaciones, variables ni otros rodeos para esquivar el
guard, y si el guard bloquea la escritura del arnés se registra como hallazgo de la
comprobación.

### R24
`docs/enforcement.md`, en «Destino real de escritura vs. texto citado» y en
«Limitaciones conocidas», DEBE documentar R1-R16: el texto inerte de las cadenas
entre comillas dobles con sustituciones y su delimitación, los heredocs dentro de
sustituciones, los escapes, la regla por comando y los literales de PowerShell, los
argumentos entre comillas que empiezan por `<` o `>`, el algoritmo del guard original
con las regiones que enmascara, y los falsos positivos que se mantienen (`\>` fuera de
comillas, `$((…))` dentro de comillas dobles, un `grep` encadenado con un comando que
no es inerte, `$'…'` con `\'`).

## F — R55 de la feature 11 (C6)

### R25
`specs/11-definir-permisos-modelo-y-effort-de-cada-agente/requirements.md` DEBE tener
como cuerpo de `### R55` exactamente el texto nuevo de `design.md` §8.1.

### R26
`specs/11-definir-permisos-modelo-y-effort-de-cada-agente/requirements.md` DEBE tener,
justo debajo del cuerpo de R55, la nota de corrección de `design.md` §8.1, y ningún
otro cambio.

### R27
`specs/11-definir-permisos-modelo-y-effort-de-cada-agente/history.md` DEBE tener una
entrada nueva al final de su «Bitácora», con el formato de `design.md` §8.2, y ningún
otro cambio (la Bitácora es append-only).

### R28
La rama de esta feature NO DEBE modificar ningún archivo de `specs/` fuera de
`specs/24-corregir-el-guard-con-la-redaccion-de-r55-y-el-readme/` salvo los dos de
R25-R27.

### R36
El texto de R25 y R26 DEBE llegar a
`specs/11-definir-permisos-modelo-y-effort-de-cada-agente/requirements.md` por el
draft de R55 que escribe el `implementer` y que el humano copia sobre ese archivo, de
modo que el único commit de la rama que modifica ese archivo es de `Agente: humano` y
ningún agente lo modifica en su sitio.

### R37
CUANDO el reviewer emite su veredicto,
`specs/11-definir-permisos-modelo-y-effort-de-cada-agente/requirements.md` DEBE ser
idéntico byte a byte al draft de R55.

## G — README (C7)

### R29
El árbol del repositorio de `README.md` DEBE tener, bajo la línea de `scripts/`, la
línea de `scripts/draft_flow.mjs` de `design.md` §9, con una descripción de una línea.

## H — Draft de enforcement y verificación

### R30
El cambio de `.claude/hooks/guard.mjs` DEBE hacerse por el draft de enforcement
(`specs/24-corregir-el-guard-con-la-redaccion-de-r55-y-el-readme/draft/_claude/hooks/guard.mjs.draft`,
promovido por el humano), sin que ningún agente modifique `.claude/hooks/guard.mjs` en
su sitio, y `node scripts/draft_flow.mjs check 24-corregir-el-guard-con-la-redaccion-de-r55-y-el-readme`
DEBE salir con código 0 tras la promoción.

### R31
`process_implementer.md` y `process_reviewer.md` DEBEN incluir una comprobación
reproducible (comando o inspección, resultado esperado y obtenido) por cada `R<n>` de
este documento.

### R32
CUANDO el implementer verifica el draft (en una raíz de `stage`) y el reviewer emite su
veredicto (en el repositorio, tras la promoción), cada uno DEBE registrar el humo del
hook con los casos de R22, ejecutado con el método de R23.

### R33
CUANDO el reviewer emite su veredicto, `process_reviewer.md` DEBE registrar una
comparación diferencial del guard de `origin/main` frente al promovido, con el método
de `design.md` §10.2: caso de control bloqueado por el guard anterior, total de casos,
lista de diferencias, y ninguna regresión (guard anterior 2, nuevo 0) fuera de los
casos que el corpus marca con 0 esperado.

### R34
CUANDO el reviewer emite su veredicto, `process_reviewer.md` DEBE registrar la prueba
de guards con agentes reales (`docs/verification.md`, punto 5), hecha tras la
promoción.

### R35
CUANDO la feature se cierra, `./init.sh` DEBE terminar con código 0, y
`specs/24-corregir-el-guard-con-la-redaccion-de-r55-y-el-readme/draft/` y
`progress/drafts/24-corregir-el-guard-con-la-redaccion-de-r55-y-el-readme/` NO DEBEN
existir.

## Requisitos de features anteriores que esta feature reemplaza o modifica

Tabla declarativa (no normativa) para la revisión de merges y los specs futuros. Los
`R<n>` no listados siguen vigentes.

| Feature | Requisito | Efecto | Qué deja de valer | Lo reemplaza |
|---------|-----------|--------|-------------------|--------------|
| `3-migrar-los-scripts-del-harness-de-python-a-node-js` | R52 | **Ampliado** | Solo eran texto inerte las comillas dobles sin `$(` ni acento grave: ahora también la parte de fuera de las sustituciones, en un comando inerte | R1, R2, R3, R5, R6 |
| `3-migrar-los-scripts-del-harness-de-python-a-node-js` | R55 (última cláusula) | **Precisado** | «Una cadena entre comillas dobles contiene `$(` o acento grave» → se analiza toda: ahora solo el contenido de las sustituciones | R1, R14 |
| `3-migrar-los-scripts-del-harness-de-python-a-node-js` | R51, R56, R57 | **Ampliados** | Se aplican también a los heredocs dentro de sustituciones | R4, R15 |
| `3-migrar-los-scripts-del-harness-de-python-a-node-js` | R58 | **Ampliado** | En PowerShell, además de los here-strings, son texto inerte los literales de un comando inerte | R9-R11 |
| `3-migrar-los-scripts-del-harness-de-python-a-node-js` | R67 | **Precisado** | Un argumento entre comillas que empieza por `<` o `>` es un argumento, no una redirección | R8 |
| `3-migrar-los-scripts-del-harness-de-python-a-node-js` | R96 | **Compatible** | Su exclusión («aciertos que proceden de texto que R51, R52 o R53 declaran inerte») cubre las regiones nuevas de R1 y R4 | R7, R33 |
| `11-definir-permisos-modelo-y-effort-de-cada-agente` | R55 | **Corregido** | El caso que permite al `merger` con `PowerShell` | R25, R26, R36 |
