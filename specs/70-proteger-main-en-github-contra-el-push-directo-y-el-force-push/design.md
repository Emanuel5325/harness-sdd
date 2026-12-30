# Design — 70-proteger-main-en-github-contra-el-push-directo-y-el-force-push

## 1. Estado de partida (medido el 2026-12-30)

| Qué | Comando | Resultado |
|-----|---------|-----------|
| `main` no está protegida | `gh api 'repos/{owner}/{repo}/branches/main' --jq .protected` | `false` |
| No hay rulesets | `gh api 'repos/{owner}/{repo}/rulesets'` | `[]` |
| El repositorio es público y de una cuenta personal | `gh api 'repos/{owner}/{repo}' --jq '.visibility, .owner.type'` | `public`, `User` |
| Nombre y origen del check de la CI | `gh api 'repos/{owner}/{repo}/commits/main/check-runs' --jq '.check_runs[] \| "\(.name) \(.app.id)"'` | `harness 15368` (GitHub Actions) |
| Cómo llega el código a `main` | `git log --first-parent -15 origin/main` | Los 15 últimos son commits de merge de un PR |
| El guard y las credenciales | Solo el hook, con `gh api --method DELETE …/rulesets/1` y `gh pr merge 1 --merge`, como leader y como reviewer | 0 en los cuatro casos: no los bloquea |

La última fila limita lo que da esta feature: los agentes usan las credenciales del
humano, que es administrador. La protección frena cualquier push a `main`, pero no que
alguien con esas credenciales cambie el ruleset o fusione un PR en verde. Se documenta
(R13) y se prohíbe por instrucción (R15). Imponerlo exige tocar `.claude/settings.json` o
el guard, y va en un issue aparte (§7).

## 2. Archivos a tocar

| Archivo | Cambio | R<n> |
|---------|--------|------|
| Ajuste del repositorio en GitHub (no es un archivo) | Ruleset `proteger-main`, que aplica el humano | R1-R5 |
| `docs/installation.md` | Sección nueva y fila de `gh` | R6, R7 |
| `README.md` | Paso nuevo en «Adoptarlo en un proyecto» | R8 |
| `docs/verification.md` | Sección nueva | R9 |
| `docs/enforcement.md` | Tabla de capas, sección nueva, «Commits, push y PR», «Salida de emergencia» y «Limitaciones conocidas» | R10-R14 |
| `AGENTS.md` | Una regla dura | R15 |
| `docs/index.md` | Una entrada nueva y la de `Capa 3` | R16 |

Ninguno es de enforcement: no hay draft ni promoción. No hay firmas, funciones ni
excepciones nuevas.

## 3. El ruleset `proteger-main`

Comando completo, para la terminal de Git Bash del humano, desde la raíz:

```bash
gh api --method POST 'repos/{owner}/{repo}/rulesets' --input - <<'EOF'
{
  "name": "proteger-main",
  "target": "branch",
  "enforcement": "active",
  "bypass_actors": [],
  "conditions": {
    "ref_name": { "include": ["refs/heads/main"], "exclude": [] }
  },
  "rules": [
    { "type": "deletion" },
    { "type": "non_fast_forward" },
    {
      "type": "pull_request",
      "parameters": {
        "required_approving_review_count": 0,
        "dismiss_stale_reviews_on_push": false,
        "require_code_owner_review": false,
        "require_last_push_approval": false,
        "required_review_thread_resolution": false,
        "allowed_merge_methods": ["merge", "squash", "rebase"]
      }
    },
    {
      "type": "required_status_checks",
      "parameters": {
        "strict_required_status_checks_policy": false,
        "required_status_checks": [
          { "context": "harness", "integration_id": 15368 }
        ]
      }
    }
  ]
}
EOF
```

