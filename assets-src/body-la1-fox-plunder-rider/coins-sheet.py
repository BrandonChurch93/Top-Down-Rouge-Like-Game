#!/usr/bin/env python3
"""EVERY KEY THAT LOST ITS LOOSE COINS: BEFORE, AFTER, AND WITH THE LAYER'S ONE COIN LAID WHERE THE INDEX SAYS
(keys.json, layers.coins; keys/index.json, `coins`).

  python3 assets-src/body-la1-fox-plunder-rider/coins-sheet.py      from the repo's root, after cut-keys.py, make-part.py and derive.py

For each key whose picture differs from the sha named in coins-sheet.json it sets three stills side by side at the
wide window's size (the px a L of the record of the death's own sheet): the key over its edge as that sha holds it
(read by `git show`); the key over its edge as this tree holds it; and this tree's key with the coin's key laid at
each place the index names for it (the coin's own anchor on the place, at the nearest whole px of the canvas; the
edges under, the body, the coins over). Then the keys named `close` once more, cut to their coins and enlarged.
IT PROVES, before it writes a pixel, and stops otherwise:
  - the keys that differ are exactly the keys whose index says pieces went (`coinsTakenOut`), and each one's edge differs;
  - every other key of the part that the sha holds is the same file here;
  - every pixel an after holds is the before's own pixel, unchanged (no body moved or was repainted);
  - what an after lost are whole pieces of the before's paint, none of them the body, as many as the index says;
  - the after and the laid still of every key are two pictures, and so are the before and the after.
It counts the keys whose laid still IS the before's (the coin's own key) and says the count.
What it draws is NOT the game's own draw: the laying is the giants' painter's (src/world/bodies/big/fox.ts) and the
pack holds the old keys until the sheets' builder packs again.
It writes the sheet (JPEG) and proof/coins-sheet.json, its record. It changes no picture of the part.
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
WHAT = "Dusk Knight - The Fox Plunder-Rider, every key that lost its loose coins, before, after and with the one coin laid"


def stop(why):
    print('STOPPED, nothing written:', why, file=sys.stderr)
    sys.exit(1)


def font(size, bold=False):
    path = '/usr/share/fonts/truetype/dejavu/DejaVuSans%s.ttf' % ('-Bold' if bold else '')
    return ImageFont.truetype(path, size) if os.path.exists(path) else ImageFont.load_default()


def then(sha, rel):
    """A file of the part as a sha holds it, or None where it holds none."""
    got = subprocess.run(['git', 'show', f'{sha}:{REL}/{rel}'], cwd=ROOT, capture_output=True, env={**os.environ, 'GIT_NO_LAZY_FETCH': '1'})
    return got.stdout if got.returncode == 0 else None


def rgba(b):
    return np.asarray(Image.open(io.BytesIO(b)).convert('RGBA'))


def over(under, top):
    """`top` laid over `under`, both straight RGBA of one size, as floats."""
    a_t, a_u = top[..., 3:4] / 255.0, under[..., 3:4] / 255.0
    a = a_t + a_u * (1 - a_t)
    rgb = np.where(a > 0, (top[..., :3] * a_t + under[..., :3] * a_u * (1 - a_t)) / np.maximum(a, 1e-9), 0)
    return np.concatenate([rgb, a * 255.0], -1)


def moved(pic, dx, dy):
    """A canvas moved by whole px, clear where nothing comes."""
    out = np.zeros_like(pic)
    h, w = pic.shape[:2]
    xs, xd = (0, dx) if dx >= 0 else (-dx, 0)
    ys, yd = (0, dy) if dy >= 0 else (-dy, 0)
    out[yd:h - ys, xd:w - xs] = pic[ys:h - yd, xs:w - xd]
    return out


def main():
    pick = json.load(open(os.path.join(HERE, 'coins-sheet.json')))
    part = json.load(open(os.path.join(HERE, 'part.json')))
    index = json.load(open(os.path.join(HERE, 'keys', 'index.json')))
    keys, coins = index['keys'], index['coins']
    files = {f['name']: f['file'] for f in part['frames']}
    foot = part['anchor']
    paint_over = int(re.search(r'^ALPHA_MIN\s*=\s*(\d+)', open(os.path.join(HERE, 'cut-keys.py')).read(), re.M).group(1))
    wide = json.load(open(os.path.join(HERE, pick['sizesFrom'])))['windows']['wide']['pxPerL']
    per_px = part['size']['L'] / part['size']['px']                      # L a px of the canvas
    f = wide * per_px

    # THE PROOF, key by key
    changed, same, new, proved = [], [], [], {}
    pics = {}
    for n in keys:
        here = {w: open(os.path.join(HERE, files[w]), 'rb').read() for w in (n, 'edge-' + n)}
        was = {w: then(pick['before'], files[w]) for w in (n, 'edge-' + n)}
        if was[n] is None:
            new.append(n)
            continue
        if was[n] == here[n]:
            if was['edge-' + n] != here['edge-' + n]:
                stop(f'{n}: the key is the same file and its edge is not')
            if keys[n].get('coinsTakenOut'):
                stop(f'{n}: the index says pieces went and the key is the same file')
            same.append(n)
            continue
        if not keys[n].get('coinsTakenOut'):
            stop(f'{n}: the key differs and its index names no piece that went')
        b, a = rgba(was[n]), rgba(here[n])
        be, ae = rgba(was['edge-' + n]), rgba(here['edge-' + n])
        if b.shape != a.shape:
            stop(f'{n}: the two keys are not of one canvas')
        differ = (b != a).any(-1)
        if not differ.any() or not (be != ae).any():
            stop(f'{n}: the two keys, or their edges, are one picture')
        held = a[..., 3] > 0
        if (b[held] != a[held]).any():
            stop(f"{n}: a pixel the after holds is not the before's own")
        lab, k = ndimage.label(b[..., 3] > paint_over)
        count = ndimage.sum(b[..., 3] > paint_over, lab, range(1, k + 1))
        body = 1 + int(np.argmax(count))
        gone = sorted({int(i) for i in np.unique(lab[differ & (b[..., 3] > paint_over)])})
        if body in gone:
            stop(f'{n}: the body itself lost paint')
        for i in gone:
            if (a[..., 3][lab == i] > 0).any():
                stop(f'{n}: a piece of the before is half taken out')
        if len(gone) != keys[n]['coinsTakenOut']:
            stop(f"{n}: {len(gone)} pieces went and the index says {keys[n]['coinsTakenOut']}")
        loose_px = np.isin(lab, gone)
        changed.append(n)
        pics[n] = (b, be, a, ae, loose_px)
        proved[n] = {'piecesGone': len(gone), 'coinsNamed': len(keys[n]['coins']), 'pixelsThatDiffer': int(differ.sum()),
                     'piecesOfPaintLeft': int(ndimage.label(a[..., 3] > paint_over)[1]),
                     'sha256': {'before': hashlib.sha256(was[n]).hexdigest(), 'after': hashlib.sha256(here[n]).hexdigest()}}
    if new != [coins['frame']]:
        stop(f"the keys the before does not hold are {new}, not the coin's key alone")
    said = [n for n in keys if keys[n].get('coinsTakenOut')]
    if said != changed:
        stop('the keys that differ are not the keys whose index says pieces went')

    coin = rgba(open(os.path.join(HERE, files[coins['frame']]), 'rb').read()).astype(float)
    coin_edge = rgba(open(os.path.join(HERE, files[coins['edge']]), 'rb').read()).astype(float)

    def laid(n):
        """This tree's key with the coin laid at each place: the edges under, the body, the coins over."""
        b, be, a, ae, _ = pics[n]
        offs = [(round(foot[0] + x - coins['anchor'][0]), round(foot[1] + y - coins['anchor'][1])) for x, y in keys[n]['coins']]
        out = ae.astype(float)
        for dx, dy in offs:
            out = over(out, moved(coin_edge, dx, dy))
        out = over(out, a.astype(float))
        for dx, dy in offs:
            out = over(out, moved(coin, dx, dy))
        return out

    whole = {n: (over(pics[n][1].astype(float), pics[n][0].astype(float)), over(pics[n][3].astype(float), pics[n][2].astype(float)), laid(n)) for n in changed}
    the_same = []
    for n in changed:
        b, a, l = (np.round(p) for p in whole[n])
        if not (a != l).any():
            stop(f'{n}: the after and the laid still are one picture')
        if not (b != l).any():
            the_same.append(n)
        proved[n]['laidIsTheBefore'] = n in the_same
        proved[n]['pixelsTheLaidDiffersFromTheBefore'] = int((b != l).any(-1).sum())

    # THE STILLS
    ys, xs = np.where(np.any([whole[n][0][..., 3] > 0 for n in changed], 0))
    m = round(pick['marginL'] / per_px)
    H, W = whole[changed[0]][0].shape[:2]
    box = (max(0, xs.min() - m), max(0, ys.min() - m), min(W, xs.max() + 1 + m), min(H, ys.max() + 1 + m))
    ground = tuple(pick['ground'])

    def still(p, box, up=1):
        w, h = max(1, round((box[2] - box[0]) * f)), max(1, round((box[3] - box[1]) * f))
        q = p[box[1]:box[3], box[0]:box[2]].copy()
        q[..., :3] *= q[..., 3:4] / 255.0
        q = np.stack([np.asarray(Image.fromarray(q[..., c].astype(np.float32), 'F').resize((w, h), Image.LANCZOS)) for c in range(4)], -1)
        al = np.clip(q[..., 3:4], 0, 255)
        rgb = np.where(al > 0, q[..., :3] * 255.0 / np.maximum(al, 1e-6), 0)
        out = Image.new('RGBA', (w, h), ground + (255,))
        out.alpha_composite(Image.fromarray(np.clip(np.round(np.concatenate([rgb, al], -1)), 0, 255).astype(np.uint8), 'RGBA'))
        out = out.convert('RGB')
        return out.resize((w * up, h * up), Image.NEAREST) if up > 1 else out

    cells = {n: [still(p, box) for p in whole[n]] for n in changed}
    for n in changed:
        b, a, l = (np.asarray(c).astype(int) for c in cells[n])
        if not (b != a).any() or not (a != l).any():
            stop(f'{n}: two of its stills are one picture at the size of the game')
    close = []
    for n in pick['close']:
        if n not in pics:
            stop(f'{n}, named close, is no key that lost coins')
        ys, xs = np.where(pics[n][4])
        m2 = round(pick['closeMarginL'] / per_px)
        bx = (max(0, xs.min() - m2), max(0, ys.min() - m2), min(W, xs.max() + 1 + m2), min(H, ys.max() + 1 + m2))
        close.append((n, [still(p, bx, pick['big']) for p in whole[n]]))

    M, GAP, PAD = 24, 6, 26
    f_t, f_h, f_b, f_s = font(26, True), font(17, True), font(15), font(13)
    cw, ch = cells[changed[0]][0].size
    across = pick['across']
    tw = cw * 3 + GAP * 2
    n_coins, n_gone = sum(len(keys[n]['coins']) for n in changed), sum(keys[n]['coinsTakenOut'] for n in changed)
    title = ['The Fox Plunder-Rider: every key that lost its loose coins', 'before, after, and with the one coin laid where the index says']
    says = [
        f"Each key, LEFT to RIGHT: the key and its edge at {pick['before'][:8]}; this tree's; this tree's with `{coins['frame']}` laid at each place of the key's `coins`.",
        f'The wide window, 100 percent ({wide:g} px a L). Drawn by this script on a flat ground, NOT by the game: the laying is not built and the pack holds the old keys.',
        f"MEASURED by this script: {len(changed)} keys differ, the same {len(changed)} whose index says pieces went; {n_gone} pieces of paint gone, none of them a body; {n_coins} places named;",
        f"every pixel an after holds is the before's own; {len(same)} other keys are the same files; the laid still IS the before's in {len(the_same)} key ({', '.join(the_same)}).",
        f"Kept as painted, nothing hung over them: {', '.join(coins['keptPainted'])}.",
    ]
    rows = [changed[i:i + across] for i in range(0, len(changed), across)]
    width = M * 2 + across * tw + (across - 1) * PAD
    close_h = max(c[0].height for _, c in close)
    height = M + 36 * len(title) + 22 * len(says) + 14 + len(rows) * (22 + ch + 14) + 34 + 22 + close_h + M
    close_w = sum(sum(c.width for c in cs) + GAP * 2 for _, cs in close) + PAD * (len(close) - 1)
    width = max(width, M * 2 + close_w)
    sheet = Image.new('RGB', (width, height), (22, 22, 26))
    d = ImageDraw.Draw(sheet)
    y = M
    for l in title: d.text((M, y), l, font=f_t, fill=(255, 255, 255)); y += 36
    for l in says: d.text((M, y), l, font=f_b, fill=(226, 226, 226)); y += 22
    y += 14
    for row in rows:
        for i, n in enumerate(row):
            x = M + i * (tw + PAD)
            d.text((x, y), f"{n}   {len(keys[n]['coins'])} laid, {keys[n]['coinsTakenOut']} gone", font=f_s, fill=(255, 214, 120))
            for j, c in enumerate(cells[n]):
                sheet.paste(c, (x + j * (cw + GAP), y + 22))
        y += 22 + ch + 14
    d.text((M, y), f"Close, the same pixels at {pick['big']}00 percent, cut to the before's loose paint: before, after, laid", font=f_h, fill=(255, 214, 120)); y += 34
    x = M
    for n, cs in close:
        d.text((x, y), n, font=f_s, fill=(255, 214, 120))
        for c in cs:
            sheet.paste(c, (x, y + 22)); x += c.width + GAP
        x += PAD - GAP
    out = os.path.join(HERE, 'proof'); os.makedirs(out, exist_ok=True)
    for old in os.listdir(out):
        if old.startswith(WHAT):
            _removes_nothing(os.path.join(out, old))
    name = f'{WHAT} - {sheet.width}x{sheet.height}.jpg'
    sheet.save(os.path.join(out, name), quality=pick['quality'])
    size = os.path.getsize(os.path.join(out, name))
    if size > pick['most']:
        _removes_nothing(os.path.join(out, name)); stop(f"{name}: {size} B is over the proof's limit")
    record = {
        'before': pick['before'], 'paintIsCoverOver': paint_over, 'pxPerL': wide,
        'coin': {'frame': coins['frame'], 'edge': coins['edge'], 'anchor': coins['anchor'], 'laidAt': 'the nearest whole px of the canvas',
                 'order': 'the edges under, the body, the coins over: the sheet\'s own order, not the game\'s'},
        'proved': {'keysThatDiffer': len(changed), 'theyAreTheKeysTheIndexNames': True, 'otherKeysTheSameFiles': len(same), 'keysTheBeforeDoesNotHold': new,
                   'piecesGone': n_gone, 'placesNamed': n_coins, 'aBodyAmongThePiecesGone': False, 'everyPixelOfAnAfterIsTheBeforesOwn': True,
                   'eachAfterAndLaidDiffer': True, 'eachBeforeAndAfterDiffer': True, 'laidIsTheBeforeIn': the_same},
        'keys': proved, 'close': pick['close'], 'still': [cw, ch],
        'drawnBy': 'this script on a flat ground, not the game',
        'sheet': {'file': name, 'bytes': size}, 'quality': pick['quality'],
    }
    json.dump(record, open(os.path.join(out, 'coins-sheet.json'), 'w'), indent=1); open(os.path.join(out, 'coins-sheet.json'), 'a').write('\n')
    print(f'{name}: {size} B; {len(changed)} keys, {n_gone} pieces gone, {n_coins} places; laid is the before in {the_same}')


main()
