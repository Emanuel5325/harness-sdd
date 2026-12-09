# Spec author — feature 26-definir-como-se-verifica-el-harness

**Resultado:** spec_ready

## Archivos escritos

- `specs/26-definir-como-se-verifica-el-harness/requirements.md`: R1-R39 en EARS,
  ámbito harness, con la tabla que cubre C1-C6. Revisé el parcial de `e991f8c` y
  corregí dos cosas:
  - R8, R33 y R36 tenían dos `DEBE` cada uno. Los partí y salen R37, R38 y R39.
  - R9 y R10 pedían un test a los `R<n>` de remediación, cuando `docs/protocol.md`
    y `spec_author.md` dicen que esos se verifican con `./init.sh` y no exigen tests
    nuevos. Ahora la tabla de ámbitos tiene una fila «Sistema (remediación)».
- `specs/26-definir-como-se-verifica-el-harness/design.md`:
  - §1, inventario real de la búsqueda de «test» (más «prueba») sobre `e991f8c`: 14
    exigencias `X` en `AGENTS.md`, `README.md`, `CLAUDE.md`, `docs/specs.md` y
    `.claude/agents/{implementer,reviewer,spec_author}.md`. Las demás líneas ya
    distinguen el ámbito o no exigen tests. También qué archivos viajan a un
    proyecto que adopta el harness.
  - §2, archivos: `CLAUDE.md` y los tres agentes van **solo por el draft de
    enforcement**, porque están en `ENFORCEMENT_PATHS`. El resto (`docs/`,
    `AGENTS.md` y `README.md`) se edita en su sitio.
  - §3, opciones A/B/C para los tests automáticos (Q1), con el texto que se copia
    para A y para B.
  - §4, el texto nuevo para cada archivo.
  - §5, el comando de búsqueda y las categorías `S`/`H`/`N`/`X`.
  - §6, el flujo del draft y qué comprobaciones aplican. El humo del hook sí
    aplica; la comparación diferencial y la prueba con agentes reales no.
  - §7, las comprobaciones V1-V39. Además: fuera de alcance, alternativas
    descartadas y riesgos.
- `specs/26-definir-como-se-verifica-el-harness/tasks.md`: T1-T14.
  - T1 lee la decisión de Q1 en `history.md` y, si falta, termina `blocked`.
  - T2-T8 editan los archivos en su sitio.
  - T9-T12 solo tocan el draft.
  - T13 verifica en una raíz de `stage` y termina `done` con el draft pendiente.
  - T14 es el cierre, tras la promoción y el `APPROVED`.
- `specs/26-definir-como-se-verifica-el-harness/feature.json`: `status` →
  `spec_ready`.
- `specs/26-definir-como-se-verifica-el-harness/history.md`: entrada de la Bitácora.

## Preguntas abiertas para el humano

| Q | Pregunta | Propuesta por defecto |
|---|----------|-----------------------|
| Q1 | **Decisión del humano (obligatoria antes de `in_progress`).** ¿Llevan tests automáticos `scripts/*.mjs` y los hooks (`.claude/hooks/guard.mjs` y `protocol.mjs`)? Opciones (`design.md` §3.1): **A**, sin tests automáticos; se siguen verificando con pruebas manuales reproducibles (checklist por `R<n>`, humo del hook con casos obligatorios, comparación diferencial y prueba con agentes reales). **B**, una suite mínima con `node:test` de los casos críticos del guard, del hook de protocolo y del gate, que ejecutan `init` y la CI; la implementaría otra feature, con su propio issue. **C**, un corpus de casos versionado más un humo automático en `init`. El leader registra la respuesta como intervención `decisión` en `history.md`, con la opción y la fecha: R3 y T1 la exigen. | **A.** Motivos: (1) confirma la decisión del issue #3 (feature 3, «Ampliación v5»); allí, los fallos reales del guard los encontraron el uso real del hook y la comparación diferencial, no los 191 tests de entonces. (2) No hay que decidir dónde viven los tests del harness (la raíz no usa `tests/`), ni cómo los ejecutan `init` y la CI, ni si viajan a los proyectos. (3) Se evita mantener dos suites con reglas distintas. Riesgo que se acepta: no hay red de regresión automática; lo mitigan los casos obligatorios del humo (feature 24). B conviene si valoras más esa red que su coste; en ese caso esta feature solo registra la decisión y los tests llegan con otro issue. C se descarta: es una suite con otro nombre (V2 de la feature 3). |
| Q2 | ¿Cómo se decide el ámbito de un `R<n>`? Con una regla que se deduce del contenido (R9: es del sistema si exige un comportamiento del código de una entrada de `dev_dirs` o si es de remediación; si no, del harness), o con una etiqueta explícita por `R<n>` en `requirements.md`. | La regla deducible de R9. Una etiqueta cambiaría el formato EARS de todas las features y se solapa con el issue #29 (scope harness/app), que es el que afinará la frontera. |
| Q3 | Varias features cerradas tienen criterios del tipo «Hay tests…» en su `feature.json` (4, 5, 6, 9, 10, 11, `202612051440-harness-guard`, `202612051515-github-issue-import` y `202612052042-fix-issue-import-acceptance`). ¿Se corrigen? | No: queda fuera de alcance, porque cada rama solo toca la carpeta de su feature y son estado histórico. R14 y R23 evitan que vuelva a pasar en features nuevas: un criterio así se cubre con comprobaciones reproducibles y el spec_author lo señala en sus preguntas abiertas. |
| Q4 | La decisión sobre PowerShell queda en `docs/architecture.md`, como pide C5. Ese archivo no se copia a los proyectos que adoptan el harness (`README.md`, «Adoptarlo en un proyecto»). ¿Añado también una línea en `docs/installation.md`, que sí se copia, diciendo que el harness no se ejecuta con PowerShell? | No, por ahora: C5 se cumple con `docs/architecture.md`, y `docs/installation.md` ya exige Node y `sh` (Git Bash en Windows). Si dices que sí, se añade un `R<n>` y una task. |
| Q5 | Esta feature no cambia hooks, `harness.json` ni `settings.json`. ¿Hago igualmente el humo del hook (punto 3 de «Verificación del harness»)? | Sí. `docs/verification.md` lo incluye en la evidencia previa de toda feature con draft de enforcement, y cuesta poco. No aplican la comparación diferencial ni la prueba con agentes reales (`design.md` §6.2). |

## Motivo del bloqueo (si aplica)

No aplica.
