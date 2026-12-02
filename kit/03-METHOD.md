# 03 · How each part is made

Project: Dusk Knight.

This file sets what must be true of any technique, how parts are tracked and fall back, and the planned method for each part. If you find a better technique that meets the same bar, use it and log it in `kit/PROGRESS.md`.

The plan already rules how most things in this painted game are drawn. This file points to those rules by file, section and ruling number. It does not copy them. A ruling is a row of `game-plan/LEAD-RULINGS.md`; a long row stands whole in `game-plan/rulings/`. Which file is right where two differ is `kit/00-README.md`, Which file wins; a difference found between this file and the plan is logged under `Decisions made by the Builder` in `kit/PROGRESS.md`. No number of the game is typed here: each is a named setting in the plan, and the build reads it from `src/data/` (`kit/05-ARCHITECTURE.md`, The data).

Starting baseline (if a spike or starter repo exists): None to port. Build from scratch. Four things of the planning are means that were used and measured, and they are the working path, not code to build on:

- `research/motion-test/`: the look in motion that Brandon approved is read by Project Planner as its style ACE2; the reading is Project Planner's, not his words (`PLAN.md`, the end of the section of about 7:20 PM MT, Nov 27, 2026). STATED in `research/motion-test/README.md`: `Nothing here is approved art and nothing here is game code to build on.` Its tools show a path that worked: `research/motion-test/tools/slice.py` (a generated sheet cut into aligned frames), `research/motion-test/tools/pack_atlas.py` (frames packed into an atlas), `research/motion-test/tools/record.mjs` (a clip recorded frame by frame), `research/motion-test/tools/measure.mjs`.
- `research/round7/compose/`: the tool that draws a screen from a layout file and checks it on the pixels (`research/round7/compose/README.md`, `research/round7/compose/SCHEMA.md`). The build reads its layouts, its rules and the interface kit parts as data. It does not ship the tool.
- `research/round6/tools/mark_paint.py` and `research/round6/tools/arena_mark_plates.py`: how a danger mark is painted by code from a card's shape (LR160, LR164, LR465).
- `game-plan/model/`: the balance model and the check scripts beside it. They are the plan's own proof of its numbers (`game-plan/README.md`, `## How to check it`). The game's rules are written new in `src/sim/`.

## What has to be true of any technique

- Match the approved images first in design, colour, light, scale, and mood. Where words and an approved image disagree, the image wins except on settled differences (`kit/06-ASSETS.md`).
- Pure function of frame or state (films and computed renders): the same frame number or state gives the same pixels on any machine, in any order, on any day. Noise and randomness depend on frame/sample index and a fixed seed, never a wall clock.
- Portable rendering (films and 3D): use WebGL2 core and only extensions verified portable in Phase 0, so software rendering in the cloud matches Brandon's MacBook Pro.
- Stable at delivery resolution: check fine detail at delivery size before any full render (`kit/shared/HOUSE-RULES.md`, Resolution and rendering). No shimmer, crawl, or flicker across frames.
- Two-team folder ownership: see `kit/shared/quality-bar.md`, Two teams (rules 46–49). Build team owns staging, cameras, timing, cut, audio, and app logic; quality team owns shared world look, materials, lighting, and grade; cross-boundary changes go through `kit/REQUESTS.md`.

True of this game as well. Each line is the plan's rule or Brandon's words, named so that it can be found:

