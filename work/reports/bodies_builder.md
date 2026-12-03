# bodies_builder (Q3, bodies): report, newest on top

## Dec 3, 2026, BODY KEYS (the Boar Raider's keys; branch agent/world-bodies)

Start: 12:53 AM MT (the lead's mail). Labels: MEASURED is what I ran or measured on the files; STATED is what a file of the repo says; UNKNOWN is said so.

### What the rev holds

- `assets-src/body-la1-boar-raider/`: 23 painted keys of `enemy_la1_boar_raider` (move 4, idle 2, hit 2, arrival 3, wind-up 3, strike 3, recovery 3, death 3), one file a key on one canvas (768x640) with one foot point (384, 600); the 7 sheets the picture tool handed over, untouched, in `original/`; the take not kept in `original/not-kept/`; `RECIPE.md` (takes, sha256, the prompts whole, what a fresh eye would fault); `keys.json` + `cut-keys.py` (the cut, by script); `part.json` (the pack's shape, as /root/sheets_builder mailed it at 1:04 AM MT); `proof.py` + `proof/` (3 sheets, JPEG of quality 92).
- `tests/world/bodies/keys.test.ts`: 6 tests (every frame a file; every key cut from an untouched sheet, by sha256; the counts of keys against the plan's table of clips in `src/data`; the size against the plan's drawn length of a Fodder; one canvas, one foot point; the boar of the data).
- `ASSETS.md`: 7 rows at the end of Pictures, one a kept sheet.
- The seam's shape (`dca88c53`) is merged; my answer to /root/scene_builder went at about 1:00 AM MT, its rulings came at 1:06 AM MT (below).

### Takes

MEASURED: 8 takes made, 7 kept. The walk took 2 (take 1 not kept: the two step keys showed the same legs and the fourth key squatted 13 percent lower; take 2 written again around the legs alone, the four keys now 428 to 434 px tall at one scale). The other six sheets were kept at their first take. Tripwire's count: 2 of 12 for the walk, 1 of 12 for each other sheet.

MEASURED: the default model gave a true transparent ground on all 8 takes (RGBA, 62 to 77 percent of a sheet under alpha 10), so no key colour was used. One sheet (wind-up) came at 1536x1024, the others at 2172x724 or 2138x736, though 16:9 was asked each time; the cut does not care, because each sheet carries EN1-1 as a figure of known size and is scaled by it (factors 0.74 to 0.96).

MEASURED: no take holds a letter, a number, a title word, a brand, another game's art or a person; each was looked at whole at full size before the cut. No key holds a ground mark, a trail, blood or dust.

### What a fresh eye would fault (no number; kinds of kit/FAULTS.md)

- does not match the approved picture: the tunic's front flap changes from key to key; the cleaver's blade is longer in `strike-1` and `strike-2` than in EN1-1; the buckler is drawn behind the body through the strike.
- motion that stutters or floats: the two contact keys of the walk show nearly the same legs (the walk reads by the two passing keys); `idle-2` is 34 px (8 percent) taller than `idle-1`.
- one thing reads as another: at 44 px the cleaver held low reads as part of the arm; it reads as a blade in the wind-up and the strike only.

### PICKS (3; each with its file and line in `assets-src/body-la1-boar-raider/RECIPE.md`, PICKS)

1. One sheet a clip with EN1-1 asked first on each as a figure of known size, cut by alpha into one file a key (`kit/03-METHOD.md` l.89).
2. Whole painted keys with shadow, squash and tilt by code: the plan's own way for a regular (`game-plan/ENEMIES-animation.md` section 3; `kit/03-METHOD.md` l.91), so no fallback is open.
3. 426 px of the source stand for 0.55 L (`game-plan/BALANCE-feel.md` l.235; no setting holds it; guarded by the test).

### The seam, as ruled by /root/scene_builder at 1:06 AM MT (STATED, its mail)

- In SEAM: `picture()` takes the trimmed texture, the untrimmed canvas and the foot point are the sheets' helper's work; `add?: boolean` for the white flash; a painter is registered only once its frames stand; over a painted enemy the scene keeps the form's mark, the slow ring, the gold mark, the stun mark, the health mark and the going's cue; the painter lays shadow, body, flash and the untargetable fade.
- Owed in a second rev: `speed`, `since` (onScreenTick), `hitAt`, the facing's dead zone and hold in the scene, and a dead body listed for the death's time with FLAG dead.
- Owed with CONTRACT 3: the attack's state, its end tick and its card on the item. Until then no wind-up, strike or recovery key can show in the real level; they show on my dev page and in the timeline, where I feed the state myself.

### NOT DONE

- No code in `src/world/bodies/` yet (the clips, the shadow, the squash, the tilt, the outline pair, the register line): that is BODY.
- No still or clip of the real level yet (`npm run view` of /root/capture_replay_builder arrived at 1:06 AM MT on agent/capture 9972493).
- `npm run pack` was not run on `part.json`: the pack's script is not on main yet.
