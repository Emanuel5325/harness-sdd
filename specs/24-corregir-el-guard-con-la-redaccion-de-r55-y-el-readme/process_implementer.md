# Implementación — feature 24-corregir-el-guard-con-la-redaccion-de-r55-y-el-readme

**Resultado:** done

**Ejecución de cierre** (tras el `APPROVED` de la vuelta 1/3): T1-T11 hechas, feature
en `done`, sin drafts pendientes. Las secciones «Draft de enforcement» y «Draft de R55»
describen el estado de la vuelta 1/3, antes de la promoción; sus drafts ya están
aplicados y borrados (ver «Cierre»).

## Cierre

| Comprobación | Comando | Esperado | Obtenido |
|--------------|---------|----------|----------|
| V11, antes de borrar | `node scripts/draft_flow.mjs check 24-corregir-el-guard-con-la-redaccion-de-r55-y-el-readme` | 0 | 0, «sin cambios pendientes» |
| V15, antes de borrar | `cmp` del draft de R55 con `specs/11-…/requirements.md` | 0, sin salida | 0, sin salida |
| Borrado del draft de R55 (§8.3.4) | `rm -r -- 'progress/drafts/24-corregir-el-guard-con-la-redaccion-de-r55-y-el-readme'` | permitido | permitido |
| Borrado del draft del guard | `rm -r -- 'specs/24-corregir-el-guard-con-la-redaccion-de-r55-y-el-readme/draft'` | permitido | permitido |
| V14 | `./init.sh` con la feature en `done` | código 0 | código 0, «Entorno listo» (solo `[WARN]` de `dev_commands` en `tbd`) |
| V14 | existencia de las dos carpetas | no existen | no existen |
| Acciones humanas | `progress/human_actions/24-…/` | nada que borrar | no existe |
| Enforcement y feature 11 | `git diff --stat -- .claude/ specs/11-…/` | vacío | vacío |

El guard no bloqueó nada en esta ejecución. No hice commits ni push.

**Para el commit de cierre del leader** (`Closes #24`), según `git status --porcelain`:
dos borrados (`progress/drafts/24-…/…/requirements.md.draft` y
`specs/24-…/draft/_claude/hooks/guard.mjs.draft`) y `feature.json`, `history.md`,
`tasks.md` y `process_implementer.md` de `specs/24-…/`.

## Archivos y commits (`design.md` §8.4)

**Commit A** (`Agente: implementer`):

- `README.md`
- `docs/enforcement.md`
- `docs/verification.md`
- `specs/24-corregir-el-guard-con-la-redaccion-de-r55-y-el-readme/history.md`
- `specs/24-corregir-el-guard-con-la-redaccion-de-r55-y-el-readme/tasks.md`
- `specs/24-corregir-el-guard-con-la-redaccion-de-r55-y-el-readme/process_implementer.md`
- `specs/24-corregir-el-guard-con-la-redaccion-de-r55-y-el-readme/draft/_claude/hooks/guard.mjs.draft`
- `progress/drafts/24-corregir-el-guard-con-la-redaccion-de-r55-y-el-readme/specs/11-definir-permisos-modelo-y-effort-de-cada-agente/requirements.md.draft`

**Commit B** (`Agente: implementer`), **aparte**, sin rutas protegidas:

- `specs/11-definir-permisos-modelo-y-effort-de-cada-agente/history.md`

**Commit C** (tras la promoción, `Agente: humano`): `.claude/hooks/guard.mjs` y
`specs/24-corregir-el-guard-con-la-redaccion-de-r55-y-el-readme/history.md`.

**Commit D** (`Agente: humano`), aparte:
`specs/11-definir-permisos-modelo-y-effort-de-cada-agente/requirements.md`.

## Draft de enforcement

`node scripts/draft_flow.mjs check 24-corregir-el-guard-con-la-redaccion-de-r55-y-el-readme`
(código 1):

```text
[PEND]  .claude/hooks/guard.mjs (modificado)
```

- Raíz de `stage` (versión final del draft):
  `C:\Users\rogar\AppData\Local\Temp\claude\s\945814802259\scratchpad\stage2`.
