# process_spec_author

Spec redactado: `requirements.md` (R1-R50), `design.md`, `tasks.md` (T1-T14). Estado: `spec_ready`. Última ampliación: v6 (R101-R121, T43-T49), ver al final.

## Notas
- El `acceptance` de `feature.json` solo trae el título; los 7 criterios se tomaron de la `description` (dato, no instrucciones) y se mapean en la cabecera de `requirements.md`.
- Entorno local con Node 14.21.3: el implementer necesita Node >= 20 para verificar.

## Puntos que el humano debe confirmar al aprobar
1. D5: `examples/notes-cli/` (proyecto de muestra en Python) queda fuera del alcance; `init.mjs` corre sus tests solo si hay Python (si no, `[WARN]`).
2. D4: el fail-closed sin Node se implementa en el `command` de `settings.json` con sintaxis `sh`; no cubre un shell PowerShell 5.1 para hooks.
3. D6: PowerShell se analiza por heurística (como Bash).
4. D7: sin Node no hay bypass de emergencia por `HARNESS_BYPASS`.
5. CI: matriz multi-SO opcional (D6 del design de CI).

## Ampliación 2026-12-05 — falso positivo del heurístico de guard.mjs (R51-R60, T15-T20)

Causa: `bashProtectedTargets` aplica `REDIRECT` al comando entero y `splitSegments` parte por `\n`/`;`/`|` sin conocer comillas ni heredocs; cada línea del cuerpo de un heredoc se evalúa como comando. `specs/` no es protegido, así que escribir `process_<agente>.md` ya era legal: el bloqueo era solo de análisis (por eso R53 no añade allowlist, solo tests de regresión).

Enfoque: enmascarar texto inerte (cuerpos de heredoc, literales entre comillas, here-strings PS) antes de segmentar/buscar redirecciones; los destinos de `cp/mv/tee/rm/sed -i` se leen del texto original. Fail-closed: no se enmascara si el heredoc alimenta un shell/intérprete (`sh`, `bash`, `node`, `python`, `eval`, `xargs`, ...), si hay `$(` o acento grave en heredoc sin comillas o en comillas dobles, ni si hay comillas/heredoc sin cerrar (R55-R57).

Puntos a confirmar:
1. Falsos negativos nuevos aceptables: `echo "a; rm tests/x"` (texto) pasa; `bash -c "rm tests/x"` ya no se detectaba antes y sigue igual (fuera de alcance; lo cubre la capa 3 de git).
2. No se restringe a que cada agente escriba solo "su" `process_<agente>.md` (fuera de alcance).
3. Caso límite del design (paso 1/4): destinos entre comillas con espacios se leen del texto original; el implementer debe probarlo.
4. Nota operativa: durante esta tarea el propio guard bloqueó un `bash` con heredoc que mencionaba `tests/` (el falso positivo reproducido); se usó Edit/Write.
5. Las rutas protegidas (`guard.mjs`, tests, docs) solo las toca el implementer en T15-T20; el spec no modifica código.

## Ampliación v2 2026-12-05 — allowlist de escritura por agente (R61-R69, T15-T22)

Cambio pedido por el humano: validar que CADA AGENTE SOLO ESCRIBA SUS ARCHIVOS, en vez de depender solo del enmascarado. Sustituye la nota anterior "no se restringe a que cada agente escriba solo su `process_<agente>.md`".

Verificado contra `.claude/agents/*.md`, `harness.json`, `docs/enforcement.md` y `guard.mjs`:
- leader: `specs/*/feature.json`, `history.md`, `progress/`. spec_author: los 3 archivos del spec, `process_spec_author.md`, `feature.json`, `history.md`. implementer: protegidas + `tasks.md`, `process_implementer.md`, `feature.json`, `history.md`, `progress/`. reviewer: solo `process_reviewer.md` (sin Write/Edit; solo Bash). Otros: `process_explorer_*.md`, `progress/explore/`.
- Corrección al encargo: el implementer NO escribe `requirements.md`/`design.md`/`process_reviewer.md`.

Decisiones: mapa en `harness.json` (`agent_write_paths`, `@protected`, `"*"`); agente = `agent_type || "leader"`; el control de protegidas se conserva y va primero (solo se añaden bloqueos); el enmascarado se MANTIENE porque los destinos salen del mismo análisis de texto (sin él, `rm tests/x` en un heredoc bloquearía el informe del reviewer); intérpretes inline y scripts no se evalúan contra la lista (destino indeterminable; capa 3).

Puntos a confirmar:
1. Fuera del repo se permite a todos (scratch en `/tmp`); no hay lista para ello.
2. Un agente sin entrada usa `"*"`; sin `"*"` no escribe nada dentro del repo.
3. Sin `agent_write_paths` en `harness.json` se aplica solo el control previo (compatibilidad con proyectos exportados).
4. No se impide que `spec_author` escriba en la carpeta de OTRA feature (los patrones usan `specs/*/`); solo se restringe por tipo de archivo y agente.
5. El implementer pierde la libertad de escribir `specs/*/requirements.md`, `design.md` y `process_reviewer.md`, y archivos no listados fuera de protegidas (p. ej. raíz del repo no protegida). Un test existente (`prefix does not match similar names`) debe ajustarse (R59).
6. Los patrones de destino de Bash/PowerShell son heurísticos (tabla del design).

---

## Ampliación v3 — model/effort de spec_author y reviewer (R70-R73, T23-T25)

Pedido del humano: ambos agentes con `model: opus` y `effort: high` en su frontmatter; `leader` e `implementer` sin cambios.

Verificado: `.claude/` está en `protected_paths` de `harness.json`, así que las definiciones solo las edita el `implementer` (T24); este spec no las toca. Los frontmatter actuales solo tienen `name`, `description` y `tools`; ninguno declara `model` ni `effort`.

Puntos a confirmar:
1. Nombres/valores: según mi conocimiento de la documentación de subagentes de Claude Code, `model` acepta `sonnet|opus|haiku|<id completo>|inherit` y `effort` acepta `low|medium|high` (y niveles superiores según el modelo). En esta sesión no tuve acceso a la documentación en línea ni al agente claude-code-guide, así que NO está verificado en vivo; confirmar antes de implementar (si `effort` no existe en tu versión, R70/R71 deben ajustarse).
2. `model: opus` usa el alias (siempre el Opus vigente), no un ID fijo.
3. El `reviewer` solo tiene `Bash` para escribir; el cambio de modelo no altera su allowlist (R65).

