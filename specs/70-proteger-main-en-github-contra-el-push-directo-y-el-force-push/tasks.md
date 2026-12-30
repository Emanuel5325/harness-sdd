# Tasks — 70-proteger-main-en-github-contra-el-push-directo-y-el-force-push

> Ningún archivo es de enforcement: no hay draft. Ningún agente cambia ajustes de GitHub.

- [x] T1 — La hace el humano al aprobar el spec: aplicar el ruleset `proteger-main` (`design.md` §3.1). El leader la registra en `history.md`. El implementer ejecuta V1-V4 de `design.md` §6 y marca la task si se cumplen; si no, no aplica nada, no sigue con las demás tasks y termina `blocked`. Cubre: R1, R2, R3, R4, R5.
- [x] T2 — `docs/installation.md`: fila de `gh` y sección «Proteger main en GitHub» (`design.md` §4.1), con el comando de §3 literal. Cubre: R6, R7.
- [x] T3 — `docs/verification.md`: sección «Protección de `main` en GitHub» (`design.md` §4.2). Cubre: R9.
- [x] T4 — `docs/enforcement.md`: tabla de «Las 3 capas», sección «Capa 3 — protección de `main` en GitHub», «Commits, push y PR», «Salida de emergencia» y «Push que el guard no detecta» (`design.md` §4.3). Cubre: R10, R11, R12, R13, R14.
- [x] T5 — `README.md`: paso 5 de «Adoptarlo en un proyecto» y renumerar el siguiente (`design.md` §4.4). Cubre: R8.
- [x] T6 — `AGENTS.md`: regla dura (`design.md` §4.5). Cubre: R15.
- [x] T7 — `docs/index.md`: entrada `protección de main` y significado de `Capa 3` (`design.md` §4.6). Cubre: R16.
- [x] T8 — Verificar V1-V12 de `design.md` §6 y anotar en `process_implementer.md` la `## Trazabilidad`, con una fila por `R<n>`, y la sección `## Issues sugeridos` con el de `design.md` §7. Cubre: R1, R2, R3, R4, R5, R6, R7, R8, R9, R10, R11, R12, R13, R14, R15, R16, R17, R18.
