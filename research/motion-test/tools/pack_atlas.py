#!/usr/bin/env python3
"""Pack art/<STYLE>/ into assets/<STYLE>/atlas.png + atlas.json, and copy the ground.

Usage:  python3 tools/pack_atlas.py A [ACE PLACEHOLDER ...]
        python3 tools/pack_atlas.py --all

- Animations are detected from file names <name>_<index>.png (any frame count);
  everything else is a single-frame group. ground.png is copied, not packed.
- Files starting with "_" (e.g. _check_*.png review images) are ignored.
- Each group is trimmed to the union of its frames' opaque area (so frames stay aligned),
  then downscaled so it is at most RES x its on-screen target size (never upscaled).
- Enemy and knight groups also get a "_f" hit-flash variant (tinted toward white).
- Frames are padded and edge-extruded so linear filtering / mipmaps do not bleed.
"""
import json
import math
import os
import re
import shutil
import sys

from PIL import Image

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
PAD = 4
RES = 2.0  # store art at up to 2x the 720p on-screen size (phones at dpr 2 stay sharp)
MAX_ATLAS = 4096
# on-screen target sizes (logical px at 720p). Measured on the opaque bbox.
# ("h", px) = height, ("w", px) = width, ("m", px) = max(width, height)
TARGETS = {  # keep in step with SIZES in src/styles.js
    "knight": ("h", 128), "raider": ("h", 78), "hound": ("h", 54), "ogre": ("h", 165),
    "explosion": ("m", 300), "axe": ("m", 64), "arrow": ("w", 58),
    "gem_cyan": ("h", 26), "gem_violet": ("h", 26), "coin": ("h", 20), "chest": ("h", 54),
}
FLASH_GROUPS = {"raider", "hound", "ogre", "knight"}
FLASH_MIX = 0.22
SHADOW_SQ = 0.62   # cast-shadow frames are pre-squashed to this height and pre-blurred, at drawn resolution


def alpha_bbox(im, thresh=10):
    a = im.getchannel("A").point(lambda v: 255 if v > thresh else 0)
    return a.getbbox()


def resize_rgba(im, size):
    if im.size == size:
        return im
    return im.convert("RGBa").resize(size, Image.LANCZOS).convert("RGBA")


def shadow_variant(im, dw, dh):
    """Black silhouette at drawn size, squashed vertically and softly blurred (avoids blurry mips at runtime)."""
    from PIL import ImageFilter
    w, h = max(1, round(dw)), max(1, round(dh * SHADOW_SQ))
    a = im.split()[3].resize((w, h), Image.LANCZOS)
    pad = 4
    c = Image.new("L", (w + 2 * pad, h + 2 * pad), 0)
    c.paste(a, (pad, pad))
    c = c.point(lambda v: min(255, int(v * 1.8)))  # solid core: thin parts (legs) stay readable after the blur
    c = c.filter(ImageFilter.GaussianBlur(1.0))
    out = Image.new("RGBA", c.size, (0, 0, 0, 0))
    out.putalpha(c)
    return out, pad


def flash_variant(im):
    r, g, b, a = im.split()
    white = Image.new("RGB", im.size, (255, 238, 205))  # warm white
    rgb = Image.blend(Image.merge("RGB", (r, g, b)), white, FLASH_MIX)
    out = rgb.convert("RGBA")
    out.putalpha(a)
    return out


def extrude(atlas, im, x, y):
    """Paste im at (x,y) and extrude its border PAD pixels outward."""
    w, h = im.size
    atlas.paste(im, (x, y))
    top = im.crop((0, 0, w, 1)).resize((w, PAD))
    bot = im.crop((0, h - 1, w, h)).resize((w, PAD))
    atlas.paste(top, (x, y - PAD))
    atlas.paste(bot, (x, y + h))
    left = atlas.crop((x, y - PAD, x + 1, y + h + PAD)).resize((PAD, h + 2 * PAD))
    right = atlas.crop((x + w - 1, y - PAD, x + w, y + h + PAD)).resize((PAD, h + 2 * PAD))
    atlas.paste(left, (x - PAD, y - PAD))
    atlas.paste(right, (x + w, y - PAD))


def shelf_pack(sizes, width):
    """sizes: list of (key, w, h). Returns positions dict and used height, or None."""
    order = sorted(sizes, key=lambda s: (-s[2], -s[1], s[0]))
    x = y = PAD
    shelf_h = 0
    pos = {}
    for key, w, h in order:
        if w + 2 * PAD > width:
            return None
        if x + w + PAD > width:
            x = PAD
            y += shelf_h + 2 * PAD
            shelf_h = 0
        pos[key] = (x, y)
        x += w + 2 * PAD
        shelf_h = max(shelf_h, h)
    return pos, y + shelf_h + PAD


def collect(src):
    groups = {}
    for fn in sorted(os.listdir(src)):
        if not fn.lower().endswith(".png") or fn.startswith("_") or fn.startswith("."):
            continue
        stem = fn[:-4]
        if stem == "ground":
            continue
        m = re.match(r"^(.+?)_(\d+)$", stem)
        if m and not stem.startswith("gem_"):
            name, idx = m.group(1), int(m.group(2))
        else:
            name, idx = stem, 0
        groups.setdefault(name, []).append((idx, os.path.join(src, fn)))
    for name in groups:
        groups[name].sort()
    return groups


