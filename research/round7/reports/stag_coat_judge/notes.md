# stag_coat_judge: the Relic Stag's fawn coat (question 3 of 7)

Written Nov 30, 2026, early morning MT. Folder: `/home/user/workspace/dk_decisions/round7/stag_coat_judge/`.
Labels: MEASURED (I ran it or looked), STATED (a file says so; named), UNKNOWN.

## Short answer

- The tool is wrong, not the picture. `stag_coat.py` picks white fur only, so on a fawn body it measures the cream belly and specks (1.5% of the body), not the hide. MEASURED.
- With a mask that finds the hide of any colour, EN95-1, EN107-1 and EN118-2 pass every line LR115 wrote, each with more room than the code recolour the entry was sized on. MEASURED.
- The coat as drawn is stronger (chroma 51 against 31 asked) and a little redder (hue 67 degrees against 73). It is 8.2 dE00 from "about 64, 9, 30". It is not near the danger colour and does not blend into the floor. MEASURED.
- One premise in the task is off: EN131-3 is not a body that wears the fawn coat. It is the tougher Relic Stag and its entry asks for slate-silver, at least 15 dE00 away from the fawn (LR116). STATED: `entry.py EN131`. It is 32.1 away. MEASURED.
- Nothing goes back. One watch item: EN131-3's coat was hardly lifted and passes the floor line by 0.13.

## (a) What the entries and rulings ask, and why

All STATED, from `python3 research/round6/tools/entry.py EN95|EN107|EN118|EN131` and `game-plan/LEAD-RULINGS.md` lines 168 to 174 (worktree e11161a).

| Code | Follows | Asks of the coat | Coat test in the entry |
|---|---|---|---|
| EN95-1 Relic Stag (edit) | EN13-5 | "Coat only: white hide becomes tawny fawn (warm light golden-brown, Lab about 64, 9, 30, about #BC9466), cream belly and throat; keep the coat's own shading." | stag_coat.py, --len_px 101: contrast >= 3.0 (code recolour 3.20); dE00 from White Hart coat >= 14 (15.3); dE00 from chest gold >= 12 (14.2); 0 coat pixels in danger range; body lost <= 0.35 (0.334) |
| EN107-1 Reliquary Hart (draw again) | EN45-2 | "painted in the warm tawny fawn coat with cream belly and throat set by the mount fit ruling (never white or pearl-grey)" | same four lines; lost share <= 0.26 |
| EN118-2 Reliquary Hart, stronger (edit) | EN65-3 | "Leave the torso and coat alone." Keep: "Coat as the mount fit ruling" | --len_px 178: contrast >= 3.0; dE00 from White Hart >= 14; "dE00 from the new EN45-2 coat at most 3"; no danger pixel |
| EN131-3 Relic Stag, tougher (edit) | EN79-5 | "Lift the slate-silver coat a little: Lab about 65, 0, -8 ... it stays cool grey against the plain form's warm fawn." | contrast >= 3.0 (code lift 3.31; as drawn 2.93); dE00 from White Hart >= 14; "dE00 from new EN13-5 coat >= 15"; 0 danger pixels; antlers median L* <= 35 (UNKNOWN, the entry says not measured) |

Rulings:
- LR111: the ninth mount is the White Hart; MO15-1 is its picture until a second take passes.
- LR115: "White and pearl-grey hides belong to the ninth mount, the White Hart." Relic Stag (EN13-5) and Reliquary Hart (EN45-2, EN65-3) take tawny fawn, "Lab about 64, 9, 30 (about #BC9466), with a cream belly". Pass: contrast >= 3.0 on the LA2 floor, dE00 >= 14 from the White Hart coat, dE00 >= 12 from the chest gold, no coat pixels in the danger range. "Measured by research/round6/tools/stag_coat.py. (PROPOSAL)". Reason given: the stags as drawn sat 2.8 to 4.7 dE00 from the mount coat; fawn had the best floor contrast of the non-white coats tried (3.20) while staying apart from the chest gold.
- LR116: tougher Relic Stag keeps cool slate-silver, lifted to about 65, 0, -8.
- LR117: chests stay where each picture has them.
- LR112 to LR114 are about mount zones, rider edge and enemy floor contrast. LR114 matters here: any enemy under 3.0 to 1 on its land gets a 2 px dark edge and contact shadow in code, "with no redraw for contrast alone".

Why: the player's own mount is white. A white enemy stag on land 2 would look like the mount. No tolerance is written for "about 64, 9, 30" and no line says how close the Hart's fawn must be to the Relic Stag's fawn, except EN118-2's "at most 3" against EN107-1. MEASURED by reading.

