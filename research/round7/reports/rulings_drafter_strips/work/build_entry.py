import json, re, sys
E = json.load(open('/home/user/workspace/tdr_r6/references/ROUND6-ENTRIES.json'))
OUT = []; BAD = []
def ch(entry, follows, field, old, new, ruling, note, proof='owed', run=None, tile=None):
    """entry = the entry's name (key `new`); follows = exact `follows` text of the row (several rows share a name)."""
    hits = [e for e in E if (e['new'] == entry if entry else True) and (follows is None or e['follows'] == follows)]
    if len(hits) != 1:
        BAD.append((entry, follows, 'rows found: %d' % len(hits), [h['follows'] for h in hits][:8])); return
    v = hits[0].get(field)
    if not isinstance(v, str) or v.count(old) != 1:
        BAD.append((entry, follows, field, 'old found %s times' % (v.count(old) if isinstance(v, str) else 'n/a'), old)); return
    d = {"entry": entry if entry else tile, "follows": hits[0]['follows'], "field": field, "old": old, "new": new, "ruling": ruling, "note": note}
    if tile: d["tile"] = tile
    if proof: d["proof"] = proof
    if run: d["run"] = run
    OUT.append(d)

NOPROOF = None
# ---- LR-S1 ----
ch('AT169-1', 'AT79-1 m1,m2', 'change', '(first tell, 1.0 s on LA6 card / 1.2 s kit)', '(first tell, 1.2 s, kit S4 and the LA6 card)', 'LR-S1',
   'The LA6 card has no override; the kit S4 numbers govern.', NOPROOF)
ch('AT169-1', 'AT79-1 m1,m2', 'change', '(second dive, 0.55 s at 18 L/s on LA6 card / at most 1.2 s kit)', '(second dive, at most 1.2 s at 10 L/s, kit S4 and the LA6 card)', 'LR-S1',
   'Same: 0.55 s and 18 L/s are withdrawn.', NOPROOF)
ch('AT169-1', 'AT79-1 new after m1', 'change', '(0.55 s at 18 L/s on LA6 card; kit at most 1.2 s at 10 L/s)', '(at most 1.2 s at 10 L/s, kit S4 and the LA6 card)', 'LR-S1',
   'Same, on the added moment.', NOPROOF)
# ---- LR-S2 ----
ch('AT178-3', None, 'change', 'while the second pillar drops beside it in m3 (K3), the gold collar slips in m3',
   'while the second pillar, on the other side, still hangs dark and lower with no beam in m3 (K3) and m4 (K4) and comes down only in m5 (K5), the gold collar slips in m3', 'LR-S2',
   'The card brings the second stone down at K5, not K3.', NOPROOF)
ch('AT178-3', None, 'test', 'zero horizontal stone pillars float in mid-air on the right half (x > 550, y < 340);',
   'zero horizontal stone pillars float in mid-air on the right half (x > 550, y < 340); the second pillar still hangs in m3 and m4, lower than in m2 take 2, with no beam; exactly one pillar lies on the sand in m3 and m4;', 'LR-S2',
   'Adds the second-stone line.', 'owed', 'Run on the Round 5 m3 and m4 (must fail: no hanging stone) and on m2 take 2 (the hanging stone must be found); then on the edited m3 and m4.')
# ---- LR-S5 ----
ch('AT140-2', None, 'change', '(lane 1.90 L wide, end ring 2.0 L radius)', '(lane 4.80 L long and 1.90 L wide, end ring 2.0 L radius at the lane\'s end; `AT140-2_plate1` carries the same numbers on a flat floor at 96.4 px per L)', 'LR-S5',
   'The card gives the length; the entry left it out.', NOPROOF)
ch('AT140-2', None, 'change', 'with the same fill, rim and chevrons', 'with the same fill and rim', 'LR-S5', 'G3 has no chevrons.', NOPROOF)
ch('AT135-2', None, 'change', 'with the same fill, rim and chevrons', 'with the same fill and rim', 'LR-S5', 'G3 has no chevrons.', NOPROOF)
ch('AT140-2', None, 'test', 'Overlay width and ring size within 10%', 'Overlay length (4.80 L), width (1.90 L) and ring radius (2.0 L) each within 2 px or 3% at the plate\'s px per L, whichever is larger (LR-S26)', 'LR-S5',
   'Every size the card gives, within the tolerance of LR-S26 (the lead\'s ruling I4).', 'owed', 'Run on AT140-2_m1 take 4 as landed (must fail on length) and on a lane laid by code at 4.80 L (must pass).')
