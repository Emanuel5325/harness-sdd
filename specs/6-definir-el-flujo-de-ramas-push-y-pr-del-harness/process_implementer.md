# Informe del implementer — 6-definir-el-flujo-de-ramas-push-y-pr-del-harness

Fecha: 2026-12-07. Ámbito: harness, sin tests permanentes. Opciones D1-D6
recomendadas. T1-T15 hechas; T16 se marca al cerrar, tras el `APPROVED`. Sin
commits. El status sigue en `in_progress`.

## Archivos

| Archivo | Cambio | Task |
|---------|--------|------|
| `scripts/branch_flow.mjs` | Creado: `name`, `check`, `pr-title`, `pr-body` | T2-T5 |
| `scripts/issue_import.mjs` | `export const NAME_RE` | T1 |
| `scripts/init.mjs` | `branch_flow.mjs` en `BASE_FILES` | T6 |
| `.claude/settings.json` | Tres reglas `gh pr create` en `permissions.ask` | T7 |
| `.claude/agents/leader.md` | Sección «Ramas, push y PR», remisiones y prohibiciones | T8 |
| `docs/enforcement.md` | «Commits, push y PR», tabla, viñeta y limitaciones | T9 |
| `AGENTS.md` | §3 y §4 | T10 |
| `CLAUDE.md`, `CHECKPOINTS.md` | Regla de rama y PR; C2 y C7 | T11 |
| `docs/specs.md`, `docs/conventions.md`, `docs/architecture.md` | Rama, `<id>`, componente | T12 |
| `README.md`, `.claude/commands/import-issue.md` | `gh` para PRs, script; el importador no crea la rama | T13 |

## Precisiones de implementación (para el reviewer)

Ninguna cambia un `R<n>`.

1. En la condición (b), `git rev-list --stdin` recibe `^<ref>` en lugar de
   `--not` (`design.md` §5). El resultado es el mismo y no depende de que git
   admita pseudo-opciones por stdin.
2. El script detecta que es el programa principal comparando rutas reales. Si no
   coincidieran, `check` saldría con código 0 sin haber comprobado nada.
3. `pr-title` rechaza también un `title` que no es texto.
4. `leader.md` añade que `gh pr create` se ejecuta con la herramienta `Bash`: en
   PowerShell, `"$(...)"` une las líneas del cuerpo y `Closes #<id>` dejaría de
   estar en su propia línea.
5. `docs/enforcement.md` > «Limitaciones conocidas» recoge además las dos
   limitaciones de `check` que `design.md` §10 da por documentadas.

## Observación sin resolver

El comando de R30 usa `"$(node ... pr-title|pr-body <name>)"`. Si el script
rechaza ahí, la shell pasa una cadena vacía y `gh pr create` se ejecuta igual (el
motivo sale por stderr). No he comprobado qué hace `gh` con un título o un cuerpo
vacíos. El comando es el exacto de R30, así que no lo cambié; endurecerlo es una
decisión del spec.

## Cómo reproducir

