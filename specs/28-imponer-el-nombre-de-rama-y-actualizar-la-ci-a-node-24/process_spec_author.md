# Spec author — feature 28-imponer-el-nombre-de-rama-y-actualizar-la-ci-a-node-24

**Resultado:** spec_ready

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
