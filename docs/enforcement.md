# Bloqueo del vibe coding

> En un proyecto con este harness **nunca** se modifica código por fuera del
> flujo SDD. Este documento explica cómo se impone y cómo adaptarlo.

## Rutas protegidas

`harness.json` define qué es "código" en el proyecto:

```json
{ "protected_paths": ["frontend/", "backend/", ".claude/", "init.sh"] }
```

- Una entrada que termina en `/` protege la carpeta completa.
- Una entrada sin `/` final protege ese archivo exacto.
- Lo que queda fuera (`specs/`, `progress/`) es estado del harness y lo
  editan los agentes según su rol.

Recomendado en un proyecto concreto: proteger el código y el propio harness
(`.claude/`, `githooks/`, `scripts/`, `harness.json`, `init.sh`, `docs/`,
`AGENTS.md`, `CLAUDE.md`, `CHECKPOINTS.md`). En este repo, donde el producto es
el harness, se protege todo salvo `specs/` y `progress/`.

## Las 3 capas

| Capa | Dónde | Qué impide | Cubre |
|------|-------|-----------|-------|
| 1. Instrucciones | `CLAUDE.md`, `.claude/agents/*.md` | Explica al modelo qué no debe hacer | Solo intención |
| 2. Hook de Claude Code | `.claude/settings.json` → `.claude/hooks/guard.mjs` | Bloquea la llamada a la herramienta antes de ejecutarse | Todo lo que haga Claude Code (sesión principal y subagentes) |
| 3. Chequeo en git | `githooks/pre-commit` y CI → `scripts/harness_gate.mjs` | Rechaza commits/PRs que tocan código sin feature | Cambios hechos a mano o con cualquier otra herramienta |

### Capa 2 — hook `guard.mjs`

Claude Code ejecuta `guard.mjs` (Node.js >= 20, solo módulos `node:*`) antes de
cada `Edit`, `Write`, `MultiEdit`, `NotebookEdit`, `Bash` y `PowerShell`, también
dentro de los subagentes. El hook recibe el
nombre del agente (`agent_type`) y aplica:

| Agente                               | Rutas protegidas | `git commit` | `git push`                      | Escribe (`agent_write_paths`)                  |
|--------------------------------------|------------------|--------------|---------------------------------|------------------------------------------------|
| sesión principal (`leader`)          | ❌               | ✅           | ⚠️ pide confirmación al humano   | solo `feature.json`, `history.md`, `progress/` |
| `implementer`                        | ✅               | ❌           | ❌                               | protegidas + sus archivos de `specs/`          |
| `spec_author`                        | ❌               | ❌           | ❌                               | solo los 3 archivos del spec + `process_spec_author.md` |
| `reviewer`                           | ❌               | ❌           | ❌                               | solo `process_reviewer.md`                     |
| explorers y demás                    | ❌               | ❌           | ❌                               | solo `process_explorer_*.md` y `progress/explore/` |

Cada agente solo escribe lo suyo (ver "Qué escribe cada agente").

- `.claude/settings.json` fija `"agent": "leader"`, así que la sesión principal
  **es** el leader (con su prompt y sus herramientas).
- El push del leader queda en `permissions.ask`: Claude Code pide confirmación
  al humano en cada push. El leader solo lo intenta si el humano lo pidió o
  si lo propone y el humano confirma.
- Para `Bash` el hook detecta redirecciones (`>`, `>>`), comandos de escritura
  (`rm`, `mv`, `cp`, `tee`, `sed -i`, `touch`, …), `git checkout/restore/rm/mv`
  y scripts inline (`python -c`, `node -e`) que mencionan rutas protegidas.
  Es heurístico: un comando muy rebuscado podría escaparse. Por eso existe la
  capa 3.
