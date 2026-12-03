# giants_painter (Q3B, the big bodies of LA1.1): report, newest on top

## Dec 3, 2026, OGRE (the Siege-Breaker Ogre painted and moving in LA1.1; holds main 1f6cef35; branch agent/world-giants)

Start: 2:32 AM MT. Written at 4:26 AM MT. MEASURED is what I ran or measured on the files; STATED is what a file or a mail says; UNKNOWN is said so.

### What the rev holds, over GIANT 2 d477f413

- `assets-src/body-la1-siege-breaker-ogre/`: the Ogre's part. 19 sheets of the tool in `original/`, bytes untouched; 50 keys cut from 17 of them, each with its outline pair and its flash (150 frames); `part.json`, `keys.json`, `marks.json`, `RECIPE.md`, the scripts, `proof/`. 19 rows at the end of table Pictures of `ASSETS.md`.
- The keys, by the Ogre's card (`game-plan/boss-cards/LA1-borderland-keep.md` l.18 to l.44): move 4, entry 4, rest 3, opening 1, flinch 3, Breaker Charge 4 + 2 + 3, Overhead Smash 3 + 1 + 3, Quake Stomp 3 + 1 + 3, Wrong Foot 5, Wall Stun 4, death 3.
- `src/world/bodies/big/ogre.ts`: the Ogre's clips, timed by the rules' kit of a Breaker, every time read by name.
  - The Charge's strike: the travel key for the run, the impact key while the run covers its last `boss_leading_edge_L`; the clip ends on the tick the run ends, however short the lane.
  - The states of his own: Wall Stun (four keys even over `breaker.wall_stun_s`) and Wrong Foot (three quick keys, the knee held, the push up as the opening ends).
- `big.ts`: a body may name clips of its own by the state's word (`BigClips.own`); a state with such a clip and an end plays it to the tick it ends, else the opening's key stands. `cards.ts`: what the giant and the Ogre share of a card's attack. `plan.ts`: the boss's walk rate and shadow share, read from the plan's rows.
- `index.ts`: BODIES holds two lines (the giant, the Ogre); `installBig()` names both. A part of a boss carries the boss's own body id: the Ogre has no part of his own (whole keys).
- The dev page and `still.mjs`: any big body by its fight; the Ogre's own states.
- Tests: `tests/world/bodies/big/ogre.test.ts` (new, 11), the Ogre added to `keys.test.ts` and `painter.test.ts`.

### MEASURED

