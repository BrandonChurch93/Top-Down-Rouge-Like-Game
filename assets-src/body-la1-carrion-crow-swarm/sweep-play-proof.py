#!/usr/bin/env python3
"""THE CROW SWEEP AT PLAY IN ITS OWN LEVEL: the sheet the lead sees before the hand-in (the lead's ruling of
Dec 5, 2026, 4:05 PM MT: "For T50, after the elite Crossbowman and the Looter; its sheet at play to me first").

Run: node src/world/bodies/dev/crow-still.mjs --seed 20261202 --level <the level> --still <the sweeps>
     MAIN=<short sha> python3 assets-src/body-la1-carrion-crow-swarm/sweep-play-proof.py

EVERY PICTURE BUT THE APPROVED ONE IS THE GAME'S OWN WINDOW: the stills of crow-still.mjs, which rides the real
rules of the level by the seed and paints the level as the game does (the painted floor, the marks, every body by
its painter from the pack made of assets-src/). This script cuts them and lays nothing on them:
  THE WINDOW: of each sweep stilled, the whole window made smaller, at the lane's warning, in the crossing and at
    its end.
  AT 100 PERCENT: the approved picture at the plan's drawn length of the body's class, then cuts of the stills
    round the birds that lie in the view, pixel for pixel.
  AT 300 PERCENT: cuts round the middle bird of those in the view, each pixel three times, nearest.
Before a sheet is written the stills set side by side are PROVEN to differ (body-common/differ.py).
No number of the game is typed: the windows' px a L and every tick are the stills' own (SWEEPS.json); the drawn
length is the plan's table's; SHOWN, ROOM, NEAR, ZOOM and the widths are the sheet's own layout.
"""
import importlib.util, io, json, os, sys
from PIL import Image, ImageDraw, ImageFont
import numpy as np

HERE = os.path.dirname(os.path.abspath(__file__))
ROOT = os.path.abspath(os.path.join(HERE, '..', '..'))
sys.path.insert(0, os.path.join(HERE, '..', 'body-common'))
import sheet as S    # noqa: E402
import differ        # noqa: E402


def load(name):
    spec = importlib.util.spec_from_file_location(name.replace('-', '_').replace('/', '_').replace('.', '_'), os.path.join(HERE, name + '.py'))
    mod = importlib.util.module_from_spec(spec)
    spec.loader.exec_module(mod)
    return mod


R = load('../body-la1-rookery-gargoyle/look-proof')      # the sheet's status line, its main, PAD, row_of
NAME, REF, CLASS = 'Carrion Crow-Swarm', 'EN2-4', 'Fodder'
MAIN, STATUS = R.MAIN, R.STATUS
WORK = os.environ.get('SWEEPS') or 'out/work/bodies/crow/SWEEPS.json'
SHOWN = 6        # the cuts of a sweep at 100 percent
NEAR = 3         # the cuts of a sweep at 300 percent
ROOM = 1.2       # the floor shown round the birds, in drawn lengths
ZOOM = 3
SMALL = {'wide': 620, 'phoneUpright': 300}   # the width of the whole window made smaller, in px of the sheet
MOST = (900, 620)                              # the most a cut at 100 percent is wide and tall, in px


def captioned(cell, words, font):
    # a caption is never cut: the cell's band is as wide as its longest line
    wide = max([cell.width] + [4 + round(ImageDraw.Draw(Image.new('RGB', (8, 8))).textlength(w, font=font)) for w in words])
    out = Image.new('RGB', (wide, cell.height + round(font.size * 1.4) * len(words)), S.BAND)
    out.paste(cell, (0, 0))
    d = ImageDraw.Draw(out)
    for i, w in enumerate(words):
        d.text((2, cell.height + round(font.size * 1.4) * i), w, font=font, fill=S.WORDS)
    return out


