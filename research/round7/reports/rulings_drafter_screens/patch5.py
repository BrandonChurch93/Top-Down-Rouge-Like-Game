def patch(p, pairs):
    s=open(p).read()
    for old,new in pairs:
        assert s.count(old)==1,(p,s.count(old),old[:80]); s=s.replace(old,new)
    open(p,'w').write(s)

# ---------------- rows
patch('build_rows.py', [
# U20
("MEASURED by the screens drafter with the plan's model: `Crown of Swords Horse Cloth` on two lines needs 15 letters a line, 15 x 16 x 0.52 / 0.95 = 131 pt; a three-column cell on the upright phone is at most (361 - 16) / 3 = 115 pt and a two-column cell 176 pt, which holds 22 letters a line at 14 pt.",
 "MEASURED by the text tools builder (its `list/text_file_edits.md` line 62 and `list/text_fit.md` line 186, in the compose tool's folder; the lead's TF4 in `research/round7/lead/RULINGS-4.md`): the widest of the 69 look names is `Black and white dye, quartered`, 232.6 pt on one line at 16 pt in Vollkorn Bold; `Crown of Swords Horse Cloth`, the word this cell named until Nov 30, 2026, is not a look name. MEASURED by the screens drafter with the same tool (`dk.measure`, Nov 30, 2026, about 3:10 AM MT): the same figure, 232.6 pt; in a width of 176 pt the name wraps to two lines of 154.0 and 75.3 pt, and in 115 pt to three. So what follows: a three-column cell on the upright phone, at most (361 - 16) / 3 = 115 pt, cannot hold it on two lines; the two-column cell of 176 pt holds it on two lines at 16 pt, with 11 pt to spare at each side of the wider line; on one line it fits neither. The achievement task's fit in that cell at 14 pt is not measured here."),
# U14 ruling
("Tab labels are 15 pt (LR-K7 (2)); the tab rows of `game-plan/GAME-PLAN-text.md` that said 12 and 14 pt are corrected.",
 "Tab labels are 15 pt (LR-K7 (2)); the tab rows of `game-plan/GAME-PLAN-text.md` that said 12 and 14 pt are corrected. On every tab the label stands at least 16 pt from the plate's left and right edges, selected or not, so a tab's room is its width less 32 pt. The selected tab's plate carries no rivets on any screen. Selecting a tab never changes its width or moves its label. Tabs in one row are equal in width where every label keeps its 16 pt; a row that cannot give that, at equal widths or with equal padding, becomes a grid of fewer columns with equal cells. The Codex's tabs on the upright phone are such a grid, two by two, with equal cells of 176.5 pt and a room of 144 pt each, and not three in a row. The Store's six tabs stay three by two at 115 pt, with a room of 83 pt."),
# U14 why
("MEASURED by the screens drafter with that tool's own sum (0.66 of the size for a capital, 95% of the room), Nov 30, 2026: at 15 pt `BESTIARY` needs a room of 84 pt, and the Codex tab widths that the lead's rule gives from the real widths (`research/round7/lead/RULINGS-3.md`, F2: ARMOURY 78.4, BESTIARY 74.8, ACHIEVEMENTS 122.6 pt) leave it 81.9 pt, so the three Codex rooms in the text file are worked out by the same rule from the tool's letter widths (79, 89 and 128 pt) until the tool measures the real face. Case against: none for the list; for the Codex rooms, they are the tool's figures and not the tab widths a layout file will give.",
 "STATED `research/round7/lead/RULINGS-5.md`, Part 6, L15, and the lead's mail of 3:06 AM MT, Nov 30, 2026: MEASURED by the lead on the composed pictures, each rivet of the selected tab's plate ends 17.6 pt from the plate's edge; on the Codex picture three tabs in a row leave 11.5 pt beside each word and `BESTIARY` lies on the rivets; the real widths at 15 pt are ARMOURY 78.4, BESTIARY 74.8 and ACHIEVEMENTS 122.6 pt (MEASURED again by the screens drafter with `dk.measure`, the same figures, and WEAPONS 77.0 pt). MEASURED by the screens drafter by arithmetic: two columns in 361 pt with one 8 pt gap are 176.5 pt each, less 32 pt is 144.5 pt, which holds the widest label with 11 pt to spare at each side beyond the 16; a Store tab of 115 pt less 32 pt is 83 pt, which holds WEAPONS. The rooms 79, 89 and 128 pt that this row gave for three Codex tabs in a row until 3:06 AM MT were worked from the text tool's letter widths and are withdrawn; the new rooms pass both the real measure and `check_text.py`. The lead's mail names four words in the Codex grid, the fourth `STABLE` (57.6 pt). The plan has three Codex tabs and three keys (`game-plan/GAME-PLAN-text.md` lines 523 to 525; `game-plan/SCREENS-menus.md` line 564), and the Stable is a door of its own on the Main menu (LR123); on the test picture `STABLE` is a locked button under the tabs. So this row names three tabs, the fourth cell is empty, and what stands in it is left to the lead. Case against: none for the list. For the grid: two rows of tabs take 60 pt more of the upright Codex than one row, and three tabs in four cells leave one cell empty."),
])

