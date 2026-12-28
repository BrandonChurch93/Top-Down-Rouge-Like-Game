"""Add the available field cutouts after the base/floor packer. Requires Pillow with WebP.

    python3 pipeline/art/field_pack.py la2 la5
    python3 pipeline/art/field_pack.py --open-only la2 la5

With no arguments, visit la2 through la8. Missing sources are not deletions:
keep their existing atlas pixels for sparse or staggered deliveries.
Chiefs ending in _phase2, _phase3 or _tell share their base look's anchor, not its sheet.
Regular _stride and _tell canvases and both folders' _fall poses share a sheet.
Both folders' _strike releases and later lord phases' tells use a separate
land sheet. These poses keep their own standing phase's size and feet.
Lord _open poses live on a separate sheet loaded with the finale.
"""
import argparse
import hashlib
import io
import json
import math
import os
import tempfile
from pathlib import Path

from PIL import Image


ROOT = Path(__file__).resolve().parents[2]
LANDS = tuple(f"la{n}" for n in range(2, 9))
CAPS = {"regular": 192, "chiefs": 320}
PAD = 3
PHASES = ("_phase2", "_phase3", "_tell")
LORD_ACTIONS = ("_phase2_tell", "_phase2_strike", "_phase3_tell", "_phase3_strike")
FINALE = "lord-finale"


def index_finale(pack):
    # _open keys still belong to the base field part. Group only their
    # sheet, never the whole field, and keep both sheets on either rebuild.
    sheets = pack["sheets"]
    indices = [i for i, row in enumerate(sheets) if row.get("group") == FINALE]
    part = "finale-" + pack["pack"]
    pack.setdefault("groups", {})[FINALE] = dict(
        parts=[part] if part in pack["parts"] else [], sheets=indices,
        memoryBytes=sum(4 * sheets[i]["width"] * sheets[i]["height"] for i in indices))


def sheet_suffix(key, folder):
    if key.endswith("_open"):
        return "-open"
    if key.endswith(LORD_ACTIONS) or key.endswith("_strike"):
        return "-strikes"
    if key.endswith(("_stride", "_fall")) or (folder == "regular" and key.endswith("_tell")):
        return "-strides"
    return "-phases" if key.endswith(PHASES) else ""


def digest(data):
    return hashlib.sha256(data).hexdigest()


def replace(path, data):
    if path.exists() and path.read_bytes() == data:
        return
    with tempfile.NamedTemporaryFile(dir=path.parent, delete=False) as tmp:
        tmp.write(data)
    os.replace(tmp.name, path)


def atlas(images):
    """Try shelf widths in 32px steps, minimizing actual decoded area."""
    ordered = sorted(images, key=lambda k: (-images[k].height, -images[k].width, k))

    def layout(limit):
        x = y = width = height = 0
        points = {}
        for key in ordered:
            w, h = images[key].size
            if x + w + 2 * PAD > limit:
                x, y = 0, height
            points[key] = (x + PAD, y + PAD)
            x += w + 2 * PAD
            width = max(width, x)
            height = max(height, y + h + 2 * PAD)
        return width, height, points

    start = max(im.width for im in images.values()) + 2 * PAD
    fits = (layout(w) for w in range(math.ceil(start / 32) * 32, 2049, 32))
    width, height, points = min((r for r in fits if r[1] <= 2048),
                                key=lambda r: (r[0] * r[1], max(r[:2])))
    sheet = Image.new("RGBA", (width, height))
    for key, xy in points.items():
        sheet.paste(images[key], xy)
    data = io.BytesIO()
    sheet.save(data, "WEBP", lossless=True, method=5)
    return sheet.size, points, data.getvalue()


