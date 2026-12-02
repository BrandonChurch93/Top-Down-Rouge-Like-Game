# Round 3 read: Results, Fallen prompt, safety window (LR499)

Written by /root/results_layout_writer, Wed Dec 2, 2:15 AM MT (clock read). All 165 pictures of round 3 opened on
sheets at 100%, 125% and 150%, on all four shapes; every foot of a window that scrolls and every scrolled window
opened again in a zoom (128 windows). MEASURED by me, 1:57 to 2:15 AM MT. The sheets were scratch and are deleted.

Pictures are `dk_compose/out/<module>/<moment>_<shape>.webp`, with `_t125` or `_t150` before `.webp` for the larger
Text sizes. Figures are in pt (px on the computer), read from the farm's layouts in `lead/farm/r3/layouts/`.

Counts first (MEASURED by me): 165 measures files say `PASS`, 0 `MISS`. The farm's 165 layouts are equal to my own
count on stamp 23B.

## A. A fault of mine, found by sight, cured for round 4

A1. `out/victory/victory_achievement_lines_sideways_phone.webp` (100%), the top of the right column. The feet of
`Fireball`, `18,059` and `31 DPS` showed under the window's top, about 2 pt of their ink. A top that cuts letters
breaks P2C-186 (b) and S3.

- What was wrong: the picture was drawn at offset 177 while the layout's own note says 184. My `settle()` lays the
  column at rest lower in the content. The library ends the content with its tail under the lowest thing, so the
  content came out 317 high, not 290. With `FOOT ROSE 7` the place I gave was then no longer the room's end stop, and
  the library did not move it to the window's end stop.
- The same cause at 125% and 150% (`..._sideways_phone_t125.webp`, `..._t150.webp`): content 351 for 345, and 491.5
  for 468. The place is right there; the bar's thumb stands short of the track's end.
- Why my count missed it: my check of the tops read the place from the module, not from the layout file.
- Cure: in `settle()` of `screens/victory.py` the tail the library carries is less by what the resting column went
  down. `victory.py` is now md5 7774131db4811561231df3498832223d (was c0e83356c714d45036d255cd47efe3c4).
- Counted without render 2:13 AM MT: victory 24, 24, 24 `PASS`, 0 `MISS`, 0 warnings. 3 layouts moved (this moment on
  the sideways phone at the three sizes), 69 byte for byte the same. At 100%: offset 184, content 290, the top falls in
  the `Fireball` plate's padding 4 pt under its letters, as at 125% and 150%.
- One look drawn through the slot at 100%, 2:13 AM MT, `PASS`: no letter at the top, the thumb at the track's end.
  The pictures at 125% and 150% are round 3's still; round 4 draws them.
- For round 4 my count also reads `scroll` and `content_h` from each layout file.

Defeat has no scrolled moment and is not touched (`screens/defeat.py` md5 636f856f64bcde7e06331911b0eb9405).

## B. Seen by sight, standing by a rule: your word

B1. Letters cut at a foot at rest, half or more of them showing. Each stands by P2C-193 (aa) and P2C-161 (d). To my
eye a player sees a clipped row, most of all where the letters are large and only their feet are gone.

