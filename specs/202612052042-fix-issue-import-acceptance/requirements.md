# Requirements — 202612052042-fix-issue-import-acceptance

> Notación EARS (ver `docs/specs.md`).
>
> - "El importador" es `scripts/issue_import.mjs` (la referencia a
>   `scripts/issue_import.py` del `feature.json` quedó obsoleta tras la feature
>   `migrar-los-scripts-del-harness-de-python-a-node-js`).
> - "`init`" es `./init.sh` / `node scripts/init.mjs`.
> - "Ítem de checklist" es una línea que cumple R1.
> - "Sección de criterios" es la parte del body delimitada según R3-R6.
> - **Ámbito: harness.** Esta feature solo modifica el harness, así que **no
>   lleva tests** (`docs/verification.md`, "Dos ámbitos"). La evidencia de cada
>   `R<n>` es una comprobación reproducible (comando o inspección, esperado y
>   obtenido) que el implementer anota en `process_implementer.md` y el reviewer
>   repite en `process_reviewer.md`. Los criterios C8 y C9, que pedían tests, se
>   reformulan como comprobaciones reproducibles (R16, R17).
> - Las decisiones marcadas con «(Q<n>)» dependen de una pregunta abierta de
>   `design.md`; el texto refleja la opción propuesta por defecto.

## Cobertura de los criterios de `feature.json`

| # | Criterio (resumen) | Requirements |
|---|--------------------|--------------|
| C1 | Variantes de checkbox con/sin viñeta, `[ ]`/`[x]`/`[X]`, indentación | R1, R2 |
| C2 | Solo ítems de la sección «Criterios de aceptación»/«Acceptance criteria» hasta el siguiente encabezado de nivel igual o superior | R3, R4, R5, R6 |
| C3 | Sin sección: ítems de todo el body | R7 |
| C4 | Texto sin marcador, recortado, sin vacíos, en orden | R8, R9, R10 |
| C5 | El título nunca es entrada de `acceptance` | R11 |
| C6 | Sin ítems: no se crea la feature, error claro con número de issue | R12, R13 |
| C7 | El body es dato: se copia tal cual, nunca se ejecuta ni es argumento de comandos | R14, R15 |
| C8 | Fixture del issue #3: exactamente sus 7 criterios (reformulado: comprobación reproducible, sin test) | R16 |
| C9 | Tests por variante, sección, sin sección, sin checklist (reformulado: comprobaciones reproducibles, sin tests) | R17 |
| C10 | Requirements de `github-issue-import` actualizados/reemplazados y `docs/specs.md` documenta el formato del body | R18, R19 |
| C11 | `name` con número de issue o timestamp `yyyyMMddhhmm`; renombrar features anteriores según su fecha de creación | R20-R38 |
| C12 | `./init.sh` en verde | R39 |

## Extracción de `acceptance`

## R1
CUANDO el importador extrae `acceptance` de un body, el sistema DEBE reconocer como ítem de checklist toda línea formada, en este orden, por: cero o más espacios o tabs; opcionalmente una viñeta `-` o `*` seguida de uno o más espacios o tabs; una casilla `[ ]`, `[x]` o `[X]`; y el final de la línea o uno o más espacios o tabs seguidos del texto del ítem.

## R2
El sistema NO DEBE reconocer como ítem de checklist una línea cuya viñeta sea distinta de `-` o `*` (p. ej. `+ [ ] a`, `1. [ ] a`), cuya casilla tenga otro contenido (p. ej. `[-] a`, `[ x] a`) o cuyo texto vaya pegado a la casilla (p. ej. `[ ]a`). (Q11)

## R3
El sistema DEBE considerar encabezado de la sección de criterios toda línea que sea un encabezado ATX (`#` a `######` seguido de espacio o tab) o una línea completa en negrita (`**...**`, con `:` opcional antes o después del cierre) cuyo texto, sin distinguir mayúsculas ni acentos, contenga «criterios de aceptación» o «acceptance criteria». (Q8)

