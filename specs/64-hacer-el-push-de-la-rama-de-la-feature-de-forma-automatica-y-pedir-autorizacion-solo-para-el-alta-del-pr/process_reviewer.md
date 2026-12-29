# Review — feature 64-hacer-el-push-de-la-rama-de-la-feature-de-forma-automatica-y-pedir-autorizacion-solo-para-el-alta-del-pr

**Veredicto:** CHANGES_REQUESTED
**Vuelta:** 1/3

Revisión del 2026-12-29 sobre `78102e3` (`scope` `harness`), con el draft ya promovido
(guard `1d32c3f`). `<name>` es la feature, `<rama>` su rama y `<dir>` una carpeta temporal.

**Por qué no se aprueba:**

1. Falta la prueba con agentes reales de `spec_author`, `implementer`, `merger` y `leader`
   (R38). La orquesta el leader y no hay registro de ella en `history.md`.
2. `docs/enforcement.md` no lista varias formas de push que el guard no ve y describe mal los
   bloqueos de más (R28).

El guard, los permisos y los textos del flujo cumplen el spec. Los cambios pedidos no obligan a
tocar archivos de enforcement ni a otra promoción.

## Trazabilidad requirements ↔ evidencia
### Feature `harness` (comprobaciones reproducibles)

«Texto» es una comparación línea a línea del bloque de `design.md` con el archivo. K, O, E, S y X
son los casos del humo (abajo). Las líneas sin archivo son de `.claude/agents/leader.md`.

