#!/usr/bin/env python3
"""THE GOLD AFTER A RISE IN THE GAME, A RISE BY THE RULES ON A UNION (RIDER 21): one row of stills at 100 percent
from `node src/world/rider/dev/proof.mjs --replay replays/la1-1-all-seed-0.json --revive 600 --limit 16000
--prompt 0 --tag union`, run on a tree that holds this rev with the data's name, the contract's form and the
scene's item (R85, R86), so that the ring is the scene's own item and nothing is by the page's hand but the stick
let go and the prompt answered.

It PROVES before it writes: every two stills of the row differ pixel for pixel in their cuts; and it counts on each
cut the pixels of the gold's light (red over 230, green over 180, blue under 140 of 255: the sheet's own measure of
`gold seen`, no number of the game; the rise's burst, gold coins and sparks count too, so it is no measure of the
aura alone). The cut is laid round the middle of those pixels on the still that holds the most of them; the page
wrote no place (its run stops where the ride does not end by a death after the rise).

  gold-union.py "<words of the tree>" <tick> <tick> ...
"""
import io, os, sys
import numpy as np
from PIL import Image, ImageDraw, ImageFont

HERE = os.path.dirname(os.path.abspath(__file__))
ROOT = os.path.dirname(os.path.dirname(HERE))
FOLDER = os.path.join(ROOT, 'out/work/rider/revive-union')
FONT = '/usr/share/fonts/truetype/dejavu/DejaVuSans.ttf'
BAR, GROUND, INK, GAP = 28, (18, 20, 16), (232, 230, 222), 3
MOST = 3_000_000                       # no proof over 3,000,000 B a file (the lead's rule of Dec 3, 8:41 PM MT)
SIDE = 360                             # a cut's side in px of the wide window, 100 percent
tree_words, ticks = sys.argv[1], [int(t) for t in sys.argv[2:]]
font = ImageFont.truetype(FONT, 15)


def still(t):
    return np.asarray(Image.open(os.path.join(FOLDER, f'rise-{t:05d}.png')).convert('RGB')).astype(np.int16)


def gold(px):
    return (px[..., 0] > 230) & (px[..., 1] > 180) & (px[..., 2] < 140)


stills = {t: still(t) for t in ticks}
most = max(ticks, key=lambda t: int(gold(stills[t]).sum()))
ys, xs = np.nonzero(gold(stills[most]))
cx, cy = int(np.median(xs)), int(np.median(ys))
cuts = {t: stills[t][cy - SIDE // 2:cy + SIDE // 2, cx - SIDE // 2:cx + SIDE // 2] for t in ticks}
least = None
for i, a in enumerate(ticks):
    for b in ticks[i + 1:]:
        n = int((cuts[a] != cuts[b]).any(axis=2).sum())
        if n == 0: sys.exit(f'NOT PROVEN: the stills of ticks {a} and {b} are equal pixel for pixel')
        least = n if least is None else min(least, n)
counts = {t: int(gold(cuts[t]).sum()) for t in ticks}
W, H = SIDE * len(ticks) + GAP * (len(ticks) - 1), BAR * 3 + SIDE
sheet = Image.new('RGB', (W, H), GROUND)
d = ImageDraw.Draw(sheet)
d.text((6, 5), f'THE GOLD AFTER A RISE IN THE GAME, A RISE BY THE RULES (own ride of la1-1-all-seed-0, the stick let go at step 600), the wide window, 100 percent. The ring is the scene\'s own item (R85), its width the data\'s.', font=font, fill=INK)
d.text((6, BAR + 5), f'The world\'s ticks after the rise: {", ".join(str(t) for t in ticks)}. Pixels of gold light on each cut (the burst and other lights count too): {", ".join(f"{t}: {counts[t]:,}" for t in ticks)}. Every two cuts differ, the least by {least:,} px.', font=font, fill=INK)
for i, t in enumerate(ticks):
    sheet.paste(Image.fromarray(cuts[t].astype(np.uint8)), (i * (SIDE + GAP), BAR * 2))
d.text((6, H - BAR + 5), tree_words, font=font, fill=INK)
for words in (d.textlength(tree_words, font=font),):
    if words > W - 12: sys.exit('the tree\'s words are wider than the sheet')
name = f'Dusk Knight - Gold after a rise in the game, a rise by the rules on a union with the data, the contract and the scene, own ride of la1-1-all-seed-0 - {W}x{H}'
buf, kind = io.BytesIO(), 'png'
sheet.save(buf, 'PNG', optimize=True)
if buf.tell() > MOST:
    kind = 'jpg'
    for q in range(95, 40, -1):
        buf = io.BytesIO()
        sheet.save(buf, 'JPEG', quality=q, subsampling=0, optimize=True)
        if buf.tell() <= MOST: break
    else:
        sys.exit(f'{name}: no JPEG of it under {MOST} B')
with open(os.path.join(HERE, 'proof', f'{name}.{kind}'), 'wb') as f: f.write(buf.getvalue())
print(f'{name}.{kind}  {buf.tell():,} B')
print(f'MEASURED every two of the {len(ticks)} cuts differ, the least by {least:,} px; gold light counted: {counts}; cut round ({cx}, {cy}) of the still of tick {most}')
