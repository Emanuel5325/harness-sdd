# Requirements — harness_guard

> Feature `harness_guard` (`specs/harness_guard/feature.json`). Bloqueo del
> vibe coding en tres capas. Ver `docs/enforcement.md`.

## R1
CUANDO un agente distinto de `implementer` invoca `Edit`, `Write`, `MultiEdit`
o `NotebookEdit` sobre una ruta listada en `protected_paths` de `harness.json`,
el sistema DEBE bloquear la llamada con código de salida 2.

## R2
CUANDO el agente `implementer` modifica una ruta protegida, el sistema DEBE
permitir la llamada.

## R3
CUANDO un agente distinto de `implementer` ejecuta un comando `Bash` que
escribe en una ruta protegida (redirección, comando de escritura, `sed -i`,
`git restore/checkout/rm/mv` o script inline), el sistema DEBE bloquear la
llamada con código de salida 2.

## R4
SI la ruta afectada no está protegida o el comando es de solo lectura
ENTONCES el sistema NO DEBE bloquear la llamada.

## R5
CUANDO un subagente ejecuta `git commit`, el sistema DEBE bloquear la llamada.

## R6
CUANDO un subagente ejecuta `git push`, el sistema DEBE bloquear la llamada.

## R7
CUANDO la sesión principal ejecuta `git push`, el sistema DEBE pedir
confirmación al humano.

## R8
MIENTRAS la variable `HARNESS_BYPASS` vale `1`, el hook DEBE permitir la
llamada y registrarla en `progress/bypass/<session_id>.md`.

## R9
CUANDO se crea un commit que modifica rutas protegidas sin incluir cambios en
exactamente una feature con status `in_progress` o `done`, el pre-commit DEBE
rechazarlo.

## R10
CUANDO un pull request modifica rutas protegidas sin incluir una feature en
`done` con `process_reviewer.md` APPROVED, la CI DEBE fallar.

## R11
DONDE un commit del pull request incluye el trailer `Harness-Bypass: <razón>`,
la CI DEBE omitir el chequeo de R10.

## Trazabilidad con `acceptance` de `feature.json`

| Acceptance criterion | Cubierto por |
|----------------------|--------------|
| Rutas protegidas en harness.json | R1, R3 |
| Solo implementer modifica rutas protegidas | R1, R2, R3, R4 |
| Solo el leader commitea; subagentes sin commit ni push | R5, R6 |
| Push del leader con confirmación humana | R7 |
| Pre-commit | R9 |
| CI | R10 |
| Salida de emergencia | R8, R11 |
| Tests | R1–R11 |
