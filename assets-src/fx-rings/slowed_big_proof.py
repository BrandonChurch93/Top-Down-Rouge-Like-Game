"""
O1445 BUILT: the slowed mark on a big form, BEFORE and AFTER (the lead's ruling of Dec 5, 2026, 7:43 AM MT).

Reads the dev page's stills of `still.mjs --slowed <ticks>` (dev.ts, slowHere): `built`, the game's own painter
untouched on the scene's own status item (AFTER); `was`, the same painter told the body is a regular, which is the
build before the ruling (BEFORE); `heelslit`, the look of the sheet the ruling was given on; `bare`, no mark.
PROVED on the drawn stills, or the script stops: before unlike after, each unlike the bare still, AFTER equal to
the ruled look pixel for pixel; MEASURED: the box of the pixels the mark changed against the rim wanted (the body's
radius times `line`, times `heels` after), its middle against his ground point, and whether the rim lies inside his
own circle. One sheet into proof/ (sheet_file.py) and proof/slowed-big-measured.json. Nothing is repainted.

    python3 assets-src/fx-rings/slowed_big_proof.py --main <sha> wide:<dir> phoneUpright:<dir>
"""
import json, os, sys
import numpy as np
from PIL import Image, ImageDraw

HERE = os.path.dirname(os.path.abspath(__file__))
sys.path.insert(0, HERE)
from sheet_file import write_sheet
from big_forms_proof import ROOT, PAD, BG, INK, DIM, NAMES, LINE, Z, font, wrapped, word, box_of, crop


