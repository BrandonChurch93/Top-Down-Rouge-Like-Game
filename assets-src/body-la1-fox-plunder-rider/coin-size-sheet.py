#!/usr/bin/env python3
"""THE ONE LAID COIN AT THE SIZE OF THE GAME, BESIDE THE COINS THE KEYS HAD PAINTED (O2648 of work/OWED.md).

  python3 assets-src/body-la1-fox-plunder-rider/coin-size-sheet.py      from the repo's root

O2648 says the layer's one coin (`coin-1`) is not of the size and the roundness of the coins the keys had painted,
and owes a second and a third coin picture, judged on a still of the game. This sheet is that judging; it changes
no picture and no index.
ABOVE, THE GAME ITSELF: of each window of coin-size-sheet.json the whole still the scene builder's still-maker wrote
(`stills`), cut to one box round the Fox at TRUE SIZE, and the chest and its coin once more, each pixel `times`
times (nearest: no pixel is made here). A window with no still is said, not drawn.
BELOW, DRAWN BY THIS SCRIPT ON A FLAT GROUND, NOT BY THE GAME: of each key of `keys` the key and its edge as `before`
holds them (the painted coins) beside this tree's key with the one coin laid at each place of the index (the edges
under, the coins, the body over: fox.ts lays them behind), both made as small as the game's PACK holds them (the
pack's px a L: a window lays the pack's pixels larger or smaller and adds none), at true size and each
pixel `times` times.
IT MEASURES, of every key whose index names coins: each loose piece of solid paint the before holds and this tree
does not (its width and height in px of the canvas, and in px of the pack by the pack's px a L and the part's own
size), and the laid coin the same way; and reads the frame the pack holds of the coin.
It writes the sheet (JPEG) and proof/coin-size-sheet.json. It reads no clock and no random number.
"""
import glob, hashlib, io, json, os, subprocess, sys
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
WHAT = "Dusk Knight - The Fox Plunder-Rider, the one laid coin at the size of the game beside the painted coins"
STATUS = ('Generated pictures are in the game by Partner\'s ruling of Dec 4, 2026. Nothing of the game is sold, '
          'listed on a store or given a copyright line before Brandon\'s word in writing.')
SAID = {'wide': 'the computer', 'ipad': 'the iPad', 'phoneUpright': 'the upright phone', 'phoneSideways': 'the phone sideways'}


def stop(why):
    print('STOPPED, nothing written:', why, file=sys.stderr)
    sys.exit(1)


def font(size, bold=False):
    path = '/usr/share/fonts/truetype/dejavu/DejaVuSans%s.ttf' % ('-Bold' if bold else '')
    return ImageFont.truetype(path, size) if os.path.exists(path) else ImageFont.load_default()


def then(sha, rel):
    got = subprocess.run(['git', 'show', f'{sha}:{REL}/{rel}'], cwd=ROOT, capture_output=True, env={**os.environ, 'GIT_NO_LAZY_FETCH': '1'})
    return got.stdout if got.returncode == 0 else None


def rgba(b):
    return np.asarray(Image.open(io.BytesIO(b)).convert('RGBA'))


def over(under, top):
    a_t, a_u = top[..., 3:4] / 255.0, under[..., 3:4] / 255.0
    a = a_t + a_u * (1 - a_t)
    rgb = np.where(a > 0, (top[..., :3] * a_t + under[..., :3] * a_u * (1 - a_t)) / np.maximum(a, 1e-9), 0)
    return np.concatenate([rgb, a * 255.0], -1)


def moved(pic, dx, dy):
    out = np.zeros_like(pic)
    h, w = pic.shape[:2]
    xs, xd = (0, dx) if dx >= 0 else (-dx, 0)
    ys, yd = (0, dy) if dy >= 0 else (-dy, 0)
    out[yd:h - ys, xd:w - xs] = pic[ys:h - yd, xs:w - xd]
    return out


