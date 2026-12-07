#!/usr/bin/env python3
"""THE ADDED KEY, ONE SHEET AND NOTHING WIRED (the lead's line of Dec 6, 2026, 10:30 PM MT: "YOUR POINT 8 (the bodys own
key added over itself in the hits colour, to keep the darkest lines): ONE SHEET FIRST, yes: a dark body and a pale body,
Flashing on and reduced, beside the flat shape of today, at true size; nothing wired").

  python3 assets-src/body-common/added-hit-proof.py pick <out folder>
      the darkest and the palest of the regular bodies the stills tool laid alone on flat black and flat white
      (<out>/RANK.json), by the mean CIE L* of each body's own pixels; writes <out>/PICK.json; called by
      src/world/bodies/dev/added-hit-still.mjs
  python3 assets-src/body-common/added-hit-proof.py [--out out/work/bodies/added-hit] [--fault "<line>"] [--pick "<line>"]
      the record assets-src/body-common/proof/added-hit.json and the one sheet, from what added-hit-still.mjs wrote

It stops, and writes nothing, where the stills are not of a clean tree, or two cells it sets side by side are one picture.
"""
import importlib.util, json, os, sys
import numpy as np
from PIL import Image, ImageDraw, ImageFont

HERE = os.path.dirname(os.path.abspath(__file__))
ROOT = os.path.abspath(os.path.join(HERE, '..', '..'))
sys.path.insert(0, HERE)
import sheet as S
import differ as D

PROOF = os.path.join(HERE, 'proof')
STEM = "Dusk Knight - The hit as the body's own key added over itself beside the flat shape of today, the darkest and the palest regular of land 1, Flashing on and reduced, computer and upright phone, at 100 percent and enlarged"
STATUS = "Generated pictures are in the game by Partner's ruling of Dec 4, 2026. Nothing of the game is sold, listed on a store or given a copyright line before Brandon's word in writing."
# THE SHEET'S OWN, no number of the game: the enlarged cell (twice: the sheet stays under 1500 px wide, so a look at it
# reduced to that width is still a look at the game's size); a pixel is NEAR WHITE where its darkest channel is at least
# this (the measure of the hit's other sheets, warm-hit-proof.py: it calls the ruled warm white itself NOT near white, its
# blue being under it) and BLOWN OUT where its CIE L* is at least this (fair to a warm white: the sheet's words use it);
# a pixel is the body's where the body covers half of it; THE LINES are the darkest share of the body's own pixels with
# no hit on it and THE FILL the paler half of them; the clear floor round the body in a cell, in px.
LARGE, NEAR_WHITE, BLOWN_L, BODY_FROM, LINES_SHARE, FILL_SHARE, ROOM = 2, 230, 90, 0.5, 0.1, 0.5, 4
PAD, GAP = 10, 14
GROUND, WORDS, HEAD = (24, 24, 26), (236, 236, 236), (255, 214, 120)
WINDOWS = {'phoneUpright': 'upright phone', 'phoneSideways': 'sideways phone', 'wide': 'computer', 'ipad': 'iPad'}


def stop(why):
    sys.exit(f'STOPPED, nothing written: {why}')


def warm():
    spec = importlib.util.spec_from_file_location('warm_hit_proof', os.path.join(HERE, 'warm-hit-proof.py'))
    mod = importlib.util.module_from_spec(spec)
    spec.loader.exec_module(mod)
    return mod


LAB = warm().lab


def own(black, white):
    """The body's own pixels (a mask) and their colours, from the body alone on flat black and on flat white."""
    b, w = np.asarray(black.convert('RGB'), dtype=np.float64), np.asarray(white.convert('RGB'), dtype=np.float64)
    cover = 1 - (w - b).mean(axis=2) / 255
    return cover >= BODY_FROM


def pick(out):
    said = json.load(open(os.path.join(ROOT, out, 'RANK.json')))
    rows = []
    for r in said['rank']:
        black = Image.open(os.path.join(ROOT, r['black'])).convert('RGB')
        mask = own(black, Image.open(os.path.join(ROOT, r['white'])))
        if not mask.any():
            stop(f"{r['look']}: no pixel of the body on its still")
        rows.append({'look': r['look'], 'form': r['form'], 'bodyPx': int(mask.sum()), 'meanL': round(float(LAB(np.asarray(black, dtype=np.float64)[mask])[:, 0].mean()), 1)})
    rows.sort(key=lambda r: (r['meanL'], r['look']))
    if len(rows) < 2 or rows[0]['meanL'] == rows[-1]['meanL']:
        stop(f'no darkest and palest among {len(rows)} bodies')
    json.dump({'window': said['window'], 'land': said['land'], 'dark': rows[0], 'pale': rows[-1], 'rank': rows, 'left': said['left']}, open(os.path.join(ROOT, out, 'PICK.json'), 'w'), indent=1)
    print(f"{out}/PICK.json: dark {rows[0]['look']} L* {rows[0]['meanL']}, pale {rows[-1]['look']} L* {rows[-1]['meanL']}")