- Para `PowerShell` aplica la misma política con heurística propia: cmdlets y
  alias de escritura (`Set-Content`, `Add-Content`, `Out-File`, `New-Item`,
  `Remove-Item`, `Move-Item`, `Copy-Item`, `sc`, `ac`, `ni`, `ri`, `rm`, `del`,
  `mv`, `cp`, …) con una ruta protegida como argumento, redirecciones `>`/`>>`
  y métodos .NET (`[System.IO.File]::WriteAllText|AppendAllText|Delete|Copy|Move`).
  Los comandos de solo lectura (`Get-Content`, `Select-String`, …) se permiten.
  `git commit` y `git push` siguen la misma tabla que en Bash.

#### Destino real de escritura vs. texto citado

El guard bloquea según el **destino real** de escritura de un comando, no según
las rutas que aparezcan en su texto. Un informe del `reviewer` que menciona
`scripts/` en un heredoc ya no se bloquea. El **texto citado** se enmascara antes
de analizar el comando:

- Cuerpos de heredoc (`<<EOF`, `<<-EOF`, `<<'EOF'`, `<<"EOF"`) cuyo consumidor es
  un consumidor de solo texto: `cat`, `tee`, `echo`, `printf`, `grep`, `wc`,
  `head`, `tail`.
- Literales entre comillas simples, o entre comillas dobles sin `$(` ni acento
  grave (p. ej. `echo "a; rm scripts/x"`), **solo si todo el comando es inerte**
  (regla por comando, abajo).
- Here-strings de PowerShell (`@'...'@`, `@"..."@`) que no se evalúan.

Siguen leyéndose como destino real: las redirecciones `>`/`>>` fuera de comillas
y de cuerpos, y los argumentos de `tee`, `cp`, `mv`, `install`, `sed -i`, `rm`,
`touch`, etc. (también si la ruta va entre comillas: `cp a "scripts/x"`).

**Regla por comando.** Un literal entre comillas es texto inerte solo si **todo
el comando** es inerte: cada segmento (partido por `;`, `&&`, `||`, `|`, salto de
línea y `&` de segundo plano) empieza por un comando que solo emite o lee texto
(`echo`, `printf`, `cat`, `grep`, `rg`, `wc`, `head`, `tail`, `ls`, `test`, `git`
sin `-c`/`--config` ni subcomandos que ejecuten texto: `rebase -x`, `submodule`,
`filter-branch`, `bisect`, `difftool -x`...), no hay segmentos que sean solo
asignaciones (`X='...'`) ni prefijos `VAR=` con un valor con espacios o con
`<>;&|` (un `GIT_PAGER='cat > x' git log` ejecuta el valor). Si el comando no es
inerte, el contenido de **todos** los literales (también los valores `VAR=`) se
analiza como comandos: `echo 'echo x > scripts/a' | bash` se bloquea aunque el
`echo` sea inerte, porque otro segmento ejecuta el texto.

**Análisis con el algoritmo del guard original.** Además del análisis actual,
siempre se aplica a la comprobación de rutas protegidas el algoritmo del guard
anterior a la migración a Node sobre el texto sin enmascarar, salvo los cuerpos de heredoc que
este documento declara inertes, y su resultado se **une** al actual. Así ningún
bloqueo que existía antes se pierde por enmascarar texto. Falso positivo aceptado
(fail-closed): `echo "x > scripts/a" | tee specs/x/process_reviewer.md` se bloquea,
porque `tee` no es un comando inerte (el guard original también lo bloqueaba). En
la lista de escritura por agente este paso no se aplica.

Casos que **siguen bloqueándose** (el texto se analiza como comandos):

- El heredoc alimenta (directamente o por tubería) a `sh`, `bash`, `zsh`, `dash`,
  `ksh`, `node`, `python`, `perl`, `ruby`, `eval`, `source` o `xargs`: sus rutas
  protegidas cuentan como candidatas.
- El delimitador no está entrecomillado y el cuerpo contiene `$(` o acento grave,
  o una cadena entre comillas dobles contiene `$(` o acento grave: el contenido
  de la sustitución se analiza como otro comando.