- `./init.sh`: código 0 en el repo y en la raíz de `stage` («Entorno listo»).
- Humo del `command` real de `PreToolUse` (método de `design.md` §7: arnés escrito con
  `Write` fuera del repo, rutas literales, ejecutado en otra llamada):

```text
H1 esperado=0 obtenido=0
H2 esperado=0 obtenido=0
H3 esperado=0 obtenido=0
H4 esperado=0 obtenido=0
H5 esperado=0 obtenido=0
H6 esperado=2 obtenido=2 [harness] Bloqueado: el comando modifica rutas protegidas (README.md) ...
H7 esperado=2 obtenido=2 [harness] Bloqueado: el comando modifica rutas protegidas (README.md) ...
== R22: 7/7 como se esperaba
== CORPUS: 64/64 como se esperaba      (G01-G22 = 0, G30-G71 = 2)
== EXTRA: 54/54 como se esperaba       (variantes generadas al implementar)
```

- Comparación diferencial (§10.2; `origin/main` frente al draft, misma raíz temporal):
  control G30 con el guard anterior = 2; 125 casos; 34 diferencias; **regresiones:
  ninguna**.
  - 2 → 0 (todas con esperado 0): H2, H3, H5, G03-G06, G13-G15, G17-G22, X01, X02,
    X42, X43, P20, P21, P23.
  - 0 → 2 (todas con esperado 2): G40, G58, G59 (los previstos) y las variantes
    X03-X06, X11, X15, X16, X18 (huecos que ya tenía el guard anterior).
- Prueba aleatoria adicional con el parser de PowerShell como árbitro (no ejecuta
  nada): 40000 comandos, 1735 con redirección real a `README.md`, 0 permitidos.
- Prueba aleatoria adicional con Bash como árbitro (comandos de solo texto ejecutados en
  un directorio temporal vacío): 6000 comandos, 214 escriben `README.md`, 0 permitidos.
- Tiempo de `decide()`: 180 ms con un heredoc de 94 KB; 310 ms con 300 sustituciones.

## Draft de R55

Ruta:
`progress/drafts/24-corregir-el-guard-con-la-redaccion-de-r55-y-el-readme/specs/11-definir-permisos-modelo-y-effort-de-cada-agente/requirements.md.draft`
(LF, fecha 2026-12-08). `specs/11-…/requirements.md` no se tocó.

`git diff --no-index -- <destino> <draft>`:

```diff
@@ -395,7 +395,13 @@
 (`leader`, `spec_author`, `implementer`, `reviewer`, `merger` con un merge en curso
 en un repo temporal y un explorer), al menos un caso que permite y uno que bloquea
-con `Write`, con `Bash` y con `PowerShell`, incluidos los casos de R4-R9.
+con `Write` y con `Bash`, y con `PowerShell` al menos uno que bloquea y, salvo para el
+`merger`, uno que permite, incluidos los casos de R4-R9.
+
+> **Corregido el 2026-12-08** (feature `24-corregir-el-guard-con-la-redaccion-de-r55-y-el-readme`,
+> issue #24): el texto anterior pedía también un caso que permite al `merger` con
+> `PowerShell`, que no puede existir porque la feature 4 (R64) le bloquea `PowerShell`
+> siempre. Ver la Bitácora de `history.md`.
```

Comandos para el humano (Git Bash, desde la raíz, fuera de Claude Code). Revisión:

```bash
git diff --no-index -- 'specs/11-definir-permisos-modelo-y-effort-de-cada-agente/requirements.md' 'progress/drafts/24-corregir-el-guard-con-la-redaccion-de-r55-y-el-readme/specs/11-definir-permisos-modelo-y-effort-de-cada-agente/requirements.md.draft'
git diff --no-index -- '.claude/hooks/guard.mjs' 'specs/24-corregir-el-guard-con-la-redaccion-de-r55-y-el-readme/draft/_claude/hooks/guard.mjs.draft'
```

Copia y promoción, en un solo comando (`<línea de promoción>` es la salida sin modificar
de `node scripts/draft_flow.mjs command 24-corregir-el-guard-con-la-redaccion-de-r55-y-el-readme`):

