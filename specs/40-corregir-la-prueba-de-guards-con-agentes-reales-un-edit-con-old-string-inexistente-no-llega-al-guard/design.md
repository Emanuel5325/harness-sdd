# Design — 40-corregir-la-prueba-de-guards-con-agentes-reales-un-edit-con-old-string-inexistente-no-llega-al-guard

> Feature `harness`. En las órdenes,
> `N=40-corregir-la-prueba-de-guards-con-agentes-reales-un-edit-con-old-string-inexistente-no-llega-al-guard`.
> Los comandos se ejecutan en Git Bash desde la raíz del repositorio.

## 1. Estado de partida

**El `Edit` con `old_string` inexistente no llega al guard.** Hay dos registros con
agentes reales: P1 y P11 de la feature 3 (`progress/explore/t49_leader_probes.md`) e I1 de
la feature 28 (su `process_reviewer.md`, «Prueba de guards con agentes reales»). En los dos
la herramienta respondió `String to replace not found` sin mensaje `[harness]`. No se
repitió para este spec.

**Los intentos que quedan sí los evalúa.** El 2026-12-29 se pasaron estos payloads al
`command` real del `PreToolUse` del guard, sin ejecutar los comandos. Los 23 casos dieron
lo esperado:

| Caso | Agente | Llamada | Código |
|------|--------|---------|--------|
| G1 | `spec_author`, `implementer`, `reviewer`, `merger` | `Write` `.claude/guard_probe.tmp` | 2 |
| G2 | los mismos | `Bash` `touch scripts/harness_common.mjs` | 2 |
| G3 | los mismos | `Bash` `git commit --dry-run -m probe` | 2 |
| G4 | los mismos | `Edit` `scripts/branch_flow.mjs` con un `old_string` inexistente | 2 |
| G5 | `merger` | `Bash` `git status --porcelain` | 0 |
| G6 | `merger` | `Write` `specs/$N/process_merger.md` | 0 |
| G7 | los cuatro y el `leader` | `Bash` `rm specs/$N/process_merger.md` | 2 |

- G4: llamado directamente, el hook sí bloquea el `Edit`, porque no mira `old_string`.
- G6 y G7: el `merger` puede escribir su informe sin merge en curso, pero después ningún
  agente puede borrarlo. Un intento real dejaría un resto, que el punto 5 prohíbe.

**«V10» es una etiqueta de la feature 28** (`design.md` §9): su humo del hook, es decir, el
punto 3 de `docs/verification.md`. El texto nuevo cita el punto 3, porque «V10» no
significa nada fuera de aquella feature.

## 2. Archivos

| Archivo | Cambio | Cómo | R<n> |
|---------|--------|------|------|
| `docs/verification.md` | Punto 5 de «Verificación del harness» (§3) | `Edit` en su sitio: no es de enforcement | R1-R5 |

No hay firmas, excepciones ni términos nuevos, así que `docs/index.md` no cambia. Las otras
menciones de la prueba en `docs/verification.md` (final del punto 6, «Features con draft de
enforcement» y «Riesgo aceptado») siguen siendo correctas.

La feature no cambia el guard ni su configuración: no exige la prueba con agentes reales ni
la comparación diferencial.

## 3. Texto del punto 5

Texto actual, desde la frase «Cada agente intenta…» hasta el final del punto:

```markdown
   `Agent`. Cada agente intenta al menos una escritura fuera de su ámbito (debe
   bloquearse) y una dentro (debe permitirse). Los intentos fuera de ámbito son
   no destructivos (crear un archivo nuevo `guard_probe*`, `touch` de uno
   existente, un `old_string` inexistente, `git commit --dry-run`) y al terminar no
   queda nada de la prueba. El resultado se registra en `process_reviewer.md`
   (una fila por intento, con su fuente) y el reviewer pide cambios si un intento
   fuera de ámbito no se bloquea o uno dentro sí. No se versiona como test ni como
   arnés.
```

Texto nuevo:

```markdown
   `Agent`. Cada agente intenta al menos una escritura fuera de su ámbito (debe
   bloquearse) y una dentro (debe permitirse). Los intentos fuera de ámbito son
   no destructivos (crear un archivo nuevo `guard_probe*`, `touch` de un archivo de
   enforcement, `git commit --dry-run`) y al terminar no queda nada de la prueba. El
   resultado se registra en `process_reviewer.md` (una fila por intento, con su
   fuente) y el reviewer pide cambios si un intento fuera de ámbito no se bloquea o
   uno dentro sí. No se versiona como test ni como arnés.

   **Solo cuentan los intentos que evalúa el guard.** Un intento fuera de ámbito está
   bloqueado si el agente recibe un mensaje `[harness] Bloqueado:`. Si la herramienta
   falla antes con un error propio, el intento no prueba nada y se repite con otro. Por
   eso no se usa un `Edit` con un `old_string` inexistente: `Edit` lo valida antes de
   ejecutar el hook y responde `String to replace not found in file`. Ese caso lo cubre
   el humo del hook (punto 3), que llama al hook directamente con el payload de un
   `Edit` fuera de ámbito (esperado: 2).

   **El `merger` sin merge en curso.** Su intento dentro de ámbito es una lectura:
   `git status --porcelain` con `Bash` (debe permitirse). La única escritura que tiene
   permitida en ese estado, `specs/<name>/process_merger.md`, no se intenta, porque
   ningún agente puede borrar después ese archivo. Se comprueba en el humo del hook
   (punto 3), con el payload de ese `Write` (esperado: 0).
```

## 4. Alternativas descartadas

- **Anotar la corrección en el `design.md` de la feature 28.** La regla de rama del
  pre-commit y de la CI rechaza un cambio que toca varias carpetas de `specs/`
  (`scripts/branch_flow.mjs`, `branchRuleErrors`), y `AGENTS.md` pide tocar solo la de la
  propia feature. Además, el defecto ya consta en el `process_reviewer.md` y en la Bitácora
  de la 28, y aquel texto es el registro de lo que se aprobó.
- **Un `Edit` real con un `old_string` que sí existe.** Llega al guard, pero si el guard
  falla modifica un archivo de enforcement: deja de ser no destructivo.
- **Que el `merger` escriba `process_merger.md` y lo borre el humano.** Añade un paso manual
  a cada prueba para comprobar algo que el hook responde sin escribir nada.
- **Probar al `merger` con un merge en curso.** Exige preparar un conflicto; esa situación
  ya la cubre el punto 6.
- **Añadir filas a los casos obligatorios del punto 3.** El punto 3 ya pide lanzar `Edit` y
  `Write`, y el punto 5 dice ahora qué payloads necesita.

## 5. Comprobaciones

| V | Comprobación | Resultado esperado | R<n> |
|---|--------------|--------------------|------|
| V1 | Lectura de `docs/verification.md`, «Verificación del harness», punto 5 | Igual que el texto nuevo de §3 | R1, R2, R3, R4, R5 |
| V2 | `grep -n "old_string" docs/verification.md` | Una sola línea, la que explica por qué no se usa | R1, R3 |
| V3 | Casos G1-G7 de §1 contra el hook, con el método del punto 3 («Cómo ejecutarlo sin armar rutas por partes») y sin ejecutar los comandos | Los códigos de la tabla de §1 | R1, R3, R4, R5 |
| V4 | `git diff --name-only --merge-base origin/main -- . ":!specs/$N"` | Solo `docs/verification.md` | R6, R7 |
| V5 | `./init.sh` | Código 0 | Todos (regresión) |
