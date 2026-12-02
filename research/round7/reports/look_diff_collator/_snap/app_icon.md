# App icon: reference against composed

Ending layout writer, 9:26 PM MT, Mon Nov 30, 2026. Not rebuilt yet.
Labels: MEASURED (seen by me on the sheet, opened), STATED (written in a named file), PROPOSAL (mine).
Letters: R ruling, F floor, C plan corrects the painting's content, K kit lacks the piece, B to be rebuilt to the reference.

| Moment | Shape | Reference | Sheet |
| --- | --- | --- | --- |
| icon | sheet (computer room) | Round 6 UI55-1_c, the clean board of exports (7064 by 1374) | `look/icon_computer.jpg` |

The reference is a board of export files in a row, not a designed screen. The icon picture itself is the same file in both (the square master, corners filled): MATCH.

## Arrangement

- I1 [B] Exports shown. The board shows 17 tiles (MEASURED: captions read on a crop of the board at full size); composed shows 9. Missing from mine: the App Store 1024 tile, the Android adaptive background layer (432), the Android single-colour helmet layer (432), the Google Play 512 tile as a file (I show its 30% corner cut only), web manifest `any` 512 and `maskable` 512 and 192 as files (I show one 192 and one ringed cut).
- I1b [B] The small icon on two grounds. The board shows 60 and 32 px on dark `#0E0E10` and on light `#F2F2F7`. Composed: one home-screen icon on the dark floor only; nothing shows how the dark field reads on a light home screen.
- I2 [C] The first tile of the board is the old picture with rounded grey corners. Composed: left out. `SCREENS-menus.md` lines 408 to 421 (UI9-4, corner edit): the master is a full square with no rounded mask.
- I3 [C] The name under the icon on a home screen (`menu.app.name`). The board: none. The list's entry for this sheet: "the icon and the name under it".
- I4 [R] Safe-zone rings on the cuts (Google Play 30%, maskable radius 40%, Android 66 of 108). The board: none. They are the plan's own numbers (`SCREENS-menus.md` lines 408 to 421); drawing them was my PROPOSAL, kept because it is the only way a reader sees that the helmet clears each cut.
- I5 [MATCH] The master stands first and largest in both.

## Size and weight

- I6 [F] Captions. The board's captions are about 6 px high on the 7064 px board (unreadable at any screen size). Composed: 18 px, the computer's text floor (`rules.json`, computer `text_min` 18).
- I7 [B] The name under the master is set large in the display face in gold. The board has no such line, and a home screen never shows it so. The true form is the small plain name under the small icon (I3), which the sheet already has.

## Trim

- I8 [B] Caption plates and the textured floor. The board: plain dark ground, plain small captions. Composed: caption plates on the menu floor.

Counts: B 4, C 2, R 1, F 1, K 0, MATCH 1 (I5; the icon picture itself is also the same).

## How I would rebuild each B, and what I need

- I1: add the missing export tiles in one row under the cuts, each at true pixels where it fits. Need: the art keys for the Android background, the single-colour helmet layer and the 1024 and 512 files in `dk.art` (I use only the master today and cut it by code; the single-colour layer cannot be made from the master by a layout). If they are not exported yet, a placeholder each, listed.
- I1b: two small grounds side by side, `#0E0E10` and `#F2F2F7`, each with the icon at 60 and 32 px and the name under the 60 px one. Need: nothing.
- I7: drop the large gold name under the master.
- I8: plain dark ground, captions without plates, at the text floor.

## After G2R-13 Part 1 (10:20 PM MT): each B, its part and its size

- I1, I1b: more tiles, no new part. The art keys are a tool ask (the digest's row 43). OPEN 10.
- I7: the large gold name under the master goes.
- I8: plain dark ground; the captions without plates, in `fine` 22 px, Vollkorn Bold (points 6, 7).
- The name under the small icon: Vollkorn by point 6. A real home screen sets it in the device's own face; a layout cannot show that, and the caption will say so.

My PROPOSALS in the module (point 2):
- 1, the sheet laid once in the computer's room: stands.
- 2, the cuts and the small sizes beside the master: stands and grows (I1); the safe rings stay as R (I4).
- 3, the name twice: half falls (I7); the small one under the home-screen icon stands (I3).

What remains open is in `out/campaign_ending/look/OPEN.md`, line 10.