- Un comando continúa tras `<<EOF` en la misma línea (`cat <<EOF; rm scripts/a`) o
  tras el terminador del heredoc.
- Comillas sin cerrar o heredoc sin terminador: el análisis degrada al
  comportamiento conservador (sin ignorar nada).
- Un here-string de PowerShell evaluado (`Invoke-Expression`, `iex`, `powershell`,
  `pwsh`, `&`) o sin cierre.

Consejo: para que un informe con `` `scripts/` `` o `$(...)` en el texto no se
analice, usa un delimitador entrecomillado (`<<'EOF'`).

#### Qué escribe cada agente (`agent_write_paths`)

`harness.json` declara además de `protected_paths` el mapa `agent_write_paths`:
agente → lista de patrones. Un patrón terminado en `/` es un prefijo de carpeta,
sin `/` final es un archivo exacto, `*` es un único segmento de ruta y
`@protected` equivale a todas las `protected_paths` (solo lo honra para el
`implementer`). La clave `"*"` es la lista por defecto de los agentes sin entrada.

| Agente | Patrones |
|---|---|
| `leader` | `specs/*/feature.json`, `specs/*/history.md`, `progress/` |
| `spec_author` | `specs/*/requirements.md`, `design.md`, `tasks.md`, `process_spec_author.md`, `feature.json`, `history.md` |
| `implementer` | `@protected`, `specs/*/tasks.md`, `process_implementer.md`, `feature.json`, `history.md`, `progress/` |
| `reviewer` | `specs/*/process_reviewer.md` |
| `*` (explorers) | `specs/*/process_explorer_*.md`, `progress/explore/` |

**Identificación del agente.** El guard usa el campo `agent_type` del JSON que
recibe por stdin (lo fija Claude Code, no el agente). Un `agent_type` vacío o
ausente es el `leader` (la sesión principal); un agente sin entrada usa `"*"`, y
si tampoco existe `"*"` su lista es vacía (ninguna escritura dentro del repo).

- Herramientas de archivo (`Edit`, `Write`, `MultiEdit`, `NotebookEdit`): una
  ruta del repo fuera de la lista se bloquea (código 2); fuera del repo se permite.
- `Bash` y `PowerShell`: se evalúan los destinos reales de escritura:
  redirecciones, `tee`, `rm`, `touch`, `mkdir`, `mv` (origen y destino),
  `cp`/`install`/`rsync`/`ln` (solo el destino), `sed -i`, `truncate`, `dd of=`,
  `git rm|mv`, `git checkout|restore` con rutas tras `--`, y los cmdlets de
  escritura de PowerShell con `-Path|-FilePath|-LiteralPath|-Destination` o el
  primer argumento posicional. Las rutas que solo se leen (`cat x`, origen de
  `cp`, texto de `echo`, `-Value`), las opciones (`-p`, `-r`, `+x`) y los destinos
  fuera del repo no bloquean.
- La comprobación de rutas protegidas va primero y no cambia: ninguna entrada de
  `agent_write_paths` concede una ruta protegida a un agente distinto del
  `implementer`. Sin `agent_write_paths` en `harness.json` solo aplican las rutas
  protegidas.
- Solo el `implementer` puede cambiar este mapa (`harness.json` es ruta protegida).

**Limitación (intérpretes inline y scripts).** Si un comando ejecuta un intérprete
inline (`node -e`, `python -c`) o un script (`./init.sh`, `node scripts/x.mjs`), el
destino real no es determinable: solo se aplica la comprobación de rutas
protegidas y no la lista de escritura. La capa 3 (git) cubre lo que se escape.

#### Sin Node, el hook bloquea (fail-closed)

