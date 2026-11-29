# Decision audit: SCREENS-run.md and SCREENS-menus.md

Auditor: the screens decision auditor. Written 6:07 PM MT, Nov 28, 2026.

Files read: `game-plan/SCREENS-run.md` (736 lines, last changed 12:50 AM file time, unchanged during this audit), `game-plan/SCREENS-menus.md` (419 lines; the author revised it during this audit, and line numbers below are for the 1:05 AM file-time version), `game-plan/SPINE.md`, `game-plan/LEAD-RULINGS.md`, `game-plan/GAME-PLAN-systems.md`, `game-plan/BALANCE.md`, `game-plan/ENEMIES-bosses.md`, `game-plan/ENEMIES-lords.md`. No file in `game-plan/` was edited.

The menus author's revision fixed most of the menus brief problems I had found: EXCHANGE now reads BUY (LR5), the Store has six tabs including Horse Cloth (LR7), there are three singles (LR6), the record is `Longest survived` or a tick and `Cleared` (LR14), MO4-1 is the War Wolf (LR16), and the boss names come from `ENEMIES-bosses.md`. Those are not listed below. The run file has not been revised, so every brief problem in it is still open.

Update, after the report: the menus author fixed findings 20 to 23 and 27. I confirmed this in SCREENS-menus.md: there is one shared save state, the first-clear reward and `Win the level before` are in, so are the prior-lord tooltip and the first-launch menu gates, and the Loadout buy exception now appears at line 342. Those five rows are closed.

Second update: the run author fixed findings 1 to 19 and 24 to 26. I spot-checked SCREENS-run.md:
- Brief B now has one Card Frame, labelled badges, Whetstone `Raises damage`, element and mount lines, `1 of 3`, and stacked upright phone rows.
- Brief A is at a parked 15:00, with two phase notches and Phase 1/3. That fits Castellan Vane's three phases (ENEMIES-lords.md 50).
- Brief A has the stake-and-banner arena, and the LR11 bar at x 389 to 927.
- Victory reads 15:00, SEALS is removed, and Pause says LEAVE.

All 27 findings are now closed. One judgment call is left for the lead. The new phone row 2 shortens the health bar to end at x 320 and moves the timer off centre (x 348 to 466) to fit the kill count beside the gold (x 492 to 652). Nothing overlaps, but the gaps are 12 to 28 px, and the timer is no longer centred.

## Findings

Worst first. BLOCKS means a build agent or painter would build the wrong thing. MISLEADS means a reader would come away with a wrong rule or number. SMALL means a cosmetic or wording fix.