Scripts de un solo uso, fuera del repo, en
`C:\Users\rogar\AppData\Local\Temp\claude\s\365063962684\scratchpad\verify\`:

```bash
node <verify>/v1_v20.mjs G:/proyectos/github/6-flujo-de-ramas    # TOTAL 70, FALLAN 0
node <verify>/v21_v27.mjs G:/proyectos/github/6-flujo-de-ramas   # TOTAL 55, FALLAN 0
```

Entorno: Windows 11, git 2.51.1, Node v26.14.0 (no se probó con Node 20).

## Trazabilidad (comprobación, esperado y obtenido)

`<B>` = `6_definir-flujo`, rama de la feature del repo temporal. «Rechaza» =
código 1, stdout vacío y líneas `[harness] ` en stderr. Todo lo obtenido
corresponde a una ejecución real.

| R | V | Comprobación | Esperado | Obtenido |
|---|---|--------------|----------|----------|
| R1 | V1 | `name` con tres nombres reales | `<id>_<slug>`, código 0 | Pasa: `6_definir-...`, `202612052042_fix-issue-import-acceptance`, `3_migrar-...` |
| R2 | V2 | `name` sin argumento, `harness-guard`, `6_definir`, `6-Definir`, `6-a--b`, `6-` | Rechaza con el valor | Los 6 rechazan: `nombre de feature inválido "<valor>"`. Caso que pasa: R1 |
| R3 | V24 | `docs/specs.md` «Convenciones de nombres»; buscar «archivo y rama» | Viñeta con dos ejemplos; frase ausente | Presente; ausente |
| R4 | V24 | `docs/specs.md`; buscar «No hay ids numéricos» | `<id>` = `<prefijo>`; frase ausente | Presente; ausente |
| R5 | V24 | Tabla «Nombres» de `docs/conventions.md` | Fila «Ramas» con el ejemplo | Presente |
| R6 | V23 | `leader.md` «Ramas, push y PR» | `git fetch origin` y `check`, en orden y antes de lanzar | Presente |
| R7 | V23 | Ídem | Ejecutar el comando tras `-> `; `resume` sin comando | Presente |
| R8 | V23 | Ídem | Parar, mostrar la salida y preguntar | Presente |
| R9 | V23 | Ídem | Acción, rama y hash en `history.md` | Presente |
| R10 | V23 | «Ramas, push y PR» y «Qué NO haces» | Commits solo en `<rama>` | Presente |
| R11 | V3 | `for-each-ref`, `HEAD` y `status` antes y después de cada `check`; `create` con `remote.git` renombrado (control: `fetch` falla) | Estado idéntico (también en rechazos); `create` igual | 31 ejecuciones, 0 diferencias; `create` con código 0 |
| R12 | V4 | Directorio sin repo, inexistente, y repo sin `origin/main`. Pasa: V6 | Rechaza | `no hay un repositorio git`; `ejecuta git fetch origin` |
| R13 | V5 | Feature `9-no-existe`. Pasa: V6 | Rechaza | `la feature '9-no-existe' no existe` |
| R14 | V5 | JSON roto, `name` distinto, `issue: 7` con prefijo 6. Pasa: V6 | Rechaza con cada motivo | `JSON inválido`, `no es '8-rota'`, `el prefijo debe ser el número de issue 7` |
| R15 | V6 | HEAD desacoplado con carpeta sin trackear; `main` limpio; otra rama sin commits. Ejecutar el comando. Rechazo: V7 | Línea exacta `create`; rama sin upstream y con la carpeta | Los 3 casos pasan |
| R16 | V7 | Modificado, sin trackear y renombrado fuera. Pasa: V6 | Rechaza con las rutas | `fuera de specs/<name>/: README.md` / `fuera.txt` |
| R17 | V8 | Commit propio con HEAD desacoplado, en `otra` y en `main`. Pasa: V6 | Rechaza con número y lugar | `1 commits ... (HEAD desacoplado)` / `(rama otra)` / `(rama main)` |
| R18 | V9 | Merge y cherry-pick con conflicto. Pasa: V16 | Rechaza nombrando la operación | `operación en curso: merge` / `cherry-pick` |
| R19 | V10 | Carpeta borrada en `origin/main`, HEAD en el commit antiguo. Pasa: V6 | Rechaza | `commiteada en una rama que no es origin/main` |
| R20 | V11 | En `<B>`: limpio, con archivo modificado, con merge en curso y ya commiteado. Rechazo: V12, V13 | `[OK]    resume <B>` | Los 4 casos pasan. En el repo real: `[OK]    resume 6_definir-el-flujo-de-ramas-push-y-pr-del-harness` |
| R21 | V12-V14 | Huérfana (a); desde `X` con HEAD en `<B>` y en `main` (b); alta ajena en rama solo remota (c). Pasa: V11, V16, V18 | Rechaza por la condición que falla; (c) nombra la feature | `no comparte historia`; `(refs/heads/X)`; `8-ajena` (sin motivo de (b)) |
| R22 | V15 | `git worktree add` de `<B>` y `check` desde `work/`. Pasa: `check` desde ese worktree | Rechaza con la ruta | `en uso en otro worktree: .../wt`; desde `wt`, `resume` |
| R23 | V16 | `<B>` local válida, en `main`. Ejecutar el comando. Rechazo: V15, V17 | Línea exacta `switch` | Pasa; HEAD en `<B>` |
| R24 | V17 | Archivo sin trackear, con rama local y solo remota. Pasa: V16, V18 | Rechaza listándolo | `el árbol no está limpio: suelto.txt` (ambos) |
| R25 | V18 | `<B>` subida desde otro clon. Ejecutar el comando. Rechazo: V14, V17 | Línea exacta `track`; upstream `origin/<B>` | Pasa |
| R26 | V23 | `leader.md` | `git push -u origin <rama>` | Presente |
| R27 | V23 | `leader.md` | Preguntar tras el push, sin crear | Presente |
| R28 | V23 | `leader.md` | Sin confirmación posterior no hay `gh pr create` | Presente |
| R29 | V23 | `leader.md` | `gh pr list ... --state open` e informar la URL | Presente |
| R30 | V23, V27 | Comando exacto en `leader.md`; el hook no lo bloquea al leader | Presente; código 0 | Presente; código 0 |
| R31 | V23 | `leader.md` | Mostrar la salida, sin otras vías | Presente |
| R32 | V19 | `pr-body` con y sin `issue`; rechazo: ver R36 | Primera línea exacta | Pasa en ambas |
| R33 | V19 | `pr-body` con `issue: 6`; con `issue: "6"` rechaza | Línea `Closes #6` | Pasa; rechaza |
| R34 | V19 | `pr-body` sin `issue` | Ninguna línea con `Closes #` | Solo la línea `Feature:`. Contraste: R33 |
| R35 | V20 | `title` `"  Definir\n el  flujo "`; feature inexistente | `Definir el flujo`; rechaza | Pasa; rechaza |
| R36 | V19, V20 | `pr-title` y `pr-body` con `issue` `"6"` y `0`, inexistente, `name` distinto, JSON roto y `Mal_nombre`. Pasa: R32, R35 | Los 12 rechazan | Los 12 rechazan |
| R37 | V21 | Leer `permissions.ask`; control contra `HEAD`; `hooks`, `allow` y `agent` | 3 reglas de `gh pr create` y 3 de `git push`; resto igual | Pasa. En `HEAD` no había reglas de `gh pr create` (control) |
| R38 | V23 | Sección y remisiones desde Casos A, B, D e «Importar issues» | Presentes | Presentes |
| R39 | V24 | `docs/enforcement.md` «Commits, push y PR»; título antiguo ausente | Contenido de R39 | Presente; ausente |
| R40 | V24 | «Limitaciones conocidas» | `gh api`, `curl`, `VAR=`, otra ruta o alias, web | Presente |
| R41 | V24 | `AGENTS.md` §4 | Rama antes del `spec_author`; push, confirmación, PR | Presente |
| R42 | V24 | `AGENTS.md` §3 | Rama y PR con confirmación | Presente |
| R43 | V24 | `CLAUDE.md` «Reglas duras» | Rama, PR y remisión | Presente |
| R44 | V24 | `CHECKPOINTS.md` C7 | `gh pr create` en `permissions.ask` | Presente |
| R45 | V24 | `CHECKPOINTS.md` C2 | Checkbox de la rama | Presente |
| R46 | V24 | `README.md` | `gh` para PRs y `branch_flow` | Presente |
| R47 | V24 | `import-issue.md` | No crea la rama; remisión | Presente |
| R48 | V24 | `docs/architecture.md` «Componentes» | Fila con el script | Presente |
| R49 | V25 | `init` en una copia sin el script (control: con él) | `[FAIL]  Falta archivo base: scripts/branch_flow.mjs`, código 1 | Pasa; control `[OK]`, código 0 |
| R50 | V25 | Primera línea e imports | Comentario; solo `node:*` y `./issue_import.mjs` | Pasa |
| R51 | — | Esta tabla | Una fila por `R<n>` | R1-R54 |
| R52 | V26 | `git status --porcelain --untracked-files=all` y `git diff --name-only origin/main...HEAD` | Nada en `tests/` ni `*.test.mjs` | Ninguna ruta de test |
| R53 | — | Lo hace el reviewer (T16) | `process_reviewer.md` | Pendiente |
| R54 | V28 | `./init.sh` | Código 0 y `Entorno listo` | Pasa hoy (abajo); se repite al marcar `done` |

