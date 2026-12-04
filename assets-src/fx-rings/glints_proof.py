#!/usr/bin/env python3
"""The sheet of the three small lights of a thing taken or dropped (a gem, a pickup, a chest), redrawn inside
LR290 and LR328 (game-plan/LEAD-RULINGS.md l.377, l.415; the lead's ruling of Dec 3, 2026, 12:32 PM MT: "a glint
with a halo over the field is glow on the floor" stands as the pick; his order of 1:52 PM MT: a sheet first).
Before and now in the real level at the wide window, tick by tick at 100 percent and three ticks at 400 percent,
and the page of the painters alone.

The stills are made first, in the tree before (this branch at its tip) and in the tree of the redraw, with
B = node src/world/effects/dev/still.mjs --windows wide:
    $B --replay replays/la1-1-none-seed-3.json --seed 3 --tick 488 --more 489,491,494,497,501,506,5116,5117,5119,5122,5125,5129,5134,10052,10053,10055,10058,10061,10065,10070 --out out/work/glints/level
    $B --rings --out out/work/glints/page
Then: python3 assets-src/fx-rings/glints_proof.py <out/work/glints of the tree before> <out/work/glints of the redraw> "<the two trees, in words>"
It cuts the stills and sets them side by side; nothing is repainted. One PNG into assets-src/fx-rings/proof/.
"""
import json, os, sys
import numpy as np
from PIL import Image
from scipy import ndimage
HERE = os.path.dirname(os.path.abspath(__file__))
sys.path.insert(0, HERE)
import redraw_proof as R  # noqa: E402
from redraw_proof import about, big, row  # noqa: E402

BEFORE, NOW, TREES = os.path.abspath(sys.argv[1]), os.path.abspath(sys.argv[2]), sys.argv[3]
RIDE = 'the stored ride replays/la1-1-none-seed-3.json on the real rules, the wide window 1920x1080, 80 px a L'
OFFSETS = (1, 2, 4, 7, 10, 14, 19)     # the ticks after the event that the rows show (a ring lives 21 ticks)
LARGE = (2, 4, 7)                      # those of them shown again at 400 percent
# The first place of each light in the window: where the stills of the two trees differ at the first tick after the
# event (`differ`), read once and written here; the gem's is also the place the still's facts list for the event.
FIRST = {'gem': (946, 597), 'pickup': (941, 568), 'chest': (1053, 368)}


def stills(root):
    out = {}
    folder = os.path.join(root, 'level')
    for name in sorted(os.listdir(folder)):
        if name.startswith('FACTS') and name.endswith('.json'):
            for r in json.load(open(os.path.join(folder, name))).get('stills', []):
                if isinstance(r, dict) and r.get('mode') == 'painted':
                    out[r['tick']] = r
    return out


def picture(root, tick):
    return Image.open(os.path.join(root, 'level', f'level-wide-t{tick}-painted.png')).convert('RGB')


def differ(tick):
    """The places where the stills of the two trees differ at a tick: (x, y, pixels) of each patch, the largest first."""
    a = np.asarray(picture(BEFORE, tick)).astype(int)
    b = np.asarray(picture(NOW, tick)).astype(int)
    d = np.abs(a - b).max(axis=2) > 8
    lab, n = ndimage.label(ndimage.binary_dilation(d, iterations=6))
    out = []
    for i in range(1, n + 1):
        ys, xs = np.nonzero((lab == i) & d)
        if len(xs) > 10:
            out.append((int((xs.min() + xs.max()) / 2), int((ys.min() + ys.max()) / 2), len(xs)))
    return sorted(out, key=lambda p: -p[2])


def track(first, ticks):
    """The place of one light at each tick: the patch of difference nearest the place before (the window moves
    with the knight, a chest does not); where the light is gone, the last place moved on by the last step."""
    places, last, step = [], first, (0, 0)
    for t in ticks:
        near = [p for p in differ(t) if abs(p[0] - last[0]) <= 60 and abs(p[1] - last[1]) <= 60]
        if near:
            p = min(near, key=lambda q: (q[0] - last[0]) ** 2 + (q[1] - last[1]) ** 2)
            step = ((p[0] - last[0]), (p[1] - last[1])) if places else (0, 0)
            last = (p[0], p[1])
        else:
            last = (last[0] + step[0], last[1] + step[1])
        places.append(last)
    return places


def one(kind, tick, first, what, before_words, now_words):
    fb, fn = stills(BEFORE), stills(NOW)
    ticks = [tick + o for o in OFFSETS]
    for f, name in ((fb, 'before'), (fn, 'now')):
        missing = [t for t in ticks if t not in f]
        if missing:
            raise SystemExit(f'{name}: no still of ticks {missing}')
    at = dict(zip(ticks, track(first, ticks)))
    said = ', '.join(f'+{o}' for o in OFFSETS)
    cut = lambda root, t: about(picture(root, t), at[t][0], at[t][1], 320, 260)
    large = lambda root, t: big(about(picture(root, t), at[t][0], at[t][1], 180, 130), 4)
    lt = [tick + o for o in LARGE]
    print(f'{kind} of tick {tick}: the places {[at[t] for t in ticks]}')
    return [
        row(f'{what}, BEFORE, at 100 percent: the ticks {said} after the event of tick {tick}, about window pixel {at[ticks[0]][0]},{at[ticks[0]][1]} at the first ({fb[ticks[0]]["bodies"]} bodies on the field). {before_words}', [cut(BEFORE, t) for t in ticks], gap=16),
        row(f'{what}, NOW, the same ticks and places. {now_words}', [cut(NOW, t) for t in ticks], gap=16),
        row(f'BEFORE, the ticks +{LARGE[0]}, +{LARGE[1]}, +{LARGE[2]} at 400 percent (enlarged for the reader: not the game\'s size).', [large(BEFORE, t) for t in lt], gap=16),
        row(f'NOW, the same at 400 percent.', [large(NOW, t) for t in lt], gap=16),
    ]


