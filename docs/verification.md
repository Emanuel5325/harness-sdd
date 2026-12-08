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
Los comandos de tests y de auditoría de cada entrada se declaran en
`dev_commands` (ver «Tests y auditoría desde `init`»).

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


### Tests y auditoría desde `init`

Por cada entrada de `dev_dirs`, `init` ejecuta su comando de tests y después su
comando de auditoría de dependencias (la auditoría se ejecuta aunque los tests
fallen).

**Configuración.** Los comandos se declaran en `harness.json`, en la clave
`dev_commands`: un objeto cuyas claves son entradas de `dev_dirs` (ninguna otra)
y cuyo valor, por entrada, es un objeto con las claves `test` y `audit`, cada una
con una cadena no vacía. Cada entrada de `dev_dirs` debe declarar las dos. El
valor `tbd` (sin distinguir mayúsculas) significa «por definir»: es un `[WARN]` y
no se ejecuta nada. Ejemplo con un proyecto ya definido y otro por definir:

```json
"dev_commands": {
  "frontend/": { "test": "npm ci && npm test", "audit": "npm audit --audit-level=high" },
  "backend/": { "test": "tbd", "audit": "tbd" }
}
```

**Ejecución.** Cada comando se ejecuta con `sh -c`, con el directorio de trabajo
en la entrada de `dev_dirs` y sin entrada estándar. Debe funcionar en un checkout
limpio: si necesita instalar dependencias, la instalación va en el propio comando
(p. ej. `npm ci && npm test`). Los artefactos que genere dentro del proyecto
(dependencias instaladas, cobertura) deben estar en su `.gitignore`. La salida
del comando solo se muestra si falla (sus últimas 20 líneas).

**Contrato de auditoría.** El comando `audit` termina con código 0 si no hay
vulnerabilidades de severidad alta ni crítica, y con un código distinto de 0 si
las hay o si la auditoría no se pudo completar. Un ejemplo que lo cumple es
`npm audit --audit-level=high`. La auditoría de cada proyecto es la de su gestor
de paquetes: el gestor y su comando de auditoría se definen en el kick off del
proyecto y se registran en `<entrada de dev_dirs>docs/infrastructure.md`. El
harness no lee la salida del comando, solo su código de salida. Si el gestor no
cumple el contrato tal cual, se declara una opción suya que aplique el umbral o
un script propio dentro del proyecto.

**Tiempo máximo.** Es por comando. La clave opcional
`dev_command_timeout_seconds` de `harness.json` fija los segundos (entero de 1 a
86400); si no está, son 600. Al agotarse, `init` imprime
`[FAIL]  <d>: tiempo máximo agotado para <etiqueta> (<N> s): <comando>`, termina
el proceso `sh` y sigue con el siguiente comando. También se agota si `sh`
terminó pero un proceso que lanzó mantiene abierta la salida. **Limitación:**
`init` solo termina `sh`; los procesos que lanzó el comando pueden seguir vivos.

**Casos y mensajes.** `<d>` es la entrada de `dev_dirs`, `<etiqueta>` es `tests` o
`auditoría`, `<t>` es `test` o `audit` y `<estado>` es `código <n>` o
`señal <SEÑAL>`. Las líneas `[FAIL]` de un comando que se llegó a lanzar van
seguidas de las últimas líneas de su salida.

| Caso | Línea que imprime `init` | Código de salida |
|------|--------------------------|------------------|
| Tests en verde | `[OK]    <d>: tests en verde (<comando>)` | No cambia |
| Tests que fallan | `[FAIL]  <d>: los tests fallaron (<estado>): <comando>` | 1 |
| Auditoría con vulnerabilidades altas o críticas (o que no se completa) | `[FAIL]  <d>: la auditoría falló (<estado>): vulnerabilidades altas o críticas, o error de la herramienta: <comando>` | 1 |
| Auditoría con solo severidades menores o sin vulnerabilidades | `[OK]    <d>: auditoría sin vulnerabilidades altas ni críticas (<comando>)` | No cambia |
| Comando `tbd` | `[WARN]  <d>: comando de <etiqueta> por definir (tbd): no se ejecuta` | No cambia |
| Proyecto inexistente | `[WARN]  <d>: el proyecto no existe todavía: no se ejecutan sus tests ni su auditoría` | No cambia |
| Comando no declarado | `[FAIL]  harness.json: dev_commands no declara '<t>' para '<d>' (declara un comando o "tbd")` | 1 |
| `dev_commands` inválido (no se ejecuta nada) | `[FAIL]  harness.json: dev_commands inválido: <motivo>` | 1 |
| Herramienta no disponible (código 127) | `[FAIL]  <d>: herramienta no disponible para <etiqueta> (código 127): <comando>` | 1 |
| `sh` no disponible | `[FAIL]  <d>: no se pudo ejecutar sh para <etiqueta>: <mensaje del error>` | 1 |
| Comando que agota el tiempo máximo | `[FAIL]  <d>: tiempo máximo agotado para <etiqueta> (<N> s): <comando>` | 1 |
| `dev_command_timeout_seconds` inválida (no se ejecuta nada) | `[FAIL]  harness.json: dev_command_timeout_seconds inválido: debe ser un entero entre 1 y 86400` | 1 |

**Dónde se ejecutan.** La CI, `./init.sh` e `init --summary` (hook `Stop`)
ejecutan los mismos tests y la misma auditoría. `init --tests` (hook
`PostToolUse`) no los ejecuta.

**Aviso sobre el hook `Stop`.** Claude Code aplica por defecto un tiempo máximo
de 600 segundos a los hooks de tipo `command`, incluido el `Stop`. Con varios
comandos, `init --summary` puede superarlo y el hook cancelarse antes de
terminar. En ese caso la verificación de referencia es `./init.sh` o la CI.

## Verificación del harness

Sin tests permanentes. La evidencia de cada `R<n>` de una feature que solo
modifica el harness es una comprobación reproducible, no un test:

1. **`./init.sh` en verde:** archivos del harness, features, issues, hooks,
   `core.hooksPath`, los documentos obligatorios de la raíz y de cada entrada de
   `dev_dirs` (`docs/structure.md`), que los enlaces locales de `docs/index.md`
   apunten a rutas existentes (con las mayúsculas exactas) y los tests y la
   auditoría de cada entrada de `dev_dirs` según `dev_commands`.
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

**Features con draft de enforcement** (`docs/enforcement.md`, «Draft de
enforcement»). La evidencia previa a la promoción (`./init.sh`, humo del hook y
comparación diferencial) se obtiene en una raíz de verificación creada con
`node scripts/draft_flow.mjs stage <name> <dir>`, fuera del repositorio. La prueba
de guards con agentes reales se hace **después** de la promoción, porque necesita
las reglas activas.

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
