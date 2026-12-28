"""After field_pack.py and dread_pack.py: python3 -B pipeline/art/boss_open_pack.py [laN ...]"""
import argparse
import importlib
import json
from pathlib import Path

from PIL import Image

from dread_pack import GROUP, index_dread, named_bosses
from field_pack import LANDS, ROOT, atlas, digest, replace


def pack_poses(land, painter, suffix, poses):
    """Map each output name to its standing enemy and optional painter arguments."""
    dest = ROOT / "public/assets" / land
    meta = dest / "pack.json"
    pack = json.loads(meta.read_text())
    frames, sheets = pack["frames"], pack["sheets"]
    script = Path(painter.__file__).relative_to(ROOT).as_posix()
    sources, writes = {}, {}
    for dread in (False, True):
        part = f"field-{land}" + ("-dread" if dread else "")
        filename = f"{part}-{suffix}.webp"
        index = next((i for i, s in enumerate(sheets) if s["file"] == filename), len(sheets))
        keys = {f"{part}/{name}" for name in poses}
        existing = {k for k, f in frames.items() if f["sheet"] == index}
        if existing != keys.intersection(frames) or (existing and existing != keys):
            raise ValueError(f"{filename}: shared or mismatched frames")

        images = {}
        for name, (enemy, *args) in poses.items():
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
            pose = painter.paint(enemy, *args, image)
            if pose.mode != "RGBA" or pose.size != (w, h) or not pose.getchannel("A").getbbox():
                raise ValueError(f"{key}: expected visible RGBA art at {(w, h)}")
            images[name] = pose

        (width, height), points, data = atlas(images)
        row = dict(file=filename, width=width, height=height, bytes=len(data), sha256=digest(data))
        if dread:
            row["group"] = GROUP
        sheets[index:index + 1] = [row]
        for name, (x, y) in points.items():
            standing = frames[f"{part}/{poses[name][0]}"]
            # Recipe first distinguishes derived cuts from lord _open PNGs.
            frames[f"{part}/{name}"] = {**standing, "sheet": index, "x": x, "y": y,
                                        "from": [script, *standing["from"]]}
        writes[dest / filename] = data

    index_dread(pack)
    for table in ("sources", "originals"):
        pack[table][script] = digest((ROOT / script).read_bytes())
    pack["memoryBytes"] = sum(4 * s["width"] * s["height"] for s in sheets)
    for target, data in writes.items():
        replace(target, data)
    replace(meta, (json.dumps(pack, indent=1, ensure_ascii=False) + "\n").encode())
    print(f"{land} {suffix}: {len(poses)} standard and {len(poses)} Dread poses")


def build(land):
    painter = importlib.import_module(f"boss_open_{land}")
    pack_poses(land, painter, "boss-open", {f"{enemy}_open": (enemy,) for enemy in named_bosses(land)})


if __name__ == "__main__":
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("lands", nargs="*", metavar="laN")
    for name in parser.parse_args().lands or LANDS:
        if name not in LANDS:
            parser.error(f"unknown land: {name}")
        build(name)
