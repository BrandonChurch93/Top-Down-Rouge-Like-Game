#!/usr/bin/env python3
"""Builds rows_lead.md: the lead's 17 rows (LR231 to LR237 with final numbers, LR-K1 to LR-K10 as placeholders).

Every word of a ruling comes from the lead's files in ../lead/ (DECISIONS-SECOND-PASS.md, KIT-RULINGS.md,
KIT-GAP-RULINGS.md, one line of RULINGS-ON-REPORTS.md, R4, on LR236, and RULINGS-3.md: G21, G22, I1 to I3, I5, I6, I8,
I10, I11, I14, F3 and F12 change rows here; T1 is its own row, in make_rows_later.py). Nothing is researched here.
Run: python3 make_rows_lead.py   (writes rows_lead.md beside this file and checks its form)
"""
import os, re, sys

R = 'research/round7/reports/'
L = 'research/round7/lead/'
DEC = '`' + L + 'DECISIONS-SECOND-PASS.md`'
KIT = '`' + L + 'KIT-RULINGS.md`'
GAP = '`' + L + 'KIT-GAP-RULINGS.md`'
R3 = '`' + L + 'RULINGS-3.md`'
NOCOMP = 'Vampire Survivors and Survivor.io: UNKNOWN, not looked for.'
END = 'PROPOSAL of Project Planner.'
ROWS = []
def row(lr, topic, ruling, why):
    ROWS.append((lr, topic, ' '.join(ruling), ' '.join(why)))

# ------------------------------------------------------------------ LR231 to LR237
row('LR231', 'Screens are composed by code from painted parts (settles what LR223 (7) left open; applies LR229 (5))', [
 'Every screen picture from here on is made by the compose tool from painted blank kit parts, painted art and words set in the typeface (LR232), on a layout file in pt.',
 'The generator paints parts and art only: never a whole screen, a word, or a size.',
 'The layout files are plan files (`game-plan/layouts/`, one per screen, four shapes each); the reference chat renders the pictures.',
 'Gate: beside its painted reference at phone size a composed screen does not read poorer; if it does, the parts are painted again, not the screen.',
 'Round 6 and earlier screen pictures stand as look references, with their sizes written. No new upright picture is painted whole, and every screen is composed again.',
], [
 'STATED by Project Planner in the decisions of Nov 30, 2026 (' + DEC + ', L1, screens draft 1 and question 10); it makes the method line M7 of the second pass a ruling.',
 'STATED: LR229 (5), `The generator paints the look of a thing. Code sets what is a number`, with text and control sizes on its list; LR223 (7), `how its screen is made again is settled with the second pass`.',
 'STATED in LR223\'s Why (MEASURED there by the triage of the Round 6 faults): the generator returns screens at about 2.0 to 2.2 px per pt and misses an asked size by 1 to 22%.',
 'MEASURED by Project Planner (' + KIT + ', evidence read): the pilot\'s two composed screens, `out/levelup_upright_phone.png` and `out/pause_upright_phone.png` of the compose tool (`research/round7/compose/`; `' + R + 'screen_compose_pilot/notes.md`, section Job 2), were opened and both read as the painted game with every size right.',
 NOCOMP, END])

row('LR232', 'The typeface (a working pick; the boards go to Brandon)', [
 'Vollkorn Bold for titles, button labels, names and numerals; Noto Sans for small text and help lines.',
 'Lining, tabular numerals are switched on.',
 'A title is set at the size that matches the painted capital height (the pilot: 48 to 49 pt for PAUSED).',
 'The runner, shown to Brandon beside the pick: Vollkorn Medium for small text (the pilot\'s row E), which keeps the painted voice but is 14% smaller in lower case.',
], [
 'STATED by Project Planner in the decisions of Nov 30, 2026 (' + DEC + ', L2): both faces are under the SIL Open Font License.',
 'MEASURED by the pilot (`' + R + 'screen_compose_pilot/notes.md`), as the decisions give it: 48 to 49 pt matches the painted capital height of PAUSED; the lower case of row E is 14% smaller.',
 'MEASURED by the pilot from the font files (' + KIT + ', LR-K4 (5)): at 11 pt Noto Sans has a capital height of 7.85 pt and Vollkorn 7.44 pt, which is why small text is Noto Sans.',
 'MEASURED by Project Planner on the pilot\'s boards (' + KIT + ', LR-K9): PAUSED in Vollkorn Bold reads as the painted word.',
 'STATED in the second-pass note, M7: `The typeface is Brandon\'s pick from a board; work goes on under a working pick.` STATED in `PLAN.md` (the list of what only he can decide): he has not seen the boards.',
 NOCOMP, END])

row('LR233', 'The White Hart\'s working picture is the first take; kit boxes; one full-stack picture per mount (works under LR225 (3); adds to LR225 (4))', [
 '(1) The White Hart\'s working picture is the first take, MO15-1. LR225 (3) stands: the pick of the take is Brandon\'s, and both takes are shown to him.',
 '(2) The six-place tool takes kit boxes per mount (`' + R + 'white_hart_judge/six_place_kitbox.py`).',
 '(3) Each of the nine mounts gets one full-stack picture (six lines at stage 3) before its mutation pictures are called done.',
], [
 'STATED by Project Planner in the decisions of Nov 30, 2026 (' + DEC + ', L3): places are proved one at a time today.',
 'STATED: Brandon, Nov 28, 2026 (`PLAN.md`): "mutations will stack".',
 'STATED: LR225 (3) left the pick of the take to Brandon, shown both. That stands: this ruling names only the picture the work goes on with until he picks (STATED in `PLAN.md`, the list of what only he can decide).',
 'Why the first take, (1), STATED by Project Planner (' + R3 + ', I14): the player sees no difference in play at game size (the two takes read 0.4105 and 0.3995 against the War Wolf, a tie), and the first take is the better painting at full size and the one the mutation pictures are built from (white_hart_judge, `' + R + 'white_hart_judge/notes.md` line 107: `Pick: MO15-1. About 70% sure`).',
 NOCOMP, END])

