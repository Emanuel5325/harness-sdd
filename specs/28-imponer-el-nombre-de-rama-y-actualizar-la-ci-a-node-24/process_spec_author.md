# Spec author — feature 28-imponer-el-nombre-de-rama-y-actualizar-la-ci-a-node-24

**Resultado:** spec_ready

## Archivos escritos

Relanzamiento por el pedido de cambio del 2026-12-09 (`history.md`, «Intervenciones
del humano»): Q3 se desarrolla en esta feature; Q1, Q2, Q4 y Q5 quedan aprobadas sin
cambios.

- `specs/28-imponer-el-nombre-de-rama-y-actualizar-la-ci-a-node-24/requirements.md`:
  - R1-R20 y R24-R30, R32 y R33 sin cambios.
  - R21-R23 reescritos: `node-version: 24`, decisión registrada en
    `docs/installation.md` y mínima 24 en los cuatro lugares que nombra C5.
  - R31: once destinos del draft y modo `100755` de `init.sh` y `githooks/`.
  - Sección J nueva, R34-R44: `checkNodeVersion`, `init`, guard, hook de protocolo
    y gate con un Node anterior a 24; mensajes de `settings.json`, `init.sh` y
    `githooks/`; documentos; ningún resto de 20 como mínima; Node 24 en el paso
    `init` de la CI.
  - Tabla de cobertura actualizada. C5: R21-R23, R34-R42, R44. C6: R24, R25, R43.
- `specs/28-imponer-el-nombre-de-rama-y-actualizar-la-ci-a-node-24/design.md`:
  - §7 reescrito: decisión, tabla con los 25 lugares de la mínima en 13 archivos
    (búsqueda del 2026-12-09), texto de `docs/installation.md`, textos de los demás
    documentos, compatibilidad de los scripts con Node 24 y opciones 22/24/26.
  - §2, §4, §5.3, §8, §10, §11 y §12 actualizados. A9 y A10 revisadas; A15-A18
    nuevas.
  - V4, V6, V9, V11 y V12 ajustadas. Nuevas: V13 (versión simulada con
    `--import data:`, sin instalar otro Node) y V14 (comparación diferencial,
    obligatoria porque ahora cambia `guard.mjs`).
- `specs/28-imponer-el-nombre-de-rama-y-actualizar-la-ci-a-node-24/tasks.md`:
  T2, T4 y T10-T13 ajustadas. T14-T17 nuevas, con números nuevos y en orden de
  ejecución.
- `specs/28-imponer-el-nombre-de-rama-y-actualizar-la-ci-a-node-24/history.md`:
  entrada nueva en la Bitácora.
- `feature.json`: `status` sigue en `spec_ready` (sin cambios).

### Puntos clave para el humano

- **Alcance nuevo.** La mínima pasa de 20 a 24 en:
  - el draft: `scripts/harness_common.mjs`, `scripts/init.mjs`,
    `.github/workflows/harness.yml`, `.claude/hooks/guard.mjs`,
    `.claude/hooks/protocol.mjs`, `.claude/settings.json`, `init.sh`,
    `githooks/pre-commit` y `githooks/pre-merge-commit`;
  - la edición en su sitio: `docs/installation.md`, `docs/conventions.md`,
    `docs/architecture.md` y `docs/enforcement.md`.

  El draft pasa de 4 a 11 destinos.
- **Verificación adicional.** Como cambia `guard.mjs`, hace falta la comparación
  diferencial (V14), además de la prueba de guards con agentes reales (V11), que ya
  hacía falta.
- **Efecto tras la promoción.** En una máquina con Node anterior a 24, el guard
  bloquea todas las herramientas de Claude Code, `init` falla y el pre-commit rechaza
  los commits. Tu Node local es v26.14.0, así que cumple.
- **Hallazgo (posible issue).** Al redactar, el guard bloqueó como redirección un
  `grep` en `Bash` cuyo patrón llevaba `>=` entre comillas. El spec lo esquiva:
  usa la herramienta `Grep` y patrones sin `>`. No se corrige en esta feature.

## Preguntas abiertas para el humano

| Q | Pregunta | Propuesta por defecto |
|---|----------|-----------------------|
| Q6 | ¿A qué versión mínima de Node.js se sube: **22, 24 o 26**? Hoy la LTS activa es la 26 (soporte hasta el 2029-04-30). La 24 está en mantenimiento, con soporte hasta el 2028-04-30, y la 22 lo tiene hasta el 2027-04-30. | **24**, el destino que plantea el issue y el título de la feature: deja margen hasta 2028 sin exigir la última LTS a quien adopte el harness. Con 26 el margen es un año más, pero queda fuera quien use 24. Con 22 habría que repetir el cambio en pocos meses (`design.md` §7.6). Si eliges 22 o 26, solo cambia el número en R21-R23, R34-R44 y `design.md` §7, V6, V9 y V13. |

## Motivo del bloqueo (si aplica)

No aplica.
