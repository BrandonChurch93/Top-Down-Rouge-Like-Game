"""
THE DEAD FUSE'S PUFF WITH ITS DARK RIM TAKEN OFF OR FEATHERED: WORKING PACKS FOR A SHEET, NOTHING BUILT (the lead's order (d) of Dec 6, 2026,
8:37 AM MT: "ON A SHEET ONLY, nothing built: the puff with its dark rim taken off or feathered, beside the build, on the grass at 100 and 300
percent, the marks painter's read-through measured on each. No take is needed for any of this").

It copies a working pack (out/work/pack_now/assets, the pack the stills draw; hard links, the one sheet written anew) and changes the pixels of
ONE frame, fx-keg/puff-2, in the copy's sheet, in the frame's own box, by script. No take; no file of the repo, no pack of the game, no part.json
and no piece is written. The frame keeps its box, so no frame more and no byte more of picture memory.

  off      THE RIM TAKEN OFF: the colour of every pixel nearer the picture's edge than RIM px is drawn toward the smoke's own colour further in
           (the mean of the pixels at RIM px or deeper, spread outward by a soft mean), wholly at the edge and not at all at RIM px. The
           picture's shape (its alpha) stays as it is.
  feather  THE RIM FEATHERED: the picture's alpha times a smooth rise from 0 at the edge to 1 at FEATHER px in. The colours stay.
  both     the two together.

RIM and FEATHER are PICKS of this sheet, in the pack's own pixels: the dark rim is MEASURED below as the band where the picture is darker than
its own inside.  Run from the repo's root:  python3 assets-src/fx-keg/rim_pack.py
"""
import json, os, shutil, subprocess, sys, hashlib
import numpy as np
from PIL import Image
from scipy import ndimage as nd

SRC = 'out/work/pack_now/assets'
FRAME = 'fx-keg/puff-2'
RIM = 8        # px of the pack: PICK, see the measure printed
FEATHER = 12   # px of the pack: PICK
EDGE = 8       # alpha over which a pixel is of the picture (of 255)


def smooth(t):
    t = np.clip(t, 0, 1)
    return t * t * (3 - 2 * t)


def variants(px):
    """px: the frame's RGBA as floats. Gives {name: RGBA}, and the measure of the rim."""
    a = px[..., 3]
    inside = np.pad(a > EDGE, 1)
    d = nd.distance_transform_edt(inside)[1:-1, 1:-1]          # px from the picture's edge (the frame's border counts as an edge)
    light = px[..., :3].mean(-1)
    rows = []
    for lo, hi in ((0.5, 2), (2, 4), (4, 6), (6, 8), (8, 12), (12, 18), (18, 30), (30, 200)):
        m = (d >= lo) & (d < hi)
        if m.any(): rows.append({'fromPx': lo, 'toPx': hi, 'pixels': int(m.sum()), 'lightness': round(float(light[m].mean()), 1), 'alpha': round(float(a[m].mean()), 1)})
    # the smoke's own colour further in, spread outward: a normalised soft mean of the pixels at RIM px or deeper
    deep = (d >= RIM).astype(float)
    sig = RIM
    den = nd.gaussian_filter(deep, sig) + 1e-9
    own = np.stack([nd.gaussian_filter(px[..., c] * deep, sig) / den for c in range(3)], -1)
    w = (1 - smooth(d / RIM))[..., None] * (d > 0)[..., None]
    off = px.copy(); off[..., :3] = px[..., :3] * (1 - w) + own * w
    fea = px.copy(); fea[..., 3] = a * smooth(d / FEATHER)
    both = off.copy(); both[..., 3] = fea[..., 3]
    return {'off': off, 'feather': fea, 'both': both}, rows


def main():
    pack = json.load(open(f'{SRC}/la1/pack.json'))
    f = pack['frames'][FRAME]
    sheet = [s for s in os.listdir(f'{SRC}/la1') if s.endswith(f"-{f['sheet']}.png")]
    assert len(sheet) == 1, sheet
    sheet = sheet[0]
    base = Image.open(f'{SRC}/la1/{sheet}').convert('RGBA')
    box = (f['x'], f['y'], f['x'] + f['w'], f['y'] + f['h'])
    px = np.asarray(base.crop(box)).astype(float)
    made, rows = variants(px)
    facts = {'made': 'assets-src/fx-keg/rim_pack.py; no take; working packs alone', 'from': SRC, 'frame': FRAME, 'sheet': f'la1/{sheet}', 'box': box,
             'rimPx': RIM, 'featherPx': FEATHER, 'theBuiltPictureByDepth': rows, 'packs': {}}
    for name, v in made.items():
        out = f'out/work/pack_rim_{name}'
        if os.path.exists(out): shutil.rmtree(out)
        os.makedirs(out)
        subprocess.check_call(['cp', '-al', SRC, f'{out}/assets'])
        im = base.copy()
        im.paste(Image.fromarray(np.clip(np.rint(v), 0, 255).astype(np.uint8), 'RGBA'), box[:2])
        # outside the frame's box not one pixel moves
        a0, a1 = np.asarray(base), np.asarray(im)
        mask = np.ones(a0.shape[:2], bool); mask[box[1]:box[3], box[0]:box[2]] = False
        assert (a0[mask] == a1[mask]).all()
        moved = int((a0[~mask].reshape(-1, 4) != a1[~mask].reshape(-1, 4)).any(-1).sum()); assert moved > 0
        p = f'{out}/assets/la1/{sheet}'
        os.remove(p)                      # the hard link, not the pack it was copied from
        im.save(p)
        assert hashlib.sha256(open(f'{SRC}/la1/{sheet}', 'rb').read()).hexdigest() != hashlib.sha256(open(p, 'rb').read()).hexdigest()
        facts['packs'][name] = {'dir': f'{out}/assets', 'pixelsOfTheFrameMoved': moved, 'ofPixels': f['w'] * f['h']}
        Image.fromarray(np.clip(np.rint(v), 0, 255).astype(np.uint8), 'RGBA').save(f'out/work/pack_rim_{name}/puff.png')
    base.crop(box).save('out/work/pack_rim_build_puff.png')
    json.dump(facts, open('out/work/pack_rim.json', 'w'), indent=1)
    print(json.dumps(facts, indent=1))


if __name__ == '__main__':
    main()