row('LR234', 'Skip always shows its number, and never pays less than 1 (adds to exact rule C5; the text file and exact rule C6 win over the UI85 entry)', [
 'Skip on a hand always shows its number (`run.card.tool_skip_xp`, `+{xp} XP`). The text file and exact rule C6 win over the UI85 entry\'s `Skip with no number`.',
 'Exact rule C5 gains the words `and never less than 1`.',
 'The first hand, the one earned by Level 2, then reads `+1 XP`.',
], [
 'STATED by Project Planner in the decisions of Nov 30, 2026 (' + DEC + ', L5), with the arithmetic: the hand earned by Level 2 cost 8, and a tenth of 8 rounded down is 0.',
 'A button that reads `+0 XP` on the first hand a new player ever sees, the one that teaches the tools, tells them the tool is worthless.',
 'STATED: `game-plan/GAME-PLAN-exact-rules.md`, rule C5 (the credit is `rounded down`) and rule C6 (`Show the actual Skip amount before committing`); `game-plan/GAME-PLAN-text.md`, key `run.card.tool_skip_xp`.',
 'Cost to balance: 1 of the 18 that Level 3 asks, once a run at most.',
 NOCOMP, END])

row('LR235', 'A test only the running game can show is a build check', [
 'A test line that only the running game can show (a replay, a duration, a transition, focus order) is not run on a picture.',
 'It is marked `build check` on the row and collected in one list for the build.',
], [
 'STATED by Project Planner in the decisions of Nov 30, 2026 (' + DEC + ', L7).',
 'Used by LR-K2 (4) and (6) and by LR-K8 (4).',
 'UNKNOWN: the file that holds the one list; the decisions name none.',
 NOCOMP, END])

row('LR236', 'The HUD is one composite, charged once (applies LR229 (3))', [
 'The HUD is one composite laid by code on every run screen.',
 'A fault of the HUD is charged once, on the HUD\'s own tile, never on each moment that carries it (LR229 (3)).',
 'The HUD\'s tile is `UI56-1`, which is the upright phone only; the other three shapes have no HUD tile until the HUD layout is composed.',
 'For Round 6: UI85-2_m2, UI86-2_m2, UI86-2_m6, UI86-3_m2 and UI86-4_m2 pass as look references, on one condition: one row on the HUD\'s own tile carries the Pause fault, names the five moments and gives each measured size.',
 'Each of the five tiles prints `The HUD here is not the reference (LR236)`. Their compose rows stay.',
 '`UI85-2_m2` passes for its look only: its caption\'s Skip sentence is ruled out by LR-U17 (2).',
 'If the HUD has no tile of its own in the fixes file, the assembler makes that row.',
], [
 'STATED by Project Planner in the decisions of Nov 30, 2026 (' + DEC + ', L8) and, for the five Round 6 moments, in the rulings on the reports (`' + L + 'RULINGS-ON-REPORTS.md`, R4).',
 'STATED: LR229 (3), `Nothing is charged twice`.',
 'STATED by Project Planner (' + R3 + ', I8 and I10): the HUD\'s tile and the Skip sentence of `UI85-2_m2`.',
 NOCOMP, END])

row('LR237', 'The record: Round 6 entries and tools stay; corrections go on second-pass rows and in new tools; a reworded test is proved (applies LR229 (1))', [
 '(1) A corrected test stands only if it is proved (LR229 (1)): run on the earlier round\'s picture it must still report the old fault, and on a by-code dummy of the change it must pass. A reworded line that also passes the old picture is void and the picture goes back.',
 '(2) Round 6 entries are not edited: they are the record of what was ordered. A corrected Change, Keep or Test is written on the second-pass row of the picture (the fixes file).',
 '(3) A Round 6 tool is never edited. A corrected tool is a new file under `research/round7/tools/` that names the tool it replaces, so an old reading can always be made again. The PNG output of `gem_edge_check.py` is a Round 7 copy.',
 '(4) The two caption tables (`research/round6/caption-times.md` and `research/round6/caption-times-pack7.md`) are inputs, not tools: they are corrected in place, with the correction marked in the line.',
 '(5) Plan files (`game-plan/`) and the next prompt are edited.',
], [
 'STATED by Project Planner in the decisions of Nov 30, 2026 (' + DEC + ', the two rules at its head).',
 'STATED: LR229 (1), `Proved first`.',
 'STATED by Project Planner (' + R3 + ', I5), for (3) and (4); the first form of this row said tools are edited, and I5 rules that out for the tools of Round 6.',
 NOCOMP, END])