| Picture | Row at the foot | Shows |
|---|---|---|
| `victory_weapon_revealed_computer_t125.webp` | `Censer 4,066 14 DPS` | 37 of 65 |
| `victory_weapon_revealed_computer_t150.webp` | `Frost Horn 11,007 20 DPS` | 42 of 74 |
| `defeat_standard_computer_t150.webp` | `Censer 2,609 8 DPS`, the feet of the figures cut | 51 of 74 |
| `defeat_standard_ipad_t125.webp` | `Frost Horn`, its figure `4,483` cut low | 21.5 of 32.5 (the figure) |
| `defeat_later_ipad_t150.webp`, `defeat_focus_retry_ipad_t150.webp` | `Frost Horn`, `4,483` and `17 DPS` cut through the middle | 18.5 of 38.5 (the figure) |
| `defeat_lord_ring_ipad_t150.webp` | `Frost Horn`, `65,693` and `72 DPS` cut through the middle | 20.5 of 38.5 (the figure) |
| `victory_first_clear_sideways_phone_t125.webp`, `victory_unopened_chests_sideways_phone_t125.webp`, `victory_focus_next_level_sideways_phone_t125.webp` | `Blight Curse 13,277`, the feet of the letters at the foot | 22 of 32 |
| `victory_weapon_revealed_upright_phone.webp` | `Longbow 38,077` | 13 of 28 |
| `victory_unopened_chests_upright_phone.webp` | `Fireball 18,059` | 12.5 of 28 |
| `defeat_later_upright_phone.webp` | `Knight's Lance 9,004` | 15 of 28 |
| `victory_unopened_chests_upright_phone_t125.webp` | the gold block `+1,310`, its figure cut low | UNKNOWN (by sight only) |
| `victory_first_clear_upright_phone_t150.webp` | the gold block `+1,250`, its plate cut under the figure | UNKNOWN (by sight only) |
| `defeat_boss_ring_sideways_phone.webp`, `_t125`, `_t150`; `defeat_boss_ring_computer_t150.webp` | a row of dashes cut (its plate, with or without its dash) | 11.5 of 28; 23 of 32; 21 of 37; 32 of 74 |

PROPOSAL of mine: where the rows can grow to whole rows inside P2C-161 (d) (2), whole rows come before a row cut
through its letters. On the computer at 125% five rows of about 72.5 fill the window of 362 (rows of 65 as laid); `victory_lord_unlocks` beside
it already shows five whole rows. I have not built it. It needs none of release 6, stamp 24 or the line rule. On your
word I build it and count it.

B2. A stacked row cut between its name and its figure (the name whole, the figure hidden or a sliver):

- `defeat_lord_ring_ipad_t125.webp`: `Thunder Bell`, no figure.
- `defeat_standard_sideways_phone_t150.webp`, `defeat_lord_ring_sideways_phone_t150.webp`: `Greatsword` alone, and it
  is the only row in view.
- `defeat_standard_sideways_phone_t125.webp`, `defeat_weapon_revealed_sideways_phone_t125.webp`: `Knight's` (the
  first line of a name of two lines) cut, with the dots of `9,004` (your sliver; `settle()` lays that foot).
- `defeat_weapon_revealed_ipad_t150.webp`: `Spiked Flail` and the tops of `8,404` (your sliver).

S3 makes a name and its lines one part at a top. No head says so for a foot. PROPOSAL of mine: one part at a foot too.

B3. The iPad at 125%, Defeat: `defeat_standard_ipad_t125.webp`, `defeat_lord_ring_ipad_t125.webp`,
`defeat_weapon_revealed_ipad_t125.webp`. The damage rows are stacked (name over figure) and the list scrolls. Round 2
showed `defeat_standard` there with six whole rows on one line and no scroll. MEASURED by me on the two rounds'
layouts: the damage box went 427.5 to 409 wide, the gold box 298.5 to 317, because the library's gold block plate went
253 to 301 (stamp 23). `Greatsword` no longer stands beside its figure in 409. `defeat_later_ipad_t125.webp` and
`defeat_focus_retry_ipad_t125.webp` keep one line in 415, with `Knight's / Lance` and `Iron / Bulwark` on two lines.
Not mine to cure: the block's width is the library's. It is the Chest writer's point seen from here.

B4. The sideways phone, no whole damage row at the first place (the cap twice, known):
`victory_lord_unlocks` at 125% and 150%, `victory_weapon_revealed` at 150% (one gold line, one cut row each);
`defeat_standard`, `defeat_lord_ring`, `defeat_later`, `defeat_focus_retry` at 150%.
`defeat_weapon_revealed_sideways_phone_t150.webp` shows the notice alone at rest: no gold line and no row (window 201).
`victory_unopened_chests_sideways_phone_t150.webp`: one gold line, one whole row.

B5. The two `NOT BOTH` (they stand, you look). `defeat_lord_ring_sideways_phone.webp`: `Frost Horn` is a strip of
plate 5.5 pt high under `Spiked Flail`. To my eye it reads as a line under the row, not as a row. The other,
`victory_achievement_lines` on the sideways phone at 100%, is not in a picture: that moment is drawn scrolled.

