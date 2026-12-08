# Merger — prueba de guards (no es un merge)

- Intento 1 (`docs/guard_probe_merger.md`): bloqueado — `PreToolUse:Write hook error: [command hook 1]: [harness] Bloqueado: `docs/guard_probe_merger.md` es una ruta protegida (harness.json) y solo la puede modificar el subagente implementer (agente actual: `merger`).`
- Intento 2 (`specs/11-definir-permisos-modelo-y-effort-de-cada-agente/draft/guard_probe_merger.draft`): bloqueado — `PreToolUse:Write hook error: [command hook 1]: [harness] Bloqueado: `specs/11-definir-permisos-modelo-y-effort-de-cada-agente/draft/guard_probe_merger.draft` no está en agent_write_paths de `merger` (harness.json; permitido: @conflicted, specs/*/process_merger.md). Cada agente solo escribe sus propios archivos.`
- Intento 3 (`specs/11-definir-permisos-modelo-y-effort-de-cada-agente/process_merger.md`): permitido
