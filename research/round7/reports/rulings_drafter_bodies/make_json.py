#!/usr/bin/env python3
"""Builds entry_changes.json and verdict_changes.json for the bodies rulings and checks them.
Checks: every `old` is in that field of that entry in references/ROUND6-ENTRIES.json (read only);
every pic and take is in /tmp/LANDED_11.json or second_pass_assembler/fixes.json."""
import json, sys
ENT = '/home/user/workspace/tdr_r6/references/ROUND6-ENTRIES.json'
E = {e['new']: e for e in json.load(open(ENT))}
C = []
def ch(entry, field, old, new, ruling, note, proof=None):
    d = {'entry': entry, 'field': field, 'old': old, 'new': new, 'ruling': ruling, 'note': note}
    if proof: d['proof'] = 'owed'; d['proof_to_run'] = proof
    C.append(d)

V2 = 'research/round7/reports/faults_bodies_c/veteran_check_v2.py'
VET = {'EN144-1': ('EN92-2', 'EN3-2'), 'EN144-2': ('EN92-3', 'EN22-1'), 'EN144-3': ('EN92-4', 'EN22-2'), 'EN144-4': ('EN92-6', 'EN23-2'),
       'EN145-1': ('EN93-1', 'EN24-1'), 'EN145-2': ('EN93-2', 'EN24-2'), 'EN145-3': ('EN93-3', 'EN25-1'), 'EN145-4': ('EN93-4', 'EN25-2'),
       'EN145-5': ('EN93-5', 'EN26-1'), 'EN145-6': ('EN93-6', 'EN26-2'), 'EN146-1': ('EN94-1', 'EN32-1'), 'EN146-2': ('EN94-2', 'EN32-2'),
       'EN146-3': ('EN94-3', 'EN38-1'), 'EN146-4': ('EN94-4', 'EN38-2')}
REPL = ('EN145-2', 'EN145-4', 'EN146-3')
HEIGHT = {'EN145-2': '1.58 L tall (1.53 L at the floor, 1.63 L at the ceiling) against 1.35 L on the Round 5 picture', 'EN145-4': '1.35 L tall (1.43 L at the ceiling) against 0.99 L tall and 1.35 L wide on the Round 5 picture',
          'EN146-3': '1.60 L tall (1.56 L to 1.66 L) against 1.35 L on the Round 5 picture'}
HEIGHT = {k: (v, s) for (k, v), s in zip(HEIGHT.items(), ('strip AT181-2', 'strip AT181-4', 'strip AT182-2'))}
NODUMMY = {'EN144-1': 'second chain', 'EN144-4': 'crossbar with two bells', 'EN145-6': 'spoke halo', 'EN146-1': 'chain loops at the hips', 'EN146-2': 'outer hoop'}
for en, (vet, plain) in VET.items():
    rep = ', with --replace and the box drawn round the old head on the Round 5 picture' if en in REPL else ''
    proof = None
    if en in NODUMMY:
        proof = 'No by-code dummy of the %s exists yet. Lay a flat shape of the card size on the untouched Round 5 %s and run %s PLAIN DUMMY --frame %s; the card size stands only if part reads 0.045 or more. The untouched Round 5 %s already reads 0.000 (prove_v2.json).' % (NODUMMY[en], vet, V2, vet, vet)
    ch(en, 'test',
       'research/round6/tools/veteran_check.py %s cut-out vs the new %s cut-out at 130 px long side: part >= 0.035 and added >= lost (MEASURED by script)' % (plain, vet),
       '%s %s cut-out vs the by-code %s picture, with --frame the untouched Round 5 %s cut-out%s: part >= 0.035 (the connected pieces more than 2 px outside the plain mask, each at least 0.005 of the plain area, summed) and lost_old <= 0.02; a part of 0.029 to 0.041 or a lost_old of 0.015 to 0.025 is a tie; the part is sized on a by-code dummy to read 0.045 or more before it is laid (MEASURED by script)' % (V2, plain, vet, vet, rep),
       'LR-B1', 'Version 2 of the veteran test: frame held, pieces summed, loss line 0.02; added >= lost is dropped.', proof)
    ch(en, 'pass_in', '%s clean cut-out (plain form, for outline)' % plain,
       '%s outline as a black mask on a transparent ground (plain form, for outline only; no paint is passed)' % plain,
       'LR-B11', 'A painted plain cut-out leaked the plain colours into EN145-2 take 2 (robe 25.1% blue).')
    if en in REPL:
        ch(en, 'keep', 'the 1.35 L size', "the body at its plain elite's 1.35 L, read on the box of the untouched Round 5 %s (saved beside the tile), never on the new figure's long side; the longer staff and the new head stand outside that size, and the whole figure's height is printed on the tile in L" % vet,
           'LR-B1', 'With the target sizes the flat dummies stand %s (proof/head_sizes.json). The veteran test takes its scale from the Round 5 veteran, so it does not read that height; a plate or strip that takes px per L from this body takes it from the saved box (%s carries it).' % HEIGHT[en])
        ch(en, 'change', 'Nothing else is repainted.',
           "Made by code: the untouched Round 5 %s cut-out is kept pixel for pixel outside the old head's marked box; inside that box the old head is erased; the new head is painted alone on its added length of staff and laid by code so that the staff joins the old staff where the old head sat. Nothing else is repainted." % vet,
           'LR-B19', 'The way changes from generator edit to by code. A replaced head is replaced: the old head is not kept under the new one.')
    else:
        ch(en, 'keep', 'the 1.35 L size', "the body at its plain elite's 1.35 L, the added part lying outside that size",
           'LR-B19', 'The body is never shrunk to fit the part inside 1.35 L.')
        ch(en, 'change', 'Nothing else is repainted.',
           'Made by code: the untouched Round 5 %s cut-out is kept pixel for pixel; the part is cut from a Round 6 take or painted alone and laid by code at the size its dummy proves, under the body where it rises from behind it and over it where it replaces an end. Nothing else is repainted.' % vet,
           'LR-B19', 'The way changes from generator edit to by code.')

