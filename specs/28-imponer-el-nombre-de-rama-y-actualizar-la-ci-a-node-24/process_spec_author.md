# Spec author — feature 28-imponer-el-nombre-de-rama-y-actualizar-la-ci-a-node-24

**Resultado:** spec_ready

## Relanzamiento del 2026-12-13: requisitos reemplazados (merge de `origin/main`)

Tarea acotada autorizada por el humano (2026-12-13, `history.md`, «Intervenciones del
humano»). Es la opción (a) de «Cambios requeridos» 1 en `process_reviewer_merge.md`
(`NEEDS_HUMAN`). Es un cambio del harness. Hay un merge de `origin/main` (`fa00fb8`)
en curso: no ejecuté `git merge`, `git add` ni `git commit`.

### Archivos escritos

- `specs/28-imponer-el-nombre-de-rama-y-actualizar-la-ci-a-node-24/requirements.md`:
  sección nueva `## Requisitos reemplazados` al final, con la tabla de
  `docs/specs.md`, «Requisitos reemplazados». Ningún `R<n>` existente cambia.
- `specs/28-imponer-el-nombre-de-rama-y-actualizar-la-ci-a-node-24/history.md`:
  entrada nueva al final de la Bitácora. «Sesión actual» no se ha tocado.
- Este informe: añadí esta sección y conservé la anterior.
- Sin cambios: `design.md`, `tasks.md`, `feature.json` (`status` sigue en `done`) y
  los specs de otras features.

### Cómo verifiqué la lista

1. Busqué en los `requirements.md` de todas las features los números 14-25 junto a
   `Node`, `>=`, `node-version`, `MIN_NODE_MAJOR`, `checkNodeVersion`, `major`,
   `anterior a` y `20+`. También busqué cualquier `20` suelto. Leí cada coincidencia
   en su `R<n>`.
2. Comprobé en las secciones de reemplazos de las features anteriores (las nuevas y
   sus equivalentes) que ninguna declara ya estos `R<n>`. La feature 10 dice de 3 R46
   «Se mantienen».
3. Contrasté cada candidato con el árbol del merge: `.claude/settings.json:11,21`,
   `githooks/pre-commit:4`, `githooks/pre-merge-commit:4`, `init.sh:2,4`,
   `guard.mjs:19-20`, `protocol.mjs:21-22`, `harness_common.mjs:10`,
   `harness.yml:20`, `docs/installation.md:7`, `docs/enforcement.md:34,233-234,333,749`
   y `docs/architecture.md:28,44`. Todos dicen 26.

| Candidato | ¿Se incluye? | Motivo |
|-----------|--------------|--------|
| 3 R2 | Sí, parcial | El guard rechaza con un mensaje que pide Node.js >= 26 (R38) |
| 3 R3 | Sí, parcial | El mensaje del `command` del guard dice >= 26 (R40) |
| 3 R38 | Sí, parcial | Los mensajes de `pre-commit` e `init.sh` dicen >= 26 (R40) |
| 3 R46 | Sí, parcial | `node-version: 26` (R21, R23) |
| 3 R47 | **No** (lo propuso el implementer) | Solo su paréntesis «`README.md` (requisitos de instalación: Node >= 20)» habla de versión. `README.md` ya no declara ninguna versión en la base `70ed81a`: la feature 7 (R22) llevó esa sección a un enlace a `docs/installation.md`. Esta feature no cambia si R47 se cumple o no. El resto de R47 (referencias `.mjs`, sin Python) sigue cumpliéndose |
| 3 R49 | No | Está derogado desde la v5 (texto conservado) |
| 3 R133 | **Sí, parcial (falta en la lista del implementer)** | «se ejecuta con `node <ruta>` en Node 20+»: el contrato de `docs/enforcement.md:749` pasa a «Node 26+» (R41) |
| 7 R18 | Sí, parcial | La fila de `docs/installation.md` pide Node.js >= 26 (R23) |
| 9 R40 | Sí, parcial | El mensaje fail-closed del `command` de `protocol.mjs` dice >= 26 (R40) |
| 9 R54 | Sí, parcial | `protocol.mjs` rechaza las versiones menores que 26 (R39) |
| 26 R26 | Sí, parcial | `docs/architecture.md:44` dice Node.js >= 26 (R41, R42; decisión del humano del 2026-12-13) |

Ninguna otra feature (4, 5, 6, 10-13, 24, 25, 27, 44, `2026120…`) tiene `R<n>` con
una versión de Node.js.

### `./init.sh`

Código 0, ningún `[FAIL]`. Última línea: `[OK]    Entorno listo. Puedes empezar a trabajar.`

## Requisitos reemplazados

- `3-migrar-los-scripts-del-harness-de-python-a-node-js` R2 (solo la versión mínima)
- `3-migrar-los-scripts-del-harness-de-python-a-node-js` R3 (solo «Node.js >= 20»)
- `3-migrar-los-scripts-del-harness-de-python-a-node-js` R38 (solo «Node.js >= 20»)
- `3-migrar-los-scripts-del-harness-de-python-a-node-js` R46 (solo «con Node 20»)
- `3-migrar-los-scripts-del-harness-de-python-a-node-js` R133 (solo «en Node 20+»)
- `7-estructurar-los-proyectos-con-frontend-y-backend` R18 (solo «Node.js >= 20»)
- `9-definir-el-protocolo-de-trabajo-entre-agentes` R40 (solo «Node.js >= 20»)
- `9-definir-el-protocolo-de-trabajo-entre-agentes` R54 (solo la versión mínima)
- `26-definir-como-se-verifica-el-harness` R26 (solo la versión mínima de Node.js)

