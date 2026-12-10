"""
THE PENNANT'S CLOTH AS BUILT (the lead's ruling of Dec 6, 2026, 12:21 AM MT on the sheet of T51: "HALF, the cloth half
way from the plans bone-white to its gold ... the word named for what it does, the pulse as it is"): BEFORE beside BUILT.

It PROVES before it writes, on the DRAWN stills (nothing is read from the state they were laid into):
  - BEFORE and BUILT differ pixel for pixel, and so do BUILT at rest and BUILT in the pulse;
  - under BUILT every linked body wears a pennant;
  - the cloth's colour read back from the BUILT still stands within NEAR of the colour asked, which is summed here
    from the data's two colours (by name) and the share read out of the painter's own table (`clothGold`, status.ts);
  - BUILT against the sheet's cell HALF (the dev page's cure of that sheet): how many pixels differ and by how much
    at most in a channel (the sheet's HALF was mixed in two steps, the build in one: a rounding of one is the most);
  - in the pulse the cloth is paler than at rest (the pulse as it is).

BEFORE and the sheet's HALF are the stills of the sheet of T51 (out/work/cloth_<window>, made on b8aaa971, RECIPE.md);
BUILT, of this rev:
    node src/world/effects/dev/still.mjs --windows <window> --replay <the same ride> --banner <tick> --sets march:octagon:game:warm --shares 0.5 --at <x,y> --pennant --gamepennant --out out/work/clothbuilt_<window>
    python3 assets-src/fx-banner/cloth_built_proof.py --main <short sha of main> wide:17850 phoneUpright:7200
One PNG into proof/ and the numbers into proof/cloth-built-measured.json. Nothing is repainted.
"""
import json, os, re, sys
from collections import Counter
import numpy as np
from PIL import Image, ImageDraw
from cloth_proof import HERE, ROOT, NEAR, ZOOM, PAD, BG, INK, DIM, CW, CH, NAMES, LINE, font, setting, rgb, mix, toward_gold, measure, table_word

PULSE = 'gamepennant-frozen-pulse-s50'


