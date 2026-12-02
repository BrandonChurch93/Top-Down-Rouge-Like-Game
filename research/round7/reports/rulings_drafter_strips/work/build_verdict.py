import json
P = json.load(open('/tmp/LANDED_11.json'))['pictures']
FX = {r['pic'] for r in json.load(open('/home/user/workspace/dk_decisions/round7/second_pass_assembler/fixes.json'))}
by = {}
for p in P: by.setdefault(p['pic'], {})[p['take']] = p
OUT = []; seen = set()
def v(pic, take, to, route, why, ruling, also=None, swap=False):
    assert pic in by, pic
    assert take in by[pic], (pic, take)
    p = by[pic][take]
    assert swap or p['shown'], (pic, take, 'not the shown take')
    frm = 'terminal' if pic in FX else p['verdict']
    assert frm in ('pass', 'fault', 'terminal'), (pic, frm)
    assert to in ('pass', 'fault', 're-test', 'tie') and route in ('by code','compose','generator edit','generator new','join','re-test','stands','build check','waits')
    assert pic not in seen, pic; seen.add(pic)
    assert '\n' not in why
    d = {"pic": pic, "take": take, "from": frm, "to": to, "route": route, "why": why, "ruling": ruling}
    if also: d["also"] = also
    if swap: d["shown_take_becomes"] = take
    OUT.append(d)

# LR-S1
for m, cap in (('m1_c', 'Tell 1.2 s'), ('m1a_c', 'Strike, at most 1.2 s'), ('m2_c', 'Strike, at most 1.2 s')):
    v('AT169-1_' + m, 1, 'fault', 'by code', "Laid at the entry's 1.0 s, 0.55 s and 18 L/s; the kit S4 numbers govern. Laid again with px per L from the Wyrm's body; caption `%s`." % cap, 'LR-S1', ['LR-S14'])
# LR-S2
for m in ('m3', 'm4'):
    v('AT178-3_' + m, 1, 'fault', 'generator edit', "The second stone is down at K3; the card brings it down at K5. Edit joined inside a mask (LR228, way iii): the stone is put back in the air, nothing else changes.", 'LR-S2')
# LR-S5, LR-S20
v('AT140-2_m1', 4, 'fault', 'by code', "The lane is not the card's 4.80 L; the test never measured its length. Laid again at 4.80 by 1.90 L with the 2.0 L ring at its end.", 'LR-S5')
v('AT140-2_m2', 4, 'fault', 'generator edit', "The landing moment's body stands where the long lane ended. The body is drawn onto the picture that carries the card-size lane and ring.", 'LR-S5', ['LR-S17', 'LR-S13'])
for m in ('m1', 'm2'):
    v('AT135-2_' + m, 4, 're-test', 'by code', "Same G3 card. Its lane was read at about 5.19 L against 4.80 L (drafter's reading, not checked on the picture); measure the length; if over 5% off, lay again as AT140-2. The decisions file does not name this picture.", 'LR-S5')
v('AT135-1_m2b', 2, 're-test', 're-test', "The third lunge was painted 3.3 L long against the card's 2.25 L. Measure the body against the end of lane 3 as laid by code; over 0.25 L, the moment is drawn again.", 'LR-S20', ['LR-S17'])
v('AT140-1_m2b', 2, 're-test', 're-test', "The third lunge was painted 3.3 L long against the card's 2.25 L. Measure the body against the end of lane 3 as laid by code; over 0.25 L, the moment is drawn again.", 'LR-S20', ['LR-S17'])
# LR-S7
v('AT112-2_plate1', 3, 'fault', 'by code', "The crescent stands at 40% and 60%; the fill rule gives 26.7% and 53.3%.", 'LR-S7', ['LR-S8'])
# LR-S8
for m in ('m1_c', 'm2_c', 'm3_c'):
    v('AT93-2_' + m, 1, 'fault', 'by code', "The tell's fill is off the rule (the moment's time over the tell) by more than 5 points. Laid again.", 'LR-S8')
for m in ('plate1', 'plate2'):
    v('AT108-3_' + m, 1, 're-test', 'by code', "The middle tell moments' fills are read against the rule; where one is off by more than 5 points the plate is laid again.", 'LR-S8')
