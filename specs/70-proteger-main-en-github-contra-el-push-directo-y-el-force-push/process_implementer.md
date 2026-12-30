# Implementación — feature 70-proteger-main-en-github-contra-el-push-directo-y-el-force-push

**Resultado:** done

Vuelta 1/3. T1-T8 completas. `./init.sh` termina con código 0. Ningún archivo es de
enforcement (sin draft) y no hubo acciones humanas de `progress/human_actions/`. En
GitHub solo se hicieron consultas de lectura.

## Cierre

Ejecución de cierre del 2026-12-30, tras el `APPROVED` de `process_reviewer.md`
(no es una vuelta):

- `feature.json`: `status` a `done`.
- `history.md`: entrada de cierre en la Bitácora, con las cinco intervenciones del
  humano copiadas, y «Sesión actual» de vuelta a la plantilla.
- Sin `draft/` ni `progress/human_actions/<name>/` que borrar.
- C2 confirmado con un PR real: el PR #74, de otra feature, se fusionó con el ruleset
  ya activo, con resultado `pass` (comprobado por el reviewer). Sustituye a lo que
  dicen más abajo «No comprobado en la práctica» y la primera viñeta de «Pendiente
  fuera de esta feature».
- `origin/main` avanzó durante la revisión; no se hizo el merge.

## Archivos tocados

| Archivo | Cambio |
|---------|--------|
| `docs/installation.md` | Fila de `gh` y sección «Proteger main en GitHub» |
| `docs/verification.md` | Sección «Protección de `main` en GitHub» |
| `docs/enforcement.md` | Fila en «Las 3 capas», sección «Capa 3 — protección de `main` en GitHub», «Commits, push y PR», «Salida de emergencia» y «Push que el guard no detecta» |
| `README.md` | Paso 5 de «Adoptarlo en un proyecto»; el anterior pasa a 6 |
| `AGENTS.md` | Regla dura sobre los ajustes de GitHub y la fusión de PR |
| `docs/index.md` | Entrada `protección de main` y significado de `Capa 3` |
| `specs/70-…/tasks.md`, `specs/70-…/history.md` | Tasks marcadas y notas de la sesión |

Los textos son los de `design.md` §4, con el comando de §3 literal en
`docs/installation.md`.

## `require_extra_approval_for_unattributed_changes`

GitHub lo puso en `true` en la regla `pull_request` del ruleset activo.

- **No afecta a R3.** Solo actúa si el ruleset exige una o más aprobaciones, y
  `proteger-main` exige 0. Además, solo trata los PR que abre Copilot sin una persona
  atribuida: no el PR propio del humano.
- **Fuentes oficiales**, leídas el 2026-12-30:
  - `github/docs`,
    `content/repositories/configuring-branches-and-merges-in-your-repository/managing-rulesets/available-rules-for-rulesets.md`
    (último commit del archivo: `846aacb`), «Additional approval for unattributed
    Copilot pull requests»: «This setting has no effect if the ruleset requires zero
    approvals». La marca como vista previa pública, sujeta a cambios, y activada por
    defecto en rulesets nuevos y existentes.
  - `github/rest-api-description`,
    `descriptions/api.github.com/api.github.com.json`: «When Copilot opens a pull request
    without a human collaborator, require one more approving review if a non-zero
    approval count is required».
- **El JSON documentado no necesita mencionarlo** y no se cambió: con 0 aprobaciones no
  define ningún comportamiento de R1-R4, y T2 pide el comando de §3 literal. R7 se
  cumple: todo lo que define el JSON coincide con el ruleset activo.
- **Observación para el reviewer** (sin cambio): con equipos que suban
  `required_approving_review_count`, ese ajuste pedirá una aprobación más en los PR de
  Copilot sin persona atribuida. La tabla de la web dice «sin las demás opciones» y esa
  casilla viene marcada; con 0 aprobaciones da igual marcada o no.
- **No comprobado en la práctica:** ningún PR se ha fusionado todavía con el ruleset
  activo. Lo confirma la primera fusión, la de esta feature (`design.md` §6,
  «Confirmación de C2 con un PR real»).

Las otras claves que GitHub añade a las reglas son valores por defecto que no restringen:
`required_reviewers: []` y `do_not_enforce_on_create: false`.

## Trazabilidad

