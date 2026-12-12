"""A LEAF OF A MEASURE, no sheet of looks: WHERE the one method (flash_guide.py) marks blocks over the web guide's bar in the worst second of
the stretch a stored ride chose by the hits on the knight (still.mjs --busiestby riderHit), at Flashing on and, beside it, with the scene's
Reduce Motion on. It PROVES before it writes: the two sets of marks are counted against each other (in both, in one alone), and the two
drawn panels are not equal pixel for pixel. The marks of the second panel are laid on the SAME stored picture as the first (one picture of
the second was stored, of Flashing on): said on the leaf.

  python3 assets-src/fx-flare/hit_leaf.py --folder out/work/guide-hit --window wide --a on --b on-reduce --main <sha of main> --head <sha>
"""
import argparse
import io
import json
import sys
from pathlib import Path

import numpy as np
from PIL import Image, ImageDraw, ImageFont

HERE = Path(__file__).resolve().parent
ROOT = HERE.parents[1]
sys.path.insert(0, str(HERE))
import flash_guide as G  # noqa: E402

CAP_B = 3_000_000           # the lead's cap of a proof picture
BG, INK, DIM = (22, 22, 28), (240, 240, 240), (176, 176, 184)
MARK = (0, 255, 255)
GUARD = ('A working look under the guard: no painted look is called finished or judged before Brandon has approved the look sample, '
         'Borderland Keep level 1.')


def die(why):
    print('hit leaf: ' + why, file=sys.stderr)
    sys.exit(1)


def font(size, bold=False):
    for f in ('/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf' if bold else '/usr/share/fonts/truetype/dejavu/DejaVuSans.ttf',):
        if Path(f).is_file():
            return ImageFont.truetype(f, size)
    return ImageFont.load_default()


def wrap(d, text, f, width):
    out, line = [], ''
    for word in text.split(' '):
        t = (line + ' ' + word).strip()
        if d.textlength(t, font=f) <= width or not line:
            line = t
        else:
            out.append(line)
            line = word
    return out + [line]


def worst(folder, word, window):
    facts, S, w = G.load(folder, word, window)
    scale, block = w['scale'], facts['blockPx']
    fw, fh = G.FIELD_CSS[0] * scale, G.FIELD_CSS[1] * scale
    safe = round(fw * fh * G.QUARTER)
    got = G.count(G.lum(S), G.hz(), block, fw, fh, safe, scale)
    return facts, w, block, (fw, fh), safe, got


def field_at(mask, block, fw, fh):
    """Where the field that holds the most px of `mask` lies (its left, top in px) and how many px it holds (scale 1 windows and whole px)."""
    m = np.repeat(np.repeat(mask.astype(np.int32), block, 0), block, 1)
    fh, fw = min(fh, m.shape[0]), min(fw, m.shape[1])
    s = np.zeros((m.shape[0] + 1, m.shape[1] + 1), np.int64)
    s[1:, 1:] = m.cumsum(0).cumsum(1)
    box = s[fh:, fw:] - s[:-fh, fw:] - s[fh:, :-fw] + s[:-fh, :-fw]
    y, x = np.unravel_index(int(box.argmax()), box.shape)
    return int(x), int(y), int(box.max())