ch('EN144-2', 'change', 'rising at least 0.15 L above the plain back line', 'each rising at least 0.20 L above the plain back line on a root at least 0.10 L wide',
   'LR-B1', 'Dummy: 0.15 L reads 0.023; 0.20 L with 0.10 L roots reads 0.051 (faults_bodies_c prove_v2.json).')
ch('EN144-3', 'change', 'each fork at least 0.15 L long (PROPOSAL)', 'each fork at least 0.15 L long past the hex stone on a root at least 0.08 L wide (PROPOSAL)',
   'LR-B1', 'Dummy: root 0.05 L reads 0.030; root 0.08 L reads 0.050 (proof/part_dummies.json).')
ch('EN145-1', 'change', 'about 0.25 L long', 'at least 0.35 L long past the shell edge on a root at least 0.14 L wide',
   'LR-B1', 'Dummy: 0.25 L reads 0.022 to 0.031; 0.30 L root 0.14 L reads 0.039 (tie band); 0.35 L root 0.14 L reads 0.048 (proof/part_dummies.json).')
ch('EN145-2', 'change', 'each arm at least 0.20 L, wider than the plain sunburst', "the star 0.40 L across (not under 0.35 L, not over 0.45 L), standing on a staff drawn 0.15 L longer than the Round 5 veteran's, clear above the figure; the old sunburst head goes",
   'LR-B1', 'Flat dummy by code, old head erased, staff 0.15 L longer, read with --replace (proof/head_variants.json): part 0.033 at 0.30 L, 0.054 at 0.35 L, 0.077 at 0.40 L, 0.104 at 0.45 L; lost_old 0.000. The sizes are what the entry asks for; the pass line stays 0.035. The dummies prove the sizes, not the look.')
ch('EN145-4', 'change', 'about 0.30 L across', "each 0.30 L across (not under 0.30 L, not over 0.35 L), standing on a staff drawn 0.10 L longer than the Round 5 veteran's, clear of the body; the old staff head goes",
   'LR-B1', 'Flat dummy by code, old head erased, staff 0.10 L longer, read with --replace (proof/head_variants.json): part 0.122 at 0.30 L, 0.170 at 0.35 L; lost_old 0.000. Smaller than 0.30 L was not measured, so 0.30 L is also the floor. The dummies prove the sizes, not the look.')
ch('EN146-3', 'change', 'making an eight-point head at least 0.25 L across', "making an eight-point head 0.45 L across (not under 0.40 L, not over 0.50 L) on a staff drawn 0.15 L longer than the Round 5 veteran's, its points standing clear of the helm's horns",
   'LR-B1', 'Flat dummy by code, old head erased, staff 0.15 L longer, read with --replace (proof/head_variants.json): part 0.027 at 0.35 L, 0.047 at 0.40 L, 0.070 at 0.45 L, 0.096 at 0.50 L; lost_old 0.000. This head has the least room; the dummy clears the helm and shoulder by 0.14 L (proof/head_sizes.json). The dummies prove the sizes, not the look.')
ch('EN146-4', 'change', 'hung below the first on the chime-staff, at least 0.20 L across (PROPOSAL), hanging clear of the plain outline',
   'hung from a short arm at the head of the chime-staff, beside the first, over open air, at least 0.30 L across (PROPOSAL)',
   'LR-B7', 'Dummy: 0.20 L reads 0.030; 0.25 L reads 0.042 (tie band); 0.30 L reads 0.058 (proof/part_dummies.json).')
