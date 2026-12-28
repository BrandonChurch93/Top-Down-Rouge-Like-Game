"""Run after field_pack.py: python3 -B pipeline/art/dread_pack.py la2 la3

Derive stronger bosses from packed pixels, never a second set of source PNGs.
"""
import argparse
import importlib
import json
import re
from pathlib import Path

from PIL import Image

from field_pack import LANDS, ROOT, atlas, digest, replace


POSES = ("base", "tell", "strike", "fall")
GROUP = "field-dread"


def named_bosses(land):
    lands = json.loads((ROOT / "src/data/levels.json").read_text())["lands"]
    roster, = (row["bosses"] for row in lands if f"la{row['number']}" == land)
    # Use the named boss roster, not fight labels: Giant Dune Scorpion is a standard boss.
    bosses = set()
    for boss in roster:
        name = boss["Name"]["raw"].removesuffix(" (WN)").lower().replace("'", "")
        bosses.add(f"enemy_{land}_" + re.sub("[^a-z0-9]+", "_", name))
    if len(bosses) != 6:
        raise ValueError(f"{land}: expected six named bosses")
    return sorted(bosses)


def index_dread(pack):
    # The standing set and the vulnerability poses are independently rebuilt.
    sheets = pack["sheets"]
    indices = [i for i, row in enumerate(sheets) if row.get("group") == GROUP]
    pack.setdefault("groups", {})[GROUP] = dict(
        parts=[f"field-{pack['pack']}-dread"], sheets=indices,
        memoryBytes=sum(4 * sheets[i]["width"] * sheets[i]["height"] for i in indices))


def build(land):
    part = f"field-{land}"
    dest = ROOT / "public/assets" / land
    meta = dest / "pack.json"
    pack = json.loads(meta.read_text())
    frames, sheets = pack["frames"], pack["sheets"]
    dread = f"{part}-dread"
    filename = f"{dread}.webp"
    index = next((i for i, s in enumerate(sheets) if s["file"] == filename), len(sheets))
    existing = {k for k, f in frames.items() if f["sheet"] == index}
    poses = {(enemy, pose): enemy if pose == "base" else f"{enemy}_{pose}"
             for enemy in named_bosses(land) for pose in POSES}
    keys = {f"{part}/{name}": f"{dread}/{name}" for name in poses.values()}
    if existing and existing != set(keys.values()):
        raise ValueError(f"{land}: unexpected frames on {filename}")

    painter = importlib.import_module(f"dread_{land}")
    script = Path(painter.__file__).relative_to(ROOT).as_posix()
    sources, images = {}, {}
    for (enemy, pose), name in poses.items():
        key = f"{part}/{name}"
        frame = frames[key]
        sheet = frame["sheet"]
        if sheet not in sources:
            with Image.open(dest / sheets[sheet]["file"]) as src:
                sources[sheet] = src.convert("RGBA")
        x, y, w, h = (frame[k] for k in ("x", "y", "w", "h"))
        image = sources[sheet].crop((x, y, x + w, y + h))
        painted = painter.paint(enemy, pose, image)
        if painted.mode != "RGBA" or painted.size != (w, h) or not painted.getchannel("A").getbbox():
            raise ValueError(f"{key}: expected visible RGBA art at {(w, h)}")
        images[key] = painted

    (width, height), points, data = atlas(images)
    for key, (x, y) in points.items():
        original = frames[key]
        # The recipe comes first so field_pack.py never treats this as a chief PNG.
        frames[keys[key]] = {**original, "sheet": index, "x": x, "y": y,
                             "from": [script, *original["from"]]}
    for table in ("sources", "originals"):
        pack[table][script] = digest((ROOT / script).read_bytes())
    pack["parts"][dread] = pack["parts"][part].copy()
    sheets[index:index + 1] = [dict(file=filename, group=GROUP, width=width, height=height,
                                    bytes=len(data), sha256=digest(data))]
    index_dread(pack)
    pack["memoryBytes"] = sum(4 * s["width"] * s["height"] for s in sheets)
    replace(dest / filename, data)
    replace(meta, (json.dumps(pack, indent=1, ensure_ascii=False) + "\n").encode())
    print(f"{land}: {len(images)} dread poses, {width}x{height}, {len(data)} bytes")


if __name__ == "__main__":
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("lands", nargs="*", metavar="laN")
    for name in parser.parse_args().lands or LANDS:
        if name not in LANDS:
            parser.error(f"unknown land: {name}")
        build(name)
    87
