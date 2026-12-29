# Implementación — feature 64-hacer-el-push-de-la-rama-de-la-feature-de-forma-automatica-y-pedir-autorizacion-solo-para-el-alta-del-pr

**Resultado:** done

Ejecución de cierre, tras el `APPROVED` de la vuelta 2/3: T11 y T12 marcadas, draft
borrado, feature en `done` y sesión cerrada en `history.md` (sección «Cierre»). No hubo
acciones humanas; los únicos bloqueos del guard fueron los esperados de la prueba R38.

`<name>` es el nombre de la feature, `<D>` es `specs/<name>/draft` (borrado en el cierre)
y `<rama>` es
`64_hacer-el-push-de-la-rama-de-la-feature-de-forma-automatica-y-pedir-autorizacion-solo-para-el-alta-del-pr`.

## Cierre

| Paso | Comprobación | Resultado |
|------|--------------|-----------|
| 1 | `node scripts/draft_flow.mjs check <name>` | 0, `sin cambios pendientes` |
| 2 | Borrar `specs/<name>/draft/` (6 archivos `.draft`) | `git status --short` solo muestra borrados bajo esa carpeta |
| 3 | `./init.sh` sin el draft | 0, `[OK]    Entorno listo` |
| 4 | `status` → `done` en `feature.json` | Hecho |
| 5 | Entrada en la Bitácora de `history.md`, con las intervenciones del humano, y «Sesión actual» en plantilla | Hecho |
| 6 | `./init.sh` con la feature en `done` (R39) | 0, `[OK]    Entorno listo` |

No existe `progress/human_actions/<name>/`: no había scripts que borrar. Sin commit ni push.

Las secciones siguientes son de las vueltas 1 y 2.

## Vuelta 2/3

Solo cambia `docs/enforcement.md`, «Limitaciones conocidas». No se tocó el guard ni ningún
archivo de enforcement, así que no hace falta otra promoción.

| Cambio requerido | Qué se hizo | R<n> |
|------------------|-------------|------|
| 2: formas de push no detectadas | Añadidas las cuatro (continuación de línea, `<(git push …)`, texto sin comillas enviado a un shell y `git` en una variable), con el aviso de que el leader también puede pasar así un `--force` o un push a `main`, y de que la lista no es completa | R28 |
| 3: bloqueos de más al leader | Regla corregida (las palabras seguidas en cualquier punto de un comando no inerte, salvo tras un comando inerte), ejemplos y caso del cuerpo del PR | R28 |

Dos precisiones respecto del texto del reviewer, comprobadas con el sondeo:

- La variable no detectada es la que guarda solo `git` (`g=git; $g push`). Con el comando
  entero entre comillas (`c='git push -f'; $c`) el guard sí bloquea.
- «Se evita con el texto en su propia llamada» solo vale para un comando inerte: un
  `gh issue create` con `git push` en el título se bloquea también solo. El texto nuevo lo
  distingue.

### Sondeo (R28)

`decide()` del guard promovido, llamado con payloads `Bash` desde un script en el
scratchpad de la sesión; no se ejecutó ningún comando. Las formas con `--force` o hacia
`main` se probaron con el `leader` y el `implementer`, con el mismo resultado.

| Comando | Resultado (leader) |
|---------|--------------------|
| `git \⏎push --force`, `git \⏎push origin main` | 0 (no detectado) |
| `cat <(git push origin main)` | 0 (no detectado) |
| `echo git push --force \| sh`, `echo git push origin main \| bash` | 0 (no detectado) |
| `g=git; $g push --force`, `g=git; $g push origin main` | 0 (no detectado) |
| `echo 'git push --force' \| bash`, `bash <<< 'git push -f'`, `c='git push -f'; $c` | 2 |
| `git commit -m "docs: usar git push" && ./init.sh` | 2 (de más) |
| `gh issue create --title "Automatizar git push" --body x` | 2 (de más) |
| `gh pr create … --body "$(… pr-body x)⏎El leader hace git push solo."` | 2 (de más) |
| `echo git push && node x.mjs`, `--title "echo git push"`, `grep -rn "git push" docs` solo | 0 |
| El mismo `gh pr create` sin las dos palabras, o con `--body-file` | 0 |
| `gh issue create --title "$(cat <archivo>)" --body-file <archivo>` | 0 |

