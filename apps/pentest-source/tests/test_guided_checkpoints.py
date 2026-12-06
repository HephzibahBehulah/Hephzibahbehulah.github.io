"""Run the browser curriculum's deterministic content and grading checks."""
from pathlib import Path
import subprocess
import unittest

class GuidedCheckpointTests(unittest.TestCase):
    def test_authored_checkpoint_contracts(self):
        subprocess.run(['node', '--test', str(Path(__file__).with_suffix('.mjs'))], check=True, capture_output=True, text=True)

    def test_browser_modules_parse_before_shipping(self):
        app = Path(__file__).resolve().parents[1] / "app"
        for name in ("app.js", "workbench.js", "guided-learning.js"):
            subprocess.run(["node", "--check", str(app / name)], check=True, capture_output=True, text=True)
