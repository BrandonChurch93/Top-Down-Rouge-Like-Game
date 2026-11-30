def patch(p, pairs):
    s=open(p).read()
    for old,new in pairs:
        assert s.count(old)==1,(p,s.count(old),old[:80]); s=s.replace(old,new)
    open(p,'w').write(s)
def between(p, start, end, new):
    s=open(p).read()
    assert s.count(start)==1,(p,'start',s.count(start),start[:60])
    a=s.index(start); b=s.index(end,a); 
    s=s[:a]+new+s[b:]
    open(p,'w').write(s)

# ---------------- rows: U14 ruling
between('build_rows.py', "Tab labels are 15 pt (LR-K7 (2)); the tab rows of", " On the computer the smallest text is 18 px",
"Tab labels are 15 pt (LR-K7 (2)), but for a whole row laid at 14 or 13 pt by step (c) below; the tab rows of `game-plan/GAME-PLAN-text.md` that said 12 and 14 pt are corrected. On every tab the label stands at least 16 pt from the plate's left and right edges, selected or not, so a tab's room is its width less 32 pt. The selected tab's plate carries no rivets on any screen. Selecting a tab never changes its width or moves its label. A row of tabs is laid by the first of these steps that gives every label its 16 pt: (a) equal widths at 15 pt; (b) each tab its label plus the same padding at 15 pt, none under 88 pt, the row filling its box; (c) as (b) with every label of that row at 14 pt, then at 13 pt, never lower and never one tab alone; (d) a grid of fewer columns at 15 pt in which every row fills the width, so that no cell stands empty. On the upright phone: the Codex's three tabs stand in one row at 13 pt by (c), 103.3, 100.2 and 141.6 pt wide, with rooms of 71, 68 and 109 pt, and they are 15 pt on the other shapes; the Outfitter's five tabs stand three over two by (d), the top cells 115 pt wide with rooms of 83 pt and the bottom cells 176.5 pt wide with rooms of 144 pt; the Store's six tabs stay three by two at 115 pt, with rooms of 83 pt. Every badge grows with Text size, and its plate with it, whatever case its word is set in; the word is set in the case its text key gives.")
# ---------------- rows: U14 why
between('build_rows.py', "STATED `research/round7/lead/RULINGS-5.md`, Part 6, L15, and the lead's mail of 3:06 AM MT", " PROPOSAL of Project Planner.",
"STATED `research/round7/lead/RULINGS-5.md`, Part 6, L15 as amended at 3:12 AM MT, Nov 30, 2026, and L2a: MEASURED by the lead on the composed pictures, each rivet of the selected tab's plate ends 17.6 pt from the plate's edge, three Codex tabs in a row at 15 pt leave 11.5 pt beside each word and `BESTIARY` lies on the rivets; MEASURED by the lead on a look-only mock of four ways (the lead's `proof/tabs_mock.png`, not opened by the screens drafter), two tabs over one full-width tab read as two tabs and a button, two by two leaves a hole, and both take 60 pt from the Bestiary's grid; MEASURED by the lead on Round 6 UI78-3 take 2, the three tabs stand in one row. MEASURED by the screens drafter with `dk.measure` (Vollkorn Bold, letter spacing 0.02 em, Nov 30, 2026, about 3:14 AM MT), Codex: at 15 pt ARMOURY 78.4, BESTIARY 74.8 and ACHIEVEMENTS 122.6 pt, so in step (a) ACHIEVEMENTS is 7.6 pt wider than an equal tab of 115 pt and step (b) gives 11.5 pt at each side; step (c) at 14 pt (73.2, 69.8 and 114.4 pt) gives 14.6 pt; at 13 pt (67.9, 64.9 and 106.2 pt, 239.0 in all) it gives (361 - 16 - 239.0) / 6 = 17.7 pt, so (c) holds at 13 pt in the real face, with tabs of 103.3, 100.2 and 141.6 pt, none under 88. The lead's figures by proportion were 67.9, 64.8 and 106.3 pt. Capitals at 13 pt stand 8.8 pt high, over the 7.5 pt floor of LR-K4 (5). Outfitter, MEASURED the same way at 15 pt: ARMOUR 69.4, DYES 39.0, BANNERS 72.7, CARD FRAMES 110.3 and HORSE CLOTH 108.3 pt; five tabs of 88 pt with four 8 pt gaps need 472 pt against 361, so (a), (b) and (c) fail at every size and (d) gives three over two; the widest word of the top row keeps 21 pt at each side and the widest of the bottom row 33 pt. A Store tab of 115 pt less 32 pt is 83 pt, which holds WEAPONS (77.0 pt). `check_text.py` counts a capital as 0.66 of the size and uses 95% of the room, so for eight capitals at 13 pt it asks a room of 73 pt and refuses `BESTIARY` in its real room of 68 pt, though the word is 64.9 pt wide; the text file carries 73 for that one key as a working number, marked, until the corrected tool lands (the lead's TF7, `research/round7/lead/RULINGS-4.md`), and the real rooms 71 and 109 for the other two. The rooms this row gave before (79, 89 and 128 for a row at 15 pt, then 144 for a grid of two by two) are withdrawn; the plan has three Codex tabs (`game-plan/SCREENS-menus.md` line 564) and the Stable is a door of the Main menu (LR123). Case against: none for the list. For the Codex row: 13 pt is the one tab label in the game under 15 pt, and a player comes to it from the Store's 15 pt tabs; the lead's item gives the reasons one row at 13 pt is taken over two rows at 15 pt. For the Outfitter: its tabs take two rows, 60 pt more than one row.")

