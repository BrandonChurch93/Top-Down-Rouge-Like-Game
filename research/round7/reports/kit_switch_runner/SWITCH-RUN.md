# The seven modules after the kit switch

Written by kit_switch_runner, 12:28 PM MT, Tue Dec 1, 2026. Every count and every sight here is MEASURED or seen by me in this run unless it says STATED.

## Where and on what

- A fresh scratch copy of the live tool, cut 12:13 PM MT after the library builder's word of 12:13 PM MT: `/tmp/kit_switch/sw/dk_compose`. Live `out/` and live `layouts/` were not touched.
- The copy carries the sixteenth stamp of the library (dk/widgets.py 5428448684b401d8d90a5e7b506e2f3a). The seventeenth stamp went live at 12:17 PM MT (STATED by layout_library_builder, 12:18 PM MT: it differs only in the corner ornaments of the parchment panel of Upgrades, buy_confirm and refund_confirm). My pictures are of the sixteenth.
- Every render went through the slot wrapper. `DK_PARTS`, `DK_RULES`, `DK_REPO` not set.

## Text size 100%: run 12:13 PM to 12:23 PM MT

| module | PASS | MISS | stops | tool exit by shape (computer, iPad, sideways, upright) |
|---|---|---|---|---|
| upgrades | 36 | 0 | 0 | 0, 0, 0, 0 |
| store | 62 | 0 | 0 | 0, 0, 0, 0 |
| loadout | 19 | 0 | 0 | 0, 0, 0, 0 |
| pause | 17 | 0 | 0 | 0, 0, 0, 0 |
| level_up | 60 | 0 | 0 | 0, 0, 0, 0 |
| title | 28 | 0 | 0 | 0, 0, 0, 0 |
| main_menu | 46 | 0 | 0 | 0, 0, 0, 0 |
| all | 268 | 0 | 0 | |

No MISS sentence and no stop in any of the 28 outputs.

## Pictures that look wrong to me although the tool says PASS

Crops are in `/tmp/kit_switch/eyes/wrong/`.