def main():
    pick = json.load(open(os.path.join(HERE, 'coin-size-sheet.json')))
    part = json.load(open(os.path.join(HERE, 'part.json')))
    index = json.load(open(os.path.join(HERE, 'keys', 'index.json')))
    pack = json.load(open(os.path.join(ROOT, pick['pack'])))
    keys, coins = index['keys'], index['coins']
    files = {f['name']: f['file'] for f in part['frames']}
    foot = part['anchor']
    per_px = part['size']['L'] / part['size']['px']          # L a px of the canvas
    f = pack['pxPerL'] * per_px                              # px of the pack a px of the canvas
    solid, times = pick['solid'], pick['times']
    frame = pack['frames'].get(f"{part['part']}/{coins['frame']}")
    if frame is None:
        stop(f"the pack {pick['pack']} holds no frame of {coins['frame']}")

    def here(name):
        return rgba(open(os.path.join(HERE, files[name]), 'rb').read())

    def box_of(mask):
        ys, xs = np.where(mask)
        return int(xs.max() - xs.min() + 1), int(ys.max() - ys.min() + 1)

    coin, coin_edge = here(coins['frame']).astype(float), here(coins['edge']).astype(float)
    cw, ch = box_of(coin[..., 3] >= solid)

    # THE MEASURE: every loose piece of solid paint the before holds and this tree does not
    pieces, pics = [], {}
    for n in keys:
        if not keys[n].get('coins'):
            continue
        was, was_e = then(pick['before'], files[n]), then(pick['before'], files['edge-' + n])
        if was is None or was_e is None:
            stop(f"{n}: {pick['before'][:8]} holds no such key (is the blob in this clone?)")
        b, a = rgba(was), here(n)
        gone = (b[..., 3] > 0) & (a[..., 3] == 0)
        lab, k = ndimage.label(gone, structure=np.ones((3, 3)))
        for i in range(1, k + 1):
            s = (lab == i) & (b[..., 3] >= solid)
            if s.sum() < pick['least']:
                continue
            w, h = box_of(s)
            pieces.append({'key': n, 'px': [w, h], 'solid': int(s.sum()), 'coinsOfIt': 1})
        pics[n] = (b, rgba(was_e), a, here('edge-' + n), gone)
    # a piece may be two coins that touch (the index names more places than pieces went)
    for n in pics:
        mine = [p for p in pieces if p['key'] == n]
        if len(keys[n]['coins']) > len(mine) and mine:
            max(mine, key=lambda p: p['solid'])['coinsOfIt'] += len(keys[n]['coins']) - len(mine)
    single = [p for p in pieces if p['coinsOfIt'] == 1]
    if not single:
        stop('no loose piece of one coin was found')
    least = min(single, key=lambda p: p['solid'])
    most = max(single, key=lambda p: p['solid'])
    flat = max(single, key=lambda p: max(p['px']) / min(p['px']))

    longer = {}
    for q in single:
        longer[round(max(q['px']) * f)] = longer.get(round(max(q['px']) * f), 0) + 1
    mine = round(max(cw, ch) * f)
    within = sum(c for v, c in longer.items() if abs(v - mine) <= 1)

    def laid(n):
        b, be, a, ae, _ = pics[n]
        offs = [(round(foot[0] + x - coins['anchor'][0]), round(foot[1] + y - coins['anchor'][1])) for x, y in keys[n]['coins']]
        out = ae.astype(float)
        for dx, dy in offs:
            out = over(out, moved(coin_edge, dx, dy))
        for dx, dy in offs:
            out = over(out, moved(coin, dx, dy))
        return over(out, a.astype(float))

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

    m = round(pick['marginL'] / per_px)
    drawn = []
    for n in pick['keys']:
        if n not in pics:
            stop(f'{n}, named in keys, hangs no coin')
        b, be, a, ae, gone = pics[n]
        before, after = over(be.astype(float), b.astype(float)), laid(n)
        H, W = b.shape[:2]
        ys, xs = np.where((before[..., 3] > 0) | (after[..., 3] > 0))
        whole = (max(0, xs.min() - m), max(0, ys.min() - m), min(W, xs.max() + 1 + m), min(H, ys.max() + 1 + m))
        hung = np.zeros(gone.shape, bool)
        for x, y in keys[n]['coins']:
            hung |= moved(coin, round(foot[0] + x - coins['anchor'][0]), round(foot[1] + y - coins['anchor'][1]))[..., 3] > 0
        ys, xs = np.where(gone | hung)
        near = (max(0, xs.min() - 2 * m), max(0, ys.min() - 2 * m), min(W, xs.max() + 1 + 2 * m), min(H, ys.max() + 1 + 2 * m))
        cells = [still(before, whole), still(after, whole), still(before, near, times), still(after, near, times)]
        if not (np.asarray(cells[0]).astype(int) != np.asarray(cells[1]).astype(int)).any():
            stop(f'{n}: before and laid are one picture at the size of the pack')
        differ = int((np.asarray(cells[0]).astype(int) != np.asarray(cells[1]).astype(int)).any(-1).sum())
        drawn.append((n, cells, differ))

    # THE GAME'S OWN STILLS
    games, record_stills = [], {}
    for w in pick['windows']:
        found = sorted(p for p in glob.glob(os.path.join(ROOT, pick['stills'], '**', '*.png'), recursive=True)
                       if f' {w} - main' in os.path.relpath(p, ROOT) and 'cut at' not in p)
        if len(found) != 1 or w not in pick['runner']:
            games.append((w, None, None))
            record_stills[w] = None
            continue
        raw = open(found[0], 'rb').read()
        im = Image.open(io.BytesIO(raw)).convert('RGB')
        x, y = pick['runner'][w]
        c, nr = pick['cut'], pick['near']
        true = im.crop((x + c[0], y + c[1], x + c[2], y + c[3]))
        close = im.crop((x + nr[0], y + nr[1], x + nr[2], y + nr[3]))
        close = close.resize((close.width * times, close.height * times), Image.NEAREST)
        games.append((w, true, close))
        record_stills[w] = {'file': os.path.relpath(found[0], ROOT), 'sha256': hashlib.sha256(raw).hexdigest(), 'size': list(im.size)}
    if not any(t for _, t, _ in games):
        stop(f"no still of the game lies under {pick['stills']}")

    def pk(px):
        return f'{px[0] * f:.1f} by {px[1] * f:.1f}'

    f_t, f_h, f_b, f_s = font(26, True), font(17, True), font(15), font(13)
    title = ['The Fox Plunder-Rider: the one laid coin at the size of the game', 'beside the coins his keys had painted (O2648)']
    n_keys = len(pics)
    says = [
        STATUS,
        f"MEASURED by this script: {len(pieces)} loose pieces of solid paint in {n_keys} keys at {pick['before'][:8]}, {len(single)} of them one coin each.",
        f"The laid coin `{coins['frame']}`: {cw} by {ch} px of the canvas, {pk([cw, ch])} px of the pack; the frame the pack holds of it: {frame['w']} by {frame['h']} px ({pack['pxPerL']:g} px a L).",
        f"The smallest painted coin ({least['key']}): {least['px'][0]} by {least['px'][1]} px of the canvas, {pk(least['px'])} px of the pack. The largest ({most['key']}): {most['px'][0]} by {most['px'][1]}, {pk(most['px'])}.",
        f"The least round ({flat['key']}): {flat['px'][0]} by {flat['px'][1]}, {pk(flat['px'])}. A window lays the pack's pixels larger or smaller and adds none.",
        f"The longer side of each of the {len(single)}, to the whole px of the pack: {', '.join(f'{c} of {v} px' for v, c in sorted(longer.items()))}; the laid coin's is {mine} px; {within} of the {len(single)} lie within one px of it.",
    ]
    M, GAP, PAD = 24, 8, 22
    gw = max((t.width + GAP + c.width) for _, t, c in games if t)
    gh = max(max(t.height, c.height) for _, t, c in games if t)
    made = [g for g in games if g[1]]
    none = [g[0] for g in games if not g[1]]
    across_g = 3
    rows_g = [made[i:i + across_g] for i in range(0, len(made), across_g)]
    kw = max(c[0].width + GAP + c[1].width + GAP + c[2].width + GAP + c[3].width for _, c, _ in drawn)
    kh = max(max(x.height for x in c) for _, c, _ in drawn)
    across_k = 3
    rows_k = [drawn[i:i + across_k] for i in range(0, len(drawn), across_k)]
    width = M * 2 + max(across_g * gw + (across_g - 1) * PAD, across_k * kw + (across_k - 1) * PAD, 1500)
    height = (M + 36 * len(title) + 22 * len(says) + 16 + 26 + 20 * (2 if none else 1) + len(rows_g) * (22 + gh + 12)
              + 16 + 26 + 20 * 2 + len(rows_k) * (22 + kh + 12) + M)
    sheet = Image.new('RGB', (width, height), (22, 22, 26))
    d = ImageDraw.Draw(sheet)
    y = M
    for t in title:
        d.text((M, y), t, font=f_t, fill=(255, 255, 255)); y += 36
    for s in says:
        d.text((M, y), s, font=f_b, fill=(220, 220, 220)); y += 22
    y += 16
    d.text((M, y), "THE GAME ITSELF on this tree's packs: the Fox at a run before his Head Off, one coin laid behind the chest", font=f_h, fill=(255, 214, 120)); y += 26
    d.text((M, y), f"Each window: the still at true size, cut round the Fox; then the chest and its coin, each pixel {times} times. The still-maker: src/scenes/level/dev/fox-trail-still.mjs, unchanged.", font=f_s, fill=(200, 200, 200)); y += 20
    if none:
        d.text((M, y), f"NOT DRAWN, no still was written there: {', '.join(SAID[w] for w in none)}.", font=f_s, fill=(255, 150, 130)); y += 20
    for row in rows_g:
        x = M
        for w, t, c in row:
            st = record_stills[w]
            d.text((x, y), f"{SAID[w]}, {st['size'][0]} by {st['size'][1]}", font=f_s, fill=(255, 214, 120))
            sheet.paste(t, (x, y + 22)); sheet.paste(c, (x + t.width + GAP, y + 22))
            x += gw + PAD
        y += 22 + gh + 12
    y += 16
    d.text((M, y), 'DRAWN BY THIS SCRIPT on a flat ground, NOT by the game: the painted coins beside the one coin laid, as small as the pack holds them', font=f_h, fill=(255, 214, 120)); y += 26
    d.text((M, y), f"Each key, LEFT to RIGHT: the key at {pick['before'][:8]} (painted coins); this tree's key with `{coins['frame']}` laid at each place of the index; then the two once more, cut to the coins, each pixel {times} times.", font=f_s, fill=(200, 200, 200)); y += 20
    d.text((M, y), 'Made small by this script (Lanczos), not by the packer: a pixel here may differ from the pack\'s own.', font=f_s, fill=(200, 200, 200)); y += 20
    for row in rows_k:
        x = M
        for n, c, differ in row:
            d.text((x, y), f"{n}: {len(keys[n]['coins'])} laid; {differ} px differ at this size", font=f_s, fill=(255, 214, 120))
            xx = x
            for cell in c:
                sheet.paste(cell, (xx, y + 22)); xx += cell.width + GAP
            x += kw + PAD
        y += 22 + kh + 12
    out = io.BytesIO()
    sheet.save(out, 'JPEG', quality=pick['quality'])
    raw = out.getvalue()
    if len(raw) > pick['most']:
        stop(f"the sheet is {len(raw)} bytes, over {pick['most']}")
    name = f'{WHAT} - {sheet.width}x{sheet.height}.jpg'
    os.makedirs(os.path.join(HERE, 'proof'), exist_ok=True)
    for old in glob.glob(os.path.join(HERE, 'proof', glob.escape(WHAT) + ' - *.jpg')):
        _removes_nothing(old)
    open(os.path.join(HERE, 'proof', name), 'wb').write(raw)
    record = {
        'before': pick['before'], 'pack': pick['pack'], 'packPxPerL': pack['pxPerL'], 'packPxACanvasPx': round(f, 6),
        'coin': {'frame': coins['frame'], 'solidPx': [cw, ch], 'ofThePack': [round(cw * f, 2), round(ch * f, 2)], 'packFrame': [frame['w'], frame['h']]},
        'painted': {'keys': n_keys, 'pieces': len(pieces), 'ofOneCoin': len(single),
                    'smallest': {**least, 'ofThePack': [round(v * f, 2) for v in least['px']]},
                    'largest': {**most, 'ofThePack': [round(v * f, 2) for v in most['px']]},
                    'leastRound': {**flat, 'ofThePack': [round(v * f, 2) for v in flat['px']]},
                    'longerSideOfThePackToTheWholePx': {str(v): c for v, c in sorted(longer.items())}, 'theLaidCoins': mine, 'withinOnePxOfIt': within,
                    'every': pieces},
        'keysDrawn': {n: {'pxThatDifferAtThePacksSize': differ} for n, _, differ in drawn},
        'stills': record_stills, 'notDrawn': none,
        'stillsBy': 'src/scenes/level/dev/fox-trail-still.mjs --window <window>, unchanged; scratch under out/, not committed',
        'drawnBy': 'the stills: the game itself; the keys: this script on a flat ground, not the game',
        'sheet': {'file': name, 'bytes': len(raw), 'sha256': hashlib.sha256(raw).hexdigest()}, 'quality': pick['quality'],
    }
    json.dump(record, open(os.path.join(HERE, 'proof', 'coin-size-sheet.json'), 'w'), indent=1)
    open(os.path.join(HERE, 'proof', 'coin-size-sheet.json'), 'a').write('\n')
    print(f'{REL}/proof/{name}  {len(raw)} bytes')
    print(json.dumps({k: record[k] for k in ('coin', 'notDrawn')}), json.dumps({k: {a: b for a, b in v.items() if a != 'coinsOfIt'} for k, v in record['painted'].items() if isinstance(v, dict)}))


main()
