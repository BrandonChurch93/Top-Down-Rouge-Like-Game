# Part of build_v2.py: strips, plates and marks, cues. Runs in build_v2.py's namespace.

S17T = ("By code on the picture with the card-size mark laid from the painted start along the painted bearing: the body (the contact point the entry names) within 0.5 L of where the card puts it, "
        "0.25 L where the card gives two decimals. Then the entry's own ticks.")
S17P = "owed: the 0.5 L line is run on the Round 5 moment (must still report the old fault) and on a by-code dummy with the body's matte moved to the card's place (must pass)."
S17W = ('LR-S17 with LR-S13 (was M5); LR-S5 and LR-S20 as amended: no picture carries the words "not to scale"; a body over tolerance goes back under M5, and after two failures its matte is moved by code (LR229 (4)).')
for pic in ('AT116-1_m2', 'AT116-1_m3', 'AT100-4_m8', 'AT151-1_m3', 'AT162-3_m1', 'AT162-3_m2', 'AT132-2_m1a', 'AT132-2_m1b'):
    row(pic, S, 're-test',
        "No new picture. Lay the mark at the card's numbers by code, then measure the body against the card's place with the 0.5 L line (0.25 L where the card gives two decimals) in place of the entry's pixel line. "
        "If it passes, it stands. If it fails, it goes back under M5: an edit on the picture that already carries the card-size marks, body only; after two failures the body's matte is moved by code.",
        S17T, S17P, S17W, wave=1,
        flag='if the re-test fails this row moves to the generator list (edit under M5)')
for pic in ('AT123-1_m1a', 'AT123-1_m1b', 'AT126-1_m1a', 'AT126-1_m1b'):
    row(pic, S, 'by code',
        "By code, no generator: lay the card-size lanes on the moment as on m1. Spent lanes are not drawn; the struck lane is live (LR-S12, LR-S18). Then the entry's one-reviewer tick with the lanes on.",
        "Lead paw or mouth contact within 0.5 L of the end of its lane (LR-S17); one reviewer ticks three different lanes in order with the lanes on. If the paw misses, the row goes back under M5.",
        S17P, 'LR-S12 and LR-S18 (spent lanes not drawn); LR-S17. The blind sort of five moments (2 of 3 readers exact) gives way to the one-reviewer tick the entry names.', wave=1)
row('AT133-1_m4', S, 'by code',
    "Fix in the record, no new picture: show take 1, now take 2. The head-top line is struck from the test.",
    OLD['AT133-1_m4']['test'], "owed: the blind sort by three readers is run on take 1.",
    'LR-S19 (question 6); the shown-take rule holds for strips (L9, LR-B11).', wave=1)
for pic in ('AT136-1_m1', 'AT136-1_m2', 'AT136-1_m3', 'AT136-1_m4'):
    row(pic, S, 'by code',
        "By code on take 2 after the slab prop exists and EN99-1 has proved the join: keep the body; remove the painted stone; place the slab cut-out at 1.50 L on the kit spot; lay the lee from it. Join as LR-B10: if the join shows at 200%, a masked generator repaint of hand and grip only.",
        "Slab's ground width 1.50 L within 3% at the strip's px per L; lee width equals slab width within 5 px; body pixels outside the stone's box unchanged from take 2; a reviewer ticks the join at game size and 200%.",
        "owed: follows the slab. The face line fails every moment now (0.179 to 0.731 against 0.729, MEASURED).",
        'LR-S15 with the join method of LR-B10; question 2 (one slab prop).', after='EN99-1', wave=4)
BORDER = {'AT168-1_m1a': '2.69', 'AT170-1_m2': '2.22', 'AT170-1_m2a': '3.65', 'AT170-1_m3': '2.72', 'AT171-1_m1a': '2.34',
          'AT171-1_m3': '2.24', 'AT172-1_m2a': '2.86', 'AT173-1_m2a': '2.27', 'AT175-1_m4': '1.84'}