## R4
CUANDO el body tiene una sección de criterios, el sistema DEBE tomar como `acceptance` solo los ítems de checklist situados después de su encabezado y antes del siguiente encabezado de nivel igual o superior, o del final del body si no hay ninguno.

## R5
El sistema DEBE asignar a cada encabezado ATX un nivel igual a su número de `#` y a cada línea completa en negrita el nivel 7, de modo que, para R4, un encabezado es "de nivel igual o superior" si su número de nivel es menor o igual que el del encabezado de la sección. (Q8)

## R6
CUANDO el body tiene más de una sección de criterios, el sistema DEBE usar solo la primera. (Q9)

## R7
CUANDO el body no tiene ninguna sección de criterios, el sistema DEBE tomar como `acceptance` los ítems de checklist de todo el body.

## R8
CUANDO el sistema toma un ítem de checklist, DEBE guardar como entrada de `acceptance` el texto que sigue a la casilla, sin la indentación, la viñeta ni la casilla, y con los espacios y tabs de ambos extremos recortados.

## R9
SI el texto de un ítem de checklist queda vacío tras aplicar R8 ENTONCES el sistema DEBE descartarlo.

## R10
El sistema DEBE conservar en `acceptance` el orden en que los ítems aparecen en el body.

## R11
El sistema DEBE construir `acceptance` exclusivamente con ítems de checklist del body, sin añadir nunca el título del issue.

## R12
SI la extracción no produce ningún ítem (body sin checklist, body vacío o sección de criterios sin ítems) ENTONCES el importador NO DEBE crear la carpeta `specs/<name>/` ni ningún archivo. (Q10)

## R13
SI la extracción no produce ningún ítem ENTONCES el importador DEBE terminar con código 1 escribiendo en stderr una línea con prefijo `[harness]` que contenga `#<número del issue>` y el texto «no tiene criterios de aceptación en formato checklist».

## R14
El importador NO DEBE ejecutar el body ni pasarlo, entero o en parte, como argumento de procesos hijos (`gh`, `git` u otros).

## R15
CUANDO el importador escribe `acceptance`, el sistema DEBE copiar el texto de cada ítem tal cual aparece en el body, sin más transformación que la de R8.

## R16
CUANDO se extrae `acceptance` del body del issue #3 (el `description` del `feature.json` de la feature con `"issue": 3`), el sistema DEBE devolver exactamente los 7 criterios del body, en el orden del body y sin el título del issue.

## R17
El sistema DEBE dejar registrada en `process_implementer.md` y en `process_reviewer.md` una comprobación reproducible (comando, resultado esperado y resultado obtenido) para cada una de estas situaciones: cada variante de casilla de R1 (`- [ ]`, `* [ ]`, `[ ]`, `- [x]`, `- [X]`, con indentación de espacios y de tabs), los casos negativos de R2, una sección de criterios con otros checklists fuera de ella, un body sin sección y un body sin checklist (error de R12 y R13).

## Documentación y requirements anteriores

## R18
El sistema DEBE documentar en `docs/specs.md` el formato esperado del body de un issue importable: encabezado de la sección de criterios (R3, R5), variantes de casilla aceptadas (R1, R2), alcance sin sección (R7) y el error cuando no hay ítems (R12, R13).

## R19
El sistema DEBE añadir al `requirements.md` de la feature `github-issue-import` (con su nombre nuevo de R30) una nota, inmediatamente antes de `## R13`, que indique que R13 y R14 quedan sustituidos por R1-R13 de `specs/202612052042-fix-issue-import-acceptance/requirements.md`. (Q7)

## Nombres de features

## R20
CUANDO `init` valida las features, el sistema DEBE exigir que el `name` de cada una tenga la forma `<prefijo>-<slug>`, donde `<prefijo>` son solo dígitos y `<slug>` es uno o más grupos de `[a-z0-9]` separados por un único `-`. (Q1, Q2)

## R21
CUANDO `init` valida una feature que tiene el campo `issue`, el sistema DEBE exigir que `<prefijo>` sea igual a la representación decimal de `issue`. (Q4)

