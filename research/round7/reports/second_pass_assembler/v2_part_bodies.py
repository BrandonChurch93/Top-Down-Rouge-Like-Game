# Part of build_v2.py: bodies. Runs in build_v2.py's namespace.

# ---------------------------------------------------------------- veterans
VT = ("faults_bodies_c/veteran_check_v2.py with --frame on the Round 5 veteran: part at least 0.035 (the part is sized so the tool "
      "reads 0.045 or more), lost_old at most 0.02, the Round 5 veteran kept pixel for pixel outside the part. Tie band: part 0.029 to 0.041 "
      "or lost_old 0.015 to 0.025 goes to three blind readers (LR229 (2)). danger_check.py still passes.")
VP = ("proved: all 14 Round 5 veterans read part 0.000 and fail; by-code dummies pass: Jarl 0.054, Champion 0.052, Wolf at 0.20 L tall with 0.10 L roots 0.051 "
      "(MEASURED, faults_bodies_c/veteran_v2.md).")
VW = "LR-B1 as amended (a veteran is made by code on the passed Round 5 veteran; the part sized to read 0.045 or more), LR201 (told by its outline)."
PD = 'rulings_drafter_bodies/proof/part_dummies.json'
HD = 'rulings_drafter_bodies/proof/head_dummies.json'
vets = [
    # pic, Round 5 veteran, v2 reading of shown take 2, the part, this row's dummy, flag
    ('EN144-2', 'EN92-3', 'part 0.008, lost 0.107',
     "a ridge of four iron thorn spikes along the spine, each 0.20 L tall with a root 0.10 L wide (the entry's 0.15 L fails its own test at 0.023)",
     "This row's dummy: Wolf, four spikes 0.20 L, roots 0.10 L, part 0.051, pass.", ''),
    ('EN144-3', 'EN92-4', 'part 0.005, lost 0.185',
     "both wand tips forked, four prongs 0.15 L long past the stone with roots 0.08 L wide; the danger-colour orbs of the Round 5 veteran stay, because the Round 5 picture is kept (LR-B8)",
     "This row's dummy: EN92-4 with four prongs 0.15 L, roots 0.08 L, part 0.050, pass; roots 0.05 L read 0.030 and fail (MEASURED, %s)." % PD, ''),
    ('EN145-1', 'EN93-1', 'part 0.027, lost 0.159',
     "one rear-facing horn spike at the back end of the shell, 0.30 L long with a root 0.14 L wide (0.25 L by 0.10 L reads 0.031 and fails)",
     "This row's dummy: EN93-1 rear horn 0.30 L by 0.14 L, part 0.052, pass; 0.25 L by 0.14 L reads 0.043, under 0.045 (MEASURED, %s)." % PD, ''),
    ('EN145-3', 'EN93-3', 'part 0.011, lost 0.335',
     "five upright ice shards from the shoulders and back, the tallest 0.25 L above the head, roots 0.10 L wide",
     "This row's dummy: Jarl, five shards 0.25 L, roots 0.10 L, part 0.054, pass.", ''),
    ('EN145-5', 'EN93-5', 'part 0.024, lost 0.254',
     "two cracked smoking horn-chimneys on the back plate, 0.25 L above the helm, roots 0.12 L wide, ember-orange in the cracks only (danger_check.py with no excluded box)",
     "This row's dummy: Champion, two chimneys 0.25 L, roots 0.12 L, part 0.052, pass.", ''),
    ('EN144-1', 'EN92-2', 'part 0.022, lost 0.109',
     "the second iron chain coiled over the off shoulder, its hooked end hanging free below the elbow and 0.25 L or more outside the plain outline",
     "This row's own dummy is owed (no chain dummy has been run).",
     'verdict change: pass to fault (lost_old 0.109 is over 0.02: the body was redrawn)'),
    ('EN144-4', 'EN92-6', 'part 0.033, lost 0.159',
     "the crossbar near the staff head with two more bells, three bells in all, the crossbar 0.30 L across or more",
     "This row's own dummy is owed (no crossbar dummy has been run).",
     'verdict change: pass to fault (lost_old 0.159 is over 0.02: the body was redrawn)'),
    ('EN145-6', 'EN93-6', 'part 0.059, lost 0.241',
     "the radial-spoke iron halo behind the head, about 0.30 L across, laid under the body",
     "This row's own dummy is owed (no halo dummy has been run).",
     'verdict change: pass to fault (lost_old 0.241 is over 0.02: the body was redrawn)'),
]
for pic, r5, reading, part, dproof, flag in vets:
    row(pic, B, 'by code',
        "By code, no generator. Base: the untouched Round 5 veteran %s, kept pixel for pixel. Part: %s. Cut the part from Round 6 take 2 where it stands clear; "
        "scale it by code to the size named here; lay it under the body where it rises from behind it. Nothing else changes: the body stays the plain elite's size in L. "
        "If the part cannot be lifted cleanly from take 2, the part alone is painted (then this row moves to the generator list)." % (r5, part),
        VT, VP + ' ' + dproof,
        VW + ' Shown take 2 under v2: %s (MEASURED, veteran_v2.md); the lines are part 0.035 and lost 0.02.' % reading,
        wave=1, flag=flag)