BT = ('Place test of LR226 (6): outer border, both pictures blurred 25 px, marks masked, at most 9 of 255. Added lines: the body\'s torso length within 10% of the reference moment\'s at the same px per L; '
      'a reviewer ticks "same floor painting, same view". Then the entry\'s own body ticks.')
BP = ("owed: the exact 25 px test has not been run. The helper read %s of 255 at a 12 px blur with the reference's marks masked (MEASURED, faults_strips_b); a wrong view (AT175-1_m1 take 1) read 17.9 on the same measure. "
      "The torso line and the tick are owed.")
for pic, val in BORDER.items():
    nx = ("No new picture. The pixel border line gives way to the place test of LR226 (6) with its two added lines (torso within 10%; a reviewer's tick of same floor painting, same view). If all pass, the moment stands.")
    route = 're-test'
    if pic == 'AT170-1_m2':
        nx += ' The strip stands at 3:2: a strip has no shape rule and its size is written on the tile (question 8).'
    if pic == 'AT171-1_m1a':
        nx += ' The missing active lane is laid by code as the mark copy AT171-1_m1a_c (NW to SE lane outlined, leading 1.8 L live, NE to SW lane pale).'
        route = 'by code'
    row(pic, S, route, nx, BT, BP % val, 'LR226 (6) with the lines the decisions file adds to it and to LR-S27.', wave=1,
        flag='a fail on the torso line or the tick sends it back as an edit on the Round 5 markless floor (then it joins the generator list)')
row('AT175-1_m1', S, 'by code',
    "Fix in the record, no new picture: show AT175-1_m1r take 2 (already passed) as m1; take take 1 off the page.",
    OLD['AT175-1_m1']['test'], "proved in part: AT175-1_m1r take 2 reads 8.81 of 255 against AT85-1 m1 (MEASURED by the helper); take 1 read 14.04 on the blurred measure and fails.",
    'LR226 (6); the shown-take rule holds for strips (L9, LR-B11).', wave=1)
row('AT172-2_m3', S, 'generator edit',
    "One generator edit of AT82-2 m1 (Round 5), not a fresh draw: the sceptre in the hand on the right side of the picture, the left hand empty, both halo rings nested, every pink line gone. Must not change: floor, view, body size, everything but the sceptre hand and the halos. Marks are laid by code after.",
    "A reviewer ticks on a crop beside m1: sceptre in the hand on the right side of the picture, two nested halos, 0 danger-window pixels. " + BT,
    "owed.", 'LR226 (6) settles the border line; the picture is still wrong (the sceptre changed hands). LR229 (4).', wave=2, flag='on the generator list')
row('AT111-1_m4', S, 'stands',
    "No new picture. Passes under the place test of LR226 (6): 5.20 of 255 against a line of 9. The torso line and the reviewer's tick of the added lines are run to close it.",
    BT, "proved in part: 5.20 of 255 (MEASURED, faults_strips_a); torso line and tick owed.",
    'LR226 (6): the decisions file says AT111-1_m4 passes.', wave=1, flag='verdict change: fault to pass')
for pic in ('AT108-3_m5', 'AT108-3_m10'):
    row(pic, S, 'generator edit',
        "One generator edit on the Round 5 AT16-3 m12 picture with its marks removed (the markless floor): the gargoyle in this moment's pose on that floor, at the strip's own body size (the strip's Round 5 gargoyle is passed in as the size and look guide). Must not change: the floor painting, the view. Marks are laid by code after. No size in L, px or percent is asked of the generator.",
        BT, "owed. The added torso line already fails the shown take: the gargoyle is about 1.9 times the strip's size on a new floor (MEASURED by the helper).",
        'LR226 (6) with the added lines and LR-S27: the blurred place test is blind on plain grass (a different floor painting read 4.84 against a same-strip control of 2.81), so the torso line and the tick are added.', wave=2, flag='on the generator list')
