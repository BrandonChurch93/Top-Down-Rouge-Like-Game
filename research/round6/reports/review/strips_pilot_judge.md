# Decision 8: attack strips AT1 to AT92, stills or moving (strips_pilot_judge)

Nov 29, 2026, about 2:40 PM MT. Reviewer: strips_pilot_judge.

## Verdict

- Recommend answer (b): keep all 334 strips as stills, and make the moving preview of the four pilot strips (SHEETS-PLAN `### A moving preview of the pilot`) before anything is built. PROPOSAL.
- Add to the preview (PROPOSAL): the mark fill driven by code continuously from the card's timer, not stepped; a second track that cross-fades between keys; the pilot played once inside a small crowd at game size on the upright phone (UI18-2 frame). It costs no new generated pictures: the 38 AT1 pictures exist.
- Keep the strips as the pose, order and mark record: they show the pose, the mark's shape and fill per moment, and the order, well. MEASURED on AT1-1 (camera shift under 0.2 px between moments) and by eye on 16 strips.
- Change, not draw again: what the stills cannot say must be written, not drawn. Easing per part, hold motion, the travel run cycle, which parts are painted on their own layers (LR39 assumes them; no strip has them). PROPOSAL.
- Not (a), stills alone: 207 of 334 strips (62%) have 4 moments or fewer, one picture per phase; a 1.40 to 1.65 s tell sits in one picture on AT30-1 and AT60-1. MEASURED, count of clean files in the repo. A builder would guess every in-between.
- Not (c), every strip moving: stepping the drawn keys alone gives about 4 poses a second in a tell. It also breaks LR39's own rule that no picture is frozen over 0.25 s. 334 moving strips would show mostly a slideshow and cost 334 builds' worth of work. MEASURED on AT1-1; PROPOSAL.
- Fix before the preview: AT1-1 S3 (moment 6) shows the cleaver raised overhead again. Played in order it reads as a second wind-up, not a follow-through. AT1-4 shows 1 strike key where the V2 card lists four. MEASURED by eye; STATED, README plan gap line 761.

## Evidence

Every picture is from `references/drafts/round-5/`, opened as a tile, not as a sheet.

