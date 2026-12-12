# Recipe: the Siege Sapper's keys (`enemy_la1_siege_sapper`, EN1-5)

Kept by bodies_builder (Q3, P4 of `work/SAMPLE-MAP.md`). Newest take last within its piece. Every claim below is MEASURED on the files of this folder unless it says otherwise.

STATE (Dec 5, 2026, 9:13 AM MT): THE KEYS ARE CUT AND PACKED BY `npm run art` ON THIS TREE: 17 keys (move 4, idle 2, hit 2, arrival 3, wind-up 3, death 3) and their dark outline, 34 frames of the part, pack `la1`; his line stands in `src/world/bodies/index.ts` (regular, event, helper). NOT APPROVED: generated working pictures. THE BLAST'S KEYS ARE OWED (3 and 3 by l.286; `tests/world/bodies/keys.test.ts`, BLAST_OWED): not painted before the scene's item of the blast stands, and then set beside the effects painter's burst and the giants' painter's keg on one sheet before either is packed (the lead's ruling of Dec 5, 2026, 8:24 AM MT). The look of 8:18 AM MT had the lead's yes at 8:24 AM MT with the run retaken once so that the legs swap.

Generated pictures are in the game by Partner's ruling of Dec 4, 2026. Nothing of the game is sold, listed on a store or given a copyright line before Brandon's word in writing.

## The body test's word (`"dangerTest": true`; Dec 12, 2026, 3:57 AM MT; row O3229 of `work/OWED.md`; by code, no picture generated)

