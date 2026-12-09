# Spec author — feature 24-corregir-el-guard-con-la-redaccion-de-r55-y-el-readme

**Resultado:** spec_ready

## Archivos escritos

- `specs/24-corregir-el-guard-con-la-redaccion-de-r55-y-el-readme/requirements.md`: R1-R35 en
  EARS, en estos bloques: A, texto citado en Bash; B, PowerShell; C, redirecciones reales y
  casos conservadores; D, casos del issue; E, documentación y comprobación reproducible;
  F, R55 de la feature 11; G, README; H, draft y verificación. Incluye la tabla de
  requisitos modificados de las features 3 y 11.
- `specs/24-corregir-el-guard-con-la-redaccion-de-r55-y-el-readme/design.md`: estado de
  partida medido, causas en el código, interpretación de «us-09, V38», archivos, diseño
  del guard (§4), documentación (§5), corpus G01-G71 (§6), método del humo (§7), R55
  (§8), README (§9), verificación V1-V15 (§10), plan de commits, alternativas
  descartadas y riesgos.
- `specs/24-corregir-el-guard-con-la-redaccion-de-r55-y-el-readme/tasks.md`: T1-T11.
- `specs/24-corregir-el-guard-con-la-redaccion-de-r55-y-el-readme/feature.json`: el `status` pasa a `spec_ready`.
- `specs/24-corregir-el-guard-con-la-redaccion-de-r55-y-el-readme/history.md`: entrada en la Bitácora.

### Hallazgos para el humano

- **Lo que ya funciona hoy.** Probé el guard actual llamando a su función `decide`
  desde un script en el scratchpad, sin ejecutar ningún comando.
  - En `Bash`, `git commit -m "<multilínea con <correo>>"` y `grep -n '<n>' <ruta>`
    ya se permiten.
  - Sí se bloquean `-m "$(cat <<'EOF' … EOF)"` (el caso de la observación 3 de la
    feature 9) y `-m "$(printf '…')"`.
  - En `PowerShell` se bloquean los dos casos del issue: el `git commit -m` con un
    correo entre `<>` y `Select-String '<n>'`.
- **Dos huecos actuales que el spec cierra:**
  - `git commit -m "$(echo "a)" > README.md)"` se permite al `leader` y escribe
    `README.md` (G40).
  - `rm '<' specs/<name>/feature.json` se permite al `reviewer`, que se salta así su
    lista de escritura (G58 y G59).
- **Ya no se bloquearán** algunos comandos que el guard anterior bloqueaba: los que
  tienen texto entre comillas en un comando inerte. Así se pierden bloqueos del
  algoritmo del guard original, que el criterio C1 pide quitar. `docs/enforcement.md`
  cambia la frase «ningún bloqueo que existía antes se pierde» (R7, R24). La
  comparación diferencial solo admite esas diferencias (R33).
- **Excepción a «Toca solo la carpeta de tu feature».** El guard bloquea al
  `implementer` sobre `specs/11-…/requirements.md`, que no está en su lista. Sí puede
  escribir en `specs/11-…/history.md`.
  - La propuesta es un script de acción humana (`design.md` §8.3).
  - Los commits que tocan `specs/11-…/` no pueden incluir rutas protegidas: el
    pre-commit vería dos features, la 11 en `done` y la 24 en `in_progress`, y
    rechazaría el commit (`design.md` §8.4).
- **Draft.** El único archivo de enforcement que cambia es `.claude/hooks/guard.mjs` y
  se cambia por el draft. `docs/` y `README.md` los edita el `implementer` en su sitio.
- **Referencia corregida.** El requisito de la feature 4 que bloquea `PowerShell` al
  `merger` es R64. La observación del reviewer de la feature 11 cita R18 y R62.

## Preguntas abiertas para el humano

| Q | Pregunta | Propuesta por defecto |
|---|----------|-----------------------|
| Q1 | El criterio C5 cita «us-09», que no existe en el repositorio ni en su historial de git. ¿A qué se refiere? | Ignorarlo y leer C5 con V38 de la feature 13: humo ejecutable con las rutas protegidas escritas literalmente (`design.md` §2, §7). |
| Q2 | ¿Apruebas la excepción a «Toca solo la carpeta de tu feature» para modificar `specs/11-definir-permisos-modelo-y-effort-de-cada-agente/requirements.md` (cuerpo de R55 y nota) y añadir una entrada al final de la Bitácora de su `history.md` (R25-R28)? | Sí. Solo esos dos archivos y solo esos cambios. |
| Q3 | ¿Quién escribe R55 en `requirements.md` de la feature 11? El `implementer` no puede: no está en su `agent_write_paths`. Opciones: (a) script de acción humana que ejecutas tú; (b) el leader relanza al `spec_author` solo para ese cambio (tiene `specs/*/requirements.md`); (c) lo editas tú a mano. | (a): es el mecanismo documentado para una ruta fuera de la lista del `implementer`, con un `replace` exacto que revisa el reviewer (`design.md` §8.3). La entrada de `history.md` la escribe el `implementer`. |
| Q4 | ¿El análisis deja también de tomar como destino de un `>` la primera palabra de la línea siguiente? Hoy el regex admite el salto de línea. Con el cambio, `node x.mjs "a <b@c>⏎…"` dejaría de bloquearse. | No. El enmascarado de §4 ya resuelve los casos del issue. Cambiar el regex obliga a tratar las continuaciones de línea y no cambia el algoritmo del guard original (`design.md` §12, A1). |
| Q5 | ¿Entra `PowerShell` en esta feature (regla por comando y literales, R9-R11, R19, R21)? | Sí. C1 no distingue entre shells y hoy `PowerShell` bloquea los dos casos del issue (G17, G18). |

## Motivo del bloqueo (si aplica)

No aplica.
