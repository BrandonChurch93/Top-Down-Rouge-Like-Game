# Recipe: the Fox Plunder-Rider (`enemy_la1_fox_plunder_rider`, EN5-3), a boss of land 1 (Runner)

Kept by knight_painter (Q4), by the lead's ruling of Dec 5, 2026, 3:44 AM MT (O1162: `YOURS from first sheet to last`). The way is the giants' painter's (its mail of 3:58 AM MT; `assets-src/body-la1-siege-breaker-ogre/` on `agent/world-giants` aa5f5524, read): one clip a sheet, at most five figures, a transparent ground, image 1 the approved figure on white, image 2 the approved sheet whole. Newest take last. Every claim below is MEASURED on the files of this folder unless it says otherwise.

Every picture of `original/` was generated, by the model `gpt_image_2_6_flare` (OpenAI). Generated pictures are in the game by Partner's ruling of Dec 4, 2026. Nothing of the game is sold, listed on a store or given a copyright line before Brandon's word in writing.

STATE (Dec 5, 2026, 7:39 AM MT): THE WHOLE PART STANDS (FOX 7): 24 takes made (20 kept, 4 thrown away), no 25th; 54 keys cut, each with its edge and its flash, six more pictures in `beside/`; `part.json` (108 frames in 18 sets), `layers.json`, `marks.json` and `ruler.json` are in the commit. The three takes of the lead's rulings are in (the three knives, the sack behind the seat, the breath); his size is measured key by key by the ruler and three keys are rescaled at the cut. NOT IN THIS PART: the laying code (the giants' painter's and the bodies' builder's), any pack (the sheets' builder's), and the rows of the Phase 3 look list named in the report of FOX 7 (the hood, the coins, the tail flick, the turn of Wheel and Gore and its impact, Head Off's second key, the flinch's legs, the death's chest), each with its cure and its cost; none holds the part (the lead, 6:15 AM).

## What is here

- `passed-in/EN5-3-fox-plunder-rider-cut.png` (508x521, RGBA): the Fox cut off the approved sheet `references/approved/Dusk Knight - Approved - EN5 - Borderland Keep bosses B - 1672x941.png` (git blob 7bac9d2f6652796691093d3d663d726818642a08) by the sheet's own alpha, its third figure. `passed-in/EN5-3-fox-plunder-rider-crop.png` (556x569): the same on white with a margin of 24 px, the first picture passed in. Both are crops of an approved picture, not made ones. `passed-in/t1-move-stretched-crop.png`: the fourth figure of `original/t1_move.png` on white, passed in third to the two thrown-away gallops t2 and t3 and to nothing kept.
- `make-prompts.py`: writes each sheet's prompt into `original/prompts.json` under the file its take is asked as, BEFORE the take; a prompt once written is never written again.
- `original/`: the tool's files, bytes untouched, the thrown-away ones too (the table of takes), and `prompts.json`.
- `first-sheet.py`, `look.json`: the first sheet. The floor and the knight are the game's own page (`npm run view` on step 59 of my rides of LA1.4, seed 0, the wide window and the upright phone; the ride files and their facts under `out/work/bodies-q4/banner/`, made by `assets-src/body-la1-brigand-crossbowman/beside-ride.mjs`, each ride made twice and found equal). The Fox's figures are LAID BY THE SCRIPT at the Boss's size; they are in no pack and cast no shadow. It proves before it writes (each take's count of figures; no two figures equal pixel for pixel; every laid figure read back from the drawn patch at the height its factor says and where it was laid, within 1.5 px; the ride equal on a second ride) and stops with `NOT PROVEN` otherwise. It types no number of the game.
- `keys.json`, `cut-keys.py`: the cut. One canvas for every key (the giants' painter's: 1200 by 1000, the feet's anchor 600, 900, facing right). The boar's layer is `original/t1_boar.png`, the rider's `original/t1_rider.png`. Each layer has ONE factor, found by laying it over the approved body (`passed-in/EN5-3-fox-plunder-rider-cut.png`, 521 px tall): the script tries factors and places and keeps the best match of the paint (`keys/fit.json`). `keys/index.json`: each key's take, figure, layer and loose pieces (coins).
- `layers.json` (the giants' painter's shape, its mail of 4:17 AM MT): `over`, `under`, the rider's `seat` and the boar's `saddle` a key, canvas px, MEASURED by `cut-keys.py` and said in its `how`; beside them `back` (the trunk's place a key) and `riderFollows`.
- `whole-five.py`, `passed-in/whole-five.png`, `passed-in/whole-five.json`: the picture passed in for the baked clips' takes: the Fox as the game lays him at the run (boar key 1 under, the first riding key over, set by the saddle mark; no edge, no shadow), five times in a row on a sheet of the tool's own size; the json holds the scale and the boxes the cut reads. Made once, before the takes; the cut's fit is keyed to its sha256.
- `make-part.py` (the giants' painter's, for this body), `derive.py` (the Quarrelmaster's, with THE SEAM added: a rider key's edge holds no pixel over the boar's paint at any of the boar's keys): `part.json` (not committed yet), `edge/`, `flash/`, `marks.json`.
- `layers-sheet.py`, `look.json`'s `layers`: the sheets of FOX 4 (a sheet of strips a window, the seam's sheet), the two clips (written under `out/work/bodies-q4/fox/`, never committed) and their proofs. FOX 3's two sheets stand in the commit 5b08a70a.
- `proof/`: the sheets (JPEG 92, each under 3 MB) and the records of the measures (`first-sheet-record.json`, `loop-sheet-record.json`, `layers-sheet-record.json`).

## The plan's lines

- The card: `game-plan/boss-cards/LA1-borderland-keep.md` l.156 to l.183 (picture EN5-3; body and gait; painted apart; entry 4; rest: the run cycle, glancing back, adjusting the chest; the opening pose; flinch 3; death 4; Caltrop Spill R1, Knife Flick R2, Wheel and Gore R3; Head Off 4 keys; the escape 3 keys; the stronger form EN10-3 take 2 with Cart Fishtail R4).
- The size: Boss, drawn length 1.85 L (`game-plan/BALANCE-feel.md` l.241), read by the script from `src/data/plan-tables`; never typed.
- PICK (mine, `game-plan/BALANCE-feel.md` l.240 and l.241, `ENEMIES-bosses.md` 1.6 L width): the drawn length is the approved body's HEIGHT, the lowest hoof to the top of the hoard (521 px of the cut). The boar's trunk then comes about 1.6 L across, as the plan's width says (STATED from the cut: the whole cut with tail and tusks is 508 px wide, 1.80 L). The giants' painter's `make-part.py` writes the size's pick into `part.json` when the keys are cut.
- A take's scale: its scale figure stands as tall as the approved cut. The rest's take has the reference pose as figure 1 (factor 1.0654). The gallop's kept take has no exact copy of the approved pose; its gathered key (figure 1, the nearest pose) is the scale figure (factor 1.3257): an error of a few percent, not measured.

## Tool, model, pictures passed in

- Tool: `generate_image` of the workspace, `model: "gpt_image_2_6_flare"` named in every call, `background: "transparent"`, `aspect_ratio: "16:9"` asked. MEASURED on each file's own PNG chunk `caBX`: `gpt-image-2.6-flare`. Not the tool's default choice, not `seedream_5`.
- Passed in, in this order: (1) `passed-in/EN5-3-fox-plunder-rider-crop.png`; (2) the approved sheet `references/approved/Dusk Knight - Approved - EN5 - Borderland Keep bosses B - 1672x941.png`; for t2 and t3 alone (3) `passed-in/t1-move-stretched-crop.png`.
- For the two layers: `t1_boar.png` was passed `original/t4_move.png` alone; `t1_rider.png` the crop, the approved sheet and `original/t1_rest.png`; `t2_boar.png` was passed `passed-in/t1-boar-ground-line.png` alone; `t1_between.png` was passed `passed-in/t1-boar-four.png` alone (the kept `t1_boar.png` with its fifth figure blanked).
- For the rider's tells and the riding clip: `t1_caltrop.png`, `t1_knife.png`, `t1_recover.png` and `t1_ride.png` were each passed `original/t1_rider.png` alone; `t1_oneknife.png` was passed `original/t1_knife.png` alone.
- Date: Dec 5, 2026, 4:01 AM to 5:35 AM MT.

## The takes

| File (`original/`) | sha256 | Size | Made (MT) | Passed in | What became of it |
|---|---|---|---|---|---|
| `t1_move.png` | `8be8592da8ca85b03ab8662b69bfc1e0cf47ad0a0016ae868ec28886426553d5` | 2172x724 | Dec 5, 2026, 4:01 AM | crop, EN5 | THROWN AWAY: the boar's build changed from key to key (short and deep in two, long in one) |
| `t1_rest.png` | `32c75d4e196e1aeb2d15f47cae0cadd04276da66366e9fe8985dc9b63f1a3ecd` | 1991x790 | Dec 5, 2026, 4:01 AM | crop, EN5 | KEPT for the first sheet: the reference pose, glancing back, adjusting the chest, the opening pose (halted) |
| `t2_move.png` | `7de0a634e760e221ae0d95acfb7824e08097d5ad8ba94abf98afd762a7bed296` | 2172x724 | Dec 5, 2026, 4:06 AM | crop, EN5, `passed-in/t1-move-stretched-crop.png` | THROWN AWAY: the hind push reared and hid the boar's head behind its forelegs; figure 1 copied image 3, not image 1 |
| `t3_move.png` | `28c7924769ffcecce5a0a41b0b8ee6749239fcfe43d75aa02d85cda0be9edb51` | 2172x724 | Dec 5, 2026, 4:07 AM | crop, EN5, `passed-in/t1-move-stretched-crop.png` | THROWN AWAY: the four leg phases read, but the fox, the cloak and the chest came smaller against the boar than in the approved body (the passed-in third picture carried that drift) |
| `t4_move.png` | `911a4be7aea4d7a0c9fdcbc1c5dc597f0d4304b295186a495c9e628d0bb40213` | 2172x724 | Dec 5, 2026, 4:10 AM | crop, EN5 | KEPT for the first sheet: gathered, hind push, stretched flight, fore landing, a second fore landing (spare). The upper half asked unchanged from image 1 |
| `t1_boar.png` | `a0095d35c048db89d0853c5e17ffc5f085f8424e856dd2388ebab0ae86a93d84` | 2172x724 | Dec 5, 2026, 4:31 AM | `original/t4_move.png` alone | KEPT, THE BOAR'S LAYER: the five boars of t4 redrawn where they stood, the fox and the load gone, a low empty saddle on the back. Figures 1 to 4 are `move-1` to `move-4`; figure 5 (the spare landing) is not used |
| `t1_rider.png` | `6d92d238ddc03d6f2f00956d0edfc9a6d9c701bf29012be05ca69c9435b54c9d` | 2172x724 | Dec 5, 2026, 4:31 AM | crop, EN5, `original/t1_rest.png` | KEPT, THE RIDER'S LAYER: the fox with the chest and no boar, five figures: riding (`rider-rest-1`), riding with the hem lifted (not used yet), the glance back (`rider-rest-2`), the hand on the chest (`rider-rest-3`), the arm cocked with three knives (`rider-knife-tell-3`). Two coins a figure |
| `t2_boar.png` | `e507302fa36c60b9f51adafa197378a440207924c069e70958edc4076a0e42b4` | 2172x724 | Dec 5, 2026, 4:34 AM | `passed-in/t1-boar-ground-line.png` (t1_boar with a red ground line drawn under it) | THROWN AWAY: asked to lengthen the hind push's hind legs down to the line; the hooves still hung 38 px of the take over it and the whole sheet moved up 10 px |
| `t1_between.png` | `427c2378b3b29acbb2cdb7e1bef29ad5c031b6fb9591053807d8a99fad7e91f4` | 2172x724 | Dec 5, 2026, 4:54 AM | `passed-in/t1-boar-four.png` (t1_boar, its fifth figure blanked) | KEPT, THE BOAR'S FOUR IN-BETWEEN KEYS: hind reach, hind leaving, fore touch, fore leaving; the body, the saddle and the size held (the four came about a tenth larger and spread anew over the sheet; the cut's fit takes that up). |
| `t1_caltrop.png` | `c3bba143c2ee99dc9a2a35fa7102afd73b665798afdd26eac45a83abed430472` | 2172x724 | Dec 5, 2026, 5:12 AM | `original/t1_rider.png` alone | KEPT, CALTROP SPILL: reaching back to the sack, drawing the hooked knife, the knife at the sack (held), the slit with the caltrops falling, sheathing: `rider-caltrop-tell-1` to `-3`, `rider-caltrop-strike-1`, `rider-caltrop-recovery-1`. FAULT named on its sheet: the sack hangs from the chest and comes in front of the knee, the spill falls over the boar's shoulder. |
| `t1_knife.png` | `f2072622155fe37ffaffe5509766ba66c9e6be1af08f77ac28276a3f55a1d017` | 2172x724 | Dec 5, 2026, 5:12 AM | `original/t1_rider.png` alone | KEPT: twisting round (`rider-knife-tell-1`), the throw with the hand empty (`rider-knife-strike-1`), turning forward (`rider-knife-recovery-1`). Its figures 2 and 3, the card's three knives fanned and the arm cocked with three, are cut to `beside/` and are no keys: at 100 percent of the wide window each blade is one pixel of steel between two dark edges. |
| `t1_recover.png` | `441bada2604efc6a6e3af0816e51e80dbe0da96dc820ee1bee7b0171ffe56d10` | 2172x724 | Dec 5, 2026, 5:12 AM | `original/t1_rider.png` alone | KEPT: looking ahead, urging the boar on (`rider-caltrop-recovery-2`, `-3`), grabbing the reins, leaning into the run (`rider-knife-recovery-2`, `-3`). Its fifth figure, asked as the riding clip's in-between, is NO KEY: it came with the hood up and its outline 14 px (wide window) from the riding keys'. |
| `t1_oneknife.png` | `2eff609e5f3160865e42000dd7e0fb1214ac01b2ffc7b84720d9e08c7446d372` | 2172x724 | Dec 5, 2026, 5:29 AM | `original/t1_knife.png` alone | KEPT, ONE BROAD KNIFE (the lead, 4:54 AM: `show the arm with one knife beside it and say which reads`): `rider-knife-tell-2` (the knife shown) and `rider-knife-tell-3` (the arm cocked, held). PICK: these are the part's keys, for the blade reads at 100 percent; the three-knife keys lie beside. |
| `t1_ride.png` | `e1ee09187db95de493d2bc45b8a7178bee39762bb7aaa102d0271b9597ad3ad0` | 2172x724 | Dec 5, 2026, 5:34 AM | `original/t1_rider.png` alone | KEPT, THE RIDING CLIP: the whole clip asked in one take as five steps of one swing; its figures 3 and 4 are `rider-ride-1`, `rider-ride-2` (the two that lie nearest each other by their outlines); figures 1, 2 and 5 are no keys. |
| `t1_gore.png` | `31e95af67ae0652eb7deb8e1bbfd6a0732cade5617a580af1d4c80d756c76092` | 2172x724 | Dec 5, 2026, 5:46 AM | `passed-in/whole-five.png` alone | KEPT, WHEEL AND GORE, the tell and the charge: planting (`gore-tell-1`), wheeling (`gore-tell-2`), head down and held (`gore-tell-3`), the charge travelling (`gore-strike-1`). Figure 1, asked unchanged, is the yardstick and no key. |
| `t1_gorehit.png` | `935ad45eda92cf159fd63f67039682c58a6350dd0b5c03feb564051206cc74d8` | 2172x724 | Dec 5, 2026, 5:46 AM | `passed-in/whole-five.png` alone | KEPT, WHEEL AND GORE, the impact and the recovery: the impact (`gore-strike-2`), the skid, the stagger, coming to a stand (`gore-recovery-1` to `-3`). FAULT named on its sheet: the impact throws the head up and reads as a squeal. Figure 1, asked unchanged, is the yardstick and no key. |
| `t1_shy.png` | `76445a2d287ad5c83e218a2283efb03df7a318a37de3bff13e61b2a0eb02946e` | 2172x724 | Dec 5, 2026, 5:46 AM | `passed-in/whole-five.png` alone | KEPT, HEAD OFF: the rear, the fox clutching the chest, landing sideways with coins flying, stopping (`headoff-1` to `-4`). FAULT named on its sheet: in key 2 the boar turns to the viewer and the fox's body is hidden. Figure 1, asked unchanged, is the yardstick and no key. |
| `t1_open.png` | `14b46ec34e8fbaae78462db107d1700124ba6852fce6dd98978bb07b4a49bc30` | 2172x724 | Dec 5, 2026, 5:46 AM | `passed-in/whole-five.png` alone | KEPT: the opening pose, breath out and breath in (`open-1`, `open-2`), the fox ducking and the boar squealing (`flinch-1`, `flinch-2`). FAULT named on its sheet: the second opening key is another pose, not the first breathing in. Figure 1, asked unchanged, is the yardstick and no key. |
| `t1_enter.png` | `34612e305a778883ae908abf15c5cf8b012b36fe3dfbaadd8363af54c2ab3132` | 2172x724 | Dec 5, 2026, 5:46 AM | `passed-in/whole-five.png` alone | KEPT, THE ENTRY: bursting in with a spray of six coins, the skid, the look round and the grin, pawing the ground (`entry-1` to `-4`). FAULT named on its sheet: the pawing does not read at 100 percent. Figure 1, asked unchanged, is the yardstick and no key. |
| `t1_flee.png` | `ae89d8a24a5f28c6cf8e5e5e4bb6046cc17c4ad64dff610b37511ee3626bf03e` | 2172x724 | Dec 5, 2026, 5:46 AM | `passed-in/whole-five.png` alone | KEPT: the coin spurt (`flinch-3`) and THE ESCAPE: pointing the way, the full sprint, gone waving its tail (`escape-1` to `-3`). FAULT named on its sheet: in escape 3 the raised tail stands on the chest where the heap was. Figure 1, asked unchanged, is the yardstick and no key. |
| `t1_fall.png` | `525414a0ddb1b6b9c0eb755655332c53b18b6144c3d21f109398f69ea671181c` | 2172x724 | Dec 5, 2026, 5:46 AM | `passed-in/whole-five.png` alone | KEPT, THE DEATH: the stumble, the fox tumbling off, the chest bursting open, still (`death-1` to `-4`). FAULTS named on its sheet: the chest is half as large in key 2 and three pieces in keys 3 and 4; no ring of coins on the floor (PICK). Figure 1, asked unchanged, is the yardstick and no key. |
| `t1_threeknives.png` | `193c23ecdf1c1a9f3fa641b00caacb90efb4f0c91d03219db060657e81f3096d` | 2172x724 | Dec 5, 2026, 6:03 AM | `original/t1_oneknife.png` alone | KEPT, the three knives' one fair take (the lead, 5:45 AM and 6:15 AM): figures 2 and 3 are `rider-knife-tell-2` and `-3`, three broad bright blades fanned over the raised fist, the fox twisted round and looking back. THE THREE STAND (the sheet's measure and my eye at the wide window's 100 percent); the one broad knife of `t1_oneknife.png` lies beside. Figures 1, 4 and 5 unused. |
| `t1_sack.png` | `5e909f39afb3b54535090957b1759f98bf32c5bc43f96c456b001f3baf3fd286` | 2172x724 | Dec 5, 2026, 6:03 AM | `original/t1_rider.png` alone | KEPT, Caltrop Spill's sack again (the lead, 5:45 AM and 6:15 AM: one take, `the knob at the knee is not kept longer than that take`): the sack behind the seat by the tail, the knife at it, the slit and eight loose iron stars, the knife put away: `rider-caltrop-tell-1` to `-3`, `rider-caltrop-strike-1`, `rider-caltrop-recovery-1`. It supersedes `t1_caltrop.png`'s five keys. FAULTS on its sheet: the pale sack beside the pale tail tip; the spill not seen at 100 percent. |
| `t1_breath.png` | `781c4100498357ef7b9915dc984c6e0fe06feb91f6dec1a040ad94b83dd1bb59` | 2172x724 | Dec 5, 2026, 6:03 AM | `passed-in/open-five.png` alone | KEPT, the 24th and last take (the lead, 6:25 AM: `the 24th cut as it came, both opening keys from that one take, the tail flick a row of the Phase 3 look list, no 25th`): figure 1, the yardstick, is `open-1` and figure 5 is `open-2`, one pose at two moments of a breath. FAULT on its sheet: the tail does not flick. Figures 2 to 4 unused. |

