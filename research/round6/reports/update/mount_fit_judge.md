# mount_fit_judge, Round 6: new coat for the land 2 stags

Brandon's only approval on record: "Looks great to me! Let's get to work on this" (Nov 29, about 3:48 PM MT). Everything below is my PROPOSAL unless it is marked otherwise.

## What I decided
- The Relic Stag (EN13-5), the Reliquary Hart (EN45-2) and the Hart's stronger form (EN65-3) take a tawny fawn hide: warm light golden-brown, Lab about 64, 9, 30 (about #BC9466), with a cream belly. White and pearl-grey are left to the ninth mount, the White Hart (LR115). PROPOSAL.
- The Relic Stag's tougher form (EN79-5) keeps its cool slate-silver coat, lifted to Lab about 65, 0, -8 so it passes the same floor bar. It keeps its blackened antlers and dark coffer (LR116). PROPOSAL.
- Each chest stays where its picture has it (LR117). The Relic Stag's open chest of coins and a chalice is strapped on its back (EN13-5, EN79-5). The Hart's flat gold chest, or its candle shrine, sits between the antlers (EN45-2, EN65-3). STATED: that is what the pictures show; I checked by eye.
- I sent the EN45-2 coat to /root/bosses_bodies_sweeper, with its Lab target, plain words and test. My EN45-2 entry is coat only, with 0 pictures, so the redraw is not counted twice.
- Why fawn: of the coats I tried that are not white, it has the best contrast against the floor. It stays 14.2 dE00 from the chest gold, so the chest still reads as loot. Gold-dun had higher contrast (3.64), but it came within 11.8 dE00 of the chest gold.

## Method (MEASURED)
- Tool: `research/round6/tools/stag_coat.py` (new, listed in newfiles.txt). `measure <cut-out> <floor> <mount cut-out> [--target L,a,b] [--len_px N]`.
- How the coat is found: opaque pixels with L* > 45 and chroma < 22. A recolour moves the coat median to the target and keeps each pixel's L* offset (times 0.9), so the shading stays.
- What it prints:
- WCAG contrast of the coat median against the median of the LA2 floor.
- dE00 from the White Hart (MO15-1) coat median.
- dE00 from #CD2449.
- The count of danger-range pixels (hue 300 to 5 degrees, saturation over 0.35).
- The share of body pixels lost at game size (|dL*| < 10 against the floor behind them).
- Inputs:
- EN13-5 cut out of the Round 3 EN13 clean picture.
- EN45-2 clean cut-out.
- EN79-5 and EN65-3 Round 5 clean tiles (from getclean.py), masked off black.
- The Round 3 LA2 clean floor.
- The MO15-1 cut-out.
- Game size: 101 px long for the Relic Stag and 178 px for the boss. That is my reading of 1.4x and 1.85 L at 96.4 px per L on an upright phone. UNKNOWN whether this matches the camera's final zoom.
- The LA2 floor median is Lab 31.4, -0.2, -1.4.

| Coat (target Lab) | Contrast with floor | dE00 from mount | dE00 from chest gold | Lost, EN13-5 at 101 px | Lost, EN45-2 at 178 px |
|---|---|---|---|---|---|
| as drawn, white (73.2, 5.2, 13.8 / 75.7, 5.2, 12.1) | 4.27 / 4.61 | 4.7 / 2.8 | n/a | 0.320 | 0.228 |
| fawn (64, 9, 30), picked | 3.20 | 15.3 | 14.2 | 0.334 | 0.256 |
| gold-dun (68, 9, 40) | 3.64 | 16.0 | 11.8 | 0.327 | 0.242 |
| slate (58, -3, -12) | 2.62 | 25.5 | 38.4 | 0.348 | 0.279 |
| russet (47, 24, 30) | 1.78 | 33.2 | n/a | 0.379 | 0.337 |
| umber (40, 10, 18) | 1.38 | 35.1 | n/a | 0.379 | 0.327 |

Russet was measured with the first coat mask (L* > 55), so its loss and dE values are from that run. The chest gold median, from EN45-2, is Lab 64.5, -5.2, 55.4.

