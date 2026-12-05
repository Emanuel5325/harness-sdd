"""Tests de la configuración de Claude Code en `.claude/settings.json`."""
from __future__ import annotations

import json
import os
import unittest

REPO = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))


def load_settings():
    with open(os.path.join(REPO, ".claude", "settings.json"), encoding="utf-8") as fh:
        return json.load(fh)


class TestSettings(unittest.TestCase):
    def test_main_session_runs_as_leader(self):
        self.assertEqual(load_settings().get("agent"), "leader")

    def test_guard_hook_covers_file_tools_and_bash(self):
        groups = load_settings()["hooks"]["PreToolUse"]
        guard = [g for g in groups if any("guard.py" in h.get("command", "") for h in g["hooks"])]
        self.assertEqual(len(guard), 1)
        matched = set(guard[0]["matcher"].split("|"))
        self.assertTrue({"Edit", "Write", "MultiEdit", "NotebookEdit", "Bash"} <= matched)

    def test_git_push_requires_human_confirmation(self):
        ask = load_settings()["permissions"].get("ask", [])
        self.assertIn("Bash(git push:*)", ask)
        self.assertIn("Bash(git push)", ask)


if __name__ == "__main__":
    unittest.main()
