# Addendum 044: the Level Up paint keeps time

Dec 6, 2026, 11:45 AM MT. Written by the lead (the Builder, the build chat: addendum 026, point 2 (g)).

One topic: the times of the paint of the Level Up moment of addendum 037: the rays behind the heading, the sparks, and the pulse of the newest pip. Addendum 037 gave the entrance thirty settings. It gave no time to the two things that go round for as long as the hand stands, the turn of the rays and the breath of the newest pip. And it let the sparks begin with the heading's fall, 0.20 s before the words strike, so that the first part of their life shows nothing. This addendum names the two periods and moves the sparks to the strike. It sets anew two settings of addendum 037, `level_up_sparks_from_s` and `level_up_sparks_s`; every other line of addendum 037 and every line of addendum 038 stands; nothing under `game-plan/` changes.

## The settings

Four, each a length in seconds. Two are new. Two are settings of addendum 037, set anew here: the lines of addendum 037 stand as they were written and are read no more for those two names. The data reads all four from their lines here by a row of `pipeline/addenda.where.tsv`; none is typed in code. The start of the sparks counts from the hand's first step, as in addendum 037.

- `level_up_rays_turn_s` = 48 s
- `level_up_pip_breath_s` = 1.2 s
- `level_up_sparks_from_s` = 0.28 s
- `level_up_sparks_s` = 0.50 s

What each is. `level_up_rays_turn_s`: the time the rays behind the heading take for one whole turn. `level_up_pip_breath_s`: the time of one breath of the newest pip, from low to high and back to low. `level_up_sparks_from_s`: when the first spark is struck (0.08 s in addendum 037). `level_up_sparks_s`: how long the sparks live (0.70 s in addendum 037); with the later start the last spark dies at 0.78 s, as it did.

## The fact

- Brandon's words on this screen stand in addendum 037 under its own heading, The fact; of the moment he wrote, on Dec 5, 2026, 9:31 PM MST: "Make it feel impactful with like a awesome animation and maybe some type of like effect on screen that feel super satisfying".
- The planning chat's plan, as addendum 037 quotes it: "0 to 350: a gold ring runs out from the knight." "80 to 480: LEVEL UP drops in at the top centre, scale 0.6 to 1.08 to 1.0, with one sweep of light across the letters." "80 to 780: sparks (40 at most) and slow rays behind the heading." "Five rank pips, the newest one pulsing." Under its heading "YOURS TO SETTLE" it leaves to the build "the look of the ring, rays and sparks inside the kit". It gives no time for the turn of the rays and none for the pulse.
- The effects painter's sheet of the paint against the schedule's shares (`f47f863f`, agent/world-effects, mailed Dec 6, 2026, 11:00 AM MT; two pages, the computer on the palest floor and the upright phone on the darkest, steps 7, 18, 29, 38 and 48 of the entrance). His own words of his faults: "sparks are struck at 0.29 of their life, so step 7 has none". By the lead's reckoning 0.08 s and 0.29 of 0.70 s make 0.28 s, the middle of the heading's 0.40 s, where the words stand at the second of `level_up_heading_scales`.
- The two periods are the ones he drew on that sheet (his mail of 11:45 AM MT; `assets-src/fx-levelup/share_sheet.py`, lines 101 and 102): one turn of the rays in 2,880 steps and one breath of the pip in 72 steps, at 60 steps a second. They are his working picks by eye, on stills.
- The lead looked at the sheet at 11:37 to 11:40 AM MT: both pages whole and reduced; at true size the computer's words at steps 7, 18 and 29 and the knight at steps 7 and 18, the phone's words at steps 18 and 29, the knight at step 7 and the row of pips. Not looked at at true size: steps 38 and 48, the rows of Reduce Motion. The lead's rulings on it went to the painter at 11:42 AM MT.

## The rules

1. The rays turn. The rays behind the heading turn once in `level_up_rays_turn_s`, for as long as the hand stands. The schedule gives the turn as a share that goes round, from 0 to 1 and again; the painter draws against that share and reads no setting and no clock.
2. The newest pip breathes. One breath takes `level_up_pip_breath_s`; a share that goes round, as in rule 1.
3. The sparks are struck with the words. Their first step is `level_up_sparks_from_s`, the step on which the heading first stands at its largest size; their share 0 is the strike, and they live `level_up_sparks_s`. A test holds that the strike of the heading's easing and `level_up_sparks_from_s` lie within one step of the game's clock of each other. If the easing moves the strike, the setting moves by a newer addendum and not by a number in code.
4. The calm forms stand as rule 14 of addendum 037 has them. Reduce Motion: the rays stand still and nothing sparks; the still rays take the light of the words from the layer and are never lit before the words; the newest pip keeps its own state and does not breathe. Flashing reduced or off: the pip stands steady, half way between low and high.
5. The ring is not touched: it stays the app's, drawn over the field, with no new door of the scene (addendum 037, point 11), and keeps `level_up_ring_s`.
6. Tests hold it. Red first: the schedule gives no share for the turn and none for the breath. Then: each share goes from 0 to 1 once in its setting's time and begins again; under Reduce Motion neither moves; the sparks' share is 0 at `level_up_sparks_from_s` and 1 at the end of `level_up_sparks_s`, and nothing of them is drawn before the strike.
7. The rows, each red first with one owner: the where-file's row and the four settings (the data builder); the two shares that go round and the sparks' share from the strike (the cards and chests builder, in his schedule); the drawers (the effects painter); the wiring and the test of rule 3 (the apps builder).
8. This changes no rule of the game and no number of the balance.

## What is UNKNOWN

- How any of it reads at speed: the lead has seen stills. A film comes before anything of this paint is called settled.
- Whether 48 s, 1.2 s, 0.28 s and 0.50 s are right: start values, the first two by the painter's eye and the last two by the lead's reckoning; play says.
- Where the apps builder's easing puts the strike: his pick; rule 3's test says when it is built.
- A real phone and a real GPU: not seen.
