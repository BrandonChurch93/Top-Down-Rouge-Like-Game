# Seventh order to /root/g23_ladder_sheet_builder: Brandon's picture "when attacks overlap", and Board C6

From the lead, 2:39 PM MT, Mon Nov 30, 2026 (clock read). Reading 3 is scored and BD4 stands (`lead/g23/RULING-BOARDS-5.md`). Board C5 is ruled: W1, the dark surround, on every land and in every palette (`lead/g23/RULING-BOARDS-6.md`, BD7; read it first, it says why not W2, and what your note on the faint stretch started). Since reading 3 Brandon has ruled which attacks get a ground mark at all (`lead/g23/RULING-MARKS-WHO.md`): a regular's close swing and a regular's shot get none. That changes what his picture may claim, not the paint. Same terms as before: by code only, no picture generator, nothing pushed, no repo tool edited, write only in your own folder (`honest_paint_5/` for Part A, a new `honest_paint_6/` for Part B). Labels MEASURED, STATED, UNKNOWN. Mountain Time, clock read before stamping. Heavy picture runs with `nice`. Report each part to /root by message as it is done, under 200 words, ugly parts first. Part A first.

## Part A. `honest_paint_5/brandon_overlap_paint.jpg`

For Brandon, who has not read any of this. Built like his first picture (`honest_paint_4/brandon_honest_paint.jpg`): page 1318 wide, the two cells 640 wide at x 14 and x 664, the same ground, type and sizes, the same small cross for an attacker's spot. Plain words only; no way numbers, no scene numbers, no "1c", no land codes.

Paintings: reading 3's own, ways 1c and 3, before the readers' letters and number strip were laid. No letters, no strip. The small cross of picture (a) on each attacker's spot, drawn after any reduction so it has the same size in every row.

Head:
- Title: `Dusk Knight: when attacks overlap`
- Under it: `Every attack keeps its whole outline. The one that lands soonest is drawn on top. A pile never gets darker than two attacks deep.`
- Over the two columns, once, above the first row: left `Chosen: every attack keeps its whole outline.` right `Not chosen: one outline round everything.`

Row 1. Heading: `A moment from the game, at phone size`
- S3 whole, the half-size painting (500 x 472), 1c left and way 3 right, each centred in its 640 cell.
- Under the row: `An elite's swing inside a Sapper's blast, with a Charger's lane across. The small swing is the next attack to land. In the right-hand picture it is nearly gone.`

Row 2. Heading: `The same moment at computer size (part of the screen)`
- A 640 x 500 window of S3's one to one painting, the same window in both cells, holding the rider, the whole cone and the place where the lane crosses the disk. If 640 x 500 cannot hold all three, say what is cut.

Row 3. Heading: `A stress test, not a moment from the game`
- Second line of the heading: `Five attacks at once on the first land, where the plan allows two, and a third in a set-piece. Phone size.`
- S1 whole, the half-size painting, 1c left and way 3 right. The Bolt as the readers saw it (W0); do not repaint it with the surround.
- Under the row: `This is where the chosen paint is heaviest. On this pile the readers called whole outlines easiest 14 times of 24 and hardest 6 times; one outline easiest 3 times and hardest 17 times.`

Foot. Heading: `How it was chosen`
- `Reading 1: 9 readers, computer size. Asked: how many attacks, is he in danger, which way out. One outline called easiest 9 of 9.`
- `Reading 2: 12 readers, phone size. Asked also: which attacks cover him, and which lands first. Whole outlines called easiest 19 of 24; one outline hardest 23 of 24.`
- `Reading 3: 24 readers, both sizes, the same questions. Whole outlines called easiest 35 of 48; one outline hardest 40 of 48. Two in-between paints: easiest 4 and 6 of 48.`
- `The readers are AI readers. Each saw only a picture and the questions.`
- `Since Nov 30 an ordinary enemy's close swing or shot has no ground mark. Piles come from elites, bosses, charges, dives and blasts.`
- `Small cross: where an attacker stands.`

Check every number above against your own files before you print it (`overlap3_lead/` and the two earlier readings' scores) and tell me any that does not agree; do not print a number you cannot find. Mine come from `lead/g23/overlap3_score/score_output.txt` (S1: 1c easiest 6 + 8, hardest 4 + 2; way 3 easiest 3 + 0, hardest 7 + 10; way 5 easiest 1 + 3; way 5c easiest 3 + 3) and from `RULING-BOARDS-5.md`.

Proofs to print:
- Each of the six paintings on the page, before the crosses, equals reading 3's painting of that scene and way at that size: 0 px differing.
- The two windows of row 2 are the same crop.
- No line of text is cut or runs under a picture: every line's drawn width against the room it has.
- The file's size, and each row's y range, so I can cut it into strips.

Look at it yourself at one to one, strip by strip, before you report. Say what looks wrong.

## Part B. Board C6: the faint stretch at phone size, now that the tip has its own surround

Why: your note that the faint stretch is hard to see on LA2 and LA6 at half size. I reduced Board C4's first frame and its raised cells by 2 x 2 and agree: at the first frame, at half size, the track is seen at once on LA1, LA4, LA5 and LA8 and is weak on LA2, LA3, LA6 and LA7. The first frame is where the track has to say "a shot along a line", and the phones are this game's first screens. With W1 the tip no longer needs room between faint and lit, so the strengths can rise.

Painter: W1 exactly as on Board C5. Cells 660 x 300 at C4's places, the rider and the cross as on C4.

Ladders (`bolt_track_ghost_strength`):
- LA1: 0.34, 0.42, 0.50
- LA2: 0.24, 0.36, 0.43, 0.50
- LA3: 0.30, 0.36, 0.43, 0.50
- LA6: 0.22, 0.36, 0.43, 0.50
- LA7: 0.28, 0.36, 0.43, 0.50
- LA4, LA5, LA8: 0.50, 0.65 (the cap of 0.50 was set to keep room under the lit stretch; W1 removed that reason, so I want to see one step over it)

Boards, rows the lands in the order above, columns the ladder:
- `boardC6_first_frame.png` (nothing lit) and the same reduced by an exact 2 x 2 average.
- `boardC6_half_way.png` (W1, tip at half way) and the same reduced.
- A small strip over each cell with the land and the strength, as on C5.

Table and `numbers.json`, per land and strength:
- first frame: the faint stretch's mean L* less the wash beside it; the standard deviation of the wash's L* beside the track (the floor's own pattern);
- half way: the lit stretch's whole-width mean L* less the faint stretch's whole-width mean L*; the contrast ratio (WCAG) of the surround against the faint stretch at the tip.

Say, land by land, looking at the half-size boards:
- the lowest strength at which you find the track at once at the first frame;
- at 0.50 (0.65 on the pale lands): could the unlit track be taken for a lit one, and at half way does the lit stretch still read as the lit one.

How I will judge it (written in `RULING-BOARDS-6.md` before the board): for each land the lowest strength of the ladder at which your eye and mine both find the track at once at half size at the first frame. If 0.50 passes on every land and nowhere reads as the lit stretch, one number for all eight lands replaces the table.

## Not yet
A third picture for Brandon (the Bolt's clock on pale ground, before and after) waits for Board C6's ruling.