## What failed, and what held

- Asking the fox to ride `low and forward` and `flat over the boar's neck` (t1 to t3) shrank the fox, the cloak and the chest. HELD (t4): `ONLY THE BOAR'S FOUR LEGS AND THE TILT OF ITS TRUNK CHANGE`, the whole upper half `IMAGE 1 UNCHANGED IN EVERY FIGURE`.
- A redrawn figure passed in as a third picture (t2, t3) carried its own drift into every figure. HELD: the approved crop and the approved sheet alone.
- `the front half in the air` (t2) reared the boar and hid its head. HELD (t3, t4): the slope said in degrees, `it does not rear`, and the head `in clear sight at the front`.
- THE RIDER AND THE BOAR APART (t1_boar, t1_rider): an EDIT of the kept gallop sheet alone, `Each of the five boars stays exactly where it is in the picture and exactly as large ... ONE THING CHANGES: THE RIDER AND THE LOAD ARE GONE`, held each boar within about 10 px of its place and its legs as they were. The rider asked alone, with the kept rest take as a third picture, came with two coins a figure.
- NOT HELD (t2_boar): legs made longer to reach a ground line, by words or by a red guide line drawn into the picture passed in. So the hind push is planted by moving the whole key down, and the trunk sinks with it.
- HELD (t1_between): the in-between legs asked figure by figure as `ONE MOMENT LATER in the gallop, halfway to the pose of the next figure of image 1`, `ONLY THE BOAR'S FOUR LEGS CHANGE`. NOT HELD there: each figure's place and size on the sheet (four figures were spread anew over the width, a tenth larger).
- NOT HELD in any take: `exactly two or three coins` (four or five came); figure 1 as an exact copy of the approved pose in the gallop's sheet (t4 gave a gathered key instead).
- HELD (t1_caltrop, t1_knife, t1_recover, t1_oneknife, t1_ride): a kept sheet passed in ALONE and asked again with `these stay exactly as image 1 paints them` and `ONLY ... CHANGE`: the fox, the chest and the look hold. NOT HELD by any of them: the size to the pixel (a sheet comes 2 to 8 percent larger or smaller than the sheet passed in, and its own figures a few percent apart), the hood (up in some figures, down in others), the count of coins, a figure `exactly as` another (five figures asked as one traced pose with only the hem, the tail and the coins swinging lie 3.5 to 10 px apart by their outlines at the wide window's size).
- HELD (t1_oneknife): ONE broad blade `as long as the fox's whole head ... as wide as the fox's muzzle` came broad and bright. NOT HELD (t1_knife): three knives `with broad leaf-shaped blades`: they came thin.

## The gallop as a loop (FOX 2, Dec 5, 2026, 4:25 AM MT; the lead's order of 4:17 AM)

- `loop-sheet.py` with `look.json`'s `loop`: 24 ticks of the rules a window, the Fox's four keys of `original/t4_move.png` by the code's own rule (`keyAt`) at the row Move's rate at Run (PICK, the card's l.158), beside the regular Boar Raider's cut keys at its roster's gait, on the game's own page of land 1 (wide and upright phone, 100 percent), the four keys at 300 percent with the rider's column and the floor's line, and a film of 3 s under `out/work/` (never committed). No take was made for it.
- HOW A KEY IS SET DOWN (`loop.plant`): `take` is KEPT, every key over the take's one ground line, so the rider keeps his height (1.5 px of rise and fall at the wide window, MEASURED by the script) and the hind push's hoof hangs 9 px over the line. `own` (each planted key on its own lowest hoof) was RUN and NOT KEPT: the rider then drops 9.4 px for the hind push alone, one key in four.
- The ground the loop covers, by the data's names, and every measure stand on the sheet and in `proof/loop-sheet-record.json`.
- The lead's conditions of 4:17 AM, kept for every key from here: three coins at most, hanging in the air behind the chest inside his own picture, never on the floor's line; through the gallop the cloak's hem, the tail and the load do not stand pixel-still.

## The two layers at the run (FOX 3, Dec 5, 2026, 4:50 AM MT; the lead's ruling of 4:27 AM)

- THE RULING: at the run TWO LAYERS, the boar with his legs under (the four gallop keys), the rider with the chest over (his rest, the glance back, the chest key and the held tells of Caltrop Spill and Knife Flick); every other clip one baked key. The plan's own line: the card's l.159.
- THE SIZE (PICK, mine; it parts from the first sheet's): each layer is fitted to the approved body, the rider at factor 0.85 of his take and the boar at 1.27 of his (the first sheet scaled the gallop by the gathered key's height, 1.3257: the boar is now 4 percent smaller, and stands against the approved rider as the approved boar does).
- THE BOAR BY ITS OWN HOOVES: `keys.json` names the planted keys (the hind push, the fore landing): their lowest paint lies ON the anchor's line. The keys in the air keep the trunk at the middle of the two planted trunks. MEASURED at the wide window's size by `layers-sheet.py` on the drawn cells: move-1 9 px over the line, move-2 0 px over the line, move-3 2 px over the line, move-4 0 px over the line; the trunk sinks 4.3 px at the hind push and rises 4.3 px at the fore landing.
- THE SADDLE PATH (PICK, `layers.json`'s `riderFollows`): the rider rides a quarter of the trunk's rise and fall, 1.1 px each way at the wide window (the lead: `a smooth saddle path of a pixel or two`). The price: the saddle slips about 3 px under his boot each way.
- THE SEAM: `derive.py` makes each layer's edge on that layer alone and then takes out of a rider key's edge every pixel that lies over the boar's paint at ANY of the boar's four keys (the boar's paint grown by a pixel). PROVEN by `layers-sheet.py` before it writes: 0 px of the rider's edge over the boar's paint, rider and boar one piece of paint beside his loose coins, at each of the four keys for both rider keys shown.
- THE SLIDE OF A PLANTED HOOF, MEASURED on the drawn cells in the game's own motion (Run, by the data's names): wide window, move-2 17 px (0.21 L) from tick 6 to tick 10, move-4 17 px (0.21 L) from tick 17 to tick 21; a key stands 5.45 ticks, in which he covers 0.29 L. About three widths of the hoof.
- The two sheets and `proof/layers-sheet-record.json` hold every measure. The floor's stills are the first sheet's.

## The eight boar keys under the riding clip (FOX 4, Dec 5, 2026, 5:10 AM MT; the lead's ruling of 4:54 AM)

- THE RULING: the four in-between boar keys, 8 keys at 11 a second; each layer fitted to the approved body; a riding clip of two rider keys; the rider's edge left out where he lies over the boar; the sheet judged IN MOTION, a clip of 3 seconds at the game's size in the wide window and the upright phone; the rate of keys that would hold a planted hoof within one hoof's width, and its cost.
- THE KEYS: `move-1`, `-3`, `-5`, `-7` are t1_boar's four (gathered, hind push, stretched, fore landing); `move-2`, `-4`, `-6`, `-8` are t1_between's (hind reach, hind leaving, fore touch, fore leaving). `keys.json`'s `between` names the sheet and its fit: one factor for the four, 1.143 of the take (0.90 of the boar's 1.27; each figure's trunk was laid over the gathered key's trunk at a row of factors, the four came 1.143, 1.143, 1.143, 1.168, and the middle is taken for all), so no key is stretched and none has a size of its own. The anchors (`planted`, the hind push and the fore landing) lie ON the line; every other key's trunk is set on the straight path between the anchors' trunks and never under the line; `keys/index.json` says for each key how far its lowest paint ends over the line (`overLine`) and how many flecks of the scaling's dust were taken out (`dustTakenOut`: a loose piece of fewer than 12 px; 1 at move-4, 2 at move-8, 0 elsewhere).
- THE RIDING CLIP: `rider-ride-1`, `rider-ride-2` (figures 1 and 2 of t1_rider; the second has the hem and the tail lifted). PICK, mine: it turns once a turn of the boar's loop, a rider key for every four boar keys. The giants' painter's word of 4:53 AM: a `rider-ride` of two keys looping while he rests at the run, and a held tell holding its one key, can be laid; every key of every set wants its frame, its edge and its flash, and derive.py makes all three for the rider's keys too. The rest's keys are now `rider-rest-1` (the glance back) and `rider-rest-2` (the chest).
- THE SLIDE and THE RATE, MEASURED by `layers-sheet.py` on the drawn cells: see the sheet's lines and `proof/layers-sheet-record.json`. A row of eight cells holds one piece of floor, so the slide is seen within a row.
- THE CLIPS: 180 frames at the rules' 60 a second, a band of the game's own still at 100 percent with the body moving over it by the ground a tick, the keys by `keyAt`'s rule; made by ffmpeg from the same cells' code; under `out/work/bodies-q4/fox/`; not committed (no film is).
- THE DEPARTURES from the approved picture, taken as departures by the lead at 4:54 AM, nothing owed: two coins, not three; the reins lie on the boar's neck, not in his fist; both his boots show on the near side.

## The rider's tells and the riding clip again (FOX 5, Dec 5, 2026, 5:41 AM MT; the lead's rulings of 5:11 AM)

- THE RULING: `the three tells with knives that read as knives at 100 percent`; `one in-between rider key, one take, with the tells' rider sheet`; `say in the tells' sheet whether the scene lays his contact shadow once the part is in a pack`. Caltrop Spill and Knife Flick are keys of the rider's layer over the galloping boar (4:27 AM); Wheel and Gore is baked and comes with the baked clips.
- THE KEYS, by the card's rows (`game-plan/boss-cards/LA1-borderland-keep.md` l.169, l.170): `rider-caltrop-tell-1` to `-3`, `rider-caltrop-strike-1`, `rider-caltrop-recovery-1` to `-3`; `rider-knife-tell-1` to `-3`, `rider-knife-strike-1`, `rider-knife-recovery-1` to `-3`. Each set's frames are named in order from 1 (the giants' painter, 4:53 AM).
- HOW A FURTHER RIDER SHEET IS CUT (`keys.json`, `layers.over.more`; `cut-keys.py`): each figure is laid over the rider's first figure by the chest (the left share), at factors round the rider's; the sheet's ONE factor is the middle one. THE MEASURE IS COARSE, and I say so because I changed its guard in this rev: the first guard (every figure within 3 percent of the sheet's middle) stopped on t1_caltrop; by the same measure the KEPT rider sheet's own five figures lie up to a tenth from their middle, so the measure cannot say 3 percent. The guard now: a further sheet may be no more uneven by this measure than the kept sheet is; each sheet's unevenness is written to `keys/index.json`. Other measures I tried by hand (the lower half laid over, matched features, the figures' heights) put a sheet's figures within about 3 to 4 percent of each other: STATED, no test holds it. The fault it leaves is named on the sheets: his size may differ by about 3 percent between keys of two sheets.
- THE LOOSE PIECES are counted on the WRITTEN key now (the pieces of paint less the body), not on the take, where a coin near the chest was joined to the body; `keys.json`'s `looseBeside` allows the strike of Caltrop Spill its caltrops beside the coins.
- THE KNIVES (PICK, mine; two names in `keys.json` turn it back): the part's `rider-knife-tell-2` and `-3` hold ONE broad knife. MEASURED by `clips-sheet.py` on the drawn cell of the wide window at 100 percent: the one broad knife 134 px of bright steel in one piece 31.1 px long and 6.2 px thick; the card's three knives 18 px of bright steel in four pieces each 1 px thick. The strike's key shows the hand empty: the knives in flight are the game's.
- THE RIDING CLIP (PICK, mine): two keys still, figures 3 and 4 of ONE sheet asked as the whole clip (`t1_ride.png`). MEASURED by `layers-sheet.py` on the two keys' outlines at the wide window's size: 3.5 px at the most, 95 of a hundred points within 2.7 px, 1.0 px on the average; the two keys of FOX 4 by the same measure 7.6, 4.7 and 2.1 (FOX 4 said 5.8: that was one way of the measure only, from the first key's outline to the second's; both ways it is 7.6). A true in-between did not come from the tool in two tries. `layers.json` names the order the clip is played in (`ridePlay`).
- `beside/`: a figure named `beside-<name>` in `keys.json` is cut as a key is and written there with its edge (`edge-<name>.png`); it is no key and no frame of the part; a sheet shows it beside a key.
- THE CONTACT SHADOW, STATED from the code read in my tree (not run): the big bodies' painter lays the shared shadow at the feet of every big body by its look's share (`src/world/bodies/big/painter.ts` l.43 to l.46), and the Ogre wears `bossShadowShare()` (`ogre.ts` l.99, `plan.ts` l.215). The Fox's own laying code is not written yet, so that he wears it is UNKNOWN until it stands.
- `clips-sheet.py <sheet> <main> "<the tree's words>"` with `look.json`'s `clips`: a sheet a clip, its keys at 100 percent of the wide window and of the upright phone and at 300 percent of the wide window, on land 1's floor from the game's own page; what it proves before it writes stands in its head; `proof/clips-sheet-<sheet>-record.json` holds every measure.

## The baked clips (FOX 6, Dec 5, 2026, 5:58 AM MT; the lead's rulings of 4:27 AM and 5:11 AM)

- THE RULING (4:27 AM): `every other clip one baked key (entry, opening pose, flinch, death, Head Off, Wheel and Gore, where the boar plants)`; (5:11 AM) `then Head Off, the opening pose, flinch, entry, escape, death`. The card: `game-plan/boss-cards/LA1-borderland-keep.md` l.160 to l.183.
- THE SETS (frames numbered from 1): `gore-tell` 3, `gore-strike` 2, `gore-recovery` 3, `headoff` 4, `open` 2, `flinch` 3, `entry` 4, `escape` 3, `death` 4: 28 keys, 28 edges; with the run's 26, `make-part.py` writes 108 frames in 18 sets. STATED, for the sheets' builder: the land's pack is near its line (the lead, 5:11 AM); these are 28 keys of up to 618 by 580 px of the canvas, and whether they fit is the pack's to say.
- HOW THEY WERE ASKED (HELD): seven takes, each an edit of `passed-in/whole-five.png` passed in ALONE, `FIGURE 1 ... STAYS EXACTLY AS IT IS`, `FIGURES 2, 3, 4 AND 5 ... DRAWN AT EXACTLY THE SCALE OF FIGURE 1`, four poses a sheet in the card's words. All seven came at the first asking with five figures, the body and the look of the run, and figure 1 drawn by the tool at 1.00 to 1.03 of the passed-in size, so that the cut makes each sheet smaller by 0.97 to 1.00 for it (MEASURED by the cut: `keys/index.json`, `bakedSheets`, `yardstickFactor`; an eighth sheet, `t1_breath.png`, came the same way). The five prompts written at 4:16 AM for the approved crop (`t1_entry`, `t1_death`, `t1_goretell`, `t1_gorestrike`, `t1_headoff` in `prompts.json`) were never asked; these supersede them.
- HOW A BAKED KEY IS CUT (`keys.json`, `layers.baked`; `cut-keys.py`, `baked()`): the sheet's ONE factor is its figure 1, the yardstick, laid whole over the passed-in figure at the sizes asked, over the scale `whole-five.py` set the run's figure down at (1.37 to 1.41 of the tool's pixels). ACROSS: the middle of the key's paint on the column of the middle of the run's figure's paint; a key named in `over` is laid over the key named there (or over the yardstick, which stands where the run's figure stands) where the lower left share, the boar's trunk and legs, differs least: `open-2` over `open-1`, `headoff-2` over `headoff-1`, `death-4` over `death-3`, `escape-3` over `escape-2`, and the flinch's three and `escape-1` over the yardstick (their boar gallops as figure 1). DOWN: a standing key's lowest paint on the anchor's line; a key named `inTheAir` (`gore-strike-1`, `entry-1`, `escape-2`) hangs as far over the line as the run's stretched key `move-5` (7 px of the canvas).
- WHAT FAILED IN THE CUT, and what I changed: (1) the first rule for a flying key took its height from its own sheet (over the sheet's standing figures' ground); the tool sets a flying figure up to 22 sheet px from that ground, which hung the charge 73 px of the canvas (a quarter of a tile) over the floor. PICK, mine: the run's stretched key's own height. (2) `figures()` took the tumbling fox of the death's second key as a sixth figure; a baked sheet now names its count and every further piece goes to the figure nearest it.
- THE LOOSE PIECES: a baked key may hold the run's three coins; `keys.json`'s `looseAtMost` names the keys whose spray the card asks and how many each was asked (its `looseAtMostHow`). PICK, mine: where the card says a spray (`entry-1`, `flinch-3`, `headoff-3`, the death) the coins are painted in the air over the chest and never on the floor's line (the lead, 4:17 AM); the death's last key holds no ring of coins on the floor.
- THE SHEETS: `clips-sheet.py gore|headoff|open|entry|escape|death`; `look.json`'s `clips` hold each sheet's cells and what a fresh eye would fault. A sheet of wider keys names a wider cell (`cellWideL`, `cellAnchorL`).
- HIS SIZE KEY BY KEY (the lead's ruling 4 of 5:45 AM): measured in FOX 7, the section below.
- THE CONTACT SHADOW, STATED by the giants' painter (5:46 AM, a read, nothing run): the Fox will wear the big bodies' shared contact shadow once, under the boar, by `bossShadowShare()` (`layered.ts` l.186, `plan.ts` l.215); the laying code is not written, so no test holds it. No shadow is painted into a key.

## The three takes of the rulings, the ruler and the whole part (FOX 7, Dec 5, 2026, 7:39 AM MT; the lead's rulings of 5:45 AM, 6:15 AM and 6:25 AM)

- THE THREE KNIVES STAND (the ruling of 6:15 AM: `If that take reads as three blades at 100 percent in the wide window to your eye, the three stand and the twist with them`; each blade 3 px or more of bright steel between its dark edges, the tips clear by 3 px or more). HELD (`t1_threeknives.png`): an edit of the kept one-knife sheet passed in alone, each of the three asked `exactly as long and as broad` as its one blade. MEASURED by `clips-sheet.py knife` on the drawn cell of the wide window at 100 percent (`proof/clips-sheet-knife-record.json`, `steel`): tell 2: 126 px of bright steel in 3 pieces, 19, 14.9 and 12.7 px long, each 3.5 px thick, the narrowest gap 7.8 px, the tips clear by 9.8 px; tell 3: 158 px in 3 pieces, 22.8, 22.6 and 19.2 px long, 3, 3.5 and 3.5 px thick, the gap 4.1 px, the tips clear by 8.5 px; the one broad knife beside: 134 px in 1 piece, 31.1 px long, 6.2 px thick. BY MY EYE at that size three separate blades read, and he is twisted round looking back, as the card has him. What a fresh eye would fault is on the sheet: the fan is as broad as his head and hood and could read as a crest before it reads as knives.
- THE SACK (`t1_sack.png`, the one take): behind the seat by the tail; the knob at the knee is gone. Its five keys take the place of `t1_caltrop.png`'s; the last two recovery keys stay `t1_recover.png`'s, without the sack. `looseBeside` allows the strike's key ten loose pieces beside the coins (eight came).
- THE BREATH (`t1_breath.png`, the 24th take): `open-five.py` lays the first opening key five times (`passed-in/open-five.png`, `.json`); the take's figure 1 is the yardstick AND `open-1` (`yardstickAlso`), its figure 5 `open-2`, laid over it by the boar's trunk and legs, both planted. NOT HELD: `the tail's tip flicks`: the tail came the same in all five. No 25th take (the lead, 6:25 AM).
- THE RULER (`ruler.py`, `keys.json`'s `ruler`, `ruler.json`; `ruler-sheet.py` prints it): the hamper's wooden face in the first riding key (123 px broad on the canvas, marked by hand), two cuts of it, laid over every key that carries the fox at every size from 0.80 to 1.25 where the grey values agree best; the breadth in a key is 123 px times the mean of the two best sizes. THE RULER I USE INSTEAD OF A BARE BREADTH (the ruling: `If the hamper turns too much ... name the ruler you use instead`): a breadth read off each key's outline moved with the cloak and the fox's arm over the hamper; three other rulers were tried and dropped (a fit of the hamper's colours, the height of its wooden run, the located face's height): STATED, from my tries of this morning, whose scripts are not kept: each moved more with the pose than this one.
- HOW FAR THE RULER CAN BE TRUSTED: it is proven on a picture whose answer is known (the first riding key made 0.90, 0.95, 1.05 and 1.10 comes back within 0.01, or the script stops). On a redrawn key it is COARSE: every size that agrees within 0.02 of the best is its `play`, several percent wide, and it rules only where the play is no wider than twice the 3 percent. MEASURED after the rescale, of 46 keys: 30 within, 2 the cuts part, 2 off by one cut alone, 4 not ruled, 8 not measured (the death's four, `entry-1`, `entry-2`, `escape-2`, `headoff-3`: the hamper turned, thrown clear or hidden).
- THE RESCALE AT THE CUT (`keys.json`, `rescale`; PICK, mine, because the ruler is coarse: a key is rescaled only where TWO measures call it off on the same side): `gore-tell-3` by 0.928 (both cuts of the ruler: 1.070 and 1.085); `rider-rest-2` by 0.95 and `rider-knife-tell-1` by 1.045 (the ruler's mean, 1.062 and 0.955, and the cut's own fit of the chest, `keys/fit-<sheet>.json`: 1.043 and 0.960 of the sheet's middle). A rider's key is rescaled about the middle of its lowest line, a baked key keeps its ground line and middle column. `ruler.py --check` stops if a rescaled key is still off; all three read within afterwards. NOT rescaled, named: `rider-caltrop-recovery-2` and `-3` (117.8 and 117.2 px), `rider-knife-tell-2` (115.9 px), `headoff-2` (98.4 px, the boar turned to the viewer): one measure alone calls each off.
- THE PART: `part.json` is committed with this rev (the lead, 4:27 AM: not before the whole part stands). `make-part.py`: 108 frames (54 keys, 54 edges) in 18 sets, 1.85 L, 521 px, the anchor 600, 900.

## The Fox's sheets AT PLAY (asked by the giants' painter on the lead's word of Dec 6, 2026, 4:46 AM MT; his line, word for word)

The Fox's sheets AT PLAY (the game's own frames, by the giants' painter) lie under assets-src/body-la1-powder-badger/proof/: 'The Fox of the Plunder Riders at play from the committed pack' (t51-packed.json), '... at play, gored' (play-sheet-fox-gored.json), '... at play, spilled' (play-sheet-fox-spilled.json); agent/world-giants 5a1a374422a42060bf5ba99b162247700594b6de.

STATED by him, not measured here: none of those sheets nor that sha was opened by me.

## The prompts, whole

### `original/t1_move.png`

```
Image 1 is the character to draw, the Fox Plunder-Rider: a red fox with a white muzzle and pointed ears, in a teal hooded cloak flecked with small gold marks, the hood up over its head, gold-trimmed armour with a golden shoulder plate, brown leather gloves and boots, riding astride a big tusked brown wild boar. The boar has shaggy dark brown bristles, two large pale tusks, a pink snout, small amber eyes and a studded brown leather harness with reins that the fox holds in its forward hand. Strapped on the boar's back behind the fox is one iron-bound wooden treasure chest, its lid open, heaped with gold coins, two jewelled gold crowns, one gold goblet and coloured gems. The fox's bushy orange tail with a white tip streams out behind, under the chest. Image 2 is the approved style sheet it comes from (it is the right-hand figure of the three): match its hand-painted medieval fantasy game-sprite style exactly, the same dark outline, the same chunky painterly brush texture, the same colours and the same soft top-left light.

Draw one wide landscape sprite sheet holding exactly 5 full figures of this one same fox-on-boar in a single horizontal row, evenly spaced, with wide clear empty space between them so that no figure touches or overlaps another (the tusks of one never reach the tail or the coins of the next), and with a wide empty margin at the left edge and at the right edge of the picture: nothing is cut off by the picture's edge. WHAT MUST NOT CHANGE from figure to figure: it is one fox on one boar at one scale, the same boar size, the same fox size against the boar, the same heads, the same teal hooded cloak, gold armour, gloves, harness, tusks and colours as image 1; there is only one chest, exactly the chest of image 1 and exactly as big against the boar (as long as the boar's back from its shoulders to its rump, as tall as the fox's body), with the same heap of coins, the two crowns, the goblet and the gems; the fox always sits astride the boar's shoulders in front of the chest; everything faces right in the same three-quarter side view as image 1. All figures stand over one invisible horizontal ground line, and the boar's back is at the same height above it in every figure. Fully transparent background. No ground, no floor, no cast shadow, no dust, no dirt clods, no motion lines, no speed streaks, no glow, no sparkle stars, no breath cloud, no blood, no text, no letters, no numbers, no labels, no frames, no borders.

Figure 1 is the exact pose of image 1, copied unchanged (the reference pose). Figures 2 to 5 are the four keys of the boar's gallop, a heavy fast run, so that the four keys played in a loop read as galloping. The fox rides low and forward in all four, both hands on the reins, looking ahead to the right, moving a little with the boar:
2. Gathered: all four of the boar's legs are bunched under its belly, the fore hooves and the hind hooves almost meeting under the middle of the body, all four off the ground by a little; the back is arched upward, the head is low. The fox is lifted a little out of the saddle; the cloak and the tail lift.
3. Hind push: both hind hooves are planted on the ground line under the rump, the hind legs bent and driving; the chest and the head rise, both forelegs lifted and reaching forward, off the ground. The fox leans forward over the boar's neck; the cloak and the tail stream straight back.
4. Stretched flight: the boar at its longest, all four hooves off the ground, both forelegs stretched far forward and both hind legs stretched far back, the body level and long. The fox is flat over the boar's neck; the cloak and the tail stream straight back, level.
5. Fore landing: both fore hooves are planted on the ground line under the chest, the forelegs straight and taking the weight, the head dipping; both hind legs swing forward under the belly, off the ground, the rump high. The fox sits back a little; the cloak and the tail drop and the chest's heap jolts.

The coins: in every figure exactly two or three small gold coins tumble in the air close behind the chest, as in image 1, never more, never a stream, never a coin on the ground. The cloak's hem and the fox's tail are soft and stream behind as each figure says.

COLOUR RULE: no magenta, pink, rose or crimson anywhere on the figure but the boar's own snout; warm glows are amber, orange or gold.
```

### `original/t1_rest.png`

```
Image 1 is the character to draw, the Fox Plunder-Rider: a red fox with a white muzzle and pointed ears, in a teal hooded cloak flecked with small gold marks, the hood up over its head, gold-trimmed armour with a golden shoulder plate, brown leather gloves and boots, riding astride a big tusked brown wild boar. The boar has shaggy dark brown bristles, two large pale tusks, a pink snout, small amber eyes and a studded brown leather harness with reins that the fox holds in its forward hand. Strapped on the boar's back behind the fox is one iron-bound wooden treasure chest, its lid open, heaped with gold coins, two jewelled gold crowns, one gold goblet and coloured gems. The fox's bushy orange tail with a white tip streams out behind, under the chest. Image 2 is the approved style sheet it comes from (it is the right-hand figure of the three): match its hand-painted medieval fantasy game-sprite style exactly, the same dark outline, the same chunky painterly brush texture, the same colours and the same soft top-left light.

Draw one wide landscape sprite sheet holding exactly 4 full figures of this one same fox-on-boar in a single horizontal row, evenly spaced, with wide clear empty space between them so that no figure touches or overlaps another (the tusks of one never reach the tail or the coins of the next), and with a wide empty margin at the left edge and at the right edge of the picture: nothing is cut off by the picture's edge. WHAT MUST NOT CHANGE from figure to figure: it is one fox on one boar at one scale, the same boar size, the same fox size against the boar, the same heads, the same teal hooded cloak, gold armour, gloves, harness, tusks and colours as image 1; there is only one chest, exactly the chest of image 1 and exactly as big against the boar (as long as the boar's back from its shoulders to its rump, as tall as the fox's body), with the same heap of coins, the two crowns, the goblet and the gems; the fox always sits astride the boar's shoulders in front of the chest; everything faces right in the same three-quarter side view as image 1. All figures stand over one invisible horizontal ground line, and the boar's back is at the same height above it in every figure. Fully transparent background. No ground, no floor, no cast shadow, no dust, no dirt clods, no motion lines, no speed streaks, no glow, no sparkle stars, no breath cloud, no blood, no text, no letters, no numbers, no labels, no frames, no borders.

Figure 1 is the exact pose of image 1, copied unchanged (the reference pose). Figures 2 to 4 are three poses of the same fox-on-boar:
2. Glancing back, at the run: the boar runs exactly as in image 1, in the same stretched stride. The fox twists its head and shoulders round to look back over its rear shoulder, to the left, with a sly grin, its ears pricked, one hand still on the reins; its face is turned toward the chest and the viewer sees the muzzle in profile pointing left.
3. Adjusting the chest, at the run: the boar runs exactly as in image 1, in the same stretched stride. The fox reaches back with its rear arm and presses its gloved hand flat on the lid's edge of the chest to steady it, glancing down at the heap, the other hand on the reins.
4. Halted and blowing: the boar has skidded to a halt and stands still on all four hooves, the four legs braced a little apart and all four hooves on the ground line, the head low, the mouth open, the flanks heaving. The fox sits upright in the saddle and looks back over its shoulder to the left with its ears pressed flat back against its head, the eyes wide; the tail hangs down behind, the cloak hangs straight.

The coins: in every figure exactly two or three small gold coins tumble in the air close behind the chest, as in image 1, never more, never a stream, never a coin on the ground. The cloak's hem and the fox's tail are soft and stream behind as each figure says.

COLOUR RULE: no magenta, pink, rose or crimson anywhere on the figure but the boar's own snout; warm glows are amber, orange or gold.
```

### `original/t2_move.png`

```
Image 1 is the character to draw, the Fox Plunder-Rider: a red fox with a white muzzle and pointed ears, in a teal hooded cloak flecked with small gold marks, the hood up over its head, gold-trimmed armour with a golden shoulder plate, brown leather gloves and boots, riding astride a big tusked brown wild boar. The boar has shaggy dark brown bristles, two large pale tusks, a pink snout, small amber eyes and a studded brown leather harness with reins that the fox holds in its forward hand. Strapped on the boar's back behind the fox is one iron-bound wooden treasure chest, its lid open, heaped with gold coins, two jewelled gold crowns, one gold goblet and coloured gems. The fox's bushy orange tail with a white tip streams out behind, under the chest. Image 2 is the approved style sheet it comes from (it is the right-hand figure of the three): match its hand-painted medieval fantasy game-sprite style exactly, the same dark outline, the same chunky painterly brush texture, the same colours and the same soft top-left light. Image 3 is the same fox-on-boar once more, already redrawn for its gallop sheet in the stretched flight: match image 3's exact painting of the boar, the fox, the cloak, the chest and its heap, its size of each against the other, its outline and its colours.

Draw one wide landscape sprite sheet holding exactly 5 full figures of this one same fox-on-boar in a single horizontal row, evenly spaced, with wide clear empty space between them so that no figure touches or overlaps another (the tusks of one never reach the tail or the coins of the next), and with a wide empty margin at the left edge and at the right edge of the picture: nothing is cut off by the picture's edge. WHAT MUST NOT CHANGE from figure to figure: it is one fox on one boar at one scale, the same boar size, the same fox size against the boar, the same heads, the same teal hooded cloak, gold armour, gloves, harness, tusks and colours as image 1; there is only one chest, exactly the chest of image 1 and exactly as big against the boar (as long as the boar's back from its shoulders to its rump, as tall as the fox's body), with the same heap of coins, the two crowns, the goblet and the gems; the fox always sits astride the boar's shoulders in front of the chest; everything faces right in the same three-quarter side view as image 1. All figures stand over one invisible horizontal ground line, and the boar's back is at the same height above it in every figure. Fully transparent background. No ground, no floor, no cast shadow, no dust, no dirt clods, no motion lines, no speed streaks, no glow, no sparkle stars, no breath cloud, no blood, no text, no letters, no numbers, no labels, no frames, no borders.

Figure 1 is the exact pose of image 1, copied unchanged (the reference pose). Figures 2 to 5 are the four keys of the boar's gallop, a heavy fast run, so that the four keys played in a loop read as galloping. In NO figure does the boar stand on four legs: in every figure at least two hooves are high off the ground. The fox rides low and forward in all four, both hands on the reins, looking ahead to the right, moving a little with the boar:
2. Gathered: all four of the boar's legs are bunched under its belly, the fore hooves and the hind hooves almost meeting under the middle of the body, all four off the ground by a little; the back is arched upward, the head is low. The fox is lifted a little out of the saddle; the cloak and the tail lift.
3. Hind push, the front half in the air: ONLY the two hind hooves touch the ground line, planted under the rump with the hind legs bent and driving. The whole front half of the boar is raised: the chest and the head are tilted upward, and BOTH forelegs are folded up high against the chest with the knees bent sharply and the fore hooves tucked under the breast, far above the ground, as a horse lifts its forelegs when it jumps. The body slopes up from the rump to the head. The fox leans forward over the boar's neck; the cloak and the tail stream straight back.
4. Stretched flight, exactly as image 3: the boar at its longest, all four hooves off the ground, both forelegs stretched far forward and both hind legs stretched far back, the body level and long. The fox is flat over the boar's neck; the cloak and the tail stream straight back, level.
5. Fore landing, the rear half in the air: ONLY the two fore hooves touch the ground line, planted under the chest with the forelegs straight and taking the weight, the head dipping low. The rump is high and BOTH hind legs are folded up under the belly with the hind hooves far above the ground, swinging forward. The body slopes down from the rump to the head. The fox sits back a little; the cloak and the tail drop and the chest's heap jolts.

The coins: in every figure exactly two or three small gold coins tumble in the air close behind the chest, as in image 1, never more, never a stream, never a coin on the ground. The cloak's hem and the fox's tail are soft and stream behind as each figure says.

COLOUR RULE: no magenta, pink, rose or crimson anywhere on the figure but the boar's own snout; warm glows are amber, orange or gold.
```

### `original/t3_move.png`

```
Image 1 is the character to draw, the Fox Plunder-Rider: a red fox with a white muzzle and pointed ears, in a teal hooded cloak flecked with small gold marks, the hood up over its head, gold-trimmed armour with a golden shoulder plate, brown leather gloves and boots, riding astride a big tusked brown wild boar. The boar has shaggy dark brown bristles, two large pale tusks, a pink snout, small amber eyes and a studded brown leather harness with reins that the fox holds in its forward hand. Strapped on the boar's back behind the fox is one iron-bound wooden treasure chest, its lid open, heaped with gold coins, two jewelled gold crowns, one gold goblet and coloured gems. The fox's bushy orange tail with a white tip streams out behind, under the chest. Image 2 is the approved style sheet it comes from (it is the right-hand figure of the three): match its hand-painted medieval fantasy game-sprite style exactly, the same dark outline, the same chunky painterly brush texture, the same colours and the same soft top-left light. Image 3 is the same fox-on-boar once more, already redrawn for its gallop sheet in the stretched flight: match image 3's exact painting of the boar, the fox, the cloak, the chest and its heap, its size of each against the other, its outline and its colours.

Draw one wide landscape sprite sheet holding exactly 5 full figures of this one same fox-on-boar in a single horizontal row, evenly spaced, with wide clear empty space between them so that no figure touches or overlaps another (the tusks of one never reach the tail or the coins of the next), and with a wide empty margin at the left edge and at the right edge of the picture: nothing is cut off by the picture's edge. WHAT MUST NOT CHANGE from figure to figure: it is one fox on one boar at one scale, the same boar size, the same fox size against the boar, the same heads, the same teal hooded cloak, gold armour, gloves, harness, tusks and colours as image 1; there is only one chest, exactly the chest of image 1 and exactly as big against the boar (as long as the boar's back from its shoulders to its rump, as tall as the fox's body), with the same heap of coins, the two crowns, the goblet and the gems; the fox always sits astride the boar's shoulders in front of the chest; everything faces right in the same three-quarter side view as image 1. All figures stand over one invisible horizontal ground line, and the boar's back is at the same height above it in every figure. Fully transparent background. No ground, no floor, no cast shadow, no dust, no dirt clods, no motion lines, no speed streaks, no glow, no sparkle stars, no breath cloud, no blood, no text, no letters, no numbers, no labels, no frames, no borders.

Figure 1 is the exact pose of IMAGE 1, copied unchanged (the reference pose of image 1: the forelegs tucked forward and down, the hind legs trailing; it is NOT the pose of image 3). Figures 2 to 5 are the four keys of the boar's gallop, a heavy fast run, so that the four keys played in a loop read as galloping. In NO figure does the boar stand on four legs. In every figure the boar's whole head, with its snout, both tusks and its eye, is in clear sight at the front, never hidden behind a leg. The fox rides low and forward in all four, both hands on the reins, looking ahead to the right, moving a little with the boar:
2. Gathered: all four of the boar's legs are bunched under its belly, the fore hooves and the hind hooves almost meeting under the middle of the body, all four off the ground by a little; the back is arched upward, the head is low. The fox is lifted a little out of the saddle; the cloak and the tail lift.
3. Hind push: almost the stretched flight of image 3, but the two hind hooves are ON the ground line, planted behind the rump, the hind legs bent and driving the body forward. Both forelegs reach forward and a little upward, straight, with the fore hooves a short way off the ground. The body slopes up only slightly from the rump to the head, by about fifteen degrees; it does not rear. The fox leans forward over the boar's neck; the cloak and the tail stream straight back.
4. Stretched flight, exactly as image 3: the boar at its longest, all four hooves off the ground, both forelegs stretched far forward and both hind legs stretched far back, the body level and long. The fox is flat over the boar's neck; the cloak and the tail stream straight back, level.
5. Fore landing, the rear half in the air: ONLY the two fore hooves touch the ground line, planted under the chest with the forelegs straight and taking the weight, the head dipping low. The rump is high and BOTH hind legs are folded up under the belly with the hind hooves far above the ground, swinging forward. The body slopes down from the rump to the head. The fox sits back a little; the cloak and the tail drop and the chest's heap jolts.

The coins: in every figure exactly two or three small gold coins tumble in the air close behind the chest, as in image 1, never more, never a stream, never a coin on the ground. The cloak's hem and the fox's tail are soft and stream behind as each figure says.

COLOUR RULE: no magenta, pink, rose or crimson anywhere on the figure but the boar's own snout; warm glows are amber, orange or gold.
```

### `original/t4_move.png`

```
Image 1 is the character to draw, the Fox Plunder-Rider: a red fox with a white muzzle and pointed ears, in a teal hooded cloak flecked with small gold marks, the hood up over its head, gold-trimmed armour with a golden shoulder plate, brown leather gloves and boots, riding astride a big tusked brown wild boar. The boar has shaggy dark brown bristles, two large pale tusks, a pink snout, small amber eyes and a studded brown leather harness with reins that the fox holds in its forward hand. Strapped on the boar's back behind the fox is one iron-bound wooden treasure chest, its lid open, heaped with gold coins, two jewelled gold crowns, one gold goblet and coloured gems. The fox's bushy orange tail with a white tip streams out behind, under the chest. Image 2 is the approved style sheet it comes from (it is the right-hand figure of the three): match its hand-painted medieval fantasy game-sprite style exactly, the same dark outline, the same chunky painterly brush texture, the same colours and the same soft top-left light.

Draw one wide landscape sprite sheet holding exactly 5 full figures of this one same fox-on-boar in a single horizontal row, evenly spaced, with wide clear empty space between them so that no figure touches or overlaps another (the tusks of one never reach the tail or the coins of the next), and with a wide empty margin at the left edge and at the right edge of the picture: nothing is cut off by the picture's edge. WHAT MUST NOT CHANGE from figure to figure: it is one fox on one boar at one scale, the same boar size, the same fox size against the boar, the same heads, the same teal hooded cloak, gold armour, gloves, harness, tusks and colours as image 1; there is only one chest, exactly the chest of image 1 and exactly as big against the boar (as long as the boar's back from its shoulders to its rump, as tall as the fox's body), with the same heap of coins, the two crowns, the goblet and the gems; the fox always sits astride the boar's shoulders in front of the chest; everything faces right in the same three-quarter side view as image 1. All figures stand over one invisible horizontal ground line, and the boar's back is at the same height above it in every figure. Fully transparent background. No ground, no floor, no cast shadow, no dust, no dirt clods, no motion lines, no speed streaks, no glow, no sparkle stars, no breath cloud, no blood, no text, no letters, no numbers, no labels, no frames, no borders.

Figure 1 is the exact pose of image 1, copied unchanged (the reference pose). Figures 2 to 5 are the four keys of the boar's gallop, a heavy fast run, so that the four keys played in a loop read as galloping. ONLY THE BOAR'S FOUR LEGS AND THE TILT OF ITS TRUNK CHANGE between the figures. THE WHOLE UPPER HALF IS IMAGE 1 UNCHANGED IN EVERY FIGURE: the fox sits exactly as upright and exactly as large as in image 1, the hood up around its head with the ears through it, the muzzle pointing right, the forward hand on the reins; the teal cloak hangs down over the boar's flank as far as in image 1 and is as large as in image 1; the chest is as large as in image 1 and stands as high; the top of the chest's heap is as far above the boar's back as in image 1. The boar's head, tusks and shaggy trunk are as big and as deep as in image 1; the trunk is never thinner or longer than in image 1, except in the stretched flight where it is a little longer. In NO figure does the boar stand on four legs. In every figure the boar's whole head, with its snout, both tusks and its eye, is in clear sight at the front:
2. Gathered: all four of the boar's legs are bunched under its belly, the fore hooves and the hind hooves almost meeting under the middle of the body, all four off the ground by a little; the back is arched a little. The cloak's hem and the tail lift a little.
3. Hind push: the two hind hooves are ON the ground line, planted behind the rump, the hind legs bent and driving the body forward. Both forelegs reach forward and a little upward, straight, with the fore hooves a short way off the ground. The trunk slopes up only slightly from the rump to the head, by about ten degrees; it does not rear. The cloak's hem and the tail stream back.
4. Stretched flight: all four hooves off the ground, both forelegs stretched far forward and both hind legs stretched far back, the trunk level. The cloak's hem and the tail stream straight back, level.
5. Fore landing: ONLY the two fore hooves touch the ground line, planted under the chest with the forelegs straight and taking the weight, the head dipping a little. The rump is a little high and BOTH hind legs are folded up under the belly with the hind hooves well above the ground, swinging forward. The cloak's hem and the tail drop.

The coins: in every figure exactly two or three small gold coins tumble in the air close behind the chest, as in image 1, never more, never a stream, never a coin on the ground. The cloak's hem and the fox's tail are soft and stream behind as each figure says.

COLOUR RULE: no magenta, pink, rose or crimson anywhere on the figure but the boar's own snout; warm glows are amber, orange or gold.
```

### `original/t1_boar.png`

```
Image 1 is a sprite sheet of five figures in one row on a transparent background: a fox in a teal cloak riding a big tusked brown wild boar with a treasure chest strapped on the boar's back, in five keys of the boar's gallop.

Redraw this same sheet, figure for figure. Each of the five boars stays exactly where it is in the picture and exactly as large, with exactly the same head, tusks, snout, eye, shaggy trunk, tail, studded leather harness and breast strap, and with its four legs in exactly the pose they have in that figure of image 1: do not change a leg, do not change the tilt of the trunk, do not change the size.

ONE THING CHANGES: THE RIDER AND THE LOAD ARE GONE. In every figure remove the fox, its teal cloak, its orange tail, the treasure chest, the crowns, the goblet, the gems and every coin. Nothing of them is left: no hand, no boot, no cloth, no strap of the chest, no coin.

Where they were, paint what they hid: the boar's own back, one unbroken line of shaggy dark brown bristles along the spine from the shoulders to the rump, at the height the back has in image 1 under the fox and under the chest, painted like the rest of the boar's hide. On the middle of the back lies a LOW EMPTY SADDLE: a flat brown leather saddle with a studded edge over a dark red saddle cloth, lying close on the back and no thicker than the boar's ear is long, held by a girth strap round the belly. The reins lie slack along the boar's neck from the bit to the front of the saddle. Nothing else stands on the boar's back.

THE GROUND LINE: the planted hooves of figure 2 (the two hind hooves), of figure 4 and of figure 5 (the two fore hooves) all touch one same invisible horizontal line. In figure 2 the two hind legs reach down to that line, as long and as far down as the forelegs reach in figure 4; the boar's trunk in figure 2 stays as high as it is in image 1.

Keep the hand-painted medieval fantasy game-sprite style of image 1 exactly: the same dark outline, the same chunky painterly brush texture, the same colours, the same soft top-left light. Wide clear empty space between the figures; nothing is cut off by the picture's edge.

Fully transparent background. No ground, no floor, no cast shadow, no dust, no dirt clods, no motion lines, no speed streaks, no glow, no sparkle stars, no breath cloud, no blood, no text, no letters, no numbers, no labels, no frames, no borders.

COLOUR RULE: no magenta, pink, rose or crimson anywhere on the figure but the boar's own snout; warm glows are amber, orange or gold.
```

### `original/t1_rider.png`

```
Image 1 is the character to draw, the Fox Plunder-Rider: a red fox with a white muzzle and pointed ears, in a teal hooded cloak flecked with small gold marks, the hood up over its head, gold-trimmed armour with a golden shoulder plate, brown leather gloves and boots, riding astride a big tusked brown wild boar. The boar has shaggy dark brown bristles, two large pale tusks, a pink snout, small amber eyes and a studded brown leather harness with reins that the fox holds in its forward hand. Strapped on the boar's back behind the fox is one iron-bound wooden treasure chest, its lid open, heaped with gold coins, two jewelled gold crowns, one gold goblet and coloured gems. The fox's bushy orange tail with a white tip streams out behind, under the chest. Image 2 is the approved style sheet it comes from (it is the right-hand figure of the three): match its hand-painted medieval fantasy game-sprite style exactly, the same dark outline, the same chunky painterly brush texture, the same colours and the same soft top-left light.

Draw one wide landscape sprite sheet holding exactly 5 figures in a single horizontal row, evenly spaced, with wide clear empty space between them and a wide empty margin at the left and right edges: nothing is cut off by the picture's edge. EVERY FIGURE IS THE RIDER AND ITS LOAD ALONE, WITHOUT THE BOAR. The boar is entirely left out of every figure: no boar, no head, no tusks, no bristles, no legs, no hooves, no harness, no reins, no saddle.

WHAT EVERY FIGURE HOLDS, exactly as large and exactly as placed against each other as in image 1: the fox sitting astride as it sits on the boar in image 1, its near leg bent with the knee forward and the boot hanging down at the bottom of the figure; the teal hooded cloak with the hood up and the ears through it, draped from its shoulders down over its back; directly behind the fox and touching its back, the one iron-bound wooden treasure chest of image 1 with its lid open and its heap of gold coins, the two jewelled crowns, the goblet and the gems, as large against the fox as in image 1 and at the same height against the fox as in image 1, hanging in the air where the boar's back carried it; and under the chest the fox's bushy orange tail with its white tip, streaming out behind to the left. Where the boar was, the fox's seat, the cloak's hem and the chest's bottom simply end in their own clean dark painted outline; nothing is painted below them but the fox's hanging boot. Everything faces right in the same three-quarter side view as image 1. The five figures are one same fox with one same chest at one same scale, and the bottoms of the five chests lie on one horizontal line.

1. The riding pose of image 1, copied unchanged without the boar (the reference pose): the fox leans forward, looking ahead to the right, both hands low in front of it closed as if gripping reins (no rein is drawn); the cloak's hem and the tail stream back.
2. The same riding pose a moment later, for a loop with figure 1: the fox exactly as in figure 1, but the cloak's hem is lifted and curled a little higher, the tail's tip is a little higher, and the heap in the chest has jolted (the goblet tilted, one crown shifted).
3. Glancing back: the fox twists its head and shoulders round to look back over its rear shoulder, to the left, with a sly grin and its ears pricked, one hand still low in front as if on the reins; the muzzle is seen in profile pointing left, over the chest.
4. Adjusting the chest: the fox reaches back with its rear arm and presses its gloved hand flat on the edge of the chest's lid to steady it, glancing down at the heap; the other hand stays low in front as if on the reins.
5. Arm cocked to throw, held: the fox has twisted round in its seat so that its chest and face are turned back to the left, looking back to the left over the treasure chest with narrowed eyes and bared teeth; its throwing arm is raised and cocked back beside its head, and three small steel throwing knives are fanned between the fingers of that gloved hand, their blades plain to see against the sky above the fox's shoulder; the other hand stays low in front as if on the reins. The knives are small: each as long as the fox's muzzle.

THE COINS: in every figure exactly three small gold coins hang in the air close behind the chest, a little higher or lower from figure to figure. Never more than three, never a stream, and no coin anywhere below the chest's bottom.

Fully transparent background. No ground, no floor, no cast shadow, no dust, no dirt clods, no motion lines, no speed streaks, no glow, no sparkle stars, no breath cloud, no blood, no text, no letters, no numbers, no labels, no frames, no borders.

COLOUR RULE: no magenta, pink, rose or crimson anywhere on the figure but the boar's own snout; warm glows are amber, orange or gold.
```

### `original/t2_boar.png`

```
Image 1 is a sprite sheet of five figures in one row: one same tusked brown wild boar with a low empty saddle, in five keys of its gallop. The thin RED horizontal line across the whole picture is a guide: it marks the ground. The fore hooves of figure 4 and of figure 5 stand on it.

Redraw this same sheet on a fully transparent background WITHOUT the red line and without the white. Figures 1, 3, 4 and 5 are copied exactly as they are: the same place in the picture, the same size, the same head, tusks, trunk, saddle, harness, tail and legs.

ONE FIGURE CHANGES, FIGURE 2 (the second from the left, the hind push): its two hind legs are drawn longer, reaching down and back, almost straight, so that BOTH HIND HOOVES STAND ON THE GUIDE LINE'S HEIGHT, exactly as low in the picture as the fore hooves of figure 4; the hind legs are thick and strong and drive the boar forward. Everything else of figure 2 stays as it is in image 1 and where it is: the head, the tusks, the trunk at the same height, the saddle, the tail, and both forelegs lifted and reaching forward off the ground. The boar does not rear and its trunk does not sink.

Keep the hand-painted medieval fantasy game-sprite style of image 1 exactly: the same dark outline, the same chunky painterly brush texture, the same colours, the same soft top-left light. Wide clear empty space between the figures; nothing is cut off by the picture's edge.

Fully transparent background. No ground, no floor, no cast shadow, no dust, no dirt clods, no motion lines, no speed streaks, no glow, no sparkle stars, no breath cloud, no blood, no text, no letters, no numbers, no labels, no frames, no borders. No red line.

COLOUR RULE: no magenta, pink, rose or crimson anywhere on the figure but the boar's own snout; warm glows are amber, orange or gold.
```

### `original/t1_between.png`

```
Image 1 is a sprite sheet of four figures in one row on a transparent background: one same big tusked brown wild boar with a low empty saddle, in the four keys of its gallop, left to right: figure 1 gathered in the air (all four legs bunched under the belly), figure 2 the hind push (both hind hooves on the ground, the forelegs lifted), figure 3 the stretched flight (the forelegs far forward, the hind legs far back, all off the ground), figure 4 the fore landing (both fore hooves on the ground, the hind legs swinging forward).

Redraw this same sheet, figure for figure. Each of the four boars stays exactly where it is in the picture and exactly as large, with exactly the same head, tusks, snout, eye, shaggy trunk, tail, saddle, saddle cloth, girth, studded leather harness and reins as in that figure of image 1: do not change the head, do not change the trunk, do not change the saddle, do not change the size.

ONLY THE BOAR'S FOUR LEGS CHANGE. In each figure the legs move on to where they are ONE MOMENT LATER in the gallop, halfway to the pose of the next figure of image 1:

1. Halfway from gathered to the hind push: the two hind legs unfold and reach down and forward; both hind hooves have just touched the ground FAR FORWARD, under the middle of the belly, the hind legs still bent. The two forelegs begin to lift and unfold forward, bent at the knee, off the ground.
2. Halfway from the hind push to the stretched flight: the two hind legs are almost straight and stretched FAR BACK behind the rump, the tips of both hind hooves at their last touch of the ground. The two forelegs reach forward, almost straight, off the ground.
3. Halfway from the stretched flight to the fore landing: the two forelegs come down straight and reach FAR FORWARD; both fore hooves have just touched the ground ahead of the chest, under the snout. The two hind legs still trail back behind the rump, off the ground, beginning to fold.
4. Halfway from the fore landing to gathered: the two forelegs lean FAR BACK under the belly, almost straight, the tips of both fore hooves at their last touch of the ground under the middle of the belly. The two hind legs are folded forward under the belly, off the ground, their hooves close behind the fore hooves.

The legs are as thick, as shaggy and as long as the legs of image 1, with the same dark cloven hooves. The hooves that touch the ground in the four figures touch one same invisible horizontal line.

Keep the hand-painted medieval fantasy game-sprite style of image 1 exactly: the same dark outline, the same chunky painterly brush texture, the same colours, the same soft top-left light. Wide clear empty space between the figures; nothing is cut off by the picture's edge.

Fully transparent background. No ground, no floor, no cast shadow, no dust, no dirt clods, no motion lines, no speed streaks, no glow, no sparkle stars, no breath cloud, no blood, no text, no letters, no numbers, no labels, no frames, no borders.

COLOUR RULE: no magenta, pink, rose or crimson anywhere on the figure but the boar's own snout; warm glows are amber, orange or gold.
```

### `original/t1_caltrop.png`

```
Image 1 is a sprite sheet of five figures in one row on a transparent background: one same red fox in a teal hooded cloak and gold-trimmed armour, sitting astride with no mount under it, and directly behind it its open iron-bound wooden treasure chest heaped with gold coins, two crowns, a goblet and gems; the fox's bushy orange tail with its white tip streams out to the left under the chest, and two small gold coins hang in the air behind the chest.

Redraw this same sheet with exactly five figures in one row, each where a figure of image 1 stands and exactly as large. In every figure these stay exactly as image 1 paints them: the fox's head, white muzzle, ears and hood, the teal cloak with its gold flecks, the golden shoulder plate and armour, the brown gloves, the bent near leg with the knee forward and the boot hanging down, the chest with its same heap, the tail, the two coins behind the chest, the dark outline, the colours and the brushwork. The bottoms of the five chests stay on one horizontal line. There is no boar, no saddle and no rein anywhere; under the fox's seat and the chest's bottom there is nothing but the fox's hanging boot and, in this sheet, ONE NEW THING: a small sack.

THE SACK, the same in every figure that has it: one small bulging sack of pale tan burlap tied at its neck with a dark cord, as big as the fox's head, hanging by its cord from the front near corner of the chest, close behind the fox's hip, its belly hanging down below the chest's bottom beside the fox's thigh. It is plain to see against the chest and the cloak.

ONLY THE FOX'S HEAD, SHOULDERS AND TWO ARMS CHANGE from figure to figure, and what its hands hold. The five figures are five moments of one act, left to right: the fox slits the sack to spill caltrops behind it.

1. Reaching back to the sack: the fox turns its head down and back toward the sack and reaches its rear arm back and down, the gloved hand closing on the sack's neck. Its forward hand stays low in front, closed as if on reins (no rein is drawn).
2. Drawing the knife: the rear hand grips the sack's neck; the forward hand has come across the fox's body and draws a short knife with a HOOKED, curved blade of bright polished steel from a dark sheath at its belt, the blade half out of the sheath. The fox looks at the sack.
3. The knife held at the sack, a held pose: the rear hand holds the sack out a little from the chest by its neck; the other hand holds the hooked knife with its bright curved blade laid against the sack's belly, the hooked tip at the burlap, not yet cutting. The fox looks back over its rear shoulder to the left with a sly grin and narrowed eyes, ears pricked. The blade is bright silver-white with a hard white highlight and a dark outline, plain to see against the tan sack.
4. The slit: the knife has ripped downward and is held low, just under the sack; the sack's belly gapes open in one long dark slit and a short thick spill of small grey iron caltrops (little four-spiked iron stars with pale glints, eight to ten of them) pours out of the slit and falls down and back to the left, in the air under the sack. The spill is short: its lowest caltrop is no lower than the sole of the fox's hanging boot. The fox bares its teeth in a grin, looking back to the left.
5. Sheathing the knife: the sack hangs empty, flat and limp from its cord, its slit open, no caltrop left; the fox faces forward again to the right and pushes the hooked knife back into the sheath at its belt with its forward hand, the blade half in; the rear hand comes forward, low.

Keep the hand-painted medieval fantasy game-sprite style of image 1 exactly: the same dark outline, the same chunky painterly brush texture, the same colours, the same soft top-left light. Wide clear empty space between the figures and a wide empty margin at the left and right edges: nothing is cut off by the picture's edge, and no figure touches another.

Fully transparent background. No ground, no floor, no cast shadow, no dust, no motion lines, no speed streaks, no glow, no sparkle stars, no blood, no text, no letters, no numbers, no labels, no frames, no borders.

COLOUR RULE: no magenta, pink, rose or crimson anywhere; warm glows are amber, orange or gold.
```

### `original/t1_knife.png`

```
Image 1 is a sprite sheet of five figures in one row on a transparent background: one same red fox in a teal hooded cloak and gold-trimmed armour, sitting astride with no mount under it, and directly behind it its open iron-bound wooden treasure chest heaped with gold coins, two crowns, a goblet and gems; the fox's bushy orange tail with its white tip streams out to the left under the chest, and two small gold coins hang in the air behind the chest.

Redraw this same sheet with exactly five figures in one row, each where a figure of image 1 stands and exactly as large. In every figure these stay exactly as image 1 paints them: the fox's head, white muzzle, ears and hood, the teal cloak with its gold flecks, the golden shoulder plate and armour, the brown gloves, the bent near leg with the knee forward and the boot hanging down, the chest with its same heap, the tail, the two coins behind the chest, the dark outline, the colours and the brushwork. The bottoms of the five chests stay on one horizontal line. There is no boar, no saddle and no rein anywhere; under the fox's seat and the chest's bottom there is nothing but the fox's hanging boot.

ONLY THE FOX'S HEAD, SHOULDERS, CHEST AND TWO ARMS CHANGE from figure to figure, and what its hands hold. The five figures are five moments of one act, left to right: the fox twists round in its seat and throws three knives backward, to the left, over its treasure chest.

THE KNIVES, the same wherever they are drawn: three throwing knives with broad leaf-shaped blades of BRIGHT POLISHED STEEL, pale silver-white with a hard white highlight down each blade and a clean dark outline round each blade, each blade as long as the fox's forearm, with a short dark grip. They are spread WIDE APART like the three ribs of an open fan, with a clear empty gap as wide as a blade between one blade and the next, so that each of the three blades is seen whole and apart, against empty background and not against the chest or the cloak. They are knives, hard and shining; they must not look like feathers, leaves or claws.

1. Twisting round: the fox has turned its shoulders and its head back to the left and looks back over the chest with narrowed eyes; its rear hand has gone to its belt at the hip and grips three knife grips there, the blades still down in a dark sheath; the forward hand stays low in front, closed as if on reins (no rein is drawn).
2. The knives fanned: the fox, twisted round to the left, holds its rear hand up in front of its own shoulder at the height of its muzzle with the three knives fanned between its gloved fingers, the three bright blades pointing up and spread wide; it looks at its target to the left, teeth bared.
3. Arm cocked, a held pose: the fox's chest and face are turned back to the left; the throwing arm is raised and bent, cocked back with the hand high above and behind its head (to the right of and above the head, over empty background), the three knives fanned in that hand, the three bright blades pointing up and to the right, spread wide with empty background between them; the other hand low in front as if on reins. Eyes narrowed on the target to the left, teeth bared.
4. The throw: the throwing arm has whipped over and is flung out straight to the left above the chest, the gloved hand open with the fingers spread, EMPTY: the knives have left it and are not drawn anywhere in this figure. The fox's shoulders follow the throw, its muzzle pointing left, mouth open in a snarl.
5. Turning forward: the fox's shoulders and head are half-way back round to the right, the head looking forward to the right, the throwing arm coming down across its body toward its front, the hand empty; the other hand low in front.

Keep the hand-painted medieval fantasy game-sprite style of image 1 exactly: the same dark outline, the same chunky painterly brush texture, the same colours, the same soft top-left light. Wide clear empty space between the figures and a wide empty margin at the left and right edges: nothing is cut off by the picture's edge, and no figure touches another.

Fully transparent background. No ground, no floor, no cast shadow, no dust, no motion lines, no speed streaks, no glow, no sparkle stars, no blood, no text, no letters, no numbers, no labels, no frames, no borders.

COLOUR RULE: no magenta, pink, rose or crimson anywhere; warm glows are amber, orange or gold.
```

### `original/t1_recover.png`

```
Image 1 is a sprite sheet of five figures in one row on a transparent background: one same red fox in a teal hooded cloak and gold-trimmed armour, sitting astride with no mount under it, and directly behind it its open iron-bound wooden treasure chest heaped with gold coins, two crowns, a goblet and gems; the fox's bushy orange tail with its white tip streams out to the left under the chest, and two small gold coins hang in the air behind the chest.

Redraw this same sheet with exactly five figures in one row, each where a figure of image 1 stands and exactly as large. In every figure these stay exactly as image 1 paints them: the fox's head, white muzzle, ears and hood, the teal cloak with its gold flecks, the golden shoulder plate and armour, the brown gloves, the bent near leg with the knee forward and the boot hanging down, the chest with its same heap, the tail, the two coins behind the chest, the dark outline, the colours and the brushwork. The bottoms of the five chests stay on one horizontal line. There is no boar, no saddle and no rein anywhere; under the fox's seat and the chest's bottom there is nothing but the fox's hanging boot.

ONLY THE FOX'S HEAD, SHOULDERS AND TWO ARMS CHANGE from figure to figure, and in figure 5 the cloak's hem and the tail's tip. The fox faces forward, to the right, in all five; it holds nothing in its hands; there is no sack and no knife.

1. Looking ahead: the fox sits upright and looks straight ahead to the right with its ears pricked forward, both hands low in front of it, closed as if on reins (no rein is drawn).
2. Urging on: the fox leans far forward and low, its forward arm thrown out ahead and pointing forward to the right, its rear hand raised behind it, open, about to slap down; its mouth open in a yip, ears forward.
3. Grabbing the reins: the fox leans forward and reaches both arms down and forward, both gloved hands just closing into fists low in front of its knee as if catching reins (no rein is drawn); it looks down at its hands.
4. Leaning into the run: the fox is crouched low and far forward over where the boar's neck would be, its head down and thrust forward, ears laid flat back along the hood, elbows tucked in, both fists low in front.
5. The riding pose half-way between figure 1 and figure 2 of image 1, for a loop with them: the fox exactly as in figure 1 of image 1, leaning forward and looking ahead, both hands low in front; the cloak's hem and the tail's tip are lifted exactly half as far as figure 2 of image 1 lifts them, and the heap in the chest sits half-way between the two.

Keep the hand-painted medieval fantasy game-sprite style of image 1 exactly: the same dark outline, the same chunky painterly brush texture, the same colours, the same soft top-left light. Wide clear empty space between the figures and a wide empty margin at the left and right edges: nothing is cut off by the picture's edge, and no figure touches another.

Fully transparent background. No ground, no floor, no cast shadow, no dust, no motion lines, no speed streaks, no glow, no sparkle stars, no blood, no text, no letters, no numbers, no labels, no frames, no borders.

COLOUR RULE: no magenta, pink, rose or crimson anywhere; warm glows are amber, orange or gold.
```

### `original/t1_oneknife.png`

```
Image 1 is a sprite sheet of five figures in one row on a transparent background: one same red fox in a teal hooded cloak and gold-trimmed armour, sitting astride with no mount under it, its open iron-bound treasure chest heaped with gold directly behind it, its bushy tail streaming to the left under the chest and small gold coins in the air behind the chest. The five figures are five moments of one act: the fox twists round and throws knives backward. In figure 2 it holds three thin knives fanned in front of its chest; in figure 3 its arm is cocked high with three thin knives fanned in its raised hand.

Redraw this same sheet with exactly five figures in one row. Each figure stays exactly where it is in image 1 and exactly as large, and everything in it stays exactly as image 1 paints it: the fox's head and where it looks, the hood, the cloak, the armour, both arms and where each hand is, the bent leg and the boot, the chest and its heap, the tail, the coins, the dark outline, the colours and the brushwork. Figures 1, 4 and 5 are redrawn with no change at all.

THE ONLY CHANGE, in figures 2 and 3: where the hand holds three thin knives, it now holds ONE BIG THROWING KNIFE instead, and no other knife. The one knife: a single broad, heavy, leaf-shaped dagger blade of BRIGHT POLISHED STEEL, pale silver-white all over with a hard white highlight down its middle and a clean dark outline round it, with a short dark grip in the fox's gloved fist and a small gold cross-guard. The blade is as long as the fox's whole head from chin to ear tip and as wide at its widest as the fox's muzzle: a big, plain, unmistakable knife, far broader than the thin knives of image 1.
In figure 2 the fox holds the one knife upright in front of its shoulder, the broad blade pointing straight up, standing clear above the fox's glove against the empty background beside its head, not against the chest.
In figure 3 the one knife is in the raised, cocked hand high above the head: the broad blade points up and to the right, the whole blade against empty background, well clear of the fox's ears and of the goblet on the chest.
It is one knife, hard and shining; it must not look like a feather, a leaf, a claw or a sword.

Keep the hand-painted medieval fantasy game-sprite style of image 1 exactly: the same dark outline, the same chunky painterly brush texture, the same colours, the same soft top-left light. Wide clear empty space between the figures and a wide empty margin at the left and right edges: nothing is cut off by the picture's edge, and no figure touches another.

Fully transparent background. No ground, no floor, no cast shadow, no dust, no motion lines, no speed streaks, no glow, no sparkle stars, no blood, no text, no letters, no numbers, no labels, no frames, no borders.

COLOUR RULE: no magenta, pink, rose or crimson anywhere; warm glows are amber, orange or gold.
```

### `original/t1_ride.png`

```
Image 1 is a sprite sheet of five figures in one row on a transparent background: one same red fox in a teal cloak and gold-trimmed armour, its hood down behind its head and both ears showing, sitting astride with no mount under it, and directly behind it its open iron-bound wooden treasure chest heaped with gold coins, two crowns, a goblet and gems; the fox's bushy orange tail with its white tip streams out to the left under the chest, and two small gold coins hang in the air behind the chest. Figure 1 of image 1 is the fox riding with the cloak's hem and the tail hanging LOW. Figure 2 of image 1 is the same fox riding with the cloak's hem and the tail swung UP a little.

Draw a new sheet with exactly five figures in one row, evenly spaced, all five exactly as large as figure 1 of image 1. ALL FIVE FIGURES ARE THE SAME RIDING FOX IN THE SAME POSE, the pose of figure 1 of image 1, as if traced from it five times: the same head looking forward to the right, the hood down, both ears up, the same white muzzle and narrowed eyes, the same shoulders, the same golden shoulder plate, the same two arms with both gloved fists held low in front as if on reins (no rein is drawn), the same bent near leg with the knee forward and the boot hanging down, the same chest with exactly the same heap, crowns and goblet on it. None of that moves or changes at all from figure to figure: no head turn, no arm movement, no lean.

THE ONLY THING THAT DIFFERS between the five figures is how far three soft things have swung, in five small even steps of one smooth swing, as a cloak and a tail swing on a galloping rider:
- the lower hem of the teal cloak behind the fox's hip,
- the bushy tail and its white tip,
- the two small gold coins in the air behind the chest.
Figure 1: all three at their LOWEST, exactly as figure 1 of image 1 paints them.
Figure 5: all three at their HIGHEST, exactly as figure 2 of image 1 paints them: the hem lifted, the tail lifted, the coins a little higher.
Figure 2: one quarter of the way from figure 1 to figure 5. Figure 3: exactly half-way. Figure 4: three quarters of the way.
The swing is small: from figure 1 to figure 5 the tail's tip rises by about the width of the fox's fist, and each step between neighbours is a quarter of that.

There is no boar, no saddle and no rein anywhere; under the fox's seat and the chest's bottom there is nothing but the fox's hanging boot. The bottoms of the five chests stay on one horizontal line.

Keep the hand-painted medieval fantasy game-sprite style of image 1 exactly: the same dark outline, the same chunky painterly brush texture, the same colours, the same soft top-left light. Wide clear empty space between the figures and a wide empty margin at the left and right edges: nothing is cut off by the picture's edge, and no figure touches another.

Fully transparent background. No ground, no floor, no cast shadow, no dust, no motion lines, no speed streaks, no glow, no sparkle stars, no blood, no text, no letters, no numbers, no labels, no frames, no borders.

COLOUR RULE: no magenta, pink, rose or crimson anywhere; warm glows are amber, orange or gold.
```

### `original/t1_gore.png`

Passed in: `passed-in/whole-five.png` alone.

```
Image 1 is a sprite sheet on a transparent background that shows the same figure five times in one row: a red fox with a white muzzle, in a teal cloak flecked with gold and gold-trimmed armour, its hood down behind its head and both ears showing, riding a big tusked shaggy brown wild boar at the gallop on a low brown leather saddle over a dark red saddle cloth; strapped on the boar's back directly behind the fox is one open iron-bound wooden treasure chest heaped with gold coins, two jewelled crowns, a gold goblet and gems; the fox's bushy orange tail with its white tip streams out to the left under the chest, and two small gold coins hang in the air behind the chest.

Redraw this sheet with exactly five figures in one row, each standing where a figure of image 1 stands, with clear empty space between them. FIGURE 1, the leftmost, STAYS EXACTLY AS IT IS IN IMAGE 1: the same place, the same size, the same pose, nothing changed.

FIGURES 2, 3, 4 AND 5 are the same fox on the same boar with the same chest, DRAWN AT EXACTLY THE SCALE OF FIGURE 1, in four new poses. In each of them these are exactly as large and painted exactly as in figure 1: the boar's head with its two pale tusks, pink snout and amber eye; the boar's deep shaggy trunk; the fox's head, white muzzle and two ears; the teal cloak; the golden shoulder plate; the chest with its same heap, as long as the boar's back from shoulder to rump. Do not draw a figure smaller to make room: every pose fits in its place. Everything faces right, in the same three-quarter side view as figure 1, unless a pose says otherwise.

THE GROUND: there is no ground drawn. Every hoof that a pose calls planted stands on one same invisible horizontal line, a little below the lowest hoof of figure 1.

THE ACT, left to right in figures 2 to 5: the boar stops dead, wheels round and lowers its tusks, then charges. In all four the fox CLINGS ON and holds no weapon.

2. Planting: the boar has stopped dead in its run. Both forelegs are planted, stiff and straight, close together under its chest; the stop throws its weight forward, so the trunk tilts down toward the head and the hindquarters lift, both hind legs bent and a little off the ground. The mouth is open. The fox is thrown forward and hauls back hard on the reins with both hands, leaning back, its ears flat; the cloak's hem and the tail swing forward.
3. Wheeling: the boar is caught in the middle of a tight turn on its planted forelegs. Its trunk is bent in a curve: the head and shoulders are turned toward the viewer and to the right, the snout pointing a little out of the picture, both tusks seen; the hindquarters skid round behind it to the left, both hind hooves planted and sliding, the hind legs spread. The fox clings low against the boar's neck with both arms, its ears flat; the cloak and the tail whip round behind.
4. Head down, ready to charge, a held pose: the boar faces right and stands on all four planted hooves, the forelegs bent and the shoulders dropped low, the hind legs coiled under the rump; the head is lowered almost to the ground line with BOTH PALE TUSKS POINTING STRAIGHT FORWARD to the right, the amber eye glaring up from under the brow, the bristles along the spine raised in a crest. The fox lies flat along the boar's neck, clinging with both hands in the bristles, its head low behind the boar's head, ears flat, grinning.
5. The charge, travelling: the boar runs flat out with its head held down below the line of its back and both pale tusks pointing straight forward to the right like two spear points; all four hooves are off the ground, the forelegs reaching forward, the hind legs stretched back, the trunk low, long and level, the bristles along the spine raised. The fox lies flat along the boar's neck, clinging with both hands, ears flat; the cloak and the tail stream straight back.

THE COINS: in every figure exactly two small gold coins hang in the air close behind the chest, as in figure 1. Never more, never a stream, and never a coin on the ground.

Keep the hand-painted medieval fantasy game-sprite style of image 1 exactly: the same dark outline, the same chunky painterly brush texture, the same colours, the same soft top-left light. Nothing is cut off by the picture's edge, and no figure touches another.

Fully transparent background. No ground, no floor, no cast shadow, no dust, no dirt clods, no skid marks, no motion lines, no speed streaks, no glow, no sparkle stars, no breath cloud, no spit, no blood, no text, no letters, no numbers, no labels, no frames, no borders. No gate, no wall, no post.

COLOUR RULE: no magenta, pink, rose or crimson anywhere but the boar's own snout and tongue; warm glows are amber, orange or gold.
```

### `original/t1_gorehit.png`

Passed in: `passed-in/whole-five.png` alone.

```
Image 1 is a sprite sheet on a transparent background that shows the same figure five times in one row: a red fox with a white muzzle, in a teal cloak flecked with gold and gold-trimmed armour, its hood down behind its head and both ears showing, riding a big tusked shaggy brown wild boar at the gallop on a low brown leather saddle over a dark red saddle cloth; strapped on the boar's back directly behind the fox is one open iron-bound wooden treasure chest heaped with gold coins, two jewelled crowns, a gold goblet and gems; the fox's bushy orange tail with its white tip streams out to the left under the chest, and two small gold coins hang in the air behind the chest.

Redraw this sheet with exactly five figures in one row, each standing where a figure of image 1 stands, with clear empty space between them. FIGURE 1, the leftmost, STAYS EXACTLY AS IT IS IN IMAGE 1: the same place, the same size, the same pose, nothing changed.

FIGURES 2, 3, 4 AND 5 are the same fox on the same boar with the same chest, DRAWN AT EXACTLY THE SCALE OF FIGURE 1, in four new poses. In each of them these are exactly as large and painted exactly as in figure 1: the boar's head with its two pale tusks, pink snout and amber eye; the boar's deep shaggy trunk; the fox's head, white muzzle and two ears; the teal cloak; the golden shoulder plate; the chest with its same heap, as long as the boar's back from shoulder to rump. Do not draw a figure smaller to make room: every pose fits in its place. Everything faces right, in the same three-quarter side view as figure 1, unless a pose says otherwise.

THE GROUND: there is no ground drawn. Every hoof that a pose calls planted stands on one same invisible horizontal line, a little below the lowest hoof of figure 1.

THE ACT, left to right in figures 2 to 5: the end of the boar's tusk charge and its slow stop. In all four the fox holds no weapon.

2. The impact: both forelegs are planted and the boar's head is tossed sharply UP and to the right, the snout high, both tusks hooking upward through the air at the top of their swing, the mouth open; the hindquarters are lifted by the stop, both hind hooves a little off the ground. The fox is thrown forward and up, half out of the saddle, holding on by the reins with both hands; the chest's heap jolts.
3. The skid after it: the boar slides with all four legs braced stiff, the forelegs out in front and the hind legs set wide, all four hooves planted, the trunk leaning back, the head coming down, the mouth open. The fox drops back into the saddle, pulling on the reins with both hands; the cloak falls.
4. Staggering: the boar takes one heavy slow step, three hooves planted and the near foreleg lifted and bent, the head hanging low, the mouth open, blowing hard, the flanks swollen. The fox sits back, one hand on the reins, the other wiping its brow, looking ahead to the right, its tongue out.
5. Coming to a stand: the boar stands on all four planted hooves, the legs braced a little apart, the head low, the mouth open. The fox sits upright and has begun to turn its head back to the left to look over its shoulder, its ears going flat; the tail hangs down behind, the cloak hangs straight.

THE COINS: in every figure exactly two small gold coins hang in the air close behind the chest, as in figure 1. Never more, never a stream, and never a coin on the ground.

Keep the hand-painted medieval fantasy game-sprite style of image 1 exactly: the same dark outline, the same chunky painterly brush texture, the same colours, the same soft top-left light. Nothing is cut off by the picture's edge, and no figure touches another.

Fully transparent background. No ground, no floor, no cast shadow, no dust, no dirt clods, no skid marks, no motion lines, no speed streaks, no glow, no sparkle stars, no breath cloud, no spit, no blood, no text, no letters, no numbers, no labels, no frames, no borders. No gate, no wall, no post.

COLOUR RULE: no magenta, pink, rose or crimson anywhere but the boar's own snout and tongue; warm glows are amber, orange or gold.
```

### `original/t1_shy.png`

Passed in: `passed-in/whole-five.png` alone.

```
Image 1 is a sprite sheet on a transparent background that shows the same figure five times in one row: a red fox with a white muzzle, in a teal cloak flecked with gold and gold-trimmed armour, its hood down behind its head and both ears showing, riding a big tusked shaggy brown wild boar at the gallop on a low brown leather saddle over a dark red saddle cloth; strapped on the boar's back directly behind the fox is one open iron-bound wooden treasure chest heaped with gold coins, two jewelled crowns, a gold goblet and gems; the fox's bushy orange tail with its white tip streams out to the left under the chest, and two small gold coins hang in the air behind the chest.

Redraw this sheet with exactly five figures in one row, each standing where a figure of image 1 stands, with clear empty space between them. FIGURE 1, the leftmost, STAYS EXACTLY AS IT IS IN IMAGE 1: the same place, the same size, the same pose, nothing changed.

FIGURES 2, 3, 4 AND 5 are the same fox on the same boar with the same chest, DRAWN AT EXACTLY THE SCALE OF FIGURE 1, in four new poses. In each of them these are exactly as large and painted exactly as in figure 1: the boar's head with its two pale tusks, pink snout and amber eye; the boar's deep shaggy trunk; the fox's head, white muzzle and two ears; the teal cloak; the golden shoulder plate; the chest with its same heap, as long as the boar's back from shoulder to rump. Do not draw a figure smaller to make room: every pose fits in its place. Everything faces right, in the same three-quarter side view as figure 1, unless a pose says otherwise.

THE GROUND: there is no ground drawn. Every hoof that a pose calls planted stands on one same invisible horizontal line, a little below the lowest hoof of figure 1.

THE ACT, left to right in figures 2 to 5: something has stepped into the boar's path and the boar shies: it rears, squeals, comes down sideways and stops. The fox holds no weapon.

2. Rearing: the boar rears up on its hind legs, both hind hooves planted, its trunk tilted up at about forty-five degrees, both forelegs lifted and pawing in the air in front of its chest, the head thrown up and back, the mouth wide open in a squeal, the eye rolling white. The fox is thrown back against the chest, one hand on the reins; the cloak and the tail hang down behind.
3. The fox clutches the chest: the boar is still reared at the top of the rear, exactly as in figure 2. The fox has let go of the reins and twisted round to throw BOTH ARMS AROUND THE CHEST to hold it on, its eyes wide and round with white showing, its ears flat, its mouth open in alarm; the chest tilts backward.
4. Landing sideways: the boar comes down hard on its forelegs, twisted toward the viewer: both fore hooves planted with the knees bent, the hindquarters skewed round behind and still in the air, the head turned away to the left as it shies from what is in front of it. The fox hangs on to the chest with one arm and the reins with the other, its body flung sideways.
5. Stopping: the boar stands on all four planted hooves with its legs splayed wide, its head swinging low, the mouth open, blowing. The fox pushes itself upright off the chest with one hand, its ears flat and its eyes still wide, looking back to the left over its shoulder.

THE COINS: figures 2 and 3, exactly three small gold coins slide off the back of the chest into the air behind it; figure 4, a loose spray of exactly six small gold coins flies up from the chest, close above it; figure 5, exactly two coins hang close behind the chest. Never a stream, and never a coin on the ground.

Keep the hand-painted medieval fantasy game-sprite style of image 1 exactly: the same dark outline, the same chunky painterly brush texture, the same colours, the same soft top-left light. Nothing is cut off by the picture's edge, and no figure touches another.

Fully transparent background. No ground, no floor, no cast shadow, no dust, no dirt clods, no skid marks, no motion lines, no speed streaks, no glow, no sparkle stars, no breath cloud, no spit, no blood, no text, no letters, no numbers, no labels, no frames, no borders. No gate, no wall, no post.

COLOUR RULE: no magenta, pink, rose or crimson anywhere but the boar's own snout and tongue; warm glows are amber, orange or gold.
```

### `original/t1_open.png`

Passed in: `passed-in/whole-five.png` alone.

```
Image 1 is a sprite sheet on a transparent background that shows the same figure five times in one row: a red fox with a white muzzle, in a teal cloak flecked with gold and gold-trimmed armour, its hood down behind its head and both ears showing, riding a big tusked shaggy brown wild boar at the gallop on a low brown leather saddle over a dark red saddle cloth; strapped on the boar's back directly behind the fox is one open iron-bound wooden treasure chest heaped with gold coins, two jewelled crowns, a gold goblet and gems; the fox's bushy orange tail with its white tip streams out to the left under the chest, and two small gold coins hang in the air behind the chest.

Redraw this sheet with exactly five figures in one row, each standing where a figure of image 1 stands, with clear empty space between them. FIGURE 1, the leftmost, STAYS EXACTLY AS IT IS IN IMAGE 1: the same place, the same size, the same pose, nothing changed.

FIGURES 2, 3, 4 AND 5 are the same fox on the same boar with the same chest, DRAWN AT EXACTLY THE SCALE OF FIGURE 1, in four new poses. In each of them these are exactly as large and painted exactly as in figure 1: the boar's head with its two pale tusks, pink snout and amber eye; the boar's deep shaggy trunk; the fox's head, white muzzle and two ears; the teal cloak; the golden shoulder plate; the chest with its same heap, as long as the boar's back from shoulder to rump. Do not draw a figure smaller to make room: every pose fits in its place. Everything faces right, in the same three-quarter side view as figure 1, unless a pose says otherwise.

THE GROUND: there is no ground drawn. Every hoof that a pose calls planted stands on one same invisible horizontal line, a little below the lowest hoof of figure 1.

Figures 2 and 3 are one standing pose at two moments of a breath; figures 4 and 5 are two moments of a flinch at the run. The fox holds no weapon.

2. Halted and blowing, breath out: the boar has skidded to a halt and stands still on all four planted hooves, the four legs braced a little apart, the head low, the mouth open, the flanks drawn in. The fox sits upright in the saddle and looks back over its shoulder to the left, its muzzle seen in profile pointing left over the chest, its ears pressed flat back against its head, the eyes wide; the tail hangs down behind, the cloak hangs straight.
3. The same pose, breath in: figure 2 again, exactly where and as it stands, as if traced, with only these changes: the boar's flanks and ribs are swollen outward and its back is a little higher, its head is lifted a little, its mouth is open wider; the fox's tail has flicked up and curls behind the chest. Hooves, legs, fox, cloak and chest are exactly as in figure 2.
4. The fox ducks: the boar gallops exactly as in figure 1, legs and all. The fox has ducked down flat behind the boar's neck, its head pulled down between its shoulders, its eyes squeezed shut, its ears flat, one arm thrown up over its head; the cloak billows up behind it.
5. The boar squeals: the boar still at the gallop with its legs as in figure 1, but its head is thrown up and back, the mouth wide open in a squeal, the eye squeezed shut, the bristles along the spine raised. The fox is still ducked low as in figure 4, peering out with one eye open.

THE COINS: in every figure exactly two small gold coins hang in the air close behind the chest, as in figure 1. Never more, never a stream, and never a coin on the ground.

Keep the hand-painted medieval fantasy game-sprite style of image 1 exactly: the same dark outline, the same chunky painterly brush texture, the same colours, the same soft top-left light. Nothing is cut off by the picture's edge, and no figure touches another.

Fully transparent background. No ground, no floor, no cast shadow, no dust, no dirt clods, no skid marks, no motion lines, no speed streaks, no glow, no sparkle stars, no breath cloud, no spit, no blood, no text, no letters, no numbers, no labels, no frames, no borders. No gate, no wall, no post.

COLOUR RULE: no magenta, pink, rose or crimson anywhere but the boar's own snout and tongue; warm glows are amber, orange or gold.
```

### `original/t1_enter.png`

Passed in: `passed-in/whole-five.png` alone.

```
Image 1 is a sprite sheet on a transparent background that shows the same figure five times in one row: a red fox with a white muzzle, in a teal cloak flecked with gold and gold-trimmed armour, its hood down behind its head and both ears showing, riding a big tusked shaggy brown wild boar at the gallop on a low brown leather saddle over a dark red saddle cloth; strapped on the boar's back directly behind the fox is one open iron-bound wooden treasure chest heaped with gold coins, two jewelled crowns, a gold goblet and gems; the fox's bushy orange tail with its white tip streams out to the left under the chest, and two small gold coins hang in the air behind the chest.

Redraw this sheet with exactly five figures in one row, each standing where a figure of image 1 stands, with clear empty space between them. FIGURE 1, the leftmost, STAYS EXACTLY AS IT IS IN IMAGE 1: the same place, the same size, the same pose, nothing changed.

FIGURES 2, 3, 4 AND 5 are the same fox on the same boar with the same chest, DRAWN AT EXACTLY THE SCALE OF FIGURE 1, in four new poses. In each of them these are exactly as large and painted exactly as in figure 1: the boar's head with its two pale tusks, pink snout and amber eye; the boar's deep shaggy trunk; the fox's head, white muzzle and two ears; the teal cloak; the golden shoulder plate; the chest with its same heap, as long as the boar's back from shoulder to rump. Do not draw a figure smaller to make room: every pose fits in its place. Everything faces right, in the same three-quarter side view as figure 1, unless a pose says otherwise.

THE GROUND: there is no ground drawn. Every hoof that a pose calls planted stands on one same invisible horizontal line, a little below the lowest hoof of figure 1.

THE ACT, left to right in figures 2 to 5: the fox and the boar burst into an arena and pull up. The fox holds no weapon.

2. Bursting in at full gallop: the boar at full stretch, all four hooves off the ground, the forelegs reaching far forward, the hind legs far back, the head low and thrust forward. The fox crouches low over the boar's neck with a wide grin; the cloak and the tail stream straight back.
3. The skid: the boar brakes hard, both forelegs stiff and braced far out in front with both fore hooves planted, its haunches dropped low and its hind legs folded under the rump, the rump almost sitting, the head thrown up and back, the mouth open. The fox is thrown forward against the boar's neck, one hand gripping the reins, the other flung back to hold the chest; the cloak and the tail swing forward.
4. The look round: the boar stands still on all four planted hooves, legs braced a little apart, head level, snorting. The fox sits upright, turns its head and shoulders to look back to the left over its shoulder, and GRINS slyly with its teeth showing, its ears pricked; the tail curls up behind.
5. Pawing the ground: the boar stands with three hooves planted and its near foreleg lifted and bent, the hoof scraping backward; its head is lowered with the tusks pointing forward and down. The fox leans forward over the boar's neck, looking ahead to the right, narrow-eyed, both hands on the reins.

THE COINS: figure 2, a loose spray of exactly six small gold coins flies up and back from the chest, close above and behind it; figures 3, 4 and 5, exactly two coins hang close behind the chest. Never a stream, and never a coin on the ground.

Keep the hand-painted medieval fantasy game-sprite style of image 1 exactly: the same dark outline, the same chunky painterly brush texture, the same colours, the same soft top-left light. Nothing is cut off by the picture's edge, and no figure touches another.

Fully transparent background. No ground, no floor, no cast shadow, no dust, no dirt clods, no skid marks, no motion lines, no speed streaks, no glow, no sparkle stars, no breath cloud, no spit, no blood, no text, no letters, no numbers, no labels, no frames, no borders. No gate, no wall, no post.

COLOUR RULE: no magenta, pink, rose or crimson anywhere but the boar's own snout and tongue; warm glows are amber, orange or gold.
```

### `original/t1_flee.png`

Passed in: `passed-in/whole-five.png` alone.

```
Image 1 is a sprite sheet on a transparent background that shows the same figure five times in one row: a red fox with a white muzzle, in a teal cloak flecked with gold and gold-trimmed armour, its hood down behind its head and both ears showing, riding a big tusked shaggy brown wild boar at the gallop on a low brown leather saddle over a dark red saddle cloth; strapped on the boar's back directly behind the fox is one open iron-bound wooden treasure chest heaped with gold coins, two jewelled crowns, a gold goblet and gems; the fox's bushy orange tail with its white tip streams out to the left under the chest, and two small gold coins hang in the air behind the chest.

Redraw this sheet with exactly five figures in one row, each standing where a figure of image 1 stands, with clear empty space between them. FIGURE 1, the leftmost, STAYS EXACTLY AS IT IS IN IMAGE 1: the same place, the same size, the same pose, nothing changed.

FIGURES 2, 3, 4 AND 5 are the same fox on the same boar with the same chest, DRAWN AT EXACTLY THE SCALE OF FIGURE 1, in four new poses. In each of them these are exactly as large and painted exactly as in figure 1: the boar's head with its two pale tusks, pink snout and amber eye; the boar's deep shaggy trunk; the fox's head, white muzzle and two ears; the teal cloak; the golden shoulder plate; the chest with its same heap, as long as the boar's back from shoulder to rump. Do not draw a figure smaller to make room: every pose fits in its place. Everything faces right, in the same three-quarter side view as figure 1, unless a pose says otherwise.

THE GROUND: there is no ground drawn. Every hoof that a pose calls planted stands on one same invisible horizontal line, a little below the lowest hoof of figure 1.

Figure 2 is the last moment of a flinch at the run; figures 3 to 5 are the fox's escape, left to right. The fox holds no weapon.

2. The coin spurt: the boar gallops exactly as in figure 1, legs and all. The chest has been jolted hard and tilts back; the fox, sitting as in figure 1, glances back at it over its shoulder with a wince, one hand reaching back to the chest's rim.
3. The fox points the way: the boar gallops exactly as in figure 1. The fox rises in the saddle and stretches its forward arm out straight ahead, POINTING to the right with one gloved finger, its mouth open in a yip, its ears pricked forward; the other hand holds the reins.
4. The full sprint: the boar runs faster than in figure 1, flat out and stretched to its longest, the trunk low and level, all four hooves off the ground, the forelegs reaching far forward and the hind legs stretched far back, the head thrust forward, the ears laid back. The fox lies low along the boar's neck, both hands on the reins; the cloak and the tail stream straight back, level.
5. Gone, waving its tail: the boar exactly as in figure 4, at the full sprint. The fox has turned round in the saddle to look back to the left, laughing with its mouth open and its eyes shut, and its bushy orange tail with the white tip is raised HIGH above the chest and curled over like a waving flag; one hand is lifted in a mocking wave beside its head, the other holds the reins.

THE COINS: figure 2, a spurt of exactly five small gold coins jumps straight up out of the chest, close above it; figures 3, 4 and 5, exactly two coins hang close behind the chest. Never a stream, and never a coin on the ground.

Keep the hand-painted medieval fantasy game-sprite style of image 1 exactly: the same dark outline, the same chunky painterly brush texture, the same colours, the same soft top-left light. Nothing is cut off by the picture's edge, and no figure touches another.

Fully transparent background. No ground, no floor, no cast shadow, no dust, no dirt clods, no skid marks, no motion lines, no speed streaks, no glow, no sparkle stars, no breath cloud, no spit, no blood, no text, no letters, no numbers, no labels, no frames, no borders. No gate, no wall, no post.

COLOUR RULE: no magenta, pink, rose or crimson anywhere but the boar's own snout and tongue; warm glows are amber, orange or gold.
```

### `original/t1_fall.png`

Passed in: `passed-in/whole-five.png` alone.

```
Image 1 is a sprite sheet on a transparent background that shows the same figure five times in one row: a red fox with a white muzzle, in a teal cloak flecked with gold and gold-trimmed armour, its hood down behind its head and both ears showing, riding a big tusked shaggy brown wild boar at the gallop on a low brown leather saddle over a dark red saddle cloth; strapped on the boar's back directly behind the fox is one open iron-bound wooden treasure chest heaped with gold coins, two jewelled crowns, a gold goblet and gems; the fox's bushy orange tail with its white tip streams out to the left under the chest, and two small gold coins hang in the air behind the chest.

Redraw this sheet with exactly five figures in one row, each standing where a figure of image 1 stands, with clear empty space between them. FIGURE 1, the leftmost, STAYS EXACTLY AS IT IS IN IMAGE 1: the same place, the same size, the same pose, nothing changed.

FIGURES 2, 3, 4 AND 5 are the same fox on the same boar with the same chest, DRAWN AT EXACTLY THE SCALE OF FIGURE 1, in four new poses. In each of them these are exactly as large and painted exactly as in figure 1: the boar's head with its two pale tusks, pink snout and amber eye; the boar's deep shaggy trunk; the fox's head, white muzzle and two ears; the teal cloak; the golden shoulder plate; the chest with its same heap, as long as the boar's back from shoulder to rump. Do not draw a figure smaller to make room: every pose fits in its place. Everything faces right, in the same three-quarter side view as figure 1, unless a pose says otherwise.

THE GROUND: there is no ground drawn. Every hoof that a pose calls planted stands on one same invisible horizontal line, a little below the lowest hoof of figure 1.

THE ACT, left to right in figures 2 to 5: the boar goes down and the fox and its chest with it; it is their defeat. Each figure stays as wide as figure 1: the fox falls toward the viewer, never out in front of the boar's snout. The fox holds no weapon.

2. The stumble: the boar's forelegs buckle at the knees, both knees down on the ground line, the snout dropping to the ground, the rump still up and the hind legs still driving, the eye squeezed shut. The fox is pitched forward over the boar's neck, its arms flung out, the reins flying loose, its eyes wide and its mouth open; the chest tips forward.
3. The fox tumbles off: the boar is down on its chest and belly on the ground line, the legs folding under it, the head turned aside, the mouth open. The fox is in the air beside the boar's near shoulder, falling toward the viewer head over heels, upside down, the cloak flapping over it and the tail above it; the chest has broken its straps and slides off the boar's back toward the rump, tilted.
4. The chest bursts open: the boar lies on its side on the ground line, the legs limp, the eye shut, the tongue out. The fox lies sprawled on its back on the ground line against the boar's near flank, in front of its belly, limbs spread, the eyes shut, the tail limp. The chest has hit the ground behind the boar's rump and split: its lid is off and its planks are sprung apart, and the two crowns, the goblet and a burst of coins fly up out of it, all of them in the air above it.
5. Still: the boar lies on its side exactly as in figure 4. The fox lies on its back exactly as in figure 4. The chest lies broken open on its side behind the boar's rump, EMPTY and dark inside. The crowns and the goblet are gone.

THE COINS: figure 2, exactly three coins tumble behind the chest; figure 3, a short pour of exactly five coins falls from the tilted chest through the air; figure 4, a burst of exactly ten small gold coins in the air above the split chest; figure 5, exactly three coins still in the air low above the broken chest, falling. In no figure does a coin, a crown or a goblet lie on the ground.

Keep the hand-painted medieval fantasy game-sprite style of image 1 exactly: the same dark outline, the same chunky painterly brush texture, the same colours, the same soft top-left light. Nothing is cut off by the picture's edge, and no figure touches another.

Fully transparent background. No ground, no floor, no cast shadow, no dust, no dirt clods, no skid marks, no motion lines, no speed streaks, no glow, no sparkle stars, no breath cloud, no spit, no blood, no text, no letters, no numbers, no labels, no frames, no borders. No gate, no wall, no post.

COLOUR RULE: no magenta, pink, rose or crimson anywhere but the boar's own snout and tongue; warm glows are amber, orange or gold.
```

### `original/t1_threeknives.png`

Passed in: `original/t1_oneknife.png` alone.

```
Image 1 is a sprite sheet of five figures in one row on a transparent background: one same red fox in a teal hooded cloak and gold-trimmed armour, sitting astride with no mount under it, its open iron-bound treasure chest heaped with gold directly behind it, its bushy tail streaming to the left under the chest and small gold coins in the air behind the chest. The five figures are five moments of one act: the fox throws a knife backward, to the left, over its treasure chest. In figure 2 it holds one broad bright knife upright in front of its shoulder; in figure 3 its arm is cocked high with that one broad knife in its raised fist.

Redraw this same sheet with exactly five figures in one row. Each figure stays exactly where it is in image 1 and exactly as large. Figures 1, 4 and 5 are redrawn with no change at all. In figures 2 and 3 these stay exactly as image 1 paints them: the chest and its heap, the crowns and the goblet, the tail, the coins, the belt, the bent near leg with the knee forward and the boot hanging down, the size of the fox's head, the dark outline, the colours and the brushwork.

THERE ARE TWO CHANGES, both in figures 2 and 3 only.

CHANGE 1, THE FOX IS TWISTED ROUND IN ITS SEAT: its hips and legs still face right, but its chest and both shoulders are turned back toward the treasure chest, and its head is turned right round over its rear shoulder, so that its MUZZLE POINTS TO THE LEFT: the head is seen in profile facing LEFT, the black nose and white muzzle at the left side of the head, the eye narrowed on a target behind it to the left, the teeth bared, the ears up. The fox looks back over its treasure chest. The hood lies as in image 1.

CHANGE 2, THREE KNIVES WHERE THERE WAS ONE: the fist that holds one knife in image 1 now holds THREE knives of that same kind, fanned wide. Each of the three blades is exactly as long and exactly as broad as the one blade of image 1: a broad, heavy, leaf-shaped dagger blade of BRIGHT POLISHED STEEL, pale silver-white all over with a hard white highlight down its middle and a clean dark outline round it. The three short dark grips are gathered in the fox's one gloved fist; from the fist the three blades spread apart like three spread fingers of an open hand: the two outer blades stand at a right angle to each other and the middle blade stands exactly half-way between them. Between each blade and the next there is a wide wedge of EMPTY TRANSPARENT BACKGROUND, from just above the fist out to the tips; the three tips are far apart, each farther from the next tip than a blade is broad. No blade crosses or touches another blade past the fist. They are three knives, hard and shining; they must not look like feathers, leaves, claws, a trident or a sword.
In figure 2 the fox holds the fan up beside its head, the fist at the height of its ear on the side away from the treasure chest: the middle blade points straight up, one blade leans up and to the left, one up and to the right; all three blades stand clear above the fox's head and glove against empty background, and no blade lies across the fox's face, the hood, the goblet or the treasure.
In figure 3, a held pose, the throwing arm is cocked: raised and bent, the fist high above and behind the fox's head (above and to the right of the head), the three knives fanned in it: one blade points straight up, the middle blade up and to the right, one blade to the right; all three blades against empty background, well clear of the fox's ears. The whole fan is inside the picture, with empty space above its highest tip.

Keep the hand-painted medieval fantasy game-sprite style of image 1 exactly: the same dark outline, the same chunky painterly brush texture, the same colours, the same soft top-left light. Wide clear empty space between the figures and a wide empty margin at the left and right edges: nothing is cut off by the picture's edge, and no figure touches another.

Fully transparent background. No ground, no floor, no cast shadow, no dust, no motion lines, no speed streaks, no glow, no sparkle stars, no blood, no text, no letters, no numbers, no labels, no frames, no borders.

COLOUR RULE: no magenta, pink, rose or crimson anywhere; warm glows are amber, orange or gold.
```

### `original/t1_sack.png`

Passed in: `original/t1_rider.png` alone.

```
Image 1 is a sprite sheet of five figures in one row on a transparent background: one same red fox in a teal hooded cloak and gold-trimmed armour, sitting astride with no mount under it, and directly behind it its open iron-bound wooden treasure chest heaped with gold coins, two crowns, a goblet and gems; the fox's bushy orange tail with its white tip streams out to the left under the chest, and two small gold coins hang in the air behind the chest.

Redraw this same sheet with exactly five figures in one row, each where a figure of image 1 stands and exactly as large. In every figure these stay exactly as image 1 paints them: the fox's head, white muzzle, ears and hood, the teal cloak with its gold flecks, the golden shoulder plate and armour, the brown gloves, the bent near leg with the knee forward and the boot hanging down, the chest with its same heap, the tail, the two coins behind the chest, the dark outline, the colours and the brushwork. The bottoms of the five chests stay on one horizontal line. There is no boar, no saddle and no rein anywhere; under the fox's seat and the chest's bottom there is nothing but the fox's hanging boot and, in this sheet, ONE NEW THING: a small sack BEHIND the fox.

THE SACK, the same and in the same place in every figure: one small bulging sack of pale tan burlap tied at its neck with a dark cord, as big as the fox's head. It hangs by its cord from the BOTTOM EDGE OF THE TREASURE CHEST, under the middle of the chest, BEHIND the fox's seat: it hangs down below the chest right where the fox's tail leaves its body, in front of the orange tail, a full arm's length behind the fox's hip. It is NOT at the fox's knee, NOT at its thigh and NOT in front of the fox. Its pale burlap is plain to see against the orange tail.

ONLY THE FOX'S HEAD, SHOULDERS AND TWO ARMS CHANGE from figure to figure, and what its hands hold; to reach the sack the fox leans back and twists at the waist. The five figures are five moments of one act, left to right: the fox reaches BACK to the sack behind its seat and slits it to spill caltrops behind it.

1. Reaching back: the fox twists at the waist and leans back, turns its head back and down to the left toward the sack and stretches its rear arm straight BACK and down behind its seat, the gloved hand closing on the sack's neck under the chest. Its forward hand stays low in front, closed as if on reins (no rein is drawn).
2. Drawing the knife: the rear hand, stretched back, grips the sack's neck behind the seat; the fox still looks back at the sack. The forward hand has come across the fox's body and draws a short knife with a HOOKED, curved blade of bright polished steel from a dark sheath at its belt, the blade half out of the sheath.
3. The knife held at the sack, a held pose: the fox is twisted round to the left and leans back, and both arms reach back behind its seat: one hand holds the sack by its neck, the other holds the hooked knife with its bright curved blade laid against the sack's belly, the hooked tip at the burlap, not yet cutting. The fox looks back over its rear shoulder to the left with a sly grin and narrowed eyes, ears pricked. The blade is bright silver-white with a hard white highlight and a dark outline, plain to see against the tan sack.
4. The slit: the knife has ripped downward and is held low, just under the sack; the sack's belly gapes open in one long dark slit, and a short thick spill of small grey iron caltrops (little four-spiked iron stars with pale glints, eight to ten of them) pours out of the slit and falls down and BACK, to the LEFT, away behind the fox: the spill trails off to the left under the tail and past the tail's white tip, its farthest three or four caltrops in the empty air to the left of the tail's tip. No caltrop is in front of the fox or under its boot, and the lowest caltrop is no lower than the sole of the fox's hanging boot. The fox bares its teeth in a grin, looking back to the left.
5. Sheathing the knife: the sack hangs empty, flat and limp behind the seat where it hung, its slit open, no caltrop left; the fox faces forward again to the right and pushes the hooked knife back into the sheath at its belt with its forward hand, the blade half in; the rear hand comes forward, low.

Keep the hand-painted medieval fantasy game-sprite style of image 1 exactly: the same dark outline, the same chunky painterly brush texture, the same colours, the same soft top-left light. Wide clear empty space between the figures and a wide empty margin at the left and right edges: nothing is cut off by the picture's edge, and no figure touches another.

Fully transparent background. No ground, no floor, no cast shadow, no dust, no motion lines, no speed streaks, no glow, no sparkle stars, no blood, no text, no letters, no numbers, no labels, no frames, no borders.

COLOUR RULE: no magenta, pink, rose or crimson anywhere; warm glows are amber, orange or gold.
```

### `original/t1_breath.png`

Passed in: `passed-in/open-five.png` alone.

```
Image 1 is a sprite sheet on a transparent background that shows the same figure five times in one row, five exact copies: a big tusked shaggy brown wild boar standing still on all four planted hooves, its head low and its mouth open, blowing after a hard run; on its back, on a low brown leather saddle, sits a red fox with a white muzzle in a teal cloak and gold-trimmed armour, looking back over its shoulder to the left with wide eyes and its ears laid back; strapped behind the fox is an open iron-bound wooden treasure chest heaped with gold coins, two jewelled crowns, a gold goblet and gems; the fox's bushy orange tail with its white tip hangs down behind; two small gold coins hang in the air behind the chest.

Redraw this same sheet with exactly five figures in one row. Each figure stays exactly where it is in image 1 and exactly as large. FIGURE 1, the leftmost, STAYS EXACTLY AS IT IS IN IMAGE 1, nothing changed.

In figures 2, 3, 4 and 5 everything stays exactly as image 1 paints it, as if traced: the four hooves on the same four spots, the four legs, the boar's head, tusks, snout, eye and open mouth, the saddle and its straps, the fox's head and where it looks, its ears, muzzle and eyes, both arms and hands, the cloak, the armour, the leg and the boot, the tail, the chest with exactly the same heap, crowns and goblet, the two coins, the dark outline, the colours and the brushwork. No head turns, no leg moves, no tail flicks, no mouth opens wider.

THE ONLY THING THAT DIFFERS between the five figures is the boar's BREATH, in four small even steps of one slow breath in: the boar's ribcage and belly swell, and with them the line of its back, and everything that sits on its back (the saddle, the fox, the chest, the tail, the coins) rides up with it, unchanged.
Figure 1: breath all the way OUT, exactly as image 1: the flanks drawn in.
Figure 5: breath all the way IN: the boar's ribcage and belly are swollen round, the belly's underline hangs a little lower and fuller between the legs, the line of the back over the shoulders and ribs stands a little higher, the bristles along the spine lift a little; the saddle, the fox and the chest sit higher by exactly that much.
Figure 2: one quarter of the way from figure 1 to figure 5. Figure 3: exactly half-way. Figure 4: three quarters of the way.
The breath is small: from figure 1 to figure 5 the back, the fox and the chest rise by about the height of the boar's eye, and the belly's underline drops by half of that; each step between neighbours is a quarter of that. The hooves do not leave their spots and the legs do not bend.

Keep the hand-painted medieval fantasy game-sprite style of image 1 exactly: the same dark outline, the same chunky painterly brush texture, the same colours, the same soft top-left light. Nothing is cut off by the picture's edge, and no figure touches another.

Fully transparent background. No ground, no floor, no cast shadow, no dust, no dirt clods, no skid marks, no motion lines, no speed streaks, no glow, no sparkle stars, no breath cloud, no spit, no blood, no text, no letters, no numbers, no labels, no frames, no borders. No gate, no wall, no post.

COLOUR RULE: no magenta, pink, rose or crimson anywhere but the boar's own snout and tongue; warm glows are amber, orange or gold.
```

## His freeze where he is killed in his opening (Dec 8, 2026, 4:49 AM MT): CODE ALONE, NO PICTURE MADE OR CHANGED, NO TAKE

The lead's ruling of Dec 8, 2026, 3:41 AM MT: "The Fox Plunder-Rider, whose own code in fox.ts keeps flinch-1: mended in the same sha, YES." His own pose (`src/world/bodies/big/fox.ts`, `poseAt`) read the opening by the state's word, and a dead item says none: killed in his opening he showed flinch-1, the boar thrown up, through the freeze. MENDED: where the dead item says the scene's bit `open` and no state, the word of the opening is said for it, and the freeze holds his opening's key. No key is named for his fall: it begins on death-1. HELD BY `tests/world/bodies/big/death-in-opening.test.ts` (red first at 3:46 AM MT on b08553d4). NOT SEEN AT PLAY: no ride of mine holds him killed in his opening.

A FAULT THAT REMAINS, NAMED (MEASURED by `src/world/bodies/big/dev/flinch-count.mjs` on rides of land 1): the scene's dead item says the bit `open` wherever its fight was open, and a fight is open in a stand open, in an open recovery and in a wall stun; a body killed open outside its stand is laid in its opening's key through the freeze, and one that names a key falls from it though it stood. RULED by the lead on Dec 8, 2026, 4:45 AM MT: "The scene keeps the bit for the death only where the living items state on its last step alive was the word opening; ordered now of the scene builder". No file of this folder changes for it.

## The death's last key without its hanging coins (Dec 10, 2026, 2:54 AM MT): THE CUT ALONE, NO PICTURE ASKED, NO TAKE

- WHY: row O1497 of the list, its clause `the last keys hanging coins` (the keeper's dispatch of Dec 10, 2026, 2:42 AM MT), and the lead's ruling of Dec 5, 2026, 7:52 AM MT as I have it: `the Fox Plunder-Rider's loose coins come out of every key and are hung by the laying code when the Fox's laying is written; until then the keys keep them`. The death's last key stands and fades to the fall's end (`src/world/bodies/big/big.ts`, `deathShares`), so its three painted coins hung still in the air for as long (motion that floats).
- WHAT CHANGED: `keys.json`, `layers.baked.looseTakenOut` names `death-4`; `cut-keys.py` writes a key named there with its body alone: every other piece of paint is cleared with its own faint rim, the count goes into `keys/index.json` (`looseTakenOut` 3, `loose` 0). It stops when a loose piece's rim runs into the body's or when more than one piece is left. `derive.py` made `edge/death-4.png` and `flash/death-4.png` again from the key; `ruler.py` wrote `ruler.json` again (its `ofKeys` is a sha256 over the keys; the verdicts did not move). MEASURED by `git status` after the three scripts: of the 54 keys, 54 edges and 54 flashes, these three pictures alone differ from the commit before; the cut, run on the tree before the change, wrote every file as it stood.
- PICK, mine: the death's last key ALONE today. It needs no layer of the laying, because nothing is hung in its place. Every other key keeps its coins until the laying hangs them (the giants' painter's code): a key named in `looseTakenOut` before that would show the Fox with no coin behind the chest. When the layer stands, the run's and the other baked keys are named there in the same change.
- HELD BY: `tests/world/rider/fox-last-key.test.ts`, three clauses, red before the change (4 pieces of paint in the key, 4 in the flash, 1 of 4 pieces of the edge against the body): the last key of the part's set `death` is one piece of paint; so is its flash; every piece of its edge lies against the body. Paint is the cut's own word (`ALPHA_MIN`, read from `cut-keys.py`).
- THE SHEET: `python3 assets-src/body-la1-fox-plunder-rider/last-key-sheet.py` (its picks: `last-key-sheet.json`; its record: `proof/last-key-sheet.json`). The key and its edge before (read by `git show` from the sha named in the picks) and after, at the wide window's and the upright phone's size, the wide window enlarged, and both faded. It PROVES before it writes: the keys differ, the edges differ, every pixel the after holds is the before's own, the pieces gone are whole pieces and none is the body, the after is one piece, each pair of stills differs. DRAWN BY THE SCRIPT ON A FLAT GROUND, NOT BY THE GAME: the land's pack is the sheets' builder's and holds the old key until he packs again.
- WHAT A FRESH EYE WOULD FAULT NOW, at the size of the game: does not match the card (`4, a short spray and a ring of coins, fading`): the last key is the still wreck and nothing more. It did not match before either (three coins are no spray and no ring). No coin is painted on the floor's line by the lead's word of Dec 5, 4:17 AM; a spray by code, or the rules' own dropped coins, would be the cure, and neither is mine. The death's other faults stand as they were (the chest in three sizes, the fox a tile further on in key 3, the crowns and the goblet of key 3 gone in key 4): no take.
- NOT DONE: the sheet of the death drawn by the game (`clips-sheet.py death`) is not made again; its record `proof/clips-sheet-death-record.json` is of Dec 5 and says the old key. It can be made again when the pack holds the new key.
