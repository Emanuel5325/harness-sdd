# Historia — 26-definir-como-se-verifica-el-harness

> Bitácora de la feature `26-definir-como-se-verifica-el-harness`. La sección **Sesión actual** refleja el
> trabajo en curso y se vacía (vuelve a esta plantilla) al cerrar la sesión.
> La sección **Bitácora** es append-only: solo se añaden entradas al final.

## Sesión actual

- **Agente:** implementer (vuelta 1/3)
- **Inicio:** 2026-12-09

### Plan

Plan: las tasks T1..T19 de specs/26-definir-como-se-verifica-el-harness/tasks.md (T1-T18 en esta vuelta; T19 queda para el cierre tras la promoción). Spec aprobado por el humano (2026-12-09). Implementación con `implementer` y revisión con `reviewer` (máx. 3 vueltas). Inicio de implementación: 2026-12-09, status `in_progress`.

- T1: la decisión Q1 consta en la intervención `pedido de cambio` de «Intervenciones del humano» (línea «Q1: opción A», 2026-12-09).

### Notas

- 2026-12-09 — implementer (vuelta 1/3): T1-T18 hechas (docs en su sitio; ocho archivos de enforcement solo en `draft/`); verificación en una raíz de `stage` fuera del repo (`init`, humo del hook, arnés de `scope` L1-L14, búsqueda de «test» con X=0). Draft pendiente de promoción; T19 queda para el cierre. Informe: `process_implementer.md` (incluye la observación sobre V13/R13: el ejemplo de §5.1 contiene «Tests verdes»).

- 2026-12-09 — leader: rama `create` `26_definir-como-se-verifica-el-harness` desde `origin/main` 70ed81a
- 2026-12-09 — leader: `spec_author` interrumpido por límite de uso; se commitea su trabajo parcial (`requirements.md`, `design.md`; sin `tasks.md` ni informe)

- 2026-12-09 — leader: terminó spec_author — specs/26-definir-como-se-verifica-el-harness/process_spec_author.md
- 2026-12-09 — leader: terminó spec_author (cambios Q1-Q5) — specs/26-definir-como-se-verifica-el-harness/process_spec_author.md
- 2026-12-09 — leader: terminó spec_author (cambio Q6) — specs/26-definir-como-se-verifica-el-harness/process_spec_author.md
- 2026-12-09 — leader: terminó implementer (vuelta 1/3, `done`, draft de 8 destinos pendiente de promoción) — specs/26-definir-como-se-verifica-el-harness/process_implementer.md
- 2026-12-09 — leader: vuelta 1/3 — APPROVED — specs/26-definir-como-se-verifica-el-harness/process_reviewer.md

### Intervenciones del humano

- 2026-12-09 — decisión — agente: leader — comenzar el desarrollo del id 26; es un desarrollo del harness (no del sistema)

