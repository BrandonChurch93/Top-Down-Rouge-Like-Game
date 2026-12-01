# Task: the danger marks in the settings file

For `/root/mark_settings_integrator`, from Project Planner (`/root`). Read `/home/user/workspace/dk_decisions/round7/lead/integrate2/COMMON.md` first, whole; it holds the rules, the copies, the deliverables and the LR numbers to cite. Your folder: `/home/user/workspace/dk_decisions/round7/mark_settings_integrator/`.

This is the task with the most wording of your own. The marks section was written when a mark was painted at the card's size. Since then the paint was ruled again from boards that the lead judged by eye. A builder will paint the game's marks from this section and nothing else, so it must say all of it, once, with every number, and say nothing that is no longer true.

## Your part of the file

`game-plan/GAME-PLAN-settings.md` (305 lines), and of it only:
- Section 3, "Danger marks in colour" (lines 106 to 170), all of it;
- the rows of the master settings table (lines 24 to 59) whose group is `Danger marks` (for example `highlight_enemy_attacks`, line 44, and the palette row) and the `vfx_brightness_pct` row (line 34) where it speaks of marks;
- the lines of Section 2 (Reduce Motion, lines 89 to 105) and Section 7 (How to verify, from line 292) that speak of danger marks.

Everything else in the file belongs to `/root/menu_screens_integrator` (lines 55, 61 to 72, 240 and the keys and controls). Do not take an `old` string from its lines. If you need one of them changed, write it in FOR-OTHERS.md and message the lead.

## Read whole, in this order (all under `/home/user/workspace/dk_decisions/round7/lead/`)

1. `g23/RULING.md` (LR333): points 3, 5, 6, 8, 9, 10 and 11 are paint. Its edit list names your line 111.
2. `g23/RULING-BOARDS-2.md`, `-3.md`, `-4.md`, `-5.md`, `-6.md`, `-7.md` (LR464: BD1 to BD9 are points (1) to (9)), in that order. Later boards change earlier ones: BD9 withdrew BD6's table; P8-E1 corrected a sentence of BD7; P8-E3 is the one exception to BD4 point 1. Write the state that holds now, not the history.
3. `g23/RULING-MARKS-WHO.md` (LR467): which attacks get a ground mark at all. MW1, MW2, MW5, MW7 and MW9 point 7.
4. `g23/RULING-WIDTHS.md` (LR471): WD2 (what a preview is, `mark_state`) and WD2a (the preview's dashes: `mark_preview_dash_L` 0.30 L, `mark_preview_gap_L` 0.20 L, `mark_preview_close_s` 0.15 s, and its four points).
5. `g23/RULING-PART8.md`: P8-A6, P8-B8 (points 2, 6, 7 and 8 touch the mark's palette and Highlight), P8-E1 to P8-E4, and its list "For the integrator".
6. `g23/RULING-M5b.md` and `g23/MARKS-ORDER-ref-chat.md`, to know how reference pictures of marks are made (by code over mark-free art). They change no game setting; read them so that you do not contradict them.

## What the section must say when you are done

1. Who gets a ground mark: one short paragraph at the head of the section, from MW1's own words, with the pointer to `ENEMIES-behaviours.md` ("Show the area first") as owner. Who keeps a mark is always the four: an elite, a giant, a boss or a lord (LR467 (1) point 1; LR473 widened LR467 (7) the same way).
2. The footprint (LR333 points 3, 5, 6, 9): a mark that can hurt is painted as the card's shape grown outward by `mark_paint_outset_L` (0.47 L; the setting's owner is `BALANCE-feel.md`), as a true offset with round corners; the dark outer edge and the pale inner edge are painted inward from that outline; holes and safe wedges shrink by the same amount; clipping at walls is done after growing; the moving front is drawn on the footprint to its rim; art that stands for the danger fills the footprint; areas that slow and do not hurt are painted at the card's size; harmless cues are not grown. The hit rule does not change: the hit tests the card's shape (LR333 point 2).
3. Line 111 today says "The edge never extends the hit boundary or moves with the timer", and line 123 "apply the screen-space widths inward from the authored silhouette of the mark", and the Bolt paragraph "The 0.22 L Bolt track is about 21.2 px across ... Do not widen the hitbox, add outside glow or enlarge the warning to fit". Each must be made true under LR333: the paint lies outside the card's shape by design and never moves the hit; the widths run inward from the painted footprint's outline; a Bolt line's footprint is the path swept by the shot's disk grown the same way (a 0.22 L line becomes a band 1.16 L across), with the card's narrow beam inside it as the shot's track (LR333 point 6), painted as the boards ruled.
4. The Bolt's track and its lit stretch, as it stands after BD1, BD7, BD9, P8-E1, P8-E3 and P8-E4: `bolt_track_ghost_strength` 0.50 on LA1, LA2, LA3, LA4, LA6, LA7 and LA8 and 0.65 on LA5, with BD9's check for the first build; `bolt_lit_surround_L` 0.025; `bolt_tie_paint = grouped`; no surround round a tip a wall cuts off. Take every value and every rule from the rulings, not from this line.
5. Marks that overlap, as it stands after BD1 to BD5 (the wash does not stack; the rims are kept; the order of painting; any cap on stacked strength), and the cone's travelling arc with `cone_arc_surround_L` 0.031 (P8-E). Again from the rulings.
6. The preview (WD2, WD2a): `mark_state` is `live` or `preview`; what a preview shows and does not show; the three settings.
7. Which shape a test uses (LR333 point 8): the section's own checks (contrast, the 12 px between marks that must read apart, a mark whole on screen and clear of the HUD) are run on the painted footprint.
8. The overlay of LR333 point 11 for the first build, in Section 7 or where the section lists what the build verifies.
9. Highlight (`highlight_enemy_attacks`): P8-B8 point 2 adds that a shot's dark rim doubles to 0.062 L with it on. The shot-in-flight settings themselves live in `BALANCE-feel.md` (another integrator); here only the Highlight row's words and one pointer.

## How to do it

- First write, in READING.md (a), a table of every numbered point and every named setting of the rulings above that speaks of paint, with where it will stand in the section. Then edit. Then read the section top to bottom as a builder who has never seen the rulings: could you paint a Cone, a lane, a ring, a Bolt line with its track, two marks that overlap, and a preview, with no question left? Write what is still missing under READING.md (c); do not fill a hole with a number of your own.
- Every setting named in a ruling appears in the section in backticks with its value and unit, exactly once as its definition. If the file keeps a list of its settings, add them there in the same form.
- Keep the section's own labels. What the boards ruled is `PROPOSAL of Project Planner`, judged by eye on boards built by code (the rulings say which board and at what size); what was computed is MEASURED with who computed it; in-engine legibility stays UNKNOWN until the running build (LR90), as lines 154 and 304 already say.
- Show every sentence you worded yourself under READING.md (b), in full. I will read all of them.
- `python3 game-plan/model/check_settings.py` must still pass on your work copy. Say what it printed before and after.
