# Spec author — feature 13-remediacion-automatica-de-vulnerabilidades-y-cobertura-100-de-tests

**Resultado:** spec_ready

## Archivos escritos

Esta vuelta aplica las tres intervenciones de la «Sesión actual» que quedaron pendientes: la aclaración sobre Q5, el pedido de cambio sobre Q8 y la decisión que acepta las propuestas.

- `specs/13-remediacion-automatica-de-vulnerabilidades-y-cobertura-100-de-tests/requirements.md`:
  - **Nuevos:** R77-R83 (cobertura medida por el comando `test`) y R84-R95 (remediación en la rama en curso). En el glosario: cobertura medida por `test`, remediación y criterio de remediación, feature en curso, versión de destino.
  - **Reescritos por Q8:** R37, R38, R40-R50, R71 y R73-R76. R39 ajustado.
  - **Ajustados por Q5:** R2, R4, R5, R6, R9, R51, R52, R56, R57, R59 y R62.
  - **Cabecera y tablas:** la cabecera dice qué está decidido y qué sigue abierto. La tabla de cobertura suma una fila por Q5 y otra por Q8. La de requisitos sustituidos suma R2, R62 y R86 de la feature 9 y dos filas de `docs/specs.md`.
  - Ya no hay marcas `(Q13)`.
- `specs/13-remediacion-automatica-de-vulnerabilidades-y-cobertura-100-de-tests/design.md`:
  - §3.1 nuevo: las dos formas de medir la cobertura.
  - §8 reescrito en siete apartados: detección, dónde va la remediación, criterios de remediación, incorporación a la feature en curso, verificación del `spec_author`, consulta en la puerta y encaje con el protocolo.
  - §5.3, §5.4, §6.1, §6.2, §6.4, §9, §10, §11 y §13-§16 actualizados. El draft pasa a tener siete destinos (se suma `spec_author.md`) y `docs/specs.md` se edita en su sitio.
  - §15: alternativas nuevas, entre ellas la rama propia de la propuesta original de Q8 y una segunda feature en la misma rama.
  - §17: V40-V45 nuevas; V5, V28-V30, V34 y V36 ajustadas.
  - §18: cada pregunta con su estado.
- `specs/13-remediacion-automatica-de-vulnerabilidades-y-cobertura-100-de-tests/tasks.md`:
  - Ampliadas: T1, T2, T4, T7-T12, T15 y T17.
  - Nuevas: T18 (draft de `spec_author.md`) y T19 (`docs/specs.md`). Llevan números nuevos y en el archivo van antes de T15, que es su orden de ejecución.
  - No había tasks marcadas `[x]`.
- `specs/13-remediacion-automatica-de-vulnerabilidades-y-cobertura-100-de-tests/history.md`: entrada nueva en la Bitácora. La «Sesión actual» no se tocó.
- `feature.json`: sin cambios, sigue en `spec_ready`.

Comprobado con un script en el scratchpad: R1-R95 sin huecos ni duplicados, y cada `R<n>` aparece en alguna task, en alguna comprobación V y en la tabla de cobertura.

### Cómo se aplicó cada intervención

**Q5 (aclaración).** `coverage` admite tres valores:
- Un comando propio: se ejecuta después de `test`, como antes.
- `"test"`: el comando de tests ya falla por debajo del 100%. `init` lo ejecuta una sola vez y no ejecuta nada por `coverage`. Sus líneas lo dicen: `tests en verde y cobertura al 100%` o `los tests fallaron o la cobertura no llega al 100%`, y con `tbd` sale una única línea `[WARN]` de «tests y cobertura».
- `"tbd"`.

En los dos primeros casos `init` y la CI fallan sin el 100%. La forma queda declarada en `harness.json` (que promueve el humano) y en `<d>docs/conventions.md`.

Para que un `test` sin control de cobertura no pase por uno que sí lo tiene:
- El `implementer` solo declara `"test"` si el comando falla bajo el 100%, y deja como evidencia la configuración del umbral (R82).
- El `reviewer` lo comprueba (R83).
- Declarar `"test"` sin umbral cuenta como anti-patrón (R52).
- `init` no lee la configuración de la herramienta, porque se acoplaría a un stack.

**Q8 (pedido de cambio).** Con una feature en curso (la de la rama actual, en `pending`, `spec_ready`, `in_progress` o `blocked`), el leader no crea otra feature ni otra rama:
1. Espera a que termine el subagente que siga en curso.
2. Añade los criterios de remediación al final del `acceptance` de la feature y copia las líneas de `init` en sus notas.
3. Pasa la feature a `spec_ready` si estaba en `in_progress` (T18) o en `blocked` (T16), y commitea sin trailer.
4. Relanza al `spec_author`.