- `Rouge lite Game - Round 5 AT1-1 - 1972x797.jpg` (Hook, Boar Raider, 9 moments). The tile shows: the crescent moving out across W1 to W3, the rim accent on S1, the fade on S2 and S3, no mark in recovery. Times 0.00 to 0.70 tell, 0.70 to 0.80 strike, 0.80 to 1.12 recovery. These match the card (tell 0.70 s, strike 0.10 s, recovery 0.32 s; `game-plan/ENEMIES-behaviours.md`, `#### Hook, Swarmer`). STATED and MEASURED.
- `AT1-1 Strip Tests - 840x414.jpg`: floor pass on M2 to M9, between 4.65 and 6.16 out of 255 against the 9/255 limit. Silhouette UNKNOWN (`needs verified body masks`). STATED by the plate.
- AT1-1 clean moments m1 to m9, read with `git show HEAD:references/drafts/round-5/clean/...` (the clean folder is not checked out on disk; nothing in the repo was changed). MEASURED with OpenCV phase correlation on the top 25% and bottom 20% bands: the camera shifts 0.0 to 0.2 px between moments. Whole-picture change between neighbours is 7.7 to 11.5 out of 255; the floor bands alone are 4.7 to 9.9. The redrawn grass changes a little on every key. This is invisible once the body is cut out onto one floor; in a full-frame preview it shows as a faint shimmer on each key change.
- `strips_pilot_judge/AT1-1_body_crops_fixed_grid.jpg` (made by me; 9 crops on one fixed grid). The feet stay planted on the grid from m1 to m9, as the card says (`Feet do not lunge`). The body is the same body, but straps and studs are redrawn on each key. At game size (body about 56 px high, Light 0.70 L at 80 px per L) the redrawn detail is not visible in `AT1-1_game_size_moments.jpg`. MEASURED by eye.
- AT1-1 order: m4 S1 swings across, m5 S2 holds forward, m6 S3 lifts the cleaver overhead again. The card wants S3 to cross `beyond the near shoulder`. Stepped in order, m6 reads as a new wind-up. A still row hides this; playing it shows it at once. MEASURED by eye.
- `strips_pilot_judge/AT1-1_onion_all9.jpg`: all 9 moments averaged. The floor details stay sharp, so the camera and ground hold. The body blurs only above the feet. MEASURED.
- `strips_pilot_judge/AT1-1_game_size_stepped.gif` (601 x 338 px, 2.0 MB): the 9 clean moments stepped at the stamped times, with an 0.8 s hold before the loop. Per-key hold: 233 ms per tell key (about 4.3 poses a second), 33 ms per strike key (2 game ticks at 60 Hz), 107 ms per recovery key. Judgment: the tell plays as a pose-to-pose slideshow and the strike as a snap. It proves timing and order, not motion. PROPOSAL.
- `AT1-2 - 1972x769.jpg` (Breaker Charge, Ogre). The lane fills a quarter at a time with chevrons, then shows one travel pose (S1, 0.50 s), an impact, and a skid. The card asks for `a charging run with the club levelled`. One travel picture covers 0.50 s, so the run cycle, the travel speed and the easing are left to guess. AT1-2 is on the list of 35 floor-over-limit strips (`refchat_dl/picks-and-gaps.md` line 1233). Its m8 and m9 take 1 put the Ogre back at the start (README line 764); the take shown puts him at the lane end. STATED and MEASURED by eye.
- `AT1-3 - 1964x879.jpg` (Briar Snags, LA2). The harmless amber root ring is told apart from the magenta Cone by colour and by its broken edge. `Live patch` is one picture held 2.00 s, which LR39 forbids without idle motion. The idle motion is not drawn. STATED (LR39) and MEASURED.
- `AT1-4 - 1978x753.jpg` (V2 Gate Thrust and first gate, 12 moments). W1 to W4 read clearly as the pole coming across, the heel stepping back, the point lowering and the hold. S1 is one picture for a 0.30 s strike that the card writes as four phrases (heel pushes, top hand slides, tip extends, tip hangs low). The phase break shows the mantle on the ground by Gate 2. It reads as a change of state, not as how the mantle comes off. STATED (`ENEMIES-lords.md` `### V2`) and MEASURED by eye.
- The survey, opened as tiles and laid out in `strips_pilot_judge/survey0.jpg` and `survey1.jpg`:
- AT2-1 Raking Pair (elite swarmer, 13 moments): two cuts with the second Cone turned 35 degrees, which a still shows well.
- AT3-2 Braced Shove (elite charger-type Heavy, 11 moments): the shield-face punch is clear. The 0.25 s wind-up keys are near-identical in outline.
- AT6-1 Raise (summoner, 9 moments): the circles appear, turn and peak. The summon's arrival is not shown.
- AT30-1 Crossed Graft (boss signature, 4 moments): a 1.40 s tell in one picture.
- AT18-2 V3 Pike Wall (lord, 8 moments): the pikes are clear.
- AT16-1 Bolt Wall (stronger form, 8 moments).
- AT7-3 Dive (flier, 9 moments): rise, bank, dive. The height above the shadow cannot be read from above.
- AT21-1 land rule on Single Bolt (3 moments).
- AT60-1 Crown of Rime (lord, 4 moments): a 1.65 s two-band tell in one picture.
- AT88-1 Horned Warden defeat (6 keys at 0.50 s).
- AT92-1 Inward Chain Snap (veteran elite, 3 moments).
- AT10-1 Overhead Smash (boss kit, 7 moments).
- MEASURED by eye.
- Moments per strip across all 334 (MEASURED, `git ls-files references/drafts/round-5/clean`, files named `AT<n>-<k>_m<j>`): 144 strips have 3 moments; 63 have 4; 22 have 5; 105 have 6 to 20. The short ones are the `by difference` sheets of lands 2 to 8, as SHEETS-PLAN planned.

What a still strip tells a builder:
- the pose at each key
- the mark's shape, place and fill at each key
- the order
- the time span stamped on each key
- that the body and camera hold (AT1-1)

What it cannot tell:
- easing between keys
- how a part travels (arc, overlap, follow-through)
- the idle motion during a hold
- the run cycle during travel
- whether a key reads as the strike at speed in a crowd
- hit-stop
- whether the mark fills smoothly or in steps

MEASURED and PROPOSAL.

