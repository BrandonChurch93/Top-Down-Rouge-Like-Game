# faults_screens_b: 23 terminal screen pictures (Group 4), notes

Written Nov 30, 2026, about 12:15 AM MT. All 23 pictures of the slice were done; none in depth.
Files: `faults.jsonl` (one line per picture), montages I looked at: `u1.jpg u2.jpg u3.jpg` (upright), `s1.jpg` to `s4.jpg` (sideways), built from the shown takes in `/home/user/workspace/r6_drafts/references/drafts/round-6/clean/`.

## Counts by class

- B (a hair, reads right): 7. UI69-3_m2_c, UI69-3_m4_c, UI69-4_m3, UI75-3_m3, UI77-1_m2, UI78-3_m1, UI79-4_m1.
- C (way was wrong, a by-code step or a split closes it): 14. UI69-3_m1_c, m6_c, m7_c, m8_c; UI69-4_m1, m2, m6, m7, m8; UI77-2_m2; UI78-4_m1; UI79-3_m1; UI80-3_m3; UI82-1_m2_c.
- D (the entry asks for what does not fit): 2. UI76-4_m1, UI82-1_m1_c.
- A, E, F: none as the main class. An A point sits under most of the B's (see "The test").

## What I saw (MEASURED: opened every shown take)

Every one of the 23 is a clean, sharp, well-lettered screen in the right kit with the right words. None is ugly or wrong to the eye at phone size. Every fault is a number: a plate a few pt short, a text line under its size, or the canvas shape.

## Main causes