def marked(picture, mask, block, field=None):
    im = picture.copy()
    d = ImageDraw.Draw(im)
    ys, xs = np.nonzero(mask)
    for y, x in zip(ys, xs):
        d.rectangle([x * block, y * block, x * block + block - 1, y * block + block - 1], outline=MARK, width=2)
    if field:
        d.rectangle(field, outline=(255, 255, 255), width=3)
    return im


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument('--folder', required=True)
    ap.add_argument('--window', default='wide')
    ap.add_argument('--a', default='on')
    ap.add_argument('--b', default='on-reduce')
    ap.add_argument('--main', required=True)
    ap.add_argument('--head', required=True)
    ap.add_argument('--out', default=str(HERE / 'proof'))
    a = ap.parse_args()
    folder = ROOT / a.folder
    fa, w, block, (fw, fh), safe, ga = worst(folder, a.a, a.window)
    fb, _, _, _, _, gb = worst(folder, a.b, a.window)
    if w['scale'] != 1:
        die('this leaf is of a window whose CSS px is its own px (the computer)')
    if fa['steps'] != fb['steps']:
        die('the two runs are not of the same steps')
    s = ga['thatSecond']
    ma, mb = ga['over'][s], gb['over'][s]
    both, only_a, only_b = int((ma & mb).sum()), int((ma & ~mb).sum()), int((~ma & mb).sum())
    inside = [c for c in fa.get('control') or [] if s <= c['i'] < s + G.hz()]
    if not inside:
        die('no stored picture lies in the worst second')
    c = inside[0]
    pic = Image.open(ROOT / c['file']).convert('RGB')
    if pic.size != (w['width'], w['height']):
        die('the stored picture is not the window\'s size')
    x, y, held_a = field_at(ma, block, fw, fh)
    _, _, held_b = field_at(mb, block, fw, fh)
    if held_a != ga['pxOverInOneSecondInOneField']:
        die(f'the field found holds {held_a} px, the tool said {ga["pxOverInOneSecondInOneField"]}')
    box = (x, y, x + fw - 1, y + fh - 1)
    A, B = marked(pic, ma, block, box), marked(pic, mb, block)
    if np.array_equal(np.asarray(A), np.asarray(B)) or (only_a == 0 and only_b == 0):
        die('the two panels are equal: nothing is shown by setting them side by side')
    half = (w['width'] // 2, w['height'] // 2)
    small = [im.resize(half, Image.LANCZOS) for im in (A, B)]
    close = marked(pic, ma, block).crop((x, y, x + fw, y + fh)).resize((fw * 2, fh * 2), Image.NEAREST)
    bare = pic.crop((x, y, x + fw, y + fh)).resize((fw * 2, fh * 2), Image.NEAREST)
    step = fa['steps'][s]
    share = lambda px: round(px / safe, 3)   # noqa: E731
    name = (f'Dusk Knight - Working - Where the flash measure marks at a hit on the knight, the computer, Land 1 level 1, '
            f'{a.head[:8]} - main {a.main[:8]}')
    head = [
        f'A LEAF OF A MEASURE, no sheet of looks. THE ONE METHOD (assets-src/fx-flare/flash_guide.py; the web guide\'s terms, NOT a rule of this game: the lead, Dec 11, 12:27 AM) on the stored ride {fa.get("replay")}, '
        f'the {len(fa["steps"])} steps in a row with the most hits on the knight (chosen by the ride: still.mjs --busiestby riderHit), steps {fa["steps"][0]} to {fa["steps"][-1]}.',
        f'MARKED: each block of {G.BLOCK_CSS} CSS px that flashes more than {G.OVER} times within the one second from step {step} (BY THE PLACE). The white box is the guide\'s field of {fw} by {fh} CSS px laid where it holds the most.',
        f'MEASURED by the tool on the blocks of every drawn picture: LEFT, Flashing on: {int(ma.sum())} blocks = {int(ma.sum()) * block * block} px over the window, {held_a} px in one field = {share(held_a)} of the guide\'s quarter of a field. '
        f'RIGHT, the same steps with the scene\'s Reduce Motion ON (no shake): {int(mb.sum())} blocks, {held_b} px in one field = {share(held_b)}. In both sets {both} blocks; at Flashing on alone {only_a}; with Reduce Motion alone {only_b}. '
        f'The two panels are NOT equal pixel for pixel.',
        f'WHAT IT SAYS: on this ride the count is over the guide\'s bar by the place WITH THE SHAKE OFF as with it on (and at Flashing reduced and off: the records). What is marked is what the game\'s ordinary motion does to a block of {G.BLOCK_CSS} CSS px: '
        f'SEEN, the crowd of dark bodies crossing bright grass and the ground\'s detail travelling under the view. At blocks twice as wide the same second reads '
        f'{share(G.count(G.lum(G.coarser(G.load(folder, a.a, a.window)[1], 2)), G.hz(), block * 2, fw, fh, safe, 1)["pxOverInOneSecondInOneField"])}; by the moment no large flash is counted ({ga["largeFlashesInASecond"]}).',
        f'SAID PLAINLY: both sets of marks are laid on ONE stored picture, of Flashing on, step {fa["steps"][c["i"]]} (the one stored in that second); a mark is a place of the SCREEN during the second, not a thing on this picture.',
        G.LINE, GUARD,
    ]
    f, fbold, ft = font(15), font(15, True), font(21, True)
    pad, gap = 22, 14
    width = max(small[0].width * 2 + gap, close.width * 2 + gap) + 2 * pad
    probe = ImageDraw.Draw(Image.new('RGB', (8, 8)))
    lines = [l for h in head for l in wrap(probe, h, f, width - 2 * pad)]
    height = pad + 30 + 20 * len(lines) + 10 + 26 + small[0].height + 24 + gap + 26 + close.height + 24 + pad
    im = Image.new('RGB', (width, height), BG)
    d = ImageDraw.Draw(im)
    yy = pad
    d.text((pad, yy), name, font=ft, fill=INK)
    yy += 30
    for l in lines:
        d.text((pad, yy), l, font=f, fill=DIM)
        yy += 20
    yy += 10
    d.text((pad, yy), f'THE WINDOW, {w["width"]}x{w["height"]}, each at 50 percent of its file', font=fbold, fill=INK)
    yy += 26
    for k, (p, capt) in enumerate(zip(small, (f'Flashing on: {int(ma.sum())} blocks marked', f'the scene\'s Reduce Motion on: {int(mb.sum())} blocks marked (laid on the same picture)'))):
        im.paste(p, (pad + k * (p.width + gap), yy))
        d.text((pad + k * (p.width + gap), yy + p.height + 4), capt, font=f, fill=DIM)
    yy += small[0].height + 24 + gap
    d.text((pad, yy), f'THE FIELD THAT HOLDS THE MOST, at 200 percent (each pixel of the file twice as wide): bare, and with the marks of Flashing on', font=fbold, fill=INK)
    yy += 26
    for k, (p, capt) in enumerate(zip((bare, close), ('the stored picture', f'{held_a} px of marked blocks in this field'))):
        im.paste(p, (pad + k * (p.width + gap), yy))
        d.text((pad + k * (p.width + gap), yy + p.height + 4), capt, font=f, fill=DIM)
    out = Path(a.out)
    out.mkdir(parents=True, exist_ok=True)
    for ext, kw in (('png', {'optimize': True}), ('jpg', {'quality': 92, 'subsampling': 0}), ('jpg', {'quality': 88, 'subsampling': 0}), ('jpg', {'quality': 84})):
        b = io.BytesIO()
        im.save(b, 'PNG' if ext == 'png' else 'JPEG', **kw)
        if len(b.getvalue()) <= CAP_B:
            path = out / f'{name} - {im.width}x{im.height}.{ext}'
            if path.exists():
                die(f'{path.name} stands already: a leaf mailed is never written over')
            path.write_bytes(b.getvalue())
            print(json.dumps({'leaf': path.name, 'bytes': len(b.getvalue()), 'theSecondBeginsAtStep': step, 'blocks': [int(ma.sum()), int(mb.sum())],
                              'inBoth': both, 'onlyA': only_a, 'onlyB': only_b, 'inOneField_px': [held_a, held_b], 'share': [share(held_a), share(held_b)],
                              'fieldAt': [x, y]}))
            return
    die('over the cap in every form tried')


if __name__ == '__main__':
    main()
