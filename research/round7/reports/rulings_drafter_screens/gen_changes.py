#!/usr/bin/env python3
"""Writes entry_changes.json and verdict_changes.json and checks them.
Each `old` is checked against /home/user/workspace/tdr_r6/references/ROUND6-ENTRIES.json.
Several entries share a name (one per moment); `follows` and `action` say which one is meant."""
import json, re, sys
ENT = json.load(open('/home/user/workspace/tdr_r6/references/ROUND6-ENTRIES.json'))
LANDED = json.load(open('/tmp/LANDED_11.json'))['pictures']
FIX = json.load(open('/home/user/workspace/dk_decisions/round7/second_pass_assembler/fixes.json'))
C = []
def find(name, follows=None):
    return [e for e in ENT if e['new'] == name and (follows is None or e['follows'] == follows)]
def ch(e, field, old, new, ruling, note, proof=None, run=None):
    d = {"entry": e['new'], "follows": e['follows'], "action": e['action'], "field": field, "old": old, "new": new, "ruling": ruling, "note": note}
    if proof:
        d["proof"] = proof
        d["must_run"] = run
    C.append(d)
def each(pred):
    return [e for e in ENT if pred(e)]

# ---- LR-U6: the chest Skip, 16 UI59 moments
P = "the Skip button matches UI22's on the same shape within 10% of width"
for e in each(lambda e: P in e['test']):
    if e['device'] == 'computer':
        new = "the Skip button is the one Skip kit part, a second action (LR-K3 (9)): the kit's iron plate with gold rim, fast-forward icon and the word Skip, as UI22 draws it, 73 px high or more (LR-K4) and 2.3 to 2.5 times as wide as it is high, bottom left, laid by code"
    else:
        new = "the Skip button is the one Skip kit part, a second action (LR-K3 (9)): the kit's iron plate with gold rim, fast-forward icon and the word Skip, as UI22 draws it, drawn 52 pt high or more and 2.3 to 2.5 times as wide as it is high (about 125 by 52 pt), bottom left inside the safe box, laid by code"
    ch(e, "test", P, new, "LR-U6", "The size-match to UI22 gives way to LR223; UI22 is a look reference only.",
       "owed", "Run the reworded line on UI59-4_m2 take 2 and UI59-3_m1 take 1 (it must report the Skip as under 52 pt high) and on a by-code dummy carrying a 125 by 52 pt Skip part (it must pass).")

# ---- LR-U7, LR-K5, LR-U21: Stable
e = find('UI76-4')[0]
ch(e, "change", "back arrow and mutation rows at 144 px tall",
   "the Back arrow in its icon box, drawn 48 by 48 pt at the left end of the header with no word (LR-K5); the six mutation rows are tapped and each at least 52 pt high: two columns of three are tried first with the real typeface, and if a name or effect line does not fit at 11 pt on two lines the six rows are one list that scrolls inside a fixed frame, drawn with whole rows and one row cut by the frame's edge",
   "LR-U7", "Also LR-K5 (the Back arrow) and LR-U21 (rows are tapped). Rows and text never shrink.")
ch(e, "test", "every control >=144x144 px on the 2556-wide picture",
   "every control's touch rectangle >=48x48 pt and inside the sideways safe box (x 59 to 793, y 12 to 369 pt); each mutation row drawn at least 52 pt high with 8 pt gaps; the Back arrow's icon box drawn at least 48 by 48 pt (LR-K5, LR-K3 (5)); where the list scrolls, whole rows and one row cut by the frame's edge",
   "LR-U7", "Also LR-U5, LR-K5, LR-U21.",
   "owed", "Run on UI76-4_m1 take 2 (it must report the rows at 46.2 to 47.1 pt and Back at 41.5 pt) and on a by-code dummy with 52 pt rows (it must pass).")
e = find('UI76-3')[0]
ch(e, "change", "back arrow at 144 px",
   "the Back arrow in its icon box, drawn 48 by 48 pt at the left end of the header with no word (LR-K5); the six mutation rows are tapped and each at least 52 pt high, in a list that scrolls inside a fixed frame where they do not fit",
   "LR-U21", "Also LR-K5 and LR-U7. The entry set no row size.")
