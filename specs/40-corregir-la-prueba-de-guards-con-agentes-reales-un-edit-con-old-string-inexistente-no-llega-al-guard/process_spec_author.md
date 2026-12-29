# Spec author — feature 40-corregir-la-prueba-de-guards-con-agentes-reales-un-edit-con-old-string-inexistente-no-llega-al-guard

**Resultado:** spec_ready

Solo cambia el punto 5 de `docs/verification.md`. No es un archivo de enforcement: no hay
draft ni promoción.

## Archivos escritos

- `requirements.md`: R1-R7.
- `design.md`: qué evalúa hoy el guard (§1), texto actual y nuevo del punto 5 (§3),
  alternativas (§4) y comprobaciones (§5).
- `tasks.md`: T1-T3.
- `feature.json`: `status` pasa a `spec_ready`.
- `history.md`: entrada de la Bitácora.

## Requisitos reemplazados

- `3-migrar-los-scripts-del-harness-de-python-a-node-js` R118 (solo el `Edit` con un `old_string` que no existe)
- `3-migrar-los-scripts-del-harness-de-python-a-node-js` R119 (solo la escritura «dentro» del `merger` sin merge en curso)
- `4-agente-merger-para-resolver-conflictos-de-merge` R57 (solo la escritura «dentro» del `merger` sin merge en curso)

## Preguntas abiertas para el humano

| Q | Pregunta | Propuesta por defecto |
|---|----------|-----------------------|
| Q1 | El criterio 3 deja la decisión abierta: ¿el `design.md` de la feature 28 se deja como está o se anota la corrección? | Se deja como está (R6). El pre-commit y la CI rechazan una rama que toca la carpeta de otra feature, así que anotarlo exigiría saltarse esa regla. El defecto ya consta en el `process_reviewer.md` y en la Bitácora de la 28. |
| Q2 | ¿El intento dentro de ámbito del `merger` sin merge en curso es la lectura `git status --porcelain`? | Sí (R4). Su única escritura permitida es `process_merger.md`, y ningún agente puede borrarlo después. Esa escritura se comprueba llamando al hook directamente, sin crear el archivo (R5). |
| Q3 | El criterio 1 cita «V10», que es una etiqueta de la feature 28. ¿Vale citar en su lugar el punto 3 (humo del hook), que es lo que V10 ejecuta? | Sí (R3): `docs/verification.md` se copia a otros proyectos, donde «V10» no significa nada. |
| Q4 | R2 no está literalmente en el issue: un intento solo cuenta como bloqueado si aparece `[harness] Bloqueado:`; si falla la herramienta, se repite con otro. ¿Se incluye? | Sí: es lo que pide la historia («que un resultado correcto demuestre que el guard bloquea») y evita el mismo error con otra herramienta. |

## Motivo del bloqueo (si aplica)

No aplica.
