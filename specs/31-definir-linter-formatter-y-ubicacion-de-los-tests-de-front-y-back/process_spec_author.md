# Spec author — feature 31-definir-linter-formatter-y-ubicacion-de-los-tests-de-front-y-back

**Resultado:** spec_ready

## Archivos escritos

- `requirements.md`: R1-R35, que cubren los siete criterios del issue.
- `design.md`: decisiones, cambios en `scripts/init.mjs`, `harness.json` y la CI, textos de los
  documentos, verificación y alternativas descartadas.
- `tasks.md`: T1-T12. T1-T3 van por el draft de enforcement: el humano tendrá que promoverlo.
- `feature.json` (`spec_ready`) e `history.md` (entrada de la Bitácora).

## Qué se propone

- **Comandos:** cada proyecto declara `lint` y `format` en `harness.json` > `dev_commands`, hoy
  en `tbd`. `init` los ejecuta tras los tests y la cobertura y antes de la auditoría, y falla si
  hay errores. La CI ya ejecuta `init`, así que corre lo mismo.
- **Herramientas:** no se elige ninguna. Dependen del stack, que sigue por definir.
- **Documentos:** los `docs/conventions.md` de `frontend/` y `backend/` recogen el linter, el
  formatter, la ubicación de los tests y el registro de vulnerabilidades pendientes. La cobertura
  del 100% ya estaba.

## Comprobaciones hechas

- Un prototipo de los cambios de `scripts/init.mjs` y `harness.json`, en un clon fuera del
  repositorio, pasa los 13 casos de `design.md` §6. Con la versión actual solo pasa el caso de
  regresión (L10), como se espera.
- El `init.mjs` nuevo con el `harness.json` actual falla: por eso los archivos del draft se
  promueven juntos.

## Requisitos reemplazados

- `7-estructurar-los-proyectos-con-frontend-y-backend` R8 (solo la decisión pendiente)
- `7-estructurar-los-proyectos-con-frontend-y-backend` R16 (solo la decisión pendiente)
- `13-remediacion-automatica-de-vulnerabilidades-y-cobertura-100-de-tests` R3 (solo la lista de claves)
- `13-remediacion-automatica-de-vulnerabilidades-y-cobertura-100-de-tests` R6 (solo el orden)
- `13-remediacion-automatica-de-vulnerabilidades-y-cobertura-100-de-tests` R11
- `13-remediacion-automatica-de-vulnerabilidades-y-cobertura-100-de-tests` R12 (solo el número de avisos)

## Preguntas abiertas para el humano

| Q | Pregunta | Propuesta por defecto |
|---|----------|-----------------------|
| Q1 | ¿`init` solo comprueba el formato o también lo corrige? | Solo comprueba. Corrige el `implementer`, con el comando que registre cada proyecto. Si `init` corrigiera, modificaría código desde la CI y desde agentes que no pueden escribirlo, y la CI daría por bueno un commit mal formateado. |
| Q2 | ¿La ubicación de los tests se define ahora (A) o en la primera feature de la app (B)? En la feature 7 decidiste dejarla para esa primera feature. | A: `frontend/tests/` y `backend/tests/`. Si la herramienta elegida después exige otra ubicación, esa feature te propone el cambio. Con B, los criterios 5 y 6 del issue pasan a esa feature y se retiran R22-R26 (en los `docs/conventions.md` queda la decisión pendiente). |
| Q3 | ¿`init` debe fallar si a un proyecto le falta declarar `lint` o `format`? | Sí, como con los demás comandos; `tbd` basta para que no falle. Un proyecto que ya use el harness tendrá que añadir las dos claves al actualizarlo. |

## Motivo del bloqueo (si aplica)

No aplica.