def pack_style(style):
    src = os.path.join(ROOT, "art", style)
    dst = os.path.join(ROOT, "assets", style)
    if not os.path.isdir(src):
        print(f"[{style}] no folder {src}, skipped")
        return False
    os.makedirs(dst, exist_ok=True)
    groups = collect(src)
    warnings = []
    frames = {}   # key -> Image
    meta = {}
    for name, items in groups.items():
        ims = [Image.open(p).convert("RGBA") for _, p in items]
        cw = max(i.size[0] for i in ims)
        ch = max(i.size[1] for i in ims)
        fixed = []
        for (idx, p), im in zip(items, ims):
            if im.size != (cw, ch):
                if max(cw - im.size[0], ch - im.size[1]) > 2:
                    warnings.append(f"{os.path.basename(p)} is {im.size}, padded to {(cw, ch)} (centred)")
                c = Image.new("RGBA", (cw, ch), (0, 0, 0, 0))
                # centred both ways (explosions are anchored at their centre; 1-2 px differences only)
                c.paste(im, ((cw - im.size[0]) // 2, (ch - im.size[1]) // 2))
                im = c
            fixed.append(im)
        box = None
        for im in fixed:
            b = alpha_bbox(im)
            if b is None:
                continue
            box = b if box is None else (min(box[0], b[0]), min(box[1], b[1]), max(box[2], b[2]), max(box[3], b[3]))
        if box is None:
            warnings.append(f"group {name} is fully transparent, skipped")
            continue
        bw, bh = box[2] - box[0], box[3] - box[1]
        kind, px = TARGETS.get(name, ("m", 64))
        measure = {"h": bh, "w": bw, "m": max(bw, bh)}[kind]
        scale = min(1.0, RES * px / measure)
        sw, sh = max(1, round(bw * scale)), max(1, round(bh * scale))
        keys = []
        for i, im in enumerate(fixed):
            crop = resize_rgba(im.crop(box), (sw, sh))
            key = f"{name}_{i}"
            frames[key] = crop
            keys.append(key)
            if name in FLASH_GROUPS:
                frames[key + "_f"] = flash_variant(crop)
                frames[key + "_s"], spad = shadow_variant(crop, bw * px / measure, bh * px / measure)
        # per-frame foot line (lowest opaque row) in group-bbox coords, useful for bobbing checks
        meta[name] = {
            "frames": keys,
            "flash": [k + "_f" for k in keys] if name in FLASH_GROUPS else None,
            "shadow": [k + "_s" for k in keys] if name in FLASH_GROUPS else None,
            "shadowPad": spad if name in FLASH_GROUPS else 0,
            "canvas": [cw, ch],
            "bbox": [box[0], box[1], bw, bh],
            "scale": scale,
            "size": [sw, sh],
            "anchorCanvasCentre": [(cw / 2 - box[0]) / bw, (ch / 2 - box[1]) / bh],
            "sources": [os.path.basename(p) for _, p in items],
        }
    sizes = [(k, im.size[0], im.size[1]) for k, im in frames.items()]
    result = None
    for width in (1024, 2048, 4096):
        r = shelf_pack(sizes, width)
        if r and r[1] <= MAX_ATLAS:
            pos, used_h = r
            result = (width, pos, used_h)
            if used_h <= width:
                break
    if result is None:
        raise SystemExit(f"[{style}] frames do not fit in {MAX_ATLAS}x{MAX_ATLAS}; lower RES")
    width, pos, used_h = result
    height = 1 << max(6, math.ceil(math.log2(used_h)))
    atlas = Image.new("RGBA", (width, height), (0, 0, 0, 0))
    out_frames = {}
    for key, im in frames.items():
        x, y = pos[key]
        extrude(atlas, im, x, y)
        out_frames[key] = {"x": x, "y": y, "w": im.size[0], "h": im.size[1]}
    atlas.save(os.path.join(dst, "atlas.png"), optimize=True)
    with open(os.path.join(dst, "atlas.json"), "w") as f:
        json.dump({"image": "atlas.png", "size": [width, height], "frames": out_frames, "groups": meta}, f, indent=1)

    # ground
    gsrc = os.path.join(src, "ground.png")
    manifest = {"style": style, "atlas": "atlas.json"}
    if os.path.exists(gsrc):
        for old in ("ground.png", "ground.jpg"):
            if os.path.exists(os.path.join(dst, old)):
                os.remove(os.path.join(dst, old))
        g = Image.open(gsrc)
        manifest["groundSize"] = list(g.size)
        if os.path.getsize(gsrc) > 3 * 1024 * 1024:
            g.convert("RGB").save(os.path.join(dst, "ground.jpg"), quality=92, subsampling=0, optimize=True)
            manifest["ground"] = "ground.jpg"
        else:
            shutil.copyfile(gsrc, os.path.join(dst, "ground.png"))
            manifest["ground"] = "ground.png"
    else:
        warnings.append("ground.png missing")
    with open(os.path.join(dst, "manifest.json"), "w") as f:
        json.dump(manifest, f, indent=1)
    print(f"[{style}] atlas {width}x{height}, {len(frames)} frames, groups: " +
          ", ".join(f"{n}({len(m['frames'])})" for n, m in meta.items()))
    missing = [n for n in TARGETS if n not in meta]
    if missing:
        warnings.append("missing groups: " + ", ".join(missing))
    for w in warnings:
        print(f"[{style}] WARNING: {w}")
    return True


def main():
    args = sys.argv[1:]
    if not args or args == ["--all"]:
        args = sorted(d for d in os.listdir(os.path.join(ROOT, "art")) if os.path.isdir(os.path.join(ROOT, "art", d)))
    for s in args:
        pack_style(s)


if __name__ == "__main__":
    main()
