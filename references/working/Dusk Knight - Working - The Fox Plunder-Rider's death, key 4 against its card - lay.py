#!/usr/bin/env python3
"""THE FOX PLUNDER-RIDER'S DEATH, KEY 4, AGAINST ITS CARD (row O2607 of the keeper's book): A WORKING SHEET, BY SCRIPT ALONE.

  python3 -B "references/working/Dusk Knight - Working - The Fox Plunder-Rider's death, key 4 against its card - lay.py" references/working
        from the repo's root. It reads the tree and HEAD; it writes the sheet and its record into the folder named
        and changes no other file.

The card (game-plan/boss-cards/LA1-borderland-keep.md, the Fox's line `- Death:`) is read from the plan and set word
for word over the pictures. Under it, each on a flat ground and NOT drawn by the game:
  A  key 3 as painted;  B  key 4 as painted, the wreck alone;
  C  key 4 with the ring as src/world/bodies/big/fox.ts lays it (layRing): FOX_RING.coins of the part's one coin,
     evenly round the turn on an oval about the wreck's middle on the ground, one coin's width clear of its sides and
     as flat as the shared shadow, each nearer or farther by a share of FOX_RING.sway, all BEHIND the wreck.
     The count and the sway are read from fox.ts; the frames are the paint boxes of the committed pictures.
  D  A WORKING VARIANT OF THIS SHEET ALONE, nothing of it in the game: the same oval, laid of key 3's own painted
     coins (every loose round piece of paint of key 3 that is a coin by its size, cut by this script, each used once),
     the far half behind the wreck and the near half before it.
Rows: 100 percent of the wide window, the same pixels enlarged, and C and D at the share `fade` of their strength
(the last key fades from its first tick: src/world/bodies/big/big.ts, deathStrength).
Below: THE GAME'S OWN PIXELS, cut whole out of two committed sheets of the dev page (read from HEAD by `git cat-file`,
their sha256 checked): the ring at rest, and the last key at play with the effects painter's spray.
The cut of A to D is not ended at the key's canvas: the game lays the ring on the ground, past the canvas where it
reaches, so the sheet gives it room (r2; r1 cut the two nearest coins at the canvas's lower edge).
It stops, writing nothing, where a file it reads is not as looked for or a coin of the ring lies on the rim of its cut.
"""
import hashlib, io, json, math, os, re, subprocess, sys
import numpy as np
from PIL import Image, ImageDraw, ImageFont
from scipy import ndimage

ROOT = os.getcwd()
FOX = 'assets-src/body-la1-fox-plunder-rider'
PROOF = 'assets-src/body-la1-giant-boar-raider/proof'
CARD = 'game-plan/boss-cards/LA1-borderland-keep.md'
PICKS = {
    'what': 'The picks of this sheet alone; none is a number of the game.',
    'big': 4, 'fade': 0.5, 'marginL': 0.2, 'quality': 92, 'most': 3000000,
    'groundFrom': FOX + '/last-key-sheet.json',
    'pxPerLFrom': PROOF + '/COINS-la1-fox-plunder-rider.json',
    'coinPx': [18, 44], 'coinHow': 'a loose piece of key 3 is a coin where its box is within these px both ways and no longer one way than 1.35 of the other',
    'ringAtRest': {'sheet': 'Fox Plunder-Rider, the loose coins at play, computer, today beside the layer - 3574x1703.jpg', 'sha256': '98dad4c2783a578570b2e272ab3493cecf63e4ddcb6a462557485037cc68d280', 'box': [908, 1010, 1570, 1668]},
    'atPlay': {'sheet': "The Fox Plunder-Rider's FALL, wide window, his Knife Flick cut short", 'sha256': '80a8907be57fb0d9b1247d522695c97db62e9ec8bc589bb9405bccfb2d6724c6', 'box': [28, 1528, 2128, 2408], 'record': 'regular-steps-sheet-fox-fall-wide.json', 'steps': [14292, 14306],
               'stepsHow': 'the cells of the cut by their own labels, read by eye; the script holds only that the record of that sheet names each among its close steps'},
}


def stop(why):
    print('STOPPED, nothing written:', why, file=sys.stderr); sys.exit(1)


def font(size, bold=False):
    path = '/usr/share/fonts/truetype/dejavu/DejaVuSans%s.ttf' % ('-Bold' if bold else '')
    return ImageFont.truetype(path, size) if os.path.exists(path) else stop('no DejaVu font')