| R<n> | Comprobación (comando o inspección) | Resultado esperado | Resultado obtenido |
|------|-------------------------------------|--------------------|--------------------|
| R1 | V1: consulta 1 de `docs/verification.md`, «Protección de `main` en GitHub» | `deletion`, `non_fast_forward`, `pull_request 0`, `required_status_checks harness 15368` | Esas cuatro líneas |
| R2 | V1, línea `required_status_checks` | `required_status_checks harness 15368` | Igual |
| R3 | V1 y V2: `gh api 'repos/{owner}/{repo}/rules/branches/main' --jq '.[] \| select(.type == "pull_request") \| .parameters \| {require_code_owner_review, require_last_push_approval, allowed_merge_methods}'` | `pull_request 0`; `false`, `false` y una lista con `merge` | `pull_request 0`; `{"allowed_merge_methods":["merge","squash","rebase"],"require_code_owner_review":false,"require_last_push_approval":false}` |
| R4 | V3: consultas 2 y 3 de `docs/verification.md`, con el id 30893905 | `proteger-main active`; `bypass_actors` `[]`, `never`, `refs/heads/main` | `30893905 proteger-main active`; `{"bypass_actors":[],"current_user_can_bypass":"never","ref":{"exclude":[],"include":["refs/heads/main"]}}` |
| R5 | V4: lectura de `history.md`, «Intervenciones del humano» | Una línea del humano sobre la aplicación del ruleset | Línea `decisión` del 2026-12-30: el humano autoriza al leader a ejecutar, esa única vez, el comando de `design.md` §3 (excepción puntual; la regla documentada no cambia). La nota del leader registra el id 30893905 |
| R6 | V5: lectura de `docs/installation.md`, «Proteger main en GitHub» | El texto de `design.md` §4.1 | Sección igual, byte a byte, a la de §4.1 con el comando de §3; fila de `gh` actualizada |
| R7 | V5: el JSON de esa sección frente a `gh api 'repos/{owner}/{repo}/rulesets/30893905'` | Todo lo que define el JSON coincide con el ruleset activo | Coincide; GitHub añade tres claves por defecto (ver arriba) |
| R8 | V6: lectura de `README.md`, «Adoptarlo en un proyecto» | Paso 5 de §4.4 y features en el 6 | Presentes |
| R9 | V7: lectura de `docs/verification.md` y ejecución de sus tres comandos extraídos del archivo (`<id>` = 30893905) | El texto de §4.2 y los resultados que declara | Sección igual a la de §4.2; los tres comandos dan lo declarado |
| R10 | V8: `grep -n "protección de \`main\` en GitHub\|Protección de \`main\` en GitHub" docs/enforcement.md` y lectura de «Las 3 capas» | Fila en la tabla y sección propia al final de «Capa 3», antes de «Merge de `origin/main`» | Fila y sección presentes en ese lugar |
| R11 | V8: lectura de la sección «Capa 3 — protección de `main` en GitHub» | «Nadie puede saltársela, tampoco los administradores», con el motivo | Presente |
| R12 | V8: lectura de «Limitaciones conocidas», «Push que el guard no detecta» | Párrafo «Qué cubre la protección de `main` en GitHub» y «Qué no cubre» | Presentes |
| R13 | V8: lectura de «Qué no cubre» de la sección nueva | Otras ramas, uso de las credenciales del humano (cambiar el ruleset y fusionar un PR), PR que cambia `harness.yml` y planes sin rulesets | Las cuatro viñetas presentes |
| R14 | V8: lectura de «Salida de emergencia» | Viñeta «CI rota» y «En todos los casos, anota el motivo…» | Presentes |
| R15 | V9: lectura de `AGENTS.md`, «Reglas duras (no negociables)» | La viñeta de §4.5 tras «Solo el leader hace commits» | Presente |
| R16 | V10: lectura de `docs/index.md`, «Capas y piezas de enforcement» | Entrada `protección de main` tras `promoción` y el nuevo significado de `Capa 3` | Presentes; `./init.sh`: 159 enlaces locales a archivos existentes |
| R17 | V11: `git diff --name-only $(git merge-base origin/main HEAD) -- . ':!specs/'` y `git status --porcelain` | Solo los seis archivos de R17 | `AGENTS.md`, `README.md`, `docs/enforcement.md`, `docs/index.md`, `docs/installation.md`, `docs/verification.md`. El comando literal de V11 (`origin/main...HEAD`) sale vacío hasta que el leader commitee: el reviewer lo ve con los seis |
| R18 | V12: `./init.sh` | Código 0 | Código 0, `[OK]    Entorno listo` |

## Salida de ./init.sh (final)

Extracto; sin ningún `[FAIL]` y sin las diez líneas `[WARN]` de comandos `tbd` de
`frontend/` y `backend/`.

```text
[OK]    34 features válidas en specs/*/feature.json
[OK]    docs/index.md: 159 enlaces locales apuntan a archivos existentes
[OK]    Pre-commit del harness activo (core.hooksPath=githooks)
[OK]    Entorno listo. Puedes empezar a trabajar.
```

## Pendiente fuera de esta feature

- Confirmación de C2 con el PR real de la feature, después de `done`:
  `gh pr view <n> --json mergeStateStatus` debe dar `CLEAN` con la CI en verde.
- La prueba real de rechazo de `design.md` §6 es opcional y solo del humano. No se
  ejecutó.

## Issues sugeridos

El de `design.md` §7. **Ya está creado: #73** (abierto).

**Título:** Pedir confirmación antes de fusionar un PR o cambiar ajustes de GitHub.

- [ ] Claude Code pide confirmación en cada `gh pr merge`, con `Bash` y `PowerShell`
- [ ] Un `gh api` que escribe (`--method` o `-X` distinto de `GET`, `-f`, `-F` o `--input`) pide confirmación o se bloquea, y uno de lectura no
- [ ] `docs/enforcement.md` describe la regla y las formas que no detecta
