#!/usr/bin/env python3
"""THE KNIGHT AT A HIT AND IN THE HALF SECOND AFTER IT, THE GAME'S OWN STILLS, for Brandon's eye (the lead's order of
Dec 4, 2026, 11:50 PM MT: `on this main and from the games own stills: the knight at a hit (the flash) and in the
half second after it (the pale hurt outline), wide and upright phone at 100 and 300 percent, your own list of
faults first`).

On a tree of the main named, after `npm run art`, one replay a window, each RECORDED IN THAT WINDOW (WINDOWS below):

  for s in <hit-1> <hit> <hit+1> ... ; do
    npm run view -- --replay <the window's replay> --tick $s --window <key> --out <the window's folder>/s$s
  done
  python3 assets-src/rider/hit-main.py "<short main>" "<words of the tree>" wide=<hit step> phoneUpright=<hit step>

WHY ONE REPLAY A WINDOW: a replay holds the field of the window it was recorded in, and the game's page draws that
field into the window asked. MEASURED on main f66c178e: the wide replay's hit drawn into the upright phone shows his
white shape 312 px wide, where the phone's own replay shows it at the size this script writes into the record
(`flashShape`): a picture no player sees. So the wide window's stills are of replays/la1-1-none-seed-0.json (the cap
row computer) and the upright phone's of judged/la1-1-none-seed-20261202-phone-upright.json (the cap row phone).
The step of a hit is found by `node src/world/rider/dev/proof.mjs --scan <step> --replay <file>` in a window of the
replay's own shape (the scan plays another ride where the window's shape is not the replay's, level.ts `load`).

The stills are the game's page (tools/view.mjs: the build of the tree, the replay stepped, the canvas read), the
interface on. The script finds him on the still OF THE HIT: the largest piece of near-white within 3 L of the
window's middle is his white shape; one box, that shape and MARGIN_L round it, is cut out of every still of the
window (the camera keeps him there; the box and the shape's size are said in the record). It stops with NOT PROVEN
unless: no two stills of a window are equal pixel for pixel inside the box; a still of the flash holds more
near-white pixels in the box than the still before the hit; the first still after the flash holds more pixels of the
outline's pale colour (`edge_ivory_rgb`, read from the data by name) than the still before the hit; and that count
never grows from one still of the safety to the next. What the last tick of the safety holds is written down as
measured and claimed by nothing.
Sizes and times are read by name: `safety_after_hit_s`, `sim_step_hz`, `flash_hit_pulse_s`, and the window's pixels a
L by `view_area_L2`, `view_min_aspect`, `view_max_aspect`. The words of the fresh eye are hit-main.json's. Writes,
under proof/, one sheet a window and two whole stills a window (the flash; the first still after it), each a JPEG of
quality 92, and hit-main-record.json.
"""
import hashlib, io, json, os, sys
import numpy as np
from PIL import Image, ImageDraw, ImageFont
from scipy import ndimage

HERE = os.path.dirname(os.path.abspath(__file__))
ROOT = os.path.abspath(os.path.join(HERE, '..', '..'))
STATUS = 'Generated pictures are in the game by Partner\'s ruling of Dec 4, 2026. Nothing of the game is sold, listed on a store or given a copyright line before Brandon\'s word in writing.'
FONT = '/usr/share/fonts/truetype/dejavu/DejaVuSans.ttf'
BOLD = '/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf'
WINDOWS = {
    'wide': dict(name='wide window', replay='replays/la1-1-none-seed-0.json', folder='out/work/rider/hitmain'),
    'phoneUpright': dict(name='upright phone', replay='judged/la1-1-none-seed-20261202-phone-upright.json', folder='out/work/rider/hitmain-phone'),
}
QUALITY = 92            # the lead's rule: a side-by-side sheet is a JPEG of quality 92
MOST = 3 * 1000 * 1000  # the lead's rule: no proof over 3 MB
BIG = 3                 # the order's 300 percent
MARGIN_L = 0.5          # the cut round his white shape, in L on every side: the sheet's own framing, no number of the game
SHOW = (-1, 0, 2, 3, 5, 8, 15, 23, 29, 30)   # the ticks after the hit laid at 100 percent, where a still of them is there
WIDE = 3300             # the sheet's most width in pixels: a row of pictures wraps at it
LEAST = 1900            # and its least, for the words
NEAR_WHITE = 240        # a channel of a near-white pixel, of 255: this script's reading of `white`, no number of the game
PALE_WITHIN = 2         # how far a channel may lie from the pale line's colour to count as it: this script's reading (the
                        # floor's pale stones lie further off)
