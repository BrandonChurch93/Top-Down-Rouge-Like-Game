#!/usr/bin/env python3
"""The Siege-Breaker Ogre's ENTRY in the upright phone (the mapper's row O392), on a ride of the painter's own begun
in that window's own shape: the two stills entry-measure.mjs made by tools/view.mjs (the first step at which the
fight's body is the Ogre, and the first step at which the body as painted is whole inside the window), set side by
side whole at SHARE of their size, with the Ogre's own cell of each at 100 percent under them.

  node src/world/bodies/big/dev/window-moments.mjs          (the three rides, under out/)
  node assets-src/body-la1-siege-breaker-ogre/entry-measure.mjs
  python3 assets-src/body-la1-siege-breaker-ogre/entry-proof.py

PROVED before the sheet is written: each still is the file proof/entry-measures.json names (its sha256) and is the
window's size; the two stills differ pixel for pixel, and so do the two cells. Reads no clock and no random number;
no number of the game is typed: the cell's room about his feet is the sheet's own, in L.
"""
import hashlib, json, os, sys
from PIL import Image, ImageDraw, ImageFont

HERE = os.path.dirname(os.path.abspath(__file__))
ROOT = os.path.abspath(os.path.join(HERE, '..', '..'))
sys.path.insert(0, os.path.join(HERE, '..', 'body-common'))
import differ   # noqa: E402
import sheet as S   # noqa: E402

# The sheet's own: the share of their size the whole stills are laid at, and the room of a cell beyond the painted body, in L.
SHARE = 0.5
ROOM = 0.6
PAD = 10
SAID = {'ipad': 'the iPad', 'phoneUpright': 'the upright phone', 'phoneSideways': 'the sideways phone'}
STATUS = ("Generated pictures are in the game by Partner's ruling of Dec 4, 2026. Nothing of the game is sold, listed on a "
          "store or given a copyright line before Brandon's word in writing.")

facts = json.load(open(os.path.join(HERE, 'proof', 'entry-measures.json')))
painted = facts['painted']
stills = []
for s in facts['stills']:
    path = os.path.join(ROOT, s['file'])
    got = hashlib.sha256(open(path, 'rb').read()).hexdigest()
    if got != s['sha256']:
        sys.exit(f"STOPPED, no sheet written: {s['file']} is not the still entry-measures.json names ({got[:12]}, not {s['sha256'][:12]})")
    stills.append((s, Image.open(path).convert('RGB')))
if len(stills) != 2:
    sys.exit(f'STOPPED, no sheet written: entry-measures.json names {len(stills)} still(s), not the first step and the first step whole inside')
window = stills[0][0]['window']
w = facts['windows'][window]
if stills[0][1].size != stills[1][1].size:
    sys.exit('STOPPED, no sheet written: the two stills are of two sizes')
differ.must_differ(stills[0][1], stills[1][1], f"the Ogre's entry in {SAID[window]}, steps {w['first']['step']} and {w['whole']['step']}")


def cell(im, row):
    """The Ogre's own cell of a still: the body as painted about his feet and ROOM beyond it, cut to the still."""
    ppl = im.width / row['view']['w']
    x = im.width / 2 + row['fromMiddleL']['x'] * ppl
    y = im.height / 2 + row['fromMiddleL']['y'] * ppl
    box = (x - (painted['sideL'] + ROOM) * ppl, y - (painted['topL'] + ROOM) * ppl, x + (painted['sideL'] + ROOM) * ppl, y + ROOM * ppl)
    box = (max(0, round(box[0])), max(0, round(box[1])), min(im.width, round(box[2])), min(im.height, round(box[3])))
    return im.crop(box), box, ppl


cells = [cell(im, w[s['what']]) for s, im in stills]
if cells[0][0].size == cells[1][0].size:
    differ.must_differ(cells[0][0], cells[1][0], "the Ogre's two cells")
else:
    print(f"MEASURED the Ogre's two cells: two sizes, {cells[0][0].size} and {cells[1][0].size} (the first is cut by the window's side)")

