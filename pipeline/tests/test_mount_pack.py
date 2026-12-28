"""python3 -m unittest pipeline.tests.test_mount_pack"""
import json
import shutil
import tempfile
import unittest
from pathlib import Path

from PIL import Image

from pipeline.art.mount_pack import ROOT, SHEET, build, digest


class MountPack(unittest.TestCase):
    def test_trimmed_saddle_and_ground_are_stable(self):
        with tempfile.TemporaryDirectory() as tmp:
            root = Path(tmp)
            for rel in ("src/world/rider/rig.json", "src/data/catalogue.json", "public/assets/common/pack.json"):
                (root / rel).parent.mkdir(parents=True)
                shutil.copyfile(ROOT / rel, root / rel)
            meta = root / "public/assets/common/pack.json"
            base = json.loads(meta.read_text())
            # A complete scratch base even when the checkout includes real mount packs.
            base["sheets"] = [s for s in base["sheets"] if s["file"] != SHEET]
            base["frames"] = {k: f for k, f in base["frames"].items() if not k.startswith("ride-mount_")}
            meta.write_text(json.dumps(base))
            states = json.loads((root / "src/world/rider/rig.json").read_text())["states"]
            names = sorted(set(json.loads((root / "src/data/catalogue.json").read_text())
                               ["groups"]["Stable"]["items"]) - {"mount_destrier"})
            self.assertEqual((len(names), len(states)), (8, 10))
            for mount in names:
                folder = root / "assets-src" / ("ride-" + mount) / "keys"
                folder.mkdir(parents=True)
                for i, state in enumerate(states):
                    im = Image.new("RGBA", (384, 384))
                    im.paste("red", (31+i, 110-i, 280, 305))
                    im.save(folder / (state + ".png"))
            self.assertEqual(build(root), 80)
            pack = json.loads(meta.read_text())
            self.assertEqual(pack["sheets"][:-1], base["sheets"])
            self.assertNotIn("group", pack["sheets"][-1])
            self.assertEqual(pack["sheets"][-1]["sha256"], digest(meta.with_name(SHEET).read_bytes()))
            for table in ("groups", "looks"):
                self.assertEqual(pack[table], base[table])
            for key, frame in base["frames"].items():
                self.assertEqual(pack["frames"][key], frame)
            for i, (state, rig) in enumerate(states.items()):
                f = pack["frames"]["ride-mount_giant_boar/" + state]
                self.assertGreater(f["ay"], 1)
                for axis, start, origin, seat in zip(("x", "y"), (31+i, 110-i), (192, 320), rig["seat"]):
                    size = "w" if axis == "x" else "h"
                    extent = f[size + "L"]
                    self.assertEqual(f[size], round(extent * pack["pxPerL"]))
                    self.assertAlmostEqual(start + (f["a" + axis] * extent + seat) * 192, origin + seat * 192)
            before = meta.read_bytes()
            shutil.rmtree(root / "assets-src" / ("ride-" + names[0]))
            self.assertEqual(build(root), 80)
            self.assertEqual(meta.read_bytes(), before)
