# Addendum 050: a status mark over a plain foe is drawn smaller

Dec 8, 2026, 1:02 PM MT. Written by the lead (the Builder, the build chat: addendum 026, point 2 (g)).

One topic: the size of a status mark in the short row over a foe that bears no health mark of its own, a plain foe. The plan gives the mark over every foe one size (0.40 L, never under 14.0 pt). On the marks painter's sheets of live rides the marks of a pack at that size are as large as the bodies under them and hide the pack. On Dec 8, 2026 the lead ruled a smaller size over a plain foe, in two halves: the size of a chip of the HUD in points, and never fewer than a count of pixels of the screen. This addendum names that count as one new setting and writes the rule down. No setting of the plan changes and nothing under `game-plan/` changes. A working size, Brandon's to refuse.

## The setting

One, new: a length in pixels of the screen, the device pixels of the window drawn. The data reads it from its line here by a row of `pipeline/addenda.where.tsv`. The number is typed in no code once the marks' painter reads it by name.

- `status_icon_plain_min_px` = 24 px

## The fact

- The plan's size. `game-plan/BALANCE-feel.md`, line 161, gives an overhead enemy status icon 0.40 L and never under 14.0 pt: 42.0 px on the phones and 32.0 px on the computer. Lines 451 and 452 hold the two settings: `status_icon_min_pt`, 14.0 pt (`Minimum screen-space size of overhead enemy status icon`), and `hud_status_chip_pt`, 16.0 pt (`Fixed screen-space size of HUD status chips`). `game-plan/GAME-PLAN-systems.md`, line 182: `Icons sit in a short row above the foe and under a boss's bar. Each is told apart by its shape, never by colour alone.` The plan names no second size for a foe without a health mark.
- The lead's ruling of Dec 8, 2026, 11:41 AM MT, on the marks painter's sheets of a live ride on the computer at 16, 24 and 32 pixels and at the plan's own size: `24 px over a plain foe on the computer is the working size from now, in the place of 16` (`at 16 the inner drawing is gone and Rot is a green ball; at 24 each of the five is known by its shape; at the plans own a mark is as large as the hounds body`).
- The lead's ruling of Dec 8, 2026, 12:35 PM MT, with no word of a device in it: `over a plain foe the mark is the LESSER of the marks own size and THE GREATER of (a) the chips size by its name in points and (b) the plain size in PIXELS OF THE SCREEN (the sinks pixelL), 24`; and why: `a painted mark in fewer than 24 pixels of the screen is not known apart (my finding on the computer at 16); over that, the chips 16 points keeps a packs marks from piling`.
- As built. READ by the lead on the marks painter's `ef5ac8c0` (not on `main` when this was written): `src/world/marks/status.ts`, lines 456 to 458, the mark's own size is the plan's and never under its floor; `src/world/marks/status-item.ts`, `statusItemSizeL` gives the forms `elite`, `namedElite`, `giant` and `boss` the mark's own size and every other form the lesser of that and the greater of the chip's size and the plain pixels; the figure 24 is typed in one place there, line 78, in `statusPlainSizePx()`, the one line the name replaces.
- The lengths the rule is made of. READ on `main` at `c367cc51`, `src/contracts/world.ts`, lines 1060 to 1067: `pointL`, the length of one point of the screen in L at this picture, and `pixelL`, the length of one device pixel in L in the window drawn.
- What the rule gives in the four judged windows. STATED by the marks painter of his tests on `ef5ac8c0` (the windows' pixels a point are his tests' own figures): the computer 24 px, the iPad 32 px, both phones the lesser of the mark's own and the chip's, each at the widest view and at every closer one.
- The iPad. On the painter's sheet of Dec 8, 2026 (under `assets-src/marks/proof/` on his `ef5ac8c0`: the iPad alone, two moments of one live ride, 32 px beside 48 px, a throwaway build drawn in software), LOOKED AT by the lead at its own pixels: at 48 px a plain foe's mark is all but as large as an elite's, and over a pack the marks read as a field of green balls with the hounds under it; at 32 px each mark still reads as what it is and a good part of each body shows. STATED by the painter's tool on that sheet, at its second moment: of the pixels of the marks 3.6% lie under another body's row at 32 px and 8.9% at 48 px.

## The rules

1. Whose mark. A plain foe is a body that bears no health mark of its own: every form but an elite, a named elite, a giant and a boss, as the scene's own list of the forms with a health mark has it. The marks' list is held equal to the scene's by a test.
2. The size over a plain foe. The mark is the lesser of two sizes: (a) the mark's own, the plan's 0.40 L and never under `status_icon_min_pt`; (b) the greater of `hud_status_chip_pt` in points of the screen and `status_icon_plain_min_px` in pixels of the screen.
3. Every other body keeps the mark's own size, as the plan has it. The row under a boss's bar keeps `hud_status_chip_pt`.
4. Where a picture knows no screen. No point of the screen handed: the mark's own size. A point handed and no pixel: the chip's size stands alone in (b).
5. No word of a device stands in the rule or in its code. What a window shows follows from its pixels a point and its view alone.
6. Who reads it. The marks' painter reads the setting by name in the one place where the figure stands today, and no other line holds the figure. The data builder lays the where-file's row for the heading above; nothing reads the name until the painter's line.
7. The rides. No rule of the game moves: the size of a mark is drawn, and no step of the rules reads it. Whether the data's own move makes a stored ride, a judged view or a replay stale is said by the data builder with his sha; a hash that moves by the setting alone is recorded, and no expect is loosened to pass.
8. A working size. The computer's sheet (16, 24, 32 and the plan's own) and the iPad's (32 beside 48) are named to Brandon in statuses of Dec 8, 2026, with the lead's recommendation: 24 on the computer and 32 on the iPad. His word changes the value by a newer addendum that names this one, or changes the rule.

## What is UNKNOWN

- Brandon's word on the size on the computer and on the iPad.
- How a mark of 16 points reads on a real iPad at arm's length: there a point is two pixels and each mark is half the sheet's breadth on the glass. No real iPad and no real GPU has shown it.
- Statuses other than Rot and Burn at these sizes on a live ride of the iPad. The ride of the sheet lays no other there.
- The pile itself. The marks of a close pack still stand on one another's bodies at the smaller size; one row for a pack is not built, and the pile is named to Brandon as a known fault.
