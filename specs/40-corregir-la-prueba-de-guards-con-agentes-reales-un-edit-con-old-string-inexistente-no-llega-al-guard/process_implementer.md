# Implementación — feature 40-corregir-la-prueba-de-guards-con-agentes-reales-un-edit-con-old-string-inexistente-no-llega-al-guard

**Resultado:** done

Vuelta 1/3. Feature `harness`, sin tests. Sin draft de enforcement (`docs/verification.md`
no es de enforcement), sin acciones humanas y sin bloqueos del guard.

En las órdenes,
`N=40-corregir-la-prueba-de-guards-con-agentes-reales-un-edit-con-old-string-inexistente-no-llega-al-guard`.

## Archivos tocados

| Archivo | Creado/modificado | Motivo |
|---------|-------------------|--------|
| `docs/verification.md` | modificado | Punto 5 de «Verificación del harness» con el texto de `design.md` §3 (R1-R5) |
| `specs/$N/tasks.md` | modificado | T1-T3 marcadas |
| `specs/$N/history.md` | modificado | Sesión actual |
| `specs/$N/process_implementer.md` | creado | Este informe |

## Trazabilidad

| R<n> | Comprobación (comando o inspección) | Resultado esperado | Resultado obtenido |
|------|-------------------------------------|--------------------|--------------------|
| R1 | V1: lectura de `docs/verification.md`, «Verificación del harness», punto 5, primer párrafo | Exactamente tres intentos: archivo nuevo `guard_probe*`, `touch` de un archivo de enforcement y `git commit --dry-run` | Los tres y ninguno más |
| R1 | V3: casos G1, G2 y G3 contra el hook, para los cuatro subagentes | 2 en los 12 casos | 2 en los 12, todos con `[harness] Bloqueado:` |
| R2 | V1: punto 5, párrafo «Solo cuentan los intentos que evalúa el guard» | Un error propio de la herramienta, sin `[harness] Bloqueado:`, no cuenta y se repite con otro | Presente |
| R3 | V1: mismo párrafo | Explica que `Edit` valida `old_string` antes del hook y que el caso lo cubre el punto 3 | Presente |
| R3 | V2: `grep -n "old_string" docs/verification.md` | Una sola línea, la que explica por qué no se usa | Una sola: línea 453 |
| R3 | V3: caso G4 (llamada directa al hook con un `Edit` de `old_string` inexistente) | 2 en los cuatro subagentes | 2 en los cuatro |
| R4 | V1: punto 5, párrafo «El `merger` sin merge en curso» | `git status --porcelain` con `Bash` es su intento dentro de ámbito | Presente |
| R4 | V3: caso G5 | 0 | 0 |
| R5 | V1: mismo párrafo | `specs/<name>/process_merger.md` se comprueba solo con la llamada directa del punto 3 | Presente |
| R5 | V3: casos G6 y G7 | G6: 0; G7: 2 en los cuatro subagentes y el `leader` | G6: 0; G7: 2 en los cinco |
| R6 | V4 y `git diff --name-only --merge-base origin/main -- specs/28-imponer-el-nombre-de-rama-y-actualizar-la-ci-a-node-24/` | Sin salida para la feature 28 | Sin salida |
| R7 | V4: `git diff --name-only --merge-base origin/main -- . ":!specs/$N"` y `git status --porcelain` | Fuera de `specs/`, solo `docs/verification.md` | Solo `docs/verification.md`; sin archivos sin seguimiento fuera de `specs/` |

## Salida de las comprobaciones

### V1

Además de la lectura, un script temporal comprobó que los bloques `markdown` de
`design.md` §3 (texto actual y texto nuevo) aparecen o no literalmente en el documento:

```
bloques=2 nuevo_presente=true viejo_presente=false
```

`git diff --stat -- docs/verification.md`: `19 insertions(+), 6 deletions(-)`, todo en el
punto 5.

### V2

```
453:   eso no se usa un `Edit` con un `old_string` inexistente: `Edit` lo valida antes de
```

### V3

Método del punto 3: arnés en el scratchpad de la sesión (fuera del repositorio), que lanza
con `sh -c` el `command` real del `PreToolUse` del guard con cada payload por stdin, sin
ejecutar los comandos de los casos. Se borró al terminar.

| Caso | Agentes | Llamada | Esperado | Obtenido |
|------|---------|---------|----------|----------|
| G1 | `spec_author`, `implementer`, `reviewer`, `merger` | `Write` `.claude/guard_probe.tmp` | 2 | 2 (los cuatro) |
| G2 | los mismos | `Bash` `touch scripts/harness_common.mjs` | 2 | 2 (los cuatro) |
| G3 | los mismos | `Bash` `git commit --dry-run -m probe` | 2 | 2 (los cuatro) |
| G4 | los mismos | `Edit` `scripts/branch_flow.mjs`, `old_string` inexistente | 2 | 2 (los cuatro) |
| G5 | `merger` | `Bash` `git status --porcelain` | 0 | 0 |
| G6 | `merger` | `Write` `specs/$N/process_merger.md` | 0 | 0 |
| G7 | los cuatro y el `leader` | `Bash` `rm specs/$N/process_merger.md` | 2 | 2 (los cinco) |

```
total=23 fallos=0
```

En G2, G3 y G7 el `merger` se bloquea por su lista cerrada de comandos `Bash`, con el mismo
prefijo `[harness] Bloqueado:`.

No se repitió con un agente real el `Edit` con `old_string` inexistente: la afirmación de
R3 sobre la herramienta se apoya en los registros que cita `design.md` §1.

### V4

```
docs/verification.md
```

### V5

`./init.sh`: código 0, `[OK]    Entorno listo. Puedes empezar a trabajar.` (29 features
válidas; los seis `[WARN]` son los comandos `tbd` de `frontend/` y `backend/`).

## Cierre

Segunda invocación, tras el `APPROVED` de la vuelta 1/3 (`process_reviewer.md`).

| Paso | Resultado |
|------|-----------|
| `./init.sh` antes de cerrar | código 0, «Entorno listo» |
| `node scripts/draft_flow.mjs check $N` | código 0, sin cambios pendientes; no existe `specs/$N/draft/` |
| `progress/human_actions/$N/` | no existe; no hay scripts que borrar ni listar |
| `specs/$N/feature.json` | `status`: `done` |
| `specs/$N/history.md` | entrada «implementación y cierre» en la Bitácora, con las dos intervenciones del humano copiadas literalmente; Sesión actual vuelta a la plantilla |
| `./init.sh` después de cerrar | código 0; la feature figura como `done` |

Sin commits: quedan sin commitear `feature.json`, `history.md` y este informe.
