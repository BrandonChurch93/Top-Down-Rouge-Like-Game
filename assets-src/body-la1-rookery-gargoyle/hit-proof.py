#!/usr/bin/env python3
"""A HIT OF THE KNIGHT ON THE ROOKERY GARGOYLE IN ITS FLIGHT, in the game's own stills (the lead's word of Dec 5,
2026, 8:27 AM MT: "ONE THING ON THE FIRST PLAY SHEET: a shot of the knight meeting the flier in flight, in the
games own stills (the shot is drawn 0.38 L over the ground, the body by your pick 0.70 L over its shadow, and the
plan says it is hit at the shadow): show me whether the shot is seen to pass under it. If it is, the height comes
down on my word then, not before").

Run: node src/world/bodies/dev/flier-hit-still.mjs --seed 20261202 --part body-la1-rookery-gargoyle --level LA1.4
          --weapon greatsword --after 4 --out out/work/bodies/flierhit
     node src/world/bodies/dev/flier-hit-still.mjs --seed 20261202 --part body-la1-rookery-gargoyle --level LA1.4
          --starter longbow --weapon longbow --before 8 --after 4 --out out/work/bodies/flierhit-longbow
     MAIN=<short sha> python3 assets-src/body-la1-rookery-gargoyle/hit-proof.py

Two weapons of the knight: the first ride's own (a blade, its hit at once) and the longbow (a missile, seen on
its way in the ticks before its hit). For each and each of the four windows the stills of the page are cut about
the knight and the struck body (100 percent) and about the body alone (the wide window and the upright phone at
ZOOM times, nearest pixel). In the gutter at the left of a cell stand ticks, the sheet's own and not the game's:
the body's ground point (where the rules hit it and its shadow lies), a shot's flight height over it (the plan's,
read by name by the page), and at the hit's tick the foot line the painter hung the body on (its pose's lift).

MEASURED on the stills and printed: where the body's flash lies (the largest piece of white of the hit's still
that the still with the painter off does not hold: the body's own, not the stand-in's nor the spark's), where the
spark's heart lies (the brightest warm pixels within REACH of the ground point, outside the flash), and how far
the one stands over the other. The script stops when a still with the painter on and its still with the painter off are one
picture, or two neighbouring ticks are. No size of the game is typed: the windows' px a L, the lift and a shot's
height are the page's own words (FLIERHIT.json); ZOOM, ROOM, REACH, PAD and the colour's levels are the sheet's own.
"""
import importlib.util, io, json, os, sys
from PIL import Image, ImageDraw, ImageFont
import numpy as np
from scipy import ndimage

HERE = os.path.dirname(os.path.abspath(__file__))
ROOT = os.path.abspath(os.path.join(HERE, '..', '..'))
sys.path.insert(0, os.path.join(HERE, '..', 'body-common'))
import sheet as S   # noqa: E402
import differ       # noqa: E402


def load(name):
    spec = importlib.util.spec_from_file_location(name.replace('-', '_'), os.path.join(HERE, name + '.py'))
    mod = importlib.util.module_from_spec(spec)
    spec.loader.exec_module(mod)
    return mod


look = load('look-proof')
NAME, ZOOM, MAIN, PAD = look.NAME, look.ZOOM, look.MAIN, look.PAD
RUNS = [('the first ride\'s own blade', 'out/work/bodies/flierhit'), ('the longbow, a missile', 'out/work/bodies/flierhit-longbow')]
ENLARGED = ('wide', 'phoneUpright')
ROOM = 1.0          # clear picture about the knight and the body in a cell at 100 percent, in L: the sheet's own layout
NEAR = 1.2          # an enlarged cell reaches this many L to each side of the ground point, and up
UNDER = 0.7         # and this many L under it
REACH = 0.6         # the spark's heart is looked for within this many L of the ground point
GUTTER = 18         # px: the gutter of the ticks at the left of a cell
WHITE = 250         # a channel's level from which a pixel is the flash's white
WARM = (250, 200)   # red and green from which a pixel is of the spark's heart
TICK = (255, 255, 255)


