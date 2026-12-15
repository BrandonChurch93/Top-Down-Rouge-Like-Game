# The tougher Boar Raider (land 1), painted: the recipe

WORKING PICTURES. Nothing here is called finished before the look sample is approved (b5).

THE TEST FILE MOVED (Dec 14, 2026, commit d7786094557c8cadd3f9ea3fcab38636b7681826; the lead's bod303a (3), a working pick of the bodies builder read by floor reader 2): `tests/world/bodies/tougher-painted.test.ts` is GONE. Wherever this text names it, it speaks of the file as it stood then. Its cases, none turned, lie now in `tests/world/bodies/tougher-painted.ts` (the reader, no test file), in `tests/world/bodies/tougher-painted/body-la1-boar-raider.test.ts` (this body's cases alone) and in `tests/world/bodies/tougher-painted-controls.test.ts` (the list of the bodies, and the cases of the keys on which no body stands).

## The head (a line laid before the round was done, at floor reader 2's word)

The prompts' KEEP line says the raider keeps "his boar's head in its own colours". What came is other than those
words: the model took the head from the approved figure passed in as image 1 (passed-in/EN7-1-crop.png), not from the
regular's sheet: a black mane, a dusky dark hide, a pink snout, pale tusks. That is the approved look (EN7-1), and it
is the look kept. No reader takes the KEEP line's words for the look; they are turned only by a new row (ROUNDS in
make-prompts.py), never by a row written again.

## The model and the pictures passed in

Every take names its model in the call: `gpt_image_2_6_flare` (the regular's own recipe names it,
assets-src/body-la1-boar-raider/RECIPE.md); the tool's default is not used. One take a call, 16:9, transparent ground.
Passed in with every take: image 1, the approved tougher figure cut from the approved sheet EN7 (passed-in/EN7-1-crop.png,
made by make-prompts.py from the kept blob, never by hand); image 2, the regular's own sheet of the same clip
(assets-src/body-la1-boar-raider/original/, read only, the knight painter's). The words of every take stand in
original/prompts.json, written by make-prompts.py.

## Round 1 (Dec 13, 2026, 5:38 PM to 5:45 PM MT): eight takes, one a sheet of the regular

| take | the regular's sheet | bytes | md5 |
| --- | --- | --- | --- |
| t1_move.png | t3_move.png | 1529143 | a363f579c613a8ecc16502711a749820 |
| t1_idlehit.png | t2_idlehit.png | 1710673 | 469661045e223c2ba09af95f4070a33f |
| t1_arrival.png | t2_arrival.png | 1709100 | 321c4f0e74602521fd5b2d65c45205e8 |
| t1_windup.png | t2_windup.png | 1729886 | cf7d6b0c52e326da82e8d87a1e9f6ec8 |
| t1_strike.png | t3_strike.png | 1597597 | 56492e17db06009fa11979ac07f8c1b2 |
| t1_strikeend.png | t2_strike.png | 1657885 | 7cc4f6226842587f8d21d821b488d784 |
| t1_recovery.png | t2_recovery.png | 1802575 | ec5189edc0774204b752fdf111a20ec1 |
| t1_death.png | t1_death.png | 1413270 | fdf3d3a458e126b3ae522e2a1afc3a26 |

## The first cut (make.py, 5:51 PM MT): 23 keys, 4 fail the plan's first gate

MEASURED by the plan's own tool (ENEMIES-rosters.md l.23; the lines 34.6 and 10.0 are the tool's):
the pair gate fails on strike-1 (32.3), strike-2 (27.7), strike-3 (26.0) and death-2 (34.5); the other 19 keys
read 38.1 to 54.8. The floor gate holds on all 23 (73.5 to 79.1). Every key is as tall as the regular's key
within the bound (-3.7 to +2.9 percent).

THE 19 ARE NO PASS OF THE LOOK (floor reader 2). The regular is a dark body already; the three strike keys sit
almost on the regular's pixels (outline 1.2 to 2.5, the others 5.4 to 13.0), so a pass elsewhere may lean on a
figure's small shift and not on its darker gear. STATED, by my own read, not by the tool.

Two sheets are clipped at the sheet's right edge and their keys are NOT KEPT whatever the gates say: t1_death (the
fourth figure's buckler cut flat) and t1_recovery (the fourth figure's rim runs out).

## What a fresh eye would fault in round 1

