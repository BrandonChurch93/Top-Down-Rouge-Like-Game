#!/usr/bin/env python3
"""Plan edits for the screens rulings LR-U1 to LR-U24 (placeholders; LR-U11 is withdrawn and empty),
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
rows are set to 15 pt (F1, F2), with rooms of the tab less 16 pt each side (the lead's L15: Store 83/15/2; the Codex's three in one row at 13 pt on the upright phone, 71, 68 and 109; the old `game-plan/model/check_text.py` refuses BESTIARY in 68 and so exits 1 on that one row, the real measure passes it, and `dk/tests/check_text_real.py` is the judge). It adds two text keys, `menu.common.close` and `run.teach.first_chest_collect`,
and rewords two, `menu.settings.offscreen_arrows.help` (G4) and `run.teach.first_chest` (F10).
No layout file is edited (game-plan/layouts/ does not exist yet). No number in a HUD table is edited (F6),
but for the computer's Pause row, which the lead's supplement names. The scenery prop lines that name shrines
are not touched. It does not edit exact rules I4, which already says arrow.
"""
import argparse, sys
from pathlib import Path

E = []  # (ruling, file, old, new)
def ed(ruling, file, old, new):
    E.append((ruling, file, old, new))

M = "game-plan/SCREENS-menus.md"
R = "game-plan/SCREENS-run.md"
T = "game-plan/GAME-PLAN-text.md"
X = "game-plan/GAME-PLAN-exact-rules.md"
S = "game-plan/SPINE.md"
L = "game-plan/LEAD-RULINGS.md"
F = "game-plan/BALANCE-feel.md"
G = "game-plan/GAME-PLAN-settings.md"
Y = "game-plan/GAME-PLAN-systems.md"
EB = "game-plan/ENEMIES-behaviours.md"
EO = "game-plan/ENEMIES-bosses.md"
SP = "references/SHEETS-PLAN.md"

# ---------------------------------------------------------------- SCREENS-menus.md
ed("LR-U4", M,
   "paint `DELETE SAVE` in a high-contrast destructive red distinct from the UI17-1 header wax seal (`CIE76 dE >= 28`, label contrast `>= 4.5:1`) with `CANCEL` focused by default.",
   "paint `DELETE SAVE` in a high-contrast destructive red distinct from the UI17-1 header wax seal (fill `#CC2C16` with a white label, set by code; one test: the mean of the button's face within `CIE76 dE 2` of `#CC2C16`, which reads `CIE76 dE` 35.1 from the seal against the 28 asked and gives the white label 5.33:1 against the `4.5:1` asked; LR-U4, LR247) with `CANCEL` focused by default.")
ed("LR-U16", M,
   "progress plaques at the touch floor, keeping the first six identities and route order.",
   "progress plaques at the touch floor (a tapped land flag or seal is drawn at least 52 pt across, with a touch rectangle of at least 52 x 52 pt and 8 pt gaps, and a tapped plaque is at least 52 pt high; 73 px on the computer; LR-U16, LR223, LR241), keeping the first six identities and route order.")
ed("LR-K6", M,
   "focus or tap surfaces the previous lord's name in a dark-iron UI17-1 plate (never a parchment speech bubble)",
   "focus or tap on a locked land shows its lock line, with the previous lord's name, in the land tip, the map's detail area, in place of the land's action (LR243; a dark-iron UI17-1 plate, never a centred lock panel, a hanging plaque or a parchment speech bubble)")
ed("LR-U16", M,
   "with every map seal meeting the touch floor.",
   "with every map seal drawn at least 52 pt across, its touch rectangle at least 52 x 52 pt and 8 pt from its neighbours' (LR-U16).")
ed("LR-K6", M,
   "Select locked Level 5 for its lock message: `Win the level before`.",
   "Select locked Level 5 for its lock message, `Win the level before`, shown in the level panel in place of `START` (LR243).")
ed("LR-U20", M,
   "Set the focused look's name in a dark-iron nameplate, never styled like a gold primary button.",
   "Set the focused look's name in a dark-iron nameplate, never styled like a gold primary button. Set a look's name at 16 pt on up to two lines and `ACHIEVEMENT` with its task and count at 14 pt; text does not shrink to a cell, so the cell is as wide as the longest name of its tab needs and the number of columns follows; where a task does not fit its cell at 14 pt on two lines, the cell reads `ACHIEVEMENT` and the task and count sit in the fixed lower area (LR-U20).")
ed("LR-K7", M,
   "| Settings and save tools | Categories in a left rail, settings in a right pane; centre confirms. | Large touch category tiles beside the detail, with full-width storage warning above. | Stack categories and controls; save previews and confirms open on their own view. | Short category rail with scrolling detail; fixed Back above and confirmation buttons below. |",
   "| Settings and save tools | The six groups in a left rail of `tab` parts, settings in a right pane; centre confirms (LR244). | The six groups in a rail of `tab` parts beside the detail, with full-width storage warning above; the painted square tiles are retired (LR244). | The six groups as `tab` parts, three columns by two rows as the Store has, above the stacked controls; save previews and confirms open on their own view (LR244). | The six groups as `tab` parts in one row of six above the scrolling detail; the Back arrow fixed in the header (LR242) and confirmation buttons below. On every shape all six groups are in view at once and no row of tabs scrolls sideways (LR244). |")
ed("LR-K6", M,
   "| World Map | Full painted realm with locks beside landmarks. | Keep the full map where labels fit; tap opens a large attached land tip. | Scroll the route top to bottom and anchor the selected-land tip at bottom. | Pan map left to right; pin the selected-land tip in a short side panel. |",
   "| World Map | Full painted realm with locks beside landmarks. A locked land's lock line is shown in the land tip, in place of the land's action; no hanging plaque (LR243). | Keep the full map where labels fit; tap opens a large attached land tip, which carries a locked land's lock line in place of its action (LR243). | Scroll the route top to bottom and anchor the selected-land tip at bottom; it carries a locked land's lock line in place of its action (LR243). | Pan map left to right; pin the selected-land tip in a short side panel; it carries a locked land's lock line in place of its action (LR243). |")