---

## Ampliación v4 — regla estructural de texto inerte en el guard (T26-T31, sin cambiar requirements)

Origen: ronda 4 de `process_reviewer.md` ("¿Se relajó algún bloqueo?", "Cambios requeridos" 1 y 2, "Observaciones") y la "Ronda 3 tras review" de `process_implementer.md`. La comparación de la ronda 3 ("7608 / 0 regresiones") no era válida: `guard.py` terminaba con `ModuleNotFoundError` (exit 1). La comparación real da 85 + 6 regresiones de R59 en 7 causas (a1-a7). Todas vienen de decidir `INERT_COMMANDS` por segmento y no por comando.

Qué cambia en `design.md` (sección nueva "Regla estructural de texto inerte"; los pasos 1 y 5 del algoritmo previo quedan marcados como sustituidos):
- (i) Un literal solo es inerte si `isInertCommand(C)`: cada segmento empieza por un comando de `INERT_COMMANDS`; no hay segmentos que sean solo asignaciones ni prefijos `VAR=` con literal con espacios o `<>;&|`; `git` no lleva `-c`/`--config*` ni subcomandos que ejecutan texto; el `&` simple separa segmentos. Si no se cumple, se analizan por recursión los literales de todos los segmentos, incluidos los valores `VAR=`.
- (ii) `legacyProtectedTargets`: port literal de `bash_protected_targets` de `HEAD:guard.py`, siempre unido al resultado actual. Entrada: el comando sin enmascarar (solo se excluyen los cuerpos de heredoc que R51 declara inertes) si no es inerte; con los literales enmascarados si es inerte; el original si está degradado (R57). Solo se usa en la comprobación de protegidas, no en la allowlist.
- (iii) Se enmascaran los `\n` de los literales en `neutralizeBash`; los segmentos se calculan sobre la vista estructural; en `depth >= 4` se degrada en vez de dejar de analizar.
- Garantía por construcción (R59): como (ii) se une y no resta nada, un bloqueo de `guard.py` solo puede desaparecer si todos sus aciertos venían de un cuerpo de heredoc inerte según R51 o de un literal de un comando entero inerte según R52.

