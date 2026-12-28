# Addendum 047: a hit's pulse is warm white

Dec 6, 2026, 10:41 PM MT. Written by the lead (the Builder, the build chat: addendum 026, point 2 (g)).

One topic: the colour of the pulse a foe's body shows when a hit lands on it. The plan calls it a warm-white pulse, gives it a length and a name, and gives it no colour. The game draws it plain white, by a value typed in code. This addendum gives the colour a name and a value, so that it is typed in no code and one line holds it for every painter. No strength, no length and no rule of the pulse changes. Nothing under `game-plan/` changes, and no file of an earlier addendum is edited.

## The setting

One, new, and not typed in code: the data reads it from its line here by a row of `pipeline/addenda.where.tsv`. A colour as the plan writes one.

- `HitFlash_rgb` = #FFF4DE

## The fact

- The plan's letter. `game-plan/GAME-PLAN-settings.md`, line 96, of Flashes while the player's setting is on: "0.05 s local warm-white hit pulse, strike rim flares, boss warning edge vignette pulse (up to 1/s)". Line 97: "enemies play 0.05 s `HitFlash` and recoil", and under Reduce Motion "enemy `HitFlash` becomes a gentle 0.05 s opacity tint with no bright pulse". So the plan names the pulse and its length; of its colour it says warm white and no more.
- What is drawn today, on main `6315bbcc`. `src/world/bodies/plan.ts`, lines 404 and 405: "The white of the hit's shape as `on` lays it: the shape's own picture, no tint (regular.ts, WHITE). Not a number of the game." and "const HIT_SHAPE_RGB = 0xffffff;". So the whole shape is the body's own white picture laid with no tint, by a value the painters type (`src/world/bodies/regular.ts`, line 28: "const WHITE = 0xffffff;"), and the softer pulse and the tint under Flashing reduced take their colour from line 405. The length is read from the data by its name (line 316, "proseNumber('HitFlash_s')"); the colour is not.
- The sheets. The bodies builder's eight sheets, his mail of Dec 6, 2026, 10:00 PM MT, with nothing wired: the pulse in four colours, by the lead's ledger of that mail plain `#FFFFFF`, the dead fuse's `#FFF4DE`, the ring light's `#F2EBDD` and the edge ivory's `#E7E6E1`. LOOKED AT by the lead before the ruling: one of the eight, Flashing on, computer, the darkest floor. The other seven were not looked at when this was written.
- Where the value comes from. `#FFF4DE` stands in the game's code today as the dead fuse's warm white (`src/world/effects/deadfuse.ts`, line 82: "warmWhite: 0xfff4de,"). MEASURED by the data's builder, his mail of 10:06 PM MT, by the lead's ledger of it: no setting of the name `HitFlash_rgb` in the data, and `#FFF4DE` nowhere in the plan or the data.
- The name is the data builder's, of the same mail: formed as the plan's colour settings are, with `_rgb` at its end, from the plan's own code-marked name `HitFlash` of line 97, beside `HitFlash_s`.
- The lead ruled the colour on Dec 6, 2026, 10:02 PM MT, in his mail to the bodies builder, after reading line 96: yes to `#FFF4DE`, and nothing wired until an addendum names one setting. This is that addendum.

## The rules

1. One colour. The pulse a foe's body shows at a hit is drawn in `HitFlash_rgb`: the whole shape of a regular and of an elite, the softer pulse of a boss, a lord and a giant, and the tint under Flashing reduced. Each keeps the strength and the length it has.
2. Read, not typed. Every painter that lays the pulse reads the colour from the data, and none types it: the bodies builder's painters and his plan of the pulse (`src/world/bodies/plan.ts`), the giants painter's, and the scene's stand-ins. A test holds it, red first.
3. The row. The data's builder lays the row of `pipeline/addenda.where.tsv` for this heading, red first, in the first round after this addendum is on main.
4. The knight is not ruled here. His own flash at a hit stays as it is built until a sheet of his shows it in this colour.
5. The dead fuse's burst keeps its own value in its own file. Whether that value becomes a setting too is a row of the open list, not this addendum's.
6. No rule of the game moves, so no stored ride moves by this: it is paint alone. That is the lead's reading of its kind; no ride was replayed for it.
7. Records and tests that count a hit's white pixels are made anew by their owners with the wiring, and each says the colour it read.
8. A working look, Brandon's to refuse. It was told to him in the status of Dec 6, 2026, 10:35 PM MT. One word of his takes it out: then the value here is set to `#FFFFFF` by a later addendum, and the setting stays.

## What is UNKNOWN

- Seven of the eight sheets, and with them the palest floor, the upright phone and Flashing reduced: not looked at by the lead when this was written.
- How a pale body reads under the warm white beside a dark one, and whether the pulse still reads as a hit on the palest paving.
- The knight's own flash in this colour.
- A real screen: every sheet is drawn by software on a builder's machine.
