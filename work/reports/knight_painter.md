# knight_painter (Q4, the knight and the Destrier): report, newest on top

## Dec 3, 2026, RIDER 2 (the lead's list of 3:28 AM MT, items a to e, Reduce motion and the narrow gap; branch agent/world-rider)

Start: 2:32 AM MT (the lead's mail). Written at 3:57 AM MT, 85 working minutes in all. Labels as below: MEASURED is what I ran or measured on the files; STATED is what a file of the repo or a mail says; UNKNOWN is said so. Every picture of both folders was generated, by the model `gpt_image_2_6_flare`; whether generated pictures may ship in the game that is sold is open until Brandon names the account's plan.

### What changed, by the lead's list

- (a) The pop at the flip's middle. Found: with `facing_flip_s` at 6 ticks the width was read at the tick's start, so the middle tick laid the whole rider at width 0, a blank tick between the two facings. Mended in `src/world/rider/index.ts`: the width is read at the middle of the tick (5/6, 3/6, 1/6, then the same on the other side), never 0; MEASURED by the test and on the clip's frames of the turn at step 382 (looked at, one by one).
- (a), a second pop, found on the clip and NOT yet gone from it: a turn begun inside an unfinished flip (steps 552 and 555 of my ride) starts from the old facing's full width again, so the rider jumps from a sliver to nearly whole in one tick and the cape and the lance swap sides. The painter holds no memory and the item names one turn only. The painter now reads `sinceBefore` from the item where it is there and takes the second turn up where the first stood (a test holds it: no step larger than a plain flip's, none of no width); today's scene does not give it. REQUEST below.
- (b) The knight's rise and fall. No new take: the one painted key is moved by layers. Each gallop key carries how far he rises from the saddle and how far he leans (`assets-src/rider/rig-marks.json`, `knight.ride`), and the horse's own body now sinks and rises under him (c), so he stands at six different places through a stride; the cape's collar turns with him.
- (c) The stretched keys above the shadow. Each key that stands on a hoof (gallop 2 to 5; both halt keys) now has its own lowest hoof on the standing horse's ground line; the keys in the air (1 and 6) ride at key 2's level with their hooves above it. Before, one drop served all six. `tests/world/rider/keys.test.ts` holds it from `rig.json` (`hoof`, `touch`).
- (d) The halt's cape. A new take, `assets-src/rider/original/t3_cape.png`: the cape painted hanging, three keys, hung by its clasp at the knight's collar and swung a little by the tick; the streaming cape turned down is gone.
- (e) The horse's head and the lance's line. A new take, `assets-src/mount-destrier/original/t2_horse.png`: the same eight keys painted again with the neck forward and low and the head in profile, so that the lance passes above the head as in KN1-1. `t1_horse.png` stays in `original/`, untouched, and is in use no longer. The mane's poll is marked a key; the mane lies further along the crest (`mane.overhang`).
- Reduce motion. STATED by the scene agent (3:44 AM MT): R18 is in SCENE 16 `6c866943`, in trial t24, not on main: under the setting the item carries no `since`. MEASURED on my side only: a test holds that the painter lays the new facing at its full width on the first tick where `since` is absent. Not run against SCENE 16. The edge is a painted frame, steady by its make (`game-plan/BALANCE-feel.md` l.215, last sentence).
- The narrow gap (`game-plan/BALANCE-feel.md` l.214). `assets-src/rider/build-rig.py` now lays no edge on background that is bracketed by paint within two pixels of clearance at the reference scale (a closing by that clearance; the clearance is read from `edge_dark_L`, which the same line gives as those two pixels, so no number is typed). The script stops if an edge fills such a gap, and writes the count a key into `keys/index.json` (`openGapPx`: the horse keys 77 to 272, the hair 204 to 390, the knight 1,537 pixels of the source). Limit: a gap between two layers (the lance over the horse's head) is not seen by a key's own edge.

### Takes (the tripwire's count)

- Made in this rev: 2, both with `model: "gpt_image_2_6_flare"` named in the call, 3:32 AM MT; both kept. `t2_horse.png` sha256 `1a125634b4bdaebc90e4f1c39e57cf33671977f83bf32e615ac07b98393d4827`; `t3_cape.png` sha256 `c3fa6d303f9d8aaec149304d84800a28cf8b59bdc8abcf80b9dbeb63c3e0c789`. MEASURED on each file's `caBX` block: `gpt-image-2.6-flare`. Both looked at whole at their full size, half by half: no letter, no number.
- In all: 7 made. `mount-destrier` 4 of 12 (4 kept in whole or in part; `t1_horse.png` out of use since `t2`); `rider` 3 of 12 (3 kept in whole or in part). The planned technique (layers, `kit/03-METHOD.md` l.96) holds; no fallback.
- Passed in on these two, beside the three approved pictures of every take: my own kept sheet of this build (`t1_horse.png` for the horse, `t1_rider.png` for the cape), so that the tool paints the same horse and cloth again. No rejected direction.

### MEASURED

- Whole `npm test` (the plan's values check, `tsc --noEmit`, the replays, then vitest), started 3:49 AM MT and ended 3:57 AM MT on the working tree over the merge `d9403f4` (it holds main `1f6cef35`, T23): exit 0; 239 files: 238 passed, 0 failed, 1 skipped; 3,260 tests: 3,218 passed, 0 failed, 42 skipped. `tsc --noEmit` clean (run inside it and alone).
- `npm run build`, right after it on the same tree: exit 0; `dist/` holds 703 files, 18,233,357 bytes; 0 paths that are not relative, 0 outside addresses.
- After that run the tree changed only in the two `RECIPE.md` (words added; `tests/world/rider/keys.test.ts` reads them), `assets-src/rider/flip-proof.py`, `assets-src/rider/proof/` and this report; the two files of `tests/world/rider/` were run again after it: 2 files, 22 passed, 0 failed (painter 17, keys 5).
- The proof's stills and clip were made 3:44 to 3:47 AM MT on the merge `d9403f4` with the pack built by `npm run art -- --out out/work/rider/assets` (exit 0; `out/` is not committed); the painter's reading of `sinceBefore` came after them and changes no picture while the scene does not give the field.
- On the clip: the plain turn (step 382) lays widths 5/6, 3/6, 1/6 and the same on the other side, no blank tick (looked at, tick by tick); the hit at step 348 lays the white shape for 12 ticks; the turn at 555 inside the flip of 552 jumps (the fault above).

### Proof (all in `assets-src/rider/proof/`, made again on this rev by the same scripts)

- `Dusk Knight - Rider keys beside KN1-1 and MO1-1 - 3600x1900.png`.
- Four sheets `Dusk Knight - Rider in the level beside KN1 and SC1, <window> - ...png` and the four stills they hold; `Dusk Knight - Rider at 100 and 400 percent beside KN1-1 - 2472x672.png`; the clip `Dusk Knight - Rider gallop turn and hit, own ride of la1-1-none-seed-0 steps 331 to 630 - 1920x1080.mp4`.
- Still my own ride of the same rider and seed (said on each sheet): the committed replay is of the data set `c6ca5081`, and RIDE T22 is not landed (the lead, 3:45 AM MT).

### What a fresh eye would fault (by the kinds of `kit/FAULTS.md`; no picture gets a number)

- Flicker or pop: the second turn inside a flip (above), until the scene names the turn before. The cut from the streaming cape to the hanging one on the tick he stops.
- Does not match the approved picture: the mane and the tail are thinner than KN1-1's; the lance shows its butt knob; at the game's size the lance reads pale (the plan's widths, kept by the lead's word).
- One thing reads as another: on a hit the whole rider is a flat white shape for as long as the scene's flag stands, 12 ticks on the clip (MEASURED on its frames from step 348): the painted knight is gone for that long. The flag's length is the scene's; the shape's strength is mine and is laid whole. Not changed in this rev.
- Motion that stutters: the body's fall on gallop key 3 is the largest step between two keys. The knight's rise and lean are a shift of one painted key; his arm and leg do not give.
- At a halt the hanging cape covers the croup and the saddle cloth's rear emblem.

### REQUEST (one line for `kit/REQUESTS.md`, of the scene)

- The rider's item carries `sinceBefore`: the tick of his facing change before `since`, absent where there is none and under Reduce motion; so that a turn begun inside an unfinished flip starts where the flip stood (the painter reads it already; `tests/world/rider/painter.test.ts`).

### NOT DONE

- The stills on RIDE's replay (waits on its landing). The proof of the contrast pass of l.216 (`research/round6/tools/mount_proof.py`). The second halt key's legs. A fall of the cape between gallop and halt.

## Dec 3, 2026, RIDER KEYS and RIDER (the knight on the Destrier, painted in layers and moved; branch agent/world-rider)

Start: 2:32 AM MT (the lead's mail). Written at 3:25 AM MT, 53 working minutes. Labels: MEASURED is what I ran or measured on the files; STATED is what a file of the repo or a mail says; UNKNOWN is said so. Built to MO1-1, which `kit/02-SUBJECT.md` marks "to confirm" (STATED, the lead's mail).

### What the rev holds

- `assets-src/mount-destrier/`: the Destrier. `original/` the tool's three sheets, bytes untouched; `keys/` 14 keys (`horse-gallop-1` to `-6`, `horse-halt-1`, `-2`, with saddle, cloth and bridle and with no mane and no tail; `mane-1` to `-3`; `tail-1` to `-3`), `edge/` the outline pair of each, `flash/` its white shape, `part.json`, `marks.json`, `prompts/`, `passed-in/`, `RECIPE.md`.
- `assets-src/rider/`: the knight. `original/` the tool's two sheets; `keys/` `knight` (body, lance and plume, one key) and `cape-1` to `-3`; `edge/knight.png` (the cape wears no edge of its own: its own painted line, and it lies under the knight); `flash/`; `part.json`, `marks.json`, `prompts/`, `passed-in/`, `RECIPE.md`. The scripts of both parts stand here, since the layers join: `rig-marks.json` (the painter's marks on the sheets), `build-rig.py` (cuts, scales, edges, anchors, writes both `part.json` and `src/world/rider/rig.json`), `rigdraw.py`, `proof.py`, `level-proof.py`.
- `src/world/rider/index.ts`: the painter. Order: contact shadow, tail, horse, mane, cape, knight; each layer but the cape with its outline pair; on the flash flag the white shape of every layer over it. `installRider()` names it once for the pack `common`, kind `rider`, every look and form; safe twice; loads nothing. `rig.json` is made by the script, never by hand.
- `src/world/rider/dev/`: `level.html`, `level.ts`, `proof.mjs`: the build's scene on the build's render path, the rules stepped by a replay's inputs, the world entered by the app's door (`install`) after `installRider()`. No part of the built site.
- `tests/world/rider/`: `painter.test.ts` (14), `keys.test.ts` (3).
- `ASSETS.md`: 6 rows added at the end of Pictures (the five sheets of the tool and the made keys), each saying generated and by which model.
- Merged, never rebased: main `fa0ae7a1` (T22) and before it `d8ad8b5b` (BATCH 1), `origin/agent/scene 04e1d05c` (R9: the rider's `speed`, `hitAt`, `angle`, `since`), `origin/agent/world-sheets` (PACK), `origin/agent/capture`.

### How it moves (all by the tick of the rules, `sink.now`; no memory, no clock of the machine, no Math.random)

- Gallop: the six horse keys in turn at the regulars' Sprint pose rate (PICK, `src/world/rider/index.ts` l.61); the mane, the tail and the cape step there and back over their three keys. The rider's speed chooses between gallop and halt (0 is a halt; absent is a gallop); the rate does not follow the speed, since a rate that followed a changing speed would need memory.
- Halt: the two halt keys at the regulars' idle rate; the tail and the cape are turned down about their roots and swing a little, so a halt is never a still picture (a test holds it against `hold_still_max_s`).
- Turn: `facing_flip_s`, a squash flip from the item's `since`: the width runs from the old facing through nothing to the new.
- Hit: thrown `rider_hit_recoil_L` along the item's `angle` from `hitAt`, back in place over `rider_hit_recoil_s`; the shadow stays on his place. The flash is the scene's flag (its length is the scene's).
- No health: the first halt key, still, at the contour's share of alpha (PICK, l.72).
- Edge and shadow: the widths and colours of `game-plan/BALANCE-feel.md` l.212 to l.216, read by name from `src/world/bodies/plan-lines.json`. On a fine tip (the lance, hairs of plume and tail) the ivory companion stands in the allowed outer strip and the dark inside, as l.215 rules.

### MEASURED

- Whole `npm test` (the plan's values check, `tsc --noEmit`, then vitest), started 3:16 AM MT on the merge `642b597` (it holds main `fa0ae7a1`) with the proof script's scan in the working tree: exit 0; 238 files: 237 passed, 0 failed, 1 skipped; 3,251 tests: 3,209 passed, 0 failed, 42 skipped; 475.75 s. `tsc`: clean (the test's second step). Mine in it: `tests/world/rider/keys.test.ts` 3 passed, `painter.test.ts` 14 passed.
- `npm run build`, right after it on the same tree: exit 0; `dist/` holds 703 files, 17,662,284 bytes; 0 paths that are not relative, 0 outside addresses.
- After that run the tree changed only in `assets-src/rider/level-proof.py`, `assets-src/rider/proof/` and this report (no file a test or the build reads); the two files of `tests/world/rider/` were run again on the committed rev (the mail gives the count).
- `npm run art -- --out out/work/rider/assets` (the pack for my proof, never committed): packed; `common` holds my frames.
- The level proof, `node src/world/rider/dev/proof.mjs --clip 330 --seconds 5 --still 1900` then `python3 assets-src/rider/level-proof.py`, on the merged tree, Chromium 159.0.8154.6, software (SwiftShader):

| Window | Step | Tick of the rules | Enemies in the field | Pictures laid | Parts laid | px a L | Field | Stand-ins laid, before -> after |
|---|---|---|---|---|---|---|---|---|
| wide screen 1920x1080 | 1900 | 1246 | 10 | 135 | 174 | 80.00 | the replay's (24.00 x 13.50 L) | 25 -> 22 |
| iPad 2048x1536 | 1900 | 1435 | 11 | 141 | 179 | 98.53 | the window's own (viewOf) (20.78 x 15.59 L) | 25 -> 22 |
| upright phone 1179x2556 | 1900 | 1418 | 13 | 150 | 185 | 96.44 | the window's own (viewOf) (12.23 x 26.50 L) | 25 -> 22 |
| sideways phone 2556x1179 | 1900 | 1158 | 12 | 149 | 181 | 96.44 | the window's own (viewOf) (26.50 x 12.23 L) | 25 -> 22 |

- In every window the world stood ready with no fault, `installRider()` named 1 painter, and `level.rider` is no longer laid (the script fails if it is). The three stand-ins that went are the rider's.
- OWN RIDE, NOT THE COMMITTED REPLAY PLAYED BACK (the lead's ruling of 3:15 AM MT): `replays/la1-1-none-seed-0.json` is of the data set `c6ca5081`, the tree's is `eaac330b`, so the build's player refuses it. The dev page takes the replay's rider (`mount_destrier`), its seed (0), its level and its inputs, and steps them on this tree's rules. It is therefore not the ride the file recorded; each window's sheet says so in a line under the still, and the file names say "own ride". The wide window plays in the replay's field; the three others in their own (`viewOf`), so their ticks and enemies differ from the wide one's at the same step.
- The clip: steps 331 to 630 of that ride, 300 pictures at 60 a second, 1920x1080, h264, 5,361,615 bytes, sha256 `9e37f3b7f501e144...`; hits at steps 348, 585; turns at 382, 459, 465, 552, 555, 564. Looked at by me in eight frames cut from it: at the hit the white shape of every layer, the rider thrown off his shadow and back; at the turn the squash through nothing. An earlier making of the same clip on the tree before T22 gave the same bytes twice (deterministic there; on this tree made once).
- Looked at whole by me: the keys picture, the 100 % and 400 % sheet, the sheets of the four windows (the line of words under each read at its full size on the upright phone's).

### Proof (all under `assets-src/rider/proof/`)

- `Dusk Knight - Rider keys beside KN1-1 and MO1-1 - 3600x1900.png`: row 1 KN1-1, the rig at a gallop, MO1-1's Destrier, the rig at a halt, all at KN1-1's size; row 2 the eight keys of the horse with the knight on; row 3 the loose layers; row 4 the game's size (80 px a L) with edge and shadow, and one at 100 % and 400 %.
- `Dusk Knight - Rider in the level beside KN1 and SC1, <window> - WxH.png`, four: the still of the level at the window's pixels, KN1 and SC1 at their own pixels beside it, the line of words under it.
- `Dusk Knight - Rider in the level, own ride of la1-1-none-seed-0 step 1900 <window> - WxH.png`, four: the stills alone.
- `Dusk Knight - Rider at 100 and 400 percent beside KN1-1 - 2472x672.png`: the rider cut from the wide still at 100 %, KN1-1 at the same px a L, the cut at 400 % (each pixel four times), KN1-1 at four times.
- `Dusk Knight - Rider gallop turn and hit, own ride of la1-1-none-seed-0 steps 331 to 630 - 1920x1080.mp4`, and `level.json` (what the script measured).

### Takes (the count the tripwire asks; each named its model in the call)

| Piece | Takes made | Kept | Model | What |
|---|---|---|---|---|
| `mount-destrier` | 3 | 3 | `gpt_image_2_6_flare` | t1_horse (8 horses: kept whole); t1_manetail (its tails kept; its manes read as a bird's head with an ear, not in use); t2_mane (hair alone as a band: kept) |
| `rider` | 2 | 2 | `gpt_image_2_6_flare` | t1_rider (its three capes kept; its knight crouched with the shin thrown back, not in use); t2_rider (the knight alone, upright, lance whole: kept) |

5 takes, 2:36 to 2:44 AM MT; 3 and 2 of the 12 a piece. The planned technique (layers, `kit/03-METHOD.md` l.96) held: no fallback. Passed in on every take: KN1-1 (the left figure cut off its sheet, and the sheet whole) and MO1-1's Destrier cut off its sheet; nothing rejected. Every take was looked at whole at its full size: no letter, no number. Each original still carries the tool's content credentials block (MEASURED at the time of the take: the caBX chunk names `gpt-image-2.6-flare`).

### What a fresh eye would fault (by the kinds of `kit/FAULTS.md`; no picture gets a number)

- Does not match the approved picture: the horse carries its head higher and turned more toward the viewer than KN1-1, whose neck reaches forward in profile; the mane and the tail are thinner than the approved bushy ones; the knight sits more upright, and his lance lies above the horse's head where the approved one crosses it lower; the lance shows its butt knob behind the elbow.
- Does not match the approved picture, at the game's size: the outline pair takes much of the lance, which reads pale more than red; KN1-1 and SC1 show the rider with no pale line round him, so he reads lighter and thinner than theirs. The widths are the plan's (LR323), the same as on every body.
- Motion that stutters or floats: one key of the knight, so his body does not rise and fall with the stride; in the stretched gallop keys all four hooves are off the ground and the horse stands above its shadow; key 5 and key 6 of the gallop are close; the two halt keys differ by the head alone.
- One thing reads as another: at a halt the cape is the streaming cape turned down, so its sunburst stands tilted; it is not a painted hanging cape.
- Flicker or pop: the turn is a squash through nothing, as the plan rules; the cape and the lance swap sides in one tick at its middle.
- Visible seam or edge: where the cape meets the shoulder its upper line is hard; the mane lies on the neck as a band.
- Not judged by me: the six places of a mount (LR112, LR225), the measure of LR322 and LR323 on the floor, the rider in the densest view of the land.

### PICKS (9, each with the plan's or the kit's file and line where it stands)

- `assets-src/mount-destrier/RECIPE.md`, PICKS (4): layers; 323 px of the sheet are 1 L; one ground anchor for the eight horse keys; six gallop, two halt, three mane, three tail keys.
- `assets-src/rider/RECIPE.md`, PICKS (3): layers (knight and lance one key, the cape three); 924.7 px are 1 L; the hanging tail and cape at a halt.
- `src/world/rider/index.ts` l.61 (the gallop's and the halt's pose rates) and l.72 (the alpha of a rider at no health).
- Besides, in the dev page only (`src/world/rider/dev/level.ts`, `load`): which field a window plays the replay's inputs in.

### NOT DONE

- Reduce Motion's crisp instant flip (`game-plan/BALANCE-feel.md` l.178): the item does not say the setting. Asked of the lead for `kit/REQUESTS.md` in the RIDER mail.
- The plan's line on narrow gaps (no dark in ground bracketed by paint within two pixels, l.214): the edge may close the gap between two legs at the game's size.
- An armour look or a dye as a layer (`kit/03-METHOD.md` l.96), the other mounts, the mutations: not in this package.
- `public/assets/` and `src/world/sheets/packs.json`: Q1's alone; `npm run art -- --check` on my branch names my frames as not yet in the pack (MEASURED: 109 faults, every line of them a source or a frame of `mount-destrier` or `rider`), until Q1 packs.
- The fault list of `kit/FAULTS.md` is not written by me (a painter never closes or lists for the judges).

### QUESTIONS (each with my pick)

- The stills on RIDE T22's replay once it lands? My pick: yes, as a later rev, the same script with `--replay`.
- For `kit/REQUESTS.md`, one line: "R (rider item): say Reduce Motion to the painter, by leaving `since` absent under it, so the flip is instant (`game-plan/BALANCE-feel.md` l.178)". My pick: `since` absent; the painter then needs no change.
- MO1-1 is "to confirm" (`kit/02-SUBJECT.md`): if Brandon changes the Destrier, only the horse's layers are painted again; the knight, the lance and the cape stand. My pick: keep MO1-1.
- At the game's size the outline pair makes the lance read pale (the 400 % sheet shows it). My pick: keep the plan's widths (LR323) and let Brandon see the sheet; a thinner pair on fine tips would be a change of the plan, not mine.
