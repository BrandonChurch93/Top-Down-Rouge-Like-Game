"""
THE GUARD'S SPARK ON A BIG FORM WITH THE CLEAN GLINT, BEFORE AND AFTER (the lead's rulings of Dec 5, 2026, 2:58 and
7:43 AM MT). Reads the dev page's stills of `still.mjs --slowed <ticks>` made on a pack that holds `fx-steel/glint`
(dev.ts, sparkHere, sparkAs): `spark-before`, the stand-in guarded hit as main shows it (no form word, no radius on
the item: glint and ring as on a regular); `spark-after`, as on a big body (the clean glint alone at his mid height
on the blow's side, PICKS B1 to B4); `spark-bare`, no spark. PROVED on the drawn stills, or the script stops: the
three unlike pixel for pixel. MEASURED: the middle of the spark's paint against his ground point and, after, against
the place wanted (steel.ts, sparkAt), in px; the box of the paint. One sheet into proof/ and
proof/glint-big-measured.json. Nothing is repainted.

    python3 assets-src/fx-steel/glint_proof.py --main <sha> wide:<dir> phoneUpright:<dir>
"""
import json, os, sys
import numpy as np
from PIL import Image, ImageDraw

HERE = os.path.dirname(os.path.abspath(__file__))
sys.path.insert(0, os.path.join(HERE, '..', 'fx-rings'))
from sheet_file import write_sheet
from big_forms_proof import ROOT, PAD, BG, INK, DIM, NAMES, LINE, Z, font, wrapped, word, box_of, crop