def facts_of(im, mask, lines, fill, gap0):
    a = np.asarray(im.convert('RGB'), dtype=np.float64)
    l = LAB(a)[..., 0]
    gap = float(l[fill].mean() - l[lines].mean())
    return {'nearWhitePct': round(float((a[mask].min(axis=1) >= NEAR_WHITE).mean()) * 100, 1), 'blownPct': round(float((l[mask] >= BLOWN_L).mean()) * 100, 1),
            'meanL': round(float(l[mask].mean()), 1), 'linesL': round(float(l[lines].mean()), 1), 'fillL': round(float(l[fill].mean()), 1),
            'linesKeptPct': None if gap0 is None else round(gap / gap0 * 100)}


def ways_of(said):
    return [('flat-plain', 'flat, plain (today)'), ('flat-ruled', 'flat, the ruled colour')] + [(f'added-{n}', f"key added {n} time{'s' if n > 1 else ''}") for n in said['adds']]


def main(out_at):
    path = os.path.join(ROOT, out_at, 'STILLS.json')
    if not os.path.exists(path):
        stop(f'{out_at}/STILLS.json is not there: run src/world/bodies/dev/added-hit-still.mjs')
    said = json.load(open(path))
    if said['dirty']:
        stop(f"the stills are not of a clean tree: {said['dirty']}")
    picked = json.load(open(os.path.join(ROOT, out_at, 'PICK.json')))
    by = {(s['body'], s['window'], s['ground'], s['how']): s for s in said['stills']}
    windows = list(dict.fromkeys(s['window'] for s in said['stills']))
    ways = ways_of(said)
    font = ImageFont.load_default(size=15)
    probe = ImageDraw.Draw(Image.new('RGB', (8, 8)))
    floor = said['floor']
    record, rows = {'windows': {}}, []
    for w in windows:
        record['windows'][w] = {}
        for b in said['bodies']:
            name = b['name']
            def still(ground, how):
                s = by.get((name, w, ground, how))
                if s is None:
                    stop(f'no still of {name}, {w}, {ground}, {how}')
                return Image.open(os.path.join(ROOT, s['file'])).convert('RGB'), s
            black, _ = still('black', 'none')
            white, _ = still('white', 'none')
            mask = own(black, white)
            none, s0 = still(floor, 'none')
            if none.size != black.size:
                stop(f'{name}, {w}: the stills on the floor and on the flat ground are of two sizes')
            # the lines and the fill, by the body with no hit on it, on the floor
            l0 = LAB(np.asarray(none, dtype=np.float64))[..., 0]
            order = np.sort(l0[mask])
            lines = mask & (l0 <= order[max(0, int(len(order) * LINES_SHARE) - 1)])
            fill = mask & (l0 >= order[int(len(order) * (1 - FILL_SHARE))])
            gap0 = float(l0[fill].mean() - l0[lines].mean())
            ys, xs = np.nonzero(mask)
            box = (max(0, int(xs.min()) - ROOM), max(0, int(ys.min()) - ROOM), min(none.width, int(xs.max()) + 1 + ROOM), min(none.height, int(ys.max()) + 1 + ROOM))
            floor_l = round(float(LAB(np.asarray(Image.open(os.path.join(ROOT, s0['floorFile'])).convert('RGB'), dtype=np.float64))[..., 0].mean()), 1)
            key = record['windows'][w][name] = {'look': b['look'], 'form': b['form'], 'pxPerL': s0['pxPerL'], 'bodyPx': int(mask.sum()), 'linesPx': int(lines.sum()), 'fillPx': int(fill.sum()),
                                                'floorMeanL': floor_l, 'none': facts_of(none, mask, lines, fill, gap0)}
            for word in ('on', 'reduced'):
                cells, stills = [(none.crop(box), 'no hit')], {}
                for how, label in ways:
                    im, s = still(floor, f'{word}-{how}')
                    stills[how] = im
                    f = facts_of(im, mask, lines, fill, gap0)
                    f['liftL'] = round(f['meanL'] - key['none']['meanL'], 1)
                    f['hitLays'], f['addedLays'] = s['hitLays'], s['addedLays']
                    D.must_differ(im.crop(box), none.crop(box), f'{w}, {name}, {word}: {how} and no hit')
                    if how != 'flat-plain':
                        D.must_differ(im.crop(box), stills['flat-plain'].crop(box), f'{w}, {name}, {word}: {how} and the flat shape of today')
                    key.setdefault(word, {})[how] = f
                    cells.append((im.crop(box), label))
                for (a, _), (c, _) in zip(ways[2:], ways[3:]):
                    D.must_differ(stills[a].crop(box), stills[c].crop(box), f'{w}, {name}, {word}: {a} and {c}')
                if word == 'reduced':
                    for how, _ in ways:
                        on, _ = still(floor, f'on-{how}')
                        D.must_differ(on.crop(box), stills[how].crop(box), f'{w}, {name}, {how}: Flashing on and reduced')
                title = (f"{WINDOWS.get(w, w)}, {s0['pxPerL']:.1f} px a L, the {name} body ({b['look']}; with no hit mean L* {key['none']['meanL']}, its lines L* {key['none']['linesL']}, its fill L* {key['none']['fillL']}), Flashing {word}. "
                         + 'Lift of the mean L*, and the lines kept: ' + '; '.join(f"{label} +{key[word][how]['liftL']}, {key[word][how]['linesKeptPct']} %" for how, label in ways) + '.')
                large = [im.resize((im.width * LARGE, im.height * LARGE), Image.NEAREST) for im, _ in cells]
                widths = [max(big.width, int(probe.textlength(t, font=font)) + 4) for big, (_, t) in zip(large, cells)]
                rows.append((title, cells, large, widths))
    width = max(sum(ws) + GAP * (len(ws) - 1) for _, _, _, ws in rows)
    made = []
    for title, cells, large, widths in rows:
        head = S.wrap(probe, title, font, width)
        top = 21 * len(head) + 6
        small_h = max(im.height for im, _ in cells)
        row = Image.new('RGB', (width, top + 22 + small_h + 6 + max(im.height for im in large)), GROUND)
        draw, x = ImageDraw.Draw(row), 0
        for n, t in enumerate(head):
            draw.text((0, 21 * n), t, font=font, fill=HEAD)
        for (im, t), big, cw in zip(cells, large, widths):
            draw.text((x, top + 2), t, font=font, fill=WORDS)
            row.paste(im, (x, top + 22))
            row.paste(big, (x, top + 22 + small_h + 6))
            x += cw + GAP
        made.append(row)
    body = Image.new('RGB', (width + 2 * PAD, sum(r.height for r in made) + GAP * (len(made) - 1) + 2 * PAD), GROUND)
    y = PAD
    for r in made:
        body.paste(r, (PAD, y))
        y += r.height + GAP
    return said, picked, record, body


