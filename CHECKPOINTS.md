# CHECKPOINTS — Evaluación del estado final

> En sistemas multi-agente no se evalúa el camino, se evalúa el destino.
> Estos son los checkpoints objetivos que un juez (humano o IA) puede usar
> para decidir si el proyecto está sano.

## C1 — El arnés está completo

- [ ] Existen los archivos base: `AGENTS.md`, `init.sh`.
- [ ] Existen los 4 docs: `docs/architecture.md`, `docs/conventions.md`,
      `docs/specs.md`, `docs/verification.md`.
- [ ] Toda carpeta `specs/<name>/` tiene `feature.json` (con `name` igual a la
      carpeta) e `history.md`.
- [ ] `./init.sh` termina con exit code 0.

## C2 — El estado es coherente

- [ ] Como mucho una feature con `"status": "in_progress"` en esta rama.
- [ ] Toda feature `done` tiene tests asociados que pasan.
- [ ] La sección "Sesión actual" de cada `specs/<name>/history.md` está en
      plantilla o describe la sesión activa (sin basura de sesiones anteriores).
- [ ] Ningún cambio de la rama toca archivos de otra feature (solo
      `specs/<name>/` de la feature trabajada y las rutas protegidas que pide su spec).

## C3 — El código respeta la arquitectura

- [ ] Solo existen los componentes previstos en `docs/architecture.md`.
- [ ] No hay dependencias externas en `requirements.txt` (debe estar vacío
      o no existir).
- [ ] No hay `print()` sueltos para debug, ni TODOs sin contexto.

## C4 — La verificación es real

- [ ] `tests/` tiene al menos un archivo de test por script/módulo.
- [ ] Los tests usan `tempfile.TemporaryDirectory()`, no mocks de fs.
- [ ] `python3 -m unittest discover -s tests -v` muestra > 0 tests
      y todos verdes.

## C5 — La sesión se cerró bien

- [ ] No hay archivos sin trackear sospechosos (`*.tmp`, `__pycache__`
      fuera del `.gitignore`).
- [ ] `specs/<name>/history.md` de la feature trabajada tiene una entrada en
      la Bitácora por la última sesión.
- [ ] La última feature trabajada está reflejada en su estado correcto.

## C6 — Spec Driven Development

- [ ] Toda feature con `"sdd": true` en estado `spec_ready`, `in_progress`
      o `done` tiene en `specs/<name>/` los 3 archivos:
      `requirements.md`, `design.md`, `tasks.md`.
- [ ] `requirements.md` usa EARS estricto (ver `docs/specs.md`).
- [ ] Toda feature `done` con `"sdd": true` tiene todas sus tasks marcadas
      `[x]` en `tasks.md`.
- [ ] Cada `R<n>` de `requirements.md` está cubierto por al menos un test
      concreto en `tests/`.
- [ ] Los informes de agentes están en `specs/<name>/process_<agente>.md`
      (no en `progress/`).

## C7 — El vibe coding está bloqueado

- [ ] `harness.json` existe y lista las rutas protegidas del proyecto.
- [ ] `.claude/settings.json` tiene el hook `guard.py` en `PreToolUse`,
      `"agent": "leader"` y `git push` en `permissions.ask`.
- [ ] `git config core.hooksPath` es `githooks` (lo instala `./init.sh`).
- [ ] No hay archivos en `progress/bypass/` sin una entrada que lo explique en
      `progress/history/_bootstrap.md`.
- [ ] Todo commit que toca rutas protegidas incluye una feature
      `specs/<name>/` (`scripts/harness_gate.py`).

---

**Cómo usar este archivo:** un agente revisor (`.claude/agents/reviewer.md`)
recorre cada checkbox, marca `[x]` o `[ ]`, y rechaza el cierre de sesión
si quedan boxes vacíos en C1-C7.