1. Level up, all four shapes: the small tags `Relic`, `New`, `Held`, `Found` (part `pill.dark.plain`) are drawn with a strip of the plate missing, and the card's yellow rim shows through behind the letters. Crop: `level_up_badge_hole_upright.jpg`. Proof: `parts/parts.json` gives `pill.dark.plain` size 381 by 72, caps 44 and 165, run 172; at a use 20 pt tall the two caps come to 58 pt, and the layout asks 44 pt (`badge New`) and 45 pt (`badge Relic`). By my count of the layouts, 50 of Level up's 60 have at least one use of `pill.dark.plain` narrower than its two caps at that height (Relic 48 uses, New 24, Weapon 4, Held 4, Found 2). Wider tags (`Weapon` at 62 pt, `Evolve Ready`, `Mutation`) are whole. Whether the caps (the loader's) or the drawing of a use narrower than its caps (the library's) is at fault I do not choose; my recommendation is that the two builders look at it together: the two caps are uneven (44 and 165 of 381 px).
2. Level up, computer only: the `READY` tags over the ready slots of the build strip are wider than the slots and lie over each other, so four of five read `READ`. Crop: `level_up_ready_tags_computer.jpg`. Moments: `hand_fallback_only`, `hand_reroll_dim_with_items`, `hand_short_one_item_heal_gold`, `hand_short_two_items_heal`. On the iPad the five tags stand clear.
3. Title and Main menu, both phones: the sprigs of the crest lie behind the letters of DUSK KNIGHT and the seal sits between the two words; on the computer and the iPad the crest stands clear above the wordmark. Crop: `title_crest_sideways.jpg`.
4. Main menu, upright phone, `locked_row_tooltip` and `locked_row_tooltip_codex`: the tooltip lies over the UPGRADES button and hides its word. Crop: `main_menu_tooltip_upright.jpg`.
5. Upgrades and Store, iPad and both phones: Back's arrow stands on a darker square inside its box (not so on the computer). Crop: `upgrades_back_ipad.jpg`. Slight.
6. Upgrades, computer: EXTRA REROLL and CHEST REDRAW show a dark disc with no mark I can see; REVIVE shows a lettered disc (the tool's note: `icon.stat.revive` not in the kit yet, 9 notes).
7. Main menu, `second_tab`, all four shapes: RESUME, LEVEL SELECT, UPGRADES and STORE are dimmed, STABLE and CODEX stay lit; I do not know whether that is meant. On the computer and the sideways phone the UPGRADES button is cut by the foot of the list there (the list scrolls under the banner). Read from the sheets after the first mail.

Not faults, as ruled or as owed: Upgrades' ten rows on the computer scroll (P2C-140); `button.iron` keeps its four rivets (P2C-139); purple `ART` tiles for Standard Frame and Crimson Standard, the purple `TURNED` block in Store's `preview_turned`, `ART OWED: forge art`, `ART OWED: Title painting`.

## What the switch mended, seen at 100%

- Upgrades: crest is the seal with two sprigs (computer, upright); painted stat icons on the computer rows; REFUND's word clear of the rivets on all shapes; BUY over REFUND at full size on the iPad and upright (fault G).
- Store: the painted round plinth; tab words clear of the studs on all four shapes (fault I), CARD FRAMES and HORSE CLOTH on two lines.
- Level up: no MISS on the disabled tool label (fault H).
- Loadout, Pause: nothing looked wrong to me.

## One picture per module per shape

`/tmp/kit_switch/eyes/<module>/<moment>_<shape>.webp`, shapes `computer`, `ipad`, `sideways_phone`, `upright_phone`:

- upgrades: `forge_save_a`
- store: `tab_card_frames`
- loadout: `save_a`
- pause: `pause_build`
- level_up: `hand_standard`
- title: `returning_resume`
- main_menu: `saved`

## The tool's notes at 100%, as counted from the 28 outputs

```
## STAND-IN notes by part (part, notes, sentence)
(no part named)	511
plate.row	364
button.small.gold	132
well.art	93
ribbon.card	74
icon.hold	52
pill.dark	48
castle	36
crossed_swords	36
horse_head	24
book	24
ring.medallion	12

## STAND-IN sentences
360	plate.row	STAND-IN: name, squares and price on one line are laid by the module on plate.row with w.pips(row=True); the library lif
132	button.small.gold	STAND-IN: button.small.gold, a flat face until the kit redraw (P2-59)
90	(no part named)	STAND-IN: the marked disc of the tool; the icon is owed art (kit)
90	(no part named)	STAND-IN: the kit frame, drawn with a band of 6 (point 20 (a)), for the painted gold bevel with cut corners (G2R-13 corr
89	(no part named)	STAND-IN: a gold line drawn by code over the iron rim, with the tool's glow; the kit has no selected picture tile (G2R-1
74	ribbon.card	STAND-IN: the iron badge for the card's state ribbon, ribbon.card, ordered and not landed (P2C-131 (a) 6)
71	well.art	STAND-IN: the rim and the ground of a low tile are drawn by code in the colours of well.art, until well.art is painted a
70	(no part named)	STAND-IN, the kit's old word set by code until the redraw lands
52	icon.hold	STAND-IN: icon.hold is a pin drawn by code; the painting has a bookmark (asked: icon.hold painted as the bookmark)
48	pill.dark	STAND-IN: pill.dark for the gold-rimmed counter pill (G2R-13 point 22)
46	(no part named)	STAND-IN: the kit has no locked picture tile; the thing is drawn in full colour and the padlock is laid by code at its f
44	(no part named)	STAND-IN: the kit frame, drawn with a band of 12 (point 20 (a)), for the painted gold bevel with cut corners (G2R-13 cor
44	(no part named)	STAND-IN: the kit frame, drawn with a band of 8 (point 20 (a)), for the painted gold bevel with cut corners (G2R-13 corr
38	(no part named)	STAND-IN: the head is cut by a box from the thing's own picture (P2C-95 (c)); art owed: its head portrait
36	castle	STAND-IN: the icon `castle` is not in the kit (title 10; the four glyphs are on the redraw list): the tool's marked disc
36	crossed_swords	STAND-IN: the icon `crossed_swords` is not in the kit (title 10; the four glyphs are on the redraw list): the tool's mar
24	horse_head	STAND-IN: the icon `horse_head` is not in the kit (title 10; the four glyphs are on the redraw list): the tool's marked 
24	book	STAND-IN: the icon `book` is not in the kit (title 10; the four glyphs are on the redraw list): the tool's marked disc k
16	well.art	STAND-IN: the rim and the ground of a tall tile are drawn by code in the colours of well.art, until well.art is painted 
12	ring.medallion	STAND-IN: ring.medallion for the painted ornate medallion (kit list)
6	well.art	STAND-IN: the rim and the ground of a wide tile are drawn by code in the colours of well.art, until well.art is painted 
4	plate.row	STAND-IN: the selected row keeps the state plate.row has today; its gold face waits on the kit (redraw order)

## icon not in the kit yet (by icon)
icon.stat.revive	9
```

## Text sizes 150% and 125%: only what differs from 100%

Added 12:54 PM MT. 150% ran 12:29 PM to 12:38 PM MT, 125% ran 12:39 PM to 12:50 PM MT, same scratch copy, same stamp, through the slot.

| size | PASS | MISS | stops | where |
|---|---|---|---|---|
| 150% | 267 | 1 | 0 | main_menu upright phone 45 PASS, 1 MISS, tool exit 1; every other module and shape as at 100%, exit 0 |
| 125% | 267 | 1 | 0 | the same picture; every other module and shape as at 100%, exit 0 |

### The MISS (a fault by P2C-140: it is not one of the two known items)

`main_menu`, upright phone, `locked_row_tooltip_codex`:

- 150%: `MISS  contrast of text: UPGRADES: 1.0 to 1 (letters #16120d on #16120d) (asked >= 3.0 to 1 (large text))` and `MISS  lowest contrast against its floor: UPGRADES: 1.0 to 1 (asked >= 3.0 to 1)`.
- 125%: `MISS  contrast of text: UPGRADES: 1.72 to 1 (letters #3e3e2f on #16120d) (asked >= 3.0 to 1 (large text))` and `MISS  lowest contrast against its floor: UPGRADES: 1.72 to 1 (asked >= 3.0 to 1)`.

The tooltip of the locked CODEX button is drawn over the UPGRADES button. The tool's own note, `drawn over a control: UPGRADES: "tooltip words", drawn later, covers N% of it`, by size:

| moment (upright phone) | 100% | 125% | 150% |
|---|---|---|---|
| `locked_row_tooltip` (STABLE) | 51%, PASS | 61%, PASS | 78%, PASS |
| `locked_row_tooltip_codex` | 39%, PASS | 47%, MISS | 60%, MISS |

The STABLE tooltip covers more of the button and hides the whole word UPGRADES at 125% and 150%, and still says PASS. That reads uneven to me: the check seems to catch the word only where a part of it is left to measure. I do not choose whose it is; my recommendation is the main_menu writer moves the tooltip clear of the button (the layout's), and the tool builder is asked whether a control more than half covered should say more than a NOTE.

Pictures: `/tmp/kit_switch/eyes/main_menu/locked_row_tooltip*_upright_phone_t125.webp` and `_t150.webp`, crop `eyes/wrong/t150_main_menu_MISS_tooltip_upright.jpg`.

### The two known items

- Store NEW tag: the STAND-IN note `the first badge for the NEW tag, tag.new, which is 78 pt wide with its rivets in a room of 60.5 pt` (iPad: 97 pt in 79.5 pt) stands at 150% on three shapes, not only the iPad: `new_badge` on the iPad, the sideways phone and the upright phone. PASS on all three. Not at 125%, not at 100%. Pictures: `eyes/store/new_badge_<shape>_t150.webp`.
- Upgrades' ten rows on the computer: PASS at all three sizes; the list scrolls.

### Seen at 150% or 125% and not at 100% (the tool says PASS)

1. Main menu, iPad, 125% and 150%, `focus_wide`, `focus_wide_iron`, `saved`: the wordmark DUSK KNIGHT runs into the wallet plate; at 150% the wallet lies over the last letter. Crop: `eyes/wrong/t150_main_menu_wordmark_under_wallet_ipad.jpg`.
2. Level up, 150%: the `Weapon` tag is drawn with the strip missing too (at 100% and 125% only 4 uses of it are). By my count of the layouts, uses of `pill.dark.plain` narrower than its two caps: 100% 50 of 60 layouts, 125% 50 of 60, 150% 52 of 60 (Weapon 50 uses at 150%, 4 at the others). Crop: `eyes/wrong/t150_level_up_weapon_tag_upright.jpg`.
3. Level up, iPad, 125%, `hand_held_card`: the three tags Weapon, Evolve Ready, Held stand in a column inside the card over its name, not along the card's top rim as on the other cards.
4. Title, sideways phone, 150%, `returning_resume`: the MAIN MENU button is cut by the foot of the screen (the card scrolls); only its top rim shows.
5. Store, both phones, 150%, `new_badge`: the NEW tag lies over the Rune Stones picture (the STAND-IN above). Crop: `eyes/wrong/t150_store_new_tag_sideways.jpg`.
6. Upgrades, sideways phone, 150%: the foot note (`No upgrades to refund.`, `Need 803 more gold.`) stands hard under `Next +8%` with no air; nothing lies over anything. Crop: `eyes/wrong/t150_upgrades_foot_sideways.jpg`. Slight.

### Gone at the larger sizes

- Level up, computer: the overlapping `READY` tags of 100% (item 2 above) are not drawn at 125% and 150%; at 125% the ready slots carry a star at their corner. Not a fault of the larger sizes.
- Level up: by the layouts, no element named `build strip` is laid on the computer and the iPad at 125% and 150% (the slots seen there at the top left are the HUD's), and none on 10 of 15 upright pictures at 150%. That is the module's own table (`screens/level_up.py`, `STRIP` and `HELPERS`, which name P2-39 and P2-40), not a fault of the switch.

### Unchanged from 100% at both sizes

Crest sprigs behind the wordmark on both phones (Title, Main menu); Back's dark square; the `Relic`, `New`, `Held`, `Found` tags; `second_tab` of Main menu. Loadout and Pause: nothing looked wrong at any size.

### STAND-IN notes by part, against 100%

| part | 100% | 125% | 150% |
|---|---|---|---|
| plate.row | 364 | 200 | 200 |
| button.small.gold | 132 | 132 | 132 |
| well.art | 93 | 90 | 90 |
| ribbon.card | 74 | 74 | 74 |
| icon.hold | 52 | 52 | 52 |
| pill.dark | 48 | 48 | 48 |
| castle | 36 | 35 | 34 |
| crossed_swords | 36 | 35 | 34 |
| horse_head | 24 | 24 | 24 |
| book | 24 | 24 | 24 |
| ring.medallion | 12 | 12 | 12 |
| tag.new | 0 | 0 | 3 |
| no part named | 511 | 428 | 428 |

### What is kept

- `/tmp/kit_switch/eyes/<module>/`: the seven moments on four shapes at 100%, `_t125`, `_t150`; `eyes/wrong/`: the crops named above.
- `/tmp/kit_switch/work2/`: the 84 outputs (`<module>_<shape>_t<size>.out`), the three summaries (`SUMM_t1.txt`, `SUMM_t1.25.txt`, `SUMM_t1.5.txt`) and the scripts. The layouts (`lay_t<size>/`) and the measures (`meas_t<size>/`) of the three runs were deleted at 12:57 PM MT for the disk (about 95 MB, by the lead's word of 12:55 PM MT); the counts taken from them stand above.
- Added 12:57 PM MT, asked by the lead: `eyes/wrong/t125_level_up_hand_held_card_ipad.jpg` (rendered again in the scratch copy through the slot, 12:56 PM MT, PASS) and `eyes/wrong/t150_title_returning_resume_sideways_phone.jpg` (from the kept picture of the 150% run).
- The other pictures and the contact sheets are deleted. The scratch copy `/tmp/kit_switch/sw/dk_compose` stands (16 MB), kept by the lead's word of 12:55 PM MT; the other forty modules are not run by me.
