# Historia — 26-definir-como-se-verifica-el-harness

> Bitácora de la feature `26-definir-como-se-verifica-el-harness`. La sección **Sesión actual** refleja el
> trabajo en curso y se vacía (vuelve a esta plantilla) al cerrar la sesión.
> La sección **Bitácora** es append-only: solo se añaden entradas al final.

## Sesión actual

- **Agente:** leader
- **Inicio:** 2026-12-10

### Plan

_—_

### Notas

_—_

### Intervenciones del humano

- 2026-12-10 — decisión — agente: leader — Scope pasa a ser parte del feature.json de la user story desde ahora (formato de user story).
- 2026-12-10 — decisión — agente: leader — `--scope` vale solo para el issue pedido; si una dependencia del lote no define scope se notifica al usuario por cada una y este confirma el scope.
- 2026-12-10 — decisión — agente: leader — «No define su scope» es excepción a la conducta de no reintentar (R59/R60 de la 25); se registra como requisito reemplazado.
- 2026-12-10 — decisión — agente: leader — Crear una feature nueva manual, redactada en un archivo en la carpeta madre del repo (`feature-scope-en-importacion.md`) para que el humano la pegue.
- 2026-12-10 — decisión — agente: leader — Pide hacer push de la rama `26_definir-como-se-verifica-el-harness` (`git push -u origin 26_definir-como-se-verifica-el-harness`), tras cerrar la feature `202612100750-scope-en-la-importacion-de-user-stories` y el merge de `origin/main`.

### Próximo paso

_—_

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