# ---------------- apply.py
between('apply.py', "Set tab labels at 15 pt or more, on one or two lines inside the 52 pt tab (LR244; 12 pt until Nov 30, 2026), and item names", '")\n',
"Set tab labels at 15 pt, on one or two lines inside the 52 pt tab (LR244; 12 pt until Nov 30, 2026), and item names at 16 pt with room to wrap. On every tab the label stands at least 16 pt from the plate's left and right edges, selected or not; the selected tab's plate carries no rivets; selecting a tab never changes its width or moves its label. A row of tabs is laid by the first of these that gives every label its 16 pt: (a) equal widths at 15 pt; (b) each tab its label plus the same padding at 15 pt, none under 88 pt, the row filling its box; (c) as (b) with every label of that row at 14 pt, then at 13 pt, never lower and never one tab alone; (d) a grid of fewer columns at 15 pt in which every row fills the width, so no cell stands empty. On the upright phone the Store's six tabs are three by two by (a); the Codex's three tabs (`ARMOURY`, `BESTIARY`, `ACHIEVEMENTS`) stand in one row at 13 pt by (c), 103.3, 100.2 and 141.6 pt wide; the Outfitter's five tabs stand three over two by (d), the top cells 115 pt and the bottom cells 176.5 pt wide (LR244, LR-U14).")
s=open('apply.py').read()
a=s.index('for _key, _word, _src, _old, _room in (("armoury"'); b=s.index('\n\n',a)
new='''for _key, _word, _src, _old, _room, _note in (
        ("armoury", "ARMOURY", "MEASURED UI15-1", "100/14/1", 71, "the room is its 103.3 pt tab less 16 pt each side"),
        ("bestiary", "BESTIARY", "MEASURED UI15-1", "100/14/1", 73, "73 is a working number, the least room `check_text.py` takes for eight capitals at 13 pt; the real room is 68 pt, its 100.2 pt tab less 16 pt each side, and the word is 64.9 pt wide"),
        ("achievements", "ACHIEVEMENTS", "MEASURED UI15-1 (drawn `DEEDS` on UI7-1 is MEASURED, retired)", "120/14/1", 109, "the room is its 141.6 pt tab less 16 pt each side")):
    ed("LR-K7", T,
       f"| `menu.codex.tab_{_key}` | `{_word}` | {_src} | {_old} | |",
       f"| `menu.codex.tab_{_key}` | `{_word}` | {_src} | {_room}/13/1 | Tab label. On the upright phone the Codex's three tabs stand in one row at 13 pt, each its label plus the same padding of 17.7 pt; {_note}. On the other shapes the label is 15 pt (LR244, LR-U14; {_old} until Nov 30, 2026) |")'''
s=s[:a]+new+s[b:]
old="with rooms of the tab less 16 pt each side (the lead's L15: Store 83, Codex 144 in a grid of two by two)."
assert s.count(old)==1
s=s.replace(old,"with rooms of the tab less 16 pt each side (the lead's L15: Store 83/15/2; the Codex's three in one row at 13 pt on the upright phone, 71, 73 and 109, where 73 is a working number for `check_text.py` and the real room is 68).")
open('apply.py','w').write(s)
patch('apply.py', [
("(buttons, tabs, header titles, badges), the title lettering and the HUD's numerals and name plate keep their size (LR-T1).",
 "(buttons, tabs, header titles), the title lettering and the HUD's numerals and name plate keep their size; every badge grows, and its plate with it, whatever case its word is set in (LR-T1)."),
("(buttons, tabs, header titles, badges), the title lettering, and the HUD's numerals and name plate; the layout role carries the flag, not the typeface style (LR-T1).",
 "(buttons, tabs, header titles), the title lettering, and the HUD's numerals and name plate; the layout role carries the flag, not the typeface style. Every badge grows, and its plate with it, whatever case its word is set in; the word is set in the case its text key gives (LR-T1)."),
])

# ---------------- prompt notes
between('prompt_notes.md', "- Tabs (LR-K7). Labels 15 pt on one or two lines in a 52 pt tab.", "\n",
"- Tabs (LR-K7, LR-U14). Labels 15 pt on one or two lines in a 52 pt tab. The label stands at least 16 pt from the plate's left and right edges, selected or not. The selected tab's plate has no rivets. Selecting never changes a tab's width or moves its label. Lay a row of tabs by the first of these that gives every label its 16 pt: (a) equal widths at 15 pt; (b) each tab its label plus the same padding at 15 pt, none under 88 pt, the row filling its box; (c) as (b) with every label of the row at 14 pt, then 13 pt, never lower and never one tab alone; (d) a grid of fewer columns at 15 pt in which every row fills the width, with no empty cell. On the upright phone: the Store is three by two; the Codex's three tabs are one row at 13 pt (103.3, 100.2 and 141.6 pt wide); the Outfitter's five tabs are three over two.")
patch('prompt_notes.md', [
("(buttons, tabs, header titles, badges), the title lettering, the HUD's numerals and name plate.",
 "(buttons, tabs, header titles), the title lettering, the HUD's numerals and name plate. Every badge grows, and its plate with it, whatever case its word is set in; set the word in the case its text key gives."),
])