El `spec_author` consulta en modo de solo lectura los datos del gestor de paquetes y decide, para cada vulnerabilidad:
- La **versión de destino**: la primera sin vulnerabilidades altas ni críticas o, si no existe, la menor en la que solo quedan vulnerabilidades sin parche. Redacta un `R<n>` con esa versión y deja la evidencia en `design.md`.
- Si en esa versión queda alguna vulnerabilidad sin parche, redacta el `R<n>` de registrarla y añade a su informe la pregunta de autorización. Así, la consulta del criterio C2 ocurre en la puerta del spec, con el dato ya comprobado.

Después:
- La aprobación lleva trailer y abre una serie nueva de vueltas.
- Sin la `decisión` del humano con los ocho datos, no hay `in_progress` (R95).
- El implementer sube a la versión que fija el spec. Si `./init.sh` muestra una línea que el spec no cubre, termina `blocked` y el leader vuelve a incorporar la remediación. Ya no importa si la dependencia la añadió la propia feature, así que Q13 queda sin objeto.
- Sin feature en curso, el leader da de alta una feature de remediación propia en su rama desde `origin/main`. Vale también para el parche de una excepción ya registrada.

**Excepción a «una feature a la vez».** La regla dice «como mucho una feature `in_progress` por rama/sesión». La interpreté como «cada rama trabaja una sola feature», con esta excepción: una remediación iniciada con una feature en curso se incorpora al spec de esa feature, en su rama (R87). La regla de una sola `in_progress` no cambia: la remediación nunca crea una segunda feature en la rama, y así el pre-commit, que exige exactamente una feature `in_progress` o `done`, sigue funcionando.

**Encaje con el protocolo.** No hay estados nuevos. T16 y T18 también las provoca el leader al incorporar una remediación (R89), y la tabla «Commits» de `docs/protocol.md` suma la fila de ese commit. Se modifican R2, R62 y R86 de la feature 9; están en la tabla de requisitos sustituidos.

**Decisión.** Quedan decididas, con la propuesta aceptada: Q1, Q2, Q3 (informe JSON como base, con el ciclo de vida del pedido de cambio), Q4, Q6, Q7, Q9, Q10 (excepción vencida: solo se avisa), Q11, Q12 y Q14. Q5 y Q8 quedan decididas por sus intervenciones.

## Preguntas abiertas para el humano

Solo siguen abiertas Q15, Q16 y Q17. El spec sigue la propuesta por defecto de cada una.

| Q | Pregunta | Propuesta por defecto |
|---|----------|-----------------------|
| Q15 | ¿Cuándo inicia el leader la remediación por una línea de excepción por retirar (parche disponible o excepción sin vulnerabilidad), si `init` sigue en verde? | **Ajustada a Q8.** Solo en el `./init.sh` de arranque y sin consulta previa (R71). Si hay una feature en curso, se incorpora a su spec, que vuelve a `spec_ready` desde `in_progress` o `blocked`, como en Q8. Si no la hay, se da de alta una feature de remediación propia. En los demás `./init.sh` del leader (por ejemplo, tras una promoción), solo avisa y lo anota en `### Notas` (R72), para no devolver a `spec_ready` una feature en mitad de un flujo por algo que no bloquea. Alternativas: (a) con una feature en curso, no interrumpirla por un `[WARN]` y esperar a que termine (la feature propia saldría en el siguiente arranque sin feature en curso); (b) iniciarla en cualquier `./init.sh` fuera de un merge. |
| Q16 | Si una fila del registro ya no coincide con ninguna vulnerabilidad alta o crítica de la auditoría (se subió por otra vía, se retiró el advisory o bajó la severidad), ¿se avisa y se quita? | Sí. `init` imprime un `[WARN]` (R70) y la remediación quita la fila (R73), para que el listado contenga solo vulnerabilidades sin resolver. Alternativa: no avisar y dejar la limpieza a mano. |
| Q17 | La línea de parche disponible, ¿solo avisa o hace fallar `init` y la CI? | Solo avisa (`[WARN]`), porque el criterio C4 dice «avisa» y un `[FAIL]` dejaría en rojo todas las ramas por una vulnerabilidad que el humano ya aceptó. La retirada la inicia el leader (R71). Riesgo: si nadie abre una sesión con el leader, la fila sigue en el registro (§16). Alternativa: `[FAIL]`, que garantiza la retirada vía CI. |

## Motivo del bloqueo (si aplica)

No aplica.