- The game is painted. HIS, Nov 27, 2026, about 10:15 PM MT: "Let's just go with the painted game. I think that's totally fine!" (`PLAN.md`, the section of that time). So every body, floor, prop, weapon, effect and interface part is a painted picture, made by image generation with the approved and the working pictures of its sheet passed in as references. No Blender route. No shipped frame from a video model.
- Reference pictures come first. HIS, Nov 27, 2026, about 7:20 PM MT: "I'm just firm that we have to get reference photos on the visuals before we approve them and that means the UI, the landscapes, the enemies, the cosmetics, the mounts, the weapons." A thing the plan names that has no picture is drawn first as a reference and shown to Brandon in a status before it is built into the game. The skill is `reference-derby`. The build does not wait for his answer; his answer is logged when it comes. Such a picture is a new file under `references/working/` (a working key) or `references/items/` (an item sheet), with its recipe beside it. It is not a critic target until he approves it. When he approves one in the build chat, his words there make it a critic target at once (`kit/00-README.md`, Which file wins). The Builder logs his words, the date and the sha256 of the file in `kit/PROGRESS.md`, names it in the next status, adds one entry for it to `keys` in `config/showcase.json` with its path where it lies (the fields are in `AGENTS.md`; `compare` and the critics read it from there), and sends Partner one line that asks for an addendum laying the file in `references/approved/` (`kit/shared/HOUSE-RULES.md`, rule 22, is the route). It does not wait for the addendum. It does not write `references/approved/` or `references/approved/MANIFEST.sha256` itself, and never changes, moves or removes a file the planning laid anywhere under `references/`.
- The ground is built flat to the screen as the working rule, and what lies on it is drawn at its true shape (LR230). The land paintings `LA1` to `LA8` are approved for colour, materials and props; their tilt is not built unless he says so. He had not said flat or tilted when this kit was written. It is open for Brandon and is not one of his settled differences (`PLAN.md`, `## Open, for Brandon`, the ground view). Project Planner decided flat with the pair open, under his words of about 12:30 AM MT, Nov 30, 2026: "Keep working with the rogue light game chat any decisions that come up?" and "Just make sure you actually think it through and make the right decision." [rogue light = roguelite] (the whole message is in `PLAN.md`, the section of that time). The pair is the same moment of a run, once flat and once tilted: the folder `references/drafts/round-6/extra/ground/pair/` (the Flat picture, the Tilted picture, the board of both, and `NOTE.md`). The Builder attaches the pair in its first status and builds flat meanwhile. What changes if he says tilted is in LR230.
- The rules never read a picture. A hit is tested on the shape the attack card gives, in `src/sim/`. The drawing shows that shape and never decides it (LR230, LR333).
- A danger mark is laid by code, never painted into a floor or a body (LR230, LR333, LR465).
- Code places, scales, mirrors, sorts, tints and outlines. Code never paints a body (STATED, LR95: `Code lays marks, never bodies`). A rigid prop is painted once, alone, and code places and scales it; code never paints, bends or lights it (LR282). The two rulings were written for the reference pictures, and the build keeps them.
- Every word a player reads is set by code from `game-plan/GAME-PLAN-text.md` in real typefaces (LR231, LR246). The working pick of the plan: every word is Vollkorn, Bold or Medium by its use, and Noto Sans only for a character Vollkorn lacks (LR232 as amended by LR487, point 6; `PLAN.md`, `## Open, for Brandon`, the typeface). It is still Brandon's to choose. One exception is the plan's own: the lettering of the title, which is Brandon's to choose (LR246; `PLAN.md`, `## Open, for Brandon`, the title's lettering).
- What must read at a glance stays whole at every setting: danger marks, enemy shots in flight and silhouettes are never dimmed and never thinned (`game-plan/GAME-PLAN-settings.md`, section 1, the rows `vfx_brightness_pct` and `graphics_quality`; LR83; LR86). The sizes that must read are `game-plan/BALANCE-feel.md`, sections 1, 2 and 4.
- Reduce Motion is a full path of the game, not an afterthought: `game-plan/GAME-PLAN-settings.md`, section 2, and `game-plan/ENEMIES-animation.md`, section 10.
- A test that only the running game can show is a check of the build, not of a picture (LR235).

## The parts register and fallback chain

`parts/PARTS.json` lists every part, its unit, its state (`stand-in`, `built`, `fallback`), its files, and the hash of its stand-in files. Phase 2 creates it with every part as `stand-in`.

- A stand-in is a plain unlit placeholder that flags itself in code/data so the `standins` diagnostic view and automated checks find it. A placeholder anywhere in a scene holds its score at 4 or less [quality-bar.md, rule 35].
- The quality clock starts when the first scene has no placeholder left in it [quality-bar.md, rule 8]. Build work itself has no hour cap [HOUSE-RULES.md, 3].
- List every part and its unit here:

| Part or group | Unit | Method section |
| --- | --- | --- |
| The shared look: light and colour over the field, the coded outline pair and contact shadow, the paint of the marks, the hit effects and the camera | `sample` | Light and colour over the field; Marks on the ground and warnings; Hit effects and the camera |
| The first level of Borderland Keep: its floor, the bodies of that level, the knight and the horse, the starting weapons, the screens a first run meets | `sample` | Each part's own section below |
| The floor and the props of a land | `land-1` to `land-8` | Floors and props |
| The bodies of a land and their motion: regular enemies, elites, giants, bosses, the lord | `land-1` to `land-8` | Bodies and their motion |
| The knight, the mounts, the armour looks and dyes | `rider` | The knight and the mounts |
| The mutation lines and their stages | `rider` | Mutations |
| The weapons, their evolved forms, the fusions, and their effects | `arsenal` | Weapons and their effects |
| Relics, pickups, chests on the field, statuses | `arsenal` | Statuses and pickups |
| The screens of a run | `screens-run` | The screens; The interface |
| The menu screens | `screens-menus` | The screens; The interface |
| Icons | `screens-run`, `screens-menus`; the icons of weapons and relics with `arsenal` | Icons |
| Sound events | `game` | Sound and music |
| The showcase film | `film` | The film |

