"""Pack lord death sequences after field_pack: python3 -B pipeline/art/finale_pack.py [laN ...]"""
import argparse
import importlib
import json
from pathlib import Path

from PIL import Image

from field_pack import LANDS, ROOT, atlas, digest, replace


GROUP = "lord-finale"


def build(land):
    dest = ROOT / "public/assets" / land
    meta = dest / "pack.json"
    pack = json.loads(meta.read_text())
    frames, sheets = pack["frames"], pack["sheets"]
    field, part = f"field-{land}", f"finale-{land}"
    phase, = (key for key in frames if key.startswith(field + "/") and key.endswith("_phase3"))
    standing = frames[phase]
    look = phase.split("/")[1].removesuffix("_phase3")
    size = standing["w"], standing["h"]
    source, = standing["from"]
    with Image.open(ROOT / source) as original:
        canvas = original.size

    painter = importlib.import_module(f"finale_{land}")
    script = Path(painter.__file__).relative_to(ROOT).as_posix()
    sources = [script, source]
    if land == "la8":
        for suffix in ("_tell", "_strike"):
            sources.extend(frames[phase + suffix]["from"])
    images = {}
    for i in range(6):
        key = f"{part}/{look}_k{i + 1}"
        image = painter.paint(i)
        if image.mode != "RGBA" or image.size not in (size, canvas) or not image.getchannel("A").getbbox():
            raise ValueError(f"{key}: expected visible RGBA art at {canvas} or {size}")
        # Use phase three's packed scale rather than the normal chief cap (notably LA8).
        images[key] = image.resize(size, Image.Resampling.LANCZOS)

    filename = f"{part}.webp"
    index = next((i for i, row in enumerate(sheets) if row["file"] == filename), len(sheets))
    existing = {k for k, f in frames.items() if f["sheet"] == index}
    if existing and existing != images.keys():
        raise ValueError(f"{filename}: sheet shared with other frames")
    (width, height), points, data = atlas(images)
    sheets[index:index + 1] = [dict(file=filename, group=GROUP, width=width, height=height,
                                    bytes=len(data), sha256=digest(data))]
    pack["parts"][part] = pack["parts"][field].copy()
    pack["groups"][GROUP] = dict(parts=[part], sheets=[index], memoryBytes=4 * width * height)
    for key, (x, y) in points.items():
        frames[key] = {**standing, "sheet": index, "x": x, "y": y, "from": sources}
    for table in ("sources", "originals"):
        pack[table][script] = digest((ROOT / script).read_bytes())
    pack["memoryBytes"] = sum(4 * s["width"] * s["height"] for s in sheets)
    replace(dest / filename, data)
    replace(meta, (json.dumps(pack, indent=1, ensure_ascii=False) + "\n").encode())
    print(f"{land}: {look}, {width}x{height}, {len(data)} bytes")


if __name__ == "__main__":
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("lands", nargs="*", metavar="laN")
    for name in parser.parse_args().lands or LANDS:
        if name not in LANDS:
            parser.error(f"unknown land: {name}")
        build(name)
