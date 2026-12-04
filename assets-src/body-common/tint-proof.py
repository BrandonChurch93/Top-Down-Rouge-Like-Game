#!/usr/bin/env python3
"""A hit under the player's Flashing on, reduced and off, side by side on a giant and on a small body at 400
percent of the wide window: one sheet, and the measure of how much the reduced tint darkens each (the lead's
mail of Dec 4, 2026, 5:16 AM MT, 4).

  node src/world/bodies/dev/tint-still.mjs --seed <seed>
      each body alone on flat ground through its own painter, three moments a strip (TINT.json)
  python3 assets-src/body-common/tint-proof.py [<folder of TINT.json>]
      measures the strips, proves the three moments differ, writes the sheet and tint-measures.json into proof/

THE MEASURE, on the strips at 100 percent. The figure is every pixel of the moment under `off` that parts from
the flat ground by more than FAINT of 255; its box is the figure's bounding box. For each of `on` and `reduced`
against `off`: the mean of every channel over the box, over the figure alone, and over the pixels the two
moments differ in ("touched"). A mean over a box is thinned by the ground inside it: the share of the box the
figure fills is said beside it. The script STOPS when two of the three moments are one picture.

No number of the game is typed here: the tint's colour and strength are read by name from src/data/settings.json
(plan.ts, reducedHitTint: `edge_dark_rgb` at `contact_shadow_alpha_pct`), its time from the still's own facts.
"""
import hashlib, json, os, sys
import numpy as np
from PIL import Image

HERE = os.path.dirname(os.path.abspath(__file__))
ROOT = os.path.abspath(os.path.join(HERE, '..', '..'))
sys.path.insert(0, HERE)
import differ  # noqa: E402
import sheet as S  # noqa: E402

PROOF = os.path.join(HERE, 'proof')
FAINT = 2    # of 255: a pixel that parts from the ground by more than this is the figure's
PAD = 14     # px between the rows of the sheet
BIG = 4      # the enlargement shown (the lead's 400 percent)
NAMES = {'giant': 'Giant Boar Raider', 'small': 'Boar Raider'}


