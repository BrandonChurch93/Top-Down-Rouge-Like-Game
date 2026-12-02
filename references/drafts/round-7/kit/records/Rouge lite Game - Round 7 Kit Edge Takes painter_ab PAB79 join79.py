# PAB79 job 1 step 02: the join read, from data only, for the 22 cleared sides of the 18 takes that land.
# join = the side is laid flush against another piece or a repeat of itself; free = the data says how the piece is laid
# and that way puts nothing against this side; UNKNOWN = the data lays another thing with it and does not say where.
# Data read (game/ at HEAD e6d2e408, read only): references/kit/KIT-PARTS.md, references/kit/kit_parts.json,
# references/kit/parts/kit_parts_status.json. Line numbers are found by code. Nothing is judged; held is not a fault.
import csv, os, re, subprocess
G = '/home/user/workspace/game/'; O = '/home/user/workspace/r6/kit/out/pab79/land_r25'
head = subprocess.run(['git', '-C', G, 'rev-parse', 'HEAD'], capture_output=True, text=True).stdout.strip()
KP = open(G + 'references/kit/KIT-PARTS.md', encoding='utf-8').read().split('\n')
KJ = open(G + 'references/kit/kit_parts.json', encoding='utf-8').read().split('\n')
ST = open(G + 'references/kit/parts/kit_parts_status.json', encoding='utf-8').read().split('\n')
def ln(lines, pat):
    hits = [i + 1 for i, l in enumerate(lines) if pat in l]; assert hits, pat; return hits[0]
