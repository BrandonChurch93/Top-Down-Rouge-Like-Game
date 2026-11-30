p='apply.py'; s=open(p).read()
def rep(old,new,n=1):
    global s
    assert s.count(old)==n, (s.count(old), old[:90])
    s=s.replace(old,new)
def block(start):
    a=s.index(start); assert s.count(start)==1, start[:60]
    ends=[s.find(t, a+4) for t in ('\ned(', '\nfor ', '\nptr(', '\ndef ', '\n\n# ----', '\n\nALLOWED')]
    b=min(e for e in ends if e!=-1)
    return a,b
def drop(start):
    global s
    a,b=block(start); s=s[:a]+s[b+1:]
def swap(start,new):
    global s
    a,b=block(start); s=s[:a]+new.rstrip('\n')+s[b:]
def after(start,new):
    global s
    a,b=block(start); s=s[:b]+'\n'+new.rstrip('\n')+s[b:]

# ---------------- docstring
a=s.index('"""'); b=s.index('"""',a+3)+3
s=s[:a]+'''"""Plan edits for the screens rulings LR-U1 to LR-U24 (placeholders; LR-U11 is withdrawn and empty),
for the lead's LR234 (rule C5 and the Skip text rows) and L6 (Highdawn Terrace in SPINE.md and one note in SHEETS-PLAN.md),
the plan edits the lead's kit rulings LR-K3 to LR-K10 (final LR240 to LR247) need,
and the lead's third file of rulings (RULINGS-3.md): F1 to F12, I2, I3 and T1.

Use:  python3 apply.py --root <repo root>

Every edit is an exact old-to-new replacement in one file.
The old text must be found exactly once, or the script stops and names the file and the text.
If the new text is already there it prints `already applied` and goes on.
Each printed line names the ruling placeholder. An edit made for a kit ruling prints `LR-K<n>`;
the plan text itself carries the lead's final number (LR240 to LR247), as the lead's supplement writes it.
Plan text cites the screens rulings as `LR-U<n>` and the lead's text-size ruling T1 as `LR-T1`:
T1 has no number yet (it goes in a sixth group after the screens rows), so `LR-T1` is one more
placeholder for the integrator's map.
In game-plan/LEAD-RULINGS.md it only puts a pointer at the start of an older ruling's cell.
Files touched: SCREENS-menus.md, SCREENS-run.md, GAME-PLAN-text.md, GAME-PLAN-exact-rules.md, SPINE.md,
BALANCE-feel.md, GAME-PLAN-settings.md, GAME-PLAN-systems.md, ENEMIES-behaviours.md, ENEMIES-bosses.md,
LEAD-RULINGS.md, all under game-plan/, and references/SHEETS-PLAN.md (one note line).
Fit numbers a tool reads (game-plan/GAME-PLAN-text.md, read by game-plan/model/check_text.py): the eleven tab-label
rows are set to 15 pt (F1, F2). It adds two text keys, `menu.common.close` and `run.teach.first_chest_collect`,
and rewords two, `menu.settings.offscreen_arrows.help` (G4) and `run.teach.first_chest` (F10).
No layout file is edited (game-plan/layouts/ does not exist yet). No number in a HUD table is edited (F6),
but for the computer's Pause row, which the lead's supplement names. The scenery prop lines that name shrines
are not touched. It does not edit exact rules I4, which already says arrow.
"""'''+s[b:]

# ---------------- U4 (I3)
rep("(fill `#CC2C16` with a white label, set by code; fill hue 355 to 12 degrees; `CIE76 dE >= 28` from the seal, from `#CD2449` and from `#E63962`; label contrast `>= 4.5:1`; LR-U4)",
    "(fill `#CC2C16` with a white label, set by code; one test: the mean of the button's face within `CIE76 dE 2` of `#CC2C16`, which reads `CIE76 dE` 35.1 from the seal against the 28 asked and gives the white label 5.33:1 against the `4.5:1` asked; LR-U4, LR247)")
rep("the destructive fill is `#CC2C16` with a white label, tested by hue and set by code.)",
    "the destructive fill is `#CC2C16` with a white label, set by code and tested as the mean of the face within CIE76 dE 2 of `#CC2C16`.)")

