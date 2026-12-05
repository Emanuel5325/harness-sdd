# Convenciones del harness

## Idioma y formato

- Documentación y mensajes al usuario en **español**.
- Markdown con títulos `#`, tablas para mapas y reglas, bloques de código con
  lenguaje indicado.

## Scripts

- Python 3.9+ solo con stdlib; bash solo para `init.sh` y hooks de git.
- Cada script empieza con un docstring de una línea con su propósito.
- Los scripts compartidos van en `scripts/`; los hooks de Claude Code en
  `.claude/hooks/`; los hooks de git en `githooks/`.
- Errores por `stderr` con prefijo `[harness]` y código de salida distinto de 0
  (los hooks de Claude Code bloquean con código 2).

## Nombres

| Tipo | Convención | Ejemplo |
|------|-----------|---------|
| Features | `snake_case`, igual a la carpeta | `specs/harness_guard/` |
| Informes de agentes | `process_<agente>.md` | `process_reviewer.md` |
| Scripts | `snake_case.py` | `harness_gate.py` |
| Tests | `tests/test_<script>.py` | `tests/test_guard.py` |

## Tests

- `unittest` de la stdlib. Un archivo por script.
- Cada test trabaja en un `tempfile.TemporaryDirectory()` real (repos git
  temporales incluidos); nada de mocks del filesystem.
- Los scripts se prueban como caja negra: se ejecutan con `subprocess` y se
  verifica el código de salida y los mensajes.
