# Rouge lite Game: K06 take 2, edited thin frame and comparison-only heavy frame

MEASURED: The thin edit fixes take 1's r5 bottom and frozen top, but the left now fails in both cuts: 11/29 = 0.379 against 10.000. In r5 its bottom rises from 1.034 to 22.100. R5 removes all 64 frozen bright fringe hits on take 2 (take 1 r5 retained one), and neither piece has dark fringe or confirmed OCR. Both hollow middles pass.

| R5 piece, T/B/L/R | Depth px | Plain span px | Ratios |
|---|---|---|---|
| Left thin, edited | 29/30/29/29 | 663/663/11/661 | 22.862/22.100/0.379/22.793 |
| Right heavy, comparison only | 41/43/40/40 | 642/642/602/607 | 15.659/14.930/15.050/15.175 |

MEASURED: Thin left stops at raw y459 and y471 on three-column 2.551% alpha mismatch against 2.500%, with pooled tone only 0.635/0.434 dE. The central left interval has 120 columns over the alpha line and none over tone; all stock mark probes report zero isolated marks. At those two stops the left inner-edge sample at raw x104 is alpha 128 and 129; between them, at y465, it is 125 frozen and removed in r5. The outer-edge sample at x75 is below 128 at all three rows. The cutter is reacting to the left blended inner edge straddling its binary threshold, not a tone patch or the other blended edge at x766 on the right. The holder’s raw rail straightness check and the keyed alpha test use different masks; the cutter failure stands.

STATED: The heavy border stands at take 1. MEASURED: 60,650 of 114,377 of its take-1 paint pixels (53.03%) change by more than 12 in at least one RGB channel at the same raw coordinates. It still clears all four stock runs in both cuts (r5 minimum 14.930 against 9.250), has no fringe in either cut, and the r5 top-left endpoint estimate is 58 px rather than take 1's 232 px outlier. Both take-2 pieces emit eight diagnostic slices; painted corner acceptance remains UNKNOWN.

MEASURED: Default 8 pt Way 4 phone peak for the thin frame drops from 22.532 to 18.107 dE; computer rises from 52.042 to 55.685 with two incomplete joins. The comparison-only heavy frame's phone peak is 16.533 vs 16.366; computer has four incomplete joins vs two. No join pass is claimed. The raw stays 1672×941. Frozen thin shifts 1 px left, and the heavy bottom moves up 1 px. Key changes from (251,3,250) to (251,4,251), spread 2.00 against 4.00, frame p99 10 against 12, two pieces.
