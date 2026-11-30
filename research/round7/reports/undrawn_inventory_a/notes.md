# Undrawn inventory A: what the player owns or picks up

Written Monday, Nov 30, 2026 (Mountain Time), by undrawn_inventory_a. Nothing here is approved. No picture was made, opened or copied. No file outside this folder was changed.

Files: `inventory.jsonl` (179 rows), `build.py` (the script that wrote it; run `python3 build.py` to rebuild), `counts.md`.

## Counts by kind and state (MEASURED from inventory.jsonl by build.py)

States: P Brandon's words cover it; D drawn, no words of his; F drawn and shown with a fault; W waits on him; N not drawn.

| Kind | P | D | F | W | N | Rows |
|---|---:|---:|---:|---:|---:|---:|
| knight | 1 | 3 | 0 | 1 | 2 | 7 |
| cosmetics | 2 | 6 | 0 | 1 | 5 | 14 |
| mount | 8 | 5 | 1 | 1 | 1 | 16 |
| starting weapon | 0 | 4 | 0 | 1 | 0 | 5 |
| weapon | 0 | 14 | 0 | 0 | 0 | 14 |
| evolved weapon, in play | 18 | 0 | 0 | 0 | 0 | 18 |
| evolved weapon, icon | 0 | 17 | 1 | 0 | 0 | 18 |
| fused weapon, in play | 6 | 0 | 0 | 0 | 0 | 6 |
| fused weapon, icon | 0 | 6 | 0 | 0 | 0 | 6 |
| relic | 0 | 12 | 0 | 0 | 0 | 12 |
| mutation stage | 18 | 0 | 0 | 0 | 0 | 18 |
| mutation | 2 | 1 | 0 | 1 | 4 | 8 |
| pickup | 0 | 6 | 0 | 0 | 8 | 14 |
| currency | 0 | 1 | 0 | 0 | 0 | 1 |
| icon | 1 | 2 | 0 | 0 | 7 | 10 |
| store | 0 | 1 | 2 | 0 | 0 | 3 |
| achievement | 0 | 0 | 1 | 0 | 0 | 1 |
| chest opening | 1 | 2 | 0 | 1 | 0 | 4 |
| evolution moment | 1 | 0 | 3 | 0 | 0 | 4 |
| **All** | 58 | 80 | 8 | 6 | 27 | 179 |

A row is one named thing or, where I did not list each, one class (the note says so). So the counts are rows, not pictures.

## How I marked things (my reading, not a rule)

- P only where PLAN.md quotes him. Several P rows rest on general words ("all of these look great"), not on a code he named. The note says so each time.
- Roast Haunch, Rallying Horn and Powder Keg are marked N. A healing, a magnet and a bomb picture exist on PA4, but they show other objects. If Project Planner would rather rename the plan than redraw, these three become D.
- White Hart is marked F because its Round 6 second take failed; it also waits on Brandon.
- Screens are marked F when any shown tile carries a fault, even if most tiles passed.
- The plan names no bundles, no second currency and no badge art for achievements. I made no rows for them.

## Not drawn (N), grouped

Pickups (name only, not enough to draw): Stillwater Phial, War chest, Gold pouch, Gold purse, Shrine, and the named Roast Haunch, Rallying Horn, Powder Keg.
Status icons (shape given, no size or colour): Bleed, Burn, Chill, Freeze, Shock, Smite, Rot.
Cosmetics: Crimson Standard default banner (enough to draw), Standard Frame default card frame, card frames matched to kit UI17-1, horse cloth on the eight other mounts (not enough), dyes on the 18 other armour sets.
Mounts: reveal paintings for War Wolf, Aurochs, Sabre Cat, War Bear, Wingless Drake, White Hart.
Mutations: on War Wolf, Aurochs, Sabre Cat; on the ember-red Drake MO14-2; stages 1 and 2 and single lines off the horse; the new-stage glow.
Knight: death moment; hit flash, outline pulse and recoil.

Drawn with a fault that leaves the right picture missing: Morning Star of Ruin icon with two balls (WE-EV6-3 shows three).

## Evidence

