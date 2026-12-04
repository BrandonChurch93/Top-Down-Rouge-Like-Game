#!/usr/bin/env python3
"""Makes the proof pictures of the Boar Raider in the level (proof/), from the stills and strips that
src/world/bodies/dev/still.mjs wrote under out/work/bodies/ and the two approved pictures.

Run: node src/world/bodies/dev/still.mjs --seed <seed> --at <second> --clip 5
     python3 assets-src/body-la1-boar-raider/level-proof.py <approved EN1 sheet> <approved FX7-1>

  a sheet a window (JPEG, quality 92): the still, FX7-1 beside it at the still's own height (under it at the
     still's own width where the window stands upright), and EN1 scaled so that EN1-1 is as tall as the
     painted boar is drawn in that window (the body's drawn length times the window's pixels a L), on the
     still's own ground;
  the close look of two windows (JPEG): the crowd where it is densest at 100 percent and at 400 percent
     (nearest pixel), beside EN1-1 at the game's size at 100 and 400 percent; under it the same crowd with the
     page's Hook on; under that the strips of the body alone (Hook key by key; the snap tick by tick; the walk;
     idle, arrival, hit with its flash, death);
The still of each window, the pair of stand-in and painted, and the clip hold every painted body at once: they
are made once, by the Gargoyle Hound's level-proof.py, in assets-src/body-la1-gargoyle-hound/proof/.

No size is typed: the stills' pixels a L are read from out/work/bodies/FACTS.json and the drawn length from
the plan's table by proof.py. The pictures hold no word: the file names say what each holds.
"""
import json, os, sys
import numpy as np
from PIL import Image, ImageChops

HERE = os.path.dirname(os.path.abspath(__file__))
ROOT = os.path.abspath(os.path.join(HERE, '..', '..'))
sys.path.insert(0, HERE)
from proof import en1_1, plan_sizes  # noqa: E402
sys.path.insert(0, os.path.join(HERE, '..', 'body-common'))
from differ import must_differ, distinct  # noqa: E402
import sheet as S  # noqa: E402  (the approved figure at the plan's length, and the legend on the picture)

OUT = os.path.join(ROOT, 'out/work/bodies')
PROOF = os.path.join(HERE, 'proof')
PAD = 16


def save(im, what, kind='jpg', legend=()):
    # a sheet goes under its legend (body-common/sheet.py); a still of the game's own window (png) is the game's picture and gets none
    if kind == 'jpg':
        im = S.legend(im, what, list(legend))
    name = f'Dusk Knight - {what} - {im.width}x{im.height}.{kind}'
    for old in os.listdir(PROOF):
        if old.startswith(f'Dusk Knight - {what} - '):
            os.remove(os.path.join(PROOF, old))
    path = os.path.join(PROOF, name)
    if kind == 'jpg':
        im.convert('RGB').save(path, quality=92)  # a side by side sheet (the lead's rule of Dec 3, 1:03 AM MT)
    else:
        im.save(path, optimize=True)
    print(f'{name}  {os.path.getsize(path)} bytes')
    return path


def still(window, mode):
    return Image.open(os.path.join(OUT, f'level-{window}-{mode}.png')).convert('RGB')


def ground_of(im):
    px = np.array(im).reshape(-1, 3)
    vals, counts = np.unique(px, axis=0, return_counts=True)
    return tuple(int(v) for v in vals[counts.argmax()])


def densest(on, off, bw, bh):
    d = (np.array(ImageChops.difference(on, off)).sum(2) > 30).astype(np.int32)
    ii = np.pad(d.cumsum(0).cumsum(1), ((1, 0), (1, 0)))
    s = ii[bh:, bw:] - ii[:-bh, bw:] - ii[bh:, :-bw] + ii[:-bh, :-bw]
    y, x = np.unravel_index(s.argmax(), s.shape)
    return int(x), int(y)