def span(record, body, word, how, what):
    vals = [bodies[body][word][how][what] for bodies in record['windows'].values()]
    return f'{min(vals)} to {max(vals)}' if min(vals) != max(vals) else f'{min(vals)}'


def write(said, picked, record, body, fault=None, choice=None):
    ways = ways_of(said)
    capped = said['capped']
    ruled = f"#{said['ruled']:06X}"
    os.makedirs(PROOF, exist_ok=True)
    for f in os.listdir(PROOF):
        if f.startswith(STEM):
            os.remove(os.path.join(PROOF, f))
    measured = ' '.join(
        f"THE {name.upper()} BODY, Flashing {word}: " + '; '.join(
            f"{label}: lift +{span(record, name, word, how, 'liftL')}, lines kept {span(record, name, word, how, 'linesKeptPct')} %, blown out {span(record, name, word, how, 'blownPct')} %" for how, label in ways) + '.'
        for name in ('dark', 'pale') for word in ('on', 'reduced'))
    rank = ', '.join(f"{r['look'].replace(said['land'], '')} {r['meanL']}" for r in picked['rank'])
    left = '; '.join(f"{l['look'].replace(said['land'], '')}: {LEFT.get(l['look'], l['why'])}" for l in picked['left']) or 'none'
    words = [
        f"NOTHING IS WIRED: a lever of the bodies' dev page (src/world/bodies/dev/dev.ts, outlineStill, hit.added); the game lays the flat shape, plain. Each body alone, living, at tick 0, by its own painter, its item carrying the flag of a hit, in each window at that window's own camera. In each row, above: the cells at 100 percent, the size of the game; below: the same cells, each pixel {LARGE} times.",
        f"THE WAYS: `flat, plain (today)`: the body's white shape as the game lays it. `flat, the ruled colour`: the same shape in {ruled} (DEAD_FUSE.warmWhite, the lead's ruling of 10:02 PM MT, not wired). `key added n times`: in the place of the shape, the body's OWN KEY tinted {ruled} and laid over itself by the blend add, n times. Under Flashing reduced every lay is at {capped['alpha']} of on's (plan.ts, reducedHitTint), the flat shape and each added key alike.",
        f"THE TWO BODIES, FOUND BY A MEASURE: the mean L* of each regular body of land 1 alone on flat black, its own pixels, in the {WINDOWS.get(picked['window'], picked['window'])} window: {rank}. The darkest and the palest are shown. LEFT OUT: {left}.",
        f"MEASURED on the stills as the browser drew them, the span over the two windows. LIFT: how far the mean L* of the body's own pixels rises over the body with no hit. LINES KEPT: THE LINES are the darkest {round(LINES_SHARE * 100)} percent of the body's pixels with no hit, THE FILL the paler {round(FILL_SHARE * 100)} percent; the figure is the gap of L* between the two under the hit as a share of that gap with no hit (0 or under: the lines are gone; 100: as with no hit; over 100: the fill rose more than the lines). BLOWN OUT: a pixel of the body whose L* is at least {BLOWN_L}. {measured}",
        "THE COST, STATED and not measured: the flat shape is one picture a hit body for the pulse's ticks; the key added n times is n pictures in its place.",
        f"THE SHEET'S FLOOR: land 1's painted floor as the game draws it, the {said['floor']} place of each window's still.",
        "WHAT A FRESH EYE WOULD FAULT (kit/FAULTS.md): not yet said: the sheet is looked at whole first.",
        "THE BODIES BUILDER'S PICK: not yet said.",
        STATUS,
    ]
    # a line handed in types no time of the game: `{ticks}` is the pulse's length as the page read it (plan.ts, reducedHitTint)
    if fault:
        words = [fault.replace('{ticks}', str(capped['ticks'])) if x.startswith('WHAT A FRESH EYE') else x for x in words]
    if choice:
        words = [choice.replace('{ticks}', str(capped['ticks'])) if x.startswith("THE BODIES BUILDER'S PICK") else x for x in words]
    out = S.legend(body, "THE HIT AS THE BODY'S OWN KEY ADDED OVER ITSELF, beside the flat shape of today: a dark and a pale regular of land 1, Flashing on and reduced, computer and upright phone. A sheet, nothing wired.", words)
    file = f"{STEM}, {S.main_of()} - {out.width}x{out.height}.jpg"
    # `fine`: the sheet is about dark lines of a pixel or two inside a small body
    size = S.write(out, os.path.join(PROOF, file), fine=True)
    print(f'WROTE {file} ({size} bytes)')
    rec = {'tree': f"{said['tree']}, no uncommitted file of src/ or assets-src/", 'browser': said['browser'], 'drawing': said['drawing'], 'seed': said['seed'], 'colours': said['colours'], 'ruled': said['ruled'],
           'adds': said['adds'], 'capped': capped, 'floor': said['floor'], 'nearWhiteFrom': NEAR_WHITE, 'blownFromL': BLOWN_L, 'bodyFrom': BODY_FROM, 'linesShare': LINES_SHARE, 'fillShare': FILL_SHARE, 'seenOver': D.SEEN,
           'picked': {'window': picked['window'], 'land': picked['land'], 'dark': picked['dark'], 'pale': picked['pale'], 'rank': picked['rank'], 'left': [{'look': l['look'], 'why': LEFT.get(l['look'], l['why'])} for l in picked['left']]},
           **record, 'sheet': {'file': file, 'bytes': size, 'width': out.width, 'height': out.height}}
    json.dump(rec, open(os.path.join(PROOF, 'added-hit.json'), 'w'), indent=1)
    open(os.path.join(PROOF, 'added-hit.json'), 'a').write('\n')
    print('WROTE added-hit.json')


# Why a part the stills tool was told to leave is left (the sheet's own words, by the part's name).
LEFT = {'body-la1-carrion-crow-swarm': 'a flock of small birds, not one body with lines of its own'}


if __name__ == '__main__':
    if len(sys.argv) > 1 and sys.argv[1] == 'pick':
        pick(sys.argv[2])
    else:
        arg = lambda k: sys.argv[sys.argv.index(k) + 1] if k in sys.argv else None
        write(*main(arg('--out') or 'out/work/bodies/added-hit'), fault=arg('--fault'), choice=arg('--pick'))