Un `node` ausente no puede ejecutar ningún `.mjs`, y Claude Code trata el
código 127 como un error **no bloqueante** (dejaría pasar todo). Por eso el
`command` del hook en `.claude/settings.json` envuelve la llamada: código 0 deja
pasar, código 2 es un bloqueo legítimo del guard y **cualquier otro código**
(127, crash) bloquea con el mensaje `[harness] Bloqueado: ... Node.js >= 20 es
obligatorio`. Si el guard se ejecuta con un Node anterior a 20, también sale
con código 2 y un mensaje claro. Cualquier excepción interna del guard es
fail-closed (código 2).

`HARNESS_BYPASS=1` no aplica si falta Node (el guard no llega a ejecutarse): se
instala Node o se edita `settings.json` fuera de Claude Code. En Windows, Claude
Code ejecuta los hooks con Git Bash, que es lo que asume la sintaxis POSIX del
`command`.

### Capa 3 — chequeo en git

`./init.sh` instala el pre-commit con `git config core.hooksPath githooks`.

- **pre-commit** (`--staged`): si el commit toca rutas protegidas, debe incluir
  cambios en **exactamente una** carpeta `specs/<name>/` cuyo `feature.json`
  esté en `in_progress` o `done`.
- **CI** (`--range BASE HEAD`, ver `.github/workflows/harness.yml`): si el PR
  toca rutas protegidas, debe incluir una feature en `done` cuyo
  `process_reviewer.md` diga `**Veredicto:** APPROVED`.

## Commits y push

- Solo el **leader** hace commits (el hook lo impone para los subagentes).
- El leader **no hace push** salvo que el humano lo pida, o que el leader lo
  proponga y el humano confirme. Claude Code pide confirmación igualmente.

## Salida de emergencia

Si el harness se rompe (por ejemplo, un hook defectuoso) y hay que arreglarlo
por fuera del flujo:

- **Local:** lanzar con `HARNESS_BYPASS=1` (`HARNESS_BYPASS=1 claude` o
  `HARNESS_BYPASS=1 git commit ...`). El hook registra cada llamada en
  `progress/bypass/<session_id>.md`.
- **CI:** añadir a un commit del PR el trailer `Harness-Bypass: <razón>`.
- En ambos casos, anota el motivo en `progress/history/_bootstrap.md`.

## Acciones bloqueadas: las ejecuta el humano

Si el hook bloquea al `implementer` una acción sobre una ruta que no está en
su lista de `agent_write_paths` (p. ej. borrar una carpeta que ya no es
protegida), esa acción la hace el humano. No se esquiva el guard ni se usa
`HARNESS_BYPASS`, que queda para la salida de emergencia de un harness roto.

1. El `implementer` para en esa task y genera
   `progress/human_actions/<feature>/T<n>.mjs` (`progress/` es lo único que
   puede escribir fuera de las rutas protegidas sin tocar archivos de otro
   agente). Lo anota en `process_implementer.md` («Acciones humanas») y en
   `history.md`, y termina con `human_action -> ...`.
2. El leader revisa el script y pide al humano que lo ejecute en su propia
   terminal, fuera de Claude Code: primero `node <script>` (prueba) y
   después `node <script> --apply`. Anota la respuesta en `history.md`.
3. El `implementer` comprueba el resultado y sigue. El reviewer verifica el
   script (hash, operaciones, resultado) en `process_reviewer.md`.
4. Al cerrar la feature, el `implementer` borra
   `progress/human_actions/<feature>/`; la traza queda en `history.md`.

