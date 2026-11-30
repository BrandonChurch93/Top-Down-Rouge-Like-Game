# mark_edge_judge: notes (Question 6), written Nov 30, 2026, about 12:10 AM MT

## Recommended ruling (short)
The entries of FX13-6 and FX14-3 stand. No paint of LR160 on them, no paired-edge test, no picture goes back.
The prompt's sentence is wrong for three entries, not two: FX15-2 is the third.

## (a) What the two marks are
- STATED (entry.py FX13, FX14): FX13-6 follows FX9-6, "Neutral boss, lord or Runner source marker". FX14-3 follows FX10-3, "Distant lord source edge marker". Both by code, 0 pictures to draw.
- STATED (LEAD-RULINGS.md LR83; GAME-PLAN-settings.md section 3, "Neutral cues and the HUD-safe edge"): they are not danger marks and not floor marks. They are small screen-edge signs that say where a boss, lord or Runner is. They are always on (Guide arrows off does not hide them). No timing sweep, no damage.
- STATED (LR163): "On the neutral glyph the plate is the shared dark edge." Settings section 3 says the same: "The neutral HUD glyph uses the backing as the shared dark edge". And: "For small HUD glyphs require at least 4.5:1 against the opaque backplate". So the plan already rules these out of the paired-edge paint. The prompt's sentence (prompts/08-round-6-the-fixes.md line 88) is the one place that says otherwise.
- What the player must read: (1) which way the boss, lord or Runner is, (2) who it is (wing shape or closed helm), (3) that it is not an attack (hollow arrow, not the filled chevron of FX15-2).
- STATED (entries' Cause lines, not re-opened by me): Round 5 FX9-6 and FX10-3 had small dark glyphs straight on the floor, with little separation from turf. UNKNOWN: I did not open the Round 5 tiles myself.

## (b) The Round 6 pictures and the numbers
Pictures opened (MEASURED, looked): r6_drafts/.../clean/"Rouge lite Game - Round 6 FX13-6_m1_c - Clean - 1179x2208.webp" and FX14-3_m1_c (three bands: LA1 grass, LA8 pale stone, LA2 dark earth).
- At native size (crops_native_x2.png): a dark plate at the right edge, with a pale wing (FX13-6) or pale helm (FX14-3) and a pale hollow arrow. Clear on all three floors.
- At game size (FX13-6_m1_c_third.png, 393 pt wide): the plate is seen at once on LA1, LA8 and LA2. The arrow reads. The wing is small (about 8 pt wide) but reads as a shape different from the helm.
- m1, m2, m3 are the same picture (the tool draws no stages for these; README Plan gaps line 256 says so for FX9-2 to FX9-6).

mark_paint.py proof (MEASURED; `python3 research/round6/tools/mark_paint.py proof --repo . --out /tmp/marks_mej`, 234/234 cases pass; copy at proof_contrast.csv):
| mark | paired-edge p10 | paired | plate test (glyph vs plate) | glyph px | passed |
| FX9-6 (FX13-6) | 1.38 to 1 | 54.5% | 12.91 to 1 (grey 12.93) | 700 | True |
| FX10-3 (FX14-3) | 1.38 to 1 | 49.4% | 12.91 to 1 (grey 12.93) | 782 | True |
| FX9-6 attack entry (FX15-2) | 8.89 to 1 | 99.8% | 8.89 to 1 (grey 8.88) | 345 | True |
Same numbers on LA1, LA8 and LA2, because the tool sets the plate as the "floor" under these marks (mark_paint.py line 459).
- The run's 1.38 to 1 is confirmed. But it is a number about paint that is not in the picture. 1.38 to 1 is graphite #30343C against the plate #181B20. The glyph strokes are too thin for a 6 + 3 px edge (wing and arrow line are under 18 px across), so about half the dark samples have no pale partner. Then lines 479 to 484 paint the whole glyph face pale #DEDFDD over that graphite. What the player sees is the pale face at 12.9 to 1 on the plate.
- The 20 marks with the paired-edge test: lowest p10 3.13 to 1 (FX9-4), lowest paired 99.9% (FX8-1). All pass.

My own measure on the delivered webp (MEASURED; measure.py, measure_out.txt):
| floor | plate box | inset | glyph vs plate (min) | plate vs floor within 12 px (p10 / median) |
| LA1 | 70 x 52 (lossy edge; 68 x 50 at a tight threshold) | 19 to 20 | 12.07 | 3.48 / 5.06 |
| LA8 | 72 x 54 | 18 | 12.07 | 5.71 / 7.17 |
| LA2 | 72 x 54 | 18 | 12.18 | 2.06 / 2.88 |
- On the pale floors (LA8, LA1) the dark plate itself stands out: 5.71 and 3.48 to 1 at the 10th percentile.
- On the dark floor (LA2) the plate edge is weak (2.06 to 1), but the pale glyph is there (pale glyph vs LA2 floor p10 3.02 to 1; stronger of the two 3.79 to 1). This "stronger of two" is my rough figure, not the tool's test.
- The LA1 plate size of 70 x 52 is webp softening on the grass, not a wrong plate: the tool draws 72 x 54 (line 391).

## (c) Do the 6 px and 3 px edges belong here
No. Reasons:
- MEASURED: the glyph cannot hold them. The paint needs 18 px across (settings section 3: "give a neutral stroke at least 18 px (6.0 pt) across so both dark sides can frame a pale centre"). The plate is 54 px high and the glyph strokes are 3 to 15 px.
- STATED: WCAG 2.2, Understanding 1.4.11 Non-text Contrast, Figure 17: a white phone icon in an orange circle; "The meaning can be understood from that icon alone, the background behind the circle is irrelevant." https://www.w3.org/WAI/WCAG22/Understanding/non-text-contrast.html . The same page asks 3 to 1 for graphical objects. The plate marks have 12 to 1.
- STATED: Xbox Accessibility Guideline 102: standard-sized visual elements that give important gameplay information need 4.5 to 1; it lists "directional cues" among HUD elements; it advises a solid background behind on-screen elements because the game world keeps changing; its For Honor example shows symbols "presented against a solid background". https://learn.microsoft.com/en-us/gaming/accessibility/xbox-accessibility-guidelines/102 . The plate test (4.5 to 1 on a solid plate) is this guideline.
- STATED (search excerpts only; pages not opened): Vampire Survivors points to relics with a plain green arrow and to items with a plain arrow carrying the item's icon, switched by Show Guides in the pause menu. https://vampire.survivors.wiki/w/Milky_Way_Map . The Family Gaming Database says chests get "a floating arrow". https://www.familygamingdatabase.com/en-us/accessibility/Vampire+Survivors . Survivor.io players describe red arrows on the ground for a boss charge. https://www.reddit.com/r/Survivorio/comments/125zkfm/red_arrows/ . So both competitors keep the friendly pointer plain and the danger sign red and on the ground. Neither gives the pointer the danger paint.
- Design reason: if the location sign wore the same dark and pale double edge as a danger mark, it would look more like one. The split of LR163 (hollow and plated against filled and red) is what keeps them apart.
- UNKNOWN: Apple HIG, Material Design and Game Accessibility Guidelines were not opened for this question (time).

## (d) All 26 mark entries (MEASURED from references/ROUND6-ENTRIES.json)
- 23 carry the paired-edge test: FX11-1 to -9, FX12-1 to -6, FX13-1 to -5, FX14-1, FX14-2, FX15-1.
- 3 do not: FX13-6, FX14-3 and FX15-2 (the attack-entry danger chevron). They are judged on the plate test: 72 x 54 px plate on a 1179 x 2556 frame, 18 px inset, glyph at least 4.5 to 1 against the plate, a blind grey sort of the silhouettes, both states on with Guide arrows off. FX15-2 adds: no hollow opening, pale state runs to the same release as the attack.
- The run's question names two. FX15-2 is the third, and it is a danger sign. The tool's proof reads 8.89 to 1 and 99.8% paired on it, so it would pass either test.
- Other tiles that use these three (grep of ROUND6-ENTRIES.json): AT175-1 names FX13-6; AT94-2 names FX15-2. No other entry names FX14-3.

## Recommendation
1. FX13-6 and FX14-3: entries stand. No LR160 paint. No paired-edge test. The run's pass is right.
2. FX15-2: entry stands on the plate test too (LR163: 72 x 54 plate, 4.5 to 1). It happens to pass the paired-edge run as well (8.89 to 1, 99.8%).
3. Correction to prompts/08-round-6-the-fixes.md line 88. Replace "measures the edge test that every mark entry opens with (contrast of at least 3 to 1, and at least 95% of the dark-edge samples paired)" with:
   "measures the edge test that 23 of the 26 mark entries open with (contrast of at least 3 to 1, and at least 95% of the dark-edge samples paired). The three screen-edge signs on a plate (FX13-6, FX14-3 and FX15-2) open with the plate test instead (LR163): a 72 x 54 px plate, 18 px in from the safe edge, the sign at least 4.5 to 1 against its plate. The paired-edge numbers the tool prints for FX13-6 and FX14-3 (1.38 to 1) are not a test of them."
4. No picture goes back. 7 pictures stand (FX13-6 and FX14-3: 3 each; FX15-2: 1).
5. Optional, for the build and not for Round 6: on LA2 the plate edge is 2.06 to 1 against the floor. A 3 px pale rim round the plate would lift it. I do not recommend it now: the glyph carries the sign there, and WCAG counts the icon against its own plate. Worth one look on the other dark lands (LA3, LA6, LA7 medians 0.087, 0.090, 0.122) when the build draws the HUD.
6. Tool note (no change needed now): mark_paint.py could leave p10 and paired blank for the three plated marks, so the csv does not print a number that is not a test.

## Not done
- Round 5 FX9-6 and FX10-3 tiles not opened. Apple HIG, Material, Game Accessibility Guidelines not read. Competitor facts are from search excerpts. FX15-2 picture opened only as a file (2358 x 1470), not looked at closely.

## Files here
crops_native_x2.png, FX13-6_m1_c_third.png, measure.py, measure_out.txt, proof_contrast.csv