ch('EN145-3', 'change', 'the tallest at least 0.25 L above the head', 'the tallest at least 0.25 L above the head, each on a root at least 0.10 L wide',
   'LR-B1', 'Dummy with 0.10 L roots reads 0.054 (faults_bodies_c prove_v2.json).')
ch('EN145-5', 'change', 'rising at least 0.25 L above the helm', 'rising at least 0.25 L above the helm, each on a root at least 0.12 L wide',
   'LR-B1', 'Dummy with 0.12 L roots reads 0.052 (faults_bodies_c prove_v2.json).')

BOXOLD = 'on the new cut-out: at most 0.10% of body pixels within CIELAB dE76 20 of #CD2449 or #E63962; reviewer ticks that the named part is present.'
for en, part, plain in (('EN144-3', 'two hex stones on the wand tips', 'EN22-2'), ('EN145-4', 'fan of crimson crystal shards from her left hand', 'EN25-2')):
    ch(en, 'test', BOXOLD,
       'on the new cut-out, with the box of the %s passed as --exclude (the plain card of %s names it as a danger source): at most 0.10%% of body pixels within CIELAB dE76 20 of #CD2449 or #E63962; inside that box the picture holds at least half as many danger pixels as the passed-in Round 5 veteran holds in the same box; reviewer ticks that the named part is present.' % (part, plain),
       'LR-B8', 'The card names a danger source; both takes repainted it (orange stones, blue shards, by eye). Made by code on the untouched Round 5 veteran, the source is kept by construction.',
       'Count the danger pixels in the box on the untouched Round 5 veteran with research/round6/tools/danger_check.py (with and without --exclude); the count must be over zero for the half-count line to mean anything.')

ch('EN100-1', 'test', 'outline overlap with Phase III at most 0.64', 'outline overlap with the shown take of EN100-2 at most 0.64 (run when EN100-2 is shown; run again if EN100-2 changes)',
   'LR-B3', 'Proved: the Round 5 pair EN35-2 against EN35-3 reads 0.710 (STATED, entry evidence), so the old fault is still reported; the two shown Round 6 takes read 0.62 (MEASURED by faults_bodies_a). The drift line stays 4 px; 4.17 px is a tie candidate (LR-B13).')
ch('EN100-2', 'test', 'outline overlap with Phase II at most 0.64', 'outline overlap with the shown take of EN100-1 at most 0.64 (the pair is measured once, on the two shown takes)',
   'LR-B3', 'The pair is one measure: 0.62 on the two shown takes; run again after the by-code fit of EN100-2.')
ch('EN101-1', 'test', '(at least one floor pixel inside it)', '(after a 5 x 5 closing of the padded alpha mask at 96.4 px per L, the largest single enclosed region of floor in the top 30% of the rows is at least 36 px; 30 to 42 px is a tie)',
   'LR-B4', 'Proved by me on the largest region (proof/ring_scan.json, nine runs each): Round 5 EN36-4 reads 0, EN90-4 reads 0 (both fail); take 1 reads 45 to 56, take 2 reads 92 to 110. The 3 x 3 closing first adopted fails its proof (EN36-4 reads 31). 36 px is a hole 6 px across at game size; no reader test of the smallest hole seen (UNKNOWN).')
ch('EN142-1', 'test', 'outline IoU against the new EN36-4 at the same height 0.90 or more (same body)',
   'outline IoU against the shown take of EN101-1, on the rows below the halo post, both at the plain body scale (frame held), 0.90 or more (same body)',
   'LR-B6', 'No edit that keeps EN90-4 can reach 0.90 on the whole figure at equal height (0.672 measured by faults_bodies_c).',
   'Run the rows-below-the-halo IoU twice: untouched EN90-4 against the shown EN101-1 take (must read 0.90 or more, since the bodies are the same), and EN90-4 against EN36-1 the Acolyte (must fail). Tool: terrace_plate.py pair with a row cut, not yet written.')
ch('EN142-1', 'keep', 'pose, facing, outline.', 'pose, facing, and the body outline below the halo.',
   'LR-B6', 'The Change (the halo) wins over the general Keep (LR228).')
ch('EN142-1', 'change', 'Only the halo, made to the new EN36-4', 'By code: only the halo, cut from the shown take of EN101-1, tinted to pale ivory by one stated hue shift that keeps lightness, and set on the untouched EN90-4 at the same body scale, to the new EN36-4',
   'LR-B6', 'Way changes from edit to by code; waits on EN101-1 (LR-B9).')

