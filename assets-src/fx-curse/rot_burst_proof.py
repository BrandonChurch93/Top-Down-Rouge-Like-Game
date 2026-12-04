#!/usr/bin/env python3
"""THE SHEET OF THE ROT'S BURST AT A DEATH AS BUILT (BUILD-47 2, the manager's ruling (b) by the lead's mail of
Dec 4, 2026, 6:12 AM MT; row O1056): "With it one sheet for Brandon: the burst as built on the palest and the
darkest floor, the wide window and the upright phone, beside FX5-6."

THE STILLS (the dev page on the real rules, each ride as recorded; no ride carries the blight line's third stage,
so the page stands the rot in at every death of the ride: dev.ts, RotMode; said on the sheet):
    node src/world/effects/dev/still.mjs --windows <window> --replay <ride> --tick <death - 30>
         --more <death + 1>,<death + 4>,<death + 8>,<death + 15> --rot <off|ground|whole> --out out/work/rot/<case>-<mode>
  off     the ride as it is: the death's own pieces, no rot;
  ground  the Blightborn spread's circle shown to the scene at the death: the curls and the stain, in the capped layer;
  whole   the same, and the word on the death's burst that the scene will lay itself: the flash and the splash too.
The four cases: wide and upright phone, each at the death whose floor was the palest and the darkest of the ride
(still.mjs --rotfind: the median brightness of the still in a square about each death; the deaths well inside the
window). And the wide pale case again with flashing reduced, flashing off and effect brightness 50 (ground, whole).
Then: python3 assets-src/fx-curse/rot_burst_proof.py <out/work/rot> "<the tree, in words>"

WHAT THIS SCRIPT PROVES ON THE STILLS BEFORE A SHEET IS WRITTEN (the lead's rule of Dec 3, 11:33 PM MT); a check
that fails stops it and no sheet is written:
  1. the three stills of a case and a moment are the same tick of the same ride, with the same bodies, and the
     page stood the rot in at the same deaths in `ground` and in `whole`;
  2. THE BURST AND THE BOX ARE READ BACK FROM THE DRAWN PICTURE (the box is laid by the camera of that picture, the
     scene's own, with its shake: dev.ts, rotSeen; and how far the middle of what is drawn in the box lies from
     the box's middle across is written: 0 wanted). THE BURST IS READ BACK FROM THE DRAWN PICTURE: the pixels in which the still `whole` differs from the still
     `ground`. At the first two moments there are some. EVERY ONE OF THEM LIES WITHIN THE BOX OF A DYING BODY'S
     PICTURE (the manager's measure: "the flash and the splash at its feet keep within the body's own picture"),
     the box as the page's facts give it for each death whose burst is shown (STATED by the bodies' function
     deathBoxL, its narrower side taken for both; the disc of the radius where it answers null), widened by EDGE
     pixels for the picture's own filter. The count of pixels outside is written on the sheet: 0 wanted;
  3. at the first moment the still `ground` differs from the still `off` (the curls and the stain are drawn); at
     every moment the count of its changed pixels and its greatest change of a channel are written, in steps of
     255, and where the two stills are equal the sheet says that nothing of the rot is left on the floor (the
     scene lists a shape of one tick on for SHAPE_KEPT_S, src/scenes/level/kinds.ts; the burst for LIFE_S.burst);
  4. THE SETTINGS, at the first moment of the wide pale case: the burst's weight (the summed change of the three
     channels in whole pixels of full change) under flashing reduced is under its weight as it is; with flashing
     off under that, and not nothing (the splash stays); at brightness 50 under its weight as it is;
  5. NEVER THE DANGER COLOUR, counted: of the pixels the burst changes by more than a tenth of the scale, those
     that stand in the danger's family of hue in the still `whole`: red over blue over green, as both default
     danger colours are (game-plan/GAME-PLAN-settings.md l.197). Written; 0 wanted.
"""
import json, os, sys
import numpy as np
from PIL import Image, ImageDraw
HERE = os.path.dirname(os.path.abspath(__file__))
sys.path.insert(0, os.path.join(HERE, '..', 'fx-rings'))
import redraw_proof as R  # noqa: E402
from redraw_proof import about, big, row, font  # noqa: E402
from sheet_file import write_sheet  # noqa: E402

