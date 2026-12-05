"""Importa issues de GitHub como features pendientes en specs/<name>/ y valida el campo `issue`."""
import argparse
import glob
import json
import os
import re
import shutil
import subprocess
import sys
import unicodedata
from datetime import date

NAME_RE = re.compile(r"^[a-z0-9-]+$")
CHECKLIST_RE = re.compile(r"^\s*[-*] \[[ xX]\] (.+)$", re.MULTILINE)

HISTORY_TEMPLATE = """# Historia — {name}

> Bitácora de la feature `{name}`. La sección **Sesión actual** refleja el
> trabajo en curso y se vacía (vuelve a esta plantilla) al cerrar la sesión.
> La sección **Bitácora** es append-only: solo se añaden entradas al final.

## Sesión actual

- **Agente:** _—_
- **Inicio:** _—_

### Plan

_—_

### Notas

_—_

### Próximo paso

_—_

## Bitácora

### {today} — {name} (importada del issue #{number})
- **Agente:** leader (import-issue).
- **Cambios:** alta de la feature en `pending` importada del issue #{number}.
- **Próximo:** el leader lanza el `spec_author`.
"""


class IssueImportError(Exception):
    """Condición de rechazo del importador."""


def slugify(title):
    """Deriva un nombre [a-z0-9-]+ del título (R5, R6)."""
    norm = unicodedata.normalize("NFKD", title)
    norm = "".join(c for c in norm if not unicodedata.combining(c)).lower()
    slug = re.sub(r"[^a-z0-9]+", "-", norm).strip("-")
    if not slug:
        raise IssueImportError("el título del issue no produce un nombre válido (a-z, 0-9, -)")
    return slug


def _run(args, cwd):
    return subprocess.run(args, cwd=cwd, capture_output=True, text=True, encoding="utf-8")


def check_origin(root):
    """Verifica que exista el remoto origin (R12)."""
    git = shutil.which("git")
    if git is None:
        raise IssueImportError("git no está instalado")
    res = _run([git, "remote", "get-url", "origin"], root)
    if res.returncode != 0 or not res.stdout.strip():
        raise IssueImportError("el repositorio no tiene un remoto 'origin' en GitHub")


def fetch_issue(number, root="."):
    """Consulta el issue con gh, sin shell (R1, R10, R11, R12)."""
    number = int(number)
    check_origin(root)
    gh = shutil.which("gh")
    if gh is None:
        raise IssueImportError("gh no está instalado")
    try:
        res = _run([gh, "issue", "view", str(number), "--json", "number,title,body"], root)
    except OSError as exc:
        raise IssueImportError(f"gh no está instalado o no se puede ejecutar ({exc})")
    if res.returncode != 0:
        err = (res.stderr or "").strip()
        low = err.lower()
        if "auth" in low or "log in" in low or "logged" in low:
            raise IssueImportError(f"gh no está autenticado: {err}")
        if "could not resolve" in low or "not found" in low or "no issue" in low:
            raise IssueImportError(f"el issue #{number} no existe: {err}")
        if "remote" in low or "git repository" in low:
            raise IssueImportError(f"no hay remoto en GitHub: {err}")
        raise IssueImportError(f"gh falló: {err}")
    try:
        data = json.loads(res.stdout)
        title = data["title"]
        body = data.get("body") or ""
    except (ValueError, KeyError, TypeError):
        raise IssueImportError("respuesta de gh no válida")
    if not isinstance(title, str) or not isinstance(body, str):
        raise IssueImportError("respuesta de gh no válida")
    return {"number": number, "title": title, "body": body}


def extract_acceptance(body, title):
    """Items de checklist del body como texto; si no hay, el título (R13, R14, R15)."""
    items = [m.group(1).strip() for m in CHECKLIST_RE.finditer(body or "")]
    items = [i for i in items if i]
    return items or [title]


def _read_features(specs_dir):
    for path in sorted(glob.glob(os.path.join(specs_dir, "*", "feature.json"))):
        try:
            with open(path, encoding="utf-8") as fh:
                yield path, json.load(fh)
        except (OSError, ValueError):
            continue


