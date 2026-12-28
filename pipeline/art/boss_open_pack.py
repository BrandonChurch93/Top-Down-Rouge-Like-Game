"""After field_pack.py and dread_pack.py: python3 -B pipeline/art/boss_open_pack.py [laN ...]"""
import argparse
import importlib
import json
from pathlib import Path

from PIL import Image

from dread_pack import GROUP, index_dread, named_bosses
from field_pack import LANDS, ROOT, atlas, digest, replace


def build(land):
    dest = ROOT / "public/assets" / land
    meta = dest / "pack.json"
    pack = json.loads(meta.read_text())
    frames, sheets = pack["frames"], pack["sheets"]
    painter = importlib.import_module(f"boss_open_{land}")
    script = Path(painter.__file__).relative_to(ROOT).as_posix()
    bosses = named_bosses(land)
    sources, writes = {}, {}
    for dread in (False, True):
        part = f"field-{land}" + ("-dread" if dread else "")
        filename = f"{part}-boss-open.webp"
        index = next((i for i, s in enumerate(sheets) if s["file"] == filename), len(sheets))
        keys = {f"{part}/{enemy}_open" for enemy in bosses}
        existing = {k for k, f in frames.items() if f["sheet"] == index}
        if existing != keys.intersection(frames) or (existing and existing != keys):
            raise ValueError(f"{filename}: shared or mismatched frames")

        images = {}
        for enemy in bosses:
            # Dread is already painted. Start with its own standing cut, not
            # the standard boss or a second application of the Dread recipe.
            key = f"{part}/{enemy}"
            frame = frames[key]
            sheet = frame["sheet"]
            if sheet not in sources:
                with Image.open(dest / sheets[sheet]["file"]) as src:
                    sources[sheet] = src.convert("RGBA")
            x, y, w, h = (frame[k] for k in ("x", "y", "w", "h"))
            image = sources[sheet].crop((x, y, x + w, y + h))
            pose = painter.paint(enemy, image)
            if pose.mode != "RGBA" or pose.size != (w, h) or not pose.getchannel("A").getbbox():
                raise ValueError(f"{key}: expected visible RGBA art at {(w, h)}")
            images[key] = pose

        (width, height), points, data = atlas(images)
        row = dict(file=filename, width=width, height=height, bytes=len(data), sha256=digest(data))
        if dread:
            row["group"] = GROUP
        sheets[index:index + 1] = [row]
        for key, (x, y) in points.items():
            standing = frames[key]
            # Recipe first distinguishes derived cuts from lord _open PNGs.
            frames[key + "_open"] = {**standing, "sheet": index, "x": x, "y": y,
                                     "from": [script, *standing["from"]]}
        writes[dest / filename] = data

    index_dread(pack)
    for table in ("sources", "originals"):
        pack[table][script] = digest((ROOT / script).read_bytes())
    pack["memoryBytes"] = sum(4 * s["width"] * s["height"] for s in sheets)
    for target, data in writes.items():
        replace(target, data)
    replace(meta, (json.dumps(pack, indent=1, ensure_ascii=False) + "\n").encode())
    print(f"{land}: {len(bosses)} standard and {len(bosses)} Dread vulnerability poses")


if __name__ == "__main__":
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("lands", nargs="*", metavar="laN")
    for name in parser.parse_args().lands or LANDS:
        if name not in LANDS:
            parser.error(f"unknown land: {name}")
        build(name)
