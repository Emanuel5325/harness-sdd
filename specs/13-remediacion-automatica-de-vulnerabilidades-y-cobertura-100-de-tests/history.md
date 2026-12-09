# Historia — 13-remediacion-automatica-de-vulnerabilidades-y-cobertura-100-de-tests

> Bitácora de la feature `13-remediacion-automatica-de-vulnerabilidades-y-cobertura-100-de-tests`. La sección **Sesión actual** refleja el
> trabajo en curso y se vacía (vuelve a esta plantilla) al cerrar la sesión.
> La sección **Bitácora** es append-only: solo se añaden entradas al final.

## Sesión actual

- **Agente:** implementer
- **Inicio:** 2026-12-08

### Plan

Las tasks T1..T19 de `specs/13-remediacion-automatica-de-vulnerabilidades-y-cobertura-100-de-tests/tasks.md` (vuelta 1/3; T18 y T19 antes de T15; T17 es del reviewer).

### Notas

- 2026-12-08 — leader: create `13_remediacion-automatica-de-vulnerabilidades-y-cobertura-100-de-tests` desde `origin/main` (22a114e)
- 2026-12-08 — leader: terminó spec_author — specs/13-remediacion-automatica-de-vulnerabilidades-y-cobertura-100-de-tests/process_spec_author.md
- 2026-12-08 — leader: terminó spec_author — specs/13-remediacion-automatica-de-vulnerabilidades-y-cobertura-100-de-tests/process_spec_author.md (ciclo de excepciones; Q5, Q8 y las propuestas aceptadas quedan para otra vuelta; nuevas Q15-Q17)
- 2026-12-08 — leader: terminó spec_author — specs/13-remediacion-automatica-de-vulnerabilidades-y-cobertura-100-de-tests/process_spec_author.md (aplicadas Q5, Q8 y las propuestas aceptadas; abiertas solo Q15-Q17)
- 2026-12-08 — leader: terminó spec_author — specs/13-remediacion-automatica-de-vulnerabilidades-y-cobertura-100-de-tests/process_spec_author.md (R96-R99, listado `pending-vulnerabilities.md`; sin preguntas abiertas)
- 2026-12-08 — leader: se cumple la aprobación condicional del humano («apruebo si no hay más preguntas») → `in_progress`
- 2026-12-08 — leader: resume `13_remediacion-automatica-de-vulnerabilidades-y-cobertura-100-de-tests`, `origin/main` en 22a114e
- 2026-12-08 — implementer: T1-T16, T18 y T19 hechas (T17 es del reviewer); draft de siete archivos de enforcement pendiente de promoción; detalle en `process_implementer.md`
- 2026-12-08 — leader: terminó implementer — specs/13-remediacion-automatica-de-vulnerabilidades-y-cobertura-100-de-tests/process_implementer.md
- 2026-12-08 — leader: resume `13_remediacion-automatica-de-vulnerabilidades-y-cobertura-100-de-tests`, `origin/main` en 22a114e; la promoción del draft sigue pendiente (siete destinos)
- 2026-12-08 — leader: vuelta 1/3 — APPROVED — specs/13-remediacion-automatica-de-vulnerabilidades-y-cobertura-100-de-tests/process_reviewer.md
- 2026-12-08 — leader: resume `13_remediacion-automatica-de-vulnerabilidades-y-cobertura-100-de-tests`, `origin/main` en 22a114e; cierre por el implementer

### Intervenciones del humano

