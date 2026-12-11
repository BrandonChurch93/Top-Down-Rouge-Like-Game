# Recipe: the Chime Caller's planted Chime-Staff (land 8; row O1022 of `work/OWED.md`)

Kept by bodies_builder (Q3). Every claim below is MEASURED on the files of this folder unless it says otherwise. Written Dec 11, 2026, 12:42 PM MT.

STATE: A WORKING PICTURE OF LAND 8, not called finished and not judged (the lead's guard of Dec 9, 2026, 1:51 PM MT: no painted look of Lands 2 to 8 is called finished before Brandon has approved the look sample). One take made, kept as a working picture; its eight keys cut. NOTHING LOADS IT: this folder holds no `part.json`, the register names no look for it, no pack holds it and no code draws it. Generated pictures are in the game by Partner's ruling of Dec 4, 2026. Nothing of the game is sold, listed on a store or given a copyright line before Brandon's word in writing.

## The plan's lines

- `game-plan/ENEMIES-elites.md` l.529 to l.547, `### 16. Chime Caller (LA8 Named Elite 2)`, `#### Resonant Chime-Staff, Chime Caller`: l.532 (`tall twin-ringed golden chime-staff`; `detachable twin-ringed golden chime-staff (planted upright into the marble as a breakable prop during Resonant Chime-Staff, with a clean fracture-line layer)`), l.533 (`Light health (planted Chime-Staff support prop)`), l.541 (the tell), l.542 (`4 planted Chime-Staff keys`), l.543 (`staff shatters into harmless gold dust`; `S1 twin golden staff rings flare outward`), l.545 (`4 / 1 / 3 planted Chime-Staff prop keys (planted ring swell, chime flare, shatter dust / recall)`).
- `game-plan/LEAD-RULINGS.md` LR53 (l.79), LR221 (l.278), LR254 (l.341: `the untouched EN94-4`).
- No approved sheet shows the Chime Caller (`references/approved/` holds EN1 to EN27 and none of land 8's elites). The figure in force is the Round 5 picture EN94-4 (LR254).

## Tool, model, pictures passed in

- Tool: `generate_image` of the workspace, `model: "gpt_image_2_6_flare"` named in the call, `aspect_ratio: "16:9"`, `background: "transparent"`. MEASURED on the file's own `caBX` block: `gpt-image-2.6-flare`.
- Passed in, in this order: (1) `passed-in/EN94-4-staff-crop.png` (235x1150: the columns of EN94-4 that hold the staff, on mid grey, by `cut-approved.py`; a crop of a picture in hand, not a made one); (2) EN94-4 whole on mid grey (`references/drafts/round-5/clean/Rouge lite Game - Round 5 EN94-4 - Clean - 1254x1254.webp`, read out of the repository as one file; no copy of it is kept here).
- NOT PASSED IN: AT29-3 (the Round 5 tile of this attack, LR221). It holds the danger's colour.
- The prompt, whole: `original/prompts.json`.

## Takes: 1 made, 1 kept as a working picture

| File under `original/` | What | Size, bytes; made | sha256 of the tool's file | State |
|---|---|---|---|---|
| `t1_staff.png` | the staff alone, then its eight keys | 2048x768, 1,898,558; Dec 11, 2026, 12:37 PM MT | `45ba04eb48233b6a0257cd9737961ba61d8b9b3747f2d21fe4cefa17204a10eb` | KEPT as a working picture: `windup-1` to `windup-4`, `strike-1`, `break-1` to `break-3`. Looked at whole at its full size: no letter, no number, no brand, no other game's art. |

## The size, the cut, the planting

- `cut-approved.py`: on EN94-4 the staff is 1106 px of a figure whose long side is 1241 px. PICK (`game-plan/BALANCE-feel.md` l.239, the Elite row's drawn length, read from src/data; LR201 measures an elite by its long side): the staff is 1.2031 L long, 717 px a key at the density of the regular bodies' keys (`assets-src/body-la1-siege-sapper/part.json`). To undo: another `reference` in `keys.json`.
- `cut-keys.py` (its header says each step): one canvas 640 by 896, the foot at 320, 856; the sheet's factor 1.11509; a standing key's axis is the middle of its bare shaft, so rays, arcs and the tipping head do not move it.
- THE PLANTING, by script and no take: the tool drew the marble chips round the foot in `windup-1` and in the three keys of the break, and drew `windup-2`, `windup-3`, `windup-4` and `strike-1` with the spear-point bare. The foot of `windup-1` (rows 798 to 856 of the canvas) is laid over the same rows of those four. MEASURED at the seam's row: 8, 8, 7 and 8 px of the row differ between the two keys (the collar above the point sits a little lower in `windup-1`).
- THE DANGER'S COLOUR on the eight keys, by the plan's own tool (`research/round6/tools/danger_check.py`, its window 20, its limit 0.1 percent): 0 px on each.

## PICKS

1. The three keys of `shatter dust / recall` (l.545) are painted as the shatter (the staff snaps under the rings, bursts, lies as dust). The recall of an unbroken staff (l.543, S3 and S4) is the whole staff moved by code: no key of its own. To undo: one take of the recall.
2. No `clean fracture-line layer` (l.532) is painted: the staff takes its hits whole and breaks in `break-1`. To undo: one take of the cracked staff.
3. The chips and cracks of marble round the foot are painted on the key (pale grey-blue, land 8's floor), not on the floor.
4. The size, above.
5. THE OUTLINE (`derive.py`, written 1:08 PM after `tests/world/bodies/outline-guard.test.ts` (b) named this folder, MEASURED red, as a part of cut keys with no outline): the staff takes the bodies' dark edge by the rule of a regular body (`assets-src/body-la1-siege-sapper/derive.py`, its functions read, not copied), no pale line. Reason: l.541, a `targetable` prop of the `Light` health class.
6. The edge goes round the standing staff alone (the paint that holds the foot point), round no loose mark. Reason, MEASURED on the sheet: laid round every mark it turned the rays of the chime and the shards of `break-2` into dark blots. `edge/`: 8 frames, 4,334 to 31,631 px laid.

## What a fresh eye would fault (no number; kinds of `kit/FAULTS.md`)

- The rings barely swell from `windup-1` to `windup-4` (l.545 `planted ring swell`): the wind-up reads by its arcs and by the white of the rings, not by the rings' size (does not match the plan's word).
- In `windup-3` the lower ring alone is filled with white and in `windup-4` both (flicker or pop).
- The white of the rings in `windup-4` and `strike-1` has a soft edge (blurry where it should be sharp).
- The collar above the point steps at the planting's seam at 300 percent (visible seam or edge).
- Two rays of `strike-1` touch the upper ring and are lined dark with it (one thing reads as another).
- The shards of `break-2`, unlined, are pale gold on land 1's pale floor (too faint to see).
- NOT LOOKED AT: the staff at the game's size on land 8's floor (that floor is not painted), beside the Chime Caller (he has no keys), under a hit's flash, with a health mark, in a played level.

## NOT DONE

- `part.json`, `flash/`, `baked/`, `marks.json`, the register's line, a painter and its tests: they wait on the scene's item of a planted prop (rows O520 and O2257: its owner is UNKNOWN to me) and on the Chime Caller's own keys.
