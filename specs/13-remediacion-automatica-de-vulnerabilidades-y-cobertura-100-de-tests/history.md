# Historia — 13-remediacion-automatica-de-vulnerabilidades-y-cobertura-100-de-tests

> Bitácora de la feature `13-remediacion-automatica-de-vulnerabilidades-y-cobertura-100-de-tests`. La sección **Sesión actual** refleja el
> trabajo en curso y se vacía (vuelve a esta plantilla) al cerrar la sesión.
> La sección **Bitácora** es append-only: solo se añaden entradas al final.

## Sesión actual

- **Agente:** leader
- **Inicio:** 2026-12-08

### Plan

Fase de spec (spec_author) → puerta de aprobación humana.

### Notas

- 2026-12-08 — leader: create `13_remediacion-automatica-de-vulnerabilidades-y-cobertura-100-de-tests` desde `origin/main` (22a114e)
- 2026-12-08 — leader: terminó spec_author — specs/13-remediacion-automatica-de-vulnerabilidades-y-cobertura-100-de-tests/process_spec_author.md
- 2026-12-08 — leader: terminó spec_author — specs/13-remediacion-automatica-de-vulnerabilidades-y-cobertura-100-de-tests/process_spec_author.md (ciclo de excepciones; Q5, Q8 y las propuestas aceptadas quedan para otra vuelta; nuevas Q15-Q17)

### Intervenciones del humano

- 2026-12-08 — decisión — agente: leader — comenzar la feature del issue #13; es un desarrollo del harness (no del código del sistema)
- 2026-12-08 — pedido de cambio — agente: leader — (Q3) si `init` encuentra una vulnerabilidad sin versión que la resuelva, se le indica al humano y este autoriza darla de alta en un listado en `backend/docs` o `frontend/docs` de vulnerabilidades irresolubles por ahora; se siguen revisando hasta que exista una versión que la resuelva, y entonces se sube a la versión del parche y se quita la entrada del listado
- 2026-12-08 — aclaración — agente: leader — (Q5) tener en cuenta que hay librerías de test que generan automáticamente la revisión de coverage
- 2026-12-08 — pedido de cambio — agente: leader — (Q8) una vulnerabilidad detectada durante otra feature se corrige en la rama en curso, incluida en un nuevo llamado al spec_author para que verifique si se puede resolver o debe entrar en el listado de vulnerabilidades pendientes de `backend/` o `frontend/`
- 2026-12-08 — aprobación — agente: leader — condicional: «si no quedan preguntas luego de la vuelta del spec_author, dejo mi aprobación»
- 2026-12-08 — decisión — agente: leader — «con respecto a las preguntas que no respondí, acepto las propuestas»: Q1, Q2, Q4, Q6, Q7, Q9, Q11, Q12 y Q14, y las dos lecturas de Q8 planteadas por el leader (la feature vuelve a `spec_ready` y espera aprobación; sin feature en curso, feature de remediación propia)

### Próximo paso

Puerta de aprobación humana: aprobar el spec o pedir cambios (Q1-Q14).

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
