# Spec author — feature 13-remediacion-automatica-de-vulnerabilidades-y-cobertura-100-de-tests

**Resultado:** spec_ready

## Archivos escritos

Esta vuelta aplica tres intervenciones del humano: la decisión «acepto Q15, Q16 y Q17», el pedido de cambio sobre las salidas del `[FAIL]` y el nombre del listado.

En la «Sesión actual» hay además dos notas posteriores sobre el nombre. Primero el humano pidió volver a `ignored-vulnerabilities.md`; después aclaró que `pending-vulnerabilities.md` también es correcto, y el leader se queda con ese. El spec usa `pending-vulnerabilities.md` y deja escrito ese recorrido.

- `specs/13-remediacion-automatica-de-vulnerabilidades-y-cobertura-100-de-tests/requirements.md`:
  - **Cabecera:** Q15-Q17 decididas. Un párrafo nuevo con el pedido de cambio. Dice expresamente que el criterio C3 llamaba al listado `ignored-vulnerabilities.md` y que el nombre lo cambió el humano. Las filas C2 y C3 de la tabla de cobertura lo repiten, y se añade una fila para el pedido de cambio.
  - **Sección nueva «Salidas de una línea de vulnerabilidad sin excepción»:**
    - R96 (`init`): mientras la vulnerabilidad siga sin excepción, cada ejecución imprime el `[FAIL]` de R19 o R20 y sale con 1, sin estado entre ejecuciones.
    - R97 (`implementer.md`): solo dos salidas. Prohíbe en concreto cambiar el `audit`, cambiar el script de auditoría, quitar `<d>` de `dev_dirs`, quitar o sustituir la dependencia sin un `R<n>` que lo pida, y anotar una vulnerabilidad que ya tiene versión parcheada.
    - R98 (`reviewer.md`): comprueba que cada línea de la «Auditoría antes del cambio» y de los criterios se resolvió por una de las dos salidas. También que cada fila añadida al listado tiene su `R<n>` y su `decisión`, y que no produce la línea de parche disponible.
    - R99 (`reviewer.md`): `CHANGES_REQUESTED` si se pone el `audit` en `tbd`, si se quita una entrada de `dev_dirs`, si se tocan filas del listado fuera de R76, o si un cambio del `audit` o de su script hace desaparecer líneas.
  - **Ajustados:**
    - R27: la plantilla explica las dos salidas.
    - R34 y R35: los documentos describen las dos salidas.
    - R44: `./init.sh` antes y después del cambio, en «Auditoría antes del cambio» y «Auditoría tras el cambio».
    - R49: con un `rechazo`, el leader le dice al humano que `init` sigue fallando.
  - **Terminología:** `ignored-vulnerabilities.md` pasa a `pending-vulnerabilities.md`, «registro de excepciones» a «listado de vulnerabilidades pendientes», y el título de la plantilla a «Vulnerabilidades pendientes de parche». «Excepción» se conserva: es la palabra de C3 y C4 y describe bien la autorización para no contar una vulnerabilidad mientras espera el parche (está en el glosario). Los mensajes de `init` solo cambian en el nombre del archivo, el título y la sección de la plantilla y el motivo de tabla ausente. El comportamiento no cambia.
- `specs/13-remediacion-automatica-de-vulnerabilidades-y-cobertura-100-de-tests/design.md`:
  - §5.5 nuevo, con tres tablas:
    - Las dos salidas.
    - Lo que no saca del `[FAIL]` porque lo impide `init`: volver a ejecutar, subir a una versión que sigue afectada, una fila con otra versión u otro advisory, un listado no válido. La excepción vencida tampoco es una salida nueva.
    - Lo que `init` no distingue y quién lo cierra.
  - §17.1 nuevo con **V46**, una comprobación de punta a punta. Usa `./init.sh` real en la raíz temporal y un gestor simulado del scratchpad, en el que «subir» es editar `deps.json` y «salir el parche» es editar `advisories.json`. Recorre los pasos E1-E10, que cubren (a), (b) y (c) del pedido de cambio y los intentos que no sacan del `[FAIL]`. **V47** inspecciona R44 y R97-R99.
  - Actualizados: §2, §5.1, §8.6, §9, §10, §11, §15 (alternativas 17-19), §16, §18 y V22, V23, V28-V30 y V34.
