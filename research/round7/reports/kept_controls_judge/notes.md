# kept_controls_judge: controls under the 48 pt floor on kept pictures (question 2)

Written Nov 30, 2026, about 12:20 AM MT. Labels: MEASURED (I ran it or looked), STATED (a file says so), UNKNOWN.
Folder: /home/user/workspace/dk_decisions/round7/kept_controls_judge/ (grid.py, snap.py, gold.py, gold_all.tsv, crops/).

## How I marked the frame
- pt = px x (logical width / picture width): sideways phone 852 pt, upright 393 pt, iPad 1024 pt (STATED, SCREENS-run.md line 58 and SCREENS-menus.md line 540).
- Hand marks: `grid.py` draws a 100 px grid; I read the outer edge of the drawn metal frame by eye (glow and the detached focus ring left out), then `snap.py` moves each side to the strongest brightness step within 14 px. Eye and snap differ by up to about 4 pt, so read every hand number as plus or minus 3 pt.
- Sweep: `gold.py` finds gold-faced buttons and tabs by colour. Its box takes in the glow, so it is an UPPER bound (RETRY on UI28-4 m3: 45.7 pt by gold.py, 32 to 39 pt by hand, 41.5 pt in the README). A control under 48 pt by gold.py is under for certain.
- UI63-4 and UI61-4 have no picture in `r6_drafts/.../clean/` on disk (MEASURED: `ls clean | rg "UI63-4|UI61-4"` is empty). I measured the Round 5 originals they keep (UI28-4 m3, UI26-4 m1, by `clean_copy.py --width 0`, 1846 x 852).

## (a) Controls under the floor on the four codes
Sideways phone, UI63-4 = Round 5 UI28-4 m3 (MEASURED, snap.py; height eye / snapped):
- RETRY 148 to 151 wide x 38.8 / 31.8 pt (README: 41.5). UPGRADES 152 x 33.2 / 27.7 pt. MAIN MENU 134 x 33.2 / 32.8 pt (README: 34.6). All three under.
- Text 'Already in your purse': 10.6 pt STATED (README line 470); not re-measured.
Sideways phone, UI61-4 = Round 5 UI26-4 m1 (MEASURED):
- RESUME 186 x 38.3 / 34.2 pt. SETTINGS 181 x 33.7 / 30.9. RESTART 181 x 33.2 / 30.9. LEAVE 181 x 34.6 / 32.3.
- BUILD tab 140 x 25.8 / 31.4 pt. STATS tab 125 x 25.8 / 24.9 pt. Pause box behind the panel 26 to 29 x 25 to 27 pt.
- Build rows 259 x 41.5 / 49.8 pt (at the floor; only matters if a row is tappable).
- The four stacked buttons sit 93 to 100 px apart top to top = 43 to 46 pt. So a 48 pt hit area on each would overlap its neighbour by 2 to 5 pt. Code cannot rescue this stack without moving the buttons.
Sideways phone, UI66-3 (Round 6 by-code pictures over UI31-3). README boxes (lines 320 to 323) drawn on the pictures and opened: each box sits on the outer edge of the button's own frame, inside the focus gap; I agree with them (crops/ui66_readme_boxes.jpg):
- Collect 213.0 x 36.0 pt; BUILD tab 142.2 x 30.9; NEXT LEVEL 140.3 x 29.1; RETRY 145.4 x 37.4. STATED by README, box placement MEASURED by eye.
- Also on those pictures and not in the README (seen, crops/ui66-3_full4.jpg): Redraw (1), UPGRADES, RETRY, MAIN MENU, SETTINGS, RESTART, LEAVE, STATS are the same height or lower than the listed ones, so they are under too. Sizes not taken one by one.
iPad, UI66-2 m3: focused BUILD tab 203.0 x 42.4 pt (README line 319; box checked by eye). gold.py on Round 5 UI31-2: tab 36.8 to 39.6 pt, RESUME 64 to 72 pt, three card buttons 50.2 pt. So on the iPad only the tabs are under.
Upright phone, UI64-1 m2 (Round 6 clean, 852 x 1846): Pause box 49.4 x 49.8 pt by eye, 48.0 x 43.8 snapped: at the floor, within my error. Twelve weapon and relic slots 22 to 26 pt: under if they are tappable (UNKNOWN; the plan treats them as a readout as far as I read). Banner 348 x 33.7 pt is not a control. On the Round 5 UI29-3 m2 the Pause box snaps to 53.5 x 55.8 pt. No main button on this tile. Text on UI64-1 not measured (UNKNOWN).
Computer UI66-1: not a touch shape; not measured.