- 2026-12-08 — decisión — agente: leader — comenzar la feature del issue #13; es un desarrollo del harness (no del código del sistema)
- 2026-12-08 — pedido de cambio — agente: leader — (Q3) si `init` encuentra una vulnerabilidad sin versión que la resuelva, se le indica al humano y este autoriza darla de alta en un listado en `backend/docs` o `frontend/docs` de vulnerabilidades irresolubles por ahora; se siguen revisando hasta que exista una versión que la resuelva, y entonces se sube a la versión del parche y se quita la entrada del listado
- 2026-12-08 — aclaración — agente: leader — (Q5) tener en cuenta que hay librerías de test que generan automáticamente la revisión de coverage
- 2026-12-08 — pedido de cambio — agente: leader — (Q8) una vulnerabilidad detectada durante otra feature se corrige en la rama en curso, incluida en un nuevo llamado al spec_author para que verifique si se puede resolver o debe entrar en el listado de vulnerabilidades pendientes de `backend/` o `frontend/`
- 2026-12-08 — aprobación — agente: leader — condicional: «si no quedan preguntas luego de la vuelta del spec_author, dejo mi aprobación»
- 2026-12-08 — decisión — agente: leader — «con respecto a las preguntas que no respondí, acepto las propuestas»: Q1, Q2, Q4, Q6, Q7, Q9, Q11, Q12 y Q14, y las dos lecturas de Q8 planteadas por el leader (la feature vuelve a `spec_ready` y espera aprobación; sin feature en curso, feature de remediación propia)
- 2026-12-08 — decisión — agente: leader — «acepto Q15, Q16 y Q17»
- 2026-12-08 — pedido de cambio — agente: leader — verificar que `init.sh` falla la primera vez que se descubre la vulnerabilidad y que después o se resuelve subiendo a una versión sin vulnerabilidad o queda a la espera del fix en el listado de `backend/` y `frontend/`; en opinión del humano el listado debería llamarse `pending-vulnerabilities.md`
- 2026-12-08 — aprobación — agente: leader — condicional: «apruebo si no hay más preguntas» tras aplicar ese cambio
- 2026-12-08 — pedido de cambio — agente: leader — el listado se queda como `ignored-vulnerabilities.md` (deja sin efecto el renombre a `pending-vulnerabilities.md`); el resto del pedido anterior sigue
- 2026-12-08 — aclaración — agente: leader — «o pending-vulnerabilities.md también está correcto»: sirve cualquiera de los dos nombres; el leader deja `pending-vulnerabilities.md`, que el spec_author ya está aplicando
- 2026-12-08 — pedido de cambio — agente: leader — el humano se ausenta; al concluir el proceso, generar un handoff para continuar después
- 2026-12-08 — decisión — agente: leader — retomar la feature desde el handoff
- 2026-12-08 — aprobación — agente: leader — «ya están copiados los archivos, revisalos»: el humano ejecutó la promoción del draft (siete destinos) y pide revisarlos

### Próximo paso

El implementer cierra la feature (`done`); después, push y PR solo si el humano confirma.

## Bitácora

### 2026-12-08 — 13-remediacion-automatica-de-vulnerabilidades-y-cobertura-100-de-tests (importada del issue #13)
- **Agente:** leader (import-issue).
- **Cambios:** alta de la feature en `pending` importada del issue #13.
- **Próximo:** el leader lanza el `spec_author`.

### 2026-12-08 — 13-remediacion-automatica-de-vulnerabilidades-y-cobertura-100-de-tests (spec)
- **Agente:** spec_author.
- **Cambios:** `requirements.md` (R1-R69 en EARS, con la tabla de requisitos sustituidos de las features 7 y 10), `design.md` (cobertura como comando `coverage`, auditoría con informe normalizado por `HARNESS_AUDIT_REPORT`, registro `<d>docs/ignored-vulnerabilities.md`, flujo de remediación, reglas del implementer y del reviewer, draft de los seis archivos de enforcement, verificación V0-V38) y `tasks.md` (T1-T17); `status` → `spec_ready`.
- **Preguntas abiertas:** Q1-Q14 en `process_spec_author.md`; el spec sigue la propuesta por defecto de cada una.
- **Próximo:** puerta de aprobación humana.

### 2026-12-08 — 13-remediacion-automatica-de-vulnerabilidades-y-cobertura-100-de-tests (spec: pedido de cambio sobre las excepciones)
- **Agente:** spec_author.
- **Cambios:** ciclo de vida de las excepciones según el pedido de cambio del humano: alta solo autorizada y para vulnerabilidades sin versión parcheada (R47 y R50 modificados), revisión en cada `init` (R24 con texto nuevo; R70 nuevo: excepción sin vulnerabilidad), y subida a la versión parcheada con retirada de la fila (R71-R76 nuevos: disparo en el `./init.sh` de arranque del leader, criterios de la feature de remediación, reglas del implementer y del reviewer); R27, R34, R35, R38 y R57 ampliados. `design.md`: §5.4 nuevo, §4.4, §6, §8-§11 y §14-§18 ajustados, V39 nueva. `tasks.md`: T3, T6-T10, T15 y T17 ampliadas, sin tasks nuevas. `status` sigue en `spec_ready`.
- **Preguntas abiertas:** según el encargo de esta vuelta, Q1-Q9 y Q11-Q14 siguen abiertas; Q10 queda abierta solo para la excepción vencida; nuevas Q15-Q17. Las intervenciones sobre Q5 (aclaración), Q8 (pedido de cambio) y la decisión que acepta propuestas, registradas en la «Sesión actual» mientras se redactaba esta vuelta, **no están aplicadas** (ver `process_spec_author.md`).
- **Próximo:** el leader decide si relanza al `spec_author` con esas intervenciones antes de la puerta de aprobación.

