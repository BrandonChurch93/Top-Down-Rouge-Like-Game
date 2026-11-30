# Fourth order to /root/g23_ladder_sheet_builder: Brandon's picture mended, the Bolt track on pale and dark floors, and the overlap reading

From the lead, Mon Nov 30, 2026, 11:59 AM MT. Your A2, C2, B2 and Brandon's picture were opened by me near 1:1 (C2 whole; Brandon's picture in two halves; the three B2 crops). What I ruled is in `/home/user/workspace/dk_decisions/round7/lead/g23/RULING-BOARDS-2.md`; read it first. Same terms as before: by code only, no picture generator, nothing pushed, no repo tool edited, write only in your own folder (new folder `honest_paint_3/`) and in the one neutral folder named in part 3. Labels MEASURED, STATED, UNKNOWN. Mountain Time, clock read before stamping. Report to /root by message; send part 3 first if it is ready first, because readers wait on it.

## Part 1. Brandon's picture, two fixes (`honest_paint_3/brandon_honest_paint.jpg`)

a. The bolt pair is drawn in wide cells (as C2's, about 640 px wide, the same height as now) so that the shooter's cross and the whole band show in both cells. Right cell: C2 way 4. The cone and lane pairs stay as they are. The page then has two widths of cell; set the cone and lane pairs centred as now, or all pairs left-aligned to one edge, whichever you find cleaner at full size; say which.
b. The added pair keeps LA1 for both cells. New words, word for word. Left: `Before: the tightest way out the plan allowed (1.25 L).` second line `At this width none of 5 fresh readers saw a way through.` Right: `Now: the tightest way out allowed (2.1 L).` second line `At this width all 5 saw it.`
c. No other words change. Open it at full size and say what you saw, ugly parts first.

## Part 2. Board C3: the Bolt track's faint stretch on the palest and the darkest floor

Way 4 is ruled (the whole track shown from the first frame, lit from the shooter to the tip). Open: the strength of the stretch not yet lit. Build 1:1 cells, 660 x 300 as C2, the rider as on C2, the shooter's cross shown:
- floors: the palest of the eight lands' floors and the darkest (say which two you took and how you chose them: mean L* of the floor crop, printed), plus LA1 as the one already seen;
- strengths 0.35 and 0.50;
- progress 0 (nothing lit: the first frame of the tell) and 0.5.
That is 12 cells. For each cell print the measured difference between the faint track and the wash beside it (mean CIE L* of the track's pixels less the mean L* of the washed band 6 px to each side, and the CIEDE2000 between the two means). Say at 1:1, cell by cell, whether you can see the track at the first frame without hunting for it.

## Part 3. The overlap reading (fresh readers; I spawn them, you build the packet)

Question to settle: how overlapping marks are painted (your B2 ways 1, 2 and 3). I lean to way 3 but will not rule on my own look.

Scenes, four, each built in the three ways, at 1:1, one picture per file, about 1179 x 1100 or what the scene needs (say it). Fronts on the footprints; the bolt's front is C2 way 4 at 0.35. No grey crosses and no captions on a reader's picture: where an attacker stands, set a plain dark grey disk 0.36 L across at its feet point (the task tells the reader what it is).
- S1: the B2 frame as it is (five marks, the rider inside the knot). LA1.
- S2: three or four marks that overlap one another, the rider on clear floor, his pivot 0.5 L outside the nearest painted edge, with paint on two or three sides of him. LA8 (pale).
- S3: a small mark lying wholly inside a larger one's footprint (a Hook cone inside a Lit Fuse disk), a second mark crossing the disk's rim, the rider inside the disk and outside the cone. A dark floor.
- S4: two Ram lanes that cross at about 60 degrees and a Bolt band across both; the rider inside one lane only, near the crossing. LA2.
In every scene his pivot is either 0.4 L or more inside the union or 0.4 L or more outside it, never between.

The key, per scene (`honest_paint_3/overlap_lead/key.csv`), computed by code and proved on a dummy: the number of marks; whether the pivot is inside the union; and, for the eight directions (up, up-right, right, down-right, down, down-left, left, up-left on the picture), the distance in L from the pivot along that direction to the first unpainted floor (for S2, where he is already clear: the distance to the first paint). Build the scenes so that the shortest direction is at least 15% shorter than every direction that is not its neighbour.

Pages: 12 files, numbered 1 to 12 in a shuffled order with a fixed seed, a number strip at the top and nothing else. Nine seats. Seat k reads four pages, one per scene, in the order S1, S2, S3, S4 shuffled per seat with the same seed; scene s is shown to seat k in way ((k + s) mod 3) + 1, so each way of each scene is read by three seats and each seat sees every way at least once. Then one last page per seat, `compare_S1.png`: S1's three ways side by side at 1:1 in the order way 1, way 2, way 3 for seats 1, 4, 7; way 2, 3, 1 for seats 2, 5, 8; way 3, 1, 2 for seats 3, 6, 9; lettered A, B, C, no other words. (So make three compare files and name them by seat group.)

The neutral folder for readers: `/home/user/workspace/overlap_seats/`. In it: `pictures/` (the 12 pages and the three compare pages under neutral names), and `seat_1/` to `seat_9/`, each holding only `TASK.txt` for that seat. The task, in plain words, for a reader who knows nothing of the project:

"A rider on a horse stands on a floor. The pink and red areas on the ground are attacks about to go off. A rider standing in one when it goes off is hurt. A small dark grey disk marks the spot where an attacker stands. Open each picture at full size; do not shrink it. Open no file other than the pictures listed here. Measure nothing by code. Judge as a player would, by looking.

For each of your four pictures, in the order listed, answer three lines:
`<number> ATTACKS: <how many separate attacks are about to go off>`
`<number> DANGER: yes|no|unsure` (is the rider standing in danger right now?)
`<number> RIDE: up|up-right|right|down-right|down|down-left|left|up-left` (if he is in danger: which way reaches safe floor soonest; if he is not: which way would put him in danger soonest)
and one line `HOW:` saying what you looked at.
Then open your last picture, which shows one scene painted three ways, A, B and C. Answer `EASIEST: A|B|C` and `HARDEST: A|B|C`, the one you would find easiest and hardest to read in the middle of play, and one line `WHY:`.
Write your answers to `answers.txt` in your own folder. Do not go back and change an answer once you have moved on."

Put the seat's own page list (paths) at the top of its TASK.txt. `honest_paint_3/overlap_lead/score.py` reads the nine answers files and prints, by way: ATTACKS right (count), DANGER right, RIDE right (the shortest direction, or any direction within 15% of the shortest), and the EASIEST and HARDEST votes mapped back from letters to ways. Prove score.py on a made-up answers set first.

Do not tell a reader any rule, size, or what is expected. Tell me when the folder is ready; I spawn the nine seats.