## Otras comprobaciones

- V0: `./init.sh` antes de empezar, código 0.
- V27 (humo del hook, `command` real de `PreToolUse`): `Edit`, `Write`, `Bash` y
  `PowerShell` bloquean (código 2) la escritura del leader en `scripts/` y
  permiten `history.md` o la lectura. No se bloquean al leader `git fetch`,
  `check`, las tres formas de `git switch`, `git rev-parse`, `git push -u`,
  `gh pr list` ni el comando de R30.
- Guard durante la implementación: un bloqueo, por mi propio comando, que
  redirigía a una ruta del scratchpad con `$LOCALAPPDATA` sin expandir (caso de
  «Limitaciones conocidas»). No se ejecutó nada; edité `history.md` con Edit y
  usé rutas literales. No hay acciones humanas.

## Pendiente para el leader y el humano

V22 (smoke manual recomendado, `docs/verification.md` punto 6): pedir al leader
`gh pr create --help` en una sesión nueva de Claude Code; debe pedir confirmación
y el humano la rechaza. No se ejecutó: que Claude Code aplique las reglas nuevas
de `permissions.ask` no está comprobado.

## Salida de `./init.sh` (V28)

```text
[OK]    Existe scripts/branch_flow.mjs
[OK]    7 features válidas en specs/*/feature.json
[OK]    Pre-commit del harness activo (core.hooksPath=githooks)
[OK]    Hook guard.mjs y agente leader configurados en .claude/settings.json
[OK]    Entorno listo. Puedes empezar a trabajar.
```

Código de salida 0 (líneas seleccionadas).

## Plan de commits del leader (`design.md` §7)

1. Spec aprobado: hecho (`0d09303`).
2. Feature `done`: rutas protegidas, `scripts/branch_flow.mjs` (nuevo, hay que
   añadirlo) y `specs/6-definir-el-flujo-de-ramas-push-y-pr-del-harness/`, con
   `Closes #6`.
3. Solo con permiso del humano: `git push -u origin
   6_definir-el-flujo-de-ramas-push-y-pr-del-harness`, preguntar por el PR y, si
   confirma, crearlo con el flujo nuevo.
