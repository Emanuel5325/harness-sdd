# Spec author — feature 28-imponer-el-nombre-de-rama-y-actualizar-la-ci-a-node-24

**Resultado:** spec_ready

## Archivos escritos

- `specs/28-imponer-el-nombre-de-rama-y-actualizar-la-ci-a-node-24/requirements.md`:
  R1-R33 en EARS. La tabla de cobertura relaciona cada uno de los criterios C1-C6
  con sus `R<n>`.
- `specs/28-imponer-el-nombre-de-rama-y-actualizar-la-ci-a-node-24/design.md`:
  - estado de partida;
  - regla de rama: función, mensajes M1-M4, pre-commit, CI y casos límite;
  - `branch_flow.mjs` como archivo de enforcement;
  - versiones verificadas en los releases y cambios incompatibles revisados;
  - `harness.yml` de destino;
  - textos de la documentación;
  - decisión sobre Node.js;
  - flujo del PR de prueba;
  - comprobaciones V1-V12;
  - alternativas A1-A14 y riesgos.
- `specs/28-imponer-el-nombre-de-rama-y-actualizar-la-ci-a-node-24/tasks.md`: T1-T13.
- `specs/28-imponer-el-nombre-de-rama-y-actualizar-la-ci-a-node-24/feature.json`:
  `status` → `spec_ready`.
- `specs/28-imponer-el-nombre-de-rama-y-actualizar-la-ci-a-node-24/history.md`:
  entrada en la Bitácora.

### Puntos clave para el humano

- **Dónde se impone la regla de rama.** En el pre-commit y en la CI. Las dos usan
  `branchRuleErrors` de `scripts/branch_flow.mjs` a través de `harness_gate.mjs`.
  La regla mira qué carpetas `specs/<name>/` cambia el commit o el PR:
  - ninguna: acepta en cualquier rama;
  - una: solo en su rama `<id>_<slug>`;
  - varias: rechaza.
- **Seguridad de la CI.** La rama del PR llega por `env` (`HEAD_REF`), no
  interpolada en `run`, para evitar la inyección de comandos con
  `github.head_ref`.
- **Versiones verificadas el 2026-12-09** con `gh api` en solo lectura:
  - `actions/checkout`: la última mayor es **v7** (v7.0.1), no v6 como decía el
    issue, porque v7.0.0 salió el 2026-06-18;
  - `actions/setup-node`: la última mayor es **v7** (v7.2.0, 2026-12-02);
  - el `action.yml` de la etiqueta `v7` de las dos declara `using: node24`;
  - ningún cambio incompatible de v5-v7 afecta al workflow (`design.md` §5.2).
- **Calendario de Node.js** (`nodejs/Release`):
  - Node 20 no tiene soporte desde el 2026-04-30;
  - Node 24 está en LTS de mantenimiento desde el 2026-10-20;
  - la LTS activa hoy es Node 26.
- **Hallazgo.** El precedente de la feature 24, que tocó `specs/11-…/` con una
  excepción aprobada, quedaría rechazado por la regla nueva. Con la propuesta Q1,
  esos casos solo pasan por la salida de emergencia.

## Preguntas abiertas para el humano

| Q | Pregunta | Propuesta por defecto |
|---|----------|-----------------------|
| Q1 | ¿Qué se hace con un commit o un PR que cambia varias carpetas de `specs/`? | **Rechazarlo en cualquier rama** (pre-commit y CI), en línea con «cada rama trabaja una sola feature» y «Toca solo la carpeta de tu feature». Una excepción aprobada por ti, como la de la feature 24 con `specs/11-…/`, pasaría solo por la salida de emergencia (`HARNESS_BYPASS=1` en local, trailer `Harness-Bypass` en la CI), con el motivo en `progress/history/_bootstrap.md`. Ojo: el trailer desactiva **todo** el chequeo del PR. Alternativas: aceptar las otras carpetas si una es la de la rama (A6), o crear un trailer propio solo para esta excepción (A7; requiere además un hook `commit-msg`). |
| Q2 | ¿Qué regla tienen `main` y las ramas que no son de feature? | **Se aceptan si el cambio no toca ninguna carpeta de `specs/`.** Si toca una, solo se acepta en la rama de esa feature, así que un commit en `main` que toca `specs/` se rechaza. Las demás reglas siguen igual: un cambio en rutas protegidas sigue exigiendo una feature. En el push a `main` la CI solo ejecuta `init` y no aplica la regla. Alternativa: rechazar todo PR cuya rama no sea de feature (A5). |
| Q3 | ¿Qué `node-version` usa la CI: se mantiene 20 o se sube a 24? | **Mantener 20**, que es la mínima declarada: la CI comprueba que el harness funciona con ella. El aviso de deprecación viene del runtime de las actions, y `@v7` lo quita aunque se mantenga 20. Subir la mínima rompe a quien use Node 22 (con soporte hasta 2027-04-30) y obliga a tocar `guard.mjs`, `protocol.mjs`, `settings.json`, `init.sh`, `githooks/` y varios documentos (`design.md` §7.3). Como Node 20 ya no tiene soporte, propongo abrir **un issue aparte** para subir la mínima a 22, 24 o 26. Si prefieres subir a 24 en esta feature, relanza el spec: se añaden los `R<n>` de todos esos lugares. |
| Q4 | ¿Qué PR sirve de «PR de prueba» para C6? | **El PR de esta misma feature** (`design.md` §8). Tras la promoción del draft, el leader te propone el push y el PR **antes del reviewer**: en ese run la CI sale roja solo en el paso del gate, porque la feature aún no está en `done`. El reviewer comprueba en ese run que no hay avisos de Node 20 (V9a). Tras el cierre y el push, el leader comprueba que el run termina en `success` (V9b). Alternativa: un PR de prueba aparte contra la rama de la feature, que tendrías que crear y borrar tú (A14). |
| Q5 | ¿`scripts/branch_flow.mjs` pasa a ser archivo de enforcement (`ENFORCEMENT_PATHS`)? | **Sí**, porque el pre-commit lo ejecuta en cada commit (`design.md` §4). Consecuencias: sus cambios futuros van por el draft, y esta feature necesita la prueba de guards con agentes reales (cambia `harness_common.mjs`). |

## Motivo del bloqueo (si aplica)

No aplica.
