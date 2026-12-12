# Recipe: the elite of the Brigand Crossbowman (`enemy_la1_brigand_crossbowman`, form `elite`)

Kept by bodies_builder (Q3). Every claim below is MEASURED on the files of this folder unless it says otherwise. Written Dec 5, 2026, 5:59 AM MT. Newest on top after this head.

Every picture of `original/` was generated, by the model `gpt_image_2_6_flare` (OpenAI), named in each call. Generated pictures are in the game by Partner's ruling of Dec 4, 2026. Nothing of the game is sold, listed on a store or given a copyright line before Brandon's word in writing.

STATE (Dec 10, 2026, 10:30 AM MT): HIS HEAD IS ON ITS OWN LAYER (row O1535; `game-plan/ENEMIES-animation.md` l.32, `Elite | As its regular, plus head or crest`; l.49). Cut by code, no take: `crest.py` (the elite Ogre-Knight's script, byte for byte) by `crest.json` (an oval a key, 31; `stays` on 7 keys where the crossbow's stock or the arm crosses the chin; `still`: `hit-3`, `arrival-4`, `windup-4`, `strike-4`, `death-4`). PICK (rule 24 (1)): he wears no crest, so the head is the hood whole with the face in its opening; the reason and how the ovals were found are in `crest.json`, `note`. `crest/`: 109 frames (26 `nohead`, 31 `head`, 26 `flash-nohead`, 26 `flash-head`), 6.0 MB of files. FRAMES OF THE PART NOW: 140 (31 baked keys and the 109). His line of `HEAD_OWED` (`tests/world/bodies/keys.test.ts`) is gone, red first (540c99cd). `make.py` runs `crest.py` last where `crest.json` stands; NOT RUN again after the cut: `make.py` and `bake.py --again` (whether they give the same bytes is UNKNOWN).
THE LEDGER WITH HIS LAYER IN (the condition below, `if the check passes with his layer in`), MEASURED Dec 10, 10:14 to 10:23 AM MT in a working tree alone, on this tree over main 57b00891 (`npm run art`, `node pipeline/art/dev/levels.mjs --write`, `node src/app/doorways/picture-memory.mjs`, then `--check`: PASS; all four put back, none committed): his group 5,711,360 B on sheet 8 (it was 2,092,480; 3,618,880 more), 140 frames; Land 1 whole 190,405,008 B (it was 186,786,128), 2,213 frames; his heaviest level LA1.9 104,804,752 B; the land's heaviest LA1.10 127,525,968 B, which does not hold him, so THE PEAK STANDS at 298.4 of 300 MB (ROOM LEFT 1.6 MB) and the iPad's played row at 254.8 of 290 MB. No other group moved; of public/assets only `la1/la1-8.webp` and `la1/pack.json` changed.
THE PACK IS THE SHEETS' BUILDER'S: until he packs this cut the game draws him whole (`regular.ts`, `headShift`: null where the pack holds no head). What his pack turns, MEASURED with the layer packed: `top.json`, `posesL` 1.6251 (1.6248 of a pack without the layers; `topL` 1.6334 the same): the kept file is of the pack with the layers, and `tests/world/bodies/top.test.ts` holds `posesL` only of a pack that has them; `tests/world/bodies/baked.test.ts` names him in `AHEAD`: the ledger's record (`assets-src/body-common/proof/baked-ledger.json`) counts him at 31 frames until it is made anew over the sheets' builder's pack of this cut, OWED by this builder.
THE SHEETS (`head-proof.py`, by the game's own painter through the bodies' dev page; `proof/`, `his head on its own layer tick by tick`, two: wide and upright phone at 100 percent, wide at 300; `proof/head-measures.json`): MEASURED the head is laid up to 0.107 L from its place in its key (11.4 px wide, 13.8 px upright phone, windup-1); it leaves its place in 15 of the 18 runs of a key of the walk and the card. What a fresh eye would fault and what was not looked at: `head-faults.txt`. TAKES: none new (7 made, 6 kept).

STATE (Dec 5, 2026, 8:09 AM MT): ALL EIGHT CLIPS, 31 WORKING KEYS, NOT APPROVED; the strike is its second take (the 7th of the body, 7:58 AM MT: the shot now starts in the wind-up's last kneel): every clip his own but the recovery (the regular's three keys). His row of `src/world/bodies/index.ts`, his `top.json`, his line of `tests/world/bodies/keys.test.ts` and the elite's line of `tests/world/bodies/two-lines.test.ts` came red first (19bc2668). HIS HEAD LAYER IS OWED (the lead's ruling of 7:25 AM MT, below, which takes back the `no head layer` of 6:15 AM MT). He is in no pack of main: the pack is the sheets' builder's to commit.

