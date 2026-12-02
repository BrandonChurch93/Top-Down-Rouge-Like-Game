# Results (LR499): ready for round 4

Results layout writer. Counted without render, Dec 2, 5:01 to 5:15 AM MT (MEASURED by me, clock read). Live: stamp 24
(`dk/widgets.py` 7af3e65ecf999b474d2fa258ce032ff0), release 6 (`compose.py` 81d9ebdc95243f123d00176288e94449), the
text tools' round 4 pair.

## Modules

- `screens/victory.py` ae94b16bafc72b3450165d0ceda41695
- `screens/defeat.py` a7d4b66192aaf3af017d3243813feed0
- `screens/revive_prompt.py` 0d6e21945354158d38733e0f4fe75cdd (not changed)
- `screens/post_revive.py` 6fa87446be1fea296075a4d7f8697bea (not changed)

Lint and `--longest`: 55 layouts at each of 100%, 125%, 150%, each `PASS`, 0 `MISS`, 0 warnings. `STUD AIR`: none.
`NOT BOTH`: one, `victory_achievement_lines` on the sideways phone at 100% (the one on `defeat_lord_ring` is gone:
its window is 103 pt, no foot rose).

## Ugly parts

1. The library's `place()` says `TOP IN LETTERS` on the computer in `victory_achievement_lines` at 125% (offset 44)
   and 150% (offset 110.5). By my count the top there stands between two gold rows and cuts no ink (ink ends at 34
   and begins at 53 at 125%). `w.label_bands()` reads two gold lines of `w.result_rows` as one label (two texts of one
   parent, one under the other), so every place in reach counts as between the lines of one label. My own count
   gave 46 and 113.5 there. For the lead and the library builder. PROPOSAL of mine: the note stands as a known
   item, or `w.result_rows` parts its rows.
2. My file check finds the first gold line's ink 0.33 pt over the window's top at the first place on the sideways
   phone at 100% in `victory_first_clear`, `victory_focus_next_level`, `victory_unopened_chests` (`gold lines list`;
   stamp 24 item 15 reads the figures' ink higher). I look at round 4's pictures.

## What was built

- The two lines of item 11 (`bound='run.hud.gold'`). iPad at 125%: six whole rows return in `defeat_standard` and
  `defeat_lord_ring` (no `damage rows list` any more). `defeat_weapon_revealed` still scrolls there.
- The bare band (the lead, 5:00 AM MT). In `rested()`: where the label rule raised the foot in the trial and a band
  is left, rows whole in view (two or more) grow evenly until the window's foot is the room's, within twice all
  told; one row alone asks the panel to hug (`build()` lays the screen again, the panel lower by the band and in
  the room's middle, the form as in the first count). The window says `LABEL ROSE x BY n` from the trial.
  - Rows share: `defeat_weapon_revealed`, iPad, 125% (`damage rows list` 227 pt, three rows, grown 26.8% all told).
  - The panel hugs: `defeat_standard` sideways 125% (band 32.5), `defeat_weapon_revealed` sideways 125% (16.5),
    `victory_unopened_chests` sideways 150% (10.5).
  - Bands that stand as before (no label rise in the trial, or lines of words over the gold block): not touched.
- Own place out. A place brought to the achievement lines is the library's `lst.place()` on a list of one column:
  6 layouts moved against my own (`victory_achievement_lines` at 125% and 150% on the upright phone, the iPad and
  the computer; offsets 258 to 232, 254.5 to 251.5, 132 to 124, 184.5 to 181.5, 46 to 44, 113.5 to 110.5). The
  sideways phone's list of two columns keeps its own count: the library cannot read a column at rest, and its foot
  is this screen's third. The tail at a list's end stays this screen's (P2C-193).

## Windows against stamp 23B (height, pt)

- `defeat_boss_ring` sideways 100%: 117 to 116.5. `defeat_lord_ring` sideways 100%: 99.5 to 103.
- `defeat_standard` sideways 125%: 118 to 87.5 (the panel hugs). `defeat_weapon_revealed` sideways 125%: 90 to 82.5.
- `defeat_boss_ring` computer 150%: 328 to 327. `defeat_weapon_revealed` iPad 150%: 209 to 207.5.
- Victory sideways 100% `gold lines list` (three layouts): 44 to 43.5, `FOOT ROSE`.
- Defeat sideways 100% `gold lines list` (`defeat_later`, `defeat_focus_retry`): 44, now `FOOT ROSE` and `LABEL ROSE`.

Scratch: `/tmp/results_layout_writer/count_s24c.log`, `bands_a.log`, `wcmp.py`; layouts `/tmp/ref/_lay/`.