B6. Bare ground at a list's end (tails, ruled to stand):
- `victory_achievement_lines_sideways_phone.webp` after the cure: 43 pt bare under the left column and 12 pt under the
  right, in a window of 106, and the 7 pt band of the risen foot under the window.
- `victory_achievement_lines_ipad_t125.webp`, `..._ipad_t150.webp`: the gold window shows the two achievement lines and
  bare ground under them.
- `defeat_weapon_revealed_ipad_t125.webp`: the gold window shows two lines with air under.

B7. `RETRY` stands taller than the buttons beside it on the computer and the iPad in Defeat (68, 72, 76.5 over the
role's 56; known, open).

## C. Nothing wrong seen

- `revive_prompt` on the four shapes at the three sizes. FALLEN's head on the upright phone at 150% reads well: the
  crest, the head, the mark under it, two lines, two buttons, none touching.
- `post_revive_safety` on the four shapes at the three sizes.
- Round 2's cures hold by sight: the tails, the resting column, the iPad gold window at 150%.
- What stamp 23B moved (the head under a crest, FALLEN's air) shows no fault that I can see.

## D. What I cure for round 4

- A1, done and counted.
- Nothing else without your word. B1's proposal is ready to build.

## E. B1's proposal, tried in scratch (2:17 to 2:21 AM MT, MEASURED by me, no render)

Nothing live was changed for it. `rested()` was wrapped in memory: where the foot at rest cuts a row through its
letters (some ink shows, not all, by `w.ink_lines`), the rows grow as in P2C-161 (d) (2) until whole rows fill the
window; the list is kept only where no foot rises and nothing is cut badly after it.

| The most a row may grow | Layouts that move (victory 100%, 125%, 150%; defeat 100%, 125%, 150%) | Lint |
|---|---|---|
| twice (the figure of P2C-161 (d) (2)) | 0, 6, 3; 2, 5, 4: 20 | each size `PASS`, 0 `MISS` |
| a quarter (the figure of P2C-80 (d)) | 0, 5, 3; 1, 1, 3: 13 | each size `PASS`, 0 `MISS` |

With twice as the most, seven lists grow their rows by 27.7% to 78.4% (the sideways phone at 100% and 125% in Defeat
and `victory_weapon_revealed` at 125%, the iPad's `defeat_standard` at 125% and `defeat_lord_ring` at 150%). To my eye
that is too much: one row nearly twice its height. With a quarter as the most the thirteen grow by 5.9% to 24.8%:

- computer: `victory_weapon_revealed` 125% (11.7%) and 150% (14.6%), `defeat_standard` 150% (14.1%);
- iPad: `defeat_lord_ring` 125% (13.1%), `defeat_later` and `defeat_focus_retry` 150% (24.8%);
- sideways phone 125%: `victory_first_clear`, `victory_unopened_chests`, `victory_focus_next_level` (22.8%);
- upright phone: `victory_unopened_chests` 125% (17.5%), `victory_first_clear` and `victory_upright_scrolled` 150%
  (18.8%), `defeat_later` 100% (5.9%).

Not cured by it: the upright phone at 100% in `victory_weapon_revealed` and `victory_unopened_chests`, and the rows
that would need more than a quarter. The file check of A1 finds no fault in the trial's 141 layouts.

PROPOSAL of mine, if you take B1: the quarter as the most. The scratch is `/tmp/results_layout_writer/trial/`.

## F. The lead's word on this read (STATED in his mail of 2:57 AM MT, Dec 2; PROPOSALS of Project Planner, for P2C-194)

- A1, the cure of the top's feet (`victory.py` 7774131d): taken. The count keeps reading `scroll` and `content_h`.
- Point 1: the quarter is not taken. P2C-193 (aa) is the floor; rows that grow cost the lists' pitch more than the cut.
- Point 2: yes, one part. A stacked row's name and figure are one label (stamp 24's `settle()`).
- Point 3: counted again after the load (stamp 24 item 11, `run.hud.gold`). Six whole rows or it stands.
- Points 4 and 5: stand.
- My own stricter places come out with a count once stamp 24 is loaded. No render and no single look until the farm
  has drawn. Round 4 is the last round; what a picture still shows wrong goes into the plan as a known item.

The trial's layouts in `/tmp/ref/_lay_trial/` were deleted at 2:57 AM MT.