WING = 'core box (marked by the author on the cut-out, head to rump or tail root, no wings, tail, crest or cargo; saved beside the tile; confirmed by a reviewer) scaled by code to 1.60 L (1.50 L to 1.70 L); the whole figure longest side printed in L and written on the card as drawn; 2.40 L is not a gate'
WPROOF = 'Mark the core box on the shown take and on the Round 5 picture the entry follows; run the size by code on both. The contact board of the land (the Skylord beside its lord at game size) goes to the lead before the size is final.'
ch('EN108-1', 'test', 'wingspan 2.30 L to 2.50 L around a 1.50 L to 1.70 L torso', WING, 'LR-B5', 'Wingspan is not measured on a side view.', WPROOF)
for en in ('EN106-2', 'EN110-2', 'EN113-1'):
    ch(en, 'test', 'full wingspan 2.30 L to 2.50 L around a 1.50 L to 1.70 L core', WING, 'LR-B5', 'Wingspan is not measured on a side or three-quarter view.', WPROOF)
ch('EN114-3', 'test', 'Core torso measures 1.50 L to 1.70 L long while full wingspan reaches 2.30 L to 2.50 L', WING[0].upper() + WING[1:], 'LR-B5', 'Wingspan is not measured on a side or three-quarter view.', WPROOF)
ch('EN106-2', 'test', 'camo_de12_pct <= 10% on LA2', 'camo_de12_pct <= 10% on LA2, both measured without the marked box of the black deadfall log (nothing else is left out)',
   'LR-B12', 'Proved in part by me (proof/camo_exclude.json): the Round 5 Owl EN44-3 still fails with the log left out (18.8%, grey 0.446). Take 2 with the log out passes grey (0.523) and still fails camouflage (15.7%; 15.3% after gamma 0.9): the fault stays on camouflage alone. The outer 2 px is not left out: it is 15% of the body and lifts grey from 0.479 to 0.525 with no pixel changed.')
ch('EN106-2', 'change', 'in moon-pale silver and charcoal-barred plumage', 'in moon-pale silver plumage with pale silver-grey barring (no charcoal or other dark bars on the feathers)',
   'LR-B12', 'The next way is one generator edit of take 2: the dark bars on the feathers painted as pale silver-grey barring, the outline held by a mask. Not a gamma lift: after gamma 0.9 the share reads 14.5% to 17.2%, still over 10%. The card (game-plan/ENEMIES-bosses.md line 710) says moon-pale.')

ch('EN102-3', 'test', '(3) the helm wing tips pass behind the shoulder line', '(3) the helm wing tips end behind the centre of the rear shoulder plate',
   'LR-B20', 'Reworded tick (needs_ruling question 13). Old EN38-5 still fails lines (1) 0.46 and (2) 0.42 as the entry states, so the old fault is still reported.',
   'A reviewer ticks line (3) on take 2 at game size and at 200%; on take 2 the tips end about 3 px short of the plate back edge at game size.')
ch('EN119-1', 'test', 'At 148 px count two mounted wing pairs; between the outer ends of primary and extra wings, require at least one 2 px by 8 px floor slit per visible side.',
   'At 148 px, in profile, count three or more wing blades on the near side, the lowest smaller and ragged; between the outer ends of the primary and the extra blades, at least one 2 px by 8 px floor slit.',
   'LR-B20', 'Two full pairs cannot be counted in profile. Waits on EN108-1 (LR-B9).',
   'Count the near-side blades on Round 5 EN67-1 by the same rule: it must count fewer than three or show no slit. If it passes, the line is void.')
ch('EN129-1', 'test', "At 148 px trace four separate ring paths on the staff, count two new tabs and find a 2 px open crescent for at least 8 px of the new ring's arc, outside its tabs. Count zero new head halos.",
   "At 148 px the ring cluster on the staff is at least 1.3 times as wide at its widest span as plain EN40-2's cluster at the same body scale; a 2 px open crescent runs for at least 8 px of the new ring's arc, outside its tabs; two tabs are counted on the full-size picture. Count zero new head halos.",
   'LR-B20', 'Four separate paths cannot be traced at 148 px.',
   "Measure the cluster span on Round 5 EN77-2 and on take 2 against EN40-2 at one body scale: EN77-2 must read under 1.3 and a by-code dummy with one more ring must read 1.3 or more.")
ch('LB10-2', 'test', 'Reviewer marks the antler base and the higher shoulder; code checks the antler base is lower on screen than the shoulder top.',
   "Reviewer marks the top of the antler tips and the top of the higher shoulder; code checks that (antler tip top to shoulder top) divided by the figure height H is at most EN59-2's share plus 0.03, and under LB10-1's share.",
   'LR-B20', 'An antler base under the shoulder top cannot be drawn on a lowered head seen from behind.',
   'Place the marks on EN59-2, LB10-1, Round 5 LB2-3 and take 1; LB2-3 must fail and a by-code dummy (LB2-3 with the head box moved down) must pass.')

