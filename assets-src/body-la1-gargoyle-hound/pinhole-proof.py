#!/usr/bin/env python3
"""The proof of the pinholes' cure, before and after (proof/): one sheet, old left and new right.

    python3 assets-src/body-la1-gargoyle-hound/pinhole-proof.py <rev before the cure>

Both stills are the committed still of the level, wide window, painted (proof/Dusk Knight - Gargoyle Hound
painted in the level wide second ...png, a still of the game's window made by level-proof.py): the old one is
read out of git at the rev given (BODY ROWS ce08d112 for the sheet that is committed), the new one from this
tree. The sheet shows the place where the most pixels changed: on top at 100 percent, under it the densest part
of that place at 400 percent (nearest pixel).

The lead's rule of Dec 3, 2026, 11:34 PM MT: a sheet of two states proves that its stills differ before it is
written. Both pairs of cuts (100 percent and 400 percent) go through body-common/differ.py's must_differ, which
prints the measure and stops this script when a pair is one picture; the whole stills are measured too.

No size of the game is typed here: the cuts' sizes are sizes of this sheet, a third of the wide window's
sides and a quarter of that; SEEN (differ.py) is a level of a picture's channel.
"""
import glob, io, os, subprocess, sys
import numpy as np
from PIL import Image
from scipy import ndimage

HERE = os.path.dirname(os.path.abspath(__file__))
ROOT = os.path.abspath(os.path.join(HERE, '..', '..'))
sys.path.insert(0, os.path.join(HERE, '..', 'body-common'))
import differ  # noqa: E402
import sheet as S  # noqa: E402  (the legend on the picture)

PROOF = os.path.join(HERE, 'proof')
STILL = 'Dusk Knight - Gargoyle Hound painted in the level wide second *.png'
THIRD, QUARTER, GAP, DARK = 3, 4, 8, (20, 20, 20)


def densest(mask, w, h):
    """The top left of the w by h window of `mask` that holds the most of it."""
    dens = ndimage.uniform_filter(mask, size=(h, w), mode='constant')
    cy, cx = np.unravel_index(np.argmax(dens), dens.shape)
    return int(min(max(cx - w // 2, 0), mask.shape[1] - w)), int(min(max(cy - h // 2, 0), mask.shape[0] - h))


def main():
    rev = sys.argv[1]
    found = glob.glob(os.path.join(PROOF, STILL))
    if len(found) != 1:
        raise SystemExit(f'proof/ holds {len(found)} stills named "{STILL}": one is wanted')
    rel = os.path.relpath(found[0], ROOT)
    blob = subprocess.run(['git', 'show', f'{rev}:{rel}'], cwd=ROOT, capture_output=True)
    if blob.returncode != 0:
        raise SystemExit(f'{rev} holds no {rel}')
    old, new = Image.open(io.BytesIO(blob.stdout)).convert('RGB'), Image.open(found[0]).convert('RGB')
    differ.must_differ(old, new, f'Gargoyle Hound, wide, the whole still at {rev} and in this tree')
    d = (np.abs(np.asarray(old, dtype=np.int16) - np.asarray(new, dtype=np.int16)).max(axis=2) > differ.SEEN).astype(float)
    W, H = old.width // THIRD, old.height // THIRD
    x0, y0 = densest(d, W, H)
    w, h = W // QUARTER, H // QUARTER
    sx, sy = densest(d[y0:y0 + H, x0:x0 + W], w, h)
    u0, v0 = x0 + sx, y0 + sy
    cuts = [(im.crop((x0, y0, x0 + W, y0 + H)), im.crop((u0, v0, u0 + w, v0 + h))) for im in (old, new)]
    differ.must_differ(cuts[0][0], cuts[1][0], f'Gargoyle Hound, wide, the cut at 100 percent ({W}x{H} at {x0},{y0}), old and new')
    differ.must_differ(cuts[0][1], cuts[1][1], f'Gargoyle Hound, wide, the cut shown at 400 percent ({w}x{h} at {u0},{v0}), old and new')
    sheet = Image.new('RGB', (2 * W + GAP, 2 * H + GAP), DARK)
    for k, (full, part) in enumerate(cuts):
        sheet.paste(full, (k * (W + GAP), 0))
        sheet.paste(part.resize((W, H), Image.NEAREST), (k * (W + GAP), H + GAP))
    second = os.path.basename(found[0]).split(' second ')[1].split(' - ')[0]
    what = f'Gargoyle Hound in the level wide before and after the pinholes lost their outline pair, 100 percent over 400 percent, old left and new right, second {second}'
    for stale in glob.glob(os.path.join(PROOF, 'Dusk Knight - Gargoyle Hound in the level wide before and after the pinholes*')):
        os.remove(stale)
    old_sha = subprocess.run(['git', 'rev-parse', rev], cwd=ROOT, capture_output=True, text=True).stdout.strip()
    sheet = S.legend(sheet, what, [
        f"LEFT COLUMN, before: the game's own wide window in the level as committed at {old_sha} (read out of git). RIGHT COLUMN, after: the same still as it stands in this tree: the same second of the same seed, the pinholes of a key no longer ringed by the outline pair.",
        f"TOP ROW: the place where the two stills part most ({W}x{H} px at {x0},{y0}) at 100 percent. BOTTOM ROW: its densest part ({w}x{h} px at {u0},{v0}) at 400 percent, nearest pixel.",
        'MEASURED before this sheet was written (body-common/differ.py): left and right are not one picture, in the whole still, in the cut at 100 percent and in the part shown at 400 percent. At 100 percent the cure is hard to see: look for the small pale loops between the legs in the bottom row.',
        "BUILT: both columns are the game's own window; the knight is the scene's stand-in, the marks and bars are the scene's.",
    ])
    path = os.path.join(PROOF, f'Dusk Knight - {what} - {sheet.width}x{sheet.height}.jpg')
    sheet.save(path, quality=92)
    print(f'{os.path.basename(path)}  {os.path.getsize(path)} bytes')


if __name__ == '__main__':
    main()
