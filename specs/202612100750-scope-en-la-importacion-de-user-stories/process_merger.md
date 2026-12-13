# Resolución de merge — feature 202612100750-scope-en-la-importacion-de-user-stories

**Resultado:** resolved

## Conflictos

| Archivo | Resolución | Respaldo |
|---------|------------|----------|
| `.claude/agents/leader.md` | Versión del draft `specs/202612100750-scope-en-la-importacion-de-user-stories/draft/_claude/agents/leader.md.draft`, promovida por el humano: fusión de las features 25, 26 y 27 con «Importar issues» de la feature 202612100750 y sin la frase duplicada del Caso A, paso 5 | `design.md` §6.1 y tabla «Requisitos reemplazados» de `requirements.md` (R33-R37, R41) |
| `.claude/commands/import-issue.md` | Versión del draft `specs/202612100750-scope-en-la-importacion-de-user-stories/draft/_claude/commands/import-issue.md.draft`, promovida por el humano | `design.md` §6.2 y tabla «Requisitos reemplazados» (R38-R40) |
| `scripts/issue_import.mjs` | Versión del draft `specs/202612100750-scope-en-la-importacion-de-user-stories/draft/scripts/issue_import.mjs.draft`, promovida por el humano: importador por lotes de `origin/main` con el scope de la 26 integrado (`--scope` solo para el issue pedido, `M1`-`M7`) | `design.md` §5 y tabla «Requisitos reemplazados» (R19-R32) |

La plantilla `.github/ISSUE_TEMPLATE/user-story.md` (sin conflicto) se actualiza en la misma promoción, con la línea `- **Scope:** harness|app` (`design.md` §4.4, R8).

## Notas

Resolución = promoción del draft por el humano (desviación DD de `design.md` §8: el merger no actúa en archivos de enforcement). Comprobación previa: `node scripts/draft_flow.mjs check` sin destinos pendientes y `./init.sh` en 0 tras la promoción.
