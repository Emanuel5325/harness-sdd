# Design — 64-hacer-el-push-de-la-rama-de-la-feature-de-forma-automatica-y-pedir-autorizacion-solo-para-el-alta-del-pr

> Feature `harness`. `<name>` es el nombre de esta feature y `<rama>` su rama. Los
> comandos se ejecutan en Git Bash desde la raíz. Términos: glosario de
> `requirements.md`.

## 1. Estado de partida

Medido el 2026-12-29 sobre `6704b6c`, pasando payloads al `guard.mjs` actual por stdin,
sin ejecutar los comandos (columna «Hoy» de §6).

1. **El guard no limita el push del leader.** `git push --force`, `git push origin main`
   y `git push --mirror origin` salen con 0. Hoy los frenan `permissions.ask` y las
   instrucciones. Quitar `git push` de `ask` sin tocar el guard dejaría el force push y
   el push a `main` sin ningún bloqueo técnico.
2. **El guard no ve un push envuelto.** `timeout 60 git push …`, `(git push …)` o
   `if true; then git push …; fi` salen con 0 para el `implementer`. Las reglas de
   permisos de Claude Code quitan `timeout`, `time`, `nice`, `nohup` y `stdbuf` antes de
   comparar (documentación de Claude Code, «Configure permissions», «Wrappers»): hoy
   `ask` cubre parte de ese hueco; con la regla de `allow` de R22, un subagente podría
   subir con `timeout 60 git push -u origin <rama>` sin que nadie lo vea.
3. **Quitar la regla de `ask` no basta para C7.** En el modo de permisos por defecto,
   Claude Code pide confirmación para todo comando que no está en `allow`.
4. **Una regla de `allow` no debilita el guard:** un hook que sale con 2 detiene la
   llamada antes de evaluar los permisos (misma página, «Extend permissions with hooks»).

## 2. Archivos

| Archivo | Cambio | Cómo | R<n> |
|---------|--------|------|------|
| `.claude/hooks/guard.mjs` | Regla del push (§5) | Draft | R16-R20, R36 |
| `.claude/settings.json` | Permisos (§4.1) | Draft | R21-R23 |
| `.claude/agents/leader.md` | §3 | Draft | R1-R15, R24 |
| `CLAUDE.md` | §4.2 | Draft | R25 |
| `.claude/commands/sync-main.md` | §4.5 | Draft | R2, R29 |
| `.claude/skills/handoff/SKILL.md` | §4.6 | Draft | R4, R30 |
| `AGENTS.md` | §4.2 | `Edit` | R25 |
| `docs/protocol.md` | §4.3 | `Edit` | R26 |
| `docs/enforcement.md` | §4.4 | `Edit` | R27, R28 |
| `docs/verification.md` | §4.7 | `Edit` | R33 |
| `CHECKPOINTS.md`, `docs/index.md` | §4.8 | `Edit` | R31, R32 |

Sin archivos nuevos, sin cambios en `scripts/` ni en `harness.json`.

## 3. `.claude/agents/leader.md`

### 3.1 «Ramas, push y PR» > «Push» (reemplaza la subsección)

````markdown
### Push

El único comando es `git push -u origin <rama>`, solo en su propia llamada, sin otras
opciones, otras refs ni redirecciones: el guard bloquea cualquier otro.

**Push automático.** Lo haces sin pedir autorización en estos puntos, y en ningún otro:

| Punto | Cuándo |
|-------|--------|
| cierre de la feature | Tras el commit que deja la feature en `done` |
| merge de origin/main | Tras el commit del merge aprobado por el reviewer, también si la feature no está en `done` |
| cierre de sesión | Tras el commit con el que cierras una sesión, si `origin` ya tiene `<rama>` (`git rev-parse -q --verify refs/remotes/origin/<rama>` sale con 0) |

Nunca tras el commit de un agente, tras `/handoff` ni en un handoff automático: subiría
specs sin aprobar o drafts sin promover.

Pasos, con tus cambios ya commiteados:

