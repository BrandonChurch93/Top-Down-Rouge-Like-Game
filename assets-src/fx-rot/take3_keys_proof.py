#!/usr/bin/env python3
"""TAKE 3'S KEYS AS BUILT: the sheet of the blight death's splash (fx-rot) as the painter of src/world/effects lays
it from the pack (the lead's word of Dec 4, 2026, 11:16 AM MT: "take 3 is the working look"; O1056's measure from
that word on: "no wider than 2.13 of the dying body's box, its widest row on the box's foot, no longer than the
death").

    python3 assets-src/fx-rot/take3_keys_proof.py <stills> "<the tree, in words>"

<stills>: the folders the still tool wrote (src/world/effects/dev/still.mjs), for each of the four deaths of
look_proof.CASES, the ticks TICKS after the death:
    <case>-ground   --rot ground : the built game with the stain and the curls, NO splash;
    <case>-whole    --rot whole  : the splash where the scene lists the death's burst TODAY (over the bodies);
    <case>-under    --rot under  : the splash LAID BY THE DEV PAGE UNDER THE LIVING BODIES (R108 of kit/REQUESTS.md
                                   asks the scene for this order; dev.ts, RotMode).
and, where it stands, rotcount-<window>.json (--rotcount): every death of a stored ride, for the count of splashes
at once.

EVERY PICTURE OF A STILL ROW IS A STILL OF THE BUILT GAME, cut and, where it says so, enlarged. This script PROVES,
before a sheet is written, and stops (assert) where a claim does not hold; all of it measured on the stills
themselves, as the change between two stills of one tick:
  1. the stills set side by side differ (not equal pixel for pixel), and before `ROT_KEYS.from` of the burst's life
     the still with the splash EQUALS the still without it (nothing is laid while the death's white flash stands);
  2. THE WIDTH: the splash as drawn (--rot whole against --rot ground) is no wider than `ROT_KEYS.wide` of the dying
     body's box (both sides of the box the bodies' painter states, read by the camera of the drawn picture) plus
     EDGE px, and the widest key is that wide within EDGE px;
  3. THE PLACE: its widest row lies on the box's foot and its middle on the body's place, the offsets said in px (0
     wanted) and each at the most PLACE px;
  4. UNDER THE BODIES: the page's own count says the items it laid were that picture's own (stale 0); the still
     differs from the still without the splash; it shows no splash where the still over the bodies shows none; the
     pixels of the splash the bodies cover are counted and said.
THE OUTLINE'S PAIR is laid by this script (said on its row): the whole key as painted and with its dark outer line
at half its opacity (cut.py, soften), on the palest and the darkest floor of the eight lands.
"""
import glob, json, os, sys
import numpy as np
from PIL import Image
HERE = os.path.dirname(os.path.abspath(__file__))
sys.path.insert(0, HERE)
import look_proof as L  # noqa: E402
from look_proof import about, cell, change, lay, row, share, still, finish  # noqa: E402
import importlib.util  # noqa: E402
_spec = importlib.util.spec_from_file_location('rot_cut', os.path.join(HERE, 'cut.py'))   # this folder's own cut.py, by its path: other parts' are named cut too
C = importlib.util.module_from_spec(_spec)
_spec.loader.exec_module(C)

KEYS, TREE = os.path.abspath(sys.argv[1]), sys.argv[2]
TICKS = (1, 3, 4, 7, 11, 15)   # the ticks after the death shown
SEEN = 24            # of 765: a pixel whose three channels changed by more than this in sum counts as painted
EDGE = 3             # px: the scaling's own spread at an edge
PLACE = 3            # px: a place holds within this
BRIGHT = 230         # of 255: a pixel brighter than this is counted as the death's white flash
TRY = 0.5            # the outline's try: its opacity at this share
STATUS = 'Generated pictures are in the game by Partner\'s ruling of Dec 4, 2026. Nothing of the game is sold, listed on a store or given a copyright line before Brandon\'s word in writing.'
NAMES = {'splash-burst': 'BURSTING', 'splash-whole': 'WHOLE', 'splash-sink': 'SINKING'}


def seen(a, b):
    return change(a, b).sum(axis=2) > SEEN


def luma(im):
    a = np.asarray(im.convert('RGB')).astype(float)
    return 0.2126 * a[..., 0] + 0.7152 * a[..., 1] + 0.0722 * a[..., 2]


