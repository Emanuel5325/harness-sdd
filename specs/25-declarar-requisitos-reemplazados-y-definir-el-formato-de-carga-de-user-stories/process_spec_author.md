# Spec author — feature 25-declarar-requisitos-reemplazados-y-definir-el-formato-de-carga-de-user-stories

**Resultado:** spec_ready

## Archivos escritos

Relanzamiento por pedido de cambio (Q1; Q2-Q4 aprobadas sin cambios).

- `specs/25-declarar-requisitos-reemplazados-y-definir-el-formato-de-carga-de-user-stories/requirements.md`:
  - Términos nuevos: sección «Orden y dependencias», línea «Depende de», referencia
    de dependencia (`#<n>`), issue importado, issue cerrado y lote.
  - Reescritos: R26 (decisión: A + lote + `order` + 1), R27 (`order` = mayor + 1,
    consecutivo en el lote; antes + 10), R34 (guía: cómo cargar varios issues), R23,
    R24, R47 y R60 (nuevos errores y orden de los mensajes).
  - Nuevos: R64 (formato de **Depende de**), R65-R66 (validación de esa línea),
    R67-R78 (importación del lote: consulta, `[SKIP]` de importados y cerrados, orden
    topológico, ciclos, atomicidad, mensajes de varios issues, `--name`, carpeta
    ocupada de una dependencia, línea `[OK]`, «Bloquea a» no se sigue, solo enteros
    a `gh`) y R79 (skill y leader).
  - Tabla de requisitos reemplazados ampliada (ver abajo).
- `specs/25-declarar-requisitos-reemplazados-y-definir-el-formato-de-carga-de-user-stories/design.md`:
  §2 (`R<n>` por archivo), §4.1, §4.2 (decisión y análisis de viabilidad punto por
  punto), §5 (`dependsOnValue`, `dependencies`, `topoOrder`, `importIssue` con
  `fetch` inyectable, `prepareFeature`/`writeFeature`, `state` en `fetchIssue`,
  `nextOrder` + 1), §7, §8 (casos de lote con un `fetch` falso) y §9 (alternativas
  descartadas nuevas).
- `specs/25-declarar-requisitos-reemplazados-y-definir-el-formato-de-carga-de-user-stories/tasks.md`:
  T18 nueva (importación del lote); T2, T4, T7, T10, T13, T14 y T15 ajustadas.
  Ninguna estaba marcada `[x]`.
- `specs/25-declarar-requisitos-reemplazados-y-definir-el-formato-de-carga-de-user-stories/history.md`:
  entrada en la Bitácora. `feature.json` sigue en `spec_ready`.

Los archivos de enforcement no cambian: siguen siendo los siete de design §2, por
`draft/`.

## Veredicto sobre Q1

**La propuesta tiene sentido y es viable; el spec la implementa tal cual.** No
cambia el esquema de `feature.json` ni `scripts/init.mjs`, y el orden topológico
con `order` consecutivos hace que el leader, que ya elige por `order`, respete las
dependencias sin cambiar el protocolo. Hace falta precisarla así (design §4.2):

1. **Extracción:** solo cuentan las referencias `#<n>` de la línea «Depende de»; el
   texto que las rodea es libre («issue #13 integrado en `main`» → #13). No cuentan
   `owner/repo#12`, URLs ni los `#<n>` de «Contexto». Para que una dependencia en
   prosa no se pierda en silencio, «Depende de» sin `#<n>` ni «ninguna» se rechaza
   (Q7).
2. **Transitivas, ciclos y orden:** el lote se recorre en anchura; un ciclo (incluido
   un issue que se cita a sí mismo) rechaza todo; orden topológico con desempate por
   número de issue.
3. **Ya importadas (cualquier `status`, incluido `done`):** se omiten con `[SKIP]` y
   no se recorren; así no se vuelven a leer bodies antiguos sin el formato (#3, #4,
   #13). Siguen yendo antes porque el lote recibe `order` mayores que todos.
4. **Inexistentes:** rechazo atómico. **Cerradas y no importadas:** se omiten (Q5).
5. **«Bloquea a» y «Orden de carga»:** no se leen. Importar #25 no trae #32; importar
   #32, que depende de #25, sí trae #25.
6. **Atomicidad:** se consultan y validan todos los issues antes de crear nada, y se
   informan los problemas de todos a la vez. Si la carpeta de una dependencia ya
   existe, se importa primero esa dependencia con `--name` y se reintenta.
7. **Seguridad:** los números de dependencia salen del body y se pasan a `gh`
   como enteros validados (igual que hoy `<id>`). Esto obliga a declarar el
   reemplazo parcial de R14 de `202612052042-…` y R15 de `202612051515-…`.
8. **`order` + 1:** las colisiones entre ramas o worktrees que importan en paralelo
   ya existían con + 10 (hoy dos features tienen `order` 80) e `init` las admite.
   Lo que se pierde de verdad son los huecos para intercalar una feature a mano entre
   dos importadas: habría que renumerar (Q6).
9. **Criterios del issue:** C6 queda cubierto (R26-R28, R67-R79); C9 no cambia (la
   plantilla dice «ninguna»); C5 cambia en «en qué orden cargar varios issues»: se
   crean primero en GitHub los issues de los que otros dependen y se importa el
   último.

## Preguntas abiertas para el humano

| Q | Pregunta | Propuesta por defecto |
|---|----------|-----------------------|
| Q5 | Una dependencia que **no** está importada y cuyo issue está **cerrado** en GitHub, ¿se importa o se omite? | Se omite con `[SKIP]` y no se siguen sus dependencias (R69): un issue cerrado está hecho o descartado. El issue `<id>` pedido se importa aunque esté cerrado, como hoy. |
| Q6 | ¿El `order` = mayor + 1 vale también al importar un solo issue sin dependencias (y 1 con el backlog vacío)? Se pierden los huecos de + 10 para intercalar features a mano. | Sí, una sola regla para todo (R27). |
| Q7 | ¿El importador rechaza un body cuya sección «Orden y dependencias» no tiene línea «Depende de», o cuya «Depende de» no cita ningún `#<n>` ni dice «ninguna»? | Sí, rechazar (R65, R66), con el mismo criterio estricto de Q3: una dependencia escrita en prosa se perdería en silencio. |

## Requisitos reemplazados

Detalle y motivos en la tabla final de `requirements.md`:

- `202612051515-github-issue-import` R2 (solo `description`), R9 (solo para las
  dependencias del lote), R15 (solo «sin usarlo como argumento de comandos», para
  las referencias de «Depende de»)
- `3-migrar-los-scripts-del-harness-de-python-a-node-js` R39 (solo `acceptance` y
  `order`), R41 (solo «el issue ya fue importado», para las dependencias del lote)
- `202612052042-fix-issue-import-acceptance` R1, R7, R9, R13 (solo cuándo se
  emite), R14 (solo las referencias de «Depende de»), R18
- `4-agente-merger-para-resolver-conflictos-de-merge` R7, R30 (solo `ESCALATE` por
  contradicción con un `requirements.md`), R66

R16 de `202612052042-fix-issue-import-acceptance` sigue vigente: `extractAcceptance`
no cambia (design §5). R9 de `202612051515-github-issue-import` sigue vigente para
el issue `<id>` pedido.

## Motivo del bloqueo (si aplica)

No aplica.