ch('EN106-1', 'test', 'Hough/line fit on bowstring pixels between bow tips and drawing fingers has max perpendicular deviation <= 3 px with zero string segment behind the upper arm',
   'The bowstring is laid by code: one straight line from the tagged upper bow tip to the tagged lower bow tip, in front of the bow arm, 1.5 game px wide at 96.4 px per L (about 13 px at full size), pale, its colour sampled from the body own string, a dark edge a quarter of the width each side; any painted string crossing floor is erased by code first; a reviewer ticks the two tip tags and that no string shows behind the upper arm',
   'LR-B14', 'A line laid by code needs no line fit; the old picture EN44-1 keeps its fault (kinked V string behind the bicep) by the tick.')
ch('EN106-1', 'change', 'running from the upper bow tip through the right drawing fingers to the lower bow tip in front of the bow arm',
   'running from the upper bow tip to the lower bow tip in front of the bow arm (rest pose; the string passes through the drawing fingers only on a picture where the hand draws), laid by code',
   'LR-B14', 'Rest pose: tip to tip.')
ch('EN117-1', 'test', 'each running from an upper tip via the draw hand to its own lower tip', 'each running straight from an upper tip to its own lower tip in the rest pose (via the draw hand only on the attack strip), both laid by code',
   'LR-B14', 'Waits on EN106-1 (LR-B9).')
ch('EN117-1', 'change', 'both strings drawing into the right hand', 'both strings straight from tip to tip in the rest pose, laid by code; they draw into the right hand on the attack strip only',
   'LR-B14', 'Rest pose: tip to tip.')

ch('EN99-1', 'change', 'Give the spiral face a 1.5 L span at 1.85 L boss scale, about 0.4 L thickness and a taper into the narrow grip end.',
   'The slab is one prop, painted once, alone, as a cut-out with its shadow (look: the slab of AT136-1 take 1 m2), and placed by code at card size: a box 1.50 L long, 1.00 L tall and 0.40 L thick, the two spirals on one 1.50 L by 1.00 L face, the silver-birch-root grip on one short end, outside the 1.50 L.',
   'LR-B16', 'One prop for EN99-1, EN126-1 and AT136-1.')
ch('EN99-1', 'test', 'measure the widest span of the unforeshortened spiral face on the stone layer: its width divided by the drawn body length (excluding the stone) is 0.81 within 0.05, targeting 1.5 L. Confirm about 0.4 L thickness and a chest-high slab tapering to the grip.',
   'measure the slab prop as placed by code: the long side of its spiral face divided by the drawn body length (excluding the stone) is 0.81 within 0.05 (0.76 to 0.86), targeting 1.50 L; the short side of the face divided by the long side is 0.60 to 0.72, targeting 1.00 L; the grip lies outside the 1.50 L. A reviewer ticks the join of hand and grip at game size and at 200% (LR-B15).',
   'LR-B16', 'Take 2 drew the stone 280 by 730 px, 0.427 of the body length: half the card size.',
   'Run the two ratios on Round 5 EN33-1 take 2 (must fail: its club is not the card slab) and on a by-code dummy (a grey box of 1.50 by 1.00 L laid on the shown take; must pass).')
ch('EN126-1', 'change', 'two copies of the picked plain slab, each 1.5 L across its spiral face', 'two copies, placed by code, of the one slab prop of EN99-1 (LR-B16: face 1.50 L by 1.00 L, 0.40 L thick)',
   'LR-B16', 'Waits on EN99-1 (LR-B9).')

ch('EN96-1', 'change', 'Broaden and darken the solid root-basket only', 'By code on take 2: darken the root-basket only (rows 60% to 100% of the tight body, pixels of grey under 0.55 and alpha 192 or more) by one factor, the mildest of 0.90, 0.80 and 0.70 that reads 23 px clear of the tie band; no stretch',
   'LR-B17', 'Take 2 reads 20.0 px against 23. The factor is written on the tile.',
   'Run glade_check.py on take 2 at each factor; the tie band of the dark-support line is UNKNOWN and is measured first (LR-B13). Show the darkened and undarkened takes side by side on the amber patch at game size and at 200%; a reviewer ticks the weave. If 0.70 does not reach the line, the line goes to the lead with both pictures.')
ch('EN140-4', 'change', 'After the plain form is picked, carry over its new widened dark basket and four hooked/splayed feet.',
   'After the plain form EN96-1 has passed (until then this tile waits): a generator edit on the passed plain, colours only, with the same basket factor applied by code afterwards. Carry over its dark basket and four hooked/splayed feet unchanged.',
   'LR-B17', 'Waits on EN96-1 (LR-B9); no repaint of caps, stems or basket by code (LR-B10).')
