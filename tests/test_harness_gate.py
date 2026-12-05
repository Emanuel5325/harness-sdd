"""Tests del chequeo de git `scripts/harness_gate.py`."""
from __future__ import annotations

import json
import os
import shutil
import subprocess
import sys
import tempfile
import unittest

REPO = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
GATE_FILES = ("harness_gate.py", "harness_common.py")


class GateTestCase(unittest.TestCase):
    def setUp(self):
        self._tmp = tempfile.TemporaryDirectory()
        self.root = self._tmp.name
        os.makedirs(os.path.join(self.root, "scripts"))
        for name in GATE_FILES:
            shutil.copy(os.path.join(REPO, "scripts", name), os.path.join(self.root, "scripts", name))
        self.write("harness.json", json.dumps({"protected_paths": ["src/"]}))
        self.git("init", "-q")
        self.git("config", "user.email", "test@example.com")
        self.git("config", "user.name", "test")
        self.git("config", "commit.gpgsign", "false")
        self.git("add", "-A")
        self.git("commit", "-q", "-m", "base")
        self.base = self.git("rev-parse", "HEAD").strip()

    def tearDown(self):
        self._tmp.cleanup()

    def write(self, rel, content):
        path = os.path.join(self.root, rel)
        os.makedirs(os.path.dirname(path), exist_ok=True)
        with open(path, "w", encoding="utf-8") as fh:
            fh.write(content)

    def git(self, *args):
        return subprocess.run(["git", *args], cwd=self.root, check=True, capture_output=True,
                              text=True).stdout

    def feature(self, name, status):
        self.write(f"specs/{name}/feature.json", json.dumps({"name": name, "status": status}))

    def gate(self, *args, bypass=False):
        env = {**os.environ}
        env.pop("HARNESS_BYPASS", None)
        if bypass:
            env["HARNESS_BYPASS"] = "1"
        return subprocess.run([sys.executable, "scripts/harness_gate.py", *args], cwd=self.root,
                              capture_output=True, text=True, env=env)


class TestStaged(GateTestCase):
    def test_unprotected_changes_pass(self):
        self.write("notas.md", "x")
        self.git("add", "-A")
        self.assertEqual(self.gate("--staged").returncode, 0)

    def test_protected_change_without_feature_fails(self):
        self.write("src/a.py", "x")
        self.git("add", "-A")
        result = self.gate("--staged")
        self.assertEqual(result.returncode, 1)
        self.assertIn("src/a.py", result.stderr)

    def test_protected_change_with_in_progress_feature_passes(self):
        self.write("src/a.py", "x")
        self.feature("f1", "in_progress")
        self.git("add", "-A")
        self.assertEqual(self.gate("--staged").returncode, 0)

    def test_protected_change_with_pending_feature_fails(self):
        self.write("src/a.py", "x")
        self.feature("f1", "pending")
        self.git("add", "-A")
        self.assertEqual(self.gate("--staged").returncode, 1)

    def test_two_features_in_one_commit_fail(self):
        self.write("src/a.py", "x")
        self.feature("f1", "done")
        self.feature("f2", "in_progress")
        self.git("add", "-A")
        self.assertEqual(self.gate("--staged").returncode, 1)

    def test_bypass_passes(self):
        self.write("src/a.py", "x")
        self.git("add", "-A")
        self.assertEqual(self.gate("--staged", bypass=True).returncode, 0)


class TestRange(GateTestCase):
    def commit(self, message="cambio"):
        self.git("add", "-A")
        self.git("commit", "-q", "-m", message)
        return self.git("rev-parse", "HEAD").strip()

    def test_done_feature_with_approved_review_passes(self):
        self.write("src/a.py", "x")
        self.feature("f1", "done")
        self.write("specs/f1/process_reviewer.md", "# Review\n\n**Veredicto:** APPROVED\n")
        head = self.commit()
        self.assertEqual(self.gate("--range", self.base, head).returncode, 0)

    def test_done_feature_without_review_fails(self):
        self.write("src/a.py", "x")
        self.feature("f1", "done")
        head = self.commit()
        self.assertEqual(self.gate("--range", self.base, head).returncode, 1)

    def test_changes_requested_fails(self):
        self.write("src/a.py", "x")
        self.feature("f1", "done")
        self.write("specs/f1/process_reviewer.md", "**Veredicto:** CHANGES_REQUESTED\n")
        head = self.commit()
        self.assertEqual(self.gate("--range", self.base, head).returncode, 1)

    def test_bypass_trailer_passes(self):
        self.write("src/a.py", "x")
        head = self.commit("hotfix\n\nHarness-Bypass: producción caída")
        self.assertEqual(self.gate("--range", self.base, head).returncode, 0)


if __name__ == "__main__":
    unittest.main()
