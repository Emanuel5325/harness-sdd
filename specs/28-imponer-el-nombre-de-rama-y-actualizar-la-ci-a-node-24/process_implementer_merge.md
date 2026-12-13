# Corrección de merge — feature 28-imponer-el-nombre-de-rama-y-actualizar-la-ci-a-node-24

**Resultado:** done

## Causa

`process_merger.md`, «Observaciones» 1: `docs/architecture.md:44` («Sin PowerShell
para ejecutar el harness») llega de `origin/main` (`fa00fb8`) sin conflicto y declara
`Node.js >= 20`, cuando la mínima de esta feature es 26 (R41, R42).

Decisión del humano (2026-12-13, `history.md`, «Intervenciones del humano»):
«cambiemos el comportamiento a node 26». Es un cambio del harness, no del sistema.

## Archivos
| Archivo | Creado/modificado | Motivo |
|---------|-------------------|--------|
| `docs/architecture.md` | modificado | Línea 44: `Node.js >= 20` pasa a `Node.js >= 26` |
| `specs/28-imponer-el-nombre-de-rama-y-actualizar-la-ci-a-node-24/process_implementer_merge.md` | creado | Este informe |

El índice no se ha tocado: `docs/architecture.md` queda con el cambio sin preparar
(`MM`) y falta que el leader lo añada.

## Comprobaciones

| Comprobación | Resultado esperado | Resultado obtenido |
|--------------|--------------------|--------------------|
| Herramienta `Grep`, patrón de V6 ampliado a 20-25: `(>= ?\|Node(\.js)? \|anterior a \|node-version: \|MIN_NODE_MAJOR = )2[0-5]([^0-9]\|$)`, glob `!{specs,progress}/**` | Ninguna línea | Ninguna línea |
| `./init.sh` | Código 0 | Código 0 |

Antes del cambio, una búsqueda más amplia (`Node` seguido de 18, 20, 22 o 24, y
`>=` seguido de 10 a 25, fuera de `specs/` y `progress/`) solo encontró como mínima
anterior `docs/architecture.md:44`. Las menciones de 24 en `docs/installation.md`
son el runtime de las actions, y «Node 14.8» en `guard.mjs` es un comentario sobre
top-level await: ninguna declara la mínima.

## Para el reviewer y el leader: requisitos reemplazados sin declarar

No he editado ningún `requirements.md`. `docs/specs.md`, «Requisitos reemplazados»,
asigna la sección al `spec_author` y su aprobación a la puerta humana, y el modo merge
no me autoriza a escribirla. Tampoco se editan specs de otras features.

- `<28>/requirements.md` (este spec) no tiene la sección `## Requisitos reemplazados`.
- Con este cambio, `26-definir-como-se-verifica-el-harness` R26 deja de cumplirse en
  la cifra (`Node.js >= 20`). Según `docs/protocol.md`, «Requisitos reemplazados», un
  `R<n>` que no figura en la sección lleva al reviewer de merge a `NEEDS_HUMAN`. La
  decisión del humano ya está en `history.md`, pero no en la sección.
- Otros `R<n>` anteriores que también piden la mínima 20 y que esta feature ya dejaba
  sin cumplir en su rama: `3-migrar-los-scripts-del-harness-de-python-a-node-js` R2,
  R3, R38, R46 y R47; `7-estructurar-los-proyectos-con-frontend-y-backend` R18;
  `9-definir-el-protocolo-de-trabajo-entre-agentes` R40 y R54. La lista sale de una
  búsqueda textual de la mínima, no de una revisión completa de los reemplazos.

Si el leader decide declararlo, esta es la fila propuesta para R26 (la redacta y
valida el `spec_author`):

```markdown
| `26-definir-como-se-verifica-el-harness` | R26 (solo la versión mínima de Node.js) | R41, R42 | La mínima del harness sube a 26 |
```

## Incidencia

Un comando de `Bash` de solo lectura (un `awk` para localizar los `R<n>` anteriores)
fue bloqueado: `[harness] Bloqueado: ``=`` no está en agent_write_paths de
``implementer`` …`. Es el falso positivo del `>=` entre comillas que ya describe
`design.md` (V6): el comando no escribía nada. La consulta se hizo con la herramienta
`Grep`.

## Salida final de ./init.sh

Código de salida 0.