## (b) The pictures

Files (all opened; contact sheet `contact_on_floor.jpg`, masks `masks_shown.jpg`, game size and swatches `game_size_and_swatches.png`):
- EN13-5: `/home/user/workspace/tdr/references/drafts/round-3/clean/Rouge lite Game - Round 3 EN13 - Clean - 1672x941.png@676,475,1253,903` (box found by connected parts of the alpha; `clean_copy.py EN13-5` says "no clean original in git")
- EN95-1, EN107-1, EN118-2, EN131-3: `/home/user/workspace/r6_drafts/references/drafts/round-6/clean/Rouge lite Game - Round 6 <PIC> - Clean - <W>x<H>.webp` (all take 1, verdict pass in LANDED.json)
- MO15-1, EN45-2, EN65-3, EN79-5: written by `clean_copy.py <tile> <my folder>/clean/<tile> --width 0`

What I saw (MEASURED, by looking):
- EN13-5 (Round 3 Relic Stag): white hide with warm grey shade, heavy moss and vines, open chest on its back. Reads as a white deer.
- EN95-1: same body, pose and chest; the hide is a warm orange-tan with chestnut shade and a cream belly and throat. Reads as a golden-tan deer, not white, not red.
- MO15-1 (White Hart): ivory-white stag under a silver knight with a red cape and gold lance.
- EN45-2 / EN65-3 (Round 5 Hart): white hide, same outline as the Relic Stag, box in the antlers.
- EN107-1: a new lean stag with ribs showing, leather straps, bone antlers with a gold box; hide the same orange-tan family, a touch paler and pinker than EN95-1, cream belly and tail.
- EN118-2: EN107-1's body with a gold shrine and two candles in the antlers; coat the same as EN107-1, a shade lighter.
- EN79-5 / EN131-3 (tougher): cool blue-grey hide, black antlers, dark chest. EN131-3 looks almost the same as EN79-5; the lift is slight.

### The hide mask (how)

