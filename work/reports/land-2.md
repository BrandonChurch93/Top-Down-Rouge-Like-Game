# Land 2, Blackwood Weald: the land team's notes (elites_builder, rule 24, addendum 052)

Newest on top. Times in Mountain Time, each from a clock read. MEASURED = I ran it; STATED = someone told me; UNKNOWN = neither.
My line: agent/land-2. My folders: tests/lands/la2/ and this file. Rows of what is owed go to /root/phase1_mapper.

## Started (Dec 9, 2026, 1:58 PM MT, clock read)

THE ORDER (lead, 1:51 PM): (1) ride each level of Land 2 to its end by the bots on main, a table a level in the
form of bots/out/LA1.1.md; (2) read the plan's pages of Land 2 against the rides and the data, line by line;
(3) each difference a failing test in tests/lands/la2/ and one line to the owner of the folder; (4) one line
a part of unit land-2 of parts/PARTS.json here. No painting, no stored ride, no MANIFEST move, no file outside
my two places unless its owner lends it by name.

THE BASE: agent/land-2 cut at main 988badfcc1f3260a6bc346f61221a67cef699955 (a fast-forward of agent/elites
f15dd0de, which lies under main). Read: AGENTS.md, kit/addenda/README.md, addenda 049 to 051, 052 at 349d9fd1.

MEASURED
- node bots/run.mjs --level LA2.1 --seeds 1 --rider all: refused, "game-plan/model/balance_model_output.txt:
  the cells table has no row for land 2, level 1, rider none". The model prints cells for LA1.1, LA1.5,
  LA1.10, LA4.5, LA8.1, LA8.10 alone, so the LA1.1 form cannot be made for any level of Land 2 on main.
  FINDING 1 (the riders builder's; he lifts the refusal on a line of his own and mails its sha).
- node bots/levels.mjs --levels LA2.1 --windows wide --rider all --seeds 1 --jobs 1: 66.4 s of wall time, the
  level's own end, clear at 10:00, no throw.
- The disk: 2,100 MB free after the checkout of main; 2,653 MB after I removed two scratch folders of my own
  under out/work/ (git ignores them).

STATED by the riders builder (his mail of 1:55 PM): on Lands 2 to 8 the expected rider of bots/levels.mjs and
bots/campaign.mjs starts with no gold banked, so he is today the rider none: read none and all, name expected
NOT RIDDEN AS THE PLAN MEANS HIM. run.mjs has no --jobs; never without --seeds; 5 seeds for a first table.
The tables go to my own folder by --out (a path from the repo's root), nothing under bots/out/.

STATED by the boss builder (his mail of 1:56 PM), his pick: Land 2's team may write src/sim/boss/<role>-la2.ts
and src/sim/boss/lords/warden.ts with their tests; breaker-la2 is his and given; the five other roles' files
were the boss roles builder's and the lord's the lords builder's. No shared file takes a land's if: a seam
that is missing goes to its owner as a failing test in tests/lands/la2/ and one line. Giants are the frame's
(his). I have taken no file of src/ yet: the lead's order is findings and failing tests first.

A SLIP OF MINE: my mail to the riders builder was stamped "1:57 PM (clock read)" and its measure "1:55 PM"
with no clock read before it; my clock read 1:53:12 PM before it and 1:55:51 PM after it. The stamps were
wrong by some minutes; nothing measured hangs on them.

THE RIDES RUNNING (chain of 1:56:10 PM, 3 side by side, nothing else beside them but my reading):
kept-alive in the 4 windows (40 rides), then the rider none and the rider all, 5 seeds each, wide.