row('AT111-1_m5', S, 'generator edit',
    "One generator edit of take 1 with the Battering Rammer cut-out (EN3-5) passed in: the helpers are that body, not four-legged beasts. Must not change: floor, view, the lord. Halberd line as reworded: the butt on the ground puts the head above the crest.",
    "Reviewer ticks: each helper reads as the Battering Rammer beside its cut-out; halberd butt on the ground and head above the crest. " + BT,
    "owed.", 'Decisions file, new from faults_strips_a: AT111-1_m5 goes back as an edit of take 1; the halberd line is reworded.', wave=2, flag='on the generator list')
row('AT156-2_m3', S, 'generator edit',
    "After EN100-1 stands: one generator edit with the picked Phase II cut-out (EN100-1) as image 1, held still. Asked: only the m2 floor and shadow under it, and the train lifted so two veil hems show with floor between them. Must not change: the body's outline and size.",
    OLD['AT156-2_m3']['test'], "owed.", 'LR229 (4); LR-B9 (waits on the body it shows).', after='EN100-1', wave=4, flag='on the generator list')
for pic in ('AT163-2_m1', 'AT163-2_m2', 'AT165-2_m1', 'AT165-2_m2', 'AT167-2_m1', 'AT167-2_m2', 'AT169-2_m1'):
    row(pic, PM, 'by code',
        'By code, no generator. Cover first: if the card-size mark laid by code covers the old one, lay it and stop. If not, remove all of the old mark: mask = the old footprint widened 8 px, less the body matte, running under the shadow; fill from the clean-floor take already drawn; outside the mask equal to Round 5; all or nothing. No picture carries the words "not to scale".',
        OLD['AT163-2_m1']['test'], "owed: the leftover count must read the recorded pixels on the shown take and 0 on the by-code picture.",
        'LR226 (3) (old mark wholly gone); LR-S5 as amended.', wave=1)
row('AT152-3_m2_c', PM, 'generator edit',
    "One generator edit: paint back the bare stone floor of Round 5 AT152-3 m2 where the old magenta block stands beside the cape, inside a mask over that block only. Code restores every pixel outside the mask and lays the warning cone again at the card's numbers.",
    "By code: 0 danger-window pixels outside card-named sources; outside the mask equal to the Round 5 moment (MAE at most 6 of 255); a reviewer ticks at 200% that no patch shows.",
    "owed.", 'LR226 (3): old mark not wholly gone.', wave=2, flag='on the generator list')
row('AT152-3_m3_c', PM, 'by code',
    "By code first, no generator: the red strip under the lance shaft is filled from the Round 5 m4 donor floor inside a mask that runs under the shadow; all or nothing. If the fill shows at 200%, one generator edit inside that mask.",
    "By code: 0 danger-window pixels outside card-named sources; outside the mask equal to the Round 5 moment; a reviewer ticks at 200%.",
    "owed.", 'LR226 (3): old mark not wholly gone.', wave=1, flag='fallback is one masked generator edit if the by-code fill shows at 200%')
row('AT96-3_m4_c', PM, 'generator edit',
    "One generator edit: paint back the floor of m4 where the 212 px stub by the glob's shadow and the 138 px strand of the old line stand, inside a mask over those two only. Code restores every pixel outside the mask and lays the disc again by code.",
    "By code: 0 pixels of the old line left; outside the mask equal to the base moment; a reviewer ticks at 200%.",
    "owed.", 'LR226 (3): old mark not wholly gone.', wave=2, flag='on the generator list')
row('AT96-2_plate1', PM, 'by code', OLD['AT96-2_plate1']['next'], OLD['AT96-2_plate1']['test'],
    "owed: three whole bolts must count on the rerun; two count now (STATED).", 'LR229 (4): a by-code plate is run again, not drawn.', wave=1)

# ---- verdict changes the decisions file names (shown as pass in LANDED_11)
for pic in ('AT169-1_m1_c', 'AT169-1_m1a_c', 'AT169-1_m2_c'):
    row(pic, PM, 'by code',
        "By code, no generator: the mark copy is laid again with the kit numbers of LR-S4, its scale taken from the body in the picture (LR-S1), from the painted start along the painted bearing.",
        "Every size the card gives (length, width, radius, angle) within 5% at the scale read from the body (the line the strip entries carry, LR-S5); danger_check.py as the entry has it.",
        "owed.", 'LR-S1 (scale from the body); LR-S4 (kit numbers).', wave=1, flag=VC)
