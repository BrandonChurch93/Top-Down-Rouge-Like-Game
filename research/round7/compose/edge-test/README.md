# The edge test over the compose tool's own parts

Project Planner, 11:06 AM MT, Wed Dec 2, 2026 (clock read).

What this is: the list promised to the reference chat in Mail 31, point 8 (`research/round7/lead/mail/p196/mail31.body.txt`): the same test as painter_ab's, run over the pictures that the compose tool's `parts.json` named, kept beside his and not merged with it, as he asked. His test and its tables are the record: `references/drafts/round-7/kit/records/`, the files whose names begin `Rouge lite Game - Round 7 Kit - Edge Lines Outer Row And Column Test painter_ab`.

## The test

A line is caught when an outer row or column of a picture holds three runs of solid px or more and under 0.6 of the solid px of the next line inward. It is run three times, with solid read as alpha over 0, as alpha 128 or more, and as alpha 255.

## The list: `edge_lines.json`

MEASURED by Project Planner at 3:07 AM MT, Wed Dec 2, 2026 (the time of the file the list was first written to), over the 219 pictures that `parts.json` named then. The kit pictures were those of commit ccb7300f (the kit checkout stood there from 7:26 PM MT, Dec 1, by its own log); the three pictures the tool makes itself were those of the tool's folder.

| Solid is | Lines caught | Pictures |
|---|---|---|
| alpha over 0 | 50 | 37 |
| alpha 128 or more | 36 | 31 |
| alpha 255 | 55 | 45 |

The counts are MEASURED again from the list as it lies here, at 11:07 AM MT, Wed Dec 2, 2026 (clock read by the script that counted). In each row: the picture (a path in this repo), the side, the runs of solid px in the outer line, the solid px in the outer line, and the solid px in the next line inward. Every row keeps the rule: three runs or more, and the fourth number under 0.6 of the fifth (MEASURED: 0 rows break it). The paths were machine paths when the list was made and are written here as repo paths; nothing else was changed.

## What it does not say

- It is the state of the pictures at ccb7300f. Kit landings after it cleared lines (landing 25 names 22 outside lines of 18 pictures, STATED by its commit message). The test was not run again on the later pictures: UNKNOWN what it would catch today.
- An earlier figure of Project Planner's, 17 lines on 14 of 206 pictures, was withdrawn in Mail 30, point 5: it came from one line run by hand and not kept.
- Which caught line is a fault and which is the picture's own drawing is not judged here. painter_ab's table names the classes.
