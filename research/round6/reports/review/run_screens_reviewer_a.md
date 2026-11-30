# Run screens UI19 to UI25: review (run_screens_reviewer_a)

Written Nov 29, 2026, about 2:40 PM MT. Tiles opened from `references/drafts/round-5/`. The single pictures (852 x 1846 and the like) and the `clean/` and `prompts/` folders are not on this machine, so everything below is judged from the tiles.

## Verdict

- UI19-1 computer, UI19-2 iPad, UI19-4 phone sideways: keep. Seal is the level badge top left, the boss plate has no seal, the bar sits centred under the clock (MEASURED by eye on the tiles; LR57 met).
- UI19-3 upright phone: keep, with one small change. The bar spans 0.408 to 0.990 of the width against the 0.413 to 0.985 target and clears the slots by about 12 px (MEASURED). But the name plate sits left of the bar's centre, because the name and `Phase 1 of 3` are centred together. LR11 says `name centred above it`. Change: centre `Castellan Vane` over the bar and put the phase tag at the bar's right end or under it. Also enlarge `READY` (about 3 pt on the phone, MEASURED). PROPOSAL.
- UI20-1 to UI20-4: change. Moments 2 to 7 (Giant, Dread, Runner x3, Twins) are drawn over a wave field with a full horde, no ring and no boss body. SHEETS-PLAN says regulars are cleared inside a ring (LR33) and each picture is drawn at its fight's ring scale (STATED). Redraw the backgrounds of m2 to m7 over each fight's ring with the boss showing. Keep the bars: the six states are told apart by shape and words. On UI20-3, crop m6 by code to 0.461 (see README fault below). PROPOSAL.
- UI21-1 to UI21-4: change. On every shape, m3 (Found) and m4 (Supplies) use a different card and build-strip design from m1, m2 and m5. The m1 card names are gold on parchment at 1.05:1 fill contrast, readable only through their dark outline (4.9:1) (MEASURED). Pick one card design and redraw the others to match. I recommend m3's dark ink on parchment rows for the upright phone. PROPOSAL.
- UI22-1 to UI22-4: keep. Five moments read in order. `Redraw (1)` and `Redraw (0)` differ by rim and crossed icon, not only colour (looked at on -1 and -3).
- UI23-1 to UI23-4: keep. The 1, 3 and 5 items are named on each shape. The UI23-3 m3 shape fault is fixed: 0.460 (MEASURED).
- UI24-1 to UI24-4: change. m1 and m2 name both parts but not `Sunderlance`, and the sheet's test asks for the evolved weapon named in each moment (STATED). Add a sub-line (`Knight's Lance + Gilded Spurs`, then the result) or rule that the test reads across the strip. The Skip cue is drawn three ways (plain `Skip`, `Skip >>` plate, and `>> Skip` on UI22). Crop UI24-3 m1 by code (0.400). PROPOSAL.
- UI25-1 to UI25-4: keep. Both parents are named in all four moments. Crop UI25-3 m1 by code (0.400). PROPOSAL.
- The README shape fault (0.401 against 0.461): do not redraw. Crop by code instead. PROPOSAL; reasons under Evidence.

## Evidence

UI19 (four tiles opened: `UI19-1 - 1440x932`, `UI19-2 - 1440x1202`, `UI19-3 - 692x1686`, `UI19-4 - 1440x787`)
- All four shapes have the same arrangement. On the left are the seal, `Level 36`, the health bar `112 / 120` and the 6+6 slots. The clock `15:00` is centred. On the right are gold `1,118`, kills `7,989` and pause. In the middle are the boss plate `Castellan Vane`, the tag `Phase 1 of 3` and a bar with two notches. Words match GAME-PLAN-text keys `run.hud.level`, `run.hud.clock` (parks at 15:00 on a lord level), `run.boss.phase` (STATED, GAME-PLAN-text.md lines 90 to 170).
- The tiles say `Rests on UI47-1 kit swatch`, the Round 5 kit swatch. Next to Round 4 `UI17-1 - 1671x1033` they use the same materials: dark iron frames with gold rims, gold serif lettering, a crimson seal with laurels, and a parchment card. There is no `ROUGELITE` anywhere on the 7 sheets.
- UI19-3 upright phone: boss bar left edge at about x 282 and right edge at about 685 of 692 (0.408 to 0.990). The slots end at about x 270 (MEASURED on a 2x crop, `dk_decisions/run_screens_reviewer_a/ui19-3_top2x.jpg`). So the bar uses the open space and does not touch the slots, as Brandon asked in LR11.
- Name plate x about 325 to 532 (centre 428); bar centre about 484. That puts the name about 56 px left of the bar's centre (MEASURED by eye on the 2x crop).
- UI19-4 sideways: the HUD is inset about 85 px on the left for the notch, and the ring shows whole.

UI20 (opened `UI20-1 - 1964x1116` and `UI20-3 - 1964x1430`; UI20-2 and UI20-4 not opened, see Unknown)
- m1 lord phase break: hatched held fill, `Phase 2 of 3`, `Guarded` under it (key `run.boss.phase_break`), in Vane's ring. Correct.
- m2 to m7: the same wave field with a full horde and a red target circle. There is no ring, no Giant, no Dread Hollow Sentinel, no Fox Plunder-Rider and no Twin Forge-Wardens. The README says why: `m2 edits the device hud frame; m3, m4, m7 edit m2` (README.md line 48, STATED).
- The bar states differ by shape and words. Dread has a second riveted band. The Runner has a thin bar with a gate icon. Paused has a hatched fill and a `||` mark. `Escaping` has chevrons. The Twins have a divider pillar and `One health for both`. All keys are spelt as in GAME-PLAN-text lines 168 to 174 (looked at on a 1.5x crop, `ui20-3_tops.jpg`).
- UI20-3 frame shapes (MEASURED by code: columns not grey or caption-dark): m1 to m5 and m7 are 0.465 to 0.470. m6 is 175 x 430 = 0.407, visibly narrower in the strip.

UI21 (opened `UI21-1 - 1972x758`, `UI21-3 - 1972x970`; 4x crops `ui21-3_m1_m3.jpg`, `ui21-1_m1_cards.jpg`)
- m1 has three cards: Greatsword `Rank 2 to 3`, `Your mount gains War Barding.`, `Evolves with Whetstone`; Knight's Lance `Rank 4 to 5`, `Evolve Ready`, `Evolves with Gilded Spurs`; Whetstone `New`, `Evolves Greatsword or Spiked Flail`. The tools are `Reroll 2`, `Hold 1`, `Banish 1` and `Skip +18 XP`, with helper lines, and `1 of 3` shows.
- The plan checks out (STATED, GAME-PLAN-systems.md lines 144, 149, 204, 317 and 326 to 333; catalogue line 179). War Barding is Steel stage 2, and stage 2 comes at rank 3. Pyre Nova's partner is Hourglass and its stage 1 is Ember Hooves. Sunderlance is the Lance's evolution.
- The upright phone has three stacked rows (LR9). The sideways and computer tiles have columns.
- m2: `Hold 0` and `Banish 0` read as empty recessed frames with `Used this run`. m4 has `Heal` (`Restore 10% of your health.`) and `Gold` (`Gain 25 gold.`) with the `Supplies` badge, all four tools dimmed and `No choices to redraw`. m5: `BANISH?`, `Keep Greatsword, but it cannot gain more ranks from cards or chests this run`, `Banish`, `Cancel`. All are the GAME-PLAN-text keys at lines 118 to 156.
- Layout drift (looked at on -1 and -3). m1, m2 and m5 have a square card with the name in gold on parchment and a two-row build strip. m3 has a horizontal card with the name in dark ink, a banner title and a `Weapons (6) / Relics (6)` strip. m4 has a third strip (one row of 12).
- Contrast, MEASURED on the Greatsword name in UI21-1 m1 with a WCAG luminance formula over saturation-split pixels: gold fill (182,148,53) on parchment (189,149,108) is 1.05:1. The dark outline (68,41,8) on parchment is 4.9:1. Small sample on a downscaled tile, so plus or minus a lot, but the fill clearly carries no contrast.

UI22 (opened `UI22-1 - 1964x1092`, `UI22-3 - 1964x1406`)
- In order: the chest lands (`+0`, `Skip`); the lid bursts; a pillar of light with items rising; the tiles lock in (`+90` counting); then the finished screen with `Knight's Lance Rank 4 to 5`, `Greatsword Rank 3 to 4`, `Gilded Spurs Rank 1 to 2`, `+150` and `Collect`. m6 is `Redraw (1)` beside Collect; m7 is `Redraw (0)` with a dashed rim and crossed icon.
- On the upright phone the tiles are arranged 2+1 and `Collect` sits low, which suits a thumb on a modal screen (PROPOSAL; the `no control in the lower 40%` rule is for the live run).