# ------------------------------------------------------------------ LR-K1 to LR-K9 (KIT-RULINGS.md)
row('LR-K1', 'The kit: what is painted, how it is cut, how it is sized', [
 '(1) Screens are composed by code from painted blank parts (LR231). The order is the kit lister\'s `KIT-PARTS.md`, filed as `references/kit/KIT-PARTS.md`, adopted with the changes below.',
 '(2) A border is painted hollow. The field inside it (`floor.iron`, `floor.parchment`) is painted once as a whole plain picture and cropped by code. A panel\'s darker edge is an inner shadow made by code.',
 '(3) No grained surface is stretched. A plate is scaled whole to its height, its end caps keep their shape, and its centre is cropped from the painted plain run (or repeated from a run at least as long as the widest use). A centre is never stretched more than 10%.',
 'Where one picture cannot hold a run as long as the widest use (see (4)), the centre is made in one of five ways, in this order of choice.',
 '(3a) Mirrored once at the centre. Where the run ordered covers at least half the widest use, the centre is the run and its mirror image, joined at the piece\'s middle. The piece is symmetric by design (its caps are already checked as mirror images) and the join sits under the centred words. Pieces: both section strips, the red ribbon, the danger banner, the health track, and any other piece whose repeats figure in section 8 of the order is 2.0 or less.',
 '(3b) Cropped from the painted field. A face in iron, parchment or gold leaf more than 28 pt high is cropped from `floor.iron`, `floor.parchment` or `fill.goldleaf`, matched by code to the tone of the piece\'s own face; the piece\'s end caps and rim lines are kept. Pieces: `header.bar`, `plate.pointed`, and any other such face whose repeats figure is over 2.0. This is the second method (6) already names.',
 '(3c) Laid from the piece\'s own cross-section. A track or band 28 pt high or less, with no ornament along its run, is laid along the run from the median colour of each row of its painted plain run, with the grain of the matching field multiplied in at low strength so it is not a flat ramp. Its painted end caps are kept. Pieces: `bar.xp.track`, `bar.escape.track`, `bar.boss.track`, `bar.groove.track`, `bar.boss.dread`, `scroll` (track and thumb), `divider`.',
 '(3d) Hollow borders (the two panel frames, the eleven card frames, `tooltip`, `field.text`, `plate.row`, `ribbon.caption`): the straight edge is the painted run, mirrored and repeated, as the lister ordered. The first pilot proves it: the panel of K01 is composed at its largest use on the iPad and on the computer and looked at at full size. If a repeat can be seen, edges go to way (3c). Two tries at most (LR229).',
 '(3e) Fills are not painted. `bar.fill.red`, `bar.fill.cyan` and `bar.fill.gold` are made by code: a ramp from top to bottom and a gloss line in the top third, the colours read from the passed kit sheet `UI17-1`. They leave the painted order.',
 'Proof asked on the first pilot, by code, no new picture: `button.iron` with its centre rebuilt the second way from `floor.iron`, set beside the same plate with its own painted run, at the widest use on the sideways phone and the computer. If the two cannot be told apart at full size, way (3b) is proved for the whole kit.',
 '(4) Paint size: about 6 px per pt of the largest drawn size, never under 180 px on the short side. One generator picture holds a piece 1576 px long at most, so for 34 pieces the plain run ordered is shorter than the widest drawn use; (3a) to (3e) say how their centres are made. Accepted as they are: five pieces with under 10% spare (they cover the widest use); the locked map node stays a painted piece (LR-K2 (1) names the four nodes). Code measures each piece after the cut and sets its slice lines from the piece.',
 '(5) Key colour: magenta `#FF00FF` for iron, gold, parchment and cyan pieces; green `#00FF00` for red, crimson and orange-red pieces. The reference chat may use another flat colour where its own cut tool is proved on it, and says so in the record. After the cut no pixel of a piece lies in the key\'s hue band (a fringe test by code): no pink edge may reach a screen.',
 '(6) Acceptance, by code, before a piece joins the kit: the background corners are one colour; the pieces found equal the pieces asked for; each plain run is at least the length asked; mirror halves match; a reading check finds no text. LR229 holds: two tries the same way at most, then the method changes (the best piece is kept and its centre rebuilt from the floor).',
 '(7) Icons. Evolved (18) and fused (6) icons: the Round 4 cut-outs stand. Base weapons (18) and relics (12): cut first from the passed Round 3 sheets (`WE1 Icons` to `WE5 Icons`, `PA1`, `PA2`); only an icon whose cut fails the fringe test is painted again, as an edit with the passed sheet handed in, so a passed look does not drift. The 82 small icons and 9 medals as listed.',
 '(8) Not painted: the touch ring and knob (LR-K8), so picture K25 is dropped. Added: K28, one plain gold-leaf field painted edge to edge like the floors (LR-K9).',
 '(9) What stays painted art and is only placed: as section 4 of the order. Fog is its own layer, white on black, so code reads brightness as the see-through amount.',
], [
 'STATED by Project Planner in the kit rulings of Nov 30, 2026 (' + KIT + ', LR-K1).',
 'The order read: the kit lister\'s `KIT-PARTS.md` (68 parts, 27 kit pictures, 14 icon pictures when it was read; points (3), (7) and (8) and LR-K10 change the counts). It is filed, in its later form, as `references/kit/KIT-PARTS.md`, and its changes are listed in `references/kit/CHANGES.md`.',
 'MEASURED by the pilot (`' + R + 'screen_compose_pilot/notes.md`): a stretched gold centre smears into streaks and a tiled short strip shows a repeat, hence (3).',
 'STATED: `references/SHEETS-PLAN.md` line 183, the danger colour is reserved, hence the fringe test of (5).',
 'STATED: Brandon, Nov 27, 2026: reference photos before approval for "the weapons", hence (7).',
 'MEASURED by Project Planner: the pilot\'s two composed screens were opened and both read as the painted game with every size right.',
 'For (3a) to (3e) and the 1576 px of (4), STATED by Project Planner (' + R3 + ', G22). MEASURED by the lister\'s script (`references/kit/KIT-PARTS.md`, section 8): one generator picture holds a piece 1576 px long at most.',
 'Why (3e): a fill changes length on every hit, so its look must not depend on its length; at 5 to 12 pt high no painted grain reads once it is scaled down from 180 px (STATED by the lister, section 8, first way out; UNKNOWN until seen on the pilot).',
 'The pilot\'s fault was a short strip tiled across a broad gold face; a rim, a thin track and a face cropped from a whole painted field are not that case.',
 'What Vampire Survivors and Survivor.io do for bars: UNKNOWN, not looked for.',
 'The case against: way (3c) gives a cleaner, more even line than a hand-painted edge, and may look machined beside the painted caps; the field grain is there to answer that, and the pilot shows it.',
 END])

