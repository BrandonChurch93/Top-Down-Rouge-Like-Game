# terrace_bodies_reviewer, round 6 (Nov 29, about 4:20 PM MT)

Package: EN38-5 Giant Dawn Lancer, EN36-1 against EN36-4, EN40-3 Treasury Chariot cargo, EN38 plates at 1.35 L, the gem dark edge on land 8, follow-ons, gaps 50 to 58.

## Entries (7 lines, 4 pictures)

- EN40-3 Treasury Chariot: edit, 1 picture, plan gap. The cargo only: the gold ark with winged figures becomes an iron-bound treasury chest (no figures, poles or rings, lid shut). STATED: the card asked for the ark (`boss-cards/LA8-dawnreach-terrace.md`, `## Treasury Chariot (Runner)`, Look).
- EN38-5 Giant Dawn Lancer: draw again, 1 picture, plan gap. Lance braced across the chest as EN37-1. MEASURED: the giant's box is 685x1501 (width:height 0.46) against the regular's 1.52; outline IoU at the same height 0.42 (Giant Marble Acolyte against its regular: 0.86). STATED: the card said `walks with the lance upright`.
- EN36-4 Choir Cantor: edit, 1 picture, picture fault. The halo only, larger and thicker. MEASURED: IoU against EN36-1 0.69 at upright-phone game size; other land 8 regulars against the Acolyte 0.24 to 0.33.
- EN90-4 Choir Cantor, tougher: edit, 1 picture, follow-on (shared rule), passed the new EN36-4.
- EN38-1 and EN38-2 Game Size plates: by code, 0 pictures. Mocks made at 1.35 L: `research/round6/en38_elite_plate_80pxL.jpg` and `_phone_96pxL.jpg` (MEASURED 4.56:1 and 4.99:1 against the floor; 2.0% and 1.5% of body pixels near floor luminance).
- SC8-1 gem edge proof: by code, 0 pictures, `research/round6/gem_edge_LA8_proof.jpg`.

## Why the Cantor changes, not the Acolyte

PROPOSAL. The Acolyte is the swarm body; EN38-3, AT24-1 and EN90-1 grow from it, so changing it would send three more pictures back. The Cantor's roster card already asks for `one open notched halo floating high above its head` as its cap. MEASURED: the drawn halo is 0.71 of the robe's width, about 13 px across at game size. A by-code mock (halo 1.6x and thickened, `research/round6/cantor_halo_mock_phone.jpg`) brought IoU to 0.60, the pass line I set.
Against my own call: 0.60 is still high. If a blind sort of the two still fails, the halo alone is not enough, and the next part to change is the held sceptre.

## Gem dark edge

- Owner: `BALANCE.md` `## 7. Experience` (gem values and `gem_tier_breaks` live there). A row is added beside the gem colours, plus parameter rows `gem_edge_px` 3 and `gem_edge_rgb` #141018 in the settings table.
- Rule: 3 device px (1 pt at 3x) dark edge, one gem sprite for every land; the edge ring reaches 3:1 against the floor ring just outside it, as WCAG 2.1 SC 1.4.11 asks of graphical objects ([W3C](https://www.w3.org/WAI/WCAG21/Understanding/non-text-contrast.html)).
- MEASURED by `research/round6/tools/gem_edge_check.py`: 13 gems cut from SC8-1 (cyan mask) and scaled to upright phone (x1.383) on the LA8 clean floor. As drawn they reach 1.39:1 median (1.15:1 worst). With the edge they reach 7.10:1 median (3.39:1 worst): PASS. A 2 px edge also passes (3.99:1 worst).
- Against my own call: one sprite for all lands changes gems where they already read; a land-8-only edge would make two sprites.

## Plan changes (plan.patch, 4 files)

- `boss-cards/LA8-dawnreach-terrace.md`, Treasury Chariot: Look, Painted apart, Rest 3, Flinch 3, Death 3, the R4 row (Coffer Flare, chest light), the lid-slam line, the stronger form line, the sound `coffer_flare_blaze`, the pictures-needed row and the DT6 row. Every cargo line now says chest; `rg '\bark\b'` over the repo finds 0.
- The same card, Giant Dawn Lancer: Body and gait, Entry 1 and Rest 1 say the lance is braced across the chest. The opening pose and Wall Breaker are unchanged.
- `ENEMIES-bosses.md` kit overrides: `R4 swings chest light`.
- `ENEMIES-rosters.md` `#### 88. Choir Cantor`, Look: halo size and the IoU test added.
- `BALANCE.md` section 7 and settings table: gem edge rows.
- New tools: `research/round6/tools/terrace_plate.py` (plate, pair, kin) and `gem_edge_check.py`.

Checks run after the patch (in `repo`): check_text `ERRORS: none`; check_catalogue exit 0, `0 unresolved notices`; check_build `PASS: arithmetic and source-row checks only`; check_weapons exit 0.

## Messages with other helpers

- `/root/stronger_forms_sweeper` owns EN77-3, the Chariot's stronger form. I confirmed my patch covers every cargo line, the R4 name Coffer Flare and the sound key; it keeps the second horse and the lid open a crack, and uses `chest` or `coffer`, never `ark`.

## Gaps

- 50: picture stands. The plate is at 0.55 L; ruling 6 reads `Size 1x, Fodder health` as Fodder 0.55 L. The same wording is on all eight lands' Swarmers, so the roster wording is for the lead.
- 51: plan has it (boss size and 2.5x are both 1.85 L).
- 52: for the lead, sent to /root/mount_shape_judge (its rider edge measure, extended to enemy bodies). Archon MEASURED 2.2 to 2.8:1, under 3:1.
- 55: plan has it. 56, 57 and 58: picture stands.

## Unsettled

- Thresholds with no competitor source: Lancer kin IoU 0.70 and width:height 1.2; Cantor IoU 0.60 and halo 1.1x. UNKNOWN for Vampire Survivors and Survivor.io; each was set from my own measurements, said in the rulings.
- Settled by the lead: the gem edge is one sprite on every land (ruling 4); ruling 6 stands for all eight lands; gap 52 is with /root/mount_shape_judge.

## Waits for his pick

- AT24-2 (Choir Cantor, Geometric Formation strip): shows the Cantor.
- AT49-3 (Treasury Chariot, Rails strip): shows the chariot and its cargo.
- AT50-3 (Giant Dawn Lancer, Wall Breaker strip): shows the giant.
- SC8-1 (LA8 run screen): gems without the edge; the Cantor and the Chariot if they are on screen.
- EN77-3 (Chariot, stronger form): with `/root/stronger_forms_sweeper`, not in my entries.