## (b) One cause across the game? Yes on the sideways phone.
`gold.py` over the latest take of every Round 6 UI picture in sideways or iPad shape (gold_all.tsv, 135 rows; boxes under 22 pt dropped as plaques):
- Sideways phone, 10 sheets (UI57, 58, 65, 66, 69, 75, 77, 78, 79, 82): 29 gold controls, 26 under 48 pt even with glow counted. By sheet (upper bounds): UI57 27.7 to 28.2; UI58 45.7; UI65 48.0; UI66 31.8 to 46.2; UI69 25.8 to 48.9; UI75 35.5 to 44.8 (12 of 12 under); UI77 35.1 to 43.4; UI78 32.8; UI79 22.2 to 28.2; UI82 40.2 to 50.3. The three at or over 48 are 48.0, 48.9 and 50.3 with glow, so their frames are likely under as well.
- Round 5 sideways (UI26-4, UI28-4, UI31-3): every button, tab and the Pause box under, as in (a). LR147 STATES the Round 5 sideways Pause at 86 x 83 px of 2556 = 28.7 x 27.7 pt, which matches my 26 to 29 pt.
- iPad, 14 sheets: 50 gold boxes, 11 under. Opened crops/gold_check.jpg: the UI84 boxes (29.7, 30.4) are the 'Evolution' label, not a control, so 9 real. The rest under are tabs and small buttons: UI57 38.2, UI61 41.7, UI66 36.8, UI79 47.4, UI68 33.2 to 36.1 and UI69 36.8 (what these two are: not opened, UNKNOWN). iPad main buttons run 50 to 79 pt and pass.
- What I saw (crops/gold_check.jpg): sideways Store, Codex and Resume Run have the same thin tab row and button as Pause and Defeat. The iron tabs beside each gold tab are the same height.
- Cause (my reading, MEASURED sizes, inferred cause): the sideways panel is the computer or iPad layout scaled to a screen 393 pt high. A 60 pt button on a 768 pt iPad becomes about 31 pt at 393. It is one cause, not a per-tile slip.
- Not done: iron buttons and Pause boxes were not swept by code (no detector); only UI26-4 and UI64-1 by hand.

## (c) What the plan says
- LEAD-RULINGS LR125 (line 182), LR141 (line 198): every tappable control at least 48 x 48 pt on all three touch shapes; kept pictures stand as look references and 'the build sizes controls from this rule'. STATED.
- LR147 and SCREENS-run.md lines 257, 315, 331: the Pause box has exact boxes per shape (upright 1017 to 1161 px, iPad 96 x 96 px, sideways 144 x 144 px). STATED. This is the only control with a size per shape.
- SCREENS-menus.md lines 541 to 542: a PROPOSAL fixture for UI40 only (tabs 115 x 48 pt upright; sideways six tabs y 68 to 116, each at least 48 pt high). STATED.
- GAME-PLAN-settings.md section 4, line 176: 'minimum 48 x 48 pt touch target'; line 40: text size 100/125/150% keeps 48 pt targets. STATED.
- `rg` for button height, tab height, row height, primary or secondary button size in SCREENS-run.md, SCREENS-menus.md, GAME-PLAN-settings.md: no hit. So the plan gives a floor, and gives no drawn size for buttons, tabs or rows on any shape. UI17-1 is named as the kit of materials (SHEETS-PLAN lines 508, 590); I found no size on it in the plan text. The kit picture itself was not opened (UNKNOWN).