UI23 (opened `UI23-1 - 1786x676`, `UI23-3 - 1786x774`)
- 1, 3 and 5 item peaks. Names fit on every frame looked at: Longbow, Knight's Lance, Greatsword, Gilded Spurs, Whetstone. Gold reads `+60`, `+150` and `+250`.
- UI23-3 frames are 198 x 430 = 0.460 each (MEASURED). The README's m3 fault was fixed by take 2.

UI24 (opened `UI24-1 - 1964x729`, `UI24-3 - 1964x886`)
- m1: Knight's Lance and Gilded Spurs drawn toward a vortex. m2: the lance shatters and the Spurs stay whole (LR13 relic stays; matches Vampire Survivors, below). m3: `Sunderlance` with `Knight's Lance + Gilded Spurs`.
- m4: `The couched thrust pierces a whole line of the screen and ends in a burst of light.`, `Uses Knight's Lance at rank 5. Gilded Spurs stays.` (key `run.chest.choice_uses_evolve`), `Your mount gains Radiant Glory.` (Holy stage 3, systems line 333) and `Continue`.
- UI24-3 frames: m1 is 172 x 430 = 0.400; m2 to m4 are 0.456 to 0.462 (MEASURED).

UI25 (opened `UI25-1 - 1964x687`, `UI25-3 - 1964x858`)
- Spiked Flail and Fireball are named in m1 and m2. In m3 and m4 they appear as the sub-line `Spiked Flail + Fireball` under `Comet Flail` (systems line 227). Both break in m2 (LR13). m4 shows `One weapon slot freed` and a slot strip with one glowing empty slot.
- UI25-3 m1 is 0.400; m2 to m4 are 0.460 (MEASURED).