| Decisión | Motivo |
|----------|--------|
| 0 aprobaciones | Nadie aprueba su propio PR: con 1, una sola persona no podría fusionar nada |
| Sin excepciones | Los agentes usan las credenciales del humano: una excepción para el administrador sería una excepción para ellos |
| `harness` solo de GitHub Actions (`integration_id`) | Sin ese dato, cualquiera con permiso de escritura puede publicar por la API un estado `harness` en verde |
| `strict…policy` en `false` | En `true`, cada merge en `main` obligaría a repetir `/sync-main`, con su revisión, en todas las ramas con PR. La CI vuelve a ejecutar `init` tras el merge |
| `refs/heads/main` y no la rama por defecto | El harness usa `main` por su nombre (CI, `branch_flow`, `/sync-main`) |
| Todos los métodos de merge | La feature no cambia cómo se fusiona hoy |

### 3.1 Cuándo y cómo se aplica aquí

El humano lo aplica **al aprobar este spec**: el flujo ya está parado en ese punto y el
implementer necesita la protección activa para comprobar R1-R4. Lo hace en su terminal de
Git Bash, desde la raíz del repositorio, con el comando de §3, o por la web con la tabla
de §4.1. Ese comando es el que queda documentado.

El leader registra la intervención (`- <AAAA-MM-DD> — decisión — agente: leader — el
humano aplicó el ruleset proteger-main`; formato de `docs/protocol.md`, «Intervenciones
del humano») y solo ejecuta las consultas de lectura
de §4.2. Si al llegar a T1 la protección no está activa, el implementer termina
`blocked`: no la aplica él.

No se usa `progress/human_actions/`: el contrato de esos scripts prohíbe la red.

## 4. Textos

### 4.1 `docs/installation.md` (R6, R7)

En «Requisitos», la columna «Para qué» de `gh` pasa a ser
`` `/import-issue`, crear PRs y proteger `main` ``. Al final del archivo, la sección:

`````markdown
## Proteger main en GitHub

Impide que algo llegue a `main` sin un PR con la CI en verde, aunque un push escape al
guard. Qué cubre y qué no: `docs/enforcement.md`, «Capa 3 — protección de `main` en
GitHub». La aplica el **humano**, que necesita ser administrador del repositorio. Ningún
agente la crea ni la cambia.

**Antes de empezar:**

- `main` ya está en GitHub, con `.github/workflows/harness.yml`. Después de protegerla,
  todo cambio entra por un PR, también los del humano.
- El plan de GitHub admite rulesets: los repositorios públicos los tienen en todos los
  planes; los privados, desde GitHub Pro o Team. Si el tuyo no los admite, `main` queda
  sin esta protección: anótalo en `docs/architecture.md` del proyecto.

**1. Crea el ruleset.** En una terminal (en Windows, Git Bash), desde la raíz del
repositorio:

```bash
<el comando de design.md §3, literal>
```

`gh` completa `{owner}` y `{repo}` con el repositorio de la carpeta actual.

O por la web, en **Settings → Rulesets → New ruleset → New branch ruleset**:

| Campo | Valor |
|-------|-------|
| Ruleset name | `proteger-main` |
| Enforcement status | Active |
| Bypass list | Vacía |
| Target branches | Incluir por patrón: `main` |
| Restrict deletions | Marcado |
| Block force pushes | Marcado |
| Require a pull request before merging | Marcado, con 0 aprobaciones y sin las demás opciones |
| Require status checks to pass | Marcado, con el check `harness` de GitHub Actions y sin exigir la rama al día |

**2. Compruébalo** con `docs/verification.md`, «Protección de `main` en GitHub».

**Cambiarlo después.** Edita el ruleset en la web, o repite el comando con
`--method PUT` y `'repos/{owner}/{repo}/rulesets/<id>'`; el `<id>` lo da la comprobación.
Repite el paso 2.

- **Equipos:** con más de una persona, sube `required_approving_review_count`.
- **Si cambias el nombre del job `harness`** de `.github/workflows/harness.yml`, cambia
  también el check del ruleset: si no, ningún PR se puede fusionar.
`````

El implementer sustituye `<el comando de design.md §3, literal>` por ese comando, con su
JSON.

### 4.2 `docs/verification.md` (R9)