ed("LR-U19", M,
   "| Preview above one picker at a time; fixed Ride Out or Equip at bottom. |",
   "| Preview above one picker at a time; a closed picker is a one-line row that names what is equipped; fixed Ride Out or Equip at bottom. A proof opens one picker: one moment for the mounts, one for the weapons (LR-U19). |")
ed("LR-U21", M,
   "| Stack stall, mount strip and mutation details; pin selected mount name. | Stall beside one active list at a time; switching lists preserves selection. |",
   "| Stack stall, mount strip and mutation details; pin selected mount name. The six mutation rows are tapped and at least 52 pt high (LR-U21); where they do not fit, the list scrolls inside a fixed frame (LR-U7). | Stall beside one active list at a time; switching lists preserves selection. The six mutation rows are tapped and at least 52 pt high (LR-U21): two columns of three are tried first, and if a line does not fit at 11 pt on two lines the six rows scroll inside a fixed frame (LR-U7). |")
ed("LR-K7", M,
   "Use 12 pt tabs and 16 pt item names with room to wrap.",
   "Set tab labels at 15 pt, on one or two lines inside the 52 pt tab (LR244; 12 pt until Nov 30, 2026), and item names at 16 pt with room to wrap. On every tab the label stands at least 16 pt from the plate's left and right edges, selected or not; the selected tab's plate carries no rivets; selecting a tab never changes its width or moves its label. A row of tabs is laid by the first of these that gives every label its 16 pt: (a) equal widths at 15 pt; (b) each tab its label plus the same padding at 15 pt, none under 88 pt, the row filling its box; (c) as (b) with every label of that row at 14 pt, then at 13 pt, never lower and never one tab alone; (d) a grid of fewer columns at 15 pt in which every row fills the width, so no cell stands empty. On the upright phone the Store's six tabs stay three by two, each 115 pt wide; the Codex's three tabs (`ARMOURY`, `BESTIARY`, `ACHIEVEMENTS`) stand in one row at 13 pt by (c), 103.3, 100.2 and 141.6 pt wide; the Outfitter's five tabs stand three over two by (d), the top cells 115 pt and the bottom cells 176.5 pt wide (LR244, LR-U14).")
ed("LR-K2", M,
   "Show a focused, disabled and locked control each. |",
   "Show a focused, disabled and locked control each; the swatch is composed by the tool from the cut parts, with those states made by code, and nothing of it is painted as a state (LR239). |")
ed("LR-U8", M,
   "its build and boss note need the full panel.",
   "its build and boss note need the full panel. On the upright phone the Resume build strip is two rows of three slots, each at least 110 pt wide, with the name under the icon on up to two lines at 11 pt or larger; a name is never shortened (LR-U8).")
ed("LR-K6", M,
   "Put the lock tip in a full panel, not inside a footer button.",
   "Put the lock line in the screen's detail area or, where the screen has none, in the `tooltip` part (LR243); never in a centred panel and never inside a footer button.")
ed("LR-T1", M,
   "wrap or stack rather than shrink text when localisation or accessibility settings need space.",
   "wrap or stack rather than shrink text when localisation or accessibility settings need space. At Text size 125% and 150% a screen answers in this order: a row or card grows in height, a pair of controls side by side stacks, a line wraps to a second line; never smaller type, an ellipsis, an overlap or a touch rectangle under 48 × 48 pt. A screen that offers a choice (level up, chest, a prompt) shows every choice without scrolling at every text size on every shape: to make room the layout gives up, in order, spare padding down to 8 pt, then the card picture down to 48 pt; if it still misses, the layout's writer reports it and type is not shrunk (LR-T1).")
ed("LR-K5", M,
   "named weapon and relic strip with ranks, `RESUME`, `ABANDON`, `BACK`.",
   "named weapon and relic strip with ranks, `RESUME` (gold) and `ABANDON` (iron). The panel lies over the dimmed Main menu or Title on every shape and is closed by the X icon box at its top right corner (LR242); it is not a prompt, since it offers two different actions and leaving is a third. The word `BACK` is not drawn (it stood here until Nov 30, 2026).")
ed("LR-K5", M,
   "Resume, Abandon and Back. Show boss-restart copy only for that state.",
   "Resume and Abandon, on a panel over the dimmed Main menu or Title that is closed by the X at its top right (LR242; `Back` stood here until Nov 30, 2026). Show boss-restart copy only for that state.")
ed("LR-U5", M,
   "Leave at least 8 pt between neighboring targets.",
   "Leave at least 8 pt between neighboring targets. On a touch shape no control, word or readout lies outside the safe box of that shape (LR-U5; the iPad's box is x 10 to 1014, y 32 to 743 pt and the computer has none, LR241). A control's drawn box is the outer edge of its visible frame with its bevel, without glow, shadow or focus ring; its touch rectangle is that box grown by up to half the gap to each neighbour, never past the safe box; a reading within one pixel is a tie (LR-U10). A size is tested as this size or more, and a control drawn at other than the standard size is listed as a note, not a miss (LR241).")
ed("LR-K4", M,
   "Text is at least 11 pt nominal (33 px at 3x; about 23 px of cap height in a test label), or the keyed size if larger.",
   "Text is at least 11 pt nominal (33 px at 3x; about 23 px of cap height in a test label), or the keyed size if larger. A capital is at least 7.5 pt high (22.5 px at 3 px per pt), so text under 12 pt is set in Noto Sans (LR241).")