ch(e, "test", "every control >=144x144 px on the 1179-wide picture",
   "every control's touch rectangle >=48x48 pt and inside the upright safe box (x 16 to 377, y 60 to 818 pt); each mutation row drawn at least 52 pt high with 8 pt gaps; the Back arrow's icon box drawn at least 48 by 48 pt (LR-K5, LR-K3 (5))",
   "LR-U21", "Also LR-U5 and LR-K5.",
   "owed", "Run on UI76-3_m1_c take 1 (it must report the Fire row at 23.5 pt) and on a by-code dummy with 52 pt rows (it must pass).")
e = find('UI76-2')[0]
ch(e, "test", "every control >=96x96 px on the 2048-wide picture",
   "every control's touch rectangle >=48x48 pt (96x96 px on the 2048-wide picture); each mutation row (the iPad's touch stage selectors) drawn at least 52 pt high with 8 pt gaps",
   "LR-U21", "The iPad is a touch shape, so its rows take the same size.",
   "owed", "Run on the shown UI76-2 picture (row height on it is UNKNOWN to the drafter) and on a by-code dummy with 52 pt rows (it must pass).")

# ---- LR-U8: Resume build strip
for e in each(lambda e: e['new'] in ('UI82-1', 'UI82-2') and "build-strip captions at 11 pt or more" in e['change']):
    if e['new'] == 'UI82-1':
        new = "the build strip as two rows of three slots, each slot at least 110 pt wide, with the name under the icon on up to two lines at 11 pt or more and no name shortened"
        note = "Upright phone: the layout changes, the word and the size do not."
    else:
        new = "build-strip captions at 11 pt or more with no name shortened; where a name does not fit, the slot grows, stacks or wraps, in that order (LR-T1 (2))"
        note = "Sideways phone: the general rule of LR-U8; no slot layout is ruled for this shape."
    ch(e, "change", "build-strip captions at 11 pt or more", new, "LR-U8", note)
    assert "BACK at 144 px tall" in e['change']
    ch(e, "change", "BACK at 144 px tall", "no word BACK; the X in its icon box, 48 by 48 pt, at the panel's top right corner, which closes the panel",
       "LR-U8", "The Resume panel lies over the dimmed Main menu or Title and is closed by the X at its top right (LR-K5 (2), the lead's F7); its buttons are RESUME (gold) and ABANDON (iron).")

# ---- LR234 and LR-U17: first hand and first chest
for e in each(lambda e: "Skip with no number" in e['change']):
    ch(e, "change", "Skip with no number", "Skip with its number, `+1 XP` (`run.card.tool_skip_xp`)", "LR234",
       "The text file and exact rule C6 win; C5 never pays less than 1.")
    ch(e, "test", "Skip unnumbered", "Skip showing `+1 XP`", "LR234", "Read back by eye.",
       "owed", "Read the shown UI85 first-hand picture of this shape (it must report that Skip shows no number) and a by-code dummy with `+1 XP` (it must pass).")
    olds = [x for x in e['pass_in'] if "clean card/tool facings only, no run data" in x]
    assert len(olds) == 1
    shape = e['new'].split('-')[1]
    ch(e, "pass_in", olds[0], f"UI58-{shape} card face (the one face of LR143: picture tile on the left, dark ink name on parchment) and tool facings only, no run data",
       "LR-U17", "UI21 moment 1 is the Round 5 face with gold names; UI58 carries the one face.")
P = "Keep the keyed chest lesson during both reveal and summary."
for e in each(lambda e: P in e['change']):
    ch(e, "change", P, "Keep a keyed chest lesson during both reveal and summary, each from its own key: the reveal, where Skip is, prints `run.teach.first_chest` (`Skip the show any time. The reward is the same.`); the summary prints `run.teach.first_chest_collect` (`Press Collect to take it.`). Skip is not added to the summary.",
       "LR-U17", "Two keys, so that each sentence stands where its control is (the lead's F10).")
    P2 = "Verify no Redraw for fresh profile or Skip on summary"
    assert P2 in e['test']
    ch(e, "test", P2, "Verify no Redraw for fresh profile or Skip on summary, and that the summary prints `Press Collect to take it.` and not the sentence `Skip the show any time.`",
       "LR-U17", "Read back by eye.",
       "owed", "Read the shown UI85 summary picture of this shape (on UI85-2_m2, UI85-3_m2_c and UI85-4_m2 it must report the sentence as present) and a by-code dummy without it (it must pass).")