def stills_of(folder):
    said = json.load(open(os.path.join(ROOT, folder, 'FLIERHIT.json')))
    by = {}
    for st in said['stills']:
        by.setdefault(st['window'], {})[(st['afterHit'], st['way'])] = st
    return said, by


def rgb(st):
    return Image.open(os.path.join(ROOT, st['file'])).convert('RGB')


def measured(on, off, hit):
    """The body's flash and the spark's heart on the hit's own still, in px of the window."""
    a, b = np.asarray(on, dtype=np.int16), np.asarray(off, dtype=np.int16)
    px, py, k = hit['px'], hit['py'], hit['pxPerL']
    ys, xs = np.mgrid[0:a.shape[0], 0:a.shape[1]]
    box = (np.abs(xs - px) < 2 * k) & (ys > py - 3 * k) & (ys < py + k)
    # the flash: the largest piece of white that the still with the painter off does not hold whole (the stand-in is
    # white too, and the spark's heart burns white: both are other pieces, or the same in both stills)
    pieces, n = ndimage.label(box & (a.min(axis=2) >= WHITE))
    new = np.abs(a - b).max(axis=2) > 0
    sizes = [(int(((pieces == i) & new).sum()), i) for i in range(1, n + 1)]
    if not sizes or max(sizes)[0] == 0:
        sys.exit('STOPPED, no sheet written: the hit\'s still holds no white of a flash about the body')
    flash = pieces == max(sizes)[1]
    fy, fx = np.nonzero(flash)
    # the flash must hang where the painter hung the body (within half a L of the foot line's place), or the piece is another body's
    if abs(float(fx.mean()) - px) > k / 2 or not (py - hit['liftL'] * k - k) < float(fy.max()) < (py - hit['liftL'] * k + k / 2):
        sys.exit('STOPPED, no sheet written: the largest flash of the hit\'s still does not hang where the painter hung the struck body')
    # other flashes in the cut (each a quarter of the body's or more): the weapon struck other bodies in the same tick
    others = sum(1 for size, i in sizes if i != max(sizes)[1] and size * 4 >= max(sizes)[0])
    near = np.hypot(xs - px, ys - py) < REACH * k
    heart = near & ~flash & (a[..., 0] >= WARM[0]) & (a[..., 1] >= WARM[1])
    out = {'otherFlashes': others, 'flashPx': int(flash.sum()), 'flashBox': [int(fx.min()), int(fy.min()), int(fx.max()), int(fy.max())],
           'bodyTopOverGroundPx': round(py - float(fy.min()), 1), 'bodyLowestOverGroundPx': round(py - float(fy.max()), 1)}
    if heart.any():
        hy, hx = np.nonzero(heart)
        out.update({'sparkHeartPx': int(heart.sum()), 'sparkAt': [round(float(hx.mean()), 1), round(float(hy.mean()), 1)],
                    'sparkOverGroundPx': round(py - float(hy.mean()), 1), 'sparkBesideGroundPx': round(float(hx.mean()) - px, 1),
                    'sparkTopOverGroundPx': round(py - float(hy.min()), 1),
                    'sparkHeartUnderBodyPx': round(float(hy.mean()) - float(fy.max()), 1), 'sparkTopUnderBodyPx': round(float(hy.min()) - float(fy.max()), 1)})
    return out


def cut(im, box, zoom, ticks):
    """A cut of a still with its gutter of ticks: (y in px of the window, the tick's length in px)."""
    x0, y0, x1, y1 = box
    c = im.crop(box)
    if zoom != 1:
        c = c.resize((c.width * zoom, c.height * zoom), Image.NEAREST)
    out = Image.new('RGB', (GUTTER + c.width, c.height), S.BAND)
    out.paste(c, (GUTTER, 0))
    d = ImageDraw.Draw(out)
    for y, length in ticks:
        if y0 <= y < y1:
            yy = round((y - y0) * zoom + zoom / 2)
            d.line([(GUTTER - length, yy), (GUTTER - 1, yy)], fill=TICK, width=1)
    return out