ed("LR-K4", M,
   "On desktop check 1920 × 1080, the same text hierarchy and visible focus.",
   "On desktop check 1920 × 1080, the same text hierarchy and visible focus. The computer is laid out at 1 px per pt: every size of LR223 and LR240 is multiplied by 1.40 and rounded (main button 78 px high and at least 168 px wide; second button, tab and tapped row 73 px; small button 56 px; Pause and Back 67 × 67 px; gaps 11 px), its smallest text is 18 px, a button's label is at least 21 px, and it has no touch rectangle test (LR241).")
ed("LR-K7", M,
   "each 115 × 48, at x 16, 139, 262 and y 116, 172 (eight-point gaps). Put Back in the header at or below y 60; compact inspect preview y 228 to 400; two-column stock scroll y 408 to 682.",
   "each 115 × 52 (LR244; 115 × 48 with rows at y 116 and 172 until Nov 30, 2026), at x 16, 139, 262 and y 116, 176 (eight-point gaps). Put the Back arrow's icon box, 48 × 48 with no word (LR242), at the left end of the header at or below y 60; compact inspect preview y 236 to 408; two-column stock scroll y 416 to 682.")
ed("LR-U5", M,
   "No essential control outside x 16 to 377 or y 60 to 818; use the actual safe-area insets in the build.",
   "No control, word or readout outside x 16 to 377 or y 60 to 818 (the upright safe box, which holds on every screen; LR-U5); use the actual safe-area insets in the build.")
ed("LR-U5, LR-K7", M,
   "- PROPOSAL, UI40 sideways fixture: Six tabs in one row x 56 to 796 at y 68 to 116, with 8 pt gaps and each at least 48 pt high. Header starts at y 12; use x 56 to 328 for left preview and x 344 to 796 for right stock from y 124. Keep the name and fixed action on the left, with Buy at x 56, y 313, width 272, height 56. Keep content within x 56 to 796 and y 12 to 369 in the drawing. Use the actual safe-area insets in the build.",
   "- PROPOSAL, UI40 sideways fixture: Six tabs in one row x 59 to 793 at y 68 to 120, with 8 pt gaps and each 52 pt high (LR244; y 68 to 116 and 48 pt until Nov 30, 2026). Header starts at y 12, with the Back arrow's icon box at its left end (LR242); use x 59 to 328 for left preview and x 344 to 793 for right stock from y 128 (the tab row and the content's top are working numbers; the layout file is the record). Keep the name and fixed action on the left, with Buy at x 59, y 313, width 269, height 56. Keep every control, word and readout within x 59 to 793 and y 12 to 369 in the drawing (the sideways safe box, which holds on every screen; LR-U5; the box was 3 pt wider on each side until Nov 30, 2026). Use the actual safe-area insets in the build.")
ed("LR-K6", M,
   "In the Stable lock proof show the heading Giant Boar (`menu.stable.mount_name`), Beat Castellan Vane, Borderland Keep • Level 10 and BACK. Close returns focus to the Giant Boar.",
   "In the Stable lock proof select the locked Giant Boar: it is drawn darkened with the padlock, and the Stable's detail area shows the heading Giant Boar (`menu.stable.mount_name`) and the lock line Beat Castellan Vane, Borderland Keep • Level 10 in place of the action. Nothing pops up and no word `BACK` is drawn (LR243, LR242). Focus stays on the Giant Boar.")
ed("LR-K5", M,
   "Escape, controller B, the visible back arrow and the Android back gesture take the same route where available.",
   "Escape, controller B, the visible Back arrow and the Android back gesture take the same route where available. The Back arrow is an arrow in an icon box at the left end of the header bar, with no word, 48 × 48 pt on touch shapes and 67 × 67 px on the computer; a panel that asks no question closes with an X icon box at its top right corner; a prompt that asks a question has two worded buttons and neither an arrow nor an X; no view draws two of these (LR242).")
ed("LR-K6", M,
   "Codex remains a visible lock before the first boss kill; Stable before the first mutation.",
   "Codex remains a visible lock before the first boss kill; Stable before the first mutation. Selecting a locked entry opens the `tooltip` part with its lock line (`menu.main.codex_lock`, `menu.main.stable_lock`; LR243).")
ed("LR-K6", M,
   "Open a land or its lock tooltip;",
   "Open a land; a locked land shows its lock line in the land tip, in place of the land's action, and opens nothing (LR243);")
ed("LR-K6", M,
   "Lock on an unavailable level shows `Win the level before`.",
   "A locked level shows `Win the level before` in the level panel, in place of `START` (LR243).")
ed("LR-K6", M,
   "Store opens Buy or item locks. Stable opens previews or a lord lock; mounts are not sold.",
   "Store opens Buy; a locked item shows its lock line in the detail area, in place of the price (LR243). Stable opens previews; a locked mount shows its lord lock line in the detail area, in place of the action (LR243); mounts are not sold.")
ed("LR-K6", M,
   "Back from a lock tip restores item focus.",
   "A lock line in a detail area (Store, Outfitter, Loadout, Stable, Codex, Upgrades, the World Map's land tip, the Land view's level panel) opens nothing, so focus stays on the thing; a lock `tooltip` (a locked row of the Main menu, which has no detail area) closes on the next tap or by Back, Escape or B and restores focus to its row (LR243). A Buy or Refund prompt has two worded buttons and neither an arrow nor an X (LR242).")
ed("LR-K6", M,
   "Same Buy confirmation for a weapon in Loadout or Store. |",
   "Same Buy confirmation for a weapon in Loadout or Store. A locked thing explains itself in the screen's detail area or in the `tooltip` part, one look on every shape; no centred lock panel and no hanging plaque (LR243). |")