The regular is the knight's painter's body (`assets-src/body-la1-brigand-crossbowman/`): read here, never written. The elite is mine by the lead's word of Dec 5, 2026, 3:46 AM MT.

## The body in the plan

- `game-plan/GAME-PLAN-catalogue.md`: `enemy_la1_brigand_crossbowman`, Brigand Crossbowman, LA1, Regular: Skirmisher, base picture EN1-4 take 2, `Tougher: EN7-4; rim form: EN11-2`. The approved picture of his rim form is the upper right figure of the approved sheet EN11; its name is read from `src/data/catalogue.json` by the body's id (`assets-src/body-common/rimform.py`; the lead's word of Dec 5, 5:32 AM MT) and typed in no script.
- His drawn length: 1.35 L, the row Elite (`game-plan/BALANCE-feel.md` l.239), read by `make.py` from the plan's own line. In the four windows at zoom 1.00: 108.0, 133.0, 130.2, 130.2 px (wide, iPad, upright phone, sideways phone). The regular's: 0.70 L, the row Light (l.236): 56.0, 69.0, 67.5, 67.5 px.
- His keys: the column Elite of the clip table (`game-plan/ENEMIES-behaviours.md` l.622 to l.629: move 6, idle 3, arrival 4, wind-up 4, strike 4, recovery 3, hit 3, death 4: 31). The regular holds 23 by the column Regular (move 4, idle 2, hit 2, arrival 3, wind-up 3, strike 3, recovery 3, death 3), so every clip of the elite but the recovery is to be his own.
- SEEN on EN11-2 at its full size: the same man, cloak, hood, mask, quiver and crossbow as EN1-4, with a thin bright gold line round him; no crest, no new gear. THE HEAD LAYER IS OWED, NOT DROPPED (the lead, Dec 5, 2026, 7:25 AM MT: `game-plan/ENEMIES-animation.md` l.32 stands, `Elite | As its regular, plus head or crest`; his word of 6:15 AM MT, `no head layer`, was given without that line and is taken back; no exemption and no pick). Until it is cut he stands on `HEAD_OWED` of `tests/world/bodies/keys.test.ts` with the reason and the date, and the painter draws him whole (`src/world/bodies/regular.ts`, `headShift`: null where the part has no head of its own). WHEN: after T47's main, by the ledger with the elite Ogre-Knight and him packed in their own levels; if the check passes with his layer in, the layer is cut by code (the hood by an oval a key, `crest.py`, no take; about 109 frames more, STATED from the Ogre elite's count) and handed in with the room left named; if not, the figures go to the lead and nothing is cut. MEASURED Dec 5, 7:24 AM MT on main 5c604899 (not T47's packs) with the regular Rammer, the elite Ogre-Knight and him WITHOUT the layer: la1 1,565 frames, 9 sheets, 127,192,208 B; the ledger PASS, peak 294.0 of 300 MB, the iPad's played row 259.8 of 290; the played check not run. THE CUT'S COUNT (STATED): 31 keys, 26 that travel at four layers and 5 at one; the crossbow's stock crosses the chin in the wind-up's keys, so the oval would want `stays` there.
- The quarrel's crimson: "the quarrel is crimson exactly as approved and the only crimson on him" (the lead, Dec 4, 2026, 9:32 AM MT, LR255). The regular's `quarrel.py` measures it key by key; `make.py` runs it on this folder (`own.json`, `afterCut`), and `keys/quarrel.json` holds the measure.

## Takes: 7 made, 6 kept (the strike's first take stands in `original/not-kept/` since the 7th replaced it), 3 of the 10 left (the lead's word of Dec 5, 2026, 3:46 AM MT: up to 10 a body for an elite). By clip: move 1, idle with hit 1, arrival 1, wind-up 1, strike 2, death 1. No clip is at 12 takes.

- Tool and model: `generate_image` of the workspace, `model: "gpt_image_2_6_flare"` named in the call, `background: "transparent"`, `aspect_ratio: "16:9"`. MEASURED on the file's own `caBX` block: `gpt-image-2.6-flare`.
- Passed in, in this order: (1) `assets-src/body-la1-brigand-crossbowman/passed-in/EN1-4-crop.png` (the approved figure, a crop of an approved picture); (2) `assets-src/body-la1-brigand-crossbowman/passed-in/look-figure-1.png` (the first figure of the regular's kept walk).
- The prompts, whole, by file: `original/prompts.json`.
- THE REFERENCE, SAID: the lead's word of 6:15 AM MT asked EN11-2 itself passed in for the five takes of the other clips. They were made at about 6:03 AM MT, before that word, with the two pictures above (EN1-4's crop and the regular's look figure), not with EN11-2. MEASURED, the mean luminance of each clip's keys with their dark lines (all paint of the key over alpha 200): move 50.7; idle 52.1; hit 50.6; arrival 51.2; wind-up 52.7; strike 49.9; death 52.6; the regular's recovery 49.1. The five stand within 4 in 100 of the walk: by the lead's own line (`if the five come as dark as the walk, the set is one`) the set is one, no seventh take is made for lightness, and the departure from the approved EN11-2 (the measure of the first sheet below: 80 against 104 off the dark line) goes to Brandon once, by the lead.

| File under `original/` | Clip | Take of its clip | Size, bytes | sha256 of the tool's file | Kept, and why |
|---|---|---|---|---|---|
| `e1_move.png` | move 6: the approved pose, then contact, down, passing, contact, down, passing | 1 | 2172x724, 961,383; the tool's file of 5:35 AM MT | `1503f48865aecacc7f2183f56e783f98784adecb3d21c30b1e4afc9f607aa573` | KEPT: `move-1` to `move-6`. One man, one crossbow, one loaded quarrel with its crimson head in every figure; nothing added. Figure 7's quarrel head lies on the picture's right edge (25 px of paint in the last column), looked at five times its size: the head is whole to its point. |
| `e2_idlehit.png` | idle 3 (the aim held, a breath) and hit 3 (the flinch, thrown back, caught) | 1 | 2172x724, 1,017,990; about 6:03 AM MT | `0f7053a83754b285e28af31325fe980fa8f9fff25fefa63b7d27a4f1cd933a46` | KEPT: `idle-1` to `idle-3`, `hit-1` to `hit-3`. One loaded quarrel in every figure; figure 7's quarrel head lies whole at the right edge. `hit-2` throws the crossbow up (487 px of source above the feet against 405: the bow, not the man). |
| `e2_arrival.png` | arrival 4 (a low crouch rising to the aim) | 1 | 2048x768, 1,826,012; about 6:03 AM MT | `9739bc530a93283e7593ded375b397f5ad2078ba2f23e00dac07f1931004d831` | KEPT: `arrival-1` to `arrival-4`. FAULTS OF THE SHEET, mended by code and said: the calibration figure's cloak touches the left edge (the figure is the measure alone, no key); figure 5's quarrel head is cut by the right edge: `arrival-4` stands in `own.json` `quarrel.putBack` and `make.py` puts the head back from the approved figure (MEASURED 39 to 106 px of crimson in the box). |
| `e2_windup.png` | wind-up 4 (the kneel, the sight, the hold; W4 the tell's last key) | 1 | 2172x724, 1,290,156; about 6:03 AM MT | `86acc0dc7bdd4a8af1b2172b4b7b15698d31de39744eaf4addea2da3fde5fbdb` | KEPT: `windup-1` to `windup-4`. One quarrel on the stock in each. FAULTS, kept and listed: in W4 the open front hand under the fore-end is paler than his brown glove, and the bow's lower limb is hidden behind the knee. |
| `not-kept/e2_strike.png` | strike 4 (the release and the kick, kneeling, EMPTY) | 1 | 2172x724, 1,178,733; about 6:03 AM MT | `0fb891002ebc77f857627ca16f563274f2951f22bc3b44716d887e687a8b24f1` | NOT KEPT since 7:58 AM MT (it was kept from 6:03 AM MT until then): its four figures kneel higher and narrower than `windup-4`, the pop of fault 10. It held `strike-1` to `strike-4`, no quarrel on any (it has flown: the Bolt is the marks' painter's). The calibration figure came EMPTY though asked loaded: it is the measure alone, no key. |
| `e3_strike.png` | strike 4, asked from the wind-up's last kneel: figure 1 the approved pose (the measure), figure 2 `windup-4` asked as a copy (no key), then the release, the kick, the cloak, the steadying | 2 | 2172x724, 1,147,969; Dec 5, 2026, 7:58 AM MT | `faf54b4d974215628b4a4498d44e7d7c4ae3a16e59818eb1283d81dafd2a5a83` | KEPT: `strike-1` to `strike-4`, no quarrel on any; the same kneel, knee and front boot through all four. A THIRD PICTURE was passed in for this take alone: `passed-in/windup-4-cut.png` (his own kept key `windup-4` at its cut, trimmed). EN11-2 was NOT passed in, against my mail of 7:55 AM MT which said it would be: the set is one lightness by the lead's ruling of 7:25 AM MT and a lighter strike would break it. FAULTS OF THE SHEET, said: figure 2 is not an unchanged copy of the passed-in kneel (the rear arm lies on the stock where `windup-4` lifts it behind the hood; it is no key); figure 1 came loaded, as asked; the last figure does not lift the rear knee as asked (it kneels still, the hood higher). |
| `e2_death.png` | death 4 (struck, folding, down, flat) | 1 | 2172x724, 976,878; about 6:03 AM MT | `4738202f652f3013c5ba3b8698f83f4695854cf3bdae017feaf6b8cc86739789` | KEPT: `death-1` to `death-4`, no quarrel on any; the crossbow is flung in the rear hand in `death-1` and lies on the ground in 2 to 4. |

Each take was looked at whole at its full size. None holds a title word, a brand, another game's art, a real person, a letter or a number.

## The dark edge closes the holes the rim leaves no floor in (ROW O3370, Dec 12, 2026; by code, no take)

- THE FAULT, THE CURE, THE PICKS, THE TEST AND THE SHEET: `assets-src/body-la1-ogre-knight-elite/RECIPE.md`, the section of this row. The script is `assets-src/body-common/rim-gaps.py`, called by this part's `make.py` after `derive.py` made `edge/` and before `crest.py` and `bake.py` read it. The keys and `flash/` are not touched.
- HERE, by `gaps.json`, made by the makers alone (MEASURED 12:21 to 12:22 PM MT, each exit 0: `make.py`, `../body-common/bake.py --again`): 97 holes closed in 30 keys, 9,892 px; the rim's reach 11.25 px, the dark edge's clearance 6.21 px. 2,633 of the plan's narrow gaps are left as they lie (`game-plan/BALANCE-feel.md` l.214; the maker's count, STATED: no test holds it): the gold still stands in those in the game. Changed: 30 of `edge/`, 30 of `baked/`, 26 of `crest/`, `marks.json`; `gaps.json` is new.
- RED UNTIL THE SHEETS' BUILDER PACKS ANEW AND THE JUDGE IS RUN ONCE (the lead's bod221): `tests/world/bodies/outline-judge.test.ts` l.224 for this part, and `node pipeline/art/pack.mjs --check`.
- NOT LOOKED AT IN THE GAME: the tougher Brigand Crossbowman is on the row's sheet by its source alone, one key cut at the largest hole the cure closes in it.

## What is here, and how it is made

- `make.py` (the same file in the four elites' folders; changed in this commit): besides what it did, it runs the regular's own script named by `own.json` `afterCut` after the cut (here `quarrel.py`, with the file named by `copies`), takes the elite's own names of the quarrel's keys from `own.json` `quarrel`, and hands the regular's `derive.py` the danger's cue where the regular's `keys.json` holds `dangerCue`. MEASURED: the three other elites made again by the changed file: no file of their folders changed.
- MEASURED by its run (Dec 5, 2026, about 6:05 AM MT): 31 keys at 405 px = 1.35 L (300.0 px a L), 3 the regular's recovery and 28 its own; the quarrel's test: 31 keys, 0 fail (the crimson quarrel stands in move, idle, hit, arrival and wind-up and in no key after the release; `death-1` 0.097 percent against the line 0.10); 21 keys carry the danger's cue.
- FRAMES OF THE PART (as of Dec 5; since Dec 10: 140, the state on top): 62 (31 keys and their 31 edge frames; no flash frame: the draw makes it; the head layer owed, see above).
- MEASURED, each key's height above the feet in px of the source (405 is 1.35 L): idle 399, 394, 404; hit 404, 487, 394; arrival 378, 372, 375, 403; wind-up 347, 301, 276, 282; strike 291, 303, 310, 322 (the 7th take; the first strike's were 331, 328, 331, 330); recovery 367, 399, 405; death 408, 294, 219, 142.
- `act-proof.py <a sheet of act-sheets.json> <the approved sheet EN11>`: his other clips played by the game's painter beside EN11-2 (the same file as the elite Ogre-Knight's; what differs a body is `act-sheets.json`).
- `walk-proof.py <the approved sheet EN11>`: the first sheet. It reads the shown name, the base picture and the rim form from `src/data/catalogue.json` by the body's id, takes the floor's two places, a row and a stack from the Ogre-Knight's proof scripts (the regular's folder holds none of that name), and stops without a sheet as the Ogre-Knight elite's does.