# ---- LR-U22: Defeat hint
e = find('UI63-3', 'UI28-3 m1')[0]
ch(e, "change", "the MIGHT buy hint their own space", "the MIGHT buy hint their own space, the hint on its own line beside the UPGRADES button and outside its plate",
   "LR-U22", "The text file's room (313/11/2, beside UPGRADES) settles it.")
ch(e, "test", "and `Your gold can buy MIGHT.`; measure at least 48 pt per action.",
   "and `Your gold can buy MIGHT.` on its own line outside every button's plate; measure at least 48 pt per action.",
   "LR-U22", "Read back by eye.",
   "owed", "Read UI63-3_m1 take 2 (it must report the hint inside the UPGRADES button) and a by-code dummy with the hint outside (it must pass).")

# ---- LR-U19: upright Loadout
e = find('UI73-3', 'UI38-3 m1')[0]
ch(e, "pictures", 1, 2, "LR-U19", "Two moments: the mount picker open, then the weapon picker open.")
ch(e, "test", "Count nine mount slots including the separate Giant Boar;",
   "No picture opens both pickers; a closed picker is a one-line row naming what is equipped. On the weapon-picker moment make the read-backs above. On the mount-picker moment count nine mount slots including the separate Giant Boar;",
   "LR-U19", "The plan's one picker at a time wins; captions stay at their keyed sizes.",
   "owed", "Run on UI73-3_m1 take 2 (it must report both pickers open and mount captions at 9.0 to 10.1 pt) and on a by-code pair of dummies (they must pass).")
e = find('UI73-3', 'UI38-3 m2')[0]
ch(e, "change", "one picker open at a time", "one picker open at a time (here the weapon picker; the confirm is laid over the composed weapon-picker moment, so the parent's words and mounts are that moment's)",
   "LR-U19", "The dimmed parent of the shown take names five mounts wrongly and differs from moment 1.")

# ---- LR-U20: Outfitter
for name, P in (('UI74-3', "smallest text >= 11 pt (33 px type; >= 12 pt / 36 px on tabs)"), ('UI74-4', "smallest text >= 11 pt (33 px type; >= 12 pt on tabs)")):
    e = find(name)[0]
    ch(e, "test", P, P[:-1] + "; look names >= 16 pt on up to two lines; ACHIEVEMENT and its task and count >= 14 pt; no text shrunk to fit a cell); Moment 2's grid is a scroll state of Moment 1's list",
       "LR-U20", "The 16 and 14 pt rooms are in the text file; the entry's Test did not carry them.",
       "owed", f"Run on the shown {name} pictures (names must report at 13.6 to 14.9 pt and achievement lines at 11.8 to 13.3 pt) and on a by-code dummy with 16 and 14 pt type (it must pass).")

# ---- LR-U12 (d), LR-U16, LR-U3: Land view
e = find('UI71-3')[0]
ch(e, "test", ">= 16 pt / 48 px on level lines", ">= 16 pt / 48 px on every line inside the Level Panel; the land name and START 11 pt or more, a button label 15 pt or more; Back is the arrow in its icon box and carries no word (LR-K5)",
   "LR-U12", "Point (d): which lines are level lines.",
   "owed", "Run cap_height on UI71-3 shown pictures with the Level Panel's lines boxed (result UNKNOWN to the drafter) and on a by-code dummy.")
ch(e, "test", "BACK, START and all 10 numbered map seals >= 48x48 pt (144x144 px at 1179 px width, scaled by width)",
   "the Back arrow's icon box at least 48 by 48 pt (LR-K5, LR-K3 (5)) and START at the size of LR223; all 10 numbered map seals drawn at least 52 pt across, with touch rectangles >= 52x52 pt and 8 pt apart",
   "LR-U16", "The old line measured the drawn seal at 48.",
   "owed", "Run on UI71-3_m3_c take 2 (it must report seals at 41.6 to 49.0 pt) and on a by-code dummy with 52 pt seals (it must pass).")