# ---- LR-S7 ----
ch('AT112-2', 'AT20-2 m2,m3', 'change', '40% across in m2 and 60% in m3 (PROPOSAL, even steps up to the card\'s 80% at W4; the card gives no share for W2 and W3)',
   '26.7% across in m2 and 53.3% in m3 (LR-S8: wind-up key k of 4 stands at 0.8 x (k - 1) / 3, so 0%, 26.7%, 53.3% and 80% at W1 to W4)', 'LR-S7', 'The fill rule gives the shares.', NOPROOF)
ch('AT112-2', 'AT20-2 m2,m3', 'test', 'the crescent\'s band sits at 40% (m2) and 60% (m3) of the cone\'s angle, within 5 degrees',
   'the crescent\'s band sits at 26.7% (m2) and 53.3% (m3) of the cone\'s angle, within 5 degrees', 'LR-S7', 'Same numbers in the test.',
   'owed', 'Run on AT112-2_plate1 take 3 as landed (must fail at 40% and 60%) and on the plate laid again (must pass).')
# ---- LR-S8 ----
S8 = [('AT105-1','AT13-1 m1-m6'),('AT105-2','AT13-2 m1'),('AT105-3','AT13-3 m1-m5'),('AT106-3','AT14-3 m1-m4'),('AT107-1','AT15-1 m1-m3'),('AT107-2','AT15-2 m1-m4'),
      ('AT107-3','AT15-3 m1-m5'),('AT108-1','AT16-1 m1-m5'),('AT108-2','AT16-2 m3-m8'),('AT108-3','AT16-3 m1-m11'),('AT109-1','AT17-1 m1-m4'),('AT110-1','AT18-1 m1-m6'),
      ('AT110-2','AT18-2 m1-m5'),('AT110-3','AT18-3 m1-m6'),('AT110-4','AT18-4 m1-m5')]
for n, f in S8:
    ch(n, f, 'test', '(first tell moment not above 25%, last tell moment 100%)',
       '(each tell moment\'s fill is its time over the tell, within 5 points: wind-up key k of n at 0.8 x (k - 1) / (n - 1), so the first key is empty; the last tell moment, held to release, at 100%)',
       'LR-S8', 'The fill rule replaces the entry line.', 'owed',
       'Read the fill of each by-code tell moment of this strip by script and print it beside the rule\'s number; a known-wrong case is AT93-2 m1 to m3.')
# ---- LR-S12 ----
ch('AT135-1', 'AT44-2 new after m2', 'change', 'Only the lane being leapt is live in each.',
   'Only the lane being leapt is live in each: the lane whose strike is running at the moment\'s time; a lane still in its tell shows its fill, and a lane whose strike has ended is not drawn.', 'LR-S12', 'Says what live means.', NOPROOF)
ch('AT140-1', 'AT50-2 new after m2', 'change', 'Only the lane being rolled is live in each.',
   'Only the lane being rolled is live in each: the lane whose strike is running at the moment\'s time; a lane still in its tell shows its fill, and a lane whose strike has ended is not drawn.', 'LR-S12', 'Says what live means.', NOPROOF)
# ---- LR-S13 ----
ch('AT93-1', None, 'change', 'feet planted where m5 has them, faint cone.',
   'feet planted where m5 has them; the generator paints the floor bare and the faint Cone is laid by code from the card\'s numbers.', 'LR-S13', 'Every ground mark on a strip is laid by code.', NOPROOF)
# ---- LR-S19 ----
ch('AT133-1', None, 'test', 'no part of the column above the head top;',
   'both fists grip the shaft below shoulder height and the column\'s foot stays in the plate;', 'LR-S19', 'The struck line cannot be met with the column wedged upright.',
   'owed', 'Run on AT133-1_m4 take 1 and take 2 and on m3 (the new line must hold on m3, where the column stands above the head).')
