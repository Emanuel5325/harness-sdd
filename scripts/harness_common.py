"""Utilidades compartidas por el hook de Claude Code y el chequeo de git."""
from __future__ import annotations

import json
import os

CONFIG_FILE = "harness.json"
CODE_WRITERS = frozenset({"implementer"})
COMMITTERS = frozenset({"", "leader"})
BYPASS_ENV = "HARNESS_BYPASS"


def load_protected_paths(root: str) -> list[str]:
    path = os.path.join(root, CONFIG_FILE)
    if not os.path.isfile(path):
        return []
    with open(path, encoding="utf-8") as fh:
        data = json.load(fh)
    return [p.replace("\\", "/") for p in data.get("protected_paths", [])]


def relative_to_root(path: str, root: str) -> str | None:
    """Devuelve `path` relativo a `root` con '/' o None si queda fuera del repo."""
    if not path:
        return None
    path = path.replace("\\", "/")
    root_abs = os.path.realpath(root)
    full = path if os.path.isabs(path) else os.path.join(root_abs, path)
    full = os.path.realpath(full)
    try:
        rel = os.path.relpath(full, root_abs)
    except ValueError:
        return None
    rel = rel.replace("\\", "/")
    if rel == ".." or rel.startswith("../"):
        return None
    return rel


def is_protected(rel_path: str | None, protected: list[str]) -> bool:
    if rel_path is None:
        return False
    for entry in protected:
        if entry.endswith("/"):
            if rel_path == entry[:-1] or rel_path.startswith(entry):
                return True
        elif rel_path == entry:
            return True
    return False


def bypass_enabled() -> bool:
    return os.environ.get(BYPASS_ENV) == "1"