for fol, P in (('UI36-4 m1', "BACK, START and every visible map seal >= 48x48 pt"), ('UI36-4 m2', "BACK, START and every visible seal >= 48x48 pt"),
               ('UI36-4 m3', "BACK and every visible seal >= 48x48 pt"), ('UI36-4 m4', "BACK, START and every visible numbered seal >= 48x48 pt")):
    e = find('UI71-4', fol)[0]
    ch(e, "test", P, "the Back arrow's icon box at least 48 by 48 pt (LR-K5, LR-K3 (5))" + (" and START at the size of LR223" if "START" in P else "") + "; every visible seal drawn at least 52 pt across, with touch rectangles >= 52x52 pt and 8 pt apart; the old floor read >= 48x48 pt",
       "LR-U16", "Sideways phone Land view.",
       "owed", "Run on the shown UI71-4 picture of this moment (seal sizes on it UNKNOWN to the drafter) and on a by-code dummy with 52 pt seals (it must pass).")
for e in each(lambda e: 'research/round6/tools/fog_check.py' in e['test']):
    P = 'research/round6/tools/fog_check.py --preset keep_land' if 'research/round6/tools/fog_check.py --preset keep_land' in e['test'] else 'research/round6/tools/fog_check.py'
    ch(e, "test", P, "the second-pass copy of fog_check.py, with boxes read from a file (set by rule before the first score, each moment on its own boxes: the layout rectangle shrunk 10% on each side, less plaques, flags, seals, badges, tooltips and the selected seal's glow)",
       "LR-U3", "The keep_land preset is retired; the thresholds of LR126 do not change.",
       "owed", "Write the second-pass copy of the tool. It must fail Round 5 UI35-1 to UI35-4 and pass UI12-1 (LR229 (1)); then run it on this entry's pictures.")

# ---- LR-U12 (b), (c), (e)
for e in each(lambda e: "UI17-1 kit: NEW badge part" in e['pass_in']):
    ch(e, "pass_in", "UI17-1 kit: NEW badge part", "the kit's gold `badge` part, laid by code", "LR-U12", "Point (b) and LR-K10 (20): UI17-1 has no NEW badge part; the NEW badge is the kit's gold badge.")
e = find('UI68-3')[0]
ch(e, "change", "Make the Resume card one target with its build slots unframed.",
   "Make the Resume card one target. A filled build slot is an icon with its rank pips and an empty slot is the kit's `slot` part at low opacity, the same as the Pause tray; no slot has a button frame of its own.",
   "LR-U12", "Point (c) and LR-K10 (14).")
ch(e, "test", "Build slots carry no frame of their own.",
   "Build slots carry no button frame of their own: a filled slot is an icon with its rank pips, an empty slot the kit's `slot` part at low opacity, the same as the Pause tray.",
   "LR-U12", "Point (c). Read by eye.",
   "owed", "Read UI68-3_m1_c take 4 and the Round 5 UI33-3 moment 1 against the reworded line (results UNKNOWN to the drafter) and a by-code dummy.")
e = find('UI67-2', 'UI32-2 m3')[0]
ch(e, "test", "RESUME card shows Save A's 6 weapon + 6 relic slots",
   "RESUME card shows Save A's 6 weapon slots filled and 6 relic slots, 4 filled with rank pips and 2 empty, each the kit's `slot` part at low opacity",
   "LR-U12", "Point (c): UI67-2 and UI67-4 asked two different counts for one save.",
   "owed", "Count on the shown UI67-2_m3 picture (result UNKNOWN to the drafter) and on a by-code dummy.")
e = find('UI67-4')[0]
ch(e, "test", "Moment 3 shows 6 weapon + 4 relic rank badges",
   "Moment 3 shows 6 weapon and 4 relic rank badges and 2 empty relic slots, each the kit's `slot` part at low opacity",
   "LR-U12", "Point (c).",
   "owed", "Count on the shown UI67-4_m3 picture (result UNKNOWN to the drafter) and on a by-code dummy.")
e = find('UI69-3')[0]
ch(e, "pass_in", "UI17-1 dark-iron panel and toggles", "UI17-1 dark-iron panel and toggles; UI56-1 as the dim paused backdrop of moment 8", "LR-U12", "Point (e): Settings opened from Pause sits over a paused run.")