def main(folder):
    facts = json.load(open(os.path.join(folder, 'TINT.json')))
    data = json.load(open(os.path.join(ROOT, 'src', 'data', 'settings.json')))
    words = facts['words']
    measures, rows = {}, []
    for body, name in NAMES.items():
        of = {s['zoom']: s for s in facts['stills'] if s['body'] == body}
        if sorted(of) != [1, BIG]:
            sys.exit(f'STOPPED: TINT.json holds the strips of {body} at {sorted(of)}, wanted 1 and {BIG}')
        strips = {z: Image.open(os.path.join(ROOT, s['file'])).convert('RGB') for z, s in of.items()}
        for z, im in strips.items():   # the three moments of each strip are three pictures
            cs = differ.cells(im, len(words))
            for i in range(len(words)):
                for j in range(i + 1, len(words)):
                    differ.must_differ(cs[i], cs[j], f'{name} at {z}00 percent: Flashing {words[i]} and {words[j]}')
        s = of[1]
        cell = {w: np.asarray(c).astype(np.float64) for w, c in zip(words, differ.cells(strips[1], len(words)))}
        ground = np.array([(s['ground'] >> 16) & 255, (s['ground'] >> 8) & 255, s['ground'] & 255], dtype=np.float64)
        fig = np.abs(cell['off'] - ground).max(axis=2) > FAINT
        ys, xs = np.where(fig)
        box = (slice(ys.min(), ys.max() + 1), slice(xs.min(), xs.max() + 1))
        m = {'pxPerL': s['pxPerL'], 'figurePx': int(fig.sum()), 'boxPx': int(fig[box].size), 'figureWidePx': int(xs.max() - xs.min() + 1), 'figureHighPx': int(ys.max() - ys.min() + 1)}
        for w in ('on', 'reduced'):
            d = cell[w] - cell['off']
            touched = np.abs(d).max(axis=2) > 0
            if not touched.any():
                sys.exit(f'STOPPED, no sheet written: {name}: Flashing {w} touches no pixel')
            m[w] = {'box': float(d[box].mean()), 'figure': float(d[fig].mean()), 'touched': float(d[touched].mean()), 'touchedPx': int(touched.sum()),
                    'seenPx': int((np.abs(d).max(axis=2) > differ.SEEN).sum()), 'most': float(np.abs(d).max())}
        measures[body] = m
        r = m['reduced']
        print(f"MEASURED {name} ({s['pxPerL']:.2f} px a L, figure {m['figureWidePx']}x{m['figureHighPx']} px, {m['figurePx']} px of paint in a box of {m['boxPx']}, {100 * m['figurePx'] / m['boxPx']:.0f} percent): "
              f"under REDUCED darker than off by {-r['box']:.2f} of 255 in the box's mean, {-r['figure']:.2f} over the figure alone, {-r['touched']:.2f} over the {r['touchedPx']} px it touches ({r['seenPx']} of them by more than {differ.SEEN}; the most {r['most']:.0f}); "
              f"under ON brighter than off by {m['on']['box']:.2f} in the box's mean, {m['on']['figure']:.2f} over the figure alone")
        rows.append(strips[BIG])
    out = Image.new('RGB', (max(r.width for r in rows) + 2 * PAD, sum(r.height for r in rows) + PAD * (len(rows) + 1)), (0, 0, 0))
    y = PAD
    for r in rows:
        out.paste(r, (PAD, y))
        y += r.height + PAD
    first = facts['stills'][0]
    g, sm = measures['giant'], measures['small']
    tint = f"{data['edge_dark_rgb']['value']} at {data['contact_shadow_alpha_pct']['value']} percent"
    title = f"A hit under Flashing on, reduced and off: the {NAMES['giant']} and the {NAMES['small']}, each alone at {BIG}00 percent of the wide window"
    legend = [
        f"ROWS, top to bottom: {NAMES['giant']} (the first key of its flinch, the flash's flag set); {NAMES['small']} (the hit's first tick). Both at the wide window's {first['pxPerL']:.2f} px a L, zoom {S.number(first['cameraZoom'])}, enlarged to {BIG}00 percent, nearest pixel.",
        "COLUMNS, left to right, in each row: Flashing ON (the white shape); Flashing REDUCED (the dark tint in its place); Flashing OFF (nothing laid: the body as it stands).",
        f"BUILT: every figure, by the game's own painters of this tree (the giant's by the giants' dev page, the small body's by the bodies' dev page), each body alone on the pages' flat ground. "
        f"The reduced tint is the body's own white shape laid over it in {tint} (src/world/bodies/plan.ts, reducedHitTint: a PICK; the plan gives the tint its time and the words `a gentle 0.05 s opacity tint with no bright pulse`, game-plan/GAME-PLAN-settings.md l.97, and no colour or strength).",
        f"MEASURED on the same strips at 100 percent before this sheet was written, of 255, mean of the three channels. {NAMES['giant']}: reduced is darker than off by {-g['reduced']['figure']:.1f} over the figure alone "
        f"({-g['reduced']['touched']:.1f} over the {g['reduced']['touchedPx']} px the tint touches) and by {-g['reduced']['box']:.1f} in the mean of the figure's box, of which the figure fills {100 * g['figurePx'] / g['boxPx']:.0f} percent; on is brighter than off by {g['on']['figure']:.1f} over the figure. "
        f"{NAMES['small']}: reduced darker by {-sm['reduced']['figure']:.1f} over the figure ({-sm['reduced']['touched']:.1f} over the {sm['reduced']['touchedPx']} px touched), {-sm['reduced']['box']:.1f} in the box's mean (the figure fills {100 * sm['figurePx'] / sm['boxPx']:.0f} percent); on brighter by {sm['on']['figure']:.1f}. "
        f"In each row the three moments are three pictures (body-common/differ.py).",
    ]
    done = S.legend(out, title, legend)
    os.makedirs(PROOF, exist_ok=True)
    for old in os.listdir(PROOF):
        if old.startswith('Dusk Knight - Hit under Flashing on, reduced and off'):
            os.remove(os.path.join(PROOF, old))
    path = os.path.join(PROOF, f"Dusk Knight - Hit under Flashing on, reduced and off, Giant Boar Raider and Boar Raider at {BIG}00 percent of the wide window - {done.width}x{done.height}.jpg")
    S.write(done, path, fine=True)
    json.dump({'tree': S.tree(), 'seed': facts['seed'], 'window': facts['window'], 'words': words, 'faintOf255': FAINT, 'tint': {'rgb': data['edge_dark_rgb']['value'], 'alphaPct': data['contact_shadow_alpha_pct']['value']},
               'bodies': measures, 'stills': [{k: s[k] for k in ('file', 'body', 'part', 'zoom', 'width', 'height', 'pxPerL', 'cameraZoom', 'moments', 'sha256')} for s in facts['stills']]},
              open(os.path.join(PROOF, 'tint-measures.json'), 'w'), indent=1)
    print(f'{os.path.basename(path)}  {os.path.getsize(path)} bytes  sha256 {hashlib.sha256(open(path, "rb").read()).hexdigest()}')


if __name__ == '__main__':
    main(sys.argv[1] if len(sys.argv) > 1 else os.path.join(ROOT, 'out', 'work', 'bodies'))