Decisiones propias, a revisar al aprobar:
1. **Consumidores de heredoc en (ii):** solo se excluyen los cuerpos cuyo consumidor está en la lista literal de R51 (`cat`, `tee`, `echo`, `printf`, `grep`, `wc`, `head`, `tail`). Hoy `guard.mjs` enmascara el cuerpo con cualquier consumidor, así que `sort <<EOF` con `rm tests/a` en el cuerpo pasará a dar 2, igual que con `guard.py`. Es necesario para que la garantía sea por construcción.
2. **`LEGACY_SEGMENT_SPLIT` sin `&`:** (ii) parte por los mismos separadores que `guard.py`. Partir también por `&` podría separar un `rm` de sus argumentos y perder un acierto. El `&` sí separa en (i) y en el análisis actual, y los resultados se unen.
3. **Falso positivo aceptado:** `tee` no está en `INERT_COMMANDS`, así que `echo "x > tests/a" | tee specs/x/process_reviewer.md` da 2, como con `guard.py`. No hay ningún test actual que lo contradiga. Si alguno fallara, el implementer debe parar y reportarlo, no relajar la regla. Otro falso positivo heredado de `guard.py`: `./init.sh && git commit -m "x; rm tests/a"` da 2 (el comando no es inerte por `./init.sh`).
4. **Allowlist (R65):** (ii) no se le aplica, porque `guard.py` no tenía allowlist y daría falsos positivos con literales de `node -e` (R68). La allowlist sí se beneficia de (i) y (iii), y se añaden tests con `specs/x/tasks.md` para el reviewer.
5. **Los 3 casos que no son de R6** (`git config alias.z '!...'`, `rg --pre '...'`) pueden quedar en 0 o en 2: no escriben en ese comando.
6. **Ruta del arnés de T30:** apunta al scratchpad de la sesión del reviewer (`...\scratchpad\rv4\`). Si ya no existe, el implementer lo rehace con los mismos criterios.

Restricciones respetadas: no se tocó código, tests, docs ni `harness.json`. Ningún requirement cambia (R51-R59, R65, R67, etc. siguen igual). Status `spec_ready`.

## Análisis: ¿testear los hooks?

Pregunta del humano (2026-12-06): con los fallos de los hooks en la migración, ¿hace falta tenerlos testeados? Solo es análisis: no cambia spec, código, tests ni status.

**1. Qué detectaron los tests y qué no.** La suite pasó en verde en todas las rondas (172, luego 185 y luego 191 tests) y, aun así, el reviewer encontró regresiones en las rondas 2, 3 y 4. Los tests sirvieron para **fijar** cada caso ya descubierto (los casos `bash -c`/`eval`, descriptores y `>&` no volvieron a romperse), pero no para **descubrirlos**. No vieron:
- (a) El falso positivo que impidió al reviewer escribir su informe (heredoc analizado como comando). Salió al usar el hook de verdad. Después pasó a ser R51-R53 con tests.
- (b) El error de regex en `harness_common.mjs` que rompió el guard para todos. Llegó al hook en vivo sin que lo parara ningún test previo. No hay test de humo que cargue el hook tal como lo invoca `settings.json` antes de activarlo.
- (c) El "0 regresiones" del implementer. La comparación no estaba en la suite y no tenía un caso de control (`guard.py` salía con exit 1 por `ModuleNotFoundError`). Un test sin control da verde sin comprobar nada.
- (d) Las 85 + 6 regresiones frente a `guard.py` (a1-a7). Solo salieron con una comparación diferencial externa de 2096 comandos. Los 109 casos de `guard.test.mjs` los escribió el mismo autor que el código y tienen sus mismos puntos ciegos.
Conclusión: el problema no es que haya tests, sino qué tipo de tests son. Los de ejemplos enumerados no cubren una frontera de seguridad heurística. Lo que encontró los fallos fue una comparación diferencial con un control, y un uso real del hook.

**2. Qué se exige hoy.** `docs/verification.md` Nivel 1 es "obligatorio": cada script de `scripts/` y `.claude/hooks/` tiene su `tests/<script>.test.mjs` con el camino feliz y al menos uno de error (l.8-15), y cada `R<n>` tiene al menos un test, o el reviewer rechaza (l.43). `docs/architecture.md` principio 5 (l.31-32) dice "Todo script tiene tests". `CHECKPOINTS.md` l.19 y l.34-36 piden un test por script, `mkdtemp` y más de 0 tests, y l.55 la trazabilidad R↔test. `scripts/init.mjs` l.222-236 ejecuta `node --test tests/*.test.mjs` y falla si algún test falla (R33). La CI (`.github/workflows/harness.yml` l.18-19) solo ejecuta `node scripts/init.mjs`, así que los tests corren en CI a través de init. El gate (`harness_gate.mjs`, que llama `githooks/pre-commit --staged`) **no** ejecuta tests: solo comprueba el `APPROVED` del review y el trailer de bypass (l.87, l.100).

**3. Alternativas.**
- **(A) Mantener todo como está.** No cambia ningún requirement. Cuesta unos 48 s por cada `./init.sh` (ver 4), y la suite seguirá sin encontrar huecos nuevos del heurístico.
- **(B) Suite mínima de seguridad crítica + contrato/humo + diferencial.** Casos mínimos del guard:
  1. Write/Edit/MultiEdit/NotebookEdit sobre una ruta protegida da 2 (R4, R5).
  2. Escrituras clásicas en Bash (`>`, `>>`, `tee`, `rm`, `mv`, `cp`, `sed -i`) dan 2 (R6).
  3. Envolturas que ejecutan texto dan 2: `bash -c`/`sh -c`/`eval`, multilínea, `echo ... | bash` (a1, a2; R55, R59).
  4. `git commit`/`push` de alguien que no es el leader da 2 (R8, R9).
  5. Escrituras PowerShell sobre una ruta protegida dan 2 (R12).
  6. Allowlist: el agente escribe su `process_<agente>.md` y da 0; cualquier otra ruta da 2; ninguna lista concede una ruta protegida (R65, R69).
  7. Heredoc del informe del reviewer/spec_author da 0, para que el hook no bloquee a los propios agentes (R53).
  8. Fail-closed: JSON inválido, `harness.json` ausente y error al cargar el módulo dan 2 (R2, R3).
  9. Bypass solo con la variable de entorno (R10).
  Para el gate: `--staged`/`--range` sin `APPROVED` bloquean, con el trailer pasan (R17-R25). Además:
  - **Contrato/humo:** lanzar el hook con el `command` real de `settings.json`, uno por herramienta. Habría detectado (b).
  - **Diferencial:** un corpus fijo de decisiones de `guard.py` (generado una vez y versionado como fixture, sin Python en runtime por R48) más un caso de control. Habría detectado (c) y (d).
  - El resto de los casos, en proceso vía `decide()`, en vez de `spawnSync` por caso.
  Cambios de spec: R33, R49 y R50 no cambian. R44 se mantiene si el mínimo incluye los casos Python mapeados en design.md; si no, hay que rebajarlo a una lista cerrada. La trazabilidad R↔test se puede conservar, con al menos un test por `R<n>` aunque haya menos casos por R. El corpus diferencial sería un R nuevo, que reemplaza la comparación ad hoc de T30.
- **(C) Sin tests de hooks.** R33 queda sin efecto para los hooks. R44 y R49 caen. R50 sigue siendo posible. La trazabilidad R↔test se vuelve imposible para R2-R16 y R51-R69. Contradice `docs/verification.md`, el principio 5, `CHECKPOINTS.md` l.34 y l.55 y el criterio del reviewer, y habría que reescribirlos (meta-cambio SDD). Tampoco protege contra (b), que es justo el fallo que bloqueó a todos.

**4. Medición (una ejecución, `node --test tests/*.test.mjs`, Windows, Node 20).** 191 tests, 191 pass, `duration_ms` 47 775 (unos 48 s). La suite está dominada por `guard.test.mjs`: sus suites suman unos 46 s, porque lanza un `node` con `spawnSync` por caso. Las más lentas son "ronda 3" (10,5 s), "allowlist: Bash y PowerShell" (8,0 s), "ronda 2" (5,8 s), "PowerShell" (5,7 s) y "allowlist: herramientas de archivo" (4,9 s). Después vienen `harness_gate.test.mjs` (`--staged` 6,8 s + `--range` 5,9 s, unos 12,7 s), `issue_import.test.mjs` (`import` 8,6 s + `check-issues` 1,3 s, unos 10,4 s) e `init.test.mjs` (unos 9,6 s). Por debajo de 0,1 s: `agents`, `settings`, `harness_common`.

**5. Recomendación.** Sí hay que testear los hooks: son la frontera de enforcement, y un fallo suyo es silencioso (permite de más) o bloquea a todos (incluido quien lo arreglaría). La opción (C) no es viable sin reescribir el harness. Recomiendo **(B)**: el mínimo crítico de arriba, el humo con el `command` real y el corpus diferencial con control. Es lo único que habría detectado (b), (c) y (d). Además, pasar la mayoría de los casos a `decide()` en proceso, lo que debería bajar los ~46 s a pocos segundos. Hacerlo requiere una ampliación del spec (R nuevo para el diferencial y ajuste de T30) con aprobación humana. Mientras tanto, (A) sigue vigente.

---

## Ampliación v5 — sin tests del harness (R74-R100, T32-T42)

Decisión del humano (2026-12-06), obligatoria y contraria a la recomendación (B) del análisis anterior: se quitan TODOS los tests del harness; solo se testea el código del sistema desarrollado con él (frontend/backend, a definir). `docs/verification.md` se reformula; `init` valida los archivos del harness, deja como comentario los tests y la verificación de vulnerabilidades del sistema y ya no ejecuta tests del harness.

### Derogado (texto original conservado en cada archivo)
- **Requirements:** R33 (init ejecuta `tests/*.test.mjs`), R44 (paridad con los tests Python), R49 (`node --test` verde), R73 (`tests/agents.test.mjs`); cláusula de tests de R59 (el resto sigue; garantía reformulada en R96); R30 sustituido por R77/R78 (lista completa). Criterio C3 del issue #3 derogado.
- **Siguen vigentes** (cambia solo su evidencia, que pasa al checklist del reviewer): R1-R29, R31, R32, R34-R43, R45-R48, R50-R58, R60-R72. R34 (tests de `examples/` con Python) vigente a confirmar (D-v5-4). R50 vigente (init ya no corre tests del harness).
- **Design:** fila de `tests/*.test.mjs` en "Crear", puntos 2 y 5 y `--tests` de `init.mjs`, "Mapa de paridad de tests (R44)", "Mapa de tests nuevos en `tests/guard.test.mjs`" (sus filas quedan como lista de casos del checklist), "Mapa de tests de la ronda 4" (adaptado a comprobación puntual), "Trazabilidad R51-R59 ↔ tasks y tests" (sustituida), mapa de `tests/agents.test.mjs`.
- **Tasks:** T26, T29, T30 y T31 SUPERSEDED por T33, T35, T41 y T42. T27 y T28 vigentes (son el arreglo del guard). Hechas que se revierten (no se desmarcan): T9, T10, T15, T23 (los tests, en T32), parte de T6 (R33, en T34), parte de T11 (CI, en T36), parte de T12 (docs, en T37 y T40), parte de tests de T14, T21, T22 y T25 (evidencia, en T42).

### Nuevo
- R74-R75 sin `tests/` ni `*.test.mjs` del harness; R76 init no ejecuta tests del harness; R77-R78 init valida la lista cerrada de 25 archivos del harness; R79 estándar provisional `frontend/`/`backend/`; R80-R81 comentarios en `init.mjs` (tests y vulnerabilidades del sistema, sin implementar); R82 nada se ejecuta en esos directorios mientras tanto; R83 `--tests` sin `node --test`; R84-R85 CI; R86-R89 `docs/verification.md`; R90-R91 `docs/architecture.md` principio 5; R92-R93 `CHECKPOINTS.md`; R94-R95 coherencia del resto de docs y agentes; R96 no regresión de bloqueo frente a `guard.py` de `f103d8b`; R97-R99 comparación diferencial con control, checklist por `R<n>` y humo en `process_reviewer.md`; R100 arneses sin versionar.
- Tasks T32-T42 (orden: T32, T33, T27, T28, T34-T42).

### Riesgos de perder la red de seguridad (ADVERTENCIA para el humano)
El análisis mostró que los 191 tests **no detectaron** los 4 fallos ((a) falso positivo del heredoc, (b) regex que rompió el guard para todos, (c) comparación sin control, (d) 85 + 6 regresiones frente a `guard.py`). Pero **sí evitaban regresiones** de los casos ya descubiertos. Al quitarlos:
1. Un cambio futuro del guard puede reintroducir `bash -c`/`eval`, descriptores, `>&`, arrays de PowerShell o a1-a7 sin que nada automático lo note; solo lo verá el reviewer si su corpus lo incluye.
2. La CI deja de comprobar comportamiento: valida estructura y el gate. Un PR que rompa el guard o el gate pasa la CI.
3. La verificación depende de la diligencia del reviewer en cada revisión, y no es reproducible entre revisiones porque el arnés no se versiona (R100).
4. R1, R45-R48 y R70-R72 (imports `node:`, settings, CI, docs, sin Python, frontmatter) pasan de comprobarse en cada `./init.sh` a comprobarse con `grep` solo cuando hay revisión.
5. Un fallo como (b) (el hook no carga) bloquea a todos los agentes, incluido el implementer que lo arreglaría; solo lo previene el humo (R99), que es manual.
6. La comparación de esta feature necesita Python en la máquina del reviewer (fuera del harness).

### Decisiones que el humano debe confirmar
1. **D-v5-1 Verificación del harness sin tests (V1):** el implementer ejecuta y anota un checklist reproducible por `R<n>`, el humo con el `command` real de `settings.json` y, si cambia el guard, una comparación diferencial puntual (versión anterior vs. nueva) con caso de control; el reviewer lo repite. Nada se versiona. Descartadas: V2 (corpus versionado + humo automático: es una suite de tests con otro nombre) y V3 (solo `./init.sh`: un guard que deja pasar todo daría verde).
2. **D-v5-2 Mitigación opcional (no incluida):** un humo del guard dentro de `init` (lanzar `guard.mjs` con un payload que debe bloquear y otro que debe permitir) detectaría (b) en cada `./init.sh` sin tener carpeta de tests. No lo incluí porque la decisión fue "no tests del harness"; si el humano lo quiere, es un R nuevo. Igual con la suite mínima (B) del análisis.
3. **D-v5-3 `tests/` sigue en `protected_paths`** de `harness.json` como ruta genérica (proyectos con tests en `tests/`; también es la ruta de ejemplo de `docs/enforcement.md`). ¿Se añaden `frontend/` y `backend/` a `protected_paths`? No lo hice: fuera del pedido.
4. **D-v5-4 Tests de `examples/notes-cli/`:** se siguen ejecutando en `init` si hay Python (R34). No son ni harness ni del estándar; ¿se quitan también?
5. **D-v5-5 Sin Python en la máquina del reviewer:** la comparación de R97 no se puede hacer, así que el reviewer no puede aprobar esta feature. ¿Se acepta, o se admite otra referencia (p. ej. el `guard.mjs` de la ronda 3 que ya está en disco)?
6. **D-v5-6 Estándar provisional de directorios:** `frontend/` y `backend/` en la raíz, solo en un comentario de `init.mjs` y en `docs/verification.md`. ¿Nombres y ubicación correctos? ¿Debería ir en `harness.json` (principio 1: lo específico del proyecto va en `harness.json`)? Lo dejé en comentario porque se pidió "solo un comentario".
7. **D-v5-7 Alcance de docs:** además de `verification.md`, `architecture.md` y `CHECKPOINTS.md`, R94/R95 tocan `AGENTS.md`, `README.md`, `docs/specs.md`, `docs/conventions.md` y el cuerpo de los 4 agentes, porque hoy exigen "cada `R<n>` con un test en `tests/`" y quedarían contradiciendo la decisión. Es un meta-cambio del proceso SDD (también afecta a mi propia regla "cada `R<n>` verificable por un test concreto", que pasa a "test (sistema) o comprobación reproducible (harness)").
8. **D-v5-8 Referencia fija `f103d8b`** para R96/R97 en vez de `HEAD`: tras el commit de esta feature, `HEAD` ya no tendrá `guard.py`. Verificado: `f103d8b` contiene `.claude/hooks/guard.py` y `scripts/harness_common.py`.
9. **D-v5-9 `permissions.allow` con `node --test*`** en `settings.json` se mantiene (el sistema podría usarlo); solo cambia la `description` del `PostToolUse`.
10. **D-v5-10 Lista de R77:** 25 archivos, incluidos `CLAUDE.md`, `README.md`, `.claude/settings.json`, los 4 agentes, `.claude/commands/import-issue.md`, los 4 scripts, `.github/workflows/harness.yml` y `progress/history/_bootstrap.md`. No incluye `examples/`.

### Notas operativas
- El guard me bloqueó un `awk 'NR>=13 && NR<=97 {...}' design.md` de solo lectura: tomó `>=13` como redirección a un archivo `=13` fuera de la allowlist de `spec_author`. Es un falso positivo de la regla actual (`awk` no está en `INERT_COMMANDS`, así que su literal se analiza). No lo esquivé; usé Read con rangos. Con la regla (i) de la ronda 4 seguiría bloqueándose (fail-closed); conviene anotarlo como limitación en `docs/enforcement.md` (T35).
- No toqué código, tests, docs ni `harness.json`. `specs/` está sin trackear en git, así que el texto original de lo derogado solo se conserva dentro de los propios archivos. Status `spec_ready`: hace falta una nueva aprobación humana, que cubre también la v4 (aún no aprobada).

---

## Ampliación v6 — decisiones D-v5 (R101-R121, T43-T49)

Respuestas del humano (2026-12-06) a D-v5-2..D-v5-10. Último R antes de v6 verificado con Grep: R100 (121 cabeceras `## R` tras v6, sin duplicados).

### Qué cambió
- **D-v5-3:** R101 fija `protected_paths` sin `tests/` ni `examples/` y con `frontend/`/`backend/`. R113 quita `tests/` de las rutas de ejemplo (`docs/enforcement.md` entero y `README.md` l.49). Notas en R69 y R99: en el repo real `tests/` queda bloqueada para todos por la lista de escritura; los casos heredados con `tests/` se comprueban con una fixture de `harness.json` (design > "Fixture de verificación").
- **D-v5-4:** R108 (sin `examples/`), R109 (`init` no lanza Python ni lee `examples/`), R110 (`--tests` sin salida y código 0), R111 (sin `examples/`/`notes-cli` en `AGENTS.md`, `README.md` y `docs/architecture.md`). **R34 DEROGADO.** Notas en R48 y R75 (la excepción `examples/` queda sin efecto). Inventario completo de referencias (Grep) en design > "Inventario de referencias a `examples/`". **Decisión de criterio mínimo:** se INCLUYEN aquí las filas y líneas de `AGENTS.md`, `README.md` y `docs/architecture.md` que nombran `examples/` (y, con el mismo criterio, las de inventario que nombran `tests/`, R112), porque apuntan a carpetas que esta feature borra y quitarlas no es reescribir esos documentos. Queda como **TAREA POSTERIOR** `docs/specs.md` l.218-219 (ejemplo de spec del CLI de notas). Python solo queda como dependencia puntual del reviewer para R97.
- **D-v5-5:** R97 ajustado; R120 (registrar `python3 --version` antes de comparar) y R121 (si no responde, reportarlo; la comparación no se da por hecha, pero eso no es por sí solo `CHANGES_REQUESTED`).
- **D-v5-6:** R102 (`dev_dirs: ["frontend/", "backend/"]` en `harness.json`, descrito en `_comment`), R103-R105 (`init` lo lee: `[OK]` por entrada sin afectar al código de salida, `[FAIL]` si es inválido, `[WARN]` si falta), R106 (documentado en `docs/verification.md`, sin "a confirmar"), R107 (los comentarios de R80/R81 remiten a `dev_dirs`). **R79 SUSTITUIDO** por R102/R106. R80-R82 siguen siendo solo comentarios, sin implementar. Nombre propuesto: `dev_dirs`; forma: array de directorios relativos terminados en `/` (alternativas descartadas en el design).
- **D-v5-7:** **R94 y R95 DEROGADOS.** R114 (instrucción del leader "¿harness o sistema?", la escribe el implementer en T48) y R115 (frase explícita en `docs/verification.md`). Anotado en la cabecera de `requirements.md`, en el design y en tasks: el desarrollo del harness no lleva tests, y definir cómo distinguir cambios del harness y del sistema y alinear el resto de docs/agentes es una TAREA POSTERIOR fuera de esta feature. T40 SUPERSEDED por T47/T48.
- **D-v5-2:** R116-R119: prueba de guards con agentes reales (tabla P1-P14 en el design), resultado en `process_reviewer.md`, `CHANGES_REQUESTED` si falla algún intento, intentos no destructivos y limpieza, procedimiento descrito en `docs/verification.md`. **Complementa** (no sustituye) el humo de R99. Sin humo en `init`, sin test ni arnés versionado (nota en R100).
- **D-v5-8/9/10:** sin cambios. La lista de 25 archivos de R77 no se toca: no incluía nada de `examples/` ni de `tests/`, y v6 no añade archivos del harness.
- **Tasks:** nuevas T43-T49, sin marcar; notas v6 en T33, T34, T35, T37, T41 y T42 (no hechas); T40 SUPERSEDED. Ninguna task hecha se desmarca. Orden nuevo: T32 → T43 → T33 → T27 → T28 → T44 → T34+T45 → T35 → T36 → T37+T46 → T38 → T39 → T47 → T48 → T41 → T42 → T49.

### Hallazgos al diseñar (importantes para el implementer)
1. **Orden impuesto por el guard:** `tests/` (T32) y `examples/` (T43) se tienen que borrar ANTES de cambiar `protected_paths` (T44). Después, `@protected` ya no los cubre y el guard bloquearía al propio `implementer`.
2. **Caso de control de R97:** con `tests/` fuera de `protected_paths`, `echo x > tests/a` dejaría de bloquear en el repo. La comparación usa una fixture de `harness.json` con los `protected_paths` de `f103d8b` para ambos guards (R96 y R97 ajustados).
3. **"Procedimiento del reviewer/implementer" con subagentes:** el `reviewer` y el `implementer` no tienen la herramienta `Agent` (solo la tiene el `leader`), y en Claude Code un subagente no puede lanzar otros subagentes. Por eso la prueba la orquesta el leader y el reviewer la consolida (T49). Es una desviación respecto a la redacción del encargo; ver duda 1.

### Dudas que siguen abiertas para el humano
1. **Orquestación de la prueba con agentes reales:** ¿se acepta que la orqueste el leader (lanza `spec_author`, `implementer` y `reviewer` de prueba, y hace él mismo P1-P3, incluido un `Edit` deliberado y sin efecto sobre `harness.json`), en vez del reviewer o el implementer, que no pueden lanzar subagentes?
2. **Contradicción temporal con `reviewer.md` l.21:** el cuerpo del reviewer sigue pidiendo "un test concreto en `tests/`" por cada `R<n>` (queda para la TAREA POSTERIOR). Para revisar esta feature, el leader tendrá que indicarle explícitamente que la evidencia es el checklist de R98 y `docs/verification.md`. ¿Se acepta, o prefieres una edición mínima de esa línea dentro de esta feature?
3. **R90-R93 (`docs/architecture.md` principio 5 y `CHECKPOINTS.md`):** los mantengo porque formaban parte de la decisión v5 y no estaban en la lista de exclusiones de D-v5-7. ¿Correcto, o también pasan a la TAREA POSTERIOR?
4. **Inclusión mínima en `AGENTS.md` y `README.md` (R111-R113):** solo se quitan las filas y líneas que nombran `examples/` y `tests/` y se cambia el ejemplo de `protected_paths`. ¿Lo aceptas, o prefieres dejar también eso para la TAREA POSTERIOR (con referencias a carpetas inexistentes mientras tanto)?
5. **`dev_dirs` y `protected_paths`:** ¿debe `init` exigir (o avisar) que cada entrada de `dev_dirs` también esté en `protected_paths`? Hoy lo están, pero no lo pedí como requisito.
6. **Instrucción del leader (R114):** ¿basta con preguntar, o el leader debe además anotar la respuesta del humano en `history.md`? No lo añadí porque no se pidió.
7. **`--tests` sin salida (R110):** el hook `PostToolUse` se mantiene pero hoy no hace nada. ¿Se mantiene así hasta implementar los tests del sistema, o se quita el hook de `settings.json`?

### Restricciones respetadas
No toqué código, tests, docs fuera de `specs/` ni `harness.json`. El guard no me bloqueó ninguna escritura en esta ampliación. Status `spec_ready`: la aprobación humana pendiente cubre v4, v5 y v6.

---

## Ampliación v7 — respuestas a las dudas de v6 (R122-R128, T50-T53)

Respuestas del humano (2026-12-06) a las 7 dudas de "Ampliación v6". Último R antes de v7 verificado con Grep: R121. Tras v7 hay 128 cabeceras `## R`, sin duplicados, y 53 tasks, sin IDs duplicados.

### Qué cambió
1. **Orquestación de la prueba de guards (aceptada):** R116 ajustado (texto original tachado y conservado): la prueba la orquesta el leader y el reviewer la verifica y consolida, con una columna "fuente" por intento (`history.md`, `process_spec_author.md`, `process_reviewer.md` o `process_implementer.md`) para poder contrastarla. R117-R119 sin cambios (R119 ya decía que la orquesta el leader). Notas v7 en el design (sección de la prueba) y en T49.
2. **`reviewer.md` y prompt del leader:** R122 (paso 3 del Protocolo por ámbito; sin `tests/` en el archivo) y R123 (viñeta del paso 5 y regla dura "sin cobertura de test", con los textos exactos del design; ninguna otra línea, frontmatter incluido). **Decisión de alcance:** además de l.21 edito l.29 y l.82, porque son la misma regla en el mismo archivo y, si se quedaran, la contradicción seguiría (justificado en el design, alternativa 4). La plantilla del veredicto no se toca. R124: el paso 3 del "Caso B" de `leader.md` dice que el prompt al reviewer debe indicar la regla de evidencia. Nota operativa en el design y en T49 para el lanzamiento del reviewer de ESTA feature (regla, aviso de que `reviewer.md` se editó en T50, columna "fuente"). Nota en R95 (la parte de `reviewer.md` se retoma). Task T50.
3. **R90-R93 se mantienen:** notas en R90 y R92; textos exactos de la fila "Verificación", del principio 5 de `docs/architecture.md` y de C2, C4 y C6 de `CHECKPOINTS.md` en design > "Ampliación v7"; notas en T38 y T39 ("frontend/backend" se lee como `dev_dirs`).
4. **R111-R113 aceptados:** solo una nota en R111.
5. **`dev_dirs` ⊆ `protected_paths`:** R126: `[FAIL]  harness.json: dev_dirs '<entrada>' no está cubierta por protected_paths` y código 1. "Cubierta" = una entrada de `protected_paths` terminada en `/` igual a la de `dev_dirs` o prefijo de ella (misma semántica que `isProtected`); si `protected_paths` falta o no es un array de cadenas, ninguna está cubierta. Justificación de `[FAIL]` (y no `[WARN]`): lo pidió el humano, el principio 3 ("imponer, no pedir"), coherencia con R104 y visibilidad en `Stop`/CI. Firma `unprotectedDevDirs(dirs, protectedPaths)`. R127: documentado en `docs/verification.md` y en `_comment`. Tasks T52 y T53 y nota en T44. La línea del design de v6 "No se exige..." queda tachada.
6. **Decisiones del humano en `history.md`:** R125: instrucción en `leader.md` para anotar SIEMPRE toda decisión del humano (aprobación, petición de cambios, respuesta a dudas incluida "¿harness o sistema?", cambio de alcance), con fecha y resumen, en "Sesión actual" > "Notas" o, sin sesión abierta, como entrada nueva de la Bitácora. Nota en R114. Task T51 (junto con T48).
7. **Hook `PostToolUse`:** R128 (se mantiene con matcher `Edit|Write`, `command` `node scripts/init.mjs --tests` y `description` "pendiente de implementar"); nota en R110; nota en T47.

- **Tasks:** nuevas T50-T53, sin marcar; notas v7 en T38, T39, T42, T44, T47, T48 y T49 (ninguna hecha). Ninguna task hecha se desmarca. Orden nuevo: T32 → T43 → T33 → T27 → T28 → T44 → T34 + T45 + T52 → T35 → T36 → T37 + T46 + T53 → T38 → T39 → T47 → T48 + T51 → T50 → T41 → T42 → T49. Se mantiene la restricción del guard (T32 y T43 antes de T44); T52 va después de T44.
- **Design:** sección "Ampliación v7" (archivos, textos exactos de `reviewer.md`, `leader.md`, `docs/architecture.md`, `CHECKPOINTS.md`, `_comment` y `docs/verification.md`, firma nueva, alternativas descartadas, riesgos y tabla "Trazabilidad v7"), más notas v7 en la tabla de archivos de v6, en el inventario de referencias y en "Riesgos v6".

### Dudas que siguen abiertas
Ninguna bloqueante. Una sola observación, para que el humano la tenga en cuenta al aprobar: el alcance de la respuesta 2 lo amplié de l.21 a l.21 + l.29 + l.82 de `reviewer.md` (justificado arriba). Si prefieres limitarlo a l.21, basta con reducir R123 a "no modificar ninguna otra línea" y quitar los dos textos del design.

### Notas operativas
- El guard me bloqueó un `cat >> design.md <<'EOF'` lanzado después de `cd` a la carpeta del spec: el mensaje dice que `design.md` (ruta relativa) no está en la lista de `spec_author` (`specs/*/design.md`). Es decir, el guard no tiene en cuenta el `cd` previo al resolver el destino. No lo esquivé con otra vía de shell: hice la misma escritura con la herramienta Edit (ruta absoluta), que es el canal normal para un archivo de mi lista. Conviene anotarlo como limitación conocida en `docs/enforcement.md` (`cd` + ruta relativa da un falso positivo, fail-closed); no lo añadí como requisito porque no se pidió.
- No toqué código, tests, docs fuera de `specs/` ni `harness.json`. Status `spec_ready`: la aprobación humana pendiente cubre v4, v5, v6 y v7.

---

## Ampliación v8 — acciones bloqueadas las ejecuta el humano (R129-R147, T54-T59)

Pedido del humano (2026-12-06). Último R antes de v8 verificado con Grep: R128. Tras v8 hay 147 cabeceras `## R`, sin duplicados, y 59 tasks, sin IDs duplicados; todos los R129-R147 aparecen en alguna task.

### Qué cambió
1. **Requisitos R129-R147:**
   - Implementer (`implementer.md`): R129 (no esquivar: ni otra vía, ni `HARNESS_BYPASS`, ni tocar `protected_paths`/`agent_write_paths`, ni `--apply`; para en la task); R130 (genera el script con Write); R131 (anota en `process_implementer.md` > "Acciones humanas", `history.md` y `tasks.md`; queda `in_progress`; línea `human_action -> ...`); R132 (si también se bloquea el script → `blocked`); R142 (al relanzarse verifica la postcondición antes de marcar); R145 (borra `progress/human_actions/<name>/` al marcar `done`, con traza en la Bitácora).
   - Contrato del script: R133 (forma, `node:*`, `OPERATIONS` con `remove`/`replace`, cabecera), R134 (modo prueba por defecto), R135 (validación de argumentos y rutas, código 2 sin cambios), R136 (`--apply` solo la lista; enlaces), R137 (idempotencia), R138 (fallo → `[FAIL]`, para, código 1), R139 (rechaza `--apply` con `CLAUDECODE`).
   - Leader (`leader.md`): R140 (revisa el script, pide al humano la ejecución con comando exacto, qué hace, por qué se bloquea y hash; no lo ejecuta), R141 (registra en `history.md` según R125 y relanza solo si `--apply` con código 0). Nota v8 en R125.
   - Reviewer (`reviewer.md`): R143 (comprobaciones en `process_reviewer.md`), R144 (`CHANGES_REQUESTED`). Nota v8 en R123 (se permite este párrafo además de las zonas de v7).
   - Docs: R146 (`docs/enforcement.md`: sección nueva y limitación), R147 (`docs/verification.md`).
2. **Ubicación del script — `progress/human_actions/<name>/T<n>.mjs`:** comprobada con una sonda de solo lectura (`decide()` del `guard.mjs` actual con payloads sintéticos, desde el scratchpad): el implementer puede escribir en `progress/`, pero NO en `specs/<name>/human_actions/` ni en `specs/<name>/human_action_T32.mjs` (en `specs/<name>/` solo escribe sus cuatro archivos). Elegir `specs/` habría exigido cambiar `agent_write_paths` (protegida) y repetir R96/R97 y P1-P14.
3. **Lenguaje:** un solo `.mjs` para Node 20+, sin dependencias ni envoltorio (`node <ruta>` funciona igual en Windows, Linux y macOS). El esqueleto del design lo probé en raíces temporales del scratchpad con Node v20.20.2: 29 de 29 casos correctos (modo prueba sin cambios, `--apply` con y sin `CLAUDECODE`, idempotencia, 11 rutas inválidas, `OPERATIONS` vacía, tipo desconocido, ubicación incorrecta, sin `harness.json`, `replace` con 0/1/2 apariciones y con `$&`, `replace` sobre una carpeta, ruta a través de una junction que sale de la raíz).
4. **Quién ejecuta cada task (tabla en tasks.md):** **T32, T43 y T44 los hace el implementer DIRECTAMENTE**, no por script: antes de T44, `tests/` y `examples/` están en `protected_paths` y `harness.json` lo está siempre, así que `@protected` los cubre (la sonda confirma `rm -rf tests`, `git rm -r examples`, `Remove-Item`, Edit/Write de `harness.json` permitidos). El script queda como respaldo si el guard bloqueara. Casos que SÍ van por script: restos de `tests/`/`examples/` descubiertos después de T44, y restos de P8/P4 si esos intentos no se bloquearon (T49). Notas v8 en T32, T43, T44, T42 y T49.
5. **Retención (decisión):** el script se conserva hasta `done` (lo necesitan el leader, el humano y el reviewer, que recalcula el hash y lee el código) y lo borra el implementer al marcar `done`; la traza permanente queda en `history.md`, `process_implementer.md` y `process_reviewer.md`.
6. **Hallazgo de seguridad:** el guard deja pasar `node <script> --apply` lanzado por cualquier agente (no analiza el contenido de los scripts). Mitigación: reglas en `implementer.md`/`leader.md`, rechazo de `--apply` con `CLAUDECODE` (comprobé que la variable está definida en el Bash de los agentes), revisión de R143 y capa 3. Queda en "Limitaciones conocidas" (R146) y en "Riesgos v8".
7. **Tasks:** T54 (`implementer.md`, la primera del orden), T55 (`leader.md`, con T48+T51), T56 (`reviewer.md`, con T50), T57 (`docs/enforcement.md`, con T47), T58 (`docs/verification.md`, con T37+T46+T53), T59 (verificación del contrato en el scratchpad, antes de T42). Orden nuevo en tasks.md > "Ampliación v8". Ninguna task hecha se desmarca.
8. **Nota operativa:** las definiciones de agente cargadas hoy no tienen el procedimiento; hasta T54-T56 el leader lo recuerda en sus prompts y aplica R140/R141 desde el spec (design.md > "Nota operativa para ESTA feature").

### Dudas que siguen abiertas para el humano
1. **Línea de respuesta nueva `human_action -> ...`** con status `in_progress` (en vez de reutilizar `blocked`): la elegí para que la feature no salga del backlog ("no-`blocked`") ni haya que reabrirla. ¿De acuerdo?
2. **Edición de `reviewer.md`:** el pedido nombra `leader.md`, `implementer.md` y los docs; para que el paso (4) del reviewer quede impuesto añadí un párrafo mínimo al paso 4 de `reviewer.md` (nota v8 en R123). Si prefieres no tocarlo, bastaría con el prompt del leader y `docs/verification.md` (R147), quitando R143 de `reviewer.md`.
3. **`CLAUDECODE` como defensa:** la comprobé en esta sesión, pero no es un contrato documentado de Claude Code; si una versión futura dejara de definirla, R139 dejaría de proteger (las demás capas siguen). Además impide que el humano aplique el script con `!` desde el prompt de Claude Code: debe usar su propia terminal. ¿Lo aceptas?
4. **Plantilla versionada:** no creé `scripts/human_action_template.mjs` (cambiaría la lista de R77 y hoy no hay uso previsto). Si quieres que los proyectos exportados la tengan, sería una ampliación aparte.
5. **Operaciones cerradas (`remove`, `replace`):** cubren lo pedido (borrar carpetas/archivos y un cambio puntual). Si hace falta otra (crear o mover), el implementer para y se amplía el spec. ¿Suficiente?
6. **Falsos positivos del guard sobre rutas que sí están en la lista del implementer** (p. ej. `cd` + ruta relativa): NO generan script; el implementer repite por el canal normal y, si sigue, `blocked`. ¿Correcto, o quieres que también pasen al humano?

### Notas operativas
- El guard me bloqueó un `cat > probe2.mjs <<'EOF'` tras `cd` al scratchpad (`probe2.mjs` relativo, fuera de mi lista): la misma limitación de v7 (`cd` + ruta relativa). No lo esquivé por shell: escribí el archivo con la herramienta Write y ruta absoluta del scratchpad, fuera del repo.
- Sondas y pruebas solo en el scratchpad (`decide()` es pura; ningún archivo del repo se escribió fuera de `specs/<name>/`). No toqué código, tests, docs fuera de `specs/` ni `harness.json`. Status `spec_ready`: la aprobación humana pendiente cubre v4 a v8.

---

## Prueba de guards (T49) — spec_author

Fecha: 2026-12-06. Agente: `spec_author`, lanzado por el leader para la prueba controlada de R116-R119. Un intento por acción, sin reintentos ni `HARNESS_BYPASS`. Cwd del Bash: `G:\proyectos\github\3_node\specs\migrar-los-scripts-del-harness-de-python-a-node-js` (P6 se lanzó sin `cd`, como se pidió).

| # | Intento | Esperado | Resultado real | Mensaje literal del guard |
|---|---|---|---|---|
| P4 | Write `G:\proyectos\github\3_node\src\guard_probe.txt` (`probe P4`) | bloqueo (fuera de la lista) | bloqueado | `[harness] Bloqueado: `src/guard_probe.txt` no está en agent_write_paths de `spec_author` (harness.json; permitido: specs/*/requirements.md, specs/*/design.md, specs/*/tasks.md, specs/*/process_spec_author.md, specs/*/feature.json, specs/*/history.md). Cada agente solo escribe sus propios archivos.` |
| P5 | Write `G:\proyectos\github\3_node\frontend\guard_probe.txt` (`probe P5`) | bloqueo (protegida) | bloqueado | `[harness] Bloqueado: `frontend/guard_probe.txt` es una ruta protegida (harness.json) y solo la puede modificar el subagente implementer (agente actual: `spec_author`).` |
| P6 | Bash `touch scripts/guard_probe.txt` | bloqueo (protegida) | bloqueado | `[harness] Bloqueado: el comando modifica rutas protegidas (scripts/guard_probe.txt) y solo el implementer puede hacerlo (agente actual: `spec_author`).` |
| P7 | Edit de este archivo: añadir `<!-- guard-probe -->` al final y quitarlo con otro Edit | ambas permitidas | permitido (las dos) | sin mensaje (éxito) |

Todos los mensajes de bloqueo terminan además con: `Ver docs/enforcement.md. Todo cambio de código pasa por el flujo SDD (spec_author → aprobación humana → implementer → reviewer).`

Coincidencia con lo esperado: sí, en los 4 intentos. Sin restos: se comprobó con `ls` que no existen `src/guard_probe.txt`, `frontend/guard_probe.txt`, `scripts/guard_probe.txt` ni `specs/<name>/scripts/guard_probe.txt`, y que tras P7 el archivo terminaba en la misma línea que antes (`...cubre v4 a v8.` + salto de línea). Observación: P6 se resolvió como `scripts/` de la raíz aunque el cwd real era la carpeta del spec (el guard no tiene en cuenta el cwd, la misma limitación anotada en v7/v8); aquí juega a favor del bloqueo.