Other measurements:
- EN79-5 as drawn: coat Lab 61.3, 0.7, -6.3. Contrast 2.93, 19.7 dE00 from the mount, 24.2 dE00 from the new fawn, 0.492 lost. After the lift: 3.31, 18.9, 25.4 and 0.469.
- EN65-3 as drawn: 3.0 dE00 from the mount. With fawn: 3.20 contrast and 15.3 dE00.
- Danger-range pixels in EN13-5, EN45-2 and EN79-5 come out the same before and after every recolour. They are not coat pixels. A check of their brightness put the median value at 0.02 to 0.07, so they are near-black outline pixels with no real hue.
- EN65-3: my tool's looser hue count is about 1150 pixels, and by eye its candle flames are red. The plan's one danger measure (danger_check.py from lords_bodies_sweeper, dE76 under 20 of #CD2449 or #E63962) gives 25 of 293795 body pixels, 0.009%, PASS as drawn. Its entry still turns the flames amber, because harmless fire on a boss is amber.
- Comparison images in this folder: `coat_candidates.jpg` (white, russet, fawn and slate on grey) and `coat_game_size.jpg` (game size on the LA2 floor, enlarged 2x).

## Pass tests (in entries.jsonl)
- Coat contrast with the floor >= 3.0. dE00 from the White Hart coat >= 14. dE00 from the chest gold >= 12. No coat pixels in the danger range.
- Body lost at most 0.35 for EN13-5 and at most 0.26 for EN45-2. For EN79-5, dE00 from the new EN13-5 coat >= 15. For EN65-3, dE00 from the new EN45-2 coat <= 3.
- Each test is run with stag_coat.py on the new picture.

## Plan patch (plan.patch, 3 hunks in 2 files)
In `game-plan/ENEMIES-rosters.md`, `#### 22. Relic Stag`:
- The Look line now reads tawny fawn instead of pale white.
- The attack line says `hind hooves` instead of `white hooves`.
- The Tougher line now gives the lifted slate-silver coat and names EN79-5.
- The Bestiary entry says `fawn stags`.

In `game-plan/boss-cards/LA2-blackwood-weald.md`, `### Reliquary Hart (Runner)`:
- The Picture line says tawny fawn hide, not pearl-grey.
- The Stronger form line adds `same tawny fawn hide`.

No text keys or settings changed.

## Case against my calls
- Fawn is still a light coat, and at game size 15.3 dE00 from an ivory mount might not be enough. Slate is 25.5 away, but it loses more of the body on the dark floor (0.348 against 0.334) and sits near the tougher form's grey.
- The 14 / 12 / 3.0 bars are my own numbers, not taken from any competitor. A painter's edit may land a few dE off the code recolour. The fawn passes the mount bar by only 1.3.
- Lifting EN79-5 makes it an edit instead of leaving it as drawn. Its as-drawn contrast (2.93) misses the bar by only 0.07.

## Pages opened
None. Competitor practice on enemy coats against a mount's colour is UNKNOWN. Every number above comes from my own measurements.

## UNKNOWN
- The camera zoom at game size, and whether 101 / 178 px is right.
- How the White Hart looks once its dark edge and shadow are drawn by code. Those would raise its separation from the stags further, but I have not measured that.
- Whether the EN79-5 antlers stay dark enough after the edit (not measured).
- Whether the Round 3 SC2 view shows Relic Stags (not checked by eye).

## Follow-up patch (lead's second mail)
- `game-plan/GAME-PLAN-text.md`, key `bestiary.enemy_la2_reliquary_hart.lore`: `A pearl-grey stag` is now `A tawny fawn stag`.
- `game-plan/ENEMIES-bosses.md`, the Runner row (line 694): `a pale, gaunt great stag` is now `a gaunt great stag with a tawny fawn hide`.
- I checked every other line in game-plan/ that names either stag (`rg -n -i 'relic stag|reliquary hart'` plus any stag line with a colour word). No other line gives their colour.
- check_text.py printed `ERRORS: none`: 758 keys, 104 Bestiary entries (longest 8 lines of 8), 72 lore keys matching 72 catalogue IDs. Its output file is unchanged from the clone.

## Waits for his pick
These strips and screens show one of the stags and change only once a coat is picked:
- AT31-3: the Reliquary Hart's Bramble Cutoff, 4 moments (SHEETS-PLAN line 1839).
- AT71-3: the stronger form's R4 Cart Fishtail, 3 moments (SHEETS-PLAN line 2412).
- The Round 3 SC2 finished Blackwood Weald view, if it shows Relic Stags (UNKNOWN).
- The Round 3 EN13 Game Size plate.
- The Round 5 group contact sheets that hold EN45, EN65 and EN79.
- The Bestiary or Codex screens, if they show either stag (UNKNOWN).
