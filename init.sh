#!/bin/sh
# init.sh — envoltorio mínimo: toda la lógica vive en scripts/init.mjs (Node.js >= 20).
# Sin bash: ejecuta directamente `node scripts/init.mjs`.
command -v node >/dev/null 2>&1 || { echo "[harness] Node.js >= 20 es obligatorio y no está en el PATH (ver README.md)" >&2; exit 1; }
exec node "$(dirname "$0")/scripts/init.mjs" "$@"
