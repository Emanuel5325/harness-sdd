# Spec author — feature 13-remediacion-automatica-de-vulnerabilidades-y-cobertura-100-de-tests

**Resultado:** spec_ready

## Archivos escritos

En esta vuelta se aplica el pedido de cambio del humano sobre Q3: el registro de excepciones pasa a ser la lista de vulnerabilidades que no se pueden resolver por ahora, con un ciclo de vida completo.

- `specs/13-remediacion-automatica-de-vulnerabilidades-y-cobertura-100-de-tests/requirements.md`:
  - **Nuevos:** R70-R76, en la sección «Ciclo de vida de las excepciones». También tres términos del glosario: línea de parche disponible, línea de excepción sin vulnerabilidad (las dos juntas son las «líneas de excepción por retirar») y `./init.sh` de arranque.
  - **Modificados:**
    - R24: la línea de parche disponible termina en `: subir la versión y quitar la excepción`.
    - R27: la cita del registro explica el ciclo de vida.
    - R34 y R57: documentan R70 y el ciclo.
    - R35: la sección de `docs/protocol.md` incluye el ciclo.
    - R38: la `description` también copia las líneas de excepción por retirar.
    - R47: el leader indica que no hay versión que resuelva la vulnerabilidad y pide autorización para registrarla, explicando el ciclo.
    - R50: solo se añade una fila si `init` imprime la vulnerabilidad con la línea sin versión parcheada (R20).
  - **Tabla de cobertura:** una fila nueva para el pedido de cambio, y C4 ahora incluye R70.
- `specs/13-remediacion-automatica-de-vulnerabilidades-y-cobertura-100-de-tests/design.md`:
  - §5.4 nueva: el ciclo completo en cinco fases (detección, alta autorizada, revisión continua, disparo, subida y retirada).
  - Ajustes en §4.4, §5.1, §6.1, §6.3, §6.4, §8.1-§8.3, §9, §10 y §11.
  - §14-§16: alcance, cuatro alternativas descartadas nuevas (9-12) y riesgos nuevos.
  - §17: fixture `abz.md` y comprobación nueva V39. V14, V16, V22, V23, V28-V30, V34 y V37 ampliadas.
  - §18: Q10 parcialmente decidida y Q15-Q17 nuevas.
- `specs/13-remediacion-automatica-de-vulnerabilidades-y-cobertura-100-de-tests/tasks.md`: amplía T3, T6-T10, T15 y T17 y sus listas «Cubre». No hay tasks nuevas, así que la numeración T1-T17 no cambia.
- `specs/13-remediacion-automatica-de-vulnerabilidades-y-cobertura-100-de-tests/history.md`: entrada nueva en la Bitácora.
- `feature.json`: sin cambios, sigue en `spec_ready`.

### Cómo queda el ciclo pedido

| Fase | Requisitos | Cómo se verifica |
|------|------------|------------------|
| **Alta autorizada.** Solo para una vulnerabilidad sin versión parcheada. El leader se lo indica al humano y le pide autorización. Si la da (`decisión`), el criterio se añade a la feature de remediación y el `implementer` escribe la fila. | R47-R50 | V28, V29 |
| **Revisión continua.** Cada `init` con `audit` ejecutable (arranque, `--summary`, CI) evalúa cada fila contra el informe. Si sigue sin parche, no imprime nada. Si ya salió el parche, imprime la línea de parche disponible (R24). Si ya no coincide con ninguna vulnerabilidad alta o crítica, imprime la línea de excepción sin vulnerabilidad (R70, nueva). La línea de vencida (R32) no cambia. | R13, R24, R32, R70 | V14, V16, V17, V37, V39 |
| **Disparo.** En el `./init.sh` de arranque del leader, una línea de excepción por retirar inicia la remediación sin consultar al humano antes del alta. La puerta de aprobación del spec sigue en pie. En los demás `./init.sh`, el leader solo avisa y lo anota. | R71, R72 | V28 |
| **Subida y retirada.** La feature lleva el criterio «subir y quitar la excepción» o «quitar la excepción». El `implementer` sube con la regla de R42, borra solo esa fila y comprueba `init`. El `reviewer` revisa el `git diff` del registro, la versión elegida y `init`. | R73-R76 | V28-V30 |

**Cambio de Q10:** cuando sale la versión parcheada de una excepción, ya no basta con avisar: se sube la versión y se quita la fila. Q10 sigue abierta solo para la excepción vencida.

## Preguntas abiertas para el humano

**Aviso importante para el leader.** Mientras redactaba esta vuelta se añadieron a la «Sesión actual» de `history.md` estas intervenciones del humano:
- Q5: aclaración.
- Q8: pedido de cambio. La vulnerabilidad se corrige en la rama en curso, con un nuevo llamado al `spec_author`.
- Una aprobación condicional.
- Una decisión que acepta las propuestas de Q1, Q2, Q4, Q6, Q7, Q9, Q11, Q12 y Q14, y las dos lecturas de Q8.

El encargo de esta vuelta decía que esas preguntas seguían abiertas, así que **no las apliqué ni las doy por contestadas**. La de Q8 contradice R41, §8.4 y la alternativa descartada 8 del spec actual, y también la propuesta de Q15, que hoy deja la feature en curso en espera como Q8. Para aplicarlas hay que relanzar al `spec_author`.