One line of `parts/PARTS.json` is one thing the plan names by its id: one enemy, one prop, one weapon, one screen, one interface kit piece. The Builder makes the list in Phase 2 by script from `src/data/` and from `references/kit/kit_parts.json`, so that no part is typed by hand and none is missed. What each unit covers is `units` in `config/showcase.json`.

### The fallback chain

A fallback is taken only when the planned technique fails 3 tries (`working.fallbackTries` in `config/showcase.json`: working value, PROPOSAL of Project Planner, the Builder may change it and logs why), or when a scene has 2 rounds in a row with no gain and changing how it is made requires stepping down [quality-bar.md, rule 16]. Try in order, 3 tries each (the same working value):

1. The part's named fallback, written in its section below.
2. General fallback (visual parts): the part's approved or working picture cut whole as one painted piece at its size in the game, with no layers, placed, scaled, mirrored and shaded by code.
3. Last resort (visual parts): the simplest honest shape or approved-image projection that holds under the camera, with at least one real moving layer. For motion, light, or code parts, step 1 is the last step and must always be buildable.

A part finished via fallback is marked `fallback` with what was tried, logged as an open item, and judged like any other part.

Brandon stated no limit on tries or takes. The working value above is a guard against a hang, not a limit of his. No third try is made the same way (LR229).

## Part-by-part methods

One block per kind of thing. Each says what it is made from, by what means, what proves it right, and its named fallback. Inner workings are the Builder's choice, logged.

### Floors and props

- Made from: the land paintings `LA1` to `LA8`, which are references for colour, materials and props and are not the floor (LR230); the prop sheets `PR1` to `PR21` (`references/SHEETS-PLAN.md`); the flat floor made for the ground view pair and how it was made, `references/drafts/round-6/extra/ground/D1-floors/README-originals.md`. The map shapes of a level are `game-plan/BALANCE-feel.md`, section 6. The prop footprints are the same section, `Props, blocked ground, and pathing` and `Round 5 prop and cue footprints in L (PR7 to PR21)` (LR204).
- Planned: one floor a land, painted flat and calm for play (LR323, point 4), by image generation with the land's painting and the flat floor passed in. A floor smaller than its field is mirrored and repeated, never stretched (LR330, point 1). The run floors are not drawn yet (LR323), so each is drawn first as a reference and shown to Brandon in a status. A prop is painted once, alone, as a cut-out with its shadow; code places it and sizes it to its footprint (LR282). What stands is sorted by its ground anchor (LR230). Ground decals are the first thing `graphics_quality` thins.
- Verification test: on the built floor at each of the four windows, no seam and no repeat is found at game size (the tests of LR330, point 1); the outline measure of LR323 is run again on the built floor with the land's bodies; the danger marks pass `game-plan/GAME-PLAN-settings.md`, `Paint checks for the first build`, on it; a diagnostic view shows each prop's footprint from `src/data/` over its picture.
- Named fallback: one wide painted floor a land, laid mirrored (the second way of LR330, point 1). If that fails too: a calm field in the land's own colours made by code from the land painting, with the painted props on top.

### Bodies and their motion

