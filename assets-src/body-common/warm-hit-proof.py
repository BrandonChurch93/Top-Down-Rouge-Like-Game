#!/usr/bin/env python3
"""THE HIT'S COLOUR, A SHEET AND NOTHING WIRED (the lead's ruling of Dec 6, 2026, 8:33 PM MT: game-plan/GAME-PLAN-settings.md
l.96 says with Flashing on "0.05 s local warm-white hit pulse"; the shape laid today is plain white, "so the game is off the
plan and the plan stands ... A SHEET FIRST, nothing wired: the hit pulse on a regular, an elite and a giant, plain white as
today beside two or three warm whites that the palette of the game already holds (name each by its key and its value), on the
palest and the darkest floor of land 1, computer and upright phone, at true size and 300 percent, with the share of near
white measured for each and your own list of faults ... Say in the sheet whether the capped pulse of a boss and the pale
veil of Reduced read the same colour, and name the owner of each file you would touch").

  python3 assets-src/body-common/warm-hit-proof.py floors <window> <side px> <px a L> <out folder>
      the palest and the darkest place of the window's still of land 1's painted floor as the game draws it
      (out/work/bodies/FLOOR-PAINTED.json: node src/world/bodies/dev/still.mjs --seed <seed> --floor painted), cut `side`
      px wide by the Ogre-Knight's look-proof.py, places; called by src/world/bodies/dev/warm-hit-still.mjs
  python3 assets-src/body-common/warm-hit-proof.py [--out out/work/bodies/warm-hit] [--fault "<line>"]
      the record assets-src/body-common/proof/warm-hit.json and the sheets, from what warm-hit-still.mjs wrote

It stops, and writes nothing, where the stills are not of a clean tree, or two cells it sets side by side are one picture.

MADE ANEW WITH THE WIRING (addendum 047, kit/addenda/047-a-hits-pulse-is-warm-white.md; the lead's mails of Dec 6, 2026,
10:42, 10:50 and 10:52 PM MT: "Your records that count near white are made anew with the wiring and say the colour they
read", "measure by lightness"). The game now lays the hit's shape in the setting HitFlash_rgb: the column `pulse` is the
game's own lay (no lever), and the script stops where the tool's stills name no such column. `plain` is the white laid
before the addendum, by the page's lever, and the two other warm whites stand as they stood. A pixel is BLOWN OUT where
its L* is at least BLOWN_L: the count of before (darkest channel at least 230) reads 0 for a warm white whose blue is 222.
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
STEM = "Dusk Knight - The hit's colour as wired, HitFlash_rgb beside the white of before and two other warm whites, regular, elite and giant, at 100 percent and enlarged"
# the sheets of before the wiring, which this script takes away (their figures were of the plain white as the game's own)
STEM_BEFORE = "Dusk Knight - The hit's colour, plain white as today beside the warm whites the game holds, on a regular, an elite and a giant, at 100 percent and enlarged"
STATUS = "Generated pictures are in the game by Partner's ruling of Dec 4, 2026. Nothing of the game is sold, listed on a store or given a copyright line before Brandon's word in writing."
# THE SHEET'S OWN, no number of the game: the enlarged cell; a pixel is BLOWN OUT where its L* is at least this (a measure
# by lightness, as the held hit's sheets, held-hit-proof.py); a pixel is the body's where the body covers half of it;
# the clear floor kept round the body's own pixels in a cell at 100 percent and in an enlarged cell, in px (the enlarged
# cells are most of a sheet's bytes: the limit of 3 MB a sheet).
LARGE, BLOWN_L, BODY_FROM, ROOM, ROOM_LARGE = 3, 90, 0.5, 10, 2
PAD, GAP = 10, 14
GROUND, WORDS, HEAD = (24, 24, 26), (236, 236, 236), (255, 214, 120)
WINDOWS = {'phoneUpright': 'upright phone', 'phoneSideways': 'sideways phone', 'wide': 'computer', 'ipad': 'iPad'}
BODIES = {'regular': 'a regular (Boar Raider)', 'elite': 'an elite (Boar Raider, the gold rim)', 'giant': 'a giant (Giant Boar Raider)'}


def stop(why):
    sys.exit(f'STOPPED, nothing written: {why}')


def look_proof():
    spec = importlib.util.spec_from_file_location('look_proof', os.path.join(ROOT, 'assets-src', 'body-la1-ogre-knight', 'look-proof.py'))
    mod = importlib.util.module_from_spec(spec)
    spec.loader.exec_module(mod)
    return mod


def floors(window, side, px_l, out):
    look = look_proof()
    stills = {st['window']: st for st in json.load(open(os.path.join(ROOT, look.STILLS)))['stills']}
    if window not in stills:
        stop(f'{look.STILLS} holds no still of the window {window}')
    st = stills[window]
    im = Image.open(os.path.join(ROOT, st['file'])).convert('RGB')
    found, tried = look.places(im, side, px_l)
    said = {}
    for place, (lum, x, y) in found.items():
        file = f'{out}/floors-{window}-{place}.png'
        im.crop((x, y, x + side, y + side)).save(os.path.join(ROOT, file))
        said[place] = {'file': file, 'atPx': [int(x), int(y)], 'sidePx': side, 'luminance': round(float(lum), 2), 'of': st['file'], 'tried': tried}
    json.dump(said, open(os.path.join(ROOT, out, f'floors-{window}.json'), 'w'), indent=1)
    print(f'{out}/floors-{window}.json')


def lab(rgb):
    """CIE L*, a*, b* (D65) of sRGB values 0 to 255, any shape ending in 3."""
    c = np.asarray(rgb, dtype=np.float64) / 255
    lin = np.where(c <= 0.04045, c / 12.92, ((c + 0.055) / 1.055) ** 2.4)
    xyz = lin @ np.array([[0.4124564, 0.2126729, 0.0193339], [0.3575761, 0.7151522, 0.1191920], [0.1804375, 0.0721750, 0.9503041]])
    t = xyz / np.array([0.95047, 1.0, 1.08883])
    f = np.where(t > 216 / 24389, np.cbrt(t), (24389 / 27 * t + 16) / 116)
    return np.stack([116 * f[..., 1] - 16, 500 * (f[..., 0] - f[..., 1]), 200 * (f[..., 1] - f[..., 2])], axis=-1)


def hexa(rgb):
    return f'#{rgb:06X}'


def facts_of(im, mask):
    a = np.asarray(im.convert('RGB'), dtype=np.float64)[mask]
    l = lab(a)
    return {'blownPct': round(float((l[:, 0] >= BLOWN_L).mean()) * 100, 1), 'meanL': round(float(l[:, 0].mean()), 1), 'meanB': round(float(l[:, 2].mean()), 1),
            'meanRgb': [round(float(v)) for v in a.mean(axis=0)]}


def main(out_at):
    path = os.path.join(ROOT, out_at, 'STILLS.json')
    if not os.path.exists(path):
        stop(f'{out_at}/STILLS.json is not there: run src/world/bodies/dev/warm-hit-still.mjs')
    said = json.load(open(path))
    if said['dirty']:
        stop(f"the stills are not of a clean tree: {said['dirty']}")
    by = {(s['body'], s['window'], s['ground'], s['how']): s for s in said['stills']}
    colours = said['colours']
    if [c['name'] for c in colours][:2] != ['plain', 'pulse'] or said.get('deadFuse') is None:
        stop('the stills are of a tool of before the wiring of addendum 047: no column `pulse`')
    windows = list(dict.fromkeys(s['window'] for s in said['stills']))
    font = ImageFont.load_default(size=17)
    probe = ImageDraw.Draw(Image.new('RGB', (8, 8)))
    record, sheets = {'windows': {}}, {}
    for w in windows:
        record['windows'][w] = {}
        for word in ('on', 'reduced'):
            for floor in ('palest', 'darkest'):
                rows = []
                for b in said['bodies']:
                    name = b['name']
                    def still(ground, how):
                        s = by.get((name, w, ground, how))
                        if s is None:
                            stop(f'no still of {name}, {w}, {ground}, {how}')
                        return Image.open(os.path.join(ROOT, s['file'])).convert('RGB'), s
                    black, _ = still('black', 'none')
                    white, _ = still('white', 'none')
                    cover = 1 - (np.asarray(white, dtype=np.float64) - np.asarray(black, dtype=np.float64)).mean(axis=2) / 255
                    mask = cover >= BODY_FROM
                    ys, xs = np.nonzero(mask)
                    none, s0 = still(floor, 'none')
                    if none.size != black.size:
                        stop(f'{name}, {w}: the stills on the floor and on the flat ground are of two sizes')
                    def room(r):
                        return (max(0, int(xs.min()) - r), max(0, int(ys.min()) - r), min(none.width, int(xs.max()) + 1 + r), min(none.height, int(ys.max()) + 1 + r))
                    box, big = room(ROOM), room(ROOM_LARGE)
                    floor_l = round(float(lab(np.asarray(Image.open(os.path.join(ROOT, s0['floorFile'])).convert('RGB'), dtype=np.float64))[..., 0].mean()), 1)
                    key = record['windows'][w].setdefault(name, {'look': b['look'], 'form': b['form'], 'pxPerL': s0['pxPerL'], 'bodyPx': int(mask.sum()), 'floors': {}})
                    at = key['floors'].setdefault(floor, {'floorMeanL': floor_l, 'none': facts_of(none, mask)})
                    cells = [(none.crop(box), 'no hit, 100 %', None)]
                    stills = {}
                    for c in colours:
                        im, s = still(floor, f"{word}-{c['name']}")
                        stills[c['name']] = im
                        f = facts_of(im, mask)
                        f['hitLays'] = s['hitLays']
                        d = D.measure(im, none)
                        f['fromNoHitPx'] = {'differ': d[0], 'seen': d[1]}
                        if c['name'] != 'plain':
                            d = D.measure(im, stills['plain'])
                            f['fromPlainPx'] = {'differ': d[0], 'seen': d[1]}
                            D.must_differ(im.crop(box), stills['plain'].crop(box), f"{w}, {floor}, {name}, {word}: {c['name']} and plain")
                        else:
                            D.must_differ(im.crop(box), none.crop(box), f'{w}, {floor}, {name}, {word}: plain and no hit')
                        at.setdefault(word, {})[c['name']] = f
                        if word == 'reduced' and c['name'] == 'pulse':
                            # the game's own lay under on beside reduced: nought where the body's painter caps the pulse with Flashing on
                            d = D.measure(im, still(floor, 'on-pulse')[0])
                            at['onFromReducedPx'] = {'differ': d[0], 'seen': d[1]}
                        label = f"{c['name']} {hexa(c['rgb'])}"
                        cells += [(im.crop(box), f'{label}, 100 %', None), (im.crop(big).resize(((big[2] - big[0]) * LARGE, (big[3] - big[1]) * LARGE), Image.NEAREST), f'{label}, each pixel {LARGE} times', None)]
                    title = f"{WINDOWS.get(w, w)}, {s0['pxPerL']:.1f} px a L, the {floor} place of the floor (mean L* {floor_l}), {BODIES[name]}, Flashing {word}: " + '; '.join(
                        f"{c['name']} blown out {at[word][c['name']]['blownPct']} %, L* {at[word][c['name']]['meanL']}, b* {at[word][c['name']]['meanB']}" for c in colours) + f"; no hit L* {at['none']['meanL']}"
                    widths = [max(im.width, int(probe.textlength(t, font=font)) + 4) for im, t, _ in cells]
                    width = sum(widths) + GAP * (len(cells) - 1)
                    head = S.wrap(probe, title, font, width)
                    top = 24 * len(head) + 6
                    row = Image.new('RGB', (width, top + 26 + max(im.height for im, _, _ in cells)), GROUND)
                    draw, x = ImageDraw.Draw(row), 0
                    for n, t in enumerate(head):
                        draw.text((0, 24 * n), t, font=font, fill=HEAD)
                    for (im, t, _), cw in zip(cells, widths):
                        draw.text((x, top + 2), t, font=font, fill=WORDS)
                        row.paste(im, (x, top + 26))
                        x += cw + GAP
                    rows.append(row)
                body = Image.new('RGB', (max(r.width for r in rows) + 2 * PAD, sum(r.height for r in rows) + GAP * (len(rows) - 1) + 2 * PAD), GROUND)
                y = PAD
                for r in rows:
                    body.paste(r, (PAD, y))
                    y += r.height + GAP
                sheets[(w, word, floor)] = body
    return said, colours, record, sheets


def span(record, w, floor, word, colour, what):
    vals = [b['floors'][floor][word][colour][what] for b in record['windows'][w].values()]
    return f'{min(vals)} to {max(vals)}' if min(vals) != max(vals) else f'{min(vals)}'


def write(said, colours, record, sheets, fault=None):
    names = '; '.join(f"{c['name']} = {hexa(c['rgb'])}, {c['key']}" for c in colours)
    capped = said['capped']
    pulse = next(c['rgb'] for c in colours if c['name'] == 'pulse')
    if capped['rgb'] != pulse:
        stop(f"the capped pulse is laid in {hexa(capped['rgb'])}, the hit's whole shape in {hexa(pulse)}: two colours")
    os.makedirs(PROOF, exist_ok=True)
    for f in os.listdir(PROOF):
        if f.startswith(STEM) or f.startswith(STEM_BEFORE):
            os.remove(os.path.join(PROOF, f))
    files = []
    for (w, word, floor), body in sheets.items():
        measured = ' '.join(
            f"{c['name']} {hexa(c['rgb'])}: blown out {span(record, w, floor, word, c['name'], 'blownPct')} % of the body's pixels, mean L* {span(record, w, floor, word, c['name'], 'meanL')}, b* {span(record, w, floor, word, c['name'], 'meanB')}"
            + ('' if c['name'] == 'plain' else f"; pixels that differ from plain by more than {D.SEEN} of 255: {span_seen(record, w, floor, word, c['name'])}") + '.' for c in colours)
        words = [
            f"WIRED (kit/addenda/047-a-hits-pulse-is-warm-white.md): the game lays the hit's shape in the setting HitFlash_rgb, read by its name and typed nowhere (src/world/bodies/plan.ts, hitPulseRgb; tests/world/bodies/hit-colour.test.ts). The column `pulse` is THE GAME'S OWN LAY, no lever. The other columns are a lever of the bodies' dev page, which lays the hit's own shape in the colour named (src/world/bodies/dev/dev.ts, outlineStill, hit): `plain` is the white the painters laid before the addendum. Each body alone, living, at tick 0, by its own painter, its item carrying the flag of a hit; seed {said['seed']}; Vite's dev server, not the built site. Every cell is cut round the body's own pixels with {ROOM} px of floor.",
            f"THE PLAN: game-plan/GAME-PLAN-settings.md l.96, with Flashing on \"0.05 s local warm-white hit pulse\"; l.97, under Reduce Motion \"enemy HitFlash becomes a gentle 0.05 s opacity tint with no bright pulse\"; l.36, \"reduced caps luminance pulses\". The value is the addendum's: HitFlash_rgb = {hexa(pulse)}. The dead fuse's own warm white (src/world/effects/deadfuse.ts, DEAD_FUSE.warmWhite, read and not edited) is {hexa(said['deadFuse'])}: {'the same value, held under a name of its own' if said['deadFuse'] == pulse else 'another value'}.",
            f"THE COLOURS, each read by its name, none typed: {names}. NOT SHOWN: #FFD6C2, the pale colour of the danger marks' blue_yellow palette (GAME-PLAN-settings.md l.199): a danger colour goes on no body.",
            f"MEASURED over the three bodies of this sheet (blown out: a pixel of the body whose L* is at least {BLOWN_L}, a measure by lightness; the count of before, a pixel whose darkest channel is at least 230, reads 0 for a warm white whose blue is 222; b* is the yellow of CIE L*a*b*, 0 for a grey): {measured} Every figure is measured on the stills as the browser gave them (PNG), not on this JPEG; every figure of every cell: assets-src/body-common/proof/warm-hit.json.",
            f"THE CAPPED PULSE OF A BOSS AND OF A GIANT AND THE PALE VEIL OF REDUCED are ONE lay and one colour: plan.ts reducedHitTint(), the pulse's colour ({hexa(capped['rgb'])}) at {capped['alpha']} of on's (HIT_LOOK.reducedAlpha) for {capped['ticks']} ticks; tests/world/bodies/boss-hit-door.test.ts holds that a boss under on lays what reduced lays. The sheets of Flashing reduced show that lay in each colour (no boss is drawn: the page's still calls a painter outside the game's line that says its form).",
            "WHAT IS WIRED ON THIS TREE: the bodies builder's plan.ts, regular.ts and battlement.ts read the setting (src/world/bodies/plan.ts, hitPulseRgb). The giants' painter's big/painter.ts, elite.ts, standard.ts, carried.ts and layered.ts lay their whole shape in hitPulseRgb of src/world/bodies/big/plan.ts, the same setting (his sha 9b812a92, merged under this tree), and their capped pulse in plan.ts's reducedHitTint(). NOT WIRED: src/world/bodies/lord.ts (the giants' painter's) still lays a lord's whole shape in a typed white where his painter is asked by itself; in the game the line of a boss caps it, so it is not drawn. UNKNOWN: whether the scene's stand-ins lay a hit's flash of their own colour (src/scenes/level/, the scene builder's; not read for this sheet).",
            f"THE GIANT, MEASURED: {giant_line(record, w, floor)}",
            "WHAT A FRESH EYE WOULD FAULT (kit/FAULTS.md): not yet said: the sheet is looked at whole first.",
            STATUS,
        ]
        if fault:
            words = [x if not x.startswith('WHAT A FRESH EYE') else fault for x in words]
        out = S.legend(body, f"THE HIT'S COLOUR AS WIRED, Flashing {word}, {WINDOWS.get(w, w)}: the setting HitFlash_rgb {hexa(pulse)} as the game lays it (`pulse`) beside the plain white of before and the other warm whites the game holds; a regular, an elite and a giant; the {floor} place of land 1's floor", words)
        file = f"{STEM}, Flashing {word}, {WINDOWS.get(w, w)}, the {floor} floor, {S.main_of()} - {out.width}x{out.height}.jpg"
        # not `fine`: the sheet is about the flat colour of a whole shape, not about lines of one pixel, and it must stay under the limit
        size = S.write(out, os.path.join(PROOF, file))
        files.append({'window': w, 'word': word, 'floor': floor, 'file': file, 'bytes': size})
        print(f'WROTE {file} ({size} bytes)')
    rec = {'tree': f"{said['tree']}, no uncommitted file of src/ or assets-src/", 'browser': said['browser'], 'drawing': said['drawing'], 'seed': said['seed'], 'colours': colours, 'capped': capped, 'deadFuse': said['deadFuse'],
           'blownFromL': BLOWN_L, 'seenOver': D.SEEN, 'bodyFrom': BODY_FROM, **record, 'sheets': files}
    json.dump(rec, open(os.path.join(PROOF, 'warm-hit.json'), 'w'), indent=1)
    open(os.path.join(PROOF, 'warm-hit.json'), 'a').write('\n')
    print('WROTE warm-hit.json')


def giant_line(record, w, floor):
    """What the giant's own lay under Flashing on is beside its lay under reduced, by the pixels."""
    d = record['windows'][w]['giant']['floors'][floor]['onFromReducedPx']
    if d['differ'] == 0:
        return "with Flashing on the giant's own painter lays the capped pulse: its still under on is the still under reduced, not one pixel apart (the lead's ruling of Dec 6, 2026, 9:13 PM MT: a giant takes the cap of a boss). The column `pulse` of the giant is that capped lay under both words; the lever's columns show the same lay in the other colours."
    return f"with Flashing on the giant's own lay differs from its lay under reduced in {d['differ']} px ({d['seen']} by more than {D.SEEN} of 255): each painter is asked here by itself, outside the game's line that says its form."


def span_seen(record, w, floor, word, colour):
    vals = [b['floors'][floor][word][colour]['fromPlainPx']['seen'] for b in record['windows'][w].values()]
    return f'{min(vals)} to {max(vals)}'


if __name__ == '__main__':
    if len(sys.argv) > 1 and sys.argv[1] == 'floors':
        floors(sys.argv[2], int(sys.argv[3]), float(sys.argv[4]), sys.argv[5])
    else:
        out_at = sys.argv[sys.argv.index('--out') + 1] if '--out' in sys.argv else 'out/work/bodies/warm-hit'
        fault = sys.argv[sys.argv.index('--fault') + 1] if '--fault' in sys.argv else None
        write(*main(out_at), fault=fault)
