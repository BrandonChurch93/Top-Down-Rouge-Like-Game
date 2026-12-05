# Recipe: the Carrion Crow-Swarm's keys (`enemy_la1_carrion_crow_swarm`, EN2-4)

Kept by bodies_builder (Q3; the lead's order of Dec 5, 2026, 3:44 AM MT: "land 1 in order: ... CARRION CROW-SWARM"). Newest take last within its piece. Every claim below is MEASURED on the files of this folder unless it says otherwise.

STATE (Dec 5, 2026, 1:59 PM MT): THE LOOK (take 1, nine crows a body) AND ONE CROW A BODY (take 2), on the lead's ruling of Dec 5, 2026, 1:52 PM MT. No key cut, no part, in no pack; the sheet Brandon sees is not yet made.

Generated pictures are in the game by Partner's ruling of Dec 4, 2026. Nothing of the game is sold, listed on a store or given a copyright line before Brandon's word in writing.

## The plan's lines

- `game-plan/GAME-PLAN-catalogue.md` l.228: `enemy_la1_carrion_crow_swarm`, Carrion Crow-Swarm, LA1, `Regular: Swarmer (event)`, picture `EN2-4`, `Tougher: EN8-4`.
- `game-plan/ENEMIES-rosters.md` l.106 to l.112: "Size: 1x per flock unit | Stats: Fodder health, Graze damage ... First met: Level 5"; l.108 "Tight arrowhead flock of nine glossy blue-black crows banking together in level flight with loose dark feathers trailing behind"; the tougher tier from level 6 (l.111).
- ITS CARD, `game-plan/ENEMIES-behaviours.md` l.112 to l.121, Crow Sweep: the wind-up W1 to W5, the strike S1 to S3 looped at `crow_sweep_pose_rate_per_s` over the crossing, the recovery R1 to R3 "harmless and outside the screen"; l.119 "Frames to draw: 5 / 3 / 3 flock key poses, not a separate cycle per bird; mirror the flock as one shape with independently eased wings".
- THE RULES (read, not run): `src/sim/enemies/crow.ts` (a body's states `tell`, `strike`, `recover`; no touch of its own; the band alone hurts) and `src/sim/director/sweep.ts` (`planSweep`: a sweep is `ev_stampede_size` bodies, `game-plan/BALANCE.md` l.325 "12 to 20 Fodder or Light", in ranks abreast over the lane's width, from one of FOUR edges: a sweep heads right, left, down or up the screen).
- SIZE: the row Fodder of `game-plan/BALANCE-feel.md` l.235 (drawn length 0.55 L, body radius 0.20 L; both read from `src/data` by `look-proof.py`, never typed). A PICK: laid along the flock's WIDTH, as the fliers'.

## Tool, model, pictures passed in

- Tool: `generate_image` of the workspace, `model: "gpt_image_2_6_flare"` named in the call, `background: "transparent"`, `aspect_ratio: "16:9"`.
- Passed in, in this order: (1) `passed-in/EN2-4-crop.png` (604x410; the paint is 556x362 in 42 pieces: the flock cut off the approved sheet by the sheet's own alpha, on white with a margin; by `cut-approved.py`; a crop of an approved picture, not a made one); (2) the approved sheet EN2 (git blob `a094785d9c3574483365535cbd6fa553de94d89a`). Nothing else; no rejected direction; no working picture.
- The prompt, whole: `original/prompts.json`.

## Takes: 2 made (the look; one crow a body); 8 left of the lead's 10. No piece is at 12 takes.

The lead's word for them: the order of Dec 5, 2026, 3:44 AM MT (one take of the look a body); his ruling of Dec 5, 2026, 1:52 PM MT ("TAKES: up to 10 for the body, the look made is the first"; "ONE take of the single crow").

| File under `original/` | What | Take | Size, bytes | sha256 of the tool's file | State |
|---|---|---|---|---|---|
| `t1_look.png` | the look: the approved flock, then the three keys of the strike's wingbeat (burst, flat, upsweep) | 1 | 2138x735, 1,104,805; Dec 5, 2026, 1:18 PM MT | `af2296a493ba5a17fe11962436f13e90864dd100bac13da718e563e27c904e9f` | THE LOOK, NOT A KEY SHEET. Looked at whole at its full size on white in two halves: four flocks of crows; no letter, no number, no brand, no other game's art, no real person. Colour: see below. |
| `t2_one.png` | ONE CROW A BODY: one crow alone, then the three keys of the strike seen from above (burst, flat, upsweep) | 2 | 2079x756, 748,319; Dec 5, 2026, 1:57 PM MT | `3303b20ac9faa6f8dc26764b97e1c510b22a0642cb9c260223232e3a45057b34` | FOR THE SHEET BRANDON SEES; no key cut. Looked at whole at its full size: four single crows heading right, wings to both sides of the heading in all four, the tail fanned behind; no letter, no number, no crimson (the eye amber-orange). Faults: figure 1 is not a copy of a crow of EN2-4 (it is drawn from above like the others, one wing up, one down); the head is in profile on a body seen from above (one eye, the beak side on), so a mirrored crow shows its other cheek; the upsweep's body is drawn about a seventh shorter than the others (to be set to one length by the cutter, beak to tail); the burst's wings are twice as long as the upsweep's are wide: a strong beat. |

## The look sheet

`MAIN=c2535c66 FLOOR_MAIN=1fe21cdc python3 assets-src/body-la1-carrion-crow-swarm/look-proof.py original/t1_look.png`: three parts under `proof/` (four windows at 100 percent; the wide window at 300 percent; a sweep of flocks as the rules form it) and `proof/look-measures-take-1.json`. The floor is land 1's painted floor as the game's own window draws it; its stills were made when this branch held main 1fe21cdc and not again since main moved (the sheet says so). MEASURED by the script: the approved flock's painted width is 44 px at the wide window (the plan's 44.0), 54 at the iPad (54.2), 53 at the upright and the sideways phone (53.0); it stands 29, 35, 35, 35 px tall. The take's four figures at the tool's size: 524x343, 509x373, 503x324, 504x348; at the wide window 44x29, 43x31, 42x27, 42x29. A sweep heading right: 3 bodies abreast; 12 bodies stand in 4 ranks, 20 in 7.

COLOUR, MEASURED on the paint (alpha over 200), mean red, green, blue; mean luminance (Rec. 709 on the stored values); mean of (largest less smallest channel): the approved flock 37.7, 38.8, 44.9; 39.0; 11.6. The take, all four figures together: 39.3, 40.1, 45.1; 40.3; 10.0. Strong red (red over 140, green and blue under 70): 1 px on each (an eye's rim); the eyes are amber. No danger crimson.

## FAULTS a fresh eye would name on the look (no number: the comparison sets do not exist)

1. AT THE PLAN'S SIZE A FLOCK IS A DARK SMUDGE: nine crows in 44 px (wide window) leave about 15 px a crow; beaks and eyes are one or two pixels; on the dark grass the flock is a blue-black blot, on the pale flagstones it reads as birds only at 300 percent.
2. A SWEEP READS AS THREE DARK BARS, not as a flock: the bodies stand 3 abreast with floor between the files (a file every third of the lane, the flock two thirds of that tall) and overlap along their heading (a rank every two radii, the flock longer than that), so each file fuses into one unbroken stripe.
3. THE TAKE HOLDS NO WINGBEAT: figures 2, 3 and 4 were asked as burst, flat and upsweep and are near copies of figure 1 (the wings a little higher in 2; figure 3 a little flatter and narrower); the tool held nine birds in their places and moved no wing. A flock of nine cannot be asked to flap as one picture in this way; a single crow can.
4. A sweep heads down or up the screen as often as across it (four edges), and the picture faces right: mirrored for the left; for down and up it must be turned by code or painted anew. Not shown on the sheet.
5. The loose feathers differ from figure to figure in place and number (they would flicker in a loop).

## The lead's ruling of Dec 5, 2026, 1:52 PM MT, and what is built on it

- ONE CROW A BODY: YES, the lead's working pick, to Brandon once with a sheet, holding nothing. The rules stay (12 to 20 bodies, Fodder, the band alone hurts); the sweep itself is the flock. The card's "5 / 3 / 3 flock key poses, not a separate cycle per bird" is read for its purpose: ONE set of keys, every body starting its wingbeat at a share of the turn of its own (by its id, no random of the draw).
- HEADING BY CODE: YES, if the crow is painted from above enough that a turn reads true, wings to both sides of its heading; right as painted, left mirrored, down and up turned; the shadow laid by code and never turned with the body.
- HEIGHT: its own drawn length read by name, the shadow at the ground point; BOTH HANGS (the drawn length and half of it) shown over a Stampede lane, heading right and heading down, before he rules.
- KEYS 5 / 3 / 3 of one crow: YES; hit 2 and death 3 of the Flier's column if the rules let a crow be hit and die in its tell and its strike (read `src/sim/enemies/crow.ts` and say).
- TAKES: up to 10 for the body, the look the first. NEXT, before any key: this take of the single crow and ONE sheet: a sweep of 12 and of 20 as planSweep forms it, one crow a body BESIDE nine a body, wide and upright phone at 100 percent and wide at 300, the four headings, the two hangs over the lane.