### 2026-12-09 — 26-definir-como-se-verifica-el-harness (implementación, vuelta 1/3, cierre)
- **Agente:** implementer (vuelta 1/3, 2026-12-09; ejecución de cierre T19 tras el `APPROVED` del reviewer).
- **Cambios:** T1-T18: documentación en su sitio (`docs/specs.md`, `docs/verification.md`, `docs/architecture.md`, `docs/conventions.md`, `docs/protocol.md`, `AGENTS.md`, `README.md`, `docs/index.md`) y ocho archivos de enforcement escritos solo en `draft/` (`scripts/init.mjs`, `scripts/issue_import.mjs`, `CLAUDE.md`, `.claude/agents/{implementer,reviewer,spec_author,leader}.md`, `.claude/commands/import-issue.md`), promovidos por el humano (commit `d203647`, `Agente: humano`). T19: `"scope": "harness"` en `feature.json`; `draft_flow.mjs check` con código 0 y `draft/` borrado (V38, V39); `git diff --name-only origin/main...HEAD` solo con los 16 archivos de `design.md` §2 y `specs/26-…/` (V35); `./init.sh` con código 0 y sin `[FAIL]` (V36); `scope` = `harness` (V72). Sin scripts de acción humana (`progress/human_actions/26-…/` no existe). Feature `harness`: la evidencia de cada `R<n>` es una comprobación reproducible; sin tests.
- **Reviewer:** APPROVED en la vuelta 1/3 (`process_reviewer.md`). Observaciones que no bloquean: (1) V13/R13 es autocontradictoria, porque el ejemplo del formato `harness` que `design.md` §5.1 manda copiar contiene «Tests verdes» (`docs/specs.md` l.442 y la plantilla de `reviewer.md` l.164); R13 se cumple con la fila de la regla fija; si se quiere un ejemplo coherente, basta cambiar esa cadena en los dos documentos en una feature posterior; (2) V33 usa `%(trailers:key=Agente,valueonly)`, que sale vacío para todos los commits; buscar `Agente: humano` en `%B` confirma R33; (3) el guard toma por redirección un `grep -F` con `→` y bloquea un heredoc encadenado cuyo cuerpo nombra rutas protegidas (documentado en `docs/verification.md`, punto 3).
- **Intervenciones del humano:**
  - 2026-12-09 — decisión — agente: leader — comenzar el desarrollo del id 26; es un desarrollo del harness (no del sistema)
  - 2026-12-09 — decisión — agente: leader — relanzar al `spec_author` tras su interrupción por el límite de uso de la cuenta
  - 2026-12-09 — pedido de cambio — agente: leader — pide cambios al spec. Q1: opción A (sin tests automáticos de `scripts/*.mjs` y hooks; pruebas manuales reproducibles). Q3: no se corrigen los criterios «Hay tests…» de features cerradas. Q4: ok (propuesta: no añadir la decisión sobre PowerShell a `docs/installation.md`). Q5: ok (propuesta: sí hacer el humo del hook). Q2: el ámbito de un `R<n>` no se deduce del contenido ni se etiqueta por `R<n>`: la importación del issue añade un atributo `scope` (`harness` o `app`) a la feature, que indica dónde se genera el desarrollo. Una feature `scope: app` puede modificar archivos de arquitectura o documentación cuando cambios internos contradigan lo que dicen, siempre con la aceptación del humano. Si una feature `scope: harness` contradice lo que dice el código, el agente debe sugerir crear un issue para subsanarlo.
  - 2026-12-09 — aclaración — agente: leader — «Si no hay más consultas, apruebo»: aprobación condicionada, dada antes de ver el spec con los cambios pedidos (Q2: `scope`). El leader no la toma como aprobación del spec vigente; se pide confirmación sobre el spec revisado.
  - 2026-12-09 — pedido de cambio — agente: leader — Q6: `scope` debe estar definido dentro del issue (no por etiqueta); si el issue no lo define, se le consulta al humano y la respuesta se registra en `feature.json`. Q7: ok (el leader propone el texto nuevo de #29 tras cerrar esta feature y solo lo edita en GitHub si el humano confirma).
  - 2026-12-09 — aprobación — agente: leader — «aprobado si no hay más preguntas» sobre los cambios de esta vuelta (Q6, Q7); el informe del `spec_author` no deja preguntas abiertas (Q1-Q7 resueltas), así que se toma como aprobación del spec
  - 2026-12-09 — decisión — agente: leader — el humano informa que ejecutó la promoción del draft de enforcement (8 destinos); `draft_flow.mjs check` e `./init.sh` salen con código 0
- **Próximo:** el leader integra la rama (commit de cierre y PR si el humano lo confirma). Pendiente fuera de esta feature: el leader propone el texto nuevo del issue #29 (Q7) y solo lo edita en GitHub si el humano confirma.

### 2026-12-09 — 26-definir-como-se-verifica-el-harness (push y PR)
- **Agente:** leader.
- **Cambios:** push de `26_definir-como-se-verifica-el-harness` y creación del PR #36 (https://github.com/Emanuel5325/harness-sdd/pull/36), con confirmación del humano.
- **Intervenciones del humano:**
  - 2026-12-09 — decisión — agente: leader — pide hacer el push de `26_definir-como-se-verifica-el-harness` y crear el PR
  - 2026-12-09 — decisión — agente: leader — confirma, después del push, la creación del PR contra `main`
- **Próximo:** el humano revisa y fusiona el PR #36. Pendiente fuera de esta feature: el texto nuevo del issue #29 (Q7).

### 2026-12-09 — 26-definir-como-se-verifica-el-harness (merge de origin/main abortado)
- **Agente:** leader.
- **Motivo:** el merge de `origin/main` (`ac26ce1`) tiene conflictos en archivos de enforcement; se ejecutó `git merge --abort` sin lanzar al merger y se consulta al humano.
- **Archivos en conflicto:** `.claude/agents/leader.md`, `.claude/commands/import-issue.md`, `scripts/issue_import.mjs`

### 2026-12-09 — 26-definir-como-se-verifica-el-harness (merge de origin/main abortado por ESCALATE)
- **Agente:** leader.
- **Motivo:** el reviewer en modo merge emitió `ESCALATE`: la resolución manual de `scripts/issue_import.mjs` deja el importador roto (`ReferenceError`) y las features 25 y 26 definen la importación de forma incompatible (scope obligatorio frente a plantilla sin scope, `--scope` frente a lotes, conducta ante errores) sin declarar reemplazados los `R` de la otra. Requiere decisión del humano.
- **Archivos en conflicto:** `.claude/agents/leader.md`, `.claude/commands/import-issue.md`, `scripts/issue_import.mjs`
- **Informes:** [process_reviewer_merge.md](process_reviewer_merge.md)