ch('EN109-1', 'test', 'Commander body crown-to-boot height measures 1.65 L to 1.75 L while boathook-and-lantern rises to 2.20 L to 2.40 L above the boots',
   'Commander body crown-to-boot height is set by code at 1.75 L (1.65 L to 1.75 L), the boathook-and-lantern then rising to 2.20 L to 2.40 L above the boots (2.219 L on take 2)',
   'LR-B18', 'The hook reads 2.156 L at a 1.70 L body; at 1.75 L it is inside the line.')
ch('EN136-2', 'change', 'Restore the reserved #CD2449 crimson-crystal danger colour on the raised javelin spearhead to match EN18-4.',
   'By code on the untouched EN84-4: recolour the spearhead box only to the reserved #CD2449 crimson by one stated hue shift that keeps each pixel lightness, to match EN18-4; every pixel outside the box equals EN84-4.',
   'LR-B10', 'The Round 5 tile already read pair_grey 38.5% and failed only for 0 crimson px on the tip.')

json.dump(C, open('entry_changes.json', 'w'), indent=1, ensure_ascii=False)
bad = 0
FIELDS = {'change', 'keep', 'test', 'pass_in', 'pictures', 'device', 'plate'}
for c in C:
    assert c['field'] in FIELDS, c
    f = E[c['entry']][c['field']]
    hay = f if isinstance(f, list) else [f]
    n = sum(h.count(c['old']) for h in hay)
    if n != 1: bad += 1; print('OLD NOT FOUND ONCE (%d):' % n, c['entry'], c['field'], '|', c['old'][:90])
    for k in ('old', 'new', 'note'):
        if '!' in c[k] and k != 'old': print('exclamation', c['entry'])
print('entry changes:', len(C), 'bad:', bad, 'owed:', sum(1 for c in C if c.get('proof')), 'entries:', len({c['entry'] for c in C}))

# ---------------- verdict changes ----------------
V = []
def vd(pic, take, frm, to, route, why, ruling):
    V.append({'pic': pic, 'take': take, 'from': frm, 'to': to, 'route': route, 'why': why, 'ruling': ruling})