# ---------------- K6 (F3)
rep("focus or tap surfaces the previous lord's name in the `tooltip` part, a small dark-iron plate whose pointer faces the land, inside the design box, with no dim layer and no button (LR243; never a centred lock panel, a hanging plaque or a parchment speech bubble)",
    "focus or tap on a locked land shows its lock line, with the previous lord's name, in the land tip, the map's detail area, in place of the land's action (LR243; a dark-iron UI17-1 plate, never a centred lock panel, a hanging plaque or a parchment speech bubble)")
rep("Select locked Level 5 for its lock message, `Win the level before`, shown in the `tooltip` part with its pointer facing the seal (LR243).",
    "Select locked Level 5 for its lock message, `Win the level before`, shown in the level panel in place of `START` (LR243).")
rep("| World Map | Full painted realm with locks beside landmarks. A locked land's lock line is in the `tooltip` part, on hover, focus or click; no hanging plaque (LR243). | Keep the full map where labels fit; tap opens a large attached land tip. A locked land opens the `tooltip` part instead (LR243). | Scroll the route top to bottom and anchor the selected-land tip at bottom. A locked land opens the `tooltip` part instead, above the land where there is room (LR243). | Pan map left to right; pin the selected-land tip in a short side panel. A locked land opens the `tooltip` part instead (LR243). |",
    "| World Map | Full painted realm with locks beside landmarks. A locked land's lock line is shown in the land tip, in place of the land's action; no hanging plaque (LR243). | Keep the full map where labels fit; tap opens a large attached land tip, which carries a locked land's lock line in place of its action (LR243). | Scroll the route top to bottom and anchor the selected-land tip at bottom; it carries a locked land's lock line in place of its action (LR243). | Pan map left to right; pin the selected-land tip in a short side panel; it carries a locked land's lock line in place of its action (LR243). |")
rep("Open a land, or for a locked land the `tooltip` part with its lock line, which closes on the next tap or by Back (LR243);",
    "Open a land; a locked land shows its lock line in the land tip, in place of the land's action, and opens nothing (LR243);")
rep("Selecting a locked level opens the `tooltip` part with `Win the level before` (LR243).",
    "A locked level shows `Win the level before` in the level panel, in place of `START` (LR243).")
rep("A lock line in a detail area (Store, Outfitter, Loadout, Stable, Codex, Upgrades) opens nothing, so focus stays on the item; a lock `tooltip` (World Map, Land view, Main menu) closes on the next tap or by Back, Escape or B and restores focus to its thing (LR243).",
    "A lock line in a detail area (Store, Outfitter, Loadout, Stable, Codex, Upgrades, the World Map's land tip, the Land view's level panel) opens nothing, so focus stays on the thing; a lock `tooltip` (a locked row of the Main menu, which has no detail area) closes on the next tap or by Back, Escape or B and restores focus to its row (LR243).")

# ---------------- K5 (F7)
rep("named weapon and relic strip with ranks, `RESUME`, `ABANDON` and one way out by LR242, with no word: the X icon box at the panel's top right corner where the panel is drawn over its dimmed parent, the Back arrow in the header where it replaces the whole screen. The word `BACK` is not drawn.",
    "named weapon and relic strip with ranks, `RESUME` (gold) and `ABANDON` (iron). The panel lies over the dimmed Main menu or Title on every shape and is closed by the X icon box at its top right corner (LR242); it is not a prompt, since it offers two different actions and leaving is a third. The word `BACK` is not drawn (it stood here until Nov 30, 2026).")
after('ed("LR-K5", M,\n   "named weapon and relic strip with ranks, `RESUME`, `ABANDON`, `BACK`."',
'''ed("LR-K5", M,
   "Resume, Abandon and Back. Show boss-restart copy only for that state.",
   "Resume and Abandon, on a panel over the dimmed Main menu or Title that is closed by the X at its top right (LR242; `Back` stood here until Nov 30, 2026). Show boss-restart copy only for that state.")''')