- The face is pinker and warmer than the approved figure's through the round, most in the fourth idle-and-hit
  figure, the arrival row, the first and fourth figures of the strike's end.
- The third wind-up figure's cleaver haft is grey; the others' are brown.
- The second recovery figure's slung buckler reads as a second plate.
- The fourth wind-up figure's cleaver stands close under the sheet's top edge.
- The two clipped figures named above.

## The tally

After round 1: 8 made, 4 kept AS WORKING PICTURES (t1_move, t1_idlehit, t1_arrival, t1_windup: every key of the
four holds both gates and the height), 0 approved. If the blacker sheet of round 2 does not sit beside the walk,
the four come into question again.

## Round 2 (Dec 13, 2026, from 6:03 PM MT): one sheet at a time, the cut anew after each

The lead's word for this body (bod289a, 6:13 PM MT): it holds kept sheets, so the tripwire of 12 does not fall on it;
up to 16 takes in all, no more than three a clip; a clip with no kept sheet after its three stops and goes to the
lead with its best take.

The words of round 2 (make-prompts.py: DARK2, INK, CLEAVER, ROOM) ask the approved figure's OWN parts more strongly and
no gear it does not carry; no word asks a figure off the regular's pixels (the plan, ENEMIES-rosters.md l.23: the pose
stays locked to the first form).

| take | the regular's sheet | words added to the frame | bytes | md5 |
| --- | --- | --- | --- | --- |
| t2_strike.png (take 9) | t3_strike.png | SIZE, DARK2, INK | 1590616 | 10be370e28cd1f3d6c98160eebe1d6d9 |
| t2_strikeend.png (take 10) | t2_strike.png | SIZE, DARK2, INK, CLEAVER | 1610784 | 1f5d590558ae27c91baae39eb316375e |

MEASURED by the plan's tool, the cut made anew after each take (the line of the first gate is 34.6):

| key | round 1 | after take 9 | after take 10 |
| --- | --- | --- | --- |
| strike-1 | 32.3 FAIL | 38.2 PASS | 38.2 PASS |
| strike-2 | 27.7 FAIL | 32.8 FAIL | 32.8 FAIL |
| strike-3 | 26.0 FAIL | 26.0 FAIL | 33.7 FAIL |
| death-2 | 34.5 FAIL | 34.5 FAIL | 34.5 FAIL |

The 19 other keys read after each cut as they read in round 1. Take 9 and take 10 are MADE, NOT KEPT: a take is kept
as a working picture only when every key cut off it holds both gates and the height.

What a fresh eye would fault in the two takes: the face stays pink and warm; take 9's cleaver is a mid-grey slab
lighter than the gear round it (take 10's is dark with a pale edge, a shade lighter than the plates on its first and
third figures); the fourth figure's hem, and in take 10 its buckler's rim, are thinner than the others'.

The tally after take 10: 10 made, 4 kept AS WORKING PICTURES, 0 approved.

### Take 11, the death anew (the plan's first road for a dark first form)

A look of my own at where the pixels stay unchanged (a look script, no measure, it enters no gate) fell against the
guess that the head held the keys back: what stays unchanged is mostly the regular's DARK pixels, which a darker
tougher form cannot change by the tool's step. The plan names the road (ENEMIES-rosters.md l.23): a dark first form
`goes pale across broad body plates, hide, or cloth`. So take 11 asks the fur as the approved figure paints it,
charcoal grey with its paler strands, and the pale points at the knees broad (make-prompts.py: FUR, INK2, CHANGE2),
and ROOM, since round 1's death ran to the sheet's right edge. That the approved figure's fur is greyer and paler
than the regular's brown is STATED, my eye; no measure holds it.

| take | the regular's sheet | words added to the frame | bytes | md5 |
| --- | --- | --- | --- | --- |
| t2_death.png (take 11) | t1_death.png | CHANGE2; SIZE, DARK2, INK2, CLEAVER, ROOM | 1433618 | 1d3e466b1a041e45bed7b7b675def2c6 |

MEASURED by the plan's tool, the fourth cut:

| key | round 1 (t1_death.png) | after take 11 |
| --- | --- | --- |
| death-1 | 38.1 PASS | 34.6 PASS |
| death-2 | 34.5 FAIL | 38.5 PASS |
| death-3 | 45.0 PASS, off a figure cut by the sheet's edge | 32.0 FAIL |

