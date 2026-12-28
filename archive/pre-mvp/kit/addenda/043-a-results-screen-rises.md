# Addendum 043: a results screen rises

Dec 6, 2026, 10:54 AM MT. Written by the lead (the Builder, the build chat: addendum 026, point 2 (g)).

One topic: how Defeat and Victory come onto the screen. Today each is there whole in one picture: the death moment ends, and on the next picture the panel stands complete over the field. The plan lays both screens at rest (`game-plan/LEAD-RULINGS.md`, LR499; Victory's ground LR489 (39), Defeat's ground LR75) and gives no time for their coming. This addendum names three lengths for it and says what they time. It changes no rule of the game: no hit, no pay, no word, no layout and no press moves; the death moment keeps its length (`death_moment_s`, addendum 012, rule 4), and the rise begins when it ends.

## The settings

Three, all new, each a length in seconds, one set for Defeat and Victory alike. The data builder lays the where-file's row for this heading; from it on the page reads all three from the data and types none.

- `results_dim_s` = 0.25 s
- `results_panel_s` = 0.30 s
- `results_reduce_motion_fade_s` = 0.15 s

What they are: `results_dim_s` is the time in which the screen's ground between the field and the panel comes from nothing to its full strength. `results_panel_s` is the time in which the panel and all that is laid with it come from nothing to whole and settle into their place. `results_reduce_motion_fade_s` is the time of the one plain fade that stands for both under Reduce motion. All three are counted from the first picture on which Defeat or Victory stands.

## The fact

- The scene builder's film of the knight's fall at his death, mailed to the lead on Dec 6, 2026 (his figures on the real page, STATED to the lead): from the last hit to Defeat 1.85 s; then Defeat is there whole in one picture, with no fade. The lead looked at his step-by-step sheet of the computer's window whole at 9:31 AM MT (24 cells, from 0.30 s before the hit to 2.00 s after) and saw the same.
- The lead's ruling of 9:32 AM MT to the second screens helper: Defeat rises; by the plan's own line if it has one; else the dim over 0.25 s, the panel over 0.3 s, and under Reduce motion a plain fade of 0.15 s. The three values are the lead's, by eye from that sheet; no measure stands behind them.
- The data builder's search, mailed 10:52 AM MT (his, in `game-plan/`, `kit/addenda/` and `settings.json`, on main `fe55e8f6` and on the head `ccf2bd12`): no line of the plan and no addendum gives any of the three. So the "else" of the ruling holds, and the lengths need a line a view can name: this one.
- The second screens helper's build of the binder's half (`9d3d0d20`, mailed 10:51 AM MT; his own figures: `tests/ui/binders` 83 files, 696 passed, 0 failed, 5 expected fail, 2 skipped; the row's own test 5 of 5; tsc 0): the screen takes one fact from the page, the shares of time gone of the dim and of the panel and whether anything moves, and draws the rise from it; absent, the screen is at rest and nothing of it is touched. Victory is laid and bound by the same binder and rises alike. The lead looked at his sheet of the built page at these lengths (every 0.05 s to 0.30 s, the computer and the upright phone, moving and under Reduce motion; the fact put in by a probe, not by the page) at 10:53 AM MT, reduced to 1,900 px wide: it reads as a rise, and under Reduce motion nothing changes place.

## The rules

1. Defeat and Victory rise. Neither is drawn whole on its first picture. The rise is counted from the first picture on which the screen stands: for Defeat when the death moment ends (addendum 012, rule 4), for Victory where the plan opens it.
2. The ground. What the screen lays between the field and the panel (Victory's black of `victory_dim`, LR489 (39); Defeat's own ground, LR75) comes from nothing to its full strength over `results_dim_s`.
3. The panel. The panel and all that is laid over the ground come from nothing to whole over `results_panel_s`, and settle into their place from a short way under it. The way's length and both curves are the builder's picks, said in the hand-in and held by a test (the second screens helper's working picks R1 and R2: a twenty-fourth of the panel's own height; fast, then slowing). Nothing overshoots its rest and nothing goes back.
4. At rest nothing has moved. When the rise has ended every pixel is the layout's, as it is today. No layout file, no word and no size changes.
5. The field under it is the ended field, untouched by the rise (the stilled field of the death moment is wanted: the lead's ruling of 9:32 AM MT).
6. Reduce motion. Nothing changes place. The ground and the panel come as one plain fade over `results_reduce_motion_fade_s`.
7. A drawing only. The screen is laid whole from its first picture, with its controls and its focus as today; what a press does, and from when, is as it is today. While the panel settles, a control takes its press where it is drawn: drawing and press move together, and at rest both stand where the layout has them (rule 4). A rule for presses during the rise, if play asks for one, is a newer addendum's.
8. The same three lengths serve both screens. A screen that wants its own gets a newer addendum.
9. Sound: no cue moves.
10. Tests hold it. Red first: the first picture of Defeat is whole. Then: the ground full at `results_dim_s` and not before; the panel whole and at rest at `results_panel_s` and not before; never back and never past rest; under Reduce motion no place moved and all whole at `results_reduce_motion_fade_s`; at rest, the layout's pixels; and one test of the page's own first pictures when the page gives the fact (the apps builder's).

## What is UNKNOWN

- How it reads at speed on the real page: the page does not give the fact yet (the apps builder's row), and the lead has seen stills, no film.
- Whether 0.25 s, 0.30 s and 0.15 s are right: start values by the lead's eye; play says.
- Victory's rise: bound by the same binder (STATED by the second screens helper, held by his test), not looked at by the lead.
- Whether a press in the first 0.3 s after a death is ever one the player did not mean: no measure. Rule 7 leaves it as it is today.
- A real phone and a real GPU: not seen.