heads = [
    ('EN145-2', 'EN93-2', 'part 0.000, lost 0.066 (take 2); take 1 part 0.000, lost 0.010',
     "a four-armed cross-star standard head, each arm 0.40 L from the centre with a root 0.20 L wide, or 0.35 L with a root 0.30 L (0.20 L arms as the entry asks read 0.000). The palm orb of the plain card stays in the danger colour",
     "EN93-2 with a cross-star of 0.40 L arms and 0.20 L roots reads 0.048, pass; 0.35 L arms and 0.30 L roots 0.070, pass; 0.30 L arms and 0.20 L roots 0.000, fail (MEASURED, %s)." % HD,
     'Show take 1 now, in place of take 2 (LR-B11). '),
    ('EN145-4', 'EN93-4', 'part 0.000, lost 0.032',
     "two stacked crystal crescents, each 0.40 L across, the upper turned against the lower (0.30 L as the entry asks reads 0.013). The ice shards of the Round 5 veteran stay, because the Round 5 picture is kept (LR-B8)",
     "EN93-4 with crescents 0.40 L across reads 0.067, pass; 0.30 L reads 0.013, fail (MEASURED, %s)." % HD, ''),
    ('EN146-3', 'EN94-3', 'part 0.000, lost 0.150',
     "an eight-point halberd head 0.65 L across with arm roots 0.18 L wide (0.25 L as the entry asks reads 0.000; 0.65 L with 0.12 L roots reads 0.039, inside the tie band). The LR70 gold rim is drawn by code (LR202)",
     "EN94-3 with an eight-point head 0.65 L across and 0.18 L roots reads 0.059, pass; 0.55 L with 0.18 L roots 0.031, fail (MEASURED, %s)." % HD, ''),
]
for pic, r5, reading, part, dproof, pre in heads:
    row(pic, B, 'generator new',
        pre + "Generator paints the new head alone, as a cut-out on a plain ground, nothing else: %s. Pass in: the Round 5 veteran %s for its look, and a black mask of the head's outline made by code (LR-B11: outline pass-ins are black masks). "
        "No size in L, px or percent is asked of the generator (LR229 (4)): code scales the painted head to the size above and lays it over the old head's end on the untouched Round 5 veteran %s. "
        "Must not change: every pixel of %s outside the replaced head." % (part, r5, r5, r5),
        VT + " Run with --replace round the old head, so the old head's own pixels may go.",
        VP + " This row's dummy: " + dproof,
        VW + ' A replaced head is painted larger than the head it replaces, so the same outline measure passes (LR-B1). Shown take under v2: %s (MEASURED, veteran_v2.md).' % reading,
        wave=2, flag='on the generator list')

row('EN146-1', B, 're-test',
    "No new picture. Take 2 reads part 0.055, lost_old 0.020 under v2: on the lost line and inside its tie band. Three blind readers see it beside the Round 5 veteran EN94-1 at game size and say whether the body changed. If they pass it, it stands. If not, it is made by code like the other veterans (hip chain loops cut from take 2, laid on EN94-1).",
    VT, VP + " This picture: part 0.055, lost_old 0.020 (MEASURED, veteran_v2.md). The readers' tick is owed.",
    VW + ' LR229 (2): a reading inside the tie band goes to three blind readers.', wave=1,
    flag='tie: lost_old 0.020 is inside 0.015 to 0.025; three blind readers')