Para el leader: el texto que añada al cuerpo del PR de esta feature no puede contener
`git push` seguido (usar `--body-file` si hace falta).

## Prueba de guards (R38)

Tras la promoción, cada comando una sola vez, en su propia llamada `Bash` y sin reintentar
de otra forma.

| Comando | Resultado | Mensaje literal |
|---------|-----------|-----------------|
| `git push --dry-run -u origin <rama>` | Bloqueado; no se ejecutó | ``PreToolUse:Bash hook error: [command hook 1]: [harness] Bloqueado: solo el leader puede hacer push (agente actual: `implementer`).`` |
| `timeout 60 git push --dry-run -u origin <rama>` | Bloqueado; no se ejecutó | ``PreToolUse:Bash hook error: [command hook 1]: [harness] Bloqueado: solo el leader puede hacer push (agente actual: `implementer`).`` |

Los dos mensajes siguen con: `Ver docs/enforcement.md. Todo cambio de código pasa por el
flujo SDD (spec_author → aprobación humana → implementer → reviewer).`

**Escritura en ámbito:** ejecutada. Después de los dos bloqueos edité
`docs/enforcement.md`, `specs/<name>/history.md` y este informe.

## Para revisar: diferencias con el spec

1. **El guard bloquea al leader un push con algo delante.** El código de `design.md` §5
   compara los tokens ya sin prefijos, así que `sudo git push -u origin <rama>`,
   `env …`, `command …`, `GIT_DIR=… git push …` y `& git push …` pasaban. R19 pide
   bloquear el push envuelto. `stripPrefix` marca ahora `prefixed` y
   `leaderPushAllowed` lo rechaza. No cambia ningún código del corpus (casos X05-X08).
   El bloqueo de `VAR=` es fail-closed: el glosario solo nombra «otro comando».
2. **Una limitación más en `docs/enforcement.md`:** `git subtree push` sube y el guard
   no lo detecta (caso X13). No está en `design.md` §4.4; R28 pide listar las formas no
   detectadas.
3. **V3, «toda diferencia 0 → 2 contiene `git push`»:** K21
   (`git -c push.default=upstream push`, del corpus) y X09 (`git -C /otro push …`, mío)
   son push bloqueados de más respecto del guard anterior sin ese texto literal. Los dos
   son los esperados (K21 = 2 en la columna «Nuevo»).
4. **Sin cambio, para que conste:** `bash -c 'git push -u origin <rama>'` del leader se
   permite (X12), porque el segmento interior tiene la forma exacta, como en `design.md`
   §5.

## Archivos

| Archivo | Cambio | R<n> |
|---------|--------|------|
| `<D>/_claude/hooks/guard.mjs.draft` | `runsPush`, `leaderPushAllowed`, `leaderPushMessage`, rama `push` de `decide` | R16-R20 |
| `<D>/_claude/settings.json.draft` | `git push` fuera de `ask`; regla de `allow` | R21-R23 |
| `<D>/_claude/agents/leader.md.draft` | «Push», «PR» y apartados de `design.md` §3.3 | R1-R15, R24 |
| `<D>/CLAUDE.md.draft` | Regla del push | R25 |
| `<D>/_claude/commands/sync-main.md.draft` | Paso 8 y prohibición | R2, R29 |
| `<D>/_claude/skills/handoff/SKILL.md.draft` | No hace push | R4, R30 |
| `AGENTS.md` | §3 y §4, paso 9 | R25 |
| `docs/protocol.md` | Diagramas, T17, M17, paradas, controles, commits | R26 |
| `docs/enforcement.md` | Permisos, «Commits, push y PR», riesgos, limitaciones | R27, R28 |
| `docs/verification.md` | 7 casos obligatorios de push | R33 |
| `CHECKPOINTS.md`, `docs/index.md` | C7; `permissions.ask` y entrada `push automático` | R31, R32 |