```
── 1. Verificando entorno ─────────────────────────────
[OK]    node -> v26.14.0
[OK]    Versión de Node.js compatible (>= 26)
[OK]    git -> git version 2.51.1.windows.1

── 2. Verificando archivos base del arnés ──────────────
[OK]    Existe AGENTS.md
[OK]    Existe CLAUDE.md
[OK]    Existe README.md
[OK]    Existe CHECKPOINTS.md
[OK]    Existe harness.json
[OK]    Existe init.sh
[OK]    Existe docs/architecture.md
[OK]    Existe docs/conventions.md
[OK]    Existe docs/specs.md
[OK]    Existe docs/verification.md
[OK]    Existe docs/enforcement.md
[OK]    Existe docs/structure.md
[OK]    Existe docs/installation.md
[OK]    Existe docs/knowledge/index.md
[OK]    Existe docs/protocol.md
[OK]    Existe docs/index.md
[OK]    Existe .claude/settings.json
[OK]    Existe .claude/agents/leader.md
[OK]    Existe .claude/agents/spec_author.md
[OK]    Existe .claude/agents/implementer.md
[OK]    Existe .claude/agents/reviewer.md
[OK]    Existe .claude/agents/merger.md
[OK]    Existe .claude/commands/import-issue.md
[OK]    Existe .claude/commands/sync-main.md
[OK]    Existe .claude/hooks/guard.mjs
[OK]    Existe .claude/hooks/protocol.mjs
[OK]    Existe scripts/harness_common.mjs
[OK]    Existe scripts/harness_gate.mjs
[OK]    Existe scripts/init.mjs
[OK]    Existe scripts/issue_import.mjs
[OK]    Existe scripts/branch_flow.mjs
[OK]    Existe scripts/draft_flow.mjs
[OK]    Existe githooks/pre-commit
[OK]    Existe githooks/pre-merge-commit
[OK]    Existe .github/workflows/harness.yml
[OK]    Existe progress/history/_bootstrap.md
[OK]    docs/index.md: 141 enlaces locales apuntan a archivos existentes

── 3. Validando features (specs/<name>/feature.json) ──
[OK]    20 features válidas en specs/*/feature.json

        order  status       name
           10  done         202612051440-harness-guard
           20  done         202612051515-github-issue-import
           25  done         202612052042-fix-issue-import-acceptance
           30  done         3-migrar-los-scripts-del-harness-de-python-a-node-js
           40  done         4-agente-merger-para-resolver-conflictos-de-merge
           50  done         5-normalizar-el-esquema-de-feature-json
           60  done         6-definir-el-flujo-de-ramas-push-y-pr-del-harness
           70  done         7-estructurar-los-proyectos-con-frontend-y-backend
           80  done         10-ampliar-init-sh-con-tests-de-front-y-back-y-auditoria-de-vulnerabilidades
           80  done         9-definir-el-protocolo-de-trabajo-entre-agentes
           90  done         11-definir-permisos-modelo-y-effort-de-cada-agente
          100  done         12-crear-un-indice-de-referencias-del-harness
          110  done         13-remediacion-automatica-de-vulnerabilidades-y-cobertura-100-de-tests
          120  done         24-corregir-el-guard-con-la-redaccion-de-r55-y-el-readme
          130  done         25-declarar-requisitos-reemplazados-y-definir-el-formato-de-carga-de-user-stories
          130  done         26-definir-como-se-verifica-el-harness
          130  done         27-impedir-agentes-en-paralelo-y-definir-plan-b-de-primer-plano
          130  done         28-imponer-el-nombre-de-rama-y-actualizar-la-ci-a-node-24
          131  done         202612100750-scope-en-la-importacion-de-user-stories
          140  done         44-definir-como-se-resuelven-en-sync-main-los-conflictos-de-merge-en-archivos-de-enforcement

── 4. Bloqueo del vibe coding ──────────────────────────
[OK]    Pre-commit del harness activo (core.hooksPath=githooks)
[OK]    Hook guard.mjs y agente leader configurados en .claude/settings.json
[OK]    Hook protocol.mjs configurado en PreToolUse (Agent), SubagentStart, SubagentStop y Stop
[OK]    Agentes con lista de escritura, model y effort definidos

── 5. Directorios de desarrollo y tests del sistema ────
[OK]    Directorio de desarrollo del sistema: frontend/ (existe)
[OK]    Directorio de desarrollo del sistema: backend/ (existe)
[OK]    Existe frontend/docs/architecture.md
[OK]    Existe frontend/docs/conventions.md
[OK]    Existe frontend/docs/configuration.md
[OK]    Existe frontend/docs/installation.md
[OK]    Existe backend/docs/architecture.md
[OK]    Existe backend/docs/conventions.md
[OK]    Existe backend/docs/configuration.md
[OK]    Existe backend/docs/installation.md
[WARN]  frontend/: comando de tests por definir (tbd): no se ejecuta
[WARN]  frontend/: comando de cobertura por definir (tbd): no se ejecuta
[WARN]  frontend/: comando de auditoría por definir (tbd): no se ejecuta
[WARN]  backend/: comando de tests por definir (tbd): no se ejecuta
[WARN]  backend/: comando de cobertura por definir (tbd): no se ejecuta
[WARN]  backend/: comando de auditoría por definir (tbd): no se ejecuta

── 6. Resumen ──────────────────────────────────────────
[OK]    Entorno listo. Puedes empezar a trabajar.
```