OUT, TREE = os.path.abspath(sys.argv[1]), sys.argv[2]
REF = sys.argv[3] if len(sys.argv) > 3 else '/tmp/ref'
EDGE = 1            # px: a picture laid at a place between pixels bleeds this far past its box
MOMENTS = (1, 4, 8, 15)  # ticks after the death: the stills of a case (the burst lives 18 ticks, the ground look 6)
SET_MOMENTS = MOMENTS  # the stills of a settings case; the first alone is laid on the sheet
CUT = 180           # a cut's side at 100 percent
WIDE, UP = 'replays/la1-1-none-seed-0.json', 'judged/la1-1-none-seed-20261202-phone-upright.json'
CASES = (
    ('wide-pale', 'WIDE 1920x1080, THE PALEST FLOOR OF A DEATH WITH NO OTHER DEATH NEAR IT', 'wide', WIDE, 17394),
    ('wide-dark', 'WIDE 1920x1080, THE DARKEST FLOOR OF A DEATH WITH NO OTHER DEATH NEAR IT', 'wide', WIDE, 20780),
    ('up-pale', 'UPRIGHT PHONE 1179x2556, THE PALEST FLOOR OF A DEATH WITH NO OTHER DEATH NEAR IT', 'phoneUpright', UP, 9795),
    ('up-dark', 'UPRIGHT PHONE 1179x2556, THE DARKEST FLOOR OF A DEATH WITH NO OTHER DEATH NEAR IT', 'phoneUpright', UP, 14370),
)
SETTINGS = (('reduced', 'FLASHING REDUCED'), ('foff', 'FLASHING OFF'), ('b50', 'BRIGHTNESS 50'))
LEGEND = 30


def stills(folder, window, death, moments=MOMENTS):
    f = os.path.join(OUT, folder)
    facts = json.load(open(os.path.join(f, [n for n in sorted(os.listdir(f)) if n.startswith('FACTS')][0])))
    assert facts['rideAs'][window].startswith('as recorded'), facts['rideAs']
    got = sorted((s for s in facts['stills'] if s.get('window') == window and s.get('mode') == 'painted' and s['tick'] > death), key=lambda s: s['tick'])
    assert [s['tick'] for s in got] == [death + m for m in moments], (folder, [s['tick'] for s in got])
    return [{'shot': s, 'im': Image.open(os.path.join(f, os.path.basename(s['file']))).convert('RGB')} for s in got]


def change(a, b):
    return np.abs(np.asarray(a).astype(int) - np.asarray(b).astype(int))


def luma(im):
    a = np.asarray(im).astype(float)
    return 0.2126 * a[..., 0] + 0.7152 * a[..., 1] + 0.0722 * a[..., 2]


