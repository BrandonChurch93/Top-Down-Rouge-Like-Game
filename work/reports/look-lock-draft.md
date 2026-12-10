# Look lock, a draft

Drafted by the keeper of the look sample (`/root/sample_mapper`) on the lead's order of Dec 10, 2026, 3:38 PM MT (sm48 (4)): "THE LOOK LOCK IS YOURS TO DRAFT NOW, a job of words that needs no build ... each figure marked MEASURED or STATED with its source. I lay it into kit/PROGRESS.md on the day." This text: Dec 10, 2026, 4:01 PM MT (my clock, read as it was written), text 2 (text 1, of 3:50 PM MT, is `d7fbfece8881b78340e873e8fb03307cd582f604`; what text 2 adds: the scene builder's answer, in section 5 and here; that main moved).

WHAT THIS IS. The words that `kit/08-BUILD-ORDER.md` l.127 asks under "Look lock" in `kit/PROGRESS.md`: "settings, what worked and its cost, recipes for what later units need. These are: a floor and its props; a body of each class with its key poses and layers (`game-plan/ENEMIES-animation.md`); a weapon effect; a ground mark; the light and the grade; an interface kit part sliced as LR479 says; and how a picture is checked beside its approved picture." It is a DRAFT for the lead to lay; it is not `kit/PROGRESS.md`, which reads "none" under `## Look lock` on main `57b00891ece29f0883179de1aeb3f2093a1a3a6c` and on the trial `caf5e0f39584da7758476ae93e2bed3e05424660` (READ by me at GitHub, Dec 10).

THE GUARD (rule 24, addendum 052). Nothing here calls a painted look finished, and no look is judged here. Every picture named is a WORKING picture, not approved, until Brandon approves the look sample. A recipe says how a part was made and what a later unit repeats; whether its look holds is Brandon's.

THE WORDS. MEASURED: the one named ran it or read it off the file, and the test, script or file is named. STATED: read in a record or told in a mail, not run by the one who writes it here. UNKNOWN: nobody has said. Where a line says "the owner", the figure is his, from his mail to me of Dec 10 or from his record at the sha named; I ran none of the owners' scripts or tests for this draft, so every figure of an owner is STATED by me, and MEASURED only as his own word says. No number of the game is typed here as a rule: where a figure of the data is named, it is named by its setting.

HOW IT WAS MADE. One mail to each owner at 3:39 PM MT, Dec 10 (the floors builder, the bodies builder, the knight's painter, the giants' painter, the effects painter, the marks painter, the scene builder, the kit builder, the capture builder), asking his recipe in a few lines; their records read by me in my tree of main `57b00891` (each file I name as read is main's own blob, MEASURED by `git hash-object` against `57b00891`), and the shas they name looked up at GitHub. ANSWERED, each in one mail, Dec 10 (the hour is each mail's own head): the marks painter (3:41 PM), the effects painter (3:44 PM), the kit builder (3:44 PM), the floors builder (3:44 PM), the bodies builder (3:44 PM), the knight's painter (about 3:44 PM), the giants' painter (3:46 PM), the capture builder (3:47 PM). The scene builder answered at 3:58 PM MT (after text 1): his word stands in section 5 beside what I had read in the records. All nine have answered. MEASURED by me at GitHub, Dec 10 (`gh api .../commits/<sha>` and `.../contents/<path>?ref=<sha>`, the blob's sha held against main's; no fetch): each sha an owner names below answers as a commit of the repo. The same blob as on main `57b00891`, so what I read is what the owner's head holds: `assets-src/props-la1/RECIPE.md` and `src/world/floors/look.ts` (the floors builder's `da2325a1`); the two recipes of the Boar Raider and its elite (the bodies builder's `19cd8987`); the two recipes of the giant and the Ogre (the giants' painter's `e54dc404`); `assets-src/mount-destrier/RECIPE.md` (the knight's painter's `ab22668b`); `assets-src/fx-greatsword/RECIPE.md` (the effects painter's `3d14a834`). NOT the same blob, the owner's head holding more than main's copy that I read: `assets-src/floor-la1/RECIPE.md` (1,501 lines at `da2325a1` against 1,434 on main; the new blocks are of Dec 10, the bounded step of sharpening among them), `assets-src/walls-la1/RECIPE.md` (599 against 524), `assets-src/rider/RECIPE.md` (503 at `ab22668b` against 488; one new block, the shade under each hoof), `assets-src/ui-kit/RECIPE.md` (2,347 at `fb41cfa6` against 2,279). The scene builder's sha `1df18939b8b8f7a77ccf2b1dea05302d44c4a2ae` answers as a commit, 72 ahead of main `57b00891` and none behind (MEASURED by me, the compare at GitHub); the lines he names in `src/scenes/level/view.ts` (l.339, l.353, l.354, l.2077) and the state of R2 are as he says at that sha (READ by me there). MAIN MOVED as text 1 was written: since 3:48 PM MT, Dec 10 (STATED by the lead, sm49; read by me at GitHub at 3:51 PM MT), main reads `caf5e0f39584da7758476ae93e2bed3e05424660`, the head this text calls "the trial"; where this text says "main `57b00891`" it means the main I read, and each owner's sha is counted from that one. For those four the newer state stands here by the owner's mail alone; Of the newer copies I read at GitHub the titles of the blocks main lacks, and of the kit's record l.500 to l.512, and not the rest.