for pic in ('AT178-3_m3', 'AT178-3_m4'):
    row(pic, S, 'generator edit',
        "One generator edit of the shown take: the second stone hangs in the air until K5, as the card has it; nothing else. Must not change: floor, view, body, the first stone. Marks are laid by code after.",
        "A reviewer ticks against the card's beats: the second stone is still in the air in this moment. " + BT,
        "owed.", 'LR-S2 (the second stone hangs till K5).', wave=2, flag=VC + '; on the generator list')
row('AT132-1_m3', PM, 'by code',
    "By code, no generator: the caption of moment 3 is printed again with the time the card gives (LR-S4). No caption is printed again before the whole of caption-times.md has been checked against the cards (a helper does it).",
    "Caption time equals the card's time to the digit; caption text as the strip template sets it.",
    "owed: waits on the helper's check of caption-times.md.", "LR-S4 with the lead's addition.", wave=1,
    flag='needs check: which picture name carries this caption is UNKNOWN to me (AT132-1_m3 is my reading of the draft)')
row('AT112-2_plate1', PM, 'by code',
    "By code, no generator: the plate is laid again with fills at 26.7% and 53.3%.", "Fill fractions 26.7% and 53.3% of the lane length, each within 5% (LR-S5's line).",
    "owed.", 'LR-S7.', wave=1, flag=VC)
for pic, f in (('AT93-2_m1_c', '0'), ('AT93-2_m2_c', '26.7%'), ('AT93-2_m3_c', '53.3%')):
    row(pic, PM, 'by code', "By code, no generator: the mark copy is laid again with the fill at %s." % f,
        "Fill fraction %s of the lane length, within 5%% (LR-S5's line)." % f, "owed.", 'LR-S8.', wave=1, flag=VC)
for pic in ('AT93-2_m4_c', 'AT93-2_m5_c', 'AT122-2_m1_c', 'AT122-2_m2_c', 'AT143-3_m2_c'):
    row(pic, PM, 're-test', "No new picture. The mark copy is scored again with its scale taken as LR-S14 gives it. If the mark is off the card's size at that scale, it is laid again by code.",
        "Every size the card gives within 5% at the scale of LR-S14 (the line the strip entries carry, LR-S5).", "owed.", 'LR-S14.', wave=1, flag=VC)
for pic in ('AT108-3_plate1', 'AT108-3_plate2'):
    row(pic, PM, 'by code', "By code, no generator: the plate's fills are laid again at the fractions of LR-S8.",
        "Fill fractions as LR-S8, each within 5% (LR-S5's line).", "owed.", 'LR-S8.', wave=1,
        flag=VC + '; needs check: which of the two plates holds which tell is UNKNOWN to me')
GATE = ['AT151-1_plate1', 'AT151-3_plate1', 'AT152-1_plate1', 'AT152-2_plate1', 'AT152-3_plate1', 'AT153-1_plate1',
        'AT157-1_plate1', 'AT157-2_plate1', 'AT157-3_plate1', 'AT157-4_plate1', 'AT158-1_plate1', 'AT158-2_plate1', 'AT158-3_plate1', 'AT159-1_plate1']
S9 = ['AT141-1_plate1', 'AT151-1_plate1', 'AT151-1_m2', 'AT157-1_plate1']
for pic in sorted(set(GATE + S9)):
    parts, why, tests = [], [], []
    if pic in S9:
        parts.append('the mark is laid again at 0.7 L')
        why.append('LR-S9 (0.7 L)')
        tests.append("mark size 0.7 L within 5% at the picture's scale (LR-S5's line)")
    if pic in GATE:
        parts.append('if the plate draws the gate at the bottom it is mirrored top to bottom, so the gate is at the top of the screen, the back at the bottom and the gate line straight up and down; if it shows no gate-relative mark nothing changes')
        why.append('LR-S10 (the gate is at the top)')
        tests.append("gate at the top, back at the bottom, gate line straight up and down; the plate's own checks run again")
    t = '; '.join(tests)
    row(pic, S if pic == 'AT151-1_m2' else PM, 'by code', 'By code, no generator: ' + '; '.join(parts) + '.', t[0].upper() + t[1:] + '.',
        "owed.", '; '.join(why) + '.', wave=1,
        flag=VC + ('; needs check: whether this plate shows a gate-relative mark is UNKNOWN to me' if pic in GATE else ''))