## THE TONE STEP: every key toned toward EN11-2 at the cut (Dec 5, 2026, 8:46 AM MT; main 5c604899)

The lead's word of Dec 5, 2026, 8:24 AM MT: "all 31 keys toned toward EN11-2 at the cut with your figures (L star power 0.7632, chroma times 1.4202), as ONE step of the recipe written in RECIPE.md so that a later take is toned the same way."

THE STEP, ONE, and where it stands in the make:

1. `make.py` cuts the elite's own sheets (`own.json`), runs the regular's `quarrel.py` (`afterCut`), copies the regular's three recovery keys and proves them byte for byte the regular's (`shared`).
2. THEN `tone.py` (`own.json`, `afterShared`: `["tone"]`; `make.py` of the four elites' folders got that hook in this commit, the same file in all four; the three others name no such step and their folders did not change). It reads `tone.json` (`toward` EN11-2, `power` 0.7632, `gain` 1.4202) and tones EVERY key of `keys/`, the three shared ones too: L* to the power (black stays black, white stays white), the chroma times the gain, the hue not turned, the alpha as cut.
3. THEN `part.json` and the regular's `derive.py` (edge frames, the danger's cue) from the toned keys.

A LATER TAKE IS TONED THE SAME WAY: a new sheet goes into `own.json` and `make.py` is run; the two figures of `tone.json` are NOT found again (they are the 31 keys' as cut on Dec 5, 2026, 8:10 AM MT, `proof/tone-measures.json`). `tone-proof.py` is the record of the offer and stops on a toned folder.

WHAT THE STEP LEAVES AS CUT, and why:

- THE QUARREL: its crimson and its dark edge, pixel for pixel (the lead, Dec 4, 2026, 9:32 AM MT: "the quarrel is crimson exactly as approved and the only crimson on him"). MEASURED: 9,228 px over the 31 keys; the script stops if one of them moves.
- PAINT THAT THE TONE WOULD MAKE CRIMSON: a pixel outside the quarrel that the two figures would bring into the danger colour's window (the regular's `quarrel.py`), and that did not stand in it as cut, stays as cut. MEASURED: 1,426 px over the 31 keys (13 to 112 a key of about 65,000 painted: red-brown leather at its most saturated). 0 px of new danger colour after; the script stops on one. The first run without this rule stopped on `arrival-1` (69 px).
- A key already toned is not toned twice: `toned.json` holds each key's sha256 as cut and as toned, and the script stops where a key of `keys/` is its toned sha before the cut.

