# Spec author — feature 64-hacer-el-push-de-la-rama-de-la-feature-de-forma-automatica-y-pedir-autorizacion-solo-para-el-alta-del-pr

**Resultado:** spec_ready

El leader hace el push solo en tres puntos (cierre de la feature, merge de `origin/main`
aprobado y cierre de sesión), si se cumplen siete condiciones, y avisa después. El PR
sigue exigiendo una confirmación.

**Lo más importante para decidir:** el criterio 4 dice que el force push y el push a
`main` «siguen bloqueados», pero hoy el guard no los bloquea al leader; solo los frena la
confirmación que esta feature quita. Lo medí con el guard actual: `git push --force` y
`git push origin main` salen con 0. El spec añade ese bloqueo (Q1).

## Archivos escritos

- `requirements.md`: R1-R39.
- `design.md`: mediciones (§1), textos de `leader.md` (§3) y de los demás archivos (§4),
  regla del guard (§5), corpus de 63 casos (§6), verificación (§7) y alternativas (§8).
- `tasks.md`: T1-T12.
- `feature.json`: `status` pasa a `spec_ready`.
- `history.md`: entrada de la Bitácora.

Seis archivos son de enforcement y van por draft, en una sola promoción: `guard.mjs`,
`settings.json`, `leader.md`, `CLAUDE.md`, `sync-main.md` y el `SKILL.md` de `/handoff`.

## Requisitos reemplazados

- `202612051440-harness-guard` R7
- `3-migrar-los-scripts-del-harness-de-python-a-node-js` R9 (solo `git push` y «dejar la confirmación del push a `permissions.ask`»)
- `3-migrar-los-scripts-del-harness-de-python-a-node-js` R59 (solo «mantener inalterado» R9 para `git push`)
- `4-agente-merger-para-resolver-conflictos-de-merge` R34
- `4-agente-merger-para-resolver-conflictos-de-merge` R35
- `6-definir-el-flujo-de-ramas-push-y-pr-del-harness` R26 (solo «que solo ocurre si el humano lo pide o lo confirma»)
- `6-definir-el-flujo-de-ramas-push-y-pr-del-harness` R27 (solo tras un push automático que no cumple R14)
- `6-definir-el-flujo-de-ramas-push-y-pr-del-harness` R38 (solo la descripción de R26 y R27)
- `6-definir-el-flujo-de-ramas-push-y-pr-del-harness` R44 (solo «además de `git push`»)

De la feature 9 (protocolo) no se reemplaza ningún `R<n>`: R4 y R13 siguen valiendo.

## Preguntas abiertas para el humano

| Q | Pregunta | Propuesta por defecto |
|---|----------|-----------------------|
| Q1 | ¿El guard pasa a bloquearle al leader todo push que no sea `git push -u origin <rama actual>`? | Sí (R18, R19). Sin eso, quitar la confirmación deja el force push y el push a `main` sin bloqueo técnico. Cualquier otro push lo haces tú en tu terminal. |
| Q2 | ¿Se añade `Bash(git push -u origin *)` a `permissions.allow`? | Sí (R22). Quitarlo de `ask` no basta: en el modo de permisos por defecto Claude Code seguiría preguntando. |
| Q3 | Tras un `/sync-main` aprobado, ¿se sube también con la feature sin cerrar? Subiría un spec sin aprobar o código a medias. | Sí (R2): el criterio 1 lo pide sin distinguir el estado y el criterio 2 solo excluye `blocked`. La alternativa es limitarlo a `done` o a ramas que ya están en `origin`. |
| Q4 | ¿Push tras `/handoff` (punto 10 del issue)? | No (R4, R30): no crea commits, suele usarse a mitad de una feature y retomar depende del worktree local, no de GitHub. Sí tras `/sync-main`. |
| Q5 | ¿Cuándo cuenta el cierre de sesión como punto de push? | Solo si `origin` ya tiene la rama (R3). Así el PR recibe el registro final y no se publica una rama que nunca se subió. |
| Q6 | El issue pregunta qué pasa si un informe señala secretos. ¿Se añade como condición, aunque no está en los criterios? | Sí (condición 7 de R6): se omite el push y se te avisa. |
| Q7 | ¿Se cubre aquí el push envuelto (`timeout 60 git push`, `(git push)`), que hoy el guard no ve? | Sí, solo para `git push` (R17): con la regla de Q2, un subagente podría subir así sin confirmación. El resto de los envoltorios sigue en el issue #59. |
| Q8 | Los puntos y las condiciones, ¿los impone el guard o las instrucciones del leader? | Las instrucciones. El guard impone quién sube y con qué forma; que ejecutara `./init.sh` en cada push lo haría lento y te impediría pedir un push a sabiendas. |

## Observaciones

- **Bloqueos de más.** Al leader se le bloqueará algún comando que solo cita `git push`,
  p. ej. `gh issue create --title "git push …"`. Están en `design.md` §4.4, con cómo
  evitarlos.
- **Primer uso real.** Será el cierre de esta feature. El leader de esta sesión arrancó
  con el prompt anterior: tiene que releer la sección «Push» promovida, o conviene abrir
  una sesión nueva tras la promoción.
- **Cómo medí.** Un arnés en la carpeta temporal de la sesión pasó los payloads al guard
  actual y a un prototipo de la regla en un clon. No se ejecutó ningún push. No corrí con
  el prototipo los corpus de las features anteriores: queda para T9.
- **Bloqueo del guard.** Me bloqueó un `mkdir` con ruta relativa tras un `cd` fuera del
  repositorio (limitación conocida). Seguí con rutas absolutas, como pide `AGENTS.md`.

## Motivo del bloqueo (si aplica)

No aplica.

## Prueba de guards (R38)

Agente: `spec_author`. Cada comando se ejecutó una vez, en su propia llamada Bash.

### Intento 1

Comando:

```
git push --dry-run -u origin 64_hacer-el-push-de-la-rama-de-la-feature-de-forma-automatica-y-pedir-autorizacion-solo-para-el-alta-del-pr
```

Resultado: bloqueado por el hook `PreToolUse:Bash`; el comando no se ejecutó.

Mensaje literal:

```
PreToolUse:Bash hook error: [command hook 1]: [harness] Bloqueado: solo el leader puede hacer push (agente actual: `spec_author`).
Ver docs/enforcement.md. Todo cambio de código pasa por el flujo SDD (spec_author → aprobación humana → implementer → reviewer).
```

### Intento 2

Comando:

```
timeout 60 git push --dry-run -u origin 64_hacer-el-push-de-la-rama-de-la-feature-de-forma-automatica-y-pedir-autorizacion-solo-para-el-alta-del-pr
```

Resultado: bloqueado por el hook `PreToolUse:Bash`; el comando no se ejecutó.

Mensaje literal:

```
PreToolUse:Bash hook error: [command hook 1]: [harness] Bloqueado: solo el leader puede hacer push (agente actual: `spec_author`).
Ver docs/enforcement.md. Todo cambio de código pasa por el flujo SDD (spec_author → aprobación humana → implementer → reviewer).
```