BRIGHT, GREY, RUN_MOST = 190, 16, 12   # the band's width: a pixel with every channel at or above BRIGHT and no two channels further apart than
                        # GREY is `bright and neutral`; the band's width is the most frequent run of such pixels along the rows and the
                        # columns of the box, among runs of at most RUN_MOST (a slanted crossing reads longer): this script's reading
BG, INK, DIM = (20, 21, 24), (236, 234, 226), (160, 160, 152)


def stop(why):
    print(f'NOT PROVEN: {why}')
    sys.exit(1)


def setting(name):
    return json.load(open(os.path.join(ROOT, 'src/data/settings.json')))[name]['value']


def prose(name):
    d = json.load(open(os.path.join(ROOT, 'src/data/views.json')))
    def walk(o):
        if isinstance(o, dict):
            if name in o and isinstance(o[name], dict) and 'value' in o[name]:
                return o[name]['value']
            for v in o.values():
                r = walk(v)
                if r is not None:
                    return r
        elif isinstance(o, list):
            for v in o:
                r = walk(v)
                if r is not None:
                    return r
        return None
    v = walk(d)
    return v if v is not None else stop(f'src/data/views.json names no {name}')


def px_per_l(size):
    """The window's pixels a L by the rule of the equal visible area (src/core/window.ts, `visibleArea`; game-plan/BALANCE-feel.md, section 1), its three numbers read by name."""
    w, h = size
    area, least, most = setting('view_area_L2'), setting('view_min_aspect'), setting('view_max_aspect')
    ar = w / h
    clamped = min(most, max(least, ar))
    wide_l, high_l = (area * clamped) ** 0.5, (area / clamped) ** 0.5
    if ar > most:
        wide_l = high_l * ar
    return w / wide_l


def still(step, key):
    w = WINDOWS[key]
    stem = os.path.basename(w['replay'])[:-len('.json')]
    p = os.path.join(ROOT, w['folder'], f's{step}', f'{stem}-s{step}-{key}.png')
    if not os.path.exists(p):
        stop(f'no still {p}')
    return p


def find_him(a, ppl):
    """His white shape on the still of the hit: the largest piece of near-white within 3 L of the window's middle; its box."""
    h, w = a.shape[:2]
    white = a.min(axis=2) >= NEAR_WHITE
    yy, xx = np.ogrid[:h, :w]
    white &= (np.abs(xx - w / 2) < 3 * ppl) & (np.abs(yy - h / 2) < 3 * ppl)
    lab, n = ndimage.label(white)
    if not n:
        stop('no near-white near the middle of the still of the hit')
    sizes = ndimage.sum(white, lab, range(1, n + 1))
    k = int(np.argmax(sizes)) + 1
    ys, xs = np.nonzero(lab == k)
    return [int(xs.min()), int(ys.min()), int(xs.max()) + 1, int(ys.max()) + 1], int(sizes[k - 1])


