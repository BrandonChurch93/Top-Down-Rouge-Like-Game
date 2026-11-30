# faults_screens_a: 23 terminal screen pictures (Group 4)

Written Nov 30, 2026, shortly after midnight MT. Per-picture rows: `faults.jsonl` in this folder. Contact sheets I looked at: `s1.jpg` (UI58-3), `s2.jpg` (UI59-3), `s3.jpg` (UI22-3 and UI22-4 Skip crops), `s4.jpg` (UI58-4, UI68-4, UI59-4), `s5.jpg` (UI66, UI69-2, UI59-1, UI59-2), `s6.jpg` (bottom-right corners of UI59-4, and UI68-3_m3_c).

All 23 were opened and looked at. Numbers were checked by tool on 9 of them; the rest are STATED from the README.

## Counts by class

- C (wrong way for the job): 10. UI58-3 m1, m2, m3; UI59-2_m3; UI59-3 m2, m4; UI59-4 m2, m3; UI68-4_m1; UI69-2_m6.
- D (the entry contradicts itself or another picture): 9. UI59-3 m1, m3; UI59-4 m1, m4; the five UI66.
- B (a hair, reads right): 4. UI58-3_m5, UI58-4_m1, UI59-1_m2, UI68-3_m3_c.
- A, E, F: none as the main cause. No picture here would likely pass on a third call with sharper words.

## The three causes

1. The generator does not hit sizes (8 pictures: UI58 x5, UI68 x2, UI69-2). MEASURED: the phone pictures come back at 852 by 1846 px, which is 2.168 px per pt. So 48 pt is 104 px and an 11 pt line has capitals about 17 px tall. The prompts gave the sizes as percent of the screen (STATED, `prompts/UI68-4_m1_t2.txt`, `prompts/UI69-2_m6_t2.txt`). The results miss by 1 to 22 percent, some over, some under.
2. UI59's test cannot be met as written (10 pictures). MEASURED on the Round 5 clean originals (gold-rim bounding box): the UI22-3 Skip that UI59-3 must match "within 10% of width" is 218 by 91 px on the 852 px picture, 100.6 by 42.0 pt. The UI22-4 Skip is 82 to 83 px tall, 38.3 pt. Both are under LR125's 48 pt. `entry.py UI22` prints nothing: UI22 has no Round 6 entry, so its Skip stays under size. A Skip that matches UI22 fails the floor; one that passes the floor no longer has UI22's proportions.
3. UI66's Keep and Test contradict (5 pictures). Keep: "do not alter the ... button hitbox". Test: every touch rectangle at least 48 by 48 pt. The Round 5 base pictures (UI31-2, UI31-3) drew the buttons at 29 to 42 pt (STATED README). The by-code ring itself is right in all five (MEASURED by eye, `s5.jpg`).

## Things the README has wrong or does not say

- MEASURED by eye, `s6.jpg` and `s4.jpg`: UI59-4_m2 take 2 and UI59-4_m3 take 2, both shown, carry a second plain word "Skip" at the bottom right. The README and LANDED.json call both "single bottom-left Skip". UI59-4_m4 take 2 and UI59-4_m1 take 1 are clean. So two shown pictures have a fault that is not written on them.
- MEASURED: an edit call changed the canvas three times (UI59-3_m2 and m4 at 934 by 1684, ratio 0.5546; UI59-3_m1 take 2 at 967 by 1626). LR104 says an edit never changes shape; the generator does not obey that.
- MEASURED by eye, `s1.jpg`: UI58-3_m3 take 2 has a different layout from m1, m2 and m5 of the same screen (no "1 of 3" pill, one-row strip with "Weapons (6)" and "Relics (6)", larger cards). Moments drawn one by one drift apart.
- UI58-3_m2's "5.3 pt" is doubtful. By eye "Used this run." is the same size as the other help lines (about 10 pt). I did not get a clean box on it: UNKNOWN.
- `cap_height.py` is sensitive to the box. On UI58-3_m1 take 2, box 90,1468,420,1500 gave type about 10.5 pt where the README has 9.4 pt. A fail by less than about 1 pt on a mixed-case line is inside the tool's spread.
- No tool named `boxes6` is in `research/round6/tools/` (MEASURED, `ls`). The touch numbers come from the reference chat's own script, which I could not read.

