# Tasks — 13-remediacion-automatica-de-vulnerabilidades-y-cobertura-100-de-tests

> Ámbito: harness, sin tests (`docs/verification.md`). Los archivos de enforcement
> se escriben **solo** en `specs/13-remediacion-automatica-de-vulnerabilidades-y-cobertura-100-de-tests/draft/`
> (partiendo del actual con `node scripts/draft_flow.mjs add <name> <ruta>`); el
> resto, en su sitio. Referencias a secciones: `design.md`.

- [ ] T1 — Draft de `harness.json`: añadir `"coverage": "tbd"` a `frontend/` y `backend/` en `dev_commands` (§3) y ampliar `_comment` con `coverage`, el contrato de cobertura, el contrato de auditoría con `HARNESS_AUDIT_REPORT` y el registro `<d>docs/ignored-vulnerabilities.md`, con remisión a `docs/verification.md`. Sin tocar `protected_paths`, `agent_write_paths` ni `dev_dirs`. Cubre: R1, R2, R68, R69.
- [ ] T2 — Draft de `scripts/init.mjs`: `DEV_COMMAND_KINDS` con `coverage` (orden `test`, `coverage`, `audit`), validación de claves, mensajes de cobertura y nuevo texto de proyecto inexistente (§3, §6.2, §6.4); `runDevCommand` con el parámetro `env`. Cubre: R3, R4, R5, R6, R7, R8, R9, R10, R11, R12, R13.
- [ ] T3 — Draft de `scripts/init.mjs`: `parseExceptions`, `auditReportError`, `findException`, `localDate`, `isIsoDate` (exportadas las tres primeras) y `checkAudit` con el directorio temporal, `HARNESS_AUDIT_REPORT`, la validación del informe, la evaluación y los mensajes exactos (§4, §5, §6.1, §6.3, §6.4, §12). Cubre: R15, R16, R17, R18, R19, R20, R21, R22, R23, R24, R25, R28, R29, R30, R31, R32, R33.
- [ ] T4 — Draft de `scripts/init.mjs`: comentarios de cabecera y de la sección 5 (§6.5), sin nombres de herramientas de un stack. Cubre: R26, R63.
- [ ] T5 — Draft de `.github/workflows/harness.yml`: nombre y comentario del paso de `init` (§7), sin pasos nuevos. Cubre: R14.
- [ ] T6 — Crear `frontend/docs/ignored-vulnerabilities.md` y `backend/docs/ignored-vulnerabilities.md` con la plantilla de §5.1. Cubre: R27.
- [ ] T7 — `docs/protocol.md`: sección «Remediación de vulnerabilidades» (§8) y fila en «Puntos de control». Cubre: R35.
- [ ] T8 — Draft de `.claude/agents/leader.md`: apartado «Remediación de vulnerabilidades» que remite a `docs/protocol.md` con la detección, la consulta, el alta, la rama y el flujo (§8.1-§8.5); en el protocolo de arranque, la excepción a «si falla, paras» para las líneas de vulnerabilidad. Cubre: R35, R36, R37, R38, R39, R40, R41, R47, R48, R49.
- [ ] T9 — Draft de `.claude/agents/implementer.md`: apartado «Dependencias, vulnerabilidades y cobertura» (§9). Cubre: R42, R43, R44, R46, R50, R51, R52, R53.
- [ ] T10 — Draft de `.claude/agents/reviewer.md`: pasos «Remediación» y «Tests de cobertura» y sus secciones opcionales en el formato del veredicto (§10). Cubre: R45, R54, R55.
- [ ] T11 — `docs/verification.md`: cambios de §11 (subsección «Tests, cobertura y auditoría desde `init`», informe, registro, tabla de casos, anti-patrones, punto 1 de «Verificación del harness»). Cubre: R34, R56, R57.
- [ ] T12 — `frontend/docs/infrastructure.md`, `backend/docs/infrastructure.md`, `frontend/docs/conventions.md` y `backend/docs/conventions.md` según §11. Cubre: R58, R59.
- [ ] T13 — `docs/architecture.md`, `README.md`, `docs/structure.md` y `AGENTS.md` según §11. Cubre: R60, R61.
- [ ] T14 — `docs/index.md`: filas nuevas y modificadas de §11, con enlaces relativos a `docs/`. Cubre: R62.
- [ ] T15 — `node scripts/draft_flow.mjs check <name>` (debe listar los seis destinos) y `stage <name> <dir>` en el scratchpad; ejecutar en esa raíz V0-V8, V10-V21 y V37 de §17, e inspeccionar en el repo y en el draft V9, V22-V31 y V35; registrar todo en `process_implementer.md` (sección «Draft de enforcement» y una fila por V con comando, esperado y obtenido). Cubre: R64, R66, R68, y la evidencia de R1-R63.
- [ ] T16 — Dejar en `process_implementer.md` el plan de commits de §13 y las comprobaciones que quedan para después de la promoción (V32, V36, V38). Terminar con `**Resultado:** done` (draft pendiente: promueve el humano). Cubre: R65, R69.
- [ ] T17 — (reviewer, tras la promoción) Repetir de forma independiente V0-V32 y V35-V38 y registrarlas en `process_reviewer.md`. La marca `[x]` el implementer al cerrar, tras el `APPROVED`. Cubre: R67.