def key_at(m, life):
    low, sag, start = share('const ROT_KEYS', 'lowUntil'), share('const ROT_KEYS', 'sagFrom'), share('const ROT_KEYS', 'from')
    t = m / life
    if t < start:
        return None, 0.0, t
    if t < low:
        return 'splash-burst', 1.0, t
    if t < sag:
        return 'splash-whole', 1.0, t
    u = (t - sag) / (1 - sag)
    return 'splash-sink', 1 - u * u, t


def crowd(life, start):
    """The most splashes laid at once, were every death of a stored ride a rotted one: by window, over every tick."""
    out = []
    for f in sorted(glob.glob(os.path.join(KEYS, 'rotcount-*.json'))):
        d = json.load(open(f))
        first = int(np.ceil(start * life))   # the first tick after the death on which the splash is laid
        for name, kills in (('every death of the ride', [k[0] for k in d['kills']]), ('the deaths inside the window', [k[0] for k in d['kills'] if k[1]])):
            if not kills:
                continue
            on = np.zeros(max(kills) + life + 2, int)
            for t in kills:
                on[t + first:t + life] += 1
            at = int(on.argmax())
            out.append((os.path.basename(f)[len('rotcount-'):-len('.json')], d['replay'], len(d['kills']), name, int(on.max()), at, d['from'], d['endedAt']['tick'] if d.get('endedAt') else d['to']))
    return out


