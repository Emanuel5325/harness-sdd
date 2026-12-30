---
description: Sincroniza la rama actual con origin/main mediante un merge revisado (sin rebase ni force push)
---

Sincroniza la rama actual con `origin/main`. Lo ejecuta el leader. Sigue los
pasos en orden.

1. **Precondiciones.** Antes de cualquier `git fetch` o `git merge`, comprueba:
   - `git status --porcelain` no imprime nada;
   - no hay un merge en curso (`git rev-parse -q --verify MERGE_HEAD` sale con
     código distinto de 0).

   Si alguna falla, para e informa al humano **sin** ejecutar `git fetch` ni
   `git merge`.
2. Ejecuta `git fetch origin`.
3. **Fija `<name>`.** Ejecuta `git diff --name-only origin/main...HEAD -- specs/`
   y quédate con las carpetas `specs/<n>/` distintas (las features que la rama
   creó o modificó respecto de `origin/main`). Si hay exactamente una, `<name>`
   es el campo `name` de su `specs/<n>/feature.json`. Si hay cero o más de una,
   pregunta al humano **sin** ejecutar `git merge`.

   Después ejecuta `node scripts/draft_flow.mjs check <name>`. Si no sale con
   código 0 (la feature tiene un draft sin promover o no válido), para e informa
   al humano **sin** ejecutar `git merge`: el `merger` no debe pisar una
   propuesta sin promover. Si el motivo es un draft pendiente, el camino para
   integrar `origin/main` es el de `.claude/agents/leader.md`, «Draft desfasado»,
   que primero lo aparta; aquí sigue sin ejecutarse `git merge` con un draft
   pendiente.
4. Ejecuta `git merge --no-ff --no-commit origin/main`. El merge queda sin
   commitear, también si habría sido fast-forward.
5. **Nada que fusionar.** Si el comando sale con código 0 sin dejar un merge en
   curso (`Already up to date.`), informa al humano de que no hay nada que
   fusionar. No lances al merger ni al reviewer.
6. **Merge sin conflictos** (código 0 y merge en curso). Ejecuta
   `node scripts/draft_flow.mjs merge-prune <name>` (borra el draft propio que el
   merge dejó desfasado; ver `.claude/agents/leader.md`, «Sincronizar con main»).
   Si sale con código 0, ejecuta `./init.sh` sin lanzar al merger y sigue el flujo
   de revisión de ese mismo apartado; si no, detén el flujo sin abortar el merge y
   consulta al humano.
7. **Merge con conflictos**, también en archivos de enforcement: **no** ejecutes
   `git merge --abort`. Sigue `.claude/agents/leader.md`, «Sincronizar con main»
   (neutralización de los archivos de enforcement en conflicto, lanzamiento del
   `merger`, verificación y revisión en una raíz de `merge-stage`, promoción por el
   humano tras el `APPROVED` y comprobación posterior).
8. **Push.** Tras el commit del merge, sigue el push automático de
   `.claude/agents/leader.md`, «Push», con el punto «merge de origin/main».
   `Already up to date.` y un merge abortado no son puntos de push.

## Prohibiciones

- No uses `git rebase`, `git pull --rebase` ni `git push` con `--force`, `-f` o
  `--force-with-lease`.
- No crees el commit del merge (`git commit` o `git merge --continue`) antes de
  que `specs/<name>/process_reviewer_merge.md` diga `**Veredicto:** APPROVED`: el
  merge queda sin commitear hasta la aprobación del reviewer.
- No pidas la promoción del merge antes de ese `APPROVED`.
- No hagas push del merge antes de su commit.