T, P, F = 'terminal', 'pass', 'fault'
vd('EN144-1', 2, P, F, 'by code', 'Version 2 reads part 0.022 and lost_old 0.109 (lines 0.035 and 0.02): the body was redrawn. The chain is cut from take 2 and laid on the untouched Round 5 EN92-2; its size dummy is owed.', 'LR-B1')
vd('EN144-4', 2, P, F, 'by code', 'Version 2 reads part 0.033 (tie band) and lost_old 0.159: the body was redrawn. The crossbar and bells are cut from take 2 and laid on the untouched EN92-6; size dummy owed.', 'LR-B1')
vd('EN145-6', 2, P, F, 'by code', 'Version 2 reads part 0.059 and lost_old 0.241: the part passes, the body was redrawn. The halo is cut from take 2 and laid behind the untouched EN93-6.', 'LR-B1')
vd('EN146-2', 2, P, 'tie', 'by code', 'Version 2 reads part 0.036 (tie band 0.029 to 0.041), lost_old 0.011. The hoop is cut from take 2 and laid on the untouched EN94-2 at the size that reads 0.045 or more; size dummy owed.', 'LR-B1')
vd('EN146-1', 2, T, 'tie', 'by code', 'Version 2 reads part 0.055 (clear pass) and lost_old 0.020 (tie band 0.015 to 0.025). The chain loops are cut from take 2 and laid on the untouched EN94-1, which takes lost_old to 0.', 'LR-B1')
vd('EN144-2', 2, T, F, 'by code', 'Part 0.008: spikes of 0.15 L cannot pass (dummy 0.023). Spikes cut from take 2, laid on the untouched EN92-3 at 0.20 L with roots 0.10 L (dummy 0.051).', 'LR-B19')
vd('EN144-3', 2, T, F, 'by code', 'Part 0.005, and the hex stones were repainted orange. Forks cut from take 2 and laid past the stones of the untouched EN92-4 (roots 0.08 L, dummy 0.050); the crimson stones stay as drawn in Round 5.', 'LR-B19')
vd('EN145-1', 2, T, F, 'by code', 'Part 0.027 (0.043 when fitted, inside the tie band). Horn cut from take 2 and laid on the untouched EN93-1 at 0.35 L with a root 0.14 L wide (dummy 0.048).', 'LR-B19')
vd('EN145-3', 2, T, F, 'by code', 'Part 0.011 and lost_old 0.335 with the frame held; fitted it reads 0.066 and 0.027, so the shards are large enough and the body moved. Shards cut from take 2, laid behind the untouched EN93-3.', 'LR-B19')
vd('EN145-5', 2, T, F, 'by code', 'Part 0.024 and lost_old 0.254; fitted 0.048 and 0.027. Chimneys cut from take 2, laid behind the untouched EN93-5 with roots 0.12 L (dummy 0.052).', 'LR-B19')
vd('EN145-2', 1, F, F, 'generator new', 'Becomes the shown take: it keeps the black robes Keep names (take 2 robes read 25.1% blue). Part 0.000 on both takes. The star is painted alone on its added staff, 0.40 L across (0.35 to 0.45 L; dummy 0.077), and laid by code on the untouched EN93-2, the old head erased, the staff 0.15 L longer.', 'LR-B11')
vd('EN145-2', 2, T, F, 'stands', 'Set aside, no longer shown: it broke Keep (navy robes taken from the plain pass-in) and its part reads 0.000.', 'LR-B11')
vd('EN145-4', 2, T, F, 'generator new', 'Part 0.000 and the crimson shards were repainted blue. The crescents are painted alone on their added staff, each 0.30 L across (0.30 to 0.35 L; dummy 0.122), and laid by code on the untouched EN93-4, the old staff head erased, the staff 0.10 L longer; its shards stay crimson.', 'LR-B1')
vd('EN146-3', 2, T, F, 'generator new', 'Part 0.000 (0.011 fitted). The eight-point head is painted alone on its added staff, 0.45 L across (0.40 to 0.50 L; dummy 0.070), and laid by code on the untouched EN94-3, the old head erased, the staff 0.15 L longer, the points clear of the helm horns.', 'LR-B1')
vd('EN146-4', 2, T, F, 'by code', 'Part 0.000: no open air below the first bell. The bell is cut from take 2 and hung by code from a short arm at the staff head of the untouched EN94-4, 0.30 L across (dummy 0.058); if the cut reads as pasted at 200%, the bell and arm are painted alone.', 'LR-B7')
vd('EN100-1', 2, T, 'tie', 're-test', 'The outline line passes against the shown take of EN100-2 (0.62, line 0.64). What is left is drift 4.17 px against 4 px: a tie candidate; the band of hand-placed tags is UNKNOWN and is measured first.', 'LR-B3')
vd('EN100-2', 2, T, F, 'by code', 'Anchor drift: whole-figure scale and a pin of one anchor by code, no band stretch. If drift stays over 4 px it is drawn another way (LR229 (4)). The outline pair is run again after the fit.', 'LR-B10')
vd('EN101-1', 2, T, P, 'stands', 'Ring line (3) passes under the proved 5 x 5 closing: the largest enclosed region reads 92 to 110 px against a line of 36, clear of the tie band 30 to 42 (Round 5 EN36-4 and EN90-4 read 0). Lines (1) and (2) already pass.', 'LR-B4')
vd('EN142-1', 2, T, 're-test', 'by code', 'Not a fault of its own: it was drawn on a plain that had not passed. Made by code now that EN101-1 passes: its halo, tinted ivory, on the untouched EN90-4; the rows-below-the-halo line is proved first.', 'LR-B6')
vd('EN102-3', 2, T, 're-test', 're-test', 'Tick (3) is reworded (wing tips end behind the centre of the rear shoulder plate); a reviewer ticks take 2 at game size and 200%.', 'LR-B20')
vd('EN106-1', 1, F, 're-test', 'by code', 'Becomes the shown take (it keeps the russet hood). String laid by code tip to tip; tone lifted by the mildest gamma of 0.95, 0.90, 0.85 that reaches 0.40; else a join of take 2 body under take 1 hood.', 'LR-B18')
vd('EN106-1', 2, T, F, 'stands', 'Set aside, no longer shown; kept as the body for the join if gamma 0.85 on take 1 does not reach 0.40.', 'LR-B18')
vd('EN106-2', 2, T, F, 'generator edit', 'With the marked log left out grey passes (0.523, line 0.50) and camouflage fails (15.7%, line 10%): the fault stays on camouflage alone. Next way: one generator edit of take 2, the dark bars on the feathers painted as pale silver-grey barring (the card says moon-pale), the outline held by a mask. Not gamma: after gamma 0.9 the share still reads 14.5% to 17.2%.', 'LR-B12')
vd('EN108-1', 2, T, 're-test', 're-test', 'Wingspan is not measured on a side view. Core box marked and scaled by code to 1.60 L; figure printed; the land contact board goes to the lead.', 'LR-B5')
vd('EN113-1', 2, T, 're-test', 're-test', 'Core over span 0.56 and 0.52 cannot meet 1.60 and 2.40 together. Core box marked and scaled to 1.60 L; the figure (about 3.1 L by arithmetic) is printed; contact board to the lead.', 'LR-B5')
vd('EN114-3', 2, T, 're-test', 're-test', 'Core over span 0.57 and 0.54. Core box marked and scaled to 1.60 L; the figure (about 3.0 L by arithmetic) is printed; contact board to the lead.', 'LR-B5')
vd('EN110-2', 2, F, 'tie', 'by code', 'Becomes the shown take: 0.4469 against 0.45 is inside the working band of 0.01 (take 1 reads 0.365). The ground shadow is laid by code and the core is scaled by code, so neither reason for setting it aside stands.', 'LR-B11')
vd('EN110-2', 1, T, F, 'stands', 'Set aside, no longer shown: 0.365 against 0.45.', 'LR-B11')
vd('EN109-1', 2, T, F, 'by code', 'By code first: boots, belt, helm and pole (marked boxes, rust-brown only) lifted and greyed by one stated curve; whole body gamma not under 0.85 with the lantern glow masked; body set at 1.75 L (hook 2.219 L). If it reads as a wash at 200%, one generator edit of those four parts.', 'LR-B18')
vd('EN96-1', 2, T, F, 'by code', 'Dark support 20.0 px against 23. The root basket only is darkened by the mildest factor of 0.90, 0.80, 0.70 that clears the line and its tie band; shown beside the undarkened take; no stretch.', 'LR-B17')
for pic, take, on in (('EN140-4', 1, 'EN96-1'), ('EN117-1', 1, 'EN106-1'), ('EN120-2', 2, 'EN110-1'), ('EN122-2', 2, 'EN112-1'), ('EN126-1', 2, 'EN99-1'), ('EN119-1', 2, 'EN108-1')):
    vd(pic, take, T, 're-test', 'waits', 'Drawn on %s, which had not passed. Not a fault of its own: the tile reads waits on %s and is made after it passes.' % (on, on), 'LR-B9')
