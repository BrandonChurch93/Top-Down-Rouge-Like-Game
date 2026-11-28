#!/usr/bin/env python3
"""Pack every Blender frame set under ../frames/<set>/ into assets/BL/<set>/ for the site.

Usage:  python3 tools/pack_knight.py              (all sets; rerun after every render)
        python3 tools/pack_knight.py plain cam65  (only these)
        options: --frames=<dir> (default ../frames)  --page=2048  --res=2.0

Input per set: <DIR>_<ff>.png (RGBA, fixed camera) + meta.json {anim, frames, dirs, elev, canvas, px_per_m, anchor_px}.

What it does
- Display scale (logical px per source px), ONE for all sets, true to the model: the mean opaque height of plain's
  E-facing gallop frames is made equal to the painted knight's mean opaque height on screen (assets/ACE knight
  frames, measured the same way: alpha > 10 bounding box, drawn at SIZES.knight = 128 for the union box).
  Every other set uses plain's scale (so the 65-degree figure is shorter on screen). If plain is incomplete, the
  scale recorded in assets/BL/index.json by the last plain pack is used. Both scales are written to index.json.
- Only <DIR>_<ff>.png and meta.json directly in each set folder are read (passes/ and anything else are ignored).
- Storage: frames are stored at RES x the display scale (same rule as the painted art: 2x the 720p size),
  never above the source resolution. Each frame is trimmed to its own opaque box; the anchor (ground
  point under the saddle) is carried through exactly (float resize box, no rounding of the scale).
- Cast-shadow silhouettes (pre-squashed, pre-blurred, drawn size) are packed per frame, as for the painted figures.
- Pages are PAGE x PAGE (2048 by default), as many as needed; each page is cropped to its used height.
"""
import json
import math
import os
import sys

from PIL import Image, ImageFilter

HERE = os.path.dirname(os.path.abspath(__file__))
ROOT = os.path.dirname(HERE)
sys.path.insert(0, HERE)
from pack_atlas import extrude, PAD, SHADOW_SQ  # noqa: E402

KNIGHT_PX = 128          # SIZES.knight in src/styles.js
THRESH = 10              # opaque = alpha > 10 (same as pack_atlas.alpha_bbox)


def opaque_box(im, thresh=THRESH):
    return im.getchannel("A").point(lambda v: 255 if v > thresh else 0).getbbox()


def painted_target():
    """Mean opaque height (logical px on screen) of the painted ACE knight frames, and mean width."""
    d = os.path.join(ROOT, "assets", "ACE")
    meta = json.load(open(os.path.join(d, "atlas.json")))
    atlas = Image.open(os.path.join(d, meta["image"])).convert("RGBA")
    g = meta["groups"]["knight"]
    sc = KNIGHT_PX / g["size"][1]
    hs, ws, bottoms = [], [], []
    for k in g["frames"]:
        f = meta["frames"][k]
        im = atlas.crop((f["x"], f["y"], f["x"] + f["w"], f["y"] + f["h"]))
        b = opaque_box(im)
        hs.append((b[3] - b[1]) * sc)
        ws.append((b[2] - b[0]) * sc)
        bottoms.append((f["h"] - b[3]) * sc)
    return {"meanH": sum(hs) / len(hs), "meanW": sum(ws) / len(ws), "unionH": KNIGHT_PX, "frames": len(hs),
            "footGapMax": max(bottoms)}


def resize_box(im, box, size):
    """Premultiplied resample of the float box of im to size."""
    return im.convert("RGBa").resize(size, Image.LANCZOS, box=box).convert("RGBA")


def shelf_pages(items, page):
    """items: list of (key, w, h). Returns {key: (p, x, y)} and per-page used height."""
    order = sorted(items, key=lambda s: (-s[2], -s[1], s[0]))
    pos, heights = {}, []
    p, x, y, shelf = 0, PAD, PAD, 0
    for key, w, h in order:
        if w + 2 * PAD > page or h + 2 * PAD > page:
            raise SystemExit(f"frame {key} {w}x{h} does not fit a {page} page")
        if x + w + PAD > page:
            x, y, shelf = PAD, y + shelf + 2 * PAD, 0
        if y + h + PAD > page:
            heights.append(y)
            p, x, y, shelf = p + 1, PAD, PAD, 0
        pos[key] = (p, x, y)
        x += w + 2 * PAD
        shelf = max(shelf, h)
    heights.append(y + shelf + PAD)
    return pos, heights