# ---- LR-S21 ----
ch('AT117-3', None, 'test', '(MEASURED by mask and minimum-area rectangle)',
   '(MEASURED on the mark\'s mask after it is un-projected by the picture\'s own squash, which is measured on a known circle or square of its floor and printed on the tile)', 'LR-S21',
   'No test measures a rectangle on the screen.', 'owed', 'Run on AT117-3 as landed: print the squash, the un-projected length over width, and the old reading beside it.')
# ---- LR-S26 ----
ch('FX12-2', None, 'test', '(±1 px)', '(within 2 px or 3%, whichever is larger)', 'LR-S26', 'One pixel is under the edge spread of a mask.',
   'owed', 'Run on FX12-2 as landed and on a copy with the mark grown by 4%, which must fail.')
ch('FX12-3', None, 'test', '(±1 px)', '(within 2 px or 3%, whichever is larger)', 'LR-S26', 'Same.',
   'owed', 'Run on FX12-3 as landed and on a copy with the mark grown by 4%, which must fail.')
# ---- LR-S27 ----
ch('AT108-3', 'AT16-3 m5,m10', 'test', '(the body\'s height in px within 10% of the passed-in moment, measured on the cut-out mask)',
   '(the body\'s torso length in px within 10% of the passed-in moment at the same px per L, measured on the cut-out mask; and a reviewer ticks `same floor painting, same view`)', 'LR-S27',
   'LR226 point 6 gains these two lines.', 'owed', 'Run on AT108-3_m5 and AT108-3_m10 take 1 (must fail: the gargoyle is about 1.9 times the size, on a new floor) and on a moment of the strip that passed (must pass).')
# ---- LR-S29 ----
ch('AT111-1', None, 'test', 'the halberd head is below the helm crest;',
   'he holds the halberd in one hand with its butt on the ground, and the banner\'s top is higher than the halberd\'s head;', 'LR-S29',
   'A halberd with its butt on the ground stands taller than he does.', 'owed', 'Run on AT111-1_m4 take 1 (must pass) and on a moment where he holds the halberd level (must fail).')
ch('AT111-1', None, 'change', 'as the two Rammers step out inside their rings.',
   'as the two Rammers step out inside their rings; each Rammer is drawn from the Battering Rammer cut-out, which is passed in.', 'LR-S29', 'A helper the card names is drawn from its own cut-out.', NOPROOF)

# ---- LR-S16 ----
F164 = "LR164's plate (seen from straight above, round rim at 8.00 L radius, 16.00 L across, 96.4 px per L, the 1179 px upright-phone box drawn, nothing squashed)"
S16 = [('AT142-2','AT52-2 m1,m2','in a 16 L plate','on '+F164),
       ('AT143-1','AT53-2 m1,m2','on a 16 L plate','on '+F164),
       ('AT145-1','AT55-1 m1,m2','on a 16 L arena plate','on '+F164),
       ('AT145-2','AT55-2 m1,m2','Use a 16 L arena plate','Use '+F164),
       ('AT146-1','AT56-2 m1,m2,m3','in a 16 L arena plate','on '+F164),
       ('AT147-1','AT57-1 m1,m2,m3','on a 16 L arena plate','on '+F164),
       ('AT148-2','AT58-3 m1,m2,m3','on a 16 L arena plate','on '+F164),
       ('AT149-2','AT59-3 m1,m2','on a 16 L plate','on '+F164),
       ('AT150-1','AT60-1 m1,m2,m3','at arena scale','on '+F164)]
for n, f, o, w in S16:
    ch(n, f, 'change', o, w, 'LR-S16', 'Names the one form of a lord arena plate.', NOPROOF)
# ---- LR-S17 ----
ch('AT116-1', 'AT25-1 m2,m3', 'test', "the wolf's forepaws in m2 and m3 are within 60 px of m1's far lane tip;",
   "the midpoint of the wolf's two forepaws in m2 is within 0.5 L of the far tip of the lane laid by code at the card's numbers, and in m3 within 0.5 L of the same midpoint in m2 (print the px);",
   'LR-S17', 'A place is tested in L against the laid mark; m3 has no lane, so it is read against m2.', 'owed',
   'Run on AT116-1_m2 takes 1 and 2 and AT116-1_m3 take 2; print each distance in L with its spread when the picture is shifted one pixel; a known-wrong case is AT132-2_m1b.')