def md(part): return 'references/kit/KIT-PARTS.md:%d' % ln(KP, '| `%s` |' % part)
def js(part): return 'references/kit/kit_parts.json:%d' % ln(KJ, '"id": "%s",' % part)
def thing(t): return 'references/kit/KIT-PARTS.md:%d' % ln(KP, '| %s |' % t)
def rd(f): return 'references/kit/parts/kit_parts_status.json:%d' % ln(ST, '"file": "%s",' % f)
PLATE = 'a plate: scaled whole to its height, end caps keep their shape, the run cropped from its own painted run (no repeat or mirror at an outer side)'
WAY13 = 'a plate, G22 way %s: the run is laid inside between the end caps; the fill is by code inside the well'
HOLLOW = 'a hollow border, G22 way 4: each straight edge is mirrored and repeated along its own length; the corners keep their shape; the floor is cropped in behind, inside'
R = [
 ('badge.iron.webp', 'top', 'UNKNOWN', 'own build: ' + PLATE + '; but a badge is a small label tab laid on a card, and the data does not say where it meets the card', md('badge') + '; ' + js('badge')),
 ('badge.iron.webp', 'left', 'UNKNOWN', 'own build: ' + PLATE + '; but a badge is a small label tab laid on a card, and the data does not say where it meets the card', md('badge') + '; ' + js('badge')),
 ('bar.groove.track.track.webp', 'top', 'UNKNOWN', (WAY13 % '3') + '; the Slider lays the gold fill by code and knob.round (28 high on an 8 high groove) with it, and does not say where the knob meets the top line', md('bar.groove.track') + '; ' + thing('Slider')),
 ('bar.health.track.track.webp', 'top', 'free', (WAY13 % '1 (the mirror join is at the piece\'s middle, upright)'), md('bar.health.track') + '; ' + js('bar.health.track')),
 ('bar.xp.track.track.webp', 'top', 'free', WAY13 % '3', md('bar.xp.track') + '; ' + js('bar.xp.track')),
 ('button.small.gold.normal.webp', 'bottom', 'free', PLATE + '; laid inside a row or card, only with words and icons', md('button.small.gold') + '; ' + js('button.small.gold')),
 ('button.small.iron.normal.webp', 'top', 'free', PLATE + '; in the Storage banner two of them sit on plate.row, the words above them', md('button.small.iron') + '; ' + thing('Storage banner and the extra-tab notice')),
 ('cap.bumper.cap.webp', 'top', 'free', 'a fixed piece, scaled whole; nothing stretches; drawn alone as a prompt glyph', md('cap.bumper') + '; ' + js('cap.bumper')),
 ('cap.bumper.cap.webp', 'right', 'free', 'a fixed piece, scaled whole; nothing stretches; drawn alone as a prompt glyph', md('cap.bumper') + '; ' + js('cap.bumper')),
 ('card.frame.cosmetic.frame_2.webp', 'left', 'free', HOLLOW, md('card.frame.cosmetic') + '; ' + js('card.frame.cosmetic')),
 ('card.frame.cosmetic.frame_4.webp', 'top', 'free', HOLLOW, md('card.frame.cosmetic') + '; ' + js('card.frame.cosmetic')),
 ('chip.selected.webp', 'top', 'free', PLATE + '; only with words', md('chip') + '; ' + js('chip')),
 ('field.text.field.webp', 'top', 'free', HOLLOW, md('field.text') + '; ' + js('field.text')),
 ('field.text.field.webp', 'right', 'free', HOLLOW, md('field.text') + '; ' + js('field.text')),
 ('key.wide.cap.webp', 'top', 'free', PLATE + '; drawn alone as a prompt glyph', md('key.wide') + '; ' + js('key.wide')),
 ('ribbon.caption.ribbon.webp', 'top', 'free', HOLLOW + '; the Passing notice is the ribbon alone', md('ribbon.caption') + '; ' + thing('Passing notice')),
 ('ribbon.caption.ribbon.webp', 'right', 'free', HOLLOW + '; the Passing notice is the ribbon alone', md('ribbon.caption') + '; ' + thing('Passing notice')),
 ('stepper.plate.plate.webp', 'top', 'free', PLATE + '; the step arrows are icons in the room at each end, inside the plate', md('stepper.plate') + '; ' + thing('Stepper')),
 ('redraw/bar.boss.track.track.png', 'bottom', 'UNKNOWN', 'own build: caps 79/79, the run laid between them; but bar.boss.dread is a second outer band with an empty window for the plain bar, and the data does not say whether the window\'s edge meets the bottom line', rd('redraw/bar.boss.track.track.png') + '; ' + md('bar.boss.dread')),
 ('redraw/button.disabled.plate.png', 'top', 'free', 'a plate cut 2083 x 210, caps 44/44, laid as one native crop (1002 x 102) or one whole resample (1566 x 156): no repeat at an outer side', rd('redraw/button.disabled.plate.png')),
 ('redraw/card.frame.cosmetic.frame_5_t2.png', 'right', 'free', 'a frame with caps 54 on each side, four lays (lay B); ' + HOLLOW, rd('redraw/card.frame.cosmetic.frame_5_t2.png') + '; ' + md('card.frame.cosmetic')),
 ('redraw/plinth.turning_t2.webp', 'top', 'UNKNOWN', 'a fixed whole picture, no slices; but a figure stands on the plinth (take 1 carries a foot line at 0.308 H from the top), and the data does not say what lies at the top line', rd('redraw/plinth.turning_t2.webp') + '; ' + rd('redraw/plinth.turning_t1.webp')),
]
read = {(r['piece'], r['side']) for r in csv.DictReader(open(O + '/PAB79-TAKES-READ.tsv'), delimiter='\t') if r['pick'] == 'lands' and r['take_differs_on_this_side'] == 'yes'}
assert read == {(a, b) for a, b, *_ in R}, read ^ {(a, b) for a, b, *_ in R}
with open(O + '/PAB79-JOIN-READ.tsv', 'x', newline='') as f:
    w = csv.writer(f, delimiter='\t', lineterminator='\n')
    w.writerow(['piece', 'cleared_side', 'join_read', 'why_from_the_data', 'rests_on (game at %s)' % head, 'lands'])
    for r in R: w.writerow(list(r) + ['no, held' if r[2] == 'join' else 'yes'])
c = {k: sum(r[2] == k for r in R) for k in ('join', 'free', 'UNKNOWN')}
print('sides', len(R), c, 'held', sorted({r[0] for r in R if r[2] == 'join'}))
for r in R:
    if r[2] == 'UNKNOWN': print('UNKNOWN', r[0], r[1], r[4])
