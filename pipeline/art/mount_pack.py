"""Run python3 -m pipeline.art.mount_pack after the common pack is built.

Only complete mount sets replace art. A sparse checkout can add a new mount
without losing any already packed set. The rider rig still owns seat and timing.
"""
import io
import json

from PIL import Image

from .field_pack import ROOT, atlas, digest, replace


CANVAS = (384, 384)
ORIGIN = (192, 320)
SOURCE_PX = 192
SHEET = "ride-mounts.webp"


def crop(path, density):
    data = path.read_bytes()
    with Image.open(io.BytesIO(data), formats=["PNG"]) as source:
        if source.size != CANVAS:
            raise ValueError(f"{path}: expected a {CANVAS} rig canvas")
        image = source.convert("RGBA")
    alpha = image.getchannel("A")
    box = alpha.getbbox()
    if not box or alpha.getextrema()[0]:
        raise ValueError(f"{path}: expected a transparent painted pose")
    left, top, right, bottom = box
    w, h = right - left, bottom - top
    # Compute world extents and pivot before rounding the texture to whole pixels.
    # A raised hoof can leave the ground point outside the cropped frame.
    frame = dict(wL=w / SOURCE_PX, hL=h / SOURCE_PX,
                 ax=(ORIGIN[0] - left) / w, ay=(ORIGIN[1] - top) / h)
    size = tuple(max(1, round(d * density / SOURCE_PX)) for d in (w, h))
    return image.crop(box).resize(size, Image.Resampling.LANCZOS), frame, digest(data)


def build(root=ROOT):
    dest = root / "public/assets/common"
    meta, target = dest / "pack.json", dest / SHEET
    pack = json.loads(meta.read_text())
    if pack["pack"] != "common" or pack["format"] != "webp":
        raise ValueError("expected common WebP pack")
    states = json.loads((root / "src/world/rider/rig.json").read_text())["states"]
    stable = json.loads((root / "src/data/catalogue.json").read_text())["groups"]["Stable"]["items"]
    density = pack["pxPerL"]
    sheets = pack["sheets"]
    index = next((i for i, s in enumerate(sheets) if s["file"] == SHEET), len(sheets))
    images, frames = {}, {}
    for mount in sorted(set(stable) - {"mount_destrier"}):
        part = "ride-" + mount
        source = root / "assets-src" / part / "keys"
        found = {p.stem: p for p in source.glob("*.png")}
        if not found:
            continue
        if set(found) != set(states):
            raise ValueError(f"{part}: check pose names: {sorted(set(found) ^ set(states))}")
        pack["parts"][part] = dict(sizeL=1, pxPerL=density, edge="baked")
        for state, path in sorted(found.items()):
            key = f"{part}/{state}"
            if key in pack["frames"] and pack["frames"][key]["sheet"] != index:
                raise ValueError(f"{key} is already drawn on another sheet")
            images[key], frames[key], sha = crop(path, density)
            rel = path.relative_to(root).as_posix()
            frames[key]["from"] = [rel]
            for table in ("sources", "originals"):
                pack[table][rel] = sha

    if not images:
        return 0
    keep = {k: f for k, f in pack["frames"].items() if f["sheet"] == index and k not in frames}
    if keep:
        previous = target.read_bytes()
        if digest(previous) != sheets[index]["sha256"]:
            raise ValueError("cannot carry missing mount sources from a damaged sheet")
        with Image.open(io.BytesIO(previous)) as old:
            for key, f in keep.items():
                x, y = f["x"], f["y"]
                images[key] = old.crop((x, y, x + f["w"], y + f["h"])).convert("RGBA")
                frames[key] = f

    (w, h), points, data = atlas(images)
    for key, f in frames.items():
        x, y = points[key]
        fw, fh = images[key].size
        pack["frames"][key] = dict(f, sheet=index, x=x, y=y, w=fw, h=fh)
    sheets[index:index+1] = [dict(file=SHEET, width=w, height=h, bytes=len(data), sha256=digest(data))]
    pack["memoryBytes"] = sum(4 * s["width"] * s["height"] for s in sheets)
    replace(target, data)
    replace(meta, (json.dumps(pack, indent=1, ensure_ascii=False) + "\n").encode())
    return len(images)


if __name__ == "__main__":
    print(f"common: {build()} mount poses")