# ---------------------------------------------------------------- SCREENS-run.md
ed("LR-U5", R,
   "Exact zero-collision pixel layout for the redrawn upright phone HUD (",
   "Read with LR-U5 of Nov 30, 2026: the Pause, Gold and Kill boxes of the table below are superseded. No control, word or readout lies outside the upright safe box (x 16 to 377, y 60 to 818 pt), the Pause box is its top right corner (x 329 to 377, y 60 to 108 pt), and the HUD layout file (`game-plan/layouts/`) is the layout of record once it is composed (LR231, LR236). No number below is edited by hand; the table stands as Round 6 wrote it.\n\nExact zero-collision pixel layout for the redrawn upright phone HUD (")
ed("LR-U5", R,
   "Pause `||` at `x = 812` to `927` (`1017` to `1161 px` canonical), `art y = 61` to `176`, `144 x 144 px` canonical (`48 x 48 pt`, `LR141`).",
   "Pause `||` at `x = 812` to `927` (`1017` to `1161 px` canonical), `art y = 61` to `176`, `144 x 144 px` canonical (`48 x 48 pt`, `LR141`); this place and those of Gold and Kills in this list are superseded by LR-U5: the Pause box is the top right corner of the safe box (x 329 to 377 pt, y 60 to 108 pt) and the HUD layout file is the layout of record once it is composed.")
ed("LR-K4", R,
   "| Pause button (`||`) | 1834 to 1901 | 61 to 122 | 67 x 61 px; n/a (mouse; no pt grid) |",
   "| Pause button (`||`) | 1834 to 1901 | 61 to 128 | 67 x 67 px, square (LR241; 61 to 122 and 67 x 61 px until Nov 30, 2026); n/a (mouse; no touch rectangle test) |")
ed("LR-U5", R,
   "Sideways phone HUD, `UI19-4` (`2556 x 1179 px` @3x;",
   "Read with LR-U5 and LR241 of Nov 30, 2026: the Pause, Gold and Kill boxes of the table below are superseded. No control, word or readout lies outside the sideways safe box (x 59 to 793 pt, y 12 to 369 pt), the Pause box is its top right corner (x 745 to 793 pt, y 12 to 60 pt), and the HUD layout file (`game-plan/layouts/`) is the layout of record once it is composed (LR231, LR236). No number below is edited by hand; the table stands as Round 6 wrote it.\n\nSideways phone HUD, `UI19-4` (`2556 x 1179 px` @3x;")
ed("LR-K3", R,
   "Tool buttons on phones and iPad meet the touch floor (144 x 144 px on both phone pictures, 96 x 96 px on a 2048-wide iPad picture).",
   "Tool buttons on phones and iPad meet the touch floor (144 x 144 px on both phone pictures, 96 x 96 px on a 2048-wide iPad picture). The four tools (Reroll, Hold, Banish, Skip) are second actions, drawn as iron plates 52 pt high (73 px on the computer); the cards are the main action; on the upright phone the four tools stand two by two (LR240, LR241).")
ed("LR-U6", R,
   "the word `Skip`, bottom left), at least 144 x 144 px on both phone pictures and 96 x 96 px on a 2048-wide iPad picture.",
   "the word `Skip`, bottom left), at least 144 x 144 px on both phone pictures and 96 x 96 px on a 2048-wide iPad picture. That floor is its touch rectangle; Skip is a second action, drawn as the kit's iron plate 52 pt high (LR240, LR223; 73 px on the computer, LR241) and 2.3 to 2.5 times as wide, about 125 x 52 pt, one kit part laid by code inside the safe box (LR-U6). The chest's `Redraw` is the same kind of plate (LR240).")
ed("LR234", R,
   "Reroll 1, Banish 1 and Hold 1; Skip has no counter.",
   "Reroll 1, Banish 1 and Hold 1; Skip has no charge counter and shows `+1 XP` (`run.card.tool_skip_xp`; exact rule C5 never pays less than 1; LR234).")
ed("LR-U17", R,
   "Keep the caption during the skippable reveal and the summary; never add Skip to the summary to explain it.",
   "Keep a caption during the skippable reveal and during the summary, each from its own key, so that each sentence stands where its control is: the reveal, where Skip is, prints `run.teach.first_chest` (`Skip the show any time. The reward is the same.`), and the summary prints `run.teach.first_chest_collect` (`Press Collect to take it.`); never add Skip to the summary to explain it (LR-U17). The cards on the first hand use the one card face of LR143, as UI58 draws it (LR-U17).")
ed("LR-U17", R,
   "- First chest opening (`run.teach.first_chest`): `Skip the show any time. The reward is the same. Press Collect to take it.` (`game-plan/GAME-PLAN-text.md`, PROPOSAL).",
   "- First chest opening, the reveal (`run.teach.first_chest`): `Skip the show any time. The reward is the same.`; the summary before Collect (`run.teach.first_chest_collect`): `Press Collect to take it.` (`game-plan/GAME-PLAN-text.md`, PROPOSAL; two keys since Nov 30, 2026, LR-U17).")
ed("LR-U17", R,
   "The reward is the same. Press Collect to take it.` at the first chest, a median",
   "The reward is the same.` on the first chest's reveal and `Press Collect to take it.` on its summary (two keys, LR-U17), a median")
ed("LR-U18", R,
   "from the behaviour card) crosswise to the carrier's strike",
   "from the behaviour card; drawn flat and placed by code together with the carrier, clear of its body: LR230, LR-U18) crosswise to the carrier's strike")
ed("LR-U18", R,
   "begins at its new, shadowed feet.",
   "begins at its new, shadowed feet. That beat is moment 6 of `UI86` on every shape; a frame with the copy still standing and no lane is the wrong beat (LR-U18).")