THE ORDER. 0 settings and what worked, in common; 1 a floor and its props; 2 a body of each class (2a a regular, 2b an elite, 2c a giant and a boss, 2d the knight's mount and the rider); 3 a weapon effect; 4 a ground mark; 5 the light and the grade; 6 an interface kit part sliced as LR479 says; 7 how a picture is checked beside its approved picture; 8 what this draft does not hold.
## 0. Settings and what worked, in common

What every painted part of the sample shares (each line STATED by the owners named, in their mails and recipes; where I read a file myself it says READ by me, and that is a read, not a run).

SETTINGS IN COMMON.
- The tool: `generate_image` of the workspace, the model NAMED in every call (the lead's ruling of Dec 3, 2026, about 1:11 to 1:15 AM MT, as the bodies' and the floors' recipes quote it; the first takes before it named none). The standing model: `gpt_image_2_6_flare`. The others in use: `gpt_image_2_6_sunburst` (the floor's base tile; the walk's last Boar take and six takes of the Ogre's run), `nano_banana_pro` (the Title's paintings, because the standing model's takes came at 1536 x 1024 at most; the kit builder).
- What a file says of itself: the painters read each take's own PNG chunk `caBX` (C2PA) for its model and `digitalSourceType` (MEASURED by them, their recipes); a take is kept with its bytes untouched under `assets-src/<part>/original/`, never saved again by a program, with its sha256 in the recipe's table of takes.
- The ground: a true transparent background for bodies, props and cut-outs (no key colour was needed); opaque for the floor's base; flat black or transparent for an effect's light.
- Pictures passed in: always the approved picture of the thing (a crop of the figure on white, then its approved sheet whole; for the floor a crop of the land's approved painting), then the painter's own kept take where the same horse, cloth or prop must come again. No rejected direction is passed in. At the first pass pictures were generated inside the look sample only (the lead's ruling of 1:15 AM MT, Dec 3, as the floors' recipe quotes it); what holds for the later lands' giants and floors, which stand in `assets-src/` today, is not read by me: UNKNOWN here.
- A tripwire of 12 takes a piece, counted in each recipe.
- Every loaded asset has `assets-src/<part>/RECIPE.md` (`kit/06-ASSETS.md`, Recipes, READ by me), with the prompts whole, the takes made and kept, why each was kept or not, and "What a fresh eye would fault" by the kinds of `kit/FAULTS.md`, with no number.
- A part's size is said in `part.json` as the pixels of the source that stand for a length of the plan, read by name from `src/data` or from the plan's table by its row; no number of the game is typed in a script. The pack is the sheets builder's (`npm run art`, `pipeline/art/pack.mjs`), never the painter's. The path of a picture from a source file to the screen is his record `pipeline/art/PACK.md` (READ by me, its head: a painter lays pictures and one `part.json` in `assets-src/<part>/`; `npm run art` cuts, trims, scales and packs them into `public/assets/<pack>/`; `npm run art -- --check` says whether what lies there was made from the sources as they are now).
- The four windows are those of `config/showcase.json` (`windows`: the wide screen, the iPad, the upright phone, the sideways phone; READ by me). The render path is one: PixiJS on WebGL 2, a canvas pixel a device pixel (`src/core/renderer.ts`, READ by me).
- The words that stand on every record of a generated picture (the painters'): "Generated pictures are in the game by Partner's ruling of Dec 4, 2026 ... Nothing of the game is sold, listed on a store or given a copyright line before Brandon's word in writing."

WHAT WORKED, IN COMMON (the owners' words, gathered; none judged here).
- A figure of known size FIRST on every sheet (the approved figure asked as an unchanged copy), so that a script brings every sheet to one scale; one sheet a clip, not one call a key (the bodies builder, the giants' painter).
- Things asked as SHEETS on a clear ground and cut by script; the script cuts and scales and paints nothing, and its `--check` proves the files are what it makes (the floors builder, the effects painter, the kit builder).
- What code can make is made by code and not asked of the tool: the dark edge, the flash shape, the elite's rim, shadows, the marks whole, a part of the kit made again of its own pixels, the paving laid as lots of single slabs, the dusk's shade on the Title's rider.
- A sheet at the game's size before the build, on the palest and the darkest floor, in the four windows; and a script that proves the stills of a sheet differ before it writes (the marks painter, the effects painter, the kit builder, the knight's painter).
- A failing test first, and a test that reads what is laid place by place; the painter reads the state and keeps no clock and no memory.
- An effect laid as paint and, over it, as added light: light alone takes the colour of what lies under it.

WHAT DID NOT, IN COMMON.
- Parts of one body on one sheet (three scales, a headless body); layers split from a whole painted figure (the giants' painter: three tries, none held).
- A cycle, or all the keys of a strike, in one take.
- Asking for a light or a prop's shape in words alone (the Title's rider; the Boar's cleaver).
- A mirrored floor; a picture drawn larger than it was painted; a piece squeezed thin; a part made for one size drawn at another (the elite as the regular drawn larger).
- A fast test that lays a thing only through the whole painter (the marks painter: 119 of 565 changed copies passed).

THE COST, AS FAR AS ANYONE HAS SAID.
- In takes (STATED by the owners): the floor's base 14 made, 1 in use; earth 10 made, 1 in use; walls 14 made, 14 kept; the Boar Raider 15 made, 8 kept; its elite 7, 6; the Gargoyle Hound 14, 7; its elite 17, 8; the Giant Boar Raider 24 takes for 11 sheets in use; the Siege Breaker Ogre 30 for 22; the knight's keys 8 made, 7 kept; the horse, mane and tail 6; the mount's folder 18 in all; the Title's rider 4; the starters' effects 1, 2, 1, 1, the sparks and burst 2, the rings 1; the marks 0.
- In credits: UNKNOWN for every part. No owner read them; the kit builder: "cost per image depends on token use; the tool reports none".
- In hours: UNKNOWN for every part; no owner kept them apart. What is said: the effects painter's working minutes over all effects since Dec 3, 10,870 (STATED); the marks painter's 1,645 working minutes to Dec 4 (STATED, his record's head).
- In the build's own time: the kit's list of tests runs 12 to 14 minutes and its whole measure 21 to 22 (MEASURED by the kit builder, Dec 10). The cost of a light pass: UNKNOWN (not built).
## 1. A floor and its props

Owner: the floors builder (`/root/floors_builder`; `src/world/floors/`, `tests/world/floors/`, `assets-src/floor-la1/`, `assets-src/props-la1/`, `assets-src/walls-la1/`). Source: his mail to me of Dec 10, 3:44 PM MT; his records `assets-src/floor-la1/RECIPE.md` (newest on top; the first pass, tool, takes and prompts at its foot), `assets-src/props-la1/RECIPE.md`, `assets-src/walls-la1/RECIPE.md` and `work/reports/floors_builder.md` on `agent/floors_builder-o2702-turn` at `da2325a186a75308388c7159546e41d2d47f65bc` (he: "not on main yet; main 57b00891 holds the older state"); the three recipes and `src/world/floors/look.ts` (its head) read by me in my tree of main `57b00891`. What it covers: Borderland Keep.

SETTINGS (STATED by him from his record but where marked).
- Tool: the workspace's `generate_image`. The base: 1:1, opaque, model `gpt_image_2_6_sunburst` (the take `floor_base_t9`). The sheets of cut-outs: 4:3, transparent, model `gpt_image_2_6_flare` (`floor_decals_t1`, `t2`, `t6`; `floor_earth_t7`; `floor_tufts_t2`; the solids' and the props' sheets). The props (his recipe on main): 1:1, transparent, `gpt_image_2_6_flare`.
- Passed in: the approved LA1 picture or a crop of it, and the kept take before. The props (his recipe on main): the working props reference, SC1 and LA1. No rejected direction was passed in (his recipe).
- The takes lie untouched under `assets-src/<part>/original/`; each carries its content credentials block, the PNG chunk `caBX` (his recipe).
- Scripts: `assets-src/floor-la1/make.py` (cut, scale, join; `--check` proves the files are what it makes), `sharpen.py` (the step of sharpening, its dark side bounded), `pieces.py`, `ground.py`; the props `assets-src/props-la1/make.py`; the walls `assets-src/walls-la1/make.py` with `make.json`. Each part has `part.json` (the pack's word) and `src/world/floors/frames.json` (sizes in L, the sha256 of every made file and of its take).
- MEASURED by him on `da2325a1`, Dec 10: `base.png` 1094x1094, RGB, one repeating tile; `frames.json` `pxPerL` 98.534446, `tileL` 11.102716; `floor-la1` 74 frames, `props-la1` 22, `walls-la1` 71.
- The painter: `src/world/floors/` (`layout.ts`, `look.ts`, `things.ts`, `solids.ts`, `walls.ts`). Every value of `look.ts` is a PICK of his "by eye against the approved land painting ... LA1 laid beside the floor at one size"; no row of `src/data` holds them (its head, READ by me). The lay of the base: three quarters of the side the tile was painted for, by the lead's ruling of Dec 6, 2026, 7:23 AM MT, so that the tile's pixels meet the sharpest window's one to one at the data's `field_zoom_start` (its head, READ by me; held by `tests/world/floors/floor.test.ts`).
- A prop's painted shadow is cut and the shadow is laid by code (LR282, his props' recipe on main). The pack is cut by the sheets' builder (`npm run art`), never by him.

WHAT WORKED, WHAT DID NOT, ITS COST (STATED by him).
- Worked: a calm base asked in LA1's own colour from a crop of LA1, then made ONE repeating picture by script (a joined overlap, not a mirror); things asked as SHEETS of cut-outs on a clear ground and cut by script; earth and wear cut at the window's own pixels; the paving laid as lots of single slabs (35 frames by script, no take); the size picked so that no window shows the tile larger than it was painted; later a mild sharpening for the closer start.
- Did not: a mirrored lay (its figure shows where four tiles meet); a base asked without LA1's crop (too green, too bright); a pebble scatter (white specks, a repeat); earth takes 1, 3 and 4 (pale straw or a hard rim); drift take 1 (it read as bushes); the unbounded step of sharpening (it lowered the bodies' outline contrast under the judge's gate: the keeper's row O2763).
- Cost: base takes made 14, in use 1; earth takes made 10, in use 1; the props' sheets mostly 1 made, 1 kept (gems and keg 2 made, 1 kept); walls 14 made, 14 kept as working pictures; approved 0. Credits: UNKNOWN ("never read by me"). Hours: UNKNOWN by piece (his whole seat: start Dec 3, 2026, 12:53 AM MT).

THE STEPS A LATER LAND REPEATS, with what holds each (his eight, STATED).
1. One working reference of the land's floor, then the base take from a crop of the land's approved picture: looked at whole, then at game size in the level (the sheets of `proof.py`).
2. The tile joined to repeat by `make.py`: `tests/world/floors/floor.test.ts` (the seam meters), `reading.test.ts`.
3. Sheets of cut-outs (paving, stones, flowers, earth), cut by `make.py`: `make.py --check`, `floor.test.ts`, `lots.test.ts`, `tufts.test.ts`.
4. Solids and props by class: `solids.test.ts` (every class of the rules has a picture), `props.test.ts`, the shadow tests (`pillar-shadow`, `stone-shadow`, `block-shadow`).
5. The map's wall and gates by script from the wall takes: `walls.test.ts`, `wall-foot.test.ts`, `gate-way.test.ts`, `plain-wall.test.ts`.
6. Sharpening with the dark side bounded: `sharp.test.ts`, `sharp-dark-side.test.ts`, and the bodies builder's outline judge over it.
7. The game's own picture in the four windows at both starts of the view: `courtyard.test.ts` and `tests/world/floors/dev/courtyard-still.mjs` for sheets; a stored ride swept: `land1-rides-painted.test.ts`, `land1-late-rides-painted.test.ts`.
8. Every sheet carries the status line: `status-line.test.ts`. A fresh eye's faults are written on each sheet first.

UNKNOWN (he): how the recipe carries to a land whose approved picture has no open meadow; land 2's floor is begun in `assets-src/floor-la2` and has not been looked at by Brandon.
## 2. A body of each class, with its key poses and layers

THE PLAN'S TABLE (`game-plan/ENEMIES-animation.md`, section 3, "Layers by body class", READ by me in my tree of main `57b00891`). Every class: the painted body key, a code shadow, the mark, and the effect parts on their own layers. A regular: the body key, and the striking part where the card names one; by code the shadow, the squash (`enemy_squash_height_share`) and the facing tilt (`enemy_facing_tilt_deg`). An elite: as its regular, plus head or crest, and cloak or cape where the body has one; by code the elite rim (LR70) too. A giant: as the regular it grows from, scaled. A boss: weapon and carried things, arms, cloak, head, wings where present. The knight's mount: body and legs as painted gallop keys; mane and tail; the rider's upper body, lance and cape. "A part not on this list for its class is painted into the body key, not moved." The list of layers is a PROPOSAL of Project Planner there, "to be judged in the moving preview".

WHAT THE SAMPLE HOLDS OF IT, class by class: 2a a regular, 2b an elite, 2c a giant and a boss, 2d the knight's mount and the rider. A heavy regular, a flier and a lord are not of the level of the sample; their bodies stand in `assets-src/` (the folders `body-la1-...` READ by me) and their recipes are not drawn into this draft: UNKNOWN here whether a recipe of 2a carries to each.

### 2a. A regular (the common foe)

Owner: the bodies builder (`/root/bodies_builder`; `src/world/bodies/`, `tests/world/bodies/`, `assets-src/body-la1-boar-raider/`, `assets-src/body-common/`). Source: his mail to me of Dec 10, 3:44 PM MT ("All below is STATED from my RECIPE.md files (not measured anew today) unless marked"); his record `work/reports/bodies_builder.md` and the two recipes at `19cd8987f5a695ae9686e70b468f87c2b0b8be14` on `agent/world-bodies-hold-end`; `assets-src/body-la1-boar-raider/RECIPE.md` (321 lines) read by me in my tree of main `57b00891` (What is here, Tool, PICKS, Takes, What a fresh eye would fault). What it covers: the Boar Raider (EN1-1). He: the giants are the giants' painter's; the regular Crossbowman's and Herald's the knight's painter's.

SETTINGS.
- Tool `generate_image`, `model: "gpt_image_2_6_flare"` named in each call, `background: "transparent"`, `aspect_ratio: "16:9"` (STATED by him). His recipe on main: the 8 takes of the first round were called with no `model` (the ruling that every call names its model came at 1:11 AM MT, Dec 3); MEASURED by him on all 15 files from each file's own PNG chunk `caBX` (C2PA): version `gpt-image-2.6-flare`.
- Passed in, in this order, on every take: a crop of the approved figure (`passed-in/EN1-1-crop.png`, 406x474) and the approved sheet EN1. "Nothing else; no rejected direction; no working picture." (his recipe).
- One sheet a clip, its first figure asked as an unchanged copy of the approved one (the scale figure), so that a script brings every sheet to one scale. "Not one call a key: 23 calls would give 23 scales and 23 chances of another boar." (his recipe, PICKS).
- Files: `assets-src/body-la1-boar-raider/` (`original/`, `original/prompts.json`, `keys.json`, `cut-keys.py`, `derive.py`, `part.json`, `marks.json`, `top.json`, `RECIPE.md`); common scripts in `assets-src/body-common/` (`bake.py`, `sheet.py`, `differ.py`).

KEYS AND LAYERS.
- 23 keys: move 4, idle 2, hit 2, arrival 3, wind-up 3, strike 3, recovery 3, death 3 (`game-plan/ENEMIES-behaviours.md` l.622 to l.629; the Hook's card l.78 to l.88).
- A whole painted key; shadow, squash and tilt by code (`game-plan/ENEMIES-animation.md`, section 3, the regulars' row; `kit/03-METHOD.md` l.91). "This is the plan's own way for the small bodies, so no fallback was taken." (his recipe).
- One canvas (768x640) and one foot point (384, 600) for all keys; the figure 426 px tall, as EN1-1 is on the approved sheet, standing for the plan's drawn length of a Fodder (`game-plan/BALANCE-feel.md` l.235; held by `tests/world/bodies/keys.test.ts`, which reads the plan's table in `src/data`).
- By code, a key: the dark edge (baked into the key since Dec 6, `bake.py`) and a white flash shape for the hit flash. The widths and colours of the edge are read from `src/world/bodies/plan-lines.json` (`game-plan/BALANCE-feel.md` l.214 to l.216), none typed; gaps narrower than the plan's line are left open, and a pinhole gets no pair (his recipe, PICKS; `tests/world/bodies/pinholes.test.ts`).
- THE STANDING PALE LINE IS OFF (the lead's ruling of Dec 4, 2026, 2:47 PM MT, his recipe: "THE STANDING PALE LINE GOES FROM EVERY BODY AND FROM THE KNIGHT. The dark edge stays as it is: colour, width, place."): `derive.py` multiplies the ivory companion by the setting `edge_ivory_strength` of `src/data/settings.json`, read by name; held by `tests/world/bodies/pale-line.test.ts`. It can come back without a painting (the data's line, then `derive.py`, `make.py`, then the outline judge, `tests/world/bodies/outline-judge.test.ts`).
- A crowd does not step as one body: a body begins its walk and its idle at its own share of the loop (`src/world/bodies/clip.ts`, `phased`; his recipe, MENDED Dec 3, 2:10 AM MT).

WHAT WORKED, WHAT DID NOT, ITS COST (STATED by him).
- Worked: the approved figure passed in plus a scale figure on every sheet; one clip a sheet; strike keys taken from two sheets at one scale.
- Did not: a walk sheet whose step keys share legs or squat (take 1 of the move); one sheet holding all three strike keys; an elite as the regular's part drawn larger (the edge 2.45 times too wide).
- Cost: the Boar Raider 15 takes, 8 kept; its elite 7, 6; the Gargoyle Hound 14, 7; its elite 17, 8. Credits UNKNOWN. Hours a body UNKNOWN (not kept apart).

THE STEPS A LATER LAND REPEATS (his, STATED).
1. Crop the approved figure.
2. The takes, a clip a sheet (a tripwire of 12 takes a piece, counted in `RECIPE.md`).
3. `keys.json` and `cut-keys.py`.
4. `derive.py` (edge, flash, `part.json`, `marks.json`; the widths read from `src/world/bodies/plan-lines.json`).
5. `bake.py`.
6. The elite by `make.py` from the regular's folder and its own sheets, then `crest.py` (2b).
7. The pack by the sheets builder's script (`npm run art`).
8. Proof sheets by `proof.py` and `level-proof.py`.
- HELD BY: `tests/world/bodies/keys.test.ts` (sizes against the plan), `baked.test.ts` (each baked file pixel for pixel), `clip.test.ts`, `plan-names.test.ts`. MEASURED by him on `05c6d7ce`, Dec 10: `tests/world/bodies` whole, 113 files, 1,877 passed, 52 skipped.

### 2b. An elite

Owner and source: as 2a; `assets-src/body-la1-boar-raider-elite/RECIPE.md` read by me in my tree of main `57b00891` (The elite's own clips; What is here, and how it is made; The rim; Against the approved picture). What it covers: the Boar Raider's elite.

- 31 keys, a part of its own at the plan's drawn length of an Elite (`game-plan/BALANCE-feel.md` l.239, read by `make.py` from the plan's own line, not typed); the counts, rates and times of its clips are the plan's column Elite (`game-plan/ENEMIES-behaviours.md` l.622 to l.629), read by `src/world/bodies/plan.ts` (`eliteClipTable`), none typed (his recipe).
- Why a part of its own and not the regular's part drawn larger (his recipe): the pack scales a part to one size; the regular's part scaled up and drawn small, with no mip levels, would shimmer in a crowd, and an edge made for the regular would stand 2.45 times too wide on the elite.
- `make.py` makes the whole folder from the regular's folder and from the elite's own sheets (`own.json`): it copies byte for byte what the two share and stops if a sha256 parts, cuts the keys with the regular's `cut-keys.py`, and runs the regular's `derive.py` at the elite's scale. "Run it again after any change of the regular's keys." (his recipe).
- The head is a layer of its own, by code, no picture generated: `crest.py` with the ovals of `crest.json` (his recipe, The head as its own layer).
- The rim is by code, in no file (LR175; `src/world/bodies/regular.ts`): the key's flash shape tinted and laid in a ring, first the dark line, then the gold, under the key and its edge and over the shadow; colours and widths read by name from `src/world/bodies/plan-lines.json`; laid only while the body is whole (his recipe, The rim).
- Tool, model and pictures passed in: as 2a (his recipe: MEASURED on each file's own `caBX` block, `gpt-image-2.6-flare`); EN27 "was read and not passed in (it draws the gold line, which is laid by code)". Against the approved picture: EN27 holds this elite, "the regular's body, larger, with a thin gold line round it and no crest. This part matches that reading." (STATED by him; a reading, not a judgment of the look).
- Cost: 7 takes, 6 in use (2a).
### 2c. A giant and a boss

Owner: the giants' painter (`/root/giants_painter`; `src/world/bodies/big/`, `tests/world/bodies/big/`, `assets-src/body-la1-giant-boar-raider/`, `assets-src/body-la1-siege-breaker-ogre/`). Source: his mail to me of Dec 10, 3:46 PM MT ("Every figure below is STATED by me now from my two recipe files, which themselves mark each as MEASURED on the folder's files"); the two recipes and his record `work/reports/giants_painter.md` at `e54dc4047a3ffb6b2d7db83b5a2e82fd512f9a1d` on `agent/world-giants` (he: "a later head will stand over it, these files unchanged"); the giant's recipe read by me in my tree of main `57b00891` (What is here, Tool, PICKS, Layers). What it covers: the Giant Boar Raider (the giant) and the Siege Breaker Ogre (the level's last boss) of Borderland Keep, level 1.

THE PLAN'S LAYERS (`game-plan/ENEMIES-animation.md`, section 3, READ by me): a Giant "As the regular it grows from; no new parts unless its card names them", driven "As regular, scaled"; a Boss: weapon and carried things, arms, cloak, head, wings where present.

SETTINGS (STATED by him from his recipes).
- Tool `generate_image`, the model NAMED in every call: `gpt_image_2_6_flare` (the walk's last Boar take and six takes of the Ogre's run: `gpt_image_2_6_sunburst`); `background: "transparent"` (true alpha, no key colour); sheets asked 16:9 or came 3:2.
- ONE SHEET A CLIP, the approved figure asked FIRST on every sheet as an unchanged copy, so that a script brings every sheet to one scale.
- Passed in, in this order: the body's crop off its approved sheet (EN3 for the Boar, EN4 for the Ogre) on white; that approved sheet whole; then, where a prop drifted, a close crop of the prop or of a good earlier key.
- Scripts in each folder: `make-prompts.py` (the prompts whole into `original/prompts.json`), `cut-keys.py` (`keys.json` says which key stands where), `derive.py` (`edge/`, `flash/` and `marks.json`), `make-part.py` (`part.json` for the pack), `keys-proof.py`.
- The size (the giant's recipe on main, PICKS): the plan's drawn length of the class Giant, read by `make-part.py` from the plan's table by its row (`game-plan/BALANCE-feel.md` l.240); "each giant is a separate painting" (`game-plan/ENEMIES-bosses.md` l.623): the giant's keys are painted from EN3's giant, not the regular's keys enlarged.

KEYS AND LAYERS.
- The Boar 33 keys (move, rest, entry, opening, flinch, Hook tell, strike and recovery, Warcry Rally tell, strike and recovery, death); the Ogre 53 keys (those and Breaker Charge, Overhead Smash, Quake Stomp, Wrong Foot, Wall Stun). The counts a clip are the boss card's (`game-plan/boss-cards/LA1-borderland-keep.md`). Each key has an edge and a flash made by code.
- LAYERS NOT BUILT: three tries on the Boar (a sheet of parts; the approved figure edited in place; a split by code), none held; the kit's named fallback stands (`kit/03-METHOD.md`): WHOLE PAINTED KEYS moved by code (squash, tilt, bob), "an open item". MEASURED by him (the giant's recipe, try 3, `layers-try3.py`): the body alone, outside the arms, differs from the approved figure on 23.8% of its pixels, so the split takes shreds of the body with the arms and they show as doubled edges.
- The poses in code: `src/world/bodies/big/giant.ts`, `ogre.ts`, `big.ts`; `painter.ts`.

WHAT WORKED, WHAT DID NOT, ITS COST (STATED by him).
- Worked: the scale figure first on every sheet; saying a prop's shape in words AND passing its close crop (round 1 lost the Boar's cleaver for want of it); passing a good key of an earlier take as "figure N unchanged".
- Did not: parts on one sheet (three scales, a headless body); a run cycle in one take (the Ogre's Charge run took eleven).
- Cost: the Boar 24 takes for 11 sheets in use; the Ogre 30 takes for 22 sheets in use; the takes' own minutes are in the recipes; credits UNKNOWN; hours for the code and the proofs UNKNOWN (not kept apart).

THE STEPS A LATER GIANT REPEATS (his, STATED).
1. Crop the approved figure.
2. Write `make-prompts.py` from the card's poses a clip.
3. One take a clip with the model named, each looked at whole at full size before it is cut.
4. `keys.json` and `cut-keys.py` (held by `tests/world/bodies/big/keys.test.ts` and `node src/world/bodies/big/keys.mjs --check`).
5. `derive.py` and `make-part.py` (`tests/world/bodies/big/prepared.test.ts`; `node tools/marks.mjs` for every made file's original).
6. The body's file under `src/world/bodies/big/` with its test; `node src/world/bodies/big/tops.mjs --check` after any new cut.
7. A row a kept take at the end of the table Pictures of `ASSETS.md`.
8. Stills at true size by `src/world/bodies/big/dev/still.mjs`. The pack itself is the sheets builder's.

THE TITLE (he). The PAINTING is not his (UNKNOWN to him; the kit builder: the Title's paintings are `nano_banana_pro`, section 6). The LETTERING is his: three takes on a clear ground with the two title pictures passed in; Brandon picked take 1; cut for the four windows by one script, made smaller once, nothing bound by him; whole in his record's two entries of Dec 9 and in `references/working/Dusk Knight - Working - Title lettering DUSK KNIGHT - RECIPE.md`.
### 2d. The knight's mount and the rider (the layered rig)

Owner: the knight's painter (`/root/knight_painter`; `src/world/rider/`, `tests/world/rider/`, `assets-src/rider/`, `assets-src/mount-destrier/`). Source: his mail to me of Dec 10, about 3:44 PM MT (its head reads 3:47 PM; corrected by him in a second mail: the hour in the head "was typed, not read") ("READ now in my two records; a figure below is the record's own measure (MEASURED there) unless marked STATED"); `assets-src/rider/RECIPE.md` (503 lines) and `assets-src/mount-destrier/RECIPE.md` (526 lines) at `ab22668b08a12cca18c5a9e848c7e4618452794f` on `agent/knight-gallop-arc-2` (he: pushed, NOT on main; MEASURED by him, Dec 10: neither file, nor `src/world/rider/`, differs between it and `9e28bd91`, the head the lead lists); the rider's recipe read by me in my tree of main `57b00891` (What is here, Tool, PICKS, The contrast pass, Takes).

THE PLAN'S LAYERS (`game-plan/ENEMIES-animation.md`, section 3, the row "The knight's mount", READ by me): body and legs as painted gallop keys; mane and tail; the rider's upper body, lance and cape (a PROPOSAL there); driven by code: the flip by `facing_flip_s` and the hit recoil by `rider_hit_recoil_L` over `rider_hit_recoil_s`.

SETTINGS.
- Tool `generate_image`, every call `model: "gpt_image_2_6_flare"`, `aspect_ratio: "16:9"`, `background: "transparent"`; each take 1672x941 RGBA, cut by its own alpha, no key colour. MEASURED by him on each file's own `caBX` block: version `gpt-image-2.6-flare` (his recipe).
- Passed in on every take, in this order: KN1-1's left figure cropped on white; KN1-1 whole; MO1-1's top left cropped on white; from the second take of a thing on, his own kept sheet fourth, "so that the tool paints the same horse or cloth again".
- One script cuts both parts: `assets-src/rider/build-rig.py` from the marks `assets-src/rider/rig-marks.json` (pixels of each sheet, by his eye: STATED); it writes both `part.json`, both `keys/index.json`, `edge/`, `flash/`, `rim/` and `src/world/rider/rig.json`. No number of the game is typed in it (his recipe).
- Sizes: the horse 337 px of the source a L (the standing horse from rump to muzzle is 1 L, `game-plan/BALANCE-feel.md` l.19 by his recipe); the knight 924.7 px a L; pack `common`.
- `kit/02` marks MO1-1 `to confirm`: the horse is built to MO1-1 and KN1-1 as they stand, "and the reading waits on Brandon's word" (his recipe).

KEYS AND LAYERS.
- Laid in this order, each with its outline pair: shadow, tail, horse, mane, cape, knight.
- The horse: 6 gallop keys, 2 halt, 2 rearing (the death); body and legs with no mane and no tail; mane 3, tail 3 (hair alone).
- The knight: ONE painted key with lance and plume, lifted and leant by the stride; the cape 3 streaming and 3 hanging; 2 keys of the fall.
- The outline is cut once for the rig: left out where a layer lies under another.
- The turn is the plain mirror while `facing_flip_s` is 0 (his recipe, RIDER 18; BUILD-38 on Brandon's words of Dec 3, 2026, 10:45 PM MT).

WHAT WORKED, WHAT DID NOT, ITS COST.
- Worked: eight horses on ONE sheet (one horse, one scale); hair and cape as their own sheets; his own kept sheet passed in for a second sheet.
- Did not: manes on the first hair sheet came with an ear and a tip and read as a bird's head (asked again alone, as a band); the first knight crouched (asked again alone and large); two standing horses of one sheet held the same legs and a cloth of two sizes (the halt asked again as a pair); a cape turned down by code for the halt (three hanging capes painted).
- MEASURED by him (his recipe, The contrast pass, `proof/contrast.json`; held by `tests/world/rider/contrast.test.ts`): the outline's pass number of `game-plan/BALANCE-feel.md` l.217 on nine patches of the build's floor of LA1.1: 9 of 9 pass, the least 3.91; on the plan's reference floor 9 of 9, the least 3.80. At the rev before, the cape with no edge: 0 of 9. "That is why the cape now wears the edge." Not measured there: the other seven lands; lighting presets (UNKNOWN whether the level lays a light over him); the rig in mid flip.
- Cost in takes: the knight's keys 8 made, 7 kept; horse keys, mane and tail 6 made; the mount's folder 18 made in all by its record's last count (frost 6, wing 3, ring 3 with them). Credits and hours: UNKNOWN ("I kept neither").

THE STEPS A LATER LAYERED BODY REPEATS (his six, STATED).
1. Write the prompt whole to `prompts/` and push it before the call.
2. The take, untouched, into `original/` with its sha256 in the table (`tests/world/rider/keys.test.ts`).
3. The marks, then the one script that cuts keys, edge and flash and types no number of the game (`keys.test.ts`).
4. The painter reads the state and keeps no memory nor clock (`painter.test.ts`: the order of layers, the keys by the rules' tick, the same picture for the same moment).
5. The outline's pass number on nine floor patches (`contrast.test.ts`, bound to a sha256 over every key and edge).
6. Stills of the game in the four windows, judged at the game's size, and the fresh eye's faults written by the kinds of `kit/FAULTS.md` (each record's last section).

THE TITLE'S RIDER DIFFERS (he; the look sample's line `title.101`): `aspect_ratio: "4:3"`; the Title's painting passed in FIRST as the master of paint and light and UI10-3's rider second; 4 takes made, `t11` in use, `t12` kept and not used, two thrown. The dusk's shade and rim are laid by script (`assets-src/rider/title-rider.py`), "because three takes asked for the painting's light in words brought none"; `title/rider.png` 1382x1050 with a bottom bleed, held by `title-rider.test.ts`. A working picture, bound nowhere by him (the kit builder binds it as the row `art.title.rider`, KIT 122 of the kit's record: "A WORKING PICTURE, NOT APPROVED").

UNKNOWN (he): whether any of it holds for a body that is not layered ("mine are the only layered rig I know of"); the other seven lands' floors for step 5.
## 3. A weapon effect

Owner: the effects painter (`/root/effects_painter`; `src/world/effects/`, `tests/world/effects/`, `assets-src/fx-<name>/`). Source: his mail to me of Dec 10, 3:44 PM MT; `assets-src/fx-greatsword/RECIPE.md` read by me in my tree of main `57b00891` (its head, "What is here", "Tool, model, pictures passed in", PICKS, Takes). He: the six recipes of the starters stand on main `57b00891` (STATED); his newest record and his newest cures (`fx-bell`, `fx-stone`, `fx-rings`) at `3d14a8340ec8ffe8b410e8fce35cad6a74538c37` on `agent/world-effects-looks` ("pushed and read back, MEASURED; not landed"). What it covers: the four starters (Greatsword, Knight's Lance, Spiked Flail, Longbow) and the sparks, the burst and the rings.

SETTINGS (STATED by him from his recipes; each recipe says what it MEASURED on its own files).
- Tool `generate_image`, `model: "gpt_image_2_6_flare"` named in every call. The Greatsword's file read by its painter from its own PNG chunk `caBX` (C2PA): version `gpt-image-2.6-flare` (MEASURED by him, his recipe).
- ONE sheet of pieces a weapon, on a flat black or a transparent ground, asked 16:9 (the Greatsword 4:3). The tool gave 1774x887 (Greatsword), 1672x941 then 1774x887 (Lance), 2107x746 (Flail), 2172x724 (Longbow), 1536x1024 twice (sparks and burst).
- Passed in, the Greatsword (his recipe): the approved FX4-1, FX4-2_m1 and FX7-1 of `references/approved/`, in that order; "Nothing else; no rejected direction; no working picture." The call's word for `background` on that take: UNKNOWN (his recipe: not written down when the take was made).
- The tool's file lies untouched in `assets-src/fx-<name>/original/`; `cut.py` there cuts the pieces and paints nothing (a pixel's alpha is made from its painted light); `pieces/index.json` holds each piece's sheet, sha256 and box.
- `part.json` names the pack (`common`: a weapon is the same in every land) and the size as the pixels that stand for a setting of `src/data` BY NAME: Greatsword 300 px for `w_greatsword_radius_L_evolved`, Lance 149 for `w_lance_lane_width_L`, Flail 214 for `w_flail_ball_radius_L`, Longbow 60 for `w_longbow_arrow_radius_L`, sparks 112 for `enemy_fodder_body_radius_L`. Packed by the sheets builder's `npm run art`.
- Painters: `src/world/effects/` `greatsword.ts` and `swing.ts`, `starters.ts` (Lance, Flail, Longbow), `steel.ts` (sparks, burst), `rings.ts`, joined in `index.ts`; tests of the same names under `tests/world/effects/`. Stills and strips: `src/world/effects/dev/still.mjs`.

WHAT WORKED, WHAT DID NOT, ITS COST.
- Worked: one take a weapon with the approved FX pictures passed in; pieces laid by code as paint and, over it, as added light; every size and time read by name from the rules' shape, "so that what shows is what hits" (STATED by him). The Greatsword's own (his recipe, PICKS): the painted crescent is bent by script onto the data's sector, one piece for each arc the data names; it is laid twice in one place, as paint and then as light added (`SWING.body`, `SWING.glow` of `greatsword.ts`), because "Laid as light alone it took the colour of the ground under it ... as paint it keeps its own silver and its streaks on any ground".
- Did not (he: each cured or a row of the keeper): light added over a coloured cloth changes its colour (the heal's glints over the red caparison came out yellow: now paint); a piece squeezed thin is a hair at the game's size (the Rune Stone's trace); a look that stands a third of the span its rule lives reads as another thing (the Thunder Bell's bolt read as a hit spark); a piece painted from the side cannot be turned (the stone needed a take from straight above).
- NOT RULED (STATED by the sheets builder, by his mail): the fx parts are cut at 98.53 px a L and drawn 1.08 (computer) to about 1.33 (iPad) times their file.
- Cost (STATED from his recipes): takes Greatsword 1, Lance 2 (the second in the place of the first), Flail 1, Longbow 1, sparks and burst 2, rings 1; all kept. Credits: UNKNOWN. Hours a weapon: UNKNOWN (his working minutes over all effects since Dec 3: 10,870, STATED).

THE STEPS A LATER WEAPON REPEATS, with what holds each (his nine, STATED).
1. The plan's row and the rules' shape, by file and line.
2. A sheet of the plan's words and a code-drawn draft before any take (its script proves the stills differ).
3. One take, the model named, looked at for letters, numbers and the danger colour; its row in `ASSETS.md` (`node tools/marks.mjs` exit 0; `assets-rows --check`).
4. `cut.py` to `pieces/` with `index.json`.
5. `part.json`, the size by a setting's name (`tests/tools/parts*`; never drawn larger than its file at the closest view, held in the weapon's own test).
6. A FAILING TEST FIRST, then the painter: it reads the state and changes nothing, no clock and no random (`tests/no-clock.test.ts`); never the danger colour; under Flashing reduced and off the light is not laid and the paint stays (`tests/world/effects/flare-flashing.test.ts`); the player's Effect brightness.
7. `tsc`, his folder's tests with the quick list, the build.
8. A leaf OF THE GAME: the weapon as the starter on the dev page's ride (the seed of `config/showcase.json`), tick by tick, made by a script that proves place and size on the stills; the faults by the kinds of `kit/FAULTS.md`, no number.
9. `RECIPE.md` and the record.

MEASURED by him on `3d14a834`, Dec 10: `tsc` exit 0; his folder with the quick list and the parts' tests, 78 files, 1,213 passed, 0 failed, 0 skipped, 5 expected failures; the build exit 0. Every figure of sizes and takes above is STATED from his recipes, "not read anew on the files today".
## 4. A ground mark

Owner: the marks painter (`/root/marks_painter`; `src/world/marks/`, `tests/world/marks/`). Source: his mail to me of Dec 10, 3:41 PM MT; his record `work/reports/marks_painter.md` on `agent/world-marks-status` at `cc57913021fd6ea4caa9e8c6faebb7e6b987e773` (he: "MEASURED: read at the remote at 3:40 PM"); the head of that record read by me in my tree of main `57b00891`. He keeps no `RECIPE.md` (he: MEASURED, none of his in the tree): a mark is code and ships no file.

SETTINGS.
- All code: no model, no picture tool, no take. "nothing of this part ships as a file" (STATED by him, `src/world/marks/index.ts`, its head; `kit/03-METHOD.md` l.114 by his record's head). Takes: 0 made, 0 kept (STATED, his record's head).
- `src/world/marks/` holds 29 files (MEASURED by him, Dec 10). `index.ts` registers the painters of the rows `hazard`, `warning`, `arena` and `ring`; `paint.ts` lays them; `numbers.ts` holds every figure with the plan's line beside it.
- Sizes are in L and read from the data by the setting's name: a card is the scene's footprint grown by `mark_paint_outset_L`; no pixel size is typed (STATED by him).
- The field's numbers and the health mark are `field.ts`: it lays the interface kit's pictures (frames `ui-kit/<name>` of the pack `common`) as `assets-src/ui-kit/field.json` says; those pictures are the kit builder's (STATED by him, `field.ts`, its head).
- Working pictures: his dev page `src/world/marks/dev/pack.html`, served from the source, by the still scripts beside it (`pack-still.mjs` and its kin, with `--lands` and `--windows`), into `out/work/marks/`, which git ignores. The four windows are those of `config/showcase.json` (MEASURED by him, Dec 10).

WHAT WORKED, WHAT DID NOT, ITS COST.
- Worked: a sheet first for every new look, at the game's size and at 300 percent, on the palest and the darkest floor, before the build; a test that reads what is laid place by place (`tests/world/marks/raster.ts`); a test that calls the painter's own piece with the test's own figures (STATED by him).
- Did not: tests that lay a mark only through the whole painter at the game's own widths: of 565 changed copies of `chevrons.ts`, 119 passed every fast test (STATED by him, his record's block MARKS 221).
- Cost: takes 0; credits spent on pictures none (STATED by him); hours UNKNOWN, not summed (his start: Dec 3, 2026, 2:32 AM MT; his record's head counts 1,645 working minutes to MARKS 21 on Dec 4, STATED, and no sum after it).

THE STEPS A LATER MARK REPEATS (his six, STATED).
1. Its figures into `numbers.ts`, each with the plan's line (held by `tsc` and by tests that read them by name).
2. The sheet in the four windows on the two floors, to the lead before the build.
3. The painter's piece, which reads its item and its sink and nothing else, no clock and no memory (the contract, `src/contracts/world.ts`).
4. A place-by-place test of the piece and a test through the scene; each test file takes its time limit by name from `tests/world/marks/limits.ts`, and `limits.test.ts` holds one row a file.
5. The chain: `tsc`, his list of test files, the skips check, the build.
6. A block in the record and the keeper's row.

FOR BRANDON'S EYE: the top part of his record, "FOR BRANDON'S EYE AT THE LOOK SAMPLE" (the lead's mp35), goes to Brandon with the sample; it is not copied here.

UNKNOWN: which marks Borderland Keep, level 1, lays (he: "the scene's and the cards' word, not read by me today"); any cost in hours.
## 5. The light and the grade

Owner: by `work/SAMPLE-MAP.md` l.136 the seat Q5 (the look settings in `src/core/`, `src/world/light/`); asked of the scene builder (`/root/scene_builder`), whose view the light pass must be handed its layers by (`kit/REQUESTS.md` R2). Source: `kit/03-METHOD.md` l.149 to l.153, `kit/04-LOOK.md` section 3 and section 5, `kit/REQUESTS.md` R2 and R33, `work/SAMPLE-MAP.md` l.89 to l.93 and l.113, `src/core/renderer.ts`, `src/scenes/level/view.ts`, `work/reports/scene_builder.md` (its row R33), all READ by me in my tree of main `57b00891`; `src/world/` and `kit/REQUESTS.md` read at GitHub on the trial `caf5e0f3`; the scene builder's mail of 3:58 PM MT, Dec 10 (it came after text 1; his tree at `1df18939b8b8f7a77ccf2b1dea05302d44c4a2ae`, `agent/scene-dead`, 72 ahead of main `57b00891`), whose words stand below marked as his.

THIS RECIPE IS NOT WRITTEN, BECAUSE THE PART IS NOT BUILT. There is no light pass and no grade in the game today.
- MEASURED by me, Dec 10 (a read of the tree, no run): `src/world/` on main `57b00891` and on the trial `caf5e0f3` holds `bodies`, `effects`, `floors`, `marks`, `rider`, `sheets` and `index.ts`, and no `light`; no file of `src/` names a light pass, a light map or a land's grade; `kit/REQUESTS.md` R2 (the three layers the light pass can take apart, and the diagnostic names `albedo`, `light`, `marks`, `edges`) reads "open (ordered with the light owner's start)" on both.
- STATED by the scene builder (his record `work/reports/scene_builder.md`, the row R33, on main `57b00891`): "The scene lays no grade, no filter and no light over any row today: nothing dims hazard, warning, arena or ring. `brightnessPct` is handed to painters and applied by none of the scene's own rows. When a light pass is built it must lie under these four rows or leave them out: that is the light owner's to keep."

- STATED by the scene builder in his mail of 3:58 PM MT, Dec 10 ("MEASURED by reading" by him at `1df18939`; the lines READ by me at that sha at GitHub, the same): "the level's scene holds NO light pass and NO grade. kit/REQUESTS.md R2 (the three layers for the light pass, the diagnostics albedo, light, marks, edges) is 'open'; src/contracts/level-scene.ts l.21 has SceneDiagnostic 'none' | 'standins' only. Who owns the light and the grade: UNKNOWN to me (R2 says 'the light and grade owner')." What worked and its cost, his word: "For light and grade: UNKNOWN, none built by me. No frame time and no hours of it to give."

WHAT THE SCENE HOLDS FOR A LIGHT PASS TO STAND ON (STATED by the scene builder, the same mail; file and line his, at `1df18939`; in main `caf5e0f3` the same names stand at other lines of `view.ts`, READ by me).
- One world layer (`src/scenes/level/view.ts` l.353), in it the ground looks' capped layer and the smoke's (l.339, `layersOf`), and a ghost layer for the cross-fade of Reduce motion (l.354).
- The order inside is the order of the model's list (`src/scenes/level/model.ts`, `list()`; the kinds in `src/scenes/level/kinds.ts` l.16, `ITEM_KINDS`).
- The marks' wash is counted by stencil (`src/scenes/level/wash.ts`); the listed weapon looks are held down inside a mark by one stencil bit (`src/scenes/level/dim.ts`, by the names `effect_in_mark_alpha` and `vfx_brightness_pct`).
- The ground colour a land stands in before its floor is painted is the plan's median ground (`src/scenes/level/lands.ts` l.22; `game-plan/GAME-PLAN-settings.md` l.212 to l.221).

THE STEPS A LATER LAND REPEATS TO LAY A PAINTER'S LOOK OVER A STAND-IN (his four, STATED; this is the scene's own recipe, and every part of sections 1 to 4 rides on it).
1. The scene lists an item with its kind, its look and its form (`src/scenes/level/kinds.ts`).
2. A group of `src/world/` registers a painter; `lookFor(kind, look, form)` of `src/world/index.ts` (l.68) answers it, else null, and then the row of `src/scenes/level/table.ts` lays the stand-in.
3. The stand-in's line stands in `src/scenes/level/standins.ts` and in `src/scenes/level/STAND-INS.md`, held equal by `tests/scenes/level/standins.test.ts`; a stand-in that a painter replaces in every level is a FALLBACK (`standins.ts` l.52).
4. The view `standins` lays the flag colour over what is still a stand-in (`view.ts` l.2077, `setDiagnostic`; `src/scenes/level/standin-style.ts` l.8). `parts/PARTS.json` is moved by `npm run parts` alone (STATED by him).
His record: `work/reports/scene_builder.md` and `src/scenes/level/STAND-INS.md` at `1df18939`. Not his, by his word: "The check of a painted picture beside its approved picture is not mine: UNKNOWN" (it is the capture builder's, section 7).

WHAT THE PLAN ASKS (READ by me; nothing of it measured).
- `kit/03-METHOD.md` l.152: "the ACE2 way as the working path, in `src/core/` and `src/world/`: the painted field, one light pass over it in which the player's weapons light the ground and the bodies near them, coded shadows, and a grade for each land. Marks, enemy shots and the outline pair are drawn after the light and are not changed by it. ... The values of the light are the quality team's look settings and are tuned on the look sample."
- `kit/04-LOOK.md`, section 3: "A key light direction, a colour temperature, a fill and a rim are UNKNOWN: no plan file states them. The Builder reads them from the approved land pictures at the look sample, sets one light preset for each land, and logs each in `kit/PROGRESS.md`."
- `kit/04-LOOK.md`, section 5: one grade across the project, locked on the look sample; the curve is "the curve the Builder sets at the look sample and logs; the plan states none"; "Whether the light, the marks and the effects blend in linear light or in the colour space of the pictures themselves is the Builder's to measure at the look sample, beside the approved pictures, and to log under `Look lock`".
- Its test (`kit/03-METHOD.md` l.153): with the light on, the outline measure (LR323) and the paint checks of the marks still pass on every land; the fixed stills of each land beside its land painting (`npm run compare`) agree in colour and mood; the cost of the light pass is read on a real phone by `probe`.

WHAT STANDS IN ITS PLACE TODAY (READ by me; each a part's own, in its own recipe).
- The picture is drawn by one render path, PixiJS on WebGL 2, one canvas pixel a device pixel, no antialias (`src/core/renderer.ts`: `resolution: 1`, `antialias: false`; `config/showcase.json`, `stack`).
- Shadows are by code a part: a body's contact shadow by the names of `src/world/bodies/plan-lines.json` (`contact_shadow_*`, `enemy_contact_shadow_w_L`; `assets-src/body-common/make-shadow.py`); a prop's painted shadow cut and its shadow laid by code (LR282, section 1).
- Light is laid by an effect's own painter as a picture added over paint (section 3: "pieces laid by code as paint and, over it, as added light"); under Flashing reduced and off the light is not laid and the paint stays. A ground look's picture that adds light is laid in the ground's layer, under the cap of `game-plan/BALANCE-weapons.md` l.1211 (a PICK of `src/scenes/level/view.ts`, its `sprite`).
- The washes of the danger marks are counted a pixel, and the listed weapons' pictures are held down inside a mark, by the stencil (`src/scenes/level/wash.ts`, `src/scenes/level/dim.ts`; `kit/REQUESTS.md` R28, R88).

UNKNOWN, each for the day the part is built: the key light's direction, its colour temperature, the fill and the rim; the preset of land 1 and of each later land; the curve; whether blending in linear light or in the pictures' own colour space matches the approved pictures (not measured by anyone I have read); the cost of the pass on a phone; who builds it (the seat Q5 has no builder named to me, and none to the scene builder: "UNKNOWN to me"). The knight's painter: "UNKNOWN whether the level lays a light over him; none is in the measure" (his contrast pass, section 2d). So the outline's pass numbers of section 2d and the marks' paint checks are measured with no light over them, and are owed again when a light lies.
## 6. An interface kit part, sliced as LR479 says

Owner: the kit builder (`/root/kit_builder`; `assets-src/ui-kit/`, `pipeline/art/ui_kit.*`, `tests/world/kit/`). Source: his mail to me of Dec 10, 3:44 PM MT; his record `assets-src/ui-kit/RECIPE.md` at `fb41cfa678be68398c9e6590f2be6055acad2b50` on `agent/world-kit-lands` (he: "listed by the lead's kt54, not on main"; 2,347 lines there, newest on top; his line numbers are of that file and are STATED from his read of it on Dec 10); `game-plan/LEAD-RULINGS.md` l.638 (LR479) and `src/ui/kit-register.ts` (its head) read by me in my tree of main `57b00891`, where the same record has 2,279 lines.

THE RULE (LR479, `game-plan/LEAD-RULINGS.md` l.638, READ by me). For each side of a hollow frame the slice is the kit's corner number, or where the kit's own run begins on that side when that lies further in than the corner number and no more than `RUN_REACH` times as far (`RUN_REACH` is a setting of `src/data/settings.json`, read by name). The corner is laid whole and unscaled; only the run is laid along. The game does not work the cut out: `src/ui/kit-register.ts` l.2: "the cut is the kit painter's, read here and never worked out". The three kinds of a part there: `frame` (nine slices: the corners keep their shape at `slice_pt`, the runs are laid along), `plate` (three slices: the two caps keep their shape), `piece` (the whole picture, never stretched).

SETTINGS.
- MOST PARTS ARE NOT GENERATED IN THIS BUILD: a part is a byte copy of the planning record's cut (`references/kit/parts`, the kit UI17-1) under `assets-src/ui-kit/original/`, and its slices are the record's own, never worked out by him (his l.503 to 507: LR479 (c), "The slices the game is built from are the ones in the compose tool's parts/parts.json"; a frame's `slice` in px and `slice_pt`, a plate's `caps`, a piece laid whole) (STATED by him; READ by me at GitHub in his record at `fb41cfa6`, l.506: "The script works none out and types none: a frame's `slice` in pixels and `slice_pt`, a plate's `caps`, a piece laid whole. It holds each size to the picture's own header."). Which tool and which model made the record's cuts: UNKNOWN (his l.511, READ by me there: "made with the picture generator in rounds 6 and 7 of the planning ... Which tool and which model made each: UNKNOWN").
- A NEW TAKE: the picture tool with the model NAMED in every call; the standing model `gpt_image_2_6_flare`; `background: 'transparent'` for an icon or a piece (his l.1613, l.1749), an opaque black ground for a soft light (his l.419); the record's own picture passed in. That model's takes came at 1536 x 1024 at most (STATED, his l.1452), so the Title's paintings are `nano_banana_pro` (his l.1452).
- The files: `original/takes/` (the takes, bytes untouched); a folder a piece with its `make.py --check`; `assets-src/ui-kit/binds.json` (the bound rows); `pipeline/art/ui_kit.mjs` (writes `public/assets/ui`: `kit/<part>`, `kit/register.json`, `pack.json`; `--take`, `--check`, `--list`).
- MEASURED by him on `fb41cfa6`, Dec 10: 77 binds, 72 of them "not approved"; the register 264 parts (184 piece, 60 plate, 20 frame); 37 files, 90 MB, under `original/takes`. No side of a shipped picture is over the setting `shipped_picture_side_max_px` (STATED by him).

WHAT WORKED, WHAT DID NOT, ITS COST (STATED by him, each with his line).
- Worked: the record's cut as it is with the record's slices; A PART MADE AGAIN BY CODE OF ITS OWN PX in the place of a take (a short run, the tall and the bare ribbon, the enlarged tool icons of KIT 136 l.5, the glaive laid left for right, KIT 139); one take each with the record's picture passed in for a part redrawn at its widest draw (KIT 34: eight calls, five kept, l.1717); the original's interior laid back over a take by script where the model moved it (l.1112).
- Did not: first takes told from the record's by more than their sharpness, so a second take (l.1683); the asked aspect is not forwarded on that route, the words give the shape (l.1258); an outline cut by a net was dropped for the net's licence (KIT 77, l.2163); trimming five pictures to their widest draw moved painted pixels and was stopped (KIT 132, l.33 to 58).
- Cost: credits of a take UNKNOWN (his l.1992: "cost per image depends on token use; the tool reports none"); hours UNKNOWN, not kept; calls in all UNKNOWN ("without a count I have not made"; his l.716 counts 12 for one table; the Title's paintings ran to take 11, l.1548). The kit's own list of tests runs 12 to 14 minutes, the whole measure 21 to 22 (MEASURED by him, Dec 10).

THE STEPS A LATER PART REPEATS, each with what holds it (his eight, STATED).
1. The red first: a test `tests/world/kit/ui_kit.<part>.test.ts`, its print under `assets-src/ui-kit/red/` before the cure.
2. The source: the record's cut copied, or a take (a reference round first; the call written in `RECIPE.md` with model, ground, pictures passed in and asked name; the take kept untouched; a tripwire of 12 takes a piece, his l.1312).
3. The piece by a script of its own folder, its numbers in a json beside it; `make.py --check` and a line in `assets-src/ui-kit/join/checks.sh` hold it.
4. The row of `binds.json`: piece, take, kind, the record's slices or caps, status "not approved", why; the painted face a word stands on by `faces/make.py` and `inset.py`.
5. `node pipeline/art/ui_kit.mjs --take`, then the pack as a commit of its own; `--check` says "whole".
6. The made files that follow it: `ui_kit.lossless.mjs`, `ui_kit.trim.mjs`, `ui_kit.base_table.mjs` (a ride's base in bytes), `owed/make.py`, and the helper's `tests/ui/fit/part-edges.py`; each has its check.
7. The proof: stills by the game's own composer and painter in the four windows (`tests/world/kit/stills.mjs --source`, with `--lay` and `--trial` for a look no layout holds); a sheet by a script that proves before it writes that the stills differ; `tests/world/kit/ui_kit.lay.test.ts` measures the faults of lay on the painted still.
8. Measured alone before the hand-in: `tsc`, `checks.sh` (39 checks), the kit's list, the build, `npm run marks` (an original wants its row of `ASSETS.md`, the lead's pen), `node tools/skips.mjs --check`.

NOT SAID by him: that any part is approved ("Brandon has seen few; each row says its status").
## 7. How a picture is checked beside its approved picture

Owner of the comparison images: the capture builder (`/root/capture_replay_builder`), on his line, ONE head (the lead's sm48 (3)). Source: the lead's sm48 (Dec 10, 3:38 PM MT); `tools/compare.mjs`, `tools/measure.mjs`, `tools/views.mjs`, `tools/judged.mjs`, `tools/keep.mjs`, `tools/lib/pictures.mjs` (their heads), `config/showcase.json` (`units.sample`, `keys`) and `kit/07-QUALITY-BAR.md` l.61, l.95 to l.110 and "The critics", all READ by me in my tree of main `57b00891`; his mail to me of Dec 10, 3:47 PM MT, and his record `work/reports/capture_replay_builder.md` at `9fa193c3bb7aeb17532489507d0f68064d466ac1` on `agent/capture` (he: the two blocks on top after the door's; "STATED: the pairs' ruling and the keeper's order; MEASURED: every figure above"; "Nothing is kept yet (after the landing only); all figures are of scouts on main 57b00891"). MEASURED by me at GitHub: `9fa193c3` is his records' line, diverged from main (101 ahead, 7,186 behind), and its `config/showcase.json` holds older views than main's; his head `377a3213` (below) is 4 ahead of main `57b00891` and 0 behind, and its `units.sample.views` are main's.

WHAT IS HELD AGAINST WHAT (RULED by the lead, sm48 (2), "ruled since cap57").
- still1 (the upright phone: level 1 of Borderland Keep with its crowd at its densest) beside UI18-2, with SC1 as its second.
- still2 (the wide screen: the level's last boss with its marks on the ground) beside FX7-1, with UI2-1 as its second.
- still3 (the iPad: the Level up hand over the field) beside UI3-1.
- still4 (the upright phone: a chest opening) beside UI13-3.
- The clip (the opening of the level from a committed replay) alone.
- One sheet of cuts more: the knight of still1 beside KN1-1, and a common foe beside its own key.
- MEASURED by me (a read of `config/showcase.json` on main `57b00891`): UI18-2, SC1, FX7-1, UI2-1, UI3-1, UI13-3 and KN1-1 each stand in `keys` with a file under `references/approved/`; the five views stand under `units.sample.views`, each with its window, seed, level, second and committed replay under `judged/` (three replays, a window each); `viewsNote` there: "First values: they may move until the unit's first round, not after."

THE STEPS (READ by me in the tools' heads; none run by me for this draft).
1. The view is drawn from its committed replay, so that the same frame can be drawn again after every change (`kit/07-QUALITY-BAR.md`, Judged stills and frames): `node tools/views.mjs sample` writes a PNG a still and an MP4 the clip to `out/work/views/sample/`. `node tools/judged.mjs --check` finds every view of the config again in its committed replay with no ride; `node tools/judged.mjs --set sample` records again when the rules or the data have outgrown a recording.
2. `npm run compare -- --frame <the still> --key <the approved key>` (`tools/compare.mjs`): one PNG with the two side by side at the same height, each under its name and size, in `out/work/compare/`, and beside it a record with both files' sha256, the measures of each and their difference. "The command judges nothing and has no pass or fail of its own: exit 0 when the image was made."
3. `npm run measure -- --frame <the still> --key <the approved key>` (`tools/measure.mjs`): the measures of light and colour (`tools/lib/pictures.mjs`: mean, 5th and 95th percentile and deviation of the luminance, the mean colour, the share of dark and of light pixels) and the drift with its sign, to `out/work/measure/`. "They are printed, never judged".
4. `npm run keep -- --unit sample <the outputs>` (`tools/keep.mjs`): copies the named outputs from `out/work/` to the tracked folder `out/sample/` with their record; it refuses a file as large as `repo.maxFileMb` of the config and anything not under `out/work/`.
5. The source revision is kept with each still, clip and measure (`kit/07-QUALITY-BAR.md`, Freshness); after a shared change the fresh evidence is held against the kept.

WHAT THE CHECK IS NOT.
- It gives no number of quality. `kit/07-QUALITY-BAR.md`, The critics: the comparison sets do not exist, so every unit reads `not scored: no comparison sets` and "his eye at the play reviews is the pass". The measures say how far a frame drifted from a picture in light and colour, "never whether it is good" (`tools/lib/pictures.mjs` l.5).
- A view that shows nothing Brandon approved has no approved picture to stand beside; it is shown to him beside its working picture in a status (`kit/07-QUALITY-BAR.md` l.107).
- A sheet that sets two states side by side proves by a script that its stills differ, and a place it claims is measured on the drawn still (the lead's rule of Dec 3, 2026, 11:33 PM MT, as `assets-src/rider/RECIPE.md` quotes it; the marks painter, the effects painter and the kit builder each name the same step in their recipes above).

STATE, Dec 10: no comparison image of the sample is kept (MEASURED by me: my tree of main `57b00891` holds no `out/sample/`; `out/` holds `phase0`, `psnr` and the untracked `work`). The judged views are not made: the unit is on stand-ins (`kit/FAULTS.md`, `## sample`: "none (no round yet: the unit is on stand-ins)", READ on the trial `caf5e0f3`). The samples part of `kit/FAULTS.md` is written after the judged views are made (the lead, sm48 (4)).
THE CAPTURE BUILDER'S OWN WORDS (his mail; MEASURED by him on scouts on main `57b00891`, nothing kept).
- The commands in his order: `node tools/views.mjs sample --out <folder>` writes `still1.png` to `still4.png`, `clip.mp4` and `views.json` (default `out/work/views/`); `npm run compare -- --frame <still.png> --key <KEY> --out out/work/compare/<name>.png` writes the pair and `<name>.png.json`; `npm run keep -- --unit sample <files>` copies into `out/sample/` with a record.
- The keys are `keys` of `config/showcase.json`, their files in `references/approved/`, each sha256 in `references/approved/MANIFEST.sha256`. A thin clone must lay the approved files first (the sparse list), each proved by the MANIFEST.
- Cost, MEASURED by him: the five views 18 min 21 s (the clip about 16 of them; a still 8 to 10 s); a clip on the computer 671 to 681 s; six comparison images 1.8 to 6.0 MiB; stills 5.0 to 7.6 MiB; drawn in software (SwiftShader), 4 cores.
- What did not work, MEASURED by him: the clip by the quality word alone was 60,012,201 bytes and `keep` refused it (the limit `repo.maxFileMb`); cured in `377a32138045ac35f83a2cc5d371a3803c7e2a16` (he: listed by the lead): 44,685,137 bytes. still2 holds no common foe, so the foe of the sheet of cuts comes from still1 (his cap58).
- The door that draws a still true (his record on main `57b00891`, its top block, READ by me): `await window.showcase.gamePng()` on the game's page; `npm run view -- --replay <file> --tick <n> --window <name>` for a stored ride; the judged views are `gamePng`.

THE STEPS A LATER UNIT REPEATS, with what holds each (his eight, STATED).
1. The judged rides renewed on the head (`node tools/judged.mjs --set all`, then `--check`; `tests/capture/judged-set.test.ts`).
2. The seven units on that head before a still is kept (his standing duty).
3. One grass, one head (the floors builder's hash in `public/assets/la1/pack.json`).
4. The views (each still says its checkpoints met against the rules played headless; `tests/capture/views.test.ts`).
5. Compare.
6. A sheet of cuts by a script that proves its cuts differ.
7. Keep.
8. ONE head. The name of every image says which main.

UNKNOWN (he): whether `npm run compare` is held by a test ("not mine, not read by me"); the day's own figures; Brandon's word on any look. READ by me on main `57b00891`: `tests/tools/helpers.test.ts` holds the pure parts of compare (the image's name, the page of the two pictures) and `tests/tools/keep.test.ts` the pure parts of keep; whether a test holds the image itself or the drift: UNKNOWN (I found none by name; not run).
## 8. What this draft does not hold

- THE LOOK IS NOT JUDGED. Brandon has not seen the look sample; no part above is approved (the floors builder: "approved 0"; the kit builder: 72 of 77 binds "not approved"). The words "worked" and "did not" are the owners' on their own working pictures.
- THE SAMPLE IS NOT WHOLE. By my list `work/reports/look-sample.md` (text 44, `b2bbab52702b63a84d8f13e70a9392b98a5da5e7` on `agent/look-sample`), six lines of the level-1 screens are still met as stand-ins (`settings.172`, `banish_confirm.79`, `level_up.131`, `level_up.138`, `title.101`, `title.102`), some of them built on heads not on main. RULED by the lead (sm48 (1)): `title.102`, the lands picture on the Resume card, does not hold the showing, since the Resume card stands in none of the four judged views; if its head is not main on the day, it is named to Brandon as owed.
- THE LIGHT AND THE GRADE ARE NOT BUILT (section 5), so the look that is locked on the day is the look without them, unless they are built first. Whether the Look lock may stand without them is the lead's and Brandon's, not mine.
- THE COMPARISON IMAGES ARE NOT MADE (section 7); the samples part of `kit/FAULTS.md` is written after the judged views are made.
- NO FIGURE HERE WAS RUN BY ME. I read records and files; I ran no script, no test, no build and no browser for this draft. Every figure is its owner's, marked as he marked it; where an owner says "STATED from my recipes, not read anew today", it is STATED twice over. Line numbers of the kit builder's record are of his head `fb41cfa6`, not of main.
- NOT DRAWN IN: the recipes of a heavy regular, a flier and a lord (not of the sample's level); the pickups, the statuses and the mutations; the sound; the film. The recipes of lands 2 to 8 begin from these and are their owners'.
- OWED BEFORE IT IS LAID INTO `kit/PROGRESS.md`: the owners' heads named above are not main (`57b00891`); the day's Look lock should name the shas as they stand on main then, and each MEASURED figure should be read again on that tree by its owner.
