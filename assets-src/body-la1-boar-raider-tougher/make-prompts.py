#!/usr/bin/env python3
"""THE APPROVED FIGURE AND THE PROMPTS of the Boar Raider's tougher form, written BEFORE its takes.

  DUSK_KEPT_BLOBS=<folder> python3 -B assets-src/body-la1-boar-raider-tougher/make-prompts.py      from the repo's root

The knight painter's road for a regular's tougher form (assets-src/body-la1-brigand-crossbowman-tougher/
make-prompts.py), as the giants painter wrote it again for the Battering Rammer (assets-src/
body-la1-battering-rammer-tougher/make-prompts.py), read and written again here for this body (the lead's word
of Dec 13, 2026, 5:00 PM MT, bod284a, row O1426: `PAINT THEM`, each by its body's own painter):
  1. cuts the tougher form's approved figure off its approved sheet (own.json, `approved`; the sheet is read as git
     holds it, blobs.py): passed-in/<key>-cut.png (its paint alone) and passed-in/<key>-crop.png (on white, what
     the tool is passed). The figures are the pieces of paint that hang together, in reading order; a loose fleck
     goes to the figure whose paint is nearest.
  2. writes original/prompts.json: a row a take, `<take>_<clip>.png` -> the prompt, the model named in the call,
     and what is passed in: (1) that crop, (2) THE REGULAR'S OWN SHEET of that clip (the file its keys are cut
     from; own.json, `clips`). A take is a redrawing of the regular's sheet figure for figure in the tougher
     form's gear, so the pose stays the regular's (game-plan/ENEMIES-rosters.md, `pose stays locked to the first
     form`). A row that stands is never written again: a further take of a clip is a new row (ROUNDS, below).
WHAT PARTS FROM THE RAMMER'S: the regular Boar Raider holds TWO sheets of the strike, so the clip's name does not
follow from the sheet's and own.json names it (`clips`); the words of WHO, CHANGE, KEEP; and the first round
already asks what the Rammer's rounds 2 to 4 taught (SIZE, DARK), so that fewer takes are made.
The pictures are WORKING pictures (the lead, bod284a: `Working pictures; nothing is called finished before the
look sample is approved`).
"""
import io, json, os, sys
sys.dont_write_bytecode = True
import numpy as np
from PIL import Image
from scipy import ndimage

HERE = os.path.dirname(os.path.abspath(__file__))
ROOT = os.path.abspath(os.path.join(HERE, '..', '..'))
sys.path.insert(0, HERE)
from blobs import blob  # noqa: E402

NAME = os.path.basename(HERE)
REG = NAME[:-len('-tougher')]
MODEL = 'gpt_image_2_6_flare'   # the model the regular's own RECIPE.md names (assets-src/body-la1-boar-raider/RECIPE.md)
WHO = 'the Boar Raider, a stocky boar-headed brigand with tusks and a bristling mane, a round wooden buckler on his front arm and a broad cleaver in his rear hand'
CHANGE = ("the two shoulder plates are soot-black studded iron with a broad BRIGHT bone-white rim instead of pale rust-flecked steel; "
          "the red tunic is deep soot-black quilted armour instead of red cloth, and its hem and its skirt end in a broad jagged BRIGHT bone-white edging like torn teeth, as in image 1; "
          "the red scarf at the neck is gone: in its place a collar of bone-white iron spikes like a row of teeth runs round the neck and over the chest, as in image 1: no red is left anywhere; "
          "the fur and hide of his arms, his body and his legs and the bristles of his mane are dark charcoal-black instead of brown, as in image 1, and the torn fur at the knees ends in jagged bone-white points; "
          "the round buckler is dark, nearly black wood with a pale bone-white iron rim and its steel boss, instead of brown wood; "
          "the cleaver is blackened iron with a pale bone-white cutting edge, clean, with no rust and no flecks; "
          "the bracers are blackened iron with their studs; the boots are dark charcoal leather.")
