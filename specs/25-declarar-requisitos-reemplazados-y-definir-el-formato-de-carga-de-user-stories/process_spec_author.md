# Spec author — feature 25-declarar-requisitos-reemplazados-y-definir-el-formato-de-carga-de-user-stories

**Resultado:** spec_ready

## Archivos escritos

Relanzamiento por pedido de cambio (Q5-Q7; Q1-Q4 siguen como estaban aprobadas).
Ninguna task estaba marcada `[x]`.

- `requirements.md`:
  - **Q6, `order` + 10.** R26 y R27 reescritos: la primera feature importada recibe
    el mayor `order` existente + 10 (10 con el backlog vacío) y cada siguiente del
    lote, la anterior + 10, en orden topológico. Vale para toda importación,
    también la de un solo issue. R34 (guía) dice «de 10 en 10».
  - **R80 nuevo:** `docs/specs.md` («Formato de una user story») y
    `docs/user-stories.md` explican el motivo del + 10: los huecos permiten
    intercalar a mano una feature entre dos importadas sin renumerar las demás.
  - **Q7 ampliada.** R81 nuevo: el importador no se detiene en el primer error de
    un issue del lote. Sigue consultando y validando el resto, comprueba el ciclo y
    escribe todos los errores en una sola ejecución. Solo cortan en el acto los
    errores del entorno (git o gh ausentes, gh sin autenticar, sin remoto) y los
    del issue `<id>` que impiden formar el lote. R73 reescrito: un informe único,
    agrupado por issue en orden creciente (consulta, slug, bloque de formato,
    criterios vacíos, carpeta) y con el ciclo al final. R48 reescrito: el mensaje
    de criterios vacíos sale junto con los problemas de formato. R59 y R60
    reescritos: ante cualquier error, la skill y el leader muestran al humano todo
    el stderr tal cual, no tocan `specs/` y no reintentan ni lo resuelven solos.
    Le piden en un único mensaje que complete cada sección que falta y corrija cada
    problema. R24 y R35 ajustados.
  - Se añadió el término «Error del entorno». La nota inicial registra Q1-Q7 como
    decididas.
  - Tabla de requisitos reemplazados: la fila de
    `3-migrar-los-scripts-del-harness-de-python-a-node-js` R39 pasa de «solo
    `acceptance` y `order`» a «solo `acceptance`». `order` = máximo + 10 sigue
    vigente, porque cada feature del lote recibe el máximo existente al crearla más
    10. La fila de `202612052042-…` R13 se ajustó al nuevo R48.
- `design.md`:
  - §4.1: tabla de volcado con + 10 y párrafo «¿Por qué de 10 en 10?».
  - §4.2: la opción + 1 figura como descartada (Q6) y la fila de `order` se reescribió.
  - §5: `nextOrder` no cambia; nuevos `IssueEnvError` y `joinErrors`;
    `prepareFeature` acumula los errores; `importIssue` acumula los errores de
    consulta, formato, criterios, carpeta y ciclo, y avanza el `order` de 10 en 10.
  - §5.1 nueva: conducta de la skill y del leader ante un error.
  - §7: la guía incluye «Por qué de 10 en 10» y el reintento con todos los errores.
  - §8: los casos usan 140/150/160 y 10, y hay casos nuevos de informe único y de
    corte por error del entorno o de `<id>`.
  - §9: alternativas descartadas: + 1, detenerse en el primer error, y que el
    leader reintente o arregle solo.
- `tasks.md`:
  - T19 nueva (documentar el motivo del + 10, R80).
  - T2, T4, T7, T10, T13, T14, T15 y T18 ajustadas (R81 en T18 y T14; R1-R81 en
    T15).
- `history.md`: entrada en la Bitácora. `feature.json` sigue en `spec_ready`.

Los archivos de enforcement siguen siendo los siete de design §2, por `draft/`.

## Interpretaciones

- **`order` en un lote con dependencias:** cada feature importada lleva el `order`
  de la anterior + 10, y la primera, el mayor existente + 10, en el orden
  topológico de R70 (p. ej. con máximo 130: A 140, B 150, C 160). Es lo mismo que
  importar los issues de uno en uno en ese orden.
- **«Todo error se muestra, todos a la vez»:** dentro de una ejecución, el
  importador junta todos los errores de todos los issues del lote. Los errores del
  entorno se informan solos, porque impiden consultar el resto. Tampoco se acumula
  nada cuando el issue `<id>` ya está importado o no se puede consultar, porque
  entonces no hay lote. De una dependencia que no se pudo consultar no se conocen
  sus dependencias, así que no se recorren.

## Veredicto sobre Q1 (sin cambios salvo el + 10)

La importación del lote sigue siendo viable sin cambiar el esquema de
`feature.json` ni `scripts/init.mjs` (design §4.2). Con + 10 se mantienen los
huecos y el criterio de R39 de la feature 3.

## Preguntas abiertas para el humano

Ninguna. Q5 y Q7 están aprobadas (Q7, con la ampliación) y Q6 quedó resuelta (+ 10).

## Requisitos reemplazados

Detalle y motivos en la tabla final de `requirements.md`:

- `202612051515-github-issue-import` R2 (solo `description`), R9 (solo para las
  dependencias del lote), R15 (solo «sin usarlo como argumento de comandos», para
  las referencias de «Depende de»)
- `3-migrar-los-scripts-del-harness-de-python-a-node-js` R39 (solo `acceptance`),
  R41 (solo «el issue ya fue importado», para las dependencias del lote)
- `202612052042-fix-issue-import-acceptance` R1, R7, R9, R13 (solo cuándo se
  emite), R14 (solo las referencias de «Depende de»), R18
- `4-agente-merger-para-resolver-conflictos-de-merge` R7, R30 (solo `ESCALATE` por
  contradicción con un `requirements.md`), R66

## Motivo del bloqueo (si aplica)

No aplica.
