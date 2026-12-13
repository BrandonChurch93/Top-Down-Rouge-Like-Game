#!/usr/bin/env python3
"""THE DEATH'S LAST KEY, BEFORE AND AFTER ITS LOOSE COINS ARE TAKEN OUT BY THE CUT (row O1497 of the list, `the last
keys hanging coins`; keys.json, layers.baked.looseTakenOut).

  python3 assets-src/body-la1-fox-plunder-rider/last-key-sheet.py      from the repo's root, after cut-keys.py and derive.py

It sets two stills side by side: the last key of the part's set `death` with its edge as the sha named in
last-key-sheet.json holds it (read by `git show`), and as this tree holds it. A row a size: the wide window and the
upright phone at 100 percent (the px a L of the record of the death's own sheet), the wide window enlarged, and the
wide window with both faded, as the key fades to the fall's end.
IT PROVES THAT THE STILLS DIFFER, and how, before it writes a pixel; it stops otherwise:
  - the two keys are not one picture, and neither are the two edges;
  - every pixel the after holds is the before's own pixel, unchanged (the body did not move and was not repainted);
  - the pixels the before holds and the after does not are whole pieces of the before's paint, none of them the body.
What it draws is the key over its edge on a flat ground (last-key-sheet.json, `ground`): NOT the game's own draw. The
game's pack holds the old key until the sheets' builder packs again.
It writes the sheet (JPEG) and proof/last-key-sheet.json, its record. It changes no picture of the part.
"""
import hashlib, io, json, os, re, subprocess, sys
import numpy as np
from PIL import Image, ImageDraw, ImageFont
from scipy import ndimage


def _removes_nothing(path, *args, **kwargs):
    """THIS SCRIPT REMOVES NO FILE AND NO FOLDER (the prober's word of Dec 12, 2026, 9:46 PM MT; the lead's knp10 (2) of
    10:11 PM MT): where it removed one before, it now stops and names it. A COARSE STOP, set by one turning over all the
    painter's scripts and not yet read for this script alone: it is turned finer when this script is next needed."""
    import os as _os
    if _os.path.lexists(path):
        raise SystemExit(f'this script removes nothing: {path} lies there, in its way; it is moved by hand, on its owner\'s word, and never by this script')


HERE = os.path.dirname(os.path.abspath(__file__))
ROOT = os.path.dirname(os.path.dirname(HERE))
REL = os.path.relpath(HERE, ROOT)


def stop(why):
    print('STOPPED, nothing written:', why, file=sys.stderr)
    sys.exit(1)


def font(size, bold=False):
    path = '/usr/share/fonts/truetype/dejavu/DejaVuSans%s.ttf' % ('-Bold' if bold else '')
    return ImageFont.truetype(path, size) if os.path.exists(path) else ImageFont.load_default()


def then(sha, rel):
    """A file of the part as a sha holds it."""
    got = subprocess.run(['git', 'show', f'{sha}:{REL}/{rel}'], cwd=ROOT, capture_output=True, env={**os.environ, 'GIT_NO_LAZY_FETCH': '1'})
    if got.returncode != 0:
        stop(f'{sha} holds no {REL}/{rel}: {got.stderr.decode().strip()}')
    return got.stdout