Sección nueva `## Protección de main en GitHub`, entre «Verificación del harness» (tras
«Tests automáticos del harness») y «Anti-patrones (no hacer)»:

`````markdown
## Protección de `main` en GitHub

Comprueba que `main` tiene activas las reglas de `docs/enforcement.md`, «Capa 3 —
protección de `main` en GitHub». Se ejecuta tras aplicar o cambiar el ruleset, desde la
raíz y con `gh` autenticado. Son consultas de solo lectura: las puede ejecutar cualquier
agente. No forma parte de `./init.sh`, que no depende de la red ni de `gh`.

**1. Reglas activas:**

```bash
gh api 'repos/{owner}/{repo}/rules/branches/main' --jq '.[] | [.type, (.parameters.required_approving_review_count // empty | tostring), (.parameters.required_status_checks[]? | "\(.context) \(.integration_id)")] | join(" ")' | sort
```

Esperado (el número tras `pull_request` son las aprobaciones; `15368` es GitHub Actions):

```text
deletion
non_fast_forward
pull_request 0
required_status_checks harness 15368
```

Sin salida, `main` no está protegida por ningún ruleset activo.

**2. Id del ruleset:**

```bash
gh api 'repos/{owner}/{repo}/rulesets' --jq '.[] | "\(.id) \(.name) \(.enforcement)"'
```

Esperado: una línea `<id> proteger-main active`.

**3. Excepciones y rama**, con ese `<id>`:

```bash
gh api 'repos/{owner}/{repo}/rulesets/<id>' --jq '{bypass_actors, current_user_can_bypass, ref: .conditions.ref_name}'
```

Esperado:

```json
{"bypass_actors":[],"current_user_can_bypass":"never","ref":{"exclude":[],"include":["refs/heads/main"]}}
```

`bypass_actors` sale `null` si quien consulta no puede editar el ruleset: entonces no
demuestra que no haya excepciones, y la consulta la repite un administrador.
`````

### 4.3 `docs/enforcement.md`

**Tabla de «Las 3 capas» (R10).** Fila nueva debajo de la de la capa 3:

```markdown
| 3. Protección de `main` en GitHub | Ruleset `proteger-main` del repositorio, que aplica el humano | Rechaza el push directo, el force push y el borrado de `main`, y la fusión de un PR sin el check `harness` en verde | Todo push a `main`, desde cualquier máquina o herramienta |
```

**Sección nueva (R10, R11, R13)**, al final de «Capa 3 — chequeo en git» y antes de
«Merge de `origin/main`»:

```markdown
### Capa 3 — protección de `main` en GitHub

Un ruleset del repositorio, `proteger-main`, protege `main` en el servidor. No depende de
cómo se escriba el comando ni de la máquina, así que cubre los push a `main` que el guard
no detecta. Cómo se aplica: `docs/installation.md`, «Proteger main en GitHub». Cómo se
comprueba: `docs/verification.md`, «Protección de `main` en GitHub».

| Regla | Efecto |
|-------|--------|
| `pull_request`, con 0 aprobaciones | Rechaza el push directo: todo cambio entra por un PR. Sin aprobaciones, porque nadie puede aprobar su propio PR y una sola persona no podría fusionar |
| `required_status_checks`, con `harness` | El PR solo se fusiona con la CI en verde. Solo cuenta el check que emite GitHub Actions |
| `non_fast_forward` | Rechaza el force push |
| `deletion` | Rechaza el borrado de la rama |

- **Nadie puede saltársela, tampoco los administradores.** Los agentes usan las
  credenciales del humano: una excepción para él lo sería también para ellos.
- **La aplica y la cambia solo el humano.** Ningún agente crea, edita, desactiva ni borra
  rulesets ni otros ajustes del repositorio. Los agentes solo la consultan.
- **Los cambios del humano también van por PR.** El pre-commit admite en `main` un commit
  que no toca carpetas de `specs/` (regla de rama), pero GitHub rechaza su push.

**Qué no cubre:**

- Las demás ramas: el force push y el borrado de la rama de una feature siguen siendo
  posibles.
- **El uso de las credenciales del humano en GitHub.** Un administrador puede editar o
  desactivar el ruleset, y cualquiera con permiso de escritura puede fusionar un PR en
  verde. El guard no bloquea `gh api` ni `gh pr merge`: a los agentes se lo prohíben las
  instrucciones (`AGENTS.md`, «Reglas duras»).
- Un PR que cambia `.github/workflows/harness.yml` se evalúa con su propia versión del
  workflow. Ese archivo es de enforcement y su cambio lo promueve el humano.
- Los repositorios privados cuyo plan de GitHub no admite rulesets.
```

