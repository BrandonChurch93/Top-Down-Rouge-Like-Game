#!/usr/bin/env python3
"""PAB41: KG14 fails against the words sent. Builds KG14-FAILS-VS-WORDS-SENT.md and .tsv.
Every quoted fragment is looked up in its file (whitespace folded); its line number is
MEASURED from the file. A fragment not found stops the build. No bin moves, no look judged."""
import json, os, re, sys, hashlib
W = '/home/user/workspace'
KIT = 'r6/kit'
OUT = KIT + '/out/pab41'
FAILS = json.load(open('/dev/shm/pab38/kg14_fails.json'))
FAILBY = {r['piece']: r['fails'] for r in FAILS}

REC = KIT + '/land2/records/Rouge lite Game - Round 7 Kit %s Record.txt'
PS = KIT + '/land2/records/Rouge lite Game - Round 7 Kit %s Prompt Sent.txt'
PS3 = KIT + '/land3/records/Rouge lite Game - Round 7 Kit %s Prompt Sent.txt'
O = lambda k: KIT + '/orders/%s/ORDER.md' % k
KP = 'game/references/kit/KIT-PARTS.md'
BR = lambda f: KIT + '/briefs/' + f
PICKS = KIT + '/ROOT-PICKS-R7.md'

def fold(s):
    return re.sub(r'\s+', ' ', s).strip()

def q(path, frag):
    """Return 'path:line "frag"' with the line measured; stop if not found."""
    full = os.path.join(W, path)
    lines = open(full, encoding='utf-8').read().split('\n')
    f = fold(frag)
    for i, l in enumerate(lines, 1):
        if f in fold(l):
            return '%s:%d "%s"' % (path, i, frag)
    # across lines
    txt = fold(' '.join(lines))
    if f in txt:
        acc = ''
        for i, l in enumerate(lines, 1):
            acc = fold(acc + ' ' + l)
            if f in acc:
                return '%s:%d (ends) "%s"' % (path, i, frag)
    sys.exit('NOT FOUND in %s: %s' % (path, frag))

M, S, U = 'MEASURED', 'STATED', 'UNKNOWN'
EQ, DIFF, SIL = 'sent words equal the order', 'sent words differ from the order', 'sent words silent on it'
PD = 'painter departed from the words sent'
PS_ = 'painted as sent; the words sent departed from the order'
CT = 'cannot tell'

rows = []
def row(piece, take, aspect, a, b, c, d, e, note=''):
    rows.append(dict(piece=piece, take=take, readers=','.join(FAILBY[piece]), aspect=aspect,
                     a=a, b=b, c=c, d=d, e=e, note=note))

# ---- K02B tooltip
row('tooltip:plate', 'K02B t1', 'corners (readers B, C, E)',
    (q(O('K02'), 'Its four corners are all the same, each a square block about 60 px on a side with a square outer corner (a right angle)'), M),
    ('Take record (words sent, STATED verbatim by the painter): ' + q(REC % 'K02B Take 1', 'Its four matching 90-degree mitered corners are each about 60 px square') +
     '; the same words are in ' + q(BR('LDB_K02B_t1.txt'), 'Its four matching 90-degree mitered corners are each about 60 px square') +
     '. A second brief file reads otherwise: ' + q(BR('SEND_K02B_t1.txt'), 'All four corners are matching 60 px square blocks with crisp 90-degree outer corners'), M),
    (DIFF + ' (by the take record and LDB_K02B_t1.txt: "mitered ... about 60 px square" against "a square block about 60 px on a side"); by SEND_K02B_t1.txt they would equal it. Two records disagree; both shown, none chosen', M),
    ('UNKNOWN: no ROOT-PICKS-R7.md pick and no brief line found that says why "mitered" was written; pick 26 only says "The tooltip plate stays at take 1"', U),
    (PS_ + ', if the take record is right; ' + CT + ' which of the two brief files went, beyond the record\'s own STATED "verbatim"', S))
