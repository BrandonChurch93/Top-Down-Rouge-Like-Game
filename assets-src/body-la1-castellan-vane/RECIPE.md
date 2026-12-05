# Recipe: Castellan Vane (`enemy_la1_castellan_vane`, EN6), the lord of land 1, three phases

Kept by knight_painter (Q4), by the lead's order of Dec 5, 2026, 3:44 AM MT (O1162: Castellan Vane and the lord's props) and its ruling of 7:16 AM MT (points 3 to 5). The shape of the folder is the giants' painter's (its mail of 6:19 AM MT): ONE folder, the phase in the set's name, `keys.json` with `canvas` and `reference.heightPx`; the scripts are copied from `assets-src/body-la1-siege-breaker-ogre/` and changed for this body. The pike row is a part of its own: `assets-src/body-la1-castellan-vane-pikes/`.

Every picture of `original/` but `approved-EN6.png` was generated, by the model `gpt_image_2_6_flare` (OpenAI). Generated pictures are in the game by Partner's ruling of Dec 4, 2026. Nothing of the game is sold, listed on a store or given a copyright line before Brandon's word in writing.

STATE (Dec 5, 2026, 8:07 AM MT): THE FIRST CUT, NOT THE WHOLE PART. 28 takes made (27 kept, 1 thrown away); 83 keys cut, each with its edge and its flash; `part.json` (166 frames in 47 sets) is written by `make-part.py` and NOT COMMITTED until the whole part stands (no pack holds this body yet). The in-betweens up to the card's count wait for the lead's look at the first sheets (its ruling of 7:16 AM MT, point 3); the size waits for its ruling on the first sheet (point 4).

## What is here