def titled(row, words, font):
    wide = R.PAD * 2 + round(ImageDraw.Draw(Image.new('RGB', (8, 8))).textlength(words, font=font))
    out = Image.new('RGB', (max(row.width, wide), row.height + round(font.size * 1.6)), S.BAND)
    ImageDraw.Draw(out).text((R.PAD, round(font.size * 0.3)), words, font=font, fill=S.TITLE)
    out.paste(row, (0, round(font.size * 1.6)))
    return out


def stack(rows):
    out = Image.new('RGB', (max(r.width for r in rows), sum(r.height for r in rows)), S.BAND)
    y = 0
    for r in rows:
        out.paste(r, (0, y))
        y += r.height
    return out


def drawn_length():
    t = json.load(open(os.path.join(ROOT, 'src/data/plan-tables/BALANCE-feel.json')))
    for table in t['tables']:
        head = table['header']
        if 'Drawn length (L)' in head and 'Enemy class' in head:
            for row in table['rows']:
                if row[0] == CLASS:
                    return float(row[head.index('Drawn length (L)')])
    sys.exit(f'The plan gives no drawn length for {CLASS}')


def spread(items, n):
    """`n` of `items`, the first, the last and the others evenly between."""
    if len(items) <= n:
        return list(items)
    return [items[round(i * (len(items) - 1) / (n - 1))] for i in range(n)]


def states_of(st):
    seen = []
    for b in st['bodies']:
        if b['inView'] and b['state'] not in seen:
            seen.append(b['state'])
    return ' and '.join(s if s else 'no act' for s in seen) or 'none in the view'


def box_round(points, room, size, most):
    xs, ys = [p[0] for p in points], [p[1] for p in points]
    x0, x1, y0, y1 = min(xs) - room, max(xs) + room, min(ys) - room, max(ys) + room
    cx, cy = (x0 + x1) / 2, (y0 + y1) / 2
    w, h = min(x1 - x0, most[0]), min(y1 - y0, most[1])
    x0, y0 = max(0, round(cx - w / 2)), max(0, round(cy - h / 2))
    return (x0, y0, min(size[0], round(x0 + w)), min(size[1], round(y0 + h)))


