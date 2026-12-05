"""Hook PreToolUse: impide editar rutas protegidas fuera del implementer y
restringe commits/push al leader. Ver docs/enforcement.md.

Sale con código 2 (bloqueo) y explica el motivo por stderr.
"""
from __future__ import annotations

import datetime
import json
import os
import re
import shlex
import sys

ROOT = os.environ.get("CLAUDE_PROJECT_DIR") or os.getcwd()
sys.path.insert(0, os.path.join(ROOT, "scripts"))

from harness_common import (  # noqa: E402
    BYPASS_ENV,
    CODE_WRITERS,
    COMMITTERS,
    bypass_enabled,
    is_protected,
    load_protected_paths,
    relative_to_root,
)

FILE_TOOLS = {"Edit": "file_path", "Write": "file_path", "MultiEdit": "file_path",
              "NotebookEdit": "notebook_path"}
WRITE_COMMANDS = {"rm", "mv", "cp", "touch", "mkdir", "rmdir", "tee", "truncate", "ln",
                  "chmod", "install", "dd", "patch", "unlink", "rsync"}
GIT_WRITE_SUBCOMMANDS = {"checkout", "restore", "rm", "mv", "apply", "am"}
INLINE_INTERPRETERS = {"python", "python3", "py", "node", "perl", "ruby"}
SEGMENT_SPLIT = re.compile(r"&&|\|\||;|\||\n")
REDIRECT = re.compile(r"(?<![0-9&])>{1,2}\s*([^\s;&|<>]+)")
ENV_ASSIGN = re.compile(r"^[A-Za-z_][A-Za-z0-9_]*=")


def block(message: str) -> None:
    sys.stderr.write(f"[harness] Bloqueado: {message}\n"
                     "Ver docs/enforcement.md. Todo cambio de código pasa por el "
                     "flujo SDD (spec_author → aprobación humana → implementer → reviewer).\n")
    sys.exit(2)


def tokens_of(segment: str) -> list[str]:
    try:
        return shlex.split(segment, posix=True)
    except ValueError:
        return segment.split()


def strip_prefix(tokens: list[str]) -> list[str]:
    i = 0
    while i < len(tokens) and (ENV_ASSIGN.match(tokens[i]) or tokens[i] in {"sudo", "env", "command"}):
        i += 1
    return tokens[i:]


def git_subcommand(tokens: list[str]) -> str | None:
    if not tokens or os.path.basename(tokens[0]) not in {"git", "git.exe"}:
        return None
    i = 1
    while i < len(tokens):
        tok = tokens[i]
        if tok in {"-C", "-c", "--git-dir", "--work-tree"}:
            i += 2
            continue
        if tok.startswith("-"):
            i += 1
            continue
        return tok
    return None


def bash_protected_targets(command: str, protected: list[str]) -> list[str]:
    hits = []
    for target in REDIRECT.findall(command):
        rel = relative_to_root(target, ROOT)
        if is_protected(rel, protected):
            hits.append(rel)
    for segment in SEGMENT_SPLIT.split(command):
        toks = strip_prefix(tokens_of(segment.strip()))
        if not toks:
            continue
        name = os.path.basename(toks[0])
        args = toks[1:]
        writes = (
            name in WRITE_COMMANDS
            or (name == "sed" and any(a == "-i" or a.startswith("-i") or a == "--in-place" for a in args))
            or (git_subcommand(toks) in GIT_WRITE_SUBCOMMANDS)
            or (name in INLINE_INTERPRETERS and any(a in {"-c", "-e"} for a in args))
        )
        if not writes:
            continue
        for arg in args:
            candidates = [arg] if name not in INLINE_INTERPRETERS else re.findall(r"[\w./\\-]+", arg)
            for cand in candidates:
                rel = relative_to_root(cand, ROOT)
                if rel and is_protected(rel, protected):
                    hits.append(rel)
    return hits


def log_bypass(data: dict) -> None:
    session = re.sub(r"[^A-Za-z0-9_-]", "_", str(data.get("session_id") or "sin-sesion"))
    folder = os.path.join(ROOT, "progress", "bypass")
    os.makedirs(folder, exist_ok=True)
    now = datetime.datetime.now(datetime.timezone.utc).isoformat(timespec="seconds")
    detail = json.dumps(data.get("tool_input", {}), ensure_ascii=False)[:500]
    with open(os.path.join(folder, f"{session}.md"), "a", encoding="utf-8") as fh:
        fh.write(f"- {now} · agente `{data.get('agent_type') or 'principal'}` · "
                 f"`{data.get('tool_name')}` · {detail}\n")


def main() -> None:
    try:
        data = json.load(sys.stdin)
    except ValueError:
        return
    tool = data.get("tool_name", "")
    tool_input = data.get("tool_input") or {}
    agent = data.get("agent_type") or ""

    if bypass_enabled():
        log_bypass(data)
        return

    protected = load_protected_paths(ROOT)

    if tool in FILE_TOOLS:
        rel = relative_to_root(tool_input.get(FILE_TOOLS[tool], ""), ROOT)
        if is_protected(rel, protected) and agent not in CODE_WRITERS:
            block(f"`{rel}` es una ruta protegida (harness.json) y solo la puede "
                  f"modificar el subagente implementer (agente actual: "
                  f"`{agent or 'principal'}`).")
        return

    if tool == "Bash":
        command = tool_input.get("command", "")
        for segment in SEGMENT_SPLIT.split(command):
            sub = git_subcommand(strip_prefix(tokens_of(segment.strip())))
            if sub == "commit" and agent not in COMMITTERS:
                block(f"solo el leader puede hacer commits (agente actual: `{agent}`).")
            if sub == "push" and agent not in COMMITTERS:
                block(f"solo el leader puede hacer push, y solo si el humano lo pide o "
                      f"lo confirma (agente actual: `{agent}`).")
        if agent not in CODE_WRITERS:
            hits = bash_protected_targets(command, protected)
            if hits:
                block(f"el comando modifica rutas protegidas ({', '.join(sorted(set(hits)))}) "
                      f"y solo el implementer puede hacerlo (agente actual: "
                      f"`{agent or 'principal'}`).")


if __name__ == "__main__":
    main()