- `rows.py`, `passed-in/`: the sheets passed in to the tool: ONE figure of the approved picture (Phase I, II or III), its own pixels made smaller by one factor, four or five times in a row; `<row>.json` holds what `cut-keys.py` reads (the figure's box in the approved picture, the factor, each figure's box).
- `make-prompts.py`: writes each sheet's prompt into `original/prompts.json` under the file its take is asked as, BEFORE the take; a prompt once written is never written again. THE PROMPTS, WHOLE, are that file.
- `original/`: the tool's files, bytes untouched, the thrown-away one too; `approved-EN6.png` is the approved picture with its background keyed out by `cut-keys.py`'s rule (no take).
- `keys.json`, `cut-keys.py`: the cut. One canvas for every key of all three phases (2000 by 1200, the feet's anchor 1000, 1100, facing right). A take's figure 1 is its YARDSTICK and no key: the passed-in figure is laid over it at sizes 0.90 to 1.25 and the best fit is the size the tool drew the sheet at; a sheet whose yardstick is not found stops the cut. Each key stands with its lowest paint on the foot's line and the middle of its boots on the foot's column (a planted butt, a run of columns thinner than a twentieth of the body, is no boot; `stance` names the columns where one boot alone shows).
- `heads.py`: a probe, its figures STATED: the approved head laid over each key's. It is the second measure for the two sheets whose yardstick the tool drew afresh (`keys.json`, `redrawn` and `headOver`).
- `make-part.py`, `derive.py`: `part.json` (not committed yet), `edge/`, `flash/`, `marks.json`.
- `first-sheet.py`: the sheet of the two sizes (below). `keys-sheet.py`: a sheet a phase, every key at the game's size on the built floor. Both lay the keys BY SCRIPT on the game's own still and prove before they write.
- `proof/`: the sheets (JPEG 92, each under 3 MB) and `first-sheet.json`, the record of the first sheet's measures.

## The plan's lines

- The card: `game-plan/ENEMIES-lords.md` l.48 to l.125 (look and phases; fight order I: V1, V1, V2; II: V3, V6, V2; III: V5, V2, V4; the gates; the march keys; the death K1 to K6; V1 to V6).
- The approved picture: `references/approved/Dusk Knight - Approved - EN6 - Borderland Keep lord Castellan Vane three phases - 1672x941.png`, read as the blob of HEAD.
- THE SIZE, TWO FIGURES, NOT RULED YET (`game-plan/BALANCE-feel.md` l.242, table L233): the class row Lord, drawn length 2.2 L; the same row's note reads Vane off UI2-1 as 1.68 L high with his full halberd and cape 2.58 L. PICK (mine, `keys.json` `reference`, `make-part.py`; the lead's YES of 7:16 AM MT, point 4, until it rules by eye): the class row's drawn length is his height from the top of his helmet to his boots in Phase I, as every other body stands. MEASURED on the key of the approved figure: helm to boots 609 px, lowest paint to the halberd's tip 750 px.
- The px: `reference.heightPx` 609, the giants' painter's rule (the px a L of its bosses: the Siege-Breaker Ogre's `reference.heightPx` times the Lord row's drawn length over the Boss row's, rounded); `cut-keys.py` works it out again from the plan's table and stops if the number parts from it.

## Tool, model, pictures passed in

- Tool: `generate_image` of the workspace, `model: "gpt_image_2_6_flare"` named in every call, `background: "transparent"`, `aspect_ratio: "16:9"` asked. MEASURED on each file's own PNG chunk `caBX`: `gpt-image-2.6-flare`. Not the tool's default choice, not `seedream_5`.
- Passed in: ONE picture a take, the row named in the table (`passed-in/p1-five.png`, `p1-four.png`, `p2-five.png`, `p2-four.png`, `p3-five.png`, `p3-four.png`), each made by `rows.py` from the approved picture's own pixels.
- Date: Dec 5, 2026, 6:25 AM to 7:50 AM MT.

## The takes (28 made, 27 kept)

| File (`original/`) | sha256 | Size | Made (MT) | Passed in | What became of it |
|---|---|---|---|---|---|
| `t1_p1march.png` | `1559e4dc5ead1e4c295256af61ac178d99154119072ace4c83ff38ce75186619` | 2172x724 | Dec 5, 2026, 6:25 AM | `passed-in/p1-five.png` alone | KEPT: `p1-move-1`, `p1-move-2`, `p1-rest-1`, `p1-guard-1`; its yardstick came at 1.005 of the passed-in size (agrees 0.823) |
| `t1_p1sweeptell.png` | `d578da9bce45d30396b7d72647651f6628460037e92b3b7666cd52b59cf6e234` | 2172x724 | Dec 5, 2026, 6:26 AM | `passed-in/p1-four.png` alone | KEPT: `p1-v1-tell-1`, `p1-v1-tell-2`, `p1-v1-tell-3`; its yardstick came at 1.05 of the passed-in size (agrees 0.788) |
| `t1_p1sweep.png` | `0049ac38c74f31ce296b1aea818943677c14aa128a82359793632dc152cbbc93` | 2172x724 | Dec 5, 2026, 6:26 AM | `passed-in/p1-four.png` alone | THROWN AWAY: the sweep came with the upright halberd of the passed-in figure kept behind him as a second weapon; `t2_p1sweep.png` asked again with ONLY ONE HALBERD said |
| `t1_p1thrusttell.png` | `2b8a66a62c76172a7683c64b5eec974687f6117ceecde4142b36f051872c4a39` | 2172x724 | Dec 5, 2026, 6:26 AM | `passed-in/p1-four.png` alone | KEPT: `p1-v2-tell-1`, `p1-v2-tell-2`; its yardstick came at 0.99 of the passed-in size (agrees 0.818) |
| `t1_p1thrust.png` | `cfe288fecf9297344b394e5a8795291f149790a8901cbc02e0c44d532484a356` | 2172x724 | Dec 5, 2026, 6:26 AM | `passed-in/p1-four.png` alone | KEPT: `p1-v2-strike-2`, `p1-v2-rec-1`; its yardstick came at 1.005 of the passed-in size (agrees 0.837) |
| `t2_p1sweep.png` | `01bd8de2602679e6b6f85e7106562f382fa9eb642bf695db50154e7efd07edd2` | 2172x724 | Dec 5, 2026, 6:27 AM | `passed-in/p1-four.png` alone | KEPT: `p1-v1-strike-1`, `p1-v1-strike-2`, `p1-v1-rec-1`; its yardstick came at 0.985 of the passed-in size (agrees 0.843) |
| `t2_p1thrust.png` | `84346aafcacab8726fcbfe0c918c3a6c4c23d44183178597f285d2ac114c416d` | 2172x724 | Dec 5, 2026, 6:27 AM | `passed-in/p1-four.png` alone | KEPT: `p1-v2-tell-3`, `p1-v2-strike-1`, `p1-v2-recopen-1`; its yardstick came at 1.01 of the passed-in size (agrees 0.775) |
| `t1_p2march.png` | `8372c82102c77e7f8f8c59f270e6f417f269f21f9f59b0a879033597e5f7c2f6` | 2172x724 | Dec 5, 2026, 6:29 AM | `passed-in/p2-four.png` alone | KEPT: `p2-move-1`, `p2-move-2`, `p2-guard-1`; its yardstick came at 1.055 of the passed-in size (agrees 0.727) |
| `t1_p2piketell.png` | `2b4aeeabf616aab9a4aa591192f7bc905e4cb9afdf0bb24087d5ee7e06157ad4` | 2172x724 | Dec 5, 2026, 6:29 AM | `passed-in/p2-four.png` alone | KEPT: `p2-v3-tell-1`, `p2-v3-tell-2`, `p2-v3-tell-3`; its yardstick came at 1.085 of the passed-in size (agrees 0.693) |
| `t1_p2pike.png` | `495d53f73d4118bf4cc6413c20a7b4b977e62ea7e4b8dd61deff367af45e0f4e` | 2172x724 | Dec 5, 2026, 6:29 AM | `passed-in/p2-four.png` alone | KEPT: `p2-v3-strike-1`, `p2-v3-rec-1`, `p2-v3-rec-2`; its yardstick came at 1.11 of the passed-in size (agrees 0.697) |
| `t1_p2banner.png` | `d1089a1912c35208744085c826e9476709357b3024935d93c2ffcf4df715c07f` | 2172x724 | Dec 5, 2026, 6:29 AM | `passed-in/p2-four.png` alone | KEPT: `p2-v6-tell-1`, `p2-v6-strike-1`, `p2-v6-rec-1`; its yardstick came at 1.07 of the passed-in size (agrees 0.699) |
| `t1_p2thrusttell.png` | `ce27a01fc80a512264298618dab269fd041ac57996009a08ff34e0a4d71d09e7` | 2172x724 | Dec 5, 2026, 6:29 AM | `passed-in/p2-four.png` alone | KEPT: `p2-v2-tell-1`, `p2-v2-tell-2`, `p2-v2-strike-1`; its yardstick came at 1.025 of the passed-in size (agrees 0.672) |
| `t1_p2thrust.png` | `e1fca2489e90bdeded0b0e6424195ea8a08a57c866602e55ae418a7351470346` | 2172x724 | Dec 5, 2026, 6:29 AM | `passed-in/p2-four.png` alone | KEPT: `p2-v2-strike-2`, `p2-v2-rec-1`, `p2-v2-recopen-1`; its yardstick came at 1.01 of the passed-in size (agrees 0.809) |
| `t1_p2flinch.png` | `d3ac04c9230a5352e423ad5db16d5d2d226ea405ae522a6044ed452d94e8a5bc` | 2172x724 | Dec 5, 2026, 6:29 AM | `passed-in/p2-four.png` alone | KEPT: `p2-flinch-1`, `p2-flinch-2`, `p2-rest-1`; its yardstick came at 1.05 of the passed-in size (agrees 0.764) |
| `t1_p3march.png` | `26a5d0ebd50bcf74d7cee75818f811a75404a70326b54fb52d22aa6e914e4669` | 2172x724 | Dec 5, 2026, 6:31 AM | `passed-in/p3-four.png` alone | KEPT: `p3-move-1`, `p3-move-2`, `p3-guard-1`; its yardstick came at 1.085 of the passed-in size (agrees 0.51), REDRAWN by the tool; cut by the head's measure 1.111 over it (keys.json `redrawn`, `headOver`) |
| `t1_p3hooktell.png` | `236cbe5c019c4d262cb172257d64cadb6e944a6763302e2355b1028e1720f3d4` | 2172x724 | Dec 5, 2026, 6:31 AM | `passed-in/p3-four.png` alone | KEPT: `p3-v5-tell-1`, `p3-v5-tell-2`, `p3-v5-tell-3`; its yardstick came at 1.085 of the passed-in size (agrees 0.532), REDRAWN by the tool; cut by the head's measure 1.136 over it (keys.json `redrawn`, `headOver`) |
| `t1_p3hook.png` | `8edc7800d4b07ac19b7cb1fb7b5dbf836e80a4789c5649fc7ec4ab5eaa411bfe` | 2172x724 | Dec 5, 2026, 6:31 AM | `passed-in/p3-four.png` alone | KEPT: `p3-v5-strike-1`, `p3-v5-strike-2`, `p3-v5-rec-1`; its yardstick came at 1.025 of the passed-in size (agrees 0.817) |
| `t1_p3lasttell.png` | `4b033f6458d52f93f6c46362c14dadc00c9035ee8896e06e5bc5c922ad3ad740` | 2172x724 | Dec 5, 2026, 6:31 AM | `passed-in/p3-four.png` alone | KEPT: `p3-v4-tell-1`, `p3-v4-tell-2`, `p3-v4-tell-3`; its yardstick came at 1.01 of the passed-in size (agrees 0.798) |
| `t1_p3last.png` | `17798b3ac370bf57a1e5b7f550b3c12a4e11e0211b0536b7bab97128645768f7` | 2172x724 | Dec 5, 2026, 6:31 AM | `passed-in/p3-four.png` alone | KEPT: `p3-v4-strike-1`, `p3-v4-strike-2`, `p3-v4-strike-3`; its yardstick came at 0.995 of the passed-in size (agrees 0.834) |
| `t1_p3lastrec.png` | `f8538c0c6b61d87f9a72619e2964a3c329bb16baceb94ab406fe59052343e18f` | 2172x724 | Dec 5, 2026, 6:31 AM | `passed-in/p3-four.png` alone | KEPT: `p3-v4-rec-1`, `p3-v4-recopen-1`, `p3-v4-recopen-2`; its yardstick came at 1.075 of the passed-in size (agrees 0.71) |
| `t1_p3thrusttell.png` | `a59df3e3c0c94fbc126d5a90a214144fab41fa50bb1f5185f264d9865047a19c` | 2172x724 | Dec 5, 2026, 6:31 AM | `passed-in/p3-four.png` alone | KEPT: `p3-v2-tell-1`, `p3-v2-tell-2`, `p3-v2-strike-1`; its yardstick came at 1.015 of the passed-in size (agrees 0.824) |
| `t1_p3thrust.png` | `f5c0ee2fb1e41cb25fba01f30c74b01ca5cd1e480b7fc936277e544ffb27b537` | 2172x724 | Dec 5, 2026, 6:31 AM | `passed-in/p3-four.png` alone | KEPT: `p3-v2-strike-2`, `p3-v2-rec-1`, `p3-v2-recopen-1`; its yardstick came at 0.995 of the passed-in size (agrees 0.705) |
| `t1_p3flinch.png` | `573926fcd9e67224d28c0dbe4117c5e9428c7e0ef0fb1982e863f968c2643703` | 2172x724 | Dec 5, 2026, 6:31 AM | `passed-in/p3-four.png` alone | KEPT: `p3-flinch-1`, `p3-flinch-2`, `p3-rest-1`; its yardstick came at 1.12 of the passed-in size (agrees 0.689) |
| `t1_p1flinch.png` | `65b44d005e5f9a0884b9d3dde27c951722ae1fe7b12ad07a2c0f66f9cc0ad3e1` | 2172x724 | Dec 5, 2026, 6:32 AM | `passed-in/p1-four.png` alone | KEPT: `p1-flinch-1`, `p1-flinch-2`, `entry-1`; its yardstick came at 1.025 of the passed-in size (agrees 0.799) |
| `t1_gate1.png` | `3f90e89c6fd4da1d449cdbb136d261e7bc435535c0e9a863d8c33a8b3d2ebbfd` | 2172x724 | Dec 5, 2026, 6:32 AM | `passed-in/p1-four.png` alone | KEPT: `gate1-1`, `gate1-2`, `gate1-3`; its yardstick came at 1.04 of the passed-in size (agrees 0.731) |
| `t1_gate2.png` | `c1628ee87c45acb016745ba26ea0bb944a365d4eaff7e13a5b5a49fc432e313d` | 2172x724 | Dec 5, 2026, 7:50 AM | `passed-in/p2-four.png` alone | KEPT: `gate2-1`, `gate2-2`, `gate2-3`; its yardstick came at 1.03 of the passed-in size (agrees 0.696) |
| `t1_p3death-a.png` | `da793c457d909c83ba2b44792e87deee8f36aa020bb09e2e77f91cf1edd2fe50` | 2172x724 | Dec 5, 2026, 7:50 AM | `passed-in/p3-four.png` alone | KEPT: `death-2`, `death-1`, `death-3`; its yardstick came at 1.03 of the passed-in size (agrees 0.683); the tool drew the missed thrust in the third place and the bracing in the second: the keys are named by what they show, not by their place |
| `t1_p3death-b.png` | `035d16cc7dcf850aede6e9242f260429faeee5ab3762143575464c6e9728505b` | 2172x724 | Dec 5, 2026, 7:50 AM | `passed-in/p3-four.png` alone | KEPT: `death-4`, `death-5`, `death-6`; its yardstick came at 1.045 of the passed-in size (agrees 0.653) |

## The sets as cut

- Once in the fight (set and its keys): entry 1, gate1 3, gate2 3, death 6.
- Phase I (set and its keys): p1-open 1, p1-move 2, p1-rest 1, p1-guard 1, p1-flinch 2, p1-v1-tell 3, p1-v1-strike 2, p1-v1-rec 1, p1-v2-tell 3, p1-v2-strike 2, p1-v2-recopen 1, p1-v2-rec 1.
- Phase II (set and its keys): p2-open 1, p2-move 2, p2-guard 1, p2-flinch 2, p2-rest 1, p2-v3-tell 3, p2-v3-strike 1, p2-v3-rec 2, p2-v6-tell 1, p2-v6-strike 1, p2-v6-rec 1, p2-v2-tell 2, p2-v2-strike 2, p2-v2-rec 1, p2-v2-recopen 1.
- Phase III (set and its keys): p3-open 1, p3-move 2, p3-guard 1, p3-flinch 2, p3-rest 1, p3-v5-tell 3, p3-v5-strike 2, p3-v5-rec 1, p3-v4-tell 3, p3-v4-strike 3, p3-v4-rec 1, p3-v4-recopen 2, p3-v2-tell 2, p3-v2-strike 2, p3-v2-rec 1, p3-v2-recopen 1.
- The names are the giants' painter's (`<set>-<n>`): `entry`, `death`, `gate1`, `gate2`; a phase's `pN-move`, `pN-rest`, `pN-open`, `pN-flinch`; an attack's `pN-vM-tell`, `-strike`, `-rec` and, where the card names an open recovery, `-recopen`. `pN-guard` (one key a phase: the guard he returns to) is mine and no name of that list: PICK, `keys.json`, the sheets of the three marches.
- NO SET IS LEFT OUT for being another phase's: each phase paints its own move, rest, guard, open, flinch and Gate Thrust (V2), since the helmet, the cloak, the banner and the halberd differ from phase to phase. The entry is Phase I's alone and the death Phase III's alone, as the card has them. V1 is Phase I's alone, V3 and V6 Phase II's, V4 and V5 Phase III's (the card).
- THE CARD'S COUNT AGAINST THE CUT: the card asks about 140 keys (STATED, my count of its `Keys` lines over the three phases, the march, the gates and the death); the cut holds 83. Short: every wind-up (the card: four or five keys; here one to three), every strike but the Last Gate's, every recovery (the card: three; here one or two), the march's third key. They are the in-betweens that wait.

## The sizes of the sheets

- MEASURED by `cut-keys.py` (`keys/index.json`, `yardsticks`): the tool drew figure 1 at 0.985 to 1.12 of the size passed in; every key is cut by its own sheet's figure.
- TWO SHEETS WHOSE YARDSTICK WAS REDRAWN (`t1_p3march.png`, `t1_p3hooktell.png`; seen by eye: stockier, the hooked blade larger): the fit agreed only 0.51 and 0.53 and read them at 1.085; `heads.py` then found their keys' heads at 1.11 to 1.14 of the approved head where it agrees (0.66 to 0.69), and the yardsticks' boxes came 1.150 and 1.187 as broad as passed in. Two measures against one: those six keys are cut smaller by the head's measure (`headOver` 1.111 and 1.136). After it `heads.py` reads them at 0.98 to 1.02. STATED, a probe; no test holds it.
- ONE MEASURE ALONE, LEFT AS CUT AND NAMED: `heads.py` reads `p3-rest-1` (of `t1_p3flinch.png`) at 1.14 of the approved head, agreeing only 0.42; to my eye his head is a little large beside Phase II's. Its yardstick agreed 0.69 at 1.12.

## What a fresh eye would fault (kit/FAULTS.md's kinds), seen on the sheets at 100 percent of the wide window

1. DOES NOT MATCH THE APPROVED PICTURE, Phase II: the halberd is as long as he is tall in `p2-open-1` (the approved figure), the march, the guard and the Gate Thrust, and half as long again in `p2-rest-1`, both flinch keys, the Pike Wall and the second gate. Cure: one take a set with the length said against his own height; about three takes.
2. DOES NOT MATCH THE APPROVED PICTURE, Phase III: the broken halberd is a short spear in the approved figure, the march, V5 and V2, and a whole pole taller than he is in `p3-rest-1`, `p3-flinch-2`, `p3-v4-rec-1`, `p3-v4-recopen-2`, `death-2` and `death-3`. Cure: those sheets again with `as long as one of his arms` said; three takes.
3. FLICKER OR POP: the torn tower cloth on his forward arm is there in the Phase III march, V5 and the death and gone in `p3-rest-1`, `p3-flinch-1`, `p3-flinch-2` and the Last Gate's strike. Cure: with the retakes above.
4. FLICKER OR POP: `gate1-3` ends with the pennon still on the halberd and no banner on his back; Phase II opens with the banner on his back and a bare halberd, as the approved picture has it. Cure: one take of the gate's last key from the Phase II row.
5. FLICKER OR POP: in `p2-flinch-1` the banner on his back is not seen (it is there in `p2-flinch-2`). Cure: one take.
6. MOTION THAT STUTTERS: one to three keys a set; a wind-up of 1.25 s on three keys will step. The in-betweens wait for the lead's look.
7. MOTION THAT STUTTERS, the death: `death-2` (he braces on the shaft) is already down on one knee, so the knee of `death-3` does not hit the flags; the tool drew the two in each other's place and they are named by what they show.
8. DOES NOT MATCH, the size from phase to phase: `p3-rest-1` and the flinch keys of Phase III read a little larger in the head than Phase II (one measure alone, left as cut).
9. EMPTY OR UNFINISHED AREA: no shadow under him on these sheets (the keys hold none; the game lays the shared contact shadow), and nothing here is in a pack.

## Proof

- `proof/Dusk Knight - Castellan Vane Phase I keys at the game's size on main 739c642a - 2806x1256.jpg` (1,245,511 B)
- `proof/Dusk Knight - Castellan Vane Phase II keys at the game's size on main 739c642a - 2330x1430.jpg` (1,240,725 B)
- `proof/Dusk Knight - Castellan Vane Phase III keys at the game's size on main 739c642a - 2232x1381.jpg` (1,243,521 B)
- `proof/Dusk Knight - Castellan Vane at the two sizes beside the knight and the Giant Boar Raider on main 739c642a - 2209x1161.jpg` (893,771 B)