def build(root, land, open_only=False):
    if land not in LANDS:
        raise ValueError(land)
    part = f"field-{land}"
    source = root / "assets-src" / part
    dest = root / "public/assets" / land
    meta = dest / "pack.json"
    pack = json.loads(meta.read_text())
    if pack["pack"] != land or pack["format"] != "webp":
        raise ValueError(f"unexpected pack: {meta}")
    # A summoned part (e.g. the Chime-Staff) does not replace its owner's body.
    dedicated = {r["look"] for r in pack["looks"]
                 if r["kind"] == "enemy" and r.get("form") != "part"}
    deaths = {r["look"] for r in pack["looks"] if r["kind"] == "enemy" and r.get("sets", {}).get("death")}
    groups = json.loads((root / "src/data/catalogue.json").read_text())["groups"]
    known = {key for name, group in groups.items()
             if name.startswith(f"Bestiary / {land.upper()}:") for key in group["items"]}
    batches = {} if open_only else {"": {}, "-phases": {}, "-strides": {}, "-strikes": {}}
    batches["-open"] = {}
    for folder, cap in CAPS.items():
        for path in sorted((source / folder).glob("*.png")):
            look = path.stem
            suffix = sheet_suffix(look, folder)
            if open_only and suffix != "-open":
                continue
            if (((suffix in ("-phases", "-open") or look.endswith(LORD_ACTIONS)) and folder != "chiefs") or
                    (look.endswith("_stride") and folder != "regular")):
                raise ValueError(f"wrong field pose folder: {path}")
            # The catalogue knows the lord, while build_sheet needs the phase
            # as the parent frame for both scale and anchor.
            base = look.rsplit("_", 1)[0] if suffix else look
            if look.endswith(LORD_ACTIONS) or (suffix == "-open" and base.endswith(("_phase2", "_phase3"))):
                base = base.rsplit("_", 1)[0]
            if base not in known:
                raise ValueError(f"unknown {land} enemy: {look}")
            if (not suffix and look in dedicated) or (look.endswith("_fall") and base in deaths):
                continue
            key = f"{part}/{look}"
            if key in batches[suffix]:
                raise ValueError(f"duplicate field look: {look}")
            batches[suffix][key] = (path, cap)

    writes = {}
    count = 0
    for suffix, inputs in batches.items():
        target = dest / f"{part}{suffix}.webp"
        count += build_sheet(root, pack, part, target, inputs, suffix, dedicated, writes)
    if not writes:
        return count
    pack["memoryBytes"] = sum(4 * s["width"] * s["height"] for s in pack["sheets"])
    for target, data in writes.items():
        if data is not None:
            replace(target, data)
    replace(meta, (json.dumps(pack, indent=1, ensure_ascii=False) + "\n").encode())
    for target, data in writes.items():
        if data is None:
            target.unlink(missing_ok=True)
    return count


