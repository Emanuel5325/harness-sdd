# Spec author — feature 68-prohibir-volver-lint-o-format-a-tbd-para-evitar-su-fail

**Resultado:** spec_ready

Son dos cambios de texto: un párrafo en `docs/verification.md` y una sección corta en
`.claude/agents/reviewer.md`, citada desde el paso 5 de su protocolo. `reviewer.md` es un
archivo de enforcement: va por draft y el humano tiene que promoverlo.

## Archivos escritos

- `requirements.md`: R1-R3.
- `design.md`: textos exactos (§3), alternativas (§4) y comprobaciones (§5).
- `tasks.md`: T1-T3.
- `feature.json`: `status` pasa a `spec_ready`.
- `history.md`: entrada de la Bitácora.

## Requisitos reemplazados

ninguno

## Preguntas abiertas para el humano

| Q | Pregunta | Propuesta por defecto |
|---|----------|-----------------------|
| Q1 | ¿Se añade la prohibición también a `.claude/agents/implementer.md`? El issue no lo pide, pero ahí están las de `audit` y `coverage`, y el protocolo del `implementer` no le manda leer `docs/verification.md` entero: llega a «Linter y formato» por la remisión de `<entrada de dev_dirs>docs/conventions.md`. | No: el spec se limita a los dos archivos del issue. Si se quiere, es una viñeta más en la misma promoción (cambiarían R3 y las tasks). |

## Motivo del bloqueo (si aplica)

No aplica.
