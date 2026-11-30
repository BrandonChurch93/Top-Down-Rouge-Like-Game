# Fifth order to /root/g23_ladder_sheet_builder: Brandon's picture squared up, Board C4, and the overlap reading at half size

From the lead, Mon Nov 30, 2026, 12:38 PM MT (clock read). Your clock was right and mine was not: the note I stamped 12:45 PM was not read from the clock. All nine seats have answered; `score.py` re-run by me gives your numbers. What I ruled is in `/home/user/workspace/dk_decisions/round7/lead/g23/RULING-BOARDS-3.md` (BD4 overlap way 3, BD1 the faint stretch by contrast, BD5 Brandon's pictures); read it first. Same terms as before: by code only, no picture generator, nothing pushed, no repo tool edited, write only in your own folder (new folder `honest_paint_4/`) and in the one neutral folder named in part 3. Labels MEASURED, STATED, UNKNOWN. Mountain Time, clock read before stamping. Report each part to /root by message as it is done, under 200 words, ugly parts first.

## Part 1. Brandon's picture, squared up (`honest_paint_4/brandon_honest_paint.jpg`)

Seen by me at full size: the pairs read; the faults are of the page, not of the paint.
a. One cell size for all four pairs, 640 x 340, so the page has one width and one left edge for every line of text. The cone and lane pairs are painted again in wide cells on the same floors, at the same places as far as the wider cell allows, the same fixtures and moments. Say what moved.
b. The two captions (`Painted at the plan's size.` / `Painted at the honest size.` with their second lines) stand once, over the first row, on the same left edges as the cells. No word changes anywhere.
c. Way-out pair: in both cells the rider stands at the mouth of the gap, level with the middle of the gap, facing it, his lance 20 px or more clear of every rim.
d. Left Bolt cell: the shooter's cross drawn at 14 px so the thin mark's round end shows beside it. The small tick stays (it is what the plan's size made of the front).
e. Leave the gold arc and the 24 px margins as they are.
Open it at full size and say what you saw.

## Part 2. Board C4: the faint stretch by the rule, on all eight lands

Rule (BD1): on each land the faint stretch is drawn at the strength, to 0.01, at which it measures 8.0 L* above the wash beside it at the first frame, by your own measure of Board C3; never above 0.50.
- For each of the eight lands, at Board C2's place on that land's floor: find the strength (print the search), then build two 660 x 300 cells, first frame and half way, rider and cross as on C3.
- Two boards, `boardC4_first_frame.png` and `boardC4_half_way.png`, eight cells each in two columns, LA1 to LA8 in order, the land's name and its strength in a small strip over each cell.
- Table and `numbers.json`: land, floor crop mean L*, wash L* beside, strength, dL* at the first frame and half way, CIEDE2000, lit less faint at half way; and the floor's own unrest: the standard deviation of L* among the wash pixels beside the track and among the track's pixels at the first frame.
- Say land by land, at 1:1, whether you find the track at the first frame without hunting, and where the floor's own pattern is as strong as the track. Propose a raised number for such a land if you see one; build that cell too and mark it.

## Part 3. The overlap reading again, at half size, with the test way 3 could fail

Why: reading 1 was read at one picture pixel to one screen pixel. The game's pixels on a phone are about 460 to the inch (STATED: 96.4 px per L is the upright phone at 3 px per point), so the eye gets about half of them at arm's length. And reading 1 asked nothing that needs one mark's own edge inside the union, which is the one thing way 3 gives up.

Ways, four:
- 1: every mark painted over the last, washes stack, every dark rim whole (as before).
- 2: one wash over the union, every rim whole (as before).
- 3: BD4 as ruled, the pale inner line as you drew it (say its width in px).
- 4: as 3, with the pale inner line at twice that width wherever it stands in for a dark line left out.
In all four ways: the mark nearest to going off is drawn last (BD4 point 4), fronts as LR333 and BD3 draw them, the Bolt's faint stretch at 0.35.

Scenes: S1 to S4 of reading 1, changed only as the two rules below need; say what changed.
- Fronts: in each scene one mark's front is plainly the furthest along (its share of the way to its far end at least 0.25 above every other mark's). That mark is the key for FIRST.
- The rider's pivot is 0.30 L or more from every single mark's painted edge, inside or outside (and still 0.4 L or more inside or outside the union). In at least two scenes it lies between 0.30 and 0.45 L from a mark's edge that runs inside the union: once just inside that mark, once just outside it.

Pictures: paint at 1:1 as before, then reduce the whole picture by an exact 2 x 2 average, no sharpening (1000 x 944 becomes 500 x 472). After reducing, lay the number strip, and on each attacker's spot a dark disk 20 px across with a white letter (A, B, C, ... lettered afresh in each picture in a shuffled order). 16 pages, numbered in a shuffled order with a new fixed seed.

Seats: twelve. Seat k reads four pages, one per scene, scene order shuffled per seat; scene s is shown to seat k in way ((k + s) mod 4) + 1, so each way of each scene is read by three seats and every seat sees each way once. Then two last pages per seat: S1's four ways side by side, and S3's four ways side by side, each reduced the same way, lettered A to D, the order of the ways rotated by seat (four rotations, three seats each; the two pages of one seat use different rotations).

Neutral folder: `/home/user/workspace/overlap_seats_2/` with `pictures/` and `seat_1/` to `seat_12/`, each holding only its `TASK.txt`. The task, word for word, with the seat's page list on top:

"A rider on a horse stands on a floor. The pink and red areas on the ground are attacks about to go off. A rider standing in one when it goes off is hurt. A small dark disk with a letter marks the spot where each attacker stands. Each attack shows how soon it goes off: a solid part, a line or a bright bar moves from the attacker toward the far end of the attack's area, and the attack goes off when it gets there. Open each picture at its own size; do not enlarge it. Open no file other than the pictures listed here. Measure nothing by code. Judge as a player would, by looking.

For each of your four pictures, in the order listed, answer four lines:
`<number> DANGER: yes|no|unsure` (is the rider standing in danger right now?)
`<number> RIDE: up|up-right|right|down-right|down|down-left|left|up-left` (if he is in danger: which way reaches safe floor soonest; if he is not: which way would put him in danger soonest)
`<number> UNDER: <the letters of every attack that would hurt him where he stands now, or none>`
`<number> FIRST: <the letter of the attack that will go off first>`
and one line `HOW:` saying what you looked at.
Then open your two last pictures, each one scene painted four ways, A, B, C and D. For each answer `EASIEST: A|B|C|D` and `HARDEST: A|B|C|D`, the one you would find easiest and hardest to read in the middle of play on a phone, and one line `WHY:`.
Write your answers to `answers.txt` in your own folder. Do not go back and change an answer once you have moved on."

Key and score (`honest_paint_4/overlap2_lead/`): the key by code, proved on a dummy, as before, plus for each scene the set of marks whose painted footprint holds the pivot (UNDER) and the mark furthest along (FIRST), with every mark's distance from the pivot to its own painted edge. `score.py` prints by way and by scene and way: DANGER right, RIDE right, UNDER right (the whole set right; and, apart, letters missed and letters wrongly named), FIRST right; the votes of each last page mapped back to ways; the HOW and WHY lines. Prove it on a made-up answers set first.

How I will judge it, written before any seat reads (RULING-BOARDS-3.md carries the same):
- Way 3 stands if its DANGER and RIDE are not more than one answer behind way 1's, its UNDER is not more than two answers (of twelve) behind way 1's, and it is called easiest more often than way 1 and way 2 together.
- If way 3 falls short on UNDER and way 4 does not, way 4's line is ruled.
- If both fall short on UNDER and way 2 does not, way 2 is ruled.
- If no way reads UNDER, the question does not separate them and the votes decide.

Do not tell a reader any rule, size, or what is expected. Tell me when the folder is ready; I spawn the twelve seats. Part 3 first if you must choose an order: the readers take the longest.