def build_sheet(root, pack, part, target, inputs, suffix, dedicated, writes):
    sheets = pack["sheets"]
    index = next((i for i, s in enumerate(sheets) if s["file"] == target.name), len(sheets))
    # Only repack the two pose folders. Separate prop sheets can share the part.
    old = {k: f for k, f in pack["frames"].items()
           if k.startswith(part + "/") and (folder := Path(f["from"][0]).parent.name) in CAPS
           and sheet_suffix(k, folder) == suffix}
    if any((f["sheet"] == index) != (k in old) for k, f in pack["frames"].items()):
        raise ValueError(f"{target.name}: shared or mismatched sheet index")
    images, paths, hashes = {}, {}, {}
    for key, (path, cap) in inputs.items():
        data = path.read_bytes()
        with Image.open(io.BytesIO(data), formats=["PNG"]) as img:
            rgba = img.convert("RGBA")
        alpha = rgba.getchannel("A")
        if alpha.getextrema()[0] or not alpha.getbbox():
            raise ValueError(f"expected transparent cutout: {path}")
        base = key.rsplit("_", 1)[0]
        if suffix and base not in pack["frames"]:
            raise ValueError(f"{key}: missing standing frame {base}")
        if suffix == "-open":
            lord = base.removesuffix("_phase2").removesuffix("_phase3")
            if lord + "_phase3" not in pack["frames"]:
                raise ValueError(f"{key}: expected lord vulnerability pose")
        if suffix in ("-strides", "-strikes", "-open"):
            standing = pack["frames"][base]
            rgba = rgba.resize((standing["w"], standing["h"]), Image.Resampling.LANCZOS)
        # Tells match the standing canvas height even when a weapon extends sideways.
        elif key.endswith("_tell"):
            height = pack["frames"][base]["h"]
            width = max(1, round(rgba.width * height / rgba.height))
            rgba = rgba.resize((width, height), Image.Resampling.LANCZOS)
        # The Archon's 510px standing canvas sets the scale of both later phases.
        elif suffix and base == "field-la8/enemy_la8_the_dawn_archon":
            height = pack["frames"][base]["h"]
            size = tuple(round(v * height / 510) for v in rgba.size)
            rgba = rgba.resize(size, Image.Resampling.LANCZOS)
        else:
            rgba.thumbnail((cap, cap), Image.Resampling.LANCZOS)
        images[key] = rgba
        paths[key] = path.relative_to(root).as_posix()
        hashes[paths[key]] = digest(data)

    missing = [k for k in old if k not in images and k.split("/")[1] not in dedicated]
    if missing:
        data = target.read_bytes()
        if digest(data) != sheets[index]["sha256"]:
            raise ValueError(f"cannot preserve missing sources: damaged {target}")
        if len(missing) == len(old) and not images:
            return len(old)
        with Image.open(io.BytesIO(data)) as prev:
            for key in missing:
                f = old[key]
                x, y = f["x"], f["y"]
                images[key] = prev.crop((x, y, x + f["w"], y + f["h"])).convert("RGBA")
                paths[key], = f["from"]
                hashes[paths[key]] = pack["originals"][paths[key]]
    if not images and not old:
        return 0

    for key, frame in old.items():
        if key in images and frame["from"] == [paths[key]]:
            continue
        del pack["frames"][key]
        for filename in frame["from"]:
            for table in ("sources", "originals"):
                pack[table].pop(filename, None)
    if images:
        (w, h), points, data = atlas(images)
        px = pack["pxPerL"]
        pack["parts"][part] = {"sizeL": 1, "pxPerL": px, "edge": "baked"}
        for key in sorted(images):
            x, y = points[key]
            fw, fh = images[key].size
            anchor = pack["frames"][key.rsplit("_", 1)[0]] if suffix else {"ax": 0.5, "ay": 1}
            if suffix == "-open":
                if (fw, fh) != (anchor["w"], anchor["h"]):
                    raise ValueError(f"{key}: standing canvas changed; restore the open source")
                pack["frames"][key] = {**anchor, "sheet": index, "x": x, "y": y, "from": [paths[key]]}
                continue
            pack["frames"][key] = dict(sheet=index, x=x, y=y, w=fw, h=fh,
                                       wL=round(fw / px, 6), hL=round(fh / px, 6),
                                       ax=anchor["ax"], ay=anchor["ay"], **{"from": [paths[key]]})
        for table in ("sources", "originals"):
            pack[table].update(sorted(hashes.items()))
        # The field painter selects by look; only vulnerability poses are deferred.
        sheets[index:index + 1] = [dict(file=target.name, width=w, height=h,
                                        bytes=len(data), sha256=digest(data))]
        if suffix == "-open":
            sheets[index]["group"] = FINALE
            index_finale(pack)
        writes[target] = data
    else:
        # Every prior fallback now has a dedicated painter. Preserve other sheet references.
        if not any(k.startswith(part + "/") for k in pack["frames"]):
            del pack["parts"][part]
        sheets.pop(index)
        for f in pack["frames"].values():
            if f["sheet"] > index:
                f["sheet"] -= 1
        for group in pack.get("groups", {}).values():
            group["sheets"] = [i - (i > index) for i in group["sheets"]]
        writes[target] = None
    return len(images)


if __name__ == "__main__":
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("--open-only", action="store_true", help="rebuild only lord vulnerability sheets")
    parser.add_argument("lands", nargs="*", metavar="laN")
    args = parser.parse_args()
    for name in args.lands or LANDS:
        print(f"{name}: {build(ROOT, name, args.open_only)} field frames")
