# Sideways H1 • Text 125 • Y13858

On c92bc8b2b2809fb5e1967fa37c359dc0c219c6fd, the ordinary 852×393 DPR1 touch first hand showed both weapons’ element and mount gain without a request. The local change removes that disclosure, not the underlying fields. **The two-line effect limit is separately unresolved**: the Lance and Blight descriptions cannot fit two lines even across the entire 196-point frame at the current size.

## Demand ownership

- Rule: kit/addenda/037, rules 2(d), 4 and 8; 038, rules 2–5 and 057, rules 3 and 11. The assignment conveys status 655 (Dec 25) as controlling over the Dec 6 contingent D3 gold-band order. The latter is visible in kit/PROGRESS.md:1302 and src/ui/binders/hand-detail.ts:336–345; status 655 is not independently present in this sparse selection.
- Path: src/app/game.ts → src/ui/bound.ts:152 → ordinaryTransept125 → table125 (entrance directly, rest via firstTable125). src/ui/binders/g2/hand-face.ts captures the offered data. Previously table125 passed true for all first-hand cards, bypassing the existing owner test.
- Change: src/ui/lay-transept125.ts:525–529. Use the existing inspected-card predicate on the ordinary first deal as on the spent deal. Keep the native first-hand branch intact. The card measures the same element and gain before filtering, so the effect and pips stay put. During inspection the owner restores its element and full gain, including the stage name. Its existing side sheet supplies the stage number, actual benefit, further stats and partner line. No duplicate stage name, new sheet, input, timing, type size, data, fixture, hit or art changes.
- Legacy positive: tests/app/hand-transept125-geometry.test.ts:44,428–435 requires element and gain even on first rest at 2556×1179 DPR3. It still passes, and this change makes **no claim of compliance there**. tests/ui/landscape-demand-9906.test.ts exercises Text 150. The 125 checks of private fields in landscape-pair-9959 and landscape-trio-10012 pertain to H2. None replaces a live DPR1 H1 check.

## Earn and verdict

tests/app/sideways-demand-13858.test.ts uses the submitted renderer boundary of sideways-entry-13602, real app clock, touch dispatch, saves in memory, title Ride, normal simulation and earned H1. Headless app submissions only, not browser pixels or hardware. No forced grant or overlay. At rest the first rim is open; no focus, inspection or pick. All three names, complete effects, five pips each, EVO and three New tags remain. Seven card/tool targets are stable; each card is drawn and hit at x=116/328/540, y=134.5, 196×172.5.

The same test failed before the source change only at the final leak assertion: passive entrance, rest, press, choice and unrelated words on all three other-owner checks. It passed afterward, including all three long holds (0.40 s setting, checked after 25 clock pictures), complete normalized submitted lines with positive ink, safe boxes, no clip, fade, ends or fit reduction, and no unrelated private fields. The test reads:

- Knight's Lance: Holy, Halo gain, stage, healing benefit, Gilded Spurs partner.
- Blight Curse: Blight, Blight Veins gain, stage, Rot benefit, Gambler's Bones partner.
- Troll's Heart: both further health and healing tags, Censer partner. No weapon element or mount is due.

Each lift returns to uninspected rest without a charge, lesson credit or pick. A new short tap takes the open Lance through all 24 choice steps without early credit; the returned HUD has one pick at position zero, one card gained, unchanged charges, Greatsword and Lance.

## Fit escalation, not a resize

At DPR1 in this submitted window a layout point equals one backing pixel. Plan inputs: frame 196, horizontal padding 10 on each side, effect width 176. Bold 16.25 = 13 × 1.25; pitch 18.6875, two rows 37.375, three rows 56.0625. The 56 well and 4 gap leave 116 for 19-point names. Measured single-row name advances are 131.692059, 110.830154 and 111.061213 respectively, hence only Lance wraps. The two weapon effects still use the current three-row allowance at lay-transept125.ts:237. Troll uses two. No words were edited.

Before changing source, measured the 30 new weapon/relic descriptions, not a frequency estimate of actual offers. For each legal split take the larger of both advance widths and the first row with hanging-space kerning, then minimize. The table uses the shipped face advances and pairs at 13/16.25/19.5 pt. At the common 176 width, 3/18/23 respectively exceed two lines by advance. At 125, 10 exceed even 196. The 100 and 150 columns are same-width comparisons only, not claims about their actual page geometry. The 125 grid column additionally uses linesTold and lineMeasure, checking both full words and width at half-point intervals from the first possible half-point. Censer needs 159.5 on that grid despite an advance minimum under 159. The last column checks 176 with the actual breaker.