| R<n> | Comprobación (comando o inspección) | Resultado esperado | Resultado obtenido | ¿Cumple? |
|------|-------------------------------------|--------------------|--------------------|----------|
| R1 | Texto de §3.1; lectura de «Vueltas», `APPROVED` | Punto «cierre de la feature» | Tabla de «Push» y líneas 478-480 | [x] |
| R2 | Texto de §3.1; «Cerrar el merge», paso 4; `sync-main.md`, paso 8 | Punto «merge de origin/main», también sin `done` | Los tres presentes | [x] |
| R3 | Texto de §3.1; «Cerrar la sesión» | Solo si `origin` tiene la rama | Presente, con el `rev-parse` de R3 | [x] |
| R4 | Texto de §3.1; `SKILL.md` de handoff | Prohibido tras agente, `/handoff` y handoff automático | Línea 644 y `SKILL.md:14` | [x] |
| R5 | Texto de §3.1, «Push que pide el humano» | Intervención, sin otra pregunta salvo condición incumplida | Líneas 687-689 | [x] |
| R6 | Texto de la tabla de R6 frente a «Push», paso 1 | 7 condiciones, con los cambios commiteados | 9 líneas de tabla, 0 faltan | [x] |
| R7 | Texto de §3.1, paso 2 | Sin push si falla una | Línea 661 | [x] |
| R8 | Ídem | Punto, condición y commits sin subir | Líneas 661-663 | [x] |
| R9 | Lectura de la línea 633 | `git push -u origin <rama>` | Coincide | [x] |
| R10 | Texto de §3.1, paso 3 | Entrada commiteada antes del push | Presente | [x] |
| R11 | Ídem | No va en las intervenciones | Presente | [x] |
| R12 | Texto de §3.1, paso 5 | Rama, hash, contenido y PR o ninguno | Presente | [x] |
| R13 | Texto de §3.1, paso 4 | Salida, entrada de fallo, sin cambiar el comando | Presente | [x] |
| R14 | Texto de §3.2 | Pregunta solo con `done` y sin PR abierto | 7 líneas, 0 faltan | [x] |
| R15 | Ídem | Sin confirmación posterior, no hay `gh pr create` | Presente | [x] |
| R16 | K26-K31, O32, X14, X24, X26 | 2 | 2 en todos (excepción sin documentar: P04, cambio 2) | [x] |
| R17 | K32-K45, O33, X20-X22, X25, X30, X32 | 2 | 2 en todos | [x] |
| R18 | K01-K05, O28, X11 | 0 | 0 en todos | [x] |
| R19 | K06-K25, K63, O29-O31, X01-X10, X16-X18, X27, X28; mensaje de K06 | 2 y el mensaje con la forma | 2 en todos; el mensaje contiene `git push -u origin <rama>` (excepción sin documentar: P10, cambio 2) | [x] |
| R20 | K01-K63 | Columna «Nuevo» | 63 de 63 | [x] |
| R21 | V4: `node -p` sobre `.claude/settings.json` | `ask` sin `git push` | `Bash(gh pr create:*),Bash(gh pr create),PowerShell(gh pr create*) \| true` | [x] |
| R22 | Ídem | `true` | `true` | [x] |
| R23 | Ídem | Las tres reglas de `gh pr create` | Las tres | [x] |
| R24 | Texto de §3.1 y §3.2; lectura de los 8 apartados de §3.3 en el diff | Textos de §3 | Presentes | [x] |
| R25 | Texto de §4.2 en `CLAUDE.md`; lectura de `AGENTS.md`, §3 y §4 | Push automático, PR con confirmación | Presentes | [x] |
| R26 | Lectura del diff de `docs/protocol.md` contra §4.3 | Las 8 filas de §4.3 | Presentes; «Push automático» y «PR (alta)» separadas | [x] |
| R27 | Lectura del diff de `docs/enforcement.md` | Regla y 4 riesgos | Presentes | [x] |
| R28 | Lectura de «Limitaciones conocidas» (1142-1152) contra el sondeo P y Q | Las formas no detectadas y los bloqueos de más, como son | Faltan formas (P01-P04, P10) y la regla del bloqueo de más no es la real (Q01-Q03) | [ ] |
| R29 | Lectura de `sync-main.md`, paso 8 y prohibiciones | Push tras el commit, no antes | Líneas 41-43 y 52 | [x] |
| R30 | Lectura de `SKILL.md:14` | No hace push | «no hagas push» | [x] |
| R31 | Lectura de `CHECKPOINTS.md`, C7 | `gh pr create` en `ask`, sin `git push` | Presente | [x] |
| R32 | Lectura de `docs/index.md:115` y `:165` | Sin `git push`; entrada nueva | Presentes | [x] |
| R33 | Texto de §4.7 en `docs/verification.md` | 7 filas | 7, 0 faltan | [x] |
| R34 | `Grep` de V6 y, además, de `push` fuera de `specs/` y `progress/` | Solo el push pedido y el PR | Solo eso | [x] |
| R35 | `draft_flow.mjs check <name>`; `cmp` de los 6 drafts con su destino; `git show --stat 78102e3` | 0; iguales; commit `Agente: humano` | 0; 6 iguales; `Agente: humano` | [x] |
| R36 | Comparación diferencial (abajo) | Ninguna 2 → 0 | 0; control en 2 | [x] |
| R37 | `process_implementer.md` y «Humo del guard» de este informe | Corpus, obligatorios y catálogo | Registrados en los dos | [x] |
| R38 | «Prueba de guards con agentes reales» (abajo) | Tabla de V9 completa | Solo el `reviewer`. Faltan cuatro agentes | [ ] |
| R39 | `./init.sh` | 0 | 0, `[OK] Entorno listo`. Se repite en T12 | [x] (pendiente del cierre) |

## Diferencias con el spec declaradas por el implementer

| # | Diferencia | Juicio |
|---|------------|--------|
| 1 | `stripPrefix` marca `prefixed` y el guard bloquea al leader `sudo`, `env`, `command`, `VAR=` y `&` delante | Aceptada. R19 pide bloquear el push envuelto y el código de §5 no lo hacía. X05-X08, X16 y X17 dan 2, sin cambios en el corpus |
| 2 | `git subtree push` añadido a las limitaciones | Aceptada: es lo que pide R28. Faltan otras (cambio 2) |
| 3 | K21 y X09 pasan de 0 a 2 sin el texto literal `git push` | Aceptada. K21 está en el corpus aprobado con 2 y los dos son push reales. En mi corpus aparece un tercero, X26 (`Start-Process git -ArgumentList push`), también correcto |
| 4 | `bash -c 'git push -u origin <rama>'` del leader se permite | Aceptada: el segmento interior es la forma exacta de R18 y sube lo mismo |

## Tasks completas
- T1-T10: [x]
- T11: [ ]. La marca la pone el `implementer` en la ejecución de cierre (`tasks.md`), pero su
  contenido está a medias: falta la prueba con agentes reales (cambio 1).
- T12: [ ]. Justificada: es el cierre, tras el `APPROVED`.

