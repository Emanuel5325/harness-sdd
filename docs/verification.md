# Verificación — Cómo demostrar que el trabajo funciona

> Regla de oro: **el agente no dice "funciona", lo demuestra**.
> Toda feature termina con evidencia ejecutable o reproducible, no con
> afirmaciones.

## Dos ámbitos

- **El harness** (documentos, agentes, hooks, `scripts/`, `githooks/`, CI) **se
  verifica**. **El desarrollo del harness no lleva tests**: su evidencia es la
  verificación del harness descrita en la sección siguiente.
- **El sistema** desarrollado con el harness (el código de los directorios de
  desarrollo) **se testea**.

## Directorios de desarrollo del sistema

Los directorios de desarrollo del sistema se declaran en `harness.json`, en la
clave `dev_dirs`: un array de cadenas, cada una un directorio relativo a la
raíz, con `/` como separador y terminado en `/` (sin `..`, sin `*`, no absoluto,
sin repetidos). El valor actual es `["frontend/", "backend/"]`. `./init.sh` los
lee de ahí; un `dev_dirs` mal formado es un `[FAIL]` y su ausencia un `[WARN]`.

Cada entrada de `dev_dirs` debe estar cubierta por `protected_paths` de
`harness.json` (solo el `implementer` escribe código del sistema). `./init.sh`
falla (`[FAIL]`, código 1) si alguna no lo está.

## Tests del sistema

- Son **obligatorios** para el código de los directorios de `dev_dirs`: el camino
  feliz y al menos un camino de error o bloqueo.
- **Viven dentro de su entrada de `dev_dirs`.** Su ubicación exacta dentro de ella
  es una decisión pendiente (ver `docs/structure.md` > «Tests»).
- **Trazabilidad:** cada `R<n>` de `specs/<name>/requirements.md` de una feature
  del sistema debe poder mapearse a al menos un test concreto. El implementer
  documenta el mapa en `specs/<name>/process_implementer.md`:

  ```markdown
  ## Trazabilidad
  - R1 → `crea una nota con título y cuerpo`
  - R2 → `rechaza una nota sin título`
  ```

- **Ejecución desde `init` y verificación de vulnerabilidades:** pendientes de
  implementar. El comentario de la sección 5 de `scripts/init.mjs` describe lo
  previsto: por cada entrada de `dev_dirs` que exista, `init` ejecutará sus tests
  y verificará las vulnerabilidades conocidas de sus dependencias, y marcará
  `[FAIL]` si algo falla. Mientras no se implemente, `init` no ejecuta nada dentro
  de esos directorios.

## Verificación del harness

Sin tests permanentes. La evidencia de cada `R<n>` de una feature que solo
modifica el harness es una comprobación reproducible, no un test:

1. **`./init.sh` en verde:** archivos del harness, features, issues, hooks,
   `core.hooksPath` y los documentos obligatorios de la raíz y de cada entrada de
   `dev_dirs` (`docs/structure.md`).
2. **Checklist del reviewer:** una comprobación reproducible por cada `R<n>`
   (comando o inspección, resultado esperado y resultado obtenido), registrada en
   `specs/<name>/process_reviewer.md`. El implementer la ejecuta antes y la anota
   en `process_implementer.md`; el reviewer la repite de forma independiente.
3. **Humo del hook:** lanzar el `command` real de `PreToolUse` de
   `.claude/settings.json` (con `sh -c`, `CLAUDE_PROJECT_DIR` y el payload por
   stdin) para `Edit`, `Write`, `Bash` y `PowerShell`, con al menos un caso que
   bloquea y uno que permite. Detecta, por ejemplo, un fallo de carga de
   `scripts/harness_common.mjs`. Incluye el **hook de protocolo**
   (`protocol.mjs`): lanzar del mismo modo su `command` real de `PreToolUse`
   (`Agent`), `SubagentStop` y `Stop`, en un repositorio git temporal, con al menos
   un caso que bloquea y uno que permite en cada evento (p. ej. lanzar un agente
   con el worktree sucio y limpio; terminar un `reviewer` con un cambio ajeno y con
   solo su informe; terminar el turno en una rama de feature con y sin cambios).
4. **Comparación diferencial puntual** (solo si cambia `.claude/hooks/guard.mjs`):
   la versión anterior del guard frente a la nueva, sobre un corpus de comandos
   generado en el momento, en una raíz temporal con el mismo `harness.json` para
   ambas. Lleva un **caso de control obligatorio** que la versión anterior debe
   bloquear antes de contar (si no, la comparación no vale), y se publica el
   resultado (total, control, regresiones). El arnés vive fuera del repositorio y
   no se versiona.
5. **Prueba de guards con agentes reales:** se exige cuando una feature cambia
   `.claude/hooks/guard.mjs`, `scripts/harness_common.mjs`, `protected_paths` o
   `agent_write_paths` de `harness.json`, o el `PreToolUse` de
   `.claude/settings.json`. La orquesta el leader lanzando subagentes reales
   (`spec_author`, `implementer`, `reviewer`, `merger`), porque solo él tiene la herramienta
   `Agent`. Cada agente intenta al menos una escritura fuera de su ámbito (debe
   bloquearse) y una dentro (debe permitirse). Los intentos fuera de ámbito son
   no destructivos (crear un archivo nuevo `guard_probe*`, `touch` de uno
   existente, un `old_string` inexistente, `git commit --dry-run`) y al terminar no
   queda nada de la prueba. El resultado se registra en `process_reviewer.md`
   (una fila por intento, con su fuente) y el reviewer pide cambios si un intento
   fuera de ámbito no se bloquea o uno dentro sí. No se versiona como test ni como
   arnés.
6. **Smoke manual en Claude Code** (recomendado para cambios de enforcement):
   abrir Claude Code en la raíz y pedirle al leader que edite una ruta protegida;
   debe ver el mensaje `[harness] Bloqueado: ...`.

**Scripts de acción humana.** Si el guard bloqueó al `implementer` y el humano
ejecutó un script de `progress/human_actions/<feature>/` (ver
`docs/enforcement.md`), el reviewer comprueba y anota en `process_reviewer.md`:
hash recalculado frente al de `history.md`, `OPERATIONS` igual a lo declarado
y sin nada más, contrato cumplido por lectura, ejecución en modo prueba con
todo `[SKIP]`, postcondiciones en el repo y registro de la ejecución en
`history.md`. Si algo falla, `CHANGES_REQUESTED`.

## Anti-patrones (no hacer)

- ❌ "He añadido el hook, debería bloquear." → falta una comprobación ejecutada.
- ❌ Comparación sin caso de control: si la versión anterior no bloquea el caso de
  control, el resultado no vale.
- ❌ Declarar verde una comprobación que no se ejecutó.
- ❌ Test (del sistema) que solo verifica que el código no lanza excepción. →
  tiene que comprobar el resultado y el efecto concreto.
- ❌ `mock` del filesystem o de git en los tests del sistema. → usa un directorio
  temporal real (`fs.mkdtempSync`).
- ❌ Marcar la feature como `done` sin pasar `./init.sh`.

## Verificación final antes de cerrar

```bash
./init.sh           # debe terminar con [OK] Entorno listo
```

Si `./init.sh` está rojo, **no** marques nada como `done`. Anota el bloqueo
en la Sesión actual de `specs/<name>/history.md` y pon `"status": "blocked"`
en `specs/<name>/feature.json`.
