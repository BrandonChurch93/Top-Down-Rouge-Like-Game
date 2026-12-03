# Recipe: the status marks, a reference to pick from (`fx-status`)

Kept by effects_painter (Q7, P14 of `work/SAMPLE-MAP.md`, section 3.2 and 1.7). Newest take last. Every claim below is MEASURED on the files of this folder unless it says otherwise.

The pictures of `original/` were generated, by the model `gpt_image_2_6_flare` (OpenAI). Whether generated pictures may ship in the game that is sold is open until Brandon names the account's plan.

THIS IS A REFERENCE ROUND, NOT A GAME PIECE: no approved picture of a status mark exists (`kit/03-METHOD.md` l.131: "The status marks have no picture yet, so they are drawn first as references and shown to Brandon in a status"; `work/SAMPLE-MAP.md` l.78). Two looks of the same five marks are set before Brandon by their codes, `ST1` and `ST2`. Nothing here is packed (there is no `part.json`), no line of the game lays them, and neither is approved until he says so.

## What is here

- `original/st1_marks_bare.png` (ST1, the bare shapes) and `original/st2_marks_badge.png` (ST2, the same shapes on a small round badge): the sheets as the picture tool handed them, bytes untouched (sha256 in the table of takes; never saved again by a program, so each still carries its content credentials block `caBX`). `original/prompts.json` holds both prompts whole.
- `reference.py`: makes the sheet of `proof/` and paints nothing. It parts a sheet into its five marks at the clear gaps of its own alpha, scales a mark down with Lanczos so that its longer side is the plan's size, and lays it over stills of the real level.
- `proof/Dusk Knight - Status marks reference ST1 bare and ST2 on a badge at the game size in the real level - 2200x3163.jpg`: the sheet for Brandon. Its rows: both sheets whole; (1) the real level at the wide window at 100 percent with a mark over each body the rules say shows one (`Enemy.shown`, Contract 3), and the same 4 times; (2) all five placed by the sheet on six bodies of the same still, in colour and in grey; (3) the same 4 times; (4) the upright phone at 100 percent.
- The stills under it are NOT of main: a local merge of this branch with `agent/scene-18` 15d20b30 and `agent/weapons` 406bb517 (on main no weapon lays a status the state shows), ridden by the dev page's own rider, seed 20261202, who takes the Frost Horn, the Spiked Flail and the Longbow where a hand offers them. Not a committed replay (refused until H's ride). The sheet says so in its head.

## The five marks, and what has none

- STATED, `references/kit/KIT-PARTS.md` l.282: five marks, "Bleed (a falling drop), Burn (a flame), Chill (a snowflake), Shock (a spark), Rot (a cracked spore)", "Each in its element's hue and bold enough for the small size over a foe; not the element icon made small. Told apart by shape. No icon for Smite or Freeze (G2)". `game-plan/GAME-PLAN-systems.md` l.173 to 178 gives the same shapes; l.182: "Icons sit in a short row above the foe and under a boss's bar. Each is told apart by its shape, never by colour alone."
- PICK (KIT-PARTS.md l.282, "its element's hue"; approved `CO3`): Bleed is Steel's, so its drop is silver-white, not red. A red drop would also sit near the active danger colour (`game-plan/GAME-PLAN-settings.md` l.121, the body test).
- The rules show nine statuses on a body (`SHOWN_STATUSES` of `src/sim/contract/types.ts`: bleed, burn, chill, frozen, rot, shock, smite, slow, root). Five have a mark here. Frozen and smite have none by the kit's word; slow keeps the scene's ring; root has no word in the kit: asked of the lead.
- Size: STATED, `game-plan/BALANCE-feel.md` l.161: "Overhead enemy status icon | 0.40 L (min 14.0 pt)": 32 px at the wide window, 42 px on the upright phone (the floor `status_icon_min_pt` of `src/data/settings.json`, at 3 pixels a point). The 0.40 L has no name in `src/data` yet: asked of the lead before any line of the game reads it.
- PICK of the sheet only (`reference.py`, `GAP_L`): a row's marks stand 0.04 L apart and the row's foot the same above the body's circle, centred on the body. Where the row stands over a health bar is the scene's and is not settled here.

