"""Append the arena rim to each land's base pack: python3 -B pipeline/art/arena_pack.py [laN ...]"""
import argparse
import importlib
import json
from pathlib import Path

from field_pack import LANDS, ROOT, atlas, digest, replace


def build(land):
    dest = ROOT / "public/assets" / land
    meta = dest / "pack.json"
    pack = json.loads(meta.read_text())
    px, sheets = pack["pxPerL"], pack["sheets"]
    part = f"arena-{land}"
    filename = f"{part}.webp"
    index = next((i for i, row in enumerate(sheets) if row["file"] == filename), len(sheets))
    painter = importlib.import_module(f"arena_{land}")
    script = Path(painter.__file__).relative_to(ROOT).as_posix()
    images = {}
    for i in range(11):
        key = f"{part}/rim_{i}"
        image = painter.paint(i)
        size = (48, 64) if i < 8 else (40, 22)
        if image.mode != "RGBA" or image.size != size or not image.getchannel("A").getbbox():
            raise ValueError(f"{key}: expected visible RGBA art at {size}")
        images[key] = image

    existing = {k for k, f in pack["frames"].items() if f["sheet"] == index}
    if existing and existing != images.keys():
        raise ValueError(f"{filename}: sheet shared with other frames")
    (width, height), points, data = atlas(images)
    sheets[index:index + 1] = [dict(file=filename, width=width, height=height,
                                    bytes=len(data), sha256=digest(data))]
    pack["parts"][part] = dict(sizeL=1, pxPerL=px, edge="baked")
    for key, image in images.items():
        x, y = points[key]
        w, h = image.size
        pack["frames"][key] = dict(sheet=index, x=x, y=y, w=w, h=h,
                                   wL=round(w / px, 6), hL=round(h / px, 6),
                                   ax=0.5, ay=1, **{"from": [script]})
    for table in ("sources", "originals"):
        pack[table][script] = digest((ROOT / script).read_bytes())
    pack["memoryBytes"] = sum(4 * s["width"] * s["height"] for s in sheets)
    replace(dest / filename, data)
    replace(meta, (json.dumps(pack, indent=1, ensure_ascii=False) + "\n").encode())
    print(f"{land}: {len(images)} rim pieces, {width}x{height}, {len(data)} bytes")


if __name__ == "__main__":
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("lands", nargs="*", metavar="laN")
    for name in parser.parse_args().lands or LANDS:
        if name not in LANDS:
            parser.error(f"unknown land: {name}")
        build(name)
