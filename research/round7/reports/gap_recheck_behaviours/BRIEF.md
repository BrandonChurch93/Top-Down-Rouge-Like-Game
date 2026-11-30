# Way-out re-check: brief for each re-checker

You check one group of attack cards of the game Dusk Knight against a new width rule. You change nothing in the plan. You write only in your own folder. You report to `/root` when done.

## Where the plan is

The plan is a git repo at `/home/user/workspace/tdr_r6`. Its checkout is partial: read every file with
`git -C /home/user/workspace/tdr_r6 show "origin/main:<path>"` (for example `origin/main:game-plan/ENEMIES-elites.md`). Line numbers in your report are line numbers of that output. Do not write in that folder and do not run any git command that changes it.

## The rule you check against (lead ruling LR458, `/home/user/workspace/dk_decisions/round7/lead/g23/RULING-D.md`; read it first)

Units are L (the game's length unit). Numbers that matter:

- The rider is hurt when his hurt circle (radius 0.32 L, centred on his ground pivot) meets an attack's shape as the card gives it (the "card shape"). That does not change.
- Each damaging floor mark is PAINTED larger than its card shape: the card shape grown outward by 0.47 L on every side (holes and safe wedges shrink by the same 0.47 L). A Bolt line of width w is painted as a band w + 0.94 L wide.
- OLD rule: a way out had to be 1.25 L wide (`EscapeGap`, regular enemies and elites) or 1.5 L wide (`boss_safe_gap_L`, bosses), measured between card shapes.
- NEW rule: a way out counts only if the floor that is neither painted nor solid is at least 1.16 L wide across its tightest point. Measured between card shapes that is:
  - 2.1 L between two damage shapes;
  - 1.63 L between a damage shape and a solid (wall, pillar, ring wall, a body that blocks);
  - 1.16 L between two solids.
- A safe pocket the rider stands in (hollow centre, lee strip, wedge, gap in a ring) is measured the same way, across the pocket at the place the card tells the rider to stand or ride.
- Narrower gaps can still be ridden; they just do not count as the way out. So a card whose stated way out is narrower than the new width needs either a place where it is wide enough, or a change.
- Everything else stays: tell times, damage, reach, cooldowns, the 0.3 s reach margin of bosses, the rider's speed 4.0 L/s, `ClearancePad` 0.15 L, the rider's body circle 0.36 L against solids.

## What to do

1. Read your files whole. Find every attack (and every shared rule) where a way out depends on a width: any line that names `EscapeGap` or `boss_safe_gap_L`; any stated clear width, wedge, lane, corridor, hole, hollow centre, lee, gap in a ring or band, safe strip or pocket; any "Rider answer" (or the like) that tells the rider to go between two shapes or between a shape and a solid; any placement rule that spaces marks apart.
2. For each, work out by code (Python; save the script in your folder) the clear width between card shapes at the place the card names, and the unpainted width there (clear width less 0.94 L between two damage shapes, less 0.47 L against one solid). Where the width grows with distance (wedges between rays, gaps in a ring), give the distance at which it first reaches the new width and say whether that place is inside the attack's own length, on the floor, and reachable as the card describes.
3. Give each a verdict:
   - PASS: the way out the card names meets the new width at the place the card names.
   - SENTENCE: the attack leaves a way out that meets the new width, but not where the card's words say (for example the wedge is wide enough only from 3.0 L out, not 2.5 L; or the real way out is round the outside). Propose the corrected sentence, exact old words and exact new words.
   - CHANGE: no way out meets the new width as the card stands. Propose the smallest change that restores one the player can see and keeps the attack's character: prefer changing a spacing, an angle, a count of rays or a hole size over changing a tell time, damage or reach. Give exact old words and exact new words, the new numbers, and what else moves because of it (painted area, how far the shape reaches, whether it could now leave the floor or the screen, any other card or shared number that quotes the old figure).
   - NOT A WIDTH: the line names the gap but nothing about it depends on the number's size (say why in a few words).
4. Also list, separately, every sentence that only quotes the old numbers (1.25 L or 1.5 L as the gap's value, or arithmetic built on them, such as "more than 2x `boss_safe_gap_L`") so they can be corrected, with exact old and new words.
5. Do not judge anything else about the cards. Do not propose new attacks. Where a card is unclear, quote it and say UNKNOWN; do not guess.

## Labels

- MEASURED: you computed it with your saved script, or you read the line yourself (give file and line).
- STATED: the plan says it (file and line).
- PROPOSAL: your suggested change.
- UNKNOWN: not found or not decidable from the files.

## What to hand in

`REPORT.md` in your own folder, plain words, short sentences:

1. A table, one row per place found: file and line; attack or rule; what the card says (short quote); clear width between cards at the named place; unpainted width; verdict; proposal (old words -> new words) or note.
2. The list of sentences that only quote the old numbers.
3. Counts: how many PASS, SENTENCE, CHANGE, NOT A WIDTH, UNKNOWN.
4. What you could not check, and why.

Then send `/root` one message: your folder path, the four counts, and the one or two changes you think the lead most needs to look at. Do not paste the report into the message.
