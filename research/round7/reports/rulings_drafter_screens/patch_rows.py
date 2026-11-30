from pathlib import Path
p = Path('build_rows.py'); s = p.read_text()
def sub(old, new):
    global s
    assert s.count(old) == 1, (s.count(old), old[:70])
    s = s.replace(old, new)

# ---- drop row 11, keep the numbers
a = s.index("# ---------------------------------------------------------------- 11\n")
b = s.index("# ---------------------------------------------------------------- 12\n")
s = s[:a] + "# ---------------------------------------------------------------- 11\n# Withdrawn by the lead on Nov 30, 2026 (SCREENS-SUPPLEMENT.md, section 1): Back and Close are LR-K5. The number stays empty.\n\n" + s[b:]
sub("for i, (topic, ruling, why) in enumerate(ROWS, 1):\n", "NUMBERS = [n for n in range(1, 24) if n != 11]\nassert len(NUMBERS) == len(ROWS), (len(NUMBERS), len(ROWS))\nfor i, (topic, ruling, why) in zip(NUMBERS, ROWS):\n")

# ---- U5
sub('row("The safe box on every shape, with no exception for the HUD (replaces the upright Pause place of LR141; read with LR147)",',
    'row("The safe box on every touch shape, with no exception for the HUD (replaces the upright Pause place of LR141; read with LR147 and LR-K4)",')
sub("(1) No control, word or readout lies outside the safe box on any shape. Background art and the play field fill the whole screen.",
    "(1) On the three touch shapes no control, word or readout lies outside the safe box of its shape. Background art and the play field fill the whole screen. The computer has no box (LR-K4).")
sub("(3) The design boxes are what a reference picture and a layout file use. They are the tightest current iPhone in pt,",
    "(3) The design boxes are what a reference picture and a layout file use. The phone boxes are the tightest current iPhone in pt,")
sub("which was 3 pt too wide on each side. (4)", "which was 3 pt too wide on each side. iPad: x 10 to 1014, y 32 to 743 pt of 1024 by 768 (LR-K4). (4)")
sub("(5) The sideways Pause of LR147 (x 754 to 802 pt) crosses x 793; it and the sideways HUD rows are laid again inside the box when the sideways HUD is laid out for 393 pt of height (LR223). (6) iPad and computer: the same rule with the device's own insets read at run time; as a drawing rule, 16 pt from every edge. (7) A picture test: no control's drawn box, word or readout crosses the safe box.",
    "(5) The sideways Pause is x 745 to 793, y 12 to 60 pt (LR-K4); LR147's x 754 to 802 crossed x 793. The sideways HUD rows are laid again inside the box when the sideways HUD is laid out for 393 pt of height (LR223). (6) The iPad Pause of LR147 (x 966 to 1014, y 37 to 85 pt) lies inside the iPad box and stands. The computer's Pause is 67 by 67 px at x 1834 to 1901, y 61 to 128 (LR-K4). (7) A picture test on the touch shapes: no control's drawn box, word or readout crosses the safe box.")
sub("so that table sits 10 to 12 pt from the edges, nearer than the 16 pt drawing margin. Open: the decisions give box numbers for the two phones only; the iPad and computer margin is the drafted number and nobody has read a page for it.",
    "so that table sits 10 to 12 pt from the side edges. STATED LR-K4, the lead's ruling: the iPad box is x 10 to 1014, y 32 to 743 pt, from the largest insets any page states (32 top, 25 bottom) and the 10 pt side margin LR147's Pause already keeps; the computer is laid at 1 px per pt on 1920 by 1080 and has no box; the sideways Pause is x 745 to 793, y 12 to 60. The first draft's 16 pt margin for iPad and computer is withdrawn for those numbers.")

# ---- U6
sub("is a secondary button: drawn 52 pt high (LR223) on phones and iPad, 2.3 to 2.5 times as wide as it is high (about 125 by 52 pt, the proportion of UI22's), dark iron plate, gold rim, fast-forward icon and the word Skip, bottom left inside the safe box (LR-U5).",
    "is a second action (LR-K3 (9)): the kit's iron plate, drawn 52 pt high (LR223) on phones and iPad and 73 px on the computer (LR-K4), 2.3 to 2.5 times as wide as it is high (about 125 by 52 pt, the proportion of UI22's), with the fast-forward icon and the word Skip, bottom left inside the safe box (LR-U5). The chest's Redraw is the same kind of plate (LR-K3 (9)). Sizes are tested as this size or more (LR-K4 (6)).")

# ---- U7
sub("the list scrolls inside a fixed frame; the header, Back and the main action stay fixed; and a picture of it shows whole rows and one row cut by the frame's edge, so the player sees there is more.",
    "the list scrolls inside a fixed frame; the header with its Back arrow (LR-K5) and the main action stay fixed; and a picture of it shows whole rows and one row cut by the frame's edge, so the player sees there is more. A list that scrolls carries the one scroll bar of LR-K3 (8): a dark track and a gold thumb with no arrow caps, 6 pt wide on phones and 8 pt on the iPad; on touch it shows the place only and the list is dragged. Tabs are not a list of this rule: every group of tabs is in view at once and no row of tabs scrolls sideways (LR-K7).")

