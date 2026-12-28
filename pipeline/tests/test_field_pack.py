"""python3 -m unittest pipeline.tests.test_field_pack"""
import json
import shutil
import tempfile
import unittest
from pathlib import Path

from PIL import Image

from pipeline.art.field_pack import ROOT, build, digest


class FieldPack(unittest.TestCase):
    def test_partial_delivery_on_top_of_land(self):
        with tempfile.TemporaryDirectory() as tmp:
            root = Path(tmp)
            for rel in ("src/data/catalogue.json", "public/assets/la2/pack.json"):
                (root / rel).parent.mkdir(parents=True)
                shutil.copyfile(ROOT / rel, root / rel)
            folder = root / "assets-src/field-la2"
            dest = root / "public/assets/la2"
            meta = dest / "pack.json"
            target = dest / "field-la2.webp"
            base = json.loads(meta.read_text())
            # Keep testing partial deliveries even after main has its own field sheet.
            base["sheets"] = [{"file": "floor.webp", "width": 64, "height": 64},
                              {"file": "giant.webp", "width": 32, "height": 32, "group": "giants"}]
            base["groups"] = {"giants": {"sheets": [1], "parts": ["body"], "memoryBytes": 4096}}
            base["frames"] = {"body/walk": {"sheet": 1}}
            base["parts"] = {"body": {"sizeL": 1.85}}
            base["looks"] = [dict(kind="enemy", look="enemy_la2_giant_dire_wolf",
                                  form="giant", part="body", ticksPerFrame=4, sets={"move": ["body/walk"]})]
            base["sources"], base["originals"] = {}, {}
            meta.write_text(json.dumps(base))

            def cutout(category, name, color):
                path = folder / category / f"enemy_la2_{name}.png"
                path.parent.mkdir(exist_ok=True, parents=True)
                img = Image.new("RGBA", (240, 480))
                img.paste(color, (5, 5, 235, 480))
                img.save(path)
                return path

            cutout("chiefs", "giant_dire_wolf", "green")
            first = cutout("regular", "briar_thrall", "red")
            self.assertEqual(build(root, "la2"), 1)
            first.unlink()
            cutout("chiefs", "alpha_dire_wolf", "blue")
            self.assertEqual(build(root, "la2"), 2)
            pack = json.loads(meta.read_text())
            self.assertEqual(pack["sheets"][:-1], base["sheets"])
            for field in ("groups", "looks"):
                self.assertEqual(pack[field], base[field])
            self.assertEqual(pack["frames"]["body/walk"], base["frames"]["body/walk"])
            self.assertEqual(len(pack["frames"]), 3)
            sheet = pack["sheets"][-1]
            self.assertNotIn("group", sheet)
            self.assertEqual(sheet["sha256"], digest(target.read_bytes()))
            self.assertEqual(pack["memoryBytes"], sum(4*s["width"]*s["height"] for s in pack["sheets"]))
            with Image.open(target) as image:
                for name, height, color in [("briar_thrall", 192, (255, 0, 0)), ("alpha_dire_wolf", 320, (0, 0, 255))]:
                    f = pack["frames"]["field-la2/enemy_la2_" + name]
                    self.assertEqual((f["sheet"], f["ax"], f["ay"], f["w"], f["h"]), (2, .5, 1, height//2, height))
                    self.assertAlmostEqual(f["hL"], height / pack["pxPerL"], places=6)
                    self.assertEqual(image.getpixel((f["x"]+height//4, f["y"]+height//2))[:3], color)
                    self.assertEqual(image.getpixel((f["x"]-1, f["y"]))[3], 0)
            before = meta.read_bytes(), target.read_bytes()
            build(root, "la2")
            self.assertEqual(before, (meta.read_bytes(), target.read_bytes()))
