#!/usr/bin/env python3
"""
THE DUST OF A BIG BODY'S DEATH, BEFORE AND AFTER (the giants painter's fault of Dec 10, 2026, 7:56 AM MT: "over a big
body the dust reads before the blood does, and by the middle of the fade the dust hides most of the wreck"; the card,
game-plan/boss-cards/LA1-borderland-keep.md l.27: "it crumbles into a short dark-red spray and dust that fades").

The strips are the dev page's (src/world/effects/dev/still.mjs --strips --only giant-spray): the body's own last death
key, faded as its painter fades it, and the game's spray laid over it by the game's own painter, a share of the fade a
cell. BEFORE is that painter under the words steel.ts BIG held before the cure, AFTER is it under BIG as it stands
(the page's `bigAs`, still.mjs --bigwords; no other line of the painter differs).

  node src/world/effects/dev/still.mjs --strips --only giant-spray-blood-on --giant assets-src/<body> --packed <pack> --out <offers> --bigwords '<json>' --bigname <body>-<name>
        # names: before, before-nodust (the words before, the dust left out), after-nodust (BIG, the dust left out), bare (no spurt, no puff: the wreck alone)
  node src/world/effects/dev/still.mjs --strips --only giant-spray --giant assets-src/<body> --packed <pack> --out <after dir of the body>      # the game's own painter, no offer
  python3 assets-src/fx-steel/big_dust_sheet.py --offers <offers> --after boar=<dir> --after fox=<dir> --head <sha> --main <sha> --out assets-src/fx-steel/proof

WHAT IS MEASURED, on the drawn strips alone: the dust of a cell is what differs between the strip and its twin with
the dust left out; the blood is what differs between that twin and the wreck alone; the wreck is what differs from
the flat ground in the first cell of the wreck alone.

PROVES before the leaf is written, and breaks if a proof fails:
  1. NOT THE SAME PICTURE: in every cell BEFORE and AFTER are not equal pixel for pixel;
  2. AFTER IS THE GAME: the strip of the game's own painter is equal pixel for pixel with the strip of the offer picked
     (--picked, where its strips stand), and BEFORE with the strip made on the page of the words before (--asbuilt);
  3. THE BLOOD FIRST: AFTER the first cell holds blood and no pixel of dust, and the dust's first cell is later than
     the blood's; BEFORE the dust stood in the first cell;
  4. THE WRECK SHOWS: in every cell from the dust's first to the last but one, the share of the wreck's pixels the
     dust moves is less AFTER than BEFORE;
  5. THE PLACE: in the cell of the most dust the middle of the dust's box lies under the middle of the wreck's box by
     the word `puffDrop` of the body's radius, within NEAR pixels (the offset is said; 0 wanted).
"""
import argparse
import hashlib
import json
import os
import re
import sys

import numpy as np
from PIL import Image, ImageDraw, ImageFont

HERE = os.path.dirname(os.path.abspath(__file__))
ROOT = os.path.abspath(os.path.join(HERE, '..', '..'))
sys.path.insert(0, os.path.join(HERE, '..', 'fx-snare'))
from snare_sheet import BOLD, DIM, FONT, GROUND, INK, PARTNER, WARN, fit_text, head_of, save_under  # noqa: E402

GUARD = 'A working look under the guard: no painted look is called finished or judged before Brandon has approved the look sample, Borderland Keep level 1.'
LIMIT = 3_000_000
TIMES = 2     # PICK: a pixel of a strip is drawn so many times its size on the leaf
SEEN = 12     # PICK: a pixel is moved where it differs by more than this of 255 on a channel
NEAR = 8.0    # PICK of the proof, px of the strip: the dust's middle lies no further than this from where the word puffDrop puts it
BODIES = {'boar': ('the Giant Boar Raider', 'the first boss of level 1 of land 1'), 'fox': ('the Fox Plunder-Rider', 'a boss of land 1')}
RADIUS = 'enemy_giant_body_radius_L'


