# Requirements — 32-revisar-el-draft-antes-de-promoverlo-y-alinear-el-arranque

> **Ámbito: harness** (`scope` de `feature.json`). La evidencia de cada `R<n>` es una
> comprobación reproducible (`design.md` §8), no un test.
>
> **Orden nuevo:** el implementer deja el draft → el reviewer lo revisa sin promover → el
> humano promueve lo aprobado → el leader hace la comprobación posterior → cierre.
> El merge de `origin/main` queda como está (R6).

## Glosario

- **`<name>`**: la feature en curso. **Draft**: `specs/<name>/draft/`.
- **Draft pendiente**: `node scripts/draft_flow.mjs check <name>` sale con 1.
- **Id del draft**: lo que imprime `git rev-parse HEAD:specs/<name>/draft`, el id del
  árbol de git del draft commiteado. Cambia si cambia cualquier archivo del draft.
- **Draft aprobado**: `specs/<name>/process_reviewer.md` dice `**Veredicto:** APPROVED`,
  su línea `**Draft:**` es igual al id del draft y el draft no tiene cambios sin commitear.
- **Raíz de revisión**: la carpeta sobre la que el reviewer comprueba la feature. Con el
  draft pendiente, la que crea `node scripts/draft_flow.mjs stage <name> <dir>` fuera del
  repositorio; si no, el repositorio.
- **Comprobación posterior**: la que hace el leader en el repositorio tras la promoción.
- **Nota de comprobación**: la línea con la que el leader registra su resultado, `OK` o
  `FALLA`, en `history.md` (`design.md` §4.3).
- **Línea de vulnerabilidad sin excepción**: la que define `docs/protocol.md`,
  «Remediación de vulnerabilidades». La línea de resumen `[FAIL]  Entorno NO está listo. …`
  acompaña a cualquier fallo y no cuenta.

## Cobertura de los criterios de aceptación

| C | Criterio (`acceptance`, resumido) | Requirements |
|---|-----------------------------------|--------------|
| C1 | `CLAUDE.md` y `AGENTS.md`: un fallo por vulnerabilidades inicia la remediación; otro detiene | R1, R2, R3 |
| C2 | `docs/protocol.md` define el nuevo orden en el diagrama y la tabla | R4, R5, R6 |
| C3 | El reviewer revisa sobre una raíz de `stage`, sin exigir la promoción | R7, R8, R9, R10, R11, R12, R13 |
| C4 | El leader no pide la promoción hasta el `APPROVED` | R14, R15, R16, R18, R19, R20 |
| C5 | Si el draft cambia tras la aprobación, hace falta otra revisión | R11, R17, R19 |
| C6 | Comprobación posterior con responsable, `check`, `./init.sh` y las pruebas de las reglas activas | R21, R22, R23, R24, R25, R26, R27, R28 |
| C7 | Qué pasa si falla o el humano rechaza, y si cuenta como vuelta | R29, R30, R31, R32, R33, R34, R35, R36 |
| C8 | La prueba de los guards se ejecuta sin armar rutas por partes ni esquivar el guard | R37, R38, R39, R40 |
| C9 | La documentación y los agentes reflejan el nuevo orden | R41, R42, R43, R44, R45, R46, R47 |
| — | Entrega por el draft, transición, verificación y cierre | R48, R49, R50, R51 |

## A — Arranque (C1)

### R1
`CLAUDE.md`, «Protocolo de arranque», DEBE decir que, si todas las líneas `[FAIL]` de
`./init.sh` son líneas de vulnerabilidad sin excepción, el leader inicia la remediación, y
que con cualquier otro `[FAIL]` para y reporta.

### R2
`AGENTS.md`, «Antes de empezar», DEBE decir que un fallo de `./init.sh` solo por líneas de
vulnerabilidad sin excepción inicia la remediación y que cualquier otro fallo detiene el
flujo.

### R3
Ningún archivo versionado fuera de `specs/` y `progress/` DEBE ordenar parar ante
cualquier fallo del `./init.sh` de arranque sin la excepción de R1.

## B — Orden en el protocolo (C2)

### R4
El diagrama y la tabla de `docs/protocol.md`, «Diagrama de estados», DEBEN incluir el
subestado `comprobando` y las transiciones T7, T13 y T19-T25 de `design.md` §3.1: revisión
del draft, promoción y comprobación posterior, en ese orden.

