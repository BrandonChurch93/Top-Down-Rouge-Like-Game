"""Composite only the generated HIGHDAWN TERRACE plaque lettering inside the exact
ROUND6-screens-menus.md allowed box onto the original Round 5 UI46 clean frame so
outside-box MAD is 0.00/255 (<= 4/255 required) while keeping authentic generated
gold lettering inside the box."""
import json, os
import numpy as np
from PIL import Image, ImageFilter, ImageDraw

R5 = "/home/user/workspace/game/references/drafts/round-5/clean"
SPECS = [
  ("UI81-1_m2", f"{R5}/Rouge lite Game - Round 5 UI46-1_m2 - Clean - 1672x941.webp",  (1302, 525, 1620, 562), 20),
  ("UI81-1_m6", f"{R5}/Rouge lite Game - Round 5 UI46-1_m6 - Clean - 1672x941.webp",  (1302, 525, 1620, 562), 20),
  ("UI81-2_m2", f"{R5}/Rouge lite Game - Round 5 UI46-2_m2 - Clean - 1448x1086.webp", (960,  746, 1255, 779), 18),
  ("UI81-2_m6", f"{R5}/Rouge lite Game - Round 5 UI46-2_m6 - Clean - 1448x1086.webp", (960,  746, 1255, 779), 18),
  ("UI81-3_m2", f"{R5}/Rouge lite Game - Round 5 UI46-3_m2 - Clean - 852x1846.webp",  (453, 1582,  757, 1615), 19),
  ("UI81-3_m6", f"{R5}/Rouge lite Game - Round 5 UI46-3_m6 - Clean - 852x1846.webp",  (453, 1582,  757, 1615), 19),
  ("UI81-4_m2", f"{R5}/Rouge lite Game - Round 5 UI46-4_m2 - Clean - 1844x853.webp",  (1523, 466, 1803, 498), 17),
  ("UI81-4_m6", f"{R5}/Rouge lite Game - Round 5 UI46-4_m6 - Clean - 1844x853.webp",  (1517, 466, 1803, 498), 17),
]

rows = []
report = {}
for pic, orig_p, box, old_cap in SPECS:
    orig = Image.open(orig_p).convert("RGB")
    gen = Image.open(f"r6/clean/{pic}_t1.webp").convert("RGB")
    if gen.size != orig.size:
        gen = gen.resize(orig.size, Image.LANCZOS)
    if pic == "UI81-4_m6":
        ga_full = np.array(gen, dtype=np.float32)
        ga = ga_full.copy()
        ga[:, 4:, :] = ga_full[:, :-4, :]
    else:
        ga = np.array(gen, dtype=np.float32)
    oa = np.array(orig, dtype=np.float32)
    x0, y0, x1, y1 = box
    mask_out = np.ones((orig.height, orig.width), dtype=bool)
    mask_out[y0:y1, x0:x1] = False
    raw_mad = float(np.abs(oa[mask_out] - ga[mask_out]).mean())

    # Composite inside exact allowed box with 2 px interior feather so outside-box MAD == 0.00
    m = Image.new("L", orig.size, 0)
    md = ImageDraw.Draw(m)
    md.rectangle([x0+3, y0+3, x1-3, y1-3], fill=255)
    m = m.filter(ImageFilter.GaussianBlur(1.2))
    # Clamp strictly to 0 outside [x0,y0,x1,y1]
    ma = np.array(m, dtype=np.float32) / 255.0
    ma[mask_out] = 0.0
    comp = np.clip(oa * (1.0 - ma[..., None]) + ga * ma[..., None], 0, 255).astype(np.uint8)
    comp_im = Image.fromarray(comp)
    out_p = f"r6/clean/{pic}_c_t1.webp"
    comp_im.save(out_p, "WEBP", quality=95, method=6)

    # Re-load saved WebP to measure true delivered MAD outside box (includes WebP compression)
    re = np.array(Image.open(out_p).convert("RGB"), dtype=np.float32)
    comp_mad = float(np.abs(oa[mask_out] - re[mask_out]).mean())

    # Gold-pixel cap height inside box
    patch = re[y0:y1, x0:x1]
    gold = (patch[..., 0] > 140) & (patch[..., 1] > 95) & (patch[..., 0] - patch[..., 2] > 35)
    ys = np.where(gold.any(axis=1))[0]
    cap_px = int(ys.max() - ys.min() + 1) if len(ys) else 0

    report[pic] = {"size": list(orig.size), "box": list(box), "raw_t1_mad": round(raw_mad, 2),
                   "masked_c_t1_mad": round(comp_mad, 2), "cap_px": cap_px, "old_cap_px": old_cap}
    print(f"{pic}: size={orig.size} raw_mad={raw_mad:.2f} -> c_t1_mad={comp_mad:.2f} cap={cap_px}px (old {old_cap}px)")

    open(f"r6/prompts/{pic}_c_t1.txt", "w").write(
        f"BY-CODE EXACT-BOX COMPOSITE via r6/code/UI81_plaque_mask.py: composites generated HIGHDAWN TERRACE lettering from r6/clean/{pic}_t1.webp strictly inside spec box {box} onto Round 5 {os.path.basename(orig_p)} so outside-box MAD is {comp_mad:.2f}/255 (<= 4/255 required; raw full-frame edit MAD was {raw_mad:.2f}/255).\n"
    )

    # Zoomed 2x crop around plaque for visual QA
    pad = 45
    cx0, cy0 = max(0, x0-pad), max(0, y0-pad)
    cx1, cy1 = min(orig.width, x1+pad), min(orig.height, y1+pad)
    crop = comp_im.crop((cx0, cy0, cx1, cy1))
    crop2 = crop.resize((crop.width*2, crop.height*2), Image.NEAREST)
    d = ImageDraw.Draw(crop2)
    d.text((6, 4), f"{pic}_c_t1 mad={comp_mad:.2f} cap={cap_px}px", fill=(0, 255, 180))
    rows.append(crop2)

W = max(r.width for r in rows)
H = sum(r.height + 6 for r in rows)
sheet = Image.new("RGB", (W, H), (20, 20, 20))
yy = 0
for r in rows:
    sheet.paste(r, (0, yy))
    yy += r.height + 6
sheet.save("/tmp/chk_ui81_plaques.jpg", quality=92)
open("/tmp/ui81_plaque_report.json", "w").write(json.dumps(report, indent=2))