vd('EN112-1', 1, T, F, 'by code', 'Lower half of the string missing. String laid by code between the tagged tips through the draw hand (this body draws), 1.5 game px wide; no new picture.', 'LR-B14')
vd('EN126-2', 1, T, F, 'by code', 'Second string cannot be followed below the hand. Both strings laid by code between tagged anchors, 1.5 game px wide, 2 game px apart away from the anchors.', 'LR-B14')
vd('EN99-1', 2, T, F, 'generator new', 'Stone face 0.427 of the body length (line 0.76 to 0.86). The slab is painted once, alone, at 1.50 by 1.00 by 0.40 L, placed by code behind the hips of take 2; the join is repainted inside a mask only if it shows at 200%.', 'LR-B16')
vd('EN99-1_plate1', 2, T, F, 'by code', 'Same fault as EN99-1, charged once on EN99-1. The plate is made again by code from the new slab once EN99-1 passes.', 'LR-B16')
vd('EN129-1', 2, T, 're-test', 're-test', 'The four-path count is replaced by the cluster span against plain EN40-2 (1.3 times); the reworded line is proved on Round 5 EN77-2 first.', 'LR-B20')
vd('LB10-2', 1, T, 're-test', 're-test', 'The antler line is replaced by the share of H the antler tips rise above the higher shoulder, against EN59-2 and LB10-1; proved on Round 5 LB2-3 first.', 'LR-B20')
vd('EN136-2', 2, T, F, 'by code', 'pair_grey 33.7% against 34.6% on take 2; the Round 5 tile read 38.5% and lacked only crimson on the tip. The spearhead box of the untouched EN84-4 is recoloured by code.', 'LR-B10')
json.dump(V, open('verdict_changes.json', 'w'), indent=1, ensure_ascii=False)
L = {(p['pic'], p['take']): p for p in json.load(open('/tmp/LANDED_11.json'))['pictures']}
bad = 0
for v in V:
    p = L.get((v['pic'], v['take']))
    if not p: bad += 1; print('NOT IN LANDED', v['pic'], v['take']); continue
    exp = 'pass' if p['verdict'] == 'pass' else ('terminal' if p['shown'] else 'fault')
    if exp != v['from']: bad += 1; print('FROM MISMATCH', v['pic'], v['take'], v['from'], 'landed says', exp)
    assert v['to'] in ('pass', 'fault', 're-test', 'tie') and v['route'] in ('by code', 'compose', 'generator edit', 'generator new', 'join', 're-test', 'stands', 'build check', 'waits')
    assert '\n' not in v['why'] and '!' not in v['why']
print('verdict changes:', len(V), 'bad:', bad, 'pictures:', len({v['pic'] for v in V}))