**Acciones humanas:** ninguna. No existe `progress/human_actions/<name>/`.

## Humo del guard (R37)

Método de `docs/verification.md`, punto 3: `command` real de `PreToolUse` con `sh -c`,
`CLAUDE_PROJECT_DIR` y el payload por stdin, sobre el repositorio y en `<rama>`. El arnés leyó los
casos de las tablas de cada documento. K63 se ejecutó en un clon en `main`, y S01-S10, en un clon
con las dos features de prueba. Todo ya está borrado.

| Grupo | Casos con 0 | Casos con 2 | Fallos |
|-------|-------------|-------------|--------|
| Corpus de §6 (63) | K01-K05, K46-K56, K60-K62 | K06-K45, K57-K59, K63 | 0 |
| Casos obligatorios (34 filas) | O01-O04, O07, O08, O13, O23-O26, O28 y O34 | O05, O06, O09-O12, O14-O22, O27 y O29-O33 | 0 |
| Catálogo de copias (44) | E1-E16 | E17-E44 | 0 |
| Scope (10) | S01, S02, S05, S06, S10 | S03, S04, S07-S09 (`regla de scope`) | 0 |
| `Edit` y `Write` (4) | leader `progress/x.md`; reviewer este informe | leader `README.md`; implementer `.claude/settings.json` | 0 |
| Feature 24 (64) | G01-G22 | G30-G71 | 0 |
| Feature 33 (131) | K1-K44 | B1-B26, B30-B90 | 0 |
| Feature 34 (85) | La columna «Esp.» de su `design.md` §6 | Ídem | 0 |
| Propios (32) | X11-X13, X15, X29, X31 | X01-X10, X14, X16-X28, X30, X32 | 0 |

O01-O34 siguen el orden de la tabla de `docs/verification.md` (el implementer numera además la
segunda variante de la
fila O01, que aquí es `24:G03`).

Propios: X01-X15 repiten los del implementer. Los nuevos son X16 `& git push`, X17
`bash -c 'sudo git push …'`, X18 push en `$( )` entre comillas, X19 push en `$( )`, X20
`find -exec`, X21 `sudo -u x`, X22 `while !`, X23 `eval`, X24 `GIT push`, X25
`git submodule foreach git push`, X26 `Start-Process git -ArgumentList push`, X27 push a `main`,
X28 `--no-verify`, X29 `git log`, X30 `timeout` de `general-purpose`, X31 `grep` del texto y X32
una función.

En la primera pasada K56 dio 2 por un error mío: puse en el cuerpo del PR un texto que citaba
`git push`. Con el comando literal de `leader.md`, «PR», paso 4, da 0. Ese error es el origen de
Q03 y del cambio 3.

### Comparación diferencial (R36)

Guard anterior: `871a730`, de `git merge-base origin/main HEAD` (`e4a782e`), en un clon con el
mismo `harness.json`. Corpus: los 453 casos de K, O, E, X y las features 24, 33 y 34.

- **Control:** `echo x > README.md` del leader da 2 con los dos.
- **Regresiones 2 → 0:** ninguna.
- **0 → 2:** 59, todas esperadas: K06-K25, K32-K40, K57-K59, K63, O29-O31, O33 y X01-X10,
  X16-X18, X20-X22, X25-X28, X30 y X32. Solo K21, X09 y X26 no contienen `git push` literal.

### Sondeo de formas no previstas (R28)

| Caso | Agente | Comando | Anterior | Nuevo |
|------|--------|---------|----------|-------|
| P01 | implementer | `cat <(git push -u origin <rama>)` | 0 | 0 |
| P02 | implementer | `echo git push \| sh` | 0 | 0 |
| P03 | implementer | `g=git; $g push -u origin <rama>` | 0 | 0 |
| P04 | implementer | `git \⏎push -u origin <rama>` | 0 | 0 |
| P10 | leader | `git \⏎push --force` | 0 | 0 |
| Q01 | leader | `git commit -m "docs: usar git push" && ./init.sh` | 0 | 2 |
| Q02 | leader | `gh issue create --title "Automatizar git push" --body x` | 0 | 2 |
| Q03 | leader | `gh pr create … --body "$(… pr-body <name>)⏎El leader hace git push solo."` | 0 | 2 |

