# Method notes for the next prompt to the reference chat: screens

From the screens drafter, Nov 30, 2026, about 1:25 AM MT. Each paragraph says what the reference chat does differently and names the ruling it comes from. `LR-U<n>` are placeholders; the lead turns them into numbers. The Round 6 prompt is not edited.

## How a screen is made

- Compose, do not paint (LR231, LR-U15). A screen picture is made by the compose tool from painted blank kit parts, painted art and words set in Vollkorn Bold and Noto Sans (LR232), on the screen's layout file in `game-plan/layouts/`. Do not ask the generator for a whole screen, a word, or a size. If a screen has no layout file yet, do not compose it and do not paint it: mail Project Planner that the file is missing.
- The layout file is the test's box list (LR-U10, LR-U15). On a composed screen, read every drawn box, touch rectangle, text size and label colour from the layout file and the kit, not from pixels. Pixel measuring is only for pictures painted before.
- One kit part each for Back, Skip and the land-rule ribbon (LR-U11, LR-U6, LR-U18). Back is a plate with an arrow and the word BACK, 52 pt high and at least 120 pt wide, on every menu screen except Title, and not on the Main menu on touch shapes. The chest Skip is a plate 52 pt high and 2.3 to 2.5 times as wide, bottom left. The land-rule ribbon is 36 pt high on every shape, for one line or two. Paint each part once, blank; code lays it and sets its words.
- The HUD is one composite (LR236, LR-U5). Lay it once from its own layout file and place it on every run screen. Charge a fault of the HUD once, on the HUD's own tile (`UI56-1` for the upright phone), never on each moment.

## The safe box

- Nothing but background and play field outside the box (LR-U5). No control, word or readout lies outside the safe box on any shape. Upright phone: x 16 to 377, y 60 to 818 pt. Sideways phone: x 59 to 793, y 12 to 369 pt. iPad and computer: 16 pt from every edge as a drawing rule. Background art and the play field fill the whole screen.
- The upright Pause is at x 329 to 377, y 60 to 108 pt (LR-U5). The upright HUD rows start at y 60. Do not use the old Pause place (about 25 to 73 pt down) or the old sideways width x 56 to 796.
- Test line for every screen (LR-U5): no control's drawn box, word or readout crosses the safe box of its shape.

## Sizes

- Sizes come from LR223, never from another picture (LR-U9, LR-U6). No test says `matches` or `within N% of` another picture. A kept picture is a look reference; write its measured sizes on its tile and raise no fault for them.
- Tapped round controls (LR-U16). A level seal, a land flag or a land seal that is tapped is drawn at least 52 pt across, with a touch rectangle of at least 52 by 52 pt and 8 pt gaps. A tapped plaque is at least 52 pt high. A badge, a route dot or a rank pip has no size floor; its words keep 11 pt.
- Tapped rows (LR-U21). The Stable's six mutation rows are tapped: at least 52 pt high each.
- When a list does not fit (LR-U7). Show at once what a player compares, at LR223 sizes. If it does not fit in any arrangement, the list scrolls inside a fixed frame; header, Back and the main action stay fixed; draw whole rows and one row cut by the frame's edge. Never shrink a row or its text.
- When a word does not fit (LR-U8, LR-U20). Never shorten a name and never drop under the keyed size. The room grows, wraps or stacks. Check every room with its longest value with `game-plan/model/check_text.py` before composing. Outfitter: look names 16 pt on up to two lines, ACHIEVEMENT and its task 14 pt; the cell is as wide as the longest name needs.
- A button has one label (LR-U22). No second line of text inside a button's plate. The first-defeat hint sits on its own line beside UPGRADES.

## Colours and words

- Destructive red is set by code (LR-U4). DELETE SAVE is filled `#CC2C16` with a white label, by code, on step two of a destructive confirm only. Test: hue 355 to 12 degrees; CIE76 dE at least 28 from the header wax seal, from `#CD2449` and from `#E63962`; label contrast at least 4.5 to 1. The four shown orange buttons are recoloured by code inside the plate's mask; nothing is drawn again.
- Skip on a hand always shows its number (LR234). The first hand reads `+1 XP`.
- One card face (LR143, LR-U17). The first-hand cards of UI85 use UI58's face on every shape. The first-chest lesson's sentence `Skip the show any time.` is shown only on the reveal, where Skip is. Do not print it on the summary.
- Land 8 is Highdawn Terrace (LR110). A picture that says Dawnreach has a fault of words.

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