1. The generator does not draw to a size in pt (14 C's, 7 B's). See next section.
2. The worded BACK plate is small in every Settings take, both devices, both takes (8 of 12 Settings pictures; 32.7 to 40.2 pt). STATED from LANDED.json: take 1 and take 2 values are within 3 pt of each other. The Round 5 picture passed in as image 1 has the small BACK and the generator copies it. Resume Run has the same plate; one take there reached 51.5 pt (UI82-1_m1_c take 2).
3. The test has no tolerance and measures the drawn plate, not the touch area (7 B's).

## Can a picture generator hit sizes in pt? No.

- MEASURED (file names in `clean/`): pictures come back in a few fixed sizes only: 794x1981 (0.401), 794x1722 and 794x1741 are by-code crops of it, 852x1846 (0.4615), 934x1684 (0.555), 1846x852, 1844x853. None is 1179x2556 or 2556x1179.
- So one pt is 2.02 px (794 wide), 2.17 px (852 or 1846 wide). 48 pt is 97 or 104 px. The 11 pt floor is a cap height of 15.6 or 16.7 px. One pixel is 0.5 pt of touch and 0.66 to 0.71 pt of type size.
- STATED (LANDED.json, take 1 against take 2): retakes with sizes given in percent of height and "draw them generously larger" moved controls by 0 to 9 pt, in both directions. UI69-3_m7 tabs went from 46 to 41 pt. UI69-3_m1 BACK stayed 36.6 pt.
- STATED (LANDED.json): the canvas itself was wrong on take 1 of UI75-3_m3, UI77-1_m2, UI78-3_m1, UI80-3_m3 and on both takes of UI79-3_m1 (934x1684), and on take 2 of UI80-3_m3 (794x1981). The prompt of UI79-3 said "keep exact 852x1846 dimensions".
- Plain answer: it hits a layout and rough proportions, to about 5 to 15 percent. It does not hit a floor in pt, and it cannot be asked twice to.

## Would a by-code step on the returned picture close most of these? Yes, about 16 of 23, with no new draw.

- Crop: UI80-3_m3. MEASURED: wallet plaque gold rows y 75 to 153, lowest dialog pixel y 1714 of 1981. Crop y 40 to 1762 gives 794x1722 (0.4611) with both whole. UI80-3 m1 was closed the same way.
- Paste a part from another take: the BACK plate of UI82-1_m1_c take 2 (51.5 pt) onto UI82-1_m2_c, and onto the upright Settings pictures (UI69-3 m1, m7, m8). Sideways Settings needs the same plate at 104 px.
- Scale one control or one row: UI69-4_m2 (CANCEL 1.16), UI78-4_m1 (header 1.09, chips 1.16), UI77-2_m2 (header, sub-tabs), and the seven B's if a tolerance is not granted (1.03 to 1.08).
- Not closed by code today: text lines (UI75-3_m3, UI77-1_m2 Fire chip, UI77-2 Revealed line, UI76-4 Equipped chips, UI79-3 task lines, UI82-1 captions). Scaling a line of lettering also scales its width and it then overruns its box.

What a by-code step needs:
- A named typeface with a file that may be used. The plan names none. STATED: `game-plan/GAME-PLAN-text.md` line 27: "a serif face like the kit's (UI17-1); the shipped font may differ". Until one is named, lettering can only be scaled or lifted, not re-set. This is the one thing to rule.
- Clean kit parts, each on a clear ground: a button plate that stretches (corners, edges, fill) in iron, gold selected and greyed; the worded BACK plate and the arrow BACK plate; stepper and toggle pills; rivets; a patch of the panel fill to mend the place a part moved from.
- A layout for each screen in pt (x, y, width, height of each control), so the script and the test use the same boxes.

## The single change of method

Build screens by code from kit parts, a named face and a layout in pt; let the generator paint only the art (backdrop, item art, previews, the kit parts once). Then sizes are right by construction and the test is a check, not a lottery. Short of that: every screen entry gets a by-code finishing step after the first take, and no retake is spent on a size.

## The test (LR125)

- No tolerance. Proposed: a reading within one pixel of the picture at its own size passes (0.5 pt of touch, 0.7 pt of type on these canvases). That passes UI69-3_m2_c and UI75-3_m3 outright.
- It measures the drawn plate. STATED, [Material 3 structure](https://m3.material.io/foundations/designing/structure), read Nov 30: "Touch targets are the parts of the screen that respond to user input, extending beyond the visual bounds of an element. For example, an icon may appear to be 24 x 24dp, but the padding surrounding it comprises the full 48 x 48dp touch target." and "targets separated by 8dp of space or more". The Store entries (UI75-3) already say "on a proof layer measure all touch rectangles"; the Settings and Codex entries say every button at least 48 by 48. Proposed: one wording for all: the touch rectangle (plate plus up to half the gap to its neighbour) is at least 48 by 48 pt. With that the 44 to 47 pt tabs and rows pass. BACK at 33 to 41 pt still looks small and should still be fixed.
- A focused button measures taller by its ring (UI69-4_m3: CANCEL passes, same-size IMPORT fails). Measure the same edge on both.
- I did not check Apple, WCAG, the game guidelines or the two competitors in the time. UNKNOWN.

## Odd things

- Settings and Resume Run use a worded BACK plate; Store, Codex and Stable use an arrow-only square. Two back buttons in one game.
- UI76-4_m1: header 48 + title + six 48 pt rows with gaps is about 398 pt on a 393 pt tall screen (my sum, by eye). The rows cannot pass as written.
- UI82-1_m1_c: six one-line captions at 11 pt do not fit: by the plan's own model a 58 pt slot holds 9 letters; Greatsword has 10. The sibling picture m2_c wraps two-word names and passes, but a single long word cannot wrap.
- UI69-3 take 2 crops are 794x1741 (0.456), take 1 crops 794x1722 (0.461). Both pass the band; the two takes of one tile differ in shape.

## Least sure

UI76-4_m1 and UI82-1_m1_c (the D calls rest on sums by eye, not measured boxes) and UI79-3_m1 (the split way is untried).

## Not done

No plate was re-measured by tool except UI75-3_m3 text (cap_height.py: 10.5 pt, agrees with the README) and the UI80-3_m3 crop bounds. All other numbers are STATED from README and LANDED.json. Round 5 tiles were not opened. Take 1 of pictures whose take 2 is shown was not opened.