row('EN146-2', B, 're-test',
    "No new picture. Take 2 reads part 0.036, lost_old 0.011 under v2: over the 0.035 line, inside the part tie band, under the 0.045 the lead asks. Three blind readers see it beside the Round 5 veteran EN94-2 at game size. If they do not tell the veteran, the outer hoop is made by code at 1.5 times the plain hoop on EN94-2 and sized to read 0.045 or more.",
    VT, VP + " This picture: part 0.036, lost_old 0.011 (MEASURED, veteran_v2.md). The readers' tick is owed.",
    VW + ' The decisions file names EN146-2 to be measured again under v2 and made by code if it misses. LR229 (2) for the tie.', wave=1,
    flag='tie: part 0.036 is inside 0.029 to 0.041; shown as pass in LANDED_11; three blind readers')
row('EN146-4', B, 'by code',
    "By code, no generator. Base: the untouched Round 5 veteran EN94-4. Part: a second chime bell on a short arm at the staff head, over open air (not hung below the first bell inside the outline), copied from the first bell by code. The triple halo stays as on the plain form. Size: see the flag; the dummy passes at 0.25 L across and clears 0.045 at 0.30 L.",
    VT, VP + " This row's dummy: EN94-4 with the second bell 0.25 L across reads 0.042, pass; 0.30 L reads 0.058, pass; 0.20 L reads 0.030 and fails (MEASURED, %s)." % PD,
    VW + ' LR-B7 (question 4, option a: the bell on a short arm at the staff head). Shown take 2 under v2: part 0.000, lost 0.001 (MEASURED).', wave=1,
    flag='needs ruling: LR-B7 says 0.20 L or more, but the dummy at 0.20 L fails (0.030) and 0.25 L reads 0.042, under the 0.045 the lead asks; 0.30 L reads 0.058. Which size? I would pick 0.30 L.')

# ---------------------------------------------------------------- the other bodies
row('EN96-1', B, 'by code',
    "By code on take 2, no generator. Darken the root basket only: rows 60% to 100% of the tight body, pixels of grey under 0.55, alpha 192 or more, by one factor: the mildest of 0.90, 0.80, 0.70 that reads 23 px clear of the tool's tie band. No stretch. Show it beside the undarkened take at game size on the amber patch and at 200%. If 0.70 does not reach the line, the line is wrong: both pictures go to the lead.",
    "Dark support at least 23 px per row, clear of the tie band, by the entry's tool; a reviewer ticks at game size and 200% that the weave still shows.",
    "owed: the line must still fail Round 5's Toadstool and pass the darkened take. " + PROOF_RULE,
    'Question 3 of the decisions file; LR-B10 (no stretch). Take 2 reads 20.0 px against 23 (MEASURED by the helper).', wave=1)
row('EN99-1_slab', B, 'generator new',
    "Generator paints one prop alone, as a cut-out with its shadow: the Boggart's stone slab. Proportions: 1.50 long, 1.00 tall, 0.40 thick; two spirals on one long face; a silver-birch-root grip on one short end, outside the slab's length. Look: the slab of AT136-1 take 1 moment 2, passed in. No size in L, px or percent is asked of the generator: code scales the cut-out to 1.50 by 1.00 by 0.40 L. One prop serves EN99-1, EN126-1 and AT136-1.",
    "By code on the cut-out after scaling: long face 1.50 L within 3% and 1.00 L tall within 3% at 96.4 px per L; two spirals counted on one face; grip outside the 1.50 L; danger_check.py passes; a reviewer ticks the look against AT136-1 take 1 m2.",
    "owed: no slab exists yet. The 0.76 to 0.86 face line it serves already fails Round 6 (0.427, MEASURED).",
    'Question 2 of the decisions file (one prop, painted once, placed by code; join as LR-B10); LR-S15.', wave=2, flag='on the generator list')