- 2026-12-09 — decisión — agente: leader — relanzar al `spec_author` tras su interrupción por el límite de uso de la cuenta
- 2026-12-09 — pedido de cambio — agente: leader — pide cambios al spec. Q1: opción A (sin tests automáticos de `scripts/*.mjs` y hooks; pruebas manuales reproducibles). Q3: no se corrigen los criterios «Hay tests…» de features cerradas. Q4: ok (propuesta: no añadir la decisión sobre PowerShell a `docs/installation.md`). Q5: ok (propuesta: sí hacer el humo del hook). Q2: el ámbito de un `R<n>` no se deduce del contenido ni se etiqueta por `R<n>`: la importación del issue añade un atributo `scope` (`harness` o `app`) a la feature, que indica dónde se genera el desarrollo. Una feature `scope: app` puede modificar archivos de arquitectura o documentación cuando cambios internos contradigan lo que dicen, siempre con la aceptación del humano. Si una feature `scope: harness` contradice lo que dice el código, el agente debe sugerir crear un issue para subsanarlo.
- 2026-12-09 — aclaración — agente: leader — «Si no hay más consultas, apruebo»: aprobación condicionada, dada antes de ver el spec con los cambios pedidos (Q2: `scope`). El leader no la toma como aprobación del spec vigente; se pide confirmación sobre el spec revisado.
- 2026-12-09 — pedido de cambio — agente: leader — Q6: `scope` debe estar definido dentro del issue (no por etiqueta); si el issue no lo define, se le consulta al humano y la respuesta se registra en `feature.json`. Q7: ok (el leader propone el texto nuevo de #29 tras cerrar esta feature y solo lo edita en GitHub si el humano confirma).
- 2026-12-09 — aprobación — agente: leader — «aprobado si no hay más preguntas» sobre los cambios de esta vuelta (Q6, Q7); el informe del `spec_author` no deja preguntas abiertas (Q1-Q7 resueltas), así que se toma como aprobación del spec
- 2026-12-09 — decisión — agente: leader — el humano informa que ejecutó la promoción del draft de enforcement (8 destinos); `draft_flow.mjs check` e `./init.sh` salen con código 0

### Próximo paso

Lanzar al `implementer` (vuelta 1/3).

## Bitácora

### 2026-12-09 — 26-definir-como-se-verifica-el-harness (importada del issue #26)
- **Agente:** leader (import-issue).
- **Cambios:** alta de la feature en `pending` importada del issue #26.
- **Próximo:** el leader lanza el `spec_author`.

### 2026-12-09 — 26-definir-como-se-verifica-el-harness (spec)
- **Agente:** spec_author (relanzado tras la interrupción por límite de uso; revisa y completa el trabajo parcial de `e991f8c`).
- **Cambios:** `requirements.md` (R1-R39 en EARS; R8, R33 y R36 partidos en R37, R38 y R39 para dejar un solo `DEBE`; R9-R10 corregidos para que los `R<n>` de remediación, del sistema, se verifiquen con `./init.sh` y su fila «Remediación» y no con un test), `design.md` (inventario de «test» verificado sobre `e991f8c` y ampliado con «prueba»; qué viaja a un proyecto que adopta el harness; opciones A/B/C de tests automáticos con la A propuesta; draft de enforcement para `CLAUDE.md` y `.claude/agents/{implementer,reviewer,spec_author}.md`; humo del hook incluido en la verificación; V1-V39) y `tasks.md` (T1-T14, con T9-T12 solo en el draft); `status` → `spec_ready`.
- **Preguntas abiertas:** Q1-Q5 en `process_spec_author.md`. Q1 (tests automáticos de `scripts/*.mjs` y hooks) la decide el humano y el leader la registra como `decisión`: sin ella el `implementer` termina `blocked` (T1).
- **Próximo:** puerta de aprobación humana.

### 2026-12-09 — 26-definir-como-se-verifica-el-harness (spec, pedido de cambio)
- **Agente:** spec_author (relanzado por el pedido de cambio del humano del 2026-12-09).
- **Cambios:** `requirements.md` (Q1 opción A fijada en R1-R3, sin condición de bloqueo; R9 pasa a «el ámbito de un `R<n>` es el `scope` de su feature»; R6-R25 redactados por `scope`; R40-R72 nuevos: campo opcional `scope` en `feature.json` y en `init`, importación con etiqueta `scope:harness`/`scope:app` u opción `--scope`, reglas de una feature `app` con la documentación y de una `harness` con el código, leader, skill `/import-issue`, `spec_author`, `implementer`, `reviewer` y `scope` de esta feature al cerrar), `design.md` (§3 con la opción A; §4 diseño de `scope`, features sin `scope` sin migración, secuencia en esta feature y solapamiento con el issue #29; §5 textos y código, ahora con `scripts/init.mjs`, `scripts/issue_import.mjs`, `.claude/agents/leader.md` y `.claude/commands/import-issue.md` en el draft; §7.3 arnés de `scope`; V1-V72) y `tasks.md` (T1-T19, renumeradas: no había tasks marcadas); `status` sigue en `spec_ready`.
- **Preguntas abiertas:** Q6 (de dónde sale `scope` al importar y si se crean las etiquetas) y Q7 (`scope` opcional sin migración frente a lo que pide #29) en `process_spec_author.md`; Q1-Q5, resueltas.
- **Próximo:** puerta de aprobación humana.

### 2026-12-09 — 26-definir-como-se-verifica-el-harness (spec, pedido de cambio Q6-Q7)
- **Agente:** spec_author (relanzado por el pedido de cambio del humano sobre Q6 y Q7 del 2026-12-09).
- **Cambios:** `requirements.md` (Q6: el `scope` sale de la línea `- **Scope:** harness|app` de la sección «Orden y dependencias» del body del issue, sin etiquetas de GitHub; glosario con «sección de orden» y «línea de scope»; R46-R51, R53, R60 y R64 reescritos; R73 nuevo, `--scope` que no coincide con el body; Q7 registrada como fuera de alcance), `design.md` (§1.2 sin etiquetas y con el estado de los issues abiertos; §4.3 formato de la línea, issue que no define el scope → el importador falla sin crear nada, el leader pregunta, reintenta con `--scope` y registra la `decisión`; §4.7 con Q7 y la relación con el issue #25; §5.1 subsección «Scope de un issue importado» con la tabla de siete filas; §5.10 `isOrderHeading`, `scopeLinesOf` y `resolveScope`, sin cambios en `fetchIssue`; §5.15 y §5.16 textos de `leader.md` y `/import-issue`; §7.3 arnés L1-L14 sin `gh`; §8 V44-V51, V60, V64 y V73; §9-§11 riesgos, fuera de alcance y alternativas descartadas) y `tasks.md` (T11, T16, T17 y T18; numeración conservada); `status` sigue en `spec_ready`.
- **Preguntas abiertas:** ninguna (Q1-Q7 resueltas).
- **Próximo:** puerta de aprobación humana.