A strip plus its card, read side by side for Hook, Breaker Charge and Gate Thrust, still leaves these to guess (PROPOSAL):
- the easing curve per phase (the cards and LR39 say `ease`, not which ease)
- which parts are separate layers (LR39 eases `independently painted arms, weapon, head, cloak or wings`; every strip is one flat picture per key, and no layered body exists)
- in-betweens between 0.23 s keys
- the travel run cycle and speed along the lane (B1)
- the extra strike keys the card lists and the strip does not draw (V2)
- idle motion in holds over 0.25 s (AT1-3 Live patch, 2.0 s; AT1-4 W4)
- whether the timing split is even (the README says the even split is the drawer's pick: `the even split is my pick`, line 759)

## Competitors and guidelines

- Vampire Survivors, through teemo.dev's analysis (not the developer): most enemies `float, slide or bob rather than running a full walk cycle`, and most weapon attacks are a static sprite with no wind-up and release ([teemo.dev, Visual Style](https://teemo.dev/game-design/vampire-survivors/systems/visual-style-and-art-direction/)). That page cites no source for this. STATED.
- The Vampire Survivors wiki holds 543 animated enemy files as small GIFs, for example `Animated-Giant Bat.gif` at 51 x 39 px. No file name marks an attack animation; some mark a death ([VS Wiki, Animated enemy sprites](https://vampire.survivors.wiki/w/Category:Animated_enemy_sprites)). STATED. Whether any VS enemy has an attack wind-up: UNKNOWN from a developer source.
- A player comment on the game's own store page says the enemies are `just sliding around without any animation beyond the small rotate emulating a walk` ([poncle itch.io comments](https://poncle.itch.io/vampire-survivors/comments?after=122)). STATED, player opinion.
- Survivor.io: before a charge, bosses stop and show a red line on the ground (`When you see a red line on the ground, the boss is preparing to charge`, [mturbogamer Chapter 20 guide](https://mturbogamer.com/2026/08/survivor-io-level-20-guide/)). Guides also warn of red target areas on the ground ([TalkAndroid guide](https://www.talkandroid.com/24372-survivor-io-ultimate-game-guide-with-tips-2023/)). STATED. Whether Survivor.io uses skeletal or frame animation: UNKNOWN (no page found).
- Combat design: an attack is anticipation, attack and recovery; each anticipation pose should be `unique and drastically different`; allow 0.25 s for reaction. The Hornet example: dash anticipation 15 frames at 30 fps, recovery 10 frames ([GD Keys, Anatomy of an Attack](https://gdkeys.com/keys-to-combat-design-1-anatomy-of-an-attack/)). STATED.
- Telegraphs are delivered through `animation, sound effects, voice-over, visual effects` together, after `a small delay` ([Game Developer, Mike Stout](https://www.gamedeveloper.com/design/enemy-attacks-and-telegraphing)). STATED.
- A developer write-up: make the warning a fixed-length state and `drive every cue from that one timer`. The ring closes with the elapsed share of the warning; the warnings run 0.45 to 0.65 s ([valdemird, Telegraphing attacks](https://valdemird.com/blog/telegraphing-attacks/)). STATED.
- Anticipation is the second of the twelve principles; `slow in and slow out` and `timing` are separate principles ([Wikipedia, Anticipation](https://en.wikipedia.org/wiki/Anticipation_(animation)); [University2u, principles table](https://university2u.com/media-communication/motion-graphics/the-principles-of-animation/)). STATED.
- What they treat as the thing that must be seen moving: the warning on the ground filling to the strike, and the wind-up pose against it. In the survivors-likes the ground mark carries most of the warning (red line, red area) and the body moves little. That favours a preview that checks the mark's fill and the pose at their times, not a moving version of every strip. PROPOSAL from the pages above.

## Against my own verdict

- The strongest case against (b): Brandon asked for "the animation side" to be defined so "our agent isn't just guessing". A preview of four attacks leaves 330 attacks still defined only by stills and text. That is the guessing he named. The counter: no still and no stepped preview removes the guessing about easing or layers. Writing an animation rule once (layers, ease per phase, hold motion), proving it on four attacks, and applying it to all is how a frame-data table works. Only that answers him at the scale of 334. PROPOSAL.
- Against (b) from the other side: Vampire Survivors barely animates its enemies and sells well, so even the preview is extra. But Brandon's bar is to "improve upon everything", and his words ask for the animation side.
- Against my reading of the GIF: I judged a looped GIF by its frame times, not on a phone with sound. The slideshow verdict may be harsher than a cross-fade on a real screen would earn.

## Unknown

- Silhouette change between moments, on all 334 strips: no verified body masks (STATED by the README). A preview that lays body cut-outs over one floor would need those masks made first.
- Survivor.io's animation method (skeletal or frames), and any attack frames of Vampire Survivors enemies, from a developer source.
- How the preview reads on a real upright phone at 96.4 px per L; I made the GIF at about the computer's scale only.
- The other three pilot strips' floor numbers. I opened only AT1-1's plate; AT1-2 is on the over-limit list.

## Pictures made (in planning-workspace/strips_pilot_judge/)

- `AT1-1_game_size_stepped.gif`: the 9 clean moments at the card's times, 601 x 338, 2.0 MB
- `AT1-1_game_size_moments.jpg`: body crops at game size with each key's hold time, 1600 wide
- `AT1-1_body_crops_fixed_grid.jpg`: 9 crops on one fixed grid (feet and camera check)
- `AT1-1_onion_all9.jpg`: the average of all 9 moments
- `survey0.jpg`, `survey1.jpg`: 12 survey strips, 1500 wide (taller than wide; a review aid only)
- `at1_1/m1.webp` to `m9.webp`: copies of the clean moments, read with git show