# LR-S9 with LR-S10
v('AT141-1_plate1', 1, 'fault', 'by code', "The moving front is 20 px deep; the lords file gives 0.7 L. Laid again. It stays as a listed test companion (LR-S22).", 'LR-S9', ['LR-S22'])
v('AT151-1_plate1', 1, 'fault', 'by code', "The lance front is 0.50 L deep; the lords file gives 0.7 L. Laid again, with the gate at the top.", 'LR-S9', ['LR-S10'])
v('AT151-1_m2', 1, 'fault', 'by code', "The mark's lance front is 0.50 L deep; the lords file gives 0.7 L. The mark is laid again; the drawn body stands.", 'LR-S9')
v('AT157-1_plate1', 1, 'fault', 'by code', "The moving head is 0.60 L deep; the lords file gives 0.7 L. Laid again, with the gate at the top.", 'LR-S9', ['LR-S10'])
v('AT152-3_plate1', 2, 'tie', 'stands', "14 degrees against 13 is a tie (LR229, point 2). It stands unless it draws the gate at the bottom; then it is mirrored by code (LR-S10).", 'LR-S9', ['LR-S10'])
# LR-S10
for t, k in (('AT151-3', 2), ('AT152-1', 1), ('AT152-2', 2), ('AT153-1', 2), ('AT157-2', 1), ('AT157-3', 1), ('AT157-4', 1), ('AT158-1', 1), ('AT158-2', 2), ('AT158-3', 2), ('AT159-1', 1)):
    v(t + '_plate1', k, 're-test', 'by code', "Look for the gate or a mark placed from it. Gate at the bottom: mirrored top to bottom by code. No gate drawn: stands.", 'LR-S10')
# LR-S13
v('AT93-1_m6', 1, 'fault', 'by code', "The faint Cone was painted by the generator. It is covered (LR226, point 1) and laid by code from the card's numbers.", 'LR-S13')
# LR-S15
for m in ('m1', 'm2', 'm3', 'm4'):
    v('AT136-1_' + m, 2, 'fault', 'compose', "The slab changes size from moment to moment. Composed: the body of take 2 and the one slab (1.50 by 1.00 by 0.40 L) placed by code; the join at the hand as LR-B10; the lee laid after.", 'LR-S15', ['LR-B10'])
# LR-S16
S16 = {'AT142-2': 1, 'AT143-1': 1, 'AT144-1': 1, 'AT145-1': 2, 'AT145-2': 4, 'AT146-1': 4, 'AT146-2': 5, 'AT147-1': 4, 'AT148-1': 1, 'AT148-2': 3, 'AT149-1': 1, 'AT149-2': 1, 'AT150-1': 1}
for t, n in S16.items():
    for i in range(1, n + 1):
        v('%s_plate%d' % (t, i), 1, 'fault', 'by code', "Not in LR164's form (squashed, or with no rim and no upright-phone box). Laid again by the tool that made AT151 to AT159; the squashed plate is retired.", 'LR-S16', ['LR-S10'])
# LR-S17
v('AT116-1_m2', 1, 're-test', 're-test', "Failed 67 px against 60 px. Scored again in L: midpoint of the forepaws within 0.5 L of the tip of the card-size lane.", 'LR-S17')
v('AT116-1_m3', 2, 're-test', 're-test', "Splayed paws cannot both sit in one 60 px circle. Scored again in L against the accepted m2.", 'LR-S17')
v('AT100-4_m8', 2, 're-test', 're-test', "The test took a fraction between two body centres that nearly coincide. Scored again: body-box centre in the lane, long axis within 15 degrees.", 'LR-S17')
v('AT151-1_m3', 3, 're-test', 're-test', "21 px short on a line with no tolerance. Scored again: heel within 0.25 L of the locked stop. Take 3 is take 2 with an overlay; the body is the same.", 'LR-S17')
v('AT162-3_m1', 1, 're-test', 're-test', "50.3 px on a line with no tolerance. Scored again at 0.5 L. The helper reads the place and the zoom as wrong, so this is most likely drawn again as an edit of m3 take 2.", 'LR-S17')
v('AT162-3_m2', 2, 're-test', 're-test', "23.4 px on a line with no tolerance. Scored again at 0.5 L.", 'LR-S17')
for m, ln in (('m1a', 1), ('m1b', 2)):
    v('AT132-2_' + m, 2, 're-test', 're-test', "Scored again in L: lead paw within 0.5 L of the end of lane %d, lanes on. The helper reads the place as wrong, so this is most likely drawn again as an edit on the lanes." % ln, 'LR-S17', ['LR-S13', 'LR-S18'])
# LR-S18
for t in ('AT123-1', 'AT126-1'):
    for m in ('m1a', 'm1b'):
        v('%s_%s' % (t, m), 2, 're-test', 'by code', "Failed a stricter sort than the entry words (3 of 3 on bare bodies). The lanes are laid by code, then the entry's own tick by one reviewer.", 'LR-S18', ['LR-S12', 'LR-S17'])
