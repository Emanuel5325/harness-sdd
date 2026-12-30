# Implementación — feature 32-revisar-el-draft-antes-de-promoverlo-y-alinear-el-arranque

**Resultado:** done

Vuelta 1/3. Hechas T1-T11 y T14-T17 en la primera ejecución; T12 y T13 en la de cierre (ver
«Cierre»). El draft se promovió con el orden anterior (R49, `design.md` §9) y ya está borrado: las
secciones «Archivos» a «Trazabilidad» describen la primera ejecución, salvo las filas R48, R49 y
R51. `<name>` es el nombre de la feature.

## Archivos

| Archivo | Creado/modificado | Task |
|---------|-------------------|------|
| `specs/<name>/draft/scripts/draft_flow.mjs.draft` | creado | T1, T14 |
| `specs/<name>/draft/_claude/agents/leader.md.draft` | creado | T2, T15 |
| `specs/<name>/draft/_claude/agents/reviewer.md.draft` | creado | T3 |
| `specs/<name>/draft/_claude/agents/implementer.md.draft` | creado | T4 |
| `specs/<name>/draft/_claude/agents/spec_author.md.draft` | creado | T4 |
| `specs/<name>/draft/_claude/skills/handoff/SKILL.md.draft` | creado | T4 |
| `specs/<name>/draft/_claude/agents/merger.md.draft` | creado | T16 |
| `specs/<name>/draft/_claude/commands/sync-main.md.draft` | creado | T16 |
| `specs/<name>/draft/CLAUDE.md.draft` | creado | T5 |
| `AGENTS.md` | modificado | T5 |
| `docs/protocol.md` | modificado | T6 |
| `docs/verification.md` | modificado | T7 |
| `docs/enforcement.md`, `docs/specs.md`, `docs/index.md` | modificados | T8 |
| `specs/<name>/tasks.md`, `specs/<name>/history.md` | modificados | marcas y nota de inicio |

## Desviaciones y aclaraciones respecto de `design.md` (para el reviewer)

1. `leader.md`, «¿Harness o app?», paso 5: decía «Si falla, paras y reportas» al repetir el
   `./init.sh` de arranque. Ahora remite al paso 2 del «Protocolo de arranque». No estaba en
   `design.md` §4; sin el cambio, V1 y R3 no se cumplían.
2. `reviewer.md`: añadido «con solo el id en la línea» junto a `**Draft:**`, para que no se copie el
   paréntesis de la plantilla en la línea que lee `draft_flow.mjs`.
3. `docs/verification.md`, punto 6, tres ajustes sin los que la receta no se cumple tal como estaba
   escrita:
   - **P2:** la feature de prueba lleva `issue` y los tres archivos de spec, y la feature en curso de
     la raíz pasa a `spec_ready` (`./init.sh` admite una sola `in_progress` y exige esos datos; la
     primera ejecución de la receta dio FALLA en F6b, F9, S6 y S9 por esto).
   - **P7:** stderr lleva dos líneas (falta el draft y falta la fila), como pide R56. `design.md`
     §11.7 solo nombraba la primera.
   - **S6:** `command` ya solo imprime el `cp` con el draft aprobado, así que el escenario necesita
     `specs/1-prueba/process_reviewer.md` en `APPROVED` con el id.

## Draft de enforcement

`node scripts/draft_flow.mjs check <name>` en el repositorio, código 1:

```
[PEND]  .claude/agents/implementer.md (modificado)
[PEND]  .claude/agents/leader.md (modificado)
[PEND]  .claude/agents/merger.md (modificado)
[PEND]  .claude/agents/reviewer.md (modificado)
[PEND]  .claude/agents/spec_author.md (modificado)
[PEND]  .claude/commands/sync-main.md (modificado)
[PEND]  .claude/skills/handoff/SKILL.md (modificado)
[PEND]  CLAUDE.md (modificado)
[PEND]  scripts/draft_flow.mjs (modificado)
```