def find_duplicate(specs_dir, number):
    """Nombre de la feature que ya tiene este issue, o None (R9)."""
    for path, data in _read_features(specs_dir):
        if isinstance(data, dict) and data.get("issue") == number and not isinstance(data.get("issue"), bool):
            return os.path.basename(os.path.dirname(path))
    return None


def _next_order(specs_dir):
    orders = [d.get("order") for _, d in _read_features(specs_dir) if isinstance(d, dict)]
    orders = [o for o in orders if isinstance(o, int) and not isinstance(o, bool)]
    return (max(orders) + 10) if orders else 10


def create_feature(root, issue, name=None):
    """Crea specs/<name>/ desde el issue; devuelve el nombre (R2-R4, R7-R9)."""
    specs_dir = os.path.join(root, "specs")
    name = name if name is not None else slugify(issue["title"])
    if not NAME_RE.match(name):
        raise IssueImportError(f"nombre inválido '{name}': solo minúsculas, números y '-'")
    dup = find_duplicate(specs_dir, issue["number"])
    if dup:
        raise IssueImportError(f"el issue #{issue['number']} ya fue importado: lo tiene la feature '{dup}'")
    folder = os.path.join(specs_dir, name)
    if os.path.exists(folder):
        raise IssueImportError(
            f"ya existe specs/{name}: el leader debe pedir otro nombre al humano y reintentar con --name")
    feature = {
        "name": name,
        "order": _next_order(specs_dir),
        "title": issue["title"],
        "description": issue["body"].strip() or issue["title"],
        "sdd": True,
        "status": "pending",
        "issue": issue["number"],
        "acceptance": extract_acceptance(issue["body"], issue["title"]),
    }
    os.makedirs(folder)
    with open(os.path.join(folder, "feature.json"), "w", encoding="utf-8", newline="\n") as fh:
        json.dump(feature, fh, ensure_ascii=False, indent=2)
        fh.write("\n")
    history = HISTORY_TEMPLATE.format(name=name, today=date.today().isoformat(), number=issue["number"])
    with open(os.path.join(folder, "history.md"), "w", encoding="utf-8", newline="\n") as fh:
        fh.write(history)
    return name


def check_issues(root="."):
    """Errores de `issue` inválido en specs/*/feature.json (R17, R18)."""
    errors = []
    for path, data in _read_features(os.path.join(root, "specs")):
        if isinstance(data, dict) and "issue" in data:
            val = data["issue"]
            if isinstance(val, bool) or not isinstance(val, int) or val <= 0:
                errors.append(f"{path}: 'issue' debe ser un entero positivo (valor: {val!r})")
    return errors


def main(argv=None):
    for stream in (sys.stdout, sys.stderr):
        if hasattr(stream, "reconfigure"):
            stream.reconfigure(encoding="utf-8")
    parser = argparse.ArgumentParser(description=__doc__)
    sub = parser.add_subparsers(dest="cmd", required=True)
    p_imp = sub.add_parser("import")
    p_imp.add_argument("id", type=int)
    p_imp.add_argument("--name")
    p_imp.add_argument("--root", default=".")
    p_slug = sub.add_parser("slug")
    p_slug.add_argument("title")
    p_chk = sub.add_parser("check-issues")
    p_chk.add_argument("--root", default=".")
    args = parser.parse_args(argv)
    try:
        if args.cmd == "slug":
            print(slugify(args.title))
        elif args.cmd == "check-issues":
            errors = check_issues(args.root)
            for e in errors:
                print(f"[FAIL]  {e}")
            return 1 if errors else 0
        else:
            if args.id <= 0:
                raise IssueImportError("el id del issue debe ser un entero positivo")
            issue = fetch_issue(args.id, args.root)
            name = create_feature(args.root, issue, args.name)
            print(f"[OK]    feature specs/{name}/ creada desde el issue #{args.id} (pending)")
    except IssueImportError as exc:
        print(f"[harness] {exc}", file=sys.stderr)
        return 1
    return 0


if __name__ == "__main__":
    sys.exit(main())