row('LR-K2', 'States are made by code; what is painted as a pair', [
 '(1) Painted as two pieces because shape or material differs: tab and chip (unselected, selected), toggle track (off, on), the four map nodes, pips (filled, empty), section strips and badges (iron, gold).',
 '(2) Made by code from the one painted piece: pressed, disabled, locked, focused, selected glow, the dim layer. Start values, in `research/round7/compose/styles.json`: pressed is the piece moved down 1 pt and darkened 12% with its glow off; disabled is the piece with its colour taken down and darkened, its label still at least 3 to 1 against the plate; locked is disabled plus the padlock icon.',
 '(3) Focus ring: a gold line 3 pt wide with a dark line 1 pt wide outside it, drawn 3 pt outside the metal edge. LR223\'s sizes stay the metal edge.',
 '(4) Dim layer behind a panel: black at 60% with a blur of 3 pt. The cost of the blur on a phone is a `build check` (LR235).',
 '(5) No state is told by colour alone: a toggle moves its knob and sets the word On or Off beside the pill; a selected tab is gold-faced and its label darkens; a locked thing carries the padlock.',
 '(6) How a press feels (dip, scale, timing, sound) is a `build check`. No painted pressed plate is ordered.',
], [
 'STATED by Project Planner in the kit rulings of Nov 30, 2026 (' + KIT + ', LR-K2).',
 'STATED: [WCAG 1.4.11](https://www.w3.org/WAI/WCAG22/Understanding/non-text-contrast.html): two tones give the focus ring 3 to 1 against any ground, hence (3).',
 'STATED: [WCAG 1.4.1](https://www.w3.org/WAI/WCAG21/Understanding/use-of-color): no state is told by colour alone, hence (5).',
 'Why (6): the generator cannot hold an outline between two pictures (LR229 (5)), so a painted pressed plate would jump against its normal plate; a press is read in motion, which only the running game shows.',
 NOCOMP, END])

row('LR-K3', 'Sizes the plan did not give (adds to LR223)', [
 'Touch shapes, in pt. Each control\'s touch rectangle is at least 48 by 48 and no two overlap (LR223).',
 '(1) Toggle: track drawn 60 by 32 (iPad 64 by 34), knob 28. The whole row, at least 52 high, is the touch rectangle: a tap anywhere on the row flips it.',
 '(2) Slider: groove drawn 8 high, knob 28. The touch rectangle is the groove\'s length by 48 high; a tap on it moves the knob there. The value is shown in numbers at the row\'s end.',
 '(3) Stepper (left arrow, value, right arrow): plate drawn 40 high (iPad 44) and 150 to 220 wide; each arrow\'s touch rectangle 48 by 48.',
 '(4) Small button inside a row, banner or card: drawn 40 high, touch 48 high, at least 64 wide, label at least 15 pt. Never a screen\'s main or second action: those are LR223\'s 56 and 52. This adds one kind to LR223 (2)\'s list of controls that may be drawn smaller than their touch rectangle.',
 '(5) Icon box: Pause, gear and Back are drawn 48 by 48, the same as their touch rectangle. Close and info on a panel are drawn 40 by 40 with a 48 by 48 touch rectangle (LR223 (2)).',
 '(6) Chip: drawn 32 high (iPad 36), touch 48 high, at least 56 wide.',
 '(7) Text box: at least 52 high.',
 '(8) Scroll bar: one look on every list that scrolls, run screens too: a dark track and a gold thumb, no arrow caps; 6 pt wide on phones, 8 pt on the iPad, 12 px on the computer. On touch it shows the place only; the list is dragged. With a mouse the bar itself is dragged, so it is the wider there.',
 '(9) Level-up tools (Reroll, Hold, Banish, Skip) and the chest\'s Redraw and Skip are second actions: iron plates 52 high. The cards are the main action. On the upright phone the four tools stand two by two.',
 '(10) Two sizes of the kit list are corrected. `node` is drawn 52 to 56 pt on the phones (LR-U16), not 48. `ribbon.caption` is at least 36 pt high and grows to keep 8 pt above and below its words (two lines, or a larger text size).',
], [
 'STATED by Project Planner in the kit rulings of Nov 30, 2026 (' + KIT + ', LR-K3).',
 'Why a stepper, (3): it is the one choice control that works alike with a thumb, a mouse and a controller\'s left and right.',
 'Competitors, MEASURED by a helper on their phone versions (`' + R + 'competitor_buttons_measurer/notes_controls.md` and its crops `ctl_*.jpg`, the crops opened by Project Planner): Vampire Survivors uses left and right gold arrows on its Music Selection row; its Stage Selection list has a dark track about 5 pt wide with a small gold handle and no caps; Survivor.io draws no scroll bar.',
 'MEASURED by the pilot, for (9): four tools at 120 pt need 504 pt against 353 pt of room on the upright phone.',
 'Why 12 px and not 1.40 times, (8), STATED by Project Planner (' + R3 + ', I11): on touch the list is dragged and the bar only shows the place; with a mouse the bar itself is dragged, so it is the wider.',
 'For (10), STATED by Project Planner (' + R3 + ', F12). MEASURED there by arithmetic: two lines of 12 pt at 1.2 are 28.8 pt, which leaves 3.6 pt above and below inside 36.',
 END])