# ---- LR-U4: destructive red
for name, fol, P in (('UI69-1', 'UI34-1 m5', "DELETE SAVE button fill has CIE76 dE >= 28 against the header wax seal and >= 4.5:1 contrast behind its label"),
                     ('UI69-2', 'UI34-2 m5', "DELETE SAVE fill CIE76 dE >= 28 from the header wax seal and label contrast >= 4.5:1"),
                     ('UI69-3', 'UI34-3', "Moment 5 DELETE SAVE CIE76 dE >= 28 from wax seal and contrast >= 4.5:1"),
                     ('UI69-4', 'UI34-4 m5', "DELETE SAVE CIE76 dE >= 28 from wax seal and contrast >= 4.5:1")):
    e = find(name, fol)[0]
    lead = "Moment 5 " if name == 'UI69-3' else ""
    ch(e, "test", P, lead + "DELETE SAVE fill is set by code: the mean of the button's face is within CIE76 dE 2 of `#CC2C16`; the label is white",
       "LR-U4", "One test (LR-K10 (8)). It carries the old lines: `#CC2C16` reads dE 35.1 from the seal sample (122,30,20) and its white label 5.33 to 1. The fill is set by code, not asked of the generator.",
       "owed", "Done by arithmetic by the drafter (CIE76): the shown orange fills, as working_picks_reader_a measured them, read dE 30.4 (UI69-1), 19.2 (UI69-2), 27.4 (UI69-3) and 26.1 (UI69-4) from `#CC2C16`, and the Round 5 fills (107,12,11) to (125,24,22) read 38.8 to 34.0, so all fail. Owed: the run on the shown Round 6 picture of this shape (it must report a face more than dE 2 from `#CC2C16`) and on the recoloured picture (it must pass).")

# ---- LR-U18: ribbon height on UI86
P = "Compare all seven ribbon masks for matching padding/trim and all baselines at 0°"
for e in each(lambda e: e['new'].startswith('UI86-') and P in e['test'] and e['device'] != 'computer'):
    ch(e, "test", P, P + "; the ribbon is one kit part at least 36 pt high (LR-K4 (6)) that keeps 8 pt above and below its words, so a caption of two 12 pt lines stands in a ribbon of 44.8 pt or more",
       "LR-U18", "One ribbon part on the touch shapes, at least 36 pt high, which grows with its words (the lead's F12). The computer entries are left for the lead: LR-K4 draws the computer at 1.40 times the pt sizes (about 50 px), and the kit order gives the caption ribbon 48 to 80 px there.",
       "owed", "Run on the shown UI86 ribbons (they must report 24, 39 and 71 pt on the upright phone, 30 and 69 pt on the iPad, 29 and 35 pt on the sideways phone) and on two by-code dummies, a one-line caption in the 36 pt part and a two-line caption in a 44.8 pt part (both must pass).")

# ---- LR-U2: computer and iPad shape line where the entry says there is none
P = "the shape test of LR125 covers the two phone shapes only"
for e in each(lambda e: P in e['test']):
    t = "1.778" if e['device'] == 'computer' else "1.333"
    assert e['device'] in ('computer', 'iPad'), e['new']
    ch(e, "test", P, f"its width over height is {t} within 0.005 (LR-U2)", "LR-U2",
       "Proved by arithmetic by the drafter: 1717 by 916 is 1.874 and fails; 1672 by 941 is 1.7768 and 1448 by 1086 is 1.3333, and both pass.")
P = "The frame keeps its Round 5 shape (1717 by 916): the computer has no shape test, and an edit does not change a frame (LR104)."
for e in each(lambda e: P in e['change']):
    ch(e, "change", P, "The computer's shape test is 1.778 within 0.005 (LR-U2); the Round 5 frame of 1717 by 916 is 1.874 and fails it, so this screen is composed again at 1920 by 1080 (LR231).",
       "LR-U2", "An edit still returns its source's size (LR104, LR228); the source frame itself is the fault.")
P = "Frame as passed in (1717 by 916)."
for e in each(lambda e: P in e['test']):
    ch(e, "test", P, "Width over height 1.778 within 0.005 (LR-U2).", "LR-U2",
       "Proved by arithmetic by the drafter: 1717 by 916 is 1.874 and fails; 1672 by 941 is 1.7768 and passes.")

