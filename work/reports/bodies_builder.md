# bodies_builder (Q3, bodies): report, newest on top

## HOW A BODY REGISTERS (for every painter of a body; as mailed to /root/giants_painter, Dec 3, 2:37 AM MT; from rev be9d32d2)

1. REGISTER: no edit of Q3's files. Make `src/world/bodies/big/index.ts` and export `BODIES: readonly BodyLine[]` (type from `../index`: `{ pack, look, form, painter: (frames: FrameBook) => WorldPainter }`). `installBodies()` reads it by `import.meta.glob('./big/index.ts')` and names each line with `paint(pack, 'enemy', look, form, painter(frameInfo))` after its own. With no such file nothing changes. Never call `register` yourself: the line must hang on its pack.
2. FOLDER: `part.json` = `{ part, pack: 'la1', size: { px, L, pick }, anchor: [x, y]` (the foot point on the keys' one canvas)`, frames: [{ name, file, from }]` (`from` = the tool's untouched file under `original/`)`, looks: [{ kind, look, form, sets }] }`. Frame names the painter asks: `<part>/<clip>-<n>`, `<part>/edge-<clip>-<n>`, `<part>/flash-<clip>-<n>`. Also `keys.json` (which key stands where on each sheet; `cal` = the scale figure), `keys/index.json`, `marks.json`, `RECIPE.md`, `original/`, `passed-in/`. Q3's scripts read their OWN folder (no path argument): COPY `cut-keys.py`, `derive.py`, `proof.py`, `level-proof.py` from `assets-src/body-la1-boar-raider/` (upright body: anchored by the stance) or `-gargoyle-hound/` (long body: by the paint's mean column). What the packer takes is Q1's word.
3. SAFE to import: `clip.ts` `keyAt`, `tellKeys`, `tellLoad`, `easeInOut`, `easeOut`, `frameOf`, `Moment`, `Pose`, `Clip`; `plan.ts` `edgeAndShadow`, `lineNumber`, `lineColour`, `cardTicks`, `stepHz`, `drawnLengthL(class)`, `bodyOfPlan(id)`; `regular.ts` `momentOf`, `FrameBook`, `SHADOW_FRAME`, and `regularPainter(body, frames, radiusL)` itself for a body of whole keys (it scales by `item.size` over `radiusL`). REGULAR-ONLY: `clipsOf` and `regularClipTable` (the regular's Clip table, the role's first card), `codeMotionOfRegular`, `poseAt`'s attack branch. On the item today (SEAM 2): `since`, `hitAt`, `speed`, `deadAt`, `facing`, `size`, `flags`. NOT on it: the attack's state, its end tick, its card (R7, with CONTRACT 3); a giant's phase and ring: ask F.
4. GROUND: `background: "transparent"` from `gpt_image_2_6_flare` gave true alpha on all 23 takes; no key colour, no halo to clean. TRAPS: ask the approved figure FIRST on every sheet as an unchanged copy and scale each sheet by it (factors ran 1.04 to 1.29); the model drifts the head and the gear between keys (say in the prompt what must not change); look at every key at full size for a letter; one clip a sheet, 3 to 5 figures, wide gaps so the alpha cut finds each.
5. THE GIANT: Q3 holds nothing for it. The boar's keys are 426 px tall at source for 0.55 L, enough for 1.85 L at 98.53 px a L (182 px): move, idle, hit, arrival, death may be reused by a `part.json` of the giant's own; its card's wind-up, strike and recovery are the giants' painter's to paint.

## Dec 3, 2026, BODY ELITE (the elite's own death of 4 keys; its rim going dark; the veteran ring, LR202; rim and ring in whole device pixels where the sink gives `pixelL`; holds main 1f6cef35, T23)

Start: 12:53 AM MT. Written at 4:30 AM MT. MEASURED is what I ran or measured on the files; STATED is what a file or a mail says; UNKNOWN is said so. Whether generated pictures may ship in the game that is sold is open until Brandon names the account's plan.

### What the rev holds, over BODY WINGS 11e18eb3