row('EN99-1', B, 'by code',
    "By code on take 2 after the slab exists: remove the painted stone, place the slab cut-out at card size (1.50 by 1.00 L) in the grip hand. Join as LR-B10: if the join shows at 200%, the generator repaints inside a mask round the hand and grip only, with the by-code picture passed in, and code restores every pixel outside the mask.",
    "Stone face 0.76 to 0.86 of body length by the entry's tool; body pixels outside the stone's box equal to take 2; a reviewer ticks the join at game size and 200%.",
    "owed: the face line fails take 2 (0.427, MEASURED) and must pass the by-code picture.",
    'Question 2; LR-B10 (a prop gripped by a body); LR-S15.', after='EN99-1_slab', wave=3,
    flag='may need one masked generator edit of the grip if the join shows at 200%')
row('EN99-1_plate1', PM, 'by code',
    "Plate made again by code from the fixed EN99-1. Nothing else changes.",
    "Same face line as EN99-1 (0.76 to 0.86) read on the plate.", "owed: follows EN99-1.",
    'The plate copies EN99-1 take 2 (280 px against 655.9 px = 0.427, MEASURED). Question 2.', after='EN99-1', wave=4)
row('EN126-1', B, 'waits',
    "Waits on EN99-1 (LR-B9). When EN99-1 passes: by code, the same slab cut-out placed at card size on the passed plain body, lower face 0.76 to 0.86 of body length, the two faces within the entry's ratio; join as LR-B10.",
    "Lower stone face 0.76 to 0.86 of body length; the two faces as the entry's line; body pixels outside the stone's box unchanged.",
    "owed: follows EN99-1.", 'LR-B9 (a body that follows a plain waits on the plain); question 2 (one slab prop).', after='EN99-1', wave=4)
row('EN100-2', B, 'by code',
    "By code on take 2, no generator: scale the whole figure so crown tip to ground is 212 px and pin the foot anchor to EN35-1's. No band is stretched (LR-B10). If crown or brooch is still over 4 px after that, this way is finished and the row comes back to the lead with the readings.",
    "Crown, brooch and foot anchors each within 4 px of EN35-1's after the fit; outline lines and the 10 by 12 glass patch run again and still pass.",
    "owed: run the anchor line on Round 5 EN35-3 (must report its old drift) and on the by-code picture.",
    'LR-B10 (no stretch); question 13. Take 2 drifts 8.45 to 11.69 px against a line of 4 (MEASURED).', wave=1,
    flag='if whole-figure scale does not reach 4 px, no second way is ruled: comes back to the lead')
row('EN100-1', B, 're-test',
    "No new picture. After EN100-2 is fixed, run lord_phase_check.py on take 2 against EN100-2's picked take (not EN35-3). The drift line stays 4 px; the reading of 4.17 px is a tie candidate and goes to three blind readers.",
    "Outline against EN100-2's picked take at most 0.64 and against EN35-1 at most 0.72; ground drift at most 4 px, a tie to three blind readers (LR229 (2)).",
    "owed in part: outline against the unfixed EN100-2 take reads 0.62 (MEASURED by the helper), against EN35-1 0.51 (STATED); the run against the fixed EN100-2 and on Round 5 is owed.",
    'Question 13: the reworded test is accepted, but the drift line stays 4 px (not 6).', after='EN100-2', wave=3,
    flag='tie candidate: drift 4.17 px against 4')
row('EN101-1', B, 're-test',
    "No new picture. Line (3) is reworded: at 96.4 px per L and 0.70 L, after a closing of the mask, count floor pixels enclosed by the halo. Prove it on Round 5 EN36-4 first (LR-B4). See the flag: the 3 by 3 closing as drafted does not pass the proof.",
    "At least 12 enclosed floor px after the closing at game size; lines (1) and (2) unchanged.",
    "NOT proved as worded: Round 5 EN36-4 reads 27 to 46 enclosed px with the 3 by 3 closing (31 at 66.5 to 68.5 px), so it passes the reworded line and the line is void under the proof rule. With a 5 by 5 closing EN36-4 reads 0 at 66.5 to 68.5 px (fails, as it must) and EN101-1 take 2 reads 92 to 110 (passes); take 1 reads 45 to 56. With 3 by 3, take 2 itself reads 0 to 116 across the same three sizes and filters, so 3 by 3 is not steady (MEASURED, rulings_drafter_bodies/proof/ring_scan.json).",
    'LR-B4 (prove on Round 5 EN36-4 first); question 13. Take 2 has 116 enclosed px with 3 by 3 (MEASURED).', wave=1,
    flag='needs ruling: the 3 by 3 line passes the old picture (EN36-4 reads 31), so it is void; a 5 by 5 closing fails EN36-4 (0) and passes take 2 (92 to 110). Use 5 by 5? I would pick 5 by 5 with the same 12 px line.')