KEEP = ("his boar's head with its own skin, snout, ears, eyes and pale tusks, in their own colours; the brown leather belt with its buckle and the brown straps; "
        "every figure's pose, place and size. No red, crimson, pink or magenta anywhere on the gear of any figure.")
BLACK = ("Match image 1's exact painting of the black gear: as dark as image 1, a deep soot-black that is nearly pitch black with only thin grey highlights on the quilting, never mid-grey, never blue; "
         "its bone-white edging; its hand-painted medieval fantasy game-sprite style, its dark outline, its chunky painterly brush texture and its soft top-left light. ")


def frame(n, change=CHANGE, keep=KEEP, black=BLACK, more=''):
    return (f"Image 2 is a finished sprite sheet: exactly {n} full-body figures of {WHO} in one horizontal row on a transparent background. Image 1 is the same raider in the gear of his tougher form. "
            f"Redraw image 2 as it stands, figure for figure: the same {n} figures in the same order, each in exactly its own pose, at exactly its own place on the sheet and at exactly its own size, with the same outline of body, limbs, head, buckler and cleaver, the same wide empty space between the figures, nothing added and nothing left out. "
            f"CHANGE ONLY HIS GEAR'S AND HIS FUR'S COLOURS AND TRIM, to those of image 1, the same in every figure: {change} "
            f"WHAT STAYS EXACTLY AS IN IMAGE 2: {keep} "
            + black + more +
            "Fully transparent background. No ground, no floor, no cast shadow, no dust, no motion lines, no glow, no sparks, no flash, no blood, no text, no letters, no numbers, no labels, no frames, no borders.")


# THE ROUNDS: a row a take: (file, clip, what the round adds to the frame's words). ROUND 1 asks every sheet once,
# with what the Rammer's rounds taught: every figure held to the regular's as if traced (the regular's cut-keys.py
# scales a sheet by its first figure, and make.py holds the sheet to the regular's size), and the gear so dark and
# the trim so broad that the plan's first gate holds at the size of the game.
SIZE = ("Hold every figure to image 2 as if traced over it: no figure is taller, thicker, wider, bigger or more upright than its own figure in image 2; "
        "a crouching, lunging, falling or lying figure stays exactly as low and exactly as long as in image 2; the head, the buckler and the cleaver keep their own size. ")
DARK = ("Seen small and from far away the tougher form must read far darker than image 2: the black armour, the black fur and the black buckler are pitch black, darker than the darkest brown of image 2, with almost no highlights; "
        "the shoulder plates and the bracers are dark charcoal iron, clearly far darker than the pale steel of image 2. "
        "The bone-white rims, the jagged hem, the spiked collar and the buckler's rim are broad and bright, twice as broad as a thin line, so that they read from far away. ")
# ROUND 2 (Dec 13, 2026, after the first cut): the plan's first gate did not hold on the three strike keys and the
# second death key (gates of round 1, RECIPE.md), and two sheets ran to the sheet's right edge (death, recovery).
# The plan's tool scales each cut-out to 53 px on its longest side before it reads it (tougher_check.py at the kept
# blob bf869353, l.179 to l.181 and l.204; make.py l.235 calls it with that default): there a thin trim is lost in the
# dark beside it, and the regular is a dark body already. So INK asks the approved figure's OWN parts more strongly and no gear it
# does not carry (floor reader 2's bound of 5:53 PM and 5:55 PM MT): the quilted armour black as ink (the plan's
# word, ENEMIES-rosters.md l.47, `quilted black armour`); the fur no blacker than the approved figure's; the trim
# broad. No word asks a figure off the regular's pixels (the plan, l.23: `pose stays locked to the first form`).
# ROOM asks clear room at the sheet's sides. A row is written here only when its take is asked, one at a time.
# DARK2 is round 1's DARK without its word of the fur, of the highlights and of the trim: INK says each of the three
# once (floor reader 2, 5:58 PM MT: a prompt must not say two things). Round 1's DARK and its eight rows stay as they are.
DARK2 = ("Seen small and from far away the tougher form must read far darker than image 2: the black armour and the black buckler are darker than the darkest brown of image 2; "
         "the shoulder plates and the bracers are dark charcoal iron, clearly far darker than the pale steel of image 2. ")