def main():
    pick = json.load(open(os.path.join(HERE, 'last-key-sheet.json')))
    part = json.load(open(os.path.join(HERE, 'part.json')))
    names = [n for look in part['looks'] for n in look['sets'].get(pick['set'], [])]
    if not names:
        stop(f"part.json names no set {pick['set']}")
    key = names[-1]
    files = {f['name']: f['file'] for f in part['frames']}
    paint_over = int(re.search(r'^ALPHA_MIN\s*=\s*(\d+)', open(os.path.join(HERE, 'cut-keys.py')).read(), re.M).group(1))
    sizes = json.load(open(os.path.join(HERE, pick['sizesFrom'])))['windows']

    raw = {'before': {}, 'after': {}}
    for what in (key, 'edge-' + key):
        raw['before'][what] = then(pick['before'], files[what])
        raw['after'][what] = open(os.path.join(HERE, files[what]), 'rb').read()
        if raw['before'][what] == raw['after'][what]:
            stop(f"{files[what]} is the same file here as at {pick['before']}: there is no after to show")
    pic = {when: {what: np.asarray(Image.open(io.BytesIO(b)).convert('RGBA')) for what, b in d.items()} for when, d in raw.items()}
    was, now = pic['before'][key], pic['after'][key]
    if was.shape != now.shape:
        stop('the two keys are not of one canvas')
    # THE PROOF
    differ = (was != now).any(-1)
    if not differ.any():
        stop('the two keys are one picture')
    if not (pic['before']['edge-' + key] != pic['after']['edge-' + key]).any():
        stop('the two edges are one picture')
    held = now[..., 3] > 0
    if (was[held] != now[held]).any():
        stop('a pixel the after holds is not the before\'s own: the body moved or was repainted')
    lab, k = ndimage.label(was[..., 3] > paint_over)
    count = ndimage.sum(was[..., 3] > paint_over, lab, range(1, k + 1))
    body = 1 + int(np.argmax(count))
    gone = sorted({int(i) for i in np.unique(lab[differ & (was[..., 3] > paint_over)])})
    if body in gone:
        stop('the body itself lost paint')
    for i in gone:
        if (now[..., 3][lab == i] > 0).any():
            stop('a piece of the before is half taken out')
    left = ndimage.label(now[..., 3] > paint_over)[1]
    if left != 1:
        stop(f'the after holds {left} pieces of paint, not the body alone')
    boxes = []
    for i in gone:
        ys, xs = np.where(lab == i)
        boxes.append({'x': int(xs.min()), 'y': int(ys.min()), 'w': int(xs.max() - xs.min() + 1), 'h': int(ys.max() - ys.min() + 1), 'px': int(count[i - 1])})

    # THE STILLS: the key over its edge, cut to the before's paint with a margin, on the flat ground
    per_px = part['size']['L'] / part['size']['px']                      # L a px of the canvas
    both = (was[..., 3] > 0) | (pic['before']['edge-' + key][..., 3] > 0)
    ys, xs = np.where(both)
    m = round(pick['marginL'] / per_px)
    box = (max(0, xs.min() - m), max(0, ys.min() - m), min(was.shape[1], xs.max() + 1 + m), min(was.shape[0], ys.max() + 1 + m))
    ground = tuple(pick['ground'])

    def still(when, px_per_l, strength=1.0, up=1):
        f = px_per_l * per_px
        w, h = max(1, round((box[2] - box[0]) * f)), max(1, round((box[3] - box[1]) * f))
        out = Image.new('RGBA', (w, h), ground + (255,))
        for what in (key, 'edge-' + key):
            p = pic[when][what][box[1]:box[3], box[0]:box[2]].astype(float)
            p[..., :3] *= p[..., 3:4] / 255.0
            q = np.stack([np.asarray(Image.fromarray(p[..., c].astype(np.float32), 'F').resize((w, h), Image.LANCZOS)) for c in range(4)], -1)
            al = np.clip(q[..., 3:4], 0, 255)
            rgb = np.where(al > 0, q[..., :3] * 255.0 / np.maximum(al, 1e-6), 0)
            layer = np.clip(np.round(np.concatenate([rgb, al * strength], -1)), 0, 255).astype(np.uint8)
            out.alpha_composite(Image.fromarray(layer, 'RGBA'))
        out = out.convert('RGB')
        return out.resize((w * up, h * up), Image.NEAREST) if up > 1 else out

    wide, tall = sizes['wide']['pxPerL'], sizes['phoneUpright']['pxPerL']
    rows = [
        (f'the wide window, 100 percent ({wide:g} px a L)', wide, 1.0, 1),
        (f'the upright phone, 100 percent ({tall:g} px a L)', tall, 1.0, 1),
        (f"the wide window at {pick['big']}00 percent, the same pixels", wide, 1.0, pick['big']),
        (f"the wide window at {pick['big']}00 percent, both at {pick['fade']:g} of their strength, as the key fades", wide, pick['fade'], pick['big']),
    ]
    cells = [(say, still('before', ppl, s, up), still('after', ppl, s, up)) for say, ppl, s, up in rows]
    for say, a, b in cells:
        if a.size != b.size or not (np.asarray(a) != np.asarray(b)).any():
            stop(f'the two stills of `{say}` are one picture')

    M, GAP = 24, 28
    f_t, f_h, f_b = font(26, True), font(18, True), font(15)
    title = ["The Fox Plunder-Rider, the death's last key (`%s`):" % key, 'before and after its loose coins are taken out by the cut']
    says = [
        f"LEFT: the key and its edge at {pick['before'][:8]}. RIGHT: this tree.",
        'Drawn by this script on a flat ground, NOT by the game: the pack holds the old key until it is packed again.',
        f"MEASURED by this script: {len(gone)} pieces of paint gone ({', '.join(str(b['px']) + ' px' for b in boxes)} of the canvas), none of them the body;",
        f"{int(differ.sum())} pixels differ; every pixel the after holds is the before's own, unchanged; the after is {left} piece of paint.",
        'The card: `4, a short spray and a ring of coins, fading`.',
    ]
    cw = max(a.width for _, a, _ in cells)
    probe = ImageDraw.Draw(Image.new('RGB', (1, 1)))
    widest = max([probe.textlength(l, font=f_t) for l in title] + [probe.textlength(l, font=f_b) for l in says] + [probe.textlength(say, font=f_h) for say, _, _ in cells])
    width = round(max(M * 2 + cw * 2 + GAP, M * 2 + widest))
    height = M + 36 * len(title) + 22 * len(says) + 14 + sum(30 + a.height + 20 for _, a, _ in cells) + M
    sheet = Image.new('RGB', (width, height), (22, 22, 26))
    d = ImageDraw.Draw(sheet)
    y = M
    for l in title: d.text((M, y), l, font=f_t, fill=(255, 255, 255)); y += 36
    for l in says: d.text((M, y), l, font=f_b, fill=(226, 226, 226)); y += 22
    y += 14
    for say, a, b in cells:
        d.text((M, y), say, font=f_h, fill=(255, 214, 120)); y += 30
        sheet.paste(a, (M, y)); sheet.paste(b, (M + cw + GAP, y))
        d.text((M + a.width + 4, y + 2), 'before', font=f_b, fill=(200, 200, 200)) if a.width + 70 < cw else None
        d.text((M + cw + GAP + b.width + 4, y + 2), 'after', font=f_b, fill=(200, 200, 200)) if b.width + 70 < cw else None
        y += a.height + 20
    out = os.path.join(HERE, 'proof'); os.makedirs(out, exist_ok=True)
    for old in os.listdir(out):
        if old.startswith("Dusk Knight - The Fox Plunder-Rider, the death's last key before and after"):
            _removes_nothing(os.path.join(out, old))
    name = f"Dusk Knight - The Fox Plunder-Rider, the death's last key before and after its loose coins are taken out by the cut - {sheet.width}x{sheet.height}.jpg"
    sheet.save(os.path.join(out, name), quality=pick['quality'])
    size = os.path.getsize(os.path.join(out, name))
    if size > pick['most']:
        _removes_nothing(os.path.join(out, name)); stop(f"{name}: {size} B is over the proof's limit")
    record = {
        'key': key, 'before': pick['before'], 'paintIsCoverOver': paint_over,
        'sha256': {when: {what: hashlib.sha256(b).hexdigest() for what, b in d_.items()} for when, d_ in raw.items()},
        'proved': {'pixelsThatDiffer': int(differ.sum()), 'piecesGone': boxes, 'theBodyAmongThem': False, 'everyPixelOfTheAfterIsTheBeforesOwn': True, 'piecesOfPaintInTheAfter': left,
                   'eachPairOfStillsDiffers': True},
        'rows': [{'say': say, 'still': list(a.size)} for say, a, _ in cells],
        'drawnBy': 'this script on a flat ground, not the game',
        'sheet': {'file': name, 'bytes': size}, 'quality': pick['quality'],
    }
    json.dump(record, open(os.path.join(out, 'last-key-sheet.json'), 'w'), indent=1); open(os.path.join(out, 'last-key-sheet.json'), 'a').write('\n')
    print(f"{name}: {size} B; {len(gone)} pieces gone, {int(differ.sum())} pixels differ, the after is {left} piece")


main()