**«Commits, push y PR».** La frase «Cualquier otro push lo hace el humano en su
terminal.» pasa a ser: «Cualquier otro push lo hace el humano en su terminal, salvo a
`main`: GitHub lo rechaza también para él.»

**«Salida de emergencia» (R14).** Viñeta nueva tras la de «CI»:

```markdown
- **CI rota:** si `harness` no puede salir en verde ni con ese trailer (p. ej.
  `harness.yml` no arranca), ningún PR se puede fusionar. El humano pone el ruleset
  `proteger-main` en `Disabled` (**Settings → Rulesets**), fusiona el PR del arreglo, lo
  vuelve a poner en `Active` y ejecuta la comprobación de `docs/verification.md`,
  «Protección de `main` en GitHub».
```

La viñeta «En ambos casos, anota el motivo…» pasa a «En todos los casos, anota el
motivo…».

**«Limitaciones conocidas», «Push que el guard no detecta» (R12).** El último párrafo de
la viñeta («En estas cuatro formas no bloquea…») pasa a ser:

```markdown
  En estas cuatro formas no bloquea a ningún agente ni impone la forma admitida al
  leader. La lista no es completa: el guard no ejecuta ni expande el shell.

  **Qué cubre la protección de `main` en GitHub** (capa 3), si está aplicada: el push
  directo, el force push y el borrado de `main`, escritos de cualquier forma, también las
  de esta lista. **Qué no cubre:** el push, el force push o el borrado de cualquier otra
  rama, incluida la de una feature, ni el push de un agente que no es el leader a una de
  esas ramas.
```

### 4.4 `README.md` (R8)

En «Adoptarlo en un proyecto», paso 5 nuevo; el actual 5 pasa a 6:

```markdown
5. Publica `main` en GitHub con estos archivos y protégela contra el push directo, el
   force push y el borrado: `docs/installation.md`, «Proteger main en GitHub».
```

### 4.5 `AGENTS.md` (R15)

En «Reglas duras (no negociables)», tras la viñeta «Solo el leader hace commits»:

```markdown
- **`main` está protegida en GitHub y solo el humano cambia esa protección.** Ningún
  agente cambia los ajustes del repositorio en GitHub (rulesets, protección de ramas,
  permisos), con `gh api` ni por otra vía, ni fusiona un PR (`docs/enforcement.md`,
  «Capa 3 — protección de `main` en GitHub»).
```

### 4.6 `docs/index.md` (R16)

En «Capas y piezas de enforcement», entrada nueva tras `promoción`:

```markdown
| `protección de main` | Ruleset `proteger-main` de GitHub que rechaza el push directo, el force push y el borrado de `main` y exige un PR con el check `harness` en verde. La aplica solo el humano. | [docs/enforcement.md](enforcement.md), «Capa 3 — protección de `main` en GitHub»; [docs/installation.md](installation.md), «Proteger main en GitHub» |
```

El significado de `Capa 3` pasa a ser: «Chequeo en git (hooks de git y CI) y protección de
`main` en GitHub: rechaza commits, PR y push a `main` fuera del flujo, vengan de donde
vengan.»

## 5. Alternativas descartadas