def main():
    args = [a for a in sys.argv[1:] if not a.startswith('--') and ':' in a]
    main_sha = sys.argv[sys.argv.index('--main') + 1]
    faults = os.path.join(HERE, 'cloth_built_faults.txt')
    white, gold = rgb(setting('veteran_ring_light_rgb')), rgb(setting('elite_rim_gold_rgb'))
    share = eval(table_word('src/world/effects/status.ts', r'clothGold:\s*(\d+\s*/\s*\d+|[\d.]+)'))  # a plain fraction of the painter's own table
    # status.ts: Math.round a channel (a half goes up)
    asked = np.floor(white + (gold - white) * share + 0.5)
    out, rows = {'word': 'clothGold', 'share': share, 'asked': [int(c) for c in asked], 'boneWhite': [int(c) for c in white], 'gold': [int(c) for c in gold], 'main': main_sha, 'windows': {}}, []
    for arg in args:
        window, tick = arg.split(':')[0], int(arg.split(':')[1])
        was, now = os.path.join(ROOT, 'out', 'work', f'cloth_{window}'), os.path.join(ROOT, 'out', 'work', f'clothbuilt_{window}')
        pic = lambda folder, what: np.asarray(Image.open(os.path.join(folder, f'ban-{window}-t{tick}-{what}.png')).convert('RGB'))
        facts = [f for f in json.load(open(os.path.join(now, f'ban-{window}.json'))) if f['file'].endswith('gamepennant-rest.png')][0]
        over = facts['over']
        bare = pic(now, 'bare')
        # the same tick with no stand-in, then and now: equal but where a Rally of the ride itself stands at this tick (its own pennants are the game's, so they moved with the build)
        own = int((bare != pic(was, 'bare')).any(axis=2).sum())
        before, half, built, pulse = pic(was, 'gamepennant-rest'), pic(was, 'pennantcure-half'), pic(now, 'gamepennant-rest'), pic(now, PULSE)
        n_before = int((before != built).any(axis=2).sum())
        assert n_before > 0, (window, 'BEFORE and BUILT are equal pixel for pixel')
        n_pulse = int((built != pulse).any(axis=2).sum())
        assert n_pulse > 0, (window, 'BUILT at rest and BUILT in the pulse are equal pixel for pixel')
        gb, g = measure(before, bare, over), measure(built, bare, over)
        # the cloth in the pulse: the commonest colour, in the pulse's still, of the pixels that are cloth in the same still with no pulse and are another colour in it
        # (the lozenges over it are other pixels; the cloth is longer in the pulse and covers the cloth at rest)
        still = pic(now, 'gamepennant-frozen')
        at_rest = (still == np.array(measure(still, pic(now, 'gamepennant-frozen-bare'), over)['cloth'])).all(axis=2)
        lit = at_rest & (pulse != still).any(axis=2)
        assert lit.sum() > 0, (window, 'no cloth changes its colour in the pulse')
        gp = {'cloth': [int(c) for c in Counter(map(tuple, pulse[lit].tolist())).most_common(1)[0][0]], 'clothPxAtRest': int(at_rest.sum()), 'ofThemLitInThePulse': int(lit.sum())}
        assert g['worn'] == len(over), (window, 'a linked body wears no pennant', g['worn'], len(over))
        off = float(np.linalg.norm(np.array(g['cloth'], dtype=float) - asked))
        assert off <= NEAR, (window, 'the cloth read back is not the colour asked', g['cloth'], asked.tolist(), off)
        d_half = np.abs(built.astype(int) - half.astype(int))
        light = lambda c: sum(c) / 3
        assert light(gp['cloth']) > light(g['cloth']), (window, 'the cloth in the pulse is not paler than at rest', gp['cloth'], g['cloth'])
        assert light(g['cloth']) < light(gb['cloth']), (window, 'the built cloth is not deeper than the cloth before', g['cloth'], gb['cloth'])
        m = {'tick': tick, 'pxPerL': facts['pxPerL'], 'bodies': len(over), 'replay': facts.get('replay'),
             'pixelsDifferingWithNoStandInThenAndNow': own, 'pixelsDifferingBeforeAndBuilt': n_before, 'pixelsDifferingRestAndPulse': n_pulse,
             'before': {'cloth': gb['cloth'], 'towardGold': round(toward_gold(white, gold, np.array(gb['cloth'], dtype=float)), 3)},
             'built': {**g, 'readBackOff': round(off, 2), 'towardGold': round(toward_gold(white, gold, np.array(g['cloth'], dtype=float)), 3)},
             'pulse': {**gp, 'share': 0.5},
             'againstTheSheetsHalf': {'pixelsDiffering': int(d_half.any(axis=2).sum()), 'mostInAChannel': int(d_half.max())}}
        out['windows'][window] = m
        rows.append((window, m, [('BEFORE (b8aaa971): 14 percent of the way', before, gb['cloth']), ('BUILT: half way, at rest', built, g['cloth']), ('BUILT: the pulse half gone (three bodies frozen by the page)', pulse, gp['cloth'])]))
        print(window, json.dumps(m))
    f, small, bold = font(20, True), font(15), font(15, True)
    cellW, cellH = CW * ZOOM, CH * ZOOM + 8 + 96
    W = PAD + 3 * (cellW + PAD)

    def wrap(d, text, fnt, width):
        lines, cur = [], ''
        for word in text.split(' '):
            t = (cur + ' ' + word).strip()
            if d.textlength(t, font=fnt) <= width:
                cur = t
            else:
                lines.append(cur)
                cur = word
        return lines + [cur]

    probe = ImageDraw.Draw(Image.new('RGB', (8, 8)))
    fault_lines = [l.rstrip('\n') for l in open(faults)] if os.path.exists(faults) else ['DRAFT, NOT TO BE MAILED: the faults are written after the look.']
    head = [
        f'BUILT by the lead\'s ruling of Dec 6, 2026, 12:21 AM MT on the sheet of T51 (its cell HALF): the cloth is the plan\'s bone-white {tuple(out["boneWhite"])} this far toward its gold {tuple(out["gold"])}: `clothGold` = {share:g} (status.ts), {tuple(out["asked"])}. The word is named for what it does (it was `clothPale`); the staff, the graphite round the cloth and the pulse are as they were.',
        f'Stills of the dev page, seed 20261202, a stored ride, main {main_sha} merged: the game\'s own pennant painter over the bodies the Rally would link at this tick. Each cell at 200 percent, nearest pixel. BEFORE is the still of T51\'s sheet (the game then).',
        'MEASURED on the drawn stills by this script before it wrote (a figure of my own script, held by no test; the colour itself is held by tests/world/effects/pennant.test.ts): the numbers under each row.',
        LINE,
    ]
    head_lines = [l for h in head for l in wrap(probe, h, small, W - 2 * PAD)]
    foot_lines = [l for h in fault_lines for l in wrap(probe, h, small, W - 2 * PAD)]
    top = PAD + 34 + len(head_lines) * 20 + 14
    H = top + len(rows) * (30 + cellH + 50 + PAD) + 34 + len(foot_lines) * 20 + PAD
    sheet = Image.new('RGB', (W, H), BG)
    d = ImageDraw.Draw(sheet)
    d.text((PAD, PAD), 'THE RALLY\'S PENNANT: ITS CLOTH HALF WAY FROM BONE-WHITE TO GOLD, BEFORE AND BUILT', font=f, fill=INK)
    y = PAD + 34
    for l in head_lines:
        d.text((PAD, y), l, font=small, fill=DIM)
        y += 20
    y = top
    for window, m, cells in rows:
        d.text((PAD, y), f'{NAMES.get(window, window)}, tick {m["tick"]}, {m["pxPerL"]:.1f} px a L, {m["bodies"]} linked bodies', font=bold, fill=INK)
        y += 30
        b = m['built']['box']
        cx, cy = (b[0] + b[2]) // 2, (b[1] + b[3]) // 2 + 14
        hh, ww = cells[0][1].shape[:2]
        x0, y0 = max(0, min(ww - CW, cx - CW // 2)), max(0, min(hh - CH, cy - CH // 2))
        for i, (label, arr, cloth) in enumerate(cells):
            x = PAD + i * (cellW + PAD)
            sheet.paste(Image.fromarray(arr[y0:y0 + CH, x0:x0 + CW]).resize((CW * ZOOM, CH * ZOOM), Image.NEAREST), (x, y))
            ty = y + CH * ZOOM + 8
            d.text((x, ty), label, font=bold, fill=INK)
            d.rectangle([x, ty + 26, x + 40, ty + 54], fill=tuple(cloth))
            said = f'cloth read back {tuple(cloth)}'
            if i == 1:
                said += f'; asked {tuple(out["asked"])}, off {m["built"]["readBackOff"]:.1f} (0 wanted); {m["built"]["worn"]} of {m["bodies"]} wear one'
            for k, part in enumerate(wrap(d, said, small, cellW - 52)):
                d.text((x + 50, ty + 26 + k * 20), part, font=small, fill=INK)
        y += cellH
        a = m['againstTheSheetsHalf']
        line = (f'MEASURED: BEFORE and BUILT differ in {m["pixelsDifferingBeforeAndBuilt"]:,} px; rest and pulse in {m["pixelsDifferingRestAndPulse"]:,} px. The cloth stands {m["before"]["towardGold"] * 100:.0f} percent of the way before, {m["built"]["towardGold"] * 100:.0f} built. '
                f'BUILT against the sheet\'s cell HALF: {a["pixelsDiffering"]:,} px differ, by {a["mostInAChannel"]} of 255 at most in a channel (the sheet mixed in two steps, the build in one). The same tick with no stand-in, then and now: {m["pixelsDifferingWithNoStandInThenAndNow"]:,} px differ (0: no Rally of the ride stands here; more: the ride\'s own pennants, the game\'s, moved with the build).')
        for k, part in enumerate(wrap(d, line, small, W - 2 * PAD)):
            d.text((PAD, y + k * 20), part, font=small, fill=INK)
        y += 50 + PAD
    d.text((PAD, y), 'MY OWN LIST OF FAULTS (by the kinds of kit/FAULTS.md; no picture gets a number)', font=bold, fill=INK)
    y += 30
    for l in foot_lines:
        d.text((PAD, y), l, font=small, fill=INK)
        y += 20
    dest = sys.argv[sys.argv.index('--out') + 1] if '--out' in sys.argv else os.path.join(HERE, 'proof')
    os.makedirs(dest, exist_ok=True)
    path = os.path.join(dest, f'Dusk Knight - Pennant cloth half way to gold before and built - {len(rows)} windows - main {main_sha} - {sheet.width}x{sheet.height}.png')
    sheet.save(path, optimize=True)
    size = os.path.getsize(path)
    assert size < 3_000_000, size
    json.dump(out, open(os.path.join(dest, 'cloth-built-measured.json'), 'w'), indent=1)
    print(path, size)


if __name__ == '__main__':
    main()
