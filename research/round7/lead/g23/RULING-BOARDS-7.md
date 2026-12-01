# The Bolt track's faint stretch at phone size (Board C6): BD9

Project Planner (lead). Ruled 4:56 PM MT, Mon Nov 30, 2026 (clock read). PROPOSAL of Project Planner, under Brandon's words of about 12:30 AM MT, Nov 30, 2026 ("any decisions that come up? Let's go with your best recommendation"). Replaces the table of BD6 (`RULING-BOARDS-4.md`). BD1 (the track is shown whole from the first frame) and BD7 (the lit stretch's dark surround) stand.

## Seen and measured

- Seen by me, at the board's half size, cut in two pieces of 1344 px wide so that each was shown whole (`lead/g23/look_c6/`): both boards, every cell. Board: `g23_ladder_sheet_builder/honest_paint_6/boardC6_first_frame_half_size.png` and `boardC6_half_way_half_size.png`.
- MEASURED by the builder (`honest_paint_6/boardC6_table.csv`, `numbers.json`; its proofs exit 0) and STATED by its eye (mail of 4:54 PM MT): the lowest strength at which it finds the track at once at half size at the first frame is LA1 0.42, LA2 0.36, LA3 0.43, LA6 0.36, LA7 0.43, LA4 0.50, LA5 0.65, LA8 0.50. LA5 at 0.50: "found, but the snow's mottling crosses it" (the faint stretch reads 6.62 L* over the wash at half size, the wash's own spread is 5.98; ratio 1.11, the lowest of the board). LA4 at 0.65 "could be taken for lit; only the missing dark surround says unlit".
- My eye, first frame, half size. At 0.50 I find the track at once on LA1, LA2, LA3, LA6, LA7, LA4 and LA8. On LA5 at 0.50 I find it, knowing where it runs; the mottled snow breaks it into pieces. On LA5 at 0.65 I find it at once. LA4 at 0.65 is the strongest band on the board and has the look of a lit one.
- My eye, half way, half size: the lit stretch, with its surround, reads as lit in every cell of both boards, the pale lands at 0.65 included.
- No number on the table predicts the eye. The ratio of the faint stretch's step to the wash's spread does not separate found from weak (LA5 at 0.65 is found at 1.52; LA7 at 0.36 is weak at 2.59; LA3's grass streaks run along the track and compete more than their spread says). So the strengths are set by look, on the board, and stay settings.

## BD9. Ruled

1. `bolt_track_ghost_strength` is 0.50 on LA1, LA2, LA3, LA4, LA6, LA7 and LA8, and 0.65 on LA5. BD6's table is withdrawn.
2. Why not one number for all eight, which I said I would rule if 0.50 passed everywhere: it does not pass on LA5 by the test written before the board was built (both eyes, at once, half size, first frame).
3. Why not 0.65 on the three pale lands: 0.50 is found at once on LA4 and LA8, and at 0.65 LA4's unlit track stands only 4.62 L* under the lit colour and has the look of a lit stretch on the first frame. The test asked that it read as lit nowhere.
4. Why 0.50 on the dark lands and not the lowest strength found (0.36 to 0.43): the board is one crop of each land. 0.50 leaves room over the lowest found strength for floors that are busier than the crop, and at 0.50 the unlit track is still 17 to 18 L* under the lit colour there (LA1 10.9), so nothing reads as lit.
5. These are start values of a setting, one per land. For the first build (added to the checks of MW9): on each land, at phone size, on its palest floor and on its busiest, is the unlit track found at once on the first frame of the tell. Where it is not, that land's value is raised in steps of 0.05 up to 0.65; the lit stretch needs no room under it since BD7. Where the unlit track is taken for a lit one on the first frame, it is lowered one step.
6. The surround at phone size. MEASURED by the builder: the 2 px surround blends at half size (surround to faint contrast 1.73 to 3.18). Seen by me: it still closes the lit stretch in every cell. `bolt_lit_surround_L` 0.025 L stands (P8-E1). If the first build shows the tip lost on a phone on a pale land, the surround is widened there before any colour is changed.
7. The board's own fault (its second title line runs the whole width) is a fault of the sheet, not of the paint; the board is not shown to Brandon and is not rebuilt.

## What follows

- Reference chat: the Bolt's track is laid with these strengths from now on; nothing already landed is laid again for it.
- Integrator: `GAME-PLAN-settings.md`, the Danger marks section: `bolt_track_ghost_strength` by land, with point 5's check.
- Brandon's third picture (the Bolt's clock on pale ground, before and after BD7): ordered from the builder after picture (b)'s foot lines.