row('tooltip:plate', 'K02B t1', 'key-colour specks on the inner gold line (reader B)',
    (q(O('K02'), 'Keep bright rims crisp to the last edge row, with a dark line between gold and magenta and no magenta mixed into them'), M),
    (q(REC % 'K02B Take 1', 'with a crisp dark metal edge line between bright gold and magenta so there is no magenta in the metal and no soft halo into the key'), S),
    (EQ, M), ('not needed (no difference)', M),
    (PD + ' (the specks are reader B\'s STATED reading; not judged here)', S))

# ---- K03A / K03C strips
for piece, take, src, frag in [
        ('section.strip:iron', 'K03A t1', PS % 'K03A Take 1', 'In each end sits one small round domed gold rivet, 56 px across'),
        ('section.strip:gold', 'K03C t1', PS % 'K03C Take 1', 'and both round domed gold studs near the two ends completely unchanged and identical to image 1')]:
    b = q(src, frag)
    if take == 'K03C t1':
        b += '; image 1 of this edit is K03A take 1, whose words ask ' + q(PS % 'K03A Take 1', 'In each end sits one small round domed gold rivet, 56 px across')
    else:
        b += '; ' + q(src, 'No other rivet or stud anywhere.')
    row(piece, take, 'a rivet or stud at each end (readers B, E)',
        (q(O('K03'), 'keep 1430 px of straight plain middle, even tone and straight parallel rim lines end to end, with no rivet, gem, crack, dent, sheen band, fleck or any mark that could be found twice'), M),
        (b, S), (DIFF + ' (the order: "no rivet" along the plain middle and "mirrored end caps", no rivet named; the words sent: one domed rivet in each end)', M),
        (q(BR('LDA_K03A_t1.txt'), 'only its plate, rim, cut corners and end rivets') + ' (the reference handed in for the strip\'s look); no ROOT-PICKS-R7.md pick names the rivets', S),
        (PS_, S))

# ---- K03B badge, flourish; K03D notch
row('node.badge:badge', 'K03B t1', 'face colour (readers A, B, D)',
    (q(O('K03'), 'one blank dark circular disc with thin gold trim') + '; ' + q(O('K03'), 'paint a `1:1` round dark-iron plate with thin gold rim'), M),
    (q(REC % 'K03B Take 1', 'A perfectly circular flat plate with a smooth, plain pale gold face'), S),
    (DIFF + ' ("dark circular disc with thin gold trim" against "plain pale gold face")', M),
    (q(BR('LDB_K03B_K03D_t1.txt'), 'The order\'s "dark iron plate" is dropped.') + '; ROOT-PICKS-R7.md gap 104 (' + q(PICKS, 'The painter painted what was sent; the fault is root\'s, in the order file, not in the paint.').split(':')[1].split(' ')[0] + ')', S),
    (PS_ + ' (MEASURED by root, 4:33 PM MT message; restated in ROOT-PICKS-R7.md 104)', S))
row('bar.boss.notch:notch', 'K03D t1', 'end shape (readers A, B)',
    (q(O('K03'), 'vertical mark with pointed bevelled top and bottom tips'), M),
    (q(REC % 'K03D Take 1', 'it ends at the top and at the bottom in one smooth round gold knob 200 px across'), S),
    (DIFF + ' ("pointed bevelled top and bottom tips" against "one smooth round gold knob")', M),
    (q(BR('LDB_K03B_K03D_t1.txt'), 'The notch is a slim gold post with a knob at each end, about 7 x 38 px on UI56-1 take 2 (MEASURED by root at 8x)') + '; ROOT-PICKS-R7.md 104', S),
    (PS_ + ' (MEASURED by root, 4:33 PM MT message)', S))
row('bar.boss.notch:notch', 'K03D t1', 'reddish edge tint on the shaft (reader B)',
    (q(O('K03'), 'Keep every outer edge crisp right to the outermost edge row'), M),
    (q(REC % 'K03D Take 1', 'Keep the outline crisp to its last edge row: no magenta in the metal and no soft halo into the magenta.'), S),
    (EQ, M), ('not needed (no difference)', M), (PD + ' (reader B\'s STATED reading; not judged here)', S))