| Data id | Min 100 | Min 125 | Min 150 | 125 grid | Fits 176 at 125 |
|---|---:|---:|---:|---:|---|
| rime_glaive | 177.590790 | 221.98848750 | 266.386185 | 222 | no |
| quiver | 177.576347 | 221.97043375 | 266.364520 | 222 | no |
| pyre_nova | 176.807150 | 221.00893750 | 265.210725 | 221.5 | no |
| iron_bulwark | 175.460948 | 219.32618500 | 263.191422 | 219.5 | no |
| barding | 170.484782 | 213.10597750 | 255.727173 | 213.5 | no |
| blight_curse | 168.318163 | 210.39770375 | 252.477244 | 210.5 | no |
| knight_lance | 166.082904 | 207.60363000 | 249.124356 | 208 | no |
| saints_ray | 160.801303 | 201.00162875 | 241.201954 | 201.5 | no |
| fireball | 159.482544 | 199.35318000 | 239.223816 | 199.5 | no |
| storm_falcons | 158.024360 | 197.53045000 | 237.036540 | 198 | no |
| greatsword | 154.757044 | 193.44630500 | 232.135566 | 193.5 | no |
| plague_mire | 154.468106 | 193.08513250 | 231.702159 | 193.5 | no |
| cinder_hatchets | 150.164417 | 187.70552125 | 225.246625 | 188 | no |
| rune_stones | 149.965049 | 187.45631125 | 224.947574 | 187.5 | no |
| fletching | 148.548114 | 185.68514250 | 222.822171 | 186 | no |
| frost_horn | 147.588935 | 184.48616875 | 221.383402 | 184.5 | no |
| iron_snares | 143.472316 | 179.34039500 | 215.208474 | 179.5 | no |
| longbow | 141.252150 | 176.56518750 | 211.878225 | 177 | no |
| lodestone | 139.826531 | 174.78316375 | 209.739796 | 175 | yes |
| thunder_bell | 129.854855 | 162.31856875 | 194.782282 | 162.5 | yes |
| censer | 127.189842 | 158.98730250 | 190.784763 | 159.5 | yes |
| spiked_flail | 121.316000 | 151.64500000 | 181.974000 | 152 | yes |
| grimoire | 119.560935 | 149.45116875 | 179.341403 | 149.5 | yes |
| whetstone | 110.694987 | 138.36873375 | 166.042481 | 138.5 | yes |
| gamblers_bones | 109.467163 | 136.83395375 | 164.200745 | 137 | yes |
| hourglass | 105.451671 | 131.81458875 | 158.177507 | 132 | yes |
| reliquary | 104.925847 | 131.15730875 | 157.388771 | 131.5 | yes |
| trolls_heart | 104.650676 | 130.81334500 | 156.976014 | 131 | yes |
| gilded_spurs | 72.483645 | 90.60455625 | 108.725468 | 91 | yes |
| scholars_crown | 70.806632 | 88.50829000 | 106.209948 | 89 | yes |

Two-row splits at the limiting advances include “Jabs ahead. Ride straight to” / “couch it and pierce a line.” and “Curses the nearest foe, then” / “jumps to the next. Rots.” The equal-width H1 grid would require 210.5 inner, 230.5 outer; the catalogue 222 inner, 242 outer. At the present 16 gaps those leave only 64.25 or 47 per side. Current side reading width is 116 − 16 safe margin − 9 focus/clear guard − 16 sheet padding = 75. The wider candidates leave 23.25 or 6 for text; even the nonbreaking stage label needs 71.56875. Thus widening alone breaks the existing on-demand path. Options for ruling: retain the complete third row at current geometry, or redesign both card and inspection space together before imposing two rows. No new exception assumed.

## Reproducibility

Fresh T5768 selection, exact 29 refs before/after, tip, tree 9521e6dc1c7a245f47196f152c1f0f0957cfe987, ordered parents, raw commit/tree/index, 65 integrated and 18 final pins verified. Baseline 16,618 selected files, 355,479,449 bytes, 7,611 src, 5,390 tests paths and 4,622 test files. Node 20.20.2, npm 10.8.2, lock and hidden lock exact; 5,481 dependency files plus seven bin links unchanged. npm ci emitted only the expected Vitest 5.1.2 engine warning. No checkout edits beyond the two code paths and this report.

- Source 52,021 B SHA256 1438d0fed0fc330313a364e581c4ea8ba3070e5a23bcecc1994acc6c8e20c707. Test unchanged across red/green 12,765 B SHA256 3799b56b0dd84552c670476560a0b72b78b540c2edf4a1616875d98f8228de30.
- Before and after: plan-values --check exit 0, stdout 336 B 450833f39f0d81eeb97d2b0d8df4896b84e8b7823134029d8960f256021b4725, stderr empty. Full tsc --noEmit --singleThreaded exited 0 with both streams empty, 36/35 s.
- Stock Vitest, one worker, no file parallelism or filesystem module cache. Focused red exit 1, 12 s, 1 failed assertion case. Focused green exit 0, 11 s, 1 passed. Independent controls exit 0, 76 s, 31 passed: landscape-demand-9906 (3), landscape-ink-13367 (1), landscape-fit-13594 (20), sideways-entry-13602 (2), sideways-thumbs-13700 (4), hand-transept125-geometry (1). Exact file and title membership; no expected-fail marks, skipped, todo or timeouts. No snapshot edits. Separate local stdout, stderr and JSON retained. No browser, commit or upload.

| Run | stdout SHA256 | stderr SHA256 | JSON SHA256 |
|---|---|---|---|
| Red | cae106d53795a797cff6297e187da1559b447a689c4a2c372cb9ad88af840cf2 | 5ebd398adbc40a7057d29197f76f4e1ffbb8fdb43e33905064c311a073f81d07 | a9aa2e32a912ad094087cb4e5e998c25b12df9ae100d69793176a08790bf94ca |
| Green | 2d070193194d1871ca647f5a4097a2b8ae0b9a87e3f7d9912b17efa3109ade8c | empty | 0069fb6b964773725f67f0cea0955034dacecfce2c2769ca8d5560ff2271ff65 |
| Controls | c95e4dfea621f9f746c8387c3b68a419fc4c636f8a58e0444fab1aefa17e0f4c | empty | c40b902f58a13f88472e827d268e13e3742dc89395fe51d5efcd7c35215081b2 |

The three as-marked files each hash to 318be916033f7e81fb2cfaced6c5a7604aedb7cb08b394c2706c82e5fa19d4b1 (empty list).