| Q | Pregunta | Propuesta por defecto |
|---|----------|-----------------------|
| Q1 | El criterio C1 dice que el leader lanza al implementer, pero `CLAUDE.md` exige pasar por el `spec_author` y por la aprobación humana. ¿La feature de remediación pasa por todo el flujo SDD, o se salta el spec y la aprobación? | Todo el flujo (spec_author, aprobación humana, implementer, reviewer), también para la retirada de excepciones (R71). Para saltárselo, el leader tendría que poder escribir `requirements.md`. Eso obliga a cambiar `agent_write_paths` y la regla dura, y a hacer la prueba de guards con agentes reales (`design.md` §15.7). |
| Q2 | «La primera versión que no tenga vulnerabilidades»: ¿sin vulnerabilidades de ninguna severidad, o sin altas ni críticas? | Sin altas ni críticas, el mismo umbral de la auditoría. Rige también al subir una excepción cuyo parche ya salió (R74): el destino es esa versión, que nunca es menor que la versión parcheada del aviso. |
| Q3 | ¿Cómo deja `init` de contar las vulnerabilidades registradas? | Con un informe JSON normalizado que escribe el comando `audit` en `HARNESS_AUDIT_REPORT`. El pedido de cambio ya está aplicado sobre esta base. |
| Q4 | Una excepción vencida, ¿solo genera un aviso, o la vulnerabilidad vuelve a contar y `init` falla? | Solo un aviso (`[WARN]`), y la vulnerabilidad sigue sin contar. |
| Q5 | ¿La cobertura se comprueba con un comando `coverage` propio en `dev_commands`, o dentro del comando `test`? ¿Qué métricas? | Un comando `coverage` propio, que se ejecuta después de `test` y exige el 100% en todas las métricas que mida la herramienta. |
| Q6 | Si `test` ya está definido y `coverage` sigue en `tbd`, ¿`init` avisa o falla? | Avisa (`[WARN]`). |
| Q7 | ¿Se permite excluir código de la medición de cobertura? | No. |
| Q8 | Si se detecta una vulnerabilidad mientras se trabaja otra feature, ¿dónde se corrige? | En una rama propia creada desde `origin/main`; la feature en curso queda en espera. Ver el aviso de arriba: hay un pedido de cambio registrado que todavía no está aplicado. |
| Q9 | ¿El leader pregunta «¿harness o sistema?» al abrir una remediación? | No: siempre es del sistema. |
| Q10 | Ante el aviso de una excepción vencida, ¿el leader actúa solo? (La parte de la versión parcheada la decidió el pedido de cambio: se sube y se quita la fila.) | No. Solo se lo comunica al humano. |
| Q11 | ¿Qué se pone en «quién la aprobó»? | El nombre que dé el humano al aprobar, junto con el motivo y la fecha de revisión. |
| Q12 | Si la dependencia vulnerable es transitiva, ¿qué se sube? | La dependencia directa que la trae. Si no basta, se fuerza la versión con el mecanismo del gestor. |
| Q13 | Si la vulnerabilidad la introdujo la propia feature en curso, ¿se corrige ahí? | Sí. Si es ajena, el implementer termina `blocked` y el leader abre la remediación. |
| Q14 | ¿Cuándo una excepción aplica a una vulnerabilidad? | Cuando coinciden paquete, versión exacta y advisory. |
| Q15 (nueva) | ¿Cuándo inicia el leader la remediación por una línea de excepción por retirar (parche disponible o excepción sin vulnerabilidad), dado que `init` sigue en verde? | Solo en el `./init.sh` de arranque y sin consulta previa (R71); si hay una feature en curso, esta espera como en Q8. En los demás `./init.sh` del leader (por ejemplo, tras una promoción), solo avisa al humano y lo anota en `### Notas` (R72), para no cortar un flujo en marcha por algo que no bloquea. Alternativas: hacerlo en cualquier `./init.sh` fuera de un merge, o esperar a que termine la feature en curso. Si se aplica el pedido de cambio de Q8, esta propuesta se ajusta a él. |
| Q16 (nueva) | Si una fila del registro ya no coincide con ninguna vulnerabilidad alta o crítica de la auditoría (porque se subió por otra vía, se retiró el advisory o bajó la severidad), ¿se avisa y se quita? | Sí. `init` imprime un `[WARN]` (R70) y la remediación quita la fila (R73), para que el listado contenga solo vulnerabilidades sin resolver. Alternativa: no avisar y dejar la limpieza a mano (era lo que decía antes §14). |
| Q17 (nueva) | La línea de parche disponible, ¿solo avisa o hace fallar `init` y la CI? | Solo avisa (`[WARN]`), porque el criterio C4 dice «avisa». Además, un `[FAIL]` dejaría en rojo todas las ramas por una vulnerabilidad que el humano ya aceptó. La retirada la dispara el leader (R71). Riesgo: si nadie abre una sesión con el leader, la fila sigue en el registro (§16). Alternativa: `[FAIL]`, que garantiza la retirada vía CI. |

## Motivo del bloqueo (si aplica)

No aplica.