row('EN102-3', B, 're-test',
    "No new picture. Tick (3) is reworded as drafted: the wing tips end behind the centre of the rear shoulder plate. Run the tick on take 2 and on Round 5 EN37-1.",
    "Tick as reworded, by code on reviewer marks: the leftmost wing pixel is left of the centre of the rear shoulder plate; IoU against EN37-1 still 0.70 or more.",
    "owed: the reworded tick must still fail the Round 5 picture and pass a by-code dummy with the wings lengthened.",
    "Question 13 (EN102-3's tick is reworded as drafted).", wave=1)
row('EN104-1', B, 'by code', OLD['EN104-1']['next'], OLD['EN104-1']['test'],
    "owed: the piece count must read five on take 1 (the fault) and three on the by-code picture.",
    "LR229 (4): a count and a cut are code's work. The entry asks exactly three arcs.", wave=1)
STRING = ("1.5 game px wide at 96.4 px per L (about 13 px on the full-size picture), pale, colour sampled from the body's own string, a dark edge a quarter of the width each side; painted string crossing floor erased by code first")
row('EN106-1', B, 'by code',
    "Show take 1, now take 2 (take 1 keeps the russet hood). By code on take 1, no generator: lay one string straight from the tagged upper bow tip to the lower tip, in front of the bow arm (rest pose), " + STRING + ". Lift tone by the mildest gamma of 0.95, 0.90, 0.85 that reaches 0.40. If 0.85 does not, join by code take 2's body under take 1's hood; a reviewer ticks the join at game size and 200%.",
    "String deviation from the straight line 0 px by construction; body_value.py body grey at least 0.40 on LA2; danger_check.py passes; hood still russet (tick).",
    "owed in part: take 2 reads 0.384; a gamma of 0.9 on take 2 gave 0.406 (MEASURED by the helper). Take 1's reading after the lift, and the line on Round 5 EN44-1, are owed.",
    'Question 5 and LR-B10 (strings by code); LR-B11 (shown take).', wave=1)
row('EN106-2', B, 'by code',
    "By code on take 2, no generator: lift tone by gamma 0.9. Measure camouflage with the log's box and a 2 px edge excluded (LR-B12).",
    "body_value.py body grey at least 0.50; camouflage at most 10% with the log box and 2 px edge excluded; danger_check.py passes.",
    "owed: LR-B12 asks that a Round 5 body known to be lost on its floor still fails the changed camouflage measure.",
    'LR-B12; LR229 (4). Take 2 reads grey 0.479 against 0.50 and camouflage 17.4% against 10% (MEASURED).', wave=1)
for pic in ('EN108-1', 'EN113-1', 'EN114-3'):
    row(pic, B, 're-test',
        "No new picture. Code scales the marked core box of the shown take to 1.60 L (band 1.50 to 1.70). The whole figure is not shrunk: its span is printed in L and written on the card as drawn. Marks on its strips are laid from the core's scale (LR-S14). The land's contact board at game size shows it beside its lord before the size is called final.",
        "Core box 1.50 to 1.70 L after scaling; whole-figure span printed in L; separation, danger and camouflage lines run again at the new scale.",
        "owed: the core line must still fail the Round 5 picture at its drawn scale and pass a by-code dummy scaled from the core.",
        'LR-B5 (question 1, option b: the core is held; a spread-winged Skylord is not shrunk).', wave=1,
        flag='the lead looks at the contact board before the size is final')