# ---------------- K7 (F2)
rep("Set tab labels at 15 pt or more, on one or two lines inside the 52 pt tab (LR244; 12 pt until Nov 30, 2026), and item names at 16 pt with room to wrap.",
    "Set tab labels at 15 pt or more, on one or two lines inside the 52 pt tab (LR244; 12 pt until Nov 30, 2026), and item names at 16 pt with room to wrap. Tabs in one row are equal in width where every label fits; where one does not, each tab is as wide as its label plus the same padding, never under 88 pt, and the row still fills its box (LR244).")

# ---------------- F4: the kit swatch
after('ed("LR-K7", M,\n   "Use 12 pt tabs and 16 pt item names with room to wrap."',
'''ed("LR-K2", M,
   "Show a focused, disabled and locked control each. |",
   "Show a focused, disabled and locked control each; the swatch is composed by the tool from the cut parts, with those states made by code, and nothing of it is painted as a state (LR239). |")''')

# ---------------- T1 in SCREENS-menus (line 515)
after('ed("LR-K6", M,\n   "Put the lock tip in a full panel, not inside a footer button."',
'''ed("LR-T1", M,
   "wrap or stack rather than shrink text when localisation or accessibility settings need space.",
   "wrap or stack rather than shrink text when localisation or accessibility settings need space. At Text size 125% and 150% a screen answers in this order: a row or card grows in height, a pair of controls side by side stacks, a line wraps to a second line; never smaller type, an ellipsis, an overlap or a touch rectangle under 48 × 48 pt. A screen that offers a choice (level up, chest, a prompt) shows every choice without scrolling at every text size on every shape: to make room the layout gives up, in order, spare padding down to 8 pt, then the card picture down to 48 pt; if it still misses, the layout's writer reports it and type is not shrunk (LR-T1).")''')

# ---------------- F6: the two HUD tables keep their numbers
swap('ed("LR-U5", R,\n   "Exact zero-collision pixel layout for the redrawn upright phone HUD ("',
'''ed("LR-U5", R,
   "Exact zero-collision pixel layout for the redrawn upright phone HUD (",
   "Read with LR-U5 of Nov 30, 2026: the Pause, Gold and Kill boxes of the table below are superseded. No control, word or readout lies outside the upright safe box (x 16 to 377, y 60 to 818 pt), the Pause box is its top right corner (x 329 to 377, y 60 to 108 pt), and the HUD layout file (`game-plan/layouts/`) is the layout of record once it is composed (LR231, LR236). No number below is edited by hand; the table stands as Round 6 wrote it.\\n\\nExact zero-collision pixel layout for the redrawn upright phone HUD (")''')
drop('ed("LR-U5", R,\n   "| Pause button (`||`) | 812 to 927 | 1017 to 1161 |')
swap('ed("LR-U5", R,\n   "Pause `||` at `x = 812` to `927`',
'''ed("LR-U5", R,
   "Pause `||` at `x = 812` to `927` (`1017` to `1161 px` canonical), `art y = 61` to `176`, `144 x 144 px` canonical (`48 x 48 pt`, `LR141`).",
   "Pause `||` at `x = 812` to `927` (`1017` to `1161 px` canonical), `art y = 61` to `176`, `144 x 144 px` canonical (`48 x 48 pt`, `LR141`); this place and those of Gold and Kills in this list are superseded by LR-U5: the Pause box is the top right corner of the safe box (x 329 to 377 pt, y 60 to 108 pt) and the HUD layout file is the layout of record once it is composed.")''')
swap('ed("LR-U5", R,\n   "Sideways phone HUD, `UI19-4` (`2556 x 1179 px` @3x;"',
'''ed("LR-U5", R,
   "Sideways phone HUD, `UI19-4` (`2556 x 1179 px` @3x;",
   "Read with LR-U5 and LR241 of Nov 30, 2026: the Pause, Gold and Kill boxes of the table below are superseded. No control, word or readout lies outside the sideways safe box (x 59 to 793 pt, y 12 to 369 pt), the Pause box is its top right corner (x 745 to 793 pt, y 12 to 60 pt), and the HUD layout file (`game-plan/layouts/`) is the layout of record once it is composed (LR231, LR236). No number below is edited by hand; the table stands as Round 6 wrote it.\\n\\nSideways phone HUD, `UI19-4` (`2556 x 1179 px` @3x;")''')
