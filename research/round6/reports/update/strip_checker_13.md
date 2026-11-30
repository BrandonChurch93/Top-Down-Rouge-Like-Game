# Strip Checker 13 Report: AT86 to AT92

Checked all 28 strips (141 moments) of Pack 13 on clean originals pulled via `getclean.py`, opening every sheet and every faulted moment individually before listing any fault. Old working names are used throughout (`Dawnreach Terrace`, `Lady of the Ring`, `Seraph of the Choir`).

## Summary Counts

- Strips checked: 28 (141 moments: AT86-1 to AT86-3 at 14 each, AT87-1 at 3, AT87-2 and AT88-1 to AT89-3 at 6 each, AT90-1 to AT92-4 at 3 each).
- Pass: 5 strips (AT86-1, AT86-2, AT86-3, AT87-1, AT92-1).
- Class 1 (body, prop or pose fault): 14 strips, 25 moments drawn again, 0 moments added (`entries.jsonl`: 14 `'draw again'` entries, 25 picture calls).
- Class 2 (mark size, shape, place or cue fault by code): 15 strips, 31 moments, 0 picture calls (4 `Overlay`, 11 `Plate`). Six strips carry both Class 1 and Class 2 entries (AT90-1, AT90-3, AT90-4, AT91-4, AT92-3, AT92-4).
- Class 3 (background or scenery shift only, no entry): 5 strips (AT86-1, AT86-2, AT86-3, AT88-2, AT88-3).
- Whole design wrong against card: 0 strips.
- Total entries in `entries.jsonl`: 29 (14 `draw again` = 25 pictures; 15 `by code` = 0 pictures).
- Gaps settled in `gaps.jsonl`: 4 (`#95`, `#96`, `#140` `plan has it`; `#141` `sent back`). No plan patch or new ruling needed.

## Class 1 Faults (14 strips, 25 moments drawn again, 0 added)