def git(*a):
    got = subprocess.run(['git', *a], cwd=ROOT, capture_output=True, env={**os.environ, 'GIT_NO_LAZY_FETCH': '1', 'GIT_OPTIONAL_LOCKS': '0'})
    if got.returncode != 0: stop('git %s: %s' % (' '.join(a)[:80], got.stderr.decode().strip()[:200]))
    return got.stdout


def rgba(rel):
    return np.asarray(Image.open(os.path.join(ROOT, rel)).convert('RGBA'))


def main():
    out_dir = sys.argv[1]
    head = git('rev-parse', 'HEAD').decode().strip()
    # THE CARD, word for word
    lines = open(os.path.join(ROOT, CARD), encoding='utf8').read().split('\n')
    at = [i for i, l in enumerate(lines) if l.startswith('- Death:') and 'the fox tumbles off' in l]
    if len(at) != 1: stop('the card holds not one line of the Fox\'s death')
    card_line, card_no = lines[at[0]], at[0] + 1
    m = re.search(r'4, ([^.]*)\.', card_line)
    if not m: stop('the card\'s line names no key 4')
    card4 = m.group(1)
    # THE CODE'S OWN TWO PICKS
    src = open(os.path.join(ROOT, 'src/world/bodies/big/fox.ts'), encoding='utf8').read()
    m = re.search(r'export const FOX_RING = \{ coins: (\d+), sway: (\d+) / (\d+) \} as const;', src)
    if not m: stop('fox.ts holds no FOX_RING as looked for')
    n_ring, sway = int(m.group(1)), int(m.group(2)) / int(m.group(3))
    if 'const APART_SHARE = (Math.sqrt(5) - 1) / 2;' not in src or '(TURN * (k + 1 / 2)) / FOX_RING.coins' not in src or 'far = 1 + FOX_RING.sway * (((k * APART_SHARE) % 1) - 1 / 2)' not in src or 'rx = w / 2 + f.wL * scale, ry = (rx * shadow.hL) / shadow.wL' not in src \
            or 'const w = wreck.wL * scale, cx = item.x + (1 / 2 - wreck.ax) * w * item.facing;' not in src or 'const x = cx + rx * far * Math.cos(turn) * item.facing, y = item.y + ry * far * Math.sin(turn);' not in src:
        stop('fox.ts lays the ring otherwise than this script reads it')
    apart = (math.sqrt(5) - 1) / 2
    # THE PICTURES
    part = json.load(open(os.path.join(ROOT, FOX, 'part.json')))
    files = {f['name']: f for f in part['frames']}
    ax, ay = part['anchor']
    per_px = part['size']['L'] / part['size']['px']
    k3, k4 = rgba(f"{FOX}/{files['death-3']['file']}"), rgba(f"{FOX}/{files['death-4']['file']}")
    e3, e4 = rgba(f"{FOX}/{files['edge-death-3']['file']}"), rgba(f"{FOX}/{files['edge-death-4']['file']}")
    coin, ecoin = rgba(f"{FOX}/{files['coin-1']['file']}"), rgba(f"{FOX}/{files['edge-coin-1']['file']}")
    cax, cay = files['coin-1']['anchor']
    shadow = rgba('assets-src/body-common/shadow.png')
    paint_over = int(re.search(r'^ALPHA_MIN\s*=\s*(\d+)', open(os.path.join(ROOT, FOX, 'cut-keys.py')).read(), re.M).group(1))
    ground = tuple(json.load(open(os.path.join(ROOT, PICKS['groundFrom'])))['ground'])
    ppl = json.load(open(os.path.join(ROOT, PICKS['pxPerLFrom'])))['windows']['wide']['pxPerL']

    def box_of(a, over=0):
        ys, xs = np.where(a[..., 3] > over)
        return int(xs.min()), int(ys.min()), int(xs.max()) + 1, int(ys.max()) + 1

    wb, cb, sb = box_of(k4), box_of(coin), box_of(shadow)
    w = wb[2] - wb[0]
    cx = (wb[0] + wb[2]) / 2
    rx = w / 2 + (cb[2] - cb[0])
    ry = rx * (sb[3] - sb[1]) / (sb[2] - sb[0])
    places = []
    for k in range(n_ring):
        turn = 2 * math.pi * (k + 1 / 2) / n_ring
        far = 1 + sway * (((k * apart) % 1) - 1 / 2)
        places.append((cx + rx * far * math.cos(turn), ay + ry * far * math.sin(turn)))

    # key 3's own coins: every loose round piece of its paint
    lab, n = ndimage.label(k3[..., 3] > paint_over)
    sizes = ndimage.sum(k3[..., 3] > paint_over, lab, range(1, n + 1))
    body = 1 + int(np.argmax(sizes))
    lo, hi = PICKS['coinPx']
    own, other = [], 0
    for i, sl in enumerate(ndimage.find_objects(lab), 1):
        if i == body: continue
        h, ww = sl[0].stop - sl[0].start, sl[1].stop - sl[1].start
        if lo <= h <= hi and lo <= ww <= hi and max(h, ww) <= 1.35 * min(h, ww):
            g = 3   # with its own faint rim
            y0, y1, x0, x1 = max(0, sl[0].start - g), sl[0].stop + g, max(0, sl[1].start - g), sl[1].stop + g
            near = ndimage.binary_dilation(lab[y0:y1, x0:x1] == i, iterations=g)
            piece = np.where(near[..., None], k3[y0:y1, x0:x1], 0).astype(np.uint8)
            epiece = np.where(near[..., None], e3[y0:y1, x0:x1], 0).astype(np.uint8)
            own.append((piece, epiece, ww, h))
        else:
            other += 1
    if len(own) < n_ring: stop(f'key 3 holds {len(own)} coins by this script\'s measure, fewer than the ring\'s {n_ring}')
    own.sort(key=lambda c: -(c[2] * c[3]))
    n_own = len(own)
    places_own = []
    for k in range(n_own):
        turn = 2 * math.pi * (k + 1 / 2) / n_own
        far = 1 + sway * (((k * apart) % 1) - 1 / 2)
        places_own.append((cx + rx * far * math.cos(turn), ay + ry * far * math.sin(turn)))

    m_px = round(PICKS['marginL'] / per_px)
    b3 = box_of(k3)
    allx = [p[0] for p in places + places_own]; ally = [p[1] for p in places + places_own]
    box = (int(min(b3[0], wb[0], min(allx) - 30) - m_px), int(b3[1] - m_px), int(max(b3[2], wb[2], max(allx) + 30) + m_px), int(max(b3[3], wb[3], max(ally) + 30) + m_px))
    # the cut is NOT ended at the key's canvas: the game lays the ring on the ground, past the canvas where it reaches;
    # the canvas is widened by `pad` px of nothing on every side so that no coin is cut by the sheet
    beyond = {'left': max(0, -box[0]), 'top': max(0, -box[1]), 'right': max(0, box[2] - k3.shape[1]), 'bottom': max(0, box[3] - k3.shape[0])}
    pad = max(beyond.values())
    CW, CH = box[2] - box[0], box[3] - box[1]

    def canvas():
        return Image.new('RGBA', (k3.shape[1] + 2 * pad, k3.shape[0] + 2 * pad), (0, 0, 0, 0))

    def put(c, arr, x, y, mx, my):
        """A piece laid with the point (mx, my) of it on (x, y) of the canvas."""
        c.alpha_composite(Image.fromarray(arr, 'RGBA'), (int(round(x - mx)) + pad, int(round(y - my)) + pad))

    def lay(which):
        c = canvas()
        if which == 'A':
            put(c, k3, 0, 0, 0, 0); put(c, e3, 0, 0, 0, 0)
        elif which == 'B':
            put(c, k4, 0, 0, 0, 0); put(c, e4, 0, 0, 0, 0)
        elif which == 'C':
            for x, y in places:
                put(c, coin, x, y, cax, cay); put(c, ecoin, x, y, cax, cay)
            put(c, k4, 0, 0, 0, 0); put(c, e4, 0, 0, 0, 0)
        else:
            order = sorted(range(n_own), key=lambda k: places_own[k][1])
            for k in [k for k in order if places_own[k][1] <= ay]:
                p, e, ww, h = own[k]; put(c, p, *places_own[k], p.shape[1] / 2, p.shape[0] / 2); put(c, e, *places_own[k], p.shape[1] / 2, p.shape[0] / 2)
            put(c, k4, 0, 0, 0, 0); put(c, e4, 0, 0, 0, 0)
            for k in [k for k in order if places_own[k][1] > ay]:
                p, e, ww, h = own[k]; put(c, p, *places_own[k], p.shape[1] / 2, p.shape[0] / 2); put(c, e, *places_own[k], p.shape[1] / 2, p.shape[0] / 2)
        return np.asarray(c)[box[1] + pad:box[3] + pad, box[0] + pad:box[2] + pad]

    def still(which, strength=1.0, up=1):
        f = ppl * per_px
        ww, h = max(1, round(CW * f)), max(1, round(CH * f))
        p = lay(which).astype(float)
        p[..., :3] *= p[..., 3:4] / 255.0
        q = np.stack([np.asarray(Image.fromarray(p[..., c].astype(np.float32), 'F').resize((ww, h), Image.LANCZOS)) for c in range(4)], -1)
        al = np.clip(q[..., 3:4], 0, 255)
        rgb = np.where(al > 0, q[..., :3] * 255.0 / np.maximum(al, 1e-6), 0)
        layer = np.clip(np.round(np.concatenate([rgb, al * strength], -1)), 0, 255).astype(np.uint8)
        o = Image.new('RGBA', (ww, h), ground + (255,)); o.alpha_composite(Image.fromarray(layer, 'RGBA')); o = o.convert('RGB')
        return o.resize((ww * up, h * up), Image.NEAREST) if up > 1 else o

    # THE GAME'S OWN PIXELS, out of HEAD
    listed = git('ls-tree', '-r', '--name-only', 'HEAD', '--', PROOF + '/').decode().split('\n')
    def committed(pick):
        hit = [p for p in listed if pick['sheet'] in p and p.endswith('.jpg')]
        if len(hit) != 1: stop(f"HEAD holds {len(hit)} sheets named `{pick['sheet']}`")
        raw = git('cat-file', 'blob', f'HEAD:{hit[0]}')
        if hashlib.sha256(raw).hexdigest() != pick['sha256']: stop(f'{hit[0]} is not the sheet looked for')
        return hit[0], Image.open(io.BytesIO(raw)).convert('RGB').crop(tuple(pick['box']))
    rest_name, rest = committed(PICKS['ringAtRest'])
    play_name, play = committed(PICKS['atPlay'])
    rec = json.loads(git('cat-file', 'blob', f"HEAD:{PROOF}/{PICKS['atPlay']['record']}"))
    first, last_step = PICKS['atPlay']['steps']
    seed = re.search(r'seed (\d+)', rec['ride'])
    if rec['sha256'] != PICKS['atPlay']['sha256'] or not seed or rec['close'][0] != 'gone' or any(st not in rec['closeSteps'] for st in range(first, last_step + 1, rec['close'][1])):
        stop('the record of the sheet at play does not name the steps of the cut')
    seed, every = seed.group(1), rec['close'][1]

    big, fade = PICKS['big'], PICKS['fade']
    cols = [('A', 'A  KEY 3 AS PAINTED', 'the chest bursts open'), ('B', 'B  KEY 4 AS PAINTED', 'the wreck alone, one piece of paint'),
            ('C', f'C  KEY 4 AS fox.ts LAYS IT', f'{n_ring} of the one coin, all behind the wreck'), ('D', 'D  A VARIANT OF THIS SHEET ALONE', f"key 3's own {n_own} painted coins, half before the wreck")]
    rim = {}
    for c in 'ABCD':
        a = lay(c)[..., 3]
        rim[c] = int((a[0] > 0).sum() + (a[-1] > 0).sum() + (a[:, 0] > 0).sum() + (a[:, -1] > 0).sum())
    if rim['C'] or rim['D']: stop(f'a coin of the ring lies on the rim of its cut: {rim}')
    one = {c: still(c) for c, _, _ in cols}
    up = {c: still(c, 1.0, big) for c, _, _ in cols}
    faded = {c: still(c, fade, big) for c in 'CD'}
    if not (np.asarray(one['B']) != np.asarray(one['C'])).any() or not (np.asarray(one['C']) != np.asarray(one['D'])).any(): stop('two stills that should differ are one picture')
    # how much of each ring is seen: the coins' pixels not under the wreck, at 100 percent
    seen = {c: int((np.asarray(one[c]).astype(int) != np.asarray(one['B']).astype(int)).any(-1).sum()) for c in 'CD'}

    M, GAP = 28, 24
    f_t, f_h, f_b, f_s = font(30, True), font(19, True), font(16), font(14)
    probe = ImageDraw.Draw(Image.new('RGB', (1, 1)))
    cw_up = up['A'].width
    width = M * 2 + max(cw_up * 4 + GAP * 3, play.width)
    def wrap(text, f, wmax):
        outl, cur = [], ''
        for word in text.split(' '):
            t = (cur + ' ' + word).strip()
            if probe.textlength(t, font=f) <= wmax: cur = t
            else: outl.append(cur); cur = word
        outl.append(cur); return outl
    head_lines = [
        ('WHAT THE CARD ASKS (%s, line %d, word for word):' % (CARD, card_no), f_h, (255, 214, 120)),
        (card_line, f_h, (255, 255, 255)),
        ('WORKING, NOT APPROVED, NOT SEEN BY BRANDON. Laid by this script alone from committed pictures: no take, no model called, nothing in a pack, no file of the game changed. A to D are set on a flat ground by the script, NOT drawn by the game; the spray is the effects painter\'s code and is seen only in the game\'s own pixels at the foot.', f_b, (226, 226, 226)),
        (f'MEASURED by this script on the tree {head}: key 4 is {ndimage.label(k4[..., 3] > paint_over)[1]} piece of paint; key 3 holds {n_own} loose coins and {other} loose pieces more (the chest\'s parts, the crowns, the goblet). The one coin is {cb[2] - cb[0]} px of the canvas across, key 3\'s coins {min(c[2] for c in own)} to {max(c[2] for c in own)} px: at 100 percent of the wide window ({ppl:g} px a L) a canvas px is {ppl * per_px:.3f} px of the screen, the one coin {(cb[2] - cb[0]) * ppl * per_px:.1f} px across.', f_b, (226, 226, 226)),
        (f'C against the card: of the {n_ring} coins of the ring the wreck hides the far ones; {seen["C"]} px of the screen at 100 percent differ from the wreck alone (D: {seen["D"]} px). The last key fades from its first tick, so the ring never stands at full strength at play (third row: both at {fade:g}).', f_b, (226, 226, 226)),
    ]
    wrapped = [(l, f, col) for text, f, col in head_lines for l in wrap(text, f, width - 2 * M)]
    title = "DUSK KNIGHT, WORKING: the Fox Plunder-Rider's death, key 4, against its card (O2607)"
    h_head = M + 44 + sum(26 if f is f_h else 22 for _, f, _ in wrapped) + 16
    note = wrap('FOR THE EYE THAT JUDGES: does C read as "a ring of coins" at the first row\'s size? D shows what a ring of the painted coins would hold; it is a look of this sheet, built nowhere. A ring as D needs either the coins of key 3 cut as frames of the part (the knight\'s painter\'s folder) or a take (the lead\'s yes).', f_b, 2 * cw_up)
    rest_say = wrap("THE GAME'S OWN PIXELS (the dev page, NOT THE BUILD), JPEG a second time: the ring at rest, one body on flat ground, the key part faded, each pixel 4 times; the cell of that strip ends above the two nearest coins. From: " + os.path.basename(rest_name), f_s, 2 * cw_up)
    h_left = 30 + 22 * len(note) + 16 + 20 * len(rest_say) + 8 + rest.height
    h_third = max(24 + faded['C'].height, h_left)
    h_rows = (26 + 20 + one['A'].height + 12) + (24 + up['A'].height + 12) + (h_third + 16)
    h_foot = 26 + 60 + play.height
    sheet = Image.new('RGB', (width, h_head + h_rows + h_foot + M + 200), (22, 22, 26))
    d = ImageDraw.Draw(sheet)
    y = M
    d.text((M, y), title, font=f_t, fill=(255, 255, 255)); y += 44
    for l, f, col in wrapped:
        d.text((M, y), l, font=f, fill=col); y += 26 if f is f_h else 22
    y += 16
    xs = [M + i * (cw_up + GAP) for i in range(4)]
    for (c, name, say), x in zip(cols, xs):
        d.text((x, y), name, font=f_h, fill=(255, 214, 120)); d.text((x, y + 24), say + f'; 100 percent, {ppl:g} px a L', font=f_s, fill=(200, 200, 200))
        sheet.paste(one[c], (x, y + 46))
    y += 46 + one['A'].height + 12
    d.text((M, y), f'THE SAME PIXELS, each {big} times (nearest)', font=f_h, fill=(255, 255, 255)); y += 24
    for (c, _, _), x in zip(cols, xs): sheet.paste(up[c], (x, y))
    y += up['A'].height + 12
    d.text((xs[2], y), f'C AND D AT {fade:g} OF THEIR STRENGTH, as the key stands in the middle of its fade; each pixel {big} times', font=f_h, fill=(255, 255, 255))
    yl = y + 30
    for l in note: d.text((M, yl), l, font=f_b, fill=(226, 226, 226)); yl += 22
    yl += 16
    for l in rest_say: d.text((M, yl), l, font=f_s, fill=(255, 214, 120)); yl += 20
    sheet.paste(rest, (M, yl + 8))
    for c, x in zip('CD', xs[2:]): sheet.paste(faded[c], (x, y + 24))
    y += h_third + 16
    d.text((M, y), "THE GAME'S OWN PIXELS AT PLAY (the dev page, NOT THE BUILD), cut out of a committed sheet, JPEG a second time", font=f_h, fill=(255, 214, 120)); y += 26
    for l in wrap(f'The wide window, steps {first} to {last_step} (the cells\' own labels; the seed and the pace from the record of that sheet) of an own ride of seed {seed}, a cell every {every} steps, each pixel 2 times: key 3, then the last key with the ring fading under the spray. The knight stands on the wreck (by eye). From: ' + os.path.basename(play_name), f_s, width - 2 * M):
        d.text((M, y), l, font=f_s, fill=(200, 200, 200)); y += 20
    y += 6
    sheet.paste(play, (M, y)); y += play.height + M
    sheet = sheet.crop((0, 0, width, y))
    name = "Dusk Knight - Working - The Fox Plunder-Rider's death, key 4 against its card, as painted, as laid by the code and a variant of the painted coins, by script, NOT THE BUILD - %dx%d.jpg" % sheet.size
    buf = io.BytesIO(); sheet.save(buf, 'JPEG', quality=PICKS['quality'], subsampling=0)
    raw = buf.getvalue()
    if len(raw) > PICKS['most']: stop(f'the sheet is {len(raw)} B, over {PICKS["most"]}')
    open(os.path.join(out_dir, name), 'wb').write(raw)
    record = {'what': 'The record of the working sheet of O2607, written by its script.', 'tree': head, 'sheet': {'file': name, 'bytes': len(raw), 'sha256': hashlib.sha256(raw).hexdigest(), 'coding': 'JPEG, quality %d, colour not halved' % PICKS['quality']},
              'card': {'file': CARD, 'line': card_no, 'text': card_line, 'key4': card4}, 'picks': PICKS, 'fromFoxTs': {'coins': n_ring, 'sway': sway},
              'measured': {'key4Pieces': int(ndimage.label(k4[..., 3] > paint_over)[1]), 'key3Coins': n_own, 'key3OtherLoose': other, 'oneCoinPx': cb[2] - cb[0], 'key3CoinPx': [int(min(c[2] for c in own)), int(max(c[2] for c in own))], 'pxPerL': ppl, 'screenPxACanvasPx': round(ppl * per_px, 4), 'ovalPx': [round(rx, 1), round(ry, 1)], 'seenPxAt100': seen},
              'cut': {'boxOfTheCanvasPx': list(box), 'canvasPx': [k3.shape[1], k3.shape[0]], 'beyondTheCanvasPx': beyond, 'paintOnTheRimPx': rim},
              'read': {'ringAtRest': rest_name, 'atPlay': play_name, 'atPlayRecord': f"{PROOF}/{PICKS['atPlay']['record']}", 'atPlaySeed': seed, 'atPlayEvery': every},
              'stated': ['The cut of the sheet at play holds the cells of steps %d to %d: by the labels of the cells, read by eye.' % (first, last_step), 'The knight stands on the wreck in those cells: by eye.',
                         'A frame of the pack is taken to be the paint box of its committed picture (the wreck\'s width, its middle and the coin\'s width are measured so); the oval\'s middle is on the anchor\'s height, as fox.ts lays it on the body\'s place.',
                         'A to D are not drawn by the game; whether C lies as the game lays it is judged by eye against the game\'s own pixels of the ring at rest on this sheet.']}
    open(os.path.join(out_dir, "Dusk Knight - Working - The Fox Plunder-Rider's death, key 4 against its card - record.json"), 'w', encoding='utf8').write(json.dumps(record, indent=1, ensure_ascii=False) + '\n')
    print(name); print(len(raw), 'B', record['sheet']['sha256']); print(json.dumps(record['measured']))


main()