- The elite's own death (the lead's order of 3:10 AM MT, third item; `game-plan/ENEMIES-behaviours.md` l.629, the column Elite: `4 over 0.44 s: impact, crest/shape breaks stance, weight goes down, slow rim goes dark`). Two pictures were generated, one for each elite, each at 4:03 AM MT with `model: "gpt_image_2_6_flare"` named in the call, `background: "transparent"`, `aspect_ratio: "16:9"`: `assets-src/body-la1-boar-raider-elite/original/e1_death.png` (2172x724, 1,403,521 bytes, sha256 `c214d1e87c5efebb849e6df4740f113cd800504e3e97bf050eeaa2be18871a50`) and `assets-src/body-la1-gargoyle-hound-elite/original/e1_death.png` (2172x724, 732,018 bytes, sha256 `6a21769a8bdcc682e36e252c2736c2e4b8e906973ce5b9d57b9a603266a0c1e8`). Each is the tool's file as it came, bytes untouched; MEASURED on each file's `caBX` block (21,815 bytes): `gpt-image-2.6-flare`, `trainedAlgorithmicMedia`. Passed in: the approved figure's crop of the regular's folder (`passed-in/EN1-1-crop.png`, `EN1-2-crop.png`) and the approved sheet EN1; nothing else. Each prompt whole in the part's `RECIPE.md` and `original/prompts.json`.
- TAKES (the tripwire's count, made / in use): Boar Raider 15 / 8; Gargoyle Hound 14 / 7; Boar Raider elite 1 / 1; Gargoyle Hound elite 1 / 1. No take in this rev but these two.
- The elite's folder: `own.json` names the part's own sheet and its figures; `make.py` (the same file in both folders) copies the regular's 7 other originals byte for byte, cuts all 24 keys with the regular's `cut-keys.py`, stops if one of the 20 keys the elite shares with its regular differs from the regular's by a byte, and writes `part.json` with the 4 death keys, each with its `from` (the mark). The regular's death sheet is no longer copied into the elite's folder: 2 rows of `ASSETS.md` drop those two paths, 2 rows name the two new originals. `npm run marks`: PASS, 0 faults (MEASURED on this tree after `node pipeline/art/pack.mjs`: la1 301 frames, 2 sheets; `public/assets/` and `src/world/sheets/` put back, not committed).
- The clip: `plan.ts` `eliteClipTable()` is the regular's table with the row Death read from the column Elite (keys and seconds read from `planTable`, none typed). `clip.ts`: an elite's last key is two halves (`LAST_KEY_PARTS`): over the first the rim eases from gold to the dark line's colour and draws in to the body's own dark edge while the body lies whole; over the second the body fades with no rim. A regular's death is as it was.
- The veteran ring (the lead's order, fourth item; LR202, `game-plan/LEAD-RULINGS.md` l.259): `plan.ts` `veteranRing()`, `regular.ts` `regularBody(id, part, elite, veteran)`: outside the elite rim a light line then a dark line, the plan's colours and px, read by `plan-lines.mjs` from the plan's own line (5 new values; `veteran_from_level` from `game-plan/ENEMIES-animation.md` l.32). NO BODY OF THE LEVEL WEARS IT: no item says which elite is a veteran (REQUEST a, below). It is shown on the dev page's strip only.
- Whole device pixels (R11): where the sink gives `pixelL`, each line of the rim and of the ring is its stated count of device pixels in every window; where it does not (main today), the lines are held in L as before. The dev page's strips give `pixelL` as SCENE 16 will (STATED by /root/scene_builder, 3:43 AM MT). MEASURED on the veteran strip at 100 percent in each of the four windows, where a row or a column of pixels crosses the lines square-on, from outside in: dark 1 px, light 2 px, dark 1 px, gold 2 px, then the body's own dark edge. The level's stills of this rev are still in L (the scene of 1f6cef35 gives no `pixelL`).
- Proofs remade from ONE run of this tree (`node src/world/bodies/dev/still.mjs --seed 20261202 --at 206`, the page's own ride of the real rules, no committed replay: refused until RIDE lands): the regulars' key and level sheets, the elites' rim sheets, and four new sheets (below). The level's stills differ from the last rev's by at most 2 of 765 in 1,686 pixels of the wide window (MEASURED): the pack's sheet is laid out anew with 2 more frames. The film `... with their attacks 5 seconds - 1920x1080.mp4` and the sheets of a regular's death in the level are of BODY WINGS, untouched (this run took no `--clip` and no `--death`).

### The new proof sheets (JPEG, quality 92), each of this run

- `assets-src/body-la1-boar-raider-elite/proof/Dusk Knight - Boar Raider elite death of its own four keys and the rim gone dark in the four windows beside EN27 at the game size, 100 percent and wide at 300, seed 20261202 - 5216x1664.jpg`
- `assets-src/body-la1-gargoyle-hound-elite/proof/Dusk Knight - Gargoyle Hound elite death of its own four keys and the rim gone dark in the four windows beside EN27 at the game size, 100 percent and wide at 300, seed 20261202 - 4106x1343.jpg`
- `assets-src/body-la1-boar-raider-elite/proof/Dusk Knight - Boar Raider elite veteran ring by code in the four windows beside EN27 at the game size, the elite then the veteran at 100 and 300 percent - 3027x2867.jpg`
- `assets-src/body-la1-gargoyle-hound-elite/proof/Dusk Knight - Gargoyle Hound elite veteran ring by code in the four windows beside EN27 at the game size, the elite then the veteran at 100 and 300 percent - 2353x2282.jpg`
- A death strip reads left to right: EN27's own figure at the game size; keys 1, 2, 3 each at its middle; the last key at its start, a sixth, a third and a half of its time (the rim darkening and drawing in), then at three quarters (the body going, no rim).
- These are strips of the dev page, not the level: MEASURED, no elite died well inside the view in this seed's run (`still.mjs --death 60 --part body-la1-boar-raider-elite --within 500 --windows wide` found none before the run's end), and the run holds no elite hound at all.

### Sizes (the lead's standing order of 2:08 AM MT and the manager's note of 2:30 AM MT)

- Px a L: wide 80.00, iPad 98.53, upright phone 96.44, sideways phone 96.44 (MEASURED, the stills' log).
- Boar Raider: plan 0.55 L (`game-plan/ENEMIES-rosters.md` l.29, l.43) = 44.0, 54.2, 53.0, 53.0 px; drawn 43.1, 53.0, 51.9, 51.9 px tall.
- Gargoyle Hound: 0.70 L is its length (the manager's mail BUILD-22, Dec 3, 2026, 3:39 AM MT; `game-plan/BALANCE-feel.md` l.233) = 56.0, 69.0, 67.5, 67.5 px; drawn 53.2x31.2, 65.6x38.4, 64.2x37.6, 64.2x37.6 px.
- An elite of either: 1.35 L (`game-plan/BALANCE-feel.md` l.239) = 108.0, 133.0, 130.2, 130.2 px, and the rim outside it.
- Against the approved HUD picture the boar stands smaller twice: that picture drew its boar larger against the knight than the plan sizes it (`Boar Raider 0.66 x 0.76 L` in the picture, `game-plan/BALANCE-feel.md` l.237; 0.55 L by the plan, LR182, `game-plan/SCREENS-run.md` l.1198), and the approved HUD pictures draw the knight 2.73 times larger than the game's view (`BALANCE-feel.md` l.74). The plan's size holds.

### The level at second 206 of this run, MEASURED (painter on)

| Window | Bodies | In the view: boar, hound, elite boar, elite hound | Parts | Pictures | Stand-ins flagged |
|---|---|---|---|---|---|
| wide 1920x1080 | 150 | 102, 26, 1, 0 | 596 | 462 | 24 |
| iPad 2048x1536 | 133 | 103, 28, 0, 0 | 563 | 423 | 24 |
| upright phone 1179x2556 | 138 | 97, 37, 1, 0 | 603 | 434 | 24 |
| sideways phone 2556x1179 | 134 | 77, 26, 0, 0 | 550 | 391 | 24 |

### MEASURED on this rev

- `npm test`: 237 files: 236 passed, 0 failed, 1 skipped; 3,256 tests: 3,212 passed, 0 failed, 44 skipped; 393.57 s; `plan-values --check` equal
- `npx tsc --noEmit -p .`: clean (inside `npm test`, and alone before it)
- `npm run build`: exit 0; `dist/` holds 703 files, 18,233,455 bytes; 0 paths that are not relative, 0 outside addresses
- Own tests, `npx vitest run tests/world/bodies`: 4 files, 76 passed, 2 skipped (the 2 are the elite's check of its shared keys, skipped for the two regulars, which are no elite of another body).
- The whole test and the build ran on `2d221eff`; the rev mailed adds this report file alone.

### PICKS of this rev

1. The last key in two halves, the rim dark before the body goes (`game-plan/ENEMIES-behaviours.md` l.629: the fourth key is `slow rim goes dark` and has no time of its own): `src/world/bodies/clip.ts`, `LAST_KEY_PARTS`.
2. As it darkens the rim draws in to the body's own dark edge (the same line of the plan): `src/world/bodies/regular.ts`. Made after the first strips were looked at: a dark rim of its whole width stood as a black band wider than any line of the picture and dropped at one tick (kinds `flicker or pop`, `one thing reads as another`).
3. Only the death is the elite's own; its other clips are its regular's keys (`game-plan/ENEMIES-animation.md` l.32, `As its regular`; `ENEMIES-behaviours.md` l.622 to l.628 give the Elite column more keys than the regular in some rows: NOT DONE, below).
4. The veteran ring where the sink gives no `pixelL`: px to L by the phone proof of the elite (`game-plan/LEAD-RULINGS.md` l.259, l.232), as the rim. Where it gives `pixelL`: the plan's count on the upright phone, which is also its least on every screen (`never under 2 px light and 1 px dark`).
5. The veteran's two lines go dark and draw in with the rim in the death (`ENEMIES-behaviours.md` l.629 names the rim alone).

### What a fresh eye would fault (no number; kinds of `kit/FAULTS.md`)

- Boar elite, key 2 (`the stance breaks`): he still stands square on both feet; the break is carried by the dropped head and the buckler turned edge-on (wrong pose for the word; at 108 px it can read as a plain stand).
- Boar elite, key 4: the buckler lies face up by his snout and can read as a dish (one thing reads as another).
- Boar elite against its regular: its third and fourth keys are close to the regular's second and third, so the elite's death can read as the regular's with a longer start.
- Hound elite, key 1: the horns are hidden behind the raised wing, and the wing is larger than EN1-2's; key 2: the wings are not sagged; key 4: it reads as a heap of rocks with a head on it (one thing reads as another).
- The last key's first half is 0.055 s (a half of a quarter of 0.44 s): `slow` it is not; the darkening is about 3 ticks long and a fresh eye may not see it at all at the game's speed. The plan's 0.44 s holds.
- The veteran ring at 100 percent: the light line beside the gold reads as a pale halo more than as a second mark; on the hound's thin tail the four lines are wider than the tail itself.
- Carried, not cured: the rim is absent while a body fades or cannot be struck; the hound's attack wings are larger and paler than EN1-2's; the ivory edge whitens the hound's tail; `hit-1` rears; the regular's `death-3` reads as rubble; a hound across boars in a clump.

### REQUESTS (one line each, for kit/REQUESTS.md)

- (a) Q3 asks the scene agent: the `enemy` item of an elite says whether it is a veteran (a flag, `FLAG.veteran`, set where the level is at or past the plan's level 6: `game-plan/ENEMIES-animation.md` l.32; LR202). Until then no body of the level wears the veteran ring.
- (b) Q3 asks the scene agent: `WorldSink` gives the screen's width in device pixels beside `pixelL` (LR202 counts the ring's px by the screen's width over 1179, rounded up). Until then the ring is 2 px light and 1 px dark on every screen, the plan's least.

### NOT DONE

- The crest (`game-plan/ENEMIES-animation.md` l.32, LR168; l.48 to l.49): asked of the lead with BODY WINGS, my pick (the head cut from each key by code as its own layer, eased between keys by the tick, no take); no answer yet; next.
- The elite's other clips with the Elite column's key counts: the regular's keys still.
- No still of an elite's death in the level (none died well inside the view in this seed's run); no elite hound in the run.
- The level's rim in whole device pixels: waits on SCENE 16 reaching main (the lead's `T26 LANDED`); then also the 18 values by DV16's names in the place of my plan lines.
- A committed replay as proof (`npm run view`): refused until RIDE lands.
- P9 (the giants' split): UNKNOWN to me beyond `/root/giants_painter` holding `src/world/bodies/big/`.

## Dec 3, 2026, BODY WINGS (the still of a death; the hound's wings in wind-up, strike and recovery; narrow gaps left open; holds main 1f6cef35, T23)

Start: 12:53 AM MT. Written at 3:52 AM MT. MEASURED is what I ran or measured on the files; STATED is what a file or a mail says; UNKNOWN is said so. Whether generated pictures may ship in the game that is sold is open until Brandon names the account's plan.

### What the rev holds, over BODY RIM daaa74fc (and f9cbc8b3, its rows for `npm run marks`)

- The hound's wings (the lead's order of 3:10 AM MT, second item): `original/t2_windup.png`, `t2_strike.png`, `t3_recovery.png`, model `gpt_image_2_6_flare` named in each call, made at 3:07 AM MT; the three takes before them moved, bytes unchanged, to `original/not-kept/`. Asked otherwise: the wings raised and half open in every figure, as EN1-2 holds them, every word on the wings taken out of the single keys. Cut and derived anew; both elites made anew by `make.py`. Takes of the hound: 14 made, 7 sheets in use (move 2, idle and hit 1, arrival 2, wind-up 2, strike 2, recovery 3, death 2; none near the tripwire's 12 a piece). Of the boar: 15 made, 8 in use. Of the elites: 0.
- Narrow gaps (`game-plan/BALANCE-feel.md` l.214, "Gaps narrower than 2 px are left open"; row O174 of the phase 1 map): both regulars' `derive.py` lay no dark where two edges of the body's own paint face each other across less than twice the dark's width (rows, columns, both diagonals). MEASURED, px of the outer dark strip left open over a body's 23 keys: boar 50,911 at a clearance of 16.03 px of the source, hound 53,436 at 16.23; boar elite 13,588 at 6.53, hound elite 17,160 at 8.42.
- A death in the level: `src/world/bodies/dev/dev.ts` `rideToDeath` (rides on tick by tick, draws nothing until the rules' own `enemyKilled` names a body in the frame, then stops at a share of that body's death clip) and `where(id)`; `dev/still.mjs --death <second>` takes the three keys of that death as they play, and the first with no body painter; `assets-src/body-la1-gargoyle-hound/death-proof.py` sets them at 100 and 400 percent beside the approved key at the game's size and FX7-1's struck boars.
- `ASSETS.md`: 10 rows added at the end (3 takes, 3 rows that drop the old paths, 1 row for the elite's three later originals by whole path, 3 rows that drop the elite's old paths). `npm run marks`: PASS, 0 faults (MEASURED on this tree after `node pipeline/art/pack.mjs`; `public/assets/` put back, not committed).

### The still of a death (the lead's mail of 3:06 AM MT; settled with Q7 at 3:08 AM MT)

- Who draws what: Q3 (parts `body-la1-boar-raider`, `body-la1-gargoyle-hound` and their `-elite`) the body falling and its shadow, 3 keys over the 18 ticks of its death, the last fading to nothing; Q7 (part `fx-steel`, pack `common`, kind `burst`) the flash, the sparks, the dust, the splinters and the blood or grit. No second body.
- MEASURED, seed 20261202, the page's own ride of the real rules (the same rider and seed as the stills of second 206; no committed replay: refused until RIDE T22 lands). The first painted body to die in the frame after second 60: wide, a Boar Raider, id 67, dead at tick 3919, stills at ticks 3922, 3928, 3934; iPad, a Boar Raider, id 76, tick 4777 (4780, 4786, 4792); upright phone, a Boar Raider, id 57, tick 3985 (3988, 3994, 4000); sideways phone, a Gargoyle Hound, id 80, tick 5107 (5110, 5116, 5122). The same four deaths at the same ticks in both trees (the script stops if they differ).
- Two trees. THIS REV ALONE (main 1f6cef35 holds SCENE 15): no painter answers for the burst, so the scene lays its stand-in over the painted body. THE SETTLED DEATH: a scratch worktree, this rev with `origin/agent/world-effects` 6a53fbe9 (FX 1) merged and one scratch line on my dev page (`installEffects()`), never pushed; there Q7's burst plays over my body. The upper block of each sheet is the settled death, the lower this rev alone.
- What a fresh eye would fault in the settled death (kinds of `kit/FAULTS.md`): one thing hides another: the burst stands about three bodies tall and its flash covers the first key of the fall wholly; the fall is seen from the second key. One thing reads as another: red blood from a stone hound (told to Q7 in one line: the burst is told the form, not the body). Order: the gem lies over the falling body from its first tick (the scene's). Does not match the approved picture: FX7-1's struck boars are thrown back whole with one bright spark each; no fountain of blood stands over them.
- Size, in each proof's note (the manager's note of 2:30 AM MT): the approved HUD picture drew its boar larger against the knight than the plan sizes it (`Boar Raider 0.66 x 0.76 L` in the picture, `game-plan/BALANCE-feel.md` l.237; 0.55 L by the plan, LR182, `game-plan/SCREENS-run.md` l.1198) and draws the knight 2.73 times larger than the game's view (`BALANCE-feel.md` l.74): against that picture the boar stands smaller twice. The plan's size holds.

### The level at second 206 again (after t22 and T23), MEASURED

- `node src/world/bodies/dev/still.mjs --seed 20261202 --at 206 --clip 5` on this rev: tick 12360; wide 80.00 px a L, 150 bodies, handed to the painters 145 (26 look right, 119 left; 110 the way they move, 21 against, 14 stand), 0 breaks of the ground's order; iPad 132 handed (22, 110), 0 breaks; upright phone 136 (33, 103), 0; sideways phone 122 (27, 95), 0. One elite boar handed over in each window. At the wide window the same counts as before t22.
- Sizes in px at the wide, iPad, upright and sideways windows (80.00, 98.53, 96.44, 96.44 px a L). Boar Raider, plan 0.55 L (`game-plan/ENEMIES-rosters.md` l.29, l.43): 44.0, 54.2, 53.0, 53.0; drawn 43.1, 53.0, 51.9, 51.9 tall. Gargoyle Hound, plan 0.70 L as its length (RULED to stand: the manager's mail BUILD-22, Dec 3, 2026, 3:39 AM MT): 56.0, 69.0, 67.5, 67.5; drawn 53.2 by 31.2, 65.6 by 38.4, 64.2 by 37.6, 64.2 by 37.6. Elite, plan 1.35 L: 108.0, 133.0, 130.2, 130.2 before the rim.

### Received, not built in this rev

- DV16 d79eb59 (the data agent, 3:28 AM MT; in trial t24, not on main): my 18 values as settings under my working names; the three `_rgb` by `settingWord`. `plan-lines.json` goes when T24 lands.
- SCENE 16 6c866943 (F, 3:43 AM MT; in t24): R11 `sink.pixelL`, R12 the health mark above the class's drawn length, which holds while my feet are at the item's point and I draw no higher than the class's drawn length. The rim stays in L until T24 lands.

### Not done

- The elite's own death of 4 keys and the crest; the veteran ring (LR202): next, in the lead's order. No elite hound appears in this seed's run (strips only). The rim is absent while a body fades. P9.

## Dec 3, 2026, BODY RIM (the elite rim on both regulars, P8; the five mends of the lead's mail of 2:35 AM MT; the LR323 proof; branch agent/world-bodies)

Start: 12:53 AM MT. Written at 2:56 AM MT; the rows of ASSETS.md for the gate `npm run marks` added at 3:08 AM MT. MEASURED is what I ran or measured on the files; STATED is what a file or a mail says; UNKNOWN is said so. Whether generated pictures may ship in the game that is sold is open until Brandon names the account's plan.

### What the rev holds, over BODY HOUND ebae86da

- `assets-src/body-la1-boar-raider-elite/`, `assets-src/body-la1-gargoyle-hound-elite/`: the elite of each regular as a part of its own, made whole by its `make.py` from the regular's folder: the same 23 keys and the originals in use copied byte for byte (sha256 checked by the script and again by `tests/world/bodies/keys.test.ts`), `edge/` and `flash/` made by the regular's `derive.py` at the Elite's length (1.35 L, `game-plan/BALANCE-feel.md` l.239, read from the plan's line). No picture was generated for them: 0 takes.
- `src/world/bodies/regular.ts`: `regularBody(id, part, elite)`; the rim by code (LR175, `game-plan/LEAD-RULINGS.md` l.232): the key's flash shape tinted, 12 copies in a ring, the dark line then the gold, over the shadow and under the key and its edge; only while the body is whole. `plan.ts` `eliteRim()`, `ELITE_CLASS`; `plan-lines.mjs` reads six more values of LR175 (24 in all). `index.ts`: `PAINTED` holds four rows, the two elites with `forms: ['elite']`; `installBodies()` names 7 lines.
- The hound, second takes of three sheets (the lead's mends 3, 4, 5): `original/t2_move.png`, `t2_arrival.png`, `t2_death.png` (model `gpt_image_2_6_flare` named in each call; sha256 and what take 1 lacked in the hound's `RECIPE.md`); the three first takes moved, bytes unchanged, to `original/not-kept/`. Takes of the hound: 11 made, 7 sheets in use. Of the boar: 15 made, 8 in use. Of the elites: 0.
- `src/world/bodies/dev/`: the page can lay the bodies bare (no edge pair) and gives an account of what the scene handed over (`laid`: headings, order); `still.mjs` makes the bare still, the elites' strips, and probes a run for a second with a split crowd and an elite in the view.
- `assets-src/body-la1-gargoyle-hound/pair-proof.py`: the LR323 sheets.
- `ASSETS.md`: 8 rows added at the end (3 second takes, 3 rows for the first takes moved to `not-kept/`, 2 for the elite parts); no row rewritten.

### The five mends, MEASURED (the level, `node src/world/bodies/dev/still.mjs --seed 20261202 --at 206 --clip 5`, tick 12360, the real rules ridden by the page's rider)

1. One way: nothing was wrong in the painter, and no code of mine changed for it. Each body is mirrored by its own `item.facing`, which the scene holds by the body's own heading. At second 120 (the still of BODY HOUND) the rules themselves moved 81 of the bodies right and 5 left: the page's rider circles and the crowd trails it. At second 206 the crowd is split. Bodies handed to the painters, looking right, looking left; of the living, looking the way they move, against it (the scene's hold of a turn), standing: wide 145, 26, 119; 110, 21, 14. iPad 132, 22, 110; 102, 22, 8. Upright phone 136, 33, 103; 108, 20, 8. Sideways phone 122, 27, 95; 93, 17, 12.
2. The order: 0 breaks of the ground's order among the living bodies handed over, at all four windows (the scene sorts by the ground's place, `src/scenes/level/model.ts` l.712 to l.716; the dead lie under the living). A hound still lies across boars where they stand in one clump: the bodies are drawn larger than their soft circles (the hound 0.70 L long over a radius of 0.24 L). That is the plan's size against the plan's radius, not the order.
3. `arrival-1`: 298 px tall at the keys' scale where the stand (`idle-1`) is 306; take 1 stood 430.
4. The wings: raised and half open in the four keys of the run (take 2). NOT taken again: wind-up, strike, recovery, where they still lie back.
5. `death-2`: the broken wing lies on the ground before the forelegs.

- LR323: the same crowd bare and with the pair, 100 percent over 300 percent, one sheet a window, in the hound's `proof/` (`Dusk Knight - LR323 ...`). Nothing of the rule was changed.
- Painter on, parts with no painter, parts with, pictures: wide 80.00 px a L, 150 bodies, 102 boars in the view: 1279, 605, 459 (bare: 460, 314). iPad 98.53: 133, 103: 1184, 572, 420 (440, 288). Upright phone 96.44: 138, 97: 1231, 609, 432 (473, 296). Sideways phone 96.44: 134, 77: 1116, 553, 390 (431, 268). One elite boar handed over in each window; in the view at the wide and the upright phone windows.
- Sizes in px at the wide, iPad, upright and sideways windows. Boar Raider, plan 0.55 L (`game-plan/ENEMIES-rosters.md` l.29, l.43): 44.0, 54.2, 53.0, 53.0; drawn (the idle key's body alone) 43.1, 53.0, 51.9, 51.9 tall. Gargoyle Hound, plan 0.70 L taken as its length: 56.0, 69.0, 67.5, 67.5; drawn 53.2 by 31.2, 65.6 by 38.4, 64.2 by 37.6, 64.2 by 37.6. Elite, plan 1.35 L: 108.0, 133.0, 130.2, 130.2 before the rim; the rim adds 0.0375 L a side (3.0, 3.7, 3.6, 3.6 px).
- The manager's note of 2:30 AM MT, for every proof here: the approved HUD picture drew its boar larger against the knight than the plan sizes it (`Boar Raider 0.66 x 0.76 L` in the picture, `game-plan/BALANCE-feel.md` l.237; 0.55 L by the plan, LR182, `game-plan/SCREENS-run.md` l.1198), and it draws the knight 2.73 times larger than the game's view (`BALANCE-feel.md` l.74). So against that picture the boar stands smaller twice: by the view and against the knight. The plan's size holds.
- Tests, tsc, build: in the mail of this rev (the whole `npm test` and `npm run build` run on the rev itself, after the merge of main d8ad8b5b).

### What a fresh eye would fault

- In each `RECIPE.md`, by the kinds of `kit/FAULTS.md`. The chief ones: the rim is four lines at 300 percent where EN27 shows two; the scene's health bar lies across the painted elite's chest; the hound's wings in its attack; a hound across boars in a clump; the ivory edge whitens the hound's tail (LR323's own look, for Brandon's eye).

### NOT DONE

- The Elite column beyond the rim (crest, cloak, the elite's own keys); the veteran ring (LR202, from Level 6); the rim while a body fades.
- No elite hound stands in the run of seed 20261202 before it ends at second 273: the hound's elite is shown by the dev page's strips only.
- The hound's wings in wind-up, strike and recovery. The plan's line on gaps narrower than two pixels in the edge. Values by the pipeline's names. The replay proof by `npm run view`. P9.
- The rim's width is held in L (2.0 and 1.0 px at the wide window, 2.46 and 1.23 iPad, 2.41 and 1.21 both phones), not in LR202's whole device px: it waits for the request below.

### Asked (for kit/REQUESTS.md, in the mail)

- The sink to give the length of one device px in L, so the rim can be LR202's whole device px. My pick until then: the width in L.
- The health bar's lower side to clear a painted body (1.35 L above the feet of an elite). Q8 paints the bar.
- A painted burst over a painted death: mine and Q7's to settle. My pick: no burst over a painted death.

## Dec 3, 2026, BODY HOUND (the Gargoyle Hound painted; the walk out of step; on t21 and SEAM 2; branch agent/world-bodies)

Start: 12:53 AM MT. Written at 2:27 AM MT. Labels as below: MEASURED is what I ran or measured on the files; STATED is what a file or a mail says; UNKNOWN is said so.

### What the rev holds, over BODY 6432500b

- `assets-src/body-la1-gargoyle-hound/`: 23 painted keys of `enemy_la1_gargoyle_hound` (EN1-2; move 4, idle 2, hit 2, arrival 3, wind-up 3, strike 3, recovery 3, death 3; the card `Cut-in, Pack Flanker`), cut from 7 sheets the tool handed over (in `original/`, bytes untouched, sha256 in `RECIPE.md`), with `edge/`, `flash/`, `marks.json`, `part.json` (69 frames, each with `from`), `RECIPE.md` (prompts whole) and 9 rows of `ASSETS.md`. 8 takes made, 7 sheets in use; every one generated by `gpt_image_2_6_flare`, read from each file's own `caBX` block.
- `src/world/bodies/index.ts`: `PAINTED` holds both bodies; `installBodies()` names two lines.
- `src/world/bodies/clip.ts`, `phased` (the lead's fresh eye of 2:08 AM MT): the walk and the idle begin at the body's own share of the loop, neighbouring ids a golden section of the loop apart. Before: each id one tick apart, so ids in a row were nearly in step. PICK: `game-plan/ENEMIES-animation.md` l.66 ("Play rate is painted keys over named phase seconds, not tied to display frames") sets the rate; no line of the plan sets where in a loop a body begins. `tests/world/bodies/clip.test.ts`: of 24 ids in a row no two neighbours show one key on one tick, and every key of the walk is on show.
- `src/world/bodies/dev/` and the four tests: every painted body, not the boar alone.
- Merged: origin/main d3960359 (t21; no conflict) and origin/agent/scene 1af14e7a (SEAM 2; no conflict). With SEAM 2 the real level gives `since`, `hitAt`, `speed`, `deadAt` and a held facing: the arrival, the hit keys, the idle and the death now play in the real level by the rules' own ticks. `state`, `until`, `card` wait for CONTRACT 3 (R7): wind-up, strike and recovery show on the dev page only.
- The boar's `proof/`: the stills of second 90 (made before t21 and before the walk was mended), the pair and the clip are taken out; they stand once, for both bodies, in the hound's `proof/`.

### MEASURED

- The level, `node src/world/bodies/dev/still.mjs --seed 20261202 --at 120 --clip 5` on the merged tree (the real rules ridden by the page's rider; tick 7200), painter on. Wide 1920x1080, 80.00 px a L: 91 bodies, 64 boars and 23 hounds in the view, parts 822 with no painter and 410 with, 261 pictures. iPad 2048x1536, 98.53 px a L: 90 bodies, 63 and 24, parts 806 and 395, 261 pictures. Upright phone 1179x2556, 96.44 px a L: 88 bodies, 58 and 28, parts 812 and 410, 258 pictures. Sideways phone 2556x1179, 96.44 px a L: 92 bodies, 62 and 25, parts 826 and 412, 264 pictures. `installBodies` named 2; packs entered `la1` and `common`; requests to another site 0. The pack `la1`: 138 frames on one sheet 1024x488.
- The sizes, plan against drawn, in px at the wide, iPad, upright and sideways windows:
  - Boar Raider, plan 0.55 L (`game-plan/ENEMIES-rosters.md` l.29, l.43; `BALANCE-feel.md` l.235): 44.0, 54.2, 53.0, 53.0. Drawn, the idle key's body alone (its box in `keys/index.json` times the window's px a L): 43.1, 53.0, 51.9, 51.9 tall. Measured on the dev page's strip, edge and contact shadow included: 34x50, 42x61, 41x60, 41x60.
  - Gargoyle Hound, plan 0.70 L (`BALANCE-feel.md` l.236), taken as its LENGTH (the PICK of its recipe): 56.0, 69.0, 67.5, 67.5. Drawn, the idle key's body alone: 53.2 long and 31.2 tall; 65.6 and 38.4; 64.2 and 37.6; 64.2 and 37.6. Measured on the strip with edge and shadow: 55x39, 68x48, 66x47, 66x47.
- Tests, tsc, build: in the mail of this rev (the whole `npm test` and `npm run build` run on the rev itself).

### What a fresh eye would fault (kinds of `kit/FAULTS.md`; no number, the comparison sets do not exist)

- The hound's own: in its `RECIPE.md` (wings a dark lump at 56 px; smoother stone than EN1-2; the ivory edge on a pale body and a white tail; `arrival-1` taller than the stand; `hit-1` rears; `move-1` and `move-4` near alike; the broken wing of `death-2` floats).
- In the level, both: a painted death is mostly hidden by the scene's stand-in burst laid over it (the scene's own word in SEAM 2). My pick, mailed to F: the scene lays no burst where a painter answers for the dead body.
- In the level, both: the whole crowd faces one way; with the walk out of step the boars no longer step as one, and a pile still reads as one mass of armour because each boar covers most of the one behind.
- The hounds run through and over the boars' pile; the long body lies across three or four boars.

### NOT DONE

- The elite rim on both regulars (P8): next.
- The replay proof by `npm run view`: capture is not on main (MEASURED: no `view` script in package.json of d3960359).
- The 18 plan values still come by my own script (`plan-lines.mjs`): file and line mailed to /root/pipeline_builder at 2:20 AM MT; I read them by the pipeline's names when they stand.
- The plan's line on gaps narrower than two pixels in the edge (as in BODY).

### Mails sent on the lead's order of 2:08 AM MT

- /root/sheets_builder: the signature of `installBodies()` (R8). /root/pipeline_builder: the 18 values by file and line. /root/sample_mapper and /root/scene_builder: R7's words (`state`, `until`, `card`, `since`, `hitAt`, `speed`, `deadAt`).

## Dec 3, 2026, BODY (the Boar Raider, painted and moved; branch agent/world-bodies)

Start: 12:53 AM MT (the lead's mail). Written at 1:55 AM MT. Labels: MEASURED is what I ran or measured on the files; STATED is what a file of the repo or a mail says; UNKNOWN is said so.

### What the rev holds

- `src/world/bodies/clip.ts`: the clips of a regular's painted body out of the plan (`src/data`): which key shows at which tick of which clip, and what the code adds (squash, tilt, the walk's bob, the idle's breath, the death's fade). A pose is arithmetic on the tick and the item, nothing else.
- `src/world/bodies/regular.ts`: the painter. It lays the contact shadow, the key, the outline pair and, on the flash flag, the key's white shape; feet and shadow on the item's ground point; mirrored by the facing.
- `src/world/bodies/index.ts`: `installBodies()` names the painter for kind `enemy`, look `enemy_la1_boar_raider`, form `regular`, in the pack `la1`. No other body is named: each stays the scene's stand-in.
- `src/world/bodies/plan.ts`, `plan-lines.mjs`, `plan-lines.json`: the 18 values of the plan's prose that no file of `src/data` holds, read from `game-plan/` by file and line (`--check` in the tests).
- `src/world/bodies/dev/`: a dev page (the build's scene on the build's render path, a run of the real rules ridden by inputs alone; `installBodies()` and the sheets' `enter` for `la1` and `common`; strips of the body alone through the same painter) and `still.mjs`. No part of the built site.
- `assets-src/body-la1-boar-raider/`: 8 sheets in use, 23 keys, 23 edges, 23 flashes, `part.json` with `from` on each frame, `marks.json`, `RECIPE.md`, the proofs. `assets-src/body-common/`: the shadow, made by code.
- `tests/world/bodies/`: keys (6), clip (13), painter (9), timeline (6).
- Merged: main `f878077c` (the seam) and `origin/agent/world-sheets a80fb601` (PACK: `paint`, `frameInfo`, `enter`, `npm run art`), the second at /root/sheets_builder's ask of 1:43 AM MT for PAINTED 1.

### MEASURED

- `npm test`: 171 files, 2274 passed, 0 failed, 32 skipped; `tsc --noEmit` clean inside it. `npm run build`: built, 698 files in dist/. `npm run art -- --src assets-src --out out/work/try`: 2 packs, `la1` 69 frames on one sheet 512x500 (190,858 bytes as WebP), `common` 1 frame; `--check`: whole.
- `node src/world/bodies/dev/still.mjs --seed 20261202 --at 90 --clip 5`: at each window `installBodies named 1, packs entered la1, common`, no request to another site, no error of the page. Tick 5400 of a run of the real rules:

| Window | Bodies in the run | Boars in the view | px a L | Parts, stand-ins only | Parts, boars painted | Pictures laid |
|---|---|---|---|---|---|---|
| wide 1920x1080 | 68 | 52 | 80.00 | 635 | 375 | 156 |
| iPad 2048x1536 | 76 | 60 | 98.53 | 694 | 394 | 180 |
| upright phone 1179x2556 | 66 | 49 | 96.44 | 621 | 376 | 147 |
| sideways phone 2556x1179 | 74 | 58 | 96.44 | 678 | 388 | 174 |

  Three pictures a boar (shadow, key, edge), and five parts fewer a boar: the scene's stand-in for him is no longer laid. The other bodies (the hounds) are stand-ins still.
- The timeline (`proof/Dusk Knight - Boar Raider clips timeline upright phone.tsv`, 368 rows, one a frame at 60 a second, 96.44 px a L): the test builds it again and ticks on its rows line 1 (tell keys at the card's times within one frame), line 2 (in every 0.25 s window a key changes or the top of the body moves one device pixel or more; the death's fade left out), line 3 (the snap is one frame, the frame the tell ends), line 5 (the flash lasts HitFlash), line 7 (no recovery key leans back under upright). Lines 4 and 6 and line 5's rim accent need a ground mark; the Hook has none (`ENEMIES-animation.md` l.116). Line 8 (every fourth frame skipped) is the rules', not the picture's. Not made: the copy among 200 bodies, the grey copy, the Reduce Motion copy.

### What the proof is, and what it is not

- It is the real level: the build's scene and the real rules, seed 20261202, second 90. It is NOT the replay `replays/la1-1-none-seed-0.json`: the page rides by its own inputs (a slow round). `npm run view -- --replay` stands on agent/capture, which is not on my branch; I did not try it.
- In the real level the boar walks and flashes only: the item carries no attack state yet (R7 of `kit/REQUESTS.md`, with CONTRACT 3). The Hook is proven on the dev page (the page says when each boar plays it, on the card's times, in the stills named `hook` and the clip) and in the timeline. The stills named `painted` are with no such help.
- The clip is 300 frames, one a tick, wide, Hook on, encoded H.264 at 60 a second.
- No picture got a number: the comparison sets do not exist.

### What a fresh eye would fault in the level (kinds of kit/FAULTS.md; the keys' own faults stand in RECIPE.md)

- does not match the approved picture: the ivory companion of the edge pair (LR323; `BALANCE-feel.md` l.215, l.220) reads as a pale ring round every boar and as a pale net over a packed crowd; EN1-1 at the same size wears none.
- one thing reads as another: in the middle of a packed crowd the boars cover one another (0.55 L tall on a round of 0.20 L): the crowd reads as armour and shields, single boars at its rim read as boars.
- sameness: one facing, four walk keys, a few ticks apart by id.
- beside FX7-1: the floor, the knight and the other bodies are stand-ins, so the still does not look like FX7-1 anywhere but in the boars; FX7-1's boars are drawn far larger in their frame than the plan's 0.55 L.

### PICKS (7)

1. One sheet a clip with EN1-1 first as a figure of known size (`kit/03-METHOD.md` l.89).
2. Whole painted keys with shadow, squash and tilt by code (`kit/03-METHOD.md` l.91; `ENEMIES-animation.md` section 3).
3. 426 px of the source stand for 0.55 L (`BALANCE-feel.md` l.235).
4. The strike's keys come from two sheets: S1 and S2 of take 3, S3 of take 2 (`ENEMIES-behaviours.md` l.84).
5. The shadow is no wider than the body's drawn length: min(0.75 L, drawn length), the plan's shape kept (`BALANCE-feel.md` l.222, l.235).
6. The shares of the code's motion inside the plan's limits (walk lean, breath, hunch) are constants named in `clip.ts` (`ENEMIES-animation.md` l.29, l.47, l.70 to l.72).
7. The flash is the key's white shape laid over it at full alpha, until the sink's `add` word is in the contract.

### Takes (the tripwire's count)

15 made, 8 sheets in use: move 3 of 12, idle and hit 2, arrival 2, wind-up 2, strike 3, recovery 2, death 1. Model MEASURED on each file's own block: `gpt-image-2.6-flare`. No take since 1:27 AM MT.

### NOT DONE, open

- The proof from the replay file; the Hook in the real level (waits on R7).
- The plan's line on gaps narrower than two pixels in the edge (`derive.py`).
- `installBodies()` is called by no file of the game yet, and no file enters `common` beside `la1`: asked of the lead.
- The 18 values of `plan-lines.json` have no name in `src/data`: asked of the lead.
- The keys' faults of RECIPE.md (the tunic's flap, the buckler across the strike, the walk's two contact keys, the death not taken again).
- The Gargoyle Hound and the elite rim (P8).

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
