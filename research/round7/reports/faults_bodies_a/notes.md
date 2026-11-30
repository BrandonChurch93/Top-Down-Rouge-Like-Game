# faults_bodies_a: 14 terminal pictures of Group 2 (the bodies)

Written Nov 30, 2026, about 12:20 AM MT. All 14 lines of the slice are done, each briefly. Per-picture detail is in `faults.jsonl` beside this file.

## Counts by class

| Class | Count | Pictures |
|---|---|---|
| A, the test is wrong | 4 | EN100-1, EN101-1, EN106-2, EN108-1 |
| B, a miss by a hair | 2 | EN102-3, EN110-2 |
| C, the way was wrong | 8 | EN96-1, EN99-1, EN99-1_plate1, EN100-2, EN104-1, EN106-1, EN109-1, EN110-1 |
| D, E, F | 0 | |

EN99-1_plate1 is the plate of EN99-1 and not a fault of its own, so there are 13 real pictures.

## The main causes

1. The painter was asked to hit numbers that code sets exactly (8 pictures). A part's size ratio (EN99-1 stone), a count (EN104-1 three arcs), a straight line (EN106-1 string), a place against a ground line (EN110-1 ball), anchor positions to 2% (EN100-2), a mean grey level (EN96-1, EN106-1, EN109-1). Words moved each number the right way and stopped short both times.
2. The test measures something the picture cannot show, or that the entry itself rules out (4 pictures). EN100-1 is compared with the old Phase III that Round 6 replaces. EN101-1 needs an enclosed hole in a halo the entry keeps split. EN108-1 needs a wingspan in a side view with the wings swept back. EN106-2 counts the black log and charcoal bars the entry asks for as camouflage.
3. Hard lines with no tolerance (shows in 6 pictures, the sole cause in 2). 4.17 px against 4. 0.4469 against 0.45. 0.384 against 0.40. 0.479 against 0.50. 2.156 L against 2.20 L. Wing tips 3 px short at game size.

## The one change of method

Split every entry into "the painter paints the look" and "code sets the numbers", and run a by-code finishing step before the test. The finishing step does scale, anchors, tone lift, part placement, counts, straight lines and shadows. With that step, 8 of the 13 pictures would not have gone terminal. A second, smaller change covers the rest: dry-run each test on the Round 5 picture and on a by-code mock before the entry ships, and write a tolerance on every line. The Cantor's hole test fails on the Round 5 halo too, so a dry run would have caught it.

## What I measured (MEASURED unless marked)

Commands were run from `/home/user/workspace/tdr_r6`. Pictures are in `/home/user/workspace/r6_drafts/references/drafts/round-6/clean/`. Floors are `/home/user/workspace/tdr/references/drafts/round-3/clean/Rouge lite Game - Round 3 LA2|LA3 - Clean - 1672x941.png`.

- EN100: `python3 research/round6/tools/lord_phase_check.py outline "<EN100-2 take 2>" "<EN100-1 take 2>" --vs II` prints outline overlap 0.62, line 0.64, PASS. The 0.77 in the fault is against old EN35-3 (STATED).
- EN101: `quick.py` scales each take to 68 px tall and flood-fills from outside. Enclosed floor pixels: 0 for take 1 and take 2, at game size and at full size. After a 3 x 3 closing: 64 (take 1), 116 (take 2). The halo is a split ring; the gap is 2 px wide at game size in both takes.
- EN99: `quick.py` finds two pieces in take 2. The detached stone is 280 x 730 px. Against the STATED body length of 655.9 px: short side 0.427, long side 1.11.
- EN106-1 take 2: `body_value.py <pic> <LA2> --len_px 178` gives body_grey 0.384, floor 0.308, camo 4.4%. With gamma 0.9 applied by code: 0.406. Gamma 0.8: 0.434.
- EN106-2 take 2: `--len_px 231` gives 0.479 and camo 17.0% (README says 17.4%). Gamma 0.9: 0.502, camo 17.1%. Camouflaged pixels by thirds of height: 14%, 15%, 22% local rate; in the picture they sit on the log, the bars and the outline (`camo_both.jpg`, magenta, left).
- EN109-1 take 2: `--len_px 222` gives 0.318, floor 0.338, camo 12.9% (README 13.5%). Gamma 0.9: 0.343. Gamma 0.8: 0.374. Gamma 0.7: 0.410, camo 14.7%. Camouflaged pixels: 61% are in the lowest third (boots); the rest on belt, helm, pole and outline (`camo_both.jpg`, right).
- EN109-1 hook: computed from STATED figures. 2.156 L at a 1.70 L body is a ratio of 1.268. At a 1.75 L body the hook is 2.219 L. Both are inside the entry's ranges.
- Not re-run (STATED from README and LANDED.json): EN96-1 20.0 px, EN100-2 drift, EN102-3 code lines, EN110-1 56 px, EN110-2 0.365 and 0.4469.
- By eye only, not measured: EN102-3 wing tips about 25 px short on the 1536 px picture; EN108-1 torso about 0.69 of the longest side; EN110-2 take 2 core about 0.66 of the spread.

