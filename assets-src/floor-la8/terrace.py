"""Highdawn marble and hammered gilt. Run from any directory; see RECIPE.md."""
from pathlib import Path

import numpy as np
from PIL import Image, ImageDraw


HERE = Path(__file__).resolve().parent
STONE = Image.open(HERE / "original/pr8-5.webp").convert("RGBA")
GILT = Image.open(HERE / "original/pr8-6.webp").convert("RGBA")
N = 1000


def marble():
    rng = np.random.default_rng(16901)
    y, x = np.indices((N, N), dtype=np.float32) + 0.5

    def wash(count):
        # Sample the central period, not clamped edges, even at the coarsest octave.
        knots = rng.standard_normal((count, count), dtype=np.float32)
        pad = Image.fromarray(np.pad(knots, 2, mode="wrap"))
        return np.asarray(pad.resize((N, N), Image.Resampling.BICUBIC,
                                     box=(2, 2, count + 2, count + 2)))

    def vein(z, width):
        return np.exp(-np.square(z / width))

    # The same block crosses a period boundary: label it by the centre modulo N.
    u, v = x + y, y - x
    i, j = np.floor(u / 200), np.floor(v / 200)
    label = ((i - j) % 10 + 10 * ((i + j) % 10)).astype(int)

    def block():
        return rng.random(100, dtype=np.float32)[label]

    # Lift a ribbon of painted grain between two flutes of the fallen drum.
    a = np.arange(376)
    stripe = np.asarray(STONE)[(454 + 0.442 * a + np.arange(33)[:, None]).astype(int), 438 + a]
    grain = stripe[:, :, :3].mean(axis=2).astype(np.float32)
    grain -= grain.mean(axis=1, keepdims=True)
    broad, cloud, fleck = wash(6), wash(24), wash(116)
    chip = wash(340)
    warp = 7 * wash(49) + 3 * fleck + chip
    p = np.where(block() < 0.5, u % 200, v % 200)
    q = ((u % 200 + v % 200) - p)
    p = np.where(block() < 0.5, p, 200 - p)
    sx = (p * 0.97 + block() * 150 + 1.7 * warp + 8 * cloud).astype(int).clip(0, 375)
    sy = (q * 0.13 + 3 + warp * 0.35).astype(int).clip(0, 32)
    cut = grain[sy, sx]
    # Thin discontinuous quartz threads on the edges of larger mineral blooms.
    z = wash(12) + 0.36 * wash(29) + 0.11 * wash(94) + 0.045 * chip + block() - 0.5
    quartz = (vein(z, 0.052) + 0.3 * vein(z - 0.16, 0.09)) * np.clip(cloud + 0.55, 0, 1)
    mica = vein(z + 0.12, 0.09) * np.clip(fleck + 0.35, 0, 1)
    tone = (17 * (block() - 0.5) + 5 * broad + 5 * cloud + 3.2 * fleck + 2.4 * chip
            + 0.45 * cut + 37 * quartz - 17 * mica)
    warm = 4 * wash(9) + 6 * block() + 9 * quartz
    # Small bevels catch light on the upper-left lip; no displaced tall edges.
    for coord in (u, v):
        joint = (coord + 100 + 0.26 * chip) % 200 - 100
        tone += 17 * vein(joint - 1.65, 1.05) - 34 * vein(joint, 0.85) - 7 * vein(joint + 1.7, 1.55)
    rgb = np.stack((144 + tone + warm, 163 + tone + 0.42 * warm, 186 + 0.93 * tone - warm), axis=2)
    Image.fromarray(np.rint(rgb).clip(0, 255).astype(np.uint8)).save(HERE / "base.png")


def lift(source, box, name, size, discard=()):
    piece = source.crop(box)
    if discard:
        ImageDraw.Draw(piece).polygon(discard, fill=(0, 0, 0, 0))
    piece.crop(piece.getbbox()).resize(size, Image.Resampling.LANCZOS).save(HERE / (name + ".png"))


def inlay():
    # Straighten the lower arc one column at a time; follow both painted edges.
    gold = np.asarray(GILT)
    ribbon = []
    for x in range(158, 1378):
        col = gold[:, x]
        ink = np.flatnonzero((col[:, 3] > 150) & (np.arange(len(col)) > 515))
        # At the right edge of the chain, keep only the lowest run (the arc).
        ink = ink[np.flatnonzero(np.diff(ink, prepend=-100) > 1)[-1]:]
        ribbon.append(col[np.linspace(ink[0], ink[-1], 36).round().astype(int), :3])
    ribbon = np.asarray(ribbon)
    y, x = (np.indices((1432, 1432), dtype=np.float32) + 0.5) / 4 - 4
    r = np.hypot(x, y)
    t = (np.arctan2(y, x) * (2 / np.pi) * (len(ribbon) - 1)).astype(int)
    band = ((r - 347.5) * 7.2).astype(int)
    quarter = Image.fromarray(ribbon[t.clip(0, len(ribbon) - 1), band.clip(0, 35)])
    inside = (r >= 347.5) & (r <= 352.5) & (x >= -0.5) & (y >= -0.5)
    quarter.putalpha(Image.fromarray(inside.astype(np.uint8) * 255))
    quarter.resize((358, 358), Image.Resampling.LANCZOS).save(HERE / "arc.png")
    lift(GILT, (591, 252, 944, 598), "star", (25, 25))
    lift(GILT, (1040, 300, 1395, 579), "chain", (50, 30), [(355, 174), (355, 279), (213, 279)])
    lift(STONE, (542, 671, 666, 741), "leaf", (23, 13), [(57, 0), (124, 0), (124, 36)])


if __name__ == "__main__":
    marble()
    inlay()
