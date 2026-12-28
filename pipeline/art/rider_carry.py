"""After packing common, run python3 -m pipeline.art.rider_carry (Pillow with WebP)."""
import json

from PIL import Image, ImageChops, ImageDraw, ImageEnhance, ImageFilter

from .field_pack import ROOT, atlas, digest, replace


SHEET = "rider-carry.webp"
SIZE = (256, 192)
OFFSET = (16, 40)


def greatsword(path):
    # Rotate the existing two-tone steel about its leather wrap. Supersample
    # so that the cross guard and the small gold pommel survive at ride scale.
    sword = Image.open(path).convert("RGBA")
    canvas = Image.new("RGBA", (1024, 768))
    canvas.paste(sword, (4 * 85 - 64, 4 * 100 - 355))
    return canvas.rotate(-42, Image.Resampling.BICUBIC, center=(340, 400)).resize(
        SIZE, Image.Resampling.LANCZOS)


def seated(image):
    # Native rider/knight pixels. Keep the two gloves in front of the new grip.
    pen = ImageDraw.Draw(image)
    pen.rectangle((0, 61, 30, 71), fill=0)
    pen.polygon([(31, 64), (34, 67), (31, 70)], fill=0)
    pen.rectangle((63, 56, 77, 65), fill=0)
    pen.rectangle((83, 40, 172, 68), fill=0)
    # The lance shaft concealed the far forearm. Extend the existing steel
    # bracer behind the open bowstring, in the shade of the near arm.
    bracer = image.crop((35, 55, 52, 65)).resize((20, 8))
    base = Image.new("RGBA", SIZE)
    base.paste(ImageEnhance.Brightness(bracer).enhance(.66), (76, 94))
    base.alpha_composite(image, OFFSET)
    return base


def layers(base, weapon, ink):
    body = Image.alpha_composite(weapon, base)
    alpha = body.getchannel("A")
    # Follow the new silhouette on hits and light only the upper rim on revive.
    edge = Image.new("RGBA", SIZE, ink)
    edge.putalpha(ImageChops.subtract(alpha.filter(ImageFilter.MaxFilter(3)),
                                     alpha.filter(ImageFilter.MinFilter(3))))
    rim = Image.new("RGBA", SIZE, "white")
    shade = ImageChops.offset(alpha, 2, 4).filter(ImageFilter.GaussianBlur(2))
    rim.putalpha(ImageChops.subtract(alpha, shade))
    return {"": body, "edge-": edge, "rim-": rim}


def build():
    folder = ROOT / "public/assets/common"
    meta = folder / "pack.json"
    pack = json.loads(meta.read_text())
    sheets = pack["sheets"]
    slot = next((i for i, s in enumerate(sheets) if s["file"] == SHEET), len(sheets))
    f = pack["frames"]["rider/knight"]
    x, y, w, h = (f[k] for k in ("x", "y", "w", "h"))
    if (w, h) != (173, 126):
        raise ValueError("recheck the lance mask on the changed rider")
    with Image.open(folder / sheets[f["sheet"]]["file"]) as sheet:
        base = seated(sheet.crop((x, y, x + w, y + h)).convert("RGBA"))
    ink = json.loads((ROOT / "src/data/settings.json").read_text())["edge_dark_rgb"]["value"]
    images, frames = {}, {}
    for name in ("greatsword", "longbow", "spiked_flail"):
        if name == "greatsword":
            path = ROOT / "public/assets/items/greatsword.webp"
            weapon = greatsword(path)
        else:
            path = ROOT / f"assets-src/rider/carry/{name}.png"
            weapon = Image.open(path).convert("RGBA")
        if weapon.size != SIZE or not weapon.getbbox():
            raise ValueError(f"bad carry cut: {path}")
        if name == "spiked_flail":
            # The live orbit paints the chain and damaging ball. Keep only
            # the grip through its end ring, before deriving edge and rim.
            weapon.paste((0, 0, 0, 0), (130, 0, *SIZE))
        rel = path.relative_to(ROOT).as_posix()
        pack["sources"][rel] = pack["originals"][rel] = digest(path.read_bytes())
        for prefix, layer in layers(base, weapon, ink).items():
            key = f"rider/{prefix}knight-{name}"
            box = layer.getbbox()
            images[key] = layer.crop(box)
            fw, fh = images[key].size
            # Exact same pixel-to-world map as the lance, even after trimming.
            frames[key] = dict(sheet=slot, w=fw, h=fh, wL=fw * f["wL"] / w, hL=fh * f["hL"] / h,
                               ax=(OFFSET[0] + f["ax"] * w - box[0]) / fw,
                               ay=(OFFSET[1] + f["ay"] * h - box[1]) / fh)
            frames[key]["from"] = [*f["from"], rel]
    (width, height), points, data = atlas(images)
    for key, (left, top) in points.items():
        pack["frames"][key] = dict(frames[key], x=left, y=top)
    sheets[slot:slot+1] = [dict(file=SHEET, width=width, height=height,
                                bytes=len(data), sha256=digest(data))]
    pack["memoryBytes"] = sum(4 * s["width"] * s["height"] for s in sheets)
    replace(folder / SHEET, data)
    replace(meta, (json.dumps(pack, indent=1, ensure_ascii=False) + "\n").encode())


if __name__ == "__main__":
    build()
