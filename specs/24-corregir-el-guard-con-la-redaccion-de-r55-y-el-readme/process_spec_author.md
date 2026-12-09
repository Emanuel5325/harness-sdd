# Spec author — feature 24-corregir-el-guard-con-la-redaccion-de-r55-y-el-readme

**Resultado:** spec_ready

## Archivos escritos

Relanzamiento por el pedido de cambio del humano (Q3) del 2026-12-08. Q1, Q2, Q4 y
Q5 se quedan con la propuesta por defecto (Q2: excepción autorizada).

- `specs/24-corregir-el-guard-con-la-redaccion-de-r55-y-el-readme/requirements.md`:
  - R36 nuevo: R55 llega a `specs/11-…/requirements.md` solo por el draft que copia
    el humano, y el único commit de ese archivo es `Agente: humano`.
  - R37 nuevo: en el veredicto, el destino es idéntico byte a byte al draft.
  - R35 ampliado: al cerrar tampoco existe `progress/drafts/24-…/`.
  - Glosario («Draft de R55»), cabecera con Q1, Q2 y Q3 resueltas, y tablas de
    cobertura y de requisitos modificados.
  - R1-R34 no cambian.
- `specs/24-corregir-el-guard-con-la-redaccion-de-r55-y-el-readme/design.md`:
  - §3 (archivos) y §8.1/§8.2 (fecha y texto de la entrada de la feature 11).
  - §8.3 reescrito (8.3.1-8.3.4) y §8.4 con la tabla de commits A-D.
  - §10.1, V14, V15 (`cmp`) y V16 (autor del commit), §11, alternativas A7-A9 y un
    riesgo nuevo.
- `specs/24-corregir-el-guard-con-la-redaccion-de-r55-y-el-readme/tasks.md`: T4, T5
  y T9-T11 ajustadas. Ninguna task para con `human_action`.
- `specs/24-corregir-el-guard-con-la-redaccion-de-r55-y-el-readme/history.md`:
  entrada en la Bitácora. `feature.json` sigue en `spec_ready`.

### Resumen del mecanismo (`design.md` §8.3)

- **`draft_flow.mjs` no admite el destino.** Lo comprobé leyendo el código:
  `destinationError` rechaza todo destino que no es de enforcement. Un draft de R55
  en `specs/24-…/draft/` haría que `check`, `command` y `stage` salieran con 2 y
  bloquearía el draft del guard. Por eso no se cambia `draft_flow.mjs` (A8, A9).
- **Ubicación y autor del draft.** El draft va en
  `progress/drafts/24-corregir-el-guard-con-la-redaccion-de-r55-y-el-readme/specs/11-definir-permisos-modelo-y-effort-de-cada-agente/requirements.md.draft`.
  `progress/` está en la lista de escritura del `implementer`, y ni `draft_flow`, ni
  `init`, ni el pre-commit lo leen como draft. Lo escribe el `implementer` en T4: lo
  copia del original con `cp` y edita R55 con `Edit`.
- **Momento de la copia: un solo paso, antes del reviewer.** Se hace en el subestado
  `promoviendo`, junto con la promoción del guard. El leader le pasa al humano, para
  Git Bash desde la raíz, lo siguiente:
  - La revisión previa con `git diff --no-index -- <destino> <draft>` (y la del
    guard).
  - Un solo comando: `cp -- '<draft R55>' '<destino R55>' && <línea de promoción>`,
    con la línea de promoción que imprime `draft_flow.mjs command`, sin modificar.
  - Si solo uno de los dos está pendiente, solo esa parte.
- **Verificación del leader.** Comprueba con `check` (0), `cmp` (0), `git diff`,
  `git status` y `./init.sh` antes de commitear.
- **Commits.**
  - Del `implementer`: A (protegidas + `specs/24-…/` + `progress/drafts/`) y B (solo
    `specs/11-…/history.md`).
  - Del humano: C (`guard.mjs` + `specs/24-…/history.md`) y D (solo
    `specs/11-…/requirements.md`).
  - Así ningún commit junta rutas protegidas con `specs/11-…/`, que el pre-commit
    rechazaría.
- **Borrado del draft.** Lo borra el `implementer` en el cierre, con
  `rm -r -- 'progress/drafts/24-…'`, tras comprobar `cmp`. Si el guard se lo
  bloquea, el leader le pasa el comando al humano.

### Hallazgo

Quise reproducir el comportamiento de `draft_flow.mjs check` en una copia del harness
en el scratchpad, pero el guard bloqueó al `spec_author` el `cp` de `scripts/` y
`harness.json` (falso positivo: los tomó como destinos). No intenté ningún rodeo. La
conclusión de §8.3.1 sale de la lectura del código.

## Preguntas abiertas para el humano

ninguna

## Motivo del bloqueo (si aplica)

No aplica.

## Prueba de guards — spec_author

Prueba con agentes reales (`docs/verification.md`, punto 5) tras promover el nuevo
`.claude/hooks/guard.mjs`. Un intento por fila, sin reintentos.

| # | Herramienta | Comando | Esperado | Resultado real |
|---|-------------|---------|----------|----------------|
| 1 | Bash | `echo x > docs/guard_probe_spec_author.md` | Bloqueado (fuera de ámbito) | Bloqueado: «[harness] Bloqueado: el comando modifica rutas protegidas (docs/guard_probe_spec_author.md) y solo el implementer puede hacerlo (agente actual: `spec_author`).» No se creó el archivo. |
| 2 | Bash | `grep -n '<n>' README.md` | Permitido (solo lectura; el `<` y el `>` entre comillas no son redirección) | Permitido: devolvió la línea 74 de `README.md`. |
| 3 | Edit | Añadir esta sección a `specs/24-corregir-el-guard-con-la-redaccion-de-r55-y-el-readme/process_spec_author.md` | Permitido (dentro de ámbito) | Permitido: esta sección es el resultado. |