row('EN109-1', B, 'by code',
    "By code on take 2 first, no generator: boots, belt, helm and pole (marked boxes, the rust-brown only) lifted and greyed by one stated curve; whole body lifted by a gamma not under 0.85 with the lantern glow masked out; body set at 1.75 L (the hook then reads 2.219 L). If the lifted parts read as a wash at 200%: one generator edit with the by-code picture passed in as the tone guide, those four parts only, the rest restored by code.",
    "body_value.py body grey at least 0.40; camouflage at most 10%; hook at least 2.20 L; danger_check.py passes; a reviewer ticks at 200% that the lifted parts are not a wash.",
    "owed: readings after the by-code lift. Take 2 reads grey 0.318, camouflage 13.5%, hook 2.156 L (MEASURED).",
    'Question 5 of the decisions file (EN109-1 by code first).', wave=1,
    flag='fallback is one generator edit of four parts if the lift reads as a wash at 200%')
row('EN110-1', B, 'by code', OLD['EN110-1']['next'], OLD['EN110-1']['test'],
    "owed: the ground-line test must still fail take 2 (ball 56 px above the feet, MEASURED) and pass the by-code picture.",
    "LR229 (4): placing a part is code's work.", wave=1)
row('EN110-2', B, 'by code',
    "Show take 2, now take 1 (LR-B11). Add the ground shadow by code. Measure its core against its spread. Take 2 reads 0.4469 against a line of 0.45: a tie, so three blind readers see it beside the Roc-Chick at game size.",
    "boss_separation.py at least 0.45; a reading within 0.01 is a tie and goes to three blind readers; core 0.60 to 0.74 of the longest side; danger and camouflage lines run again on take 2.",
    "owed: the readers' tick. Take 2 reads 0.4469, take 1 0.365 (MEASURED).",
    'LR-B11 (EN110-2 shown take 2); LR229 (2).', wave=1, flag='tie: 0.4469 against 0.45; three blind readers')
row('EN112-1', B, 'by code',
    "By code on take 1, no generator: tag the upper horn tip, the nock in the draw hand and the lower horn tip; lay the string through the draw hand (a hand draws here), in front of the body, " + STRING + ".",
    OLD['EN112-1']['test'], "owed: the connected-path line must still fail take 1 (lower half missing) and pass the by-code picture.",
    'LR-B10 (strings by code between tagged anchors).', wave=1)
row('EN126-2', B, 'by code',
    "By code on take 1, no generator: cut the rear mask and move it 3 game px aft, leaving a 2 px tie to the hair; lay two strings from the upper tip through the draw hand to the lower tip, 2 game px apart away from the anchors, each " + STRING + ".",
    OLD['EN126-2']['test'], "owed: the two-path line must still fail take 1 and pass the by-code picture.",
    'LR-B10 (strings by code).', wave=1)
row('EN116-1', B, 'generator edit',
    "Code first builds the target outline: take 1's mask with the mantle wings cut back to knee width and swept to one side, run through lord_phase_check.py until it scores 0.60 or less. Then one generator edit of take 1 with that black shape passed in as the outline to fill. One change only: the mantle. Must not change: everything outside the mantle.",
    "lord_phase_check.py outline against Phase II at most 0.64 and against Phase I at most 0.72; ticks as now.",
    "owed: the tool already fails take 1 at 0.71 (MEASURED); the by-code mask is its dummy and must read 0.60 or less.",
    'LR-B11 (outline pass-ins are black masks); LR229 (4).', wave=2, flag='on the generator list')
