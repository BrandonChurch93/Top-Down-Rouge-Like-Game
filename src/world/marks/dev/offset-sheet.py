# The pair of BUILD-36: a square-ended lane before (square corners) and now (the card's rectangle grown as a
# true offset, round corners), at 100% and at 300%, on the painted floor and on the stand-in ground, beside
# the approved FX6-3 moment 2.
#   python3 src/world/marks/dev/offset-sheet.py <stills before> <stills now> <FX6-3 moment 2> <rev now> <out.png>
# The stills are dev/still.mjs's of the stored ride at the steps 38253, 38291, 38322 and 38345, the wide
# window, --interface off, with --painted (the names end `-painted-plain.png`) and with no word (`-plain.png`).
import sys
sys.path.insert(0, 'src/world/marks/dev')
from rows import rows
from PIL import Image
O, N, REF, REV, OUT = sys.argv[1].rstrip('/') + '/', sys.argv[2].rstrip('/') + '/', sys.argv[3], sys.argv[4], sys.argv[5]
A = Image.open(REF).convert('RGB')
def c(path, box, k=1):
    im = (path if isinstance(path, Image.Image) else Image.open(path).convert('RGB')).crop(box)
    return im if k == 1 else im.resize((im.width * k, im.height * k), Image.NEAREST)
# The lane's place in the wide window, and its corners, by the pixels that differ between the two sets.
B = (700, 130, 1440, 760)
BACK = (720, 150, 900, 300)
FAR = (1250, 590, 1430, 740)
FAR_LIVE = (1170, 530, 1350, 680)
old = 'Before (MARKS 17, b6a8fa6a): the rectangle that holds the capsule grown by the outset, square corners.'
new = 'Now (agent/world-marks-offset %s, not handed in): the same rectangle grown as a true offset, corners round by the outset.' % REV
g = [
    [(c(O + 'marks-s38291-wide-painted-plain.png', B), 'Painted floor (LA1 pack), step 38291, the Charge at half its tell, 100%. ' + old),
     (c(N + 'marks-s38291-wide-painted-plain.png', B), 'Painted floor, step 38291, 100%. ' + new),
     (c(A, (215, 260, 955, 890)), 'The approved FX6-3 moment 2 at its own 100% (references/approved): its lane has square corners. A fresh eye faults the round corners by it (kit/FAULTS.md: does not match the approved picture); BUILD-36 orders them round.')],
    [(c(O + 'marks-s38291-wide-plain.png', B), 'Stand-in ground, step 38291, 100%. Before: square corners.'),
     (c(N + 'marks-s38291-wide-plain.png', B), 'Stand-in ground, step 38291, 100%. Now: round corners.'),
     (c(N + 'marks-s38345-wide-plain.png', B), 'Stand-in ground, step 38345, 100%: the live lane cut behind the body (the scene\'s keptLane). Now: the cut end is round at its corners too.')],
    [(c(O + 'marks-s38253-wide-painted-plain.png', BACK, 3), '300%: the back corner at step 38253, the first step of the tell. Before.'),
     (c(N + 'marks-s38253-wide-painted-plain.png', BACK, 3), '300%: the same place now. The dark rim and the pale edge run round the corner at their own widths.'),
     (c(O + 'marks-s38322-wide-painted-plain.png', FAR, 3), '300%: the far corner at step 38322, the head near the far end. Before.'),
     (c(N + 'marks-s38322-wide-painted-plain.png', FAR, 3), '300%: the same place now. The fill and the head\'s line end inside the round corner.')],
    [(c(O + 'marks-s38345-wide-painted-plain.png', FAR_LIVE, 3), '300%: the far corner of the live lane at step 38345. Before.'),
     (c(N + 'marks-s38345-wide-painted-plain.png', FAR_LIVE, 3), '300%: the same place now.'),
     (c(A, (180, 515, 360, 665), 3), '300%: a corner of the approved FX6-3 moment 2: square, its outer edge crimson (the edge was ruled back to the plan\'s dark rim, Dec 3, 4:01 AM MT).')],
]
rows(g, OUT, 'Dusk Knight, the marks (Q6), BUILD-36: a square-ended lane painted as the card\'s rectangle grown by mark_paint_outset_L as a true offset with round corners. LA1.1, the stored ride all seed 0 of main f7c9f80a (it plays on this data set: 127 checkpoints met), the Breaker\'s Charge, wide window, interface off. The lane handed today is the rules\' capsule (8.00 L between its ends, half width 0.80 L), so the paint is 10.54 L by 2.54 L; with the card\'s rectangle carried in the mark (the boss agent\'s mend) the same code paints 8.94 L by 2.54 L. Left: before. Right: now.')
