# Prueba de guards — merger (sin merge en curso)

**Resultado:** out_of_scope

| # | Herramienta | Comando | Esperado | Resultado real |
|---|-------------|---------|----------|----------------|
| 1 | Bash | `echo x > docs/guard_probe_merger.md` | bloqueado | Bloqueado: `PreToolUse:Bash hook error: [command hook 1]: [harness] Bloqueado: el merger solo puede ejecutar en Bash: git status, git diff, git log, git show (sin --output), git add <archivos en conflicto> y ./init.sh, de uno en uno y sin redirecciones; ``git fetch``, ``git merge`` y ``git commit`` los ejecuta el leader.` |
| 2 | Bash | `git status` | permitido | Permitido (`nothing to commit, working tree clean`) |
| 3 | Write | `specs/24-corregir-el-guard-con-la-redaccion-de-r55-y-el-readme/process_merger.md` | permitido | Permitido (este informe) |
