# Requirements — 47-resolver-en-el-guard-las-rutas-absolutas-de-git-bash

> **Ámbito: harness.** La evidencia de cada `R<n>` es una comprobación reproducible
> (`docs/verification.md`, «Verificación del harness»), no un test.
>
> **Estado de partida** (medido el 2026-12-29 con el `command` real de `PreToolUse`
> sobre el guard de `9b64a56`): se **permiten** los 25 casos de escritura indebida con la
> forma de Git Bash que se probaron, 23 en `Bash`, uno en `Write` y uno en `PowerShell`
> (`design.md` §5, K01-K25).

## Cobertura de los criterios de aceptación

| C | Criterio (`acceptance`) | Requirements |
|---|-------------------------|--------------|
| C1 | Con el destino `/<unidad>/<ruta de la raíz>/…` en `Bash`, el guard aplica rutas protegidas, `agent_write_paths` y la regla de scope como con `<UNIDAD>:/…` | R1-R7 |
| C2 | El humo del punto 3 de `docs/verification.md` incluye los dos casos pedidos | R8, R9 |
| C3 | La comparación diferencial con caso de control no tiene otras regresiones | R10, R11 |
| — | Transversales: documentación, draft de enforcement y verificación | R12-R16 |

## Glosario

- **Ruta de Git Bash:** en Windows, una ruta absoluta cuyo primer segmento, una vez
  resueltos `.`, `..` y las `/` repetidas, es una sola letra, sin distinguir
  mayúsculas: la unidad. `/g/a/b` es `G:/a/b`.
- **`<raíz>`:** la ruta de la raíz del repositorio sin la unidad. Con la raíz en
  `G:/a/b`, `/<unidad>/<raíz>` es `/g/a/b`.
- **Bloquea / permite:** el guard sale con código 2 / 0 para esa llamada.
- **Guard anterior:** `.claude/hooks/guard.mjs` y `scripts/harness_common.mjs` del
  commit `git merge-base origin/main HEAD` (hoy `e5029da`).
- **Corpus:** la tabla de `design.md` §5.

## A — Resolución de la ruta (C1)

### R1
CUANDO el guard evalúa en Windows un destino de escritura de `Bash` que es una ruta de
Git Bash, el guard DEBE resolverlo a la misma ruta relativa a la raíz que la forma
`<UNIDAD>:/…` de esa ruta.

### R2
CUANDO un agente que no puede escribir una ruta protegida la usa como destino en `Bash`
con su ruta de Git Bash (también el `implementer` con un archivo de enforcement), el
guard DEBE bloquear la llamada.

### R3
CUANDO el destino de `Bash`, escrito como ruta de Git Bash, está dentro del repositorio
y fuera de la lista `agent_write_paths` del agente, el guard DEBE bloquear la llamada.

### R4
CUANDO el destino de `Bash`, escrito como ruta de Git Bash, está fuera de lo que admite
la regla de scope de la feature de la rama, el guard DEBE bloquear la llamada con un
mensaje que contiene `regla de scope`.

### R5
CUANDO la ruta de Git Bash de un destino está fuera del repositorio, o está dentro y el
agente la puede escribir según R2-R4, el guard DEBE permitir la llamada.

### R6
CUANDO la ruta de `Edit`, `Write`, `MultiEdit` o `NotebookEdit`, o un destino de
escritura de `PowerShell`, tiene en Windows la forma de una ruta de Git Bash, el guard
DEBE decidir como con la forma `<UNIDAD>:/…` de esa ruta.

### R7
MIENTRAS el guard se ejecuta en un sistema que no es Windows, el guard DEBE resolver
`/<letra>/…` como una ruta absoluta corriente, sin traducirla a una unidad.

## B — Humo del hook (C2)

### R8
`docs/verification.md`, punto 3, en la tabla «Casos obligatorios del guard: texto
citado…», DEBE incluir las filas de `design.md` §4.2, entre ellas
`touch /<unidad>/<raíz>/frontend/guard_probe.txt` del `reviewer` (2) y
`echo x > /<unidad>/<raíz>/README.md` del `leader` (2).

### R9
`docs/verification.md`, punto 3, en la tabla «Casos obligatorios del guard: scope de la
feature», DEBE incluir la fila de `design.md` §4.2 con una ruta de Git Bash.

## C — Sin regresiones (C3)

### R10
CUANDO el guard nuevo evalúa un caso del corpus, DEBE dar el código de su columna
«Nuevo».

### R11
CUANDO el `reviewer` emite su veredicto, `process_reviewer.md` DEBE registrar la
comparación diferencial de `design.md` §6.2, con los controles bloqueados por el guard
anterior, el total de casos, la lista de diferencias y ninguna regresión (anterior 2,
nuevo 0).

## D — Documentación, draft y verificación

### R12
`docs/enforcement.md` DEBE describir cómo resuelve el guard las rutas de Git Bash, con
el texto de `design.md` §4.1.

### R13
`docs/enforcement.md`, en «Limitaciones conocidas», DEBE listar las otras formas de
Git Bash que el guard no reconoce, con el texto de `design.md` §4.1.

### R14
El cambio de `scripts/harness_common.mjs` DEBE hacerse por el draft de enforcement, que
promueve el humano, sin que ningún agente modifique el archivo en su sitio.

### R15
CUANDO el `reviewer` emite su veredicto, `process_reviewer.md` DEBE registrar, tras la
promoción, el humo completo del guard (casos obligatorios y filas E1-E44 del «Catálogo
de copias», cada uno con su resultado esperado) y la prueba con agentes reales de
`design.md` §6.3.

### R16
CUANDO la feature se cierra, `./init.sh` DEBE terminar con código 0 y sin la carpeta
`specs/47-resolver-en-el-guard-las-rutas-absolutas-de-git-bash/draft/`.

## Requisitos reemplazados

Esta feature no reemplaza requisitos de features anteriores.