# ---------------------------------------------------------------- checks of entry changes
FIELDS = {"change", "keep", "test", "pass_in", "pictures", "device", "plate"}
seen = set()
for c in C:
    assert c['field'] in FIELDS, c
    es = [x for x in find(c['entry'], c['follows']) if x['action'] == c['action']]
    assert len(es) == 1, (c['entry'], c['follows'], len(es))
    v = es[0][c['field']]
    if isinstance(v, list): ok = c['old'] in v
    elif isinstance(v, str): ok = c['old'] in v and v.count(c['old']) == 1
    else: ok = v == c['old']
    assert ok, ("old not found once", c['entry'], c['follows'], c['field'], c['old'])
    key = (c['entry'], c['follows'], c['action'], c['field'], str(c['old']))
    assert key not in seen, key
    seen.add(key)
    for k in ('new', 'note'):
        assert '!' not in str(c[k])
json.dump(C, open('entry_changes.json', 'w'), indent=1, ensure_ascii=False)
import collections
print(len(C), "entry changes;", sum(1 for c in C if c.get('proof') == 'owed'), "with proof owed")
print(sorted(collections.Counter(c['ruling'] for c in C).items()))

# ---------------------------------------------------------------- verdict changes
V = []
def landed(pic, take):
    r = [p for p in LANDED if p['pic'] == pic and str(p['take']) == str(take)]
    assert len(r) == 1, (pic, take, len(r))
    return r[0]
def vc(pic, take, to, route, why, ruling, frm=None):
    p = landed(pic, take)
    f = frm or p['verdict']
    assert f in ('pass', 'fault', 'terminal'), (pic, f)
    assert to in ('pass', 'fault', 're-test', 'tie') and '!' not in why
    V.append({"pic": pic, "take": int(take), "from": f, "to": to, "route": route, "why": why, "ruling": ruling,
              "shown_at_landing_11": bool(p['shown']) if not isinstance(p['shown'], str) else p['shown'] == 'True'})

vc('UI67-3_m3_c', 2, 'fault', 'compose', "The gear was moved, enlarged 1.12 times and laid at about 5 to 54 pt from the top, outside the upright safe box, with two rims clipped by 10 px; code may not move or scale a control to make a crop fit.", 'LR-U5')
for pic, take, hue in (('UI69-1_m5', 2, 27), ('UI69-2_m5', 1, 17), ('UI69-3_m5_c', 2, 23), ('UI69-4_m5', 2, 27)):
    vc(pic, take, 'fault', 'by code', f"DELETE SAVE fill is orange (hue {hue} degrees with a black label, MEASURED by a helper, research/round7/reports/working_picks_reader_a/notes.md lines 16 to 19), which is not within CIE76 dE 2 of #CC2C16 (the four fills read dE 19.2 to 30.4 from it, MEASURED by the screens drafter by arithmetic on that helper's medians); recolour the plate to #CC2C16 inside its mask and set the white label again.", 'LR-U4')
for pic, take in (('UI84-1_m1', 1), ('UI84-1_m2', 1), ('UI86-1_m1_c', 1)):
    f = landed(pic, take)['file']
    wh = re.search(r'(\d+x\d+)\.\w+$', f)[1]
    vc(pic, take, 'fault', 'compose', f"Computer picture at the Round 5 frame {wh.replace('x', ' by ')}, width over height 1.87, outside 1.778 within 0.005 (file size as LANDED.json names it).", 'LR-U2')
V[1]['why'] += " Its frame of 1717 by 916 also fails the computer shape test of LR-U2; that part is composed."
for pic, take in (('UI71-1_m3', 2), ('UI71-2_m3', 2), ('UI71-3_m3_c', 2), ('UI71-4_m3', 2), ('UI71-3_m2_c', 2)):
    p = landed(pic, take)
    extra = " Its other faults (BACK and seal sizes) stand." if pic.startswith('UI71-3') else ""
    vc(pic, take, 're-test', 're-test', "Fog is scored again on boxes set by rule, each moment on its own boxes, with the selected seal's glow and badge cut out; the earlier score used hand-marked or shifted boxes." + extra, 'LR-U3')