row('AT93-1_m6', S, 'by code',
    "By code first, no generator: check whether the card-size cone laid by code covers the painted faint cone (LR228 (3)(i)). If it does, lay it and stop. If not, the painted cone is removed and the cone laid by code; where no clean floor exists to fill from, one masked generator edit paints the floor back.",
    "By code: no painted cone pixels outside the by-code cone; cone at the card's numbers within 5% (LR-S5's line); a reviewer ticks at 200%.",
    "owed.", 'LR-S13 (a mark is never painted; the cone is laid by code).', wave=1,
    flag=VC + '; fallback is one masked generator edit if the overlay does not cover the painted cone')
S16 = {'AT142-2': 1, 'AT143-1': 1, 'AT144-1': 1, 'AT145-1': 2, 'AT145-2': 4, 'AT146-1': 4, 'AT146-2': 5, 'AT147-1': 4,
       'AT148-1': 1, 'AT148-2': 3, 'AT149-1': 1, 'AT149-2': 1, 'AT150-1': 1}
for t, n in S16.items():
    for i in range(1, n + 1):
        row('%s_plate%d' % (t, i), PM, 'by code',
            "By code, no generator: the arena plate is made again to LR164 at its true proportions. The squashed plate is retired, not kept as a look reference.",
            "Plate proportions as LR164; every mark at the card's numbers within 5% at the plate's px per L (LR-S5's line).",
            "owed.", 'LR-S16 (the squashed plates are remade and retired).', wave=1, flag=VC)
row('AT140-2_plate1', PM, 'by code',
    "By code, no generator: a new plate for AT140-2 with the lane at the card's 4.80 L, as drafted.",
    "Lane 4.80 L within 5% at the plate's px per L (LR-S5's line).", "owed.", 'LR-S5 and LR-S20 as amended (AT140-2 gets its by-code plate).', wave=1)
row('AT140-2_m1', S, 'by code',
    "By code, no generator: the mark on moment 1 is laid again with the lane at 4.80 L from the painted start along the painted bearing.",
    "Lane 4.80 L within 5% (LR-S5's line); start and bearing equal to the painted ones.", "owed.", 'LR-S5 and LR-S20 as amended.', wave=1, flag=VC)
row('AT140-2_m2', S, 'generator edit',
    "After AT140-2_m1 carries the 4.80 L lane: one generator edit under M5 on that marked picture: the body at its landing on the end of the lane; body only. Must not change: floor, view, the marks. If it fails twice, the body's matte is moved by code.",
    S17T, S17P, S17W + " The decisions file: AT140-2's landing moment goes back.", after='AT140-2_m1', wave=3, flag=VC + '; on the generator list')
for pic in ('AT135-1_m2b', 'AT140-1_m2b'):
    row(pic, S, 're-test',
        "No new picture. The third lunge is measured: painted 3.3 L against the card's 2.25 L (STATED by the strips draft). With the card-size mark laid, the body's place is read against the card's; over tolerance (0.25 L, the card gives two decimals) it goes back under M5.",
        S17T, S17P, S17W, wave=1,
        flag=VC + '; needs check: which moment shows the third lunge is UNKNOWN to me (m2b is my reading); if it fails this row moves to the generator list')