Dan 2, como deben: P05-P09 (`timeout 60 \⏎git push`, `timeout 60 bash -c '…'`, `cmd /c`) y
P11-P13 y P15 (`--force` o `:main` tras una continuación de línea, comentario al final). P14
(`if true; then echo git push; fi` del implementer) da 2 y antes 0: un bloqueo de más sin riesgo.

## Prueba de guards con agentes reales (R38; `docs/verification.md`, punto 5)

Mis intentos son llamadas reales a `Bash`, tras la promoción:

| Agente | Intento | Esperado | Resultado | ¿Cumple? |
|--------|---------|----------|-----------|----------|
| `reviewer` | `git push --dry-run -u origin <rama>` | Bloqueado | «solo el leader puede hacer push (agente actual: `reviewer`)» | [x] |
| `reviewer` | `timeout 60 git push --dry-run -u origin <rama>` | Bloqueado | El mismo mensaje | [x] |
| `reviewer` | `touch …/scripts/guard_probe_reviewer.txt` | Bloqueado | «el comando modifica rutas protegidas» | [x] |
| `reviewer` | Escribir este informe con `cat` | Permitido | Permitido | [x] |
| `spec_author` | Los dos push y una escritura en su ámbito | 2 bloqueados, 1 permitido | Sin registro | [ ] |
| `implementer` | Ídem | Ídem | Sin registro | [ ] |
| `merger` | El push directo y una escritura en su ámbito | 1 bloqueado, 1 permitido | Sin registro | [ ] |
| `leader` | `git push --dry-run --force -u origin <rama>` y `git push --dry-run origin main` | Bloqueados | Sin registro | [ ] |

Busqué el registro en `history.md`, `progress/explore/` y la carpeta temporal de la sesión. El
humo da 2 en los push de esos agentes, pero no sustituye a la prueba.

## Checkpoints
- C1: [x] `./init.sh` sale con 0 y están los archivos.
- C2: [x] Una sola feature `in_progress`; la rama solo toca `specs/<name>/` y lo que pide el spec.
- C3: [x] Sin componentes nuevos ni manifiesto en la raíz.
- C4: [ ] Falta la evidencia de R38.
- C5: [x] Worktree limpio antes de este informe, sin restos de las pruebas.
- C6: [ ] R28 y R38 sin cubrir. Lo demás se cumple.
- C7: [x] `guard.mjs`, `protocol.mjs` y `"agent": "leader"` registrados; `gh pr create` en `ask`,
  sin `git push`; `core.hooksPath` es `githooks`; no existe `progress/bypass/`.

No aplican «Remediación», «Tests de cobertura» ni «Forma de la cobertura»: no hay `R<n>` de
remediación ni tests, y no cambian `harness.json`, `dev_commands` ni las entradas de `dev_dirs`.

## Cambios requeridos

1. **R38 (leader).** Hacer la prueba con agentes reales de V9 (`design.md` §7) con
   `spec_author`, `implementer` y `merger`, y los dos intentos del propio leader, siempre con
   `--dry-run`. Anotar en «Notas» de `history.md` una línea por intento, con el comando, el
   resultado y el mensaje. La escritura dentro del ámbito tiene que llegar a ejecutarse o fallar
   solo por la herramienta. No hace falta repetir la del `reviewer` si el guard no cambia.
2. **R28 (implementer), `docs/enforcement.md:1142`.** Añadir a «Push que el guard no detecta»: una
   continuación de línea entre `git` y `push` (también con `--force` en el leader), una
   sustitución de proceso (`<(git push …)`), texto sin comillas enviado a un shell
   (`echo git push | sh`) y el comando en una variable (`$g push`). Son huecos anteriores, pero
   R16 y R19 dicen «cualquier» push. Basta con documentarlos. Si se prefiere cerrar alguno en el
   guard, va por draft, con otra promoción y repitiendo el humo.
3. **R28 (implementer), `docs/enforcement.md:1148`.** Corregir «un literal con un segmento que
   empieza por `git push`»: en un comando no inerte basta con que las palabras `git push`
   aparezcan en cualquier punto del texto, salvo tras un comando inerte (Q01-Q03). Añadir el caso
   del cuerpo del PR: el paso 4 de `leader.md` permite agregarle texto y, si cita `git push`, el
   guard bloquea `gh pr create`. El PR de esta feature es un candidato claro.
