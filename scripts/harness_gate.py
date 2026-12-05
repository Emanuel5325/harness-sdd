"""Chequeo de git: todo cambio en rutas protegidas debe venir acompañado de
una feature del harness. Ver docs/enforcement.md.

Uso:
  python3 scripts/harness_gate.py --staged          # pre-commit
  python3 scripts/harness_gate.py --range BASE HEAD # CI (pull request)
"""
from __future__ import annotations

import argparse
import json
import os
import re
import subprocess
import sys

sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))

from harness_common import BYPASS_ENV, bypass_enabled, is_protected, load_protected_paths  # noqa: E402

STAGED_OK_STATUS = {"in_progress", "done"}
APPROVED = re.compile(r"Veredicto:\**\s*APPROVED")
BYPASS_TRAILER = re.compile(r"^Harness-Bypass:\s*\S", re.MULTILINE)
SPEC_PATH = re.compile(r"^specs/([^/]+)/")


def git(*args: str) -> str:
    return subprocess.run(["git", *args], check=True, capture_output=True, text=True,
                          encoding="utf-8").stdout


def git_show(rev_path: str) -> str | None:
    result = subprocess.run(["git", "show", rev_path], capture_output=True, text=True,
                            encoding="utf-8")
    return result.stdout if result.returncode == 0 else None


def features_in(files: list[str]) -> list[str]:
    return sorted({m.group(1) for f in files if (m := SPEC_PATH.match(f))})


def feature_status(rev: str, name: str) -> str | None:
    raw = git_show(f"{rev}:specs/{name}/feature.json")
    if raw is None:
        return None
    try:
        return json.loads(raw).get("status")
    except ValueError:
        return None


def fail(lines: list[str]) -> int:
    print("[harness] Commit/PR rechazado:", file=sys.stderr)
    for line in lines:
        print(f"  - {line}", file=sys.stderr)
    print("  Ver docs/enforcement.md. Emergencia: "
          f"{BYPASS_ENV}=1 (local) o trailer 'Harness-Bypass: <razón>' (CI).", file=sys.stderr)
    return 1


def check_staged(root: str) -> int:
    if bypass_enabled():
        print(f"[harness] {BYPASS_ENV}=1: chequeo omitido. Registra el motivo en "
              "progress/history/_bootstrap.md.", file=sys.stderr)
        return 0
    protected = load_protected_paths(root)
    files = [f for f in git("diff", "--cached", "--name-only", "--no-renames").splitlines() if f]
    touched = [f for f in files if is_protected(f, protected)]
    if not touched:
        return 0
    feats = features_in(files)
    valid = [n for n in feats if feature_status("", n) in STAGED_OK_STATUS]
    if len(valid) != 1:
        return fail([
            f"el commit modifica rutas protegidas ({', '.join(touched[:5])}"
            f"{'…' if len(touched) > 5 else ''})",
            "debe incluir cambios en exactamente una feature `specs/<name>/` con status "
            f"`in_progress` o `done` (encontradas: {', '.join(valid) or 'ninguna'})",
        ])
    return 0


def check_range(root: str, base: str, head: str) -> int:
    log = git("log", "--format=%B", f"{base}..{head}")
    if BYPASS_TRAILER.search(log):
        print("[harness] Trailer Harness-Bypass presente: chequeo omitido.", file=sys.stderr)
        return 0
    protected = load_protected_paths(root)
    files = [f for f in git("diff", "--name-only", "--no-renames", f"{base}...{head}").splitlines() if f]
    touched = [f for f in files if is_protected(f, protected)]
    if not touched:
        return 0
    problems = []
    approved = []
    for name in features_in(files):
        if feature_status(head, name) != "done":
            continue
        review = git_show(f"{head}:specs/{name}/process_reviewer.md") or ""
        if APPROVED.search(review):
            approved.append(name)
        else:
            problems.append(f"`{name}` está en done pero su process_reviewer.md no dice APPROVED")
    if not approved:
        return fail([f"el PR modifica rutas protegidas ({', '.join(touched[:5])})",
                     "debe incluir una feature `specs/<name>/` en `done` con "
                     "`process_reviewer.md` APPROVED", *problems])
    return 0


def main() -> int:
    parser = argparse.ArgumentParser(description=__doc__)
    group = parser.add_mutually_exclusive_group(required=True)
    group.add_argument("--staged", action="store_true")
    group.add_argument("--range", nargs=2, metavar=("BASE", "HEAD"))
    args = parser.parse_args()
    root = git("rev-parse", "--show-toplevel").strip()
    os.chdir(root)
    if args.staged:
        return check_staged(root)
    return check_range(root, *args.range)


if __name__ == "__main__":
    sys.exit(main())
