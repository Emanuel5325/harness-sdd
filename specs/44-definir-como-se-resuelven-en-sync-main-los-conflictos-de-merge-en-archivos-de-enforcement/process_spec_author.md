# Spec author — feature 44-definir-como-se-resuelven-en-sync-main-los-conflictos-de-merge-en-archivos-de-enforcement

**Resultado:** spec_ready

## Archivos escritos

Relanzamiento por pedido de cambio del humano (2026-12-10): el caso de la antigua Q4
(draft propio ya promovido que queda desfasado cuando un merge de `main` cambia sus
destinos sin conflicto) se resuelve dentro de esta feature. Q1, Q2, Q3, Q5 y Q6 no
cambian.

- `specs/44-definir-como-se-resuelven-en-sync-main-los-conflictos-de-merge-en-archivos-de-enforcement/requirements.md`:
  - Requisitos nuevos R60-R75 (sección C7) con el criterio «tras un merge, `check`
    no propone revertir cambios de `main`»:
    - subcomando `merge-prune <name>` de `draft_flow.mjs` (R60-R66);
    - el leader y `/sync-main` lo ejecutan en todo merge, tras la neutralización y
      antes del `merger` o de `./init.sh`, y paran si no sale con 0 (R67-R69);
    - línea en la Bitácora (R70);
    - el reviewer en modo merge exige `check <name>` en 0 (R71);
    - el pre-commit rechaza un draft pendiente respecto del índice (R72);
    - documentación y comprobación reproducible (R73-R75).
  - Texto ampliado de R8 (diagrama M1-M25), R25 (`git add` de
    `git ls-files --deleted --modified -- specs/<name>/draft/`), R43 (salvo R72), R45
    (orden con `merge-prune`) y R49 (`draft desfasado` y `merge-prune`).
  - Glosario: términos nuevos del draft propio.
  - Cobertura: fila C7.
  - `## Requisitos reemplazados` actualizada.
- `specs/44-definir-como-se-resuelven-en-sync-main-los-conflictos-de-merge-en-archivos-de-enforcement/design.md`:
  - Decisiones nuevas: D9 (`merge-prune`) y D10 (reviewer y pre-commit), con el motivo
    para borrar el draft en vez de realinearlo.
  - Flujo de §4 con el paso 3 nuevo.
  - Especificación de `merge-prune` (§7) y de `draftPendingProblems` (§8).
  - Transiciones M5, M6 y M18 con `merge-prune`, y M24 y M25 nuevas (§9).
  - Cambios en los agentes, el skill y la documentación (§10 y §11).
  - Comprobación reproducible ampliada: P8, F1-F14, G14 y S6-S8.
  - Riesgos nuevos (§14): tensión con Q3, el leader borra drafts con un script, fin de
    línea.
  - Alternativas descartadas 9-14.
- `specs/44-definir-como-se-resuelven-en-sync-main-los-conflictos-de-merge-en-archivos-de-enforcement/tasks.md`:
  T1-T16 actualizadas (ninguna estaba marcada). Cubren R1-R75.
- `specs/44-definir-como-se-resuelven-en-sync-main-los-conflictos-de-merge-en-archivos-de-enforcement/history.md`:
  entrada en la Bitácora.
- `feature.json`: sin cambios (`status` sigue en `spec_ready`).

**Solución elegida para la antigua Q4.** Tras la neutralización, el leader ejecuta
`node scripts/draft_flow.mjs merge-prune <name>` en todo merge, haya o no conflictos.
Ese comando borra:

- cada archivo de draft de la feature que ya estaba promovido en `HEAD` y cuyo destino
  cambió el merge sin conflicto;
- cada línea de `borrar.txt` cuyo destino el merge volvió a crear.

Nunca escribe contenido ni toca un destino. Si encuentra un draft sin promover, no
toca nada y el merge queda `detenido`. Hay dos respaldos: el reviewer en modo merge
exige `check` en 0 y el pre-commit rechaza el commit del merge si el draft de la
carpeta difiere de su destino en el índice.

## Requisitos reemplazados