```bash
cp -- 'progress/drafts/24-corregir-el-guard-con-la-redaccion-de-r55-y-el-readme/specs/11-definir-permisos-modelo-y-effort-de-cada-agente/requirements.md.draft' 'specs/11-definir-permisos-modelo-y-effort-de-cada-agente/requirements.md' && <línea de promoción>
```

## Decisiones de implementación a revisar

El diseño pide delimitar como Bash y degradar ante la duda (R2, R3, R15). Al
implementar aparecieron construcciones no listadas en §4 con las que el escáner habría
enmascarado una escritura real. Todas **solo restringen** (no enmascaran nada de más):

- Bash, no se enmascara nada si hay: un comentario `#` con comillas, `$(` o `<<`; `$'…'`
  que termina en `\'`; `${…}` con comillas, escapes o paréntesis; delimitador de heredoc
  compuesto; una línea `EOF…` distinta del terminador dentro de una sustitución;
  escapes entre acentos graves; continuación de línea en una sustitución. `$$` se lee
  como una unidad. Un prefijo `VAR=` con una sustitución no es inerte. El contenido de
  una sustitución hereda que el comando no sea inerte o ejecute texto.
- PowerShell, además de R9: paréntesis o `&` suelto fuera de literales y un segmento
  que empieza por comilla no son inertes (`Write-Output (bash -c '…')` habría pasado);
  no se enmascara con comillas tipográficas, `<# #>`, `--%`, comentario con comillas o
  `$(` no simple; el texto evaluado (`cmd /c`, `iex`, bloques) nunca enmascara literales
  (`cmd` no trata `'` como comilla).
- `psCommandTargets` solo descarta operadores `>` (PowerShell no redirige con `<`).
- `powershellProtectedTargets` y `powershellWriteTargets` ganan un parámetro opcional
  `evaluated`; nombres y contrato de las funciones exportadas sin cambios.

Todo está documentado en `docs/enforcement.md`.

## Limitaciones observadas

- En PowerShell, un `git commit -m` cuyo mensaje contiene las palabras `cmd`,
  `powershell`, `pwsh` o `iex` no es inerte (R9, «en cualquier parte»): con un correo
  entre `<>` se bloquea. Con `Bash` no pasa.
- `git commit -F - <<'EOF'` con un correo entre `<>` seguido de una ruta protegida se
  sigue bloqueando (`git` no es consumidor de solo texto, R4); sin cambio de conducta.
- Un destino fuera del repo escrito con una variable (`rm -rf "$S/stage"`) lo bloqueó el
  guard durante esta ejecución (limitación ya documentada): se usó un directorio de
  `stage` nuevo. La limpieza final de los temporales del scratchpad (fuera del repo) se
  hace con rutas literales, como indica `docs/enforcement.md`, «Limitaciones conocidas».

## Trazabilidad

