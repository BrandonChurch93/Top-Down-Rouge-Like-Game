# The cutter's list of Mail 29, field by field, against the K measure build

Written by the look DIFF collator at 8:08 PM MT, Tue Dec 1, 2026 (clock read), on Project Planner's mail of 8:06 PM MT. The cutter's words are in `research/round7/lead/mail/in/REF-CHAT-mail29-dec1-received-805pm.txt`. The build read here is the one of 7:59 PM MT on the live set, at `research/round7/compose/list/k_measure/`. Counts are MEASURED by that run. Nothing is decided here.

Three states:
- HOLDS: the build has the field today.
- CAN HOLD: not there today; it can be made from the measures files, the layout files, `parts/parts.json` and arithmetic, with no change to `compose.py`.
- NEEDS THE TOOL: `compose.py` must emit something it does not emit.

## Ugly first

- `bar.boss.dread` (K17, the Dread frame after load 3) is laid by `unit_run()` since release 4 (its key `unit` is 256). The 7:59 PM build works its 48 cases out as a plain run (two ends cross-faded, or mirrored and repeated). That is wrong for this piece. I am correcting it from the arithmetic of `unit_run()`: whole studs, their middles, the fades between pieces of rail, nothing mirrored.
- Every seam, fold and repeat position in the build is arithmetic from `plate()` and `frame()`, not a reading of the lay. The lay itself is not on disk (see item 1).
- The composed picture is WebP at quality 92 (MEASURED in `compose.py`: the save call). It is lossy, and Project Planner MEASURED two pictures from one layout differing by up to 29 in a channel. A pixel-exact reading of a seam cannot rest on it.

## Item 1

| Field | State | Note |
|---|---|---|
| screen and state | HOLDS | module, moment, and the screen as the measures file words it |
| shape | HOLDS | its word, its name in the tool, its size in pt and px |
| Text size | HOLDS | percent and `text_scale` |
| paired drawn W and H, pt and px | HOLDS | one draw, both numbers its own; px is the raster as `compose.py` rounds it (pt times device scale, rounded, at least 1) |
| device scale | HOLDS | px per pt |
| layout origin | HOLDS where the element is known | UNKNOWN in 526 of 1,284 cases on the live set. CAN HOLD more from round 2's layout files per Text size; how many stay UNKNOWN is UNKNOWN until round 2 is read |
| the 1 to 1 RGBA lay of the piece, before ink and glow | NEEDS THE TOOL | MEASURED in `compose.py`: `plate()` and `frame()` write each lay as a PNG into the run's temp folder (`_save`), and the run removes that folder when it ends. My tool lays a plain plate or frame again in memory for the three proofs; that is my copy of the arithmetic, not the tool's lay, and it does not cover `way` 3, `unit`, `face_from`, tint, ink or the no-rivets stand-ins |
| the full composed picture, its path | HOLDS where the picture is on disk | 5 pictures owed on the live set |
| SHA-256 | CAN HOLD | today: md5 of the kit picture on every line, md5 of the composed picture only on lines with a cut. SHA-256 of the kit picture, the composed picture, the layout file, the measures file and each cut can be added. The lay's SHA-256 comes with the lay |
| real extrema | HOLDS, not whole | 144 of 321 cells are not whole: their measures files name only the narrowest and the widest draw of more than two. CAN HOLD more from round 2's layout files |
| ties | HOLDS | `k_ties.tsv`: every draw that ties at a bound, the named one marked; where the element is UNKNOWN the line names the layout only |

## Item 2

| Field | State | Note |
|---|---|---|
| axis of each seam | CAN HOLD | today in words inside the column `case: laid` (x for a plate; x and y for a frame). As a field of its own in a new file, one line per seam of a case |
| the boundary pixel pair on the laid raster | CAN HOLD by arithmetic for a cap seam and a corner seam; NEEDS THE TOOL for the pair as laid | a cap or corner seam falls on a whole px (seam at x n: columns n minus 1 and n). A cross-fade is a half-open interval of columns, not a pair. A fold of a repeated run falls at a fraction of a px inside one resample: the nearest pair can be named, the true pair is the tool's to emit |
| half-open valid row spans | NEEDS THE TOOL | the rows where the lay is solid on both sides of the seam are read from the lay's alpha. By arithmetic I hold only the whole height of a plate, or the band of a frame |
| half-open reference intervals of the same run | CAN HOLD as column intervals | the columns between two neighbours among seam, fold and fade; on the valid rows only once the lay exists |
| joins and mirrors marked for exclusion | CAN HOLD | today in words. As a kind on each line: cap seam, corner seam, fold (mirror), cross-fade (join), `way` 1 mirror, unit fade, `none laid` |
| true joins apart from `none laid` | CAN HOLD | today a `way` 3 middle reads `no fold, no repeat` and its two seams stand as seams at x cap and x width minus cap. Changed to the cutter's distinction: the two are laid joins (hard, no fade: MEASURED in `compose.py`, the caps are pasted and the generated run is pasted between them); the middle is `none laid` |

## Item 4

| Field | State | Note |
|---|---|---|
| source paths and hashes | HOLDS path, size, md5 | SHA-256: CAN HOLD |
| native cuts | HOLDS | caps or slice, run, well and every other key of `parts.json`, in the kit picture's own px |
| laid cap, run, fold and repeat mapping | HOLDS in words; CAN HOLD as fields | for plates (the run's two ends, mirrored and repeated, shorter than its caps, `way` 1) and frames: the picture's interval and the raster's interval of each segment. NEEDS THE TOOL: `way` 3 (a generated run has no interval of the picture; item 3), `face_from`, and the pieces changed by code (no rivets, tint, ink) |
| pixel coordinate convention | CAN HOLD | today: px of the raster from the left or the top of the element. To be said in the head: column 0 is the element's left column; a seam at x n lies between column n minus 1 and column n; every interval is half-open; a px of the composed picture is the origin px plus the raster px where the origin is on whole px |
| what is not sampled | CAN HOLD from the layouts and arithmetic; NEEDS THE TOOL for the rest | from the layouts: an origin or a size not on whole px (the browser resamples the lay), a clip that cuts the draw, a turned or flipped draw, `amount`, a dim layer over it, how many elements are painted over it. From arithmetic: a cap or corner seam is hard (each part is resampled from its own box); a fold lies inside one LANCZOS resample, so the columns within its reach mix across the fold. NEEDS THE TOOL: the reach as laid, and any exact reading at all, since the composed picture is lossy |
