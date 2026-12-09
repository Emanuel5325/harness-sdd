# Spec author — feature 26-definir-como-se-verifica-el-harness

**Resultado:** spec_ready

## Archivos escritos

Revisé el spec con el pedido de cambio del humano del 2026-12-09 (Q1-Q5 de
`history.md`). La feature sigue en `spec_ready`.

- `specs/26-definir-como-se-verifica-el-harness/requirements.md`: R1-R72.
  - **Q1, opción A:** R1-R3 fijan la decisión (sin tests automáticos,
    2026-12-09). Ya no hay condición de `blocked`.
  - **Q2, `scope`:** R9 cambia de sentido. El ámbito de un `R<n>` es el `scope` de
    su feature; la única excepción son los de remediación. R6-R25 están redactados
    por `scope` (`app` → test, `harness` → comprobación reproducible). R40-R72 son
    nuevos:
    - esquema de `feature.json` e `init`;
    - importación (etiqueta u opción `--scope`);
    - las reglas a y b del humano;
    - `docs/protocol.md`;
    - leader, `/import-issue`, `spec_author`, `implementer` y `reviewer`;
    - `scope: harness` de esta feature al cerrar.
  - **Q3-Q5:** registradas como decididas. Q3 y Q4 quedan fuera de alcance. Por Q5
    se hace el humo del hook.
- `specs/26-definir-como-se-verifica-el-harness/design.md`:
  - §3: el texto de la opción A.
  - §4: el diseño de `scope` (§4.7 trata el issue #29). Puntos clave:
    - **Features existentes:** `scope` es opcional y no se migran. `init` solo
      falla si el valor es distinto de `harness`/`app`. Si una feature no `done`
      no tiene `scope`, el leader lo pregunta y lo escribe antes de lanzar al
      `spec_author` o al `implementer`.
    - **Orden en esta feature:** el `init` actual rechaza `scope` hasta que se
      promueva el draft, así que esta feature recibe `scope: harness` al cerrar
      (T19, R72).
    - **Regla a (`app` y documentación):** las correcciones van en
      `## Documentación que se corrige` de `design.md`. Aprobar el spec las
      acepta. Si aparecen al implementar, se tratan como pedido de cambio al
      spec.
    - **Regla b (`harness` y código):** el agente lo anota en
      `## Issues sugeridos`. El leader propone el issue y solo lo crea si el humano
      lo confirma.
  - §5: textos y código. El draft pasa de 4 a **8 archivos de enforcement**:
    `CLAUDE.md`, `implementer.md`, `reviewer.md`, `spec_author.md`, `leader.md`,
    `.claude/commands/import-issue.md`, `scripts/init.mjs` y
    `scripts/issue_import.mjs`. `docs/protocol.md` se edita en su sitio.
  - §7.3: arnés de `scope`, casos L1-L12, fuera del repo. Incluye una sola llamada
    `gh` de solo lectura.
  - §8: comprobaciones V1-V72.
- `specs/26-definir-como-se-verifica-el-harness/tasks.md`: T1-T19. Se renumeraron
  porque no había ninguna marcada.
- `specs/26-definir-como-se-verifica-el-harness/history.md`: entrada en la
  Bitácora.

**Solapamiento con el issue #29** («Separar features del harness y de la app con
un scope»; detalle en `design.md` §4.7):

- **Ya lo cubre esta feature:** el campo `scope`; `/import-issue` asigna el
  `scope` y el leader deja de preguntar si ya existe; la remediación lleva
  `scope: app`; el reviewer verifica según el `scope`.
- **Le queda a #29:** que el guard y `harness_gate.mjs` impongan los límites de
  cada `scope` y, si se quiere, hacer `scope` obligatorio con migración.
- **Contradicción:** el criterio de #29 «en una feature `app` solo se pueden
  modificar `dev_dirs` y su carpeta» choca con la regla a del humano (ver Q7).

## Preguntas abiertas para el humano

| Q | Pregunta | Propuesta por defecto |
|---|----------|-----------------------|
| Q6 | Al importar un issue, ¿de dónde sale `scope`? Opciones: (a) la etiqueta del issue `scope:harness` o `scope:app` y, si falta, la opción `--scope` con tu respuesta a «¿harness o app?»; (b) un campo del body (p. ej. `**Scope:** harness` en «Orden y dependencias»); (c) solo `--scope`. Además: hoy esas etiquetas no existen en GitHub. ¿Las creo (`gh label create scope:harness` y `gh label create scope:app`)? | **(a)**, que es lo que redacta el spec (R46-R50, `design.md` §4.3): la etiqueta es dato estructurado y se puede filtrar, y `--scope` cubre los issues sin etiqueta (hoy, todos). Si la etiqueta y `--scope` no coinciden, o el issue tiene las dos etiquetas, la importación falla. Las etiquetas las crea el leader cuando lo confirmes, fuera de esta feature. Sin ellas todo funciona igual, por `--scope`. |
| Q7 | **No bloquea la aprobación.** ¿Hay que reescribir el issue #29 para alinearlo con este spec? Implica dos cambios: quitar «una `app` solo modifica `dev_dirs` y su carpeta», que choca con la regla a, y reducirlo al enforcement por `scope` (guard y gate) y a la obligatoriedad o migración. | Sí: el leader te propone el texto nuevo de #29 después de cerrar esta feature, y solo lo edita en GitHub si lo confirmas. |

## Motivo del bloqueo (si aplica)

No aplica.