## What I saw

Contact sheets (Round 5 tile, take 1, take 2, left to right) are `sheet_<PIC>.jpg` in this folder. `zoom_102_106.jpg` is a full-size crop of EN102-3 take 2's helm wings and EN106-1 take 2's bow.

Every take 2 in this slice is a better picture than its Round 5 tile. None is a bad drawing. The faults are numbers.

## How far each ruling reaches (counted in `references/ROUND6-ENTRIES.json`)

- The wingspan line: 7 entries (EN106-2, EN108-1, EN110-2, EN113-1, EN114-3, EN119-1, AT171-1).
- `body_value.py` lines: 12 entries (EN106-1, EN106-2, EN108-1, EN109-1, EN110-2, EN112-1, EN113-1, EN114-1, EN114-2, EN114-3, EN115-1, EN115-2). A rule to leave carried props out of the camouflage share, and to allow a by-code tone lift, touches all 12.
- `boss_separation.py`: 6 entries (EN106-2, EN107-1, EN108-1, EN110-2, EN111-1, EN113-1). A stated tolerance of 0.01 touches all 6.
- `lord_phase_check.py outline`: 4 entries (EN100-1, EN100-2, EN104-1, EN116-1). The rule "compare with the picked new take, not the old tile" touches the phase pairs.
- Anchor drift: 2 entries (EN100-1, EN100-2).
- `glade_check.py`: 3 entries (EN96-1, EN97-1, EN98-2).

## Odd things

- EN106-1: take 2 repeats the Round 5 fault (a V-shaped string hidden behind the bow arm), and its leaf hood has turned grey-cream though the entry keeps it russet. Take 1 keeps the hood and has a near-straight string in front. I propose building on take 1. The entry's "through the right drawing fingers" does not fit the kept pose, where no hand draws the string.
- EN99-1: the entry does not say which side of the slab is the 1.5 L "face span", or how tall "chest-high" is in L. That needs one line of ruling before the stone is drawn again.
- EN101-1: take 1 passed the hole line by eye and take 2 failed it by flood fill. The same halo design cannot pass by flood fill in any take.
- EN110-2: the shown take (take 1, 0.365) is further from the line than the take set aside (take 2, 0.4469).
- EN106-2 and EN109-1: my camouflage shares are 0.4 to 0.6 points under the README's. I used the Round 3 clean floors; the run may have used another crop.

## Least sure

1. EN100-2 (class C, low). I did not re-measure the drift, and the by-code stretch is untested.
2. EN110-2 (class B, low). I did not re-run the separation tool or measure take 2's core.
3. EN99-1 (class C, medium). The fix depends on a ruling about the slab's box.

## Not done

- No competitor or guideline reading. I judged these to be tool and method faults, not design choices. The one near-design question is whether a mean grey level is the right measure of a body against its floor (EN106-2, EN109-1); I did not research it.
- No by-code fix was built or tested beyond the gamma lifts above.
- The prompts for each take were saved to `prompts.txt` but only skimmed.
