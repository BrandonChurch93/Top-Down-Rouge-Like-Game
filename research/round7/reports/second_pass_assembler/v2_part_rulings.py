# Part of build_v2.py: the lead's rulings on the reports, dated 1:35 AM MT, Nov 30, 2026 by the lead.
# Source: /home/user/workspace/dk_decisions/round7/lead/RULINGS-ON-REPORTS.md, sections R1 to R4.
# Runs last, in build_v2.py's namespace, and writes the ruled rows over the first build's rows.
# Cited as "R1" to "R4" beside the placeholder they amend (they have no LR number yet).

RR = 'RULINGS-ON-REPORTS.md'


def rerow(pic, *a, **k):
    """Write a row again in the place of the old one (first row of that picture)."""
    idx = [i for i, r in enumerate(ROWS) if r['pic'] == pic]
    assert len(idx) == 1, (pic, idx)
    row(pic, *a, **k)
    ROWS[idx[0]] = ROWS.pop()


def get(pic, route=None):
    rs = [r for r in ROWS if r['pic'] == pic and (route is None or r['route'] == route)]
    assert len(rs) == 1, (pic, route, len(rs))
    return rs[0]


# ---------------------------------------------------------------- R4 and R2: EN146-4, the bell at 0.30 L
rerow('EN146-4', B, 'by code',
      "By code, no generator. Base: the untouched Round 5 veteran EN94-4, kept pixel for pixel. Part: a second chime bell 0.30 L across on a short arm at the staff head, over open air "
      "(not hung below the first bell inside the outline), copied from the first bell by code. The triple halo stays as on the plain form. Nothing else changes.",
      VT, VP + " This row's dummy: EN94-4 with the second bell 0.30 L across reads 0.058, pass; 0.25 L reads 0.042 and 0.20 L reads 0.030 (MEASURED, %s)." % PD,
      VW + ' LR-B7 (question 4, option a: the bell on a short arm at the staff head), with the size the lead ruled in R2 and R4 of %s: 0.30 L (0.058). '
      'Shown take 2 under v2: part 0.000, lost 0.001 (MEASURED).' % RR, wave=1)

# ---------------------------------------------------------------- R4 and R2: EN101-1, 5 by 5 closing, 36 px
rerow('EN101-1', B, 're-test',
      "No new picture. Line (3) is reworded: at 96.4 px per L and 0.70 L, after a 5 by 5 closing of the mask, the largest single floor region enclosed by the halo is measured. "
      "The proof is run again on the largest region before the line is used: Round 5 EN36-4 must fail and take 2 must pass. Then take 2 is read. A reading of 30 to 42 px is a tie and goes to three blind readers.",
      "Largest single enclosed floor region at least 36 px after a 5 by 5 closing at game size (a hole 6 px across, 2 pt on the phone); 30 to 42 px is a tie, to three blind readers (LR229 (2)); lines (1) and (2) unchanged.",
      "owed: the bodies drafter is running the proof again on the largest single region (STATED by the lead, R2). What is read so far is the count of all enclosed px, not the largest region: "
      "with a 5 by 5 closing Round 5 EN36-4 reads 0 at 66.5 to 68.5 px (fails, as it must), take 2 reads 92 to 110 and take 1 reads 45 to 56 (MEASURED, rulings_drafter_bodies/proof/ring_scan.json). "
      "Whether take 2's largest region clears 36 px is UNKNOWN until that run.",
      'LR-B4 as the lead ruled it in R2 and R4 of %s (5 by 5 closing; line 36 px on the largest single enclosed region; tie band 30 to 42). Why not 12 px: a hole 3 to 4 px across is not a hole a player sees '
      '(STATED by the lead; UNKNOWN: no reader test of the smallest hole seen). Question 13.' % RR, wave=1,
      flag='proof is being run again by the bodies drafter; the reading on the largest region is owed')