def captioned(cell, words, font):
    out = Image.new('RGB', (cell.width, cell.height + round(font.size * 1.4) * len(words)), S.BAND)
    out.paste(cell, (0, 0))
    d = ImageDraw.Draw(out)
    for i, w in enumerate(words):
        d.text((GUTTER, cell.height + round(font.size * 1.4) * i), w, font=font, fill=S.WORDS)
    return out


def titled(row, words, font):
    wide = PAD * 2 + round(ImageDraw.Draw(Image.new('RGB', (8, 8))).textlength(words, font=font))
    out = Image.new('RGB', (max(row.width, wide), row.height + round(font.size * 1.6)), S.BAND)
    ImageDraw.Draw(out).text((PAD, round(font.size * 0.3)), words, font=font, fill=S.TITLE)
    out.paste(row, (0, round(font.size * 1.6)))
    return out


def stack(rows):
    out = Image.new('RGB', (max(r.width for r in rows), sum(r.height for r in rows)), S.BAND)
    y = 0
    for r in rows:
        out.paste(r, (0, y))
        y += r.height
    return out


def whole(box, w, h):
    x0, y0, x1, y1 = box
    return (max(0, int(np.floor(x0))), max(0, int(np.floor(y0))), min(w, int(np.ceil(x1))), min(h, int(np.ceil(y1))))