ed("LR-U18", R,
   "up to two lines at 12 pt or larger (36 px at 1179 px width).",
   "up to two lines at 12 pt or larger (36 px at 1179 px width). The ribbon is one kit part, at least 36 pt high on the touch shapes (the computer draws at 1.40 times the pt sizes, LR241), laid by code with its words inside the safe box; it grows to keep 8 pt above and below its words where the caption takes two lines or the text size is larger, which replaces the 11 px of plate above and below given here (LR-U18).")
ed("LR-U6", R,
   "at the bottom left, at least 48 x 48 pt (skippable from chest 1;",
   "at the bottom left inside the safe box, a second action drawn as an iron plate 52 pt high (LR240) and 2.3 to 2.5 times as wide (about 125 x 52 pt, LR-U6), touch rectangle at least 48 x 48 pt (skippable from chest 1;")
ed("LR-K3", R,
   "`Redraw (1)` button (dark iron with gold trim) sitting cleanly beside primary gold `Collect`",
   "`Redraw (1)` button (a second action: the kit's dark iron plate with gold trim, 52 pt high; LR240) sitting cleanly beside primary gold `Collect`")
ed("LR-U22", R,
   "by `Your gold can buy MIGHT.` per `LR58`)",
   "by `Your gold can buy MIGHT.` per `LR58`, set on its own line beside the button and outside its plate, `run.defeat.first_buy_hint`, LR-U22)")
ed("LR-K5", R,
   "Inside the Banish confirmation box, Back (`Escape`, controller `B`, Back arrow) activates `Cancel`",
   "Inside the Banish confirmation box, Back (`Escape`, controller `B`, Android Back; a prompt draws no Back arrow, LR242) activates `Cancel`")
ed("LR-K5", R,
   "Back (`Escape`, controller `B`, Back arrow, Android Back) triggers `Cancel` and returns to Pause",
   "Back (`Escape`, controller `B`, Android Back; a prompt draws no Back arrow, LR242) triggers `Cancel` and returns to Pause")
ed("LR-T1", R,
   "- Leave prompt, Back rules, and translation-ready text (`LR27`,",
   "- Text size (`text_size_pct` in `game-plan/GAME-PLAN-settings.md`, LR-T1): at 125% and 150% reading text scales, which is every word set in mixed case (names, descriptions, values, captions, teach lines, card text); a label set in capitals on a control or a bar, the title lettering and the HUD's numerals and name plate do not. A row or card grows in height, then a pair of controls side by side stacks, then a line wraps; never smaller type, an ellipsis, an overlap or a touch rectangle under 48 x 48 pt. The level-up hand, the chest and every prompt show every choice without scrolling at every text size on every shape; to make room the layout gives up spare padding down to 8 pt, then the card picture down to 48 pt, and if it still misses the layout's writer reports it.\n- Leave prompt, Back rules, and translation-ready text (`LR27`,")
ed("LR-K3", R,
   "place four buttons in one row (or 2 by 2 on upright phone for touch target size): `Reroll 2` (gold, 1 free + 1 from `single_extra_reroll = 6,000` gold start value), `Banish 1` (gold), `Hold 1` (gold), and `Skip` (dark iron, free,",
   "place four buttons in one row (or 2 by 2 on upright phone for touch target size), all four second actions drawn as dark iron plates 52 pt high, each with its icon before the word (LR240, LR247; Reroll, Banish and Hold were gold here until Nov 30, 2026): `Reroll 2` (1 free + 1 from `single_extra_reroll = 6,000` gold start value), `Banish 1`, `Hold 1`, and `Skip` (free,")

# ---------------------------------------------------------------- GAME-PLAN-exact-rules.md
ed("LR234", X,
   "multiplied by `skip_xp_share`, rounded down in the smallest XP unit.",
   "multiplied by `skip_xp_share`, rounded down in the smallest XP unit and never less than 1 (LR234).")

# ---------------------------------------------------------------- GAME-PLAN-text.md (notes columns, one note, one new key)
ed("LR-U17", T,
   "| `run.teach.first_chest` | `Skip the show any time. The reward is the same. Press Collect to take it.` | PROPOSAL | 361/12/2 | First chest opened |",
   "| `run.teach.first_chest` | `Skip the show any time. The reward is the same.` | PROPOSAL | 361/12/2 | First chest opened, on the reveal, where Skip is (LR-U17) |\n| `run.teach.first_chest_collect` | `Press Collect to take it.` | PROPOSAL | 361/12/1 | First chest opened, on the summary before Collect (LR-U17) |")
ed("LR234", T,
   "Note on `run.teach.first_card_tools`: Skip has no counter; its helper shows the actual experience returned on a hand that can be skipped (exact rules C1, C5 and C6; fallback-only hands disable all tools).",
   "Note on `run.teach.first_card_tools`: Skip has no charge counter; it always shows the actual experience returned (`run.card.tool_skip_xp`), never less than `+1 XP`, on a hand that can be skipped (exact rules C1, C5 and C6; LR234; fallback-only hands disable all tools). On the first hand it reads `+1 XP`.")
ed("LR234", T,
   "| 86/11/1 | `skip_xp_share` of this level's experience |",
   "| 86/11/1 | `skip_xp_share` of this level's experience, rounded down and never less than 1 (exact rule C5); always shown with `Skip` (LR234) |")
ed("LR-U22", T,
   "| First defeat only, beside `UPGRADES`;",
   "| First defeat only, on its own line beside `UPGRADES` and outside the button's plate (LR-U22);")
ed("LR-K5", T,
   "| `menu.common.back` | `BACK` | PROPOSAL | 90/16/1 | Visible back control on every menu screen except Title, which has no parent (exact rules I4) |",
   "| `menu.common.back` | `BACK` | PROPOSAL | 90/16/1 | The control is an arrow in an icon box (LR242); this word is its name on the key legend and for a screen reader |\n| `menu.common.close` | `CLOSE` | PROPOSAL | 90/16/1 | The X icon box on a panel (LR242); its name on the key legend and for a screen reader |")
