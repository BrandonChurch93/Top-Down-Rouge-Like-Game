# veteran_check_v2.py: the proof

Written Nov 30, 2026, Mountain Time. Tool: `veteran_check_v2.py` in this folder (a copy of `research/round6/tools/veteran_check.py` with the frame held). Nothing in the worktree, r6_drafts or tdr was edited. All numbers below are MEASURED by `prove_v2.py` and `prove2.py` (run from this folder; data in `prove_v2.json`), unless marked.

## What was built

- `--frame OLD`: scale and place come from the Round 5 veteran, not from the new picture's own long side.
- `part` = sum of connected pieces more than 2 px outside the plain mask, each at least 0.005 of the plain area. Line 0.035.
- `lost_old` = OLD's pixels the new picture no longer has, share of OLD's area. Line 0.02. It replaces `added >= lost`.
- `--replace x0,y0,x1,y1` (OLD's own pixels, round the old head): part is counted against OLD's outline and OLD's pixels inside the box may go.
- `--legacy`: version 1 unchanged. Checked: same line as the original on EN93-3 (part 0.001, outline_diff 0.078, added 0.071, lost 0.013).
- `--offset dx,dy`: the known placement of a by-code picture. Without it the tool finds the whole-pixel shift of most overlap.
- `--fit-scale` (my addition, not in the request): for a generator take that drew the whole figure at another size. It finds the body's size against OLD's and undoes it before measuring. Without it a body drawn smaller reads as lost.
- `--jitter`: repeats the measure with the new picture moved 1 px.

One assumption to confirm: the tool now assumes the game draws a veteran's body at the plain body's size, with the added part reaching beyond it. Version 1 assumed the whole cut-out is fitted to 1.35 L by its long side. UNKNOWN which the build will do; if the build fits by long side, a tall part really does shrink the body on screen.

## 1. The untouched Round 5 veteran against itself

| Round 5 veteran | for entry | part | lost_old | base (OLD against plain, sum rule) | verdict |
|---|---|---|---|---|---|
| EN92-2 | EN144-1 | 0.000 | 0.000 | 0.000 | FAIL |
| EN92-3 | EN144-2 | 0.000 | 0.000 | 0.000 | FAIL |
| EN92-4 | EN144-3 | 0.000 | 0.000 | 0.000 | FAIL |
| EN92-6 | EN144-4 | 0.000 | 0.000 | 0.000 | FAIL |
| EN93-1 | EN145-1 | 0.000 | 0.000 | 0.000 | FAIL |
| EN93-2 | EN145-2 | 0.000 | 0.000 | 0.000 | FAIL |
| EN93-3 | EN145-3 | 0.000 | 0.000 | 0.000 | FAIL |
| EN93-4 | EN145-4 | 0.000 | 0.000 | 0.000 | FAIL |
| EN93-5 | EN145-5 | 0.000 | 0.000 | 0.000 | FAIL |
| EN93-6 | EN145-6 | 0.000 | 0.000 | 0.000 | FAIL |
| EN94-1 | EN146-1 | 0.000 | 0.000 | 0.000 | FAIL |
| EN94-2 | EN146-2 | 0.000 | 0.000 | 0.000 | FAIL |
| EN94-3 | EN146-3 | 0.000 | 0.000 | 0.000 | FAIL |
| EN94-4 | EN146-4 | 0.000 | 0.000 | 0.000 | FAIL |

All 14 read part 0.000 and lost 0.000, so nothing in a Round 5 veteran counts as a part before the edit.

## 2. The dummies (untouched Round 5 veteran plus by-code triangles)

| dummy | version 1: part / added / lost | v1 | v2 part (pieces) | v2 lost_old | v2 |
|---|---|---|---|---|---|
| Jarl, five shards 0.25 L above the head, root 0.10 L; stated size | 0.020 / 0.118 / 0.268 | FAIL | 0.054 (5) | 0.000 | PASS |
| Jarl, five shards 0.25 L above the head, root 0.10 L; half size | 0.007 / 0.103 / 0.147 | FAIL | 0.000 (0) | 0.000 | FAIL |
| Wolf, four spikes 0.15 L above the back, root 0.08 L; stated size | 0.009 / 0.090 / 0.006 | FAIL | 0.023 (3) | 0.000 | FAIL |
| Wolf, four spikes 0.15 L above the back, root 0.08 L; half size | 0.002 / 0.062 / 0.006 | FAIL | 0.000 (0) | 0.000 | FAIL |
| Champion, two chimneys 0.25 L above the helm, root 0.12 L; stated size | 0.026 / 0.112 / 0.020 | FAIL | 0.052 (2) | 0.000 | PASS |
| Champion, two chimneys 0.25 L above the helm, root 0.12 L; half size | 0.004 / 0.063 / 0.022 | FAIL | 0.000 (0) | 0.000 | FAIL |
| Wolf, four spikes 0.20 L, root 0.10 L; larger than stated | 0.016 / 0.117 / 0.006 | FAIL | 0.051 (4) | 0.000 | PASS |
| Wolf, four spikes 0.25 L, root 0.10 L; larger than stated | 0.020 / 0.138 / 0.007 | FAIL | 0.069 (4) | 0.000 | PASS |
| Wolf, four spikes 0.20 L, root 0.12 L; larger than stated | 0.032 / 0.131 / 0.006 | FAIL | 0.061 (3) | 0.000 | PASS |

- Jarl and Champion at the stated size: PASS (0.054 and 0.052), where version 1 failed both.
- Wolf at the stated size (four spikes 0.15 L tall, root 0.08 L): **still FAIL, part 0.023**. This is not the tool: four triangles that small hold about 0.042 of the wolf's area as drawn (by arithmetic: 14.5 px x 7.7 px / 2 each, plain area 5,260 px); once the 2 px rim round the plain outline is taken off, three count for 0.023 and the fourth falls under the 0.005 piece floor. The entry's size is too small for the 0.035 line. At 0.20 L tall with a 0.10 L root the same dummy reads 0.051, PASS. So EN144-2's next entry should ask 0.20 L and a root of 0.10 L or more.
- Half size: all three read 0.000 and FAIL. Every half-size piece is under the 0.005 floor, so the test does not sit at the line there; it drops to zero.

## 3. Every take of the 14 veteran entries

Take 2 is the shown take for all 14 (LANDED.json). `strict` is the test as requested (new picture at OLD's pixel scale). `fitted` adds `--fit-scale`; `size` is the body's size against OLD's. EN145-2, EN145-4 and EN146-3 are run with `--replace` (boxes marked by me by eye on `heads.jpg`: 220,10,730,430; 110,0,460,290; 140,0,430,420).

| take | version 1: part / added / lost | v1 | strict: part (pieces) / lost_old | strict | fitted: part (pieces) / lost_old | size | fitted | change |
|---|---|---|---|---|---|---|---|---|
| EN144-1 take 1 | 0.106 / 0.235 / 0.549 | FAIL | 0.204 (5) / 0.341 | FAIL | 0.209 (5) / 0.337 | 0.993 | FAIL |  |
| EN144-1 take 2 | 0.036 / 0.143 / 0.034 | PASS | 0.022 (1) / 0.109 | FAIL | 0.043 (2) / 0.043 | 0.968 | FAIL | strict: PASS to FAIL; fitted: PASS to FAIL |
| EN144-2 take 1 | 0.003 / 0.063 / 0.009 | FAIL | 0.000 (0) / 0.020 | FAIL | 0.000 (0) / 0.013 | 0.995 | FAIL |  |
| EN144-2 take 2 | 0.008 / 0.148 / 0.132 | FAIL | 0.008 (1) / 0.107 | FAIL | 0.017 (2) / 0.059 | 0.965 | FAIL |  |
| EN144-3 take 1 | 0.002 / 0.159 / 0.037 | FAIL | 0.000 (0) / 0.028 | FAIL | 0.000 (0) / 0.033 | 1.005 | FAIL |  |
| EN144-3 take 2 | 0.006 / 0.174 / 0.178 | FAIL | 0.005 (1) / 0.185 | FAIL | 0.019 (3) / 0.069 | 0.932 | FAIL |  |
| EN144-4 take 1 | 0.033 / 0.237 / 0.070 | FAIL | 0.032 (1) / 0.079 | FAIL | 0.033 (1) / 0.056 | 0.983 | FAIL |  |
| EN144-4 take 2 | 0.042 / 0.229 / 0.108 | PASS | 0.033 (1) / 0.159 | FAIL | 0.057 (2) / 0.053 | 0.935 | FAIL | strict: PASS to FAIL; fitted: PASS to FAIL |
| EN145-1 take 1 | 0.005 / 0.073 / 0.014 | FAIL | 0.000 (0) / 0.076 | FAIL | 0.006 (1) / 0.010 | 0.960 | FAIL |  |
| EN145-1 take 2 | 0.024 / 0.208 / 0.205 | FAIL | 0.027 (1) / 0.159 | FAIL | 0.043 (1) / 0.017 | 0.927 | PASS | fitted: FAIL to PASS |
| EN145-2 take 1 | 0.004 / 0.162 / 0.093 | FAIL | 0.000 (0) / 0.010 | FAIL | 0.000 (0) / 0.010 | 1.000 | FAIL |  |
| EN145-2 take 2 | 0.003 / 0.139 / 0.114 | FAIL | 0.000 (0) / 0.066 | FAIL | 0.000 (0) / 0.041 | 0.973 | FAIL |  |
| EN145-3 take 1 | 0.005 / 0.073 / 0.042 | FAIL | 0.000 (0) / 0.144 | FAIL | 0.006 (1) / 0.046 | 0.943 | FAIL |  |
| EN145-3 take 2 | 0.029 / 0.134 / 0.284 | FAIL | 0.011 (1) / 0.335 | FAIL | 0.066 (5) / 0.027 | 0.800 | FAIL |  |
| EN145-4 take 1 | 0.003 / 0.215 / 0.065 | FAIL | 0.000 (0) / 0.012 | FAIL | 0.000 (0) / 0.012 | 1.000 | FAIL |  |
| EN145-4 take 2 | 0.002 / 0.280 / 0.078 | FAIL | 0.000 (0) / 0.032 | FAIL | 0.000 (0) / 0.017 | 0.990 | FAIL |  |
| EN145-5 take 1 | 0.013 / 0.138 / 0.062 | FAIL | 0.007 (1) / 0.227 | FAIL | 0.032 (2) / 0.023 | 0.885 | FAIL |  |
| EN145-5 take 2 | 0.023 / 0.170 / 0.081 | FAIL | 0.024 (2) / 0.254 | FAIL | 0.048 (2) / 0.027 | 0.870 | FAIL |  |
| EN145-6 take 1 | 0.009 / 0.141 / 0.012 | FAIL | 0.010 (1) / 0.011 | FAIL | 0.010 (1) / 0.011 | 1.000 | FAIL |  |
| EN145-6 take 2 | 0.066 / 0.206 / 0.046 | PASS | 0.059 (4) / 0.241 | FAIL | 0.075 (1) / 0.032 | 0.892 | FAIL | strict: PASS to FAIL; fitted: PASS to FAIL |
| EN146-1 take 1 | 0.004 / 0.135 / 0.008 | FAIL | 0.000 (0) / 0.008 | FAIL | 0.000 (0) / 0.010 | 1.002 | FAIL |  |
| EN146-1 take 2 | 0.024 / 0.272 / 0.195 | FAIL | 0.055 (3) / 0.020 | PASS | 0.053 (3) / 0.027 | 1.010 | FAIL | strict: FAIL to PASS |
| EN146-2 take 1 | 0.005 / 0.088 / 0.037 | FAIL | 0.011 (1) / 0.011 | FAIL | 0.011 (1) / 0.011 | 1.000 | FAIL |  |
| EN146-2 take 2 | 0.039 / 0.175 / 0.086 | PASS | 0.036 (1) / 0.011 | PASS | 0.035 (1) / 0.015 | 1.002 | PASS |  |
| EN146-3 take 1 | 0.019 / 0.149 / 0.104 | FAIL | 0.000 (0) / 0.032 | FAIL | 0.000 (0) / 0.005 | 0.983 | FAIL |  |
| EN146-3 take 2 | 0.029 / 0.206 / 0.242 | FAIL | 0.000 (0) / 0.150 | FAIL | 0.011 (2) / 0.015 | 0.922 | FAIL |  |
| EN146-4 take 1 | 0.000 / 0.056 / 0.020 | FAIL | 0.000 (0) / 0.011 | FAIL | 0.000 (0) / 0.011 | 1.000 | FAIL |  |
| EN146-4 take 2 | 0.000 / 0.051 / 0.007 | FAIL | 0.000 (0) / 0.001 | FAIL | 0.000 (0) / 0.001 | 1.002 | FAIL |  |
### Which pictures change verdict

Shown takes (take 2), version 1 against version 2:

| picture | version 1 | strict | fitted | why |
|---|---|---|---|---|
| EN146-1 take 2 (Huntsman) | FAIL | PASS, lost 0.020 | FAIL, lost 0.027 | Body kept, chain loops count as 0.053 to 0.055. Lost sits on the 0.02 line: a tie. |
| EN145-1 take 2 (Scarab) | FAIL | FAIL, lost 0.159 | PASS, part 0.043, lost 0.017 | The body was drawn at 0.93 size; once that is undone the rear horn counts and the body matches. Lost is inside the tie band. |
| EN144-1 take 2 (Houndmaster) | PASS | FAIL, part 0.022, lost 0.109 | FAIL, part 0.043, lost 0.043 | Version 1 hid a redrawn body. |
| EN144-4 take 2 (Mire-Witch) | PASS | FAIL, part 0.033, lost 0.159 | FAIL, part 0.057, lost 0.053 | Same: the part is there, the body was redrawn. |
| EN145-6 take 2 (Warlock) | PASS | FAIL, lost 0.241 | FAIL, part 0.075, lost 0.032 | Same; body drawn at 0.89 size. |
| EN146-2 take 2 (Countess) | PASS | PASS, part 0.036, lost 0.011 | PASS, part 0.035, lost 0.015 | No change, but part is inside the tie band. |

- No shown take passes version 2 clear of the tie bands. Three sit at a line (EN146-1, EN145-1, EN146-2).
- Five more shown takes pass on part once fitted and fail only on lost_old (0.027 to 0.053): EN144-1, EN144-4, EN145-3 (part 0.066), EN145-5 (0.048), EN145-6. Their parts are good; their bodies were redrawn. These are the ones to compose by code: cut the part from take 2 and paste it on the untouched Round 5 veteran.
- Every take 1 fails on part under both versions (0.000 to 0.033). No verdict changes there.
- EN144-1 take 1 is a different body (STATED in LANDED.json: the Witch); it fails every way.

### The three heads that replace a head: the rule does not rescue them
EN145-2 (star for sunburst), EN145-4 (two crescents for the orb head) and EN146-3 (eight-point star for the trident), counted against OLD's outline as requested, read part 0.000, 0.000 and 0.011 on take 2 (fitted). The new head stands in the old head's footprint, so almost none of it lies more than 2 px outside the old outline. An outline count cannot see a shape that changes inside the same space. Not built, proposed: for a replaced head, count the pixels inside the box that differ between OLD and NEW (one has them, the other does not) as the part; or ask for a head that is larger than the old one by the line. This needs a ruling.

## 4. Tolerances

How far the numbers move when the frame moves by 1 px (34 runs: 6 dummies and 28 takes; plus the 14 self runs for lost):

| the frame moves by | part moves by | lost_old moves by |
|---|---|---|
| 1 px of the picture's own pixels (about 0.1 px at test size) | median 0.0001, 9 in 10 under 0.0015, most 0.006 | median 0.001, 9 in 10 under 0.0035, most 0.005 (0.008 on a self run) |
| 1 px at test size (about 10 of the picture's own pixels) | median 0.002, most 0.011 | median 0.020, most 0.054 (0.019 to 0.071 on self runs) |

What I would write on the lines:
- **part, line 0.035: a reading from 0.029 to 0.041 is a tie.** The jump of 0.006 is one piece crossing the 0.005 floor. A tie is settled by making the part larger, not by a re-run.
- **lost_old, line 0.02: a reading from 0.015 to 0.025 is a tie.** A body truly kept by the generator reads 0.005 to 0.013 (eight take 1 pictures); a body composed by code reads 0.000.
- The frame must be placed to the picture's own whole pixel. A placement that is off by one pixel at test size moves lost_old by more than the line itself, so it cannot be judged at that accuracy. The tool places to the own pixel; a by-code picture should pass `--offset` so nothing is searched.
- `--fit-scale` steps the size by 0.0025; one step moves lost_old by about 0.005 (EN146-1: 0.020 strict, 0.027 fitted at size 1.010). That is inside the tie band above.

## Not done, and limits
- The replace boxes were marked by eye on a 500 px copy; a reviewer should mark them.
- The plain boxes for EN25-2 and EN26-2 in the Round 3 sheets are my guesses that best match the README numbers (0.002/0.280/0.078 against the README's 0.002/0.271/0.079; 0.009/0.141/0.012 against 0.008/0.135/0.014). The other 12 match within 0.003.
- I did not compose any real picture by code, so the PASS of a composed picture is shown only by the dummies.
- The pixel-difference count for replaced heads is not built.
- `--fit-scale` finds size by best outline match; it was checked on a self run (size 1.000, lost 0.000) and not otherwise.

## Files
- `veteran_check_v2.py` (the tool), `prove_v2.py`, `prove2.py`, `prove_v2_defs.py` (the proof runs), `prove_v2.json` (every number), `heads.jpg` (the three old heads with a pixel grid), `r5/` (Round 5 clean originals from git).
