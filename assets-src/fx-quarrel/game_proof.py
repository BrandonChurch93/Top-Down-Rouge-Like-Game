"""THE ARROWED SHOT IN THE GAME, BEFORE AND AFTER (the lead, 6:15 AM MT Dec 5: "RULED: YES, build arrowed").

Reads the dev page's stills `--quarrel floor:<tick>` of two trees: BEFORE (this build without the one line of
installEffects that names the shot: no painter stands for kind `shot`, the scene's own stand-in is what a player sees)
and AFTER (this build). In both the flights are laid as the RULES' hazards and drawn by the GAME through the scene's
own item (`shots: 'game'`): nothing of the dev page paints them. The script PROVES, on the drawn stills:
  - before and after differ pixel for pixel, and neither equals the bare still;
  - the bare stills of the two trees are equal pixel for pixel (nothing else moved);
  - after equals, pixel for pixel, the dev sheet's `arrowed` look that was ruled on (0 px unlike wanted);
  - THE FIT of every flight, before and after: the farthest pixel of the collision disk from a drawn pixel of the shot.
PNG into proof/, numbers into proof/quarrel-game-measured.json. Nothing is repainted.
"""
import json, os, sys
import numpy as np
from PIL import Image, ImageDraw

HERE = os.path.dirname(os.path.abspath(__file__))
sys.path.insert(0, HERE)
import sheet_proof as sp
import arrowed_proof as ap

BOX = {'wide': (240, 80, 880, 470), 'phoneUpright': (130, 150, 770, 540)}
Z, CW, CH = 3, 140, 120


