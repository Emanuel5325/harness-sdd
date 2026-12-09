# Spec author — feature 25-declarar-requisitos-reemplazados-y-definir-el-formato-de-carga-de-user-stories

**Resultado:** spec_ready

## Archivos escritos

- `specs/25-declarar-requisitos-reemplazados-y-definir-el-formato-de-carga-de-user-stories/requirements.md`:
  completé el parcial de la ejecución interrumpida (R1-R63, ámbito harness). Corregí
  R6: los títulos históricos equivalentes incluyen también
  `## Requisitos anteriores sustituidos o modificados` (features 10 y 13), y añadí
  la marca (Q4) a R29.
- `specs/25-declarar-requisitos-reemplazados-y-definir-el-formato-de-carga-de-user-stories/design.md` (nuevo).
- `specs/25-declarar-requisitos-reemplazados-y-definir-el-formato-de-carga-de-user-stories/tasks.md` (nuevo, T1-T17).
- `specs/25-declarar-requisitos-reemplazados-y-definir-el-formato-de-carga-de-user-stories/feature.json`: `status` → `spec_ready`.
- `specs/25-declarar-requisitos-reemplazados-y-definir-el-formato-de-carga-de-user-stories/history.md`: entrada en la Bitácora.

**Archivos de enforcement (van por `draft/`):** `scripts/issue_import.mjs`,
`.github/ISSUE_TEMPLATE/user-story.md` (nuevo), `.claude/agents/spec_author.md`,
`.claude/agents/leader.md`, `.claude/agents/reviewer.md`,
`.claude/agents/merger.md` y `.claude/commands/import-issue.md`.
**No son de enforcement:** `docs/specs.md`, `docs/protocol.md`,
`docs/user-stories.md` (nuevo), `docs/index.md`, `docs/knowledge/index.md`,
`docs/structure.md`, `AGENTS.md` y `README.md`. No cambian `harness.json`,
`init.sh`, `scripts/init.mjs`, `scripts/harness_common.mjs`, los hooks ni
`CLAUDE.md`.

## Preguntas abiertas para el humano

| Q | Pregunta | Propuesta por defecto |
|---|----------|-----------------------|
| Q1 | ¿Qué hace `/import-issue` con el orden y las dependencias de la user story? **A)** solo texto: `order` = mayor `order` + 10 y «Orden de carga», «Depende de» y «Bloquea a» quedan en `description`; la guía pide importar los issues en orden de carga. **B)** leer «Orden de carga» para calcular `order` (hay que definir una base de lote y resolver choques con el backlog). **C)** campo nuevo (p. ej. `depends_on`) en `feature.json` (cambia el esquema, `scripts/init.mjs` y el protocolo de elección de feature). | **A** (R26-R28). B y C quedan descartadas en design §4.2. |
| Q2 | ¿Un body fuera de formato se **rechaza** (código 1, no se crea nada) o se **avisa** y se crea igual? | Rechazar (R43-R47): se corrige el issue y se reimporta. |
| Q3 | En la sección de criterios, ¿toda línea no vacía debe ser `- [ ] <texto>` (estricto), o se ignoran las que no son casilla (párrafos, subtítulos)? | Estricto (R22, R45): un `* [ ]`, un `- [x]` o un criterio partido en dos líneas hacen rechazar el issue en vez de perderse en silencio. |
| Q4 | ¿La guía va en un documento propio o dentro de `docs/specs.md`? | Documento propio `docs/user-stories.md`, enlazado desde `README.md`, `docs/knowledge/index.md`, `docs/index.md` y `docs/specs.md` (R29, R38-R40). |

## Requisitos reemplazados

Detalle y motivos en la tabla final de `requirements.md`:

- `202612051515-github-issue-import` R2 (solo `description`)
- `3-migrar-los-scripts-del-harness-de-python-a-node-js` R39 (solo `acceptance`)
- `202612052042-fix-issue-import-acceptance` R1, R7, R9, R13 (solo cuándo se emite), R18
- `4-agente-merger-para-resolver-conflictos-de-merge` R7, R30 (solo `ESCALATE` por contradicción con un `requirements.md`), R66

R16 de `202612052042-fix-issue-import-acceptance` sigue vigente: `extractAcceptance`
no cambia (design §5).

## Motivo del bloqueo (si aplica)

No aplica.
