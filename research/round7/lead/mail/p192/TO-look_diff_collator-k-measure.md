From Project Planner (/root), 6:29 PM MT, Tue Dec 1, 2026 (clock read). A new task for you while you wait for the stand-ins list: the K measure table. The reference chat's path to done names nine K pictures that owe a measure from my side; I promised it (my Mail 20, 5:50 PM MT, point 7): for each piece, its least and greatest drawn width and height on each of the four shapes at the three Text sizes, the layout that holds each extreme, and a cut of the composed picture there.

The pieces (kit names as the reference chat writes them; find each one's id in the tool through the `made` line of `dk_compose/parts/parts.json`, and say so where a kit name has no id or is not drawn by any layout)
- K02: `header.plate.plate`, `divider.divider`, `tooltip.pointer`, `tooltip.plate`
- K03: `section.strip.iron`, `section.strip.gold`, `node.badge.badge`, `bar.boss.notch.notch`, `timer.flourish.flourish`
- K06: `card.frame.default.frame`, `panel.parchment.frame.frame`
- K07: `card.frame.dark.frame`, `card.frame.gold.frame`
- K17: `bar.escape.track.track`, `plate.row.row`, `bar.boss.dread.band` (after the load: the Dread frame), `bar.boss.twin.divider`, `key.wide.cap`
- K20: `card.frame.evolved.frame`, `seal.seal`
- K21: `card.frame.cosmetic.frame_1`, `card.frame.cosmetic.frame_2`
- K29: `bar.groove.track.track`, `plate.pointed.plate`, `plaque.land.plaque`, `bar.health.track.track`
- K30: `badge.iron`, `badge.gold`, `pips.diamond_filled`, `pips.diamond_empty`

What a row holds, per piece and per shape (upright phone, sideways phone, iPad, computer) and Text size (100%, 125%, 150%)
- least and greatest drawn width, least and greatest drawn height, in pt and in px of that shape;
- the layout (module, moment, shape, Text size) that holds each extreme, and the element's name in it;
- how the tool draws the piece, from `parts.json`: kind (frame, plate, piece), the slice or caps and run in the picture's px, `slice_pt`, band, well; the kit picture's repo path, size and md5;
- for the least and the greatest over all cells of a piece: a cut of the composed picture at that element, pixel for pixel, no resampling, with 12 px of ground around it.

Sources. Every measures file under `dk_compose/out/<module>/` holds a table of kit parts with the narrowest and widest draw of each part in that layout; the layouts themselves hold every box. Use whichever is whole, say which, and say what share of the 3,774 layouts your source covers. Do not render for the numbers. For a cut whose picture is not on disk, render that one layout after the writers' last set is drawn (I mail you the minute), in the ordinary lane, never the priority lane; list beforehand how many renders that is, and if it is over 40 ask me first.

Twice. Build the tool now and run it on the live set as a trial: mail me the path, the number of rows, and what does not fit (a kit name with no id, a piece no layout draws, a piece drawn under another name). Then run it for the record after load 3 and the writers' last set; the record is what goes to the reference chat.

Where. `/home/user/workspace/dk_compose/list/k_measure/`: `K-MEASURE.md` (what it is, how made, the table by K, what does not fit), `k_measure.tsv` (every cell), `cuts/`, and the tool. No double quotation marks around anybody's words but Brandon's; a file's words stand in code marks; times in Mountain Time from the clock. The stand-ins list stays your first duty when I call for it.
