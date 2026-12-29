# Spec author — feature 47-resolver-en-el-guard-las-rutas-absolutas-de-git-bash

**Resultado:** spec_ready

## Archivos escritos

- `specs/47-resolver-en-el-guard-las-rutas-absolutas-de-git-bash/requirements.md` (R1-R16)
- `specs/47-resolver-en-el-guard-las-rutas-absolutas-de-git-bash/design.md`
- `specs/47-resolver-en-el-guard-las-rutas-absolutas-de-git-bash/tasks.md` (T1-T8)
- `specs/47-resolver-en-el-guard-las-rutas-absolutas-de-git-bash/feature.json` (`status`) y `history.md` (Bitácora)

El fallo está en `relativeToRoot` (`scripts/harness_common.mjs`), un archivo de
enforcement: el cambio necesita que el humano promueva un draft. `guard.mjs` no cambia.

Lo medí con un prototipo fuera del repositorio: los 25 casos de escritura indebida pasan
de permitidos a bloqueados, los 11 legítimos siguen permitidos y, en 41112 decisiones
sobre los comandos citados en `docs/` y `specs/`, no cambia ninguna.

## Requisitos reemplazados

ninguno

## Preguntas abiertas para el humano

| Q | Pregunta | Propuesta por defecto |
|---|----------|-----------------------|
| Q1 | El criterio 1 solo habla de `Bash`, pero el mismo fallo afecta a `Edit`, `Write` y `PowerShell` (un payload `Write` con `/g/<raíz>/README.md` del leader se permite hoy). ¿Se corrige también ahí? | Sí (R6): es la misma función y no añade código |
| Q2 | Git Bash también llega al repositorio con `/proc/cygdrive/<unidad>/…`, `//localhost/<unidad>$/…` o `/tmp/…` (si el repositorio está en la carpeta temporal). El guard seguirá sin detectarlas. ¿Se dejan fuera? | Sí: quedan en «Limitaciones conocidas» (R13), porque el issue solo pide `/<unidad>/…` |