def main():
    run = json.load(open(os.path.join(ROOT, WORK)))
    drawn_l = drawn_length()
    approved = S.trimmed(Image.open(os.path.join(HERE, 'passed-in', f'{REF}-crop-alpha.png')))
    font, head, big = ImageFont.load_default(size=12), ImageFont.load_default(size=18), ImageFont.load_default(size=22)
    rows, zoomed, said, measures = [], [], [], []
    for sw in run['sweeps']:
        if not sw['stills']:
            continue
        w, px_l = sw['window'], sw['pxPerL']
        opened = {st['file']: Image.open(os.path.join(ROOT, st['file'])).convert('RGB') for st in sw['stills']}
        seen = [st for st in sw['stills'] if st['inView'] > 0]
        if not seen:
            sys.exit(f'STOPPED, no sheet written: {w}, sweep {sw["sweep"]}: no still holds a bird in the view')
        what = f'{S.WINDOWS[w].upper()}, the level\'s sweep no. {sw["sweep"]}: {sw["size"]} bodies formed at tick {sw["formed"]}, heading {sw["heading"]}'
        # the whole window made smaller: the lane's warning (the first still), the crossing's middle, its last
        whole = [sw['stills'][0], seen[len(seen) // 2], seen[-1]]
        for a, b in zip(whole, whole[1:]):
            differ.must_differ(opened[a['file']], opened[b['file']], f'{w} sweep {sw["sweep"]}: the window at tick {a["tick"]} and at tick {b["tick"]}')
        k = SMALL[w] / sw['width']
        cells = [captioned(opened[st['file']].resize((SMALL[w], round(sw['height'] * k)), Image.LANCZOS), [f'tick {st["tick"]}: {st["inView"]} of {len(st["bodies"])} in the view', states_of(st) if st['inView'] else 'the lane\'s warning: ' + (st['bodies'][0]['state'] or 'no act')], font) for st in whole]
        rows.append(titled(R.row_of(cells), f'{what}. THE WHOLE WINDOW made smaller ({sw["width"]}x{sw["height"]} at {k * 100:.0f} percent): the lane\'s warning, the crossing, its end', head))
        # at 100 percent: the approved picture at the plan's length, then cuts round the birds in the view
        chosen = spread(seen, SHOWN)
        for a, b in zip(chosen, chosen[1:]):
            differ.must_differ(opened[a['file']], opened[b['file']], f'{w} sweep {sw["sweep"]}: the stills at tick {a["tick"]} and at tick {b["tick"]}')
        ground = tuple(int(v) for v in np.asarray(opened[chosen[0]['file']]).reshape(-1, 3).mean(axis=0))
        flock, got = S.at_length(approved, drawn_l * px_l, approved.height > approved.width, ground, f'{NAME}, {w}')
        card = Image.new('RGB', (flock.width + 24, flock.height + 24), ground)
        card.paste(flock, (12, 12), flock)
        cells = [captioned(card, [f'APPROVED {REF}', f'{got} px, the plan\'s', f'{drawn_l} L = {drawn_l * px_l:.1f} px', 'on the floor\'s mean'], font)]
        for st in chosen:
            pts = [(b['px'], b['py']) for b in st['bodies'] if b['inView']]
            box = box_round(pts, ROOM * drawn_l * px_l, (sw['width'], sw['height']), MOST)
            cells.append(captioned(opened[st['file']].crop(box), [f'tick {st["tick"]}', f'{st["inView"]} in the view', states_of(st)], font))
        rows.append(titled(R.row_of(cells), f'{what}. AT 100 PERCENT ({px_l:.2f} px a L): the approved picture at the plan\'s length, then cuts of the game\'s window round the birds in the view', head))
        # at 300 percent: round the middle bird of those in the view
        near = spread(seen, NEAR)
        side = 2 * ROOM * drawn_l * px_l
        cells = []
        for st in near:
            inside = sorted((b for b in st['bodies'] if b['inView']), key=lambda b: (b['px'], b['py']))
            mid = inside[len(inside) // 2]
            x0 = min(max(0, round(mid['px'] - side / 2)), sw['width'] - round(side))
            y0 = min(max(0, round(mid['py'] - side / 2)), sw['height'] - round(side))
            cut = opened[st['file']].crop((x0, y0, x0 + round(side), y0 + round(side)))
            cells.append(captioned(cut.resize((cut.width * ZOOM, cut.height * ZOOM), Image.NEAREST), [f'tick {st["tick"]}: round body {mid["id"]}, {mid["state"] or "no act"}'], big))
        zoomed.append(titled(R.row_of(cells), f'{what}. AT {ZOOM}00 PERCENT, nearest pixel: round the middle bird of those in the view', big))
        spans = ', '.join(f'{name} ticks {v["from"]} to {v["to"]}' for name, v in sw['states'].items())
        said.append(f'{S.WINDOWS[w]} sweep {sw["sweep"]}: {sw["size"]} bodies, formed at tick {sw["formed"]}, heading {sw["heading"]}; {spans}; a body in the view from tick {sw["inViewFrom"]} to {sw["inViewTo"]}, {sw["mostInView"]} at the most; {sw["died"]} left the rules before the flock\'s end; {len(sw["stills"])} stills')
        measures.append({k2: sw[k2] for k2 in ('window', 'sweep', 'size', 'formed', 'heading', 'states', 'inViewFrom', 'inViewTo', 'mostInView', 'died', 'pxPerL')} | {'approvedPx': got, 'planPx': round(drawn_l * px_l, 1), 'stills': len(sw['stills'])})
    if not rows:
        sys.exit('STOPPED, no sheet written: SWEEPS.json holds no sweep with stills')
    every = [(s['window'], s['sweep'], s['size']) for s in run['sweeps']]
    sizes = sorted({s['size'] for s in run['sweeps']})
    common = [
        f'THE GAME\'S OWN WINDOW: every picture but the approved one is a cut of a still of the level {run["level"]} as the real rules play the seed {run["seed"]} on the bodies\' dev page (src/world/bodies/dev/crow-still.mjs: the page\'s meeting rider kept alive, the game\'s painted floor and marks, every body by its painter from the pack made of assets-src/, the knight, his weapons and the spark of a hit by the game\'s own painters: dev.ts, gameOn). The sheet lays nothing on them.',
        f'ONE CROW A BODY, DRAWN LOOSE BY ITS ID, HUNG {run["hang"]} OF ITS DRAWN LENGTH (src/world/bodies/clip.ts, LEVEL_HANG), THE SHADOW WITH THE BODY (the lead\'s rulings of Dec 5, 2026, 4:05 PM MT; the hang ruled there is 1 / 2: another is the painter\'s PICK after the outline\'s judge, to be ruled): the rules place the bodies in ranks; the painter draws each bird and its shadow off its place by its id alone, a body radius at the most, the same at every tick. No rule is changed: the band alone hurts.',
        'THE HEADING is laid by code (right as painted, left mirrored, down and up turned a quarter); the shadow is never turned and lies at the strength of a body aloft. THE KEYS: 5 of the tell, 3 of the strike, 3 of the recovery, 2 of the hit, 3 of the death, of the one crow.',
        f'THE SWEEPS THE LEVEL GAVE in the ride: {"; ".join(f"{S.WINDOWS[w]} no. {n}: {size} bodies" for w, n, size in every)}. The sizes met: {", ".join(str(s) for s in sizes)}.',
        'MEASURED: ' + '. '.join(said) + '. Before a sheet was written: every two stills set side by side differ.',
        'The red lane, the bars, the gold numbers, the gems and the white flash of a hit are the game\'s own marks, not the painter\'s.',
        'NOT ON THIS SHEET: the iPad and the sideways phone; a bird hit or dying, unless a cut above names it; the nine a body of the approved picture (ruled out).',
        f'THE CROW\'S KEYS are generated working pictures, NOT APPROVED (assets-src/body-la1-carrion-crow-swarm/RECIPE.md says each take\'s model). Made on main {MAIN}.',
        STATUS,
    ]
    folder = os.path.join(HERE, 'proof')
    stem = f'Dusk Knight - {NAME} sweep at play in its own level {run["level"]}, one crow a body drawn loose, hung {run["hang"].replace(" / ", " in ")} of its length (main {MAIN})'
    for f in os.listdir(folder):
        if f.startswith(stem):
            os.remove(os.path.join(folder, f))

    def fits(held):
        buf = io.BytesIO()
        S.legend(stack(held), 'x' * 240, common).save(buf, 'JPEG', quality=92)
        return buf.tell() <= S.LIMIT * 0.97

    sheets = []
    for part, where in ((rows, 'the window and cuts at 100 percent'), (zoomed, f'cuts at {ZOOM}00 percent')):
        held = []
        for r in part:
            if held and not fits(held + [r]):
                sheets.append((held, where))
                held = []
            held.append(r)
        sheets.append((held, where))
    names = []
    for n, (held, where) in enumerate(sheets):
        sheet = S.legend(stack(held), f'{NAME}: A SWEEP AT PLAY IN ITS OWN LEVEL {run["level"]}, one crow a body drawn loose by its id, in the game\'s own window; {where} (part {n + 1} of {len(sheets)}; each row is named over it)', common)
        name = f'{stem}, part {n + 1} of {len(sheets)}, {where} - {sheet.width}x{sheet.height}.jpg'
        size = S.write(sheet, os.path.join(folder, name))
        names.append(name)
        print(f'WROTE {name} ({size} bytes)')
    out = json.dumps({'main': MAIN, 'level': run['level'], 'seed': run['seed'], 'browser': run['browser'], 'sheets': names, 'sweeps': measures, 'every': [{'window': w, 'sweep': n, 'size': size} for w, n, size in every]}, indent=1)
    open(os.path.join(folder, 'sweep-play-measures.json'), 'w').write(out + '\n')


if __name__ == '__main__':
    main()