- **Protección de rama clásica** en lugar de un ruleset. Leer su configuración completa
  exige ser administrador, y para incluir a los administradores hay que marcar una opción
  aparte. Un ruleset sin excepciones ya los incluye y sus reglas activas las puede
  consultar cualquiera con lectura.
- **Un script del harness que aplique el ruleset.** Un agente podría ejecutarlo con las
  credenciales del humano, y la protección debe aplicarla él.
- **Versionar el JSON en `.github/`.** GitHub no lo lee de ahí: habría dos copias que
  mantener y una promoción más, porque `.github/` es de enforcement.
- **Comprobar la protección en `./init.sh`.** Dependería de la red y de `gh`, que es
  opcional, y fallaría en los repositorios cuyo plan no admite rulesets.
- **Más formas de push en el guard.** Fuera de alcance según el issue.

## 6. Verificación

Desde la raíz. Ninguna comprobación escribe en GitHub.

| V | Comprobación | Esperado | R<n> |
|---|--------------|----------|------|
| V1 | Consulta 1 de §4.2 | Las cuatro líneas, con `pull_request 0` y `harness 15368` | R1, R2, R3 |
| V2 | `gh api 'repos/{owner}/{repo}/rules/branches/main' --jq '.[] \| select(.type == "pull_request") \| .parameters \| {require_code_owner_review, require_last_push_approval, allowed_merge_methods}'` | `false`, `false` y una lista que contiene `merge` | R3 |
| V3 | Consultas 2 y 3 de §4.2 | `proteger-main active`; `bypass_actors` `[]` (no `null`), `never` y `refs/heads/main` | R4 |
| V4 | Lectura de `history.md`, «Intervenciones del humano» | Una línea del humano que aplica el ruleset | R5 |
| V5 | Lectura de `docs/installation.md`, «Proteger main en GitHub» | El texto de §4.1; el JSON, igual al de §3 y a lo que devuelven V1, V2 y V3 | R6, R7 |
| V6 | Lectura de `README.md`, «Adoptarlo en un proyecto» | Paso 5 de §4.4 y features en el 6 | R8 |
| V7 | Lectura de `docs/verification.md`, y ejecución de sus tres comandos copiados del archivo | El texto de §4.2 y los resultados que declara | R9 |
| V8 | Lectura de `docs/enforcement.md`: tabla de capas, sección nueva, «Commits, push y PR», «Salida de emergencia» y «Limitaciones conocidas» | Los textos de §4.3 | R10, R11, R12, R13, R14 |
| V9 | Lectura de `AGENTS.md`, «Reglas duras» | La viñeta de §4.5 | R15 |
| V10 | Lectura de `docs/index.md` | Las dos entradas de §4.6 | R16 |
| V11 | `git diff --name-only origin/main...HEAD -- . ':!specs/'` | Solo los seis archivos de R17 | R17 |
| V12 | `./init.sh` | Código 0 | R18 |

**Confirmación de C2 con un PR real.** V1 a V3 demuestran que nada en las reglas impide al
humano fusionar su PR. La primera fusión real será la del PR de esta feature, después de
`done`. Con la CI en verde, `gh pr view <n> --json mergeStateStatus` debe dar `CLEAN`.

**Prueba real de rechazo (opcional, solo el humano).** Después de V1, en su terminal de Git
Bash:

```bash
git fetch origin && git push origin "$(git commit-tree 'origin/main^{tree}' -p origin/main -m 'prueba de proteccion')":refs/heads/main
```

Debe fallar con `GH013: Repository rule violations`. Si no fallara, `main` recibiría un
commit vacío: por eso va después de V1.

## 7. Issue sugerido

**Título:** Pedir confirmación antes de fusionar un PR o cambiar ajustes de GitHub.

- [ ] Claude Code pide confirmación en cada `gh pr merge`, con `Bash` y `PowerShell`
- [ ] Un `gh api` que escribe (`--method` o `-X` distinto de `GET`, `-f`, `-F` o `--input`) pide confirmación o se bloquea, y uno de lectura no
- [ ] `docs/enforcement.md` describe la regla y las formas que no detecta