## Can a picture generator hit sizes in pt?

No, not as a test with no tolerance. Evidence from this slice: of 18 drawn pictures, all 18 are here for a size or a shape, after a retake that named the sizes. It lands within roughly 5 to 20 percent of a named size, cannot hold one size across moments, and sometimes returns the wrong canvas. It is good at the look: every picture in the slice reads as a finished game screen.

## Would composing by code be better?

Yes for the layout and the words; the generator stays for the art.

- By code: the frame at the true shape, panels and button plates cut once from UI17-1 and the Round 5 pictures (nine-slice so they stretch), icons, every word, every size. Then 48 pt and 11 pt hold by construction and a test is a formality. All moments of one screen share one template, so they cannot drift. UI66 already works this way and its rings are right.
- Still drawn: paintings, card art, the knight, glows and bursts (UI59's sparks).
- Cost and risk, plainly: cutting clean stretchable parts from painted pictures needs care at the corners; text set by code looks flatter than painted lettering unless given the kit's outline and gold fill; and it needs a font.

## What font the plan names

None. MEASURED by grep of the four files named:
- `GAME-PLAN-text.md` line 27: "average letter widths for a serif face like the kit's (UI17-1); the shipped font may differ".
- `SCREENS-run.md` lines 1230 and 1256: "crisp gold serif headers, and clean white serif numerals"; "Render all text live from `game-plan/GAME-PLAN-text.md`".
- `SCREENS-menus.md` line 476: "the UI17-1 header lettering".
- `GAME-PLAN-settings.md`: no font; only Vampire Survivors' Pixel Font toggle in a research row.

So the lettering exists only as painted pictures. Composing by code needs a real font chosen first. That is a new decision, and a matter of look on Brandon's kit, so it belongs under Open, for Brandon, with two or three licensed serif faces shown beside the UI17-1 lettering. I did not identify a matching face: UNKNOWN.

## One point on the test itself (not checked against the web in this task)

LR125 measures the drawn frame. Its own source line quotes Material: "consider making touch targets at least 48 x 48dp". A touch target is the region that takes the tap, which may be larger than what is drawn. I did not re-read the Material or Apple pages now, so this is STATED from LR125's quote only. If Project Planner rules that the floor is the hit rectangle (drawn frame plus clear space round it, no overlap), the four B pictures pass as they are and UI69-2's sliders are judged by their rows. This touches every screen entry that cites LR125, not only this slice.

## The single change of method

Stop asking the generator for sizes. Compose every screen by code from kit parts with the words set by code, and use the generator only for art inside the boxes. Before that, fix the two contradictions in the entries: rule one Skip plate at 48 pt or more for UI22 and UI59 together, and split UI66 into "the ring" (passes now) and "the base picture" (new entry for UI31-2 and UI31-3).

## How far the rulings reach

- Skip plate: UI59 has 16 moments over four shapes and UI22 has four moments with a Skip on each shape I opened (UI22-3 m1 to m4, UI22-4 m1 to m4, MEASURED `s3.jpg`). UI22-1 and UI22-2 were not opened: UNKNOWN whether their Skip passes.
- UI66: 15 entries (UI66-1, -2, -3, five moments each; UI66-1 and UI66-2 listed by `entry.py UI31`, UI66-3 from the slice). Ten rings are not in my slice and presumably passed.
- Hit-area reading and compose-by-code: every Group 4 screen entry.

## Not done

- UI22-1 and UI22-2 Skip sizes; the iPad and computer models were not measured.
- No independent touch measurement of UI58, UI68, UI69 (README numbers taken as STATED).
- Competitor and guideline pages were not opened.
