# Method notes for the next prompt to the reference chat: screens

From the screens drafter, Nov 30, 2026, about 2:18 AM MT (after the lead's RULINGS-3.md). Each paragraph says what the reference chat does differently and names the ruling it comes from. `LR-U<n>` are placeholders; the lead turns them into numbers. `LR-U11` is withdrawn and empty. `LR-K<n>` are the lead's kit rulings (LR238 to LR247); the kit gap rulings G1 to G20 are `LR-K10 (1)` to `LR-K10 (20)`, and `LR-U24` only lists the plan lines edited for them. `LR-T1` is the lead's text-size ruling T1, which has no number yet. The kit rulings have no notes of their own here, since the kit order is the lead's mail, and are named only where a note below must agree with them. The Round 6 prompt is not edited.

## How a screen is made

- Compose, do not paint (LR231, LR-U15). A screen picture is made by the compose tool from painted blank kit parts, painted art and words set in Vollkorn Bold and Noto Sans (LR232; text under 12 pt is Noto Sans, LR-K4), on the screen's layout file in `game-plan/layouts/`. Do not ask the generator for a whole screen, a word, or a size. If a screen has no layout file yet, do not compose it and do not paint it: mail Project Planner that the file is missing.
- The layout file is the test's box list (LR-U10, LR-U15). On a composed screen, read every drawn box, touch rectangle, text size and label colour from the layout file and the kit, not from pixels. Pixel measuring is only for pictures painted before.
- One kit part each for Back, Skip and the land-rule ribbon (LR-K5, LR-U6, LR-U18). Back is an arrow in an icon box with no word, 48 by 48 pt on touch shapes and 67 by 67 px on the computer, at the left end of the header bar of a view that replaces the whole screen. A panel that asks no question closes with an X icon box at its top right corner; the Resume panel is such a panel, over the dimmed Main menu or Title on every shape, with RESUME (gold) and ABANDON (iron) and no word BACK (LR-U8). A prompt that asks a question has two worded buttons and neither an arrow nor an X. Title draws none, and the Main menu none on touch shapes (LR124). No worded BACK plate is drawn anywhere. The chest Skip is a second action: an iron plate 52 pt high and 2.3 to 2.5 times as wide, bottom left (LR-K3). The land-rule ribbon is 36 pt high on the touch shapes, for one line or two. Paint each part once, blank; code lays it and sets its words.
- The HUD is one composite (LR236, LR-U5). Lay it once from its own layout file and place it on every run screen. Charge a fault of the HUD once, on the HUD's own tile (`UI56-1` for the upright phone), never on each moment.

## The safe box

- Nothing but background and play field outside the box (LR-U5). On the three touch shapes no control, word or readout lies outside the safe box. Upright phone: x 16 to 377, y 60 to 818 pt. Sideways phone: x 59 to 793, y 12 to 369 pt. iPad: x 10 to 1014, y 32 to 743 pt (LR-K4). The computer has no box. Background art and the play field fill the whole screen.
- The upright Pause is at x 329 to 377, y 60 to 108 pt (LR-U5). The upright HUD rows start at y 60. Do not use the old Pause place (about 25 to 73 pt down) or the old sideways width x 56 to 796. The sideways Pause is at x 745 to 793, y 12 to 60 pt; the iPad Pause of LR147 stands; the computer's Pause is 67 by 67 px at x 1834 to 1901, y 61 to 128 (LR-K4).
- Test line for every screen on a touch shape (LR-U5): no control's drawn box, word or readout crosses the safe box of its shape.

## Sizes

- Sizes come from LR223 and the kit rulings, never from another picture (LR-U9, LR-U6). No test says `matches` or `within N% of` another picture. A size is tested as this size or more; a control drawn at other than the standard size is a note, not a miss (LR-K4). On the computer the sizes are the pt sizes times 1.40 in px, and there is no touch rectangle test (LR-K4). A kept picture is a look reference; write its measured sizes on its tile and raise no fault for them.
- Tapped round controls (LR-U16). A level seal, a land flag or a land seal that is tapped is drawn at least 52 pt across, with a touch rectangle of at least 52 by 52 pt and 8 pt gaps. A tapped plaque is at least 52 pt high. On the computer these are 73 px. A badge, a route dot or a rank pip has no size floor; its words keep 11 pt. A locked seal, flag or land can still be selected: its lock line is shown in the screen's detail area (the level panel on the Land view, the land tip on the World Map) in place of START or the land's action. Nothing pops up and no lock plaque hangs from it. The `tooltip` part is only for a locked thing on a screen with no detail area, which now is a locked row of the Main menu (LR-K6 as corrected).
- The land-rule ribbon (LR-U18). At least 36 pt high; it grows to keep 8 pt above and below its words, so a caption of two 12 pt lines stands in about 45 pt.
- Tabs (LR-K7). Labels 15 pt on one or two lines in a 52 pt tab. Tabs in a row are equal in width where every label fits; where one does not, each is as wide as its label plus the same padding, never under 88 pt, and the row fills its box.
- Tapped rows (LR-U21). The Stable's six mutation rows are tapped: at least 52 pt high each.
- When a list does not fit (LR-U7). Show at once what a player compares, at LR223 sizes. If it does not fit in any arrangement, the list scrolls inside a fixed frame; the header with its Back arrow and the main action stay fixed; draw whole rows and one row cut by the frame's edge. Never shrink a row or its text. A group of tabs never scrolls sideways (LR-K7); the Bestiary's row of land chips does where its nine do not fit (LR-K10 (19)). The scroll bar is 6 pt wide on phones, 8 pt on the iPad and 12 px on the computer. A screen that offers a choice (level up, chest, a prompt) is never a scrolling list (LR-T1).
- When a word does not fit (LR-U8, LR-U20). Never shorten a name and never drop under the keyed size. The room grows, stacks or wraps, in that order (LR-T1). Check every room with its longest value with `game-plan/model/check_text.py` before composing. Outfitter: look names 16 pt on up to two lines, ACHIEVEMENT and its task 14 pt; the cell is as wide as the longest name needs.
- A hint is never set inside a button's plate (LR-U22). The first-defeat hint sits on its own line beside UPGRADES. The Main `LEVEL SELECT` button keeps its second line (`menu.main.land_line`) on the two-line gold plate (LR-K10 (18)).
- Resume card slots and the NEW badge (LR-U12). An empty slot is the kit's `slot` part at low opacity, the same as the Pause tray, not a ring. The NEW badge is the kit's gold `badge`.

## Colours and words

- Destructive red is set by code (LR-U4). DELETE SAVE is filled `#CC2C16` with a white label, by code, on step two of a destructive confirm only. One test: the mean of the button's face is within CIE76 dE 2 of `#CC2C16`. There is no hue line and no line against the danger colours. The four shown orange buttons are recoloured by code inside the plate's mask; nothing is drawn again. `End the run` and `Restart` are not this red: they are `button.warn`, a muted crimson-iron tint of the iron plate by code (G7 of LR-U24).
- Skip on a hand always shows its number (LR234). The first hand reads `+1 XP`.
- One card face (LR143, LR-U17). The first-hand cards of UI85 use UI58's face on every shape. The first-chest lesson is two keys: the reveal, where Skip is, prints `Skip the show any time. The reward is the same.` (`run.teach.first_chest`); the summary before Collect prints `Press Collect to take it.` (`run.teach.first_chest_collect`). No Skip sentence on the summary. The four tools of a hand (Reroll, Banish, Hold, Skip) are iron plates 52 pt high, each with its icon before the word (LR-K3 (9), LR-K10 (17)); a worded button in a menu carries no icon.
- Land 8 is Highdawn Terrace (LR110). A picture that says Dawnreach has a fault of words.
- Guide arrows point to chests and elites (LR-K10 (4)). No shrine mark and no word `shrines` beside the arrows; the help line reads `Arrows at the screen edge to chests and elites. Danger warnings always show.`

## Text size 125% and 150%

- What scales (LR-T1). Reading text, which is every word set in mixed case: sentences, names, descriptions, values, row labels, tooltips, lock lines, prompt bodies, captions, teach lines, card text. What does not: a label in capitals on a control or a bar (buttons, tabs, header titles, badges), the title lettering, the HUD's numerals and name plate.
- How a screen answers, in this order (LR-T1): a row or card grows in height; a pair of controls side by side stacks; a line wraps. Never smaller type, an ellipsis, an overlap or a touch rectangle under 48 by 48 pt.
- Choice screens (LR-T1). The level-up hand, the chest and every prompt show every choice without scrolling at every text size on every shape. The layout gives up spare padding down to 8 pt, then the card picture down to 48 pt. If it still misses, report it to Project Planner; do not shrink type.
- The check (LR-T1). The compose tool runs every layout at 1.25 and 1.5 on all four shapes; a miss is a layout fault. Which pictures at 150% are kept for Brandon's board is in the lead's ruling.

## Pictures already painted

- Upright crops (LR-U1). Judge a crop made before by one rule: one window of 1704 to 1741 whole rows on a 794 px wide picture, every control and word whole, only background removed, nothing moved, scaled, pasted or stretched. Write the window's rows on the tile. Make no new crop: a screen that fails is composed.
- Shape test on all four shapes (LR-U2). Computer 1.778 within 0.005, iPad 1.333 within 0.005, as well as the two phone bands.
- Fog boxes by rule (LR-U3). Use the second-pass copy of the fog tool, which reads its boxes from a file. Boxes are the layout rectangle shrunk 10% on each side, less plaques, flags, seals, badges, tooltips and the selected seal's glow. Fix them before the first score, save them beside the tile, show them as an overlay, and score each moment on its own boxes. Prove the tool first: it must fail Round 5 `UI35-1` to `UI35-4` and pass `UI12-1`.
- What to measure on a painted picture (LR-U10). The drawn box is the outer edge of the visible frame with its bevel, without glow, shadow or focus ring. A frameless row is its pitch and full width. Label contrast is the label's colour against the fill behind it, by one named tool. A reading within one pixel is a tie.
- Size-only faults stand (LR-U13). A painted screen whose only fault is a control size or a text size is not sent to the generator again. It stands as a look reference with its sizes on the tile until its composed picture exists.
- Shown take (LR-U23 and the lead's shown-take rule). Where a later take changed the subject and the earlier take is right, show the earlier take. Now: `UI61-3_m1` take 1 and `UI64-1_m3` take 1 are shown; their second takes are hidden with their faults of words written.

## Moments that change

- Upright Loadout (LR-U19). Two moments in place of one: the mount picker open (count nine), then the weapon picker open (four starters). No picture opens both. The Buy confirm is laid over the composed weapon-picker moment.
- Fae Glamour, UI86 moment 6 (LR-U18). The frame is the beat after the 0.22 s step: copy gone, Cut-in lane of 1.50 by 0.52 L from the carrier's new, shadowed feet. The two earlier frames are composed from the same parts. Sand Ridges, moment 3: carrier and bracket (1.50 by 0.45 L, flat) are placed together by code.

## Records

- Round 6 entries are not edited (LR237). The corrected words for entries are in `entry_changes.json`; they go on second-pass rows.
- A reworded test is proved before it is used (LR229 (1)). It must still report the old fault on the earlier picture and pass on a by-code dummy. `entry_changes.json` says which proofs are owed and what to run.
