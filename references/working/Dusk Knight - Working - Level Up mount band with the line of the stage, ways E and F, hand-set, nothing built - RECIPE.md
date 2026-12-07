# Recipe: the working sheet of the mount band of a card whose pick brings a stage (Level Up), ways E and F

HAND-SET, NOT APPROVED, NOTHING BUILT. NOTHING WAS GENERATED AND NOTHING WAS PAINTED. A working sheet by SIGNS A (the cards' builder) on the lead's word of Dec 6, 2026, 12:19 PM MT ("a sheet first and nothing built before my word: the mount band of a card whose pick would bring a stage ... in ways E and F, computer and upright phone at true size, with the longest of the 18 lines"), remade after his rulings of 12:49 PM and 1:00 PM MT with the rooms measured under each card, and put here by that ruling ("the sheet with its recipe beside it in references/working/ ...; the script beside your tests in your own folder; no file of the kit folder moves"). It is meant for Brandon, beside his wish of Dec 6, 12:18 AM, with his choice of the letter. A working key is never a critic target.

No line of src/, no layout and no test is moved by it. No ride and no replay stands behind it: the hand is set by the script (Gambler's Bones new; Rime Glaive rank 2 to 3 with the stage Frost Breath; Knight's Lance rank 4 to 5). Whether that pick brings that stage in a ride is NOT checked.

## Files

- `Dusk Knight - Working - Level Up mount band with the line of the stage, ways E and F, hand-set, nothing built - 2354x6090.webp`: the sheet. sha256 `e1020d96d2c20ff95b74c04e41aa8dc0ddb97448251d0f7193a84b4be91796cf`, 2551948 bytes, WebP quality 92 (the kit's own `save_webp`: lossless first, then the best quality under the proof's weight).
- The script: `tests/app/hand-moment/sheets/mount_band_sheet.py`. It reads no clock and no random number. MEASURED: `sheet` run twice wrote the same bytes and the same print both times.

## What it is made from

1. The tree of `543bcd6088f2785cf427fbb63c5353a9787bf1e8` (it holds main `7e5612b0fc7f53c9d56addfdd78797b7e3e184ee`), read with `git rev-parse HEAD` and `git ls-remote origin refs/heads/main`.
2. The kit builder's scripts, RUN AS THEY STAND, not edited: `assets-src/ui-kit/proof_levelup_forms.py`, `proof_levelup_cards.mjs`, `proof_levelup_options.py` (ways E and F: his gaps and pads). The two numbers of the made-up field are taken out of each lay (the lead, Dec 6, 3:02 AM).
3. Eight stills drawn by the game's own painter through the kit's trial of it (the tool's trial, NOT a moment of the game), Dec 6, 12:26:35 to 12:27:19 PM MT, and two stills of today's hand from main's own layout (`level_up/hand_standard`, no lay), 12:52:37 to 12:53:18 PM MT. The stills are not committed (`out/` is the build's scratch). MEASURED: the lay the committed script makes is the lay those eight stills were drawn from, byte for byte (`out/work/levelup/signs_mount_lay.json`, sha256 `4651f58e260cf966e1ed9d792d617bdd8ea1ce88ee2b7a893dd1de4e55d34772`, before and after).
4. The longest of the 18 lines of the mount's stages, `card.mutation.mutation_frost_frost_breath.line` of `src/data/text.json`, picked by the script by its drawn width. The band's words are `run.card.mutation_line`.

## The commands, from the tree's root, one at a time, nothing beside them

```
python3 assets-src/ui-kit/proof_levelup_forms.py make HEAD HEAD HEAD
node assets-src/ui-kit/proof_levelup_cards.mjs
python3 tests/app/hand-moment/sheets/mount_band_sheet.py make
nice -n 15 node tests/world/kit/stills.mjs --source --trial out/work/levelup/trial.json --lay out/work/levelup/signs_mount_lay.json --windows wide,phoneUpright --out out/work/levelup/signs_mount level_up/hand_fallback_only level_up/hand_held_card level_up/hand_pick_banish level_up/hand_pick_hold
nice -n 15 node tests/world/kit/stills.mjs --source --lay out/work/levelup/lay_none.json --windows wide,phoneUpright --out out/work/levelup/signs_today level_up/hand_standard
python3 tests/app/hand-moment/sheets/mount_band_sheet.py sheet 543bcd6088f2785cf427fbb63c5353a9787bf1e8 7e5612b0fc7f53c9d56addfdd78797b7e3e184ee
```

The four moments are only the trial's four slots: `hand_fallback_only` is way E with the name alone, `hand_held_card` way E with the line, `hand_pick_banish` way F with the name alone, `hand_pick_hold` way F with the line.

## What is whose, and how sure

- WAY F ON THE COMPUTER IS MINE: the planner gives the open card figures for the two phones alone. His row of the phone held sideways stands centred on the computer's own card top. A fault of a slim card there is this stand-in's.
- Every pt on the sheet is the kit script's measure of its own lay with the game's face file: STATED, not the game's breaker. Text 125 is that measure alone and is not drawn.
- Every px on the sheet is MEASURED on a still: read up from a card's lower edge through the frame's gold and its inner dark line to the lowest ink, in the middle strip of the card, by brightness. The brightnesses and shares by which a px is read stand at the head of `room` in the script: they are places on a picture, not numbers of the game.
- PICK (the lead's bound of 12:49 PM: "the line stands only where its last row keeps at least the clear room the plain rows of that card keep to the inner frame today; you measure that room, name it once by the card and not by a typed number"): THE CARD'S FOOT is read on the still of way E with the name alone, the same window, as the least room the foot of a last plain row's letters keeps over the frame's inner dark line, on the cards that bring no stage. Not on today's hand, whose last rows stand nearer. One name in the script (`foot`): the easiest reading to undo. RULED YES by the lead, Dec 6, 1:00 PM MT ("the room a plain last row keeps to the inner frame on a card of the same way and window. No wider foot is named"); by the same word way F on the computer, the stand-in, "is not judged".

## The script's print (MEASURED, this run; a pair of figures is the lowest ink / the foot of the letters, px over the frame's inner line)

```
12 pairs of stills proven different, the least: wide: F alone and F line differ in 7282 px
Dusk Knight - Working - Level Up mount band with the line of the stage, ways E and F, hand-set, nothing built - 2354x6090.webp 2551948 B quality 92
wide the foot 10 px; E alone: Gambler's Bones 63/63, Rime Glaive 8/8, Knight's Lance 10/10; E line: Gambler's Bones 130/130, Rime Glaive 10/10, Knight's Lance 76/76; F alone: Gambler's Bones 34/34, Rime Glaive 78/85, Knight's Lance 2/2; F line: Gambler's Bones 34/34, Rime Glaive 9/9, Knight's Lance 2/2
wide today: Greatsword 5/10, Knight's Lance 64/70, Whetstone 35/41
  the computer, way E: the line's last row keeps 10 px (4.5 pt) against a foot of 10 px (4.5 pt): THE LINE STANDS
  the computer, way F: the line's last row keeps 9 px (4.1 pt) against a foot of 10 px (4.5 pt): NOT JUDGED (the lead, 1:00 PM: the stand-in, not a window the planner offers way F for)
phoneUpright the foot 11 px; E alone: Gambler's Bones 11/11, Rime Glaive 2/2, Knight's Lance 2/11; E line: Gambler's Bones 10/10, Rime Glaive 11/11, Knight's Lance 1/10; F alone: Gambler's Bones 36/39, Rime Glaive 108/143, Knight's Lance 49/49; F line: Gambler's Bones 36/39, Rime Glaive 12/12, Knight's Lance 49/49
phoneUpright today: Greatsword 7/7, Knight's Lance 6/15, Whetstone 7/16
  the upright phone, way E: the line's last row keeps 11 px (3.7 pt) against a foot of 11 px (3.7 pt): THE LINE STANDS
  the upright phone, way F: the line's last row keeps 12 px (4.0 pt) against a foot of 11 px (3.7 pt): THE LINE STANDS
Text 125 ('wide', 'E alone') (0, [], False)
Text 125 ('wide', 'E line') (1, [], True)
Text 125 ('wide', 'F alone') (1, [], False)
Text 125 ('wide', 'F line') (3, ['Rime Glaive (open) asks 200.3 pt in a card of 171.0 pt: 29.3 pt past its lower edge'], False)
Text 125 ('phoneUpright', 'E alone') (1, [], False)
Text 125 ('phoneUpright', 'E line') (1, [], True)
Text 125 ('phoneUpright', 'F alone') (1, [], False)
Text 125 ('phoneUpright', 'F line') (3, ['Rime Glaive (open) asks 219.1 pt in a card of 171.0 pt: 48.1 pt past its lower edge'], False)
```

## What the print gives

- At Text 100, by the bound: way E keeps the line on both windows; way F keeps it on the upright phone. Way F on the computer reads 1 px under the foot and is NOT JUDGED (the stand-in); 1 px is what the rounding of a row to a px moves (the same plain last rows read 10 and 11 px on the two stills of way E on the upright phone).
- Two faults of way E found by the measure stand on the sheet with their cures in px, nothing built: the band as a card's last row (2 px on the upright phone, 8 on the computer) and a last row with a letter that hangs (its ink 2 px from the frame's inner line on the upright phone).
- The line's last row does not stand on the frame in way F: it keeps a plain row's foot, to a px. The kit script's "0.0 pt above its lower edge" counts that foot in.
- `Knight's Lance 2/2` on the computer in way F is not a room: that slim card runs past its box in the stand-in (fault 6 of the sheet) and the reading finds no frame under it.
- `Rime Glaive 108/143` on the upright phone in way F alone: two columns of rows share the strip, so the foot of the letters is not a row's; the lowest ink (108) is the figure the sheet uses.

## Not drawn, not run

Text 125 and 150; the iPad and the phone held sideways; a stage of a longer name; way F with the stage's card not open; any motion. No test holds a figure of this sheet.
