# Spec author — feature 70-proteger-main-en-github-contra-el-push-directo-y-el-force-push

**Resultado:** spec_ready

`main` queda protegida con un ruleset de GitHub que rechaza el push directo, el force push
y el borrado, y que exige un PR con el check `harness` en verde. Lo aplicas tú. El resto de
la feature es documentación: no toca el guard ni hay draft que promover.

**Lo que tienes que hacer si apruebas:** ejecutar en Git Bash, desde la raíz, el comando de
`design.md` §3, o crear el ruleset por la web con la tabla de §4.1. El implementer
comprueba primero que la protección está activa y, si no lo está, termina `blocked`.

**Lo que la protección no resuelve:** los agentes usan tus credenciales de administrador.
Probé solo el hook, sin ejecutar nada, y el guard deja pasar `gh pr merge` y un `gh api`
que borra un ruleset. Un agente podría fusionar un PR en verde o quitar la protección. El
spec lo prohíbe en `AGENTS.md` y lo documenta como límite, pero no lo bloquea (Q6).

## Archivos escritos

- `requirements.md`: R1-R18.
- `design.md`: el ruleset, los textos por archivo, la verificación V1-V12 y las alternativas.
- `tasks.md`: T1-T8. T1 es tuya.
- `feature.json`: `spec_ready`.
- `history.md`: entrada en la Bitácora.

## Requisitos reemplazados

ninguno

## Preguntas abiertas para el humano

| Q | Pregunta | Propuesta por defecto |
|---|----------|-----------------------|
| Q1 | ¿Quién aplica la protección y cuándo? | Tú, al aprobar el spec. Ningún agente cambia ajustes de GitHub. |
| Q2 | ¿Cuántas aprobaciones exige el PR? | 0. Con 1 no podrías fusionar los tuyos, porque nadie aprueba su propio PR. |
| Q3 | ¿Los administradores pueden saltarse la protección? | No. Una excepción para ti lo sería también para los agentes. Si la CI se rompe, desactivas el ruleset un momento; los pasos quedan documentados. |
| Q4 | ¿Qué check es obligatorio? | `harness`, y solo si lo emite GitHub Actions, para que nadie lo publique a mano por la API. |
| Q5 | ¿Se exige que la rama esté al día con `main` antes de fusionar? | No. Exigirlo obligaría a repetir `/sync-main`, con su revisión, en cada PR abierto tras cada merge. A cambio, dos PR en verde por separado pueden fallar juntos: lo mostraría la CI de `main` después del merge. |
| Q6 | ¿Creo un issue para que Claude Code pida confirmación en `gh pr merge` y en los `gh api` que escriben? | Sí, como feature aparte (`design.md` §7): cambia archivos de enforcement y este issue no lo pide. |
| Q7 | ¿Quieres probar un push real a `main` para ver el rechazo? | No hace falta: las reglas activas se comprueban en lectura. Si quieres hacerlo, el comando está en `design.md` §6. Si la protección fallara, dejaría un commit vacío en `main`. |

## Qué está comprobado y qué no

- **Comprobado:** el estado actual de `main`, el nombre y el origen del check, y que las
  consultas de lectura funcionan. Las probé en `github/docs`, un repositorio público con
  un ruleset parecido.
- **Sin probar:** la creación del ruleset, porque ningún agente cambia ajustes de GitHub.
  Contrasté los campos principales del JSON con la documentación de la API. Si GitHub lo
  rechaza, no crea nada, y la vía web sirve igual.
- **De memoria:** que los repositorios privados necesitan GitHub Pro o Team para usar
  rulesets. No afecta a este repositorio, que es público.
- **Fusionar tu propio PR:** las reglas no lo impiden, pero la primera fusión real será la
  del PR de esta feature.

## Motivo del bloqueo (si aplica)

No aplica.