def main():
    wide = share('const ROT_KEYS', 'wide')
    life_s, life = L.burst_ticks()
    index = json.load(open(os.path.join(HERE, 'pieces', 'index.json')))
    pieces = {n: Image.open(os.path.join(HERE, 'pieces', n + '.png')) for n in NAMES}
    widest = max(p.width for p in pieces.values())
    counted = crowd(life, share('const ROT_KEYS', 'from'))
    said_crowd = ('THE MOST SPLASHES AT ONCE, MEASURED on the stored rides, were every death a rotted one (no ride of the page carries the line; the rules lay the spread at a true death alone): '
                  + '; '.join(f'{w} ({ride}, {n} deaths from tick {a} to {b}): {name}: {most} at tick {at}' for w, ride, n, name, most, at, a, b in counted) + '. ') if counted else ''
    rows = [row('DUSK KNIGHT: TAKE 3\'S KEYS AS BUILT: THE SPLASH AT A ROTTED BODY\'S DEATH, LOW AND AS WIDE AGAINST ITS BODY AS THE APPROVED FX5-6 SHOWS IT, AS THE PAINTER LAYS IT FROM THE PACK; AND LAID UNDER THE LIVING BODIES BY THE DEV PAGE.', size=40),
            row(f'THE TREE: {TREE}. THE KEYS: assets-src/fx-rot/pieces/ (splash-burst, splash-whole, splash-sink), cut by assets-src/fx-rot/cut.py from original/t3_rot.png (GENERATED by generate_image, the model gpt_image_2_6_flare named in the call; the tool\'s file, bytes untouched; no pixel scaled, the outline at {index["shares"]["outline"]:g} of its opacity). '
                f'WORKING PICTURES: Brandon has not seen them. THE MEASURE (O1056, the lead, Dec 4, 11:16 AM MT): "no wider than 2.13 of the dying body\'s box, its widest row on the box\'s foot, no longer than the death"; the width {wide:g} is READ BY EYE on FX5-6 (ROT_KEYS.wide), not measured by a program. '
                f'THE BURST\'S SHOWN LIFE: {life_s} s, {life} ticks (read by name). Nothing is laid before {share("const ROT_KEYS", "from"):g} of it (the death\'s white flash thins first), the bursting key until {share("const ROT_KEYS", "lowUntil"):g}, the whole key until {share("const ROT_KEYS", "sagFrom"):g}, then the sinking key, thinning to nothing. '
                f'EVERY STILL IS THE BUILT GAME on the real rules, each window\'s own stored ride as recorded; the rot is stood in by the dev page at every death (no ride carries the blight line). TWO ORDERS: "OVER": where the scene lists the death\'s burst today, over the bodies. '
                f'"UNDER": LAID BY THE DEV PAGE UNDER THE LIVING BODIES, as R108 of kit/REQUESTS.md asks of the scene (the page lays the rot\'s own painter before the first painted body of the picture; not the scene\'s own order yet). '
                + said_crowd + STATUS, size=24)]
    numbers = {'wide': wide, 'crowd': counted}
    across_l = []
    for key, title, window, death in L.CASES:
        over_cells, under_cells, big_cells, said, flash = [], [], [], [], []
        k0 = None
        for m in TICKS:
            s_g, base, _ = still(os.path.join(KEYS, f'{key}-ground'), death + m, window)
            s_w, built, _ = still(os.path.join(KEYS, f'{key}-whole'), death + m, window)
            s_u, under, _ = still(os.path.join(KEYS, f'{key}-under'), death + m, window)
            for s, mode in ((s_g, 'ground'), (s_w, 'whole'), (s_u, 'under')):
                assert s['rot']['mode'] == mode, (key, m, s['rot']['mode'])
            k0 = [k for k in s_w['rot']['deaths'] if k['tick'] == death][0]
            ku = [k for k in s_u['rot']['deaths'] if k['tick'] == death][0]
            x0, y0, x1, y1 = k0['whole']
            assert k0['whole'] == ku['whole'] and k0['px'] == ku['px'], (key, m, 'the two stills are not of one picture')
            bw, bh = x1 - x0, y1 - y0
            across_l.append(bw / s_w['pxPerL'])
            cx, cy = round(k0['px']), round((y0 + y1) / 2)
            name, alpha, t = key_at(m, life)
            # the death's white flash on the body: the pixels of its box brighter than BRIGHT, in the still without the splash
            lit = luma(base)[max(0, int(y0)):int(y1) + 1, max(0, int(x0)):int(x1) + 1]
            flash.append(f'+{m}: {int((lit > BRIGHT).sum())}')
            d = seen(built, base)
            du = seen(under, base)
            if name is None:
                assert not change(built, base).any() and not change(under, base).any(), (key, m, 'a splash is laid before its time')
                said.append(f'+{m} (t {t:.2f}): NOTHING LAID: the stills with the splash equal the still without it pixel for pixel')
                over_cells.append(cell(about(built, cx, cy, 170, 170), f'+{m}: nothing yet'))
                under_cells.append(cell(about(under, cx, cy, 170, 170), f'+{m}: nothing yet'))
                continue
            assert d.any() and du.any(), (key, m, 'a still with the splash equals the still without it')
            ys, xs = np.nonzero(d)
            gw, gh = int(xs.max() - xs.min() + 1), int(ys.max() - ys.min() + 1)
            want = wide * bw * pieces[name].width / widest
            assert gw <= wide * bw + EDGE, (key, m, 'the splash is wider than the look\'s width of the box', gw, wide * bw)
            assert abs(gw - want) <= EDGE + 1, (key, m, 'the key is not as wide as its share of the widest', gw, want)
            # its widest row: the rows whose paint reaches from side to side at least WIDEST of the widest
            ext = np.array([(np.nonzero(r)[0].max() - np.nonzero(r)[0].min() + 1) if r.any() else 0 for r in d])
            rows_w = np.nonzero(ext >= ext.max() * C.WIDEST)[0]
            off_foot = float(rows_w.mean()) - y1
            off_mid = (xs.min() + xs.max()) / 2 - k0['px']
            assert abs(off_foot) <= PLACE, (key, m, 'the widest row is not on the box\'s foot', off_foot)
            assert abs(off_mid) <= PLACE, (key, m, 'the splash\'s middle is not on the body\'s place', off_mid)
            u = ku['under']
            assert u['stale'] == 0 and u['laid'] == 1, (key, m, 'the page did not lay this picture\'s own item under the bodies', u)
            stray = int((du & ~d).sum())
            assert stray <= EDGE * 4, (key, m, 'under the bodies the still shows a splash where the still over them shows none', stray)
            covered = int((d & ~du).sum())
            unpainted = sum(n for k, n in s_u['counts']['unpainted'].items() if k.startswith('enemy|'))
            assert change(under, built).any() or covered == 0, (key, m)
            said.append(f'+{m} (t {t:.2f}): {NAMES[name].lower()} at {alpha:.2f}: {gw}x{gh} px = {gw / bw:.2f} of the box\'s width ({wide * bw:.0f} px allowed) and {gh / bh:.2f} of its height; its widest row {off_foot:+.1f} px from the box\'s foot, its middle {off_mid:+.1f} px from the body\'s place (0 wanted); '
                        f'under the bodies {covered} of its {int(d.sum())} px are covered by them' + (f'; {unpainted} stand-in bodies in the picture' if unpainted else ''))
            legend = f'+{m}: {NAMES[name]}' if alpha > 0.995 else f'+{m}: SINKS {alpha:.2f}'   # a still's legend at 100 percent is 170 px wide
            over_cells.append(cell(about(built, cx, cy, 170, 170), legend))
            under_cells.append(cell(about(under, cx, cy, 170, 170), legend))
            if m in (TICKS[2], TICKS[3], TICKS[4]):
                big_cells.append(cell(about(built, cx, cy, 124, 124), f'+{m} OVER, 300 percent', 3))
                big_cells.append(cell(about(under, cx, cy, 124, 124), f'+{m} UNDER, 300 percent', 3))
        numbers[key] = said
        body = k0['body'].replace('enemy_la1_', '').replace('_', ' ')
        rows.append(row(f'{title}. The death at tick {death} of a {body}; its box {round(bw)}x{round(bh)} px ({k0["by"]}; STATED by the bodies\' painter, read by the camera of the drawn picture). THE DEATH\'S WHITE FLASH, MEASURED (the pixels of the box brighter than {BRIGHT}, in the still without the splash): {", ".join(flash)}. '
                        f'MEASURED on the stills: ' + '; '.join(said) + '. LEFT SIX: OVER (as the scene lists it today). RIGHT SIX: UNDER THE LIVING BODIES (laid by the dev page). 100 percent, the game\'s size.',
                        over_cells + under_cells, gap=10, size=22))
        rows.append(row('The same death at 300 percent (enlarged for the reader: not the game\'s size), each tick OVER and then UNDER.', big_cells, gap=10, size=22))
    # THE OUTLINE'S PAIR, laid by this script: the whole key as painted and with its dark outer line at TRY of its opacity
    take = Image.open(os.path.join(HERE, 'original', 't3_rot.png'))
    painted = L.rot_pieces(take)[1]
    soft = C.soften(painted, TRY)
    line = C.outline(painted)
    assert line.any() and (np.asarray(soft) != np.asarray(painted)).any()
    across = float(np.median(across_l))
    pair, pair_said = [], []
    for floor in ('palest', 'darkest'):
        for window, words in (('phoneUpright', 'the upright phone'), ('wide', 'the wide window')):
            ppl = [s for s in json.load(open(os.path.join(KEYS, [c[0] for c in L.CASES if c[2] == window][0] + '-ground', [n for n in sorted(os.listdir(os.path.join(KEYS, [c[0] for c in L.CASES if c[2] == window][0] + '-ground'))) if n.startswith('FACTS')][0])))['stills'] if s.get('window') == window][0]['pxPerL']
            ground, f = L.land_floor(floor, window, ppl, 4.0)
            w = wide * across * ppl
            h = painted.height * w / painted.width
            x, y = ground.width / 2 - w / 2, ground.height / 2 - h / 2
            a, b = lay(ground, painted, x, y, w, h), lay(ground, soft, x, y, w, h)
            n = int((change(a, b).sum(axis=2) > 0).sum())
            assert n > 0, (floor, window, 'the pair is one picture')
            cx, cy = ground.width // 2, ground.height // 2
            side = min(ground.width, 280)
            pair.append(cell(about(a, cx, cy, side, 150), f'{floor}, {words}: AS PAINTED'))
            pair.append(cell(about(b, cx, cy, side, 150), f'the line at {TRY:g} ({n} px differ)'))
            pair_said.append(f'{floor} floor ({f["picture"].split("/")[-1]}), {words} at {ppl:.1f} px a L: the key {w:.0f} px wide, {n} px differ')
    rows.append(row(f'THE OUTLINE AT A LOWER STRENGTH, A TRY BY SCRIPT, NO NEW TAKE (the lead, 11:16 AM: "try the outline at a lower strength by the script ... one pair at 100 percent on the palest and the darkest floor, and pick"). LAID BY THIS SCRIPT on a cut of the land\'s approved floor picture, not a still of the game: '
                    f'the whole key {wide:g} widths of the median box of the four deaths ({across:.2f} L), as painted and with its dark outer line (paint darker than {C.DARK} of 255 within {C.RIM} px of the clear ground, {int(line.sum())} px of the take) at {TRY:g} of its opacity; nothing else is touched. MEASURED: ' + '; '.join(pair_said) + '. 100 percent.',
                    pair, gap=10, size=22))
    w = L.words('rot3keys')
    if w:
        rows.append(row(w, size=26))
    finish(rows, os.path.join(HERE, 'proof'), 'Dusk Knight - Take 3 keys of the blight death splash as built no wider than 2.13 of the dying body box its widest row on the box foot over the bodies and laid under them with the outline pair 100 and 300 percent')
    print(json.dumps(numbers, indent=1))


if __name__ == '__main__':
    main()