- Takes: 19 made, 17 sheets in use, all `gpt_image_2_6_flare` named in the call (each file's `caBX` says `gpt-image-2.6-flare`). A piece: move 1 of 12, entry 1, rest 1, opening 2, flinch 1, Charge tell 1, Charge strike 1, Charge recovery 2, Smash tell and strike 1, Smash recovery 1, Quake tell and strike 1, Quake recovery 1, Wrong Foot 2 sheets of 1 take each, Wall Stun 3, death 1. The giant's count stands at 24.
- The level: a ride of this tree (rider none, seed 0; not the committed replay, which waits on the ride of the next trial). The warning of 10:00 stands at step 38638; the still is the first Overhead Smash's tell at step 39181, tick 38635, 11 ticks before the strike, the same tick in the four windows. In this ride every Charge ends in a Wall Stun. The Ogre's standing length is drawn 126 px in the wide window (68.16 px a L); the club at the top of the Smash stands above that.
- The clip: 300 steps from step 39060; the Smash's tell from frame 59, strike from 131, recovery 140 to 212, then the rest and the Quake Stomp's tell from 260.
- The ground under him is the scene's stand-in: my dev page enters the packs of the bodies only.
- Tests, tsc, build: in the mail of this rev.

### What a fresh eye would fault (kinds of `kit/FAULTS.md`; no number)

- one key against the next: the club is longer and thinner where it is swung high (`wallstun-1`, `wallstun-4`, `wrongfoot-3`, `smash-tell-2`) and shorter where it stands on its head (the opening, the Smash's recovery, the kneel); the head and body a little larger in `charge-recovery-1` and `charge-strike-1`.
- does not match the approved picture: the skin is paler where the club stands on the ground (`open-1`, `smash-recovery-2`, `wallstun-3`, `wrongfoot-4`) than at rest; the keys were not laid against EN4-1 at 400 percent one by one.
- muddy or soft: the walk, the entry and the Quake Stomp's tell are enlarged from their sheets (1.13, 1.06, 1.11 times).
- motion that stutters or floats: the Charge's run is one travel key (he slides); the Wall Stun's and the kneel's held keys breathe by code only.
- a thing that moves with the wrong thing: the bent stakes of `entry-1` travel with the body for that key's time.
- a thing the picture leaves out: dust, steam, chips, splinters, the three birds of dust and the death's spray are in no key (effects); the head does not turn and the chains do not sway (no layers).
- reads at game size: the health mark and the hit number lie across his head and the raised club in every still (R12).

### OPEN

- FALLBACK (kit/03): whole painted keys with squash and tilt by code. The three tries of layers were the giant's; none was made on the Ogre (the lead's word of 3:10 AM MT lets the fallback stand). The club, the chains and the head are not painted apart.
- R19: the scene's item does not carry the fight's state, so in the game today the Ogre walks through his attacks; the stills marked `as the rules say` are the dev page's. STATED by /root/scene_builder (4:03 AM MT): it comes in SCENE 18 with `state`, `since`, `until`, `card`; `first` is to be reckoned from until less since against the card's tell. Not done here: `bigMomentOf` reads `first` from the item.
- R20 (a dead boss stays listed; STATED in SCENE 17, not on main), R21 (the death's three times in the data), R12.
- The death's spray: STATED by /root/effects_painter (4:24 AM MT), `bigDeathSpray` is on agent/world-effects 2d8c845a, not on main. Not called here; to be called from `painter.ts` after the last death key once it is on main.

### NOT DONE

- The Ironclad Captain. A proof from a committed replay.

Whether generated pictures may ship in the game that is sold is open until Brandon names the account's plan.

## Dec 3, 2026, GIANT 2 (the Giant Boar Raider's keys, round 2; holds main 1f6cef35; branch agent/world-giants)

Start: 2:32 AM MT. Written at 3:53 AM MT. MEASURED is what I ran or measured on the files; STATED is what a file or a mail says.

### What the rev holds, over GIANT f8749277

- The lead's order of 3:10 AM MT, items 2 to 4: EN3's cleaver (a long curved chopper with a bellied jagged edge and a notched blunt end) in the Hook's strike, `cry-tell-1` to `-3`, `rest-2` and `rest-3`; a walk whose second contact is not its first; two snapped stakes in `entry-1`.
- Beyond the order: once the strike held EN3's cleaver, the Hook's tell, the opening with the flinch, and the death were taken again, so that the blade keeps one shape from clip to clip.
- The same 33 key names and counts, so the painter's code and the pack's frames (99) do not change. `keys.json` names the sheets not in use; they stay in `original/`, bytes untouched.
- `cut-keys.py`: a key whose blade or stakes stand lower on the sheet than its boots is set by the boots' own row (`ground`); a faint stray mark of the tool beside a figure is named by its box and goes into no key (`leaveOut`, one sheet).
- `tests/world/bodies/big/keys.test.ts`: paint below the foot line is let through only for a key whose ground row `keys.json` names.
- Merged: origin/main 1f6cef35 (no conflict). The level proof was made again on the merged tree.

### MEASURED

- Takes: 24 made in all, a piece: move 3 of 12, entry 2, rest 4, opening and flinch 2, Hook tell 2, Hook strike 2, Hook recovery 1, Warcry tell 2, Warcry strike and recovery 1, death 2, layers 3 pictures in 2 generated tries. Round 2: 9 made, 8 in use. 11 sheets in use.
- Models, named in every call: `gpt_image_2_6_flare` on 8 of round 2 (each file's `caBX` says `gpt-image-2.6-flare`); `gpt_image_2_6_sunburst` on `t3_move.png` (STATED by the call; its `caBX` says version `gpt-image`, OpenAI).
- The level, again on this tree: a ride of this tree (rider none, seed 0), the same moment as GIANT (step 19080, tick 18819, the second Giant Hook's tell); the giant drawn 126, 179, 298 and 168 px tall (wide, iPad, upright phone, sideways phone). The ground under him is still the scene's stand-in: my dev page enters the packs of the bodies only.
- Tests, tsc, build: in the mail of this rev.

### What a fresh eye would fault (kinds of `kit/FAULTS.md`; no number)

- muddy or soft: the walk keys and the opening and flinch keys are enlarged 1.36 times from their sheets, the others 0.85 to 1.22 times; softer than their neighbours at 400 percent.
- motion that stutters: the walk's second contact is a narrower stride than its first; a heavy step and a short step.
- one key against the next: the cleaver lying on the ground in `death-2` and `death-3` shows less curve than in his hand.
- a thing that moves with the wrong thing: the snapped stakes of `entry-1` travel with the body for that key's time.
- From GIANT, still standing and not mine to cure: the health bar and the damage number across his head (R12), the item without the fight's state (R19), the death cut short (R20).

### NOT DONE

- The Siege-Breaker Ogre and the Ironclad Captain. A proof from a committed replay (waits on RIDE T24).

Whether generated pictures may ship in the game that is sold is open until Brandon names the account's plan.

## Dec 3, 2026, GIANT (the Giant Boar Raider painted and moving in LA1.1; holds main fa0ae7a1; branch agent/world-giants)

Start: 2:32 AM MT. Written at 3:30 AM MT. Labels: MEASURED is what I ran or measured on the files; STATED is what a file or a mail says; UNKNOWN is said so.

### What the rev holds, over GIANT KEYS 4b62816

- `src/world/bodies/big/`: the painter of a big painted body.
  - `big.ts`: the moment-to-pose rule. Which key shows is read from the body's state and its card's times, by the tick of the rules: entry, walk, rest, the opening's held key, each attack's tell, strike and recovery, flinch, death. Squash and tilt by code inside the plan's two limits.
  - `painter.ts`: shadow, key, the one outline pair, the flash, as /root/bodies_builder built them for a regular; mirrored by the item's facing; a body the rules made larger is drawn larger by the same share.
  - `giant.ts`: the Giant Boar Raider's clips on the times of the rules' own kit of a giant's fight (`kitOf`, land 1): Giant Hook and Warcry Rally.
  - `plan.ts`, `plan-lines.mjs` and `plan-lines.json`, `keys.mjs` and `keys.json`: every number read by name from src/data, three from the plan's prose by file and line, the count of keys from the part.
  - `index.ts`: the two doors. `BODIES` (the lines `installBodies()` names after its own) and `installBig()` (the pack's install line; safe to call twice).
  - `dev/`: a page that plays the real game with the painted bodies named and the packs entered, and `still.mjs` that takes its stills, strips and clip.
- `tests/world/bodies/big/`: 3 files, 38 tests.
- `assets-src/body-la1-giant-boar-raider/level-proof.py` and `proof/`: the level proof.
- Merged: origin/main d8ad8b5b, then fa0ae7a1 (no conflict either time).

### MEASURED

- The level: the dev page plays a ride of this tree (`node bots/run.mjs --level LA1.1 --seeds 1 --rider none`, seed 0; equal at 105 of 105 checkpoints) because the committed `replays/la1-1-none-seed-0.json` is refused on this main until `RIDE T22` (the lead's word of 3:10 AM MT). The warning stands at tick 18000 (5:00) and the giant enters at tick 18180. The stills are of step 19080, tick 18819, the second Giant Hook's tell with 9 ticks left, the same tick in the four windows. The first Giant Hook of this ride has a treasure panel open over it.
- The size, plan against drawn: the plan gives a giant 1.85 L (`game-plan/BALANCE-feel.md` l.240). In the ring the windows show 68.16, 96.94, 161.32 and 90.74 px a L (wide, iPad, upright phone, sideways phone), so the giant is drawn 126, 179, 298 and 168 px tall. The pack holds him at 98.53 px a L: he is drawn smaller than painted at the wide and sideways windows, near 1:1 at the iPad, and enlarged 1.64 times at the upright phone.
- The clip, 300 steps from one second before the tell, the rules stood still in none of them: the opening's held key, the tell of 54 ticks, the strike of 6, the recovery of 30, the rest, and the next tell.
- The dev page: `installBodies` named 6 lines, `installBig` 1, packs entered `common` and `la1`; requests to another site 0.
- Tests, tsc, build: in the mail of this rev (the whole `npm test` and `npm run build`, run on the rev itself).

### PICKS (each with its plan line where it stands in the code)

- A giant and a boss move by code as the regular does: `game-plan/ENEMIES-animation.md` l.32 and l.33 (rows Giant, "As regular, scaled", and Boss, "As regular"). I read /root/bodies_builder's `codeMotionOfRegular()` and the regular's gait for it, and edit neither.
- The flinch keys show only where the body rests or walks; in a tell, a strike, a recovery, the opening and the entry the key stays the clip's own and a hit shows as recoil by code and the flash: `game-plan/ENEMIES-bosses.md` l.228 (the flinch "never restarts, retargets or delays a tell, a strike or a recovery"); with whole painted keys there is no layer under the attack's pose.
- The first loop's extra tell is spent in the last tell key (LR79).
- The death: the hitstop holds the pose of the tick it died; then the three painted keys, each boss_death_key_s; the last fades to nothing by boss_death_fall_s. The card's fourth key, "a short spray, fading", is an effect (Q7's; the key it lands on was mailed to /root/effects_painter at 3:22 AM MT).
- The three death numbers stand in no setting: read from `game-plan/ENEMIES-bosses.md` l.231 by `plan-lines.mjs` (`--check` fails when the plan parts from the committed file).

### What a fresh eye would fault in the level (kinds of `kit/FAULTS.md`; no number)

- The scene's health bar and damage number lie across the giant's head and raised cleaver: they are placed for the stand-in's radius, not for a body 1.85 L tall.
- The scene's marks (the blue ring with its cross, the grey ring) lie over his feet and hide the contact shadow.
- Today the scene's item says no state of the fight: without my page's help the giant walks in place through his tell, strike, recovery and opening (the picture "stand-in then as the item says today then as the rules say").
- A dead giant stays on the scene's list for the regular's time, shorter than the boss's hitstop and fall: his death is cut short in the real level.
- At the upright phone he is enlarged 1.64 times from the pack's size and is softer than the HUD around him.
- The ground is the stand-in's flat green; the painted giant stands on it as a cut-out (the floor is Q2's and the boot is G's).
- The keys' own faults stand in the part's `RECIPE.md` (the cleaver's straight edge in six keys; the shield's side in two; the walk's two contact keys; no stake in the entry).

### Asked of the lead for kit/REQUESTS.md

- The scene's `enemy` item of the fight's body (`state.boss.enemyId`) carries from `state.boss.own`: `state` (the phase), `until`, `card` (the attack) and `first` (the first loop's extra tell runs). It extends R7.
- A dead giant or boss stays on the scene's list for the boss's death (hitstop and fall, `ENEMIES-bosses.md` l.223, l.231), not the regular's time.
- The health bar and the damage number of a painted body stand above its drawn top.
- src/data names for boss_death_hitstop_s, boss_death_key_s, boss_death_fall_s.

### NOT DONE

- The keys the lead ordered again at 3:10 AM MT, in this order: the cleaver's bellied edge (Hook strike keys, cry-tell-1, rest-2, rest-3); the walk's two contact keys; the stake in the entry.
- The Siege-Breaker Ogre; the Ironclad Captain.
- The proof from a committed replay by the capture's own command: after `RIDE T22`.
- Layers (the plan's way for a giant) failed three tries; the named fallback of kit/03 is taken and stands as an open item.

### Pictures

Every key of this body was generated (`generate_image`, `gpt_image_2_6_flare`), with EN3's giant passed in; the rows stand at the end of table Pictures of ASSETS.md. Whether generated pictures may ship in the game that is sold is open until Brandon names the account's plan.
