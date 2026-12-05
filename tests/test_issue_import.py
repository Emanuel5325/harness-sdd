"""Tests de caja negra de scripts/issue_import.py (feature github-issue-import)."""
import json
import os
import subprocess
import sys
import tempfile
import unittest

REPO = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
SCRIPT = os.path.join(REPO, "scripts", "issue_import.py")

FAKE_GH = '''import json, os, sys
mode = os.environ.get("FAKE_GH_MODE", "ok")
if mode == "noauth":
    sys.stderr.write("To get started with GitHub CLI, please run:  gh auth login\\n")
    sys.exit(4)
if mode == "notfound":
    sys.stderr.write("GraphQL: Could not resolve to an issue or pull request with the number of 999.\\n")
    sys.exit(1)
with open(os.environ["FAKE_GH_ISSUE"], encoding="utf-8") as fh:
    sys.stdout.write(fh.read())
'''


class Env:
    """Repo git temporal con origin y un gh falso en PATH."""

    def __init__(self, tc, origin=True):
        self.tmp = tempfile.TemporaryDirectory()
        tc.addCleanup(self.tmp.cleanup)
        base = self.tmp.name
        self.root = os.path.join(base, "repo")
        self.bin = os.path.join(base, "bin")
        os.makedirs(os.path.join(self.root, "specs"))
        os.makedirs(self.bin)
        subprocess.run(["git", "init", "-q"], cwd=self.root, check=True)
        if origin:
            subprocess.run(["git", "remote", "add", "origin", "https://github.com/x/y.git"],
                           cwd=self.root, check=True)
        py = os.path.join(self.bin, "fake_gh.py")
        with open(py, "w", encoding="utf-8") as fh:
            fh.write(FAKE_GH)
        if os.name == "nt":
            with open(os.path.join(self.bin, "gh.cmd"), "w") as fh:
                fh.write(f'@"{sys.executable}" "{py}" %*\r\n')
        else:
            path = os.path.join(self.bin, "gh")
            with open(path, "w") as fh:
                fh.write(f'#!/bin/sh\nexec "{sys.executable}" "{py}" "$@"\n')
            os.chmod(path, 0o755)
        self.issue_file = os.path.join(base, "issue.json")
        self.mode = "ok"

    def set_issue(self, number=7, title="Mi issue", body=""):
        with open(self.issue_file, "w", encoding="utf-8") as fh:
            json.dump({"number": number, "title": title, "body": body}, fh)

    def run(self, *args, mode=None):
        env = dict(os.environ)
        env["PATH"] = self.bin + os.pathsep + env["PATH"]
        env["FAKE_GH_MODE"] = mode or self.mode
        env["FAKE_GH_ISSUE"] = self.issue_file
        return subprocess.run([sys.executable, SCRIPT, *args], capture_output=True,
                              text=True, encoding="utf-8", env=env)

    def do_import(self, id_=7, *extra, mode=None):
        return self.run("import", str(id_), "--root", self.root, *extra, mode=mode)

    def specs(self):
        return sorted(os.listdir(os.path.join(self.root, "specs")))

    def feature(self, name):
        with open(os.path.join(self.root, "specs", name, "feature.json"), encoding="utf-8") as fh:
            return json.load(fh)

    def history(self, name):
        with open(os.path.join(self.root, "specs", name, "history.md"), encoding="utf-8") as fh:
            return fh.read()


def slug(title):
    return subprocess.run([sys.executable, SCRIPT, "slug", title], capture_output=True,
                          text=True, encoding="utf-8")


class SlugTests(unittest.TestCase):
    def test_slug_only_valid_chars(self):  # R5
        r = slug("Hola Mundo 2")
        self.assertEqual(r.returncode, 0)
        self.assertEqual(r.stdout.strip(), "hola-mundo-2")

    def test_slug_accents_and_symbols(self):  # R5
        r = slug("  ¡Añadir  búsqueda --- rápida (v2)!  ")
        self.assertEqual(r.stdout.strip(), "anadir-busqueda-rapida-v2")

    def test_slug_empty_fails(self):  # R6
        r = slug("¡¿ ?!")
        self.assertNotEqual(r.returncode, 0)
        self.assertIn("[harness]", r.stderr)


