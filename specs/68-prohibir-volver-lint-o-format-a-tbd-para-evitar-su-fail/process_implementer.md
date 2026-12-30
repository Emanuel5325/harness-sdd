# Implementación — feature 68-prohibir-volver-lint-o-format-a-tbd-para-evitar-su-fail

**Resultado:** done

Vuelta 1/3. `N=68-prohibir-volver-lint-o-format-a-tbd-para-evitar-su-fail`.

## Archivos

| Archivo | Creado/modificado | Motivo |
|---------|-------------------|--------|
| `docs/verification.md` | modificado | Párrafo «Prohibido volver a `tbd`» de `design.md` §3.1 (R1) |
| `specs/$N/draft/_claude/agents/reviewer.md.draft` | creado | Paso 5 y sección «Linter y formato» de `design.md` §3.2 (R2) |
| `specs/$N/draft/_claude/agents/implementer.md.draft` | creado | Sección «Linter y formato» de `design.md` §3.3 (R4) |
| `specs/$N/tasks.md`, `history.md`, `process_implementer.md` | modificado / creado | Estado de la feature |

## Trazabilidad

| R<n> | Comprobación (comando o inspección) | Resultado esperado | Resultado obtenido |
|------|-------------------------------------|--------------------|--------------------|
| R1 | V1: lectura de `docs/verification.md`, «Linter y formato» | El párrafo de §3.1, tras «Quién corrige» | Presente: «Quién corrige» en la línea 121, «Prohibido volver a `tbd`» en la 126 y «Auditoría: contrato e informe» en la 131; texto igual al de §3.1 |
| R2 | V2: lectura de `.claude/agents/reviewer.md` en la raíz de `stage`, paso 5 y «Linter y formato» | Los textos nuevos de §3.2 | Paso 5 nuevo en las líneas 47-49; sección en las líneas 172-176, entre «Forma de la cobertura» y «Formato del veredicto» |
| R2, R3, R4 | V3: `for a in implementer reviewer; do diff .claude/agents/$a.md specs/$N/draft/_claude/agents/$a.md.draft; done` | Solo la sección de §3.3 y los dos cambios de §3.2 | `implementer`: `221a222,227` (la sección de §3.3). `reviewer`: `47,48c47,49` (paso 5) y `169a171,176` (sección). Nada más |
| R3 | V4: `git diff --name-only --merge-base origin/main -- . ':!specs'` y `node scripts/draft_flow.mjs check $N` (`origin/main` `c16e765`) | Solo `docs/verification.md`; los dos `[PEND]` como únicos destinos, código 1 | `docs/verification.md`; `[PEND]  .claude/agents/implementer.md (modificado)` y `[PEND]  .claude/agents/reviewer.md (modificado)`, código 1. `git status --porcelain` no muestra otros archivos sin trackear fuera de `specs/` |
| R4 | V5: lectura de `.claude/agents/implementer.md` en la raíz de `stage`, «Linter y formato» | El texto de §3.3, antes de «Modo merge» | Sección en las líneas 222-226; «Modo merge» en la 228 |

`./init.sh`: código 0 en la raíz de `stage` y en el repositorio.

## Salida de ./init.sh (repositorio)

```
[OK]    docs/index.md: 157 enlaces locales apuntan a archivos existentes
[WARN]  frontend/: comando de tests por definir (tbd): no se ejecuta
[WARN]  frontend/: comando de cobertura por definir (tbd): no se ejecuta
[WARN]  frontend/: comando de linter por definir (tbd): no se ejecuta
[WARN]  frontend/: comando de formato por definir (tbd): no se ejecuta
[WARN]  frontend/: comando de auditoría por definir (tbd): no se ejecuta
[WARN]  backend/: comando de tests por definir (tbd): no se ejecuta
[WARN]  backend/: comando de cobertura por definir (tbd): no se ejecuta
[WARN]  backend/: comando de linter por definir (tbd): no se ejecuta
[WARN]  backend/: comando de formato por definir (tbd): no se ejecuta
[WARN]  backend/: comando de auditoría por definir (tbd): no se ejecuta
── 6. Resumen ──────────────────────────────────────────
[OK]    Entorno listo. Puedes empezar a trabajar.
```

Son las líneas filtradas (enlaces, `[WARN]`, `[FAIL]` y resumen); no hubo ningún
`[FAIL]`. `git diff --check` sale con código 0.

## Draft de enforcement

`node scripts/draft_flow.mjs check $N` (código 1):

```
[PEND]  .claude/agents/implementer.md (modificado)
[PEND]  .claude/agents/reviewer.md (modificado)
```

- **Directorio de `stage`:**
  `C:\Users\rogar\AppData\Local\Temp\claude\s\324433541885\scratchpad\stage68`
  (fuera del repositorio; borrado tras las comprobaciones).
- **Comprobaciones en `stage`:** V2 y V5 (tabla anterior) y `./init.sh`, con código 0
  y «Entorno listo».
- **No aplican:** el humo del hook ni la prueba con agentes reales
  (`docs/verification.md`, «Verificación del harness»): el draft no cambia el guard,
  los permisos ni los hooks (`design.md` §5).
- **Pendiente:** el reviewer revisa el draft sin promover y el humano lo promueve tras
  el `APPROVED`. Comprobación posterior: `check` y `./init.sh`.

## Cierre

Las secciones anteriores describen la vuelta 1/3, con el draft aún sin promover.

- **Aprobación y promoción:** reviewer `APPROVED` (`process_reviewer.md`), draft
  promovido por el humano y comprobación posterior OK anotada en `history.md`.
- **Antes de borrar el draft:** `node scripts/draft_flow.mjs check $N` salió con
  código 0 («sin cambios pendientes») y `git rev-parse HEAD:specs/$N/draft`
  imprimió `7f53481218a8d841b63303c1d977687dea85b2c1`, el id de la nota.
- **Cambios:** borrado `specs/$N/draft/`; `status` en `done`; resumen e
  intervenciones del humano en la Bitácora de `history.md`; «Sesión actual» en la
  plantilla. No había `progress/human_actions/$N/`.
- **`./init.sh` tras el cierre:** código 0, «Entorno listo», sin `[FAIL]`;
  `68-…` aparece como `done`.
- Sin commits.

## Incidencias

El guard bloqueó una llamada de `Bash` dentro de la raíz de `stage` que redirigía la
salida de `./init.sh` a `$D.init.log` (destino escrito con una variable):
``[harness] Bloqueado: `$D.init.log` no está en agent_write_paths de `implementer` ``.
El registro no hacía falta: repetí las comprobaciones leyendo la salida sin escribir
ningún archivo. No se creó nada.
