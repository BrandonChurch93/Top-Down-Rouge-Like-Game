# danger_inherit_judge: the danger colour on inherited bodies (question 1 of 7)

Written Nov 30, 2026, about 12:15 AM MT. Folder: `/home/user/workspace/dk_decisions/round7/danger_inherit_judge/`.
Tools: `analyse.py` (measure, overlay, recolour, side by side), `boxes.py` (finds the bodies on a Round 3 sheet). Both import `research/round6/tools/danger_check.py` unchanged.

## (a) The measure on the clean cut-outs. All MEASURED.

Command form: `python3 research/round6/tools/danger_check.py "<sheet>@x0,y0,x1,y1"` from `/home/user/workspace/tdr_r6`.
Round 3 clean sheets are in `/home/user/workspace/tdr/references/drafts/round-3/clean/`. The line is 0.10%.

| Body | Source and box | Body px | In window | Share | Exact #CD2449 or #E63962 | Where |
|---|---|---|---|---|---|---|
| KN1-1 (knight on the horse, game view) | Round 3 KN1 clean @33,233,835,786 | 172,740 | 8,862 | 5.130% FAIL | 0 | cape, horse cloth, a little on the lance shaft and neck scarf. Not the plume (it is more orange). |
| KN1 rider alone | Round 3 KN1 clean @1225,71,1567,408 | 45,394 | 2,254 | 4.965% FAIL | 0 | cape |
| KN1 front view / lance / bare horse with cloth | same sheet, other boxes | | | 2.174% / 1.661% / 6.029% FAIL | | |
| EN1-1 Boar Raider | Round 3 EN1 take 2 clean @74,49,443,485 | 85,525 | 831 | 0.972% FAIL | 0 | neck scarf and waist sash only (opened `EN1-1_window.png`) |
| EN3-1 | Round 3 EN3 clean @136,47,498,482 | 89,858 | 237 | 0.264% FAIL | 0 | cloth at chest and waist (bbox x 169-326, y 93-282; overlay `EN3-1_window.png` not opened) |
| MO15-1 White Hart rig (Round 5) | `mo15/m1.png` from `clean_copy.py MO15-1 --width 0` | 534,713 | 32,022 | 5.989% FAIL | 0 | the knight's cape and cloth |
| MO16-1 White Hart rig (Round 6) | `r6_drafts/.../clean/Rouge lite Game - Round 6 MO16-1 - Clean - 1515x1038.webp` | 564,277 | 29,538 | 5.235% FAIL | 0 | same |
| MO1 sheet, six rigs (Round 3) | Round 3 MO1 clean, each body | | 3,469 to 4,633 | 4.106% to 5.517% FAIL | | every rig carries the knight |
| MO2 sheet, first body | Round 3 MO2 clean @584,21,1126,434 | 97,627 | 3,429 | 3.512% FAIL | | |

Not reached: MO4-1, MO5-3, MO7-1, MO9-3, MO12-3 one by one (the loop was cut short by time), and MO14-2 (the ember red drake; only a stamped jpg is on disk). UNKNOWN, but every rig carries the same knight, so each is expected over the line.

What I saw (opened `KN1-1_rig_window.png`): left the rig in colour, right the window pixels in cyan. The cyan is the lit middle of the cape around the gold sun, and the two panels of the horse cloth. The knight's red is a scarlet: mean RGB of window pixels 181,27,34; CIELAB hue 32.5 deg against 19.4 deg (#CD2449) and 15.1 deg (#E63962); 16.9 dE from the stroke. 31.5% of the rig's pixels are red-ish (a* over 30); only a sixth of those fall inside the window. Median distance of the window pixels to the danger colour is 18.1, so they sit at the edge of the window, not on the colour.

**The README understates this.** Lines 562 and 690 say "60 near-danger pixels" and "62". That is the count at plate scale. As a share of the body it is 4.67% at game size (219 of 4,693 px at 91 px tall) and 5.13% at full size: about 50 times the line. STATED in README, MEASURED here.

## (b) How many Round 6 pictures are touched

- README lines that record the alpha exclusion of the rider: 5 plates (lines 562 AT108-4, 672 AT161-2, 678 AT165-2, 681 AT167-2, 690 AT171-2). MEASURED by `rg`.
- README lines 434 to 441: 7 pictures shown as faults for "legacy danger-window pixels" under protected boots, bodies and shadows (AT163-2 m1 m2, AT165-2 m1 m2, AT167-2 m1 m2, AT169-2 m1; 6 to 1,678 px). LANDED.json holds the same 7 under "legacy danger". These are faulted for inherited pixels; the clause below would lift that part of the fault.
- README line 274: AT93-1 m6 (EN1-1, 0.260%), named, not failed. Line 271: MO16 (rig flagged, no pigment changed).
- ROUND6-ENTRIES.json, entries whose text names the body: KN1: 26 entries, 14 pictures to draw (strips 8, lord backs 10, screens 5, lords 1, mount 1, props 1). EN1-1: 2 entries. EN3-1: 2 entries. MO15-1 or MO16: 18 entries, 17 pictures. Together KN1, EN1-1, EN3-1: 29 entries, 18 pictures. MEASURED by a regex over the JSON; an entry that shows the knight without naming KN1 is not counted, so the true number is higher.
- LANDED.json: 9 pictures name KN1 (PL-EN42-1, PL-EN42-2, PL-LB2-2 to PL-LB8-1); 6 say "inherit" (UI66-2_m3_c, UI66-3_m2_c to m5_c, AT171-1_m3). I did not read whether those 6 are about the danger colour. UNKNOWN.
- Beyond Round 6: the knight is on every ridden rig (nine mounts) and in every strip that shows him, so the ruling touches the whole game.

