"""Cut the Citadel's own basalt; no resampling, synthetically drawn cracks or game-state inputs."""
from hashlib import sha256
from pathlib import Path

import numpy as np
from PIL import Image, ImageDraw, ImageFilter

HERE = Path(__file__).resolve().parent
SOURCE = HERE / "original/la6.png"
assert sha256(SOURCE.read_bytes()).hexdigest() == "615217d027c41237c7062f001269703516c7ab9fd8f795ed3b1afd847b78ca09"
art = Image.open(SOURCE).convert("RGB")


def close_edge(a, overlap):
    """Thread a top-to-bottom join through the closest stone colours in the overlap."""
    left, right = a[:, :overlap], a[:, -overlap:]
    cost = ((left - right) ** 2).mean(axis=2)
    cost[:, :5] = cost[:, -5:] = np.inf
    step = np.zeros_like(cost, dtype=int)
    for i in range(1, len(cost)):
        prev = np.pad(cost[i - 1], 1, constant_values=np.inf)
        paths = np.stack((prev[:-2], prev[1:-1], prev[2:]))
        step[i] = paths.argmin(axis=0) - 1
        cost[i] += paths.min(axis=0)
    path = np.zeros(len(cost), dtype=int)
    path[-1] = cost[-1].argmin()
    for i in range(len(cost) - 1, 0, -1):
        path[i - 1] = path[i] + step[i, path[i]]
    blend = np.clip((np.arange(overlap) - path[:, None] + 3) / 6, 0, 1)[:, :, None]
    merged = right * (1 - blend) + left * blend
    return np.concatenate((merged, a[:, overlap:-overlap]), axis=1)


# Skip the lava, walls, and bridge. Suppress isolated flying sparks: Cinder Fall owns live embers.
field = art.crop((360, 235, 1200, 615))
a = np.array(field, dtype=float)
hot = (a[:, :, 0] > 185) & (a[:, :, 0] - a[:, :, 2] > 60)
a[hot] = np.asarray(field.filter(ImageFilter.MedianFilter(9)))[hot]
stone = close_edge(close_edge(a, 80).transpose(1, 0, 2), 52).transpose(1, 0, 2)
# Dust belongs on a separate, non-periodic grid. Even out broad light patches on a torus;
# leave the joints, chipped corners and close stone grain sharp.
pad = 72
wrapped = np.pad(np.uint8(stone), ((pad, pad), (pad, pad), (0, 0)), mode="wrap")
broad = Image.fromarray(wrapped).convert("L").filter(ImageFilter.GaussianBlur(18))
light = np.asarray(broad, dtype=float)[pad:-pad, pad:-pad]
stone -= (light - light.mean())[:, :, None] * 0.88
stone = np.rint(np.clip(stone, 0, 166)).astype(np.uint8)
Image.fromarray(stone).save(HERE / "base.png")
print("base", stone.shape, "mean", stone.mean(axis=(0, 1)).round())


def fragment(name, box, boundary, radius):
    pic = art.crop(box)
    mask = Image.new("L", pic.size)
    ImageDraw.Draw(mask).polygon(boundary, fill=255)
    pic.putalpha(mask.filter(ImageFilter.GaussianBlur(radius)))
    pic.save(HERE / (name + ".png"))


# Flat chips with their own small contact shadows, and a broken iron tie between the paving stones.
fragment("chips", (418, 720, 563, 793),
         [(12, 44), (61, 15), (114, 20), (135, 41), (92, 66), (21, 57)], 4)
fragment("iron", (756, 702, 962, 813),
         [(4, 104), (14, 99), (143, 34), (168, 22), (178, 34), (198, 37),
          (183, 46), (139, 67), (68, 102), (16, 107)], 2)
fragment("dust", (536, 497, 792, 632),
         [(23, 78), (116, 24), (214, 30), (229, 70), (118, 109), (62, 108)], 10)
fragment("fissure", (38, 17, 219, 121),
         [(6, 12), (45, 9), (102, 28), (171, 56), (167, 94),
          (117, 92), (67, 62), (42, 44), (6, 37)], 4)
