import os
import numpy as np
from PIL import Image

R5 = "game/references/drafts/round-5/clean"
OUT = "r6/clean"
rng = np.random.default_rng(42)

# Exact boxes strictly inside the flat dark interior covering the entire false lockout line
# (and orphan horizontal divider on UI52-3_m1) without touching corners/borders.
SPECS = [
    ("UI84-1_m1_t1", f"{R5}/Rouge lite Game - Round 5 UI52-1_m1 - Clean - 1717x916.webp",
     (615, 655, 1105, 697), (700, 699, 1020, 707)),
    ("UI84-2_m1_t1", f"{R5}/Rouge lite Game - Round 5 UI52-2_m1 - Clean - 1448x1086.webp",
     (472, 767, 978, 811), (560, 813, 890, 822)),
    ("UI84-3_m1_t1", f"{R5}/Rouge lite Game - Round 5 UI52-3_m1 take 2 - Clean - 852x1846.webp",
     (66, 1217, 786, 1272), (180, 1273, 670, 1281)),
    ("UI84-4_m1_t1", f"{R5}/Rouge lite Game - Round 5 UI52-4_m1 - Clean - 1846x852.webp",
     (672, 606, 1175, 646), (760, 648, 1080, 656)),
]

strips = []
for pic, src, (x1, y1, x2, y2), (sx1, sy1, sx2, sy2) in SPECS:
    im = Image.open(src).convert("RGB")
    arr = np.array(im, dtype=np.float32)
    ref = arr[sy1:sy2, sx1:sx2]
    # Compute smooth per-channel median and std from clean flat interior strip
    med = np.median(ref.reshape(-1, 3), axis=0)
    std = np.clip(np.std(ref.reshape(-1, 3), axis=0), 0.5, 2.2)
    # Build matching subtle dark grain matching surrounding interior
    h, w = y2 - y1, x2 - x1
    patch = med[None, None, :] + rng.normal(0.0, std[None, None, :], size=(h, w, 3))
    patch = np.clip(np.round(patch), 0, 255)
    # 2px soft alpha feather on edges so zero seam
    alpha = np.ones((h, w, 1), dtype=np.float32)
    alpha[0, :, :] = 0.5; alpha[-1, :, :] = 0.5
    alpha[:, 0, :] *= 0.5; alpha[:, -1, :] *= 0.5
    arr[y1:y2, x1:x2] = arr[y1:y2, x1:x2] * (1.0 - alpha) + patch * alpha
    out_im = Image.fromarray(arr.astype(np.uint8))
    out_im.save(f"{OUT}/{pic}.webp", "WEBP", quality=95, method=6)
    with open(f"r6/prompts/{pic}.txt", "w") as f:
        f.write(
            f"By-code edit of {os.path.basename(src)}: removed the false lockout line "
            f"'Knight's Lance can no longer be fused this run.' inside clean interior box "
            f"[{x1},{y1},{x2},{y2}] filled with matched dark-iron interior color+grain sampled "
            f"from [{sx1},{sy1},{sx2},{sy2}]. All other pixels unchanged.\n"
        )
    strips.append(out_im.crop((max(0, x1-40), max(0, y1-85), min(im.width, x2+40), min(im.height, y2+45))))
    print(f"Rebuilt {pic}: med={med.round(1)} std={std.round(2)}")

W = max(s.width for s in strips)
H = sum(s.height + 8 for s in strips)
chk = Image.new("RGB", (W, H), (25, 25, 25))
yy = 0
for s in strips:
    chk.paste(s, (0, yy)); yy += s.height + 8
chk.save("/tmp/chk_ui84_m1_v2.jpg", quality=92)