`stag_coat_v2.py`, function `hide_mask` (MEASURED: it runs; masks checked by eye in `masks_shown.jpg`):
1. candidates = opaque pixels with L* over 45 (ink, hooves, dark wood fall out; 45 is the old tool's floor, kept so old and new numbers compare);
2. hide colour = the highest peak of the candidates' a*b* histogram (2-unit bins, smoothed), settled on the local median. `--near L,a,b` limits the search to 25 units of a named colour, for bodies where moss covers more than hide (needed for white EN13-5, EN45-2, EN65-3 only);
3. hide = candidates within 12 a*b* units of that peak and within 22 L* of the mask's median L*;
4. opened with a 3 px square; 5. pieces under 3% of the mask dropped (antler tips, chest iron, coins).
The White Hart's coat is still read with the old white mask (it is white).

By eye the mask covers neck, flank, haunch and legs, leaves out moss, vines, chest, straps, cream belly, hooves and antlers. Small leaks before step 5 (bone antler tips on EN107-1/EN118-2, chest iron on the slate bodies) are why step 5 exists.

### Numbers (MEASURED; full output in `out_v2.txt`, extras in `out_extra.txt`)

Floor: Round 3 LA2 clean, centre 60%, median Lab 31.4, -0.2, -1.4. White Hart coat median Lab 78.7, 3.6, 10.5 (#D2C0AF).

| Body | Hide share of body | Hide median Lab | Contrast to floor | dE00 from White Hart | dE00 from chest gold | Danger px | Lost share | dE00 from EN95-1 hide |
|---|---|---|---|---|---|---|---|---|
| EN13-5 (R3, white) | 0.131 | 77.6, 6.3, 16.9 | 4.86 | 4.4 | 20.4 | 0 | 0.317 | not run |
| EN95-1 | 0.177 | 67.7, 19.7, 47.6 (#DC964E) | 3.60 | 18.7 | 17.8 | 0 | 0.301 | 0 |
| EN45-2 (R5, white) | 0.236 | 83.4, 5.4, 14.7 | 5.75 | 4.3 | 23.1 | 0 | 0.228 | not run |
| EN107-1 | 0.259 | 67.3, 18.4, 40.6 | 3.55 | 17.3 | 18.3 | 0 | 0.222 | 2.5 |
| EN65-3 (R5, white) | 0.249 | 82.6, 5.9, 13.8 | 5.62 | 3.9 | 23.4 | 0 | 0.242 | not run |
| EN118-2 | 0.241 | 69.4, 18.7, 40.4 | 3.80 | 16.5 | 18.8 | 0 | 0.218 | 2.9 (and 1.7 from EN107-1) |
| EN79-5 (R5 tougher) | 0.117 | 63.5, 0.4, -6.8 | 3.14 | 18.9 | 33.7 | 0 | 0.298 | 29.8 |
| EN131-3 | 0.173 | 63.3, 0.9, -10.1 | 3.13 | 20.7 | 37.3 | 0 | 0.326 | 32.1 |

Against the asked coats: EN95-1 is 8.2 dE00 from 64, 9, 30; EN107-1 6.8; EN118-2 7.7. EN131-3 is 2.3 from 65, 0, -8.

Cross-check: the run's working measure read EN95-1 at 3.57 to 1 and Lab 67.4, 17.9, 44.4 (STATED: task message; coat6.py is not in the repo, so UNKNOWN how its mask is built). Mine: 3.60 and 67.7, 19.7, 47.6. The two agree within 2 dE00.

The old tool on the same pictures (MEASURED, `research/round6/tools/stag_coat.py`, unchanged): EN95-1 share 0.015, median 59.0, 4.8, 15.1, contrast 2.71; EN107-1 share 0.048, dE00 from mount 9.6 (a false fail); EN118-2 share 0.061, dE00 from mount 4.4 (a false fail). It still works on white and slate: EN131-3 share 0.279, 3.11.

How much the mask moves the answer (MEASURED, `out_extra.txt`; L floor 40 or 45, radius 10, 12 or 16):
- EN95-1 contrast 3.41 to 3.61; EN107-1 3.49 to 3.61; EN118-2 3.74 to 3.89. The fawn bodies pass under every setting. Median moves under 1.5 dE00.
- EN131-3: 3.13 with the L floor at 45, 2.83 with it at 40. EN79-5 the same (3.18 / 2.81). The slate coat's pass depends on whether hide shade between L* 40 and 45 counts as coat.

## (c) Fault or inside "about"?

- To the eye (MEASURED, by looking at full size and at game size on the floor): not a fault. The coat reads as a tawny deer. It is more orange and more saturated than the #BC9466 swatch, which is a duller sand. Nobody will see the swatch; they see the stag next to the White Hart and the floor.
- Every line the ruling wrote for function passes, and with more room than the target colour itself would give (MEASURED):

| Line | Asked colour 64, 9, 30 | EN95-1 as drawn |
|---|---|---|
| Contrast to floor (>= 3.0) | 3.20 | 3.60 |
| dE00 from White Hart (>= 14) | 15.3 | 18.7 |
| dE00 from chest gold (>= 12) | 14.2 | 17.8 |
| Body lost at game size (<= 0.35) | 0.334 (STATED, entry) | 0.301 |

- Danger colour (MEASURED): `danger_check.py` on EN13-5, EN95-1, EN45-2, EN107-1, EN65-3, EN118-2, EN79-5, EN131-3: 0 pixels in the window, 0.000%, PASS for all eight. Hide median is 36.7 dE00 from #CD2449. The nearest single hide pixel of EN95-1 is 39.8 dE76 away (the window is 20). Hide hue runs 58.6 to 78.2 degrees (1st to 99th percentile); the danger colour sits at 19.4 degrees. "Redder" here means 6 degrees, from 73 to 67. (MO15-1 fails danger_check at 6.1% because of the knight's red cape; the Round 6 README already records that. Not a coat matter.)
- Floor (MEASURED): the floor is a dark neutral (chroma about 1.4). The stronger coat is further from it, not nearer: 43.9 dE00 against 37.9 for the asked colour. 66.8% of hide pixels are each at 3.0 to 1 or more against the floor median.
- So: outside a strict reading of "about" as a colour match (8.2 dE00 is a visible difference side by side), inside what the ruling was for.

The 3.0 line itself: WCAG 2.2 success criterion 1.4.11 asks 3 to 1 for "parts of graphics required to understand the content" and says the value is a threshold, not rounded ("2.999:1 would not meet"). STATED: https://www.w3.org/WAI/WCAG22/Understanding/non-text-contrast.html (read Nov 30). Xbox Accessibility Guideline 102 is already cited in LR113/LR114; I did not reopen it. Competitors' enemy colour practice: not looked up in the time; UNKNOWN.

## (d) The corrected measure

- Tool: `stag_coat_v2.py` (a copy of the repo tool, changed and run). Patch as text: `stag_coat.patch` (unified diff against `research/round6/tools/stag_coat.py`, 113 lines). Commands and outputs: `out_v2.txt`; `run_all.py` reruns them.
- What changed:
  - `coat_mask` now calls `hide_mask` (above). The old rule stays as `white_mask`, used for the White Hart and for `--target` recolour of a white stag.
  - New options: `--near L,a,b` (where to look for the hide), `--want L,a,b` (prints dE00 from the asked coat), `--ref CUTOUT` with `--ref_near` (prints dE00 between two bodies' hides: the "same coat" line), `--white` (force the old mask), `--show OUT.png` (hide painted magenta, for the reviewer's tick).
  - New print line: hide L* p10 to p90 and the share of hide pixels at 3.0 to 1 or more.
  - The pass verdict line is unchanged (the four LR115 lines).
- Not done: the docstring at the top of the copy still describes the white rule in its second paragraph; it needs the five steps pasted in. The `lost` measure is untouched. The hide share figures are low (0.17 to 0.26) because the radius is tight; a looser radius moves the median under 1.5 dE00.
- Example: `python3 stag_coat_v2.py measure <EN107-1 clean> <Round 3 LA2 clean> <MO15-1 cut-out> --len_px 178 --want 64,9,30 --ref <EN95-1 clean> --show show.png`

## (e) Recommendations (PROPOSAL, for Project Planner)

1. Replace the mask. `stag_coat.py` takes the patch. Every Round 6 coat test is re-read with it; all four bodies pass. Entries naming the tool: EN95-1, EN107-1, EN118-2, EN131-3 (and FX15-1, which borrows only its dE00 function and is not affected). MEASURED count from `ROUND6-ENTRIES.json`.
2. Make EN95-1 as drawn the reference coat. LR115's colour becomes "the hide of EN95-1 take 1, median Lab about 68, 20, 48 (about #DC964E), measured by hide_mask". Reason: it beats the old target on all four lines, three bodies already agree with it, and a picture is a better reference for a generator than a number.
3. Tolerance against the reference: hide median within 6 dE00 of EN95-1's, and the four LR115 lines as the hard gates. Why 6: the three fawn bodies sit within 2.9 of each other, the mask itself moves a median by up to 1.5, and 6 keeps a pass at least 12 dE00 clear of the White Hart (18.7 minus 6). A coat that drifts as far as the old sand target (8.2) would then be asked again, which is right, since that colour has the thinner margins.
4. "The same coat" between bodies: dE00 at most 5 between hide medians for a body drawn again (EN107-1 against EN95-1: 2.5, pass); at most 3 for an edit that must leave the coat alone (EN118-2 against EN107-1: 1.7, pass; this is the entry's own line).
5. Correct the wording: EN131-3 is not a same-coat body. Its line stays "at least 15 dE00 from the plain form's coat" (32.1) and "about 65, 0, -8" within 6 (2.3).
6. No picture goes back. EN131-3 is a watch item, not a return: 3.13 to 1, flat against EN79-5's 3.14, so the "lift" did not happen (L* 63.3 against 65 asked). If the planner wants margin, LR114's coded dark edge already covers it without a redraw.
7. Fix the stale figures in the entries: EN131-3's "as drawn 2.93" was read from the Round 5 tile; on the clean original with chest iron left out the same coat reads 3.14.

Case against: (i) the reference is then whatever one generator take happened to give, and the plan's written colour changes after the fact; (ii) the orange-tan sits closer in warmth to the gold coins on the stag's own back than sand would look, though the measured gap is wider (17.8 against 14.2), and at game size the chest stands out less on EN95-1 than it did on white (MEASURED by eye, `game_size_and_swatches.png`); (iii) the tolerances 6 and 5 are sized on three pictures, not on a standard; (iv) the auto mask needs `--near` on moss-heavy white bodies, so it is not fully hands-off.

What this touches: 4 body entries; 1 tool; LR115 (colour, tolerance, tool note) and LR116 (tolerance). One strip names these bodies in Round 6 (AT161-3, via EN118-2/EN65-3). Strips and screens that only show the stags wait for Brandon's pick under LR104; how many: UNKNOWN, not counted.

## Not done

- Did not reopen Xbox guideline 102 or look at Vampire Survivors / Survivor.io enemy palettes.
- Did not measure EN131-3's antlers (the entry's own UNKNOWN line).
- `out_extra.txt` summary lines (hue, dE00 from floor and danger) were run with the L floor at 40; the table above uses 45. The difference is under 0.5 dE00.
- Did not rebuild the run's coat6.py; only compared with its two stated numbers.
- MO16-1 (the mount's second take) was not measured; MO15-1 is still the plan's mount picture (LR111, and the README says MO16-1 missed its shape test).