THE GOLD RIM IS THE GAME'S AND IS NOT TONED: it and its dark line are laid by code over the key (`src/world/bodies/plan.ts`, `eliteRim`). DO THE KEYS CARRY RIM PIXELS OF THEIR OWN? MEASURED, no: the share of gold pixels (L* over 55, b* over 30, a* between -5 and 30) in the outer band of the shape (0.03 of its height) is 13.61 in 100 on the approved EN11-2, which has the painted gold line, 3.96 on the regular's approved EN1-4, which has none, and 1.21 to 4.26 (mean 2.60) on his 31 toned keys: EN1-4's own level (gold flecks of the hood's trim and of the bow), no line round the shape. SEEN at 300 percent: none.

THE SHARED KEYS AND THE TEST: the recovery's three are the regular's byte for byte before the tone; `tests/world/bodies/keys.test.ts` holds a toned part (its list `TONED`) to that through `toned.json`: the sha as cut of a shared key IS the regular's file, the sha as toned IS the file in `keys/`, the figures are `tone.json`'s. Red first: 2 failed, 60 passed, 10 skipped; after the step 62 passed, 10 skipped, 0 failed (8:31 AM MT).

MEASURED by the step (`toned.json`; tone.py's measure, the paint inside the figure off its lines and off the crimson, pooled over the 31 keys without their edge frames):

| what | red, green, blue | luminance | L* | chroma |
|---|---|---|---|---|
| EN11-2, approved (`proof/tone-measures.json`) | 126, 100, 65 | 103.4 | 44.3 | 32.2 |
| his 31 keys as cut | 97.9, 80.0, 57.2 | 82.8 | 35.4 | 22.6 |
| his 31 keys toned | 123.7, 99.3, 65.0 | 102.7 | 44.5 | 31.6 |

THE REGULAR, MEASURED THE SAME WAY against HIS approved picture (the lead's ask (3); `regular-measure.py`, `proof/regular-measures.json`; nothing of the regular is changed, his folder is read only):

| what | red, green, blue | luminance | L* | chroma |
|---|---|---|---|---|
| EN1-4, the regular's approved cut | 109.0, 88.6, 67.0 | 92.3 | 39.2 | 23.2 |
| the regular's 23 keys with their edge frames | 100.2, 82.8, 60.9 | 85.5 | 36.5 | 22.0 |

THE TWO FIGURES that would bring the regular's keys to EN1-4: L* to the power 0.9214, chroma times 1.0551 (the elite's: 0.7632 and 1.4202). READ: the regular stands 7 in 100 under his approved picture by luminance (85.5 against 92.3) and 5 in 100 by chroma; the elite as cut stood 20 and 30 under his. Key by key the regular runs luminance 83.4 to 88.5, chroma 18.6 to 23.8.

THE SHEET after the step (the lead's ask (2)), the game's own painter's stills of the packed toned keys with the rim by code, beside EN11-2 and beside the regular as the game draws him, wide and upright phone, palest and darkest, 100 and 300 percent: `proof/Dusk Knight - Brigand Crossbowman elite, the walk at the Elite's length with the rim beside its regular on land 1's painted floor, wide and upright phone at 100 and 300 percent (main 5c604899) - 2645x4512.jpg` (2,985,933 B; it replaces the walk's sheet of before the tone; looked at at its full size). What a fresh eye would still name on it (kit/FAULTS.md's kinds): the hood now reads the teal of EN11-2 and the leather its red-brown; SEEN: HIS HOSE STAY DARKER AND BLUER than EN11-2's olive (the hue is not turned, and a power curve lifts the mid tones more than the darks); his stride is longer and lower than EN11-2's stand, so he reads wider; the walk's keys 4 to 6 stand 3 to 7 px taller than the Elite's length with the rim (133, 137, 135 at the upright phone against 130).

## The sheets of his own keys beside EN11-2, and the measure (Dec 5, 2026, 7:52 AM MT; main 5c604899)

FOUR SHEETS in `proof/`, each looked at at its full size before it was kept:

- `Dusk Knight - Brigand Crossbowman elite, its attack's keys, with the rim beside the approved EN11-2 on land 1's painted floor, wide and upright phone at 100 and 300 percent (main 5c604899) - 2830x4352.jpg` (2,653,246 B)
- `Dusk Knight - Brigand Crossbowman elite, its own hit of 3 keys and death of 4, with the rim beside the approved EN11-2 on land 1's painted floor, wide and upright phone at 100 and 300 percent (main 5c604899) - 2065x4174.jpg` (2,500,941 B)
- `Dusk Knight - Brigand Crossbowman elite, its own idle of 3 keys and arrival of 4, with the rim beside the approved EN11-2 on land 1's painted floor, wide and upright phone at 100 and 300 percent (main 5c604899) - 1890x4156.jpg` (2,066,874 B)
- `Dusk Knight - The elite Brigand Crossbowman as cut and toned toward EN11-2 (main 5c604899) - 3174x3468.jpg` (2,529,324 B)

The three of `act-proof.py` (attack, stand, fall) are the game's own painter's stills through the bodies' dev page with the rim by code, his body drawn whole (the head layer owed); their figures are in `proof/attack-measures.json`, `stand-measures.json`, `fall-measures.json`. The fourth is `tone-proof.py`'s: laid by that script from `keys/` and `edge/`, without the rim; its figures are in `proof/tone-measures.json`.

THE MEASURE (the lead's word of 7:25 AM MT: `EN11-2's crop measured the same way`), MEASURED by `tone-proof.py`: the paint inside the figure, off its dark and gold lines (the shape drawn in by 0.02 of its height, then every pixel of luminance over 40), off the quarrel's crimson. Red, green, blue; luminance of 255; CIE L*; chroma C* (the colour's strength):

| what | measure |
|---|---|
| EN11-2, approved | 126, 100, 65; luminance 103.4; L* 44.3; chroma 32.2 |
| EN1-4, the regular's approved cut | 109, 89, 67; luminance 92.3; L* 39.2; chroma 23.2 |
| all his 31 keys as cut | 97, 80, 57; luminance 82.2; L* 35.2; chroma 22.7 (with the first strike: 98, 80, 57; 82.9; 35.5; 22.9) |
| all his 31 keys toned, on the same pixels | 123, 99, 64; luminance 102.1; L* 44.3; chroma 31.8 |
| arrival, as cut | 99, 79, 58; luminance 82.8; L* 35.4; chroma 22.8 |
| death, as cut | 98, 83, 59; luminance 84.5; L* 36.2; chroma 22.6 |
| hit, as cut | 93, 76, 56; luminance 78.8; L* 33.7; chroma 20.6 |
| idle, as cut | 97, 77, 57; luminance 80.7; L* 34.4; chroma 21.4 |
| move, as cut | 96, 79, 51; luminance 80.8; L* 35.0; chroma 26.1 |
| recovery, as cut | 100, 82, 59; luminance 84.9; L* 36.2; chroma 22.2 |
| strike, as cut | 94, 76, 56; luminance 79.3; L* 33.8; chroma 20.5 (the 7th take; the first strike: 100, 82, 59; 84.7; 36.1; 22.3) |
| windup, as cut | 102, 83, 60; luminance 86.1; L* 36.6; chroma 22.1 |

READ: as cut he is about 20 in 100 darker than EN11-2 by luminance (82.2 against 103.4) and his colour is about 30 in 100 weaker (22.7 against 32.2). The clips' luminance runs 78.8 (hit) to 86.1 (wind-up) off the lines, the walk 80.8: every clip within a tenth of the walk, so the set is one by the lead's rule. THE WALK'S COLOUR IS STRONGER than the five later sheets' (chroma 26.1 against 20.6 to 22.8): take 1 was the more saturated.

THE SETTING TOWARD EN11-2 AT THE CUT (an offer; NO key of this folder is changed): L* to the power 0.7632 (black and white stay), the chroma times 1.4202 (0.7698 and 1.4047 with the first strike), the hue not turned; both numbers are found by the script from the two measures, not typed. The quarrel's crimson and its dark edge stay as cut (MEASURED: the same bytes on every key). THE CUTTER CAN: it is one step of `make.py` after the cut and before `derive.py`. What it would change beside the look: the recovery's three keys are the regular's byte for byte today (`tests/world/bodies/keys.test.ts`), so either they are toned too and that test holds them to the regular's keys THROUGH the setting, or they stay and the recovery stands darker than the rest.

FAULTS a fresh eye would name on these sheets (kinds of kit/FAULTS.md), beside the nine above:

10. THE POP AT THE SNAP (as it stood on 66bdb491; CURED IN THE PAINT by the 7th take, below): he kneels lowest in `windup-4` and is nearly upright in `strike-1`. MEASURED on the attack's stills, height above the feet's line with the rim: wide 76 px at tick 55, 98 px at tick 56; upright phone 90 to 117 px. A crossbowman who looses from a kneel does not stand up in one tick. Cure: one take of the strike's four keys starting in `windup-4`'s kneel, the recoil lifting him key by key toward `recovery-1` (100 px at the wide window). DONE Dec 5, 2026, 7:58 AM MT: `e3_strike.png`. MEASURED after it, the same way: source keys above the feet's line, wind-up 347, 301, 276, 282; strike 291, 303, 310, 322 (they were 331, 328, 331, 330); recovery 367, 399, 405. On the attack's stills with the rim: wide 76 px at tick 55, 87 px at tick 56 (it was 98); upright phone 90 to 103 px (it was 117); strike 87, 87, 86, 89 px wide and 103, 104, 103, 106 px upright; recovery-1 100 and 119 px. WHAT IS LEFT OF THE STEP IS THE CODE'S, NOT THE PAINT'S: the painted keys step 282 to 291 of 405 (2.4 px at the wide window); the other 8 to 9 px at the snap's tick is the stretch the painter lays by code on a strike's first tick (`src/world/bodies/clip.ts` l.234, `squash` falling off through the strike; game-plan/ENEMIES-animation.md l.55 and l.59), the same on every body. SEEN on the keys laid one over the other on one feet's line: the rear knee, the front boot and the hood hold their place from `windup-4` to `strike-1`; the rear arm comes down from behind the hood to the stock (it reads as the loosing).
11. `hit-2` THROWS THE CROSSBOW OVER HIS HEAD: 129 px at the wide window against the Elite's 108.0 (his `top.json` stands at 1.6334 L by this one key's edge frame), so his number and health bar ride higher than the body for the whole fight because of 4 ticks of one clip.
12. THE HIT'S FIRST KEY IS NOT SEEN on the fall sheet: at the hit's first tick the game lays the white flash over it (as it should); the cell shows the flash.
13. THE STRIKE'S KEYS CARRY NO QUARREL (right: it is loosed) AND NO MUZZLE MARK: the plan's `W4 muzzle branches into three` (game-plan/ENEMIES-behaviours.md l.256) is not painted on the body. PICK, marked: the branch is left to the marks' three Bolt lines (l.259) and the body's keys show one quarrel loaded and then none (the crimson ruling: the quarrel is the only crimson on him).
14. `windup-4`'s left hand reads pale and open against the dark sleeve at 300 percent, and the lath's lower limb is hidden behind the knee.

## The first sheet (5:59 AM MT)

`proof/Dusk Knight - Brigand Crossbowman elite, the walk at the Elite's length with the rim beside its regular on land 1's painted floor, wide and upright phone at 100 and 300 percent (main 739c642a) - 2505x4108.jpg` and `proof/walk-measures.json`.

MEASURED heights above the feet's line, the elite's with its rim: wide, the regular 57, 56, 55, 55 px (the plan 56.0), the elite 109, 110, 110, 112, 115, 113 px (108.0 without the rim); upright phone, the regular 68, 67, 66, 67 px (67.5), the elite 131, 132, 132, 134, 138, 136 px (130.2). The approved EN1-4 painted 56 and 68 px, EN11-2 108 and 130 px. NOT DRAWN: iPad, sideways phone.

MEASURED mean colour of the paint off the dark line (red, green, blue; luminance): EN1-4 110, 89, 67; 92.2. EN11-2 128, 100, 63; 103.5. The regular's built `move-1` 102, 84, 62; 85.8. This elite's `move-1` 96, 79, 51; 80.2. The hood's teal: EN11-2 56, 101, 96; the elite's key 38, 80, 68.

FAULTS a fresh eye would name, mine, by the sheet at 100 and 300 percent:

1. HE IS DARKER AND DULLER THAN EN11-2 (the measure above: luminance 80 against 104; the hood most). The same kind as the elite Ogre-Knight's fault (d). Cures: a regrade of his keys by code (no take), or the wording of the next takes. Not regraded (the lead's word of 5:32 AM MT on the Ogre-Knight: regrade nothing now); for Phase 3's look list.
2. THE RIM is the game's ochre band outside the dark line (SEEN, its width not measured); EN11-2's is one thin bright gold line. SEEN: on the pale path the band reads weaker than on the dark grass. The rim is one code for every elite, not this body's.
3. THE REGULAR WALKS FOUR KEYS AND THE ELITE SIX (the plan's two columns): side by side their gaits differ. The two contacts (keys 1 and 4) are near twins in a side view, so the six read close to three played twice.
4. THE HEAD RISES 6 px at the wide window between the contact and the second down key (109 to 115 px): a stronger bob than the regular's 2 px.
5. THE QUARREL'S HEAD (SEEN, not measured on the stills): at the regular's size at 100 percent it reads as a red point, not as a head; on the elite it reads as a head.
6. NOT YET HIS OWN: idle, hit, arrival, wind-up, strike and death are still the regular's keys at the Regular column's counts.

A FRESH EYE (the knight's painter, the regular's own painter, by mail at about 6:02 AM MT Dec 5; a look, no gate; written here 6:03 AM MT). STATED by him, not measured by me: the hood, the mask, the quiver and the quarrel's head are his regular's hand. What parts from it:

7. THE LATH: on the elite a big recurve seen flat, two bowed limbs above and below the stock; in `move-4` the lower limb reads as a second bow under the first, where the regular's lath is a short flat bar across the stock's end (kind: one thing reads as another).
8. THE STRIDE: the legs are spread about as wide as he is tall in every key, a lunge held, so at 100 percent he reads as the regular's shooting stance sliding and not as a walk; beside EN11-2 he is crouched where the approved figure stands upright.
9. THE SIZE: 109 to 115 px over the six keys, 5 percent, will show as a swell in the loop (the same as my fault 4).

Cure of 7 to 9, and its cost: one more take of the walk (asked upright as EN11-2, a shorter stride, the lath as the regular's keys draw it), or for 9 alone the keys brought to one hood height by code (no take). MY PICK: no second walk take before his other five clips are kept; then one, if three takes or more remain of the ten. Named to the lead with the next sheet.