def die(text):
    raise SystemExit(f'big dust sheet: {text}')


def setting(name):
    def find(o):
        if isinstance(o, dict):
            if name in o and isinstance(o[name], dict) and 'value' in o[name]:
                return o[name]['value']
            for v in o.values():
                got = find(v)
                if got is not None:
                    return got
        return None
    got = find(json.load(open(os.path.join(ROOT, 'src/data/settings.json'))))
    if got is None:
        die(f'src/data/settings.json holds no {name}')
    return float(got)


def big_words():
    src = open(os.path.join(ROOT, 'src/world/effects/steel.ts')).read()
    body = src[src.index('export const BIG = {'):]
    body = body[:body.index('} as const;')]
    out = {}
    for m in re.finditer(r'^\s*(\w+):\s*(\[[^\]]*\]|[0-9.]+),', body, re.M):
        out[m.group(1)] = json.loads(m.group(2))
    return out


def strip(folder, label):
    path = os.path.join(folder, f'strip-{label}-1x.png')
    if not os.path.exists(path):
        die(f'no strip {path}')
    facts = json.load(open(os.path.join(folder, 'FACTS-strips.json')))
    mine = [s for s in facts['stills'] if os.path.basename(s['file']) == os.path.basename(path)]
    if len(mine) != 1:
        die(f'{folder}/FACTS-strips.json holds {len(mine)} lines of {os.path.basename(path)}')
    raw = open(path, 'rb').read()
    if hashlib.sha256(raw).hexdigest() != mine[0]['sha256']:
        die(f'{path} is not the file its facts name')
    return np.asarray(Image.open(path).convert('RGB')).astype(np.int16), mine[0]


def moved(a, b):
    return np.abs(a - b).max(axis=2)