## Preguntas abiertas para el humano (relanzamiento del 2026-12-13)

| Q | Pregunta | Propuesta por defecto |
|---|----------|-----------------------|
| Q7 | ¿Apruebas los 9 reemplazos parciales de la sección? Al aprobarlos, el reviewer de merge deja de dar `NEEDS_HUMAN` por 26 R26. Esta feature ya está en `done`, así que cuentan como aprobados | Aprobarlos tal cual |
| Q8 | No declaro 3 R47, aunque lo proponía el implementer. Su «Node >= 20» del `README.md` ya había desaparecido con la feature 7, antes de esta feature. ¿Lo dejo fuera? | Dejarlo fuera. La feature 7, anterior a la regla, no lo declaró, pero esta feature no lo cambia |

El glosario de `requirements.md` sigue diciendo «Hoy es 20» en «Versión mínima». Es
el estado de partida que describía el spec, no un `R<n>`. No lo toqué porque la tarea
no lo pide.

## Redacción anterior (2026-12-09, decisión Q6)

## Archivos escritos

Relanzamiento por la decisión Q6 del humano (2026-12-09, `history.md`, «Intervenciones
del humano»): la versión mínima de Node.js es **26** (LTS activa), no 24. Q1-Q5 siguen
aprobadas sin cambios.

- `specs/28-imponer-el-nombre-de-rama-y-actualizar-la-ci-a-node-24/requirements.md`:
  - Encabezado: Q6 registrada como decisión. Aclaración nueva sobre el «24» del nombre:
    es el runtime de las actions (`using: node24` de `actions/checkout@v7` y
    `actions/setup-node@v7`, C4), no la mínima del harness (26). La feature no se
    renombra.
  - Glosario: «Versión mínima» con 26 y entrada nueva «Runtime de las actions».
  - R21-R23 y R34-R44 con 26. R22 exige además la aclaración en
    `docs/installation.md`. R34 pone una versión 24 como ejemplo de rechazo. R42
    prohíbe también 24 como mínima. R43 espera `node -> v26.`.
  - Tabla de cobertura: C5 registra la decisión 26 en lugar de los 24 del criterio.
- `specs/28-imponer-el-nombre-de-rama-y-actualizar-la-ci-a-node-24/design.md`:
  - Encabezado: las dos versiones (runtime de las actions 24, mínima 26) y por qué no
    se mezclan.
  - §2 y §5.3: `node-version: 26`, con una línea de comentario que dice que no es el
    Node con el que corren las actions.
  - §7: decisión 26, tabla de lugares con 26 (repetí la búsqueda en `7170b13`: las
    mismas 25 líneas, ninguna con 24 ni 26), texto de `docs/installation.md` con la
    aclaración del nombre, §7.4 con 26, §7.5 compatibilidad con Node 26 y §7.6 con Q6
    decidida.
  - §8, V4, V6 (búsqueda nueva con 24), V9, V13 (25.9.0/26.0.0 y caso N9 nuevo: una
    24.15.0 se rechaza) y V14 actualizados.
  - §11: A10, A15 (24 descartada) y A18 revisadas, y A19 nueva (no renombrar). §12 con
    el riesgo nuevo de confundir las dos versiones.
- `specs/28-imponer-el-nombre-de-rama-y-actualizar-la-ci-a-node-24/tasks.md`: nota
  inicial, T2, T4, T10, T11 y T14-T17 con 26. No hay tasks nuevas ni marcadas.
- `specs/28-imponer-el-nombre-de-rama-y-actualizar-la-ci-a-node-24/history.md`:
  entrada nueva en la Bitácora.
- `feature.json`: `status` sigue en `spec_ready` (sin cambios).

### Qué cambia por pasar a 26 (revisado)

- **CI.** `node-version: 26` resuelve bien: el manifiesto de `actions/setup-node`
  (`actions/node-versions`, consultado en solo lectura el 2026-12-09) tiene 26.15.0,
  26.14.0 y 26.13.1 estables para `linux`/`x64`. Los pasos `run` usan ese Node 26. El
  código de las actions sigue corriendo en su propio Node 24. R43/V9 lo comprueban
  (`node -> v26.`).
- **Compatibilidad de los scripts.** Tu Node local es v26.14.0 y `./init.sh` está en
  verde con él. Busqué en los `.mjs`, `.js` y `.sh` las APIs retiradas o que avisan
  entre 20 y 26 y no hay ninguna. El único `spawnSync` con `shell: true` no le afecta
  a DEP0190.
- **V13 con un Node anterior a 26.** Prueba 25.9.0 (justo por debajo), 26.0.0
  (aceptada) y 24.15.0 (N9: la versión del nombre de la feature también se rechaza).
- **V14.** Sigue siendo válida con tu Node local: v26.14.0 cumple la mínima vieja (20)
  y la nueva (26).
- **Efecto tras la promoción.** En una máquina con Node 22, 24 o 25, el guard bloquea
  todas las herramientas de Claude Code, `init` falla y el pre-commit rechaza los
  commits. Esto afecta a otros clones y adoptantes, y también a #36 y #38 cuando
  sincronicen con `main`. Tu máquina cumple.

## Preguntas abiertas para el humano

Ninguna.

## Motivo del bloqueo (si aplica)

No aplica.