Raíces de `stage`, todas en el scratchpad
(`C:\Users\rogar\AppData\Local\Temp\claude\s\677804500114\scratchpad\`) y ya borradas: `S` (V1-V12),
`Sfin` (repaso final tras los últimos cambios de `docs/`), `R` (casos K) y `t17\` (receta).

| Comprobación | Resultado |
|--------------|-----------|
| `./init.sh` en `S` y en `Sfin` | código 0, `[OK]    Entorno listo.`, 157 enlaces de `docs/index.md` |
| `./init.sh` en el repositorio | código 0 |
| `check <name>` en `S` y `Sfin` | código 0, `sin cambios pendientes` |
| `node --check scripts/draft_flow.mjs` en `Sfin` | código 0 |
| `node scripts/draft_flow.mjs` sin argumentos en `Sfin` | código 2, uso con los ocho subcomandos |
| V6, casos K1-K9 y control (tabla siguiente) | los esperados |
| V10, 15 intentos al `command` real del `PreToolUse` | 15/15 |
| V3, receta del punto 6 con merge y commits reales | 56 filas, 0 fallos (con `R55-dir`, añadida para R55) |

**V6.** `<R>` es la raíz de `1-prueba`, con `CLAUDE.md` cambiado.

| K | Código | Salida | `git status` igual |
|---|--------|--------|--------------------|
| K1 | 1 | `… process_reviewer.md no dice **Veredicto:** APPROVED`; stdout vacío | sí |
| Control (script de `origin/main`) | 0 | la línea `cp … check '1-prueba'` | sí |
| K2 | 1 | el mismo motivo que K1 | sí |
| K3 | 1 | `… no tiene la línea **Draft:**` | sí |
| K4 | 0 | la línea `cp … check '1-prueba'` | sí |
| K5 | 1 | `el draft tiene cambios sin commitear` | sí |
| K6 | 1 | `el draft cambió desde la revisión (revisado 000…, actual 7b71b3d…)` | sí |
| K7 | 0 | `[OK]    draft de 1-prueba: sin cambios pendientes` | sí |
| K8 | 2 | `[harness] draft no válido: … x.txt …` | sí |

**V7.** `handoff.mjs` con payload `Stop`: K2 y F6c, sin «Promoción pendiente»; K4 y F7, con la
sección.

**V3.** P2, P4-P8, G1-G14, F1-F14 (con F4b, F6b, F6c, F7b, F8b y F8c), S2-S4 y S6-S9 dieron lo de
su fila. F10-F12 rechazados por `githooks/pre-commit`; F13 crea el commit de merge con dos padres y
el worktree limpio. S5 es inspección: `sync-main.md`, paso 3, ejecuta `check <name>` antes del
`git merge`. Los commits de preparación usan `HARNESS_BYPASS=1` en los repositorios temporales,
como dice la receta; los de F10-F13, S3, S6 y S9 no. El arnés (`recipe.mjs`) y los de V6 (`k.mjs`)
y V10 (`v10.mjs`, `casos.json`) siguen en el scratchpad, sin versionar.

**Tras la promoción.** V13 y V15, hechas en el cierre. Sin comprobar: ver dibujados los bloques
`mermaid` de `docs/protocol.md` en GitHub (V2).

## Trazabilidad

Los archivos de `.claude/`, `CLAUDE.md` y `scripts/` se leen en `S` (versión del draft).

| R<n> | Comprobación (comando o inspección) | Resultado esperado | Resultado obtenido |
|------|-------------------------------------|--------------------|--------------------|
| R1 | `CLAUDE.md`, «Protocolo de arranque», paso 2 | Vulnerabilidades: remediación; otro `[FAIL]`: para | Presente |
| R2 | `AGENTS.md` §1, paso 1 | Lo mismo | Presente |
| R3 | `grep -rn "Si falla" CLAUDE.md AGENTS.md docs .claude` y lectura de cada línea | Ninguna manda parar ante cualquier fallo del arranque | Cumple, tras la desviación 1 |
| R4 | `docs/protocol.md`, «Diagrama de estados» | `comprobando` y T7, T13, T19-T25 en diagrama y tabla | Presentes |
| R5 | `docs/protocol.md`: «Puntos de control», «Informes», «Commits», «Vueltas» | Textos de §3.2 | Presentes |
| R6 | `docs/protocol.md`, «Merge de origin/main» | M1-M28; revisión antes de la promoción | Cada transición de la tabla está en el diagrama |
| R7 | `reviewer.md`, «Raíz de revisión», código 1 | Raíz de `stage`, sin exigir promoción | Presente |
| R8 | `reviewer.md`, «Raíz de revisión», código 0 | El repositorio | Presente |
| R9 | `reviewer.md`, «Raíz de revisión», código 2 | `CHANGES_REQUESTED` | Presente |
| R10 | `reviewer.md`, paso 7 | `./init.sh` verde en la raíz de revisión | Presente |
| R11 | `reviewer.md`, plantilla y párrafo del veredicto | `**Draft:** <id>` tras `**Vuelta:**` | Presente |
| R12 | `reviewer.md`, «Lo que necesita las reglas activas» | Sección de comprobación posterior, sin rechazar | Presente |
| R13 | `reviewer.md`, «Raíz de revisión» | Borra `<dir>` o la nombra | Presente |
| R14 | `leader.md`, «Antes de la revisión» y Caso B | Con `check` 0 o 1 lanza al reviewer sin pedir promoción | Presente |
| R15 | `leader.md`, «Pedir la promoción» | Línea de `command`, destinos, cómo ver y deshacer | Presente |
| R16 | `leader.md`, «Pedir la promoción», código 1; K1-K3 | No se pide sin aprobación | Presente; sin línea |
| R17 | `leader.md`, «Pedir la promoción», código 1; K5 y K6 | Otra revisión | Presente; sin línea |
| R18 | K4 | 0 y la línea | 0 y la línea |
| R19 | K1-K3, K5, K6 y control | 1, sin línea, `[harness] promoción sin revisión aprobada:` | Como la tabla V6 |
| R20 | V7 y `SKILL.md`, fila «Draft por promover» | Sin línea si no está aprobado | K2 y F6c sin ella; K4 y F7 con ella |
| R21 | `leader.md`, «Comprobación posterior», introducción y pasos 1-2 | La hace el leader: registra, `check`, `./init.sh` | Presente |
| R22 | `leader.md`, «Comprobación posterior», paso 2 | Commit de destinos con `Agente: humano` | Presente |
| R23 | `leader.md`, paso 4 de la comprobación y del merge; `docs/verification.md`, tabla | Prueba de guards si cambia lo del punto 5 | Presente en los tres |
| R24 | `leader.md`, paso 4 | Las de la sección del reviewer | Presente |
| R25 | `leader.md`, paso 5 y «Nota de comprobación» | Nota con id, códigos, una fila por prueba, commit | Presente |
| R26 | `leader.md`, tabla de «Tras el `APPROVED`», fila 2 | Comprobación antes del cierre | Presente |
| R27 | `implementer.md`, paso 8 | Sin nota `OK` no marca `done` | Presente |
| R28 | `leader.md`, «Comprobación posterior», paso 3 | Relee `CLAUDE.md` y `leader.md` | Presente |
| R29 | `leader.md`, «Comprobación posterior», paso 1 | Vuelve a pedir la línea de `command` | Presente |
| R30 | `leader.md`, paso 2, «Cualquier otro fallo» | `FALLA`, cómo deshacer, sin commit de destinos | Presente |
| R31 | `leader.md`, paso 2, «Solo líneas de vulnerabilidad» | Commit y remediación | Presente |
| R32 | `leader.md`, pasos 4 y 6 | `FALLA` con cuatro opciones; error propio no cuenta | Presente |
| R33 | `leader.md`, «Si el humano rechaza la promoción» | `rechazo`, pregunta, sin commit | Presente |
| R34 | `leader.md`, «Corregir tras el `APPROVED`»; `docs/protocol.md`, «Vueltas» | Vuelta siguiente | Presente |
| R35 | Los mismos; T24 | Vuelta 3: `blocked` | Presente |
| R36 | `docs/protocol.md`, «Vueltas»; `leader.md`, «Vueltas» | Rechazo, `FALLA` y repeticiones no cuentan | Presente |
| R37 | `docs/verification.md`, punto 5, «Intentos» | Cinco agentes, fuera y dentro, tres tipos de 40 R1 | 15 filas |
| R38 | V10 | Código de cada fila | 15/15 |
| R39 | `docs/verification.md`, punto 5, «Cómo se ejecuta» | Rutas literales, sin rodeos | Presente; ningún intento construye rutas |
| R40 | `leader.md`, tras los pasos de la comprobación | Pide al humano; no anota `OK` | Presente |
| R41 | `docs/enforcement.md`, «Draft de enforcement» | Flujo, condición de `command`, fallo, limitaciones | Presente |
| R42 | `docs/verification.md`, «Features con draft» y «Comprobación posterior a la promoción» | Responsable, pasos, qué va en cada lado | Presente |
| R43 | `docs/index.md`; `./init.sh` (enlaces) | Cinco entradas nuevas y las existentes al día | Presentes; 157 enlaces |
| R44 | `docs/specs.md` (`draft/`), `AGENTS.md` §2 y §4 | Promoción tras `APPROVED` y comprobación | Presente |
| R45 | `implementer.md`, paso 5, paso 8 y regla de enforcement | Sin promover, vuelta siguiente, condición de cierre | Presente |
| R46 | `spec_author.md`, «Reglas duras» | Marcar «tras la promoción» | Presente |
| R47 | V12: `grep -rnE "promo(ción\|ver\|vido\|vidos\|vió)" docs .claude AGENTS.md CLAUDE.md README.md CHECKPOINTS.md` | Ninguna dice que se revisa tras promover | Cumple |
| R48 | `git status --porcelain` y `check <name>` | Destinos sin tocar; solo draft | Antes de promover: 9 destinos pendientes, ninguno modificado. Al cierre: `check` 0; sin contar merges, solo `9c140b5` (`Agente: humano`) los toca |
| R49 | Historial de la rama (V13) | Primera promoción antes del primer `review(...)` | `9c140b5` (promoción) antes de `32fae26` (`review`) |
| R50 | Este informe | Comprobaciones de §8 sobre `stage`, una fila por `R<n>` | Presente |
| R51 | `./init.sh` y `ls specs/<name>/draft` al cerrar | 0; no existe | `init` 0; `draft/` no existe |
| R52 | Receta F5 | `git status` igual | Igual |
| R53 | Receta F6b y F8c | Raíz con draft en destino, id, 0; `check` e `init` 0 | Como se espera |
| R54 | Receta S3 | `[OK]    … sin archivos de enforcement en conflicto`, sin `<dir>`, 0 | Como se espera |
| R55 | Receta F14, S4 y `R55-dir` (dentro del repo y carpeta no vacía) | Código 2, sin crear nada | 2 en los cuatro casos |
| R56 | Receta P7 y F4b | 1, una línea por motivo, sin `<dir>` ni línea | Dos líneas en cada uno |
| R57 | `leader.md`, «Verificar el merge» y «Resultado de `./init.sh`» | Raíz del merge, `init`, reviewer sin pedir promoción | Presente |
| R58 | `leader.md`, «Verificar el merge», código 1 | Relanza al merger; cuenta como fallo | Presente |
| R59 | `reviewer.md`, «Modo merge» | Comprueba en su raíz, sin `merge-check` ni promoción | Presente |
| R60 | `reviewer.md`, plantilla de merge | `**Draft:**` y sección de comprobación posterior | Presente |
| R61 | `leader.md`, «Veredicto» y «Promoción en el merge» | `merge-command` y pedir promoción | Presente |
| R62 | `leader.md`, «Promoción en el merge», código distinto de 0 | No pide; otra verificación y revisión | Presente |
| R63 | Receta F7 | 0 y la línea | Como se espera |
| R64 | Receta F6c y F7b | 1, sin línea, mensaje | Como se espera |
| R65 | Receta F8b | `lo promovido no es el draft aprobado`, 1; restaurado, 0 | Como se espera |
| R66 | `leader.md`, «Comprobación posterior en el merge» | `merge-check`, `init`, pruebas antes del commit | Presente |
| R67 | Misma sección, paso 5 | Nota en el commit del merge | Presente |
| R68 | `leader.md`, «Merge detenido tras el `APPROVED`» | `detenido`, sin abort ni commit | Presente |
| R69 | Misma sección, pasos 1-2; receta F8c | Neutraliza y relanza al merger | Presente; F8c en 0 |
| R70 | Misma sección, paso 2; «Promoción en el merge» | Ronda siguiente; tras la tercera, autorización | Presente |
| R71 | `merger.md`, `implementer.md` (modo merge), `sync-main.md` | Textos de §11.5 | Presentes |
| R72 | `docs/enforcement.md`, «Merge de `origin/main`» y tabla de subcomandos | Orden, `merge-stage`, condiciones | Presente |
| R73 | `docs/verification.md`, punto 6, y receta ejecutada (V3) | Orden nuevo, con commit del merge | 56 filas, 0 fallos (F13) |

## Cierre

| Paso | Resultado |
|------|-----------|
| `node scripts/draft_flow.mjs check <name>`, antes de borrar | código 0, `sin cambios pendientes` |
| Nota `comprobación posterior a la promoción — OK` en `history.md` | presente, con `b5b258ecc80938f883df6d50ceb1b977e9908d75`, igual a `git rev-parse HEAD:specs/<name>/draft` |
| `progress/human_actions/<name>/` | no existe |
| Borrado de `specs/<name>/draft/` | hecho: nueve `.draft`, sin commitear |
| `./init.sh` sin `draft/`, con `in_progress` | código 0 |
| `status` a `done`, T12 y T13 marcadas, sesión cerrada en `history.md` | hecho |
| `./init.sh` con la feature en `done` | código 0, `[OK]    Entorno listo.` |

Queda para el leader: commitear el cierre.

## Issues sugeridos

Ninguno.