def main():
    args = [a for a in sys.argv[1:] if not a.startswith('--') and ':' in a]
    main_sha = sys.argv[sys.argv.index('--main') + 1] if '--main' in sys.argv else 'UNKNOWN'
    mid, side, up = (word('src/world/effects/steel.ts', n) for n in ('bigMid', 'bigSide', 'bigSideUp'))
    out = {'main': main_sha, 'words': {'bigMid': mid, 'bigSide': side, 'bigSideUp': up}, 'windows': {}}
    rows = []
    for arg in args:
        window, folder = arg.split(':')
        folder = os.path.join(ROOT, 'out', 'work', folder)
        facts = json.load(open(os.path.join(folder, f'slowed-{window}.json')))
        per = []
        for t in sorted({f['tick'] for f in facts}):
            fs = {f['what']: f for f in facts if f['tick'] == t}
            st = {k: np.asarray(Image.open(os.path.join(folder, fs[k]['file'])).convert('RGB')) for k in ('spark-bare', 'spark-before', 'spark-after')}
            assert (st['spark-before'] != st['spark-after']).any() and (st['spark-before'] != st['spark-bare']).any() and (st['spark-after'] != st['spark-bare']).any(), (window, t)
            b, k = fs['bare']['body'], fs['spark-bare']['knight']
            gx, gy, r = b['px'], b['py'], b['rPx']
            ux, uy = gx - k['px'], gy - k['py']
            n = float(np.hypot(ux, uy)) or 1.0
            ux, uy = ux / n, uy / n
            want = [gx - ux * r * side, gy - uy * r * side * up - r * mid]
            m = {'tick': t, 'card': b['card'], 'body': b['body'], 'groundPx': [gx, gy], 'radiusPx': r, 'agoTicks': fs['spark-before']['spark']['ago'], 'lifeTicks': fs['spark-before']['spark']['lifeTicks']}
            for name in ('before', 'after'):
                c, x0, y0, x1, y1 = box_of(st[f'spark-{name}'], st['spark-bare'])
                m[name] = {'changedPx': c, 'boxPx': [x1 - x0, y1 - y0], 'middleOverGroundPx': [round((x0 + x1) / 2 - gx, 1), round((y0 + y1) / 2 - gy, 1)]}
                if name == 'after':
                    m[name]['offWantedPx'] = round(float(np.hypot((x0 + x1) / 2 - want[0], (y0 + y1) / 2 - want[1])), 1)
            per.append(m)
            rows.append((window, m, st))
        out['windows'][window] = per
    os.makedirs(os.path.join(HERE, 'proof'), exist_ok=True)
    json.dump(out, open(os.path.join(HERE, 'proof', 'glint-big-measured.json'), 'w'), indent=1)

    f, small = font(20), font(14)
    cw, ch, zw, zh = 420, 340, 200, 170
    W = PAD + 2 * (cw + 8) + 2 * (zw * Z + 8) + PAD
    top, rowh = 132, zh * Z + 78
    sheet = Image.new('RGB', (W, top + len(rows) * rowh + 8), BG)
    d = ImageDraw.Draw(sheet)
    d.text((PAD, PAD), 'THE GUARD\'S SPARK ON A BIG FORM WITH THE CLEAN GLINT, BEFORE AND AFTER (ruled 2:58 and 7:43 AM MT).', font=f, fill=INK)
    wrapped(d, (PAD, PAD + 30), f'Main {main_sha}; seed 20261202; land 1, level 1: the Giant Boar Raider in a tell. ONE stand-in guarded hit handed to the scene by the dev page. BEFORE: the item without the body\'s form and radius (what this main\'s scene hands: glint and ring as on a regular, at his shins). AFTER: with them, as the scene of T47 stamps them: the CLEAN glint alone (the star of the regular\'s piece without its arcs and shards: a new cut of the kept take, no take), fading over the spark\'s whole life (B3), at his radius times {side} toward the blow (that step by {up} up and down the picture, B4) and times {mid} up. MEASURED on the drawn stills: before, after and the bare still unlike pixel for pixel; the middle of the paint against the place wanted. An orange spark or a white flash in BOTH stills of a row is the hit of the ride itself at that tick.', small, INK, W - 2 * PAD)
    d.text((PAD, top - 24), LINE, font=small, fill=DIM)
    ends = []
    for i, (window, m, st) in enumerate(rows):
        y0 = top + i * rowh
        gx, gy, r = m['groundPx'][0], m['groundPx'][1], m['radiusPx']
        x = PAD
        for name in ('before', 'after'):
            sheet.paste(crop(st[f'spark-{name}'], gx, gy - r * 0.6, cw, ch), (x, y0)); d.text((x + 4, y0 + ch + 2), f'{name.upper()}, 100 percent', font=small, fill=INK); x += cw + 8
        for name in ('before', 'after'):
            sheet.paste(crop(st[f'spark-{name}'], gx, gy - r * 0.6, zw, zh, Z), (x, y0)); d.text((x + 4, y0 + zh * Z + 2), f'{name.upper()}, 300 percent', font=small, fill=INK); x += zw * Z + 8
        b, a = m['before'], m['after']
        wrapped(d, (PAD, y0 + zh * Z + 22), f'{NAMES[window]}, tick {m["tick"]}, in a tell of {m["card"].split(",")[0]}; his radius {m["radiusPx"]} px; the spark {m["agoTicks"]} of its {m["lifeTicks"]} ticks old. MEASURED: BEFORE box {b["boxPx"][0]}x{b["boxPx"][1]} px, its middle {b["middleOverGroundPx"]} px from his ground point; AFTER box {a["boxPx"][0]}x{a["boxPx"][1]} px, its middle {a["middleOverGroundPx"]} px from his ground point, {a["offWantedPx"]} px off the place wanted (0 wanted).', small, INK, W - 2 * PAD)
        ends.append(y0 + rowh)
    names = write_sheet(sheet, os.path.join(HERE, 'proof'), f'Dusk Knight - the guards spark on a giant with the CLEAN glint BEFORE and AFTER at 100 and 300 percent, wide and upright phone - main {main_sha}', ends)
    print(json.dumps(out['windows']))
    print(names)


if __name__ == '__main__':
    main()