def main():
    R.RIDE = RIDE
    rows = [row('DUSK KNIGHT: A GEM AND A PICKUP TAKEN AND A CHEST DROPPED, REDRAWN INSIDE LR290 AND LR328. NOT ON MAIN, NOT IN A REV: the sheet before the rev.', size=40),
            row(f'THE TREES: {TREES}. THE RIDE: {RIDE} (a stored ride of main, not the page\'s own rider: the page\'s own ride drops no chest). '
                'LR290 (game-plan/LEAD-RULINGS.md l.377): danger alone owns the closed loop, the moving front and glow on the floor. LR328 (l.415): a harmless effect that spreads is things in motion; '
                'glow and light sit on a thing or a body, never on the bare floor. THE PICK (the lead\'s ruling of Dec 3, 2026, 12:32 PM MT, until Brandon answers): a glint with a halo over the field is glow on the floor. '
                'BEFORE: each of the three was one glint with a halo that opened at the place (a gem\'s blue, a pickup\'s gold, a chest\'s starburst 3.6 of its item across). '
                'NOW: a thing taken is gone from the floor, so no light lies there: a gem leaves three small blue twinkles that rise, a pickup six gold flecks that rise higher; '
                'a chest dropped is a thing on the floor: a starburst no wider than the chest sits on it and does not grow, and eight gold flecks rise from it. '
                'No picture was generated: every piece is cut by script (assets-src/fx-rings/cut.py) from the kept original of this part (generated, gpt_image_2_6_flare). '
                'The chest itself is the scene\'s stand-in (boxes), not a painted chest.')]
    rows += one('gem', 487, FIRST['gem'], 'A GEM TAKEN', 'One blue glint with a halo on the field.', 'Three small blue twinkles, born one after another, rise from the place and fade.')
    rows += one('pickup', 5115, FIRST['pickup'], 'A PICKUP TAKEN', 'One gold glint with a halo, 3 of the item\'s size across.', 'Six gold flecks rise from the place and fade. (Gems are taken at the same ticks: the blue twinkles are theirs.)')
    rows += one('chest', 10051, FIRST['chest'], 'A CHEST DROPPED', 'The starburst opens over the chest and the floor about it. (The chest is the pale box under the dying elite that dropped it; the gold sparks about the body are the death\'s, not this light.)', 'The starburst sits on the chest, inside its picture, and is gone by 0.7 of the life; eight gold flecks rise from it.')
    for root, name in ((BEFORE, 'BEFORE'), (NOW, 'NOW')):
        page = Image.open(os.path.join(root, 'page', 'rings-wide.png')).convert('RGB')
        rows.append(row(f'THE PAGE OF THE PAINTERS ALONE, {name}, flat ground, 100 percent: a gem, a pickup and a chest at 0, 0.1, 0.2, 0.35, 0.5, 0.65, 0.8 and 0.95 of the life.', [page.crop((0, 0, page.width, page.height // 2 - 28))]))
    rows.append(row('WHAT A FRESH EYE WOULD FAULT (kit/FAULTS.md), no number given: (1) weak against the field: a gem\'s twinkles are about 14 px and a pickup\'s flecks about 10 px at this window; in a crowd they are lost. '
                    '(2) One thing reads as another: a pickup is no longer told from a gem by its size, only by its gold and its count, and with gems taken at the same ticks the gold is lost among the blue; which pickup it was is not told. '
                    '(3) Covers what must be read: the things are taken at the knight, so the flecks rise onto his horse\'s legs; with many gems a second they would flicker there. '
                    '(4) Each twinkle is the gem\'s painted glint laid small and keeps a soft halo of its own, a few pixels wide: a strict eye may still call that glow over the floor. '
                    '(5) The chest\'s starburst is hidden among the sparks of the death that dropped it; the chest is a stand-in of boxes, so "inside its picture" is measured on boxes. '
                    '(6) Under Reduce Motion the flecks stand where they are born and fade (not shown here). (7) The frame `pickup` (the gold glint) is laid by nothing after this: asked, drop it from the part.'))
    sheet = Image.new('RGB', (R.W, sum(r.height for r in rows) + R.PAD), R.BG)
    y = 0
    for r in rows:
        sheet.paste(r, (0, y))
        y += r.height
    proof = os.path.join(HERE, 'proof')
    name = f'Dusk Knight - A gem and a pickup taken and a chest dropped redrawn inside LR290 before and now wide 100 and 400 percent not in a rev - {sheet.width}x{sheet.height}.png'
    for old in os.listdir(proof):
        if old.startswith('Dusk Knight - A gem and a pickup taken and a chest dropped redrawn inside LR290') and old != name:
            os.remove(os.path.join(proof, old))
    sheet.save(os.path.join(proof, name))
    print(f'wrote {name}  {os.path.getsize(os.path.join(proof, name))} bytes')


if __name__ == '__main__':
    main()