# ---------------- apply.py
patch('apply.py', [
("Tabs in one row are equal in width where every label fits; where one does not, each tab is as wide as its label plus the same padding, never under 88 pt, and the row still fills its box (LR244).",
 "On every tab the label stands at least 16 pt from the plate's left and right edges, selected or not; the selected tab's plate carries no rivets; selecting a tab never changes its width or moves its label. Tabs in one row are equal in width where every label keeps that room; where one does not, each tab is as wide as its label plus the same padding, never under 88 pt, and the row still fills its box; a row that still cannot give the 16 pt becomes a grid of fewer columns with equal cells. So the Codex's tabs (`ARMOURY`, `BESTIARY`, `ACHIEVEMENTS`) on the upright phone stand in a grid of two by two with equal cells of 176.5 pt, not three in a row (LR244, LR-U14)."),
("| 99/15/2 | Tab label, 15 pt on up to two lines; the room is the 115 pt tab less 8 pt each side (LR244; 100/12/1 until Nov 30, 2026) |",
 "| 83/15/2 | Tab label, 15 pt on up to two lines; the room is the 115 pt tab less 16 pt each side (LR244, LR-U14; 100/12/1 until Nov 30, 2026) |"),
('("armoury", "ARMOURY", "MEASURED UI15-1", "100/14/1", 79), ("bestiary", "BESTIARY", "MEASURED UI15-1", "100/14/1", 89),',
 '("armoury", "ARMOURY", "MEASURED UI15-1", "100/14/1", 144), ("bestiary", "BESTIARY", "MEASURED UI15-1", "100/14/1", 144),'),
('"MEASURED UI15-1 (drawn `DEEDS` on UI7-1 is MEASURED, retired)", "120/14/1", 128)):',
 '"MEASURED UI15-1 (drawn `DEEDS` on UI7-1 is MEASURED, retired)", "120/14/1", 144)):'),
])
s=open('apply.py').read()
a=s.index('| {_room}/15/1 | Tab label, 15 pt. Working room on the upright phone:'); b=s.index('\n',a)
s=s[:a]+'| {_room}/15/1 | Tab label, 15 pt. On the upright phone the Codex\'s tabs stand two by two in equal cells of 176.5 pt, not three in a row; the room is the cell less 16 pt each side (LR244, LR-U14; {_old} until Nov 30, 2026) |")'+s[b:]
s=s.replace("rows are set to 15 pt (F1, F2).", "rows are set to 15 pt (F1, F2), with rooms of the tab less 16 pt each side (the lead's L15: Store 83, Codex 144 in a grid of two by two).")
open('apply.py','w').write(s)

# ---------------- prompt notes
patch('prompt_notes.md', [
("Tabs in a row are equal in width where every label fits; where one does not, each is as wide as its label plus the same padding, never under 88 pt, and the row fills its box.",
 "The label stands at least 16 pt from the plate's left and right edges, selected or not. The selected tab's plate has no rivets. Selecting never changes a tab's width or moves its label. Tabs in a row are equal in width where every label keeps its 16 pt; where one does not, each is as wide as its label plus the same padding, never under 88 pt, and the row fills its box; a row that still cannot give the 16 pt becomes a grid of fewer columns with equal cells. The Codex on the upright phone is two by two with cells of 176.5 pt (LR-U14)."),
])
