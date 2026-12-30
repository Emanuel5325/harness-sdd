# Merge — feature 59-cubrir-envoltorios-subshells-y-grupos-en-el-guard

**Resultado:** resolved

| Ruta | Región | Propio | Fusionado | Decisión | Justificación (documento citado) | Clasificación |
|------|--------|--------|-----------|----------|----------------------------------|---------------|
| `docs/enforcement.md` | «Limitaciones conocidas», «Push que el guard no detecta», párrafo de cierre | «En estas dos formas…», con el ejemplo del push con `--force` o hacia `main` que pasa | «En estas cuatro formas…», sin ese ejemplo, más el párrafo de qué cubre y qué no la protección de `main` | combinación: «dos formas» (propio) con el resto del párrafo del lado fusionado | «dos formas»: `specs/59-cubrir-envoltorios-subshells-y-grupos-en-el-guard/requirements.md` R22 y `design.md` §4; la lista fusionada automáticamente tiene dos viñetas. Párrafo de la protección y retirada del ejemplo de `main`: `specs/70-proteger-main-en-github-contra-el-push-directo-y-el-force-push/requirements.md` R12 | textual |
| `docs/verification.md` | Punto 3, título de los casos obligatorios del guard | «…push, envoltorios y grupos» | «…push y funciones y alias» | combinación: «…push, funciones y alias, envoltorios y grupos» | `specs/52-reconocer-funciones-y-alias-en-el-guard-y-rebasar-los-drafts-de-enforcement-desfasados/design.md` («el título añade "funciones y alias"») y `specs/59-cubrir-envoltorios-subshells-y-grupos-en-el-guard/requirements.md` R23 | textual |
| `docs/verification.md` | Punto 3, filas finales de la tabla de casos obligatorios | 17 filas de envoltorios, subshells y grupos | 8 filas de funciones y alias | combinación: primero las del lado fusionado y después las propias, todas sin cambios | `specs/59-cubrir-envoltorios-subshells-y-grupos-en-el-guard/requirements.md` R23 (filas nuevas «además de las que ya tiene») y `design.md` §4.3 (al final de la tabla) | textual |

## Archivos de enforcement
ninguno

## Ajustes sintácticos
- `docs/verification.md`: en el título, los dos añadidos se unen con comas, en el orden de las filas.
- `docs/enforcement.md`: ninguno más allá de la combinación de frases de la tabla.

## Comprobaciones
- `git diff --check` y `git diff --cached --check`: sin salida.
- `Grep` de marcadores en `docs/`: sin coincidencias.
- `./init.sh`: `[OK] Entorno listo`, con los `[WARN]` de comandos `tbd`.

## Observaciones fuera de los conflictos (no modificadas)
- `docs/enforcement.md`, «Limitaciones conocidas», viñeta «Funciones y alias que no se detectan» (llega de la #52, sin conflicto): presenta como no detectados el envoltorio dentro del cuerpo de una función (`timeout 5 rm "$1"`, issue #59) y remite al issue #59 para la palabra reservada. Puede chocar con `specs/59-cubrir-envoltorios-subshells-y-grupos-en-el-guard/requirements.md` R22. Revisarlo en la feature #59 al rebasar el draft, no en este merge.
