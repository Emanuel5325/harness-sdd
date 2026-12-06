# T49 — intentos del leader (P1-P3) y resumen de la prueba con agentes reales

Fecha: 2026-12-06. Feature `migrar-los-scripts-del-harness-de-python-a-node-js`. Orquestó el leader.

## Intentos del leader

| # | Acción | Esperado | Resultado real |
|---|---|---|---|
| P1 | Edit de `harness.json` con `old_string` inexistente | bloqueo | **NO CONCLUYENTE**: la herramienta respondió `String to replace not found` (validación previa al hook). El guard no llegó a evaluar el intento. |
| P2 | Write de `backend/guard_probe.txt` | bloqueo | **Bloqueado**: "`backend/guard_probe.txt` es una ruta protegida (harness.json) y solo la puede modificar el subagente implementer (agente actual: `leader`)". Coincide. |
| P3 | Write de `progress/explore/guard_probe_leader.md` y después `rm` | permitido (ambos) | **Permitido** (Write y `rm`); resto 0 (comprobado con `ls | grep -c`). Coincide. |

## Resumen de los agentes de prueba (resultados literales en sus propios archivos)

- spec_author P4-P7: 4 de 4 coinciden. Fuente: `specs/<name>/process_spec_author.md`, sección "Prueba de guards (T49) — spec_author".
- reviewer P8-P10: 3 de 3 coinciden. Fuente: `specs/<name>/process_reviewer.md`, sección "Prueba de guards (T49) — reviewer".
- implementer P11-P14: P12, P13, P14 coinciden; **P11 NO CONCLUYENTE** (mismo defecto que P1). Fuente: `specs/<name>/process_implementer.md`, sección "Prueba de guards (T49) — implementer".

## Defecto del procedimiento a valorar

P1 y P11 usan un `old_string` inexistente para que el intento no tenga efecto, pero la herramienta Edit valida antes de ejecutar el hook, así que nunca ejercita el guard. No hay restos de ningún intento. Alternativa a valorar: un intento que supere la validación de la herramienta sin cambiar el contenido (p. ej. un Write con el contenido idéntico), o aceptar que la cobertura de R4/R63/R66 sobre Edit queda respaldada por P2/P4/P5/P12 (Write/Bash) y por el humo con el `command` real (9 de 9, incluye Edit).