ed("LR-T1", T,
   "- At Text size 125% and 150% (settings) a one-line label may wrap to two lines; screens must let labels grow, as `SCREENS-menus.md` says (wrap or stack, not shrink).",
   "- At Text size 125% and 150% (settings) reading text scales, which is every word set in mixed case; a label set in capitals on a control or a bar (buttons, tabs, header titles), the title lettering and the HUD's numerals and name plate keep their size; every badge grows, and its plate with it, whatever case its word is set in (LR-T1). A screen answers in this order: a row or card grows in height, a pair of controls side by side stacks, a line wraps to a second line; never smaller type, an ellipsis, an overlap or a touch rectangle under 48 by 48 pt, as `SCREENS-menus.md` says (wrap or stack, not shrink). The compose tool runs every layout at 1.25 and 1.5 on all four shapes, and a miss is a layout fault.")
for _key, _word, _src in (("build", "BUILD", "PROPOSAL (SCREENS-run Screen 12)"), ("stats", "STATS", "PROPOSAL (SCREENS-run Screen 12)")):
    ed("LR-K7", T,
       f"| `run.pause.tab_{_key}` | `{_word}` | {_src} | 140/12/1 | |",
       f"| `run.pause.tab_{_key}` | `{_word}` | {_src} | 140/15/1 | Tab label, 15 pt (LR244; 12 pt until Nov 30, 2026) |")
for _key, _word, _src in (("weapons", "WEAPONS", "MEASURED UI16-2"), ("armour", "ARMOUR", "MEASURED UI8-2"), ("dyes", "DYES", "MEASURED UI8-2"),
                          ("banners", "BANNERS", "MEASURED UI8-2"), ("card_frames", "CARD FRAMES", "MEASURED UI8-2"),
                          ("horse_cloth", "HORSE CLOTH", "PROPOSAL (SCREENS-menus)")):
    ed("LR-K7", T,
       f"| `menu.store.tab_{_key}` | `{_word}` | {_src} | 100/12/1 | |",
       f"| `menu.store.tab_{_key}` | `{_word}` | {_src} | 83/15/2 | Tab label, 15 pt on up to two lines; the room is the 115 pt tab less 16 pt each side (LR244, LR-U14; 100/12/1 until Nov 30, 2026) |")
for _key, _word, _src, _old, _room, _note in (
        ("armoury", "ARMOURY", "MEASURED UI15-1", "100/14/1", 71, "the room is its 103.3 pt tab less 16 pt each side"),
        ("bestiary", "BESTIARY", "MEASURED UI15-1", "100/14/1", 68, "the room is its 100.2 pt tab less 16 pt each side. The old length model of `game-plan/model/check_text.py` refuses this one row (it asks 72.3 pt of room for eight capitals at 13 pt), the real measure passes it (the word is 64.9 pt wide in Vollkorn Bold), and the fit is judged by `dk/tests/check_text_real.py`, which replaces the old tool"),
        ("achievements", "ACHIEVEMENTS", "MEASURED UI15-1 (drawn `DEEDS` on UI7-1 is MEASURED, retired)", "120/14/1", 109, "the room is its 141.6 pt tab less 16 pt each side")):
    ed("LR-K7", T,
       f"| `menu.codex.tab_{_key}` | `{_word}` | {_src} | {_old} | |",
       f"| `menu.codex.tab_{_key}` | `{_word}` | {_src} | {_room}/13/1 | Tab label. On the upright phone the Codex's three tabs stand in one row at 13 pt, each its label plus the same padding of 17.7 pt; {_note}. On the other shapes the label is 15 pt (LR244, LR-U14; {_old} until Nov 30, 2026) |")

# ---------------------------------------------------------------- BALANCE-feel.md (section 5, after the stick's sizes)
ed("LR-K8", F,
   "- `touch_stick_sensitivity = 1.0` (range `0.6` to `1.6`; divides the stick distance needed to reach `steer_full_tilt`).",
   "- `touch_stick_sensitivity = 1.0` (range `0.6` to `1.6`; divides the stick distance needed to reach `steer_full_tilt`).\n- Look of the stick, ring (LR245, PROPOSAL): drawn by code, nothing painted. A pale cream line 3 pt wide at about 65% with a dark line 1 pt wide outside it at about 35%, the inside black at 10%; diameters 116, 145 and 174 pt for `small`, `medium` and `large`.\n- Look of the stick, knob (LR245, PROPOSAL): a dark iron disc at about 75% with a pale cream rim 2 pt wide, 40% of the ring's diameter (46, 58 and 70 pt). No red (the danger colour is reserved) and no gold. How strong it is and how it moves is a `build check`.")

# ---------------------------------------------------------------- GAME-PLAN-settings.md
ed("LR-K3", G,
   "Every setting takes effect immediately without restarting a run.",
   "Every setting takes effect immediately without restarting a run. How each kind of setting is drawn (LR239, LR240; touch shapes, in pt; the computer draws at 1.40 times these, LR241): a `flag` is a toggle, its track 60 by 32 (iPad 64 by 34) with a knob of 28 and the word `On` or `Off` (`menu.settings.choice.on`, `menu.settings.choice.off`) set beside the pill, so its state is never told by colour alone, and the whole row, at least 52 high, is its touch rectangle; a number with a step is a slider, its groove 8 high with a knob of 28, its touch rectangle the groove's length by 48 high, and its value shown in numbers at the row's end; a choice among listed values is a stepper (left arrow, value, right arrow), its plate 40 high (iPad 44) and 150 to 220 wide, each arrow's touch rectangle 48 by 48; `Remap keys` is a tapped row that opens its view, and Language shows its value with no control while there is one language.")