row('timer.flourish:flourish', 'K03B t1', 'shape: filigree against a star (reader B)',
    (q(O('K03'), 'Wide horizontal gold filigree ornament') + '; ' + q(O('K03'), 'metallic gold filigree ornament tapering toward one side'), M),
    (q(REC % 'K03B Take 1', 'At its right end, a slim four-point star with slightly hollowed sides, 130 px wide and 216 px tall'), S),
    (DIFF + ' ("gold filigree ornament" against "a slim four-point star ... one straight slim gold spike")', M),
    (q(BR('LDB_K03B_K03D_t1.txt'), 'The flourish is the left one of the pair beside the clock in UI65-1_m3: a four-point gold star with one spike tapering away from the clock'), S),
    (PS_, S))
row('timer.flourish:flourish', 'K03B t1', 'key-colour fringe (reader B)',
    (q(O('K03'), 'Keep every outer edge crisp right to the outermost edge row'), M),
    (q(REC % 'K03B Take 1', 'Keep every outline crisp to its last edge row: no magenta in the paint and no soft halo into the magenta.'), S),
    (EQ, M), ('not needed (no difference)', M), (PD + ' (reader B\'s STATED reading; not judged here)', S))

# ---- K06 frames
k06_t1_r = q(REC % 'K06 Take 1', 'It has a uniform 40 px band on all four sides and four matching 90-degree mitered corners with no corner blocks.')
k06_t1_l = q(REC % 'K06 Take 1', 'It has a uniform 30 px band on all four sides and four matching 90-degree mitered corners with no corner blocks.')
k06_t2 = q(REC % 'K06 Take 2', 'its plain square mitered corners')
row('panel.parchment.frame:frame', 'K06 t2', 'no corner brackets (readers B, C)',
    (q(O('K06'), 'with four matching 90-degree square outer corners and bevelled corner brackets about 60 px each'), M),
    ('take 2 is an edit that keeps ' + k06_t2 + '; take 1 asked ' + k06_t1_l + ' and ' + q(REC % 'K06 Take 1', 'On the guide each border is a plain uniform band with square 90-degree corners and no corner blocks.'), S),
    (DIFF + ' ("bevelled corner brackets about 60 px" against "mitered corners with no corner blocks")', M),
    ('UNKNOWN: no ROOT-PICKS-R7.md pick and no brief line found that says why; ' + q(BR('LDB_K06_t1.txt'), 'the size and place of each plain mitered border') + ' names the guide only; pick 19 sets the band width, not the corners', U),
    (PS_, S))
row('panel.parchment.frame:frame', 'K06 t2', 'uneven or broken inner line along the rails (readers B, E)',
    (q(O('K06'), 'ter lines and an even plain edge from corner to corner'.replace('ter lines', 'lines')), M),
    (q(REC % 'K06 Take 2', 'make each of its four straight rails ruler-straight and exactly the same width along its whole length from corner to corner'), S),
    (EQ, M), ('not needed (no difference)', M), (PD + ' (readers B and E STATED; not judged here)', S))
row('panel.parchment.frame:frame', 'K06 t2', 'key colour at the right rail (reader C)',
    (q(O('K06'), 'crisp to the outermost edge row with no magenta key colour mixed into the metal or gold'), M),
    (q(REC % 'K06 Take 2', 'so there is no magenta in the metal and no soft halo into the key'), S),
    (EQ, M), ('not needed (no difference)', M), (PD + ' (reader C STATED; not judged here)', S))
row('card.frame.default:frame', 'K06 t1', 'no corner brackets (reader C)',
    (q(O('K06'), 'with four matching 90-degree square outer corners and bevelled corner brackets about 64 px each'), M),
    (k06_t1_r, S),
    (DIFF + ' ("bevelled corner brackets about 64 px" against "mitered corners with no corner blocks")', M),
    ('UNKNOWN: as for panel.parchment.frame', U), (PS_, S))
row('card.frame.default:frame', 'K06 t1', 'marks across the straight rails (readers C, E)',
    (q(O('K06'), 'no rivet, gem, crack, dent, sheen band or mark along any straight edge'), M),
    (q(REC % 'K06 Take 1', 'No rivets, studs, curls, gems, cracks, chips, blotches, highlights, sheen bands or any mark that could be found twice between corners.'), S),
    (EQ, M), ('not needed (no difference)', M), (PD + ' (readers C and E STATED; not judged here)', S))

