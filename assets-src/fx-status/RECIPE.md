# Recipe: the status marks, a reference to pick from (`fx-status`)

Kept by effects_painter (Q7, P14 of `work/SAMPLE-MAP.md`, section 3.2 and 1.7). Newest take last. Every claim below is MEASURED on the files of this folder unless it says otherwise.

The pictures of `original/` were generated, by the model `gpt_image_2_6_flare` (OpenAI). Generated pictures are in the game by Partner's ruling of Dec 4, 2026 (the hold on whether they may ship ended with it; the rest of Decision 132 stands). Nothing of the game is sold, listed on a store or given a copyright line before Brandon's word in writing.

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

## FX 16: the three marks of a body laid by code, and the shapes laid from pieces already held (no take)

Written Dec 3, 2026, 10:35 AM MT. NO PICTURE WAS GENERATED FOR FX 16 (the lead, 9:22 AM MT: "No generated picture for it: the marks you hold and code"); the takes of this folder stay 2 references. Everything below is laid from frames the pack `common` already holds, each of them cut from a picture that was generated by `gpt_image_2_6_flare` (the recipes of `assets-src/fx-bulwark/`, `fx-rings/`, `fx-bell/`, `fx-greatsword/`, `fx-censer/`, `fx-curse/`). These three marks are NOT the five painted status marks above (bleed, burn, chill, shock, rot), which still wait for Brandon's pick of ST1 or ST2.