Phone legibility, assuming the plan's upright phone is 1179 x 2556 px at 3x, 393 pt wide (STATED, GAME-PLAN-text section 1 `Room` and SHEETS-PLAN line 870)
- UI19-3 tile: 692 px = 393 pt, so 1 picture px = 0.568 pt = 1.70 device px. Cap heights MEASURED by code (rows with near-white pixels inside each plate): `Level 36` 11 px, the `P` of `Phase` 11 px, `7,989` about 12 px, `READY` 4 px.
- With cap height at about 0.7 of the type size (PROPOSAL, a typical serif), that is about 9 pt for the HUD words and about 3 pt for `READY`. Apple's minimum for iOS is 11 pt (below). The HUD numbers can be read at arm's length but are below that minimum. `READY` reads as a gold mark, not a word.
- UI20 to UI25 upright strips: each phone is only 198 px wide in the tile (MEASURED), about 2 pt per picture px. Body lines are 2 to 3 px tall, so the tiles cannot show whether the words read. The plan's own rooms put badges at 9 pt (`Found`, `Supplies`, `Guarded`, `One health for both`) and helper lines at 10 pt (GAME-PLAN-text lines 123 to 174, STATED), both under 11 pt.

README fault (README.md lines 51 to 52, 74 to 78 and 84 to 88: 794 x 1981 = 0.401 against 852 x 1846 = 0.461)
- Still present on three pictures: UI20-3 m6, UI24-3 m1 and UI25-3 m1 (MEASURED above). The other listed take-1 faults were fixed.
- It matters a little for a reference. The frame is 7% narrower and 7% taller, so the HUD row and the card sit at slightly different shares of the width than the build will use. In a strip of otherwise equal frames it shows at a glance.
- It does not change any layout decision, and the bottom of all three frames is empty field. So crop each to 794 x 1722 by code, removing field from the bottom. That costs no painter take (PROPOSAL). Redraw only if the crop cuts a mark.

Kit (UI17-1): same iron, gold rim, serif lettering and seal on all 28 tiles looked at. The one drift is the UI21 m3 and m4 card design (above).

## Competitors and guidelines