# ---- K07 frames
row('card.frame.dark:frame', 'K07 t1', 'no bevelled corner brackets (reader C)',
    (q(O('K07'), 'matching the dark iron border weight and corner detail in the clean references, with four matching 90-degree square outer corners and bevelled corner brackets about 60 px each'), M),
    (q(PS % 'K07 Take 1', 'It has a uniform 40 px band on all four sides and four matching 90-degree mitered corners with no corner blocks.'), S),
    (DIFF + ' ("bevelled corner brackets about 60 px" against "mitered corners with no corner blocks")', M),
    ('UNKNOWN: no pick or brief line found that says why; ' + q(BR('LDA_K07_t1.txt'), 'the size and place of each plain mitered border') + ' names the guide only', U), (PS_, S))
row('card.frame.dark:frame', 'K07 t1', 'key colour along the inner edge (reader C)',
    (q(O('K07'), 'crisp to the outermost edge row with no magenta key colour mixed into the metal or gold'), M),
    (q(PS % 'K07 Take 1', 'Keep every outer and inner edge crisp to its last edge row'), S),
    (EQ, M), ('not needed (no difference)', M), (PD + ' (reader C STATED; not judged here)', S))
row('card.frame.gold:frame', 'K07 t2', 'no corner brackets (reader C)',
    (q(O('K07'), 'matching the gold border weight and corner detail in the clean reference, with four matching 90-degree square outer corners and bevelled corner brackets about 60 px each'), M),
    ('take 2 is an edit that keeps ' + q(PS % 'K07 Take 2', 'its plain square mitered corners') + '; take 1 asked ' + q(PS % 'K07 Take 1', 'It has a uniform 40 px band on all four sides and four matching 90-degree mitered corners with no corner blocks.'), S),
    (DIFF, M), ('UNKNOWN: as for card.frame.dark', U), (PS_, S))
row('card.frame.gold:frame', 'K07 t2', 'key colour in the inner top edge (reader C)',
    (q(O('K07'), 'crisp to the outermost edge row with no magenta key colour mixed into the metal or gold'), M),
    (q(PS % 'K07 Take 2', 'so there is no magenta in the gold and no soft halo into the key'), S),
    (EQ, M), ('not needed (no difference)', M), (PD + ' (reader C STATED; not judged here)', S))

# ---- K08 xp track
row('bar.xp.track:track', 'K08 t2', 'end shape (readers A, B)',
    (q(O('K08'), 'Thin iron channel with a diamond-shaped end at each side') + '; ' + q(KP, 'Experience bar frame: thin iron channel with a diamond at each end.'), M),
    ('take 2 is a tone edit: ' + q(PS % 'K08 Take 2', 'Change ONLY the tone and light of four pieces, keeping every outline exactly as it is') + '; take 1 (the outline): ' + q(REC % 'K08 Take 1', 'each shaped by four straight bevel sides meeting in outward diamond points'), S),
    (EQ + ' (take 1 words; take 2 keeps the outline)', M), ('not needed (no difference)', M),
    (PD + ' at take 1 (readers A and B STATED; kept as sent by the take 2 edit)', S))
row('bar.xp.track:track', 'K08 t2', 'pink key speck on the top edge (reader B)',
    (q(O('K08'), 'Keep the metal rims crisp to their last edge row: no magenta in the metal and no soft halo into the key.'), M),
    (q(PS % 'K08 Take 2', 'so there is no magenta in the metal and no soft halo into the key'), S),
    (EQ, M), ('not needed (no difference)', M), (PD + ' (reader B STATED; not judged here)', S))