for f in FIX:
    if f['pic'].startswith('UI66'):
        vc(f['pic'], f['take_shown'], 'pass', 'stands', "Keep said leave the control alone and the Test said 48 pt; LR223 answers, the size is written on the tile and there is no fault. Listed as a fault in fixes.json (" + f['fault'] + "); LANDED.json at the eleventh landing already shows it as a pass.", 'LR-U9', frm='fault')
for pic, take in (('UI59-3_m1', 1), ('UI59-3_m3', 1), ('UI59-4_m1', 1), ('UI59-4_m4', 2)):
    vc(pic, take, 'fault', 'compose', "The fault stays but its reason changes: the Skip is under the 52 pt drawn height of LR223, not a mismatch with UI22; the Skip is one kit part laid by code.", 'LR-U6')
for pic in ('UI59-4_m2', 'UI59-4_m3'):
    vc(pic, 2, 'fault', 'compose', "The fault stays, and gains one not written on the tile: a second plain word Skip at the bottom right (MEASURED by eye by a helper on a crop; LANDED.json says single bottom-left Skip). Skip is one kit part laid by code.", 'LR-U6')
vc('UI61-3_m1', 1, 'fault', 'compose', "Becomes the shown take: it has the Time, Gold and Kills header, the four plan buttons and the frozen run. Its faults of shape (0.4008) and size stay written; a look reference until composed.", 'LR-U23')
vc('UI61-3_m1', 2, 'fault', 'stands', "Is hidden: three buttons with ABANDON RUN, no header and no run behind (MEASURED by eye by a helper); those faults are written beside its shape fault.", 'LR-U23')
vc('UI64-1_m3', 1, 'fault', 'compose', "Becomes the shown take: it reads GIANT BOAR RAIDER over GIANT at 05:00. Its fault of shape (0.5546) stays written; a look reference until composed.", 'LR-U23')
vc('UI64-1_m3', 2, 'fault', 'stands', "Is hidden: it names Castellan Vane over APPROACHES at 04:00 (MEASURED by eye by a helper), a fault of words written beside its 10.5 pt label.", 'LR-U23')
vc('UI86-3_m6', 2, 'fault', 'compose', "Gains a fault not written on the tile: the wrong beat. It shows the copy still standing and no lane, where the plan and the entry ask for the copy gone and the Cut-in lane from the new feet (MEASURED by eye by a helper).", 'LR-U18')
vc('UI86-4_m3_c', 1, 'fault', 'compose', "The fault stays; the way changes: carrier and bracket are placed together by code, the bracket flat and crosswise, not fitted to the painting.", 'LR-U18')
vc('UI73-3_m1', 2, 'fault', 'compose', "The fault stays and its cause is the entry: it asked for one picker open and for both lists to be read. Composed as two moments, one picker open in each.", 'LR-U19')
vc('UI73-3_m2', 2, 'fault', 'compose', "Gains a fault not written on the tile: the dimmed parent names its mounts Wolf, Bull, Leopard, White Bear and Wyvern, not the catalogue's names, and differs from moment 1 (MEASURED by eye by a helper). The confirm is laid over the composed weapon-picker moment.", 'LR-U19')
vc('UI63-3_m1', 2, 'fault', 'compose', "Gains a fault not written on the tile: the first-defeat hint sits inside the UPGRADES button (MEASURED by eye by a helper); it belongs on its own line beside the button.", 'LR-U22')
vc('UI76-3_m1_c', 1, 'fault', 'compose', "The mutation rows are tapped, so the Fire row at 23.5 pt (MEASURED by a helper) is under the 52 pt row height; whatever its verdict was on rows, it is a fault of size now.", 'LR-U21')
vc('UI56-1', 2, 're-test', 'compose', "The upright HUD's own tile: the Screen 3 table it was drawn to puts the Pause about 25 to 73 pt down and the top row above y 60, outside the upright safe box. Not opened by the drafter; if the picture follows the table, the fault is charged here once (LR236) and the HUD is laid again from y 60.", 'LR-U5')
seen = set()
for v in V:
    k = (v['pic'], v['take']); 
    if k in seen: print("NOTE two rows for", k)
    seen.add(k)
json.dump(V, open('verdict_changes.json', 'w'), indent=1, ensure_ascii=False)
print(len(V), "verdict changes;", sorted(collections.Counter((v['from'], v['to']) for v in V).items()))