drop('ed("LR-K4", R,\n   "| Pause button, corrected (Round 6) | 2261 to 2405 | 70 to 214 |')

# ---------------- U17 (F10)
swap('ed("LR-U17", R,\n   "Keep the caption during the skippable reveal and the summary; never add Skip to the summary to explain it."',
'''ed("LR-U17", R,
   "Keep the caption during the skippable reveal and the summary; never add Skip to the summary to explain it.",
   "Keep a caption during the skippable reveal and during the summary, each from its own key, so that each sentence stands where its control is: the reveal, where Skip is, prints `run.teach.first_chest` (`Skip the show any time. The reward is the same.`), and the summary prints `run.teach.first_chest_collect` (`Press Collect to take it.`); never add Skip to the summary to explain it (LR-U17). The cards on the first hand use the one card face of LR143, as UI58 draws it (LR-U17).")
ed("LR-U17", R,
   "- First chest opening (`run.teach.first_chest`): `Skip the show any time. The reward is the same. Press Collect to take it.` (`game-plan/GAME-PLAN-text.md`, PROPOSAL).",
   "- First chest opening, the reveal (`run.teach.first_chest`): `Skip the show any time. The reward is the same.`; the summary before Collect (`run.teach.first_chest_collect`): `Press Collect to take it.` (`game-plan/GAME-PLAN-text.md`, PROPOSAL; two keys since Nov 30, 2026, LR-U17).")
ed("LR-U17", R,
   "The reward is the same. Press Collect to take it.` at the first chest, a median",
   "The reward is the same.` on the first chest's reveal and `Press Collect to take it.` on its summary (two keys, LR-U17), a median")''')
swap('ed("LR-U17", T,\n   "| 361/12/2 | First chest opened |"',
'''ed("LR-U17", T,
   "| `run.teach.first_chest` | `Skip the show any time. The reward is the same. Press Collect to take it.` | PROPOSAL | 361/12/2 | First chest opened |",
   "| `run.teach.first_chest` | `Skip the show any time. The reward is the same.` | PROPOSAL | 361/12/2 | First chest opened, on the reveal, where Skip is (LR-U17) |\\n| `run.teach.first_chest_collect` | `Press Collect to take it.` | PROPOSAL | 361/12/1 | First chest opened, on the summary before Collect (LR-U17) |")''')

# ---------------- U18 (F12)
rep("The ribbon is one kit part, 36 pt high on the touch shapes whether its caption takes one line or two (the computer draws at 1.40 times the pt sizes, LR241), laid by code with its words inside the safe box (LR-U18).",
    "The ribbon is one kit part, at least 36 pt high on the touch shapes (the computer draws at 1.40 times the pt sizes, LR241), laid by code with its words inside the safe box; it grows to keep 8 pt above and below its words where the caption takes two lines or the text size is larger, which replaces the 11 px of plate above and below given here (LR-U18).")

