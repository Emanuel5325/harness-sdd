# Convenciones del harness

## Idioma y formato

- Documentación y mensajes al usuario en **español**.
- Markdown con títulos `#`, tablas para mapas y reglas, bloques de código con
  lenguaje indicado.

## Scripts

- Node.js >= 20 solo con módulos `node:*` (sin `package.json` ni dependencias
  de npm); sh solo para `init.sh` y los hooks de `githooks/`, que son envoltorios
  mínimos.
- Cada script empieza con un comentario de una línea con su propósito.
- Los scripts compartidos van en `scripts/`; los hooks de Claude Code en
  `.claude/hooks/`; los hooks de git en `githooks/`.
- Errores por `stderr` con prefijo `[harness]` y código de salida distinto de 0
  (los hooks de Claude Code bloquean con código 2).

## Nombres

| Tipo | Convención | Ejemplo |
|------|-----------|---------|
| Features | `<prefijo>-<slug>`, solo `[a-z0-9-]` (prefijo numérico: issue o `yyyyMMddHHmm`; slug kebab-case), igual a la carpeta | `specs/202612051440-harness-guard/` |
| Ramas | `<id>_<slug>` (prefijo de la feature, `_`, slug) | `6_definir-el-flujo-de-ramas-push-y-pr-del-harness` |
| Informes de agentes | `process_<agente>.md` | `process_reviewer.md` |
| Scripts | `snake_case.mjs` | `harness_gate.mjs` |
| Tests | `tests/<script>.test.mjs` | `tests/guard.test.mjs` |

## feature.json

Campos vigentes: `name`, `order`, `title`, `description`, `status`,
`acceptance` e `issue` (opcional). Sus tipos y su significado están en
`docs/specs.md`, sección `feature.json`.

## Tests

- `node:test` y `node:assert/strict`. Un archivo por script.
- Cada test trabaja en un directorio temporal real (`fs.mkdtempSync`, repos git
  temporales incluidos); nada de mocks del filesystem.
- Los scripts se prueban como caja negra: se ejecutan con `spawnSync` y se
  verifica el código de salida y los mensajes.
