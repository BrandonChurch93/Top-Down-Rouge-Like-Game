#!/usr/bin/env python3
"""THE APPROVED FIGURE AND THE PROMPTS of the Battering Rammer's tougher form, written BEFORE its takes.

  python3 assets-src/body-la1-battering-rammer-tougher/make-prompts.py      from the repo's root

The knight's painter's road for a regular's tougher form (assets-src/body-la1-brigand-crossbowman-tougher/
make-prompts.py, read and written again here for this body; the lead's word of Dec 11, 2026, 3:14 AM MT, gp193):
  1. cuts the tougher form's approved figure off its approved sheet (own.json, `approved`; the sheet is read as git
     holds it, blobs.py): passed-in/<key>-cut.png (its paint alone) and passed-in/<key>-crop.png (on white, what
     the tool is passed). The figures are the pieces of paint that hang together, in reading order; a loose fleck
     goes to the figure whose paint is nearest.
  2. writes original/prompts.json: a row a take, `<take>_<clip>.png` -> the prompt, the model named in the call,
     and what is passed in: (1) that crop, (2) THE REGULAR'S OWN SHEET of that clip (the file its keys are cut
     from). A take is a redrawing of the regular's sheet figure for figure in the tougher form's gear, so the pose
     stays the regular's (game-plan/ENEMIES-rosters.md, `pose stays locked to the first form`). A row that stands
     is never written again: a second take of a clip is a new row (ROUNDS, below).
The pictures are WORKING pictures (the lead, gp193: called neither finished nor judged before Brandon has approved
the look sample).
"""
import io, json, os, sys
import numpy as np
from PIL import Image
from scipy import ndimage

HERE = os.path.dirname(os.path.abspath(__file__))
ROOT = os.path.abspath(os.path.join(HERE, '..', '..'))
sys.path.insert(0, HERE)
from blobs import blob  # noqa: E402

NAME = os.path.basename(HERE)
REG = NAME[:-len('-tougher')]
MODEL = 'gpt_image_2_6_flare'
WHO = 'the Battering Rammer, a massive bare-armed scarred brute in a wedge-shaped iron ram-plate helmet with coiled ram horns'
CHANGE = ("the studded leather vest and its broad shoulder strap are deep soot-black quilted armour instead of brown leather, set with the same round steel rivets, "
          "and a BRIGHT bone-white edging runs round the armhole and along both edges of the shoulder strap, as broad and as bright as in image 1; "
          "the trousers are soot-black quilted cloth instead of brown, with a bone-white seam down the thigh and a jagged bone-white cuff like torn teeth at each knee above the boot, as in image 1; "
          "the hanging sash at the belt is black cloth with a broad jagged bone-white edge like torn teeth instead of red: no red is left on it; "
          "the wedge-shaped ram-plate helmet is blackened iron, a dark gunmetal with pale rivets along its edges, instead of pale steel; "
          "the two bracers on each forearm are blackened steel with their studs; the toe caps of the boots are blackened steel.")
KEEP = ("his bare arms, shoulders and fists with their skin, muscles and scars; the coiled ram horns on the helmet, in their own pale horn colour; the dark eye slit of the helmet; "
        "the brown leather belt with its brass buckle; the brown leather of the boots. No red, crimson, pink or magenta anywhere on any figure.")
BLACK = ("Match image 1's exact painting of the black gear: as dark as image 1, a deep soot-black that is nearly pitch black with only thin grey highlights on the quilting, never mid-grey, never blue; "
         "its bone-white edging; its hand-painted medieval fantasy game-sprite style, its dark outline, its chunky painterly brush texture and its soft top-left light. ")


def frame(n, change=CHANGE, keep=KEEP, black=BLACK, more=''):
    return (f"Image 2 is a finished sprite sheet: exactly {n} full-body figures of {WHO} in one horizontal row on a transparent background. Image 1 is the same man in the gear of his tougher form. "
            f"Redraw image 2 as it stands, figure for figure: the same {n} figures in the same order, each in exactly its own pose, at exactly its own place on the sheet and at exactly its own size, with the same outline of body, limbs, head and helmet, the same wide empty space between the figures, nothing added and nothing left out, nothing cut off by the picture's edge. "
            f"CHANGE ONLY HIS GEAR'S COLOURS AND TRIM, to those of image 1, the same in every figure: {change} "
            f"WHAT STAYS EXACTLY AS IN IMAGE 2: {keep} "
            + black + more +
            "Fully transparent background. No ground, no floor, no cast shadow, no dust, no motion lines, no glow, no sparks, no flash, no blood, no text, no letters, no numbers, no labels, no frames, no borders.")


# THE ROUNDS: a row a take. (file, clip, what the round changes of the first round's words). The first round asks
# every sheet once, with what the knight's painter's three rounds of the Crossbowman taught (the black as dark as
# the approved figure, the bone-white broad and bright), so that the plan's first gate is met at the first cut.
# ROUND 2 (Dec 11, 2026): the first cut failed the gates on 15 of 27 keys (gates as make.py measured them on round 1:
# the pair's grey under the plan's line on the walk, arrival-1, recovery-2 and strike-1; the low keys taller than the
# regular's by more than own.json's heightWithin). The plan's line of the pair IS the approved pair's own measure (the
# tool's own words: `anchored on Land 1's weakest pair EN8-2 Battering Rammer`), so a key that shows more of his bare
# skin than the approved lunge falls under it unless the gear is darker and the trim broader than the first round's.
SIZE = ("Hold every figure to image 2 as if traced over it: no figure is taller, thicker, wider, bigger or more upright than its own figure in image 2; "
        "a crouching, lunging, falling or lying figure stays exactly as low and exactly as long as in image 2; the horns and the helmet keep their own size. ")