## (d) Guidance and competitors
- WCAG 2.2, 2.5.8 Target Size (Minimum), AA: 24 x 24 CSS px, or spacing so 24 px circles do not meet; 'for important links/controls, consider aiming for the stricter 2.5.5'. 2.5.5 (AAA): 44 x 44 CSS px. Read: https://www.w3.org/WAI/WCAG22/Understanding/target-size-minimum.html (search excerpt). The target is the hit area, and padding may extend it: https://www.smashingmagazine.com/2024/07/getting-bottom-minimum-wcag-conformant-interactive-element-size/ (excerpt).
- Game Accessibility Guidelines, Basic: 'Ensure interactive elements / virtual controls are large and well spaced, particularly on small or touch screens'. No number. https://gameaccessibilityguidelines.com/basic/ (excerpt).
- Apple HIG 44 x 44 pt, Material 48 x 48 dp: STATED in LR125 with its addresses (https://developer.apple.com/design/human-interface-guidelines/accessibility, https://m3.material.io/foundations/designing/structure). I did not open them again tonight.
- Vampire Survivors mobile: starts upright; sideways is a setting; a controller works in sideways. https://press.futurefriendsgames.com/vampire-survivors-mobile-faq . TouchArcade's review: sideways on iPhone 'only if you are using a controller'. https://toucharcade.com/2022/12/09/vampire-survivors-mobile-review-controller-cloud-save-sync-dlc-unlock-iphone-ipad-pro/ . Level-up buttons were re-laid for upright in 2026: https://vampire.survivors.wiki/w/Level_up .
- Survivor.io: upright only, one thumb (third-party pages, not Habby: https://www.tyrbo.ai/make-a-game-like-survivor-io , https://exaverse.gg/post/best-mobile-games-to-grind-in-short-sessions-2026 ).
- UNKNOWN: the size in pt of either competitor's buttons. I measured no screenshot. Neither competitor is a model for a touch-first sideways phone: one has no sideways shape, the other treats it as the controller shape.

## (e) Recommendation
1. Rule, one size per control on every touch screen (PROPOSAL, mine; sizes are of the drawn frame, glow and focus ring not counted):
   - Primary (gold) button: 56 pt high on upright phone and iPad, 52 pt on the sideways phone; at least 120 pt wide.
   - Secondary (iron) button: 52 pt high on all three.
   - Tabs: 52 pt high, at least 88 pt wide.
   - Pause box: 48 x 48 pt as LR147 already places it. No change.
   - A tappable list row: at least 52 pt high. A row that is only read has no touch size.
   - Gap between two controls: at least 8 pt.
   - Smallest text 11 pt (LR125); a button's label at least 15 pt.
   - The test stays 48 x 48 pt (LR125). Asking for 52 leaves 4 pt for the painter's scatter: UI58 was asked for the floor and came back 44.7 to 47.5 pt.
2. Drawn again: every sideways-phone screen tile that holds a button, tab or the Pause box, as a new layout made for 393 pt of height (fewer rows, buttons in one row or a side rail), not a shrunk computer panel. Count: Round 6 has 26 sideways tiles (73 entries, 69 pictures; 38 of the entries are kept by edit or by code) from ROUND6-ENTRIES.json, MEASURED. Round 5 sideways tiles with no Round 6 entry: UNKNOWN, not counted; Round 5 has 137 UI tiles in all four shapes on disk, so about 34 sideways tiles is my estimate.
   - iPad: only the tab rows, by edit (UI61-2, UI66-2 m3, UI57-2 and the like; UI68-2 and UI69-2 to be opened first).
   - Upright: nothing from these four codes. UI58-3's near misses are for the fault helpers.
   - The four codes themselves: UI66-3 (5 pictures), UI63-4 and UI61-4 go back with the sideways set; UI66-2 m3 gets the tab edit; UI64-1 m2 stands.
3. Until then the run's handling is right and should stand: follow Keep, write the size on the tile, no fault, no retake (METHOD, Kept pictures; LR141).
4. Hit area larger than the drawn frame: honest in the build (WCAG counts the target, not the paint), but a picture cannot show it, so on a picture it is allowed only for a small icon control (close, back arrow, info, a stepper) and never for a main button, a tab or the Pause box. The picture must then show 48 x 48 pt of clear space centred on the icon that no other control's 48 pt square enters, and the tile's line must say 'drawn N pt, hit area 48 x 48 pt'. It cannot fix the sideways Pause stack: the buttons are 43 to 46 pt apart.

## Case against
- 52 pt buttons on a 393 pt high screen leave less room: Pause's four stacked buttons need 4 x 52 + 3 x 8 = 232 pt, so the sideways Pause, Results and Store need a new arrangement, which is a design job, not a retake.
- The competitors do not prove the need: one has no sideways shape and the other expects a controller there. One could rule sideways phone as controller-first and keep the pictures. The plan's own LR125 and LR141 already say otherwise.
- LR141 already says the build sizes controls from the rule, so the build would be right even with the pictures left. The cost of leaving them is that 26 or more reference tiles show a layout that cannot be built as drawn.

## What it changes
- New ruling (after LR221): the size table above per shape; 'drawn frame, not hit area, for buttons, tabs and Pause'; the icon exception.
- LR125 test line in every screen entry: add 'ask 52 pt, pass at 48 pt; frame measured at its outer metal edge, glow and focus ring left out'.
- SCREENS-run.md and SCREENS-menus.md: add the size table once and a sideways layout note per screen.
- Next round: entries to draw again the sideways tiles (26 known), tab edits on the iPad tiles named.
- Nothing changes in Round 6 as it runs.
