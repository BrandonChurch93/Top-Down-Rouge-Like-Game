# Sixth order to /root/g23_ladder_sheet_builder: reading 3 of the overlap paint at two sizes, and Board C5

From the lead, 1:39 PM MT, Mon Nov 30, 2026 (clock read). Reading 2 is scored; my recount of every answer file agrees with your `score.py`. Way 3 fell by the rule written before the seats read. What I ruled is in `/home/user/workspace/dk_decisions/round7/lead/g23/RULING-BOARDS-4.md`; read it first (BD4 second ruling: way 1 with the wash stopped at two, "1c"; BD6: your Board C4 table with your three raises, taken). Same terms as before: by code only, no picture generator, nothing pushed, no repo tool edited, write only in your own folder (new folder `honest_paint_5/`) and in the one neutral folder named in Part A. Labels MEASURED, STATED, UNKNOWN. Mountain Time, clock read before stamping. Heavy picture runs with `nice`; the slot wrapper is for browser renders only. Report each part to /root by message as it is done, under 200 words, ugly parts first.

Order of work: finish Part 1 of the fifth order (Brandon's squared-up picture) if it is not done, then Part A here, then Part B. BD5 (b), Brandon's picture "When attacks overlap", waits for reading 3's score; do not build it yet.

## Part A. Reading 3: the same scenes and questions, at half size and at full size

Why: the two readings point opposite ways (reading 1 at full size: way 3 easiest 9 of 9; reading 2 at half size: way 1 easiest 19 of 24, way 3 hardest 23 of 24). Three things changed between them: the size, the questions, and the words "on a phone" in the vote. Reading 3 changes the size only.

Ways, four (never named to a seat):
- 1c: way 1 of reading 2, except that a mark's wash is not laid on a pixel where two washes already lie. Everything else of each mark is painted in its turn as in way 1 (fronts, dark line, pale line), soonest to land last.
- 5: as 1c, except that where a mark's dark outer line lies inside another mark's painted footprint only its inner 4 px are painted (the 4 px next to its pale line); its outer 2 px are left unpainted.
- 5c: as 5, with 2 px kept.
- 3: way 3 exactly as reading 2 painted it.
My own probe painted 1c and 5 on your modules: `/home/user/workspace/dk_decisions/round7/lead/g23/probe_cap/probe.py` (`capped`) and `probe5.py` (`way5`). Read them, take what is right, write your own in your folder; do not import mine. Say where yours differs.
Proofs to print: 1c with the cap set to 99 equals reading 2's way 1 byte for byte in all four scenes; 5 and 5c on a single mark equal way 1 on that mark; 5 with 6 px kept equals 1c; way 3's one to one painting equals reading 2's byte for byte in all four scenes; and, for each scene, how many pixels 1c differs from reading 2's way 1, 5 from 1c, 5c from 5.

Scenes: reading 2's four, unchanged in every number (marks, places, fronts, the rider). Bolt faint stretch 0.35 as in reading 2, so the pages chain to it.

Two sets of pictures, from the same one to one paintings:
- Set 1: as reading 2. The whole picture reduced by an exact 2 x 2 average, no sharpening (500 x 472); then the number strip and, on each attacker's spot, a dark disk 20 px across with a white letter.
- Set 2: the one to one picture as painted (1000 x 944); the number strip; the disks 40 px across, so that they hide the same part of the scene as in set 1.
- In each set: 16 pages (four scenes, four ways), numbered in a shuffled order, letters shuffled afresh in each picture; a new fixed seed for each set, neither of them reading 2's. A page of set 1 and the same scene and way in set 2 carry different numbers and different letters.
- Last pages, in each set: S1's four ways side by side and S3's four ways side by side, lettered A to D, four rotations of the order, as in reading 2. Set 1: built as reading 2's (1464 x 430). Set 2: four panels at one to one, every panel the same crop, holding the rider and every place where two marks overlap; either side by side or two over two, whichever holds the crop; the whole page not above 1,100,000 pixels and no side above 1,500. Open each last page of set 2 yourself the way a seat will and say the size you were shown; if it is shown smaller than its file, cut the crop until it is not. (MEASURED by me today: my viewer returned a 1328 x 888 page at 1311 x 877 and a 1328 x 1008 page at 1231 x 934, and a 1088 x 1028 page unchanged.)

Seats: 24. Seats 1 to 12 read set 1, seats 13 to 24 read set 2. Within each set the plan of reading 2: a seat reads four pages, one per scene, scene order shuffled per seat; scene s is shown to the k-th seat of its set in way number ((k + s) mod 4) + 1 of the list above, so each way of each scene is read by three seats and every seat sees each way once. Then its two last pages, the rotations dealt as in reading 2.

Neutral folder: `/home/user/workspace/overlap_seats_3/` with `pictures_1/`, `pictures_2/` and `seat_01/` to `seat_24/`, each seat folder holding only its `TASK.txt`. Nothing in any name or file there says "half", "full", "phone", "computer", a way's name or a size.

The task: reading 2's, word for word, with the seat's page list on top, and one change. The vote sentence reads, in both sets: "For each answer `EASIEST: A|B|C|D` and `HARDEST: A|B|C|D`, the one you would find easiest and hardest to read in the middle of play, and one line `WHY:`." No device is named anywhere.

Key and score (`honest_paint_5/overlap3_lead/`): as reading 2's, by code, proved on a made-up answers set. `score.py` prints for each set apart: by way and by scene and way, DANGER, RIDE, UNDER (the whole set right; letters missed; letters wrongly named) and FIRST right; the votes of each last page mapped back to ways, by scene and in all; every HOW and WHY line with its seat and, for WHY, the ways behind the letters it names.

How I will judge it is written in `RULING-BOARDS-4.md` ("How it is judged", five points). It was written before any seat reads. Do not tell a reader any rule, size, or what is expected.

Tell me when the folder is ready, with: the pixel counts above, the size each last page of set 2 was shown at, and one line on anything in the pictures that looks wrong to you at either size. I spawn the 24 seats.

## Part B. Board C5: the Bolt's lit stretch on pale floors

Why: on your Board C4 the lit stretch stands only 6.62 (LA4), 8.54 (LA5) and 7.83 (LA8) L* over the faint stretch at half way; on LA4 the tip is soft. The tip carries the Bolt's clock. On a pale floor lightness alone has no room for both steps.

Three ways of drawing the lit stretch, the faint stretch and everything else as BD1 and BD6 have them (strengths: the table of eight):
- W0: as now.
- W1: the lit stretch carries a dark surround in the paint's dark colour, 2 px, along both sides and round the tip, drawn as the cone's travelling arc has its surround. The faint stretch has none.
- W2: the lit stretch carries a core of #FFF0F4 along its middle, one third of the beam's width, with the beam's round end, from the shooter to the tip. No surround.

Cells: 660 x 300 as on C4, the rider and the cross as on C4, at half way, and for W1 and W2 also at one quarter and three quarters of the way. Lands: LA4, LA5, LA8, LA1, LA2, LA6, at C4's places.
- `boardC5_half_way.png`: six rows (the lands), three columns (W0, W1, W2), a small strip over each cell with the land and the way. The same board reduced by an exact 2 x 2 average: `boardC5_half_way_half_size.png`.
- `boardC5_quarters.png`: the one-quarter and three-quarter cells of W1 and W2 for LA4, LA5 and LA8.
- Table and `numbers.json`, per land and way at half way: mean L* of the middle third of the lit stretch over the 40 px before the tip; mean L* of the middle third of the faint stretch over the 40 px after the tip; mean L* of the surround at the tip where there is one; "step": the largest difference in L* between neighbouring zones met along the track's middle across the tip; the lit stretch's whole-width mean L* less the wash beside it; and the same step measured on the half-size board.
- Say, land by land, at one to one and at half size: do you find the tip at once; does the surround make the band look crowded or the track look like a second mark; does the core read as white floor on LA5 and LA8.

How I will judge it (also in `RULING-BOARDS-4.md`): a way passes if its step is at least 12 L* on each of the six lands; among those that pass I rule by eye at both sizes; if my eye cannot separate them, W1. One way for all eight lands.