INK = ("The quilted armour is as black as ink, deep and even, far darker than the darkest shadow of image 2's red cloth, with only the thin grey highlights that image 1 has on its quilting. "
       "The fur of his arms, his body and his legs is as dark as the darkest fur of image 1, with no brown in it, and no blacker than image 1's. "
       "The bone-white rims of the shoulder plates and of the buckler, the jagged hem and the spiked collar are broad, clean and bright as in image 1, broad enough to read when the figure is seen very small. ")
ROOM = ("Leave clear empty room at all four sides of the sheet: no figure, buckler or cleaver touches or leaves the sheet's edge. "
        "If image 2 runs close to an edge, draw the whole row a little smaller, every figure by the same amount, so that the last figure is whole. ")
# CLEAVER (after take 9: its blade came as a mid-grey slab, lighter than the gear round it, where CHANGE asks
# blackened iron; floor reader 2's eye, 6:04 PM MT): image 1's own blade, asked once more and no other gear.
CLEAVER = ("The cleaver's blade is as dark as image 1's blade and as dark as the shoulder plates: dark charcoal blackened iron over its whole face, never mid-grey and never pale steel; "
           "only its edge is pale bone-white, as in image 1. ")
# FUR (after the third cut, three keys just under the first gate's line): the regular's dark half has no room to go
# darker by the tool's step of lightness; it changes only where the tougher form is PALER on it. The plan says it for
# a dark first form (ENEMIES-rosters.md l.23): `goes pale across broad body plates, hide, or cloth`. So the fur is asked
# as image 1 itself paints it, charcoal GREY with its paler strands, and the pale points at the knees broad: the
# approved figure's own parts, no gear added, no figure off the regular's pixels. INK2 is INK with its sentence of the
# fur (`as dark as the darkest fur of image 1`) changed for FUR, its two other sentences sign for sign. CHANGE2 is
# CHANGE with its one clause of the fur brought to the same wording, so that a prompt says one thing of the fur.
FUR = ("The fur of his arms, his body and his legs is painted as image 1 paints it: charcoal grey with image 1's own paler grey strands and tips, clearly greyer and paler than the dark brown fur of image 2, with no brown in it, and no blacker than image 1's. "
       "The torn fur at the knees ends in broad jagged bone-white points, as in image 1, broad enough to read when the figure is seen very small. ")
INK2 = ("The quilted armour is as black as ink, deep and even, far darker than the darkest shadow of image 2's red cloth, with only the thin grey highlights that image 1 has on its quilting. "
        + FUR +
        "The bone-white rims of the shoulder plates and of the buckler, the jagged hem and the spiked collar are broad, clean and bright as in image 1, broad enough to read when the figure is seen very small. ")
_OLD, _NEW = ("and the bristles of his mane are dark charcoal-black instead of brown",
              "are charcoal grey and the bristles of his mane are black instead of brown")
assert CHANGE.count(_OLD) == 1
CHANGE2 = CHANGE.replace(_OLD, _NEW)
# DEEP (the lead's bod294a of Dec 13, 2026, 7:33 PM MT: the ONE change of step one is THE DARK, a WORKING LOOK in
# four bounds: by lightness alone, no form and no colour of a part turned; ONE step, to where the kept keys stand;
# the take beside the approved crop for floor reader 2's eye before it is kept; a debt for the look sample). Two
# looks by numbers (floor reader 2's count; looks, no measure) showed the red keys short of DARKER pixels and a map
# showed where: legs, boots and quilt. BLACK asks `as dark as image 1` and INK `no blacker than image 1's`, and the
# regular's keys under the red keys are about as dark as image 1 already: those words leave the gate no room. BLACK3
# and INK3 are BLACK and INK with those two sentences' words alone turned. BY INTENT the black gear of this take is
# one step darker than the approved crop.
_B_OLD = "Match image 1's exact painting of the black gear: as dark as image 1, a deep soot-black"
_B_NEW = "Paint the black gear as image 1 paints it but one clear step darker than image 1, the same in every figure: a deep soot-black"
assert BLACK.count(_B_OLD) == 1
BLACK3 = BLACK.replace(_B_OLD, _B_NEW)
_F_OLD = "The fur of his arms, his body and his legs is as dark as the darkest fur of image 1, with no brown in it, and no blacker than image 1's. "
_F_NEW = ("The fur of his arms, his body and his legs and the leather of his boots are one clear step darker than image 1 paints them, with no brown in them: "
          "clearly darker than the fur and the boots of image 2 in every figure. ")