### 2026-12-08 — 13-remediacion-automatica-de-vulnerabilidades-y-cobertura-100-de-tests (spec: Q5, Q8 y propuestas aceptadas)
- **Agente:** spec_author.
- **Cambios:** aclaración de Q5: cobertura con un comando `coverage` propio o con `coverage: "test"` cuando el comando de tests ya falla bajo el 100% (R77-R83 nuevos; R2, R4, R6, R9, R51, R52, R56, R57, R59 y R62 ajustados). Pedido de cambio de Q8: con una feature en curso, la remediación se incorpora a su spec en la rama actual (vuelve a `spec_ready` desde `in_progress` o `blocked`) y el `spec_author` fija la versión de destino o pide registrar la excepción, con la consulta al humano en la puerta; sin feature en curso, feature de remediación propia; excepción escrita a «una feature a la vez» en `docs/specs.md` y T16/T18 ampliadas en `docs/protocol.md` (R84-R95 nuevos; R37, R38, R40-R50, R71 y R73-R76 reescritos; Q13 sin objeto). `design.md`: §3.1 nuevo, §8 reescrito (§8.1-§8.7), §9-§11 y §13-§18 actualizados, siete destinos de draft (se añade `spec_author.md`), V40-V45 nuevas. `tasks.md`: T1, T2, T4, T7-T12, T15 y T17 ampliadas; T18 y T19 nuevas. Q1-Q12 y Q14 marcadas como decididas. `status` sigue en `spec_ready`.
- **Preguntas abiertas:** Q15 (propuesta ajustada a Q8), Q16 y Q17.
- **Próximo:** puerta de aprobación humana.

### 2026-12-08 — 13-remediacion-automatica-de-vulnerabilidades-y-cobertura-100-de-tests (spec: salidas del `[FAIL]` y nombre del listado)
- **Agente:** spec_author.
- **Cambios:** Q15, Q16 y Q17 marcadas como decididas (propuestas aceptadas). Pedido de cambio del humano: `init` falla desde que descubre una vulnerabilidad alta o crítica sin excepción, tenga o no versión parcheada, y solo deja de fallar subiendo a una versión sin ella o anotándola, autorizada y sin versión que la resuelva, en el listado. R96 nuevo (el `[FAIL]` se repite en cada ejecución, sin estado), R97 (el `implementer` solo usa esas dos salidas y tiene prohibidas las demás), R98 y R99 (el `reviewer` comprueba con el diff cada salida, las filas añadidas y los cambios del `audit`, de su script y de `dev_dirs`); R27, R34, R35, R44 (auditoría antes y después del cambio) y R49 ajustados. Listado renombrado a `<d>docs/pending-vulnerabilities.md`, con la nota en `requirements.md` de que C3 decía `ignored-vulnerabilities.md`; terminología «listado de vulnerabilidades pendientes» en lugar de «registro de excepciones» y título y sección de la plantilla nuevos, sin cambiar el comportamiento. `design.md`: §5.5 nuevo (salidas, lo que no saca del `[FAIL]` y lo que `init` no distingue), §17.1 nuevo con V46 (de punta a punta con `./init.sh` y un gestor simulado) y V47; §8.6, §9, §10, §11, §15, §16 y §18 actualizados. `tasks.md`: T3, T6, T7, T9, T10, T11, T15 y T17 ampliadas, sin tasks nuevas. `status` sigue en `spec_ready`.
- **Preguntas abiertas:** ninguna.
- **Próximo:** puerta de aprobación humana.