def box_of(mask):
    ys, xs = np.nonzero(mask)
    return (int(xs.min()), int(ys.min()), int(xs.max()) + 1, int(ys.max()) + 1) if len(xs) else None


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument('--offers', required=True)
    ap.add_argument('--after', action='append', required=True, help='<body>=<folder of the strips of the game\'s own painter>')
    ap.add_argument('--picked', default='')
    ap.add_argument('--asbuilt', default='')
    ap.add_argument('--head', required=True)
    ap.add_argument('--main', required=True)
    ap.add_argument('--out', required=True)
    a = ap.parse_args()
    at = lambda p: p if os.path.isabs(p) else os.path.join(ROOT, p)
    after_of = dict(x.split('=', 1) for x in a.after)
    now = big_words()
    radius = setting(RADIUS)
    rows, measures = [], {}
    for body, folder in after_of.items():
        if body not in BODIES:
            die(f'no body {body}')
        offer = lambda name: strip(at(a.offers), f'giant-spray-blood-on-{body}-{name}')
        before, bf = offer('before')
        before_dry, _ = offer('before-nodust')
        after_dry, adf = offer('after-nodust')
        bare, _ = offer('bare')
        after, af = strip(at(folder), 'giant-spray-blood-on')
        if 'bigWords' in af:
            die(f'{folder}: the strip of AFTER is an offer\'s, not the game\'s own painter')
        was = bf['bigWords']
        if adf['bigWords'] != {**now, 'puffAlpha': 0}:
            die(f'{body}: the twin of AFTER without its dust was not laid under BIG as it stands')
        if was == now:
            die(f'{body}: the words of BEFORE are BIG as it stands')
        shares, px = af['shares'], af['pxPerL']
        if bf['shares'] != shares or bf['under'] != af['under'] or bf['pxPerL'] != px:
            die(f'{body}: BEFORE and AFTER are not strips of the same moments over the same key')
        n = len(shares)
        cw = after.shape[1] // n
        cell = lambda im, i: im[:, i * cw:(i + 1) * cw]
        proofs = {}
        # 2. AFTER is the game; BEFORE is the page of the words before
        if a.picked:
            picked, pf = offer(a.picked)
            same = bool((picked == after).all())
            proofs['afterEqualsThePickedOffer'] = {'offer': a.picked, 'equal': same, 'words': pf['bigWords']}
            if not same:
                die(f'{body}: the strip of the game\'s own painter is not the strip of the offer {a.picked}')
        if a.asbuilt:
            built, _ = offer(a.asbuilt)
            same = bool((built == before).all())
            proofs['beforeEqualsThePageOfTheWordsBefore'] = {'strip': a.asbuilt, 'equal': same}
            if not same:
                die(f'{body}: BEFORE is not the strip {a.asbuilt}')
        ground = bare[0, 0]
        wreck0 = moved(cell(bare, 0), ground[None, None, :]) > SEEN
        wbox = box_of(wreck0)
        if wbox is None:
            die(f'{body}: no wreck in the first cell')
        cells = []
        for i, share in enumerate(shares):
            if bool((cell(before, i) == cell(after, i)).all()):
                die(f'{body}, share {share}: BEFORE and AFTER are equal pixel for pixel')
            m = {'share': share}
            for word, full, dry in (('before', before, before_dry), ('after', after, after_dry)):
                dust = moved(cell(full, i), cell(dry, i))
                blood = moved(cell(dry, i), cell(bare, i)) > SEEN
                wreck_now = moved(cell(bare, i), ground[None, None, :])
                seen = dust > SEEN
                m[word] = {
                    'dustPx': int(seen.sum()), 'bloodPx': int(blood.sum()),
                    'wreckMovedShare': round(float((seen & wreck0).sum()) / float(wreck0.sum()), 4),
                    'dustOverTheWreckOf255': round(float(dust[wreck0].mean()), 2),
                    'wreckOverTheGroundOf255': round(float(wreck_now[wreck0].mean()), 2),
                    'dustBox': box_of(seen),
                }
            cells.append(m)
        # 3. the blood first
        first = lambda word, what: next((c['share'] for c in cells if c[word][what] > 0), None)
        fa_b, fa_d, fb_d = first('after', 'bloodPx'), first('after', 'dustPx'), first('before', 'dustPx')
        if cells[0]['after']['dustPx'] != 0 or cells[0]['after']['bloodPx'] == 0 or fa_d is None or not fa_b < fa_d:
            die(f'{body}: AFTER the dust is not later than the blood (blood from {fa_b}, dust from {fa_d})')
        if cells[0]['before']['dustPx'] == 0:
            die(f'{body}: BEFORE no dust stood in the first cell')
        proofs['bloodFirst'] = {'afterBloodFrom': fa_b, 'afterDustFrom': fa_d, 'beforeDustFrom': fb_d}
        # 4. the wreck shows
        for c in cells[:-1]:
            if c['share'] >= fa_d and not c['after']['wreckMovedShare'] < c['before']['wreckMovedShare']:
                die(f"{body}, share {c['share']}: the dust moves {c['after']['wreckMovedShare']} of the wreck AFTER, {c['before']['wreckMovedShare']} BEFORE")
        # 5. the place
        place = {}
        wmid = (wbox[1] + wbox[3]) / 2
        for word, words in (('before', was), ('after', now)):
            most = max(cells, key=lambda c: c[word]['dustPx'])
            box = most[word]['dustBox']
            got = (box[1] + box[3]) / 2 - wmid
            want = words['puffDrop'] * radius * px
            place[word] = {'share': most['share'], 'underTheWrecksMiddlePx': round(got, 2), 'wantedPx': round(want, 2), 'offsetPx': round(got - want, 2),
                           'dustBoxWidePx': box[2] - box[0], 'wreckBoxWidePx': wbox[2] - wbox[0], 'wreckBoxHighPx': wbox[3] - wbox[1]}
        if abs(place['after']['offsetPx']) > NEAR:
            die(f"{body}: the dust's middle lies {place['after']['offsetPx']} px from its place (0 wanted, {NEAR} allowed)")
        proofs['place'] = place
        measures[body] = {'under': af['under'], 'pxPerL': px, 'radiusL': radius, 'wordsBefore': was, 'wordsAfter': now, 'cells': cells, 'proofs': proofs,
                          'strips': {'before': bf['sha256'], 'after': af['sha256']}}
        rows.append((body, 'BEFORE', before, None))
        rows.append((body, 'AFTER', after, cells))
        if body == 'boar':
            for label, words in (('giant-spray-blood-off', 'AFTER, the player\'s blood setting off: dark grit in the spurts\' place'),
                                 ('giant-spray-facing-left', 'AFTER, the body drawn to its other side: the same picture mirrored')):
                im, f = strip(at(folder), label)
                if 'bigWords' in f:
                    die(f'{folder}: {label} is an offer\'s')
                rows.append((body, words, im, None))

    # the leaf
    W = max(r[2].shape[1] for r in rows) * TIMES
    b, f = measures.get('boar'), measures.get('fox')
    pct = lambda x: f'{round(x * 100)}%'
    lines = [
        ('WHAT THIS SHOWS: the last key of a big body\'s death fading on the dev page\'s flat ground, the game\'s spray laid over it by the game\'s own painter; a share of the fade a cell, left to right. '
         'BEFORE: the dust stood from the first moment, as large as the pack holds, over the body\'s middle. AFTER: the blood first, more of it; the dust later, smaller, thinner, at the body\'s foot, in from nothing.', INK),
    ]
    for body, m in measures.items():
        c = {x['share']: x for x in m['cells']}
        mid = [s for s in (0.35, 0.5, 0.65) if s in c]
        p = m['proofs']['place']
        lines.append((f"MEASURED on the drawn strips, {BODIES[body][0]} ({BODIES[body][1]}): of the wreck's pixels the dust moves "
                      + ', '.join(f"{pct(c[s]['before']['wreckMovedShare'])} then {pct(c[s]['after']['wreckMovedShare'])} now at share {s}" for s in mid)
                      + f". Dust from share {m['proofs']['bloodFirst']['beforeDustFrom']} then, from {m['proofs']['bloodFirst']['afterDustFrom']} now; blood from {m['proofs']['bloodFirst']['afterBloodFrom']}. "
                      f"The dust's middle {p['after']['underTheWrecksMiddlePx']} px under the wreck's middle, {p['after']['wantedPx']} by the word: offset {p['after']['offsetPx']} px (0 wanted). "
                      f"Its box {p['before']['dustBoxWidePx']} px wide then, {p['after']['dustBoxWidePx']} now; the wreck's {p['after']['wreckBoxWidePx']}.", INK))
    lines += [
        ('MEASURED: in every cell BEFORE and AFTER are not equal pixel for pixel'
         + (f'; AFTER, the game\'s own painter, is equal pixel for pixel with the strip of the offer picked ("{a.picked}")' if a.picked else '')
         + (f'; BEFORE is equal pixel for pixel with the strip made on the page of the words before ("{a.asbuilt}")' if a.asbuilt else '') + '.', INK),
        ('WHAT A FRESH EYE WOULD STILL FAULT (kit/FAULTS.md): blurry where it should be sharp: the dust is soft blur beside crisp pixels; one thing reads as another: the spurts read as lines of specks more than as a spray; '
         'empty or unfinished: with blood off the spurts are thin grey grit. Motion (flicker or pop, stutter or float): UNKNOWN on stills. The other lands\' big bodies do not call the spray yet.', WARN),
        (f"The page of {a.head[:8]} over main {a.main[:8]}. " + GUARD, DIM),
        (PARTNER, DIM),
    ]
    title = "DUSK KNIGHT  ·  THE DUST OF A BIG BODY'S DEATH, BEFORE AND AFTER  ·  the dev page, a working look"
    head, head_font, head_h = head_of(lines, W, size=30, lead=38, top=74)
    band, cap = 44, 60
    H = head_h + sum(band + r[2].shape[0] * TIMES + (cap if r[3] else 0) for r in rows)
    im = Image.new('RGB', (W, H), GROUND)
    dr = ImageDraw.Draw(im)
    dr.text((16, 12), title, font=fit_text(dr, title, BOLD, 46, W - 32), fill=INK)
    for t, ink, y in head:
        dr.text((16, y), t, font=head_font, fill=ink)
    y = head_h
    label_font = ImageFont.truetype(BOLD, 28)
    for body, word, arr, cells in rows:
        shares = measures[body]['cells']
        text = f"{BODIES[body][0].upper()}  ·  {word}  ·  each pixel of the strip drawn {TIMES} times its size"
        dr.text((16, y + 6), text, font=label_font, fill=INK)
        y += band
        pic = Image.fromarray(arr.astype(np.uint8)).resize((arr.shape[1] * TIMES, arr.shape[0] * TIMES), Image.NEAREST)
        im.paste(pic, (0, y))
        cw = pic.width // len(shares)
        for i, c in enumerate(shares):
            dr.text((i * cw + 8, y + 6), f"share {c['share']} of the fade", font=ImageFont.truetype(FONT, 20), fill=(240, 240, 232))
        y += pic.height
        if cells:
            for i, c in enumerate(cells):
                t1 = f"dust moves {pct(c['before']['wreckMovedShare'])} of the wreck then, {pct(c['after']['wreckMovedShare'])} now"
                t2 = f"blood px {c['before']['bloodPx']} then, {c['after']['bloodPx']} now; dust px {c['before']['dustPx']} then, {c['after']['dustPx']} now"
                dr.text((i * cw + 8, y + 5), t1, font=fit_text(dr, t1, FONT, 20, cw - 16), fill=INK)
                dr.text((i * cw + 8, y + 31), t2, font=fit_text(dr, t2, FONT, 20, cw - 16), fill=DIM)
            y += cap
    out = at(a.out)
    os.makedirs(out, exist_ok=True)
    what = f"The dust of a big bodys death before and after, the Giant Boar Raider and the Fox Plunder-Rider, on the dev page, the page of {a.head[:8]}"
    tmp = os.path.join(out, '_leaf.png')
    im.save(tmp, 'PNG', optimize=True)
    ext, q = 'png', None
    if os.path.getsize(tmp) > LIMIT:
        os.remove(tmp)
        tmp = os.path.join(out, '_leaf.jpg')
        q = save_under(im, tmp)
        ext = 'jpg'
    name = f"Dusk Knight - {what} - main {a.main[:8]} - {W}x{H}.{ext}"
    os.replace(tmp, os.path.join(out, name))
    if Image.open(os.path.join(out, name)).size != (W, H):
        die(f'{name} is not {W}x{H}')
    json.dump({'partner': PARTNER, 'guard': GUARD, 'main': a.main, 'head': a.head, 'picks': {'TIMES': TIMES, 'SEEN': SEEN, 'NEAR': NEAR},
               'leaf': {'file': name, 'bytes': os.path.getsize(os.path.join(out, name)), 'quality': q, 'size': [W, H]}, 'bodies': measures},
              open(os.path.join(out, 'big-dust.measures.json'), 'w'), indent=1)
    print(f"big dust sheet: {name}: {os.path.getsize(os.path.join(out, name))} B{'' if q is None else f', quality {q}'}")
    for body, m in measures.items():
        print(body, json.dumps(m['proofs']))
        for c in m['cells']:
            print(' ', c['share'], 'moved', c['before']['wreckMovedShare'], '->', c['after']['wreckMovedShare'], 'dust', c['before']['dustPx'], '->', c['after']['dustPx'], 'blood', c['before']['bloodPx'], '->', c['after']['bloodPx'])


if __name__ == '__main__':
    main()
