# Recipe: the working sheet of the Defeat art (OWED O796), the four windows, the cuts as drawn

NOTHING WAS GENERATED AND NOTHING WAS PAINTED. No take was made (the lead's word of Dec 3, 2026, 6:12 PM MT: "the working sheet of the four windows, the cuts as drawn, no take, under references/working/ with its recipe"; the one take for a clean plate "is HELD until Brandon has seen the sheet"). Every px of art on the sheet is a px of the picture Brandon picked, cut and scaled by a script. A working picture (`kit/06-ASSETS.md` l.312; `kit/03-METHOD.md` l.27): NOT APPROVED, not a critic's target. Written 6:21 PM MT, Dec 3, 2026, by kit_builder (Q8).

## Files

- `Dusk Knight - Working - Defeat art, the four windows, cuts as drawn, no take - 4492x2344.jpg`: the sheet, nine tiles at half size with their captions and a block of notes. sha256 `cd642aa7e18d165d6ee102de60327fdf5592dda58cf7776f6d450d5848c58aec`, 2,817,668 bytes. A JPEG (quality 87) since Dec 3, 2026, 10:07 PM MT, by the lead's word of 10:06 PM MT (no proof over 3 MB): `python3 assets-src/ui-kit/proof_defeat_art.py --lighten 79ab798a` read the sheet's PNG (5,398,326 bytes, sha256 `f557953da39e5daa4f2765eb3dfda2668758fb8fa13b505ffc59d012e41f85ee`) from git and wrote it again; nothing was composed again, and the PNG is out of the tree (it stands in the history at 79ab798a).
- `Dusk Knight - Working - Defeat art, the wide window whole, cuts as drawn, no take - 1920x1080.png`: the wide window at full size. sha256 `6e8eb3da83e4d45d1c36ad06a0253e6a3a6c3c7403c9cdd5008c43e08568e340`.
- A byte copy of both under `assets-src/ui-kit/proof/` (`Dusk Knight - Defeat art, ... .png`), the names the mail to the lead carries.
- The script: `assets-src/ui-kit/proof_defeat_art.py` (`python3 assets-src/ui-kit/proof_defeat_art.py`). It reads no clock and no random number; a second run writes the same bytes (MEASURED: run twice, both files the same sha256 both times).

## What it is made from

1. The picture Brandon picked for Defeat, Round 4, UI11-4 (`game-plan/LEAD-RULINGS.md` l.101, LR75: "The background stays as Brandon picked it"; `game-plan/SCREENS-run.md` l.856: "keep it as drawn and do not ask the painter to replace the fallen horse or background scene"). Its clean copy, read from git and never checked out: `references/drafts/round-4/clean/Rouge lite Game - Round 4 UI11-4 - Clean - 1672x941.png` at `origin/main` (fc03d98d), sha256 `9d9f8591d318082fb6c8bb56d2fd35756ce8177348c8134adfeac1fbe01dc976`; the script faults a file of any other sha256. How that picture was made: STATED by the planning record as generated in round 4 of the planning; which tool and model: UNKNOWN, not read by me.
2. Four stills of the game's Defeat screen as the build draws it today, on the working tree of `agent/world-kit` at 52fa4127 (KIT 14's kit): `rm -rf dist; node tests/world/kit/stills.mjs defeat/defeat_standard`, which wrote `out/work/stills/kit/defeat/defeat_standard_<window>.png` at 1920x1080, 2048x1536, 1179x2556 and 2556x1179. The stills are not committed (`out/` is the build's scratch).
3. The boxes of `PLACEHOLDER Defeat art` (upright phone: `PLACEHOLDER Defeat background: the knight here`) and of `Defeat panel`, read by name from `src/ui/layouts/defeat/defeat_standard_<shape>.json`. No layout was changed: they are the screens'.

## How a window is put together

1. The picked picture is laid over the whole window, scaled to cover it, its left edge on the window's left edge and its middle row on the window's middle row. This stands where the layouts name `PLACEHOLDER backdrop owed: Defeat background (LR75)`.
2. The still is laid over it with the still's placeholder ground keyed out. The placeholder is the only purple in the still: a px counts as ground by how far its red and blue stand over its green (under 4 the still's own px, over 24 ground, a straight ramp between). So the game's own panel, words and buttons stay as the build draws them.
3. The art box is filled with a cut of the picture, one of three ways:
   - A, "the cut centred on cloak and helm": the box as the layout has it, filled by the largest region of the box's own shape that lies in the picture's field, as near the middle of cloak and helm as it can lie.
   - B, "the box as the screens would change it": the knight whole (with his sword on iPad and sideways phone) at the box's own width, in a box only as tall as that needs; the rest of the old box shows what lies under it. No box was changed: B is drawn on the sheet only.
   - C, NOT ASKED, drawn for iPad and sideways phone only: no cut at all; the art box shows the picture where it already lies, as in the wide window. I drew it because A and B both show the knight twice (see What the sheet shows).