# ---------------------------------------------------------------- R4 and R2: EN106-2, generator edit of the bars
rerow('EN106-2', B, 'generator edit',
      "One generator edit on take 2, one change: the dark bars on the feathers are painted as pale silver-grey barring (the card's moon-pale owl, game-plan/ENEMIES-bosses.md line 710). "
      "Pass in take 2 and a mask made by code that holds the outline. Must not change: the outline, the size, the pose, the log, the eyes and every colour that is not a dark feather bar. "
      "No size in L, px or percent is asked of the generator (LR229 (4)). No gamma lift is used: it does not reach the line.",
      "Camouflage at most 10% on LA2, measured on the whole body with only the log left out by its marked box (the outer 2 px is not left out); body_value.py body grey at least 0.50 measured the same way; "
      "danger_check.py passes; by code, the body's outline equals take 2's outside the mask (no pixel changed there).",
      "proved in part: with the log left out, Round 5 EN44-3 (the old Owl) reads 18.5% to 21.2% and so still fails the 10% line, as it must (MEASURED, rulings_drafter_bodies/proof/camo_exclude.json). "
      "A by-code dummy that passes the line is owed.",
      "LR-B12 as the lead ruled it in R2 and R4 of %s: only the prop the card paints dark is left out, by its marked box; the outer 2 px is not left out (on this body it is 15%% of the pixels and lifts the grey from 0.479 to 0.525 with no pixel changed). "
      "Take 2 with the log out: camouflage 15.7%% against 10%%, grey 0.523 against 0.50 (MEASURED by the lead). The fault stays on camouflage alone. "
      "A gamma of 0.9 gives 14.5%% to 17.2%%, still a fail (MEASURED by the lead), so the first build's by-code gamma route is dropped. LR229 (4)." % RR,
      wave=2, flag='on the generator list; route changed by R4 (was by code, gamma)')

# ---------------------------------------------------------------- R2: the three replaced heads, size to be confirmed
for pic in ('EN145-2', 'EN145-4', 'EN146-3'):
    r = get(pic)
    r['next'] = clean("Size to be confirmed: the sizes named below are the proved ones (heads 0.65 to 0.80 L across) and are not adopted yet (R2). "
                      "Tried first: the staff lengthened by 0.10, 0.15 and 0.20 L by code so the new head stands clear above the figure, with heads of 0.30 to 0.50 L; "
                      "the smallest head that reads 0.045 or more with lost_old at most 0.02 is the one written, after the lead has looked at the picture. "
                      "The generator's part does not change with the size: it paints the head alone and code scales it. " + r['next'])
    r['proof'] = clean("owed for the size: the sizes below pass by dummy but are not adopted (R2); the dummies with the lengthened staff are being run by the bodies drafter. Tool: " + r['proof'])
    r['why'] = clean(r['why'] + " R2 of %s: at the proved sizes the head is as wide as the figure's shoulders or wider (MEASURED by the lead, by looking at rulings_drafter_bodies/proof/head_dummies.jpg)." % RR)
    r['flag'] = 'on the generator list; size to be confirmed'

# ---------------------------------------------------------------- R1: the six cues are drawn; three forms change
CUE_R1 = {
    'PR15-4': ('the dig cue',
               "a neutral tan swirl of flying sand, a loose spiral with no ring edge and no dark eye, no danger colour",
               "the outer arm reaching 1.50 L from the Strider (3.00 L across)",
               "One cut-out."),
    'PR17-5': ('the Marshal aura, in its two states',
               "separated segments with the neutral ally pennant (LR162), never one closed ring, no glow on the floor, no hot core line. State 1, a guard inside: the segments are warm amber. "
               "State 2, no guard inside: the segments are ash grey (they flicker in the game; the picture shows them grey)",
               "6.00 L across (radius 3.00 L)",
               "Two cut-outs, one for each state; code lays them side by side on the board. The segments and the pennant keep their shape in both states; the colour is what changes in the picture."),
    'PR19-4': ('the Horse-Thief shadow',
               "a soft cast shadow, plum-charcoal, with no solid black. Its last 1.00 L is the shadow of the Hob's own head with its two ears, a tone darker than the stretch. "
               "Three to five separated silver glints sit on that head's edge and never join into a rim. Neutral, never the danger colour",
               "3.00 by 1.00 L, the head being the last 1.00 L",
               "One cut-out."),
}
for pic, (name, look, size, count) in CUE_R1.items():
    r = get(pic)
    r['next'] = clean("Generator paints one cue alone, as a cut-out on a plain ground: %s: %s. %s Pass in the board %s for the land's look. "
                      "No size in L, px or percent is asked of the generator: code scales the cut-out to %s (sizes from BALANCE-feel) and lays it on the board."
                      % (name, look, count, BOARD_OF[pic[:4]], size))
    r['test'] = clean("On a scene crop at game size, three fresh readers sort danger from neutral: this cue is marked as danger by none. By code after scaling: size %s within 2 px at 96.4 px per L; "
                      "danger_check.py finds 0 danger-window pixels on it." % size)
    r['why'] = clean("LR-S24 with the form the lead ruled in R1 of %s (the card's words are changed to match; no number changes); LR-S23 (was M6): danger and harmless differ by shape, not by colour alone. "
                     "What the cue tells the player is kept. " % RR + r['why'].split('LR-S23 (was M6).', 1)[-1])
