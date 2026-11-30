def patch(p, pairs):
    s=open(p).read()
    for old,new in pairs:
        assert s.count(old)==1,(p,s.count(old),old[:80]); s=s.replace(old,new)
    open(p,'w').write(s)
patch('apply.py',[("On the upright phone the Store's six tabs are three by two by (a); the Codex's","On the upright phone the Store's six tabs stay three by two, each 115 pt wide; the Codex's")])
patch('build_rows.py',[
("MEASURED by the lead on Round 6 UI78-3 take 2, the three tabs stand in one row.",
 "MEASURED by the lead on Round 6 UI78-3 take 2, the three tabs stand in one row; STATED there, tab labels do not grow with Text size, so the row holds at 125% and 150%, and 13 pt is over the 11 pt floor of LR125."),
("Case against: none for the list. For the Codex row: 13 pt is the one tab label in the game under 15 pt, and a player comes to it from the Store's 15 pt tabs; the lead's item gives the reasons one row at 13 pt is taken over two rows at 15 pt.",
 "Case against: none for the list. For the Codex row: 13 pt is the one tab label in the game under 15 pt, and a player comes to it from the Store's 15 pt tabs; its tabs are unequal, where Apple's page on segmented controls says \"In general, keep segment size consistent. When all segments have equal width, a segmented control feels balanced.\" (STATED https://developer.apple.com/design/human-interface-guidelines/segmented-controls, read by the screens drafter Nov 30, 2026), which is why equal widths come first in the order; that page gives no label size, and the lead's 13 pt for the platform's own control is STATED in the lead's item from search excerpts, the pages not opened. The lead's item gives the reasons one row at 13 pt is taken over two rows at 15 pt."),
])