The three figures are no smaller than the regular's (+2.5, +0.0 and +4.7 percent tall by the tool's print). All four
figures of take 11 stand whole inside the sheet (STATED, by eye). Take 11 is MADE, NOT KEPT: death-3 is red. A read
of two takes, STATED: the fur's words show no held lift; on the same poses one key fell 3.5 and one rose 4.0.

What a fresh eye would fault in take 11: the face pink and warm; the cleavers' faces a mid grey, not the plates'
charcoal; the third figure's buckler a little larger and nearer than the regular's; the fourth figure's hem thin.

The tally after take 11: 11 made, 4 kept AS WORKING PICTURES, 0 approved. Clips: strike 2 of 3, strike's end 2 of 3,
death 2 of 3, recovery 1 of 3.

### Take 12, the recovery anew (round 1's own words with ROOM alone)

Round 1's recovery held both gates on its three keys and ran to the sheet's right edge. Take 12 asks round 1's row
sign for sign with ROOM alone added (make-prompts.py: SIZE, DARK, ROOM).

| take | the regular's sheet | words added to the frame | bytes | md5 |
| --- | --- | --- | --- | --- |
| t2_recovery.png (take 12) | t2_recovery.png | SIZE, DARK, ROOM | 1672433 | cc50cc59ba8811806fccef56d871ba0b |