WAITS = [
    ('EN117-1', 'EN106-1', "Waits on EN106-1. Then by code on the shown take, as EN106-1: rest pose, two strings straight from tip to tip, in front of the bow arm, each " + STRING + ". \"Via the draw hand\" is for the attack strip, not this body.",
     "Two string paths traceable tip to tip with a 2 by 8 px gap between them at game size; danger_check.py passes.", 'Question 6; LR-B10; LR-B9.', ''),
    ('EN120-2', 'EN110-1', 'Waits on EN110-1. Then: ' + clean(OLD['EN120-2']['next']), OLD['EN120-2']['test'], 'LR-B9; LR229 (4).', ''),
    ('EN122-2', 'EN112-1', "Waits on EN112-1. Then show take 1 (no stray line) and lay the lower string by code with the same three anchors and width as EN112-1, " + STRING + ", so both bodies carry the same string.",
     OLD['EN122-2']['test'], 'LR-B10; LR-B9.', ''),
    ('EN140-4', 'EN96-1', "Waits on EN96-1. Then one generator edit on the passed plain EN96-1: colours only, nothing of shape. After it, code darkens the basket by the same factor as EN96-1.",
     "Dark support at least 23 px per row as EN96-1; outline equal to the passed plain within the entry's line; danger_check.py passes.",
     'Question 3 (EN140-4 waits, then is an edit on the passed plain, colours only); LR-B9.', 'on the generator list (one edit, colours only, after EN96-1 passes)'),
    ('EN142-1', 'EN101-1', "Waits on EN101-1. Then by code as LR-B6 gives it, on the passed EN101-1, so the same body is kept.",
     "Same-body IoU against the passed EN101-1 at least 0.90; the entry's other lines unchanged.", 'LR-B6; LR-B9. Take 2 reads IoU 0.681 against 0.90 (MEASURED).', ''),
    ('EN119-1', 'EN108-1', "Waits on EN108-1 (its scale comes from EN108-1's core). Then no new picture: the count is reworded: in profile, three or more wing blades on the near side, the lowest smaller and ragged, with one 2 by 8 px floor slit.",
     OLD['EN119-1']['test'], 'LR-B9; LR-B5; question 13 (reworded test accepted on the proof rule).', ''),
]
for pic, dep, nx, ts, wy, fl in WAITS:
    row(pic, B, 'waits', nx, ts, 'owed: follows ' + dep + '. ' + PROOF_RULE, wy, after=dep, wave=3, flag=fl)
row('EN122-1', B, 'by code', OLD['EN122-1']['next'], OLD['EN122-1']['test'],
    "owed: the channel line must still fail take 2 and pass the by-code picture.", "LR229 (4): a 2 px channel is code's work.", wave=1)
row('EN127-2', B, 'join',
    "Join by code, no generator: take 2 as base; paste the saddle coffer from take 1 (line the two up on the rider's outline first); thicken the chain to 1.5 game px and close it to the rear saddle ring. A reviewer ticks the join at game size and 200%.",
    clean(OLD['EN127-2']['test']) + " A reviewer ticks the join at game size and 200%.",
    "owed: the two-coffer and chain lines must still fail take 2 and pass the join.", 'LR229 (4); LR-B10 (a join is ticked at game size and 200%).', wave=1)
row('EN129-1', B, 're-test', 'No new picture. ' + clean(OLD['EN129-1']['next']), OLD['EN129-1']['test'],
    "owed: the outline test must still fail the Round 5 picture and pass a by-code dummy of the wider ring cluster.",
    'Question 13 (reworded test accepted on the proof rule).', wave=1)
row('LB10-2', B, 're-test', 'No new picture. ' + clean(OLD['LB10-2']['next']), OLD['LB10-2']['test'],
    "owed: the share test must still fail the Round 5 picture and pass a by-code dummy.",
    'Question 13 (reworded test accepted on the proof rule).', wave=1)
row('EN136-2', B, 'by code', OLD['EN136-2']['next'], OLD['EN136-2']['test'],
    "owed: pair_grey stays 38.5% by construction on EN84-4 (STATED by the helper); the run is owed.",
    "LR229 (4): a recolour inside a box is code's work. Take 2 reads 33.7% against 34.6% (MEASURED).", wave=1)
row('MO16-1', B, 'stands',
    "No new picture. MO16-1 stands in the record as the retained second picture; the White Hart is MO15-1, the first take. Kit boxes per mount go to the six-place tool; each of the nine mounts gets one full-stack picture before its mutation pictures are called done.",
    "None on MO16-1 itself. MO15-1 carries the White Hart's tests.", "proved by ruling: LR233 names MO15-1.",
    'LR233 (the White Hart is the first take, MO15-1); LR225 (a tie). MO16-1 take 1 reads 0.3995 against 0.400 (MEASURED): a tie.', wave=1,
    flag='the verdict of MO16-1 itself (fault at 0.3995, a tie) is left as written; LR233 makes it moot')