def burst(whole, ground, deaths, only=None):
    """The burst as drawn: where `whole` differs from `ground`; how much of it lies outside the bodies' boxes; and,
    for the death `only` where no other shown death's box touches its own, how far the middle of what is drawn in
    its box lies to the right of the box's middle (pixels; 0 wanted: the flash and the splash are laid about it)."""
    d = change(whole['im'], ground['im'])
    m = d.sum(axis=2) > 0
    inside = np.zeros(m.shape, bool)
    for k in deaths:
        x0, y0, x1, y1 = k['box']
        inside[max(0, int(np.floor(y0)) - EDGE):int(np.ceil(y1)) + EDGE + 1, max(0, int(np.floor(x0)) - EDGE):int(np.ceil(x1)) + EDGE + 1] = True
    ys, xs = np.nonzero(m)
    strong = d.max(axis=2) > 25
    w = np.asarray(whole['im']).astype(int)
    off = None
    if only is not None:
        x0, y0, x1, y1 = only['box']
        alone = all(k is only or k['box'][2] + EDGE < x0 - EDGE or k['box'][0] - EDGE > x1 + EDGE or k['box'][3] + EDGE < y0 - EDGE or k['box'][1] - EDGE > y1 + EDGE for k in deaths)
        sub = m[max(0, int(np.floor(y0)) - EDGE):int(np.ceil(y1)) + EDGE + 1, max(0, int(np.floor(x0)) - EDGE):int(np.ceil(x1)) + EDGE + 1]
        cols = np.nonzero(sub.any(axis=0))[0]
        if alone and len(cols):
            left = max(0, int(np.floor(x0)) - EDGE)
            off = (left + cols.min() + left + cols.max() + 1) / 2 - (x0 + x1) / 2
    return {'off': off, 'n': int(m.sum()), 'outside': int((m & ~inside).sum()), 'weight': float(d.sum() / 765),
            'box': None if not len(xs) else (int(xs.min()), int(ys.min()), int(xs.max()), int(ys.max())),
            'red': int((strong & (w[..., 0] > w[..., 2]) & (w[..., 2] > w[..., 1])).sum()), 'strong': int(strong.sum())}


def cell(im, text, k=1):
    """A cut under its legend (the legend covers nothing of the picture)."""
    pic = big(im, k) if k > 1 else im
    out = Image.new('RGB', (pic.width, pic.height + LEGEND), (16, 16, 20))
    ImageDraw.Draw(out).text((6, 4), text, fill=(255, 255, 255), font=font(19))
    out.paste(pic, (0, LEGEND))
    return out