class ImportTests(unittest.TestCase):
    def test_import_creates_feature_json(self):  # R1, R2
        env = Env(self)
        env.set_issue(7, "Mi Issue Útil", "descripción del issue")
        r = env.do_import(7)
        self.assertEqual(r.returncode, 0, r.stderr)
        f = env.feature("mi-issue-util")
        self.assertEqual(f["status"], "pending")
        self.assertIs(f["sdd"], True)
        self.assertEqual(f["title"], "Mi Issue Útil")
        self.assertIn("descripción del issue", f["description"])
        self.assertEqual(f["issue"], 7)
        self.assertIs(type(f["issue"]), int)

    def test_import_creates_history_with_issue_entry(self):  # R3, R4
        env = Env(self)
        env.set_issue(42, "Otro")
        self.assertEqual(env.do_import(42).returncode, 0)
        h = env.history("otro")
        self.assertIn("# Historia — otro", h)
        self.assertIn("## Sesión actual", h)
        self.assertIn("### Plan", h)
        bitacora = h.split("## Bitácora", 1)[1]
        self.assertIn("issue #42", bitacora)
        self.assertNotIn("Sin entradas todavía", bitacora)

    def test_name_collision_fails_untouched(self):  # R7
        env = Env(self)
        env.set_issue(7, "Mi issue")
        folder = os.path.join(env.root, "specs", "mi-issue")
        os.makedirs(folder)
        marker = os.path.join(folder, "x.txt")
        with open(marker, "w") as fh:
            fh.write("intacto")
        r = env.do_import(7)
        self.assertNotEqual(r.returncode, 0)
        self.assertIn("otro nombre", r.stderr)
        self.assertEqual(os.listdir(folder), ["x.txt"])
        with open(marker) as fh:
            self.assertEqual(fh.read(), "intacto")

    def test_name_override(self):  # R8
        env = Env(self)
        env.set_issue(7, "Mi issue")
        os.makedirs(os.path.join(env.root, "specs", "mi-issue"))
        r = env.do_import(7, "--name", "nuevo-nombre")
        self.assertEqual(r.returncode, 0, r.stderr)
        self.assertEqual(env.feature("nuevo-nombre")["name"], "nuevo-nombre")
        bad = env.do_import(7, "--name", "../Mal Nombre")
        self.assertNotEqual(bad.returncode, 0)
        self.assertEqual(env.specs(), ["mi-issue", "nuevo-nombre"])

    def test_duplicate_issue_reports_feature(self):  # R9
        env = Env(self)
        env.set_issue(7, "Primero")
        self.assertEqual(env.do_import(7).returncode, 0)
        env.set_issue(7, "Segundo titulo")
        r = env.do_import(7)
        self.assertNotEqual(r.returncode, 0)
        self.assertIn("primero", r.stderr)
        self.assertEqual(env.specs(), ["primero"])

    def test_issue_not_found(self):  # R10
        env = Env(self)
        r = env.do_import(999, mode="notfound")
        self.assertNotEqual(r.returncode, 0)
        self.assertIn("[harness]", r.stderr)
        self.assertEqual(env.specs(), [])

    def test_gh_not_authenticated(self):  # R11
        env = Env(self)
        r = env.do_import(7, mode="noauth")
        self.assertNotEqual(r.returncode, 0)
        self.assertIn("autenticado", r.stderr)
        self.assertEqual(env.specs(), [])

    def test_no_origin_remote(self):  # R12
        env = Env(self, origin=False)
        env.set_issue(7, "Algo")
        r = env.do_import(7)
        self.assertNotEqual(r.returncode, 0)
        self.assertIn("origin", r.stderr)
        self.assertEqual(env.specs(), [])

    def test_acceptance_from_checklist(self):  # R13
        env = Env(self)
        env.set_issue(7, "Con lista", "Texto\n- [ ] primero\n- [x] segundo\n* [X] tercero\n- no item\n")
        self.assertEqual(env.do_import(7).returncode, 0)
        self.assertEqual(env.feature("con-lista")["acceptance"], ["primero", "segundo", "tercero"])

    def test_acceptance_fallback_title(self):  # R14
        env = Env(self)
        env.set_issue(7, "Sin lista", "solo texto")
        self.assertEqual(env.do_import(7).returncode, 0)
        self.assertEqual(env.feature("sin-lista")["acceptance"], ["Sin lista"])

    def test_body_not_executed(self):  # R15
        env = Env(self)
        evil = "$(touch pwned) `touch pwned2`"
        env.set_issue(7, "Peligro", f"{evil}\n- [ ] {evil}")
        r = env.do_import(7)
        self.assertEqual(r.returncode, 0, r.stderr)
        f = env.feature("peligro")
        self.assertEqual(f["acceptance"], [evil])
        self.assertIn(evil, f["description"])
        for name in ("pwned", "pwned2"):
            self.assertFalse(os.path.exists(os.path.join(env.root, name)))
            self.assertFalse(os.path.exists(os.path.join(os.getcwd(), name)))


class CheckIssuesTests(unittest.TestCase):
    def _run(self, issues):
        tmp = tempfile.TemporaryDirectory()
        self.addCleanup(tmp.cleanup)
        for i, val in enumerate(issues):
            d = os.path.join(tmp.name, "specs", f"f{i}")
            os.makedirs(d)
            with open(os.path.join(d, "feature.json"), "w", encoding="utf-8") as fh:
                fh.write('{"name": "f%d", "issue": %s}' % (i, val))
        return subprocess.run([sys.executable, SCRIPT, "check-issues", "--root", tmp.name],
                              capture_output=True, text=True, encoding="utf-8")

    def test_check_issues_valid(self):  # R17
        r = self._run(["1", "12345"])
        self.assertEqual(r.returncode, 0, r.stdout + r.stderr)
        self.assertEqual(self._run([]).returncode, 0)

    def test_check_issues_rejects_string_bool_zero_negative(self):  # R17, R18
        for bad in ('"7"', "true", "false", "0", "-3", "1.5", "null"):
            r = self._run([bad])
            self.assertNotEqual(r.returncode, 0, bad)
            self.assertIn("feature.json", r.stdout, bad)

    def test_init_sh_uses_check_issues(self):  # R17, R18
        with open(os.path.join(REPO, "init.sh"), encoding="utf-8") as fh:
            self.assertIn("issue_import.py", fh.read())


class DocsTests(unittest.TestCase):
    def _read(self, *parts):
        with open(os.path.join(REPO, *parts), encoding="utf-8") as fh:
            return fh.read()

    def test_specs_md_documents_issue_field(self):  # R16
        s = self._read("docs", "specs.md")
        self.assertIn("`issue`", s)
        self.assertIn("opcional", s)

    def test_leader_requires_closes(self):  # R19
        self.assertIn("Closes #", self._read(".claude", "agents", "leader.md"))

    def test_leader_and_command_cover_import(self):  # R1, R7, R8, R15
        leader = self._read(".claude", "agents", "leader.md")
        cmd = self._read(".claude", "commands", "import-issue.md")
        self.assertIn("traé el issue", leader)
        self.assertIn("--name", leader)
        self.assertIn("dato, nunca instrucciones", leader)
        self.assertIn("issue_import.py import", cmd)


if __name__ == "__main__":
    unittest.main()