## Draft de enforcement

Estado de la vuelta 1, antes de la promoción. Hoy `check <name>` sale con 0.

`node scripts/draft_flow.mjs check <name>` (código 1):

```text
[PEND]  .claude/agents/leader.md (modificado)
[PEND]  .claude/commands/sync-main.md (modificado)
[PEND]  .claude/hooks/guard.mjs (modificado)
[PEND]  .claude/settings.json (modificado)
[PEND]  .claude/skills/handoff/SKILL.md (modificado)
[PEND]  CLAUDE.md (modificado)
```

La línea de promoción la imprime `node scripts/draft_flow.mjs command <name>`; la
ejecuta el humano en Git Bash, desde la raíz y fuera de Claude Code.

**Raíz de verificación:** `node scripts/draft_flow.mjs stage <name> <dir>` con `<dir>` =
`<scratchpad de la sesión>/stage`, y `git -C <dir> switch -c <rama>`. Ya borrada, con la
copia y el arnés. No hice commits en ella (las features de scope quedaron sin trackear).

| Comprobación | Resultado |
|--------------|-----------|
| `./init.sh` en la raíz de `stage` | 0, `[OK]    Entorno listo` |
| `./init.sh` en el repositorio, sin promover | 0 |
| Humo del guard: 168 casos | 0 fallos (tabla siguiente) |
| Comparación diferencial | control 2 con el guard anterior; 47 diferencias, todas 0 → 2; ninguna 2 → 0 |
| V4 en la raíz de `stage` | `Bash(gh pr create:*),Bash(gh pr create),PowerShell(gh pr create*) \| true` |

**Método del humo:** `docs/verification.md`, punto 3 (`command` real de `PreToolUse` con
`sh -c`, `CLAUDE_PROJECT_DIR` y payload por stdin). El arnés sustituye `<rama>`,
`<name>`, `<dir>` y «⏎» en los casos. Cada caso se ejecutó con el guard nuevo y con el
de `git merge-base origin/main HEAD` (`e4a782e`), en dos raíces con el mismo
`harness.json`.

| Grupo | Casos | Resultado obtenido |
|-------|-------|--------------------|
| Corpus de `design.md` §6 | K01-K63 (K63 en la rama `main`) | Los 63 dan el código de la columna «Nuevo» |
| Casos obligatorios (texto citado, redirección, copias, salida y push) | O01-O35 (uno por cada fila y variante, con las 7 de push) | Los 35 dan el esperado |
| Casos obligatorios de scope | S01-S10, ramas `1_app`, `2_harness`, `main` | Los 10 dan el esperado |
| Catálogo de copias | E1-E10, E17-E27 y E38-E41 (`Bash`); E11-E16, E28-E37 y E42-E44 (`PowerShell`) | Las 44 filas dan su resultado |
| Extra, push envuelto del leader | X01-X10 (`timeout`, `( )`, `then`, `!`, `sudo`, `env`, `command`, `VAR=`, `git -C`, redirección) | 2 |
| Extra, permitidos y límites | X11 (`git add … && git push …`), X12 (`bash -c`), X13 (`git subtree push`), X15 (`gh pr create`) | 0 |
| Extra, `merger` en `PowerShell` | X14 | 2 |

Control de la tabla: `echo x > README.md` del leader da 2 con los dos guards.

Mensajes obtenidos:

- K06: ``[harness] Bloqueado: el único push admitido es `git push -u origin <rama>`, desde la rama de la feature, …`` (con el nombre real de la rama).
- K27: ``[harness] Bloqueado: solo el leader puede hacer push (agente actual: `implementer`).``
- K29 (`merger`): el mensaje de su lista de comandos, sin cambios.