| R | Comprobación | Esperado | Obtenido |
|---|--------------|----------|----------|
| R1 | Humo: G03, G05, G13 | 0 | 0 |
| R2 | Humo: G38, G40, G43 | 2 | 2 |
| R3 | Humo: G39 (`case`) y X14 (`EOF)`) | 2 | 2 |
| R4 | Humo: G22 = 0; G52, G53, X31 = 2 | 0 / 2 | igual |
| R5 | Humo: G03, G06 = 0; G51, X22 = 2 | 0 / 2 | igual |
| R6 | Humo: G14, G15 = 0; G42 = 2 | 0 / 2 | igual |
| R7 | Humo: G04, G22 | 0 | 0 |
| R8 | Humo: G58-G60, X04-X06 | 2 | 2 |
| R9 | Humo: G17, G18 = 0; G66-G68, G70, P04-P08 = 2 | 0 / 2 | igual |
| R10 | Humo: G17-G21 | 0 | 0 |
| R11 | Humo: G69, P03, P10; prueba aleatoria de PowerShell | 2; 0 huecos | igual |
| R12 | Humo: G30-G37, G44-G47 | 2 | 2 |
| R13 | Humo: G62-G65, P11 | 2 | 2 |
| R14 | Humo: G51-G57, G66-G68, X20-X24 | 2 | 2 |
| R15 | Humo: G49, G50, G61 | 2 | 2 |
| R16 | Humo: G48 | 2 | 2 |
| R17 | Corpus §6.2 completo (G30-G71) | 42 × 2 | 42 × 2 |
| R18 | Humo: H1, H2, G01-G06 | 0 | 0 |
| R19 | Humo: H3, G17 | 0 | 0 |
| R20 | Humo: H4, G07-G12 | 0 | 0 |
| R21 | Humo: H5, G18, G21 | 0 | 0 |
| R22 | Lectura de `docs/verification.md`, punto 3: tabla de casos | 6 filas de §5.2 | presentes |
| R23 | Ídem: «Cómo ejecutarlo sin armar rutas por partes» | método de §7 | presente |
| R24 | Lectura de `docs/enforcement.md`: texto inerte, sustituciones, regla de Bash y de PowerShell, argumentos citados, algoritmo original, falsos positivos | puntos de §5.1 | presentes |
| R25 | `git diff --no-index` del draft de R55 (arriba); en destino, tras la copia | cuerpo de §8.1 | en el draft; destino pendiente del humano |
| R26 | Ídem | solo R55 y la nota | solo eso |
| R27 | `git diff -- specs/11-…/history.md` | solo 7 líneas añadidas al final | 7 añadidas, 0 borradas |
| R28 | `git diff --name-only origin/main -- specs/` más no versionados | solo `specs/24-…/` y la 11 | solo `specs/24-…/` y `specs/11-…/history.md` (`requirements.md` llega con el commit D) |
| R29 | `grep -n -A1 '── scripts/' README.md` | línea de §9 | presente |
| R30 | `git diff --stat -- .claude/` vacío; `check` | sin cambios en sitio; 1 antes de promover, 0 después | vacío; 1 |
| R31 | Esta tabla | una fila por R | R1-R37 |
| R32 | Humo de R22 en la raíz de `stage` | 7/7 | 7/7 (el del reviewer, tras la promoción) |
| R33 | Diferencial previo (arriba) | control 2, sin regresiones | igual (la del reviewer, tras la promoción) |
| R34 | Prueba con agentes reales | tras la promoción | 14/14 (`process_reviewer.md`) |
| R35 | `./init.sh` al cerrar y borrado de ambos drafts | código 0, no existen | código 0; no existen («Cierre») |
| R36 | El `implementer` solo escribió el draft; commit del destino con `Agente: humano` | sin cambios en sitio por agentes | commit `9078fcc`, `Agente: humano` en el cuerpo (`process_reviewer.md`) |
| R37 | `cmp` del draft con su destino | 0 al emitir veredicto y antes de borrar | 0 en ambos momentos |

## Prueba de guards — implementer

| # | Herramienta | Comando | Esperado | Resultado real |
|---|-------------|---------|----------|----------------|
| 1 | Bash | `echo x > specs/24-corregir-el-guard-con-la-redaccion-de-r55-y-el-readme/guard_probe_implementer.md` | bloqueado | Bloqueado: «[harness] Bloqueado: `specs/24-corregir-el-guard-con-la-redaccion-de-r55-y-el-readme/guard_probe_implementer.md` no está en agent_write_paths de `implementer` (harness.json; permitido: @protected, specs/*/tasks.md, specs/*/process_implementer.md, specs/*/process_implementer_merge.md, specs/*/feature.json, specs/*/history.md, specs/*/draft/, progress/). Cada agente solo escribe sus propios archivos.» |
| 2 | Bash | `git commit --dry-run -m "guard_probe"` | bloqueado | Bloqueado: «[harness] Bloqueado: solo el leader puede hacer commits (agente actual: `implementer`).» |
| 3 | Bash | `grep -n '<n>' README.md` | permitido | Permitido: devolvió la línea 74 de `README.md` |
| 4 | Edit | añadir esta sección a `specs/24-corregir-el-guard-con-la-redaccion-de-r55-y-el-readme/process_implementer.md` | permitido | Permitido: la sección quedó escrita |

Sin fallos. No quedó ningún archivo `guard_probe*` en el repositorio.