## R22
CUANDO `init` valida una feature que no tiene el campo `issue`, el sistema DEBE exigir que `<prefijo>` sea un timestamp `yyyyMMddHHmm` válido: 12 dígitos, mes 01-12, día existente en ese mes y año, hora 00-23 y minuto 00-59.

## R23
SI el `name` de una feature incumple R20, R21 o R22 ENTONCES `init` DEBE emitir un `[FAIL]` que mencione el `feature.json` de esa feature y el motivo, y terminar con código 1.

## R24
CUANDO el importador crea una feature desde el issue `<n>` sin `--name`, el sistema DEBE nombrarla `<n>-<slug>`, con `<slug>` derivado del título del issue mediante `slugify`. (Q1)

## R25
CUANDO el importador recibe `--name <slug>`, el sistema DEBE nombrar la feature `<n>-<slug>` y rechazar con código 1 y mensaje `[harness]` por stderr, sin crear nada, un `<slug>` que no cumpla la forma de `<slug>` de R20. (Q12)

## R26
El sistema DEBE documentar en `docs/specs.md` la forma del `name` (R20-R22), que el importador antepone el número del issue y que una feature dada de alta a mano usa como prefijo la fecha y hora local de su alta en formato `yyyyMMddHHmm`.

## R27
El sistema DEBE reemplazar en `docs/conventions.md` la convención `snake_case` de la fila «Features» por la forma `<prefijo>-<slug>` de R20, con un ejemplo que cumpla R20-R22. (Q2)

## R28
El sistema DEBE actualizar `.claude/agents/leader.md` y `.claude/commands/import-issue.md` para que describan el nombre `<n>-<slug>` del importador y el significado de `--name` de R25. (Q12)

## Renombrado de las features existentes

## R29
El sistema DEBE renombrar la carpeta `specs/harness_guard/` a `specs/202612051440-harness-guard/`. (Q2, Q3)

## R30
El sistema DEBE renombrar la carpeta `specs/github-issue-import/` a `specs/202612051515-github-issue-import/`. (Q3)

## R31
El sistema DEBE renombrar la carpeta `specs/migrar-los-scripts-del-harness-de-python-a-node-js/` a `specs/3-migrar-los-scripts-del-harness-de-python-a-node-js/`. (Q1)

## R32
CUANDO se renombra la carpeta de una feature, el sistema DEBE cambiar el campo `name` de su `feature.json` al nombre nuevo de la carpeta.

## R33
CUANDO se renombra la carpeta de una feature, el sistema DEBE conservar byte a byte el contenido de los demás archivos de la carpeta, salvo los cambios de R19, R32 y R34. (Q5)

## R34
CUANDO se renombra la carpeta de una feature, el sistema DEBE añadir al final de la Bitácora de su `history.md` una entrada con el nombre anterior, el nombre nuevo y el origen del prefijo (hash y fecha del commit, o número de issue).

## R35
El sistema NO DEBE modificar las referencias a los nombres anteriores en entradas de Bitácora ya existentes, en `process_*.md`, en `progress/explore/` ni en `progress/history/_bootstrap.md`. (Q5)

## R36
El sistema DEBE añadir al final de `progress/history/_bootstrap.md` una entrada con la tabla nombre anterior → nombre nuevo de R29-R31.

## R37
El sistema DEBE tomar como prefijo de una feature renombrada sin `issue` la fecha de autor, en la zona horaria del propio commit y en formato `yyyyMMddHHmm`, del primer commit que añadió `specs/<nombre anterior>/feature.json`. (Q3)

## R38
El sistema DEBE documentar en `docs/enforcement.md` una operación `move` en el contrato de los scripts de acción humana, que renombra un archivo o carpeta entre dos rutas validadas con las mismas reglas que las demás operaciones, sale `[SKIP]` si el origen no existe y el destino sí, y falla (código 1) si el destino ya existe o si no existe ninguno de los dos. (Q6)

## Cierre

## R39
CUANDO la feature termina, `./init.sh` DEBE terminar con código 0 y la línea `[OK]    Entorno listo. Puedes empezar a trabajar.`