# ---- K09 chips
for piece, frag in [('chip:unselected', 'one blank dark iron plate with a thin gold inner line, each of its four corners cut at 45 degrees for 36 px along each edge'),
                    ('chip:selected', 'outline and 36 px 45-degree cut corners')]:
    row(piece, 'K09 t2', 'ends: cut corners, not a pill (readers A, B)',
        (q(O('K09'), 'Small pill plate') + ' (line %s); ' % ('31' if piece == 'chip:unselected' else '32') + q(KP, 'Small pill button for filters and sub-tabs.'), M),
        (q(KIT + '/look/K09_t2/K09_t2.txt', frag), S),
        (DIFF + ' ("Small pill plate" against "corners cut at 45 degrees for 36 px")', M),
        ('UNKNOWN: no pick or brief line found that says why; MEASURED: the take 2 guide spec r6/kit/guides/K09_t2_rev2.json draws both chips as shape "cutrect", cut 36, while the guide tool also offers "stadium" (' + q(BR('PAB9_guides.txt'), 'shapes: rect, cutrect, stadium, diamond, star5, circle') + ')', U),
        (PS_, S))

# ---- K13a / K13b
row('button.gold:normal', 'K13a t3', 'rim is gold-bronze, not iron (readers B, C, D)',
    (q(KP, 'Main action plate: gold face, iron rim, rivets at the ends.') + '; ' + q(KP, 'gold face, dark iron rim, a rivet at each end'), M),
    ('take 3 is a face edit of take 1: ' + q(KIT + '/inbox/x_K13a_t3/K13a_t3.txt', 'exact double-beveled outer gold-and-bronze rim with its crisp black outer border and thin inner bevel line') + '; take 1\'s own words: UNKNOWN (not found in r6/kit/briefs or a take record)', S),
    (DIFF + ' for take 3\'s words ("iron rim" against "gold-and-bronze rim"); take 1: UNKNOWN', M),
    ('UNKNOWN: ROOT-PICKS-R7.md 5 and 7 rule the edit way, not the rim', U),
    (CT + ': the rim was painted by take 1, whose words are not found; take 3 kept it, as its words asked', U))
row('button.iron:normal', 'K13b t3', 'end rivets and a wide gold rim (readers B, D)',
    (q(KP, 'Second action plate: dark iron face, thin gold line.'), M),
    ('take 3 is a face edit of take 2: ' + q(REC % 'K13b Take 3', 'exact beveled dark-steel-and-burnished-gold outer rim with its crisp black outer border and thin inner rim line, and both symmetrical round domed gold rivets inside the left and right end caps completely unchanged') + '; take 2\'s own words: UNKNOWN (not found)', S),
    (DIFF + ' for take 3\'s words (the order names a thin gold line and no rivet; take 3 keeps rivets and a dark-steel-and-gold rim); take 2: UNKNOWN', M),
    ('UNKNOWN', U),
    (CT + ': rim and rivets were painted by take 2, whose words are not found; take 3 kept them, as its words asked', U))

# ---- K17A dread band
row('bar.boss.dread:band', 'K17A t2', 'end shape: chamfered, not rectangular (readers B, C)',
    (q(O('K17'), 'Wider iron frame, empty dark well and matching riveted end blocks'), M),
    ('take 2 is an edit: ' + q(PS % 'K17A Take 2', 'its two angled end caps, its six rivets and its empty dark well') + '; take 1: ' + q(PS % 'K17A Take 1', 'two mirror-image angled end caps about 105 px wide each'), S),
    (DIFF + ' ("matching riveted end blocks", no shape word, against "angled end caps"); the word "rectangular" is the readers\', not the order\'s (MEASURED: not in K17/ORDER.md line 16)', M),
    (q(BR('LDA_K17A_t1.txt'), 'shape and riveted end caps of the broad horizontal bar surround at top centre only') + ' (the reference handed in for the shape)', S),
    (PS_, S))
row('bar.boss.dread:band', 'K17A t2', 'rivets sit in the well, not in the end caps (readers B, C)',
    (q(O('K17'), 'Wider iron frame, empty dark well and matching riveted end blocks'), M),
    (q(PS % 'K17A Take 1', 'Inside each 105 px end cap sit three small round domed brass rivets about 18 px across arranged in a chevron near the outer corner') + '; take 2 keeps "its six rivets and its empty dark well"', S),
    (EQ, M), ('not needed (no difference)', M),
    (PD + ' at take 1 (readers B and C STATED; kept as sent by the take 2 edit)', S))

