#!/usr/bin/env python3
"""THE GREATSWORD'S CUT WITH FLASHING ON, BEFORE BESIDE AFTER ITS TAMING, IN MOTION: ONE FILM (row O2983 (a); the lead's fx174 (2) (d) of Dec 13, 2026,
"a film where the look changes in motion").

WHAT IT SHOWS AND WHAT NOT: no film of the game at its own sharpness. The two measuring runs of the row (the Greatsword alone, the computer's window,
Flashing on, the same steps of the same stored ride) left, for every picture, the mean linear R, G, B of each block of 10 CSS px AS DRAWN
(assets-src/fx-flare/flash_guide.py, `load`). This script lays those blocks back as moving pictures, a tenth as sharp as the game, about the window's
middle where the knight rides: the run BEFORE the taming on the left, the run AFTER it on the right, step for step, at a quarter of the game's speed.

IT PROVES THE TWO DIFFER BEFORE IT WRITES: it counts, picture by picture, the blocks of the crop whose relative luminance differs by more than EPS
between the two runs; where none differs in any picture it writes nothing and exits 1.

    python3 -B assets-src/fx-greatsword/tame_film.py
Reads out/work/m3-o2983/guide-{a2-sword-alone,a4-sword-alone-tamed}-wide.{json,f32}. Writes ONE file under out/work/o2983-eye/film/ (the ignored out
folder: no film is committed), its size in its name; removes nothing. Starts ffmpeg once; no browser, no node. No number of the game is typed: the
steps a second are read by name (flash_guide.hz).
"""
import pathlib
import subprocess
import sys

import numpy as np
from PIL import Image, ImageDraw, ImageFont

ROOT = pathlib.Path(__file__).resolve().parents[2]
sys.path.insert(0, str(ROOT / 'assets-src/fx-flare'))
import flash_guide as G  # noqa: E402

FOLDER = ROOT / 'out/work/m3-o2983'
OUT = ROOT / 'out/work/o2983-eye/film'
BEFORE, AFTER = 'a2-sword-alone', 'a4-sword-alone-tamed'
# The film's own measures, none of the game's: the half sides of the crop in blocks, the enlargement, how many times slower than the game it runs, the
# least difference of relative luminance that counts, the margins.
HALF_ROWS, HALF_COLS, ZOOM, SLOWER, EPS = 26, 30, 6, 4, 0.02
GAP, PAD, TEXT_H = 12, 14, 20
FONT = '/usr/share/fonts/truetype/dejavu/DejaVuSans.ttf'
INK, PAPER = (232, 232, 232), (18, 18, 20)


def shown(S):
    """Linear R, G, B of the blocks to the bytes of a picture (the sRGB curve of flash_guide.py, turned about)."""
    a = np.clip(S[..., :3], 0, 1)
    return (np.where(a <= G.KNEE / G.SLOPE, a * G.SLOPE, G.DIV * a ** (1 / G.POW) - G.OFF) * 255 + 0.5).astype(np.uint8)


def lines(t, first, per, tw, W):
    """The head lines of picture t, each with its place and the room it may fill: two over the whole width, one over each pane. (The first make
    laid the left pane's head across the right pane's and cut the second line at the edge: floor reader 2's eye, Dec 13, 2026.)"""
    return (((PAD, PAD), 'WORKING, not approved. The Greatsword alone, Flashing on, the same steps of one ride.', W - 2 * PAD),
            ((PAD, PAD + TEXT_H), f'Blocks of 10 px, a tenth as sharp as the game; a quarter speed. Step {first + t}: {int(per[t])} blocks differ.', W - 2 * PAD),
            ((PAD, PAD + 2 * TEXT_H), 'BEFORE the taming', tw),
            ((PAD + tw + GAP, PAD + 2 * TEXT_H), 'AFTER the taming', tw))


def main():
    fb, Sb, _ = G.load(FOLDER, BEFORE, 'wide')
    fa, Sa, _ = G.load(FOLDER, AFTER, 'wide')
    for k in ('fromStep', 'pictures', 'replay', 'flashing', 'calm', 'mutedShapes', 'screenShakePct', 'rows', 'cols'):
        if fb[k] != fa[k]:
            G.die(f'the two runs are not of the same words: {k} is {fb[k]} before and {fa[k]} after')
    rows, cols, n = fb['rows'], fb['cols'], fb['pictures']
    r0, r1, c0, c1 = rows // 2 - HALF_ROWS, rows // 2 + HALF_ROWS, cols // 2 - HALF_COLS, cols // 2 + HALF_COLS
    d = np.abs(G.lum(Sa[..., :3]) - G.lum(Sb[..., :3]))[:, r0:r1, c0:c1] > EPS
    per = d.reshape(n, -1).sum(1)
    differing = [int(t) for t in np.nonzero(per)[0]]
    print(f'tame film: of {n} pictures the two runs differ in the crop (a block by more than {EPS} of relative luminance) in {len(differing)}: the most blocks on one picture {int(per.max())}')
    if not differing:
        G.die('NO picture differs between the two runs in the crop: no film is written')
    th, tw = (r1 - r0) * ZOOM, (c1 - c0) * ZOOM
    W, H = PAD + tw + GAP + tw + PAD, PAD + 3 * TEXT_H + th + PAD
    W, H = W + W % 2, H + H % 2
    f14 = ImageFont.truetype(FONT, 14)
    per_second = G.hz() // SLOWER
    OUT.mkdir(parents=True, exist_ok=True)
    out = OUT / f'Dusk Knight - WORKING the Greatswords cut with Flashing on before beside after its taming, the measures blocks of 10 px, a quarter speed, its head lines apart, wide - {W}x{H}.mp4'
    if out.exists():
        G.die(f'{out.relative_to(ROOT)} stands already: nothing is written over')
    probe = ImageDraw.Draw(Image.new('RGB', (W, H), PAPER))
    for t in range(n):
        for _, words, room in lines(t, fb['fromStep'], per, tw, W):
            if probe.textlength(words, f14) > room:
                G.die(f'a head line is wider than its room ({room} px) at picture {t}: "{words}": no film is written')
    enc = subprocess.Popen(['ffmpeg', '-n', '-loglevel', 'error', '-f', 'rawvideo', '-pix_fmt', 'rgb24', '-s', f'{W}x{H}', '-r', str(per_second), '-i', '-',
                            '-c:v', 'libx264', '-crf', '14', '-pix_fmt', 'yuv420p', str(out)], stdin=subprocess.PIPE)
    pb, pa = shown(Sb), shown(Sa)
    for t in range(n):
        frame = Image.new('RGB', (W, H), PAPER)
        g = ImageDraw.Draw(frame)
        for at, words, _ in lines(t, fb['fromStep'], per, tw, W):
            g.text(at, words, INK, f14)
        for j, p in enumerate((pb[t, r0:r1, c0:c1], pa[t, r0:r1, c0:c1])):
            frame.paste(Image.fromarray(np.kron(p, np.ones((ZOOM, ZOOM, 1), np.uint8))), (PAD + j * (tw + GAP), PAD + 3 * TEXT_H))
        enc.stdin.write(frame.tobytes())
    enc.stdin.close()
    if enc.wait() != 0:
        G.die('ffmpeg failed')
    print(f'tame film: {out.relative_to(ROOT)}: {W}x{H}, {n} pictures at {per_second} a second, {out.stat().st_size} B')


if __name__ == '__main__':
    main()