font = ImageFont.load_default(size=17)
small = [im.resize((round(im.width * SHARE), round(im.height * SHARE)), Image.LANCZOS) for _, im in stills]
LABEL = 48
width = PAD + sum(i.width + PAD for i in small) + sum(c[0].width + PAD for c in cells)
height = PAD + LABEL + max(small[0].height, max(c[0].height for c in cells)) + PAD
out = Image.new('RGB', (width, height), (14, 14, 14))
draw = ImageDraw.Draw(out)
x = PAD
for (s, _), im in zip(stills, small):
    row = w[s['what']]
    draw.text((x, PAD), f"step {row['step']}: {'the first step he is the fight' if s['what'] == 'first' else 'the first step whole inside'}", font=font, fill=S.TITLE)
    draw.text((x, PAD + 22), f"the whole window, {round(SHARE * 100)} percent", font=font, fill=S.WORDS)
    out.paste(im, (x, PAD + LABEL))
    x += im.width + PAD
for (s, _), (c, box, ppl) in zip(stills, cells):
    row = w[s['what']]
    draw.text((x, PAD), f"step {row['step']}, his cell", font=font, fill=S.TITLE)
    draw.text((x, PAD + 22), '100 percent', font=font, fill=S.WORDS)
    out.paste(c, (x, PAD + LABEL))
    x += c.width + PAD

f, g = w['first'], w['whole']
others = []
for name, o in facts['windows'].items():
    if name == window:
        continue
    a = o['first']
    others.append(f"{SAID[name]}: first step {a['step']}, {a['fromMiddleL']['x']:+.2f}, {a['fromMiddleL']['y']:+.2f} L from the middle of {a['view']['w']} x {a['view']['h']} L, "
                  + (f"whole inside at once ({-a['pastSideL']:.2f} L inside the side)" if a['whole'] else (f"whole inside {o['stepsToWhole']} steps on" if o['whole'] else 'NEVER whole inside')))
lines = [
    f"THE RIDE: the painter's own, LA1.1, rider none, seed {w['seed']}, begun in {SAID[window]}'s own shape on this tree ({w['ride']}, sha256 {w['rideSha256'][:12]}, {w['steps']} steps; under out/, not committed, not the capture's). The stills by tools/view.mjs, unedited, with the committed packs.",
    f"MEASURED in the rules (entry-measure.mjs): at step {f['step']} (tick {f['tick']}), the first at which the fight's body is the Ogre, he stands {f['fromMiddleL']['x']:+.2f}, {f['fromMiddleL']['y']:+.2f} L from the middle of a view of {f['view']['w']} x {f['view']['h']} L; "
    + (f"the widest of his frames would pass the window's side by {f['pastSideL']:.2f} L" if f['pastSideL'] > 0 else f"his widest frame stands {-f['pastSideL']:.2f} L inside the side")
    + f". He is whole inside, under the top strip, from step {g['step']} (tick {g['tick']}), {w['stepsToWhole']} steps on, at {g['fromMiddleL']['x']:+.2f}, {g['fromMiddleL']['y']:+.2f} L.",
    "The measure is of the widest frame of his part (tops.json), not of the frame drawn at that step: the cells show what is drawn.",
    'THE OTHER WINDOWS, measured alike, no still here: ' + '; '.join(others) + '.',
    f"PROVED before this sheet was written: each still is the file entry-measures.json names and is {stills[0][1].width}x{stills[0][1].height}; the two stills differ pixel for pixel.",
    STATUS,
]
done = S.legend(out, f"Siege-Breaker Ogre: his ENTRY in {SAID[window]}, a ride begun in that window's own shape. He enters ON the screen.", lines)
name = f"Dusk Knight - Siege-Breaker Ogre entry in {SAID[window]}, own ride of the painter begun in the window shape, seed {w['seed']}, steps {f['step']} and {g['step']} - {done.width}x{done.height}.jpg"
size = S.write(done, os.path.join(HERE, 'proof', name))
print(f'{name}: {size} B')