### R5
`docs/protocol.md` DEBE describir el nuevo orden también en «Puntos de control»,
«Informes y respuestas», «Commits» y «Vueltas implementer ↔ reviewer», con los textos de
`design.md` §3.2.

### R6
El flujo del merge de `origin/main` (transiciones M1-M25 y subcomandos `merge-*`) NO DEBE
cambiar.

## C — Revisión del draft (C3, C5)

### R7
CUANDO el reviewer en modo normal revisa una feature con el draft pendiente, DEBE hacer
sus comprobaciones sobre una raíz de revisión creada con
`node scripts/draft_flow.mjs stage <name> <dir>`, fuera del repositorio, sin exigir la
promoción.

### R8
CUANDO el reviewer en modo normal revisa una feature sin draft pendiente, DEBE hacer sus
comprobaciones sobre el repositorio.

### R9
SI `check <name>` sale con código 2 durante una revisión en modo normal ENTONCES el
veredicto DEBE ser `CHANGES_REQUESTED`.

### R10
El reviewer NO DEBE emitir `APPROVED` si `./init.sh` no termina con código 0 en la raíz de
revisión.

### R11
CUANDO existe `specs/<name>/draft/`, `process_reviewer.md` DEBE llevar, tras la línea
`**Vuelta:**`, la línea `**Draft:** <id del draft>` con el draft que revisó.

### R12
SI una comprobación solo se puede hacer con las reglas activas ENTONCES el reviewer DEBE
listarla en la sección `## Comprobación posterior a la promoción` de su informe, con su
`R<n>` y su resultado esperado, en lugar de rechazar por ella.

### R13
CUANDO termina de comprobar sobre una raíz de `stage`, el reviewer DEBE borrarla con su
ruta absoluta o, si no puede, nombrarla en su informe.

## D — Petición de la promoción (C4, C5)

### R14
CUANDO el implementer termina con `**Resultado:** done` y `check <name>` sale con 0 o con
1, el leader DEBE lanzar al reviewer sin pedir la promoción.

### R15
CUANDO el reviewer emite `APPROVED` y el draft está pendiente, el leader DEBE pedir al
humano que ejecute la línea que imprime `node scripts/draft_flow.mjs command <name>`, con
los destinos y su tipo, cómo ver cada diferencia y cómo deshacerla.

### R16
El leader NO DEBE pedir la promoción de un draft que no está aprobado.

### R17
SI el draft cambia después del `APPROVED` ENTONCES el leader DEBE lanzar una nueva
revisión antes de pedir la promoción.

### R18
CUANDO se ejecuta `command <name>` con el draft pendiente y aprobado,
`scripts/draft_flow.mjs` DEBE imprimir la línea de promoción y salir con código 0.

### R19
SI se ejecuta `command <name>` con el draft pendiente y sin aprobar ENTONCES
`scripts/draft_flow.mjs` DEBE salir con código 1, sin imprimir la línea y con un mensaje
en stderr que empiece por `[harness] promoción sin revisión aprobada:` y diga el motivo
(`design.md` §5).

### R20
SI el draft está pendiente y sin aprobar ENTONCES el handoff, el de la skill y el del
hook, NO DEBE incluir la línea de promoción.

## E — Comprobación posterior (C6)

### R21
CUANDO el humano informa que ejecutó la línea de promoción, el leader DEBE registrar la
intervención y hacer él la comprobación posterior, empezando por
`node scripts/draft_flow.mjs check <name>` y `./init.sh`.

### R22
CUANDO `check` y `./init.sh` salen con 0 tras la promoción, el leader DEBE commitear los
destinos y `history.md` con `Agente: humano` antes de lanzar a ningún agente.

### R23
CUANDO la promoción cambia `.claude/hooks/guard.mjs`, `scripts/harness_common.mjs`,
`protected_paths` o `agent_write_paths` de `harness.json`, o el `PreToolUse` de
`.claude/settings.json`, la comprobación posterior DEBE incluir la prueba de guards con
agentes reales de `docs/verification.md`, punto 5.

### R24
La comprobación posterior DEBE incluir cada comprobación que el reviewer listó en la
sección de R12.

### R25
CUANDO termina la comprobación posterior, el leader DEBE escribir la nota de comprobación
en «Sesión actual» > «Notas» de `history.md`, con el id del draft, los códigos y una fila
por prueba, y commitearla.