# ---------------- F5, T1, K3 (9) with G17 in SCREENS-run
after('ed("LR-U22", R,\n   "by `Your gold can buy MIGHT.` per `LR58`)"',
'''ed("LR-K5", R,
   "Inside the Banish confirmation box, Back (`Escape`, controller `B`, Back arrow) activates `Cancel`",
   "Inside the Banish confirmation box, Back (`Escape`, controller `B`, Android Back; a prompt draws no Back arrow, LR242) activates `Cancel`")
ed("LR-K5", R,
   "Back (`Escape`, controller `B`, Back arrow, Android Back) triggers `Cancel` and returns to Pause",
   "Back (`Escape`, controller `B`, Android Back; a prompt draws no Back arrow, LR242) triggers `Cancel` and returns to Pause")
ed("LR-T1", R,
   "- Leave prompt, Back rules, and translation-ready text (`LR27`,",
   "- Text size (`text_size_pct` in `game-plan/GAME-PLAN-settings.md`, LR-T1): at 125% and 150% reading text scales, which is every word set in mixed case (names, descriptions, values, captions, teach lines, card text); a label set in capitals on a control or a bar, the title lettering and the HUD's numerals and name plate do not. A row or card grows in height, then a pair of controls side by side stacks, then a line wraps; never smaller type, an ellipsis, an overlap or a touch rectangle under 48 x 48 pt. The level-up hand, the chest and every prompt show every choice without scrolling at every text size on every shape; to make room the layout gives up spare padding down to 8 pt, then the card picture down to 48 pt, and if it still misses the layout's writer reports it.\\n- Leave prompt, Back rules, and translation-ready text (`LR27`,")
ed("LR-K3", R,
   "place four buttons in one row (or 2 by 2 on upright phone for touch target size): `Reroll 2` (gold, 1 free + 1 from `single_extra_reroll = 6,000` gold start value), `Banish 1` (gold), `Hold 1` (gold), and `Skip` (dark iron, free,",
   "place four buttons in one row (or 2 by 2 on upright phone for touch target size), all four second actions drawn as dark iron plates 52 pt high, each with its icon before the word (LR240, LR247; Reroll, Banish and Hold were gold here until Nov 30, 2026): `Reroll 2` (1 free + 1 from `single_extra_reroll = 6,000` gold start value), `Banish 1`, `Hold 1`, and `Skip` (free,")''')

# ---------------- F1, F2: tab labels in the text file; T1 in the text file
after('ed("LR-K5", T,\n   "| `menu.common.back` | `BACK` | PROPOSAL | 90/16/1 |',
'''ed("LR-T1", T,
   "- At Text size 125% and 150% (settings) a one-line label may wrap to two lines; screens must let labels grow, as `SCREENS-menus.md` says (wrap or stack, not shrink).",
   "- At Text size 125% and 150% (settings) reading text scales, which is every word set in mixed case; a label set in capitals on a control or a bar (buttons, tabs, header titles, badges), the title lettering and the HUD's numerals and name plate keep their size (LR-T1). A screen answers in this order: a row or card grows in height, a pair of controls side by side stacks, a line wraps to a second line; never smaller type, an ellipsis, an overlap or a touch rectangle under 48 by 48 pt, as `SCREENS-menus.md` says (wrap or stack, not shrink). The compose tool runs every layout at 1.25 and 1.5 on all four shapes, and a miss is a layout fault.")
for _key, _word, _src in (("build", "BUILD", "PROPOSAL (SCREENS-run Screen 12)"), ("stats", "STATS", "PROPOSAL (SCREENS-run Screen 12)")):
    ed("LR-K7", T,
       f"| `run.pause.tab_{_key}` | `{_word}` | {_src} | 140/12/1 | |",
       f"| `run.pause.tab_{_key}` | `{_word}` | {_src} | 140/15/1 | Tab label, 15 pt (LR244; 12 pt until Nov 30, 2026) |")
for _key, _word, _src in (("weapons", "WEAPONS", "MEASURED UI16-2"), ("armour", "ARMOUR", "MEASURED UI8-2"), ("dyes", "DYES", "MEASURED UI8-2"),
                          ("banners", "BANNERS", "MEASURED UI8-2"), ("card_frames", "CARD FRAMES", "MEASURED UI8-2"),
                          ("horse_cloth", "HORSE CLOTH", "PROPOSAL (SCREENS-menus)")):
    ed("LR-K7", T,
       f"| `menu.store.tab_{_key}` | `{_word}` | {_src} | 100/12/1 | |",
       f"| `menu.store.tab_{_key}` | `{_word}` | {_src} | 99/15/2 | Tab label, 15 pt on up to two lines; the room is the 115 pt tab less 8 pt each side (LR244; 100/12/1 until Nov 30, 2026) |")
for _key, _word, _src, _old, _room in (("armoury", "ARMOURY", "MEASURED UI15-1", "100/14/1", 79), ("bestiary", "BESTIARY", "MEASURED UI15-1", "100/14/1", 89),
                                       ("achievements", "ACHIEVEMENTS", "MEASURED UI15-1 (drawn `DEEDS` on UI7-1 is MEASURED, retired)", "120/14/1", 128)):
    ed("LR-K7", T,
       f"| `menu.codex.tab_{_key}` | `{_word}` | {_src} | {_old} | |",
       f"| `menu.codex.tab_{_key}` | `{_word}` | {_src} | {_room}/15/1 | Tab label, 15 pt. Working room on the upright phone: each of the three tabs is as wide as its label plus the same padding and the row fills 361 pt (LR244), worked out with this file's letter widths; the layout file is the record ({_old} until Nov 30, 2026) |")''')