row('LR-K4', 'The computer and the iPad: design boxes and sizes', [
 '(1) Computer: laid out at 1 px per pt on 1920 by 1080. Every LR223 and LR-K3 number is multiplied by 1.40 (1080 over 768, the iPad\'s layout at the computer\'s height) and rounded: main button 78 px high and at least 168 wide; second button, tab and tapped row 73; small button 56; Pause and Back 67 by 67; gaps 11. Smallest text 18 px; a button\'s label at least 21 px. There is no touch rectangle test on the computer. The computer\'s Pause keeps its top right corner from the plan\'s table (x 1834 to 1901, from y 61) and is square.',
 '(2) iPad: design box x 10 to 1014, y 32 to 743 pt of 1024 by 768. LR147\'s iPad Pause (x 966 to 1014, y 37 to 85 pt) lies inside it and stands.',
 '(3) Phones: the design boxes of the second-pass decisions stand (upright x 16 to 377, y 60 to 818; sideways x 59 to 793, y 12 to 369). Sideways Pause: x 745 to 793, y 12 to 60.',
 '(4) On every shape the build reads the device\'s insets at run time; the boxes are what a reference picture and a layout file use.',
 '(5) Capital height: at least 7.5 pt (22.5 px at 3 px per pt), the tool\'s reading of LR125\'s `about 23 px`. So text under 12 pt is Noto Sans (LR232 already gives small text to Noto Sans).',
 '(6) The tool tests sizes as `this size or more` (LR223: a larger size in a plan table stands) and lists every control drawn at other than the standard size, as a note and not a miss.',
], [
 'STATED by Project Planner in the kit rulings of Nov 30, 2026 (' + KIT + ', LR-K4).',
 'STATED: `game-plan/BALANCE-feel.md` section 1: `1920x1080` @1x, 80.0 px per L and 80.0 pt per L.',
 'STATED: [Xbox Accessibility Guideline 101](https://learn.microsoft.com/en-us/gaming/accessibility/xbox-accessibility-guidelines/101): `PC/VR: Font size should equal or exceed: 18 px at 1080p`.',
 'iPad insets, STATED (search excerpts): 24 pt top and 20 pt bottom on iPads with a home indicator ([1440px, safe area](https://1440px.com/safe-area/); [Use Your Loaf, iPad 2021](https://useyourloaf.com/blog/ipad-2021-screen-sizes/)); 32 pt top and 20 pt bottom ([Modaal](https://docs.modaal.dev/articles/screen-design-constraints)); 32 pt top and 25 pt bottom on iPadOS 26 ([RMApps](https://rmapps.io/tools/device-sizes/)). The iPad box takes the largest insets any of these pages states, 32 top and 25 bottom; the device has no side inset, and 10 pt is the side margin LR147\'s Pause already keeps.',
 'MEASURED by the pilot from the font files, for (5): at 11 pt Noto Sans gives a capital height of 7.85 pt and passes, Vollkorn gives 7.44 pt and misses.',
 NOCOMP, END])

row('LR-K5', 'Back and Close (replaces draft 11 of the screens drafts; read with LR124)', [
 '(1) A view that replaces the whole screen has a header bar, and goes back with one control: the icon box with a left arrow at the left end of the header bar, inside the design box. No word. Drawn 48 by 48 pt on touch shapes, 67 by 67 px on the computer. It is the same on every such screen of every shape.',
 '(2) A panel (a view drawn over its dimmed parent) that asks no question closes with one control: the icon box with an X at the panel\'s top right corner. No word.',
 '(3) A prompt that asks a question (Buy, Refund, Delete save, Abandon, Restart, Leave, Banish, Import) has two worded buttons and neither an arrow nor an X.',
 '(4) No view draws two of these. Title draws none. The Main menu draws none on touch shapes (LR124).',
 '(5) Escape, controller B and Android Back take the routes of exact rules I4, unchanged. On the computer the key legend names the key with the word from `menu.common.back`; that key and a new `menu.common.close` (`CLOSE`, PROPOSAL) are also the controls\' names for a screen reader.',
], [
 'STATED by Project Planner in the kit rulings of Nov 30, 2026 (' + KIT + ', LR-K5).',
 'STATED, exact rules I4 (`game-plan/GAME-PLAN-exact-rules.md`): `Escape, controller B, the visible Back arrow and Android Back use the same route`. The plan\'s own word is arrow.',
 'STATED, [Apple, Toolbars](https://developer.apple.com/design/human-interface-guidelines/toolbars): `People know that the standard Back button lets them retrace their steps through a hierarchy of information, and the standard Close button closes a modal view.` and `Prefer the standard symbols for each, and don\'t use a text label that says Back or Close.` and `Elements that let people return to the previous document and show or hide a sidebar appear at the far leading edge, followed by the view title.` and `If you create a custom version of either, make sure it still looks the same, behaves as people expect, and matches the rest of your interface, and ensure you consistently implement it throughout your app or game.`',
 'Competitors, MEASURED by a helper on their phone versions (`' + R + 'competitor_buttons_measurer/notes_controls.md`, the crops opened by Project Planner): Vampire Survivors has a red button with the word BACK at the top right, 61 by 31 pt on a phone, which is under every touch floor, so its size is not copied. Survivor.io has no Back on its pages (a bottom bar) and closes pop-ups with a white X on a tab at the panel\'s top right, the same on three panels. Both put the way out at the top.',
 'Room, PROPOSAL arithmetic (the tool measures the real widths): on the upright phone a header is 361 pt wide inside the box. An arrow box, a coin pill of about 90 pt and two gaps leave about 207 pt for the title, which holds a land\'s name at 22 pt; a worded plate of 104 pt or more leaves about 151 pt, which does not.',
 'STATED by faults_screens_b (`' + R + 'faults_screens_b/`): Round 6 drew a worded plate on some screens and an arrow box on others. One form ends that.',
 'The case against: Vampire Survivors, one of the two baselines, uses the word. A player who knows it will still know a left arrow at the top left; it is the form every phone uses. If Brandon wants the word, the change is one line in the layout library.',
 END])