| # | How bad | File and line | What is wrong | Fix | Source |
|---|---|---|---|---|---|
| 1 | BLOCKS | SCREENS-run.md 670 (brief B, card 3) | Whetstone card reads `Crit Chance +8%`. Whetstone is the Damage relic. | `Damage +8%` (rank 1). | GAME-PLAN-systems.md 136; BALANCE.md section 3 (`Damage +8%` per rank) |
| 2 | BLOCKS | SCREENS-run.md 668 to 670 (brief B) and 729 (DR-8) | Card frames are colour-coded (iron-gold, gold, silver), and DR-8 asks for colours that carry meaning (iron = weapon, silver = relic, gold = evolution, crimson = mutation). | Use one Card Frame, the equipped cosmetic frame. Put meaning in labelled badges: Weapon or Relic, NEW, EVOLVE READY, MUTATION. Strike the frame names from the three card lines and close DR-8 and Question 7 as settled. | LR8 |
| 3 | BLOCKS | SCREENS-run.md 657 to 661 (brief A), with the scene in item 5 | The HUD sample shows lord Castellan Vane at `07:42`. A lord comes only at 15:00 on level 10, with the clock parked. At 7:00 on a Keep level the boss is a Giant (for example Giant Battering Rammer on level 4). | Either keep Castellan Vane, set the timer to a parked `15:00`, and add the lord bar's phase notches and current-phase mark, or keep `07:42` and name a level boss such as `GIANT BATTERING RAMMER`. | ENEMIES-bosses.md 776 to 787 (schedule), 84 to 93 (HUD); ENEMIES-lords.md 39 |
| 4 | BLOCKS | SCREENS-run.md 660 (brief A item 4), 709 (Question 4), 728 (DR-7) | The phone boss bar is still offered as `Option B OR Option A (centred 467 to 829)`. LR11 settled on the full width. | Keep only: bar x 389 to 927 on the 941 px art, name centred above. Delete the OR clause and Question 4. | LR11; Brandon, message 37, Nov 28, 2026 |
| 5 | BLOCKS | SCREENS-run.md 657 (brief A item 1) | The kill counter is marked `if adopted`, is placed `top-right`, and is drawn with the counter before gold. LR10 settled it: a kill count beside the gold. On the upright phone there is no room on the gold row (see section 6 below). | Make it firm. On computer, iPad and sideways phone: skull and count directly left of gold. On upright phone: right-aligned under gold and pause, x about 798 to 928, y about 232 to 266. | LR10; MEASURED on UI18-2 |
| 6 | BLOCKS | SCREENS-run.md 660 (brief A item 4) | `Nameplate and crimson seal centered at x = 658` puts the seal at about x 630 to 687, y 217 to 268. That overlaps the gold plate's lower edge (x 669 to 840, ends y about 220), and the leaves (about x 555 to 762, y 230 to 262) sit about 10 px under it. | Move the whole boss block down 12 to 15 px (bar about y 327 to 363, still level with slot row 2, which ends at y 365), or drop the seal on the phone and keep only the nameplate. Draw the kill count first, then check the seal clears it. | MEASURED on UI18-2 |
| 7 | BLOCKS | SCREENS-run.md 696 (brief F item 2) and 570 | The Victory sample keeps `TIME 9:12`, and line 570 says `9:12 fits`. A level is won only by killing the last boss, which starts when the wave clock reaches the level length (10:00, or 15:00 on a lord level) while the clock is stopped for fights. No victory can read 9:12. | Victory time at least the level length: `10:00` on level 4, or `15:00` with a lord, since this sample shows a mount unlock. | SPINE.md (One level); GAME-PLAN-systems.md section 11; ENEMIES-bosses.md 776 to 787 |
| 8 | BLOCKS | SCREENS-run.md 676 (brief C item 2), 722 (DR-1), 706 (Question 1) | Brief C tells the painter to `update all gold counter numbers to the finalized gold scale`. The drawn chest gold of +60, +150 and +250 already equals BALANCE's chest gold, so the instruction would change correct numbers. DR-1 still proposes 100 to 400 gold a run and chests of +30, +75 and +150, which contradicts BALANCE. Question 1 is settled by LR19. | Brief C: keep +60, +150 and +250. Close DR-1 and Question 1, and cite BALANCE. | LR19; BALANCE.md (chest gold 60, 150, 250) |
| 9 | BLOCKS | SCREENS-run.md 696 to 697 (brief F) | The Victory and Defeat gold samples are not BALANCE numbers. Victory `+90`: a Land 1 first clear banks about 1,150 to 1,450. Defeat at `6:40`: BALANCE says 54 is a Land 1 defeat at about minute 2, and a mid-level defeat banks about 200 to 400. The brief also gives the painter no figure for each gold line. | Give each line a BALANCE number. Example Victory on level 10: Collected, quarter bonuses 25 each, clear 300 (lord), first clear +400 (lord). Example Defeat at 6:40: 75% kept, quarters, +10, total about 200 to 400. The `-25%` line should show its gold amount, not only a percentage. | BALANCE.md section on gold (defeat_keep_share, clear and first-clear bonuses) |
| 10 | MISLEADS | SCREENS-run.md 661 (brief A item 5) | `Glowing circular boss arena ring` is the wrong look. The arena is a 0.4 L band with a dark border, a lighter fill and inward ticks, and a low wall of land material: on the Keep, sharpened stakes and torn blue banners. On the upright phone the side walls are out of view. `Only scattered XP gems left` contradicts the field clearing, which pulls all gems and gold to the knight over 1.0 s. | Draw the stake-and-banner ring, with radius 8 L around a lord or 6 L around a boss. Show no leftover gems. On phone, show only the top and bottom wall arcs. | ENEMIES-bosses.md 64 and 77 |
| 11 | MISLEADS | SCREENS-run.md 657 to 661 (brief A) | The HUD scene has no mount mutation, although the sample build would show it: Greatsword at rank 3 gives a stage 2 Steel mutation, and a rank 5 Lance with Gilded Spurs reaches stage 2 of its line. The plan says mutations show on the horse. | Name the visible mutation on the horse (for example War Barding plates at stage 2) so the HUD agrees with the card and Stable pictures. | GAME-PLAN-systems.md (stage 2 at weapon rank 3); SCREENS-run.md 727 (DR-6, `show mutation visually on the horse`) |
| 12 | MISLEADS | SCREENS-run.md 667 to 670 (brief B item 3) | Cards lack two lines the plan requires, the element and the mount change the card brings, and the `1 of 3` chain on evolution partners. There is no upright phone version: LR9 wants three stacked rows on upright phone. | Add "element" and `mount change` lines to each card and `1 of 3` where it applies. Add a stacked upright phone picture and a sideways phone picture. | GAME-PLAN-systems.md 174 to 182; LR9 |
| 13 | MISLEADS | SCREENS-run.md 671 (brief B item 4) and 730 (DR-9) | The Skip caption says `+20% XP`. No skip share is set in BALANCE. DR-9's claim that Vampire Survivors' Skip `returns 20% XP` is not in either cited page: the wiki says the player can `retain some experience`, and the teemo page gives no percentage. `As of July 2026 update` for Banish is also not in the cited page. | Caption `Skip`, with the share left as a BALANCE setting to add. Correct the DR-9 cells to match the pages. | [VS wiki, Level up](https://vampire.survivors.wiki/w/Level_up); [teemo economy page](https://teemo.dev/game-design/vampire-survivors/systems/economy-and-resource-design/); BALANCE.md (no skip value) |
| 14 | MISLEADS | SCREENS-run.md 684 (brief D item 2) | Fusion: `+1 Weapon Slot if fusion frees a slot` is still conditional, and Question 6 still asks it. LR13 settled it: fusion frees a slot and the card says so. | Make it firm: fused card reads `Weapon slot freed`, and the HUD's freed slot is drawn empty. Close Question 6. | LR13; GAME-PLAN-systems.md 153 and 241 |
| 15 | MISLEADS | SCREENS-run.md 691 (brief E item 3) | Pause buttons read `QUIT RUN`. The plan's name is `Leave`. The plan says Pause also shows time and gold so far, which the brief omits. The 75% line cites no setting. | Buttons: RESUME, SETTINGS, LEAVE, RESTART. Add time and gold so far. The confirm shows the gold kept (BALANCE `gold_kept_on_death`, `the same 75%, no bonuses`). | GAME-PLAN-systems.md 361, 450 and 451; BALANCE.md 337 |
| 16 | MISLEADS | SCREENS-run.md 696 (brief F item 2) | The mount unlock is drawn as a strip on Victory. The plan puts a separate Mount won screen before Victory after a lord, and only a lord gives a mount. A lord Victory must also show the lord and the phase reached on Defeat. | Victory sample on Borderland Keep level 10 at 15:00: unlocks list shows `Giant Boar` (beat Castellan Vane). The Defeat sample against a lord adds `Phase 2 of 3` (or as drawn). The Mount won screen is a separate picture (section 5). | GAME-PLAN-systems.md 301 and section 11; ENEMIES-lords.md 39 |
| 17 | MISLEADS | SCREENS-run.md 710 (Question 5), 736 (DR-15), 696 | `SEALS 2/3` is still put to the lead as open. LR12 removed it. | State `remove SEALS 2/3` without the `unless approved` clause. Close Question 5. | LR12 |
| 18 | MISLEADS | SCREENS-run.md 707 and 708 (Questions 2 and 3) | Level badge placement and the kill counter are asked as open. LR10 keeps the level badge and health top left, and adds the kill count beside gold. | Close both questions. | LR10 |
| 19 | MISLEADS | SCREENS-run.md 729 (DR-8, Survivor.io cell) | It says Survivor.io shows `evolution synergy reminder text beneath compatible cards`, citing Level Winner and Dumb Game Lab. Neither page says this. Level Winner says only `Each level, you'll be presented with 3 choices`. | Keep the three-choice fact. Mark the reminder text UNKNOWN. | [Level Winner guide](https://www.levelwinner.com/survivor-io-guide-tips-tricks-strategies-to-slay-hordes-of-zombies-and-save-the-city/); [Dumb Game Lab](https://dumbgamelab.com/ref/en/survivor-io/) |
| 20 | MISLEADS | SCREENS-menus.md 359 (B Store brief) with UI16-2 | The brief asks for owned, achievement-only, buyable and short-gold states but sets no save state. The drawn sample makes Blighted Mire armour OWNED and Borderland Keep and Blackwood Weald armour on sale while the main menu sample is on Keep level 4. Land armour goes on sale only after that land's lord. The check at line 283 notes this for Frostpeak, but the brief does not pass it to the painter. | Fix one sample save for all menu pictures (for example Keep cleared, Weald level 4). Then Keep armour is buyable, Weald and later land armour show `Beat the Horned Warden` (and so on), and achievement locks name the task. | GAME-PLAN-systems.md section 10; SCREENS-menus.md 283 |
| 21 | MISLEADS | SCREENS-menus.md 354 (land view brief) | The panel lacks the first-clear reward, and the locked levels lack their text. | Add `First clear +200` (for a lord level, +400) to the level panel, and `Win the level before` on a locked level's tooltip. | GAME-PLAN-systems.md 27; BALANCE.md first-clear bonus |
| 22 | MISLEADS | SCREENS-menus.md 353 (realm brief) | The brief does not say what a locked land shows. | Locked land: fog, lock, and `Beat Castellan Vane` (the lord of the land before), with no 0/10 count until the land is open. | GAME-PLAN-systems.md section 11 (Locked tooltip, `What opens it`) |
| 23 | MISLEADS | SCREENS-menus.md 351 (main menu brief) | There is no first-launch or early state. Codex, Stable and Achievements appear over time, and the first launch goes from the title straight into LA1 level 1. | Add a picture of the early menu: Store and Upgrades only, with Stable and Codex hidden. | GAME-PLAN-systems.md D48 (after section 11 table) |
| 24 | SMALL | SCREENS-run.md 658 and 670 | Brief A has Whetstone already owned (1 pip), while brief B offers Whetstone as `New`. | Either draw brief B's moment before Whetstone is owned and remove it from brief A, or offer Whetstone `Rank 1 -> 2` on the card. | Internal consistency |
| 25 | SMALL | SCREENS-run.md 668 | `Damage +15%` for Greatsword rank 2 to 3 does not match BALANCE rank multipliers (1.35 to 1.75, so about +30%). | Use BALANCE's step, or name the per-hit change from the weapons part. | BALANCE.md section 3 |
| 26 | SMALL | SCREENS-run.md 696 to 697 | `KILLS 1,284` repeats the drawn gold `1,284`, which looks like painter reuse rather than a real sample. | Pick a kill count that fits 15:00 on a lord level. | MEASURED on UI18-2 and UI11-2 |
| 27 | SMALL | SCREENS-menus.md 360 and 342 | The Outfitter opens from Loadout (it matches the plan), but line 342 says `buying looks stays in B Store`, while LR5 also allows buying a locked weapon in Loadout. These are consistent only if the reader knows that weapons are not looks. | Add `weapons can be bought in Loadout (LR5); looks only in Store`. | LR5; GAME-PLAN-systems.md 408 |

## Section 1: Measured claims checked

| Picture | Claim | Holds |
|---|---|---|
| UI18-2 (941 by 1764, label bar y 0 to 91) | Slots end at x 369; boss bar x 383 to 745; nameplate x 410 to 714; pause x 852 to 927 | Holds. MEASURED: slot right edge x 369 to 370 on both rows; bar x 383 to 746, y about 315 to 351; nameplate x 410 to 714; pause x 852 to 928, y 153 to 227. |
| UI18-2 | Whetstone in weapon row and again in relic row | Holds. Top row: sword, lance, grey bar; bottom row: gold spurs, grey bar. |
| UI18-2 | Knight holds the wrong weapon | Holds. The knight carries a lance inside a ring of flaming axes. |
| UI3-1 (Round 3, 1672 by 1054) | Four cards; buttons Reroll 2, Skip, Banish 1; no Hold; build strip of 2 | Holds. Mutation badge sits on Gilded Spurs (a relic). The frames are iron, silver, gold and crimson. |
| UI11-2 | `SEALS 2/3`, `TIME 9:12`, `KILLS 1,284`, `GOLD +90`, one CONTINUE button | Holds. |
| UI10-3 and UI17-1 | Title reads ROUGELITE | Holds on both. UI17-1 also shows `Crit +8%` under Whetstone and a blue gem `36`. |
| UI12-1 | Number of lands | Six (Borderland Keep 3/10, Blackwood Weald, Blighted Mire, Scorched Wastes, Frostpeak Pass and Ashen Citadel at 0/10). Holds. |
| UI12-2 | Levels 1 to 3 ticked, 4 selected with knight, 5 to 10 locked; panel BOSSES Siege-Breaker Ogre and Castellan Vane; LENGTH 10:00; BEST TIME 8:21; START | Holds. Castellan Vane on level 4 is wrong (he is the level 10 lord). |
| UI11-3 | MIGHT 120, HEALTH 60, SPEED 195; three rows; REFUND with an empty circle | Holds. Prices are off the BALANCE scale (Damage rank 4 would be 5,600). |
| UI16-2 | Five tabs; EXCHANGE 600; ACHIEVEMENT lock; coin 1,240 | Holds. Also Blighted Mire OWNED (finding 20). |
| UI14-1 moment 2 | Both cards, including Gilded Spurs, crack and shatter | Holds. Both card frames break apart into fragments. |

## Section 2: Painter briefs line by line

Run file briefs A to F: every line was checked, and the problems are findings 1 to 19 and 24 to 26. These lines are right as written:

- Brief A item 2: weapon row and relic row, Ready mark on the rank 5 Lance, Whetstone only in the relic row.
- Brief A item 3: thin health bar under the horse and an off-screen chest arrow (LR10, plan D23).
- Brief C items 3 to 5: Skip cue on every chest from the first chest, and the Redraw beside Collect variant.
- Brief D item 1: Gilded Spurs kept whole (LR13), and the real Sunderlance effect text.
- Brief F items 4 and 5: damage table, plus Victory buttons Next Level, Upgrades, Retry, Main Menu and Defeat buttons Retry, Upgrades, Main Menu. These now match plan section 11.

Menus brief table (lines 349 to 363): after the revision, the remaining problems are findings 20 to 23 and 27. Checked and right:

- Levels L4 and L10 boss names and times (ENEMIES-bosses.md 645 to 661 and 776 to 787).
- Giant Boar from Castellan Vane (plan line 301).
- War Wolf and Dire Wolf (LR16).
- Six Store tabs, BUY, three singles, Longest survived and Cleared.
- Whetstone as Damage, DUSK KNIGHT title, no gem.
- Card Frames as cosmetic.

## Section 3: Decision records

Links opened: VS wiki Level up, Results and Treasure Chest; teemo UI/UX and economy pages; survivorslikes VS page; Dumb Game Lab Survivor.io; Level Winner; Pocket Gamer guide; AllClash.

| Record | Result |
|---|---|
| Run DR-1 | VS cells hold ([Treasure Chest](https://vampire.survivors.wiki/w/Treasure_Chest): 100 to 1,000 base gold). Survivor.io cell holds: `2,500 gold + 1,000 EXP`, the same in all six lost runs ([Dumb Game Lab](https://dumbgamelab.com/ref/en/survivor-io/)). The proposal column is wrong (finding 8). |
| Run DR-3 and DR-4 | VS cells hold: `Enemy and gold count in top right corner ... Player health bar below avatar` ([survivorslikes](https://survivorslikes.com/videogame/vampire-survivors/)). The Survivor.io health bar placement is still UNKNOWN: no opened page says where it sits. |
| Run DR-6 and DR-7 | Survivor.io boss cell filled in: before a boss `all other enemies on the map die, the battle zone becomes confined`, and the ring `appears as a boss arena (and doesn't move)` ([PocketGamer.biz](https://www.pocketgamer.biz/how-innovation-and-iteration-has-transformed-survivorio/)). A player answer says `At the top, the red bar represents the boss's health points` ([r/Survivorio thread](https://www.reddit.com/r/Survivorio/comments/1j6afjf/can_someone_explain/)). That is STATED, possibly about an event mode, and the exact phone coordinates stay UNKNOWN. The chest pointer cell holds ([Pocket Gamer](https://www.pocketgamer.com/survivor-io/guide/)). |
| Run DR-8 | Card count holds for both games ([VS Level up](https://vampire.survivors.wiki/w/Level_up): `3 or 4 unique options`; Dumb Game Lab `three-card pick`). The reminder text claim is wrong (finding 19). The proposal colours conflict with LR8 (finding 2). |
| Run DR-9 | The 20% figure and the July 2026 date are not in the sources (finding 13). Survivor.io `cannot skip` holds (Level Winner). |
| Run DR-10 | VS skip rule holds: `After the first six chests, the animations of chests with one or three items can be skipped` ([Treasure Chest](https://vampire.survivors.wiki/w/Treasure_Chest)). Survivor.io skip stays UNKNOWN. |
| Run DR-13 | VS cell holds (survivorslikes lists the Stats Sidebar, Options, Quit, Resume and Open Grimoire). The Survivor.io `Total Damage` tab in pause and the overkill complaint hold ([AllClash](https://www.allclash.com/survivor-io-evo-skill-guide-tier-list/)). |
| Run DR-14 | VS cell holds ([Results](https://vampire.survivors.wiki/w/Results): time, gold, level, enemies defeated, weapon level, damage, time and DPS). Survivor.io: Dumb Game Lab lists `a 2:13 run result` screen and a fixed lost-run reward. A per-line gold breakdown is UNKNOWN. |
| Run DR-2, DR-5, DR-11, DR-12, DR-15 | Cells consistent with their links as quoted. Not every peer link was opened. |
| Menus M1 to A3 | The revised records cite the rulings correctly (LR5 to LR8, LR14 to LR16, LR18). The medievalfun image links were not opened as images; their MEASURED labels rest on the author. |

## Section 4: Redraw bar and where ours is worse

Against Brandon's bar: no run screen is kept to save work where both games do better. UI14-3 "keep" is a decorative loop, so that is fair. In the menus file, UI15-1 and UI15-2 are kept as reference. I checked UI15-2: it already shows lore, land, slain count and stats, so keeping it is fine. The chest set (UI13) gets light polish only, and that is fair: Brandon approved its look, and our skip-from-first-chest rule beats the VS six-chest lock.

Where ours is worse today (pictures as drawn):

- HUD: VS shows kills and gold top right and a health bar under the player ([survivorslikes](https://survivorslikes.com/videogame/vampire-survivors/)). None of our three HUD pictures has either.
- Phone HUD: our top third carries 12 slots, the badge, the timer, gold and the boss block. VS keeps equipped items off the live HUD ([teemo UI/UX](https://teemo.dev/game-design/vampire-survivors/systems/ui-ux-design/)). LR10 keeps the two rows, so the fix is tight spacing, not removal.
- Results: VS shows a full weapon table with damage and DPS. Our UI11-2 shows four numbers and an invented seal score. Brief F fixes this only if findings 7, 9 and 16 are fixed.
- Pause: VS has a stats sidebar and recipe book, and Survivor.io a damage tab. Our UI11-1 has three buttons. Brief E fixes this, apart from finding 15.
- Level-up: ours draws four cards and two build slots. Both games use three choices. Brief B fixes the count but not the colour rule or the phone layout.
- Boss arena: Survivor.io clears the field and locks a fixed ring. Ours plans the same, but brief A draws a glowing ring instead of the planned stakes and banners.

Missing states not asked for in either brief:

- Not enough gold, on Upgrades, Store and Loadout BUY. The menus brief asks for it in Store and Upgrades only, not Loadout.
- Empty states: no save on the main menu (asked for), no looks owned beyond the default in the Outfitter, and nothing banished or held in level-up.
- Locked states on the realm land and level tooltips (findings 21 and 22).
- First time: the first card, the first chest and `Hold to ride` teaching. None is drawn.
- Controller focus on every run screen. The run file asks for none, and the menus file asks for it on two screens.
- Phone held sideways for every run screen. The run file never names it.

## Section 5: Every screen or state with no picture yet

Devices: C computer, I iPad, P upright phone, S phone held sideways (LR18). All four are needed unless the row says otherwise.

| Screen or state | Devices still to draw | What the picture must show |
|---|---|---|
| Title, Press to start | C I P S | DUSK KNIGHT logo, Press to start (key, tap or button prompt per device) |
| First launch into LA1 level 1 | C I P S | Title goes straight to the run with no menu, then `Hold to ride` |
| Main menu, early state | C I P S | Only the entries opened so far (Codex, Stable and Achievements hidden, D48) |
| Main menu B, no save | C I P S | No Resume; Level Select first |
| Main menu B on iPad and sideways phone | I S | Layout B as on UI10-3 and UI10-4 |
| Controller focus, all menus | C I S | Visible focus ring and a disabled state |
| Settings, all six groups | C I P S | Sound, Display (blood, shake, flashing, damage numbers, off-screen arrows, text size), Danger marks colour-safe, Controls, Gameplay, Language, Save export, import and delete |
| Delete save confirm | C I P S | Two steps, then confirm twice |
| Resume run prompt | C I P S | Saved level and time; Resume, Abandon |
| Locked tooltip | C I P S | What opens it: for a level `Win the level before`, for a land `Beat (lord)`, for a mount the lord and land, for a look the achievement task |
| World map realm on iPad and phones | I P S | Eight lands, locked lands under fog |
| Land view on computer, iPad and sideways phone | C I S | Ten levels, cleared tick, locked, level 10 lord panel, first-clear reward |
| Loadout, Outfitter, Upgrades, Store, Stable, Codex (three tabs) | I P S | The same content as the computer picture after redraw |
| Buy or Refund confirm | C I P S | Item, coin and price; BUY or Refund, Cancel; the same box from Store, Upgrades and Loadout |
| Not enough gold | C I P S | Price shown short, BUY disabled with the gold needed |
| Run HUD on sideways phone | S | As computer, with kill count beside gold |
| Run HUD with a lord | C I P S | Parked 15:00, phase notches, current phase, shield hatch and text cue in breaks |
| Run HUD, Dread, Runner and twin bars | C I P S | DREAD prefix with second iron band; Runner escape bar with gate icon under the health bar; twin bar with divider |
| First-run teaching | C I P S | `Hold to ride`, then short captions at the first card and first chest |
| Level-up, upright phone and sideways phone | P S | Three stacked rows on P (LR9); build strip; four buttons |
| Level-up with fusion and stage 2 mutation cards | C I P S | MUTATION badge on the weapon card, element line, mount change line |
| Weapon revealed | C I P S | New weapon, `lent for this run`, Continue |
| Boss warning | C I P S | 3 second banner with name |
| Leave or Restart confirm | C I P S | Gold you keep (75%, no bonuses); Yes, No |
| Revive prompt | C I P S | Rise again or Fall |
| Mount won | C I P S | The new mount (for example Giant Boar after Castellan Vane); Continue |
| Victory and Defeat on iPad and phones | I P S | Brief F content, stacked on P |
| Defeat against a lord | C I P S | Lord and phase reached |
| Controller lost | C I S | Paused; Reconnect, Resume |
| Chest, evolution and fusion on phones | P S | Skip cue placement, Collect and Redraw |
| Campaign end and credits | C I P S | Ending, credits, Continue |

## Section 6: Upright phone boss bar (Brandon message 37)

Brandon, Nov 28, 2026, message 37: "should be centered right there in that space or just use all the available space right there". LR11 took the second reading.

MEASURED on UI18-2 (941 px wide, label bar y 0 to 91):

| Element | x | y |
|---|---|---|
| Slot rows (right edge) | ends 369 | row 1 about 240 to 298; row 2 about 309 to 365 |
| Health bar | 15 to 402 (with level oval) | 162 to 214 |
| Timer `07:42` | 466 to 592 | 162 to 200 |
| Gold plate | 669 to 840 | about 160 to 220 |
| Pause | 852 to 928 | 153 to 227 |
| Current boss bar | 383 to 746 | about 315 to 351 |
| Current seal | 533 to 590 | 217 to 268 |

What collides with the wider bar:

- The bar itself at x 389 to 927, y 315 to 351 fits: it starts 20 px right of the slots and ends at the pause button's right edge. Brief A's numbers hold.
- The seal and leaves, centred at x 658, overlap the gold plate's bottom by about 3 px and sit 10 px under it (finding 6).
- Kill count: it cannot sit beside gold on the gold row. The gap from timer to gold is 77 px (592 to 669), and from health to timer 64 px. Neither fits a skull and a three-digit number at the plate height. Put it right-aligned under gold and pause, at about x 798 to 928, y 232 to 266. The boss nameplate then needs to start below y 270, so move the boss block down 12 to 15 px or drop the seal on the phone.
- Timer: no collision. The timer ends at y 200, above the nameplate.
- A Runner escape bar needs its own row below y 365, under the boss bar, clear of the slots.
- The off-screen chest arrow must avoid the right edge from y 150 to 370.

## What could not be checked

- The exact Survivor.io HUD positions for the health bar and kill count, and the boss bar on phone. No opened page gave coordinates.
- Survivor.io chest skip and a per-line results breakdown.
- The medievalfun image links and the peer links (Halls of Torment, Brotato, Dead Cells and others) were not all opened.
- UI11-1, UI11-4, UI13 and UI18-1 were not measured again in pixels. I relied on the run author's inventory for those.