ch('AT151-1', 'AT61-1 m3', 'test', 'tick heel on stop,', 'heel within 0.25 L of the locked stop (print the px),', 'LR-S17',
   'The line had no tolerance; 0.25 L is the helper\'s reading of the card (two decimals).', 'owed',
   'Run on AT151-1_m3 takes 1 and 2 (take 1, about 60 px short, is the known-wrong case); print the distance in L and its spread.')
ch('AT162-3', None, 'test', 'all match the same fixed center.', 'all lie within 0.5 L of the same fixed center (px per L from the Ferryman\'s card height; print the px).', 'LR-S17',
   'The line had no tolerance. The helper proposed 25 px at 1100 px; LR-S17 allows no bare pixel count.', 'owed',
   'Run on AT162-3_m1 takes 1 and 2, AT162-3_m2 take 2 and AT162-3_m3 take 2; print each distance in L and its spread. m1 take 2 (two cages) must fail.')
ch('AT100-4', 'AT8-4 m8', 'test', "between the m7 body centre and the m9 body centre along the lane (within 15% of the halfway point); the lane outline of m8 matches m7's within 10 px at 1100 px width.",
   "and the body's long axis is within 15 degrees of the lane's axis; the lane of m8 is the card-size lane laid by code, as on m7; a blind pick by three readers finds m8's pose different from m7's and m9's.",
   'LR-S17', 'A fraction between two points under 1 L apart is not used.', 'owed',
   'Run on AT100-4_m8 take 2 (expected pass) and take 1 (level and left of the lane: must fail).')
for n, f in (('AT132-2', 'AT41-2 new after m1'), ('AT123-1', 'AT32-2 new after m1'), ('AT126-1', 'AT35-2 new after m1')):
    ch(n, f, 'test', 'blind check: a reviewer ticks that moments 2, 3 and 4 show the body on three different lanes, in order, and that 2 and 3 differ from the old m2.',
       'by code, with the three card-size lanes laid on every moment (LR-S12 says which are drawn): the lead paw or mouth contact of moment 2 is within 0.5 L of the end of lane 1 and that of moment 3 within 0.5 L of the end of lane 2, and no paw lies past the next lane\'s centre line; then the blind check, lanes on: a reviewer ticks that moments 2, 3 and 4 show the body on three different lanes, in order, and that 2 and 3 differ from the old m2.',
       'LR-S17, LR-S18', 'Adds the place line in L; the blind tick stays as the entry words it, with the lanes on.', 'owed',
       'Lay the lanes on the two added moments, then run; AT132-2_m1b (lead paw past lane 2\'s end) is the known-wrong case and must fail.')
# ---- LR-S24, LR-S25: the plate boards (entries with no name of their own; found by `follows`) ----
ch('', 'PR15', 'test', 'blind-review all five names and sort', 'a reader matches the five names from a printed list, in colour, and sorts', 'LR-S25',
   'No reader is asked to produce a name.', 'owed', 'Run with three fresh readers on PL-PR15 as laid again.', tile='PL-PR15')
ch('', 'PR17', 'test', 'Find and name all items and scan', 'A reader matches the items\' names from a printed list, in colour; scan', 'LR-S25',
   'No reader is asked to produce a name.', 'owed', 'Run with three fresh readers on PL-PR17 as laid again.', tile='PL-PR17')
ch('', 'PR17', 'keep', 'Orange/grey aura is neutral', 'The aura is neutral, drawn as separated segments with the neutral ally pennant (LR162), never one closed ring, with no glow on the floor and no hot core line; its segments are warm amber while any guard stands inside and ash grey and flickering when none does, and both states are drawn side by side', 'LR-S24',
   'The lead ruled (R1, Nov 30) that the LA6 card takes these words; apply.py changes the card. Both states are kept, so the cue still tells the player whether a guard is inside.', NOPROOF, tile='PL-PR17')