- `4-agente-merger-para-resolver-conflictos-de-merge` R5 (solo «no escribe ningún archivo que no esté en conflicto salvo su informe»)
- `4-agente-merger-para-resolver-conflictos-de-merge` R14 (solo la referencia a R36)
- `4-agente-merger-para-resolver-conflictos-de-merge` R15 (solo la condición «ninguno es un archivo de enforcement»)
- `4-agente-merger-para-resolver-conflictos-de-merge` R17 (solo las rutas de draft de los archivos de enforcement en conflicto)
- `4-agente-merger-para-resolver-conflictos-de-merge` R18 (solo el mensaje «el leader debe abortar el merge»)
- `4-agente-merger-para-resolver-conflictos-de-merge` R22
- `4-agente-merger-para-resolver-conflictos-de-merge` R26 (solo la neutralización del leader)
- `4-agente-merger-para-resolver-conflictos-de-merge` R27 (solo con archivos de enforcement en conflicto: la promoción del merge va antes de `./init.sh` y puede detener el flujo) — **nueva**
- `4-agente-merger-para-resolver-conflictos-de-merge` R36
- `4-agente-merger-para-resolver-conflictos-de-merge` R41 (solo «R36» y «los únicos casos de aborto»)
- `4-agente-merger-para-resolver-conflictos-de-merge` R44 (solo los merges con archivos de enforcement en conflicto o con algún draft pendiente en el índice de la carpeta) — **ampliada**
- `4-agente-merger-para-resolver-conflictos-de-merge` R59 (solo: `merge-prune` antes de `./init.sh` y detenerse si no sale con 0) — **nueva**
- `4-agente-merger-para-resolver-conflictos-de-merge` R83 (solo «y un conflicto en ellos aborte el merge (R36)»)
- `4-agente-merger-para-resolver-conflictos-de-merge` R85 (solo la referencia a R36)
- `9-definir-el-protocolo-de-trabajo-entre-agentes` R3 (solo las transiciones M4-M7 y el conjunto M1-M17) — **ampliada**
- `11-definir-permisos-modelo-y-effort-de-cada-agente` R1 (solo `merger`)
- `11-definir-permisos-modelo-y-effort-de-cada-agente` R9 (solo el `merger` sobre la ruta de draft de un archivo de enforcement en conflicto, y el leader con `merge-prune` durante un merge) — **ampliada**
- `11-definir-permisos-modelo-y-effort-de-cada-agente` R41 (solo durante un merge)
- `11-definir-permisos-modelo-y-effort-de-cada-agente` R42 (solo durante un merge)
- `11-definir-permisos-modelo-y-effort-de-cada-agente` R43 (solo la neutralización)
- `11-definir-permisos-modelo-y-effort-de-cada-agente` R45 (solo en modo merge: `NEEDS_HUMAN` en vez de `CHANGES_REQUESTED`) — **nueva**
- `202612051440-harness-guard` R3 (solo la neutralización del leader)
- `3-migrar-los-scripts-del-harness-de-python-a-node-js` R6 (solo la neutralización del leader)

La fila de la feature 4, R27, también se debía al spec anterior (con archivos de
enforcement en conflicto, la promoción del merge podía detener el flujo antes de
`./init.sh`). Al revisar los reemplazos la añado.

## Preguntas abiertas para el humano

Q1, Q2, Q3, Q5 y Q6: aceptadas, sin cambios. Q4: resuelta con el pedido de cambio
(R60-R75).

| Q | Pregunta | Propuesta por defecto |
|---|----------|-----------------------|
| Q7 | **Tensión con Q3.** Q3 deja fuera los archivos de enforcement que `main` cambia sin conflicto, porque vienen de `main` y ya están revisados. El caso de la antigua Q4 es justo un archivo que **los dos lados** cambiaron y que git combinó sin conflicto. La combinación (tu cambio ya promovido + el de `main`) se activa al ejecutar el merge y ningún humano la vio entera. `merge-prune` solo borra el draft desfasado; no la revisa. La cubren `./init.sh` y el apartado «Si el merge afecta al harness» del reviewer, no los criterios de enforcement de §10.4 (comparación línea a línea, no ampliar permisos, `node --check`, humo del hook). ¿Lo dejamos así, o añado que el reviewer aplique esos criterios también a los destinos que `merge-prune` reporta, sin pasar por la promoción? | Dejarlo así, coherente con Q3 (`design.md` §14). Si prefieres el criterio extra, es un `R<n>` más en `reviewer.md` (T13), sin promoción. |
| Q8 | ¿Quién borra el draft desfasado? Propongo que lo haga el leader con `merge-prune`, un script que solo borra archivos de draft iguales al destino de `HEAD` (se recuperan con `git show`) y solo quita líneas de `borrar.txt`. El guard no le impide al leader ejecutarlo, pero la feature 11 (R9) no le deja escribir en `specs/*/draft/` con sus herramientas (fila nueva en «Requisitos reemplazados»). La alternativa es meter el borrado en una línea que ejecutes tú, lo que añade una intervención incluso en merges sin conflictos. | El leader, con `merge-prune` (D9; alternativa 9 descartada en `design.md` §15). |
| Q9 | En modo merge, si `check <name>` no sale con 0, el reviewer emite `NEEDS_HUMAN`, no `CHANGES_REQUESTED` como en modo normal (feature 11, R45). En un merge ningún agente corrige el draft, y un pendiente en ese punto indica que se saltó un paso. ¿De acuerdo? | Sí (R71). |
| Q10 | El pre-commit rechaza **todo** commit de merge (con o sin conflictos) cuya carpeta revisada tenga en el índice un archivo de draft distinto de su destino o una línea de `borrar.txt` cuyo destino esté en el índice. Es el respaldo si se olvida `merge-prune` o el `git add` del borrado. La CI no lo comprueba porque no ve el índice del merge. ¿Lo incluimos? | Sí (R72, R43). |

## Motivo del bloqueo (si aplica)

No aplica.
