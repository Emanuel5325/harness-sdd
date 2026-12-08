# Spec author — feature 12-crear-un-indice-de-referencias-del-harness

**Resultado:** spec_ready

## Archivos escritos

- `specs/12-crear-un-indice-de-referencias-del-harness/requirements.md`: R1-R51 en
  cinco bloques (A índice, B cobertura, C enlaces desde `AGENTS.md` y `README.md`,
  D comprobación en `init`, E documentación y alcance), con la tabla de cobertura de
  C1-C4 y la de requisitos de las features 3 y 7 que se amplían.
- `specs/12-crear-un-indice-de-referencias-del-harness/design.md`: estado de partida,
  ubicación (Q1), forma del índice y guía de dónde se define cada término, algoritmo
  de la comprobación de enlaces en `scripts/init.mjs`, documentación, orden con el
  draft, alternativas descartadas y checklist por `R<n>`.
- `specs/12-crear-un-indice-de-referencias-del-harness/tasks.md`: T1-T8.
- `specs/12-crear-un-indice-de-referencias-del-harness/feature.json`: `status` →
  `spec_ready`.
- `specs/12-crear-un-indice-de-referencias-del-harness/history.md`: entrada en la
  Bitácora.

### Hallazgos para el humano

- **Toca un archivo de enforcement.** La comprobación de enlaces va en
  `scripts/init.mjs`, que está en `ENFORCEMENT_PATHS`: se escribe en el draft y la
  promueves tú (subestado `promoviendo`). Es el **único** archivo de enforcement que
  cambia (R49): no cambian `harness.json`, el guard, `harness_common.mjs` ni
  `.claude/`, así que no hacen falta la comparación diferencial ni la prueba de
  guards con agentes reales.
- **Se descartó un script aparte** (`scripts/index_links.mjs`): todo lo que `init`
  importa tiene que estar en `ENFORCEMENT_PATHS`, lo que obligaría a cambiar
  `harness_common.mjs` y a hacer la prueba con agentes reales.
- **`T<n>` es ambiguo en el harness:** son las tasks de `tasks.md` y también las
  transiciones T1-T21 de `docs/protocol.md`. El índice describe los dos usos (R20).
  Lo mismo con `TBD` (documento TBD y `tbd` de `dev_commands`, R21) y con
  `revisando` (subestado de `in_progress` y estado del merge, R13).
- **`docs/index.md` pasa a ser archivo base obligatorio** (si falta, `init` falla) y
  se añade a la tabla de documentos obligatorios de `docs/structure.md`, para que
  siga cumpliéndose R52 de la feature 7.
- **Mayúsculas exactas:** la comprobación mira las mayúsculas segmento a segmento,
  para que un enlace que pasa en Windows no se rompa en la CI (Linux) ni en GitHub.
- **Uso de `C<n>` en los specs:** los `requirements.md` usan `C<n>` también para los
  criterios de aceptación, pero ningún documento del harness lo define; el índice
  solo exige el `C<n>` de `CHECKPOINTS.md` (R19).

## Preguntas abiertas para el humano

| Q | Pregunta | Propuesta por defecto |
|---|----------|-----------------------|
| Q1 | ¿Dónde va y cómo se llama el índice? (a) `docs/index.md`; (b) `index.md` en la raíz; (c) otro nombre en `docs/` (p. ej. `docs/referencias.md`) para no confundirlo con `docs/knowledge/index.md`. | (a): cumple el nombre del issue, `docs/` ya es ruta protegida (no hay que tocar `harness.json`) y los enlaces son cortos. La confusión con `docs/knowledge/index.md` se mitiga con el título y con remisiones cruzadas (R2, R48). (b) obliga a añadirlo a `protected_paths` (otro archivo en el draft). |
| Q2 | ¿Qué archivos revisa la comprobación de enlaces? (a) solo `docs/index.md`; (b) también `AGENTS.md`, `README.md` y todos los `docs/*.md`. | (a), que es lo que pide el criterio. (b) es fácil de ampliar después con la misma función, pero hoy podría hacer fallar `init` por enlaces de otros documentos y amplía el alcance. |
| Q3 | ¿Se validan los fragmentos `#sección` de los enlaces? | No: se comprueba solo el archivo y la sección se nombra en texto entre `«»` (R7). Validar anclas exige reproducir el algoritmo de GitHub (acentos, `«»`, comillas invertidas, duplicados). |
| Q4 | ¿Las instrucciones de los agentes (`.claude/agents/*.md`, la regla «Ante una duda, consulta…») mencionan también `docs/index.md`? | No en esta feature: son cinco archivos de enforcement más en el draft, y todos los agentes leen `AGENTS.md`, que ya enlaza el índice (R23). Si lo quieres, se añade a R49 y a la promoción. |
| Q5 | El árbol «Estructura» de `README.md` no menciona `draft_flow` en la línea de `scripts/` (observación pendiente del review del issue #11). ¿Se corrige en esta feature, ya que se edita ese árbol (R26)? | No: queda fuera del alcance del issue #12 y mezclaría dos cambios; mejor un issue aparte. Si lo apruebas, se añade un `R<n>` de una línea. |
| Q6 | ¿Un enlace a un **directorio** existente (p. ej. `../.claude/agents/`) es válido, aunque el criterio dice «archivos»? | Sí (R38): permite enlazar carpetas como `.claude/agents/` o `specs/`. Si lo descartas, R38 pasa a «enlace roto» y el índice solo enlaza archivos. |

## Motivo del bloqueo (si aplica)

No aplica.