assert INK.count(_F_OLD) == 1
INK3 = INK.replace(_F_OLD, _F_NEW)
ROUNDS = [
    ('t2_strike.png', 'strike', {'more': SIZE + DARK2 + INK}),
    ('t2_strikeend.png', 'strikeend', {'more': SIZE + DARK2 + INK + CLEAVER}),
    ('t2_death.png', 'death', {'change': CHANGE2, 'more': SIZE + DARK2 + INK2 + CLEAVER + ROOM}),
    # the recovery anew: round 1's own row sign for sign, whose keys held both gates, with ROOM alone added: its
    # round 1 take ran to the sheet's right edge.
    ('t2_recovery.png', 'recovery', {'more': SIZE + DARK + ROOM}),
    # step one of the lead's bod294a: the strike's end, its third and last take: take 10's own row with BLACK3 for
    # BLACK and INK3 for INK, nothing else turned.
    ('t3_strikeend.png', 'strikeend', {'black': BLACK3, 'more': SIZE + DARK2 + INK3 + CLEAVER}),
    # step two of the lead's bod291a (4), the take being kept: the strike, its third and last take, by the SAME words
    # as the kept take 13: BLACK3, INK3 and CLEAVER (take 9's own row asked no CLEAVER and its blade came mid-grey).
    ('t3_strike.png', 'strike', {'black': BLACK3, 'more': SIZE + DARK2 + INK3 + CLEAVER}),
    # the death, its third and last take, by the same words as the kept take 13, with ROOM as take 11's row had it
    # (round 1's death ran to the sheet's right edge). CHANGE stands as in take 13: the fur charcoal-black.
    ('t3_death.png', 'death', {'black': BLACK3, 'more': SIZE + DARK2 + INK3 + CLEAVER + ROOM}),
    # the recovery, its third and last take, by the same words as the kept take 13 (the lead's bod295a (3)), with
    # ROOM as take 12's row had it; image 2 is the regular's own sheet as before: the dark is the ONE change.
    ('t3_recovery.png', 'recovery', {'black': BLACK3, 'more': SIZE + DARK2 + INK3 + CLEAVER + ROOM}),
]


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
    by_clip = dict(own['clips'])                                           # the clip a take is asked under -> the regular's sheet it redraws
    if sorted(by_clip.values()) != sorted(reg['sheets']):
        raise SystemExit(f'own.json names the sheets {sorted(by_clip.values())}, the regular has {sorted(reg["sheets"])}')
    count = {c: len(reg['sheets'][s]) for c, s in by_clip.items()}        # figures a sheet, the first the regular's `cal`
    p = os.path.join(HERE, 'original', 'prompts.json')
    os.makedirs(os.path.dirname(p), exist_ok=True)
    prompts = json.load(open(p)) if os.path.exists(p) else {}
    rows = [('t1_' + c + '.png', c, {'more': SIZE + DARK}) for c in by_clip] + ROUNDS
    for name, clip, more in rows:
        if name not in prompts:
            prompts[name] = {'prompt': frame(count[clip], **more), 'model': MODEL,
                             'passedIn': ['passed-in/' + own['approved']['key'] + '-crop.png', 'assets-src/' + REG + '/original/' + by_clip[clip]]}
    with open(p, 'w') as f:
        json.dump(prompts, f, indent=1); f.write('\n')
    print(NAME, len(prompts), 'rows')


if __name__ == '__main__':
    main()