# ---- K17C escape track
row('bar.escape.track:track', 'K17C t2', 'end housings are arrows (reader A)',
    (q(O('K17C'), 'Thin Runner escape bar frame: gold line channel with small diamond ends.'), M),
    ('take 2 is an edit that keeps the outline: ' + q(PS3 % 'K17C Take 2', "the bar's outer outline, size and position") + '; take 1: ' + q(PS3 % 'K17C Take 1', 'with one small diamond at each end') + ' and ' + q(PS3 % 'K17C Take 1', 'The channel itself has no arrow point'), S),
    (EQ + ' (take 1 words)', M), ('not needed (no difference)', M),
    (PD + ' at take 1 (' + q(PICKS, 'Two paintings gave arrow points with no diamond') + ')', S))
row('bar.escape.track:track', 'K17C t2', 'a second inset diamond in each end (reader E)',
    (q(O('K17C'), 'Thin Runner escape bar frame: gold line channel with small diamond ends.') + ' (names no stud)', M),
    (q(PS3 % 'K17C Take 2', 'Each stud is a small flat rhombus-shaped stud (a diamond shape, not a gemstone)'), S),
    (DIFF + ' (the words sent add two diamond studs the order does not name)', M),
    (q(PICKS, 'K17C take 2 is one edit of K17C take 1 that adds a dark iron diamond stud with a thin gold edge inside each point') + ' (pick 55)', S),
    (PS_, S))

# ---- K19B banner
row('banner.danger:banner', 'K19B t1', 'green key fringe on the top edge and tips (readers B, C)',
    (q(O('K19'), 'with no green in either piece'), M),
    (q(REC % 'K19B Take 1', 'Keep the outer edge crisp to its last edge row: no green in the plate or the gold and no soft halo into the key.'), S),
    (EQ, M), ('not needed (no difference)', M), (PD + ' (readers B and C STATED; not judged here)', S))

# ---- K26 cap.small
row('cap.small:cap', 'K26 t1', 'no rivets (reader E)',
    (q(O('K26'), 'match this metal, gold line, rivets and wear; change nothing about the style.') + '; ' + q(O('K26'), 'Small oval cap, blank'), M),
    (q(REC % 'K26 Take 1', 'with zero rivets, zero studs, and zero gems on any piece'), S),
    (DIFF + ' ("match this metal, gold line, rivets and wear" against "zero rivets")', M),
    (q(PICKS, 'dark iron body, a thin gold line inside the rim, a plain darker face, no rivets') + ' (pick 11)', S),
    (PS_, S))

# ---- fix the pick number in the badge row (the helper above returned a line number; make it readable)
for r in rows:
    if r['piece'] == 'node.badge:badge':
        r['d'] = (q(BR('LDB_K03B_K03D_t1.txt'), 'The order\'s "dark iron plate" is dropped.') + '; ' + q(PICKS, 'The painter painted what was sent; the fault is root\'s, in the order file, not in the paint.') + ' (ROOT-PICKS-R7.md 104)', S)
    if r['piece'] == 'bar.boss.notch:notch' and r['aspect'].startswith('end'):
        r['d'] = (r['d'][0].replace('; ROOT-PICKS-R7.md 104', '; ' + q(PICKS, 'a slim gold post with a knob at each end), and ORDER.md was never amended') + ' (ROOT-PICKS-R7.md 104)'), S)

pieces = list(FAILBY)
missing = [p for p in pieces if p not in {r['piece'] for r in rows}]
if missing:
    sys.exit('pieces with no row: %s' % missing)

# ---- write tsv
cols = ['piece', 'standing_take', 'readers_failing', 'aspect', 'a_order_words', 'a_label', 'b_words_sent', 'b_label',
        'c_compare', 'c_label', 'd_why', 'd_label', 'e_where', 'e_label']
def cell(s):
    return s.replace('\t', ' ').replace('\n', ' ')
with open(os.path.join(W, OUT, 'KG14-FAILS-VS-WORDS-SENT.tsv'), 'w', encoding='utf-8') as f:
    f.write('\t'.join(cols) + '\n')
    for r in rows:
        f.write('\t'.join(cell(x) for x in [r['piece'], r['take'], r['readers'], r['aspect'], r['a'][0], r['a'][1], r['b'][0], r['b'][1],
                                              r['c'][0], r['c'][1], r['d'][0], r['d'][1], r['e'][0], r['e'][1]]) + '\n')