## Tool, model, pictures passed in

- Tool: `generate_image` of the workspace. Model named in each call: `model: "gpt_image_2_6_flare"`. MEASURED on each file, read from its own PNG chunk `caBX` (C2PA, 23,588 bytes): the version string `gpt-image-2.6-flare`.
- `aspect_ratio: "16:9"` and `background: "transparent"` were asked; the tool gave 2167x725 and 2172x724, RGBA, the ground clear. (A first call of each asked `3:2` and was refused by the tool's own check before any picture was made: no take.)
- Passed in, in this order, to both: (1) `references/approved/Dusk Knight - Approved - EN1 - Borderland Keep regular enemies 1 to 5 - 1672x941.png` (for the painting alone); (2) `references/approved/Dusk Knight - Approved - CO3 - Six element armour dyes - 1672x941.png` (for the six elements' colours alone). Nothing rejected was passed in. The working sheets PA3 and PA4 were looked at and not passed in (PA4's heart vial is withdrawn for its danger colour, KIT-PARTS.md l.283).
- Skills loaded before the round: `media` (its `models/image-models.md` and `images/prompt-direction.md` read) and `user:reference-derby` (one take a look, two looks that differ in one thing, each read on a plain ground, picked by code).
- Date: Dec 3, 2026, about 5:32 AM MT; the sheet 5:40 AM MT.

## Takes: 2 made, 2 set before Brandon, none approved (the tripwire's count: 2 of 12)

| File as asked | Code | Take | Model | sha256 of the tool's file | Kept, and why |
|---|---|---|---|---|---|
| `original/st1_marks_bare.png` | ST1 | 1 | `gpt_image_2_6_flare`; the file says `gpt-image-2.6-flare` | `3d832b1e23bd8ddd522c630934ed485d11f6b9496d3beee29f6b0f275c3fe6db` | KEPT AS A REFERENCE. First take, so no take before it lacked anything. Looked at whole at its full size (2167x725): five bare shapes with a thick dark outline, a silver drop, an orange flame, a white snowflake, a blue-violet bent spark, a green pod with a violet crack. No letter, no number, no body, no ground. Danger test of the whole sheet (`research/round6/tools/danger_check.py`): 0 of 285,415 pixels in the window, PASS. |
| `original/st2_marks_badge.png` | ST2 | 2 | `gpt_image_2_6_flare`; the file says `gpt-image-2.6-flare` | `68b53e611fb1e2e9a5288e6ae1489f3d49cb358912663e5930e515e08400bfd6` | KEPT AS A REFERENCE. Made beside take 1, not after it: the same prompt but for its last paragraph, to answer what a bare shape may lack on a busy crowd, a ground of its own. Looked at whole at its full size (2172x724): the same five on five like discs of dark iron with a gold rim; the spark is a four-pointed star here. No letter, no number, no body, no ground. Danger test: 0 of 426,273 pixels in the window, PASS. |

## What a fresh eye would fault (no number until the comparison sets exist)

By the kinds of `kit/FAULTS.md`, on the sheet of `proof/`:

- Covers what must be read (both): a mark of 0.40 L (32 px) stands over a body of about 25 to 34 painted pixels. In a crowd it lies on the body behind, and a row of three is three bodies wide. That is the plan's size, not the picture's: said to the lead.
- ST1: the spark is a bent shard and may read as an arrow or a pointer; the silver drop reads as water, not as a wound; the white snowflake is the one mark that reads at once on the brown crowd.
- ST2: every mark has the same round outline, so in grey the five are told only by the small shape inside, which is about six tenths of the mark's size (about 19 px at the wide window): against the plan's "told apart by its shape". The badge does part the mark from the crowd, and its gold rim is close to the gold of the elite's marker and of coins.
- Both: the flame's orange lies near the orange of the hit sparks and of the Fire weapons; the pod's green is weak on the grass outside the crowd.
- Does not match an approved picture: there is none to match. The marks are painted like EN1's bodies (dark outline, brushed light), which is a pick of the prompt.
- Not seen yet: under a boss's bar; with Burn and Shock laid by the rules (not laid in this ride); on the iPad and the sideways phone; on the painted elite (a stand-in on this tree).

## The prompt, whole

### `st1_marks_bare.png`

```
Image 1 shows the enemies of a hand-painted medieval fantasy top-down game: use it ONLY for the painting style: chunky painterly brushwork, rich saturated colour, a crisp dark outline round every shape, a soft highlight on the upper left. Image 2 shows six suits of armour, one for each element of the same game: use it ONLY for the colours: steel is cool silver-white, fire is orange, frost is icy white with pale cyan, storm is periwinkle blue-violet, blight is leaf green with a violet trim. Draw none of the creatures, knights, horses, capes or weapons of either image.

Draw one wide sheet of exactly 5 small status marks in a single level row, evenly spaced, each centred in its own fifth of the sheet with wide empty space round it, none touching another or the picture's edge. The background is fully transparent and empty. No text, no letters, no numbers, no labels, no frames, no lines between the marks, no shadows on the ground.

These marks are shown very small in the game, about a dozen pixels tall above an enemy's head, so each is ONE bold, simple, solid shape with a thick dark outline, no fine detail, and each has a silhouette that cannot be mistaken for any of the others even in grey. No red, no crimson, no magenta and no pink anywhere.

From left to right:
1. Bleed: a single falling drop, a teardrop with its point up, in cool silver-white steel with a blue-grey shade and one white glint.
2. Burn: a single flame with three licking tongues, orange with a yellow heart.
3. Chill: a six-armed snowflake with thick stubby arms, icy white with pale cyan.
4. Shock: a jagged spark, a four-pointed crackling star-burst of lightning with uneven sharp points, periwinkle blue-violet with a white heart.
5. Rot: a round spore pod, leaf green with a few small bumps, split by one dark violet zigzag crack down its middle.

Each mark is the bare shape alone: nothing behind it, no badge, no disc, no ring, no glow.
```

### `st2_marks_badge.png`

```
Image 1 shows the enemies of a hand-painted medieval fantasy top-down game: use it ONLY for the painting style: chunky painterly brushwork, rich saturated colour, a crisp dark outline round every shape, a soft highlight on the upper left. Image 2 shows six suits of armour, one for each element of the same game: use it ONLY for the colours: steel is cool silver-white, fire is orange, frost is icy white with pale cyan, storm is periwinkle blue-violet, blight is leaf green with a violet trim. Draw none of the creatures, knights, horses, capes or weapons of either image.

Draw one wide sheet of exactly 5 small round status badges in a single level row, evenly spaced, each centred in its own fifth of the sheet with wide empty space round it, none touching another or the picture's edge. The background is fully transparent and empty. No text, no letters, no numbers, no labels, no frames, no lines between the marks, no shadows on the ground.

These marks are shown very small in the game, about a dozen pixels tall above an enemy's head, so each is ONE bold, simple, solid shape with a thick dark outline, no fine detail, and each has a silhouette that cannot be mistaken for any of the others even in grey. No red, no crimson, no magenta and no pink anywhere.

From left to right:
1. Bleed: a single falling drop, a teardrop with its point up, in cool silver-white steel with a blue-grey shade and one white glint.
2. Burn: a single flame with three licking tongues, orange with a yellow heart.
3. Chill: a six-armed snowflake with thick stubby arms, icy white with pale cyan.
4. Shock: a jagged spark, a four-pointed crackling star-burst of lightning with uneven sharp points, periwinkle blue-violet with a white heart.
5. Rot: a round spore pod, leaf green with a few small bumps, split by one dark violet zigzag crack down its middle.

Each mark sits in the middle of its own small round badge: a flat disc of very dark charcoal iron with a thin rim of worn gold, all five badges exactly the same size and the same design, the mark filling most of the disc. Nothing else behind the badge, no glow.
```
