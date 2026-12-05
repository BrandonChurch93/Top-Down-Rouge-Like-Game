# Recipe: the Siege Sapper's keys (`enemy_la1_siege_sapper`, EN1-5)

Kept by bodies_builder (Q3, P4 of `work/SAMPLE-MAP.md`). Newest take last within its piece. Every claim below is MEASURED on the files of this folder unless it says otherwise.

STATE (Dec 5, 2026, 8:18 AM MT): THE LOOK ALONE, ONE TAKE, NOT APPROVED, NOT CUT INTO KEYS, IN NO PACK, NO LINE IN `src/world/bodies/index.ts`. By the lead's order of Dec 5, 2026, 3:44 AM MT (`the look in ONE take at the game's size on land 1's floor beside its approved picture and TO ME before any sheet of keys`) no sheet of keys is made before the lead's word on this look.

Generated pictures are in the game by Partner's ruling of Dec 4, 2026. Nothing of the game is sold, listed on a store or given a copyright line before Brandon's word in writing.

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

## Takes: 1 made, 1 working (the look), 0 kept as keys. No piece is at 12 takes.

| File under `original/` | Clip | Take of its clip | Size, bytes | sha256 of the tool's file | State |
|---|---|---|---|---|---|
| `t1_move.png` | the look: the approved pose, then the run's four keys (near step, rise, far step, drop) | 1 | 2128x739, 1,314,569; Dec 5, 2026, 8:16 AM MT | `433e1cd13b16d58d85697ad347eafc9c38850f85556df5c0873bdb34db804c8d` | WORKING, the look for the lead's word. Looked at whole at its full size on grey: five figures of one badger, one keg, one fuse with one small orange spark each; no letter, no number, no brand, no other game's art, no crimson. |

## The look sheet

`look-proof.py` (the Ogre-Knight's, with this body's name, figure, size row and count): `proof/Dusk Knight - Siege Sapper look, take 1, at the game size on land 1's painted floor beside EN1-5, four windows at 100 percent and wide at 300 (main 5c604899) - 1582x1839.jpg`, and `proof/look-measures-take-1.json`. The floor is land 1's painted floor as the game's own window draws it (`node src/world/bodies/dev/still.mjs --seed 20261202 --floor painted`), at each window's palest and darkest place. MEASURED by the script: the approved figure's painted height is 56 px at the wide window (the plan's 56.0), 69 at the iPad (69.0), 68 at the upright and the sideways phone (67.5); the take's five figures at the tool's size are 378x442, 382x433, 341x445, 389x445, 344x430.

## FAULTS a fresh eye would name on the look (no number: the comparison sets do not exist)

1. THE TWO STRIDES ARE NEAR ONE PICTURE: in figures 2 and 4 the same boot leads (the legs do not swap as asked), so the loop of four may read as a two-beat hop, not a run.
2. THE SPARK IS SMALL at the game's size (SEEN at 300 percent, not measured: a few px at the wide window). It is the body's one bright mark and the Lit Fuse's first sign.
3. ON THE PALEST FLOOR (the ochre earth) his tans and browns stand near the floor's own colour; the dark keg and the white stripe of the face carry him. The dark outline the game lays is not on this sheet (the figures are as the tool drew them).
4. Figure 1, asked as an unchanged copy of EN1-5, is a redrawing (SEEN, not measured): the apron's hem and the fuse's curl differ from the approved figure's.