def main():
    opt = lambda k, d=None: sys.argv[sys.argv.index(k) + 1] if k in sys.argv else d
    main_sha, bodies_sha = opt('--main', 'UNKNOWN'), opt('--bodies', 'UNKNOWN')
    srgb = ap.shadow_rgb()
    out, rows = {'main': main_sha, 'bodies': bodies_sha, 'windows': {}}, []
    for window in BOX:
        got = {}
        for tag in ('g0', 'g1'):
            folder = os.path.join(sp.ROOT, 'out', 'work', f'{tag}_{window}')
            facts = json.load(open(os.path.join(folder, f'quarrel-{window}.json')))
            got[tag] = {w: sp.load(folder, facts, w) for w in ('bare', 'flights', 'game')}
        b0, b1 = got['g0']['bare'][1], got['g1']['bare'][1]
        before, after, sheet = got['g0']['game'][1], got['g1']['game'][1], got['g1']['flights'][1]
        fgame = got['g1']['game'][0]
        assert fgame['opts']['shots'] == 'game' and got['g0']['game'][0]['opts']['shots'] == 'game'
        assert len(fgame['seen']['shots']) == 0, 'the dev page painted a shot in the game still'
        unlike = lambda a, b: int((a != b).any(axis=2).sum())
        assert unlike(b0, b1) == 0, (window, 'the bare stills of the two trees differ')
        assert unlike(before, after) > 0 and unlike(before, b0) > 0 and unlike(after, b1) > 0, (window, 'stills equal')
        shots = got['g1']['flights'][0]['seen']['shots']
        px = fgame['pxPerL']
        m = {'pxPerL': px, 'tick': fgame['tick'], 'fitWantedPx': round(sp.setting('shot_fit_tolerance_L') * px, 2), 'flights': len(shots),
             'beforeUnlikeAfterPx': unlike(before, after), 'afterUnlikeTheRuledSheetPx': unlike(after, sheet),
             'beforeUnlikeBarePx': unlike(before, b0), 'afterUnlikeBarePx': unlike(after, b1), 'bareUnlikeBarePx': unlike(b0, b1)}
        for name, still, bare in (('before', before, b0), ('after', after, b1)):
            per = ap.flights_of(still, bare, shots, px, srgb)
            fits = [p['fitFarthestPx'] for p in per if p['fitFarthestPx'] is not None]
            # where no paint stands at the lifted disk (the scene's stand-in lies on the GROUND point) no fit is measured: None, said on the sheet
            m[name] = {'measured': len(per), 'fitFarthestPx': max(fits) if fits else None, 'fitPasses': bool(fits and max(fits) <= sp.setting('shot_fit_tolerance_L') * px),
                       'missilePx': sorted(p['missilePx'] for p in per), 'worstP10Lines': min(p['p10Lines'] for p in per) if per else None}
            # the paint about each flight's GROUND point: its box's middle against that point, and its box, in px (read of the still alone)
            off, size = [], []
            for s in shots:
                gx, gy = s['groundPx']; r = int(np.ceil(s['r'] * px * 2.5))
                x0, y0 = max(0, int(gx) - r), max(0, int(gy) - r)
                own = sp.diff(still[y0:int(gy) + r, x0:int(gx) + r], bare[y0:int(gy) + r, x0:int(gx) + r])
                if own.any():
                    ys, xs = np.nonzero(own)
                    off.append(round(float(np.hypot((xs.min() + xs.max() + 1) / 2 + x0 - gx, (ys.min() + ys.max() + 1) / 2 + y0 - gy)), 2)); size.append([int(xs.max() - xs.min() + 1), int(ys.max() - ys.min() + 1)])
            m[name]['paintAtTheGroundPoint'] = {'flights': len(off), 'boxMiddleOffPx': [min(off), max(off)] if off else None, 'boxPx': [min(size), max(size)] if size else None, 'diskPx': round(2 * shots[0]['r'] * px, 2)}
        out['windows'][window] = m
        rows.append((window, m, before, after, shots))
    json.dump(out, open(os.path.join(HERE, 'proof', 'quarrel-game-measured.json'), 'w'), indent=1)

    f, small = sp.font(20), sp.font(14)
    bw, bh = 640, 390
    W = sp.PAD + 2 * (bw + 8) + 4 * (CW * Z + 8) + sp.PAD
    top, rowh = 150, bh + 96
    sheet = Image.new('RGB', (W, top + len(rows) * rowh + 8), sp.BG)
    d = ImageDraw.Draw(sheet)
    d.text((sp.PAD, sp.PAD), 'O1398, THE ARROWED SHOT IN THE GAME: BEFORE (no painter for an enemy\'s shot: the scene\'s stand-in) and AFTER (this build). Drawn by the game through the scene\'s own item; no take.', font=f, fill=sp.INK)
    y = sp.wrapped(d, (sp.PAD, sp.PAD + 30), f'Main {main_sha}; bodies {bodies_sha}; seed 20261202; land 1\'s floor. Each row: before and after at 100 percent, then two flights (along the row; down the picture) before and after at 300 percent. The flights are stand-in hazards of the rules laid on the dev page and READ BACK FROM THE DRAWN STILLS. MEASURED by the script: before and after are unlike pixel for pixel; the bare stills of the two trees are equal; AFTER equals the ruled sheet\'s arrowed look pixel for pixel (0 px unlike wanted); the fit is the farthest pixel of the collision disk from a drawn pixel of the shot.', small, sp.INK, W - 2 * sp.PAD, 18)
    d.text((sp.PAD, top - 24), sp.LINE, font=small, fill=sp.DIM)
    for i, (window, m, before, after, shots) in enumerate(rows):
        y0 = top + i * rowh
        x = sp.PAD
        for name, still in (('BEFORE', before), ('AFTER', after)):
            sheet.paste(Image.fromarray(still).crop(BOX[window]), (x, y0)); d.text((x + 6, y0 + bh + 4), f'{sp.NAMES[window]}: {name}, 100 percent', font=small, fill=sp.INK); x += bw + 8
        ways = [next(s for s in shots if abs(s['way']) < 0.01), next(s for s in shots if abs(s['way'] - np.pi / 2) < 0.01)]
        for s, word in zip(ways, ('along the row', 'down the picture')):
            cx, cy = (s['drawnPx'][0] + s['groundPx'][0]) / 2, (s['drawnPx'][1] + s['groundPx'][1]) / 2
            box = (int(cx - CW / 2), int(cy - CH / 2), int(cx - CW / 2) + CW, int(cy - CH / 2) + CH)
            for name, still in (('before', before), ('after', after)):
                sheet.paste(Image.fromarray(still).crop(box).resize((CW * Z, CH * Z), Image.NEAREST), (x, y0)); d.text((x + 6, y0 + CH * Z + 4), f'{name}, {word}, 300 percent', font=small, fill=sp.INK); x += CW * Z + 8
        b, a = m['before'], m['after']
        g = b['paintAtTheGroundPoint']
        bf = f'{b["fitFarthestPx"]} px' if b['fitFarthestPx'] is not None else f'NO PAINT THERE (the stand-in lies on the ground point: its box {g["boxPx"][1][0]}x{g["boxPx"][1][1]} px at most for a disk of {g["diskPx"]} px, its middle {g["boxMiddleOffPx"][1]} px off that point at most)'
        sp.wrapped(d, (sp.PAD, y0 + bh + 26), f'MEASURED, {m["flights"]} flights at {m["pxPerL"]:.2f} px a length: before unlike after {m["beforeUnlikeAfterPx"]} px; after unlike the ruled sheet {m["afterUnlikeTheRuledSheetPx"]} px (0 wanted); bare unlike bare {m["bareUnlikeBarePx"]} px. FIT at the height the plan flies a shot at (allowed {m["fitWantedPx"]} px): before {bf}, after {a["fitFarthestPx"]} px ({"passes" if a["fitPasses"] else "FAILS"}). The shot\'s gauge, worst flight, after: {a["worstP10Lines"]}:1 (3:1 wanted).', small, sp.INK, 2 * bw, 18)
    path = os.path.join(HERE, 'proof', f'Dusk Knight - O1398 the arrowed shot IN THE GAME before and after, land 1 floor, wide and upright phone at 100 and 300 percent - main {main_sha} - {sheet.width}x{sheet.height}.png')
    sheet.save(path, optimize=True)
    print(json.dumps(out['windows']))
    print(path, os.path.getsize(path))


if __name__ == '__main__':
    main()