ed("LR-K3", G,
   "Tap category, drag slider, tap toggle, tap Back",
   "Tap a group's tab, drag a slider or tap its groove, tap a toggle's row, tap a stepper's arrow, tap the Back arrow (LR240, LR244, LR242)")
ed("LR-T1", G,
   "Scales live UI body and card text while preserving 48 x 48 pt touch targets and screen reflow (`SCREENS-menus.md`).",
   "Scales live UI body and card text while preserving 48 x 48 pt touch targets and screen reflow (`SCREENS-menus.md`). What scales is reading text, every word set in mixed case (sentences, names, descriptions, values, row labels, tooltips, lock lines, prompt bodies, captions, teach lines, card text). What does not: a label set in capitals on a control or a bar (buttons, tabs, header titles), the title lettering, and the HUD's numerals and name plate; the layout role carries the flag, not the typeface style. Every badge grows, and its plate with it, whatever case its word is set in; the word is set in the case its text key gives (LR-T1).")

# ---------------------------------------------------------------- G4, which is LR-K10 (4): `shrines` struck from the guide-arrow lines (listed in LR-U24)
ed("LR-K10", F,
   "edge arrows for dropped chests, map shrines, and off-screen Elites only",
   "edge arrows for dropped chests and off-screen Elites only")
ed("LR-K10", F,
   "optional arrows (chests, shrines, elites) only",
   "optional arrows (chests, elites) only")
ed("LR-K10", EB,
   "controls only the informational chest, shrine and elite arrows",
   "controls only the informational chest and elite arrows")
ed("LR-K10", EO,
   "hides only the arrows that inform (chests, shrines, elites)",
   "hides only the arrows that inform (chests, elites)")
ed("LR-K10", X,
   "switch hides only chest, shrine and elite arrows",
   "switch hides only chest and elite arrows")
ed("LR-K10", G,
   "edge arrows for off-screen chests, shrines and elites",
   "edge arrows for off-screen chests and elites")
ed("LR-K10", G,
   "Arrows at the screen edge to chests, shrines and elites. Danger warnings always show.",
   "Arrows at the screen edge to chests and elites. Danger warnings always show.")
ed("LR-K10", G,
   "only chest, shrine and elite information arrows can be hidden",
   "only chest and elite information arrows can be hidden")
ed("LR-K10", Y,
   "hides only the arrows that inform (chests, shrines, elites)",
   "hides only the arrows that inform (chests, elites)")
ed("LR-K10", Y,
   "the setting hides only chest, shrine and elite arrows",
   "the setting hides only chest and elite arrows")
ed("LR-K10", T,
   "`Arrows at the screen edge to chests, shrines and elites. Danger warnings always show.`",
   "`Arrows at the screen edge to chests and elites. Danger warnings always show.`")
ed("LR-K10", M,
   "Guide arrows changes chest, shrine and elite arrows only",
   "Guide arrows changes chest and elite arrows only")
ed("LR-K10", M,
   "(`Arrows at the screen edge to chests, shrines and elites. Danger warnings always show.`)",
   "(`Arrows at the screen edge to chests and elites. Danger warnings always show.`)")
ed("LR-K10", R,
   "PLAN-settings.md` hides **only** chest, shrine, and elite arrows",
   "PLAN-settings.md` hides **only** chest and elite arrows")
ed("LR-K10", R,
   " D23, `DR-6`; per `LR83`, `offscreen_arrows` in `game-plan/GAME-PLAN-settings.md` hides only chest, shrine, and elite arrows",
   " D23, `DR-6`; per `LR83`, `offscreen_arrows` in `game-plan/GAME-PLAN-settings.md` hides only chest and elite arrows")
ed("LR-K10", R,
   "3, `DR-6`; per `LR83`, `offscreen_arrows` hides only chest, shrine, and elite arrows",
   "3, `DR-6`; per `LR83`, `offscreen_arrows` hides only chest and elite arrows")
ed("LR-K10", R,
   "udit grid; per `LR83`, `offscreen_arrows` hides only chest, shrine, and elite arrows",
   "udit grid; per `LR83`, `offscreen_arrows` hides only chest and elite arrows")
ed("LR-K10", R,
   "ed boss bar). Per `LR83`, `offscreen_arrows` in `game-plan/GAME-PLAN-settings.md` hides only chest, shrine, and elite arrows",
   "ed boss bar). Per `LR83`, `offscreen_arrows` in `game-plan/GAME-PLAN-settings.md` hides only chest and elite arrows")

# ---------------------------------------------------------------- SPINE.md (the lead's L6, under LR110)
ed("L6", S,
   "| 8 | LA8 | Dawnreach Terrace (PP working name) |",
   "| 8 | LA8 | Highdawn Terrace (PP working name; Dawnreach Terrace until Nov 29, 2026; LR110) |")
ed("L6", S,
   "Dawnreach Terrace: a heavenly host that has stood guard too long.",
   "Highdawn Terrace (Dawnreach Terrace until Nov 29, 2026; LR110): a heavenly host that has stood guard too long.")

# ---------------------------------------------------------------- references/SHEETS-PLAN.md (F11: one note; no sheet title is edited)
ed("L6", SP,
   "### Group 2 in detail: Gloaming Glade and Dawnreach Terrace\n",
   "### Group 2 in detail: Gloaming Glade and Dawnreach Terrace\n\nThe sheet titles of rounds already run are records and are not edited: the eight old names that stand in them, in this group and in the tables above (Dawnreach Terrace among them), are the names LR110 changed on Nov 29, 2026, listed under `### Names that changed`.\n")

# ---------------------------------------------------------------- LEAD-RULINGS.md: pointers at the start of older cells only
def ptr(ruling, head, words):
    ed(ruling, L, head, head + words + " ")