def load_set(src):
    meta = json.load(open(os.path.join(src, "meta.json")))
    ims = {}
    for d in meta["dirs"]:
        for i in range(meta["frames"]):
            fn = os.path.join(src, f"{d}_{i:02d}.png")
            if not os.path.exists(fn):
                raise SystemExit(f"missing {fn}")
            ims[f"{d}_{i:02d}"] = Image.open(fn).convert("RGBA")
    return meta, ims


def e_mean_height(meta, ims):
    hs = [opaque_box(ims[f"E_{i:02d}"]) for i in range(meta["frames"]) if f"E_{i:02d}" in ims]
    hs = [b[3] - b[1] for b in hs if b]
    return sum(hs) / len(hs) if hs else None


def pack_set(name, src, dst, disp, res, page, log):
    meta, ims = load_set(src)
    store = min(1.0, res * disp)          # atlas px per source px
    ax0, ay0 = meta["anchor_px"]
    entries, tiles = {}, {}
    for key, im in ims.items():
        b = im.getchannel("A").getbbox()  # keep every soft edge pixel
        if b is None:
            b = (int(ax0), int(ay0), int(ax0) + 1, int(ay0) + 1)
        x0, y0, x1, y1 = b
        ow, oh = max(1, math.ceil((x1 - x0) * store)), max(1, math.ceil((y1 - y0) * store))
        tiles[key] = resize_box(im, (x0, y0, x0 + ow / store, y0 + oh / store), (ow, oh))
        ob = opaque_box(im)
        # cast-shadow silhouette at drawn size (disp), squashed, blurred
        sw, sh = max(1, math.ceil((x1 - x0) * disp)), max(1, math.ceil((y1 - y0) * disp * SHADOW_SQ))
        a = im.getchannel("A").resize((sw, sh), Image.LANCZOS, box=(x0, y0, x0 + sw / disp, y0 + sh / (disp * SHADOW_SQ)))
        c = Image.new("L", (sw + 8, sh + 8), 0)
        c.paste(a, (4, 4))
        c = c.point(lambda v: min(255, int(v * 1.8))).filter(ImageFilter.GaussianBlur(1.0))
        s = Image.new("RGBA", c.size, (0, 0, 0, 0))
        s.putalpha(c)
        tiles[key + "_s"] = s
        entries[key] = {
            "ax": (ax0 - x0) * store, "ay": (ay0 - y0) * store,
            "opaqueH": (ob[3] - ob[1]) if ob else 0, "opaqueW": (ob[2] - ob[0]) if ob else 0,
            "s": {"ax": 4 + (ax0 - x0) * disp, "ay": 4 + (ay0 - y0) * disp * SHADOW_SQ},
        }
    pos, heights = shelf_pages([(k, t.size[0], t.size[1]) for k, t in tiles.items()], page)
    os.makedirs(dst, exist_ok=True)
    for fn in os.listdir(dst):
        if fn.startswith("page_") and fn.endswith(".png"):
            os.remove(os.path.join(dst, fn))
    pages = [Image.new("RGBA", (page, min(page, h)), (0, 0, 0, 0)) for h in heights]
    for k, t in tiles.items():
        p, x, y = pos[k]
        extrude(pages[p], t, x, y)
    names = []
    for i, pg in enumerate(pages):
        fn = f"page_{i}.png"
        pg.save(os.path.join(dst, fn), optimize=False, compress_level=6)
        names.append(fn)
    for k, e in entries.items():
        p, x, y = pos[k]
        e.update({"p": p, "x": x, "y": y, "w": tiles[k].size[0], "h": tiles[k].size[1]})
        p, x, y = pos[k + "_s"]
        e["s"].update({"p": p, "x": x, "y": y, "w": tiles[k + "_s"].size[0], "h": tiles[k + "_s"].size[1]})
    out = {"set": name, "anim": meta["anim"], "frames": meta["frames"], "dirs": meta["dirs"], "elev": meta["elev"],
           "pxPerM": meta.get("px_per_m"), "dispScale": disp, "store": store, "texScale": disp / store,
           "pages": names, "pageSize": [[pg.size[0], pg.size[1]] for pg in pages], "shadowSquash": SHADOW_SQ, "f": entries}
    json.dump(out, open(os.path.join(dst, "atlas.json"), "w"), separators=(",", ":"))
    eh = [entries[f"E_{i:02d}"]["opaqueH"] for i in range(meta["frames"]) if f"E_{i:02d}" in entries]
    log.append(f"[{name}] {meta['anim']} {len(meta['dirs'])}x{meta['frames']} frames, elev {meta['elev']}, "
               f"display {disp:.4f} px/src px ({disp * meta.get('px_per_m', 0):.1f} px/m), stored at {store:.3f} "
               f"({store / disp:.2f}x display), pages {[f'{w}x{h}' for w, h in out['pageSize']]}, "
               f"E opaque height on screen {sum(eh) / len(eh) * disp:.1f} px")
    return out