4. Where the picked picture holds no field (its own painted panel, that panel's shadow and its seal) the sheet shows a flat hatched tone with the words "not held by the picture".

## The places on the picked picture (its own px, 1672 x 941), READ on it

Read by brightness along rows and columns and by eye on gridded enlargements; they are places on a picture, not numbers of the game.

- Its painted panel with its frame's corners and shadow: x 460 to 1206, y 40 to 892. The seal above it: x 758 to 896, y 14 to 56.
- The fallen knight: x 65 to 452, y 425 to 552; with his sword: x 50 to 460, y 418 to 612. The middle of cloak and helm: x 310, y 488.
- The fallen horse: about x 0 to 380, y 315 to 480.

## The script's print (MEASURED, this run)

```
Wide: the art box 503.5 x 1080 pt is the picked picture where it already lies (scaled 1.148): its left 439 px, left of its painted panel at 460
iPad: A, the box as the layout has it (162 x 711 pt), filled by a cut centred on cloak and helm: the picture's x 203 to 417, y 0 to 941, scaled 1.511; of the knight (387 x 127 px) it cuts off 138 px on the left, 35 on the right, 0 above, 0 below
iPad: B, the knight whole with his sword: the picture's x 50 to 460, y 418 to 612, scaled 0.790; the box would be 162.0 x 76.5 pt where the layout has 162 x 711 (not changed: the screens'), the rest of the old box shows the ground
iPad: C (not asked), the art box 162 x 711 pt is the picked picture where it already lies (scaled 1.632): its left 198 px, left of its painted panel at 460
Sideways phone: A, the box as the layout has it (96.5 x 357 pt), filled by a cut centred on cloak and helm: the picture's x 183 to 437, y 0 to 941, scaled 1.138; of the knight (387 x 127 px) it cuts off 118 px on the left, 15 on the right, 0 above, 0 below
Sideways phone: B, the knight whole with his sword: the picture's x 50 to 460, y 418 to 612, scaled 0.707; the box would be 96.7 x 45.7 pt where the layout has 96.5 x 357 (not changed: the screens'), the rest of the old box shows the ground
Sideways phone: C (not asked), the art box 96.5 x 357 pt is the picked picture where it already lies (scaled 1.529): its left 190 px, left of its painted panel at 460
Upright phone: A, the box as the layout has it (361 x 88.5 pt), filled by a cut centred on cloak and helm: the picture's x 0 to 460, y 432 to 544, scaled 2.354; of the knight (387 x 127 px) it cuts off 0 px on the left, 0 on the right, 7 above, 8 below
Upright phone: B, the knight whole: the picture's x 50 to 460, y 418 to 559, scaled 1.887; the box would be 257.7 x 88.7 pt where the layout has 361 x 88.5 (not changed: the screens'), the rest of the old box shows the ground
references/working/Dusk Knight - Working - Defeat art, the four windows, cuts as drawn, no take - 4492x2344.png: 5398326 bytes, sha256 f557953da39e5daa4f2765eb3dfda2668758fb8fa13b505ffc59d012e41f85ee (the PNG as the run wrote it; kept since as the JPEG named above)
references/working/Dusk Knight - Working - Defeat art, the wide window whole, cuts as drawn, no take - 1920x1080.png: 2792331 bytes, sha256 6e8eb3da83e4d45d1c36ad06a0253e6a3a6c3c7403c9cdd5008c43e08568e340
the picked picture: references/drafts/round-4/clean/Rouge lite Game - Round 4 UI11-4 - Clean - 1672x941.png at origin/main, 1672 x 941, sha256 9d9f8591d318082fb6c8bb56d2fd35756ce8177348c8134adfeac1fbe01dc976
```

## What the sheet shows, seen at full size

- Wide: the knight, the horse and the sword lie left of the game's panel exactly as in the picked picture; the game's panel covers the painted one but for a strip above it (the painted seal stands higher than the game's panel's top).
- iPad and sideways phone, A: the box is tall and narrow and the knight is wide; he is cut at both sides (the print says by how much). B holds him whole but small, in a short box.
- In A and B of iPad and sideways phone the knight shows twice: once in the box and once, in part, where the picture under the panel already holds him and the horse. C has no such fault.
- Upright phone: the band above the panel holds the knight; A trims the cloak a little above and below, B holds him whole and narrower. The picture under the panel shows the field around the panel's sides.
- "Not held" shows as a strip above the game's panel on wide and iPad, and above and below it on the sideways phone; on the upright phone not at all (that window shows only the picture's left 434 px, left of its painted panel).

## What the reference does not hold (named, not taken)

- The field behind its own painted panel: 746 x 852 px of 1672 x 941. A clean plate of the field needs one generated picture (a reference edit of this picture that takes the painted panel off and keeps the field, the knight, the horse and the light as drawn). HELD by the lead until Brandon has seen this sheet.
- A field taller than 941 px for the upright phone and the iPad: the picture is 16 to 9; laid to cover a taller window only its left part shows.

## Not approved

A working picture of an arrangement, for Brandon's status. It is built into nothing: no file under `public/` or `src/` reads it.