- Made from: the body sheets (`EN`), the attack cards (`game-plan/ENEMIES-behaviours.md`, `game-plan/ENEMIES-elites.md`, `game-plan/ENEMIES-bosses.md`, `game-plan/ENEMIES-lords.md`, `game-plan/boss-cards/`), the attack strips `AT1` to `AT92` as pose references only, and the Round 6 cut-outs and tell keys (`references/drafts/round-6/extra/cutouts/`, `references/drafts/round-6/extra/tell-keys/`).
- Planned: as `game-plan/ENEMIES-animation.md` rules, whole. Who decides is its section 1: the card is right over the strip and over that file. Painted key poses, moved pose to pose (LR39). The layers of each body class are its section 3 (LR168). A clip is built from the card's times (section 4; LR79 for the longer tell of a boss's first loop, LR80 for Root and Freeze during an attack); a hold has small motion (section 5); the mark and the body share one clock (section 6). Regulars and bosses are painted in one facing and mirrored; lords as LR39 says. Code drives the shadow, the squash (`enemy_squash_height_share`), the tilt (`enemy_facing_tilt_deg`), the elite rim (LR70), the veteran ring (LR202) and the one outline pair with its contact shadow on every body (LR323, LR113, LR114). Keys are painted by image generation with the body's sheet passed in, cut to pieces, and packed for each land by `pipeline/`.
- Verification test: the lines of `game-plan/ENEMIES-animation.md`, section 11, ticked from a timeline the build exports for each clip, alone and in a crowd, with one grey copy and one Reduce Motion copy. A test reads each card's times in `src/data/` against the ticks of its clip's keys. The outline measure of LR323 on each land's floor. In a crowd the tell keys, the snap and the mark are never dropped (section 9).
- Named fallback: a body whose layers do not hold ships as whole painted keys, with squash and tilt by code, which the plan already gives the small bodies (`game-plan/ENEMIES-animation.md`, section 3, the row of the regulars). A lord whose back view cannot be painted to match ships in one facing with a turning weapon layer (LR39).

### The knight and the mounts

- Made from: the knight's sheets (`KN`), the mount sheets (`MO`), the cosmetics sheets (`CO`), `game-plan/GAME-PLAN-systems.md`, sections 3 and 8, and `game-plan/GAME-PLAN-catalogue.md` for the ids. Which picture of the White Hart is used is a working pick, and the pick of the take is Brandon's (LR225, LR233; `workingPicks.whiteHartPicture` in `config/showcase.json`).
- Planned: the layers of `game-plan/ENEMIES-animation.md`, section 3, the row `The knight's mount`: the body and legs as painted gallop keys, the mane and tail on their own layer, the rider's upper body, lance and cape on theirs. Code drives the flip (`facing_flip_s`), the recoil (`rider_hit_recoil_L`), the rider's edge and contact shadow on every land (`game-plan/BALANCE-feel.md`, `Mounted rider edge and contact shadow`; LR113, LR322, LR323). The horse stops when there is no input (`game-plan/BALANCE-feel.md`, section 5). An armour look or a dye is a layer or a recolour of the same keys, never a second set of motion.
- Verification test: the rider is found at once in the densest fixed view of each land (`kit/07-QUALITY-BAR.md`); the measure of LR322 and LR323 passes for every mount on every floor; the six places of a mount stay clear (LR112, LR225; the tool `research/round6/tools/six_place.py` shows how it was measured); the hurt and pickup circles from `src/data/` sit where `game-plan/BALANCE-feel.md`, `Knight circles and pickups`, puts them.
- Named fallback: the mount and rider as whole painted gallop keys with the lance on one layer, flip and recoil by code. A mount whose own gallop cannot be painted to match takes the horse's timing with its own keys at fewer poses.

### Mutations

- Made from: `game-plan/GAME-PLAN-systems.md`, section 7 (`The six lines`, `Six places on every mount`, `Stacking and limits`, `Animals with no mane (MU9)`), and the Round 4 sheets `MU5` to `MU10`. HIS, Nov 28, 2026, about 12:50 PM MT: "mutations will stack". HIS, Nov 28, 2026, about 5:20 PM MT, of the Round 4 pictures: "All the new effects, mutations look great to me!" The names of the stages are working names until he confirms them (LR443).
- Planned: each stage of a line is a painted layer for its own place on the mount, made by image generation with the line's sheet and the mount's picture passed in. Code stacks the layers a rider has earned. A line that leaves something on the ground or in the air (a trail, a breath, a halo) is an effect, made as Weapons and their effects says. Mutation layers are dimmed by `vfx_brightness_pct`, as the weapons are.
- Verification test: on every mount, each line sits in its own place and the six places stay clear (LR112, LR225); with every line at its last stage the lines can be told apart and the rider still reads (the test of sheet `MU8`); on a mount with no mane each line finds its part (sheet `MU9`); a mutation is never brighter than a danger mark beside it.
- Named fallback: for the horse, the stage painted into whole mount keys, one set a stage. For another mount, the line shown in its place by a coded tint and a small painted effect, with no change to the body.

### Weapons and their effects