## (c) What `--recolour` does to the cape. MEASURED.

| | KN1-1 rig | EN1-1 | EN3-1 |
|---|---|---|---|
| Pixels changed | 11,518 (6.67% of body) | 938 (1.10%) | 345 (0.38%) |
| dE76 of changed pixels: mean / p95 / max | 3.2 / 6.6 / 12.3 | 5.8 / 10.9 / 14.9 | 2.5 / 4.7 / 6.5 |
| Mean RGB before, after | 181,27,34 to 180,30,29 | 197,68,72 to 191,75,69 | 184,67,64 to 181,70,62 |
| Hue angle | 32.8 to 35.3 deg | 26.7 to 30.6 | 30.3 to 32.1 |
| Full size after recolour | 0.000% PASS | 0.000% PASS | 0.000% PASS |
| Same file scaled to game size (91 or 96 px tall, Lanczos) | 61 px, 1.30% FAIL | 20 px, 0.48% FAIL | 5 px, 0.11% FAIL |
| dE over the whole body at game size, mean / max | 0.25 / 8.2 | 0.08 / 9.0 | 0.01 / 3.4 |

Opened `KN1-1_rig_side_game_green_4x.png` (original left, recoloured right, game size, shown 4x on meadow green): I cannot tell them apart. Full size: `KN1-1_rig_side_full_green.png` (not opened; the numbers say the same). A mean shift of 3 dE on 7% of the body is at the edge of what an eye sees side by side and below it in play.

Two findings:
1. The remedy passes the test and changes nothing the player sees. The cape still reads as red. It is a paper pass.
2. The pass does not survive scaling. The script moves pixels to dE 21, one unit past the window; scaling blends them back in. Run on the game-size sprite itself it holds (KN1-1: 219 px to 0, 290 px changed, mean dE over body 0.20). A wider push at full size also holds: target 26 gives 3 px (0.06%) at game size with 13.2% of the body changed by a mean of 6.0; target 40 gives 0 px with 26.8% changed by 13.2, and the cape turns rust orange (mean 155,44,6; `KN1-1_rig_target40_game_4x.png`, not opened).

So a recolour that the test can trust at game size is either invisible (run at final size) or changes Brandon's pick (target 40).

Contrast of the cape colour against the mark's own colours (computed, WCAG formula): 1.25:1 to #CD2449, 1.63:1 to #E63962, 2.81:1 to the dark rim #240812, 3.44:1 to the pale edge #FF9EB5. The cape merges with the core stroke; the rim and the pale edge are what separate them.

## (d) Competitors and guidelines