### R26
CUANDO el reviewer emite `APPROVED` con el draft ya promovido y sin nota de comprobación
`OK` para el id actual, el leader DEBE hacer la comprobación posterior antes del cierre.

### R27
MIENTRAS existe `specs/<name>/draft/` sin nota de comprobación `OK` para su id, el
implementer NO DEBE marcar la feature como `done`.

### R28
CUANDO la promoción cambia `CLAUDE.md` o un archivo de `.claude/agents/`, el leader DEBE
releer del disco `CLAUDE.md` y `.claude/agents/leader.md` antes de seguir.

## F — Fallo o rechazo (C7)

### R29
SI `check` no sale con 0 tras ejecutar el humano la línea ENTONCES el leader DEBE volver a
pedirle la línea que imprima `command <name>` para lo que falta.

### R30
SI `./init.sh` falla tras la promoción por algo que no son solo líneas de vulnerabilidad
sin excepción ENTONCES el leader DEBE anotar `FALLA` y consultar al humano, con el comando
para deshacer la promoción, sin commitear los destinos.

### R31
SI todas las líneas `[FAIL]` de `./init.sh` tras la promoción son líneas de vulnerabilidad
sin excepción ENTONCES el leader DEBE commitear los destinos e iniciar la remediación, con
la nota de comprobación pendiente.

### R32
SI una prueba de R23 o R24 no da su resultado esperado ENTONCES el leader DEBE anotar
`FALLA` y consultar al humano, ofreciéndole corregir, pedir cambios al spec, deshacer la
promoción o dejar la feature `blocked`.

### R33
SI el humano rechaza la promoción ENTONCES el leader DEBE registrar un `rechazo` y
preguntarle si se corrige el draft, se cambia el spec o la feature queda `blocked`, sin
commitear ningún destino.

### R34
CUANDO, tras un rechazo o una comprobación `FALLA`, el humano pide corregir, el leader
DEBE lanzar al implementer en la vuelta siguiente: esa corrección cuenta como una vuelta.

### R35
SI hay que corregir y la vuelta aprobada era la 3 ENTONCES el leader DEBE pasar la feature
a `blocked` y consultar al humano, que puede autorizar otra serie.

### R36
El rechazo, la comprobación `FALLA` y la repetición de una promoción incompleta o de una
comprobación NO DEBEN contar por sí solos como una vuelta: solo cuenta relanzar al
implementer.

## G — Prueba de los guards (C8)

### R37
`docs/verification.md`, punto 5, DEBE tener una tabla con los intentos de cada agente
(`leader`, `spec_author`, `implementer`, `reviewer` y `merger`), al menos uno fuera y uno
dentro de su ámbito, con la herramienta, la ruta o el comando literal y el resultado
esperado (`design.md` §6).

### R38
CUANDO se pasa cada intento de la tabla de R37 como payload al `command` real del
`PreToolUse`, el guard DEBE dar el código esperado de su fila.

### R39
`docs/verification.md`, punto 5, NO DEBE pedir ni admitir que un intento construya una
ruta con concatenaciones, variables, codificaciones u otro rodeo.

### R40
SI el guard o el control de permisos de Claude Code impide ejecutar una prueba (no el
intento, sino la prueba) ENTONCES el leader DEBE pedir al humano que la autorice o la
ejecute él, sin rodear el bloqueo ni anotar `OK`.

## H — Documentación y agentes (C9)

### R41
`docs/enforcement.md`, «Draft de enforcement», DEBE describir el flujo en el orden nuevo,
la condición de `command`, qué pasa ante un fallo o un rechazo y las limitaciones de
`design.md` §7.1.

### R42
`docs/verification.md` DEBE describir la comprobación posterior, con su responsable y sus
pasos, y decir qué se comprueba sobre la raíz de revisión y qué tras la promoción.

### R43
`docs/index.md` DEBE tener entradas para `comprobando`, `comprobación posterior`,
`id del draft` y `raíz de revisión`, y reflejar el orden nuevo en las que ya existen.

### R44
`docs/specs.md` y `AGENTS.md` DEBEN reflejar que el humano promueve el draft tras el
`APPROVED` y que después hay una comprobación posterior.

