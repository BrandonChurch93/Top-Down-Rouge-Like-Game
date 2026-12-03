# bodies_builder (Q3, bodies): report, newest on top

## Dec 3, 2026, BODY (the Boar Raider, painted and moved; branch agent/world-bodies)

Start: 12:53 AM MT (the lead's mail). Written at 1:55 AM MT. Labels: MEASURED is what I ran or measured on the files; STATED is what a file of the repo or a mail says; UNKNOWN is said so.

### What the rev holds

- `src/world/bodies/clip.ts`: the clips of a regular's painted body out of the plan (`src/data`): which key shows at which tick of which clip, and what the code adds (squash, tilt, the walk's bob, the idle's breath, the death's fade). A pose is arithmetic on the tick and the item, nothing else.
- `src/world/bodies/regular.ts`: the painter. It lays the contact shadow, the key, the outline pair and, on the flash flag, the key's white shape; feet and shadow on the item's ground point; mirrored by the facing.
- `src/world/bodies/index.ts`: `installBodies()` names the painter for kind `enemy`, look `enemy_la1_boar_raider`, form `regular`, in the pack `la1`. No other body is named: each stays the scene's stand-in.
- `src/world/bodies/plan.ts`, `plan-lines.mjs`, `plan-lines.json`: the 18 values of the plan's prose that no file of `src/data` holds, read from `game-plan/` by file and line (`--check` in the tests).
- `src/world/bodies/dev/`: a dev page (the build's scene on the build's render path, a run of the real rules ridden by inputs alone; `installBodies()` and the sheets' `enter` for `la1` and `common`; strips of the body alone through the same painter) and `still.mjs`. No part of the built site.
- `assets-src/body-la1-boar-raider/`: 8 sheets in use, 23 keys, 23 edges, 23 flashes, `part.json` with `from` on each frame, `marks.json`, `RECIPE.md`, the proofs. `assets-src/body-common/`: the shadow, made by code.
- `tests/world/bodies/`: keys (6), clip (13), painter (9), timeline (6).
- Merged: main `f878077c` (the seam) and `origin/agent/world-sheets a80fb601` (PACK: `paint`, `frameInfo`, `enter`, `npm run art`), the second at /root/sheets_builder's ask of 1:43 AM MT for PAINTED 1.

### MEASURED

- `npm test`: 171 files, 2274 passed, 0 failed, 32 skipped; `tsc --noEmit` clean inside it. `npm run build`: built, 698 files in dist/. `npm run art -- --src assets-src --out out/work/try`: 2 packs, `la1` 69 frames on one sheet 512x500 (190,858 bytes as WebP), `common` 1 frame; `--check`: whole.
- `node src/world/bodies/dev/still.mjs --seed 20261202 --at 90 --clip 5`: at each window `installBodies named 1, packs entered la1, common`, no request to another site, no error of the page. Tick 5400 of a run of the real rules:

| Window | Bodies in the run | Boars in the view | px a L | Parts, stand-ins only | Parts, boars painted | Pictures laid |
|---|---|---|---|---|---|---|
| wide 1920x1080 | 68 | 52 | 80.00 | 635 | 375 | 156 |
| iPad 2048x1536 | 76 | 60 | 98.53 | 694 | 394 | 180 |
| upright phone 1179x2556 | 66 | 49 | 96.44 | 621 | 376 | 147 |
| sideways phone 2556x1179 | 74 | 58 | 96.44 | 678 | 388 | 174 |

  Three pictures a boar (shadow, key, edge), and five parts fewer a boar: the scene's stand-in for him is no longer laid. The other bodies (the hounds) are stand-ins still.
- The timeline (`proof/Dusk Knight - Boar Raider clips timeline upright phone.tsv`, 368 rows, one a frame at 60 a second, 96.44 px a L): the test builds it again and ticks on its rows line 1 (tell keys at the card's times within one frame), line 2 (in every 0.25 s window a key changes or the top of the body moves one device pixel or more; the death's fade left out), line 3 (the snap is one frame, the frame the tell ends), line 5 (the flash lasts HitFlash), line 7 (no recovery key leans back under upright). Lines 4 and 6 and line 5's rim accent need a ground mark; the Hook has none (`ENEMIES-animation.md` l.116). Line 8 (every fourth frame skipped) is the rules', not the picture's. Not made: the copy among 200 bodies, the grey copy, the Reduce Motion copy.

### What the proof is, and what it is not

- It is the real level: the build's scene and the real rules, seed 20261202, second 90. It is NOT the replay `replays/la1-1-none-seed-0.json`: the page rides by its own inputs (a slow round). `npm run view -- --replay` stands on agent/capture, which is not on my branch; I did not try it.
- In the real level the boar walks and flashes only: the item carries no attack state yet (R7 of `kit/REQUESTS.md`, with CONTRACT 3). The Hook is proven on the dev page (the page says when each boar plays it, on the card's times, in the stills named `hook` and the clip) and in the timeline. The stills named `painted` are with no such help.
- The clip is 300 frames, one a tick, wide, Hook on, encoded H.264 at 60 a second.
- No picture got a number: the comparison sets do not exist.

### What a fresh eye would fault in the level (kinds of kit/FAULTS.md; the keys' own faults stand in RECIPE.md)

- does not match the approved picture: the ivory companion of the edge pair (LR323; `BALANCE-feel.md` l.215, l.220) reads as a pale ring round every boar and as a pale net over a packed crowd; EN1-1 at the same size wears none.
- one thing reads as another: in the middle of a packed crowd the boars cover one another (0.55 L tall on a round of 0.20 L): the crowd reads as armour and shields, single boars at its rim read as boars.
- sameness: one facing, four walk keys, a few ticks apart by id.
- beside FX7-1: the floor, the knight and the other bodies are stand-ins, so the still does not look like FX7-1 anywhere but in the boars; FX7-1's boars are drawn far larger in their frame than the plan's 0.55 L.

### PICKS (7)

1. One sheet a clip with EN1-1 first as a figure of known size (`kit/03-METHOD.md` l.89).
2. Whole painted keys with shadow, squash and tilt by code (`kit/03-METHOD.md` l.91; `ENEMIES-animation.md` section 3).
3. 426 px of the source stand for 0.55 L (`BALANCE-feel.md` l.235).
4. The strike's keys come from two sheets: S1 and S2 of take 3, S3 of take 2 (`ENEMIES-behaviours.md` l.84).
5. The shadow is no wider than the body's drawn length: min(0.75 L, drawn length), the plan's shape kept (`BALANCE-feel.md` l.222, l.235).
6. The shares of the code's motion inside the plan's limits (walk lean, breath, hunch) are constants named in `clip.ts` (`ENEMIES-animation.md` l.29, l.47, l.70 to l.72).
7. The flash is the key's white shape laid over it at full alpha, until the sink's `add` word is in the contract.

### Takes (the tripwire's count)

15 made, 8 sheets in use: move 3 of 12, idle and hit 2, arrival 2, wind-up 2, strike 3, recovery 2, death 1. Model MEASURED on each file's own block: `gpt-image-2.6-flare`. No take since 1:27 AM MT.

### NOT DONE, open

- The proof from the replay file; the Hook in the real level (waits on R7).
- The plan's line on gaps narrower than two pixels in the edge (`derive.py`).
- `installBodies()` is called by no file of the game yet, and no file enters `common` beside `la1`: asked of the lead.
- The 18 values of `plan-lines.json` have no name in `src/data`: asked of the lead.
- The keys' faults of RECIPE.md (the tunic's flap, the buckler across the strike, the walk's two contact keys, the death not taken again).
- The Gargoyle Hound and the elite rim (P8).

## Dec 3, 2026, BODY KEYS (the Boar Raider's keys; branch agent/world-bodies)

Start: 12:53 AM MT (the lead's mail). Labels: MEASURED is what I ran or measured on the files; STATED is what a file of the repo says; UNKNOWN is said so.

### What the rev holds

- `assets-src/body-la1-boar-raider/`: 23 painted keys of `enemy_la1_boar_raider` (move 4, idle 2, hit 2, arrival 3, wind-up 3, strike 3, recovery 3, death 3), one file a key on one canvas (768x640) with one foot point (384, 600); the 7 sheets the picture tool handed over, untouched, in `original/`; the take not kept in `original/not-kept/`; `RECIPE.md` (takes, sha256, the prompts whole, what a fresh eye would fault); `keys.json` + `cut-keys.py` (the cut, by script); `part.json` (the pack's shape, as /root/sheets_builder mailed it at 1:04 AM MT); `proof.py` + `proof/` (3 sheets, JPEG of quality 92).
- `tests/world/bodies/keys.test.ts`: 6 tests (every frame a file; every key cut from an untouched sheet, by sha256; the counts of keys against the plan's table of clips in `src/data`; the size against the plan's drawn length of a Fodder; one canvas, one foot point; the boar of the data).
- `ASSETS.md`: 7 rows at the end of Pictures, one a kept sheet.
- The seam's shape (`dca88c53`) is merged; my answer to /root/scene_builder went at about 1:00 AM MT, its rulings came at 1:06 AM MT (below).

### Takes

MEASURED: 8 takes made, 7 kept. The walk took 2 (take 1 not kept: the two step keys showed the same legs and the fourth key squatted 13 percent lower; take 2 written again around the legs alone, the four keys now 428 to 434 px tall at one scale). The other six sheets were kept at their first take. Tripwire's count: 2 of 12 for the walk, 1 of 12 for each other sheet.

MEASURED: the default model gave a true transparent ground on all 8 takes (RGBA, 62 to 77 percent of a sheet under alpha 10), so no key colour was used. One sheet (wind-up) came at 1536x1024, the others at 2172x724 or 2138x736, though 16:9 was asked each time; the cut does not care, because each sheet carries EN1-1 as a figure of known size and is scaled by it (factors 0.74 to 0.96).

MEASURED: no take holds a letter, a number, a title word, a brand, another game's art or a person; each was looked at whole at full size before the cut. No key holds a ground mark, a trail, blood or dust.

### What a fresh eye would fault (no number; kinds of kit/FAULTS.md)

- does not match the approved picture: the tunic's front flap changes from key to key; the cleaver's blade is longer in `strike-1` and `strike-2` than in EN1-1; the buckler is drawn behind the body through the strike.
- motion that stutters or floats: the two contact keys of the walk show nearly the same legs (the walk reads by the two passing keys); `idle-2` is 34 px (8 percent) taller than `idle-1`.
- one thing reads as another: at 44 px the cleaver held low reads as part of the arm; it reads as a blade in the wind-up and the strike only.

### PICKS (3; each with its file and line in `assets-src/body-la1-boar-raider/RECIPE.md`, PICKS)

1. One sheet a clip with EN1-1 asked first on each as a figure of known size, cut by alpha into one file a key (`kit/03-METHOD.md` l.89).
2. Whole painted keys with shadow, squash and tilt by code: the plan's own way for a regular (`game-plan/ENEMIES-animation.md` section 3; `kit/03-METHOD.md` l.91), so no fallback is open.
3. 426 px of the source stand for 0.55 L (`game-plan/BALANCE-feel.md` l.235; no setting holds it; guarded by the test).

### The seam, as ruled by /root/scene_builder at 1:06 AM MT (STATED, its mail)

- In SEAM: `picture()` takes the trimmed texture, the untrimmed canvas and the foot point are the sheets' helper's work; `add?: boolean` for the white flash; a painter is registered only once its frames stand; over a painted enemy the scene keeps the form's mark, the slow ring, the gold mark, the stun mark, the health mark and the going's cue; the painter lays shadow, body, flash and the untargetable fade.
- Owed in a second rev: `speed`, `since` (onScreenTick), `hitAt`, the facing's dead zone and hold in the scene, and a dead body listed for the death's time with FLAG dead.
- Owed with CONTRACT 3: the attack's state, its end tick and its card on the item. Until then no wind-up, strike or recovery key can show in the real level; they show on my dev page and in the timeline, where I feed the state myself.

### NOT DONE

- No code in `src/world/bodies/` yet (the clips, the shadow, the squash, the tilt, the outline pair, the register line): that is BODY.
- No still or clip of the real level yet (`npm run view` of /root/capture_replay_builder arrived at 1:06 AM MT on agent/capture 9972493).
- `npm run pack` was not run on `part.json`: the pack's script is not on main yet.
