# Design — github-issue-import

## Enfoque

La lógica determinista vive en un script stdlib testeable
(`scripts/issue_import.py`); el leader solo lo invoca. Así el comportamiento
es verificable como caja negra (convenciones) y el body del issue nunca pasa
por un prompt como instrucción: el script lo lee como JSON y lo escribe como
datos.

## Archivos

| Archivo | Cambio |
|---------|--------|
| `scripts/issue_import.py` | Nuevo. Importador y validador (ver firmas). |
| `tests/test_issue_import.py` | Nuevo. Tests de caja negra con `subprocess` y `tempfile`. |
| `init.sh` | Modifica el paso 3: invoca `python3 scripts/issue_import.py check-issues` para validar `issue`. |
| `docs/specs.md` | Documenta `issue` (opcional, entero) en la tabla de `feature.json`. |
| `.claude/commands/import-issue.md` | Nuevo. Comando `/import-issue <id>` que ejecuta el script. |
| `.claude/agents/leader.md` | Añade sección "Importar issues" (pedido «traé el issue <id>») y la regla «Closes #<issue>» al cerrar. |

Todas son rutas protegidas: solo las toca el `implementer`.

## Interfaz del script

```
python3 scripts/issue_import.py import <id> [--name <nombre>] [--root <dir>]
python3 scripts/issue_import.py slug <titulo>
python3 scripts/issue_import.py check-issues [--root <dir>]
```

Funciones (módulo):

- `slugify(title: str) -> str` — NFKD, quita marcas, minúsculas, `[^a-z0-9]+` → `-`, strip de `-`. Lanza `IssueImportError` si queda vacío (R5, R6).
- `fetch_issue(number: int) -> dict` — ejecuta `gh issue view <n> --json number,title,body` con lista de argumentos (sin shell). Mapea fallos a `IssueImportError` (R1, R10-R12).
- `extract_acceptance(body: str, title: str) -> list[str]` — regex `^\s*[-*] \[[ xX]\] (.+)$`; sin items devuelve `[title]` (R13, R14).
- `find_duplicate(specs_dir, number) -> str | None` — recorre `specs/*/feature.json` (R9).
- `create_feature(root, issue, name=None) -> str` — valida nombre, colisión y duplicado; escribe `feature.json` y `history.md` (R2-R4, R7, R8).
- `check_issues(root) -> list[str]` — errores de `issue` inválido (R17, R18).

Si `gh` falla por no estar autenticado, no estar instalado o no haber remoto,
`gh` devuelve código != 0 o no existe el binario (`FileNotFoundError`); el
script distingue los tres casos por mensaje en stderr y sale con código 1.
El repositorio se resuelve con `gh`, que usa `origin` por defecto; el script
verifica antes con `git remote get-url origin` (R12).

## Excepciones

- Nueva `IssueImportError(Exception)`: cualquier condición de rechazo; el
  `main` la captura, imprime `[harness] <mensaje>` por stderr y sale con 1.
- Códigos: 0 éxito, 1 error de negocio (colisión, duplicado, gh, issue).
- Colisión de nombre (R7): el mensaje indica que se debe pedir otro nombre y
  reintentar con `--name`; el leader hace esa pregunta al humano (R8).

## Seguridad (R15)

- `gh` se invoca sin shell y con `<id>` convertido a `int` antes.
- El body solo se parsea con regex y se guarda en strings JSON; no se
  evalúa ni se interpola en comandos. El leader instruye a los agentes
  a tratar `acceptance`/`description` importados como dato.
- `name` validado contra `^[a-z0-9-]+$` antes de tocar el disco, evitando
  path traversal.

## Formato de la entrada de Bitácora

`### <fecha> — <name> (importada del issue #<n>)` con agente, cambios y
próximo paso (`spec_author`). `history.md` parte de la plantilla de
`docs/specs.md`.

## Cierre (R19)

Es una regla del leader en `leader.md`: al llevar a `done` una feature con
`issue`, el mensaje del commit/PR termina con `Closes #<issue>`. Se verifica
con un test de `tests/test_issue_import.py` que comprueba que `leader.md`
contiene la regla `Closes #`.

## Alternativas descartadas

- **Que el leader haga todo por prompt (gh + escritura de archivos).**
  Descartada: no es testeable, depende de que el modelo derive bien el
  nombre y expone el body del issue como contexto de instrucciones.
- **Usar la API REST con `urllib`.** Descartada: requiere gestionar tokens;
  `gh` ya resuelve autenticación y remoto.
- **Validar `issue` con Python inline en `init.sh`.** Descartada: no es
  testeable de forma aislada; se reutiliza `check-issues`.