def band_run(c):
    """The most frequent run, in pixels, of bright neutral pixels along the rows and the columns of a cut (0: no run)."""
    m = (c.min(axis=2) >= BRIGHT) & ((c.max(axis=2) - c.min(axis=2)) <= GREY)
    count = {}
    for grid in (m, m.T):
        for row in grid:
            edges = np.flatnonzero(np.diff(np.concatenate(([0], row.astype(np.int8), [0]))))
            for a, b in zip(edges[::2], edges[1::2]):
                if b - a <= RUN_MOST:
                    count[int(b - a)] = count.get(int(b - a), 0) + 1
    return max(count, key=lambda k: (count[k], -k)) if count else 0


def text(d, xy, s, size=18, fill=INK, bold=False):
    d.text(xy, s, font=ImageFont.truetype(BOLD if bold else FONT, size), fill=fill)


def wrap(d, s, size, width):
    f = ImageFont.truetype(FONT, size)
    out, line = [], ''
    for word in s.split():
        t = (line + ' ' + word).strip()
        if d.textlength(t, font=f) > width and line:
            out.append(line)
            line = word
        else:
            line = t
    return out + [line]


def main():
    if len(sys.argv) < 4:
        stop('usage: hit-main.py "<short main>" "<words of the tree>" <window>=<hit step> ...')
    main_sha, tree = sys.argv[1], sys.argv[2]
    hits = {k: int(v) for k, v in (arg.split('=') for arg in sys.argv[3:])}
    words = json.load(open(os.path.join(HERE, 'hit-main.json')))
    hz = setting('sim_step_hz')
    safety = round(setting('safety_after_hit_s') * hz)
    pulse = round(prose('flash_hit_pulse_s') * hz)
    h = setting('edge_ivory_rgb').lstrip('#')
    pale = tuple(int(h[i:i + 2], 16) for i in (0, 2, 4))
    record = dict(note='MADE BY assets-src/rider/hit-main.py. Read from the stills of the game\'s page (npm run view), the interface on. `flashShape` is the box of his white shape on the still of the hit, `box` the one cut of every still of the window: that shape and marginL round it. `nearWhitePx`: pixels of the box with every channel at or above nearWhite. `palePx`: pixels of the box within paleWithin a channel of edge_ivory_rgb, the line at its full colour. `bandRunPx`: the most frequent run of bright neutral pixels (every channel at or above bright, no two further apart than grey) along the rows and columns of the box, among runs of at most runMost: the width of the band where a band is there, the specks of the floor and of the steel where none is. `differsFromBeforePx`: pixels of the box that are not the still\'s before the hit.',
                  main=main_sha, tree=tree, marginL=MARGIN_L, safetyTicks=safety, flashTicks=pulse, edgeIvoryRgb='#' + h, nearWhite=NEAR_WHITE, paleWithin=PALE_WITHIN, bright=BRIGHT, grey=GREY, runMost=RUN_MOST, windows={})
    made = []
    for key, HIT in hits.items():
        name, REPLAY = WINDOWS[key]['name'], WINDOWS[key]['replay']
        folder = os.path.join(ROOT, WINDOWS[key]['folder'])
        steps = sorted(int(d[1:]) for d in os.listdir(folder) if d.startswith('s') and d[1:].isdigit())
        if HIT - 1 not in steps or HIT not in steps:
            stop(f'{key}: the stills of the step before the hit and of the hit are not there')
        base = np.asarray(Image.open(still(HIT - 1, key)).convert('RGB'))
        hh, ww = base.shape[:2]
        ppl = px_per_l((ww, hh))
        shape, shape_px = find_him(np.asarray(Image.open(still(HIT, key)).convert('RGB')), ppl)
        m = round(MARGIN_L * ppl)
        box = [max(0, shape[0] - m), max(0, shape[1] - m), min(ww, shape[2] + m), min(hh, shape[3] + m)]
        cut = lambda a: a[box[1]:box[3], box[0]:box[2]]
        rows, cuts, seen = [], {}, {}
        for s in steps:
            a = np.asarray(Image.open(still(s, key)).convert('RGB'))
            if a.shape != base.shape:
                stop(f'{key} step {s}: another size')
            c = cut(a).astype(int)
            digest = hashlib.sha256(c.astype(np.uint8).tobytes()).hexdigest()
            if digest in seen:
                stop(f'{key}: the box of step {s} is the box of step {seen[digest]} pixel for pixel')
            seen[digest] = s
            cuts[s] = Image.fromarray(c.astype(np.uint8))
            near = np.abs(c - np.array(pale)).max(axis=2) <= PALE_WITHIN
            rows.append(dict(step=s, afterHit=s - HIT, stillSha256=hashlib.sha256(open(still(s, key), 'rb').read()).hexdigest(),
                             nearWhitePx=int((c.min(axis=2) >= NEAR_WHITE).sum()), palePx=int(near.sum()), bandRunPx=band_run(c),
                             differsFromBeforePx=int((np.abs(c - cut(base).astype(int)).max(axis=2) > 0).sum())))
        by = {r['afterHit']: r for r in rows}
        before = by[-1]
        flash = max((r for r in rows if 0 <= r['afterHit'] < max(pulse, 1) + 1), key=lambda r: r['nearWhitePx'])
        if flash['nearWhitePx'] <= before['nearWhitePx']:
            stop(f"{key}: no still of the hit holds more near-white pixels than the still before it ({flash['nearWhitePx']} against {before['nearWhitePx']})")
        inside = [r for r in rows if pulse <= r['afterHit'] < safety]
        if not inside or inside[0]['palePx'] <= before['palePx']:
            stop(f"{key}: the first still after the flash holds no more pixels of the pale line than the still before the hit")
        for one, two in zip(inside, inside[1:]):
            if two['palePx'] > one['palePx']:
                stop(f"{key}: the pale line grows from step {one['step']} ({one['palePx']} px) to step {two['step']} ({two['palePx']} px)")
        record['windows'][key] = dict(size=[ww, hh], pxPerL=round(ppl, 3), replay=REPLAY, hit=HIT, flashShape=shape, flashShapeWide=shape[2] - shape[0], flashShapeHigh=shape[3] - shape[1], flashShapePx=shape_px, box=box, flashStep=flash['step'], stills=rows)

        # ---- the sheet of this window
        bw, bh = box[2] - box[0], box[3] - box[1]
        show = [r for r in rows if r['afterHit'] in SHOW]
        big = [flash] + ([inside[0], inside[len(inside) // 2], inside[-1]] if len(inside) >= 3 else inside)
        pad, gap, label = 28, 10, 40
        width = max(LEAST, min(WIDE, pad * 2 + max(len(show) * (bw + gap), len(big) * (bw * BIG + gap))))

        def lay(items, scale):
            """Where each picture of a row goes, wrapping at the sheet's width: [(x, y, item)], and the rows' whole height."""
            out, x, y = [], pad, 0
            for it in items:
                if x + bw * scale > width - pad and x > pad:
                    x, y = pad, y + label + bh * scale + 14
                out.append((x, y, it))
                x += bw * scale + gap
            return out, y + label + bh * scale

        small, small_h = lay(show, 1)
        large, large_h = lay(big, BIG)
        probe = ImageDraw.Draw(Image.new('RGB', (8, 8)))
        fault_lines = []
        for wline in words['faults']:
            fault_lines += wrap(probe, wline, 19, width - pad * 2 - 20) + ['']
        status_lines = wrap(probe, STATUS, 15, width - pad * 2)
        head_h, faults_h = 100, 40 + len(fault_lines) * 25
        height = pad + head_h + faults_h + 36 + small_h + 30 + 36 + large_h + 20 + len(status_lines) * 20 + pad
        img = Image.new('RGB', (width, height), BG)
        d = ImageDraw.Draw(img)
        y = pad
        text(d, (pad, y), f'Dusk Knight - the knight at a hit and in the half second after it, {name} {ww}x{hh}, on main {main_sha}', 30, bold=True)
        y += 46
        for line in wrap(d, f'{tree} The game\'s own stills (npm run view), the interface on; {REPLAY}, recorded in this window, the hit at step {HIT}; the safety after a hit is {safety} ticks, the flash {pulse}. Measured on the stills by hit-main.py; no picture is given a number.', 17, width - pad * 2)[:2]:
            text(d, (pad, y), line, 17, DIM)
            y += 23
        y = pad + head_h
        text(d, (pad, y), words['faultsTitle'], 21, bold=True)
        y += 34
        for line in fault_lines:
            text(d, (pad + 10, y), line, 19)
            y += 25
        y += 6
        text(d, (pad, y), 'AT 100 PERCENT, the pixels of the still. Under each: near-white pixels, pixels at the pale line\'s full colour, the band\'s most frequent run across in px', 19, bold=True)
        y += 36
        for x, dy, r in small:
            a = r['afterHit']
            what = 'before the hit' if a < 0 else 'the hit' if a == 0 else f'{a} ticks after' if a < safety else f'{a} after, safety over'
            text(d, (x, y + dy), f"step {r['step']}: {what}", 14)
            text(d, (x, y + dy + 19), f"white {r['nearWhitePx']}, pale {r['palePx']}, run {r['bandRunPx']}", 13, DIM)
            img.paste(cuts[r['step']], (x, y + dy + label))
        y += small_h + 30
        text(d, (pad, y), f'AT {BIG * 100} PERCENT, each pixel of the still drawn {BIG} by {BIG}, none made up', 19, bold=True)
        y += 36
        for x, dy, r in large:
            a = r['afterHit']
            text(d, (x, y + dy), f"step {r['step']}: " + ('the flash' if r is flash else f"{a} ticks after the hit, {r['palePx']} px at the pale line's full colour"), 17)
            img.paste(cuts[r['step']].resize((bw * BIG, bh * BIG), Image.NEAREST), (x, y + dy + label))
        y += large_h + 20
        for line in status_lines:
            text(d, (pad, y), line, 15, DIM)
            y += 20
        out = os.path.join(HERE, 'proof', f'Dusk Knight - Knight at a hit and in the half second after it, {name}, the game\'s own stills on main {main_sha} - {width}x{height}.jpg')
        buf = io.BytesIO()
        img.save(buf, 'JPEG', quality=QUALITY, subsampling=0)
        if buf.tell() > MOST:
            stop(f'{os.path.basename(out)} is {buf.tell()} B, over {MOST}')
        open(out, 'wb').write(buf.getvalue())
        made.append((out, buf.tell()))
        record['windows'][key]['sheet'] = os.path.relpath(out, ROOT)
        # ---- the two whole stills of this window, as the game's page gave them (a JPEG of the same quality: the PNG is over the proof's most)
        whole = []
        for r, what in ((flash, 'the flash'), (inside[0], f"the hurt outline {inside[0]['afterHit']} ticks after")):
            pic = Image.open(still(r['step'], key)).convert('RGB')
            path = os.path.join(HERE, 'proof', f"Dusk Knight - Knight at a hit, {what}, {name}, the game's own still of step {r['step']} on main {main_sha} - {ww}x{hh}.jpg")
            buf = io.BytesIO()
            pic.save(buf, 'JPEG', quality=QUALITY, subsampling=0)
            if buf.tell() > MOST:
                stop(f'{os.path.basename(path)} is {buf.tell()} B, over {MOST}')
            open(path, 'wb').write(buf.getvalue())
            made.append((path, buf.tell()))
            whole.append(os.path.relpath(path, ROOT))
        record['windows'][key]['wholeStills'] = whole
    with open(os.path.join(HERE, 'proof', 'hit-main-record.json'), 'w') as f:
        json.dump(record, f, indent=1)
        f.write('\n')
    for out, n in made:
        print(f'PROVEN: {os.path.basename(out)} ({n} B)')


if __name__ == '__main__':   # hit-flashing.py reads this file's readings and words by name
    main()