def main():
    args = [a for a in sys.argv[1:] if not a.startswith("--")]
    opt = dict(a[2:].split("=", 1) for a in sys.argv[1:] if a.startswith("--") and "=" in a)
    frames_dir = os.path.abspath(opt.get("frames", os.path.join(ROOT, "..", "frames")))
    page = int(opt.get("page", 2048))
    res = float(opt.get("res", 2.0))
    target = painted_target()
    sets = sorted(d for d in os.listdir(frames_dir) if os.path.exists(os.path.join(frames_dir, d, "meta.json")))
    todo = args or sets
    log = [f"painted ACE knight: mean opaque height {target['meanH']:.1f} px, mean width {target['meanW']:.1f} px "
           f"(union box drawn at {KNIGHT_PX}) over {target['frames']} frames"]
    # ONE scale for every set, true to the model: plain's E gallop frames are matched to the painted knight's
    # mean opaque height; all other sets (cam65, variant, attack, edit, ...) use plain's logical px per source px.
    metas = {s: json.load(open(os.path.join(frames_dir, s, "meta.json"))) for s in sets}
    out_root = os.path.join(ROOT, "assets", "BL")
    old = {}
    try:
        old = json.load(open(os.path.join(out_root, "index.json")))
    except Exception:
        pass
    plain_scale, plain_from = None, None
    if "plain" in metas:
        try:
            m, ims = load_set(os.path.join(frames_dir, "plain"))
            h = e_mean_height(m, ims)
            if h:
                plain_scale, plain_from = target["meanH"] / h, "plain E gallop frames (this run)"
        except SystemExit:
            pass
    if plain_scale is None and old.get("plainScale"):
        plain_scale, plain_from = old["plainScale"], "previous index.json (plain not complete now)"
    if plain_scale is None:
        raise SystemExit("plain set is not complete and no earlier plain scale is recorded: pack plain first")
    fit = float(opt.get("fit", 1.0))   # --fit=0.94: optional correction on top of the height match (e.g. to match silhouette area)
    if fit != 1.0 and "this run" in plain_from:
        plain_scale *= fit
        plain_from += f", times --fit={fit}"
    log.append(f"scale for every set: {plain_scale:.4f} logical px per source px "
               f"({plain_scale * (metas.get('plain') or {}).get('px_per_m', 114.2857):.2f} px per metre), from {plain_from}")
    index = {}
    for s in todo:
        if s not in metas:
            log.append(f"[{s}] no meta.json, skipped")
            continue
        disp = plain_scale
        try:
            pack_set(s, os.path.join(frames_dir, s), os.path.join(out_root, s), disp, res, page, log)
        except SystemExit as e:
            log.append(f"[{s}] skipped: {e}")
    for s in sorted(os.listdir(out_root)) if os.path.isdir(out_root) else []:
        p = os.path.join(out_root, s, "atlas.json")
        if os.path.exists(p):
            j = json.load(open(p))
            e = [v["opaqueH"] for k, v in j["f"].items() if k.startswith("E_")]
            index[s] = {"anim": j["anim"], "elev": j["elev"], "frames": j["frames"], "dispScale": j["dispScale"],
                        "pxPerM": j["dispScale"] * (j.get("pxPerM") or 0), "store": j["store"],
                        "eOpaqueHeightOnScreen": round(sum(e) / len(e) * j["dispScale"], 1) if e else None}
    json.dump({"sets": index, "plainScale": plain_scale, "plainPxPerM": plain_scale * (metas.get("plain") or {}).get("px_per_m", 114.2857),
               "plainScaleFrom": plain_from, "paintedTargetH": target["meanH"], "painted": target},
              open(os.path.join(out_root, "index.json"), "w"), indent=1)
    print("\n".join(log))


if __name__ == "__main__":
    main()
