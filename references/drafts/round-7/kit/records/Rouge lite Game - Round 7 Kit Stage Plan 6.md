# STAGE-PLAN-6: kit, landing 22 (PAB35, made whole by root's brief PAB35_plan6_T5c_packets_M5c_landing.txt)

Built by painter_ab for root, 2:09 PM MT, Mon Nov 30 2026. Dry run only; root runs the real landing and git. Tool: `DRYRUN=1 PLAN=r6/kit/STAGE-PLAN-6.md python3 r6/kit/tools/stage7.py` (targets references/drafts/round-7/kit/<kind>/). No row goes to references/kit/parts/, so stage7_parts.py has nothing to do in landing 22. kit_parts.json is not touched; nothing goes under references/approved/.

## Totals (MEASURED)

- MEASURED: 31 new files, 0 changed, 4,504,399 bytes in the stage7 tables (proofs 21, records 4, readings 6). Every source sha256 was read from disk; no row matches any file in the game working tree by sha256 (game status clean at cea1daf; Planner's 26c8c88 adds only research/round7/lead/ files, none of these), so none is landed already.
- MEASURED: Name clashes: 0. Every target name was checked against every file name in the game working tree at cea1daf (outside .git and references/approved, letter case ignored), against the 16 files of Planner's commits 3fe6741 and 26c8c88 (r6/pp/in/), and against each other. No name had to be settled; the generic desk names ("KG2 Readings.json" and the like) were given house names below so none can clash.
- MEASURED: 8 files sit under r6/kit/blind/ or outside r6/kit/, which stage7 refuses by its check 2. They were copied byte for byte (not opened) to r6/kit/land5/<kind>/ under their target names; every copy's sha256 equals its source's. land5/ is new disk use of 982,432 B.
- STATED: This plan's own .md and .tsv: root adds at landing time, as before; no rows here.

## Proofs (21 rows) -> references/drafts/round-7/kit/proofs/

| repo name | sha256 | bytes | px | present path under r6/kit/ |
|---|---|---|---|---|
| Rouge lite Game - Round 7 Kit As It Stands Overview 86 Pieces Sheet Revision 2 Nov 30 - 1648x7962.jpg | `a6395379359d75700d00ac8cd6118f3dceb4b3e1f79f84144281a8cbf625be17` | 2,478,321 | 1648x7962 | `status/Rouge lite Game - Round 7 Kit As It Stands Overview 86 Pieces Sheet Revision 2 Nov 30 - 1648x7962.jpg` |
| Rouge lite Game - Round 7 Kit - Rulings 2 KG2 Corner Spread Readings.json | `8aa7db5c9e2484a9fffc69da0b2c0bf61c43fb36bf7aef32f5617aad174419f6` | 11,253 | - | `inbox/x_kba_KG2_corner_spread/KG2 Readings.json` |
| Rouge lite Game - Round 7 Kit - Rulings 2 KG3 Islands Readings.json | `80a6df03a387b49eb644d094cc967ef17523e977ab49358ce6b6411eaab84ada` | 5,977 | - | `inbox/x_kba_KG3_islands/KG3 Readings.json` |
| Rouge lite Game - Round 7 Kit - Rulings 2 KG13 Outline Stop Readings.json | `313a2aa1450dfaf6963d5210e30000dba349f79e006810589098278506b5a8a5` | 11,902 | - | `inbox/x_kba_KG13_outline_stop/KG13 Readings.json` |
| Rouge lite Game - Round 7 Kit - Rulings 2 KG15 Support Window Readings.json | `10db0d9551c482aa4bfd4fdb603a6f140b890d0851b57e239fd400890302047c` | 14,885 | - | `inbox/x_kba_KG15_support_window/KG15 Readings.json` |
| Rouge lite Game - Round 7 Kit - Rulings 2 KG19 Mirror Readings.json | `56ed7e25f15c8913ecc2a22140206625d3996636113cb55bef7cc988c811d319` | 18,387 | - | `inbox/x_kba_KG19_mirror/KG19 Readings.json` |
| Rouge lite Game - Round 7 Kit - Rulings 2 KG22 Dark Chroma Readings.json | `d7f979844bf55461cd3106beb3d468e81a2bd181bbeb933c0b19b7f3fc61cb97` | 24,376 | - | `inbox/x_kba_KG22_dark_chroma/KG22 Dark Chroma Readings.json` |
| Rouge lite Game - Round 7 Kit - Rulings 2 KG22 All 61 Recorded Pixels.csv | `6a386c2bce23504afffff8a369384a327486225314e60b64d9b2fb573af5fd2b` | 6,181 | - | `inbox/x_kba_KG22_dark_chroma/KG22 All 61 Recorded Pixels.csv` |
| Rouge lite Game - Round 7 Kit - Rulings 2 KG11 Bounded Real Lay Readings.json | `4094cb405044b2e72d37278b527b51605ea149558480ecb7b553bcbf4bb0802a` | 329,423 | - | `inbox/x_kba_KG11_bounded_real_lay/KG11 Bounded Real Lay Readings.json` |
| Rouge lite Game - Round 7 Kit - Low Alpha Hue Counts.tsv | `54d8f33c593c31d0bf592c783c96d7272897e62d8f9cb52a78d166bc619d1b13` | 19,683 | - | `inbox/x_kba_low_alpha_hue_counts/Rouge lite Game - Round 7 Kit - Low Alpha Hue Counts.tsv` |
| Rouge lite Game - Round 7 Kit - KG9 Fixed Piece Shape.tsv | `6b0b68426b1a123b84e86d474b4ca79f84bc22fbd8d9f6cff1a3c83022795532` | 14,051 | - | `inbox/x_kba_KG9_shape/Rouge lite Game - Round 7 Kit - KG9 Fixed Piece Shape.tsv` |
| Rouge lite Game - Round 7 Kit - Pips Recolour 24-level halo control PROPOSAL NOT FILED - 32x24.png | `8f658d8af88edcb84ac1ab50ab7062dc45438297f17fb294bc0a61aa73d7bd18` | 151 | 32x24 | `inbox/x_kba_pips_PROPOSAL_NOT_FILED/24-level halo control - PROPOSAL NOT FILED.png` |
| Rouge lite Game - Round 7 Kit - Pips Recolour Danger hue control PROPOSAL NOT FILED - 32x24.png | `b3b44c80d340ce4f1b4f4561b6bf912d8deaf1a922ad2fcc3e8cf65ae0baaf98` | 131 | 32x24 | `inbox/x_kba_pips_PROPOSAL_NOT_FILED/Danger hue control - PROPOSAL NOT FILED.png` |
| Rouge lite Game - Round 7 Kit - Pips Recolour Readings PROPOSAL NOT FILED.json | `3bd0a5f50cfbb3c85e2922fdbfb11e8a4022815b015eb835ccf663850304ea25` | 10,794 | - | `inbox/x_kba_pips_PROPOSAL_NOT_FILED/Readings - PROPOSAL NOT FILED.json` |
| Rouge lite Game - Round 7 Kit - Pips Recolour pips.diamond_empty PROPOSAL NOT FILED - 240x239.png | `6ad45982c2593303bda8c0949937cc27354fd71a37e8780377eba3f5b6e309a0` | 78,063 | 240x239 | `inbox/x_kba_pips_PROPOSAL_NOT_FILED/pips.diamond_empty - PROPOSAL NOT FILED.png` |
| Rouge lite Game - Round 7 Kit - Pips Recolour pips.diamond_filled PROPOSAL NOT FILED - 241x240.png | `6e6295d26fce686a7d95503dd23cda241ef2ee7db8572fd6fdcfb7535c2fec31` | 81,989 | 241x240 | `inbox/x_kba_pips_PROPOSAL_NOT_FILED/pips.diamond_filled - PROPOSAL NOT FILED.png` |
| Rouge lite Game - Round 7 Kit - Pips Recolour pips.dot_empty PROPOSAL NOT FILED - 243x242.png | `d9d1c5d8fabf5102f98866b357649a07cdcde3a10e995548f0bd908f3aa4c412` | 103,947 | 243x242 | `inbox/x_kba_pips_PROPOSAL_NOT_FILED/pips.dot_empty - PROPOSAL NOT FILED.png` |
| Rouge lite Game - Round 7 Kit - Pips Recolour pips.dot_filled PROPOSAL NOT FILED - 241x243.png | `b25b029e82efac1252cc0db8b6f5bb97a9a3ea188505f44f17af92c5b88edc5b` | 111,271 | 241x243 | `inbox/x_kba_pips_PROPOSAL_NOT_FILED/pips.dot_filled - PROPOSAL NOT FILED.png` |
| Rouge lite Game - Round 7 Kit - Pips Recolour pips.star_empty PROPOSAL NOT FILED - 250x246.png | `81cc1b06ca6b6d07c635ce15b5703ebc1b75285ebd514c09d000bdd261be5a2c` | 78,056 | 250x246 | `inbox/x_kba_pips_PROPOSAL_NOT_FILED/pips.star_empty - PROPOSAL NOT FILED.png` |
| Rouge lite Game - Round 7 Kit - Pips Recolour pips.star_filled PROPOSAL NOT FILED - 256x241.png | `3f051718130ee13ee502c8fd596b2d51b39f488d3271cc0ed9543b6d0b89da09` | 75,995 | 256x241 | `inbox/x_kba_pips_PROPOSAL_NOT_FILED/pips.star_filled - PROPOSAL NOT FILED.png` |
| Rouge lite Game - Round 7 Kit - KBB25 Lay Boxes.tsv | `9b2329ecea89ed0d2a47755945763bd1f6462578c57f6192f3545ac4bd62d561` | 29,301 | - | `inbox/x_kbb_KBB25_lay_boxes/kbb-R7-KBB25-lay-boxes.tsv` |

## Records and docs (4 rows) -> references/drafts/round-7/kit/records/

| repo name | sha256 | bytes | px | present path under r6/kit/ |
|---|---|---|---|---|
| Rouge lite Game - Round 7 Kit - Rulings 2 Desk Index.md | `2ab66a1a0ec7e444e1cc5ba94b9544fb1cc128507747aed85484c65367ece563` | 5,406 | - | `inbox/x_kba_rulings2_desk_index/Rouge lite Game - Round 7 Kit - Rulings 2 Desk Index.md` |
| Rouge lite Game - Round 7 Title Inventory.tsv | `a250f854f8c375c5508c4a6b48511aef0c5c6f6576a7a2f547092b0af9c18d49` | 192,649 | - | `land5/records/Rouge lite Game - Round 7 Title Inventory.tsv` |
| Rouge lite Game - Round 7 Title Inventory Summary.md | `61844e35b58c824bb9fdc71d584dc25f3fee17e6c31fc3d9ca41ce0b91e7f30a` | 6,380 | - | `land5/records/Rouge lite Game - Round 7 Title Inventory Summary.md` |
| Rouge lite Game - Round 7 Kit - KBA Covering Mail and Planner Draft Check.txt | `539b501afce16b686851af7625b0a3adaeb13b65551b408c7f81720788a63bb1` | 12,424 | - | `inbox/x_kba_v7_draft_check/Rouge lite Game - Round 7 Kit - KBA Covering Mail and Planner Draft Check.txt` |

## Readings (6 rows) -> references/drafts/round-7/kit/readings/

| repo name | sha256 | bytes | px | present path under r6/kit/ |
|---|---|---|---|---|
| Rouge lite Game - Round 7 Kit Reading W Card 1 NOT ART - 721x716.png | `a1c4f3017a4610d56ec80f87b58976f8a8316c79fb0cdfd08c48ca01812cc315` | 391,353 | 721x716 | `land5/readings/Rouge lite Game - Round 7 Kit Reading W Card 1 NOT ART - 721x716.png` |
| Rouge lite Game - Round 7 Kit Reading W Card 2 NOT ART - 721x716.png | `0717e2dbfc26c123a636b453a2b2e64b7ce23bee93cab9409fbc8b6e61c0f2fc` | 385,282 | 721x716 | `land5/readings/Rouge lite Game - Round 7 Kit Reading W Card 2 NOT ART - 721x716.png` |
| Rouge lite Game - Round 7 Kit - Reading W Answer look_developer_b.md | `37754c71e8eb2f60dee3fd25fa7b6f43ecebef448a1a6dab4838d3ceeb7a32a9` | 2,525 | - | `land5/readings/Rouge lite Game - Round 7 Kit - Reading W Answer look_developer_b.md` |
| Rouge lite Game - Round 7 Kit - Reading W Answer horse_builder_b.md | `4ce3eb9fb4f09b82ba07a408d142f050d782fe556ffd710d626ec88ab21fe2b6` | 1,520 | - | `land5/readings/Rouge lite Game - Round 7 Kit - Reading W Answer horse_builder_b.md` |
| Rouge lite Game - Round 7 Kit - Reading W Score.md | `d8ade3ebfff95a2941fb2c6e8022dfbe9298dce17f83084339bc30a71fcc8a31` | 2,439 | - | `land5/readings/Rouge lite Game - Round 7 Kit - Reading W Score.md` |
| Rouge lite Game - Round 7 Kit - Reading W Key.json | `dba14d0f262d1ef5f1d7de52d544f6b9fa0c2d95552f997faacc0915cbe50a75` | 284 | - | `land5/readings/Rouge lite Game - Round 7 Kit - Reading W Key.json` |

## Root's words applied (STATED, brief of 2:06 PM)

- STATED: Reading W score and key copied to land5/readings/ under the names root gave; horse_builder_b's W answer is a row (root: yes); the nine pip recolours are proof rows, each name carrying PROPOSAL NOT FILED and its pixel size, none under references/kit/parts/.
- STATED: Added: the title inventory and its summary (r6/titles/out/), knight_builder_b's lay-box TSV (its two .py beside it are not named in the brief and have no rows), knight_builder_a's draft check. Files outside r6/kit/ were copied byte for byte to land5/<kind>/, since stage7 links only from under r6/kit/.
- STATED (root, 2:19 PM): look_developer_a's 108 TSV and painter_cd's four M5b files land under references/drafts/round-6/extra/marks-M5/ by root's own step. The 108 TSV row is taken out of this plan so it is not landed twice: 32 rows became 31.

## Waits (no rows in the stage7 tables)

- STATED: r6/kit/ROOT-PICKS-R7.md: picks 66 to 74 not yet added. MEASURED: its bytes now equal the landed Root Picks file; neither tool can replace a file under drafts/round-7/kit/ (stage7.py check 4; stage7_parts.py REPLACE reaches only references/kit/parts/). PROPOSAL: root's own step after stage7, as in STAGE-PLAN-3B.
- STATED: KG14 two-reader file and the two readers' TSVs: ready rows below, held out of the tables for root's word only, because a third reader is still seated on part of that read (root's brief), and landing 21 left out every file of a reading that may still be seated. If root says land them, these three rows move into Readings; the files would be copied to land5/readings/ then (none copied now).

| repo name | sha256 | bytes | px | present path under r6/kit/ |
|---|---|---|---|---|
| Rouge lite Game - Round 7 Kit - KG14 Two Readers.md | `69ef726f0648344fc797d171b8b5cb3437e146aa12429ef394fe7041141c7e9f` | 7,020 | - | (copy to land5/readings/ on root's word) |
| Rouge lite Game - Round 7 Kit - KG14 Read knight_builder_a.tsv | `8818a45de3591419819e9c793f3d044bc41fc5a4ba954234f634c8f7ebb8826d` | 37,782 | - | (copy to land5/readings/ on root's word) |
| Rouge lite Game - Round 7 Kit - KG14 Read look_developer_b.tsv | `c83c132892eb3630bef3368989ab5ed90931d5486700e3d82e05c1ec2973db1b` | 51,183 | - | (copy to land5/readings/ on root's word) |

MEASURED: 3 files, 95,985 B.

## Held (no rows)

- MEASURED: x_kbb_KBB24_stepcheck (5 files: the step-check note and four .py): the note and two of the scripts name a card of a held packet (PAB28 grep rule). Held.

## Grep (MEASURED, PAB28 rule, full output read, not cut)

- MEASURED: Card ?[0-9]: hits only in the Reading W forms, score, key and card file names, which name Reading W's own two cards (not a held packet). The W score and horse_builder_b's form carry the same disclosure line naming held packets and a held packet's reader folders, no card number (root: yes).
- MEASURED: control: the title inventory ("title logo above controls") and the pips readings (synthetic must-fail controls), not a control card.
- MEASURED: planted: the desk index (one line) and the KG13, KG15, KG19 and KG22 readings use it for the desk's own test plants ("take": "planted", pilot plants), not for a blind card or place.
- MEASURED: key: only in the sense of key colour, key cap or a JSON field name. control card: 0 hits.

## Dry run (MEASURED)

`DRYRUN=1 PLAN=r6/kit/STAGE-PLAN-6.md python3 r6/kit/tools/stage7.py`: exit 0 (run again after the 108 TSV row was taken out). Last lines:

```
raw         0 links              0 bytes
records     4 links        216,859 bytes
readings    6 links        783,403 bytes
proofs     21 links      3,504,137 bytes
rows 31  links 31  already there 0  bytes linked 4,504,399  new bytes on disk 0 (hard links)
target names unique: yes  checks failed: 0  free disk 1530 MiB (floor 1450)
DRYRUN=1: nothing written.
```