# ---- U10
sub("A reading within one pixel of the picture at its own size is a tie (LR229 (2)). On a composed screen these are read from the layout file, not from pixels.",
    "A reading within one pixel of the picture at its own size is a tie (LR229 (2)). On a composed screen these are read from the layout file, not from pixels. A size is tested as this size or more, and a control drawn at other than the standard size is listed as a note, not a miss (LR-K4 (6)). The focus ring is drawn 3 pt outside the metal edge and the sizes of LR223 stay the metal edge (LR-K2 (3)). A control that LR223 (2) or LR-K3 lets be drawn smaller than its touch rectangle (a small button at 40 pt, a chip at 32 pt, Close and info at 40 pt) is measured against its own drawn size and a 48 pt touch rectangle. Capital height is at least 7.5 pt (LR-K4 (5)). On the computer every number of LR223 and LR-K3 is multiplied by 1.40 at 1 px per pt, the smallest text is 18 px, a button's label is at least 21 px, and there is no touch rectangle test (LR-K4 (1)).")

# ---- U12 (d)
sub("BACK, the land name and START are 11 pt or more (a button label 15 pt or more, LR223).",
    "the land name and START are 11 pt or more (a button label 15 pt or more, LR223); Back is the arrow in its icon box and carries no word (LR-K5).")

# ---- U14
sub("The letter-width figures 0.52 and 0.66 of the text model are replaced by widths measured in Vollkorn Bold and Noto Sans.",
    "The letter-width figures 0.52 and 0.66 of the text model are replaced by widths measured in Vollkorn Bold and Noto Sans. Text under 12 pt is set in Noto Sans: at 11 pt Vollkorn's capitals are 7.44 pt high and miss the 7.5 pt floor, and Noto Sans gives 7.85 pt (LR-K4 (5)). Every word and number on a screen is set in these faces, the big titles too (LEVEL UP, TREASURE, EVOLUTION, VICTORY, DEFEAT, PAUSED; LR-K9), so the table has a row for each of them. On the computer the smallest text is 18 px and a button's label at least 21 px (LR-K4 (1)).")

# ---- U15
sub("holds, for each of the four shapes, one table in pt from the upper left of the screen: for each part its name, its kit part, x, y, width and height, the edge it is pinned to, its states (plain, focused, selected, greyed), its text key and room,",
    "holds, for each of the four shapes, one table in pt from the upper left of the screen (the computer in px at 1 px per pt, LR-K4): for each part its name, its kit part by the kit's own name (the `id` in `kit_parts.json` of the kit order, LR-K1), x, y, width and height, the edge it is pinned to, its states as LR-K2 names and makes them (pressed, disabled, locked, focused, selected; by code from the one painted piece, with a painted pair only where LR-K2 (1) lists one), its text key and room,")
sub("Per screen it also holds the safe box (LR-U5),", "Per screen it also holds the safe box of each touch shape (LR-U5; the computer has none),")

# ---- U16
sub("A land's plaque that is tapped is a tapped row of LR223, at least 52 pt high.",
    "A land's name plaque that is tapped is a tapped row of LR223, at least 52 pt high. On the computer these floors are 73 px (LR-K4). An icon box, a small button and a chip are not controls of this rule and take the sizes of LR-K3 (4) to (6). A locked seal, flag or land can still be selected and explains itself with the `tooltip` part; no lock plaque hangs from it (LR-K6).")

# ---- U17
sub("(3) On the first hand the Skip tool shows its number as LR234 rules.",
    "(3) On the first hand the Skip tool shows its number as LR234 rules. (4) The four tools of the hand (Reroll, Hold, Banish, Skip) are second actions, iron plates 52 pt high, and stand two by two on the upright phone (LR-K3 (9)).")

# ---- U18
sub("36 pt high at Text size 100% whether its caption takes one line or two,",
    "36 pt high on the touch shapes at Text size 100% whether its caption takes one line or two (the computer draws at 1.40 times the pt sizes, LR-K4),")

# ---- U21
sub("on every touch shape, and its stage line stays at 14 pt (`menu.stable.line_stage`).",
    "on every touch shape and at least 73 px high on the computer (LR-K4), and its stage line stays at 14 pt (`menu.stable.line_stage`). A row is the kit's row plate, not a chip or a small button, so the smaller drawn sizes of LR-K3 (4) and (6) do not apply to it.")

# ---- U22
sub("The UPGRADES button keeps one label on one plate at the size of LR223.",
    "The hint is under 12 pt, so it is set in Noto Sans (LR-K4 (5)). The UPGRADES button is a second action and keeps one label on one plate at the size of LR223 (52 pt high); it is not a small button of LR-K3 (4).")
p.write_text(s)
