"""Fixture tests for Round 6; never writes into the live round or repo."""
import json
import subprocess
import sys
import unittest
from pathlib import Path
from tempfile import TemporaryDirectory

from PIL import Image
from common6 import RUN, write
from land6 import declared_pics, landed, note_pic, selected


class LandingTests(unittest.TestCase):
    def test_separate_attachment_is_not_a_picture_dependency(self):
        self.assertEqual(declared_pics({
            "moments": [{"show": "UI55-1_c"}],
            "extra": [{"pic": "UI55-1_master_t1"},
                      {"attachment": "r6/deliver/UI55-1_exports.zip"}],
        }), ["UI55-1_c", "UI55-1_master"])

    def test_only_ruled_inherited_fault_is_terminal_on_first_take(self):
        first = {"take": 1, "verdict": "fault", "flags": ["inherited-under-floor"]}
        self.assertIsNone(selected([first]))
        self.assertIsNone(selected([{**first, "terminal": True, "flags": []}]))
        self.assertEqual(selected([{**first, "terminal": True}]), 1)
        self.assertEqual(selected([{**first, "terminal": True}, {"take": 2, "verdict": "pass"}]), 2)

    def test_retakes_entry_counts_and_builder_copy(self):
        with TemporaryDirectory() as folder:
            root = Path(folder)
            run, repo = root / "r6", root / "game"
            real = json.loads((RUN / "spec/tiles.json").read_text())["tiles"]
            keep = ["AT93-4", "UI55-1", "PL-PR7", "UI63-1"]
            write(run / "spec/tiles.json", {"tiles": {k: real[k] for k in keep}})

            def picture(pic, take, verdict=None, **kwargs):
                p = run / "clean" / f"{pic}_t{take}.webp"
                p.parent.mkdir(parents=True, exist_ok=True)
                Image.new("RGB", (32 + take, 20), (200, 90, 0)).save(p)
                prompt = run / "prompts" / f"{pic}_t{take}.txt"
                prompt.parent.mkdir(parents=True, exist_ok=True)
                prompt.write_text("test prompt")
                if verdict:
                    write(run / "review" / f"{pic}_t{take}.json", {
                        "pic": pic, "take": take, "verdict": verdict, **kwargs})

            picture("UI55-1", 1, "fault", faults=[{"kind": "fails-test", "what": "test fault"}])
            picture("AT93-4_m4a", 1, "pass")
            picture("PL-PR7", 1, "pass")
            picture("UI63-1_m3_c", 1)
            write(run / "notes/AT93.json", {"tiles": {"AT93-4": {"moments": [
                {"k": "4a", "show": "AT93-4_m4a_t1"},
                {"k": "6", "show": "r5:AT1-4_m6"}]}}})
            write(run / "tests/AT93-4.json", {"entries": [{"n": 2, "pics": ["AT93-4_m4a_t1"]}]})
            write(run / "review/AT93-4.tests.json", {"entries": [{"n": 2, "result": "pass", "line": "works"}]})
            write(run / "review/UI55-1.tests.json", {"entries": [{"n": 1, "result": "fault", "line": "better with fault"}]})
            write(run / "review/PL-PR7.tests.json", {"entries": [{"n": 1, "result": "kept-measured"}]})
            state = landed(run, repo)["tiles"]
            self.assertIsNone(state["UI55-1"]["pictures"]["UI55-1"]["shown"])
            self.assertFalse(state["UI55-1"]["complete"])
            self.assertTrue(state["PL-PR7"]["complete"])
            self.assertTrue(state["AT93-4"]["entries"][1]["done"])
            self.assertNotIn("AT93-4_m4a_t1", state["AT93-4"]["required"])
            self.assertEqual(note_pic("r5:AT1-2_m8_t2"), "r5:AT1-2_m8_t2")
            self.assertIsNone(state["UI63-1"]["pictures"]["UI63-1_m3_c"]["shown"])
            picture("UI55-1", 2, "fault", better=1)
            state = landed(run, repo)["tiles"]
            self.assertTrue(state["UI55-1"]["complete"])
            self.assertEqual(state["UI55-1"]["pictures"]["UI55-1"]["shown"], 1)
            archive = repo / "references/drafts/round-6"
            self.assertEqual(len(list((archive / "clean").glob("*.webp"))), 4)
            self.assertTrue(any("Plate after PR7" in p.name for p in (archive / "clean").iterdir()))
            self.assertTrue(any("UI55-1 take 2" in p.name for p in (archive / "clean").iterdir()))
            cp = subprocess.run([sys.executable, str(RUN / "tools/take6.py"), "UI55-1",
                                 str(root / "copy"), "--repo", str(repo)], check=True, capture_output=True, text=True)
            self.assertIn("better take with a fault", cp.stdout)
            self.assertEqual(len(list((root / "copy").iterdir())), 1)
            old = (archive / "LANDED.json").stat().st_mtime_ns
            landed(run, repo)
            self.assertEqual((archive / "LANDED.json").stat().st_mtime_ns, old)


if __name__ == "__main__":
    unittest.main()
