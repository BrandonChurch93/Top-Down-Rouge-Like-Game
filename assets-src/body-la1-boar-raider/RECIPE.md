# Recipe: the Boar Raider's keys (`enemy_la1_boar_raider`, EN1-1)

Kept by bodies_builder (Q3, P4 of `work/SAMPLE-MAP.md` l.156). Newest take last within its piece. Every claim below is MEASURED on the files of this folder unless it says otherwise.

Every picture of `original/` was generated, by the model `gpt_image_2_6_flare` (OpenAI). Generated pictures are in the game by Partner's ruling of Dec 4, 2026 (the hold on whether they may ship ended with it; the rest of Decision 132 stands). Nothing of the game is sold, listed on a store or given a copyright line before Brandon's word in writing.

## The body test's word (`"dangerTest": true`; Dec 12, 2026, 3:57 AM MT; row O3229 of `work/OWED.md`; by code, no picture generated)

`part.json` says `"dangerTest": true` at its top: the sheets' packer (`pipeline/art/pack.mjs`, the sheets builder's; his words of Dec 12, 2026, 2:08 and 2:26 AM MT) is to measure every frame of this part at the final cut size and recolour it where it stands over the line (`game-plan/GAME-PLAN-settings.md` l.121, the body test; l.124, its point (c)). The word is written by `python3 assets-src/body-common/danger-word.py`, never by hand; `python3 assets-src/body-common/danger-word.py --check` writes nothing and says whether a file would change. THE MAKERS RUN AGAIN KEEP IT (the lead's pr143 (3) of Dec 12, 2026: "each part's OWN MAKER, run again, keeps the word"): MEASURED on a copy of main's folder without `proof/` (Dec 12, 2026, 3:56 AM MT): `python3 assets-src/body-la1-boar-raider/derive.py`, then `python3 assets-src/body-common/bake.py --again body-la1-boar-raider`: 121 of 121 files came out the same bytes (sha256 before and after), the word in `part.json`. WHAT IT IS NOT: no picture is drawn again and no pixel of this folder is changed by it (l.123, point (b): the remedy is by code, at the cut). RED UNTIL THE PACKER RECOLOURS: `tests/world/bodies/danger.test.ts` measures the frames the pack holds and stays red until the sheets builder's packer measures and recolours at the cut and the pack is made anew; MEASURED by that test on the committed pack of main e6621f0f (Dec 12, 2026, 3:48 AM MT): 20 of 23 frames over, the worst 0.706 percent (hit-1). This part's `part.json` is a source of the pack `la1`: `node pipeline/art/pack.mjs --check` is red for that pack and the committed pack stands stale by it until the sheets builder packs anew.

## What is here

- `original/`: the sheets as the picture tool handed them, bytes untouched (sha256 in the table of takes; never saved again by a program, so each still carries its content credentials block). `original/not-kept/` holds the takes that are not in use, for the count and for a second eye. `original/prompts.json` holds every prompt whole, by the file it made.
- `passed-in/EN1-1-crop.png`: the Boar Raider cut off the approved sheet by the sheet's own alpha and laid on white with a margin (406x474; the paint is 358x426), the first picture passed in. It is a crop of an approved picture, not a made one.
- `keys.json`: which key stands where on each sheet (`cal`: the scale figure; `unused`: a pose of a kept sheet that is no key). `cut-keys.py`: cuts the sheets into `keys/<name>.png`, one canvas (768x640) and one foot point (384, 600) for all, each sheet scaled by one factor so that its first figure (asked as an unchanged copy of EN1-1) is 426 px tall, as EN1-1 is on the approved sheet. `keys/index.json`: each key's sheet, its sha256, its box and its factor.
- `derive.py`: makes of each key, by code and with no picture tool, `edge/<key>.png` (the dark edge and its ivory companion, LR323) and `flash/<key>.png` (the key's shape in white, for the hit flash). Its widths and colours are read from `src/world/bodies/plan-lines.json` (`game-plan/BALANCE-feel.md` l.214 to l.216), none typed. Gaps narrower than two pixels are left open (`BALANCE-feel.md` l.214; the PICK below).
- THE STANDING PALE LINE'S STRENGTH (the lead's ruling of Dec 4, 2026, 2:47 PM MT: "THE STANDING PALE LINE GOES FROM EVERY BODY AND FROM THE KNIGHT. The dark edge stays as it is: colour, width, place."; "made so that it can come back without a painting"): `derive.py` multiplies the ivory companion's share of a pixel by `edge_ivory_strength` (src/data/settings.json, 0 to 1, read by name; 0 by the ruling) and moves nothing else. At 1 the frames are the frames as they were: MEASURED Dec 4, 2026, 3:12 PM MT, `derive.py --strength 1 --out <folder>` (a proof's run: the edge frames alone into a folder, nothing of the part written) gave every edge frame byte for byte as it lay. At 0 no pixel of `edge/` holds the pale colour (tests/world/bodies/pale-line.test.ts) and the dark strip stands alone up to the painting. To bring the pale line back: the data's line (pipeline/OVERRIDES.tsv, the data's builder's), then `derive.py` of each regular, `make.py` of each elite, then the judge (`node src/world/bodies/dev/outline-still.mjs --judge --seed <seed> --floors <folder>`, `python3 assets-src/body-common/outline-judge.py`: 3.0 to 1 reported, the gate 2.0, the lead's pick; tests/world/bodies/outline-judge.test.ts is red until the judge has run on the frames as they lie).
- `part.json`: what the pack takes (`npm run art`, /root/sheets_builder's): 23 keys, 23 edges, 23 flashes, each frame with `from`, the tool's untouched file its key was cut from (written by `derive.py` out of `keys/index.json`; the pack hashes that file into `pack.json`, `originals`). `marks.json` (by `derive.py`): every made file of `keys/`, `edge/` and `flash/` with its original's path and sha256.
- `proof.py`: makes the sheets of the keys in `proof/`. `level-proof.py`: makes the level's sheets and close looks in `proof/` (since Dec 3, 2:25 AM MT the plain still of each window, the pair of stand-in and painted and the clip, which show every painted body alike, are made once, in `assets-src/body-la1-gargoyle-hound/proof/`; the stills of second 90 of the rev 6432500b are in that rev) from what `src/world/bodies/dev/still.mjs` wrote under `out/work/bodies/`; `proof/level-stills.json` is that run's own account (seed, second, tick, bodies, boars in the view, pixels a L, sha256 of each still). `proof/... timeline upright phone.tsv` is made and held by `tests/world/bodies/timeline.test.ts`.
- 23 keys: move 4, idle 2, hit 2, arrival 3, wind-up 3, strike 3, recovery 3, death 3 (`game-plan/ENEMIES-behaviours.md` l.624 on, the animation set of a regular; the Hook's card l.78 to l.88 for W, S and R).

## Tool, model, pictures passed in

- Tool: `generate_image` of the workspace. `background: "transparent"`, `aspect_ratio: "16:9"`.
- Model. The 8 takes of 12:56 to 1:02 AM MT were called with no `model` (the tool's default choice; the ruling that every call names its model came at 1:11 AM MT). The 7 takes from 1:17 AM MT on name it in the call: `model: "gpt_image_2_6_flare"`. MEASURED on all 15 files, kept and not kept, read by me from each file's own PNG chunk `caBX` (C2PA, 21,815 or 23,588 bytes): `digitalSourceType` trainedAlgorithmicMedia, version `gpt-image-2.6-flare`. So every take of this piece is OpenAI's `gpt_image_2_6_flare`; none is `seedream_5`.
- Passed in, in this order, on every take: (1) `passed-in/EN1-1-crop.png`; (2) the approved sheet `references/approved/Dusk Knight - Approved - EN1 - Borderland Keep regular enemies 1 to 5 - 1672x941.png` (git blob da9a41463e4702f98ec2af32c27ff19d11298756). Nothing else; no rejected direction; no working picture.
- The Round 6 cut-outs and tell keys do not hold him (land 1 has the Houndmaster EN144-1 and Vane LB9-1; the tell keys are AT183-1 to AT185-1), so none was passed in. The Round 5 strip AT1-1 was read for the Hook's poses only and not passed in (it carries letters and the danger colour).
- The ground: a true transparent background on all 15 takes (RGBA). No key colour was needed.
- Dates: Dec 3, 2026, 12:56 to 1:02 AM MT (round 1), 1:17 to 1:20 AM MT (round 2), 1:24 to 1:27 AM MT (round 3).

## PICKS

- PICK (`kit/03-METHOD.md` l.89, "Keys are painted by image generation with the body's sheet passed in, cut to pieces, and packed"): one sheet a clip, with EN1-1 asked first on every sheet as a figure of known size, so that a script can bring every sheet to one scale; then cut by alpha into one file a key. Not one call a key: 23 calls would give 23 scales and 23 chances of another boar.
- PICK (`game-plan/ENEMIES-animation.md`, section 3, the row of the regulars; `kit/03-METHOD.md` l.91): a regular is a whole painted key, with shadow, squash and tilt by code. This is the plan's own way for the small bodies, so no fallback was taken.
- PICK (`game-plan/BALANCE-feel.md` l.235, Fodder, drawn length 0.55 L; no setting holds it): `part.json` says 426 px of the source stand for 0.55 L. `tests/world/bodies/keys.test.ts` reads the plan's table in `src/data` and fails if the two part.
- PICK (`game-plan/ENEMIES-behaviours.md` l.84, the Hook's strike: "S1 snaps weapon or claws across the front, heel planted; S2 draws through the centre; S3 crosses beyond the near shoulder"): the three strike keys come from two sheets of the same boar at one scale, S1 and S2 from take 3 and S3 from take 2, because no one sheet held all three as the card words them.
- PICK (`game-plan/BALANCE-feel.md` l.214, "Gaps narrower than 2 px are left open"; LR113): `derive.py` lays no dark where two edges of the body's own paint face each other across less than twice the dark's width, measured along rows, columns and both diagonals; there the gap stays as the key has it. The clearance is the plan's own dark width (`edge_dark_L` of `plan-lines.json`), no number typed. MEASURED over the keys: 50,911 px of the outer dark strip left open, at a clearance of 16.03 px of the source; the elite's 13,588 at 6.53.
- PICK (the same line, `game-plan/BALANCE-feel.md` l.214; Dec 3, 2026, 9:40 PM MT; O421 of work/OWED.md): a PINHOLE, a closed hole of a key's contour that lies wholly within that clearance, gets no pair. `derive.py` left such a hole open but laid the pair's two inner strips round it, which stood as a pale ring larger than the hole. Now the contour is measured with the pinholes closed and nothing is laid in them; a closed hole wider than the clearance keeps its pair. MEASURED over the 23 keys: 7 pinholes of 20 closed holes; 50,866 px of the outer dark strip left open at a clearance of 16.03 px of the source; the elite, by the same script, 9 pinholes of 32 closed holes over its 31 keys, 15,421 px at 6.53. Red first: `tests/world/bodies/pinholes.test.ts` (on the old edges it named the ringed keys of all four bodies).

## Takes: 15 made, 8 sheets in use (the tripwire's count, a piece: move 3 of 12, idle and hit 2, arrival 2, wind-up 2, strike 3, recovery 2, death 1)

| File as asked | Clip | Take | Model | sha256 of the tool's file | Kept, and why |
|---|---|---|---|---|---|
| `original/not-kept/t1_move.png` | move | 1 | default (`model` not set); the file says `gpt-image-2.6-flare` | `3b2a8d06859e9582196bbba0a51613dc5e5564e0d4394fbe3c4ab71f1984c68f` | NOT KEPT: the two step keys showed the same legs, and the fourth key (drop) squatted 13 percent lower than the others (365 px against 421 px of paint at one scale), so the walk would hop |
| `original/not-kept/t2_move.png` | move | 2 | default (`model` not set); the file says `gpt-image-2.6-flare` | `93755879859528cec02aae8708eeb11227b0e6afe4cc4a2e5e2869f5fe18a9ff` | Kept at BODY KEYS, NOT KEPT now (replaced by take 3). What take 1 lacked: legs that change and one height; the prompt was written again around the legs alone. What it still lacked: the cleaver hung along the forearm and read as arm at 44 px |
| `original/t3_move.png` | move | 3 | `gpt_image_2_6_flare`; the file says `gpt-image-2.6-flare` | `91cc6d366d6866fa1a07a0eac40d8010ef13c3dffa79eb5c3b061f65b37b1b99` | KEPT. What take 2 lacked: a cleaver that reads at game size. Added: the cleaver clause (the wrist cocked, the blade clear of the body, the handle in sight) and the tunic clause. The four keys stand 468 to 475 px of the sheet (256 to 270 at the keys' scale); the blade stands off the forearm in all four |
| `original/not-kept/t1_idlehit.png` | idle and hit | 1 | default (`model` not set); the file says `gpt-image-2.6-flare` | `8ef4323e3ae6d1f13c812d0ba2d9e57b7e9c6462c61e87cd4715d550c02cd5b9` | Kept at BODY KEYS, NOT KEPT now (replaced by take 2): `idle-2` stood 8 percent taller than `idle-1`, more than the hold may move, and the cleaver hung in line with the arm |
| `original/t2_idlehit.png` | idle and hit | 2 | `gpt_image_2_6_flare`; the file says `gpt-image-2.6-flare` | `17780fad2e9f63e1d41b29d3df05827a6435bd887f8dc62320549c4a0b8a55b0` | KEPT. What take 1 lacked: one height for the two idle poses and a blade that reads. Added: "the same height as the pose before", the cleaver clause, the tunic clause. `idle-1` and `idle-2` are both 234 px of paint tall at the keys' scale |
| `original/not-kept/t1_arrival.png` | arrival | 1 | default (`model` not set); the file says `gpt-image-2.6-flare` | `0c9ae3ff82b3df5dbc47a4121c5c1cc4ccc7f2a80a701301c82c64e8fe36ff27` | Kept at BODY KEYS, NOT KEPT now (replaced by take 2): the tunic's flap grew long and pointed in `arrival-3` |
| `original/t2_arrival.png` | arrival | 2 | `gpt_image_2_6_flare`; the file says `gpt-image-2.6-flare` | `6fd27208171215ce59483fa622340fcaa0fcf401516b50ad4183df905da036c3` | KEPT. What take 1 lacked: the tunic of EN1-1 in every key. Added: the tunic clause and the cleaver clause |
| `original/not-kept/t1_windup.png` | wind-up (Hook, W1 to W3) | 1 | default (`model` not set); the file says `gpt-image-2.6-flare` | `2122eece6883c0cb4ec0fa9d875de474ef5b043ddb2f9ae355bf4c153a74f866` | Kept at BODY KEYS, NOT KEPT now (replaced by take 2): in `windup-2` the blade was drawn as long as a machete, about twice EN1-1's, and the flap was long |
| `original/t2_windup.png` | wind-up (Hook, W1 to W3) | 2 | `gpt_image_2_6_flare`; the file says `gpt-image-2.6-flare` | `08a84c3e3b4af8d7b6da6e59a1e2cc744cd39a42ef0d82cbb58c5ec0abcd4c73` | KEPT. What take 1 lacked: the cleaver of EN1-1. The three poses were written again around where the short blade stands (down at the rear hip; upright behind the mane; high above the head), each "a clearly different silhouette from the one before", with the cleaver clause |
| `original/not-kept/t1_strike.png` | strike (Hook, S1 to S3) | 1 | default (`model` not set); the file says `gpt-image-2.6-flare` | `f7627e8525ec98ba111a1a0bcd9084f63540fb8337315e4c8ebacbe526601d85` | Kept at BODY KEYS, NOT KEPT now: the blade was longer than EN1-1's in S1 and S2 and the buckler was drawn behind the body (the lead's first mend) |
| `original/t2_strike.png` | strike (Hook, S1 to S3) | 2 | `gpt_image_2_6_flare`; the file says `gpt-image-2.6-flare` | `8aebcac74e6be76e13758b73dd48a7e1e0424f1b5cf16df2f56693414234df76` | KEPT for `strike-3` alone (its fourth figure: the arm crossed beyond the near shoulder, as the card's S3 asks). What take 1 lacked: the short blade and a buckler in sight. What it still lacked: its S1 holds the blade upright beside the head, which at 44 px reads as the wind-up held on and not as a swing to the front; its S2 lays the blade over the buckler |
| `original/t3_strike.png` | strike (Hook, S1 to S3) | 3 | `gpt_image_2_6_flare`; the file says `gpt-image-2.6-flare` | `9cbcd7e0c1a87af2de43b409e32e11cbb326f2477f452d28947032e499e30ca5` | KEPT for `strike-1` and `strike-2` (its third and fourth figures: the full reach to the front, then the blade drawn down through the centre). What take 2 lacked: a first strike key that reads as a swing to the front. The poses were written again with the blade in front of him in all three. Its own S3 ends low in front and not beyond the near shoulder, so the card's S3 is take 2's |
| `original/not-kept/t1_recovery.png` | recovery (Hook, R1 to R3) | 1 | default (`model` not set); the file says `gpt-image-2.6-flare` | `0320a3f84457b52d91d9bc18efdddb84a3277962392624c404a9f6324ffd5b96` | Kept at BODY KEYS, NOT KEPT now (replaced by take 2): the cleaver hung in line with the arm and the flap changed |
| `original/t2_recovery.png` | recovery (Hook, R1 to R3) | 2 | `gpt_image_2_6_flare`; the file says `gpt-image-2.6-flare` | `e741e042d17696f6c8b9529173d0880de67ef04473257eda94420b29847f4d1f` | KEPT. What take 1 lacked: a blade that reads and the tunic of EN1-1. Added: the cleaver clause and the tunic clause |
| `original/t1_death.png` | death | 1 | default (`model` not set); the file says `gpt-image-2.6-flare` | `14395015dcfe1257d2d0f9734e6462fefde4eda17de811cbda4a68064cc427f5` | KEPT at the first take; not taken again (the cleaver lies on the ground in two of its keys, where its size does not read against a hand) |

Every take was looked at whole at its full size before it was cut. None holds a title word, a brand, another game's art or a person, and none holds a letter or a number written as one. OPEN, for the lead: the belt's buckle. On the approved EN1-1 the pale buckle is a square with a bar and a loop that, enlarged 3 times, can be read as two letter-like strokes; every key copies it from EN1-1 (twelve keys were cropped at the belt and enlarged, `strike-1` to `recovery-3` among them, and all show the same buckle). At the game's size it is 2 to 3 px and reads as a pale dot. It was kept because it is the approved key's own; a plain buckle would part from EN1-1. The reds on him are the crimson tunic and scarf of EN1-1, not the danger colour of a mark; no key holds a ground mark, a trail, blood or dust.

## What a fresh eye would fault (no number: the comparison sets do not exist yet; kinds of `kit/FAULTS.md`)

- does not match the approved picture: the tunic's front flap still changes (long and pale in `strike-3`, which is take 2's; ragged and short in the walk); EN1-1's cleaver hangs blade down beside the thigh, the keys hold it cocked off the forearm so that it reads small.
- one key against the next: the buckler is at the front in `strike-1`, behind the hip in `strike-2`, at the front in `strike-3` and on the back in `recovery-1`. Each stands 2 ticks in the strike, so it is seen as a flicker at most, and plainly in a still.
- motion that stutters or floats: the two contact keys of the walk (`move-1`, `move-3`) still show nearly the same legs; the walk reads by the two passing keys and the code's bob.
- one thing reads as another: at 44 px the low cleaver now reads as a pale block off the arm in the walk and the idle; whether it reads as a blade and not as a bracer is for Brandon's eye in the still.
- in the level (the stills of second 90, seed 20261202, of the rev 6432500b): the ivory companion of the edge pair (LR323, `game-plan/BALANCE-feel.md` l.215 and l.220) is the first thing the eye takes in a packed crowd: at 44 to 54 px a body it is a pale ring about one pixel wide inside a dark one, and where bodies stand shoulder to shoulder the rings read as a pale net over the crowd. EN1-1 beside it wears none. The plan orders the pair on every enemy on every land; it is laid as ordered and is an open question to the lead.
- in the level: the body is drawn 0.55 L tall (`BALANCE-feel.md` l.235) on a round of 0.20 L, so in a packed crowd each boar covers most of the one behind; single boars read, the middle of the crowd reads as armour and shields.
- in the level: all boars of a crowd face one way and walk on four keys, each a few ticks apart by its id; a fresh eye sees the same boar many times. MENDED Dec 3, 2:10 AM MT (the lead's fresh eye of 2:08 AM: "the crowd steps as one body"): `src/world/bodies/clip.ts`, `phased`: a body begins its walk and its idle at its own share of the loop, neighbouring ids a golden section of the loop apart, so of any run of ids every key is on show at once; the rate stays the plan's (PICK: `game-plan/ENEMIES-animation.md` l.66 sets the rate of a loop, and no line of the plan sets where in it a body begins). What stays: one facing for the whole crowd, which is the rules' and the scene's.
- the death: its three keys are take 1's and were not taken again; the body's last key lies longer than the body stood (367 px wide at the keys' scale).
- size against the approved HUD picture (the manager's note of Dec 3, 2:30 AM MT): that picture drew its boar larger against the knight than the plan sizes it, `Boar Raider 0.66 x 0.76 L` in the picture (`game-plan/BALANCE-feel.md` l.237) where the plan gives 0.55 L (LR182; `game-plan/SCREENS-run.md` l.1198), and it draws the knight 2.73 times larger than the game's view (`game-plan/BALANCE-feel.md` l.74). So against that picture the boar stands smaller twice: by the view and against the knight. The plan's size holds.
- the elite of this body (P8) is `assets-src/body-la1-boar-raider-elite/`: these same keys, byte for byte, at the Elite's length, with the rim by code; no take was made for it.

## The prompts, whole

### `t1_move.png`

```text
Image 1 is the character to draw, the Boar Raider: a stocky upright boar-headed raider with a dark brown bristly mane, pink snout, two pale curved tusks, brown fur, rusty layered riveted iron pauldrons and bracers, a crimson tunic with a red neck scarf, crossed leather straps and a belt with a square buckle, fur-trimmed brown leather boots, a square butcher's cleaver with a rust-stained blade in his rear hand, and a small round iron-rimmed wooden buckler with an iron boss on his leading arm. Image 2 is the approved style sheet he comes from (he is the top left figure): match its hand-painted medieval fantasy game-sprite style exactly, the same dark outline, the same chunky painterly brush texture, the same colours and the same soft top-left light.

Draw one wide landscape sprite sheet (3:2) holding exactly 5 full-body key poses of this one same character in a single horizontal row, evenly spaced, with clear empty space between them so that no pose touches or overlaps another and nothing is cut off by the picture's edge. Every pose is the same character at the same scale and the same height, with the same armour, tusks, cleaver, buckler and colours as image 1, facing right in the same three-quarter side view as image 1, with the feet of every pose resting on the same invisible horizontal ground line. Fully transparent background. No ground, no floor, no cast shadow, no dust, no motion lines, no swing trails, no glow, no blood drops, no text, no letters, no numbers, no labels, no frames, no borders.

The poses, left to right:
1. The exact pose of image 1, copied unchanged (the reference pose).
2. Walk, near step: the near leg reaches forward with its heel just touching down, the far leg pushes off behind, the buckler shoulder leads, the cleaver hangs low at the rear.
3. Walk, rise: the body at its highest, standing tall over the straight near leg, the far leg passing under the body with the knee bent.
4. Walk, far step: the far leg reaches forward with its heel touching down, the near leg pushes off behind, the cleaver arm swings slightly forward.
5. Walk, drop: the body at its lowest, weight sinking onto the bent far leg, the near leg passing under the body.
A heavy trudging march, shoulders hunched, head low and forward.
```

### `t2_move.png`

```text
Image 1 is the character to draw, the Boar Raider: a stocky upright boar-headed raider with a dark brown bristly mane, pink snout, two pale curved tusks, brown fur, rusty layered riveted iron pauldrons and bracers, a crimson tunic with a red neck scarf, crossed leather straps and a belt with a square buckle, fur-trimmed brown leather boots, a square butcher's cleaver with a rust-stained blade in his rear hand, and a small round iron-rimmed wooden buckler with an iron boss on his leading arm. Image 2 is the approved style sheet he comes from (he is the top left figure): match its hand-painted medieval fantasy game-sprite style exactly, the same dark outline, the same chunky painterly brush texture, the same colours and the same soft top-left light.

Draw one wide landscape sprite sheet holding exactly 5 full-body figures of this one same character in a single horizontal row, evenly spaced, with clear empty space between them so that no figure touches or overlaps another and nothing is cut off by the picture's edge. Every figure is the same character at the same scale, with the same armour, tusks, cleaver, buckler and colours as image 1, facing right in the same three-quarter side view as image 1, the feet resting on one invisible horizontal ground line and the top of the mane reaching almost the same height in all five: he never crouches or squats, the body rises and sinks only very slightly. Fully transparent background. No ground, no floor, no cast shadow, no dust, no motion lines, no glow, no text, no letters, no numbers, no labels, no frames, no borders.

Figure 1 is the exact pose of image 1, copied unchanged. Figures 2 to 5 are the four keys of his walk cycle, a heavy trudging march with the torso, head, buckler and cleaver held almost still while only the legs change, so that the four keys played in a loop read as walking:
2. Contact A: the LEFT leg (the one nearer the viewer) is stretched far forward, heel on the ground, and the RIGHT leg (the one farther from the viewer, partly hidden behind) is stretched far back, toe on the ground. A wide open stride.
3. Passing A: he stands upright on the straight LEFT leg directly under the body, the RIGHT leg lifted and bent at the knee, passing beside the standing leg. The feet are close together.
4. Contact B, the opposite stride of figure 2: now the RIGHT leg (the far one) is stretched far forward, heel on the ground, and the LEFT leg (the near one) is stretched far back behind the body, toe on the ground, its boot clearly visible trailing at the rear. A wide open stride with the legs swapped.
5. Passing B: he stands upright on the straight RIGHT leg (the far one) under the body, the LEFT leg (the near one) lifted in front with the knee bent high and the boot off the ground.
```

### `t3_move.png`

```text
Image 1 is the character to draw, the Boar Raider: a stocky upright boar-headed raider with a dark brown bristly mane, pink snout, two pale curved tusks, brown fur, rusty layered riveted iron pauldrons and bracers, a crimson tunic with a red neck scarf, crossed leather straps and a belt with a square buckle, fur-trimmed brown leather boots, a square butcher's cleaver with a rust-stained blade in his rear hand, and a small round iron-rimmed wooden buckler with an iron boss on his leading arm. Image 2 is the approved style sheet he comes from (he is the top left figure): match its hand-painted medieval fantasy game-sprite style exactly, the same dark outline, the same chunky painterly brush texture, the same colours and the same soft top-left light.

Draw one wide landscape sprite sheet holding exactly 5 full-body figures of this one same character in a single horizontal row, evenly spaced, with clear empty space between them so that no figure touches or overlaps another and nothing is cut off by the picture's edge. Every figure is the same character at the same scale, with the same armour, tusks, cleaver, buckler and colours as image 1, facing right in the same three-quarter side view as image 1, the feet resting on one invisible horizontal ground line and the top of the mane reaching almost the same height in all five: he never crouches or squats, the body rises and sinks only very slightly. Fully transparent background. No ground, no floor, no cast shadow, no dust, no motion lines, no glow, no text, no letters, no numbers, no labels, no frames, no borders.

Figure 1 is the exact pose of image 1, copied unchanged. Figures 2 to 5 are the four keys of his walk cycle, a heavy trudging march with the torso, head, buckler and cleaver held almost still while only the legs change, so that the four keys played in a loop read as walking:
2. Contact A: the LEFT leg (the one nearer the viewer) is stretched far forward, heel on the ground, and the RIGHT leg (the one farther from the viewer, partly hidden behind) is stretched far back, toe on the ground. A wide open stride.
3. Passing A: he stands upright on the straight LEFT leg directly under the body, the RIGHT leg lifted and bent at the knee, passing beside the standing leg. The feet are close together.
4. Contact B, the opposite stride of figure 2: now the RIGHT leg (the far one) is stretched far forward, heel on the ground, and the LEFT leg (the near one) is stretched far back behind the body, toe on the ground, its boot clearly visible trailing at the rear. A wide open stride with the legs swapped.
5. Passing B: he stands upright on the straight RIGHT leg (the far one) under the body, the LEFT leg (the near one) lifted in front with the knee bent high and the boot off the ground.

The cleaver, in every figure: it is exactly the cleaver of image 1 and exactly its size, a short square butcher's cleaver whose blade is no longer than his forearm; it never grows, never becomes a sword or a long knife. In figures 2 and after he grips it so that it still reads as a blade when the figure is drawn very small: the wrist is cocked so that the blade stands at a clear angle to the forearm, never in line with it; the whole pale steel rectangle of the blade is held out clear of his body with empty background all around it; the dark wooden handle in his brown fist shows between the forearm and the blade. The blade never lies along the arm and never overlaps the tunic, a leg or the buckler.

The tunic, in every figure: the crimson tunic's ragged front flap and hem are the same as in image 1, the same length and the same tatters. The buckler stays in sight on his leading arm in every figure.
```

### `t1_idlehit.png`

```text
Image 1 is the character to draw, the Boar Raider: a stocky upright boar-headed raider with a dark brown bristly mane, pink snout, two pale curved tusks, brown fur, rusty layered riveted iron pauldrons and bracers, a crimson tunic with a red neck scarf, crossed leather straps and a belt with a square buckle, fur-trimmed brown leather boots, a square butcher's cleaver with a rust-stained blade in his rear hand, and a small round iron-rimmed wooden buckler with an iron boss on his leading arm. Image 2 is the approved style sheet he comes from (he is the top left figure): match its hand-painted medieval fantasy game-sprite style exactly, the same dark outline, the same chunky painterly brush texture, the same colours and the same soft top-left light.

Draw one wide landscape sprite sheet (3:2) holding exactly 5 full-body key poses of this one same character in a single horizontal row, evenly spaced, with clear empty space between them so that no pose touches or overlaps another and nothing is cut off by the picture's edge. Every pose is the same character at the same scale and the same height, with the same armour, tusks, cleaver, buckler and colours as image 1, facing right in the same three-quarter side view as image 1, with the feet of every pose resting on the same invisible horizontal ground line. Fully transparent background. No ground, no floor, no cast shadow, no dust, no motion lines, no swing trails, no glow, no blood drops, no text, no letters, no numbers, no labels, no frames, no borders.

The poses, left to right:
1. The exact pose of image 1, copied unchanged (the reference pose).
2. Idle, settled: standing still with both feet planted apart, weight settled low, shoulders dropped, the cleaver hanging at his side and the buckler held loosely in front.
3. Idle, breath in: the same standing pose with the chest lifted and the shoulders raised a little, the head up, the cleaver tip lifted slightly.
4. Hit recoil: struck from the front, his head and leading shoulder snapped back and away, the torso leaning backward, the buckler arm thrown up, eyes squeezed shut, feet still planted.
5. Hit recover: catching himself, leaning forward again with knees bent, replanting his feet, the head coming back down with a snarl.
```

### `t2_idlehit.png`

```text
Image 1 is the character to draw, the Boar Raider: a stocky upright boar-headed raider with a dark brown bristly mane, pink snout, two pale curved tusks, brown fur, rusty layered riveted iron pauldrons and bracers, a crimson tunic with a red neck scarf, crossed leather straps and a belt with a square buckle, fur-trimmed brown leather boots, a square butcher's cleaver with a rust-stained blade in his rear hand, and a small round iron-rimmed wooden buckler with an iron boss on his leading arm. Image 2 is the approved style sheet he comes from (he is the top left figure): match its hand-painted medieval fantasy game-sprite style exactly, the same dark outline, the same chunky painterly brush texture, the same colours and the same soft top-left light.

Draw one wide landscape sprite sheet (3:2) holding exactly 5 full-body key poses of this one same character in a single horizontal row, evenly spaced, with clear empty space between them so that no pose touches or overlaps another and nothing is cut off by the picture's edge. Every pose is the same character at the same scale and the same height, with the same armour, tusks, cleaver, buckler and colours as image 1, facing right in the same three-quarter side view as image 1, with the feet of every pose resting on the same invisible horizontal ground line. Fully transparent background. No ground, no floor, no cast shadow, no dust, no motion lines, no swing trails, no glow, no blood drops, no text, no letters, no numbers, no labels, no frames, no borders.

The poses, left to right:
1. The exact pose of image 1, copied unchanged (the reference pose).
2. Idle, settled: standing still with both feet planted apart, weight settled low, shoulders dropped, the cleaver hanging at his side and the buckler held loosely in front.
3. Idle, breath in: the very same standing pose, feet and legs unchanged and the top of the mane at the same height as in figure 2, only the chest filled and the shoulders raised a little, the cleaver tip lifted slightly.
4. Hit recoil: struck from the front, his head and leading shoulder snapped back and away, the torso leaning backward, the buckler arm thrown up, eyes squeezed shut, feet still planted.
5. Hit recover: catching himself, leaning forward again with knees bent, replanting his feet, the head coming back down with a snarl.

The cleaver, in every figure: it is exactly the cleaver of image 1 and exactly its size, a short square butcher's cleaver whose blade is no longer than his forearm; it never grows, never becomes a sword or a long knife. In figures 2 and after he grips it so that it still reads as a blade when the figure is drawn very small: the wrist is cocked so that the blade stands at a clear angle to the forearm, never in line with it; the whole pale steel rectangle of the blade is held out clear of his body with empty background all around it; the dark wooden handle in his brown fist shows between the forearm and the blade. The blade never lies along the arm and never overlaps the tunic, a leg or the buckler.

The tunic, in every figure: the crimson tunic's ragged front flap and hem are the same as in image 1, the same length and the same tatters. The buckler stays in sight on his leading arm in every figure.
```

### `t1_arrival.png`

```text
Image 1 is the character to draw, the Boar Raider: a stocky upright boar-headed raider with a dark brown bristly mane, pink snout, two pale curved tusks, brown fur, rusty layered riveted iron pauldrons and bracers, a crimson tunic with a red neck scarf, crossed leather straps and a belt with a square buckle, fur-trimmed brown leather boots, a square butcher's cleaver with a rust-stained blade in his rear hand, and a small round iron-rimmed wooden buckler with an iron boss on his leading arm. Image 2 is the approved style sheet he comes from (he is the top left figure): match its hand-painted medieval fantasy game-sprite style exactly, the same dark outline, the same chunky painterly brush texture, the same colours and the same soft top-left light.

Draw one wide landscape sprite sheet (3:2) holding exactly 4 full-body key poses of this one same character in a single horizontal row, evenly spaced, with clear empty space between them so that no pose touches or overlaps another and nothing is cut off by the picture's edge. Every pose is the same character at the same scale and the same height, with the same armour, tusks, cleaver, buckler and colours as image 1, facing right in the same three-quarter side view as image 1, with the feet of every pose resting on the same invisible horizontal ground line. Fully transparent background. No ground, no floor, no cast shadow, no dust, no motion lines, no swing trails, no glow, no blood drops, no text, no letters, no numbers, no labels, no frames, no borders.

The poses, left to right:
1. The exact pose of image 1, copied unchanged (the reference pose).
2. Arrival, first step: striding in with the lead foot reaching far forward and just touching down, the body still leaning back behind it, the buckler held close.
3. Arrival, shoulders follow: the weight rolling forward over the lead foot, the shoulders and boar head pushed forward and low, the cleaver trailing behind.
4. Arrival, stance opens: both feet planted wide, the chest squared and opened, the buckler swung out to the front and the cleaver lifted ready at his side, a challenging snarl.
```

### `t2_arrival.png`

```text
Image 1 is the character to draw, the Boar Raider: a stocky upright boar-headed raider with a dark brown bristly mane, pink snout, two pale curved tusks, brown fur, rusty layered riveted iron pauldrons and bracers, a crimson tunic with a red neck scarf, crossed leather straps and a belt with a square buckle, fur-trimmed brown leather boots, a square butcher's cleaver with a rust-stained blade in his rear hand, and a small round iron-rimmed wooden buckler with an iron boss on his leading arm. Image 2 is the approved style sheet he comes from (he is the top left figure): match its hand-painted medieval fantasy game-sprite style exactly, the same dark outline, the same chunky painterly brush texture, the same colours and the same soft top-left light.

Draw one wide landscape sprite sheet (3:2) holding exactly 4 full-body key poses of this one same character in a single horizontal row, evenly spaced, with clear empty space between them so that no pose touches or overlaps another and nothing is cut off by the picture's edge. Every pose is the same character at the same scale and the same height, with the same armour, tusks, cleaver, buckler and colours as image 1, facing right in the same three-quarter side view as image 1, with the feet of every pose resting on the same invisible horizontal ground line. Fully transparent background. No ground, no floor, no cast shadow, no dust, no motion lines, no swing trails, no glow, no blood drops, no text, no letters, no numbers, no labels, no frames, no borders.

The poses, left to right:
1. The exact pose of image 1, copied unchanged (the reference pose).
2. Arrival, first step: striding in with the lead foot reaching far forward and just touching down, the body still leaning back behind it, the buckler held close.
3. Arrival, shoulders follow: the weight rolling forward over the lead foot, the shoulders and boar head pushed forward and low, the cleaver trailing behind.
4. Arrival, stance opens: both feet planted wide, the chest squared and opened, the buckler swung out to the front and the cleaver lifted ready at his side, a challenging snarl.

The cleaver, in every figure: it is exactly the cleaver of image 1 and exactly its size, a short square butcher's cleaver whose blade is no longer than his forearm; it never grows, never becomes a sword or a long knife. In figures 2 and after he grips it so that it still reads as a blade when the figure is drawn very small: the wrist is cocked so that the blade stands at a clear angle to the forearm, never in line with it; the whole pale steel rectangle of the blade is held out clear of his body with empty background all around it; the dark wooden handle in his brown fist shows between the forearm and the blade. The blade never lies along the arm and never overlaps the tunic, a leg or the buckler.

The tunic, in every figure: the crimson tunic's ragged front flap and hem are the same as in image 1, the same length and the same tatters. The buckler stays in sight on his leading arm in every figure.
```

### `t1_windup.png`

```text
Image 1 is the character to draw, the Boar Raider: a stocky upright boar-headed raider with a dark brown bristly mane, pink snout, two pale curved tusks, brown fur, rusty layered riveted iron pauldrons and bracers, a crimson tunic with a red neck scarf, crossed leather straps and a belt with a square buckle, fur-trimmed brown leather boots, a square butcher's cleaver with a rust-stained blade in his rear hand, and a small round iron-rimmed wooden buckler with an iron boss on his leading arm. Image 2 is the approved style sheet he comes from (he is the top left figure): match its hand-painted medieval fantasy game-sprite style exactly, the same dark outline, the same chunky painterly brush texture, the same colours and the same soft top-left light.

Draw one wide landscape sprite sheet (3:2) holding exactly 4 full-body key poses of this one same character in a single horizontal row, evenly spaced, with clear empty space between them so that no pose touches or overlaps another and nothing is cut off by the picture's edge. Every pose is the same character at the same scale and the same height, with the same armour, tusks, cleaver, buckler and colours as image 1, facing right in the same three-quarter side view as image 1, with the feet of every pose resting on the same invisible horizontal ground line. Fully transparent background. No ground, no floor, no cast shadow, no dust, no motion lines, no swing trails, no glow, no blood drops, no text, no letters, no numbers, no labels, no frames, no borders.

The poses, left to right:
1. The exact pose of image 1, copied unchanged (the reference pose).
These three are the wind-up of a horizontal cleaver hook; the feet stay planted in the same place in all three.
2. Wind-up one: he halts with the lead foot planted flat and lowers his shoulders, knees bent, head ducked, the cleaver starting to draw back.
3. Wind-up two: the torso twists away to the rear, the cleaver pulled far back behind him at shoulder height, the buckler tucked tight against the chest.
4. Wind-up three: fully loaded like a drawn bow, the back arched and coiled, the cleaver raised high and far behind his head, the jaw open in a roar, the tusks forward, the rear heel dug in.
```

### `t2_windup.png`

```text
Image 1 is the character to draw, the Boar Raider: a stocky upright boar-headed raider with a dark brown bristly mane, pink snout, two pale curved tusks, brown fur, rusty layered riveted iron pauldrons and bracers, a crimson tunic with a red neck scarf, crossed leather straps and a belt with a square buckle, fur-trimmed brown leather boots, a square butcher's cleaver with a rust-stained blade in his rear hand, and a small round iron-rimmed wooden buckler with an iron boss on his leading arm. Image 2 is the approved style sheet he comes from (he is the top left figure): match its hand-painted medieval fantasy game-sprite style exactly, the same dark outline, the same chunky painterly brush texture, the same colours and the same soft top-left light.

Draw one wide landscape sprite sheet (3:2) holding exactly 4 full-body key poses of this one same character in a single horizontal row, evenly spaced, with clear empty space between them so that no pose touches or overlaps another and nothing is cut off by the picture's edge. Every pose is the same character at the same scale and the same height, with the same armour, tusks, cleaver, buckler and colours as image 1, facing right in the same three-quarter side view as image 1, with the feet of every pose resting on the same invisible horizontal ground line. Fully transparent background. No ground, no floor, no cast shadow, no dust, no motion lines, no swing trails, no glow, no blood drops, no text, no letters, no numbers, no labels, no frames, no borders.

The poses, left to right:
1. The exact pose of image 1, copied unchanged (the reference pose).
These three are the wind-up of a horizontal cleaver hook; the feet stay planted in the same place in all three, and each pose is a clearly different silhouette from the one before.
2. Wind-up one: he halts with the lead foot planted flat and lowers his shoulders, knees bent, head ducked behind the buckler, the cleaver hand drawn back to his rear hip with the short blade pointing down and back, clear of the leg.
3. Wind-up two: the torso twists away to the rear, the cleaver arm bent and pulled back behind him at shoulder height, the short square blade standing upright from the fist behind his mane against the empty background, the buckler held forward at chest height.
4. Wind-up three: fully loaded like a drawn bow, the back arched and coiled, the cleaver arm raised high above and behind his head, the short square blade standing clear above the mane against the empty background, the jaw open in a roar, the tusks forward, the rear heel dug in, the buckler low in front.

The cleaver, in every figure: it is exactly the cleaver of image 1 and exactly its size, a short square butcher's cleaver whose blade is no longer than his forearm and as wide as it is in image 1; it never grows, never becomes a sword, a machete or a long knife. In figures 2 and after he grips it so that it still reads as a blade when the figure is drawn very small: the wrist is cocked so that the blade stands at a clear angle to the forearm, never in line with it; the whole pale steel rectangle of the blade is held out clear of his body with empty background all around it; the dark wooden handle in his brown fist shows between the forearm and the blade.

The tunic, in every figure: the crimson tunic's ragged front flap and hem are the same as in image 1, the same length and the same tatters. The buckler stays in sight on his leading arm in every figure, its round face toward the viewer.
```

### `t1_strike.png`

```text
Image 1 is the character to draw, the Boar Raider: a stocky upright boar-headed raider with a dark brown bristly mane, pink snout, two pale curved tusks, brown fur, rusty layered riveted iron pauldrons and bracers, a crimson tunic with a red neck scarf, crossed leather straps and a belt with a square buckle, fur-trimmed brown leather boots, a square butcher's cleaver with a rust-stained blade in his rear hand, and a small round iron-rimmed wooden buckler with an iron boss on his leading arm. Image 2 is the approved style sheet he comes from (he is the top left figure): match its hand-painted medieval fantasy game-sprite style exactly, the same dark outline, the same chunky painterly brush texture, the same colours and the same soft top-left light.

Draw one wide landscape sprite sheet (3:2) holding exactly 4 full-body key poses of this one same character in a single horizontal row, evenly spaced, with clear empty space between them so that no pose touches or overlaps another and nothing is cut off by the picture's edge. Every pose is the same character at the same scale and the same height, with the same armour, tusks, cleaver, buckler and colours as image 1, facing right in the same three-quarter side view as image 1, with the feet of every pose resting on the same invisible horizontal ground line. Fully transparent background. No ground, no floor, no cast shadow, no dust, no motion lines, no swing trails, no glow, no blood drops, no text, no letters, no numbers, no labels, no frames, no borders.

The poses, left to right:
1. The exact pose of image 1, copied unchanged (the reference pose).
These three are the strike of a horizontal cleaver hook swung from behind him across his front; the feet stay planted in the same place in all three and he does not lunge.
2. Strike one: the cleaver arm snaps forward, fully stretched out in front of him at chest height with the blade leading, the heel planted, the torso whipped round to the front, the buckler pulled back to the hip.
3. Strike two: the cleaver drawn through the centre, the arm sweeping low across the front of his body, the blade pointing down and forward, the shoulders rotated past square.
4. Strike three: the follow-through, the cleaver arm crossed beyond his near shoulder to the far side of the body, the torso twisted fully through, the head following the blade.
```

### `t2_strike.png`

```text
Image 1 is the character to draw, the Boar Raider: a stocky upright boar-headed raider with a dark brown bristly mane, pink snout, two pale curved tusks, brown fur, rusty layered riveted iron pauldrons and bracers, a crimson tunic with a red neck scarf, crossed leather straps and a belt with a square buckle, fur-trimmed brown leather boots, a square butcher's cleaver with a rust-stained blade in his rear hand, and a small round iron-rimmed wooden buckler with an iron boss on his leading arm. Image 2 is the approved style sheet he comes from (he is the top left figure): match its hand-painted medieval fantasy game-sprite style exactly, the same dark outline, the same chunky painterly brush texture, the same colours and the same soft top-left light.

Draw one wide landscape sprite sheet (3:2) holding exactly 4 full-body key poses of this one same character in a single horizontal row, evenly spaced, with clear empty space between them so that no pose touches or overlaps another and nothing is cut off by the picture's edge. Every pose is the same character at the same scale and the same height, with the same armour, tusks, cleaver, buckler and colours as image 1, facing right in the same three-quarter side view as image 1, with the feet of every pose resting on the same invisible horizontal ground line. Fully transparent background. No ground, no floor, no cast shadow, no dust, no motion lines, no swing trails, no glow, no blood drops, no text, no letters, no numbers, no labels, no frames, no borders.

The poses, left to right:
1. The exact pose of image 1, copied unchanged (the reference pose).
These three are the strike of a horizontal cleaver hook swung from behind him across his front; the feet stay planted in the same place in all three and he does not lunge.
2. Strike one: the cleaver arm snaps forward, stretched out in front of him at chest height, the short square blade leading and standing upright from the fist like a hatchet, the heel planted, the torso whipped round to the front, the buckler held low at his near hip, its whole round face toward the viewer.
3. Strike two: the cleaver drawn through the centre, the arm sweeping low in front of him, the short square blade pointing down and forward, clear of his legs, the shoulders rotated past square, the buckler still at his near hip facing the viewer.
4. Strike three: the follow-through, the cleaver arm swung through to the far side, the short square blade showing whole beyond his far shoulder against the empty background, the torso twisted fully through, the head following the blade, the buckler swung out behind at arm's length, in sight.

The cleaver, in every figure: it is exactly the cleaver of image 1 and exactly its size, a short square butcher's cleaver whose blade is no longer than his forearm; it never grows, never becomes a sword or a long knife. In figures 2 and after he grips it so that it still reads as a blade when the figure is drawn very small: the wrist is cocked so that the blade stands at a clear angle to the forearm, never in line with it; the whole pale steel rectangle of the blade is held out clear of his body with empty background all around it; the dark wooden handle in his brown fist shows between the forearm and the blade. The blade never lies along the arm and never overlaps the tunic, a leg or the buckler.

The tunic, in every figure: the crimson tunic's ragged front flap and hem are the same as in image 1, the same length and the same tatters. The buckler stays in sight on his leading arm in every figure.
```

### `t3_strike.png`

```text
Image 1 is the character to draw, the Boar Raider: a stocky upright boar-headed raider with a dark brown bristly mane, pink snout, two pale curved tusks, brown fur, rusty layered riveted iron pauldrons and bracers, a crimson tunic with a red neck scarf, crossed leather straps and a belt with a square buckle, fur-trimmed brown leather boots, a square butcher's cleaver with a rust-stained blade in his rear hand, and a small round iron-rimmed wooden buckler with an iron boss on his leading arm. Image 2 is the approved style sheet he comes from (he is the top left figure): match its hand-painted medieval fantasy game-sprite style exactly, the same dark outline, the same chunky painterly brush texture, the same colours and the same soft top-left light.

Draw one wide landscape sprite sheet (3:2) holding exactly 4 full-body key poses of this one same character in a single horizontal row, evenly spaced, with clear empty space between them so that no pose touches or overlaps another and nothing is cut off by the picture's edge. Every pose is the same character at the same scale and the same height, with the same armour, tusks, cleaver, buckler and colours as image 1, facing right in the same three-quarter side view as image 1, with the feet of every pose resting on the same invisible horizontal ground line. Fully transparent background. No ground, no floor, no cast shadow, no dust, no motion lines, no swing trails, no glow, no blood drops, no text, no letters, no numbers, no labels, no frames, no borders.

The poses, left to right:
1. The exact pose of image 1, copied unchanged (the reference pose).
These three are the strike of a cleaver hook that is thrown forward, toward the right of the picture, the way he faces; in all three the cleaver is in front of him, on the right side of his body, never behind his back; the feet stay planted in the same place in all three and he does not lunge.
2. Strike one: the cleaver arm snaps forward over the top of the buckler, stretched out toward the right at head height, the short square blade standing upright from the fist in front of his snout against the empty background, the heel planted, the torso whipped round to the front, the buckler dropped to his near hip.
3. Strike two: the full reach: the cleaver arm stretched straight out toward the right at chest height as far as it goes, the short square blade angled down and forward at the very front of the figure, beyond the buckler, against the empty background, the shoulders rotated past square, the snout low behind the arm.
4. Strike three: the follow-through: the cleaver arm swept down, the fist beside his leading knee, the short square blade pointing down and forward in front of the leading shin against the empty background, the torso bowed forward over the lead leg, the head down following the blade, the buckler swung back beside his rear hip, still in sight.

The cleaver, in every figure: it is exactly the cleaver of image 1 and exactly its size, a short square butcher's cleaver whose blade is no longer than his forearm and as wide as it is in image 1; it never grows, never becomes a sword, a machete or a long knife. In figures 2 and after he grips it so that it still reads as a blade when the figure is drawn very small: the wrist is cocked so that the blade stands at a clear angle to the forearm, never in line with it; the whole pale steel rectangle of the blade is held out clear of his body with empty background all around it; the dark wooden handle in his brown fist shows between the forearm and the blade.

The tunic, in every figure: the crimson tunic's ragged front flap and hem are the same as in image 1, the same length and the same tatters. The buckler stays in sight on his leading arm in every figure, its round face toward the viewer.
```

### `t1_recovery.png`

```text
Image 1 is the character to draw, the Boar Raider: a stocky upright boar-headed raider with a dark brown bristly mane, pink snout, two pale curved tusks, brown fur, rusty layered riveted iron pauldrons and bracers, a crimson tunic with a red neck scarf, crossed leather straps and a belt with a square buckle, fur-trimmed brown leather boots, a square butcher's cleaver with a rust-stained blade in his rear hand, and a small round iron-rimmed wooden buckler with an iron boss on his leading arm. Image 2 is the approved style sheet he comes from (he is the top left figure): match its hand-painted medieval fantasy game-sprite style exactly, the same dark outline, the same chunky painterly brush texture, the same colours and the same soft top-left light.

Draw one wide landscape sprite sheet (3:2) holding exactly 4 full-body key poses of this one same character in a single horizontal row, evenly spaced, with clear empty space between them so that no pose touches or overlaps another and nothing is cut off by the picture's edge. Every pose is the same character at the same scale and the same height, with the same armour, tusks, cleaver, buckler and colours as image 1, facing right in the same three-quarter side view as image 1, with the feet of every pose resting on the same invisible horizontal ground line. Fully transparent background. No ground, no floor, no cast shadow, no dust, no motion lines, no swing trails, no glow, no blood drops, no text, no letters, no numbers, no labels, no frames, no borders.

The poses, left to right:
1. The exact pose of image 1, copied unchanged (the reference pose).
These three are the recovery after a heavy cleaver swing; he is open and off balance and the feet stay near the same place.
2. Recovery one: hunched and overbalanced forward, the cleaver hanging low past his knees on the far side, the head down, the buckler arm flung out behind for balance.
3. Recovery two: pulling the cleaver arm back in under his ribs, the torso beginning to straighten, still bent, breathing hard.
4. Recovery three: resetting the lead foot, standing nearly upright again with the buckler coming back to the front and the cleaver returning to his side.
```

### `t2_recovery.png`

```text
Image 1 is the character to draw, the Boar Raider: a stocky upright boar-headed raider with a dark brown bristly mane, pink snout, two pale curved tusks, brown fur, rusty layered riveted iron pauldrons and bracers, a crimson tunic with a red neck scarf, crossed leather straps and a belt with a square buckle, fur-trimmed brown leather boots, a square butcher's cleaver with a rust-stained blade in his rear hand, and a small round iron-rimmed wooden buckler with an iron boss on his leading arm. Image 2 is the approved style sheet he comes from (he is the top left figure): match its hand-painted medieval fantasy game-sprite style exactly, the same dark outline, the same chunky painterly brush texture, the same colours and the same soft top-left light.

Draw one wide landscape sprite sheet (3:2) holding exactly 4 full-body key poses of this one same character in a single horizontal row, evenly spaced, with clear empty space between them so that no pose touches or overlaps another and nothing is cut off by the picture's edge. Every pose is the same character at the same scale and the same height, with the same armour, tusks, cleaver, buckler and colours as image 1, facing right in the same three-quarter side view as image 1, with the feet of every pose resting on the same invisible horizontal ground line. Fully transparent background. No ground, no floor, no cast shadow, no dust, no motion lines, no swing trails, no glow, no blood drops, no text, no letters, no numbers, no labels, no frames, no borders.

The poses, left to right:
1. The exact pose of image 1, copied unchanged (the reference pose).
These three are the recovery after a heavy cleaver swing; he is open and off balance and the feet stay near the same place.
2. Recovery one: hunched and overbalanced forward, the cleaver hanging low past his knees on the far side, the head down, the buckler arm flung out behind for balance.
3. Recovery two: pulling the cleaver arm back in under his ribs, the torso beginning to straighten, still bent, breathing hard.
4. Recovery three: resetting the lead foot, standing nearly upright again with the buckler coming back to the front and the cleaver returning to his side.

The cleaver, in every figure: it is exactly the cleaver of image 1 and exactly its size, a short square butcher's cleaver whose blade is no longer than his forearm; it never grows, never becomes a sword or a long knife. In figures 2 and after he grips it so that it still reads as a blade when the figure is drawn very small: the wrist is cocked so that the blade stands at a clear angle to the forearm, never in line with it; the whole pale steel rectangle of the blade is held out clear of his body with empty background all around it; the dark wooden handle in his brown fist shows between the forearm and the blade. The blade never lies along the arm and never overlaps the tunic, a leg or the buckler.

The tunic, in every figure: the crimson tunic's ragged front flap and hem are the same as in image 1, the same length and the same tatters. The buckler stays in sight on his leading arm in every figure.
```

### `t1_death.png`

```text
Image 1 is the character to draw, the Boar Raider: a stocky upright boar-headed raider with a dark brown bristly mane, pink snout, two pale curved tusks, brown fur, rusty layered riveted iron pauldrons and bracers, a crimson tunic with a red neck scarf, crossed leather straps and a belt with a square buckle, fur-trimmed brown leather boots, a square butcher's cleaver with a rust-stained blade in his rear hand, and a small round iron-rimmed wooden buckler with an iron boss on his leading arm. Image 2 is the approved style sheet he comes from (he is the top left figure): match its hand-painted medieval fantasy game-sprite style exactly, the same dark outline, the same chunky painterly brush texture, the same colours and the same soft top-left light.

Draw one wide landscape sprite sheet (3:2) holding exactly 4 full-body key poses of this one same character in a single horizontal row, evenly spaced, with clear empty space between them so that no pose touches or overlaps another and nothing is cut off by the picture's edge. Every pose is the same character at the same scale and the same height, with the same armour, tusks, cleaver, buckler and colours as image 1, facing right in the same three-quarter side view as image 1, with the feet of every pose resting on the same invisible horizontal ground line. Fully transparent background. No ground, no floor, no cast shadow, no dust, no motion lines, no swing trails, no glow, no blood drops, no text, no letters, no numbers, no labels, no frames, no borders.

The poses, left to right:
1. The exact pose of image 1, copied unchanged (the reference pose).
These three are his fall; no wound, no blood, no cut parts.
2. Death one: locked in a recoil, twisted away from a blow, head thrown back, arms flung open, the cleaver slipping from his fingers, the body rigid.
3. Death two: folding, one knee buckled to the ground, the torso slumping forward and sideways, the buckler dropping, the head lolling.
4. Death three: dropped whole and limp on his side on the ground line, lying flat, the cleaver and buckler lying beside him, eyes closed.
```