def main():
    args = [a for a in sys.argv[1:] if not a.startswith('--') and ':' in a]
    main_sha = sys.argv[sys.argv.index('--main') + 1] if '--main' in sys.argv else 'UNKNOWN'
    line, heels = word('src/world/effects/status.ts', 'line'), word('src/world/effects/status.ts', 'heels')
    out = {'main': main_sha, 'words': {'line': line, 'heels': heels}, 'windows': {}}
    rows = []
    for arg in args:
        window, folder = arg.split(':')
        folder = os.path.join(ROOT, 'out', 'work', folder)
        facts = json.load(open(os.path.join(folder, f'slowed-{window}.json')))
        per = []
        for t in sorted({f['tick'] for f in facts}):
            fs = {f['what']: f for f in facts if f['tick'] == t}
            st = {k: np.asarray(Image.open(os.path.join(folder, fs[k]['file'])).convert('RGB')) for k in ('bare', 'built', 'was', 'heelslit')}
            b = fs['bare']['body']
            gx, gy, r = b['px'], b['py'], b['rPx']
            assert (st['built'] != st['was']).any(), (window, t, 'before equals after')
            assert (st['built'] != st['bare']).any() and (st['was'] != st['bare']).any(), (window, t, 'a mark equals the bare still')
            ruled = int((st['built'] != st['heelslit']).any(axis=2).sum())
            assert ruled == 0, (window, t, 'after is not the ruled look', ruled)
            m = {'tick': t, 'state': b['state'] or 'move', 'card': b['card'], 'body': b['body'], 'form': b['form'], 'groundPx': [gx, gy], 'radiusPx': r,
                 'beforeUnlikeAfterPx': int((st['built'] != st['was']).any(axis=2).sum()), 'afterUnlikeRuledLookPx': ruled}
            for name, key, k in (('before', 'was', 1), ('after', 'built', heels)):
                n, x0, y0, x1, y1 = box_of(st[key], st['bare'])
                want = 2 * r * line * k
                m[name] = {'changedPx': n, 'boxPx': [x1 - x0, y1 - y0], 'rimWantedPx': round(want, 1), 'middleOffGroundPx': [round((x0 + x1) / 2 - gx, 1), round((y0 + y1) / 2 - gy, 1)],
                           'boxOverHisCircle': round((x1 - x0) / (2 * r), 3)}
            assert m['after']['boxOverHisCircle'] < 1 < m['before']['boxOverHisCircle'], (window, t, m)
            per.append(m)
            rows.append((window, m, st))
        out['windows'][window] = per
    json.dump(out, open(os.path.join(HERE, 'proof', 'slowed-big-measured.json'), 'w'), indent=1)

    f, small = font(20), font(14)
    cw, ch, zw, zh = 420, 320, 200, 150
    W = PAD + 2 * (cw + 8) + 2 * (zw * Z + 8) + PAD
    top, rowh = 132, zh * Z + 78
    sheet = Image.new('RGB', (W, top + len(rows) * rowh + 8), BG)
    d = ImageDraw.Draw(sheet)
    d.text((PAD, PAD), 'O1445 BUILT: THE SLOWED MARK ON A BIG FORM, BEFORE AND AFTER (ruled 7:43 AM MT: the ring with its light at his heels).', font=f, fill=INK)
    wrapped(d, (PAD, PAD + 30), f'Main {main_sha}; seed 20261202; land 1, level 1: the Giant Boar Raider, shown slowed in a COPY of the state by the dev page (one stack of Chill). AFTER: the game\'s own painter untouched on the scene\'s own status item, which says no form word today: the painter knows him by his radius of the data. BEFORE: the same painter told he is a regular, which is the build before the ruling. Regular foes are as built. MEASURED on the drawn stills by the script: before unlike after and each unlike the bare still; AFTER equal to the look of the sheet the ruling was given on, pixel for pixel; the box of the changed pixels against the rim wanted ({heels} of the built size); its middle against his ground point. FAULT, mine: the ring is drawn OVER his boots (the status item is listed after its body).', small, INK, W - 2 * PAD)
    d.text((PAD, top - 24), LINE, font=small, fill=DIM)
    ends = []
    for i, (window, m, st) in enumerate(rows):
        y0 = top + i * rowh
        gx, gy, r = m['groundPx'][0], m['groundPx'][1], m['radiusPx']
        x = PAD
        for name, key in (('BEFORE', 'was'), ('AFTER', 'built')):
            sheet.paste(crop(st[key], gx, gy - r * 0.5, cw, ch), (x, y0)); d.text((x + 4, y0 + ch + 2), f'{name}, 100 percent', font=small, fill=INK); x += cw + 8
        for name, key in (('BEFORE', 'was'), ('AFTER', 'built')):
            sheet.paste(crop(st[key], gx, gy - r * 0.3, zw, zh, Z), (x, y0)); d.text((x + 4, y0 + zh * Z + 2), f'{name}, 300 percent', font=small, fill=INK); x += zw * Z + 8
        state = 'AT REST (walking)' if m['state'] == 'move' else 'IN A TELL of ' + m['card'].split(',')[0]
        b, a = m['before'], m['after']
        wrapped(d, (PAD, y0 + zh * Z + 22), f'{NAMES[window]}, tick {m["tick"]}, {state}; his radius {m["radiusPx"]} px. MEASURED: before unlike after in {m["beforeUnlikeAfterPx"]} px; AFTER unlike the ruled look in {m["afterUnlikeRuledLookPx"]} px (0 wanted); BEFORE box {b["boxPx"][0]}x{b["boxPx"][1]} px for a rim of {b["rimWantedPx"]} px ({b["boxOverHisCircle"]} of his circle); AFTER box {a["boxPx"][0]}x{a["boxPx"][1]} px for a rim of {a["rimWantedPx"]} px ({a["boxOverHisCircle"]} of his circle), its middle {a["middleOffGroundPx"]} px off his ground point (0 wanted).', small, INK, W - 2 * PAD)
        ends.append(y0 + rowh)
    names = write_sheet(sheet, os.path.join(HERE, 'proof'), f'Dusk Knight - O1445 BUILT the slowed mark on a giant BEFORE and AFTER, at rest and in a tell, wide and upright phone at 100 and 300 percent - main {main_sha}', ends)
    print(json.dumps(out['windows']))
    print(names)


if __name__ == '__main__':
    main()