- `specs/13-remediacion-automatica-de-vulnerabilidades-y-cobertura-100-de-tests/tasks.md`:
  - Ampliadas: T3, T6, T7, T9, T10, T11, T15 y T17. No hay tasks nuevas.
  - No había tasks marcadas `[x]`.
- `specs/13-remediacion-automatica-de-vulnerabilidades-y-cobertura-100-de-tests/history.md`: entrada nueva en la Bitácora. La «Sesión actual» no se tocó.
- `feature.json`: sin cambios, sigue en `spec_ready`.

Comprobado con un script en el scratchpad: R1-R99 sin huecos ni duplicados, y cada `R<n>` aparece en alguna task, en alguna comprobación V y en la tabla de cobertura. `./init.sh` termina en `[OK]    Entorno listo`.

### Cómo queda garantizado lo que pidió el humano

**(a) Se descubre la vulnerabilidad.** Si es alta o crítica y no tiene fila en el listado, `init` falla, tenga o no versión parcheada (R19, R20). Vuelve a fallar en cada ejecución (R96). Lo demuestran V46 E1, E2, E5b y E10.

**(b) Se sube a una versión sin la vulnerabilidad.** `init` pasa (V46 E3 y E8-E9).

**(c) No hay versión que la resuelva y el humano autoriza anotarla.** `init` pasa y la sigue revisando en cada ejecución:
- avisa al vencer (E6);
- avisa cuando sale el parche (E7);
- avisa cuando la fila sobra (E8).

Cuando sale el parche, la fila se retira por la salida 1 (R71-R76). Para anotarla hace falta todo esto:
- el `spec_author` comprueba que no hay versión que la resuelva (R91);
- el humano la autoriza en la puerta (R47, R48, R95);
- el `implementer` ve la línea sin versión parcheada (R50).

### Otras salidas y cómo se cierran

**Las que impide `init` (V46 E4a-E4d):**
- una fila con otra versión u otro advisory;
- un listado no válido;
- subir a una versión que sigue afectada.

**Las que `init` no puede distinguir por sí solo** (V46 E4e y E4f las registran como evidencia):
- **Anotar una vulnerabilidad que ya tiene versión parcheada.** Produce el mismo `[WARN]` que una fila cuyo parche salió después, y ese caso quedó en solo aviso con Q17.
- **Poner el `audit` en `tbd`.**
- **Cambiar el script de auditoría.**
- **Quitar el proyecto de `dev_dirs`.**

Las cierran:
- R97: el `implementer` las tiene prohibidas.
- R98 y R99: el `reviewer` las comprueba con el diff y emite `CHANGES_REQUESTED`.
- Para `harness.json`, la promoción del humano.

Lo dejo escrito como limitación en §16: la CI no las detecta. Cerrarlas en `init` obligaría a deshacer Q17, que el humano acaba de aceptar, o a que `init` compare el listado con `origin/main`, cosa que la CI no permite: hace un checkout sin historia (alternativas 13 y 18).

**Si el humano no autoriza anotarla (R49).** `init` sigue fallando y la feature no avanza. Cualquier otra solución, por ejemplo quitar la dependencia, solo es posible si el humano la decide como pedido de cambio, y entra en el spec como un `R<n>` (R97). Quité de §8.6 el ejemplo que sugería esa salida.

## Preguntas abiertas para el humano

Ninguna. Q1-Q12 y Q14-Q17 están decididas y Q13 quedó sin objeto (§18 de `design.md`).

## Motivo del bloqueo (si aplica)

No aplica.
