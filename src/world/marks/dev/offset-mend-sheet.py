# The second pair of BUILD-36: the same paint on the rules of today (the handed lane is the rules' capsule)
# and on the rules with the boss agent's mend (the mark carries the card's rectangle as a box).
#   python3 src/world/marks/dev/offset-mend-sheet.py <stills on today's rules> <stills with the mend> <words of the left> <words of the right> <out.png>
# The stills are dev/still.mjs's at the steps 38291 and 38345, the wide window, --interface off, with
# --painted (`-painted-plain.png`) and with no word (`-plain.png`). The paint's length and width are read off
# the dark outer rim of the stand-in still along the lane's own way (the two words give the way: its x and y).
import sys, math
sys.path.insert(0, 'src/world/marks/dev')
from rows import rows
from PIL import Image
import numpy as np
A, B, LEFT, RIGHT, OUT = sys.argv[1].rstrip('/') + '/', sys.argv[2].rstrip('/') + '/', sys.argv[3], sys.argv[4], sys.argv[5]
WAY = (float(sys.argv[6]), float(sys.argv[7]))
BOX = (700, 130, 1440, 760)
RIM = (0x24, 0x08, 0x12)
def crop(path):
    return Image.open(path).convert('RGB').crop(BOX)
def reach(path):
    """The paint's length over its width, by the pixels of the dark outer rim inside the lane's box."""
    a = np.array(crop(path)).astype(int)
    m = (abs(a[:, :, 0] - RIM[0]) < 10) & (abs(a[:, :, 1] - RIM[1]) < 8) & (abs(a[:, :, 2] - RIM[2]) < 10)
    ys, xs = np.nonzero(m)
    h = math.hypot(*WAY)
    ux, uy = WAY[0] / h, WAY[1] / h
    al = xs * ux + ys * uy
    ac = -xs * uy + ys * ux
    return al.max() - al.min(), ac.max() - ac.min()
la, wa = reach(A + 'marks-s38291-wide-plain.png')
lb, wb = reach(B + 'marks-s38291-wide-plain.png')
said = lambda l, w: 'MEASURED off this still\'s dark rim: %.0f px long, %.0f px wide, %.2f times as long as wide.' % (l, w, l / w)
g = [
    [(crop(A + 'marks-s38291-wide-painted-plain.png'), 'Painted floor (LA1 pack), step 38291, 100%. ' + LEFT),
     (crop(B + 'marks-s38291-wide-painted-plain.png'), 'Painted floor, step 38291, 100%. ' + RIGHT)],
    [(crop(A + 'marks-s38291-wide-plain.png'), 'Stand-in ground, step 38291. ' + said(la, wa)),
     (crop(B + 'marks-s38291-wide-plain.png'), 'Stand-in ground, step 38291. ' + said(lb, wb))],
    [(crop(A + 'marks-s38345-wide-painted-plain.png'), 'Painted floor, step 38345: the live lane, cut behind the body.'),
     (crop(B + 'marks-s38345-wide-painted-plain.png'), 'Painted floor, step 38345: the live lane, cut behind the body.')],
]
rows(g, OUT, 'Dusk Knight, the marks (Q6), BUILD-36: the Breaker\'s Charge painted by one and the same code of the marks, on the rules of today (left) and on the rules with the boss agent\'s mend (right). LA1.1, seed 0, the wide window, interface off. The paint is the card\'s rectangle grown by mark_paint_outset_L on every side, corners round: 10.54 by 2.54 is 4.15 times as long as wide, 8.94 by 2.54 is 3.52.')
print('left %.1f x %.1f px, %.3f; right %.1f x %.1f px, %.3f' % (la, wa, la / wa, lb, wb, lb / wb))
