#!/usr/bin/env python3
"""THE APPROVED FIGURE AND THE PROMPTS of a tougher form, written BEFORE its takes.

  python3 assets-src/<the regular's part>-tougher/make-prompts.py      from the repo's root

  1. cuts the tougher form's approved figure off its approved sheet (own.json, `approved`; the sheet is read out
     of the tree by git, one blob): passed-in/<key>-cut.png (its paint alone) and passed-in/<key>-crop.png (on
     white, what the tool is passed). The figures are the pieces of paint that hang together, in reading order;
     a loose fleck goes to the figure whose paint is nearest.
  2. writes original/prompts.json: a row a take, `<take>_<clip>.png` -> the prompt, the model named in the call,
     and what is passed in: (1) that crop, (2) THE REGULAR'S OWN SHEET of that clip (the file its keys are cut
     from). A take is a redrawing of the regular's sheet figure for figure in the tougher form's gear, so the pose
     stays the regular's (game-plan/ENEMIES-rosters.md, `pose stays locked to the first form`). A row that stands
     is never written again: a second take of a clip is a new row.
The same file stands in each tougher form's folder; it writes for the folder it stands in.
"""
import io, json, os, subprocess
import numpy as np
from PIL import Image
from scipy import ndimage

HERE = os.path.dirname(os.path.abspath(__file__))
ROOT = os.path.abspath(os.path.join(HERE, '..', '..'))
NAME = os.path.basename(HERE)
REG = NAME[:-len('-tougher')]
MODEL = 'gpt_image_2_6_flare'
N = {'move': 5, 'idlehit': 5, 'arrival': 4, 'windup': 4, 'strike': 4, 'recovery': 4, 'death': 4}   # figures a sheet, the first the regular's `cal`
BLACK_1 = "Match image 1's exact painting of the black cloth (charcoal with a soft grey sheen on the folds, never flat black, never blue), its jagged bone-white edging, its hand-painted medieval fantasy game-sprite style, its dark outline, its chunky painterly brush texture and its soft top-left light. "
BLACK_2 = "Match image 1's exact painting of the black cloth: as dark as image 1, a deep soot-black that is nearly pitch black with only thin grey highlights on the folds, far darker than grey chain mail, never mid-grey, never blue; its jagged bone-white edging, its hand-painted medieval fantasy game-sprite style, its dark outline, its chunky painterly brush texture and its soft top-left light. "


def frame(n, who, keep, change, black=BLACK_1):
    return (f"Image 2 is a finished sprite sheet: exactly {n} full-body figures of {who} in one horizontal row on a transparent background. Image 1 is the same man in the gear of his tougher form. "
            f"Redraw image 2 as it stands, figure for figure: the same {n} figures in the same order, each in exactly its own pose, at exactly its own place on the sheet and at exactly its own size, with the same outline of body, limbs, head and everything he carries, the same wide empty space between the figures, nothing added and nothing left out, nothing cut off by the picture's edge. "
            f"CHANGE ONLY HIS GEAR'S COLOURS AND TRIM, to those of image 1, the same in every figure: {change} "
            f"WHAT STAYS EXACTLY AS IN IMAGE 2: {keep} "
            + black +
            "Fully transparent background. No ground, no floor, no cast shadow, no dust, no motion lines, no glow, no sparks, no flash, no blood, no text, no letters, no numbers, no labels, no frames, no borders.")


CB_CHANGE = 'the hooded cloak is charcoal-black instead of green, its ragged hem and the edge of its hood bordered with a jagged bone-white trim like torn teeth; the cloth mask over his nose and mouth is black; the jerkin and the trousers are soot-black quilted cloth with the same jagged bone-white edging at the hem of the tunic and at the knees; the hip quiver and its straps are dark, nearly black leather; the fur tops of the boots are dark grey.'
CB_KEEP = "the crossbow, its brown wood, its curved bow and its string; the quarrel: where a figure of image 2 has a quarrel on the bow, it keeps it, with its bright magenta-crimson diamond head, the same size; where a figure of image 2 has NO quarrel on the bow, it has none, and nothing crimson, pink or red is on that figure; the steel bracers; the brown leather belt with its steel buckle; the brown gloves and brown boots; the pale fletched bolts in the quiver; the eyes in the hood's shadow. The crimson of the quarrel's head is the only crimson, pink or red on any figure."
WH_CHANGE = 'the heraldic surcoat is soot-black instead of mustard yellow, its tattered hem and its edges bordered with a jagged bone-white trim like torn teeth; the banner on his back is torn black cloth instead of burnt orange, stamped with one bone-white eight-pointed star where the dark device was, and edged in the same jagged white; the quilted sleeves and the trousers are charcoal-black; the fur at the boot tops is pale bone-white.'
WH_KEEP = "the huge curved bone warhorn, pale bone with its brass-gold rim and bands, exactly its size and place in each figure; the steel kettle helm; his face and beard; the banner's pole and its dark feather; the brown leather belts, pouch and brown boots; the brass buckles. No red, crimson, pink or magenta anywhere on any figure."
BODIES = {
 'body-la1-brigand-crossbowman-tougher': dict(
   who='the Brigand Crossbowman, a hooded outlaw with a heavy wooden crossbow',
   change=CB_CHANGE,
   keep=CB_KEEP),
 'body-la1-warhorn-herald-tougher': dict(
   who='the Warhorn Herald, a kettle-helmed soldier with a huge curved bone warhorn and a ragged banner strapped to his back',
   change=WH_CHANGE,
   keep=WH_KEEP),
}
# THE SECOND TAKES (Dec 5, 2026, after the first were cut and measured by make.py).
# The Crossbowman's walk, idle and hit, arrival and wind-up: the first takes left the quarrel off seven keys that
# carry it (the regular's quarrel.py: no crimson in the quarrel's box). On these four sheets EVERY figure carries it.
CB_KEEP_ALL = CB_KEEP.replace(
    "the quarrel: where a figure of image 2 has a quarrel on the bow, it keeps it, with its bright magenta-crimson diamond head, the same size; where a figure of image 2 has NO quarrel on the bow, it has none, and nothing crimson, pink or red is on that figure;",
    "THE QUARREL, ON EVERY FIGURE WITHOUT EXCEPTION: each of the {n} figures has a quarrel loaded on the bow, its wooden shaft lying along the top of the stock and its bright magenta-crimson diamond head standing clear in front of the bow's curve, whole, the same size as in image 1, never missing, never grey or steel, never hidden, never cut off by the picture's edge (leave room at the right edge for the last figure's head); count them: {n} figures, {n} crimson heads;")
