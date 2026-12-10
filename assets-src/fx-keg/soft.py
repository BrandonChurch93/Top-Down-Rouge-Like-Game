"""
THE DEAD FUSE'S SOFT PUFF: the keg's older puff with its dark rim FEATHERED. MADE BY SCRIPT, NO TAKE.

THE LEAD'S RULING of Dec 6, 2026, 9:58 AM MT on the sheet of 9:40 AM MT (assets-src/fx-keg/trial_sheet.py): "ALL THREE cures together (the rim
feathered; each puff drawn twice and turning from under the flash; the grit as specks): YES, built once, red first, T53 ... YOUR QUESTION 1:
(ii): one frame more in land 1's pack, the keg untouched".

The sheet's stills drew a working pack in which the frame fx-keg/puff-2 had its alpha multiplied by a smooth rise from 0 at the picture's edge to 1
at FEATHER px of the PACK in (assets-src/fx-keg/rim_pack.py, `feather`: FEATHER 12, EDGE 8; the colours as they were). This script makes the same
picture as a frame of its own, `fx-keg/puff-soft`, from the part's own smoke/puff-2.png (cut3.py), at that file's size: the feather is the sheet's
12 px of the pack carried to the file's pixels by the two breadths (the file's, and the frame's in the pack as public/assets/la1/pack.json names it).
The keg's own puff-2 is not touched. Writes smoke/puff-soft.png and smoke/soft.json with what it measured; where the sheet's own working frame
still lies on this machine (out/work/pack_rim_feather/puff.png) it says how far the new frame, brought to the pack's size, lies from it.

  python3 assets-src/fx-keg/soft.py
"""
import hashlib, json, os, sys
import numpy as np
from PIL import Image
from scipy import ndimage as nd

HERE = os.path.dirname(os.path.abspath(__file__))
ROOT = os.path.dirname(os.path.dirname(HERE))
FROM, TO, FACTS = 'smoke/puff-2.png', 'smoke/puff-soft.png', 'smoke/soft.json'
FRAME = 'fx-keg/puff-2'
FEATHER_PACK_PX = 12   # the sheet's PICK (rim_pack.py, FEATHER), in px of the pack
EDGE = 8               # the sheet's (rim_pack.py, EDGE): alpha over which a pixel is of the picture (of 255)
SHEET_FRAME = 'out/work/pack_rim_feather/puff.png'


def smooth(t):
    t = np.clip(t, 0, 1)
    return t * t * (3 - 2 * t)


def to_pack(im, size):
    """The picture at the pack's size, colour scaled with its alpha (as cut3.py scales)."""
    a = np.asarray(im.convert('RGBA')).astype(np.float32) / 255.0
    pre = np.dstack([a[..., :3] * a[..., 3:4], a[..., 3:4]])
    ch = [np.asarray(Image.fromarray(pre[..., c], mode='F').resize(size, Image.LANCZOS)) for c in range(4)]
    return np.clip(ch[3], 0, 1) * 255


def main():
    pack = json.load(open(os.path.join(ROOT, 'public/assets/la1/pack.json')))
    if FRAME not in pack['frames']:
        sys.exit(f'soft.py: public/assets/la1/pack.json holds no {FRAME}')
    fw, fh = pack['frames'][FRAME]['w'], pack['frames'][FRAME]['h']
    src = Image.open(os.path.join(HERE, FROM)).convert('RGBA')
    px = np.asarray(src).astype(float)
    k = src.width / fw                                  # px of the file to a px of the pack
    feather = FEATHER_PACK_PX * k
    a = px[..., 3]
    d = nd.distance_transform_edt(np.pad(a > EDGE, 1))[1:-1, 1:-1]   # px from the picture's edge; the file's border is an edge
    out = px.copy()
    out[..., 3] = a * smooth(d / feather)
    im = Image.fromarray(np.clip(np.rint(out), 0, 255).astype(np.uint8), 'RGBA')
    assert (np.asarray(im)[..., :3] == np.asarray(src)[..., :3]).all(), 'a colour moved'
    assert (np.asarray(im)[..., 3] <= np.asarray(src)[..., 3]).all(), 'an alpha rose'
    moved = int((np.asarray(im)[..., 3] != np.asarray(src)[..., 3]).sum())
    assert moved > 0
    im.save(os.path.join(HERE, TO), optimize=True)
    data = open(os.path.join(HERE, TO), 'rb').read()
    said = {
        'made': 'assets-src/fx-keg/soft.py; MADE BY SCRIPT, NO TAKE', 'from': FROM, 'fromSha256': hashlib.sha256(open(os.path.join(HERE, FROM), 'rb').read()).hexdigest(),
        'file': TO, 'size': [im.width, im.height], 'bytes': len(data), 'sha256': hashlib.sha256(data).hexdigest(),
        'thePacksFrameOfThePuff': [fw, fh], 'pxOfTheFileToAPxOfThePack': round(k, 4), 'featherPxOfThePack': FEATHER_PACK_PX, 'featherPxOfTheFile': round(feather, 2), 'edgeAlpha': EDGE,
        'coloursMoved': 0, 'pixelsWhoseAlphaFell': moved, 'ofPaintedPixels': int((a > 0).sum()),
        'meanAlphaOfThePaintBefore': round(float(a[a > 0].mean()), 2), 'meanAlphaOfThePaintAfter': round(float(out[..., 3][a > 0].mean()), 2),
    }
    sheet = os.path.join(ROOT, SHEET_FRAME)
    if os.path.exists(sheet):
        was = np.asarray(Image.open(sheet).convert('RGBA')).astype(float)[..., 3]
        if was.shape == (fh, fw):
            now = to_pack(im, (fw, fh))
            said['againstTheSheetsWorkingFrame'] = {'file': SHEET_FRAME, 'how': 'the new frame brought to the pack\'s size by this script (Lanczos, colour with its alpha), NOT by the packer: alpha against alpha, of 255',
                                                   'meanDifference': round(float(np.abs(now - was).mean()), 2), 'largestDifference': round(float(np.abs(now - was).max()), 1),
                                                   'pixelsMoreThan16Apart': int((np.abs(now - was) > 16).sum()), 'ofPixels': fw * fh}
    json.dump(said, open(os.path.join(HERE, FACTS), 'w'), indent=1)
    open(os.path.join(HERE, FACTS), 'a').write('\n')
    print(json.dumps(said, indent=1))


if __name__ == '__main__':
    main()