`part.json` says `"dangerTest": true` at its top: the sheets' packer (`pipeline/art/pack.mjs`, the sheets builder's; his words of Dec 12, 2026, 2:08 and 2:26 AM MT) is to measure every frame of this part at the final cut size and recolour it where it stands over the line (`game-plan/GAME-PLAN-settings.md` l.121, the body test; l.124, its point (c)). The word is written by `python3 assets-src/body-common/danger-word.py`, never by hand; `python3 assets-src/body-common/danger-word.py --check` writes nothing and says whether a file would change. THE MAKERS RUN AGAIN KEEP IT (the lead's pr143 (3) of Dec 12, 2026: "each part's OWN MAKER, run again, keeps the word"): MEASURED on a copy of main's folder without `proof/` (Dec 12, 2026, 3:57 AM MT): `python3 assets-src/body-la1-siege-sapper/derive.py`, then `python3 assets-src/body-common/bake.py --again body-la1-siege-sapper`: 89 of 89 files came out the same bytes (sha256 before and after), the word in `part.json`. WHAT IT IS NOT: no picture is drawn again and no pixel of this folder is changed by it (l.123, point (b): the remedy is by code, at the cut). RED UNTIL THE PACKER RECOLOURS: `tests/world/bodies/danger.test.ts` measures the frames the pack holds and stays red until the sheets builder's packer measures and recolours at the cut and the pack is made anew; MEASURED by that test on the committed pack of main e6621f0f (Dec 12, 2026, 3:48 AM MT): no frame over. This part's `part.json` is a source of the pack `la1`: `node pipeline/art/pack.mjs --check` is red for that pack and the committed pack stands stale by it until the sheets builder packs anew.

## The plan's lines

- `game-plan/GAME-PLAN-catalogue.md` (read from `src/data/catalogue.json`): `enemy_la1_siege_sapper`, Siege Sapper, LA1, `Regular: Sapper`, base picture `EN1-5 take 2`, `Tougher: EN7-5; rim form: EN11-3`.
- `game-plan/ENEMIES-rosters.md` l.74 to l.80: `Size: 1x | Stats: Light health, Heavy damage, Run speed | First met: Level 3`; the look (a stout badger-folk sapper in a riveted leather skullcap and tan work tunic, a miner's pick and a rope coil at his belt, hugging an iron-banded black-powder keg with a sparking lit fuse).
- SIZE: the row Light of `game-plan/BALANCE-feel.md` l.236 (0.70 L; l.244: among `Size: 1x` regulars the health class picks the row), read from `src/data` by `look-proof.py`, never typed.
- HIS CARDS, `game-plan/ENEMIES-behaviours.md` l.274 to l.309: Lit Fuse (l.278 to l.287; frames 3 / 3 / 3), Deep Fuse of the elite (l.289 to l.298; 4 / 4 / 3), Dead Fuse (l.300 to l.309; 0 / 3 / 3). The regular's set (l.622 to l.629, the column Regular): move 4, idle 2, arrival 3, wind-up 3, strike 3, recovery 3, hit 2, death 3.
- WHAT HIS KIND NEEDS AND NO CODE GIVES TODAY (asked of the lead for `kit/REQUESTS.md` in the mail of this look; see the report): at his live blast the rules take the body off the field on the strike's first tick (`src/sim/enemies/sapper.ts` l.172, `host.perish`; `src/sim/enemies/index.ts` l.1958, `fall(..., false)`: no `enemyKilled` is sent), and the scene keeps a dead body for its painter only at a kill (`src/scenes/level/bodies.ts` l.289, `killed`). So the strike's three keys and the recovery's three (the card's S1 to S3 and R1 to R3: `no body left to hit or push`, l.284) have no item to be drawn on. Until an item stands they are not painted.

## Tool, model, pictures passed in

- Tool: `generate_image` of the workspace, `model: "gpt_image_2_6_flare"` named in the call, `background: "transparent"`, `aspect_ratio: "16:9"`.
- Passed in, in this order: (1) `passed-in/EN1-5-crop.png` (404x472; the paint is 356x424: the Sapper cut off the approved sheet by the sheet's own alpha with his fuse's loose sparks laid back, on white with a margin; by `cut-approved.py`; a crop of an approved picture, not a made one); (2) the approved sheet EN1 (git blob `da9a41463e4702f98ec2af32c27ff19d11298756`). Nothing else; no rejected direction; no working picture.
- The prompts, whole, by file: `original/prompts.json`.

## Takes: 7 made, 5 kept. No piece is at 12 takes.

All by `gpt_image_2_6_flare`, 16:9, transparent. Every take was looked at whole at its full size: no letter, no number, no brand, no other game's art; one badger, one keg, one fuse on every figure.

| File under `original/` | Clip | Take of its clip | Size, bytes; made | sha256 of the tool's file | State |
|---|---|---|---|---|---|
| `not-kept/t1_move.png` | the look: the approved pose, then the run's four keys | 1 | 2128x739, 1,314,569; Dec 5, 2026, 8:16 AM MT | `433e1cd13b16d58d85697ad347eafc9c38850f85556df5c0873bdb34db804c8d` | NOT KEPT as keys: the look the lead said yes to; in figures 2 and 4 the same boot led. Replaced by the retake. |
| `t2_move.png` | the run, retaken once (the lead, 8:24 AM MT: near boot forward, passing, far boot forward, passing) | 2 | 2161x728, 1,477,216; 8:50 AM MT | `4aa44288c1a5d9086c0070ce841f932f47a7a93591309efe525fcd01821790c5` | KEPT: `move-1` to `move-4` (figure 1 is the yardstick). Four leg silhouettes: wide contact with both boots down, passing tall on the near leg, open with the rear boot kicked up, compact and low with the front boot lifted. |
| `t1_idlehit.png` | the idle and the hit | 1 | 2172x724, 1,622,860; 8:52 AM MT | `0c6773473f495bbc556659b1242c0d12a7701839a4ac4f440ffbe7ff6572014d` | KEPT: `idle-1`, `idle-2`, `hit-1`, `hit-2`. |
| `t1_arrival.png` | the arrival | 1 | 1902x827, 1,436,445; 8:52 AM MT | `a1d4df2c4c51edfdc1ab49667e5ed4ee037eb71b90d1b37e78c5d9ba80780aac` | KEPT: `arrival-1` to `arrival-3`. The first key leans back only a little. |
| `not-kept/t1_windup.png` | the wind-up of the Lit Fuse | 1 | 1774x887, 1,343,314; 8:52 AM MT | `aade2eb38381e1df00905ec82e37b5b39f07620c9491eea1d20877229d3528e2` | NOT KEPT: in W2 the face is not turned away (l.282). Passed in to the next take. |
| `t2_windup.png` | the wind-up, an edit of take 1 (W2's face turned away) | 2 | 1774x887, 1,312,063; 8:53 AM MT | `cbabe09ee319f6acb521faa0877bf989de56bc894e80b54ee0a7a0cfea07c580` | KEPT: `windup-1` (plants the keg), `windup-2` (both arms over it, the face turned away, eyes shut), `windup-3` (the largest silhouette, the fuse a stub). |
| `t1_death.png` | the death | 1 | 2056x765, 1,316,641; 8:52 AM MT | `ed6a313e3b6e33ac58dafa72673008888d486e92cf33c6e3a7e217d344824a29` | KEPT: `death-1` (recoil, the keg sagging), `death-2` (folding, a dim ember), `death-3` (down, the fuse out). |

## The cut, the outline, the part

- `cut-keys.py` (the Boar's rule of the height and the Hound's anchor: the mean column of the alpha; its header says why), `keys.json` (the reference EN1-5 at 417 px by the cutter's rule; one canvas 768 by 640, the feet at 384, 600; five sheets), `keys/` (17 keys and `index.json`). MEASURED factors a sheet: move 0.9026, idle and hit 0.89871, arrival 0.83567, wind-up 0.7958, death 0.81765.
- `derive.py` (the Boar's): `edge/` (the dark outline, 17), `flash/` (17, written and in no part: the flash is laid by code, the rule in force), `marks.json`. MEASURED: 17 keys, pinholes closed 14, the pale line's strength 0 (the dark outline alone: Brandon's word of Dec 4, 2026, 8:05 PM MT).
- `part.json`: pack `la1`, 417 px = 0.7 L (PICK: `game-plan/BALANCE-feel.md` l.236, l.244), anchor 384, 600; 34 frames (17 keys, 17 edges); the look `enemy_la1_siege_sapper`, form `regular`; sets move, idle, hit, arrival, windup, death. NO strike and NO recovery set: the blast is owed.
- `top.json`: written by `BODIES_WRITE=1 npx vitest run tests/world/bodies/top.test.ts`.
- THE DANGER'S COLOUR on the keys, MEASURED by the plan's own tool (`research/round6/tools/danger_check.py`, its window 20 and its limit 0.1 percent of the paint): the most on a key is 11 px of 84,458 (arrival-3, 0.013 percent); 11 of the 17 keys hold 2 px or fewer. `proof/danger-measures.json`.

## What the code needed (red first, `tests/world/bodies/sapper.test.ts`)

- A FAULT OF THE TELL'S COUNT, FOUND ON HIM AND MENDED: `clip.ts`, `tellKeys`, counted n = max(3, ceil(T / 0.35)) in the machine's numbers. The Lit Fuse's 1.05 s over 0.35 s is three by the plan and 3.0000000000000004 by the machine, so the painter asked a FOURTH wind-up key from tick 51 of the 63: a key no card paints (3 / 3 / 3), and nothing of the body was drawn through the last fifth of the tell. MEASURED red (the test: 4 keys, and `tick 51: expected [] to have a length of 3`), then green. It changes no packed body: every other card of the regular's column asks three by either count, and an elite's column asks four by its own count. The giants' `big.ts` l.106 holds the same line with the same 0.35 s (told to its owner).
- `plan.ts`, `cardCooldownOrNoneS`: a card played once in a life gives no cooldown (l.280); the dev page threw on him. `dev/still.mjs --play --tell`: the card's stills stop at the release.

## The play sheets (the game's own painter, from the packed keys)

`play-proof.py` (the Ogre-Knight's, with this body's column and card): three sheets under `proof/`, `Dusk Knight - Siege Sapper played by his painter tick by tick on land 1's painted floor beside EN1-5 (main 5c604899), part 1 of 3 ... 1690x1646.jpg` (wide at 100 percent), `part 2 of 3 ... 2010x1866.jpg` (upright phone at 100 percent), `part 3 of 3 ... 2370x1950.jpg` (wide at 300 percent), and `proof/play-measures.json`. MEASURED on the flat stills: wide, the plan's 56.0 px, EN1-5 painted 56 px; the run stands 52 to 55 px above the feet's line; the wind-up's keys 40 to 41, 41 to 42 and 43 to 45 px high and 43, 42 and 46 px wide; the death 54x47, 42x48, 31x66. Upright phone, the plan's 67.5 px, EN1-5 painted 68 px: the run 62 to 66 px; the wind-up 48 to 49, 49 to 50, 52 to 53 px high and 52, 50, 56 px wide; the death 64x57, 50x57, 36x80.

## FAULTS a fresh eye would name on the keys as played (no number: the comparison sets do not exist)

1. THE PLANTED KEG IS ANOTHER KEG: in the wind-up the keg stands upright, browner and wider than the dark keg he carries on the run (a redrawing by the tool, kind: a prop that changes between clips).
2. W3 IS THE LARGEST SILHOUETTE BY A LITTLE: 46 px wide against 43 and 42 at the wide window; the plan asks the largest silhouette and the bristling fur gives it, not a new shape.
3. THE SPARK IS SMALL at the game's size on the run (a few px at the wide window), and in the wind-up it carries a soft halo.
4. ON THE PALEST FLOOR his tans and browns stand near the floor's own colour; the dark outline, the dark keg and the white stripe of the face carry him. THE OUTLINE JUDGE (rule 7 of addendum 027) HAS NOT RUN ON HIM: it is owed at the hand-in.
5. The arrival's first key leans back only a little; the death's third key lies 66 px long at the wide window, longer than he stands tall (he lies down).

## The look sheet

`look-proof.py` (the Ogre-Knight's, with this body's name, figure, size row and count): `proof/Dusk Knight - Siege Sapper look, take 1, at the game size on land 1's painted floor beside EN1-5, four windows at 100 percent and wide at 300 (main 5c604899) - 1582x1839.jpg`, and `proof/look-measures-take-1.json`. The floor is land 1's painted floor as the game's own window draws it (`node src/world/bodies/dev/still.mjs --seed 20261202 --floor painted`), at each window's palest and darkest place. MEASURED by the script: the approved figure's painted height is 56 px at the wide window (the plan's 56.0), 69 at the iPad (69.0), 68 at the upright and the sideways phone (67.5); the take's five figures at the tool's size are 378x442, 382x433, 341x445, 389x445, 344x430.

## FAULTS a fresh eye named on the look of take 1 (no number: the comparison sets do not exist)

1. THE TWO STRIDES ARE NEAR ONE PICTURE: in figures 2 and 4 the same boot leads (the legs do not swap as asked), so the loop of four may read as a two-beat hop, not a run.
2. THE SPARK IS SMALL at the game's size (SEEN at 300 percent, not measured: a few px at the wide window). It is the body's one bright mark and the Lit Fuse's first sign.
3. ON THE PALEST FLOOR (the ochre earth) his tans and browns stand near the floor's own colour; the dark keg and the white stripe of the face carry him. The dark outline the game lays is not on this sheet (the figures are as the tool drew them).
4. Figure 1, asked as an unchanged copy of EN1-5, is a redrawing (SEEN, not measured): the apron's hem and the fuse's curl differ from the approved figure's.