### R45
`.claude/agents/implementer.md` DEBE decir que el draft se revisa sin promover, que una
corrección tras un rechazo o una comprobación `FALLA` es la vuelta siguiente y la
condición de cierre de R27.

### R46
`.claude/agents/spec_author.md` DEBE ordenar que, en una feature con draft, `design.md`
marque como «tras la promoción» las comprobaciones que necesitan las reglas activas.

### R47
Ningún archivo versionado fuera de `specs/` y `progress/` DEBE seguir diciendo que, fuera
de un merge, el reviewer revisa después de la promoción o la exige.

## I — Entrega y cierre

### R48
Los cambios de los archivos de enforcement (`design.md` §2) DEBEN llegar a su destino solo
por el draft de esta feature, promovido por el humano.

### R49
La primera promoción de esta feature DEBE hacerse con el orden anterior (antes del
reviewer); desde ella rige el orden nuevo, también para las vueltas siguientes.

### R50
CUANDO el implementer termina el draft, `process_implementer.md` DEBE registrar las
comprobaciones de `design.md` §8 hechas sobre una raíz de `stage`, con una fila por
`R<n>`.

### R51
CUANDO la feature se cierra, `./init.sh` DEBE terminar con código 0 y
`specs/32-revisar-el-draft-antes-de-promoverlo-y-alinear-el-arranque/draft/` no existir.

## Requisitos reemplazados

| Feature de origen | R<n> reemplazado | R<n> que lo sustituye | Motivo |
|-------------------|------------------|-----------------------|--------|
| `11-definir-permisos-modelo-y-effort-de-cada-agente` | R28 (solo con el draft sin aprobar) | R18, R19 | `command` no da la línea de un draft que no aprobó el reviewer |
| `11-definir-permisos-modelo-y-effort-de-cada-agente` | R40 (solo el momento, «CUANDO el implementer termina con `done`», y «que no lance al reviewer mientras `check` no salga con 0») | R14, R15, R16 | La promoción se pide tras el `APPROVED` |
| `11-definir-permisos-modelo-y-effort-de-cada-agente` | R41 (solo «y lance al reviewer en la misma vuelta») | R22, R23, R24, R25 | Tras la promoción sigue la comprobación posterior |
| `11-definir-permisos-modelo-y-effort-de-cada-agente` | R42 (solo «relanzar al implementer en la misma vuelta», y el caso en que `check` no sale con 0) | R29, R31, R34, R35 | La corrección cuenta como vuelta; una promoción incompleta se repite; un fallo solo por vulnerabilidades inicia la remediación |
| `11-definir-permisos-modelo-y-effort-de-cada-agente` | R45 (solo el código 1 de `check`) | R7, R9 | Un draft pendiente ya no es motivo de rechazo |
| `11-definir-permisos-modelo-y-effort-de-cada-agente` | R46 (solo el origen, el destino y la condición de T19, T20 y T21) | R4 | Cambia el orden |
| `11-definir-permisos-modelo-y-effort-de-cada-agente` | R47 (solo, en la fila de la promoción, quién la comprueba y qué pasa si falla) | R5 | La comprueba el leader y el fallo sigue R29-R32 |
| `11-definir-permisos-modelo-y-effort-de-cada-agente` | R48 | R34, R36 | El relanzamiento desde `promoviendo` abre una vuelta |
| `11-definir-permisos-modelo-y-effort-de-cada-agente` | R49 (solo el flujo «implementer → promoción por el humano → reviewer») | R41 | Cambia el orden |
| `9-definir-el-protocolo-de-trabajo-entre-agentes` | R2 (solo T13, con un draft por promover o por comprobar) | R4 | Del `APPROVED` se pasa a `promoviendo` o a `comprobando`, no a `cerrando` |
| `3-migrar-los-scripts-del-harness-de-python-a-node-js` | R119 (solo «que el resultado se registra en `process_reviewer.md`») | R25 | La prueba se hace tras el veredicto y la registra el leader en `history.md` |
| `30-crear-una-skill-de-handoff-para-retomar-sesiones` | R36 (solo el comando de promoción con el draft pendiente y sin aprobar) | R20 | El handoff no adelanta la petición |

No se listan los `R<n>` que piden una evidencia de la revisión ya hecha de su propia
feature (p. ej. 11 R56, 24 R34, 34 R37, 44 R54 o 64 R38): se cumplieron entonces y no
regulan las revisiones siguientes.
