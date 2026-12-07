# Spec author — 6-definir-el-flujo-de-ramas-push-y-pr-del-harness

**Resultado:** `spec_ready`. No hay bloqueo.

El spec sigue las decisiones del humano anotadas en `history.md` (2026-12-07):

- es harness;
- se verifica con comprobaciones reproducibles, sin tests;
- la rama es `<id>_<slug>`.

Quedan decisiones abiertas para el humano. Cada una tiene una opción recomendada, y
requirements y tasks siguen esa opción. El detalle está en `design.md` §12.

| Id | Pregunta | Recomendado | Afecta |
|----|----------|-------------|--------|
| D1 | ¿Qué significa «la rama parte de `origin/main`»? | Tres condiciones: (a) historia común, (b) sin commits compartidos con otras ramas, (c) sin altas de otras features | Glosario, R20, R21, R23, R25 |
| D2 | ¿Cuándo se crea la rama? | Al comenzar la fase de spec (Caso A), para que el commit del spec vaya en la rama | Glosario, R6 |
| D3 | ¿Se rechaza salir de un HEAD con commits fuera de `origin/main`? | Sí, siempre: HEAD desacoplado (commits huérfanos) u otra rama (probable otro desarrollo en el worktree) | R17 |
| D4 | ¿Se impone el nombre de rama en el pre-commit o en la CI? | No en esta feature; issue aparte | `design.md` §8.1 |
| D5 | ¿El guard bloquea `gh pr create` a los subagentes? | No; basta `permissions.ask` | `design.md` §8.2 |
| D6 | ¿Título del PR? | El `title` de `feature.json` | R35 |

Fuera de alcance explícito (`design.md` §8). El leader puede guardarlo en memoria
para después:

- el nombre de rama en el pre-commit o la CI;
- el guard para `gh pr create`;
- que `/sync-main` deduzca `<name>` de la rama;
- renombrar las ramas remotas antiguas;
- crear un worktree por feature;
- borrar ramas o hacer `gh pr merge` tras fusionar;
- que el importador cree la rama.