# ---------------------------------------------------------------- cues
CUES = [
    ('PR15-4', 'the dig swirl', 'a swirl of turned earth, round, with no rim and no danger colour', '3.00 L across'),
    ('PR15-5', 'the downdraft', 'a fan of pressed grass and dust, a wedge of 60 degrees', '4.00 L long, 60 degrees'),
    ('PR17-2', 'the heat wedge', 'a pale shimmer wedge of heat, no danger colour', 'a 20 degree wedge reaching the wall'),
    ('PR17-5', 'the Marshal aura', 'a ring of separated segments with a pennant, neutral', '6.00 L across'),
    ('PR19-4', 'the Horse-Thief shadow', 'a soft-edged dark shadow with no rim loop', '3.00 by 1.00 L'),
    ('PR20-6', 'the Watch hand', 'one inlaid hand through the centre, wall to wall, no orb and no end glow', '12.00 L long'),
]
BOARD_OF = {'PR15': 'PL-PR15', 'PR17': 'PL-PR17', 'PR19': 'PL-PR19', 'PR20': 'PL-PR20'}
for pic, name, look, size in CUES:
    row(pic, C, 'generator new',
        "Generator paints one cue alone, as a cut-out on a plain ground: %s: %s. Pass in the board %s for the land's look. No size in L, px or percent is asked of the generator: code scales the cut-out to %s (sizes from BALANCE-feel) and lays it on the board."
        % (name, look, BOARD_OF[pic[:4]], size),
        "On a scene crop at game size, three fresh readers sort danger from neutral: this cue is marked as danger by none. By code after scaling: size %s within 2 px at 96.4 px per L; danger_check.py finds 0 danger-window pixels on it." % size,
        "owed. The 1.5:1 to 2.5:1 contrast band is not used to judge until its pilot is read (LR-S23): three cues at 1.5, 2.0 and 2.5 on the palest and the darkest floor, three fresh readers on scene crops.",
        'LR-S24 (the six neutral cues are painted alone as cut-outs and laid by code); LR-S23 (was M6).', wave=2, flag='on the generator list')
BOARDS = [
    ('PL-PR15', 'PR15-4, PR15-5', "The dig swirl and the downdraft are replaced by the new cut-outs. The PR15-2 tether is joined in by code from take 2."),
    ('PL-PR17', 'PR17-2, PR17-5', "The heat wedge and the Marshal aura are replaced by the new cut-outs."),
    ('PL-PR19', 'PR19-4', "The two striped patches of take 1 stay as they are (the naming line is struck: one hazard, the striped patch, at two sizes). The Horse-Thief shadow is replaced by the new cut-out."),
    ('PL-PR20', 'PR20-6', "The Watch hand is replaced by the new cut-out. The Dawn Compass is take 1's inlay with its dark outline removed by code."),
]
for pic, dep, what in BOARDS:
    for suffix in ('', '_plate1'):
        row(pic + suffix, C, 'by code',
            ('The board is composed again by code after its cut-outs exist. ' if not suffix else 'The plate is made again by code from the recomposed board. ') + what + ' Every other cue on the board stays as shown.',
            "Reading test on a scene crop, three fresh readers: danger sort 3 of 3 (only the card's danger cues marked); each neutral cue marked by none; sizes within 2 px and 1 degree of the card's numbers.",
            "owed. The contrast band is not used until its pilot is read (LR-S23).",
            'LR-S24; LR-S23; LR-S25 for the striped patches.', after=dep if not suffix else pic, wave=3 if not suffix else 4)
for pic in ('PL-PR21', 'PL-PR21_plate1'):
    row(pic, C, 'stands',
        "No new picture. Take 2 stands on the danger sort. The naming of the two patches is struck: both are one hazard, the striped patch, dressed by its land (gold sparks, gilt nails).",
        "Danger sort 3 of 3 in greyscale; six posts counted by 3 of 3; sizes within 2 px and 1 degree. No naming line.",
        'proved in part: the reader sorted only the two danger patches (STATED by the helper); both patches are "the striped patch" on the card (MEASURED by Project Planner, boss-cards/LA8-dawnreach-terrace.md lines 80 and 192).',
        'LR-S25 (question 7).', wave=1, flag='verdict change: fault to pass')