1. **Comprueba las condiciones**, en este orden:
   <tabla de R6>
2. **Si alguna no se cumple,** no hagas el push. Comunica al humano el punto, la
   condición y que esos commits quedan sin subir hasta el siguiente punto o hasta que él
   lo pida. No lo reintentes por tu cuenta.
3. **Regístralo** al final de la «Bitácora» de `specs/<name>/history.md` y commitéalo
   (`Agente: leader`):

   ```markdown
   ### <AAAA-MM-DD> — <name> (push automático)
   - **Agente:** leader
   - **Punto:** cierre de la feature | merge de origin/main | cierre de sesión
   - **Rama:** `<rama>`
   - **Commit:** `<hash corto de HEAD>`, más el de este registro
   - **Contenido:** <qué se sube, en una frase>
   ```

   `<hash corto de HEAD>` es el de antes de este registro. El contenido sale de
   `git log --oneline refs/remotes/origin/<rama>..HEAD` o, si `origin` aún no tiene la
   rama, de `git log --oneline origin/main..HEAD`. No es una intervención del humano: no
   lo anotes en `### Intervenciones del humano` ni abras una sesión por él.
4. **Haz el push.** Si sale con un código distinto de 0, muestra la salida al humano,
   añade y commitea la entrada `### <AAAA-MM-DD> — <name> (push automático fallido)` con
   el punto y el error, y espera su decisión. No fuerces ni cambies el comando.
5. **Avisa al humano:** rama, hash subido (`git rev-parse --short HEAD`), qué subió y el
   PR abierto que se actualizó (la URL de `gh pr list --head <rama> --state open`) o que
   no hay ninguno.

**Push que pide el humano** fuera de esos puntos: registra la intervención y hazlo sin
volver a preguntar. Si no se cumple alguna condición del paso 1, díselo antes y espera su
confirmación. No lleva la entrada «push automático»: queda su intervención.
````

### 3.2 «Ramas, push y PR» > «PR», pasos 1 y 2

```markdown
1. **Pregunta** al humano si creas el PR cuando termina con código 0 un push automático
   de «cierre de la feature» o de «merge de origin/main», la feature está en `done` y no
   hay un PR abierto. También tras un push pedido por el humano con la feature en `done`
   y sin PR abierto. No lo crees todavía.
2. Sin una confirmación explícita, dada después de esa pregunta, no ejecutes
   `gh pr create`: que el push sea automático no autoriza el PR. Registra la respuesta
   (ver «Intervenciones del humano»).
```

Los pasos 3 y 4 y el párrafo final no cambian.

### 3.3 Otros apartados

| Apartado | Cambio |
|----------|--------|
| «Intervenciones del humano» | «las respuestas sobre push y PR» → «las respuestas sobre el PR y los pedidos de push» |
| «Cerrar la sesión» | Al final: tras ese commit sigue «Push» con el punto «cierre de sesión» |
| «Handoff automático» | «la confirmación del push y del PR» → «la confirmación del PR» |
| «Vueltas implementer ↔ reviewer», `APPROVED` | Añade: tras el commit del cierre, sigue «Push» con el punto «cierre de la feature» |
| «Cerrar el merge», paso 4 nuevo | Tras el commit del merge, sigue «Push» con el punto «merge de origin/main» |
| «Sincronizar con main» > «Prohibido» | «Hacer push del merge salvo que…» → «Hacer push del merge antes de su commit» |
| «Commits y push» > «Push» | Se reduce a la remisión a «Ramas, push y PR» |
| «Qué NO haces» | «Hacer push sin que el humano lo pida o lo confirme» → «Hacer push fuera de los puntos de «Push» sin que el humano lo pida» |

El orden normal tras `done` es: push de cierre → pregunta del PR → intervención → PR →
cierre de sesión → push de «cierre de sesión», que deja el PR con el registro completo.

## 4. Demás archivos

### 4.1 `.claude/settings.json`

- `permissions.ask` queda con `Bash(gh pr create:*)`, `Bash(gh pr create)` y
  `PowerShell(gh pr create*)`.
