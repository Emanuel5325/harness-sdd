"""Tests del hook PreToolUse `.claude/hooks/guard.py`."""
from __future__ import annotations

import json
import os
import subprocess
import sys
import tempfile
import unittest

REPO = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
GUARD = os.path.join(REPO, ".claude", "hooks", "guard.py")


class GuardTestCase(unittest.TestCase):
    def setUp(self):
        self._tmp = tempfile.TemporaryDirectory()
        self.root = self._tmp.name
        os.makedirs(os.path.join(self.root, "scripts"))
        with open(os.path.join(REPO, "scripts", "harness_common.py"), encoding="utf-8") as src:
            content = src.read()
        with open(os.path.join(self.root, "scripts", "harness_common.py"), "w", encoding="utf-8") as dst:
            dst.write(content)
        with open(os.path.join(self.root, "harness.json"), "w", encoding="utf-8") as fh:
            json.dump({"protected_paths": ["src/", "tests/", "init.sh", "harness.json"]}, fh)

    def tearDown(self):
        self._tmp.cleanup()

    def run_guard(self, tool, tool_input, agent=None, bypass=False):
        payload = {"session_id": "s1", "tool_name": tool, "tool_input": tool_input}
        if agent is not None:
            payload["agent_type"] = agent
        env = {**os.environ, "CLAUDE_PROJECT_DIR": self.root}
        env.pop("HARNESS_BYPASS", None)
        if bypass:
            env["HARNESS_BYPASS"] = "1"
        return subprocess.run([sys.executable, GUARD], input=json.dumps(payload), text=True,
                              capture_output=True, env=env, cwd=self.root)


class TestFileTools(GuardTestCase):
    def test_leader_cannot_edit_protected_file(self):
        result = self.run_guard("Edit", {"file_path": "src/app.py"}, agent="leader")
        self.assertEqual(result.returncode, 2)
        self.assertIn("src/app.py", result.stderr)

    def test_main_session_without_agent_cannot_write_protected_file(self):
        result = self.run_guard("Write", {"file_path": os.path.join(self.root, "init.sh")})
        self.assertEqual(result.returncode, 2)

    def test_reviewer_cannot_edit_protected_file(self):
        result = self.run_guard("Edit", {"file_path": "tests/test_x.py"}, agent="reviewer")
        self.assertEqual(result.returncode, 2)

    def test_implementer_can_edit_protected_file(self):
        result = self.run_guard("Edit", {"file_path": "src/app.py"}, agent="implementer")
        self.assertEqual(result.returncode, 0)

    def test_leader_can_edit_feature_files(self):
        result = self.run_guard("Edit", {"file_path": "specs/x/feature.json"}, agent="leader")
        self.assertEqual(result.returncode, 0)

    def test_path_outside_repo_is_not_protected(self):
        result = self.run_guard("Write", {"file_path": "/tmp/otro/src/a.py"}, agent="leader")
        self.assertEqual(result.returncode, 0)

    def test_prefix_does_not_match_similar_names(self):
        result = self.run_guard("Write", {"file_path": "srcs/a.py"}, agent="leader")
        self.assertEqual(result.returncode, 0)


class TestBash(GuardTestCase):
    def test_redirect_to_protected_path_is_blocked(self):
        result = self.run_guard("Bash", {"command": "echo hola > src/a.py"}, agent="leader")
        self.assertEqual(result.returncode, 2)

    def test_sed_in_place_on_protected_path_is_blocked(self):
        result = self.run_guard("Bash", {"command": "sed -i 's/a/b/' init.sh"}, agent="leader")
        self.assertEqual(result.returncode, 2)

    def test_rm_after_and_is_blocked(self):
        result = self.run_guard("Bash", {"command": "ls && rm -rf tests/"}, agent="spec_author")
        self.assertEqual(result.returncode, 2)

    def test_inline_python_touching_protected_path_is_blocked(self):
        cmd = "python3 -c \"open('src/a.py','w').write('x')\""
        result = self.run_guard("Bash", {"command": cmd}, agent="leader")
        self.assertEqual(result.returncode, 2)

    def test_git_restore_protected_path_is_blocked(self):
        result = self.run_guard("Bash", {"command": "git restore src/a.py"}, agent="leader")
        self.assertEqual(result.returncode, 2)

    def test_read_only_commands_are_allowed(self):
        cmd = "cat src/a.py 2>&1 | grep foo > /tmp/out.txt"
        result = self.run_guard("Bash", {"command": cmd}, agent="leader")
        self.assertEqual(result.returncode, 0)

    def test_implementer_can_write_protected_path_with_bash(self):
        result = self.run_guard("Bash", {"command": "echo x > src/a.py"}, agent="implementer")
        self.assertEqual(result.returncode, 0)


class TestGit(GuardTestCase):
    def test_leader_can_commit(self):
        result = self.run_guard("Bash", {"command": "git commit -m 'x'"}, agent="leader")
        self.assertEqual(result.returncode, 0)

    def test_subagent_cannot_commit(self):
        result = self.run_guard("Bash", {"command": "git add -A && git commit -m x"},
                                agent="implementer")
        self.assertEqual(result.returncode, 2)

    def test_subagent_cannot_push(self):
        result = self.run_guard("Bash", {"command": "git -C . push origin main"}, agent="reviewer")
        self.assertEqual(result.returncode, 2)

    def test_leader_push_is_left_to_permission_prompt(self):
        result = self.run_guard("Bash", {"command": "git push"}, agent="leader")
        self.assertEqual(result.returncode, 0)


class TestBypass(GuardTestCase):
    def test_bypass_allows_and_logs(self):
        result = self.run_guard("Edit", {"file_path": "src/a.py"}, agent="leader", bypass=True)
        self.assertEqual(result.returncode, 0)
        log = os.path.join(self.root, "progress", "bypass", "s1.md")
        self.assertTrue(os.path.isfile(log))
        with open(log, encoding="utf-8") as fh:
            self.assertIn("Edit", fh.read())


if __name__ == "__main__":
    unittest.main()