row('LR-K6', 'How a locked thing explains itself (read with LR122)', [
 '(1) A locked thing is drawn darkened with the padlock and can still be selected.',
 '(2) Where the screen has a detail area for the selected thing (Store, Outfitter, Loadout, Stable, Codex, Upgrades, the Land view\'s level panel, the World Map\'s land tip), the lock line of LR122 (target, reason, place) is shown there, in place of the price or the action: for a locked level or land, in place of START or the land\'s action. One place for the selected thing, locked or not. Nothing pops up.',
 '(3) Where the screen has none (a locked row of the Main menu, and any later case), selecting the locked thing opens the `tooltip` part: a small dark plate whose pointer faces the thing, inside the design box, above the thing on touch shapes where there is room so the finger does not cover it. It does not dim the screen and has no button. It closes on the next tap, or by Back, Escape or B (I4: the deepest open detail closes first). With a mouse it also shows on hover; with a controller, on focus.',
 '(4) No centred lock panel and no hanging plaque: the looks of UI80-3_m4 and of the computer\'s chained plaque are retired. One part, one look, every shape.',
], [
 'STATED by Project Planner in the kit rulings of Nov 30, 2026 (' + KIT + ', LR-K6), with (2) and (3) corrected by ' + R3 + ', F3: they first named lands on the World Map and levels on the Land view as screens without a detail area. STATED: `game-plan/SCREENS-menus.md` lines 480, 497 and 559, both have one, so their lock line is shown there.',
 'Vampire Survivors: STATED, a [Steam forum answer](https://steamcommunity.com/app/1794680/discussions/0/596264060842935690/): `When you click on a locked character, it should say below whats needed to unlock them.`; STATED, [Vampire Survivors wiki, Character](https://vampire.survivors.wiki/w/Character): `Characters that are locked have their selection icon entirely colored blue-gray`.',
 'Survivor.io: MEASURED on crops (`' + R + 'competitor_buttons_measurer/notes_controls.md`, opened by Project Planner): locked avatars are darkened with a padlock over each and a fixed detail strip sits under the grid; an unbought Evolve node opens a bubble pointing at the node.',
 'Neither stops the player with a centred panel.',
 END])

row('LR-K7', 'Tabs and the Settings group picker (adds to LR223)', [
 '(1) A tab is 52 pt high on every touch shape (LR223). The Store\'s upright fixture (`game-plan/SCREENS-menus.md` line 541, 115 by 48) becomes 115 by 52: tab rows at y 116 and y 176, preview y 236 to 408 (its 172 pt of height kept), stock y 416 to 682. The 8 pt comes from the stock list, which scrolls.',
 '(2) A tab\'s label is always a word, at least 15 pt, on one or two lines inside the 52 pt. An icon is added only where the word and the icon both fit; the tool measures it.',
 '(3) Every group is in view at once; no row of tabs scrolls sideways. The Settings groups use the `tab` part on every shape: three by two on the upright phone (as the Store has), one row of six on the sideways phone, a rail on the iPad and the computer. The iPad\'s painted square tiles are retired; no extra part is ordered.',
], [
 'STATED by Project Planner in the kit rulings of Nov 30, 2026 (' + KIT + ', LR-K7).',
 'MEASURED on Survivor.io (`' + R + 'competitor_buttons_measurer/notes_controls.md`, the crops opened by Project Planner): the selected bottom tab is yellow with icon and word and the others are dark with an icon only; its strip with the two words Avatar and Frame is words only.',
 'A hidden tab is a setting a player never finds (PROPOSAL by reasoning).',
 END])

row('LR-K8', 'The touch stick is drawn by code', [
 '(1) Ring: a pale cream line 3 pt wide at about 65% with a dark line 1 pt wide outside it at about 35%, the inside black at 10%. Diameters 116, 145 and 174 pt.',
 '(2) Knob: a dark iron disc at about 75% with a pale cream rim 2 pt wide, 40% of the ring\'s diameter (46, 58 and 70 pt).',
 '(3) No red (the danger colour is reserved) and no gold. Nothing is painted for it.',
 '(4) How strong it should be and how it moves is a `build check`.',
], [
 'STATED by Project Planner in the kit rulings of Nov 30, 2026 (' + KIT + ', LR-K8).',
 'STATED: `game-plan/BALANCE-feel.md` section 5, the three diameters.',
 'MEASURED on a Survivor.io store picture (`' + R + 'competitor_buttons_measurer/notes_controls.md`, the crop opened by Project Planner): a thin white ring 129 pt across, stroke about 3 pt, about 65% opaque, with a dark knob 45 pt across and a pale rim to 64 pt.',
 'The Round 6 pictures show a flat red see-through disc, which is the danger colour\'s family.',
 'A painted iron and gold ring would lie over the field at the thumb; a thin two-tone line reads on the palest and the darkest floor and hides the least.',
 END])

row('LR-K9', 'Words are set in the typeface, the big ones too (applies LR229 (5))', [
 '(1) Every word and number on a screen is set by code in the faces of LR232, including LEVEL UP, TREASURE, EVOLUTION, VICTORY, DEFEAT and PAUSED.',
 '(2) Big gold words wear the three-layer treatment of the pilot (dark base, colour ramp, light top edge). A painted gold-leaf field (K28) is tried once as the fill of those letters on the first composed screens; the lead keeps whichever reads better by eye.',
 '(3) The game\'s own title lettering stays painted art and stays Brandon\'s to choose.',
], [
 'STATED by Project Planner in the kit rulings of Nov 30, 2026 (' + KIT + ', LR-K9).',
 'STATED: LR229 (5): words and numbers are code. A painted word cannot be resized, respelled or put in another language.',
 'MEASURED by Project Planner on the pilot\'s boards: PAUSED in Vollkorn Bold reads as the painted word.',
 NOCOMP, END])