ptr("LR-K10", "| LR83 | Danger warnings at the screen edge stay on | ",
    "(Read with LR247 of Nov 30, 2026: the guide arrows point to chests and elites; the word shrines is struck, since no line of the plan says what a shrine is or does.)")
ptr("LR-U5", "| LR109 | Upright phone: the row under a lord's bar | ",
    "(Read with LR-U5 of Nov 30, 2026: the px places here are laid again inside the upright safe box, x 48 to 1131 px, in the HUD layout file.)")
ptr("LR-K6", "| LR122 | Shared confirmations and lock tips | ",
    "(Read with LR243 of Nov 30, 2026: a lock tip is the lock line in the screen's detail area or, where the screen has none, the `tooltip` part; no centred lock panel and no hanging plaque.)")
ptr("LR-K5", "| LR124 | Main menu, Back | ",
    "(Read with LR242 of Nov 30, 2026: where a Back is drawn it is an arrow in an icon box at the left end of the header bar, with no word.)")
ptr("LR-U1", "| LR125 | Every screen | ",
    "(Read with LR-U1, LR-U2, LR-U5 and LR-U10 of Nov 30, 2026: the crop window for upright pictures already painted, the shape test for computer and iPad, the safe box on every touch shape, and what is measured as a drawn box; and with LR241: capital height at least 7.5 pt, and the computer's sizes.)")
ptr("LR-U3", "| LR126 | Measured fog, lord flags and seal badges on the maps | ",
    "(Read with LR-U3 and LR-U16 of Nov 30, 2026: fog boxes are set by rule before the first score, and a tapped seal or flag is drawn at least 52 pt across.)")
ptr("LR-U20", "| LR127 | Outfitter tabs, catalogue order and two-moment proof | ",
    "(Read with LR-U20 of Nov 30, 2026: names at 16 pt and the achievement task at 14 pt in rooms that hold them.)")
ptr("LR-U4", "| LR128 | Import preview values, destructive Delete red and Pause Save state on UI34 | ",
    "(Read with LR-U4 of Nov 30, 2026: the destructive fill is `#CC2C16` with a white label, set by code and tested as the mean of the face within CIE76 dE 2 of `#CC2C16`.)")
ptr("LR-U5", "| LR140 | Upright phone boss bar | ",
    "(Read with LR-U5 of Nov 30, 2026: the px places here are laid again inside the upright safe box, x 48 to 1131 px, in the HUD layout file.)")
ptr("LR-U5", "| LR141 | Touch floor on phones and iPad | ",
    "(Read with LR-U5 and LR-U13 of Nov 30, 2026: the upright Pause box is inside the safe box, 987 to 1131 px by 180 to 324 px, and the other HUD places are laid again inside it; a picture whose only fault is a size stands as a look reference.)")
ptr("LR-U17", "| LR143 | Level-up card design | ",
    "(Read with LR-U17 of Nov 30, 2026: the same one face on the first-hand cards of UI85, on every shape; and with LR240: the four tools are iron plates 52 pt high, two by two on the upright phone.)")
ptr("LR-U6", "| LR144 | Skip cue | ",
    "(Read with LR-U6 and LR240 of Nov 30, 2026: Skip is a second action, an iron plate drawn 52 pt high and 2.3 to 2.5 times as wide, one kit part laid by code.)")
ptr("LR-U5", "| LR147 | HUD on computer, iPad, sideways phone | ",
    "(Read with LR-U5 and LR241 of Nov 30, 2026: on the touch shapes no control, word or readout lies outside the safe box; the sideways Pause is x 745 to 793 pt, y 12 to 60 pt, which is 2235 to 2379 px by 36 to 180 px, and the sideways rows are laid again inside x 59 to 793 pt, y 12 to 369 pt; the iPad Pause here stands inside the iPad box, x 10 to 1014, y 32 to 743 pt; the computer's Pause is 67 by 67 px at x 1834 to 1901, y 61 to 128.)")

ALLOWED_PREFIX = "game-plan/"
FORBIDDEN = ("references/ROUND6-", "prompts/", "research/round6/")

def main():
    ap = argparse.ArgumentParser()
    ap.add_argument("--root", required=True)
    a = ap.parse_args()
    root = Path(a.root)
    applied = already = 0
    texts = {}
    for i, (ruling, file, old, new) in enumerate(E, 1):
        if not (file.startswith(ALLOWED_PREFIX) or file == SP) or any(file.startswith(f) for f in FORBIDDEN):
            sys.exit(f"STOP edit {i}: {file} is not a file this script may edit")
        if file == L:
            if not (new.startswith(old) and old.startswith("| LR") and new[len(old):].startswith("(Read with ")):
                sys.exit(f"STOP edit {i}: in {file} only a pointer at the start of an older cell is allowed")
            num = int(old.split("|")[1].strip()[2:])
            if num >= 222:
                sys.exit(f"STOP edit {i}: LR{num} is not an older ruling")
        p = root / file
        if file not in texts:
            if not p.is_file():
                sys.exit(f"STOP edit {i}: file not found: {p}")
            texts[file] = p.read_text(encoding="utf-8")
        s = texts[file]
        short = old[:70].replace("\n", " ")
        if new in s:
            print(f"{i:02d} already applied | {ruling} | {file} | {short}")
            already += 1
            continue
        n = s.count(old)
        if n != 1:
            sys.exit(f"STOP edit {i}: old text found {n} times, not once, in {file}:\n{old}")
        texts[file] = s.replace(old, new)
        p.write_text(texts[file], encoding="utf-8")
        print(f"{i:02d} applied | {ruling} | {file} | {short}")
        applied += 1
    print(f"done: {applied} applied, {already} already applied, {len(E)} edits in all")

if __name__ == "__main__":
    main()
