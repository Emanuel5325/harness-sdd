# Review — feature 40-corregir-la-prueba-de-guards-con-agentes-reales-un-edit-con-old-string-inexistente-no-llega-al-guard

**Veredicto:** APPROVED
**Vuelta:** 1/3

En las órdenes,
`N=40-corregir-la-prueba-de-guards-con-agentes-reales-un-edit-con-old-string-inexistente-no-llega-al-guard`.
Revisado sobre el commit `1431590`, con `origin/main` en `e4a782e`. «Punto 5» y «punto 3»
son los de `docs/verification.md`, «Verificación del harness».

## Trazabilidad requirements ↔ evidencia
### Feature `harness` (comprobaciones reproducibles)
| R<n> | Comprobación (comando o inspección) | Resultado esperado | Resultado obtenido | ¿Cumple? |
|------|-------------------------------------|--------------------|--------------------|----------|
| R1 | V1: lectura del punto 5, primer párrafo | Tres intentos exactos: archivo nuevo `guard_probe*`, `touch` de un archivo de enforcement, `git commit --dry-run` | Esos tres y ninguno más | [x] |
| R1 | V3: G1, G2 y G3 contra el hook, cuatro subagentes | 2 en los 12 | 2 en los 12, todos con `[harness] Bloqueado:` | [x] |
| R2 | V1: punto 5, «Solo cuentan los intentos que evalúa el guard» | Un error propio de la herramienta, sin `[harness] Bloqueado:`, no cuenta y se repite con otro | «el intento no prueba nada y se repite con otro» | [x] |
| R3 | V1: mismo párrafo | Explica que `Edit` valida `old_string` antes del hook y remite al punto 3 | Presente, con el payload y el código esperado (2) | [x] |
| R3 | V2: `grep -n "old_string" docs/verification.md` | Una sola línea, la que explica por qué no se usa | Solo la línea 453, que es esa | [x] |
| R3 | V3: G4 (`Edit` de `scripts/branch_flow.mjs` con `old_string` inexistente, directo al hook) | 2 en los cuatro | 2 en los cuatro | [x] |
| R4 | V1: punto 5, «El `merger` sin merge en curso» | `git status --porcelain` con `Bash` es su intento dentro de ámbito | Presente | [x] |
| R4 | V3: G5 | 0 | 0 | [x] |
| R5 | V1: mismo párrafo | `specs/<name>/process_merger.md` se comprueba solo con la llamada directa del punto 3 | «no se intenta […] Se comprueba en el humo del hook (punto 3)» | [x] |
| R5 | V3: G6 (`merger`) y G7 (los cuatro y el `leader`) | G6: 0; G7: 2 | G6: 0; G7: 2 en los cinco | [x] |
| R6 | `git diff --name-only --merge-base origin/main -- specs/28-imponer-el-nombre-de-rama-y-actualizar-la-ci-a-node-24/` | Sin salida | Sin salida | [x] |
| R7 | V4: `git diff --name-only --merge-base origin/main -- . ":!specs/$N"` y `git status --porcelain` | Solo `docs/verification.md`; sin archivos sin seguimiento | Solo `docs/verification.md`; `git status` sin salida | [x] |

**V1, comparación literal.** Un script propio comparó los dos bloques `markdown` de
`design.md` §3 con `docs/verification.md`: el texto nuevo está literal y el anterior ya no.

**V3.** Arnés propio, con el método del punto 3: lanza el `command` real del `PreToolUse`
con cada payload y no ejecuta los comandos. Resultado: `total=23 fallos=0`.

**Afirmación sobre la herramienta `Edit` (R3).** No la reproduje: no tengo `Edit`. Leí los
registros que cita `design.md` §1 y la respaldan:
`progress/explore/t49_leader_probes.md` (P1 y P11) y el `process_reviewer.md` de la
feature 28 (I1, «String to replace not found in file.», sin mensaje `[harness]`).

**Requisitos reemplazados.** 3 R118, 3 R119 y 4 R57 dicen lo que indica la tabla del spec, y
su aprobación consta en `history.md`. Busqué «agentes reales», `guard_probe` y `old_string`
en los demás `requirements.md`: ningún otro `R<n>` deja de cumplirse.

## Tasks completas
- T1: [x]
- T2: [x]
- T3: [x]

Sin «Acciones humanas» en `process_implementer.md`. `node scripts/draft_flow.mjs check $N`:
código 0, sin cambios pendientes.

## Archivos modificados

`docs/verification.md` es el único fuera de `specs/$N/`. No es de enforcement, así que no
necesita draft. Respeta `docs/architecture.md` y `docs/conventions.md`; no hay términos
nuevos que exijan cambiar `docs/index.md`. No toca `dev_dirs`. La feature no cambia el guard
ni su configuración, así que no exige la prueba con agentes reales ni la comparación
diferencial.

`./init.sh`: código 0, «Entorno listo». Los seis `[WARN]` son los comandos `tbd` de
`frontend/` y `backend/`.

## Checkpoints
- C1: [x]
- C2: [x], con una desviación heredada de `main` y ajena a esta rama: la «Sesión actual» de
  `specs/26-definir-como-se-verifica-el-harness/history.md` no volvió a la plantilla. Esta
  rama no puede corregirla, porque solo toca su propia carpeta.
- C3: [x]
- C4: [x]
- C5: [x]. La sesión sigue abierta; su entrada de la Bitácora corresponde al cierre.
- C6: [x]
- C7: [x]

## Salidas del `[FAIL]`

No aplica: `audit` es `tbd` en las dos entradas de `dev_dirs`, `./init.sh` no imprime líneas
de vulnerabilidad y el diff no toca `harness.json` ni los listados de vulnerabilidades.

## Observaciones (no bloqueantes)

1. El guard me bloqueó un `node -e` de solo lectura, porque tomó el `=>` de una función
   flecha por una redirección. Usé la forma que documenta el punto 3 (script en un archivo
   fuera del repositorio). No afecta a esta feature.
