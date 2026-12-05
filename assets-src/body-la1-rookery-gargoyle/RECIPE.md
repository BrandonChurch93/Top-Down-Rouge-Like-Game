# Recipe: the Rookery Gargoyle's keys (`enemy_la1_rookery_gargoyle`, EN2-3)

Kept by bodies_builder (Q3, P4 of `work/SAMPLE-MAP.md`). Newest take last within its piece. Every claim below is MEASURED on the files of this folder unless it says otherwise.

STATE (Dec 5, 2026, 8:25 AM MT): THE LOOK ALONE, ONE TAKE, NOT APPROVED, NOT CUT INTO KEYS, IN NO PACK, NO LINE IN `src/world/bodies/index.ts`. By the lead's order of Dec 5, 2026, 3:44 AM MT (`the look in ONE take at the game's size on land 1's floor beside its approved picture and TO ME before any sheet of keys`) no sheet of keys is made before the lead's word on this look.

Generated pictures are in the game by Partner's ruling of Dec 4, 2026. Nothing of the game is sold, listed on a store or given a copyright line before Brandon's word in writing.

## The plan's lines

- `game-plan/GAME-PLAN-catalogue.md` (read from `src/data/catalogue.json`): `enemy_la1_rookery_gargoyle`, Rookery Gargoyle, LA1, `Regular: Flier`, base picture `EN2-3`, `Tougher: EN8-3; rim form: EN27-4`.
- `game-plan/ENEMIES-rosters.md` l.98 to l.104: `Size: 1x | Stats: Light health, Hit damage, Run speed | First met: Level 4`; the look (moss-flecked grey stone winged beast with a horned beak-like jaw, broad ragged bat-wings and hooked talons tucked beneath its chest, hovering above a ground shadow).
- SIZE: the row Light of `game-plan/BALANCE-feel.md` l.236 (0.70 L; l.244: among `Size: 1x` regulars the health class picks the row), read from `src/data` by `look-proof.py`, never typed. Measured along the figure's width (tail tip to beak, the wing within it).
- ITS CARDS, `game-plan/ENEMIES-behaviours.md` l.434 to l.447: the Flier (orbit at `flier_orbit_L`, `Its shadow clings to the floor, always present`), Dive (l.438 to l.447; frames 3 / 3 / 3, `Hold S1 for 0.18 s`, `Paint the wing silhouette apart from the shadow`). The Flier's set (l.622 to l.630, the column Flier): move 6 wingbeats at 12 frames/s (`Lift wings, reach, downbeat, bottom flex, sweep back, high pause`), the idle reuses the 6 at 8 frames/s, arrival 3, wind-up 3, strike 3, recovery 3, hit 2 over 0.12 s, death 3 over 0.36 s.
- LAYERS: `game-plan/ENEMIES-animation.md` l.31: a Flier is painted `As its regular, plus wings as their own layer (STATED LR39)`, and by code `As regular; the shadow stays on the floor under the body`.
- WHAT ITS KIND NEEDS AND NO CODE OF `src/world/bodies/` GIVES TODAY (read, not run): (1) the Flier's column of the clip table (`plan.ts` reads Regular, Elite and Heavy alone); (2) a body drawn over its shadow and not on it: the scene says a body aloft by the rules' pose (`src/scenes/level/bodies.ts` l.225 to l.230, `air`; `src/sim/contract/types.ts` l.573, `'air' above its shadow`), and the item's place is the shadow's; (3) the height: THE PLAN NAMES NONE for a Flier (`shot_flight_height_L`, BALANCE-feel.md l.198, is a shot's). Asked of the lead with my pick in the mail of this look.

## Tool, model, pictures passed in

- Tool: `generate_image` of the workspace, `model: "gpt_image_2_6_flare"` named in the call, `background: "transparent"`, `aspect_ratio: "16:9"`.
- Passed in, in this order: (1) `passed-in/EN2-3-crop.png` (595x438; the paint is 547x390: the Gargoyle cut off the approved sheet by the sheet's own alpha with the loose chips of stone under its talons laid back, on white with a margin; by `cut-approved.py`; a crop of an approved picture, not a made one); (2) the approved sheet EN2 (git blob `a094785d9c3574483365535cbd6fa553de94d89a`). Nothing else; no rejected direction; no working picture.
- The prompts, whole, by file: `original/prompts.json`.

## Takes: 1 made, 1 working (the look), 0 kept as keys. No piece is at 12 takes.

| File under `original/` | Clip | Take of its clip | Size, bytes | sha256 of the tool's file | State |
|---|---|---|---|---|---|
| `t1_move.png` | the look: the approved pose, then the wingbeat's six keys (lift, reach, downbeat, bottom flex, sweep back, high pause) | 1 | 2172x724, 712,676; Dec 5, 2026, 8:23 AM MT | `3edfa96175a3c5b20cdad371a53e8b8c8cc77f28c2d9bb40aa23020c4026ae2a` | WORKING, the look for the lead's word. Looked at whole at its full size on white in two halves: seven figures of one gargoyle; no letter, no number, no brand, no other game's art, no crimson (the one eye amber). |

## The look sheet

`look-proof.py` (the Siege Sapper's, with this body's name, figure, size row and count; a figure is hung where the take hung it against the first, not stood on its lowest paint): `proof/Dusk Knight - Rookery Gargoyle look, take 1, at the game size on land 1's painted floor beside EN2-3, four windows at 100 percent and wide at 300 (main 5c604899) - 2370x2180.jpg`, and `proof/look-measures-take-1.json`. The floor is land 1's painted floor as the game's own window draws it (`node src/world/bodies/dev/still.mjs --seed 20261202 --floor painted`), at each window's palest and darkest place. MEASURED by the script: the approved figure's painted width is 56 px at the wide window (the plan's 56.0), 69 at the iPad (69.0), 68 at the upright and the sideways phone (67.5); the take's seven figures at the tool's size are 294x208, 267x249, 289x205, 270x160, 269x177, 271x155, 278x217. NOT ON THE SHEET: the ground shadow and the height over it (the code's, not written).

COLOUR, MEASURED on the paint (alpha over 200), mean red, green, blue; mean luminance (Rec. 709 on the stored values); mean of (largest less smallest channel): the approved figure 91.7, 84.6, 76.9; 85.6; 16.3. The take's figures 1 to 7: luminance 83.2, 86.8, 84.8, 84.0, 94.4, 83.0, 83.1; chroma 15.9, 16.0, 15.9, 16.7, 17.0, 16.4, 15.8. Six of seven stand within 3 of the approved figure's luminance; figure 5 (the wings' pale undersides shown) 9 over it.

## FAULTS a fresh eye would name on the look (no number: the comparison sets do not exist)

1. IT IS SMALL: 0.70 L from the tail's tip to the beak is 56 px at the wide window, and the tail is over a third of that (SEEN); the trunk and head together are about 30 px across and the head about 10 (SEEN at 300 percent, not measured). The amber eye is one or two px and the moss does not read: at the game's size it is a grey winged shape, told by its wings and its outline, not by its face.
2. THE FAR WING: in figures 1, 3, 4, 6 and 7 it is the short stub that points forward past the head, as on EN2-3; in figure 2 (lift) it is a whole second wing standing up; in figure 5 a whole wing below the belly. Over the loop a wing appears and is gone.
3. FIGURES 4 AND 6 ARE NEAR ONE PICTURE (the wings half folded along the back; 270x160 and 271x155), and figure 5 between them throws both wings under the body: the loop may read as flap, snap, flap and not as one stroke.
4. Grey stone on the green: the body's middle greys stand near the grass's lightness (SEEN, not measured: the outline judge has not run on it); the dark outline the game lays is not on this sheet.
5. Figure 1, asked as an unchanged copy of EN2-3, is a redrawing (SEEN): the moss is thinner and the wing's fingers are drawn again.
6. The loose chip of stone under the talons is drawn in all seven figures and left out by the sheet's cut as dust of the tool; a key's cut must say whether it stays.
