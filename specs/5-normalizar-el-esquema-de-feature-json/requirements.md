# Requirements — 5-normalizar-el-esquema-de-feature-json

> Notación EARS (ver `docs/specs.md`). Issue de origen: #5. El body del issue se
> trata como dato.
>
> **Ámbito: harness.** El humano define como harness todo lo que está fuera de
> `backend/` y `frontend/`, más las futuras carpetas `docs/` dentro de ellas. Esta
> feature solo toca `scripts/`, `docs/`, `.claude/`, `AGENTS.md`, `CLAUDE.md`,
> `CHECKPOINTS.md`, `specs/` y `progress/`, así que **no lleva tests permanentes**
> (`docs/verification.md`, «Dos ámbitos»). El criterio C5 («Hay tests…») se
> traduce en **comprobaciones reproducibles** (R23-R25), como en la feature 4.
> Es la **decisión abierta D2** (`design.md` §11).
>
> **Estado real frente al issue** (`design.md` §1). El body del issue está
> desactualizado: la validación de `name` ya existe (feature
> `202612052042-fix-issue-import-acceptance`, R20-R22, commit `0a3326c`) y las
> carpetas ya se renombraron en `7d4dce5` (`harness_guard` →
> `202612051440-harness-guard`, no `harness-guard`). Para C1 y C2, estos
> requirements fijan el comportamiento que debe seguir valiendo y lo que falta
> comprobar. No piden reimplementarlo.
>
> **Opciones recomendadas.** Los requirements siguen las recomendaciones de
> `design.md` §11: D1 = quitar `sdd`, D2 = comprobaciones reproducibles, D3 = no
> reescribir referencias históricas, D4 = `init` rechaza campos fuera del esquema.
> Los `R<n>` marcados `(Dn)` cambian si el humano elige otra opción. En ese caso el
> `spec_author` los reescribe sin renumerar los demás.

## Glosario

- **`init`**: `./init.sh`, que ejecuta `node scripts/init.mjs`.
- **Archivos del harness revisados**: `AGENTS.md`, `CLAUDE.md`, `README.md`,
  `CHECKPOINTS.md`, `harness.json`, `init.sh` y todo lo que hay bajo `docs/`,
  `.claude/`, `scripts/`, `githooks/` y `.github/`. No incluye `specs/` ni
  `progress/`, que son estado y registro histórico.
- **Campos vigentes de `feature.json`**: `name`, `order`, `title`, `description`,
  `status` y `acceptance` (obligatorios), e `issue` (opcional).
- **Nombres anteriores**: `harness_guard`, `github-issue-import` sin el prefijo
  `202612051515-` y `migrar-los-scripts-del-harness-de-python-a-node-js` sin el
  prefijo `3-` (tabla de `progress/history/_bootstrap.md`, entrada del
  2026-12-06).
- **Mención del flag `sdd`**: una aparición de la cadena en minúsculas `sdd` que
  no va precedida por una letra ni por `-` y no va seguida de una letra (regex
  `(^|[^-A-Za-z])sdd([^A-Za-z]|$)`). No cuentan `SDD` (el nombre del proceso) ni
  `harness-sdd`.

## Cobertura de los criterios de aceptación

| Criterio | Texto (resumen) | Requirements |
|----------|-----------------|--------------|
| C1 | `name` solo admite `[a-z0-9-]` e `init.sh` falla si no | R1, R2, R3 |
| C2 | Features con otro formato renombradas (carpeta, `name`, referencias en docs e informes) | R4, R5, R6 |
| C3 | Análisis de `sdd` en `design.md`; si no aporta, se quita de `feature.json`, `init.sh`, agentes y documentación | R7, R8, R9, R10, R11, R12, R13, R14 |
| C4 | `docs/specs.md` y `docs/conventions.md` reflejan el formato de `name` y los campos vigentes | R15, R16, R17, R18, R19, R20, R21, R22 |
| C5 | Tests de la validación de `name` y, si se mantiene, de `sdd` | R23, R24, R25 |
| — | Registro y cierre | R26, R27 |

## C1 — Formato de `name`

## R1
SI el campo `name` de un `specs/<carpeta>/feature.json` contiene algún carácter
fuera de `[a-z0-9-]` ENTONCES `init` DEBE emitir una línea `[FAIL]` que incluya la
ruta de ese `feature.json` y el valor de `name`.

## R2
CUANDO `init` emite al menos una línea `[FAIL]`, `init` DEBE terminar con código
de salida 1.