# LR-S19
v('AT133-1_m4', 1, 're-test', 're-test', "Take 1 has the column wedged upright as the Change asks and failed only the struck line. Take 1 becomes the shown take and gets the blind sort as worded.", 'LR-S19', ['LR-B11'], swap=True)
# LR-S24
v('PL-PR15', 1, 'fault', 'generator new', "The downdraft (PR15-5) and the dig swirl (PR15-4) are drawn again as things, then the board is composed by code with take 2's rope. The swirl is a loose spiral of flying sand with no ring edge; the LA4 card's words are changed to match.", 'LR-S24', ['LR-S23'])
v('PL-PR15_plate1', 1, 'fault', 'generator new', "Crop of the board; laid again with it.", 'LR-S24', ['LR-S23'])
v('PL-PR17', 2, 'fault', 'generator new', "The heat wedge (PR17-2) and the aura (PR17-5) are drawn again as things, then the board is composed by code. The aura is separated segments in two states, amber and ash grey, side by side; the LA6 card's words are changed to match.", 'LR-S24', ['LR-S23'])
v('PL-PR17_plate1', 2, 'fault', 'generator new', "Crop of the board; laid again with it.", 'LR-S24', ['LR-S23'])
v('PL-PR20', 2, 'fault', 'generator new', "The Watch hand (PR20-6) is drawn again as one inlaid hand, wall to wall; the Compass keeps take 1's inlay with no dark outline; then composed by code.", 'LR-S24', ['LR-S23'])
v('PL-PR20_plate1', 2, 'fault', 'generator new', "Crop of the board; laid again with it.", 'LR-S24', ['LR-S23'])
# LR-S25
v('PL-PR19', 1, 'pass', 'stands', "Passed the danger sort and failed only on names; the names line is struck. The shadow cell (PR19-4) is still drawn again under LR-S24 as a new take: its head is the shadow of the Hob's head and ears with separated silver glints; the LA7 card's words are changed to match.", 'LR-S25', ['LR-S24'])
v('PL-PR19_plate1', 1, 'pass', 'stands', "Crop of the board; same.", 'LR-S25', ['LR-S24'])
v('PL-PR21', 2, 'pass', 'stands', "Passed the danger sort and failed only on names; the names line is struck.", 'LR-S25')
v('PL-PR21_plate1', 2, 'pass', 'stands', "Crop of the board; same.", 'LR-S25')
# LR-S27, LR-S28
v('AT170-1_m2', 2, 're-test', 're-test', "Scored again under LR226 (6) with the two added lines. Its 3:2 shape is no fault.", 'LR-S27', ['LR-S28'])
for pic, k in (('AT170-1_m2a', 1), ('AT170-1_m3', 2), ('AT171-1_m3', 2), ('AT172-1_m2a', 3), ('AT173-1_m2a', 3), ('AT168-1_m1a', 2), ('AT175-1_m4', 2)):
    v(pic, k, 're-test', 're-test', "Scored again under LR226 (6) with the two added lines (torso length within 10%; the tick `same floor painting, same view`).", 'LR-S27')
v('AT171-1_m1a', 1, 're-test', 'by code', "Its lane is laid by code first, then it is scored again under LR226 (6) with the two added lines.", 'LR-S27', ['LR-S13'])
v('AT172-2_m3', 2, 'fault', 'generator edit', "The sceptre changed hands. Stays a fault.", 'LR-S27')
for m in ('m5', 'm10'):
    v('AT108-3_' + m, 1, 'fault', 'generator edit', "The gargoyle is about 1.9 times the strip's size on a new floor: a fault under the two added lines. Edit on Round 5 m12's markless floor.", 'LR-S27')
# LR-S29
v('AT111-1_m4', 1, 'pass', 'stands', "Passes under LR226 (6); the halberd line that failed it is struck (a halberd with its butt on the ground stands taller than he does). The new line's proof is owed.", 'LR-S29')
v('AT111-1_m5', 1, 'fault', 'generator edit', "The two helpers were painted as four-legged beasts; the card calls two Battering Rammers. Edit of take 1 with the Battering Rammer cut-out passed in.", 'LR-S29')
# LR-S30
for pic in ('AT152-3_m2_c', 'AT152-3_m3_c'):
    v(pic, 2, 'fault', 'join', "The by-code removal left part of the old mark. Floor painted back on a copy and copied in only inside the old mark's footprint widened 8 px, less the body's matte; then the marks are laid.", 'LR-S30')
v('AT96-3_m4_c', 2, 'fault', 'join', "A stub and the right strand of the old mark are left. The 0.22 L hit disc is laid first; if it covers the stub, only the right strand needs the painted-back take.", 'LR-S30')

json.dump(OUT, open('verdict_changes.json', 'w'), indent=1, ensure_ascii=False)
import collections
print(len(OUT), collections.Counter((d['from'], d['to']) for d in OUT))
print(collections.Counter(d['route'] for d in OUT))