# ------------------------------------------------------------------ LR-K10 (KIT-GAP-RULINGS.md, G1 to G20)
row('LR-K10', 'The two kit gap lists: twenty answers (adds to LR-K1 to LR-K9; where it differs from them it is later and governs)', [
 'Run half.',
 '(1) Five status icons are new: Bleed (a falling drop), Burn (a flame), Chill (a snowflake, stack shown by the `pips` dot), Shock (a spark), Rot (a cracked spore). Each is drawn in its element\'s hue and bold enough for the small size it shows at over a foe; it is not the element icon made small.',
 '(2) No icon for Smite or Freeze; both are effects on the field.',
 '(3) One edge-marker backing for every edge marker, made by code. Icons on it: the guide arrow and the new chest mark.',
 '(4) No shrine mark. The word `shrines` is struck from every line that names shrines as a guide-arrow target; the lines are listed in LR-U24. LR83 carries a pointer. Whether the game has shrines is Brandon\'s; it goes on his list.',
 '(5) Every Pause Stats row wears an icon; Critical chance and Chest luck get one each. The `reroll` and `redraw` button icons and the Extra Reroll and Chest redraw stat icons are one drawing each.',
 '(6) The healing pickup is the Roast Haunch, as `game-plan/GAME-PLAN-systems.md` line 123 names it. It is drawn once, on its own picture (the kit\'s icon picture orders it): warm brown meat on a bone, no red. That one drawing is the pickup\'s reference and the Heal card\'s picture. The heart vial of sheet PA4 is withdrawn as the healing pickup. The Gold card shows the coin stack.',
 '(7) `End the run` and `Restart` are not `button.danger`. They are `button.warn`: the `button.iron` piece with its face tinted by code inside its mask to a muted crimson-iron (mean of the face within CIE76 dE 6 of `#5D2B28`, the painted light and shade kept), cream label at 4.5 to 1 or more, `Cancel` or `Keep riding` focused by default. A reviewer judges the colour beside the painted Leave prompt.',
 'Six more icons join the order: controller lost, chest mark, hits taken, critical chance, chest luck, and the Roast Haunch.',
 'Menus half.',
 '(8) `button.danger` is not painted. It is the `button.iron` piece with its face recoloured by code inside its mask, the painted light and shade kept, the mean of the face within CIE76 dE 2 of `#CC2C16`, white label (LR-U4). That is the one test of the destructive red. The painted orange-red face leaves K10.',
 '(9) The storage banner is `plate.row` + the `warning` icon + two `button.small`, the words above the buttons on the upright phone; `ribbon.caption` loses `Storage notice` from its uses.',
 '(10) Squares stay. The Upgrades ranks are squares; `pips` gains a filled square and an empty square in K15.',
 '(11) An Outfitter icon (an armour stand) takes the place of the Loadout door icon.',
 '(12) No expand icon. The plan gives the compact Store preview no larger view; adding one is a new feature and Brandon\'s.',
 '(13) The gap list\'s points S1 to S5 and S7 to S9 are adopted as named uses, no paint.',
 '(14) An empty slot on the Resume card is the `slot` part at low opacity, the same as the Pause tray; LR-U12 (c) says `slot`, not `ring`.',
 '(15) `stick.ring`, `stick.knob` and picture K25 leave the order (LR-K8).',
 '(16) `bubble.count` loses `Main menu`; `ribbon.red` loses `Title` and `Credits`; the `question` mark is dropped.',
 '(17) A worded button in a menu carries no icon. Dropped as icons: export, import, delete, reset, credits, abandon. In a run the choice tools used again and again (Skip, Reroll, Hold, Banish, Redraw, Retry) carry their icon before the word, the same drawing as the stat\'s icon on Pause ((5)).',
 '(18) The Main `LEVEL SELECT` button keeps its second line (`menu.main.land_line`) on the two-line gold plate. LR-U22\'s last sentence becomes `A hint is never set inside a button\'s plate.`',
 '(19) The Bestiary land row is one row of chips. Where the nine do not fit, the row scrolls sideways with the cut chip showing at the edge, and the chosen chip is brought into view.',
 '(20) The NEW badge of LR-U12 (b) is the kit\'s gold `badge`.',
], [
 'STATED by Project Planner in the rulings on the two kit gap lists, Nov 30, 2026, 1:36 AM MT (' + GAP + ', G1 to G20, numbered here (1) to (20)), as changed after 1:40 AM MT by ' + R3 + ': G21 in (6), I1 in (4), I2 in (17), I3 in (8). The lists read are `' + R + 'kit_gaps/gaps_run.md` and `' + R + 'kit_gaps/gaps_menus.md`.',
 '(1) STATED: `game-plan/GAME-PLAN-systems.md` lines 172 to 181 and 555.',
 '(3) STATED: `game-plan/GAME-PLAN-settings.md` line 133.',
 '(4) MEASURED by Project Planner, a word search of `game-plan/`: the plan names `shrines` beside chests and elites wherever it speaks of guide arrows, no line says what a shrine is or does, and the only other shrines are scenery props. The lines are 17 and LR83: ten found by Project Planner and seven found by the screens drafter, each of the seven read by Project Planner (`game-plan/ENEMIES-behaviours.md` line 36, `game-plan/ENEMIES-bosses.md` line 127, `game-plan/GAME-PLAN-exact-rules.md` line 47, `game-plan/GAME-PLAN-settings.md` line 133, `game-plan/SCREENS-run.md` lines 192, 265 and 1238).',
 '(6) The card should show the thing the player already knows heals him. STATED, [Vampire Survivors wiki, Level up](https://vampire.survivors.wiki/w/Level_up): with nothing left to upgrade, `level ups will instead grant the options to gain extra Gold or restore health with Floor Chicken`, and Floor Chicken is that game\'s healing pickup.',
 'Why the vial is withdrawn, (6): MEASURED by Project Planner on the PA4 clean cut-out: 4.69% of the vial\'s pixels lie within CIELAB dE76 20 of the danger colours `#CD2449` and `#E63962` (22.68% within 30); the other four objects on PA4 read 0.00%. A body may have 0.10% (LR184), and the danger colour is reserved (STATED, `references/SHEETS-PLAN.md` line 183). A thing the knight should ride to must not wear the colour that says keep off. STATED: both competitors heal with food (Floor Chicken, [Vampire Survivors wiki, Pickups](https://vampire.survivors.wiki/w/Pickups); meat from crates, LevelWinner as cited in `game-plan/GAME-PLAN-systems.md` line 692). The freeze pickup is a phial (`game-plan/GAME-PLAN-systems.md` line 126), so two bottles would differ by colour alone ([WCAG 1.4.1](https://www.w3.org/WAI/WCAG21/Understanding/use-of-color)). STATED, `PLAN.md` line 342: Brandon said nothing of PA1 to PA4, so the vial was never passed in words; the haunch goes on the list for his eye.',
 'Not ruled now, (6): PA4 draws a horseshoe magnet and a round bomb where the plan says Rallying Horn and Powder Keg (MEASURED by Project Planner by looking at PA4; found first by `' + R + 'undrawn_inventory_a/notes.md` line 82). The game also has a Lodestone (`game-plan/ENEMIES-bosses.md` line 70), so the magnet picture cannot simply take that name. It is ruled in the player-side round with the Lodestone\'s icon beside the magnet.',
 '(7) STATED: the plan\'s words are `muted crimson/iron warning` and `muted warning` (`game-plan/SCREENS-run.md` lines 1047 and 1048). Ending a run keeps three quarters of its gold, deleting the save loses everything, and the loud red is kept for the one choice that cannot be undone (LR-U4: never in a run). STATED, [Apple, Buttons](https://developer.apple.com/design/human-interface-guidelines/buttons): `Don\'t assign the primary role to a button that performs a destructive action`. The colour `#5D2B28` is Project Planner\'s own, a mix of the iron face and the wax seal the prompt already carries. Vampire Survivors and Survivor.io: UNKNOWN for a leave-the-run prompt.',
 '(10) STATED: the plan says squares (`game-plan/SCREENS-menus.md` lines 139 to 141 and 478), and the pictures Brandon has seen show squares. A rank bought for good is not a weapon\'s level in one run: one shape for both would say they are one thing. STATED, [Vampire Survivors wiki, PowerUps](https://vampire.survivors.wiki/w/PowerUps): each PowerUp tile shows `a series of checkboxes depicting acquired upgrades`. Survivor.io: UNKNOWN.',
 '(8) The button is tinted by code, so it lands where code puts it; hence dE 2 and not the first form\'s dE 5 (' + R3 + ', I3). MEASURED by Project Planner, CIE76: `#CC2C16` reads 28.3 from `#CD2449` and 34.2 from `#E63962`; the button is never drawn in a run (LR-U4).',
 '(17) Under LR-K7 the word is the label; six marks on some worded buttons and not on others would be uneven, and Vampire Survivors\' buttons are words alone (MEASURED by competitor_buttons_measurer on its pictures). Why the run\'s tools carry an icon (' + R3 + ', I2): the Round 5 and Round 6 hands drew them so (STATED, LR-U6\'s Skip plate), the icon ties the button to the upgrade that grants it, and four tools standing two by two are told apart faster by shape. Here the run\'s tools differ from Vampire Survivors on purpose. The case against: two habits in one game. It is held to the run\'s tools only.',
 '(19) Three wrapped rows would take about 112 pt from the list on the upright phone: nine chips at 61 pt or more is 549 pt against 361 (the gap reader\'s sum). STATED, [Material 3, Chips](https://m3.material.io/components/chips/guidelines): `Filter chips can wrap to a new row. If there are more than two rows, consider using horizontal scrolling to access them all.` Vampire Survivors and Survivor.io: UNKNOWN for a jump row.',
 END])

def main():
    here = os.path.dirname(os.path.abspath(__file__))
    out = []
    want = ['LR%d' % n for n in range(231, 238)] + ['LR-K%d' % n for n in range(1, 11)]
    assert [r[0] for r in ROWS] == want, [r[0] for r in ROWS]
    for lr, topic, ruling, why in ROWS:
        for cell in (topic, ruling, why):
            assert '|' not in cell, (lr, 'pipe in a cell')
            assert '\u2014' not in cell and '\u2013' not in cell, (lr, 'dash')
            assert '\n' not in cell and '  ' not in cell, (lr, 'white space')
            assert not re.search(r'\b(scrape|scraping|crawl|crawling)\b', cell, re.I), lr
            assert cell.count('`') % 2 == 0, (lr, 'odd backticks')
        assert why.endswith(END), lr
        out.append('| %s | %s | %s | %s |' % (lr, topic, ruling, why))
    open(os.path.join(here, 'rows_lead.md'), 'w', encoding='utf-8').write('\n'.join(out) + '\n')
    print('%d rows written to rows_lead.md' % len(out))

if __name__ == '__main__':
    main()
