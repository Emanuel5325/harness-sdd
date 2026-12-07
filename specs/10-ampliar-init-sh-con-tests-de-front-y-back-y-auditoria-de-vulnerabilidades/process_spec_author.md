# Spec author — 10-ampliar-init-sh-con-tests-de-front-y-back-y-auditoria-de-vulnerabilidades

**Resultado:** `spec_ready`. Sin bloqueo.

Decisiones del humano aplicadas (`history.md`, 2026-12-07):

- Ámbito **harness**: se verifica con comprobaciones reproducibles, sin tests.
- El criterio «Hay tests de la lógica de verificación» (C7) queda **sustituido**
  por el checklist de `design.md` §14. Está escrito de forma explícita en
  `requirements.md` (cabecera, tabla de cobertura y sección «C7 (sustituido)»:
  R45, R46, R48, R49). El checklist cubre los 10 casos de decisión (`design.md`
  §12) con builtins de `sh` en una raíz temporal, sin código de frontend ni de
  backend.

Archivos: `requirements.md` (R1-R50), `design.md` (§1-§15, verificación V0-V31),
`tasks.md` (T1-T14).

## Decisiones (revisión 1; resueltas en la revisión 2, ver abajo)

Propuestas en `design.md` §15 (los `R<n>` afectados llevan la marca `(Dn)`):

| Id | Propuesta |
|----|-----------|
| D1 | La lógica va en `scripts/init.mjs` (sección 5), sin script nuevo |
| D2 | Clave nueva `dev_commands` en `harness.json`: `{ "<d>": { "test": "...", "audit": "..." } }`; en este repo, todo `tbd` |
| D3 | El umbral alto/crítico es un contrato del comando `audit` (sale con código distinto de 0 solo si hay vulnerabilidades altas o críticas, p. ej. `npm audit --audit-level=high`); el harness no lee la salida |
| D4 | Comando no declarado → `[FAIL]` (`tbd` es la forma de aplazarlo) |
| D5 | Herramienta no disponible (código 127) o `sh` no disponible → `[FAIL]` |
| D6 | Los comandos se ejecutan con `sh -c` y el directorio de trabajo en `<d>` |
| D7 | `--tests` (hook `PostToolUse`) sigue sin ejecutar nada; `.claude/settings.json` no cambia |
| D8 | Sin timeout; `--summary` (hook `Stop`) ejecuta lo mismo que `init` |
| D9 | La instalación de dependencias va en el propio comando; en la CI, la añade el proyecto que adopta el harness |
| D10 | `tbd` sin distinguir mayúsculas y sin espacios al principio ni al final |
| D11 | No se documenta en `docs/enforcement.md` que `init` ejecuta código de los proyectos (queda en riesgos y en `docs/verification.md`) |

## Revisión 2 (2026-12-07): cambios del humano en D3 y D8

Status: se mantiene `spec_ready`. Todas las decisiones D1-D11 quedan resueltas
(`design.md` §15); no se abren decisiones nuevas. **Sin consultas bloqueantes.**

**D3 — gestor de paquetes e `infrastructure.md`.**

- La auditoría es la del gestor de paquetes de cada proyecto; el harness sigue
  agnóstico (contrato por código de salida, sin leer la salida).
- Se crean `frontend/docs/infrastructure.md` y `backend/docs/infrastructure.md`
  (el humano escribió `infraestructure.md`; se usa la grafía inglesa del resto de
  documentos, criterio del leader) con la `Decisión pendiente` del gestor y del
  comando de auditoría, a definir en el kick off (contenido en `design.md` §6.1).
  No son obligatorios para `init` (R63).
- Advertencia redactada con cautela, como información a verificar: `yarn audit`
  (Yarn clásico) y `dotnet list package --vulnerable`. Verificación parcial: la
  ayuda local de Yarn 1.22.22 describe `--level` como filtro de lo que se imprime;
  la ayuda de `dotnet list package` (SDK 8.0.428) no documenta el código de salida.
  La máscara de severidades de Yarn y el código 0 de `dotnet` con vulnerabilidades
  no se comprobaron (exigen red y un paquete vulnerable); V31 (opcional) puede
  contrastarlo.
- Coherencia: `docs/structure.md` (árbol y nota de no obligatorio), `AGENTS.md`
  (fila de `<d>docs/`), `README.md` (árbol), `<d>docs/conventions.md` (remisión,
  R36 ampliado) y `docs/verification.md` (R60).
- Requisitos nuevos: R60-R65. Feature 7: R1 pasa a 10 archivos (modificado); R30 y
  R32 se amplían; además se registra R34 de la feature 7 como sustituido por R38
  (faltaba en la tabla de la revisión 1).

**D8 — tiempo máximo de 10 minutos por comando.**

- 600 s por comando (criterio del leader), configurable con la clave opcional de
  primer nivel `dev_command_timeout_seconds` (entero de 1 a 86400; no se declara
  en este repo). Permite comprobar el caso sin esperar 10 minutos (V32-V34 con
  2 s).
- Al agotarse: `[FAIL]  <d>: tiempo máximo agotado para <etiqueta> (<N> s): <comando>`
  + cola, código 1; `sh` se termina con `SIGKILL`.
- Procesos nietos: comprobado aquí (Node v26.14.0, Windows 11, Git `sh`) que
  `spawnSync` con `timeout` vuelve a tiempo aunque un nieto mantenga abierta la
  salida (`status` 0 + `ETIMEDOUT`), conservando la salida previa. `init` no se
  cuelga; los nietos pueden quedar huérfanos (limitación documentada, R58; matar el
  árbol se descarta, `design.md` §10.9).
- Hook `Stop`: 600 s por defecto (dato del leader); con hasta 4 comandos puede
  cancelarse. `.claude/settings.json` no cambia (R50); riesgo en `design.md` §11 y
  en `docs/verification.md` (R59).
- Requisitos nuevos: R51-R59; ajustados R6, R19 y R24. Dos casos de decisión
  nuevos (12 en total), con V32-V35.

`tasks.md`: T1-T15 (nueva T9 para `infrastructure.md`; el resto se renumera).
Verificación: V0-V38 (nuevas V32-V38).

## Requisitos de features anteriores

La feature sustituye o modifica requisitos aprobados de la feature 3 (R80, R81,
R82, R85, R88, R107, R109, R110) y deja constancia de los que se mantienen (feature
3: R128 y otros; feature 7: R8, R45, R48, R51). La tabla está al final de
`requirements.md`, para que la revisión de merge no lo tome como una regresión.
