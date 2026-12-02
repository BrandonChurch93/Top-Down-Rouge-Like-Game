# App icon: the rules that hold

Ending layout writer, 8:56 PM MT, Tue Dec 1, 2026 (pass 2, closed on round 2: drawn by the farm on the library's twenty-second stamp at the three Text sizes, and looked at by me; round 3 read at 2:04 AM MT, Wed Dec 2, 2026: Moments and counts). Labels: MEASURED (by me, on the layout or the sheet), STATED (in a named file), UNKNOWN. All sizes in px: the sheet is laid on the computer's canvas, where one unit is one pixel.

## What the screen is

A proof sheet of the icon's export files, not a view of the game (P2C-62 (g)). `game-plan/SCREENS-menus.md`, section `## Kit and app icon`, `### UI9-4: chosen app icon`, says what the icon is and names each export with its size, its cut and its safe zone; the row `Kit swatch and app icon` under `## Views not yet shown in the supplied pictures` asks for the plain square master and the store and manifest sizes. It was built to Round 6 UI55-1_c, the clean board of exports, which follows Round 3 UI9-4, Brandon's pick.

## Arrangement

One moment, `icon`, laid once.

- Computer, 1920 by 1080 px. The plain ground `#150f0f`. The master stands first and largest, a full square 687 by 687 at x 48, y 48, with no rounded mask. Beside it, in rows: the three cuts the stores make, each 160 px, each with a guide ring at the plan's safe zone (Google Play's 30% corner; the maskable icon's safe circle, radius 40% of the width; Android's 66 of 108 with the art at 83.3% on `#05080D`); the small sizes at their true pixels (192, 180, 32, 16); the icon as a player meets it on a dark and on a light home screen (`#0E0E10`, `#F2F2F7`), at 60 and 32 px, with `menu.app.name` under the 60 px icon. Along the foot, a marked box for each export file that is not in the art yet, each at one sixth of its file: App Store 1024, Play 512, Manifest any 512, Manifest maskable 512, Android ground 432, Android one colour 432. Captions stand under the tiles only, plain, at the size of `fine` (26 px), no plates; the sheet has no head.
- iPad, 1024 by 768 pt: none. An icon is not a device screen (the plan's row `Kit swatch and app icon`: `No device screen cuts for these two references`).
- Sideways phone, 852 by 393 pt: none.
- Upright phone, 393 by 852 pt: none.

At 125% and 150% Text size nothing on the sheet grows. The name under the icon is the system's label and keeps its 100% size (ruling 6): its two home grounds are 246 by 137 at the three sizes, and but for the line that names the Text size the layout at 125% and at 150% is the layout at 100% (MEASURED by me, 9:34 PM MT, Dec 1, 2026). Until that cure the name grew and the grounds with it: 246, 284.5 and 323 wide, as round 2's pictures show. The captions are the sheet's own and do not grow. MEASURED by me on the layout built at the three sizes, 1:16 PM MT, after the kit switch: the sheet lays no kit piece, so the switch changes nothing on it. The same three widths stand in round 2's layouts; the cure of ruling 6 came after them.

Pins: none. A proof sheet is no view of the game; nothing of it lies over the live field (P2C-151 (c)).

## Rulings that hold

1. P2C-62 (g). The app icon sheet is a proof sheet of the export files, not a view of the game. The safe rings on the three cuts, the name under the icon on the two home grounds and the old rounded tile left out stand. Its ground is the library's plain sheet ground (`w.backdrop(S, plain=True)`, the fourth stamp). The six export files not in the art (App Store 1024, Play 512, the two manifest 512, Android ground 432, Android one colour 432) go on the art order.
2. Part 2, `results_lessons.md`, `app_icon 10`. The exports the board shows and the first sheet lacked are added: App Store 1024, the Android ground and one-colour layers, Play 512, the two 512 manifest files, and the icon at 60 and 32 px on `#0E0E10` and on `#F2F2F7`; those the art does not hold stand as listed placeholders. The one-colour layer cannot be made from the master by a layout.
3. `game-plan/SCREENS-menus.md`, `### UI9-4: chosen app icon` (named by block `app_icon 10`). The master is an opaque full square with no rounded mask, border or shadow; every size, share and colour of an export on the sheet is that section's. The two home grounds and the 60 and 32 px sizes are the board's (UI55-1_c).
4. P2C-161 (a), (b). What is read lies whole inside the design box, which on the computer is the whole canvas. No kit piece is drawn on this sheet: the kit switch changed nothing of it (seen by me in the picture).
5. P2C-143 (c), the clerk's sheet item 85. `the six export files go on the art order`: one line on the art order, the lead's to write. Until the files exist the six boxes stand as listed placeholders.
6. The lead's mail of 9:31 PM MT, Dec 1, 2026: `The name under the icon is the system's label, so it never takes the game's Text size.` `menu.app.name` is laid with the library's `w.text(..., scales=False)` and measured on `shapes.at(S, 1)`: it keeps the size of `fine` at 100% at every Text size, and the element says `"scales": false`, which the text count reads. I took this way and not `make.py`'s moment key `'text_scale'`: that key names 1.25 or 1.5 alone and cannot hold a sheet at 100%.

## Moments and counts

MEASURED by me. One moment (`icon`), one canvas: 1 layout a Text size (not four: see Arrangement).

- Drawn (pass 2, round 2): by the farm, from the snapshot of 8:10:00 PM MT, Tue Dec 1, 2026 (STATED in `lead/farm/TO-WRITERS-round2.md`: release 4 of the compose tool, the library's twenty-second stamp; this module's md5 at the snapshot, 9474ed9ce9e2015d2a7dc52aad9e3e1b, in `lead/farm/r2/screens_md5.tsv`; the module was changed after it, ruling 6, and is ae3c9cd099d4ddc001902585cf81fd91 now). The layout at 100%, 125% and 150%: 3 pictures, in `out/app_icon/` since 8:22 PM, 8:32 PM and 8:42 PM MT (the files' times). The 3 measures files say PASS, 0 misses. All 3 opened by me on the sheets `r2_icon_t100_t125.jpg` and `r2_icon_t150.jpg` in this folder (made 8:38 and 8:43 PM MT): no fault by sight. On this machine pass 2 drew nothing of this sheet that is kept.
- Counted without render, with `nice`: on the live tree at 8:55 PM MT, Tue Dec 1, 2026 (clock read), which is younger than the snapshot in `dk/measure.py` (8:12 PM), `dk/strings.py` (8:23 PM), `make.py` (8:45 PM) and `dk/hud.py` (8:51 PM MT; the files' times). At 100%, 125% and 150%: lint PASS; longest strings, 0 misses on 1 layout; each of the 3 layout files was equal to round 2's (`lead/farm/r2/layouts/`) by `cmp`.
- Counted again without render, with `nice`, after the label's cure (ruling 6), 9:34 PM MT, Tue Dec 1, 2026 (clock read): at 100%, 125% and 150% lint PASS; longest strings, 0 misses on 1 layout (18 texts). Against round 2's layout at 100% two elements differ, the two names, by `"scales": false` alone. Drawn since, on round 3 (the Drawn line of round 3).
- Counted without render, with `nice`, for round 3, 11:44 PM MT, Tue Dec 1, 2026, on the library's twenty-third stamp and release 5 of the tool, and again at 12:53 AM MT, Wed Dec 2, 2026 (clock read), on stamp 23B (`dk/widgets.py` 9537e3225eba1e5a1b035a44063fa649: the head under a crest by its ink): both times at 100%, 125% and 150% lint PASS; longest strings, 0 misses; no `FOOT ROSE`, no `NOT BOTH`. The figures after this are stamp 23B's. Drawn since, on round 3: the next line. The module is as counted at 9:34 PM MT (md5 ae3c9cd099d4ddc001902585cf81fd91); nothing of either stamp moves this sheet.
- Drawn (round 3): by the farm, from the snapshot of 1:09:12 AM MT, Wed Dec 2, 2026 (STATED in `lead/farm/TO-WRITERS-round3-read.md`: release 5 of the compose tool, stamp 23B, the text tools as frozen; this module's md5 at the snapshot, in `lead/farm/r3/screens_md5.tsv`, is its md5 now, MEASURED). The layout at 100%, 125% and 150%: 3 pictures, in `out/app_icon/` since 1:20, 1:29 and 1:37 AM MT (the files' times); they stand in place of round 2's, under the same names. The 3 measures files say PASS, 0 misses (MEASURED, 1:56 AM MT). All 3 opened by me between 1:56 and 2:04 AM MT on sheets under `/tmp`, deleted when read (the disk is short: no sheet is kept). Seen: the name under the icon stands at its 100% size on both grounds at the three sizes (ruling 6); the three pictures look alike, and opened as pixels no pixel of the three differs (MEASURED; not a compare of the files' bytes). No fault by sight.
- Counted without render, with `nice`, for round 4, 5:01 AM MT, Wed Dec 2, 2026 (clock read), on the live tree of the lead's mail `round 4 loaded` (5:00 AM MT: the text tools' round 4 pair, `dk/measure.py` 934a860806393c29b8ac3b006636653d and `dk/strings.py` dc9c1034570dea68cb40622561c07cd8; release 6, `compose.py` 81d9ebdc95243f123d00176288e94449; stamp 24, `dk/widgets.py` 7af3e65ecf999b474d2fa258ce032ff0; md5s MEASURED by me at 5:00 AM MT): at 100%, 125% and 150% lint PASS; longest strings, 0 misses; no `STUD AIR`, no `LABEL ROSE`, no `LABEL AT FOOT`, no `FOOT ROSE`, no `NOT BOTH`. The module holds no place, no bring and no foot cure of its own, so none came out. The module is as at round 3's snapshot (md5 ae3c9cd099d4ddc001902585cf81fd91); each of the 3 layout files is equal to round 3's by `cmp`. Drawn since, on round 4: the Drawn line of round 4. Counted again at 5:54 AM MT on stamp 24b (`dk/widgets.py` 10f080cfdd97033f5eb3c7c7d18baaab, live at the snapshot of 5:48:58 AM MT, STATED in the lead's mail of 5:53 AM MT): the same, and each layout file at 100% equal by `cmp` to the count on stamp 24. The snapshot took this module at the md5 above (the same mail).
- Drawn (round 4, the last drawing round): by the farm, from the snapshot of 5:48:58 AM MT, Wed Dec 2, 2026 (STATED in the lead's mail of 5:53 AM MT: stamp 24b; release 6 of the compose tool and the text tools' round 4 pair as in `lead/farm/TO-WRITERS-round4.md`; this module's md5 at the snapshot, in `lead/farm/r4/screens_md5.tsv`, is its md5 now, MEASURED). The layout at 100%, 125% and 150%: 3 pictures, in `out/app_icon/` since 6:00, 6:13 and 6:24 AM MT (the files' times); they stand in place of round 3's, under the same names. The 3 measures files say PASS, 0 misses (MEASURED, 6:27 AM MT). All 3 opened by me between 6:27 and 6:33 AM MT (clock read) on sheets under `/tmp`, at sizes where a word of 11 pt reads, deleted when read. Seen at full size: the master, the three cuts with their rings, the small sizes, the name under the icon at its 100% size on both grounds at the three sizes (ruling 6), the six marked boxes with their captions; the three pictures look alike. No fault by sight.
- The layout file stands at 100%.

## Stand-ins

| What | Where | What stands in | Ends with | Ruling |
| --- | --- | --- | --- | --- |
| Six export files: App Store 1024, Play 512, Manifest any 512, Manifest maskable 512, Android ground 432, Android one colour 432 | `icon`, the foot row | A marked box each, at one sixth of its file | The art order, not the kit: `KIT-REDRAW-ORDER.md` carries no entry for them; `the six export files go on the art order` (sheet item 85, taken by P2C-143 (c)) | P2C-62 (g); P2C-143 (c) |

## Open

None.

## Plan facts replaced

LR510-01 (the pointer line).

## Known items

None.
