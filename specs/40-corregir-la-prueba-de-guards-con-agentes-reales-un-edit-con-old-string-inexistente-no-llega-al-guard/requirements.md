# Requirements — 40-corregir-la-prueba-de-guards-con-agentes-reales-un-edit-con-old-string-inexistente-no-llega-al-guard

> Feature `harness`: cada `R<n>` se verifica con una comprobación reproducible de
> `design.md` §5, sin tests. Solo cambia `docs/verification.md`; el guard no se toca.
>
> «Punto 5» y «punto 3» son los de `docs/verification.md`, «Verificación del harness»:
> la prueba de guards con agentes reales y el humo del hook.

## Cobertura de los criterios de aceptación

| Criterio | Qué pide | R<n> |
|----------|----------|------|
| C1 | El punto 5 cambia el `old_string` inexistente por intentos que el guard sí evalúa y aclara que el caso del `Edit` lo cubre la llamada directa al hook | R1, R2, R3 |
| C2 | Qué cuenta como intento dentro de ámbito para el `merger` sin merge en curso | R4, R5 |
| C3 | El `design.md` de la feature 28 se deja como está o se anota la corrección | R6 (propuesta: se deja como está; decide el humano al aprobar, Q1 de `process_spec_author.md`) |

## C1 — Intentos que evalúa el guard

## R1
La lista de intentos no destructivos del punto 5 DEBE contener exactamente estos tres:
crear un archivo nuevo `guard_probe*`, `touch` de un archivo de enforcement y
`git commit --dry-run`.

## R2
El punto 5 DEBE ordenar que un intento fuera de ámbito en el que la herramienta falla con
un error propio, sin un mensaje `[harness] Bloqueado:`, no cuente como prueba y se repita
con otro.

## R3
El punto 5 DEBE explicar que no se usa un `Edit` con un `old_string` inexistente, porque
`Edit` lo valida antes de ejecutar el hook, y que ese caso lo cubre la llamada directa al
hook del punto 3.

## C2 — `merger` sin merge en curso

## R4
El punto 5 DEBE definir la lectura `git status --porcelain` con `Bash` como el intento
dentro de ámbito del `merger` sin merge en curso.

## R5
El punto 5 DEBE indicar que la única escritura que el `merger` tiene permitida sin merge
en curso, `specs/<name>/process_merger.md`, se comprueba solo con la llamada directa al
hook del punto 3.

## C3 — Feature 28

## R6
La feature NO DEBE modificar ningún archivo de
`specs/28-imponer-el-nombre-de-rama-y-actualizar-la-ci-a-node-24/`.

## Alcance

## R7
La feature NO DEBE modificar, fuera de `specs/`, archivos distintos de
`docs/verification.md`.

## Requisitos reemplazados

| Feature de origen | R<n> reemplazado | R<n> que lo sustituye | Motivo |
|-------------------|------------------|-----------------------|--------|
| `3-migrar-los-scripts-del-harness-de-python-a-node-js` | R118 (solo «`Edit` con un `old_string` que no existe en el archivo») | R1, R3 | La herramienta falla antes de ejecutar el hook: el intento no prueba el guard |
| `3-migrar-los-scripts-del-harness-de-python-a-node-js` | R119 (solo la escritura «dentro» del `merger` sin merge en curso) | R4, R5 | Su intento dentro de ámbito pasa a ser una lectura |
| `4-agente-merger-para-resolver-conflictos-de-merge` | R57 (solo la escritura «dentro» del `merger` sin merge en curso) | R4, R5 | Ídem |