ch('', 'PR19', 'test', 'Reviewer names all three and sorts', 'A reviewer sorts', 'LR-S25',
   'The names line is struck; the two patches are one mark at two sizes.', 'owed', 'Nothing new to run for the sort: PL-PR19 take 1 passed it (STATED in the Round 6 README); say so on the tile.', tile='PL-PR19')
ch('', 'PR19', 'change', 'register the shadow from its origin to the far end of its silver-rimmed head.', "register the shadow from its origin to the far end of its head; the shadow is a soft cast shadow, plum-charcoal, with no solid black; its last 1.0 L is the shadow of the Hob's own head and ears, a tone darker than the stretch, with three to five separated silver glints on its edge that never join into a rim.", 'LR-S24',
   'The lead ruled (R1, Nov 30) that the LA7 card takes these words; apply.py changes the card. The head is still the last 1.0 L and the pin test is still its centre.', NOPROOF, tile='PL-PR19')
ch('', 'PR20', 'test', 'Reviewer finds and names all four and sorts', 'A reviewer sorts', 'LR-S25',
   'The names line is struck.', 'owed', 'Run the sort on PL-PR20 as laid again, in a scene crop (LR-S23, clause 4).', tile='PL-PR20')
ch('', 'PR20', 'change', 'show the Watch hand from wall to wall at 12.00 L', 'show the Watch hand as one inlaid hand through the centre, from wall to wall at 12.00 L, with no orb and no end glow', 'LR-S24',
   'The card (LA8 line 141) agrees: a thin neutral gold watch hand lies on the floor along the next diameter.', NOPROOF, tile='PL-PR20')
ch('', 'PR21', 'test', 'all five items found/named,', 'all five items found,', 'LR-S25',
   'The names line is struck.', 'owed', 'Nothing new to run: PL-PR21 take 2 passed the danger sort (STATED in the Round 6 README); say so on the tile.', tile='PL-PR21')

# ---- LR-T8 (the lead's RULINGS-5.md, Part 5, CU1): the Roar's plate takes the gust ----
ch('AT106-2', 'AT14-2 m3-m5', 'change',
   'the card has a pale ring with a broken rim (form of FX9-5) that grows from the banner to 6 L and does not come back. Plate: that ring at tell and strike, with the pale gold rim glow on a guard it has passed.',
   'the card has a gust of separated litter puffs that grows from the banner to the ring wall and does not come back; no ring line. Plate: that gust at tell and strike, with the pale gold rim glow on a guard it has passed. The puffs are cut from a dust picture that exists (the hoof dust of FX7 or PR11-2) and are made pale by code; if none cuts cleanly, the reference chat reports before anything is drawn.',
   'LR-T8', 'The lead ruled (CU1, Nov 30) that the plate takes the gust. The Change words and the dust source are the lead\'s; the first half of the Change line (what is wrong on m4 and m5) stands. A painted litter set for each land is for the round of effects, not ordered now.', NOPROOF)
ch('AT106-2', 'AT14-2 m3-m5', 'test',
   'rim broken (at least 8 gaps); no pixel in the danger-colour mask; radius 6 L within 5% at the plate\'s px per L; no ring in the recovery moments.',
   'no closed or broken ring line: on any circle about the banner the gust\'s pixels cover less than half of the circumference (PROPOSAL; proof owed: the same measure on the FX9-5 broken ring must fail); no pixel in the danger-colour mask; the gust\'s front reaches 6 L within the tolerance of LR-S26 at the plate\'s px per L; nothing of it in the recovery moments.',
   'LR-T8', 'The lead\'s Test words (CU1). Kept from the old line, because the ruling does not strike them: `no pixel in the danger-colour mask` and `at the plate\'s px per L`. The 5% gives way to the LR-S26 tolerance (I4).',
   'owed', 'Run the circle measure on the FX9-5 broken ring (must fail: it covers half or more) and on the laid gust (must pass).')

json.dump({'out': OUT, 'bad': BAD}, open('work/entry_stage1.json', 'w'), indent=1, ensure_ascii=False)
json.dump(OUT, open('entry_changes.json','w'), indent=1, ensure_ascii=False)
print(len(OUT), 'ok;', len(BAD), 'bad')
for b in BAD: print('BAD', b)
