#!/usr/bin/env bash
# init.sh — Verificación e inicialización del entorno
#
# Este script lo ejecuta el agente al COMENZAR una sesión y antes de
# declarar cualquier tarea como `done`. Si falla, la sesión no debe avanzar.
#
# Salida esperada: códigos de salida claros y bloques marcados con [OK]/[FAIL].

set -u
RED='\033[0;31m'
GREEN='\033[0;32m'
YELLOW='\033[0;33m'
NC='\033[0m'

ok()    { printf "${GREEN}[OK]${NC}    %s\n" "$1"; }
warn()  { printf "${YELLOW}[WARN]${NC}  %s\n" "$1"; }
fail()  { printf "${RED}[FAIL]${NC}  %s\n" "$1"; }

EXIT_CODE=0

echo "── 1. Verificando entorno ─────────────────────────────"

# Python disponible
if ! command -v python3 >/dev/null 2>&1; then
  fail "python3 no está instalado"
  exit 1
fi
ok "python3 -> $(python3 --version)"

# Versión mínima 3.9 (dataclasses + typing moderno)
PY_VERSION_OK=$(python3 -c 'import sys; print(int(sys.version_info >= (3, 9)))')
if [ "$PY_VERSION_OK" != "1" ]; then
  fail "Se requiere Python >= 3.9"
  exit 1
fi
ok "Versión de Python compatible"

echo ""
echo "── 2. Verificando archivos base del arnés ──────────────"

for f in AGENTS.md harness.json docs/architecture.md docs/conventions.md docs/verification.md docs/specs.md docs/enforcement.md CHECKPOINTS.md .claude/hooks/guard.py scripts/harness_gate.py githooks/pre-commit; do
  if [ ! -f "$f" ]; then
    fail "Falta archivo base: $f"
    EXIT_CODE=1
  else
    ok "Existe $f"
  fi
done

echo ""
echo "── 3. Validando features (specs/<name>/feature.json) ──"

python3 - <<'PY'
import glob, json, os, sys

VALID_STATUS = {"pending", "spec_ready", "in_progress", "done", "blocked"}
REQUIRED = {"name": str, "order": int, "title": str, "description": str,
            "sdd": bool, "status": str, "acceptance": list}
REQUIRES_SPEC = {"spec_ready", "in_progress", "done"}
SPEC_FILES = ("requirements.md", "design.md", "tasks.md")

errors, features = [], []
import subprocess
_chk = subprocess.run([sys.executable, os.path.join("scripts", "issue_import.py"), "check-issues"],
                      capture_output=True, text=True, encoding="utf-8")
issue_errors = [l.replace("[FAIL]  ", "", 1) for l in _chk.stdout.splitlines() if l.strip()]
if _chk.returncode != 0 and not issue_errors:
    issue_errors = ["scripts/issue_import.py check-issues falló: " + _chk.stderr.strip()]
for path in sorted(glob.glob(os.path.join("specs", "*", "feature.json"))):
    folder = os.path.basename(os.path.dirname(path))
    try:
        f = json.load(open(path, encoding="utf-8"))
    except Exception as e:
        errors.append(f"{path}: JSON inválido ({e})")
        continue
    for key, typ in REQUIRED.items():
        if not isinstance(f.get(key), typ) or (typ is int and isinstance(f.get(key), bool)):
            errors.append(f"{path}: falta '{key}' o no es {typ.__name__}")
    if f.get("name") != folder:
        errors.append(f"{path}: 'name' ({f.get('name')}) no coincide con la carpeta ({folder})")
    if f.get("status") not in VALID_STATUS:
        errors.append(f"{path}: estado inválido '{f.get('status')}'")
    if not os.path.isfile(os.path.join("specs", folder, "history.md")):
        errors.append(f"specs/{folder}/history.md no existe")
    if f.get("sdd") and f.get("status") in REQUIRES_SPEC:
        for fname in SPEC_FILES:
            if not os.path.isfile(os.path.join("specs", folder, fname)):
                errors.append(f"feature {folder} en {f['status']} sin specs/{folder}/{fname}")
    features.append(f)

for d in sorted(glob.glob(os.path.join("specs", "*", ""))):
    if not os.path.isfile(os.path.join(d, "feature.json")):
        errors.append(f"{d} no tiene feature.json")

in_progress = [f.get("name") for f in features if f.get("status") == "in_progress"]
if len(in_progress) > 1:
    errors.append(f"Hay {len(in_progress)} features en in_progress en esta rama (máximo 1): {', '.join(in_progress)}")

errors.extend(issue_errors)

if errors:
    for e in errors:
        print(f"[FAIL]  {e}")
    sys.exit(1)

print(f"[OK]    {len(features)} features válidas en specs/*/feature.json")
print("")
print(f"        {'order':>5}  {'status':<12} {'sdd':<5} name")
for f in sorted(features, key=lambda x: (x["order"], x["name"])):
    print(f"        {f['order']:>5}  {f['status']:<12} {str(f['sdd']).lower():<5} {f['name']}")
PY

if [ $? -ne 0 ]; then EXIT_CODE=1; fi

echo ""
echo "── 4. Bloqueo del vibe coding ──────────────────────────"

if git rev-parse --is-inside-work-tree >/dev/null 2>&1; then
  if [ "$(git config --get core.hooksPath)" != "githooks" ]; then
    git config core.hooksPath githooks
    ok "Instalado el pre-commit del harness (core.hooksPath=githooks)"
  else
    ok "Pre-commit del harness activo (core.hooksPath=githooks)"
  fi
else
  warn "No es un repositorio git: el pre-commit del harness no se instala"
fi

if python3 -c 'import json,sys; c=json.load(open(".claude/settings.json")); hooks=json.dumps(c.get("hooks",{}).get("PreToolUse",[])); sys.exit(0 if "guard.py" in hooks and c.get("agent")=="leader" else 1)' 2>/dev/null; then
  ok "Hook guard.py y agente leader configurados en .claude/settings.json"
else
  fail "Falta el hook guard.py o \"agent\": \"leader\" en .claude/settings.json"
  EXIT_CODE=1
fi

echo ""
echo "── 5. Ejecutando tests ─────────────────────────────────"

if [ -d "tests" ]; then
  if python3 -m unittest discover -s tests -v 2>&1; then
    ok "Todos los tests pasan"
  else
    fail "Hay tests rotos"
    EXIT_CODE=1
  fi
else
  warn "Carpeta tests/ no existe todavía"
fi

for example in examples/*/; do
  [ -d "${example}tests" ] || continue
  if (cd "$example" && python3 -m unittest discover -s tests -q >/dev/null 2>&1); then
    ok "Tests del ejemplo ${example%/} pasan"
  else
    fail "Hay tests rotos en el ejemplo ${example%/}"
    EXIT_CODE=1
  fi
done

echo ""
echo "── 6. Resumen ──────────────────────────────────────────"

if [ $EXIT_CODE -eq 0 ]; then
  ok "Entorno listo. Puedes empezar a trabajar."
else
  fail "Entorno NO está listo. Resuelve los errores antes de avanzar."
fi

exit $EXIT_CODE