# ---- counts
from collections import Counter
ce = Counter(r['e'][0].split(' (')[0].split(',')[0].split(':')[0].split(' at take')[0] for r in rows)
cc = Counter(next(k for k in (EQ, DIFF, SIL) if r['c'][0].startswith(k)) for r in rows)
ce = Counter(next(k for k in (PS_, PD, CT) if r['e'][0].startswith(k)) for r in rows)

def md(s):
    return s.replace('|', '\\|')
L = []
L.append('# KG14 fails against the words sent (PAB41)')
L.append('')
L.append('painter_ab for root. Labels: MEASURED, STATED, UNKNOWN on every cell. No bin moves. No look is judged here: where a row says a painter departed from the words, that is the KG14 reader\'s STATED reading set against the words, not a reading of the picture.')
L.append('')
L.append('## How it was made')
L.append('')
L.append('- Pieces: every piece any KG14 reader failed, %d pieces, %d rows (one row per failed point). Reader letters A to E as in the KG14 tables. MEASURED.' % (len(pieces), len(rows)))
L.append('- Reader verdicts were taken from the inbox tables (r6/kit/inbox/x_kba_KG14_r4/ for readers A to D, r6/kit/inbox/x_kba_KG14_r5/ for reader E, target rows only). r6/kit/blind/KG14_read/ was not opened (standing blind rule). STATED.')
L.append('- Standing takes: knight_builder_a\'s r6/kit/inbox/x_kba_KIT_r5_reorder/KIT_r5_what_to_order_again_proposal.tsv and the PAB37 rows. STATED.')
L.append('- (a) quotes the order (r6/kit/orders/<K>/ORDER.md, or game/references/kit/KIT-PARTS.md where the readers cite it). (b) quotes the take\'s own record or Prompt Sent file (the painter\'s STATED verbatim words), and the brief where it matters. Every quote was found in its file by build_pab41.py and its line number read from the file (MEASURED); a quote not found stops the build.')
L.append('- For an edit take, (b) quotes the edit\'s words and the words of the take it edits, since an edit keeps the outline it was handed.')
L.append('')
L.append('## Totals')
L.append('')
for k, v in sorted(cc.items()):
    L.append('- (c) %s: %d rows. MEASURED (counted from the table).' % (k, v))
for k, v in sorted(ce.items()):
    L.append('- (e) %s: %d rows. MEASURED (counted from the table).' % (k, v))
L.append('')
L.append('## Table')
L.append('')
L.append('| piece | standing take | failed by | point | (a) order words | (b) words sent | (c) | (d) why | (e) |')
L.append('|---|---|---|---|---|---|---|---|---|')
for r in rows:
    L.append('| %s | %s | %s | %s | %s [%s] | %s [%s] | %s [%s] | %s [%s] | %s [%s] |' % tuple(md(x) for x in [
        r['piece'], r['take'], r['readers'], r['aspect'], r['a'][0], r['a'][1], r['b'][0], r['b'][1], r['c'][0], r['c'][1],
        r['d'][0], r['d'][1], r['e'][0], r['e'][1]]))
L.append('')
L.append('## Open points')
L.append('')
L.append('- K02B tooltip corners: the take record and LDB_K02B_t1.txt say "mitered"; SEND_K02B_t1.txt says "square blocks". Both are shown; which one went rests on the record\'s STATED "verbatim". UNKNOWN beyond that.')
L.append('- K13a and K13b: the rim and rivets come from takes 1 and 2, whose words were not found under r6/kit. Where they are kept would settle (e). UNKNOWN.')
L.append('- K06, K07 corners and K09 chips: no line found that says why the words sent differ from the order. UNKNOWN.')
L.append('')
open(os.path.join(W, OUT, 'KG14-FAILS-VS-WORDS-SENT.md'), 'w', encoding='utf-8').write('\n'.join(L))
print('rows', len(rows), 'pieces', len(pieces))
print(dict(cc)); print(dict(ce))