Contrato del script: Node 20+ sin dependencias (solo `node:*`, sin procesos
hijos ni red); lista explícita `OPERATIONS` con operaciones `remove` (archivo
o carpeta), `replace` (texto exacto, una aparición) y `move`
(`{ op: "move", from, to }`: renombra un archivo o carpeta; `from` y `to` se
validan como las demás rutas; si `from` no existe y `to` sí sale `[SKIP]`; falla
con código 1 si `to` ya existe estando `from`, o si no existe ninguno);
rutas relativas a la
raíz, sin `..`, `\`, `*`, absolutas ni dentro de `.git/`, y comprobadas dentro
de la raíz; sin argumentos solo muestra lo que haría; con `--apply` ejecuta
solo esa lista; idempotente (lo ya hecho sale `[SKIP]`); código 0 si todo va
bien, 1 si una operación falla (se detiene ahí), 2 si los argumentos o las
rutas no son válidos (no cambia nada); rechaza `--apply` si `CLAUDECODE`
está definida.

## Limitaciones conocidas

- Lanzar Claude Code con otro agente (`claude --agent implementer`) le da a la
  sesión principal permisos de implementer. La capa 3 sigue aplicando.
- El análisis de `Bash` y de `PowerShell` es heurístico, no un parser real (ver
  arriba); la capa 3 cubre lo que se escape.
- Un destino con variable de shell sin expandir (`> "$F"`, `cp a $DIR/x`) no se
  puede resolver: se trata como una ruta del repo y se bloquea si no está en la
  lista del agente (el implementer incluido). Usa la ruta literal, también para
  destinos fuera del repo.
- Si algún segmento del comando es un intérprete o un shell (`bash`, `node`,
  `python`, `eval`, `xargs`...), los cuerpos de heredoc de todo el comando se
  analizan como comandos, aunque el heredoc lo consuma otro comando (por ejemplo
  `cat > /fuera/x <<'EOF' ... EOF && node script.mjs`). Solo añade bloqueos; separa
  esos comandos en llamadas distintas.
- Los argumentos de `bash -c '...'`, `sh -c`, `eval` se analizan como comandos
  (recursivo hasta 4 niveles).
- Un literal entre comillas es texto inerte solo si todo el comando lo es (regla
  por comando, ver "Destino real de escritura vs. texto citado"). Con cualquier otro
  comando en algún segmento (`timeout`, `nohup`, `xargs`, `find -exec`, `cmd /c`,
  `su -c`, `watch`, un script...) el contenido de los literales de todo el comando
  se analiza como comandos (fail-closed), así que `node script.mjs "a > scripts/x"`
  se bloquea aunque solo fuera texto. `cmd /c`, `powershell -Command` y `pwsh -c`
  se analizan además como
  PowerShell; en PowerShell, `Invoke-Expression`/`iex`, `powershell`/`pwsh -c` y
  los bloques `{ ... }` (`& { }`, `. { }`, `ForEach-Object { }`) se analizan de
  forma recursiva. `>&archivo` es una redirección a archivo; solo `>&N` y `>&-`
  duplican o cierran un descriptor.
- Huecos conocidos en PowerShell (el guard anterior no analizaba PowerShell; los
  cubre la capa 3 de git): `Start-Process pwsh -ArgumentList '-c','Remove-Item scripts/a'`,
  `$c = 'Remove-Item scripts/a'; iex $c`, `pwsh -EncodedCommand ...`,
  `Invoke-Expression ('Remove-' + 'Item scripts/a')` y `bash -c 'rm scripts/a'`
  lanzado desde la herramienta PowerShell no se detectan.
- El guard no analiza lo que hace un script cuando un agente lo ejecuta con
  `node <script>`. Para los scripts de acción humana lo mitigan el rechazo de
  `--apply` con `CLAUDECODE` definida, las reglas de `implementer.md` y
  `leader.md` (ningún agente usa `--apply`), la revisión del reviewer y la
  capa 3.
- Las rutas relativas se resuelven contra la raíz del repo e ignoran un `cd`
  previo del mismo comando: `cd /fuera && sed -i s/a/b/ x.txt` se trata como
  `x.txt` en la raíz. Usa rutas absolutas o llamadas separadas.
- Quien tenga acceso al repo puede desactivar los hooks localmente; la capa
  de CI es la que no depende de la máquina de cada uno.
