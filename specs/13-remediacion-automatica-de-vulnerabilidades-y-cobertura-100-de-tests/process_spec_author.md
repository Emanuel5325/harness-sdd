# Spec author — feature 13-remediacion-automatica-de-vulnerabilidades-y-cobertura-100-de-tests

**Resultado:** spec_ready

## Archivos escritos

- `specs/13-remediacion-automatica-de-vulnerabilidades-y-cobertura-100-de-tests/requirements.md`: R1-R69 en EARS. Incluye un glosario, la tabla que asigna cada criterio de aceptación a sus `R<n>` y la tabla de requisitos sustituidos o modificados de las features 7 y 10.
- `specs/13-remediacion-automatica-de-vulnerabilidades-y-cobertura-100-de-tests/design.md`: en 18 secciones, con la verificación reproducible V0-V38 en §17 y las decisiones en §18.
- `specs/13-remediacion-automatica-de-vulnerabilidades-y-cobertura-100-de-tests/tasks.md`: T1-T17, cada una con los `R<n>` que cubre.
- `specs/13-remediacion-automatica-de-vulnerabilidades-y-cobertura-100-de-tests/feature.json`: `status` cambiado a `spec_ready`.
- `specs/13-remediacion-automatica-de-vulnerabilidades-y-cobertura-100-de-tests/history.md`: entrada nueva en la Bitácora.

`./init.sh` sigue en verde con el spec escrito.

**Ámbito:** es del harness y no lleva tests. Cada `R<n>` se demuestra con una comprobación reproducible: proyectos simulados en una raíz temporal, porque hoy los comandos de `frontend/` y `backend/` están en `tbd`.

**Archivos de enforcement:** estos seis van por `draft/` y los promueve el humano:
- `scripts/init.mjs`
- `harness.json`
- `.github/workflows/harness.yml`
- `.claude/agents/leader.md`
- `.claude/agents/implementer.md`
- `.claude/agents/reviewer.md`

No cambian el guard, `harness_common.mjs`, `settings.json`, `protected_paths`, `agent_write_paths` ni `dev_dirs`. Por eso no hace falta la prueba de guards con agentes reales; sí el humo del hook después de la promoción.

**Decisión de fondo:** para que `init` pueda dejar de contar las vulnerabilidades registradas y avisar cuando haya un parche, el spec cambia el contrato de auditoría de la feature 10. Hasta ahora `init` solo miraba el código de salida del comando. Con el cambio:
- El comando `audit` escribe un informe JSON normalizado en la ruta que le pasa `init` en `HARNESS_AUDIT_REPORT`.
- `init` aplica el umbral (`high` y `critical`), las excepciones y los avisos.
- Cada proyecto pone un script adaptador propio, así `init` sigue sin nombrar herramientas de ningún stack.

Este cambio sustituye R9, R11, R12 y R60 de la feature 10 (ver la tabla final de `requirements.md`).

## Preguntas abiertas para el humano

| Q | Pregunta | Propuesta por defecto |
|---|----------|-----------------------|
| Q1 | El criterio C1 dice que el leader lanza al implementer, pero `CLAUDE.md` exige pasar por el `spec_author` y por la aprobación humana. ¿La feature de remediación pasa por todo el flujo SDD, o se salta el spec y la aprobación? | Todo el flujo (spec_author, aprobación humana, implementer, reviewer). Para saltárselo, el leader tendría que poder escribir `requirements.md`. Eso obliga a cambiar `agent_write_paths` y la regla dura, y a hacer la prueba de guards con agentes reales (`design.md` §15.7). |
| Q2 | «La primera versión que no tenga vulnerabilidades»: ¿sin vulnerabilidades de ninguna severidad, o sin altas ni críticas? | Sin altas ni críticas, el mismo umbral de la auditoría. Exigir que no tenga ninguna puede dejar sin candidata una versión que sí corrige la vulnerabilidad alta. |
| Q3 | ¿Cómo deja `init` de contar las vulnerabilidades registradas? | Con un informe JSON normalizado que escribe el comando `audit` en `HARNESS_AUDIT_REPORT`. Cambia el contrato de la feature 10 y cada proyecto necesita un script adaptador. Alternativa: pasar la lista de excepciones al comando y que filtre él; así `init` no podría avisar de las versiones parcheadas. |
| Q4 | Una excepción vencida, ¿solo genera un aviso o la vulnerabilidad vuelve a contar y `init` falla? | Solo un aviso (`[WARN]`), y la vulnerabilidad sigue sin contar. Es lo que dice el criterio. |
| Q5 | ¿La cobertura se comprueba con un comando `coverage` propio en `dev_commands`, o dentro del comando `test`? ¿Qué métricas? | Un comando `coverage` propio, que se ejecuta después de `test` y tiene su propia línea en `init`. Exige el 100% en todas las métricas que mida la herramienta (líneas, ramas, funciones y sentencias). |
| Q6 | Si `test` ya está definido y `coverage` sigue en `tbd`, ¿`init` avisa o falla? | Avisa (`[WARN]`), igual que con los demás `tbd`. Otra opción es fallar, para que la cobertura no se pueda aplazar. |
| Q7 | ¿Se permite excluir código de la medición de cobertura (comentarios de exclusión o patrones en la configuración)? | No. El implementer no puede excluir código ni medir menos, y el reviewer pide cambios si ve exclusiones nuevas. |
| Q8 | Si se detecta una vulnerabilidad mientras se trabaja otra feature, ¿dónde se corrige? | En una rama propia creada desde `origin/main`. La feature en curso queda en espera hasta que la remediación llega a `main` y se hace `/sync-main`. |
| Q9 | ¿El leader pregunta «¿harness o sistema?» al abrir una remediación? | No: siempre es del sistema. |
| Q10 | Ante el aviso de que ya salió un parche para una vulnerabilidad registrada, o de una excepción vencida, ¿el leader actúa solo? | No. Solo se lo comunica al humano, que decide si abre una remediación. |
| Q11 | ¿Qué se pone en «quién la aprobó»? | El nombre que dé el humano al aprobar. Junto con él, el leader le pide el motivo y la fecha de revisión. |
| Q12 | Si la dependencia vulnerable es transitiva, ¿qué se sube? | La dependencia directa que la trae. Si con eso no basta, se fuerza la versión con el mecanismo del gestor (p. ej. `overrides` o `resolutions`), y el implementer lo registra. |
| Q13 | Si la vulnerabilidad la introdujo la propia feature en curso (añadió la dependencia o cambió su versión), ¿se corrige ahí? | Sí, dentro de esa feature. Si la vulnerabilidad es ajena a la feature, el implementer termina `blocked` y el leader abre la remediación. |
| Q14 | ¿Cuándo una excepción aplica a una vulnerabilidad? | Cuando coinciden el paquete, la versión exacta y el advisory (CVE o id, sin distinguir mayúsculas). Si se sube la versión y sigue vulnerable, la excepción hay que volver a aprobarla. |

## Motivo del bloqueo (si aplica)

No aplica.