- Survivor.io marks boss danger in red on the ground. STATED: "Look out for red target areas on the ground while fighting the boss" (https://www.talkandroid.com/24372-survivor-io-ultimate-game-guide-with-tips-2023/); red arrows show the boss's charge line (https://www.reddit.com/r/Survivorio/comments/125zkfm/red_arrows/). The hero's colours: not checked. UNKNOWN.
- Hades. STATED: Zagreus's identity is red and black, red in sash, eyes and hair (https://hades.exputer.com/characters/zagreus); "Zagreus' red cloak as the one reserved warm accent" (https://teemo.dev/game-design/hades/systems/art-direction-and-visual-language/). A thesis that measured frames found hostile shots sit in "a narrow band of bright white, pink, or white with a pink tint" and that threats should use "hues and shapes that are clearly distinct from friendly or decorative graphics" (https://www.theseus.fi/bitstream/handle/10024/900621/Thesis_Minenko_Egor.pdf). So Hades keeps red on the hero and separates the threat by brightness, shape and ramp, not by banning red from the hero. Search excerpts only; pages not opened in full.
- Vampire Survivors: the wiki page for Antonio lists his sprites (https://vampire.survivors.wiki/w/Antonio_Belpaese) but I did not open the pictures. Its hero and enemy colours: UNKNOWN. Brotato: not reached.
- Xbox Accessibility Guideline 103: "Color alone should never be used to represent information"; anything critical "expressed through color, also needs to be expressed by using at least one additional signifier such as shape, pattern, iconography, or text labels" (https://learn.microsoft.com/en-us/gaming/accessibility/xbox-accessibility-guidelines/103).
- Game Accessibility Guidelines: "use colour as a back-up for another means of communicating the information, such as text or a symbol, pattern or shape" (https://gameaccessibilityguidelines.com/ensure-no-essential-information-is-conveyed-by-a-fixed-colour-alone/).
- WCAG 1.4.1: "Color is not used as the only visual means of conveying information" (https://www.w3.org/WAI/WCAG21/Understanding/use-of-color).

None of the three asks that a colour be kept off everything else. They ask that the mark not rest on colour alone. The plan already does that: `GAME-PLAN-settings.md` section 3 gives the mark a dark outer rim, a pale inner edge and motion, and two alternate palettes under which the cape is nowhere near the mark.

## (e) Recommendation

The knight is exempt as the hero. No recolour by code, and no question for Brandon now.

Why:
- The body test exists so that an enemy's body is never read as an attack. The knight is not a threat to himself, and the player always knows where he is.
- Brandon picked this body: "For the night, my favorite is KN1-1" (PLAN.md line 273, Nov 28, 2026). The Round 6 entries call it "KN1-1 crimson rider". He also asked to see a mount in red (PLAN.md line 274, "(but red?)"; MO14-2).
- The code remedy is either invisible or a change to his pick (section c).
- The plan's mark is carried by rim, pale edge and motion, which is what the guidelines ask.

The case against: the cape's centre is 16.9 dE from the stroke and 1.25:1 against it. When the knight stands on a mark, cape and core stroke merge, and at 5% of the rig this is the largest block of near-danger colour on screen, always at its centre. If the build shows the mark's edge lost behind the cape, the fix is a visible cape change, and that is Brandon's.

What it changes:
1. LR184: add clauses (d) and (e) below. `GAME-PLAN-settings.md` section 3: the same two sentences.
2. One by-code proof plate in the next round (no generator call): KN1-1 at 96.4 px/L standing on each mark type on LA1, default palette, with the measured contrast of the mark's rim and pale edge where they pass the cape. Only if that fails does a side-by-side (scarlet cape beside a rust cape) go to Brandon.
3. Clause (c) wording: the measure and the recolour run on the sprite at its final cut size, because a full-size pass does not survive scaling (EN1-1: 0.000% at full size, 0.48% at 96 px).
4. README lines 562 and 690: the count should be given as a share of the rider's body, with the cut-out's own figure (5.13%).
5. The 7 pictures faulted for "legacy danger-window pixels" (README 434 to 441): under (d) the inherited-body part of that fault is lifted; the part that is old floor paint under the boots is not a body and stays with the JOIN ruling.

### Exact words proposed for LR184

(d) An inherited body on a new picture. Where a plate, strip or screen carries a body drawn in an earlier round and passed in unchanged (the entry's Keep line names it), that body's pixels are not the new picture's to pass or fail. The test is run on the picture's new parts only, with the inherited body left out by its own alpha mask, or by a box where no mask exists, and the tile's note names the body and gives its share from its own clean cut-out. The inherited body is measured once, on its own cut-out, under clause (c) or (e), and not again on each picture. No picture is faulted, drawn again or recoloured for an inherited body's pixels.

(e) The knight. This measure is for bodies that can hurt the knight. The knight's own rig (KN1: cape, plume, lance and horse cloth, on any mount, in any outfit or dye, and the mount he rides) is not measured by it and is not recoloured. His scarlet is the hero's colour as Brandon picked it (`PLAN.md`, Nov 28, 2026: "my favorite is KN1-1"); on the KN1-1 cut-out 5.13% of the rig lies in the window and no pixel is at either exact colour. What is tested in its place: one by-code plate of the knight standing on each mark type at 96.4 px/L, on which the mark's dark rim and pale inner edge must be unbroken where they pass his cape and cloth. If that plate fails, the cape's colour is a question for Brandon with two pictures side by side; it is not changed by code.

And in (c), after "recoloured by the same script if over the line": "Both the measure and the recolour are run on the sprite at its final cut size; a pass at full size does not carry to game size."

## Files here

`KN1-1_rig_window.png`, `KN1_rider_window.png`, `EN1-1_window.png`, `EN3-1_window.png`, `MO15-1_window.png`, `MO16-1_window.png` (colour left, window pixels in cyan right); `*_recoloured.png` (script output); `*_side_full_green.png`, `*_side_game_green_1x.png`, `*_side_game_green_4x.png`, `*_side_game_dark_4x.png` (original left, recoloured right); `KN1-1_rig_target40_game_4x.png`; `mo15/` (the Round 5 clean copy).
Note: the KN1-1 box takes in a small sliver of the next figure at its right edge (seen as a red dot right of the lance in the game-size picture). Its effect on the share was not measured; it is a few pixels of 172,740.