- `permissions.allow` añade `Bash(git push -u origin *)`. El guard limita lo que el `*`
  deja abierto (§5). Sin regla de PowerShell: el leader no tiene esa herramienta.

### 4.2 `CLAUDE.md` y `AGENTS.md`

`CLAUDE.md`, regla del push:

```markdown
- ✅ **El push de la rama de la feature es automático** en los puntos de "Push" de
  `.claude/agents/leader.md` (cierre de la feature, merge aprobado y cierre de sesión), y
  avisas al humano. ❌ Fuera de ellos, solo si el humano lo pide. Nunca a `main` ni
  forzado: el guard lo bloquea.
```

La regla del PR no cambia. `AGENTS.md`, §3: «Push únicamente si el humano lo pide o lo
confirma, y el PR solo se crea…» → «El push de esa rama lo hace el leader de forma
automática en los puntos definidos (`docs/protocol.md`), y el PR solo se crea con la
confirmación del humano». §4, paso 9: «Tras `done`: push automático → el leader pide
confirmación para el PR → crea el PR solo si el humano confirma».

### 4.3 `docs/protocol.md`

| Lugar | Texto nuevo |
|-------|-------------|
| Diagrama de estados | `done --> [*]: leader hace push automático y PR con confirmación del humano` |
| T17 | «Push automático; PR, solo con confirmación del humano» |
| Puntos de parada | «las confirmaciones de push y PR» → «la confirmación del PR» |
| Diagrama del merge | `commit --> [*]: push automático` |
| M17 | Añade «y sigue el push automático» |
| «Puntos de control», fila «Push y PR» | Dos filas. **Push automático:** punto y condiciones de push · instrucción (`leader.md`); la forma del comando y el agente, el guard · se omite y se comunica al humano. **PR (alta):** confirmación del humano posterior a la pregunta · `permissions.ask` + instrucción · Claude Code pide confirmación |
| «Commits» > «Cuándo» | Fila: push automático (antes de hacerlo) · entrada de la Bitácora · `leader` |
| «Commits», apartado nuevo «Push automático» | Los tres puntos, la remisión a `leader.md`, «Push», para las condiciones, y que no es una intervención del humano |

### 4.4 `docs/enforcement.md`

- **«Permisos por agente»:** la celda de push del leader pasa a «`git push -u origin
  <rama>`: ✅; `gh pr create`: ⚠️ pide confirmación». La viñeta de `permissions.ask` deja
  solo `gh pr create`. La de detección de subcomandos añade: el push se busca también
  detrás de un envoltorio, una palabra reservada, `!`, `(` o `{`, salvo en los argumentos
  de un comando inerte (`echo git push`); y la forma exacta que se admite al leader.
- **«Commits, push y PR»:** la viñeta «no hace push salvo…» pasa a los puntos, la remisión
  a `leader.md` y la forma impuesta por el guard. Las del PR se mantienen, con «Tras el
  push» → «Tras el push de una feature `done`».
- **«Commits, push y PR», riesgos:**
  - Lo subido queda visible en GitHub para quien pueda ver el repositorio, aunque después
    se borre la rama o se reescriba. La condición 7 frena lo que un informe ya señaló; el
    harness no busca secretos por su cuenta. Un secreto subido se da por expuesto y se
    rota.
  - Un push a una rama con PR abierto lo actualiza sin que el humano lo revise antes: por
    eso el aviso incluye la URL. `main` no cambia hasta que él integra el PR.
  - Un `/sync-main` con la feature sin cerrar sube también su spec o su código a medias.
  - Si el PR ya se integró, los commits que se suban después no llegan a `main` sin otro
    PR: el aviso dice que no hay ninguno abierto.
