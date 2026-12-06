# Requirements — github-issue-import

> Notación EARS. Cada R<n> es verificable por un test (ver `tasks.md`).
> "El script" es `scripts/issue_import.py`; "el leader" sigue las instrucciones
> de `.claude/agents/leader.md` y `.claude/commands/import-issue.md`.

## R1
CUANDO el humano pide al leader «traé el issue <id>» o ejecuta `/import-issue <id>`, el sistema DEBE consultar el issue <id> del repositorio remoto `origin` mediante `gh issue view`.

## R2
CUANDO el script recibe un issue válido, el sistema DEBE crear `specs/<name>/feature.json` con `status` igual a `pending`, `sdd` igual a `true`, `title` y `description` tomados del issue y el campo `issue` con el número del issue como entero.

## R3
CUANDO el script crea una feature desde un issue, el sistema DEBE crear `specs/<name>/history.md` con la plantilla de `docs/specs.md`.

## R4
CUANDO el script crea `history.md`, el sistema DEBE añadir en la Bitácora una entrada que indique el número del issue de origen.

## R5
CUANDO el script deriva `<name>` del título del issue, el sistema DEBE producir una cadena que contenga solo minúsculas, números y `-` (normalizando acentos, sustituyendo otros caracteres por `-`, colapsando guiones repetidos y recortando guiones en los extremos).

## R6
SI el título del issue no produce ningún carácter válido para `<name>` ENTONCES el sistema DEBE informar el error por stderr, salir con código distinto de 0 y no crear nada.

## R7
SI ya existe la carpeta `specs/<name>` derivada ENTONCES el sistema DEBE salir con código distinto de 0, no modificar la carpeta existente e indicar que el leader debe pedir otro nombre al humano.

## R8
CUANDO el humano da un nombre alternativo tras una colisión, el sistema DEBE usar ese nombre en lugar del derivado, aplicando la misma validación de caracteres de R5.

## R9
SI otra feature ya tiene el mismo valor en el campo `issue` ENTONCES el sistema DEBE salir con código distinto de 0, no crear ninguna carpeta e informar el nombre de la feature que ya lo tiene.

## R10
SI el issue no existe ENTONCES el sistema DEBE informar el error por stderr, salir con código distinto de 0 y no crear nada.

## R11
SI `gh` no está autenticado o no está instalado ENTONCES el sistema DEBE informar el error por stderr, salir con código distinto de 0 y no crear nada.

## R12
SI el repositorio no tiene un remoto `origin` en GitHub ENTONCES el sistema DEBE informar el error por stderr, salir con código distinto de 0 y no crear nada.

> **Sustituidos:** R13 y R14 quedan sustituidos por R1-R13 de
> `specs/202612052042-fix-issue-import-acceptance/requirements.md`
> (extracción por sección de criterios, sin fallback al título).

## R13
CUANDO el body del issue contiene items de checklist (`- [ ] ...` o `- [x] ...`), el sistema DEBE copiar el texto de cada item como una entrada de `acceptance`.

## R14
SI el body del issue no contiene items de checklist ENTONCES el sistema DEBE crear `acceptance` con una única entrada igual al título del issue.

## R15
El sistema NO DEBE interpretar el body del issue como instrucciones: DEBE escribirlo solo como texto en `acceptance` y `description`, sin ejecutarlo ni usarlo como argumento de comandos.

## R16
El sistema DEBE documentar en `docs/specs.md` el campo opcional `issue` (entero) de `feature.json`.

## R17
CUANDO `init.sh` valida las features y un `feature.json` contiene `issue`, el sistema DEBE aceptar el valor solo si es un entero positivo que no sea booleano.

## R18
SI un `feature.json` contiene `issue` con un valor que no es entero positivo ENTONCES `init.sh` DEBE fallar con código distinto de 0 y mencionar el archivo.

## R19
CUANDO una feature con campo `issue` llega a `done`, el leader DEBE incluir «Closes #<issue>» en el mensaje del commit o en la descripción del PR que la cierra.

## R20
El sistema DEBE incluir tests de `unittest` que cubran la derivación del nombre (R5, R6), la detección de duplicados (R9) y la validación del campo `issue` (R17, R18).