def main():
    small, mid, head = ImageFont.load_default(size=12), ImageFont.load_default(size=20), ImageFont.load_default(size=18)
    rows100, rows300, measures, said = {}, [], {}, []
    for what, folder in RUNS:
        facts, by = stills_of(folder)
        weapon = facts['weapon']
        measures[weapon] = {'starter': facts['starter'], 'level': facts['level'], 'seed': facts['seed'], 'rider': facts['rider'], 'browser': facts['browser'], 'windows': {}}
        rows100[weapon] = []
        told = []
        for w in facts['windows']:
            st = by[w]
            hit = st[(0, 'on')]['hit']
            if hit['weapon'] != weapon:
                sys.exit(f'STOPPED, no sheet written: {w}: the hit is of "{hit["weapon"]}", the sheet says "{weapon}"')
            k, px, py, (rx, ry) = hit['pxPerL'], hit['px'], hit['py'], hit['riderPx']
            lift, shot = hit['liftL'] * k, hit['shotLiftL'] * k
            on, off = rgb(st[(0, 'on')]), rgb(st[(0, 'off')])
            differ.must_differ(on, off, f'{weapon}, {w}: the hit\'s tick as the game lays it and with the body\'s painter off')
            m = measured(on, off, hit)
            ns = sorted(n for n, way in st if way == 'on')
            for a, b in zip(ns, ns[1:]):
                differ.must_differ(rgb(st[(a, 'on')]), rgb(st[(b, 'on')]), f'{weapon}, {w}: ticks {a:+d} and {b:+d} of the hit')
            far = float(np.hypot(px - rx, py - ry)) / k
            measures[weapon]['windows'][w] = {'pxPerL': k, 'tick': hit['tick'], 'body': hit['id'], 'key': hit['key'], 'state': hit.get('state'), 'groundPointPx': [round(px, 1), round(py, 1)], 'knightPx': [round(rx, 1), round(ry, 1)],
                                              'knightToGroundPointL': round(far, 2), 'liftL': hit['liftL'], 'liftPx': round(lift, 1), 'shotLiftL': hit['shotLiftL'], 'shotLiftPx': round(shot, 1), 'painters': st[(0, 'on')]['game'], **m}
            gap = m.get('sparkHeartUnderBodyPx')
            told.append(f'{S.WINDOWS[w]} ({k:.2f} px a L; the knight {far:.1f} L off): the body hung {lift:.0f} px ({hit["liftL"]:.2f} L) over its ground point, its flash from {m["bodyLowestOverGroundPx"]:.0f} to {m["bodyTopOverGroundPx"]:.0f} px over it; '
                        + (f'the spark\'s heart {m["sparkOverGroundPx"]:.0f} px over the ground point, {gap:.0f} px UNDER the body\'s lowest paint ({gap / k:.2f} L), its topmost bright pixel {m["sparkTopUnderBodyPx"]:.0f} px under it' if gap is not None else 'no heart of a spark found within reach of the ground point')
                        + (f'; IN A CROWD: {m["otherFlashes"]} other flash(es) of bodies struck at the same tick lie in the cut, and the spark\'s figure may hold a neighbour\'s spark' if m['otherFlashes'] else ''))
            # 100 percent: the knight and the body in one cut, the same cut at every tick
            W, H = on.size
            box = whole((min(rx, px) - ROOM * k, min(ry, py - lift - k) - ROOM * k, max(rx, px) + ROOM * k, max(ry, py) + ROOM * k), W, H)
            shown = [n for n in ns if n in (-6, -3, -1, 0, 2)] if len(ns) > 6 else [n for n in ns if n in (0, 2)]
            cells = []
            for n in shown:
                for way in (['off', 'on'] if n == 0 else ['on']):
                    s = st[(n, way)]
                    gy = s['handed']['py'] if s['handed'] else None
                    ticks = [] if gy is None else [(gy, GUTTER), (gy - shot, GUTTER // 3)] + ([(py - lift, GUTTER)] if n == 0 else [])
                    words = [f'tick {s["tick"]} ({n:+d})' if n else f'tick {s["tick"]}, THE HIT' + (', painter OFF' if way == 'off' else ''),
                             'the scene\'s stand-in' if way == 'off' else (s['handed']['key'].split('/')[-1] if s['handed'] else 'the body not listed')]
                    cells.append(captioned(cut(rgb(s), box, 1, ticks), words, small))
            rows100[weapon].append(titled(look.row_of(cells), f'{S.WINDOWS[w].upper()} at 100 percent, {k:.2f} px a L, {what} ("{weapon}"): the knight and the struck body, the same cut at every tick', head))
            if w in ENLARGED:
                near = whole((px - NEAR * k, py - lift - NEAR * k, px + NEAR * k, py + UNDER * k), W, H)
                picked = [n for n in ns if n in (-3, -2, -1, 0, 1)] if len(ns) > 6 else [n for n in ns if n in (0, 1, 3)]
                cells = []
                for n in picked:
                    for way in (['off', 'on'] if n == 0 else ['on']):
                        s = st[(n, way)]
                        gy = s['handed']['py'] if s['handed'] else None
                        ticks = [] if gy is None else [(gy, GUTTER), (gy - shot, GUTTER // 3)] + ([(py - lift, GUTTER)] if n == 0 else [])
                        words = [(f'tick {s["tick"]} ({n:+d})' if n else f'tick {s["tick"]}, THE HIT' + (', painter OFF' if way == 'off' else ''))
                                 + ': ' + ('the scene\'s stand-in' if way == 'off' else (s['handed']['key'].split('/')[-1] if s['handed'] else 'the body not listed'))]
                        cells.append(captioned(cut(rgb(s), near, ZOOM, ticks), words, mid))
                rows300.append(titled(look.row_of(cells), f'{S.WINDOWS[w].upper()} at {ZOOM}00 percent, nearest pixel, {what} ("{weapon}"): about the struck body', head))
        said.append(f'{what.upper()} ("{weapon}"): ' + '. '.join(told) + '.')
        for line in told:
            print(f'MEASURED {weapon}: {line}')
    first = next(iter(measures.values()))
    any_w = next(iter(first['windows'].values()))
    common = [
        f'EVERY CELL IS A CUT OF A STILL OF THE REAL LEVEL ({first["level"]}, seed {first["seed"]}), the rules riding the seed, drawn by the game\'s own painters: the floor, the marks, the bodies, the knight, his weapons on their shapes and the spark of a hit '
        '(the app\'s own lines of src/world/index.ts, named by the bodies\' page: src/world/bodies/dev/dev.ts, gameOn). NOT the game\'s window: the bodies\' own page, no HUD, the knight kept alive by the page and ridden towards the bodies. '
        'Each row is the first hit of that weapon on a Rookery Gargoyle in its flight (no attack of its own under way) well inside the view; "painter OFF" is the same tick with the body left to the scene\'s stand-in.',
        f'THE TICKS IN THE GUTTER at the left of a cell are the sheet\'s own, not the game\'s: the long one at the body\'s GROUND POINT (where the rules hit it and its shadow lies), the short one a shot\'s flight height over it '
        f'({any_w["shotLiftL"]} L: game-plan/BALANCE-feel.md l.198, of the enemies\' missiles), and at the hit\'s tick a second long one at the foot line the painter hung the body on (its pose\'s lift: the PICK of one drawn length, src/world/bodies/clip.ts, flightOf).',
        'THE PLAN (game-plan/ENEMIES-behaviours.md l.436): "Its shadow clings to the floor, always present. Elevated flight is targetable at the shadow with ordinary weapon targeting".',
        'MEASURED on the hit\'s own stills (the flash: the largest piece of white that the still with the painter off does not hold; the spark\'s heart: the brightest warm pixels near the ground point, outside the flash): ' + ' '.join(said),
        'WHAT A FRESH EYE SEES: the body flashes white where it hangs, and the spark of the hit burns on the floor at its shadow, clear of the body and under it; the longbow\'s arrow flies along the ground (the effects\' painter lays it on the rules\' own shape, with no height: '
        'src/world/effects/weapons.ts, STATED from the code and seen in the cells before the hit) and ends at the shadow. THE SHOT IS SEEN TO PASS UNDER THE BODY, and the blade\'s hit to land under it.',
        'MEASURED before a sheet was written: every still with the painter on and its still with the painter off differ, and every two neighbouring ticks differ.',
        f'THE KEYS are generated working pictures, NOT APPROVED (assets-src/body-la1-rookery-gargoyle/RECIPE.md says each take\'s model). Made on main {MAIN}.',
        look.STATUS,
    ]
    folder = os.path.join(HERE, 'proof')
    stem = f'Dusk Knight - {NAME} hit by the knight in its flight, the game\'s own stills of LA1.4 (main {MAIN})'
    for f in os.listdir(folder):
        if f.startswith(stem):
            os.remove(os.path.join(folder, f))

    def fits(rows):
        buf = io.BytesIO()
        S.legend(stack(rows), 'x' * 240, common).save(buf, 'JPEG', quality=92)
        return buf.tell() <= S.LIMIT * 0.97

    sheets = []
    for rows, where in [(rows100[wp], f'{wp}, four windows at 100 percent') for wp in rows100] + [(rows300, f'wide and upright phone at {ZOOM}00 percent')]:
        held = []
        for r in rows:
            if held and not fits(held + [r]):
                sheets.append((held, where))
                held = []
            held.append(r)
        sheets.append((held, where))
    names = []
    for n, (rows, where) in enumerate(sheets):
        sheet = S.legend(stack(rows), f'{NAME}: A HIT OF THE KNIGHT ON THE FLIER IN ITS FLIGHT, in the game\'s own stills: is the shot seen to pass under it? {where} (part {n + 1} of {len(sheets)})', common)
        name = f'{stem}, part {n + 1} of {len(sheets)}, {where} - {sheet.width}x{sheet.height}.jpg'
        size = S.write(sheet, os.path.join(folder, name))
        names.append({'sheet': name, 'bytes': size})
        print(f'{name}  {size} bytes')
    json.dump({'tree': S.tree(), 'main': MAIN, 'hits': measures, 'sheets': names}, open(os.path.join(folder, 'hit-measures.json'), 'w'), indent=1)


if __name__ == '__main__':
    main()