MEASURED now (commands run in this session, after my notes were compacted):
- `grep -c -i -F` over `references/SHEETS-PLAN.md`, `tdr/references/drafts/round-3..5/README.md` and `r6_drafts/.../round-6/README.md`: Stillwater 0, War chest 0, pouch 0, status icon 0, Crimson Standard 0, Standard Frame 0, reveal painting 0, two balls 0. "purse" 2 hits, both the words "Already in your purse" on screen UI63. "Bleed" 3 hits, all "full-bleed" canvases.
- `game-plan/GAME-PLAN-systems.md` lines 126, 128 ("to be drawn": Stillwater Phial, War chest); line 122 ("Gold coin, gold pouch | Gold | PA4"); line 145 (Morning Star: "The icon EV6-3 draws three; the icon is redrawn to two"); lines 172 to 177 (status icons "To be drawn"); line 393 ("mount reveal (to be drawn)"); line 495 ("UI16-2 draws the first five; Horse Cloth is to be drawn"); lines 561, 563 ("no picture yet" for Revive prompt and Mount won); line 589 (shrine arrows).
- `game-plan/BALANCE-build.md` line 127 (coin 1, pouch 10, purse 50). `game-plan/BALANCE.md` line 1068 and `ENEMIES-bosses.md` line 186 (dread chest is the stronger Runner's war chest of 5).
- `game-plan/GAME-PLAN-catalogue.md` line 152 (White Hart "approved by Brandon ... (LR111)") and line 466 (reveal paintings "remain to draw"). `PLAN.md` line 85 ("He chose no detail of it").
- `PLAN.md` lines 273, 274, 279, 289, 299, 300, 342, 348, 420, 424, 432, 476, 613, 614: his quoted words, found by `grep -n -F`.
- `r6_drafts/.../round-6/LANDED.json`: MO16-1 fault, MO16-1_c pass; UI55-1 pass; UI59-3 and UI59-4 all moments fault; UI60-1_m1_c pass; UI75-1, 75-2 pass, UI75-3_m3 fault; UI76-4 fault; UI77 m2 fault; UI79-3, 79-4 fault; UI81 pass; UI84 pass but 84-4_m2 one fault take; no UI72, UI73 or UI74 tile. Round 6 README line 271: MO16 scored 0.3995 at 76 px against MO4-1, under the 0.400 limit; MO15-1 stays.
- `tdr/.../round-5/README.md` lines 68 to 88, 236 to 254, 396 to 398, 671: device-shape faults on UI23-3, UI24-3, UI25-3, UI37-3, UI38-3, UI52-3; MO15-5 take 1 fault.
- `references/ROUND6-ENTRIES.json`: Crimson Standard and Standard Frame appear only inside UI75 entries (moments m4, m5), as names on the Store screen.

STATED from my earlier reading in this session (I no longer hold the raw output; not re-run):
- Round 3 README and prompts `round-3/prompts/PA3_t1.txt`, `PA4_t1.txt`: what PA3 and PA4 show (cyan shard, violet diamond, emerald cluster, coin pile; glass vial, horseshoe magnet, ceramic orb, oak chest, midnight-blue coffer).
- Round 3 README notes that Iron Snares, Thunder Bell, Pyre Nova, Censer and Winter's Crescent are drawn unlike the plan's rule; lance pennant lion; gold cross on shields.
- Round 3: 102 of 102 sheets passed. Round 4: 143 of 143 tiles complete.
- Catalogue wording for the default banner, default card frame, card frames and horse cloth; the nine achievement names; the 12 store weapons.
- The times of his messages (about 12:50 PM, 2:33 PM and 5:20 PM MT, Nov 28).

UNKNOWN:
- Whether the knight's death moment, hit flash, recoil or the new-stage glow appear inside a run screen picture. I searched words only and opened no picture.
- Whether each mutation tile number matches the stage I gave it (taken from sheet order).
- Whether "MO1" in his words means MO1-1; PLAN.md reads it so.
- The names of the 18 armour sets and 23 dyes against their tiles; I listed them as classes.

## The plan says one thing in one file and another elsewhere

1. Pickups. Systems section 3 names Roast Haunch, Rallying Horn and Powder Keg with picture PA4. PA4 shows a vial, a horseshoe magnet and a ceramic orb.
2. Gold. Systems line 122 says coin and pouch are on PA4. The coin is on PA3 and no pouch is drawn. BALANCE-build has three sizes (coin, pouch, purse); systems has two.
3. Chests. PA4-5 is a "rare evolution chest". Systems section 6 says every chest can evolve and names only Chest and War chest. The drawn rare chest has no plan item; the War chest has no picture.
4. Morning Star of Ruin. Plan: two balls. Icon WE-EV6-3: three. The plan says the icon "is redrawn"; no redraw is ordered.
5. White Hart. Catalogue line 152 says "approved by Brandon". PLAN.md line 85 says he approved nine recommendations as a whole and "chose no detail of it".
6. Stale lines in systems: Horse Cloth tab "to be drawn" (UI40 and UI75 draw six tabs); Mount won and Revive prompt "no picture yet" (UI46, UI30); Stable "UI8-1 ... redraw" (UI41, UI76).
7. In-play pictures unlike the rule: Iron Snares ahead of the horse (plan: behind); Thunder Bell forks leave the bell (plan: bolts drop on foes); Pyre Nova and Censer ahead of the horse (plan: around the knight); Winter's Crescent second glaive follows the first (plan: opposite way).
8. Name: sheets say Dire Wolf, plan says War Wolf (working name, LR16).

## Proposed changes (text only; I edited nothing)

- Systems section 3: either rename the three pickups to match PA4 or order the three named objects.
- Systems lines 122, 495, 561, 563 and the Stable line: bring the picture column up to date.
- Catalogue line 152: use PLAN.md's wording for the White Hart.

## What I did not get to

- BALANCE-weapons.md per-weapon look text beyond the first section and line 242; GAME-PLAN-text.md; SCREENS-menus.md and SCREENS-run.md in depth.
- Per-tile faults in the Round 5 README for UI39 to UI46 beyond the grep above.
- Opening any picture. Every "drawn" here rests on READMEs, SHEETS-PLAN and LANDED.json.
- I ran past the 25 minutes asked.
