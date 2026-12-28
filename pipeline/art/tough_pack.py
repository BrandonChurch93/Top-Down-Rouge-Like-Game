"""Run after field_pack.py: python3 -B pipeline/art/tough_pack.py la2 la3

Derive tougher regulars from packed pixels, never a second set of source PNGs.
"""
import argparse
import importlib
import json
from pathlib import Path

from PIL import Image

from field_pack import LANDS, ROOT, atlas, digest, replace


POSES = ("base", "stride", "tell", "strike", "fall")
GROUP = "field-tough"


def build(land):
    part = f"field-{land}"
    dest = ROOT / "public/assets" / land
    meta = dest / "pack.json"
    pack = json.loads(meta.read_text())
    frames, sheets = pack["frames"], pack["sheets"]
    tough = f"{part}-tough"
    filename = f"{tough}.webp"
    index = next((i for i, s in enumerate(sheets) if s["file"] == filename), len(sheets))
    regular = {k for k, f in frames.items() if k.startswith(part + "/")
               and Path(f["from"][0]).parent.name == "regular"}
    bases = sorted(k for k in regular if k + "_stride" in regular)
    if len(bases) != 10 or len(regular) != len(bases) * len(POSES):
        raise ValueError(f"{land}: expected ten regulars with five poses each")
    existing = {k for k, f in frames.items() if f["sheet"] == index}
    keys = {k: k.replace(part + "/", tough + "/", 1) for k in regular}
    if existing and existing != set(keys.values()):
        raise ValueError(f"{land}: unexpected frames on {filename}")

    painter = importlib.import_module(f"tough_{land}")
    script = Path(painter.__file__).relative_to(ROOT).as_posix()
    sources, images = {}, {}
    for base in bases:
        enemy = base.split("/")[1]
        for pose in POSES:
            key = base if pose == "base" else f"{base}_{pose}"
            if key not in regular:
                raise ValueError(f"missing regular pose: {key}")
            frame = frames[key]
            sheet = frame["sheet"]
            if sheet not in sources:
                with Image.open(dest / sheets[sheet]["file"]) as src:
                    sources[sheet] = src.convert("RGBA")
            x, y = frame["x"], frame["y"]
            image = sources[sheet].crop((x, y, x + frame["w"], y + frame["h"]))
            alpha = image.getchannel("A")
            painted = painter.paint(enemy, pose, image)
            if (painted.mode != "RGBA" or painted.size != alpha.size
                    or painted.getchannel("A") != alpha):
                raise ValueError(f"{key}: toughness must preserve size and alpha")
            images[key] = painted

    (width, height), points, data = atlas(images)
    for key, (x, y) in points.items():
        original = frames[key]
        # The recipe comes first so field_pack.py never treats this as a regular PNG.
        frames[keys[key]] = {**original, "sheet": index, "x": x, "y": y,
                             "from": [script, *original["from"]]}
    for table in ("sources", "originals"):
        pack[table][script] = digest((ROOT / script).read_bytes())
    pack["parts"][tough] = pack["parts"][part].copy()
    pack.setdefault("groups", {})[GROUP] = dict(parts=[tough], sheets=[index],
                                               memoryBytes=4 * width * height)
    sheets[index:index + 1] = [dict(file=filename, group=GROUP, width=width, height=height,
                                    bytes=len(data), sha256=digest(data))]
    pack["memoryBytes"] = sum(4 * s["width"] * s["height"] for s in sheets)
    replace(dest / filename, data)
    replace(meta, (json.dumps(pack, indent=1, ensure_ascii=False) + "\n").encode())
    print(f"{land}: {len(images)} tougher poses, {width}x{height}, {len(data)} bytes")


if __name__ == "__main__":
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("lands", nargs="*", metavar="laN")
    for name in parser.parse_args().lands or LANDS:
        if name not in LANDS:
            parser.error(f"unknown land: {name}")
        build(name)