- Vampire Survivors, chests: `Grants an upgrade to 1, 3 or 5 owned weapons and passive items, depending on the tier of the chest` ([Vampire Survivors Wiki, Treasure Chest](https://vampire.survivors.wiki/w/Treasure_Chest)). UI23's 1, 3 and 5 peaks match it.
- Vampire Survivors, evolution: the evolution `takes the place of the chest's first reward`, `the base weapon is typically removed and the evolved weapon is added, while the passive item remains unaffected` ([Vampire Survivors Wiki, Evolution](https://vampire.survivors.wiki/w/Evolution)). UI24 m2 (lance breaks, Spurs whole) and the m4 line `Gilded Spurs stays.` say the same, and say it more plainly than Vampire Survivors does. Dusk Knight runs evolution and fusion as their own four-moment ceremonies; the VS pages opened do not describe its chest animation (UNKNOWN).
- Vampire Survivors, level-up: `given 3 or 4 unique options`, the fourth from Luck. Reroll, Skip and Banish come from PowerUps, and the buttons `were rearranged for portrait orientation` ([Vampire Survivors Wiki, Level up](https://vampire.survivors.wiki/w/Level_up)). UI21 matches with three cards and the same four tools.
- Survivor.io, level-up: `select one of 3 skills`; the partner `is shown below the selection where you see the small 'EVO:...' printed`. Once capped, `you will only get healing or gold bonus skills offered` ([AllClash guide](https://www.allclash.com/survivor-io-evo-skill-guide-tier-list/)). UI21's `Evolves with Whetstone` line and the m4 `Heal` / `Gold` hand do the same.
- Survivor.io, evolution: `opening a golden chest from boss fights gives you the evolved form automatically` ([BlueStacks guide](https://www.bluestacks.com/blog/game-guides/survivor-io/sio-skills-evolution-guide-en.html)). This is the same trigger as UI24.
- Survivor.io, twin bosses: in the Gemini modifier `These two bosses have completely separate HP bars, though only one will show on the screen` ([The Clashify, Survivor.io Wiki](https://theclashify.com/survivor-io-wiki)). UI20 m7's one shared bar labelled `One health for both` avoids that hidden-bar confusion. PROPOSAL: better.
- Apple HIG: iOS default 17 pt, minimum 11 pt ([Apple HIG, Typography](https://developer.apple.com/design/human-interface-guidelines/typography/)).
- What the two games' HUDs, boss bars and chest screens look like on a phone: UNKNOWN. I opened no page that shows their HUD layout or text size, so I make no claim on them.

## Against my own verdict

- UI20 backgrounds: the sheet is about bars, and a busy wave field is the harder case for telling a bar apart. Redrawing 24 backgrounds (6 states x 4 shapes) costs takes for something a build will compose anyway. Against that, Brandon judges the picture as a whole ("reference photos on the visuals before we approve them"), and a Giant bar with no Giant breaks a plan rule (LR33).
- UI21 two designs: m3 may differ on purpose to show the Found loan. But its banner and strip differ too, not only the card. Also, the name contrast was measured on a downscaled tile, and the outline may read fine at full size.
- UI19-3 name centring: LR11's own words (`name centred above it`) are Project Planner's. Brandon asked for the bar to be centred or to use all the space, and it does use all the space. This may not bother him.
- Crop instead of redraw: a crop leaves the HUD drawn for a 794-px-wide screen. If he compares HUD spacing across moments, he may see it.
- 9 pt HUD words: Vampire Survivors' phone HUD may be as small (UNKNOWN), and game HUDs often go under app minimums.

## Unknown

- UI20-2, UI20-4, UI21-2, UI21-4, UI22-2, UI22-4, UI23-2, UI23-4, UI24-2, UI24-4, UI25-2 and UI25-4 were not opened one by one (time). The README describes them as built the same way as the shapes I opened (STATED), so the UI20 background and UI21 drift findings very likely hold there too. Not checked.
- Full-size single pictures, `clean/` and `prompts/` are not on this machine. Legibility on UI20 to UI25 cannot be measured from the tiles.
- Whether the knight measures 165 x 91 px (upright, lord ring): not measured.
- Competitor HUD, boss-bar and chest-screen visuals and text sizes: UNKNOWN.

## Five things Brandon is most likely to object to

1. UI20 m2 to m7: Giant, Dread, Runner and Twin bars over a horde with no boss and no ring (`where is the Giant?`).
2. UI21: two different level-up card designs in one strip, and gold names on parchment that read only through their outline.
3. UI19-3: the boss name sits left of the bar's centre on the upright phone, the exact spot he flagged on Nov 28.
4. Three upright-phone frames are still narrower than the rest (UI20-3 m6, UI24-3 m1, UI25-3 m1), visible in the strips.
5. Words he cannot read. Upright-phone strip frames are 198 px wide on the tiles, HUD words are about 9 pt (Apple minimum 11 pt) and `READY` is about 3 pt. Close behind: UI24 m1 and m2 never say what the weapon becomes.

## Pictures made (all JPEG, under 1600 px wide, in `planning-workspace/run_screens_reviewer_a/`)

- `ui19-3_top2x.jpg` (HUD top, 2x)
- `ui19-3_labels_zoom.jpg` (label cap heights)
- `ui20-3_tops.jpg` (seven bar states, enlarged)
- `ui21-3_m1_m3.jpg` (two card designs side by side)
- `ui21-1_m1_cards.jpg` (card name contrast)
- `capheight.py` (measuring script)
