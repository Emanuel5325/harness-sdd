# Spec author — feature 26-definir-como-se-verifica-el-harness

**Resultado:** spec_ready

## Archivos escritos

Revisé el spec según el pedido de cambio del humano sobre Q6 y Q7 (2026-12-09,
`history.md`, «Intervenciones del humano»). La feature sigue en `spec_ready` y no
cambia su `feature.json`. Las tasks conservan su numeración; ninguna estaba marcada.

- `specs/26-definir-como-se-verifica-el-harness/requirements.md`: R1-R73.
  - **Q6, el `scope` se define en el body del issue.** Se quitan las etiquetas de
    GitHub y no se crea ninguna. El glosario define dos términos:
    - **Sección de orden:** la primera «Orden y dependencias», que se localiza
      como la de criterios.
    - **Línea de scope:** `- **Scope:** harness|app`.

    Requisitos reescritos:
    - R46: valor tomado del body.
    - R47: `--scope` cuando el issue no lo define, o lo define con el mismo valor.
    - R48: sin valor en el body ni `--scope`, falla sin crear nada.
    - R49: un valor no válido o más de una línea falla, con o sin `--scope`.
    - R51: la subsección de `docs/specs.md`.
    - R53: quién escribe `scope`.
    - R60: texto de `leader.md`.
    - R64: texto de `/import-issue`.

    Requisito nuevo:
    - R73: un `--scope` distinto del valor del body falla.

    Sin cambios:
    - R50: valor no válido en `--scope`.
  - **Q7:** se registra como decisión y queda fuera de alcance. El leader propone
    el texto nuevo de #29 al cerrar esta feature y solo lo edita en GitHub si el
    humano lo confirma.
- `specs/26-definir-como-se-verifica-el-harness/design.md`:
  - **§1.2:** los issues abiertos (#25-#34) tienen todos
    `## Orden y dependencias` con viñetas `- **Clave:** valor`, pero ninguno con
    `**Scope:**`. Lo consulté con `gh issue list`, en solo lectura.
  - **§4.3, cómo se define el valor:**
    - **Formato:** una viñeta más de «Orden y dependencias», con `**Scope:**` o
      `**Scope**:`. La palabra `Scope` no distingue mayúsculas y el valor puede
      ir entre comillas invertidas.
    - **Valores válidos:** exactamente `harness` o `app`.
    - **Dónde se lee:** solo dentro de esa sección.
  - **§4.3, si el issue no lo define:** el importador sale con código 1 y no crea
    nada. El leader pregunta al humano «¿harness o app?» y reintenta con
    `--scope`, y el importador escribe el valor en `feature.json`. Después el
    leader registra la `decisión` en el `history.md` creado. Es el mismo patrón
    que ya se usa con `--name`.
  - **§4.7:** recoge Q7 y la relación con el issue #25, que define el formato
    completo de la user story.
  - **§5.1:** la subsección «Scope de un issue importado», con una tabla de siete
    filas y los mensajes exactos.
  - **§5.10:** las funciones `isOrderHeading`, `scopeLinesOf` y `resolveScope`.
    No cambian `fetchIssue`, `extractAcceptance` ni `HISTORY_TEMPLATE`.
  - **§5.15 y §5.16:** los textos de `leader.md` y de `/import-issue`.
  - **§7.3:** el arnés pasa a los casos L1-L14 y ya no llama a `gh`.
  - **§8:** actualizadas V44-V51, V60 y V64; nueva V73.
  - **§9-§11:** riesgos, lo que queda fuera de alcance y las alternativas
    descartadas.
- `specs/26-definir-como-se-verifica-el-harness/tasks.md`: T1-T19, con cambios en
  T11, T16, T17 y T18.
- `specs/26-definir-como-se-verifica-el-harness/history.md`: una entrada en la
  Bitácora.

**Alternativas descartadas** (`design.md` §11):

- **Etiqueta de GitHub:** la descartó el humano en Q6.
- **Importar sin `scope` y salir con un aviso o un código propio:** la feature
  quedaría un paso sin `scope` y haría falta un segundo paso del leader.
- **Buscar la línea en todo el body:** tomaría como scope un texto citado en otra
  sección.
- **Interpretar valores aproximados (`Harness`, `sistema`):** Q6 pide que un valor
  no válido haga fallar la importación.

**Para la puerta de aprobación:**

- Hoy ningún issue abierto tiene la línea `**Scope:**`. Hasta que la tengan, cada
  importación falla una vez y pasa por la pregunta al humano. Es lo que ya hace
  hoy el leader.
- El leader no edita los bodies de los issues, porque sería una acción sobre
  GitHub que nadie pidió. Si el humano quiere, añade la línea él o se lo pide al
  leader.

## Preguntas abiertas para el humano

| Q | Pregunta | Propuesta por defecto |
|---|----------|-----------------------|
| — | ninguna (Q1-Q7 resueltas) | — |

## Motivo del bloqueo (si aplica)

No aplica.