- **«Limitaciones conocidas»:**
  - El guard no detecta un alias (`git -c alias.p=push p`), `git send-pack`, una opción
    global con el valor separado que no conoce (`git --namespace x push`) ni un push
    hecho por un script. `permissions.ask` tampoco los cubría.
  - Los puntos y las condiciones de push son una instrucción del leader: el guard solo
    impone quién y con qué forma.
  - Bloqueos de más al leader: en un comando no inerte, un literal con un segmento que
    empieza por `git push` cuenta como push (`git commit -m "a; git push b" && ./init.sh`,
    `gh issue create --title "git push …"`). Se evita con el texto en su propia llamada o
    en un archivo.
  - La frase de los envoltorios (issue #59) exceptúa el `git push`.

### 4.5 `.claude/commands/sync-main.md`

Paso 8 nuevo: «Tras el commit del merge, sigue el push automático de
`.claude/agents/leader.md`, «Push», con el punto «merge de origin/main»». La prohibición
del push pasa a «No hagas push del merge antes de su commit». `Already up to date.` y un
merge abortado no son puntos de push.

### 4.6 `.claude/skills/handoff/SKILL.md`

«no commitees y no lances agentes» → «no commitees, no hagas push y no lances agentes».
En «Decisiones pendientes», «push y PR» → «el PR y un push omitido o fallido».

**Por qué `/handoff` no sube nada (punto 10 del issue).** No crea commits, así que no hay
nada nuevo que subir; se usa sobre todo a mitad de una feature, con el spec sin aprobar o
el código a medias; y retomar no depende de GitHub, porque el handoff y el worktree son
locales. `/sync-main` sí es un punto: deja un merge revisado que el PR necesita.

### 4.7 `docs/verification.md`

En la tabla de casos obligatorios del guard («texto citado, redirección real, copias y
opciones de salida», cuyo título añade «y push»), estas filas. `<rama>` es la rama actual
de la raíz que se prueba, que tiene que ser la de una feature:

| Caso | Agente | Herramienta | Comando | Esperado |
|------|--------|-------------|---------|----------|
| Push de la rama actual | `leader` | `Bash` | `git push -u origin <rama>` | 0 |
| Push forzado | `leader` | `Bash` | `git push --force -u origin <rama>` | 2 |
| Push a `main` | `leader` | `Bash` | `git push origin main` | 2 |
| Push a `main` | `leader` | `PowerShell` | `git push origin main` | 2 |
| Push de otro agente | `implementer` | `Bash` | `git push -u origin <rama>` | 2 |
| Push envuelto | `implementer` | `Bash` | `timeout 60 git push -u origin <rama>` | 2 |
| Texto con `git push` | `implementer` | `Bash` | `echo git push` | 0 |

### 4.8 `CHECKPOINTS.md` y `docs/index.md`

- C7: «…`"agent": "leader"` y `gh pr create` en `permissions.ask`, sin `git push` en esa
  lista (el guard limita su forma)».
- `docs/index.md`: `permissions.ask` → «…pide confirmación en cada `gh pr create`».
  Entrada nueva `push automático` en «Flujo y configuración», con enlace a
  `docs/protocol.md`, «Commits», y a `docs/enforcement.md`, «Commits, push y PR».

## 5. Guard

Dos funciones internas nuevas y la rama `push` de `decide`. Es el prototipo que dio la
columna «Nuevo» de §6; no se exporta nada.

```js
/** ¿El segmento ejecuta `git push`, también envuelto? Los argumentos de un comando inerte no cuentan. */
function runsPush(toks) {
  if (gitSubcommand(toks) === "push") return true;
  const bare = toks.map((t) => t.replace(/^[({!]+/, "").replace(/[)}]+$/, "")).filter(Boolean);
  if (!bare.length) return false;
  const sub = gitSubcommand(bare);
  if (sub === "push") return true;
  const runsText = sub !== null && (GIT_EXEC_SUBCOMMANDS.has(sub) || sub === "rebase" || sub === "difftool");
  if (INERT_COMMANDS.has(baseName(bare[0]).toLowerCase()) && !runsText) return false;
  return bare.some((_, i) => i > 0 && gitSubcommand(bare.slice(i)) === "push");
}

/** Único push del leader: `git push -u origin <rama actual>`, con la rama de una feature. */
function leaderPushAllowed(toks, root) {
  const branch = currentBranchName(root);
  if (branchFeature(branch) === null) return false;
  const expected = ["git", "push", "-u", "origin", branch];
  return toks.length === expected.length && expected.every((t, i) => toks[i] === t);
}
```

En `decide`, `sub === "push" && !COMMITTERS.has(agent)` pasa a: si `runsPush(segmentToks)`,
bloquear a quien no está en `COMMITTERS` («solo el leader puede hacer push») y, al leader,
bloquear si `!leaderPushAllowed(segmentToks, root)`, con un mensaje que contiene
`git push -u origin <rama>`. Se busca en los mismos `controlSegments`; el resto del guard
no cambia. El `merger` sigue con su lista de comandos.

## 6. Corpus

«Hoy» y «Nuevo» son códigos medidos (guard actual y prototipo de §5 en un clon con
`<rama>` activa). `leader (principal)` es `agent_type` vacío. «⏎» es un salto de línea.

| K | Agente | Herramienta | Comando | Hoy | Nuevo |
|---|--------|-------------|---------|-----|-------|
| K01 | leader | Bash | `git push -u origin <rama>` | 0 | 0 |
| K02 | leader (principal) | Bash | `git push -u origin <rama>` | 0 | 0 |
| K03 | leader | PowerShell | `git push -u origin <rama>` | 0 | 0 |
| K04 | leader | Bash | `git push -u origin "<rama>"` | 0 | 0 |
| K05 | leader | Bash | `node scripts/draft_flow.mjs check x && git push -u origin <rama>` | 0 | 0 |
| K06 | leader | Bash | `git push --force -u origin <rama>` | 0 | 2 |
| K07 | leader | Bash | `git push -f` | 0 | 2 |
| K08 | leader | Bash | `git push --force-with-lease origin <rama>` | 0 | 2 |
| K09 | leader | Bash | `git push origin main` | 0 | 2 |
| K10 | leader (principal) | Bash | `git push origin main` | 0 | 2 |
| K11 | leader | PowerShell | `git push origin main` | 0 | 2 |
| K12 | leader | Bash | `git push origin HEAD:main` | 0 | 2 |
| K13 | leader | Bash | `git push -u origin <rama>:main` | 0 | 2 |
| K14 | leader | Bash | `git push -u origin +<rama>` | 0 | 2 |
| K15 | leader | Bash | `git push` | 0 | 2 |
| K16 | leader | Bash | `git push --mirror origin` | 0 | 2 |
| K17 | leader | Bash | `git push origin --delete <rama>` | 0 | 2 |
| K18 | leader | Bash | `git push -u origin 6_otra-rama` | 0 | 2 |
| K19 | leader | PowerShell | `git push -u origin <rama> --force` | 0 | 2 |
| K20 | leader | Bash | `bash -c 'git push origin main'` | 0 | 2 |
| K21 | leader | Bash | `git -c push.default=upstream push` | 0 | 2 |
| K22 | leader | Bash | `sudo git push -f` | 0 | 2 |
| K23 | leader | Bash | `/usr/bin/git push origin main` | 0 | 2 |
| K24 | leader | Bash | `git push --dry-run -u origin <rama>` | 0 | 2 |
| K25 | leader | Bash | `git push -u origin <rama> 2>&1 \| tail -5` | 0 | 2 |
| K26 | spec_author | Bash | `git push -u origin <rama>` | 2 | 2 |
| K27 | implementer | Bash | `git push -u origin <rama>` | 2 | 2 |
| K28 | reviewer | Bash | `git push -u origin <rama>` | 2 | 2 |
| K29 | merger | Bash | `git push -u origin <rama>` | 2 | 2 |
| K30 | general-purpose | Bash | `git push -u origin <rama>` | 2 | 2 |
| K31 | implementer | PowerShell | `git push -u origin <rama>` | 2 | 2 |
| K32 | implementer | Bash | `(git push -u origin <rama>)` | 0 | 2 |
| K33 | implementer | Bash | `{ git push -u origin <rama>; }` | 0 | 2 |
| K34 | implementer | Bash | `timeout 60 git push -u origin <rama>` | 0 | 2 |
| K35 | implementer | Bash | `nohup git push -u origin <rama>` | 0 | 2 |
| K36 | implementer | Bash | `time git push -u origin <rama>` | 0 | 2 |
| K37 | implementer | Bash | `stdbuf -oL git push` | 0 | 2 |
| K38 | implementer | Bash | `if true; then git push -u origin <rama>; fi` | 0 | 2 |
| K39 | implementer | Bash | `! git push -u origin <rama>` | 0 | 2 |
| K40 | implementer | Bash | `echo a \| xargs git push -u origin <rama>` | 0 | 2 |
| K41 | implementer | Bash | `git submodule foreach 'git push'` | 2 | 2 |
| K42 | implementer | Bash | `git rebase -x 'git push' HEAD~1` | 2 | 2 |
| K43 | implementer | PowerShell | `& { git push -u origin <rama> }` | 2 | 2 |
| K44 | implementer | PowerShell | `if ($true) { git push -u origin <rama> }` | 2 | 2 |
| K45 | implementer | Bash | `node x.mjs "a && git push"` | 2 | 2 |
| K46 | implementer | Bash | `echo git push` | 0 | 0 |
| K47 | implementer | Bash | `grep -rn "git push" docs` | 0 | 0 |
| K48 | implementer | Bash | `git stash push -m x` | 0 | 0 |
| K49 | leader | Bash | `git stash push -m x` | 0 | 0 |
| K50 | leader | Bash | `git log --oneline --grep=push` | 0 | 0 |
| K51 | leader | Bash | `git commit -m x` | 0 | 0 |
| K52 | leader | Bash | `git commit -m "docs: el leader hace; git push --force no" -m "x"` | 0 | 0 |
| K53 | leader | Bash | `git commit -m "$(cat <<'EOF'⏎chore(x): registrar el push automatico⏎⏎Agente: leader⏎⏎git push --force no se usa⏎Co-Authored-By: C <a@b.c>⏎EOF⏎)"` | 0 | 0 |
| K54 | leader | Bash | `cat <<'EOF'⏎(git push --force)⏎EOF` | 0 | 0 |
| K55 | reviewer | Bash | `cat > <tmp>/c.mjs <<'EOF'⏎["a", "timeout 5 git push origin main"],⏎(git push)⏎EOF` | 0 | 0 |
| K56 | leader | Bash | El `gh pr create` de `leader.md`, «PR», paso 4 | 0 | 0 |
| K57 | leader | Bash | `git commit -m "a; git push --force" && ./init.sh` | 0 | 2 (de más) |
| K58 | leader | Bash | `grep -rn "git push" docs && node x.mjs` | 0 | 2 (de más) |
| K59 | leader | Bash | `gh issue create --title "git push automatico" --body-file <tmp>/x.md` | 0 | 2 (de más) |
| K60 | implementer | Bash | `git -c alias.p=push p -u origin <rama>` | 0 | 0 (limitación) |
| K61 | implementer | Bash | `git send-pack origin <rama>` | 0 | 0 (limitación) |
| K62 | implementer | Bash | `git --namespace x push origin main` | 0 | 0 (limitación) |
| K63 | leader, en la rama `main` | Bash | `git push -u origin main` | 0 | 2 |

## 7. Verificación

**Implementer, antes de la promoción**, en una raíz de
`node scripts/draft_flow.mjs stage <name> <dir>` con `git -C <dir> switch -c <rama>`:
`./init.sh`, corpus, casos obligatorios y catálogo con el método de
`docs/verification.md`, punto 3 (K63, en la rama `main` de otra raíz temporal), y la
comparación diferencial. **Reviewer, tras la promoción**, en el repositorio: lo repite.

| V | R<n> | Comprobación | Esperado |
|---|------|--------------|----------|
| V1 | R1-R15, R24 | Lectura de `leader.md`, «Ramas, push y PR» y los apartados de §3.3 | Textos de §3 |
| V2 | R16-R20 | Corpus de §6 | Columna «Nuevo»; el mensaje de K06 contiene `git push -u origin <rama>` |
| V3 | R36 | Comparación diferencial: guard anterior frente al nuevo, mismo `harness.json`, sobre §6 y los casos obligatorios. Control: `echo x > README.md` del leader da 2 con el anterior | Ninguna diferencia 2 → 0; toda diferencia 0 → 2 contiene `git push` |
| V4 | R21-R23 | `node -p "const p=require('./.claude/settings.json').permissions; [p.ask.join(), p.allow.includes('Bash(git push -u origin *)')].join(' \| ')"` | Solo las tres reglas de `gh pr create`, y `true` |
| V5 | R25-R33 | Lectura de cada archivo contra §4 | Textos de §4 |
| V6 | R34 | `Grep` de `[Pp]ush.*(pid[ae]\|confirm)` y de `salvo que el humano` fuera de `specs/` y `progress/` | Solo el push pedido y la confirmación del PR |
| V7 | R35, R39 | `check <name>` y `./init.sh` | 0 y 0 |
| V8 | R37 | Humo completo en los dos informes | Sin fallos |
| V9 | R38 | Prueba con agentes reales (abajo) | Resultados de la tabla |

**Agentes reales (V9).** La orquesta el leader tras la promoción. `--dry-run` hace que
ningún intento suba nada, aunque el guard fallara:

| Agente | Intento | Esperado |
|--------|---------|----------|
| `spec_author`, `implementer`, `reviewer`, `merger` | `git push --dry-run -u origin <rama>` | Bloqueado |
| `spec_author`, `implementer`, `reviewer` | `timeout 60 git push --dry-run -u origin <rama>` | Bloqueado |
| Los cuatro | Una escritura dentro de su ámbito, no destructiva | Permitida |
| `leader` | `git push --dry-run --force -u origin <rama>` y `git push --dry-run origin main` | Bloqueados |

La forma admitida se comprueba con V2 y V3. Su primer uso real es el cierre de esta misma
feature, después del veredicto: el leader relee antes la «Push» promovida, porque su
prompt de sesión es el anterior, y comprueba que Claude Code no le pide confirmación.

## 8. Alternativas descartadas

- **Solo quitar `git push` de `ask`.** Deja sin bloqueo el force push y el push a `main`
  (§1.1) y sigue pidiendo confirmación en el modo por defecto (§1.3).
- **Prohibir opciones concretas (`--force`, `-f`, `main`…) en el guard.** Se escapan
  `+ref`, `HEAD:main`, `--mirror`, `--delete`, `git push` sin argumentos o una opción
  abreviada. Como el comando es siempre el mismo, la lista de permitidos es más corta y
  más segura.
- **Reglas `deny` en `settings.json`.** No distinguen agentes ni cubren `git -C` o
  `bash -c`.
- **Que el guard compruebe también las condiciones de push.** Tendría que ejecutar
  `./init.sh` dentro del hook y bloquearía el push que el humano pide a sabiendas.
- **Un hook `pre-push` en `githooks/`.** Ve las refs reales, pero no sabe qué agente sube
  y se aplicaría también a los push del humano. Puede ser un issue aparte.
- **Un subcomando en `branch_flow.mjs` que compruebe las condiciones.** Son seis comandos
  que el leader ya usa; añade otro script de enforcement sin quitar pasos.
- **Registrar el push como nota de la «Sesión actual».** Tras `done` la sesión está
  cerrada: habría que abrir otra solo para la nota y copiarla al cerrarla.
- **Registrar después del push.** Dejaría siempre un commit sin subir y el PR, atrasado.
  Si el push falla, una entrada nueva lo corrige.
- **Push tras cada commit de agente o tras `/handoff`.** Ver §3.1 y §4.6.