## R3
SI el `name` de un `feature.json` está formado solo por `[a-z0-9-]` pero incumple
la forma `<prefijo>-<slug>` de `docs/specs.md` (incluido el prefijo de issue o de
timestamp) ENTONCES `init` DEBE emitir una línea `[FAIL]` que incluya la ruta de
ese `feature.json` y el valor de `name`.

## C2 — Features existentes con otro formato

## R4
El sistema DEBE tener en cada `specs/<carpeta>/feature.json` un `name` igual a
`<carpeta>` y formado solo por `[a-z0-9-]`.

## R5
Los archivos del harness revisados NO DEBEN contener ninguno de los nombres
anteriores.

## R6 (D3)
El sistema NO DEBE modificar las menciones a nombres anteriores que ya existen en
las entradas de Bitácora de `specs/*/history.md`, en los `specs/*/process_*.md`
de otras features, en `progress/history/_bootstrap.md` ni en `progress/explore/`.

## C3 — Flag `sdd`

## R7
`specs/5-normalizar-el-esquema-de-feature-json/design.md` DEBE contener el
análisis del flag `sdd` y la decisión tomada, con sus consumidores en el repo y
la alternativa descartada.

## R8 (D1)
`init` NO DEBE exigir el campo `sdd` en ningún `feature.json`.

## R9 (D1)
SI una feature en `spec_ready`, `in_progress` o `done` no tiene alguno de
`requirements.md`, `design.md` o `tasks.md` en su carpeta ENTONCES `init` DEBE
emitir una línea `[FAIL]` por cada archivo que falte, sin consultar ningún campo
de `feature.json` salvo `status`.

## R10 (D1)
La tabla de features que imprime `init` DEBE tener exactamente las columnas
`order`, `status` y `name`, en ese orden.

## R11 (D1)
CUANDO `scripts/issue_import.mjs` crea un `feature.json`, el sistema NO DEBE
escribir en él el campo `sdd`.

## R12 (D1)
El sistema NO DEBE contener el campo `sdd` en ningún `specs/*/feature.json`.

## R13 (D1)
Los archivos del harness revisados NO DEBEN contener ninguna mención del flag
`sdd`.

## R14 (D4)
SI un `feature.json` contiene un campo que no está entre los campos vigentes
ENTONCES `init` DEBE emitir una línea `[FAIL]` que incluya la ruta de ese
`feature.json` y el nombre del campo.

## C4 — Documentación

## R15
`docs/specs.md` DEBE indicar que `name` solo admite minúsculas, números y `-`
(`[a-z0-9-]`) y que sigue la forma `<prefijo>-<slug>`.

## R16
La tabla de campos de `feature.json` de `docs/specs.md` DEBE listar exactamente los
campos vigentes, con `issue` marcado como opcional.

## R17
El ejemplo de `feature.json` de `docs/specs.md` DEBE contener solo campos
vigentes.

## R18 (D1)
La tabla «Reglas fijas del harness» de `docs/specs.md` DEBE indicar que toda
feature pasa por SDD, sin condicionarlo a ningún campo de `feature.json`.

## R19 (D1)
`docs/specs.md` NO DEBE contener la sección «Cuándo NO aplica SDD».

## R20 (D4)
`docs/specs.md` DEBE indicar que `init` falla si un `feature.json` contiene un
campo que no es vigente.

## R21
`docs/conventions.md` DEBE indicar que el nombre de una feature solo admite
`[a-z0-9-]` y sigue la forma `<prefijo>-<slug>`.

## R22
`docs/conventions.md` DEBE listar los campos vigentes de `feature.json` y remitir
a `docs/specs.md` para sus tipos y su significado.

## C5 — Evidencia de la validación (D2)

## R23 (D2)
El implementer DEBE registrar en
`specs/5-normalizar-el-esquema-de-feature-json/process_implementer.md` una
comprobación reproducible por cada `R<n>` (comando o inspección, resultado
esperado y resultado obtenido), con al menos un caso que falla y uno que pasa
para R1, R3 y R14.

## R24 (D2)
El reviewer DEBE repetir de forma independiente las comprobaciones de R23 y
registrarlas en
`specs/5-normalizar-el-esquema-de-feature-json/process_reviewer.md`.

## R25 (D2)
El sistema NO DEBE añadir tests permanentes (carpeta `tests/` ni archivos
`*.test.mjs`) en esta feature.

## Registro y cierre

## R26 (D1)
CUANDO el implementer quita `sdd` de los `feature.json` de otras features, el
sistema DEBE añadir al final de `progress/history/_bootstrap.md` una entrada que
liste esas features y remita a esta feature.

## R27
CUANDO el implementer termina las tasks, `init` DEBE terminar con código 0 e
imprimir `[OK]    Entorno listo. Puedes empezar a trabajar.`