Take 12 is MADE, NOT KEPT, for two reasons. The first: its fourth figure's buckler stands on the sheet's right edge
with solid paint in the last column (STATED: a count of mine, and floor reader 2's own count of the same columns);
a clipped key is not kept whatever the gate says. ROOM did not move the row: the prompt holds every figure at its own
place, and THE REGULAR'S OWN SHEET (assets-src/body-la1-boar-raider/original/t2_recovery.png) ends on that edge with
its soft outline. That is a find, told to the keeper, and no cure is made here. The second: MEASURED by the plan's
tool, the fifth cut:

| key | round 1 (t1_recovery.png) | after take 12 |
| --- | --- | --- |
| recovery-1 | pair 39.7 PASS, outline 7.4 | pair 33.0 FAIL, outline 4.8 |
| recovery-2 | pair 40.6 PASS, outline 8.8 | pair 30.6 FAIL, outline 1.5 |
| recovery-3 | pair 46.4 PASS, outline 10.0 | pair 35.9 PASS, outline 3.1 |

After the fifth cut 5 of the 23 keys are red at the first gate: strike-2 32.8, strike-3 33.7, death-3 32.0,
recovery-1 33.0, recovery-2 30.6. The second gate and the height hold on all 23.

A reading of that print, STATED, a lean and not a law (floor reader 2 held it against the print): the closer a take
holds the regular's outline, the lower the first gate tends to read. Of the 12 keys whose outline figure is 7.1 or
more, 11 read 44.7 to 54.8 (the twelfth, death-1, 34.6); the 11 keys at 6.8 or less read 30.6 to 45.1, and 5 of them
fail. Take 12 is another picture than round 1's recovery, so its fall is not by the pose alone. What it means for
the four kept working sheets (outline 5.6 to 11.1): they hold the first gate in part by a looser drawing.

What a fresh eye would fault in take 12: the fourth figure's buckler on the edge; the face pink and pale.

The tally after take 12: 12 made, 4 kept AS WORKING PICTURES, 0 approved. Clips: strike 2 of 3, strike's end 2 of 3,
death 2 of 3, recovery 2 of 3. The four takes that are left are HELD: the question is with the lead (Dec 13, 2026).

## The approved pair by the plan's tool (a measure, no gate; Dec 13, 2026, 7:11 PM MT)

Run once, exit 0: the approved regular (EN1-1) against the approved tougher figure (EN7-1) on the land 1 floor, by
the plan's own tool. Its print: `PASS | pair_grey=46.0% | floor_sep=74.5% | outline_diff=4.9% | union=48.7% |
L_first=30.6 L_tough=27.6 L_floor=55.2`. It is ONE pair in one pose; it is no gate of this body, and what parts it
from the takes' keys is UNKNOWN.

## The head: a fault of this recipe's own words, in all 13 takes

make-prompts.py l.47 (KEEP) asks `his boar's head with its own skin, snout, ears, eyes and pale tusks, in their own
colours`: the REGULAR's head. The approved figure's head is muted grey-brown; every take's head is the regular's pale
pink one. Found Dec 13, 2026, 7:13 PM MT; told to the lead (bod293). The lead's word (bod294a (4)): l.47 stays a
named fault; his word on the head of the kept sheets comes with the result of the round. No take turned it.

## Three looks at the red keys (LOOKS, no measure, no gate; each script run once)

Scripts kept in scratch, read by floor reader 2 before their prints were used. One pose against others is not like
with like, and a grid of three by three is coarse.
- By thirds of the figure (top, middle, low), the changed share: the approved pair 41.6, 53.9, 33.0; the red keys'
  top third 28.3 to 38.1. If the whole top third rose to the approved pair's, the four standing red keys would read
  AT MOST 34.1 to 36.5, an upper bound and no forecast, where the line is 34.6: the head alone lifts them at best
  to about the line, and recovery-2 not to it.
- Darker and paler share of the overlap, and the mean lightness regular over tougher: the approved pair 30.2 darker,
  15.8 paler, 30.7 over 27.7; the kept keys move-1 34.2 and 19.8, windup-1 27.7 and 17.0; the red keys 12.9 to 20.8
  darker. The red keys are short of DARKER pixels. Strike-2's paler share lay in take 9's mid-grey cleaver.
- A map of the changed pixels: in the approved pair and the kept keys the arm, the plate, the torso, the buckler's
  face AND the legs and boots are darker; in the red keys the legs, the boots and much of the torso are unchanged.

## The working look of the lead's bod294a (Dec 13, 2026, 7:33 PM MT): one step darker, BY INTENT

Black gear a step darker than the approved crop, by intent: by the plan's tool the approved figure's mean lightness
reads 27.6, the kept keys' 25.2 (move-1) and 24.7 (windup-1), take 13's key 26.1 (gates.json; the pale head and the
hems lie in each mean). By lightness alone: no form and no colour of a part turned, the pose locked, no new gear;
one step, to where the kept keys stand. A WORKING LOOK and a debt for the look sample (pr247 (3)).

### Take 13, the strike's end anew (step one of bod291a and bod294a; made 7:44 PM MT)

The words: take 10's own row with BLACK3 for BLACK and INK3 for INK, nothing else turned: `Paint the black gear as
image 1 paints it but one clear step darker than image 1` and `The fur ... and the leather of his boots are one
clear step darker than image 1 paints them`. CLEAVER stays as it was: the blade is asked as dark as image 1's while
the plates go one step darker, so a blade paler than the plates in this take is that known thing, no new fault.
Model gpt_image_2_6_flare, named in the call; 16:9; transparent; passed in: the approved crop and the regular's
`t2_strike.png`. One call: `original/t3_strikeend.png`, 1536x1024, 1,629,307 B.

Strike-3 by the plan's tool, the clip's three takes (MEASURED, each off its own run's print; the line 34.6):
- the first take: pair 26.0, floor 79.1, outline 1.2, -0.7 percent tall, FAIL
- take 10: pair 33.7, floor 81.8, outline 6.0, -0.2 percent tall, FAIL
- take 13: pair 35.8, floor 77.6, outline 7.2, -1.9 percent tall, PASS

Said as read: by gates.json the key's mean lightness stands 26.1 against the regular's 26.3. Which pixels raised the
pair is UNKNOWN; the outline rose and the key is a little smaller. Nobody says it passed because it is darker. The
clip's weakness: it gives ONE key, and that key was the nearest to the line.

Floor reader 2's eye on the take beside the approved crop and the kept sheet `t1_windup.png` at their own pixels
(a look, 7:50 PM MT): the black gear reads as the approved figure's gear; it stands not visibly darker than the kept
sheet, about level, the fur of the legs a shade greyer if anything; the head is the regular's pale one.

KEPT AS A WORKING PICTURE (floor reader 2, 7:53 PM MT), not approved. After the sixth cut 4 of the 23 keys are red:
strike-2 32.8, death-3 32.0, recovery-1 33.0, recovery-2 30.6.

The tally after take 13: 13 made, 5 kept AS WORKING PICTURES, 0 approved, 3 held of 16 (bod289a).

### Take 14, the strike anew (step two of bod291a, row one; the file written 7:59:13 PM MT)

The words: take 13's own, byte for byte (the strike and the strike's end share one four-figure frame): BLACK3, DARK2,
INK3, CLEAVER. Model gpt_image_2_6_flare, named in the call; 16:9; transparent; passed in: the approved crop and the
regular's `t3_strike.png`. One call: `original/t3_strike.png`, 1536x1024, 1,601,060 B.

THE RULE OF KEEPING, written before the call: the take is kept only if BOTH its keys stand at or over 34.6 with the
floor measure and the height holding; else it is not kept and the clip is closed at three.

The strike by the plan's tool, the clip's three takes (MEASURED, each off its own run's print; strike-1, strike-2):
- the first take: pair 32.3 FAIL; pair 27.7 FAIL
- take 9: pair 38.2 PASS; pair 32.8 FAIL
- take 14: pair 42.3, floor 77.8, outline 4.9, -0.9 percent tall, PASS; pair 34.2, floor 77.3, outline 2.4,
  -0.5 percent tall, FAIL

Said as read: by gates.json the two keys' mean lightness stands 26.7 against the regular's 28.7 (strike-1) and 26.2
against 27.9 (strike-2). Which pixels moved the pairs is UNKNOWN.

Floor reader 2's eye on the take beside the approved crop and the kept sheet `t1_windup.png` at their own pixels
(a look, 8:02 PM MT): it reads as the approved figure's gear, level with the kept sheet, not visibly darker.

NOT KEPT (strike-2 stands 0.4 under the line; the line is not moved and the key is not called passed). The strike's
clip is CLOSED AT THREE with no kept sheet and went to the lead with its best take, take 14 (bod295, 8:09:53 PM MT).

The lead's word (bod295a, 8:11 PM MT): take 14's sheet LIES IN THE MAP for the strike as it lies, named NOT KEPT
wherever it is named (strike-1 42.3, strike-2 34.2 against 34.6); no run sets take 9's back. Strike-2 stays red, a
named debt for the look sample (pr247 (3)); no seventeenth take without a new word of the lead. THE HEAD stays as it
lies on the five kept sheets, on take 14 and on the two takes left, so the body stays one body: line 47 of the maker
stays a named fault and goes to the look sample beside the approved crop.

The tally after take 14: 14 made, 5 kept AS WORKING PICTURES, 0 approved, 2 left of 16 (bod289a).

### Take 15, the death anew (step two of bod291a, row two; the file written 8:22:40 PM MT)

The words: take 13's own with ROOM's two sentences behind them, as the death's second take (take 11) had ROOM:
BLACK3, DARK2, INK3, CLEAVER, ROOM. Model gpt_image_2_6_flare, named in the call; 16:9; transparent; passed in: the
approved crop and the regular's `t1_death.png`. One call: `original/t3_death.png`, 2172x724, 1,419,151 B. By floor
reader 2's own measure of the picture its paint ends 6 columns short of the right edge: no figure on an edge.

THE RULE OF KEEPING, written before the call: kept only if ALL THREE keys read PASS (at or over 34.6 with the floor
measure and the height holding).

The death by the plan's tool, the clip's three takes (MEASURED, each off its own run's print; death-1, death-2,
death-3):
- the first take: pair 38.1 PASS; pair 34.5 FAIL; pair 45.0 PASS
- take 11: pair 34.6 PASS; pair 38.5 PASS; pair 32.0 FAIL
- take 15: pair 34.4, floor 82.7, outline 6.1, +0.7 percent tall, FAIL; pair 41.6, floor 78.3, outline 6.3,
  -2.0 percent tall, PASS; pair 42.1, floor 75.5, outline 9.0, -0.6 percent tall, PASS

The lead's control in the same run (bod296a (3)) held: strike-1 42.3 and strike-2 34.2 read as before.

Said as read: by gates.json the keys' mean lightness stands 21.8 against the regular's 25.6 (death-1), 24.5 against
26.8 (death-2) and 24.9 against 25.9 (death-3). Which pixels moved the pairs is UNKNOWN.

Floor reader 2's eye on the take beside the approved crop and the kept sheet `t1_windup.png` at their own pixels
(a look, 8:28 PM MT): the gear reads as the approved figure's gear on all four figures and stands not visibly darker
than the kept sheet; the head is paler and pinker than the approved one, the named fault.

NOT KEPT (death-1 stands 0.2 under the line; the line is not moved and the key is not called passed). The death's
clip is CLOSED AT THREE with no kept sheet. By the lead's word (bod296a (4), 8:27 PM MT) the take's sheet LIES IN THE
MAP for the death as it lies after the eighth run, named NOT KEPT wherever it is named (death-1 34.4, death-2 41.6,
death-3 42.1 against 34.6); no run sets an older sheet back.

After the eighth cut 4 of the 23 keys are red: strike-2 34.2, death-1 34.4, recovery-1 33.0, recovery-2 30.6.

The tally after take 15: 15 made, 5 kept AS WORKING PICTURES, 0 approved, 1 left of 16 (bod289a).

### Take 16, the recovery anew (step two of bod291a, row three; the file written 8:34:31 PM MT): the body's last

The words: take 15's own, byte for byte (the death and the recovery share one four-figure frame): BLACK3, DARK2,
INK3, CLEAVER, ROOM, as the recovery's second take (take 12) had ROOM. Model gpt_image_2_6_flare, named in the call;
16:9; transparent; passed in: the approved crop and the regular's `t2_recovery.png`. One call:
`original/t3_recovery.png`, 1536x1024, 1,592,199 B.

THE RULE OF KEEPING, written before the call: kept only if ALL THREE keys read PASS (at or over 34.6 with the floor
measure and the height holding) AND the paint ends short of every edge by floor reader 2's measure.

The recovery by the plan's tool, the clip's three takes (MEASURED, each off its own run's print; recovery-1,
recovery-2, recovery-3):
- the first take: pair 39.7 PASS; pair 40.6 PASS; pair 46.4 PASS (not kept: it ran to the right edge)
- take 12: pair 33.0 FAIL; pair 30.6 FAIL; pair 35.9 PASS (and on the right edge: see THE EDGE below)
- take 16: pair 31.2, floor 79.9, outline 2.7, +0.5 percent tall, FAIL; pair 32.8, floor 78.4, outline 2.4,
  -0.3 percent tall, FAIL; pair 37.6, floor 77.3, outline 3.0, -1.4 percent tall, PASS

The lead's control in the same run (bod296a (3)) held: strike-1 42.3 and strike-2 34.2 read as before, and the
death's three keys as after the eighth run.

THE EDGE, MEASURED by floor reader 2 with his own script on the picture: the paint LIES ON THE RIGHT EDGE. The last
column holds 13 px of more than half cover (rows 499 to 511) and 92 px of any cover; left 11 clear columns, top 299
and bottom 277 clear rows. By his eye on grey it is the fourth figure's buckler.

ALL THREE takes of the recovery ran to the right edge, as the picture passed in does. MEASURED by floor reader 2
(6:54 PM MT): take 12's sheet holds in its last column 55 px of more than half cover and 64 of any; the regular's
own `t2_recovery.png`, image 2 of every call of this clip, lies on that edge itself (43 and 51). The words ROOM, in
takes 12 and 16, did not draw the fourth figure in. A sight for the next body's first words.

Said as read: by gates.json the keys' mean lightness stands 25.7 against the regular's 26.6 (recovery-1), 26.4
against 27.7 (recovery-2) and 26.5 against 28.9 (recovery-3). Which pixels moved the pairs is UNKNOWN.

No beside-file was made: floor reader 2's eye is asked before a take is kept (bod294a (2)(c)), and this one is not.

NOT KEPT, twice over (recovery-1 stands 3.4 and recovery-2 1.8 under the line; the paint lies on an edge). The line
is not moved and no key is called passed. The recovery's clip is CLOSED AT THREE with no kept sheet. By the lead's
word (bod296a (4), (5), 8:27 PM MT) the take's sheet LIES IN THE MAP for the recovery as it lies after the ninth run,
named NOT KEPT wherever it is named (recovery-1 31.2, recovery-2 32.8, recovery-3 37.6 against 34.6, and the edge);
no run sets an older sheet back.

## The body at 16 (bod289a, bod295a, bod296a (6)): it stops as it stands

The tally: 16 made of 16, 5 kept AS WORKING PICTURES (`t1_move.png`, `t1_idlehit.png`, `t1_arrival.png`,
`t1_windup.png`, `t3_strikeend.png`), 0 approved, 0 left. Nine runs of make.py; no tenth run and no seventeenth take
without a new word of the lead.

After the ninth cut 19 of the 23 keys pass and 4 are red against 34.6: strike-2 34.2 (take 14), death-1 34.4
(take 15), recovery-1 31.2 and recovery-2 32.8 (take 16). Three clips closed at three with no kept sheet: the strike,
the death, the recovery. The count went to the lead at 8:40:56 PM MT (bod299).

Debts named for the look sample (pr247 (3)): the four red keys; the head (line 47 of the maker) on all 16 takes; the
working look of bod294a above; the recovery's paint on the right edge in all three of its
takes, as on the regular's own sheet passed in.

What the red keys do to the checks, READ in the files and not run: `tests/world/bodies/tougher-painted.test.ts`
expects no key of gates.json under the line and stays red with them; it asks every frame's baked picture too, and
`baked/` is empty, for no bake was run. `assets-src/body-common/bake.py` does not read the pair measure. make.py
itself ends with exit 1 while a key is red.

## The sixteen takes and the map, by their sums (the lead's bod297a (2), Dec 13, 2026, 8:42 PM MT)

Each take lies in `original/`, bytes untouched, under the name it was asked by; sha256 and weight read by
sha256sum and stat at 8:45 PM MT. The number of a take is its row's place in `original/prompts.json`.

- take 1, `t1_move.png`, 1529143 B, 494a05e3afa3d75b196e845666e9e4222e59743544863951f46296574d77e421: KEPT AS A WORKING PICTURE, in the map
- take 2, `t1_idlehit.png`, 1710673 B, c7e2d3f5ff26b00a712f847bc14a42a168b4661477972a54f489248c0150e6dc: KEPT AS A WORKING PICTURE, in the map
- take 3, `t1_arrival.png`, 1709100 B, b876e0abfe98a5ba914601b49121d91ded96ae6cb2716e703772a3190925164e: KEPT AS A WORKING PICTURE, in the map
- take 4, `t1_windup.png`, 1729886 B, f2e2c68b29506441e77709daa08d95cbef0fd5115227786f93a7292662286603: KEPT AS A WORKING PICTURE, in the map
- take 5, `t1_strike.png`, 1597597 B, 53f11691e54272977c5e6e32e2df371d736b31224b8a4049e6389c2855a16009: not kept, not in the map
- take 6, `t1_strikeend.png`, 1657885 B, 1aa252643c23821dda98c68539466f402a7602f0b36869132fc792061cbf2b56: not kept, not in the map
- take 7, `t1_recovery.png`, 1802575 B, 3648b54510eb264f6260222605a5ac6de4fadc1418f8ffe7ccbad203449d52a5: not kept, not in the map
- take 8, `t1_death.png`, 1413270 B, c9ccbd24b88769c66a9202399caed302c875218ccf4413a334f68328627cdc3a: not kept, not in the map
- take 9, `t2_strike.png`, 1590616 B, 270d8cc2a463e62216fb36be0a23d2dc32b907f13aa637a653d5effac7606492: not kept, not in the map
- take 10, `t2_strikeend.png`, 1610784 B, 8b63bd3d8c1ac1d2f38b2b92ca99c854d89c0e9469fb17749756f27a648d61c2: not kept, not in the map
- take 11, `t2_death.png`, 1433618 B, 95917c47bd9daa1473c663af25fa2c538b64abae6f1f2515076ccd673b01b235: not kept, not in the map
- take 12, `t2_recovery.png`, 1672433 B, b117ea67fbda7dc161b9d4148a335631dcd099e47b22925af987df0dffa0e533: not kept, not in the map
- take 13, `t3_strikeend.png`, 1629307 B, 16eba0107969ff4102097661b8853a49bb15ec5cb8ac9c5a7d9bd65ea42d3ba6: KEPT AS A WORKING PICTURE, in the map
- take 14, `t3_strike.png`, 1601060 B, c3b6ce1f22a057850ce568a2a710aa1b43637ad4a072e986759655c5e1512860: NOT KEPT, lies in the map
- take 15, `t3_death.png`, 1419151 B, 98c21938ff8d770230a3324561173a8a4346f2fcb2733b326550a99bd14c1fa0: NOT KEPT, lies in the map
- take 16, `t3_recovery.png`, 1592199 B, 824004460f5722ed37a7a84e7f0645be992f1b5e9828e62c03191d38fa3a4bff: NOT KEPT, lies in the map

The map and what was read with it:
- `prompts.json` (in `original/`), 62533 B, 6da5a40b9366f23dd08882d9617aee79484efbeb77aa46ec95d5101f7758acf7
- `own.json`, 1772 B, 4507e922846ab0ea3d0cc50e0465c6a25aa7af6040e67c713e42e8b9cdc517f3
- `gates.json`, 10672 B, 25aead5563c8c3c6fa1d8e809cc466d14e83f5aa6d7ca2d6cfd737e47d8ba43e