assert CB_KEEP_ALL != CB_KEEP
# The Herald's walk: the first take's cloth came out a mid charcoal grey, and two of its keys fall under the plan's
# first gate against the regular's (research/round6/tools/tougher_check.py, by make.py).
WH_CHANGE_2 = WH_CHANGE.replace("the quilted sleeves and the trousers are charcoal-black;", "the quilted sleeves and the trousers are black too, as dark as the surcoat;")
assert WH_CHANGE_2 != WH_CHANGE
SECOND = {
 'body-la1-brigand-crossbowman-tougher': {c: dict(keep=CB_KEEP_ALL.replace('{n}', str(N[c]))) for c in ('move', 'idlehit', 'arrival', 'windup')},
 'body-la1-warhorn-herald-tougher': {'move': dict(change=WH_CHANGE_2, black=BLACK_2)},
}

# THE THIRD ROUND, the Crossbowman alone (Dec 5, 2026, after make.py's gates on the second cut): 18 of his 23 keys
# fell under the plan's first gate against the regular's key (21.3 to 34.5 where 34.6 is asked). MEASURED on the
# plan's own tool at its 53 px: the kept keys carry less bone-white than the approved EN7-4 and their boots and
# gloves stayed brown where EN7-4's are black. So: the black as dark as EN7-4, its bone-white trim as broad and
# as bright, the boots and gloves black, on all seven sheets.
CB_CHANGE_3 = ("the hooded cloak is deep soot-black instead of green, and a BROAD, BRIGHT jagged bone-white trim like torn teeth runs along its WHOLE edge: round the rim of the hood, down both front edges and all along the ragged hem, as broad and as bright as in image 1; "
               "the cloth mask over his nose and mouth is black; the jerkin, the sleeves and the trousers are soot-black quilted cloth with the same broad jagged bone-white edging along the hem of the tunic and in a band at each knee; "
               "the boots are black leather with a cuff of pale bone-white fur at the top of each boot, exactly as in image 1; the gloves are black leather; the hip quiver and its straps are black leather. ")
CB_KEEP_3 = CB_KEEP.replace("the brown gloves and brown boots; ", "")
assert CB_KEEP_3 != CB_KEEP
CB_KEEP_ALL_3 = CB_KEEP_ALL.replace("the brown gloves and brown boots; ", "")
assert CB_KEEP_ALL_3 != CB_KEEP_ALL
THIRD = {
 'body-la1-brigand-crossbowman-tougher': dict(
     [('t3_' + c + '.png', (c, dict(change=CB_CHANGE_3, keep=CB_KEEP_ALL_3.replace('{n}', str(N[c])), black=BLACK_2))) for c in ('move', 'idlehit', 'arrival', 'windup')] +
     [('t2_' + c + '.png', (c, dict(change=CB_CHANGE_3, keep=CB_KEEP_3, black=BLACK_2))) for c in ('strike', 'recovery', 'death')]),
 'body-la1-warhorn-herald-tougher': {},
}


def crop(own):
    key = own['approved']['key']
    raw = subprocess.run(['git', '-C', ROOT, 'show', 'HEAD:' + own['approved']['sheet']], check=True, capture_output=True).stdout
    im = Image.open(io.BytesIO(raw)).convert('RGBA'); px = np.asarray(im); a = px[..., 3] > 24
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
    b = BODIES[NAME]
    by_clip = {s[s.index('_') + 1:-4]: s for s in own['sheets']}          # the regular's sheet of each clip
    p = os.path.join(HERE, 'original', 'prompts.json')
    os.makedirs(os.path.dirname(p), exist_ok=True)
    prompts = json.load(open(p)) if os.path.exists(p) else {}
    rows = [('t1_' + c + '.png', c, {}) for c in N] + [('t2_' + c + '.png', c, more) for c, more in SECOND[NAME].items()] + [(name, c, more) for name, (c, more) in THIRD[NAME].items()]
    for name, clip, more in rows:
        if name not in prompts:
            prompts[name] = {'prompt': frame(N[clip], b['who'], more.get('keep', b['keep']), more.get('change', b['change']), more.get('black', BLACK_1)), 'model': MODEL,
                             'passedIn': ['passed-in/' + own['approved']['key'] + '-crop.png', 'assets-src/' + REG + '/original/' + by_clip[clip]]}
    json.dump(prompts, open(p, 'w'), indent=1)
    print(NAME, len(prompts), 'rows')


if __name__ == '__main__':
    main()