get('PR17-5')['test'] = clean(get('PR17-5')['test'] + " Both states are read: the amber state and the grey state are each marked as danger by none.")
get('PR17-5')['flag'] = get('PR17-5')['flag'] + '; two cut-outs (two states) on one row'
get('PR17-5')['proof'] = clean(get('PR17-5')['proof'] + " The pilot includes the aura's two states on the LA6 basalt (R1).")
get('PR19-4')['proof'] = clean(get('PR19-4')['proof'] + " The pilot includes the shadow's head on the LA7 moss (R1). Case against, as the lead wrote it: the head with ears is a design detail nobody has seen; if it reads poorly on the moss the form is ruled again.")
for suffix in ('', '_plate1'):
    r = get('PL-PR17' + suffix)
    r['next'] = r['next'].replace("The heat wedge and the Marshal aura are replaced by the new cut-outs.",
                                  "The heat wedge and the Marshal aura are replaced by the new cut-outs; the aura is shown in its two states side by side (amber with a guard inside, ash grey when empty; R1).")
    assert 'two states' in r['next']
    r = get('PL-PR19' + suffix)
    r['next'] = r['next'].replace("The Horse-Thief shadow is replaced by the new cut-out.",
                                  "The Horse-Thief shadow is replaced by the new cut-out (soft shadow, the Hob's head and ears as its last 1.00 L, separated silver glints; R1).")
    assert 'glints' in r['next']
    r = get('PL-PR15' + suffix)
    r['next'] = r['next'].replace("The dig swirl and the downdraft are replaced by the new cut-outs.",
                                  "The dig cue (a loose spiral of flying sand, no ring edge; R1) and the downdraft are replaced by the new cut-outs.")
    assert 'spiral' in r['next']

# ---------------------------------------------------------------- R3: the AT132-1 caption
r = get('AT132-1_m3')
r['next'] = clean("By code, no generator: the caption of moment 3 is printed again as `Recovery 0.6 s`, the time the card gives (card G1 Warcry Rally, game-plan/ENEMIES-bosses.md line 631, read by the lead; STATED). "
                  "The lead corrects research/round6/caption-times.md line 74 and caption-times-pack7.md line 58 in the commit; this row does not edit them.")
r['test'] = "Caption reads `Recovery 0.6 s`, equal to the card to the digit; caption text as the strip template sets it."
r['proof'] = "owed: the printed caption is read back by code against the card's line."
r['why'] = clean("LR-S4 with the lead's addition; R3 of %s. " % RR + r['why'].split("LR-S4 with the lead's addition.", 1)[-1])

# ---------------------------------------------------------------- R4: the five HUD-only moments pass under LR236
HUD_SIZES = [('UI85-2_m2', 'iPad', '37.5 by 38.9 pt'), ('UI86-2_m2', 'iPad', '48.1 by 46.0 pt'), ('UI86-2_m6', 'iPad', '48.1 by 46.0 pt'),
             ('UI86-3_m2', 'upright phone', '44.3 by 42.0 pt'), ('UI86-4_m2', 'sideways phone', '33.2 by 36.5 pt')]