- AT87-2 (`m5, m6`): MEASURED on clean `m4..m6`: after `m4` splays fingers open (`K4`), `m5` and `m6` clench both fists back around the raised shaft off the flagstones, and `m6` adds a rear-boot dust cloud (`MAD 17.43/255` vs `m5`) instead of settling the shaft and clearing dust (`STATED: game-plan/ENEMIES-lords.md`, Castellan Vane Defeat).
- AT88-1 (`m2`): MEASURED by eye on clean `m1..m3`: rears stag skull to `y=2` like a roar wind-up, changes antler rack and paints green moss over `EN59-2`'s bare pale right pauldron (`STATED: ENEMIES-lords.md`, Horned Warden Defeat).
- AT88-2 (`m6`): MEASURED by eye on clean `m4..m6`: Baron's crowned head, torso, legs and raised left arm remain crouching upright above water instead of sinking beneath flat cape and bubbles (`STATED: ENEMIES-lords.md`, Drowned Baron Defeat; `SHEETS-PLAN.md` line 2278).
- AT88-3 (`m3, m4`): MEASURED by eye on clean `m2` take 2, `m3`, `m4`, `m5` take 2: right stone pillar tips into sand in `m2` take 2 (`K2`), then floats horizontally projecting a beam again in `m3` and `m4` (`STATED: ENEMIES-lords.md`, Pharaoh of Dust Defeat).
- AT88-4 (`m6`): MEASURED by eye on clean `m5, m6`: entire solid seated figure remains intact instead of breaking to frost (`K6`); staged after `EN62-2` Phase III body fix (`STATED: ENEMIES-lords.md`, Winter Sovereign Defeat).
- AT89-1 (`m4`): MEASURED by eye on clean `m3, m4`: re-ignites visor grille, chest seams, cape and lance tip bright molten orange after `K1` dimmed glow, reading as a wind-up (`STATED: ENEMIES-lords.md`, Ashen Monarch Defeat).
- AT89-2 (`m3, m4, m5`): MEASURED by eye on clean `m2..m5`: wand lies dropped on moss in `m2`, returns to her right hand in `m3`, falls mid-air a second time while she straightens in `m4`, and hovers solid with the mirror inside mist in `m5`; staged after `EN35-3` pick (`exposed flat dark glass face with pale bark frame, low train`).
- AT89-3 (`m4, m5`): MEASURED by eye on clean `m1..m6` take 2: helm and right wing snap back up to `m1`'s upright stance undoing `K2-K3`, and `m5` lifts the three halo arcs back above the head; staged after `EN41-3` edit.
- AT90-1 (`m1, m2, m3`): MEASURED on clean `m1..m3` against `strip_checker_5`'s `AT20-2` check: `AT20-2 m8`'s fault carried over (`falchion` trails behind rear right leg in `m1` and `m3`, turning `m2` into a forehand slash instead of pulling back from low left, while replacing `EN92-1`'s dark cloak with `AT20-2`'s red cloak and dropping `EN92-1`'s double ground ring); staged after `AT20-2`'s fix.
- AT90-3 (`m1, m3`): MEASURED on clean `m1..m3`: `m1` already paints the Briar Snags bush at the lane tip during the pre-lunge tell, and `m3` reuses `m2`'s lunging bite wolf (`upper-body MAD 17.66/255`) instead of panting recovery; staged after `EN92-3` edit.
- AT90-4 (`m2`): MEASURED by eye on clean `m2` vs `AT25-3 m2`: thrusts both wands straight forward firing attached beams with zero inward wrist-snap recoil (`S1-S2`); staged after `EN92-4` edit.
- AT91-4 (`m3`): MEASURED by eye on clean `m1..m3`: conjures 4 fresh floating blue ice shards above outstretched left palm during Wave 2 strike after all 5 fired, reading as a third wind-up; staged after `EN93-4` edit.
- AT92-3 (`m1, m2, m3`): MEASURED by eye on clean `m1..m3`: `m1` loses the twin-pronged halberd head, `m2` flips the prongs upside-down into mid-air instead of wedged in marble, and `m3` raises the halberd overhead in one hand as a wind-up; staged after `EN94-3` edit.
- AT92-4 (`m1, m2`): MEASURED by eye on clean `m1..m3`: holds an extra non-card golden baton in right hand in `m1`, switches it to left hand in `m2`, and loses it in `m3` while the Chime-Staff stands planted on the floor; staged after `EN94-4` edit.

## Class 2 Mark Fixes by Code (15 strips: 4 Overlay, 11 Plate)

Measured in Python (`OpenCV`/`NumPy` crimson mask `R > 165, R-G > 45` plus body silhouette bounding height = `1.35 L` on veteran strips `AT90` to `AT92`):

- `Overlay` (fits `1100 x 619` frame at drawn scale and covers drawn mark): AT90-1 `m1,m2` (`1.90 L, 70 deg` Cone lacks `80%` crescent sweep in `m1`, matching `AT20-2` remedy); AT90-2 `m1,m2` (`614.7 x 56.6 px`, ratio `10.87` vs card `3.20 x 0.55 L` ratio `5.82`, width `-46.5%`); AT90-3 `m1,m2` (`523.0 x 55.0 px`, ratio `9.50` vs card `2.40 x 0.65 L` ratio `3.69`, width `-61.1%`); AT91-1 `m1,m2` (`466 x 79 px`, ratio `5.90` vs card `2.40 x 0.90 L` ratio `2.67`, width `-54.8%`).
- `Plate` (`80.0 px per L` beside strip, caption gains `'mark not to scale, see plate'`): AT90-4 `m1,m2` (`m1` lower ray starts on grass away from left wand, `m2` kinks ~`20 deg` with zero `0.24 L` disks, `5.20 L` exceeds frame); AT90-5 `m1,m2` (asymmetric `0.98 L` vs `2.24 L` flanks instead of `2.00 L`, `m2` shrinks `-37%` to `147-149 px` empty mud); AT90-6 `m1,m2` (`263 px = 0.48-0.68 L` non-overlapping rings vs overlapping `1.35 L` radius at `1.20 L` steps); AT91-2 `m1,m2` (rays `0.84-1.13 L` at `237 px/L`, `-34%` to `-53%` short of `1.80 L / 2.20 L`, `4.40 L` vertical exceeds `619 px`); AT91-3 `m1,m2` (draws `6` rays and `6` shards across `~110 deg` instead of `5` rays across `140 deg`); AT91-4 `m1,m2,m3` (`64.7 deg` vs `120 deg`, `2.00 L` vs `5.20 L`, pale-blue shards); AT91-5 `m1,m2` (`906 px = 2.15-2.26 L` radius vs `1.10 L`, `+95%` to `+105%` oversized); AT91-6 `m1,m2` (open-floor Orb 3 stops at `2.66 L` vs `5.20 L`, `-48.8%`); AT92-2 `m1,m2` (`1.27 L` outer radius vs `2.10 L`, `-39.7%`, band `0.25 L` vs `0.70 L`); AT92-3 `m1,m2` (diagonal arm ratio `6.06` vs `4.00`, width `-34%` to `-62%`, `2.40 L` exceeds `619 px`); AT92-4 `m1,m2` (`59.2 deg` vs `120 deg`, `1.62 L` vs `2.60 L`). Thin Bolt lines alone get no entry under the round's standing Bolt-width rule.

## Moments Whose Cards Give No Time (93 moments)

- AT86-1 (`m1-m14`), AT86-2 (`m1-m14`), AT86-3 (`m1-m14`): `LA1-borderland-keep.md` states key counts (`Entry 3, rest 3, opening 1, flinch 3, death 4`) without durations in seconds.
- AT87-1 (`m1-m3`): `ENEMIES-lords.md` `Phase I March` gives `0.90 L/s` walk speed and K1-K3 poses without per-key times.
- AT87-2, AT88-1, AT88-2, AT88-3, AT88-4, AT89-1, AT89-2, AT89-3 (`m1-m6` each, 48 moments): `ENEMIES-lords.md` `Defeat` lines give K1-K6 poses without per-key times.

## Class 3 Scenery Shifts and Waits for His Pick

- Class 3 only (no entries): AT86-1, AT86-2, AT86-3 (`PR12-1` arena stakes shown at left in Entry `m1-m3`, open `LA1` floor in `m4-m14`); AT88-2 (`m5, m6` water ripple shift); AT88-3 (`m3, m4` bottom-right scenery obelisk tilts, `m6` toppled).
- Waits for his pick (Round 6 body edits with no strip fault of their own on unredrawn moments): AT88-4 `m1-m5` (`EN62-2`), AT89-2 `m1,m2,m6` (`EN35-3`), AT89-3 `m1-m3,m6` (`EN41-3`), and the 14 veteran strips whose `EN92-EN94` bodies gain one added physical part in `veteran_parts_designer` (`AT90-2, AT90-3 m2, AT90-4 m1/m3, AT90-6, AT91-1, AT91-2, AT91-3, AT91-4 m1/m2, AT91-5, AT91-6, AT92-1, AT92-2, AT92-4 m3`; `EN92-1` and `EN92-5` kept).

## Case Against Judgment Calls, Pages Opened, and UNKNOWN

- PROPOSAL on AT91-4 (`m3` only vs `m1-m3` Class 1): `m1` draws 4 hand crystals instead of 5 and colours them pale blue rather than crimson. Case against keeping `m1, m2`: redrawing all three moments (`+2` pictures) would also turn the hand crystals crimson and add the 5th needle, whereas keeping `m1, m2` relies on the floor Bolt lines and `Plate` for the crimson 5-ray telegraph and redraws only `m3` where conjured post-release crystals read as a false third wind-up.
- PROPOSAL on AT91-6 (`Plate` for `2.66 L` stop vs `pass`): ring radius itself (`0.84 L` vs `1.00 L`) is within one-third. Case against flagging Class 2: the card allows early lock `'on wall hit'`, so a viewer could excuse a short lock if imagining an off-camera obstacle; however no wall is drawn on the open basalt floor, making the `2.66 L` stop (`-48.8%` vs `5.20 L`) a place error fixed cleanly by code `Plate` (`0` picture calls).
- External web pages opened: none (all rules and card numbers are STATED in `game-plan/` and `references/SHEETS-PLAN.md`).
- UNKNOWN: per-key durations in seconds for `AT86-1..3`, `AT87-1..2`, `AT88-1..4` and `AT89-1..3` until `telegraph_practice_judge` or the runtime animation table sets non-attack state timings.
