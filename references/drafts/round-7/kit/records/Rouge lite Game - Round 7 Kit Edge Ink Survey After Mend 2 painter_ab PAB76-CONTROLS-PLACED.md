# PAB76 controls, placed and written down before the run (painter_ab), at 8:35:48 AM MT, Wed Dec 2 2026

Rule as run (root's starting form, unchanged): a line is LISTED when its ink (alpha > 0) is in 8 runs or more, its mean run (ink px / runs) is 8 px or shorter, and the next line inward holds at least twice its ink.
Runs are 1-D runs of consecutive ink px along the line.

The controls, with the result each must give:
- C1. redraw/card.frame.gold.frame.png, the top line at depth 0: must be listed.
- C2. The same file, the top line at depth 1: must not be listed.
- C3. A clean copy, CTRL-A: a copy of redraw/card.frame.gold.frame.png with row 0 made fully clear (RGBA 0,0,0,0), saved under pab76/controls/. Its top line at depth 0 must not be listed. It is the "untouched copy": no plant on it.
- C4. A planted copy, CTRL-B: CTRL-A with 12 runs of 3 ink px planted on row 0, at x = 100, 180, ... 980. Each planted px takes the RGBA of row 1 at the same x, with alpha set to 255. Its top line at depth 0 must be listed.

If any control fails, the rule is not proved. The run is then kept with _NOT-PROVED-<why>, and root is told what failed.