HUD_LINE = '`The HUD here is not the reference (LR236)`'
for pic, dev, size in HUD_SIZES:
    r = get(pic)
    assert size.replace(' by ', 'x').replace(' pt', '') in r['why'].replace(' ', ''), (pic, r['why'][:200])
    tail = 'Until it is composed the Round 6 picture stands as a look reference with its measured sizes on the tile; its fault stays written (LR-U13).'
    assert r['next'].endswith(tail)
    r['next'] = clean("In the record now (by code, no new picture): the verdict becomes pass as a look reference under LR236; the tile prints %s; the Pause fault (drawn %s, line 48 by 48 pt) is charged once, on the HUD's own tile UI56-1. "
                      "Then, in the next round: " % (HUD_LINE, size) + r['next'][:-len(tail)] +
                      "Until it is composed the Round 6 picture stands as a look reference with its measured Pause size on the tile and on UI56-1.")
    r['test'] = clean("In the record now: LANDED and README show this moment as pass; the tile prints %s and its measured Pause size; the row of UI56-1 names this moment with that size. " % HUD_LINE + r['test'])
    r['why'] = clean(r['why'] + " R4 of %s: the only recorded fault is the HUD Pause size, so the moment passes under LR236 as a look reference, on the condition that UI56-1 carries the fault and names it; the compose row stays." % RR)
    r['flag'] = 'verdict change: fault to pass under LR236 (look reference; R4); the Pause fault is carried by UI56-1; record step now, compose in wave 5'
    assert 'needs ruling' not in r['flag']

r = get('UI56-1')
names = '; '.join('%s take %s (%s) %s' % (p, get(p)['take'], d, s) for p, d, s in HUD_SIZES)
mark = "This is the HUD's own tile for the upright phone: the Pause fault of every upright run moment is charged here once (LR236)."
assert mark in r['next']
r['next'] = r['next'].replace(mark, "This is the HUD's own tile: the HUD's Pause faults are charged here once (LR236), and this row carries them. "
                              "The five run moments that pass under LR236 as look references, each with its drawn Pause against the 48 by 48 pt line: %s "
                              "(sizes STATED by README and LANDED at the eleventh landing, as faults_screens_a read them). Each of those five tiles prints %s." % (names, HUD_LINE))
r['test'] = clean("In the record now: this tile is a fault, and its fault line names the five moments with their Pause sizes. " + r['test'])
r['why'] = clean(r['why'] + " R4 of %s: one row on the HUD's own tile carries the Pause fault, names the five moments and gives each measured size." % RR)
r['flag'] = ("verdict change: pass to fault; the HUD's own tile (R4): carries the Pause fault of five moments; "
             "needs check: UI56-1 is the upright phone's HUD tile and the only HUD tile in LANDED_11, so the three iPad moments and the sideways moment are charged on a tile of another shape")

# ---------------------------------------------------------------- R4: UI68-3_m1_c take 4 is measured, not composed now
rerow('UI68-3_m1_c', U, 're-test',
      "No new picture. Take 4 (the shown crop, recorded as pass) is measured by code like every kept crop, under LR-U1 and LR-U5 together. "
      "It stays pass, as a look reference, if every control and every word is whole and inside the safe box of the upright phone (x 16 to 377, y 60 to 818 pt). "
      "If not, the verdict becomes a fault of shape and its next way is composing by code (LR231), not another crop: this row then becomes a compose row of wave 5. "
      "Takes 1 to 3 stay hidden with their method faults written. The window's rows are written on the tile.",
      "By code on take 4: one window 794 px wide and 1704 to 1741 whole rows (width over height 0.456 to 0.466); no control moved, scaled, pasted or clipped and the picture not stretched (LR-U1); "
      "no control's drawn box, word or readout crosses x 16 to 377, y 60 to 818 pt (LR-U5 (7)); a reading within 1 px is a tie (LR-U10).",
      "owed: the reading on take 4. The same reading must still fail UI67-3_m3_c take 2 (gear at y 5 to 54 pt, two rims clipped by 10 px; STATED by the screens draft) and takes 1 to 3 of this picture.",
      "LR-U1 with LR-U5; R4 of %s (take 4 is measured like every kept crop; it stays pass if every control and word is whole and inside the safe box, else fault of shape). "
      "LR-U1 says the three method faults written on takes 1 to 3 stand; LANDED_11 shows take 4 as pass (STATED)." % RR, wave=1,
      flag='re-test of a shown pass (R4): no verdict change unless it fails; route changed by R4 (was compose with a question); if the re-test fails it becomes a compose row')