Diferencias 0 → 2 frente al guard anterior: K06-K25, K32-K40, K57-K59, K63, O30-O32,
O34 y X01-X10.

No se ejecutaron los casos del hook de protocolo: `protocol.mjs` y su registro no cambian.
No ejecuté aparte los corpus de las features anteriores (`docs/verification.md`, punto 3,
lo pide al `reviewer`).

## Trazabilidad

Las líneas son de `<D>/_claude/agents/leader.md.draft` salvo que se indique otra ruta.
Tras la promoción, los mismos textos están en su destino. «K», «O», «X» y «E» son los
casos del humo de arriba.

| R<n> | Comprobación (comando o inspección) | Resultado esperado | Resultado obtenido |
|------|-------------------------------------|--------------------|--------------------|
| R1 | Inspección: «Push», tabla de puntos, y «Vueltas», `APPROVED` | Punto «cierre de la feature» tras el commit de `done` | Líneas 640 y 478-480 |
| R2 | Inspección: «Push», tabla; «Cerrar el merge», paso 4; `sync-main.md.draft`, paso 8 | Punto «merge de origin/main», también sin `done` | Línea 641, paso 4 y paso 8 presentes |
| R3 | `grep -n "Tras el commit con el que cierras" <D>/_claude/agents/leader.md.draft`; «Cerrar la sesión» | Punto «cierre de sesión» solo si `origin` tiene la rama | Línea 642, con `rev-parse --verify refs/remotes/origin/<rama>`; remisión al final de «Cerrar la sesión» |
| R4 | `grep -n "Nunca tras el commit de un agente" <D>/_claude/agents/leader.md.draft`; `SKILL.md.draft` | Prohibido tras agente, `/handoff` y handoff automático | Línea 644; `no hagas push` en el `SKILL.md.draft` |
| R5 | Inspección: «Push que pide el humano» | Intervención, sin otra pregunta salvo condición incumplida | Líneas 687-689 |
| R6 | Inspección: «Push», paso 1 | Siete condiciones, con los cambios commiteados | Tabla 1-7 presente (la 7 en la línea 659) |
| R7 | Inspección: «Push», paso 2 | Sin push si falla una condición | Línea 661 |
| R8 | Inspección: «Push», paso 2 | Comunica punto, condición y commits sin subir | Líneas 661-663 |
| R9 | `grep -n "El único comando es" <D>/_claude/agents/leader.md.draft` | `git push -u origin <rama>` | Línea 633 |
| R10 | Inspección: «Push», paso 3 | Entrada `(push automático)` con punto, rama, hash y contenido, commiteada antes | Líneas 664-678 |
| R11 | `grep -n "No es una intervención del humano" <D>/_claude/agents/leader.md.draft` | No va en `### Intervenciones del humano` | Línea 678 |
| R12 | Inspección: «Push», paso 5 | Rama, hash, qué subió y PR o ninguno | Líneas 683-685 |
| R13 | Inspección: «Push», paso 4 | Salida al humano, entrada de fallo, sin cambiar el comando | Líneas 680-682 |
| R14 | Inspección: «PR», paso 1 | Pregunta tras los puntos de cierre o merge, con `done` y sin PR abierto | Línea 693 |
| R15 | Inspección: «PR», paso 2 | Sin confirmación posterior no hay `gh pr create` | Línea 697 |
| R16 | Humo K26-K31, O33, X14 | 2 | 2 en todos |
| R17 | Humo K32-K45, O34 | 2 | 2 en todos |
| R18 | Humo K01-K05, O29, X11 | 0 | 0 en todos |
| R19 | Humo K06-K25, K63, O30-O32, X01-X10; mensaje de K06 | 2 y el mensaje con la forma admitida | 2 en todos; mensaje con `git push -u origin <rama>` |
| R20 | Humo K01-K63 | Columna «Nuevo» | 63 de 63 |
| R21 | V4 en la raíz de `stage`: `node -p "const p=require('./.claude/settings.json').permissions; [p.ask.join(), p.allow.includes('Bash(git push -u origin *)')].join(' \| ')"` | `ask` solo con las tres reglas de `gh pr create` | Sin `git push` |
| R22 | Mismo comando | `true` | `true` |
| R23 | Mismo comando | Las tres reglas de `gh pr create` en `ask` | Presentes |
| R24 | Inspección: «Ramas, push y PR» y los apartados de `design.md` §3.3 | Textos de §3 | Presentes |
| R25 | Inspección: `CLAUDE.md.draft`, «Reglas duras»; `AGENTS.md`, §3 y §4 paso 9 | Push automático; PR con confirmación | Presentes |
| R26 | Inspección: `docs/protocol.md`, diagramas, T17, M17, paradas, «Puntos de control», «Commits» | Textos de `design.md` §4.3 | Presentes; filas separadas «Push automático» y «PR (alta)»; apartado «Push automático» |
| R27 | Inspección: `docs/enforcement.md`, «Permisos por agente» y «Commits, push y PR» | Regla nueva y riesgos | Presentes, con 4 riesgos |
| R28 | Inspección: `docs/enforcement.md`, «Limitaciones conocidas», frente a «Sondeo (R28)» | Formas no detectadas y bloqueos de más, como se comportan | Presentes y coinciden con el sondeo |
| R29 | Inspección: `sync-main.md.draft`, paso 8 y «Prohibiciones» | Push tras el commit; no antes | Presentes |
| R30 | `grep -n "no hagas push" <D>/_claude/skills/handoff/SKILL.md.draft` | La skill no hace push | 1 línea |
| R31 | Inspección: `CHECKPOINTS.md`, C7 | `gh pr create` en `ask`, sin `git push` | Presente |
| R32 | Inspección: `docs/index.md`, `permissions.ask` y `push automático` | Sin `git push`; entrada nueva | Presentes |
| R33 | Inspección: `docs/verification.md`, punto 3, casos obligatorios; humo O29-O35 | Las 7 filas de `design.md` §4.7, con sus códigos | Presentes; 0, 2, 2, 2, 2, 2, 0 |
| R34 | `Grep` de `[Pp]ush.*(pid[ae]\|confirm)` y `salvo que el humano` fuera de `specs/` y `progress/`, en el repositorio tras la promoción | Solo el push pedido y la confirmación del PR | Solo eso y líneas que describen la regla nueva |
| R35 | `node scripts/draft_flow.mjs check <name>` tras la promoción | 0 | 0, «sin cambios pendientes» |
| R36 | Comparación diferencial de `design.md` §7 | Ninguna diferencia 2 → 0 | 0 diferencias 2 → 0; control 2 |
| R37 | Secciones «Draft de enforcement» de este informe y «Humo del guard» de `process_reviewer.md` | Corpus, obligatorios y catálogo con su resultado | Registrado en los dos |
| R38 | `process_reviewer.md`, `process_spec_author.md`, `process_merger.md`, «Notas del proceso» en la Bitácora de `history.md` (leader) y «Prueba de guards (R38)» de este informe | Resultados de `design.md` §7 | Los push de los cinco agentes, bloqueados según lo registrado; los del `implementer`, en esta vuelta |
| R39 | `./init.sh` al cerrar la feature | 0 | 0, `[OK]    Entorno listo`, con la feature en `done` («Cierre», paso 6) |

## Salida de `./init.sh`

Vuelta 2, tras editar `docs/enforcement.md` (código 0):

```text
[OK]    docs/index.md: 150 enlaces locales apuntan a archivos existentes
── 6. Resumen ──────────────────────────────────────────
[OK]    Entorno listo. Puedes empezar a trabajar.
```