def main():
    rows = [row('DUSK KNIGHT: THE ROT\'S BURST AT A DEATH AS BUILT, BESIDE THE APPROVED FX5-6. The bright strike is the dying body\'s own look, inside its picture; the curls and the stain stay in the capped ground layer. A dev-page proof on the real rules.', size=40),
            row(f'THE TREE: {TREE}. THE RIDES as recorded: wide {WIDE} (80 px a L); upright phone {UP} (96.4 px a L). NO RIDE CARRIES THE BLIGHT LINE\'S THIRD STAGE: THE ROT IS STOOD IN BY THE DEV PAGE at every death of the ride '
                f'(the circle the rules would lay about the fallen body, shown to the scene in a copy of the list). THE WORD ON THE DEATH\'S BURST IS THE SCENE\'S OWN on this tree, read by it from that circle (MEASURED: a still with the page laying no word equals the still on this sheet pixel for pixel; the still without the word is the page taking it off). The painters, the layers, the bodies and the floor are the built game\'s. '
                f'EACH CASE: four moments of one death, {MOMENTS[0]}, {MOMENTS[1]}, {MOMENTS[2]} and {MOMENTS[3]} ticks after it (the scene shows the burst for 18 ticks and the spread\'s circle, a shape of one tick, for 6 after its own: R91, ruled, will list it as long as the burst), at 100 percent (the game\'s size) and the same cut at 200 percent (enlarged for the reader: not the game\'s size). '
                f'MEASURED by this script on the stills: the burst is the pixels in which the still differs from the same still without the word (the curls and the stain alone). No picture is new: both pieces are the Blight Curse\'s strike (assets-src/fx-curse/, generated, gpt_image_2_6_flare) and the Censer\'s curls.', size=24)]
    refs = [Image.open(os.path.join(REF, f'FX5-6_m{i}.png')).convert('RGB') for i in (1, 2, 3)]
    rows.append(row('THE MEASURE OF THE LOOK: the approved FX5-6, the Blight death, moments 1, 2 and 3 (references/approved/, kit/06-ASSETS.md l.130 to l.132), scaled to fit: the bright moment on the body and at its feet in moments 1 and 2; what moment 3 leaves is a faint dark stain.',
                    [cell(r.resize((770, round(770 * r.height / r.width)), Image.LANCZOS), f'FX5-6 moment {i + 1} of 3 (approved; not the game\'s size)') for i, r in enumerate(refs)], gap=16, size=24))
    numbers = {}
    for key, title, window, _, death in CASES:
        a, g, w = stills(f'{key}-off', window, death), stills(f'{key}-ground', window, death), stills(f'{key}-whole', window, death)
        cells, said = [], []
        for i, m in enumerate(MOMENTS):
            sa, sg, sw = a[i]['shot'], g[i]['shot'], w[i]['shot']
            assert sa['tick'] == sg['tick'] == sw['tick'] and sa['bodies'] == sg['bodies'] == sw['bodies'], (key, m, 'not the same tick of the same ride')
            deaths = sw['rot']['deaths']
            assert sw['rot']['mode'] == 'whole' and sg['rot']['mode'] == 'ground' and sa['rot']['mode'] == 'off', key
            assert [(k['tick'], k['px'], k['py']) for k in deaths] == [(k['tick'], k['px'], k['py']) for k in sg['rot']['deaths']] and deaths, (key, m, 'not the same deaths')
            mine = [k for k in deaths if k['tick'] == death]
            assert len(mine) >= 1, (key, m, 'the death is not among those the page stood the rot in for')
            b = burst(w[i], g[i], deaths, mine[0])
            ground = change(g[i]['im'], a[i]['im'])
            if i == 0:
                assert ground.sum() > 0, (key, m, 'the still with the curls and the stain equals the still without the rot')
            if i < 3:
                assert b['n'] > 0, (key, m, 'the still with the word equals the still without it')
            assert b['outside'] == 0, (key, m, 'the burst leaves the body\'s box', b)
            assert b['red'] == 0, (key, m, 'a pixel of the burst stands in the danger\'s family of hue', b)
            k0 = mine[0]
            bw, bh = round(k0['box'][2] - k0['box'][0]), round(k0['box'][3] - k0['box'][1])
            cx, cy = round(k0['px']), round((k0['box'][1] + k0['box'][3]) / 2)
            floor = float(np.median(luma(about(a[0]['im'], cx, cy, CUT, CUT)))) if i == 0 else None
            if floor is not None:
                numbers[key] = {'floor': floor, 'body': f'{k0["body"]} {k0["form"]}', 'by': k0['by'], 'box': (bw, bh), 'deaths': len(deaths), 'moments': []}
            numbers[key]['moments'].append({'tick': sw['tick'], 'burst': b, 'groundMost': int(ground.max()), 'shownDeaths': len(deaths)})
            drawn = 'no burst left' if b['box'] is None else f'{b["box"][2] - b["box"][0] + 1}x{b["box"][3] - b["box"][1] + 1} px'
            cells.append((about(w[i]['im'], cx, cy, CUT, CUT), f'+{m}: {b["n"]} px'))
            across = 'not measured (another burst touches the box)' if b['off'] is None else f'{b["off"]:+.1f} px'
            said.append(f"+{m}: the burst {b['n']} px ({drawn}; weight {b['weight']:.0f}), outside the box {b['outside']} px (0 wanted), its middle {across} from the middle of the box across (0 wanted), "
                        f"of the danger hue family (red over blue over green) {b['red']} of {b['strong']} strong px (0 wanted); {'the curls and the stain change ' + str(int((ground.sum(axis=2) > 0).sum())) + ' px by at most ' + str(int(ground.max())) + ' of 255 steps' if ground.sum() else 'NOTHING OF THE ROT IS LEFT ON THE FLOOR (the still equals the still without the rot)'}")
        n = numbers[key]
        label = (f'{title}. The death at tick {death} of a {n["body"].replace("enemy_la1_", "").replace("_", " ")}; the floor about it {n["floor"]:.0f} of 255 (the median brightness of the cut, the still without the rot). '
                 f'THE BODY\'S BOX: {n["box"][0]}x{n["box"][1]} px ({n["by"]}: STATED by the bodies\' painter, its narrower side taken for both). MEASURED: ' + '; '.join(said) + '.')
        rows.append(row(label, [cell(c, t) for c, t in cells] + [cell(c, f'{t.split(":")[0]} ticks, at 200 percent', 2) for c, t in cells], gap=16, size=22))
    # the settings, on the wide pale case at the first moment
    key, _, window, _, death = CASES[0]
    base_g, base_w = stills(f'{key}-ground', window, death), stills(f'{key}-whole', window, death)
    assert MOMENTS[0] == SET_MOMENTS[0]
    k0 = [k for k in base_w[0]['shot']['rot']['deaths'] if k['tick'] == death][0]
    cx, cy = round(k0['px']), round((k0['box'][1] + k0['box'][3]) / 2)
    asis = burst(base_w[0], base_g[0], base_w[0]['shot']['rot']['deaths'])
    cells = [cell(about(base_g[0]['im'], cx, cy, CUT, CUT), 'NO WORD: curls, stain', 2), cell(about(base_w[0]['im'], cx, cy, CUT, CUT), f'AS IT IS: {asis["weight"]:.0f}', 2)]
    weights = {'asis': asis['weight']}
    for s, words in SETTINGS:
        g, w = stills(f'{key}-{s}-ground', window, death, SET_MOMENTS), stills(f'{key}-{s}-whole', window, death, SET_MOMENTS)
        want = {'reduced': ('reduced', 100), 'foff': ('off', 100), 'b50': (None, 50)}[s]
        for one in (g[0]['shot'], w[0]['shot']):
            assert (one.get('flashing'), one.get('brightnessPct')) == want, (s, one.get('flashing'), one.get('brightnessPct'))
        b = burst(w[0], g[0], w[0]['shot']['rot']['deaths'])
        assert b['outside'] == 0 and b['red'] == 0, (s, b)
        assert change(w[0]['im'], base_w[0]['im']).sum() > 0, (s, 'equal to the still as it is')
        weights[s] = b['weight']
        cells.append(cell(about(w[0]['im'], cx, cy, CUT, CUT), f'{words}: {b["weight"]:.0f}', 2))
    assert weights['asis'] > weights['reduced'] > weights['foff'] > 0, ('flashing does not soften the burst in order', weights)
    assert weights['b50'] < weights['asis'], ('the slider does not dim the burst', weights)
    numbers['settings'] = weights
    rows.append(row(f'THE PLAYER\'S SETTINGS, the wide pale case one tick after the death, at 200 percent (enlarged: not the game\'s size). The burst\'s weight is the summed change of the three channels against the same still without the word, in whole pixels of full change. '
                    f'MEASURED: as it is {weights["asis"]:.0f}; flashing reduced {weights["reduced"]:.0f} (no added light, the flash\'s paint capped: game-plan/GAME-PLAN-settings.md l.36 "caps luminance pulses and drops bright strike flares"); '
                    f'flashing off {weights["foff"]:.0f} (no flash on the body, the splash at the feet alone, which is paint that only thins); effect brightness 50: {weights["b50"]:.0f} (every opacity times the slider, game-plan/BALANCE-weapons.md l.1209). Every still differs from the still as it is.', cells, gap=16, size=24))
    words = os.path.join(HERE, 'rot_burst_words.json')
    if os.path.exists(words):
        rows.append(row(json.load(open(words))['faults'], size=26))
    sheet = Image.new('RGB', (R.W, sum(r.height for r in rows) + R.PAD), R.BG)
    y = 0
    for r in rows:
        sheet.paste(r, (0, y))
        y += r.height
    names = write_sheet(sheet, os.path.join(HERE, 'proof'), 'Dusk Knight - The rot burst at a death as built inside the dying body picture on the palest and the darkest floor wide and upright phone beside FX5-6 100 and 200 percent')
    for n in names:
        print(n, os.path.getsize(os.path.join(HERE, 'proof', n)))
    print(json.dumps(numbers))


if __name__ == '__main__':
    main()