def main():
    en1_path, fx7_path = sys.argv[1], sys.argv[2]
    facts = json.load(open(os.path.join(OUT, 'FACTS.json')))
    drawn_l, _ = plan_sizes()
    en1 = Image.open(en1_path).convert('RGBA')
    fx7 = Image.open(fx7_path).convert('RGB')
    ref = en1_1(en1_path)
    names = {}
    for f in facts['stills']:
        if f.get('painter') == 'on':
            names[f['window']] = f
    for window, f in names.items():
        on = still(window, 'on')
        g = ground_of(on)
        px = f['pxPerL']
        label = {'wide': 'wide', 'ipad': 'iPad', 'phoneUpright': 'upright phone', 'phoneSideways': 'sideways phone'}[window]
        # (the still itself, the stand-in pair and the clip show every painted body alike: they are written once,
        # by assets-src/body-la1-gargoyle-hound/level-proof.py, into that part's proof/)
        # EN1 at the game's size: EN1-1 as tall as the painted boar is drawn in this window
        fig, got = S.at_length(ref, drawn_l * px, True, g, f'Boar Raider {label}, EN1-1 in the whole of EN1')
        k = fig.height / S.trimmed(ref).height
        e = en1.resize((round(en1.width * k), round(en1.height * k)), Image.LANCZOS)
        upright = on.height > on.width
        if upright:
            fx = fx7.resize((on.width, round(fx7.height * on.width / fx7.width)), Image.LANCZOS)
            W = PAD * 3 + on.width + max(fx.width, e.width)
            H = PAD * 2 + on.height
            sheet = Image.new('RGBA', (W, H), g + (255,))
            sheet.paste(on, (PAD, PAD))
            sheet.paste(fx, (PAD * 2 + on.width, PAD))
            sheet.alpha_composite(e, (PAD * 2 + on.width, PAD * 2 + fx.height))
        else:
            fx = fx7.resize((round(fx7.width * on.height / fx7.height), on.height), Image.LANCZOS)
            W = PAD * 3 + on.width + fx.width
            H = PAD * 3 + on.height + e.height
            sheet = Image.new('RGBA', (W, H), g + (255,))
            sheet.paste(on, (PAD, PAD))
            sheet.paste(fx, (PAD * 2 + on.width, PAD))
            sheet.alpha_composite(e, (PAD, PAD * 2 + on.height))
        save(sheet, f'Boar Raider in the level {label} beside FX7-1 and EN1 at the game size', legend=[
            f"{'LEFT' if upright else 'TOP LEFT'}, BUILT: the game's own window, {label} ({on.width}x{on.height}, {px:.2f} px a L), second {round(f['clockS'])} of seed {f['seed']}, painter on, at 100 percent; the knight is the scene's stand-in, the marks and bars are the scene's.",
            f"{'RIGHT, on top' if upright else 'TOP RIGHT'}, NOT BUILT: the approved picture FX7-1, scaled to the window's {'width' if upright else 'height'}. It draws its bodies larger than the plan's size, in a closer view (game-plan/BALANCE-feel.md l.237, l.74): the plan's size holds, so the built bodies stand far smaller than FX7-1's.",
            f"{'RIGHT, under it' if upright else 'UNDER THE WINDOW'}, " + f"NOT BUILT: EN1-1, the top left figure of the approved picture EN1, cut to its paint and scaled so that its painted height, from its outermost painted pixel to its outermost, is the plan's drawn length {drawn_l} L in this window ({px:.2f} px a L): MEASURED on the figure as it lies here {got} px for {drawn_l * px:.1f} px. The built body's ivory edge, dark edge and shadow lie outside its own length." + ' The whole of EN1 is shown at that scale.',
        ])

    for window in ('wide', 'phoneUpright'):
        if window not in names:
            continue
        f = names[window]
        label = {'wide': 'wide', 'phoneUpright': 'upright phone'}[window]
        px = f['pxPerL']
        on, off, hook = still(window, 'on'), still(window, 'off'), still(window, 'hook')
        g = ground_of(on)
        bw, bh = 320, 240
        # the 400 percent crop is where the painted bodies stand densest; the 100 percent crop lies around it
        qx, qy = densest(on, off, bw // 2, bh // 2)
        x = min(max(qx - bw // 4, 0), on.width - bw)
        y = min(max(qy - bh // 4, 0), on.height - bh)
        small, got = S.at_length(ref, drawn_l * px, True, g, f'Boar Raider {label}, EN1-1 beside the close look')
        cell = Image.new('RGBA', (small.width + PAD * 2, bh), g + (255,))
        cell.alpha_composite(small, (PAD, (bh - small.height) // 2))
        # the two rows are two states of the same place (painted; painted with the page's attacks on): proved two stills
        must_differ(on.crop((x, y, x + bw, y + bh)), hook.crop((x, y, x + bw, y + bh)), f'Boar Raider {label}, the place painted and with the attacks on, at 100 percent')
        must_differ(on.crop((qx, qy, qx + bw // 2, qy + bh // 2)), hook.crop((qx, qy, qx + bw // 2, qy + bh // 2)), f'Boar Raider {label}, the place painted and with the attacks on, the crop shown at 400 percent')
        rows = []
        for im in (on, hook):
            c1 = im.crop((x, y, x + bw, y + bh))
            c4 = im.crop((qx, qy, qx + bw // 2, qy + bh // 2)).resize((bw * 2, bh * 2), Image.NEAREST)
            e4 = cell.crop((0, bh // 4, cell.width, bh // 4 + bh // 2)).resize((cell.width * 4, bh * 2), Image.NEAREST)
            row = Image.new('RGBA', (PAD * 5 + bw + cell.width + bw * 2 + e4.width, PAD + bh * 2), g + (255,))
            row.paste(c1, (PAD, PAD))
            row.alpha_composite(cell, (PAD * 2 + bw, PAD))
            row.paste(c4, (PAD * 3 + bw + cell.width, PAD))
            row.alpha_composite(e4, (PAD * 4 + bw + cell.width + bw * 2, PAD))
            rows.append(row)
        strips = []
        for s in ('hook', 'snap', 'walk', 'rest'):
            a = Image.open(os.path.join(OUT, f'strip-{window}-boar-raider-{s}-1x.png')).convert('RGBA')
            b = Image.open(os.path.join(OUT, f'strip-{window}-boar-raider-{s}-4x.png')).convert('RGBA')
            n = len(next(e for e in facts['stills'] if e.get('window') == window and e.get('part') == 'body-la1-boar-raider' and e.get('strip') == s and e.get('zoom') == 1)['moments'])
            distinct(a, n, f'Boar Raider {label}, the strip {s}')
            strips += [a, b]
        W = max([r.width for r in rows] + [s.width + PAD * 2 for s in strips])
        H = sum(r.height for r in rows) + sum(s.height + PAD for s in strips) + PAD
        sheet = Image.new('RGBA', (W, H), g + (255,))
        yy = 0
        for r in rows:
            sheet.alpha_composite(r, (0, yy)); yy += r.height
        for s in strips:
            yy += PAD
            sheet.alpha_composite(s, (PAD, yy)); yy += s.height
        ms = lambda s: S.moments(next(e for e in facts['stills'] if e.get('window') == window and e.get('part') == 'body-la1-boar-raider' and e.get('strip') == s and e.get('zoom') == 1)['moments'])
        save(sheet, f'Boar Raider in the level {label} at 100 and 400 percent beside EN1-1, with the Hook and the strips', legend=[
            f"ROW 1, left to right: a cut of the game's own {label} window ({bw}x{bh} px at {x},{y}; second {round(f['clockS'])} of seed {f['seed']}, painter on) at 100 percent; EN1-1 at the game's size; the densest part of that cut ({bw // 2}x{bh // 2} px at {qx},{qy}) at 400 percent, nearest pixel; EN1-1 at 400 percent.",
            f"ROW 2: the same place at the same tick with the dev page's attacks on (every painted body is shown in its Hook; the rules did not start these attacks: the page lays them on for the look). MEASURED before this sheet was written: rows 1 and 2 are not one picture, at 100 and at 400 percent (body-common/differ.py).",
            f"NOT BUILT: EN1-1, the top left figure of the approved picture EN1, cut to its paint and scaled so that its painted height, from its outermost painted pixel to its outermost, is the plan's drawn length {drawn_l} L in this window ({px:.2f} px a L): MEASURED on the figure as it lies here {got} px for {drawn_l * px:.1f} px. The built body's ivory edge, dark edge and shadow lie outside its own length.",
            f"UNDER THEM, the body alone on the dev page's flat ground, each strip at 100 percent and again at 400 percent, in ticks of each clip (out/work/bodies/FACTS.json): STRIP 1 {ms('hook')} (each key of the Hook at the middle of its time). STRIP 2, the snap tick by tick: {ms('snap')}. STRIP 3 {ms('walk')}. STRIP 4 {ms('rest')} (the hit's first key on its first tick, where the white flash lies).",
            "BUILT: all but EN1-1: the game's own painter of this body from this tree's frames; rows 1 and 2 in the level (the knight is the scene's stand-in, the marks and bars are the scene's), the strips on the dev page.",
        ])


if __name__ == '__main__':
    main()