# ---------------- F8: settings
rep("each arrow's touch rectangle 48 by 48.\")",
    "each arrow's touch rectangle 48 by 48; `Remap keys` is a tapped row that opens its view, and Language shows its value with no control while there is one language.\")")
after('ed("LR-K3", G,\n   "Tap category, drag slider, tap toggle, tap Back"',
'''ed("LR-T1", G,
   "Scales live UI body and card text while preserving 48 x 48 pt touch targets and screen reflow (`SCREENS-menus.md`).",
   "Scales live UI body and card text while preserving 48 x 48 pt touch targets and screen reflow (`SCREENS-menus.md`). What scales is reading text, every word set in mixed case (sentences, names, descriptions, values, row labels, tooltips, lock lines, prompt bodies, captions, teach lines, card text). What does not: a label set in capitals on a control or a bar (buttons, tabs, header titles, badges), the title lettering, and the HUD's numerals and name plate; the layout role carries the flag, not the typeface style (LR-T1).")''')

# ---------------- G4 labels and the LR83 pointer (I1)
rep('ed("LR-U24", ', 'ed("LR-K10", ', 18)
rep("# ---------------------------------------------------------------- G4 of LR-U24: `shrines` struck from the guide-arrow lines",
    "# ---------------------------------------------------------------- G4, which is LR-K10 (4): `shrines` struck from the guide-arrow lines (listed in LR-U24)")
rep('ptr("LR-U24", "| LR83 | Danger warnings at the screen edge stay on | ",\n    "(Read with LR-U24 of Nov 30, 2026:',
    'ptr("LR-K10", "| LR83 | Danger warnings at the screen edge stay on | ",\n    "(Read with LR247 of Nov 30, 2026:')

# ---------------- F11: Highdawn Terrace
swap('ed("L6", S,\n   "| 8 | LA8 | Dawnreach Terrace (PP working name) |"',
'''ed("L6", S,
   "| 8 | LA8 | Dawnreach Terrace (PP working name) |",
   "| 8 | LA8 | Highdawn Terrace (PP working name; Dawnreach Terrace until Nov 29, 2026; LR110) |")
ed("L6", S,
   "Dawnreach Terrace: a heavenly host that has stood guard too long.",
   "Highdawn Terrace (Dawnreach Terrace until Nov 29, 2026; LR110): a heavenly host that has stood guard too long.")

# ---------------------------------------------------------------- references/SHEETS-PLAN.md (F11: one note; no sheet title is edited)
ed("L6", SP,
   "### Group 2 in detail: Gloaming Glade and Dawnreach Terrace\\n",
   "### Group 2 in detail: Gloaming Glade and Dawnreach Terrace\\n\\nThe sheet titles of rounds already run are records and are not edited: the eight old names that stand in them, in this group and in the tables above (Dawnreach Terrace among them), are the names LR110 changed on Nov 29, 2026, listed under `### Names that changed`.\\n")''')
rep('EO = "game-plan/ENEMIES-bosses.md"\n', 'EO = "game-plan/ENEMIES-bosses.md"\nSP = "references/SHEETS-PLAN.md"\n')
rep('        if not file.startswith(ALLOWED_PREFIX) or any(file.startswith(f) for f in FORBIDDEN):',
    '        if not (file.startswith(ALLOWED_PREFIX) or file == SP) or any(file.startswith(f) for f in FORBIDDEN):')
open(p,'w').write(s)