DARK = ("Seen small and from far away the tougher form must read far darker than image 2: the black vest and the black trousers are pitch black, darker than the darkest brown of image 2, with almost no highlights; "
        "the helmet's plate is dark charcoal iron, clearly far darker than the bright steel plate of image 2, only its rivets and a thin rim pale; the bracers are dark charcoal iron. "
        "The bone-white edging, the seam, the knee cuffs and the sash's edge are broad and bright, twice as broad as a thin line, so that they read from far away. ")
ROUNDS = [('t2_' + c + '.png', c, {'more': SIZE + DARK}) for c in ('move', 'arrival', 'windup', 'strike', 'recovery', 'death')]
# ROUND 3 (Dec 11, 2026): round 2 passed the arrival whole and all but move-5, move-6, recovery-2, strike-1, strike-2
# on the pair; the low keys (windup-2, windup-3, strike-3, death-4) stood taller than the regular's, the rear leg
# drawn in. Asked again with the rear leg held out and the trim the length of the leg; the walk and the strike twice.
LOW = ("The rear leg of every lunging or crouching figure stays stretched exactly as far back as in image 2, the rear boot at its own place, and the back stays exactly as low: no figure is bulkier or more upright. ")
TRIM = ("On every figure the bone-white seam runs the whole length of each trouser leg that is seen, from hip to knee, and the jagged bone-white cuffs at the knees are tall and bright; "
        "the bone-white edging of the armhole and of the shoulder strap is seen on every figure. ")
ROUNDS += [(t + '_' + c + '.png', c, {'more': SIZE + LOW + DARK + TRIM})
           for t, c in (('t3', 'move'), ('t3', 'windup'), ('t3', 'strike'), ('t3', 'recovery'), ('t4', 'move'), ('t4', 'strike'))]
# ROUND 4 (Dec 11, 2026): with each sheet held to the regular's size (make.py, same_size) round 3 left two keys: the
# pair on one key of the strike (strike-2 on t3, strike-1 on t4) and windup-3 taller than the regular's by more than
# own.json's heightWithin on every take (the deepest crouch drawn with a higher back). Both asked twice more.
LAST = ("The last figure of the row, the deepest crouch, is exactly as low as in image 2: his back, his shoulders and the top of his helmet are no higher above his boots than in image 2. ")
ROUNDS += [(t + '_' + c + '.png', c, {'more': SIZE + LOW + (LAST if c == 'windup' else '') + DARK + TRIM})
           for t, c in (('t4', 'windup'), ('t5', 'windup'), ('t5', 'strike'), ('t6', 'strike'))]


def crop(own):
    key = own['approved']['key']
    im = Image.open(io.BytesIO(blob(ROOT, own['approved']['sheet']))).convert('RGBA'); px = np.asarray(im); a = px[..., 3] > 24
    lab, n = ndimage.label(a, structure=np.ones((3, 3)))
    sizes = ndimage.sum(a, lab, range(1, n + 1))
    big = [i + 1 for i in range(n) if sizes[i] >= 0.2 * sizes.max()]
    com = {i: ndimage.center_of_mass(a, lab, i) for i in range(1, n + 1)}
    big.sort(key=lambda i: (com[i][0] > im.height / 2, com[i][1]))
    me = big[int(key.rsplit('-', 1)[1]) - 1]
    dist = {i: ndimage.distance_transform_edt(lab != i) for i in big}
    mine = [me]
    for i in range(1, n + 1):
        if i in big: continue
        y, x = [int(round(v)) for v in com[i]]
        if min(big, key=lambda j: dist[j][y, x]) == me: mine.append(i)
    m = np.isin(lab, mine)
    ys, xs = np.where(m); box = (int(xs.min()), int(ys.min()), int(xs.max()) + 1, int(ys.max()) + 1)
    cut = px[box[1]:box[3], box[0]:box[2]].copy(); cut[~m[box[1]:box[3], box[0]:box[2]]] = 0
    fig = Image.fromarray(cut, 'RGBA')
    os.makedirs(os.path.join(HERE, 'passed-in'), exist_ok=True)
    fig.save(os.path.join(HERE, 'passed-in', key + '-cut.png'), optimize=True)
    white = Image.new('RGB', (fig.width + 48, fig.height + 48), (255, 255, 255)); white.paste(fig, (24, 24), fig)
    white.save(os.path.join(HERE, 'passed-in', key + '-crop.png'), optimize=True)
    print(key, 'box', box, 'paint', fig.size, len(big), 'figures on the sheet,', len(mine) - 1, 'flecks with this one')


def main():
    own = json.load(open(os.path.join(HERE, 'own.json')))
    crop(own)
    reg = json.load(open(os.path.join(ROOT, 'assets-src', REG, 'keys.json')))
    by_clip = {s[s.index('_') + 1:-4]: s for s in own['sheets']}          # the regular's sheet of each clip
    count = {c: len(reg['sheets'][s]) for c, s in by_clip.items()}        # figures a sheet, the first the regular's `cal`
    p = os.path.join(HERE, 'original', 'prompts.json')
    os.makedirs(os.path.dirname(p), exist_ok=True)
    prompts = json.load(open(p)) if os.path.exists(p) else {}
    rows = [('t1_' + c + '.png', c, {}) for c in by_clip] + ROUNDS
    for name, clip, more in rows:
        if name not in prompts:
            prompts[name] = {'prompt': frame(count[clip], **more), 'model': MODEL,
                             'passedIn': ['passed-in/' + own['approved']['key'] + '-crop.png', 'assets-src/' + REG + '/original/' + by_clip[clip]]}
    with open(p, 'w') as f:
        json.dump(prompts, f, indent=1); f.write('\n')
    print(NAME, len(prompts), 'rows')


if __name__ == '__main__':
    main()