- Made from: `game-plan/BALANCE-weapons.md` and `game-plan/GAME-PLAN-systems.md`, sections 4 and 6; the weapon sheets (`WE`, `WE-EV`, `WE-FU`); the Round 4 effect sheets `FX4` and `FX5` (each element's attack and its death) and `FX7` (the crowded test views). HIS, Nov 28, 2026, about 12:50 PM MT, of the effects before Round 4: "Now, when we get to the effects, they're all pretty much lackluster. They need to look a lot better." His words on Round 4 are in Mutations above.
- Planned: the weapon in play, its projectile and its effect are painted pieces, made by image generation with the weapon's sheet and the element's effect sheet passed in. The shape that hurts comes from `src/data/`; the picture is sized to it, never the other way. Trails, fades and spin are by code. A death is short and never hides a pickup (`references/SHEETS-PLAN.md`, the rows `FX1` and `FX4`). `blood_effects` off swaps the Steel spray as its row in `game-plan/GAME-PLAN-settings.md` says. `vfx_brightness_pct` dims the player's effects and nothing of an enemy's.
- Verification test: a diagnostic view lays each weapon's hit shape from `src/data/` over its effect, and the two agree at every level of the weapon; in the crowded fixed views of `arsenal` the rider and every danger mark are still found (the test of `FX7`); each element is told apart by shape in a grey copy; `game-plan/model/check_weapons.py` still passes on the plan, and the data test says the build's numbers equal it.
- Named fallback: one painted key of the effect, moved, scaled, turned and faded by code along the hit shape.

### Marks on the ground and warnings

- Made from: the attack card's shape, and `game-plan/GAME-PLAN-settings.md`, section 3, `Danger marks in colour`, whole (`The painted footprint`, `Paint dimensions and checks`, `The Bolt's track`, `Marks that overlap`, `A mark shown as a preview`, `Neutral cues and the HUD-safe edge`, `Three danger-mark colour sets`). The sheets show the look only: `FX6` (Round 4), `FX8` to `FX15`. HIS, Nov 28, 2026, about 12:50 PM MT: "The enemy danger marks are pretty cool and very helpful for a game like this." What he asked of them is in that section of `PLAN.md`.
- Planned: every mark is drawn by code. Its shape is the card's shape grown by `mark_paint_outset_L`; the hit tests the card's shape (LR333). Its paint is LR160; its fill is `MarkFill`; its colours are `danger_mark_palette`; `highlight_enemy_attacks` widens it. Marks that overlap are each painted whole, the one that lands soonest on top (LR464). An enemy shot in flight is `game-plan/BALANCE-feel.md`, `The shot in flight` (LR474). Which attack gets a mark is LR467, which rests on his words. HIS, Nov 30, 2026, about 2:15 PM MT: "We should only do that for like elite and bosses or attacks aren't just a swing in front of them when it actually go across the map and aren't projectiles either things that happen fast you can't really predict" (the whole message is in `PLAN.md`, the section of that time). The edge warnings are always on (LR83); the guide arrows are `offscreen_arrows`. A lord's arena is a true circle (LR164).
- Verification test: `game-plan/GAME-PLAN-settings.md`, `Paint checks for the first build`. A pixel test: the drawn mark equals the card's shape in `src/data/` grown by `mark_paint_outset_L`, on every card. A test over every attack in `src/data/`: one that LR467 gives no mark draws none. Lines 3 and 4 of `game-plan/ENEMIES-animation.md`, section 11. Each mark reads as danger in grey and in the three colour sets on every land's floor. The checks that LR467 keeps open are judged in play and reported to Brandon at a play review.
- Named fallback: the same shape with a plain fill and the two edge lines and no moving part, its nearness shown by the fill alone. This is a code part, so this step must always be buildable.

### Hit effects and the camera

- Made from: `game-plan/BALANCE-feel.md`, section 3 (the camera) and section 4 (`Crowd separation, mount push-through, and hit recoil`); `game-plan/ENEMIES-animation.md`, section 7 (at impact); the settings `HitFlash`, `screen_shake_pct`, `flashing`, `damage_numbers`, `reduce_motion`.
- Planned: all by code, read from `src/data/`. The camera's settings are named in `game-plan/BALANCE-feel.md`, section 8. The picture is drawn between two steps of the rules and never moves them (section 7).
- Verification test: `game-plan/model/check_feel.py` passes on the plan and the data test says the build equals it; a test that Reduce Motion sets the shake to nothing and that `flashing` off leaves no flash; a replay drawn twice gives the same camera on every frame (`npm run replay`).
- Named fallback: no shake, and the hit shown by the flash and the recoil alone, which is the Reduce Motion path and exists in any case.

### Statuses and pickups

- Made from: `game-plan/GAME-PLAN-systems.md`, section 3 (`Pickups`) and section 4 (`Status effects`); the sheets `PA3` and `PA4`; `references/kit/KIT-PARTS.md`, section 3, the rows `Status marks` and `Roast Haunch`; `game-plan/BALANCE-feel.md`, `Knight circles and pickups`. The status words are written as `game-plan/GAME-PLAN-text.md` has them.
- Planned: a pickup is its painted picture cut from its sheet, placed on the field with a coded shadow and a small coded motion. A status on a body is its small mark over the body and, where the plan gives one, a tint by code. The status marks have no picture yet, so they are drawn first as references and shown to Brandon in a status.
- Verification test: every pickup is told from every other by shape in a grey copy and is found on each land's floor at game size; no effect hides a pickup for longer than the effect's own death; each status is told apart at the size it has over a body; none uses the danger colours (`game-plan/GAME-PLAN-settings.md`, section 3, `Non-colour rule (STATED and mandatory)`).
- Named fallback: the thing's icon placed on the field with a coded shadow; for a status, the coded tint alone with the status word in the places the text file gives it.

### The screens

- Made from: the composed lists and layouts (`research/round7/compose/list/`, `research/round7/compose/layouts/`, the contract `research/round7/compose/SCHEMA.md`, the numbers `research/round7/compose/rules.json`, the type styles `research/round7/compose/styles.json`); the look rules of each screen, `research/round7/compose/look/<screen>/RULES.md`; the painted interface kit parts (`references/kit/KIT-PARTS.md`, `references/kit/kit_parts.json`, `references/kit/parts/`); the words of `game-plan/GAME-PLAN-text.md`; one ruling a screen, LR492 to LR510, and LR517 for the pack pages.
- Planned: a screen is composed by code from painted parts (LR231); the composed layouts govern how it is arranged. A frame of the interface kit is sliced at the interface kit's run (LR479, `RUN_REACH`); how each long piece is made is `references/kit/KIT-PARTS.md`, section 8, and LR238. States are made by code (LR239). The window picks the layout and the scale (LR515; `kit/05-ARCHITECTURE.md`, Windows and text sizes). What is still a stand-in on the composed screens, and what ends it, is `research/round7/compose/STAND-INS.md`. The known items are cured while a screen is built: `research/round7/compose/KNOWN-ITEMS.md`, with `research/round7/compose/KNOWN.tsv`. The build keeps a ledger, `pipeline/KNOWN-ITEMS.tsv`: one line for each row of that table, with the word cured (the commit and a still) or logged (the reason). The reference chat still lands interface kit pieces (LR491); a landed piece is taken in by fetching and merging, never by changing a file the planning laid under `references/`.
- Verification test: each built screen beside its composed picture in `research/round7/compose/gallery/` at the four windows (`npm run compare`); the checks of `research/round7/compose/SCHEMA.md`, section 7, hold in the build; every string fits its room at each text size (the plan's own check is `python3 -m dk.tests.check_text_real`, run in `research/round7/compose/`; the build's test is in `kit/05-ARCHITECTURE.md`, Tests); no known item of that screen is left without its cure or a logged reason in `pipeline/KNOWN-ITEMS.tsv`.
- Named fallback: plain unstyled accessible controls in the same layout with the same labels. For one interface kit piece with a fault: its form made by code as `research/round7/compose/STAND-INS.md` lists it, marked `fallback`.

### Icons

- Made from: `references/kit/KIT-PARTS.md`, section 3 (each class of icon, what exists and what is ordered); the names and the plain marks of `research/round7/compose/icons.json`; the weapon and relic icons cut from their passed sheets (LR238, point 7); the cleaned icon set (LR330, point 5).
- Planned: an icon is one small painted drawing, placed by code. It carries no letter. An icon with no picture yet is drawn first as a reference and shown to Brandon in a status.
- Verification test: every icon name a layout uses has a picture, or is listed as a stand-in; each icon is told from its neighbours at its smallest drawn size on the upright phone; the fringe test of `references/kit/KIT-PARTS.md`, section 6, on every cut.
- Named fallback: the plain mark that the compose tool draws for an icon with no cut picture (`research/round7/compose/icons.json`), flagged as a stand-in until its picture lands.

### Light and colour over the field

- Made from: the look in motion Brandon approved, which Project Planner reads as style ACE2 of `research/motion-test/README.md` (the reading is Project Planner's; `PLAN.md`, the end of the section of about 7:20 PM MT, Nov 27, 2026) (a brighter field, a light map multiplied over the world, cast shadows, embers and smoke; figures lit as flat cards); the land paintings `LA1` to `LA8` for each land's colour; `game-plan/GAME-PLAN-settings.md`, section 3, `Measured contrast against the eight land medians (scope and limits)`; LR114 and LR194 for a body on a floor near its own value.
- Planned: the ACE2 way as the working path, in `src/core/` and `src/world/`: the painted field, one light pass over it in which the player's weapons light the ground and the bodies near them, coded shadows, and a grade for each land. Marks, enemy shots and the outline pair are drawn after the light and are not changed by it. What Reduce Motion, `flashing` and `graphics_quality` take away is `game-plan/GAME-PLAN-settings.md`, sections 1 and 2. The values of the light are the quality team's look settings and are tuned on the look sample.
- Verification test: with the light on, the outline measure (LR323) and the paint checks of the marks still pass on every land; the fixed stills of each land beside its land painting (`npm run compare`) agree in colour and mood; the cost of the light pass is read on a real phone by `probe` (`game-plan/STORES.md`, section 5).
- Named fallback: no light map. A grade for each land and the coded shadows alone, the weapons' glow drawn on the effect itself.

### Determinism and simulation caching (films and 3D with simulation)

- Any simulation (particles, liquid, debris, cloth, crowds) must either be closed-form in time or stepped at a fixed `sim_step_hz` (the setting of `game-plan/BALANCE-feel.md`, section 7; LR86) from a fixed seed and cached at intervals the Builder measures and logs (the plan names none for a replay; `run_checkpoint_s` in `game-plan/GAME-PLAN-exact-rules.md`, H2, is the checkpoint of a save in live play, a different thing) under `out/work/` (never committed), so any frame renders standalone.
- Fast thin elements (bolts, sparks, storm particles) draw as shutter streaks or interpolated sub-frame motion so low sample counts do not break into separate dots.
- Seamless card loops (if applicable): use closed periodic paths whose periods divide the loop length exactly so the frame after the last matches frame 0.
- The whole of it for this game is `kit/05-ARCHITECTURE.md`, The rules of the game and Determinism.

## Sound and music (films and projects with audio)

- See `kit/shared/HOUSE-RULES.md`, Music and sound (rule 16: Brandon's supplied music is royalty-free and cleared; rule 17: no ElevenLabs credits spent—not even tests—until Brandon sets a direct budget) and Voiceover (mandatory timed on-screen text when voiceover is used).
- The budget. HIS, Dec 2, 2026, 10:49 AM MT: "Yes, there will be an 11 labs budget on this that needs to be detailed in the plan" [11 labs = ElevenLabs]. He has stated no number, so `sound.elevenLabsCredits` in `config/showcase.json` is 0. He states it in the build chat (the Builder logs his words and the date, sets `sound.elevenLabsCredits` and says so in the next status), or to Project Planner (then it arrives as an addendum); until one of the two, no call, not even a test.
- Sound events, the part: the game's sound is planned whole in `game-plan/SOUND.md` (every sound, what it should sound like, the order of spending, the gate), which is the text for a reader. It was laid by Project Planner on Dec 2, 2026, after commit 5cf695e2; it is in the commit that `plan.commit` of `config/showcase.json` names. Made from: the sound events and the list of sounds in `src/data/`, which `npm run data` makes from `game-plan/sound/cues.tsv` and `game-plan/sound/music.tsv`, like every other value. Planned: from Phase 2 on, every sound event fires in code and is counted, with no file behind it until a file exists; a played sound is a Web Audio buffer, started after a tap (`game-plan/STORES.md`, section 4); the volumes are the Sound rows of `game-plan/GAME-PLAN-settings.md`, section 1. Verification test: a headless run of the automated riders (`npm run bots`) prints the count of every event fired, and every event of the list fires at least once across the runs or is named as not reached; nothing a player needs is in sound alone (`game-plan/GAME-PLAN-systems.md`, section 13). Named fallback: the event fires and is counted with no file, which is how the build starts and is always buildable. The ledger is under `Sound` in `kit/PROGRESS.md`.
- Music: his to supply. HIS, Nov 27, 2026, about 4:07 PM MT: "I can use royalty, free music". No file yet. The Builder asks once, in a status, which files he will supply, and carries on.
- Audio map (`npm run audiomap`): check for the workspace beat-sync skill in Phase 0; `npm run audiomap` must still work standalone and write `cut/MAP.json`.
- Cut and mix (`npm run cut`, `npm run mix`): deterministic offline mix from `cut/CUTLIST.json` at the sample rate, the loudness and the true peak that the film addendum sets (not stated by Brandon; the game's own levels are in `game-plan/SOUND.md`).
- Generated sound effects or music (only if ElevenLabs budget > 0): plan every cue and total cost in `kit/PROGRESS.md` before the first call (takes for each cue: none stated, no cap; the loop ends by his ElevenLabs budget); cut from the bottom if over budget. Record every kept cue under `audio/records/` (`kit/06-ASSETS.md`). The skill `film-sound` is loaded before any generated or mixed audio.
- Listening limit: a model cannot hear a mix (`PERPLEXITY-FACTS.md`). Verify length, clipping, loudness, and spectral balance by measurement, label audio feel `UNKNOWN`, and flag for Brandon to listen.
- Sound never holds a gate.
- Sound never holds a play review: a play review is delivered with the sound that exists then.

## The film

Not stated by Brandon: its length, its cuts in detail, its track, its prompt text, its frame rate. All of it is settled with him by Project Planner in a film addendum (`kit/addenda/`) before Phase 6 records anything. This covers the template's section on the prompt opening. When the time comes the skills are `film-finish`, `beat-sync`, `film-sound` and `synthetic-query-typing`. What the build does for the film from the start is in `kit/05-ARCHITECTURE.md`: exact replay and `capture` mode. Every film frame is computed from the game itself.

## The live picture (games, interactive 3D, apps and sites)

- Draw the same scene and shaders as computed frames where applicable.
- Performance budgets: Brandon stated none, and none is typed here. The plan's own lines are named settings and checks: the crowd caps by device (`cap_phone`, `cap_ipad`, `cap_computer`, `cap_event_phone`, `cap_event_ipad`, `cap_event_computer`, `cap_toughness_convert` in `game-plan/BALANCE.md`), which the window rule picks at the start of a run (LR515); the limit on a sprite sheet's side, the ledger of picture memory with its danger line, and the tracked total size (`game-plan/STORES.md`, section 4); the tiers of `graphics_quality`. The Builder measures draw calls and the time of a frame in Phase 0 and at each unit and logs them. Cloud sandboxes have no GPU (`PERPLEXITY-FACTS.md`), so build to the plan's named settings and lines of this bullet and provide a measurement page (`?mode=probe`, `npm run probe`: the densest scene, playing by itself, ending in a results screen he can photograph; `game-plan/STORES.md`, section 5) for Brandon's machines. Phone performance is UNKNOWN until that page has run on his phones.
- Progressive loading: load first-paint assets first; never stall the frame while secondary assets load.
- Deployment: repo must build and deploy cleanly to the static host the Builder chooses and proves in Phase 0 (`npm run build` -> static `dist/`). See `kit/shared/HOUSE-RULES.md`, Repos, and `kit/05-ARCHITECTURE.md`, Hosting and the live address.

## The interface (games, interactive 3D, apps and sites)

- Stack: the working path is plain HTML and CSS laid over the game's canvas, built from the composed layout files; the compose tool drew every composed screen that way, as a page in a browser (`research/round7/compose/README.md`). The HUD's moving parts may be drawn on the canvas. No framework is named. The Builder's choice, logged.
- All interface animations used in film shots run on the app clock, not browser timers, with fonts loaded before capture.
- Never draw interface pixels in clean film frames.
- Named fallback: plain unstyled accessible controls in the same layout with the same labels.

## Where image generation and other tools help

- Image generation: every painted part of this game, and before it the references of things with no picture, and working keys (`references/working/`, never critic targets) and item sheets (`references/items/`). Each picture is a new file with its recipe beside it. The sources and recipes of built art are in `assets-src/<part>/`. Always pass approved images as references. Limit: none stated, no cap on takes. A loop ends by `kit/shared/quality-bar.md`, rules 16 and 17, or by the quality clock.
- Study references: real photos or footage in `references/cache/` (never committed, never shipped), limit: none stated. Pictures of the two games he named, Vampire Survivors and Survivor.io (`PLAN.md`, `## What is built`, his words there), are study references only.
- Video models: motion study only, never for a shipped frame.
- Tuning cap per part per round: none stated, no cap.
- Attach generated working pictures as files in delivered status messages, not inline working-view images (`kit/shared/HOUSE-RULES.md`, Seeing the work, rule 4).
