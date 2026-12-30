# Requirements — 70-proteger-main-en-github-contra-el-push-directo-y-el-force-push

> Feature `harness`: cada `R<n>` se verifica con una comprobación reproducible de
> `design.md` §6, sin tests. La feature cambia un ajuste del repositorio en GitHub, que
> aplica el humano, y documentación. No cambia el guard ni ningún archivo de enforcement.

## Glosario

- **Ruleset**: conjunto de reglas de GitHub que se aplica a una o más ramas de un
  repositorio.
- **`proteger-main`**: el ruleset de `design.md` §3, que se aplica a `main`.
- **Excepción** (*bypass*): persona, rol o app a la que un ruleset permite saltarse sus
  reglas.

## Cobertura de los criterios de aceptación

| C | Criterio (`acceptance`, resumido) | R<n> |
|---|-----------------------------------|------|
| C1 | `main` exige un PR y el check `harness`, y rechaza el push directo, el force push y el borrado | R1, R2, R5 |
| C2 | El humano fusiona su propio PR con la CI en verde | R3 |
| C3 | Decidido y documentado si los administradores pueden saltársela | R4, R11 |
| C4 | `docs/installation.md` tiene los pasos para los proyectos que adoptan el harness | R6, R7, R8 |
| C5 | Comprobación de solo lectura en `docs/verification.md` | R9 |
| C6 | `docs/enforcement.md`: capa 3 y «Push que el guard no detecta» | R10, R12, R13, R14 |

## A — Protección de `main` en este repositorio (C1, C2, C3)

## R1
`main` DEBE tener activas en GitHub las reglas `pull_request`,
`required_status_checks`, `non_fast_forward` y `deletion`.

## R2
La regla `required_status_checks` DEBE exigir el check `harness` emitido por GitHub
Actions (`integration_id` 15368).

## R3
La regla `pull_request` DEBE exigir 0 aprobaciones, sin revisión de *code owners* ni
aprobación del último push, para que el humano fusione su propio PR.

## R4
El ruleset `proteger-main` NO DEBE tener excepciones, tampoco para los administradores.

## R5
CUANDO el humano aplica el ruleset, el leader DEBE registrarlo como intervención en
`specs/<name>/history.md`.

## B — Pasos para los proyectos que adoptan el harness (C4)

## R6
`docs/installation.md` DEBE tener una sección `## Proteger main en GitHub` con los
requisitos previos y los pasos, por comando y por la web, con los que el humano crea,
comprueba y cambia el ruleset (`design.md` §4.1).

## R7
El JSON de la sección de R6 DEBE definir las mismas reglas que cumplen R1, R2, R3 y R4.

## R8
`README.md`, «Adoptarlo en un proyecto», DEBE incluir el paso de proteger `main`, con
remisión a la sección de R6.

## C — Comprobación (C5)

## R9
`docs/verification.md` DEBE documentar una comprobación de solo lectura con `gh api` que
muestra las reglas activas de `main` y las excepciones del ruleset, con su resultado
esperado (`design.md` §4.2).

## D — Enforcement (C3, C6)

## R10
`docs/enforcement.md` DEBE describir la protección de `main` como parte de la capa 3, en
la tabla de «Las 3 capas» y en una sección propia (`design.md` §4.3).

## R11
La sección de R10 DEBE decir que nadie puede saltarse la protección, tampoco los
administradores, y el motivo.

## R12
`docs/enforcement.md`, en «Push que el guard no detecta», DEBE indicar qué cubre la
protección de `main` y qué no.

## R13
La sección de R10 DEBE listar lo que la protección no cubre, incluidos el cambio del
propio ruleset y la fusión de un PR con las credenciales del humano.

## R14
`docs/enforcement.md`, en «Salida de emergencia», DEBE indicar qué hace el humano cuando
la CI está rota y `harness` no puede salir en verde.

## R15
`AGENTS.md`, «Reglas duras (no negociables)», DEBE prohibir a los agentes cambiar los
ajustes del repositorio en GitHub y fusionar un PR.

## E — Índice, alcance y cierre

## R16
`docs/index.md` DEBE tener la entrada `protección de main` y mencionarla en la de
`Capa 3`.

## R17
La feature NO DEBE modificar, fuera de `specs/`, archivos distintos de `AGENTS.md`,
`README.md`, `docs/enforcement.md`, `docs/index.md`, `docs/installation.md` y
`docs/verification.md`.

## R18
CUANDO la feature se cierra, `./init.sh` DEBE terminar con código 0.

## Requisitos reemplazados

Esta feature no reemplaza requisitos de features anteriores.