- THE ROW: the scene's kind `status` (`kit/REQUESTS.md` R62, ruled 9:30 AM MT; SCENE 29, `src/scenes/level/kinds.ts` `STATUS_LOOKS`), looks `slowed`, `stunned`, `gold`, form ''; one item a flag a living body carries, listed right after its body; size the body's radius. Code: `src/world/effects/status.ts`; named by `installEffects()` last (`src/world/effects/index.ts`). Tests: `tests/world/effects/status.test.ts` (15).
- PICK, slowed (`status.ts` `STATUS.slowed`; the scene's stand-in `src/scenes/level/table.ts`, `status`: a thin ring at 1.15 of the radius; frost's colours by `game-plan/GAME-PLAN-catalogue.md` l.65, the Frost dye of approved `CO3-3`, "Ice-white plate shaded and edged in glacier cyan"): the Iron Bulwark's `fx-bulwark/wave` made small so that its painted rim lies at 1.3 of the body's radius (a painted body stands wider than its circle), tinted 0x99e6ff, laid once as paint and once as light, one slow turn against the clock in six beats.
- PICK, stunned (`STATUS.stunned`; `game-plan/BALANCE-feel.md` l.161, "Overhead enemy status icon | 0.40 L (min 14.0 pt)": `proseNumber('status_icon_L')` and `status_icon_min_pt`, read by name in `index.ts` `statusFacts`): three of `fx-rings/gem`'s small lights going round over the head, once a beat, the whole no wider than an overhead status mark; the far one fainter and smaller. The beat is the time a Freeze holds a body (`status_freeze_s`).
- PICK, gold (`STATUS.gold`; `game-plan/BALANCE.md` l.224, "carries a coin and shows a glint"): `fx-rings/pickup`'s glint, twice the body's radius from tip to tip, a little ahead of the body's middle, twinkling once in two beats and never out.
- PICK (`status.ts` `statusMark`; `game-plan/GAME-PLAN-settings.md` l.34): `vfx_brightness_pct` does not dim the three: a mark on a body is none of the layers the line names.
- A body the rider cannot hit now: its marks are laid at `edge_contour_alpha_pct` of the data, the share its own painter fades it by (`src/world/bodies/regular.ts` l.140). Read by name, not typed.
- PICK, the Blight Curse's thread (`src/world/effects/open.ts` `CURSE`, `curseVine`; `weapons.ts` `curseOf`; C's mail of 9:39 AM MT: a capsule of no width, one tick a strike; `game-plan/BALANCE-weapons.md` l.102, a return "drawn leaving and coming back"): the vine's width is the art's own; it lives `curseLifeTicks()` = the Sunder's life (longer than `w_curse_jump_gap_s`, so that a chain's threads are seen together); a return (both ends on one body) is the strike alone, out and back from 0.45 of itself.
- PICK, the storm line's sparks (`src/world/effects/mutations.ts` `SPARKS`, `stormSparks`; `src/sim/weapons/mutation.ts` l.337, a circle at the knight for one tick): crackles of `fx-bell/strike`, never larger than the pack holds them, on a ring inside the circle, their far ends on its rim, each body's own turn by its id.
- PICK, the holy line's wings (`WINGS`, `wingsOf`; `mutation.ts` l.423 to l.432, a box out from each flank): two of the Greatsword's cuts back to back in gold 0xffdc82, light before paint (0.2 and 0.85), the chord from the flank (`rider_body_radius_L`) to the box's far end, the arc the least arc of the Greatsword's data.
- PICK, the blight line's puff (`PUFF`, `sporePuff`; `mutation.ts` l.464 to l.481): the Censer's smoke ring in green 0x9dff4a thrown out from 0.4 of the rules' radius to the whole; at a death (a circle not about the knight: its middle farther than 0.3 of its radius from his shown place) the Blight Curse's strike in the middle.
- The life of every shape of one tick is `w_lance_hit_s` (FX 14's pick, `assets-src/fx-trail/RECIPE.md`).

### Proof

`proof/Dusk Knight - The three marks of a body the curse thread and the mutation shapes in the real level and the ground read - <W>x<H>.jpg`, made by `marks_proof.py` (its head names every run). Looked at whole and at its full size, row by row, before it was kept.

- THE MARKS' STILLS ARE NOT OF MAIN: a scratch worktree, this branch merged by hand with `agent/scene-29` 7afb9698 (the kind `status`) and `agent/weapons` c3b4b316, never pushed. The dev page's own rider, seed 20261202, asked to take frost_horn, longbow; not a committed replay.
- NO RIDE FROZE A BODY: three rides of the page's rider (asked blight_curse, frost_horn; thunder_bell, longbow; frost_horn, longbow) were read every 60, 30 and 15 ticks to their ends (`still.mjs --count status,...`): slowed and gold in many pictures, stunned in none. The stunned mark on the sheet is laid by the dev page on two bodies held in a copy of the state (`dev.ts`, `stunHere`); the rules' state is not written. Said on the sheet.
- The shapes of the mutations and the Curse are not of a ride either (`dev.ts`, `flashHere`: the rules' shapes with the data's numbers in a copy of the list); `agent/weapons` is not on main, and no ride of the page reached the storm, holy or blight line's stage.

### What a fresh eye would fault (no number until the comparison sets exist)

- Parts pass through each other: the upper wing of the holy line. The rules' boxes run up and down the screen from the knight's place, which is at his horse's hooves; his picture stands up the screen from that place, so the upper wing lies on his body and head (strongest on the upright phone). It is light, not paint, yet it hides him for its short life. My pick: the scene lists `mutation_holy` with the ground looks of R60, under the bodies and the knight; asked of the lead.
- One thing reads as another: each wing is a leaf of flame, not a wing; two sword cuts back to back cannot be feathers. A wing's own picture is a take, to be asked of Brandon with the five status marks.
- One thing reads as another: the stunned stars are an ice-pale twinkle; beside the slowed ring they may read as more frost, not as "held". In the rules only a Freeze (and a lord's hold of a helper) stuns (`src/sim/weapons/frame.ts` l.932, l.964), and the kit names no icon for Freeze (`references/kit/KIT-PARTS.md` l.282).
- Parts pass through each other: the slowed ring is listed after its body, so its far half lies over the body's legs instead of behind them; a painted body stands in the ring's upper half, since its picture stands up from its place.
- Empty or unfinished area: the gold glint is about a dozen pixels of light in a crowd of sixty bodies at the wide window; found only when looked for.
- The storm's sparks do not show the reach of the circle, and at the upright phone they are soft (the pack's frame is made for 98.53 px a L, the phone shows 189.33).
- Does not match an approved picture: there is none for any of these. `MU7-4` (Storm step 1), `MU6-5` (Holy step 2) and `MU7-2` (Blight step 2) show the mount as the line changes it, not what it lays on the field; they are set on the sheet for the colours alone (blue-white with violet, gold, a mottled green), not at the game's size. No approved picture shows a slowed, a stunned or a gold-carrying body.
