# Verificación — Cómo demostrar que el trabajo funciona

> Regla de oro: **el agente no dice "funciona", lo demuestra**.
> Toda feature termina con evidencia ejecutable, no con afirmaciones.

## Niveles de verificación

### Nivel 1 — Tests automáticos (obligatorio)

Todo script del harness (`scripts/`, `.claude/hooks/`) tiene tests en
`tests/test_<script>.py` que cubren el camino feliz y al menos un camino de
error o bloqueo.

```bash
python3 -m unittest discover -s tests -v
```

### Nivel 2 — Integración (obligatorio para hooks y chequeos de git)

Los scripts se ejecutan de verdad, como lo haría Claude Code o git:

- `guard.py`: se le pasa por stdin el JSON de un `PreToolUse` y se comprueba
  el código de salida (0 permite, 2 bloquea).
- `harness_gate.py`: se crea un repo git en un directorio temporal, se hacen
  commits y se comprueba que acepta o rechaza.

```python
payload = {"tool_name": "Edit", "tool_input": {"file_path": "src/a.py"},
           "agent_type": "leader"}
result = subprocess.run([sys.executable, ".claude/hooks/guard.py"],
                        input=json.dumps(payload), text=True, capture_output=True)
assert result.returncode == 2
```

### Nivel 3 — Smoke test manual (recomendado para cambios de enforcement)

Abrir Claude Code en la raíz y pedirle al leader que edite una ruta
protegida: debe ver el mensaje `[harness] Bloqueado: ...`.

### Nivel 4 — Trazabilidad de requirements (obligatorio para features con `"sdd": true`)

Cada `R<n>` de `specs/<name>/requirements.md` debe poder mapearse a al
menos un test concreto en `tests/`. El reviewer rechaza si falta cobertura.

El implementer documenta el mapa en `specs/<name>/process_implementer.md`:

```markdown
## Trazabilidad
- R1 → `test_leader_cannot_edit_protected_file`
- R2 → `test_implementer_can_edit_protected_file`
```

## Anti-patrones (no hacer)

- ❌ "He añadido el hook, debería bloquear." → falta test ejecutable.
- ❌ Test que solo verifica que el script no lanza excepción. → tiene que
  comprobar el código de salida y el efecto concreto.
- ❌ `mock` del filesystem o de git. → usa `tempfile.TemporaryDirectory()` real.
- ❌ Marcar la feature como `done` sin pasar `./init.sh`.

## Verificación final antes de cerrar

```bash
./init.sh           # debe terminar con [OK] Entorno listo
```

Si `./init.sh` está rojo, **no** marques nada como `done`. Anota el bloqueo
en la Sesión actual de `specs/<name>/history.md` y pon `"status": "blocked"`
en `specs/<name>/feature.json`.
