# faults_strips_a: 19 terminal pictures of Group 3 (attack strips)

All 19 done, briefly. Files: `faults.jsonl` (one line per picture), contact sheets `g1.jpg` to `g6.jpg` (every take, side by side), `chk1.jpg` (Round 5 AT42-1 and AT8-4 sheets).

## Counts by class
A 7, B 4, C 7, D 1, E 0, F 0.

## Main causes
1. A place test on a pose reference (11 of 19: AT100-4 m8, AT116-1 m2 and m3, AT151-1 m3, AT162-3 m1 and m2, AT132-2 x2, and in part AT123/AT126). The strip is a pose reference and the card holds the places (LR95), yet the tests ask the generator to land a paw or heel within 20 to 60 px, often with no tolerance written. MEASURED from LANDED.json: the misses are 7, 21, 23 px on three of them.
2. The check was run without the marks, or stricter than the entry (6: AT123-1, AT126-1, AT132-2). STATED entry test: one reviewer ticks three lanes in order. STATED run test: three of three exact orders of five bare bodies. The lanes tell the order and code lays them. The same reader (knight_builder_b) missed on both AT123 and AT126.
3. One call asked for two things that fight (5: AT136-1 x4, AT133-1 m4). AT136-1: take 1 got the slab, take 2 got the pose (MEASURED by eye, g5.jpg). AT133-1: 'wedged upright as in m2 and m3' against 'no part above the head' (MEASURED by eye on the Round 5 sheet: m3's column stands above the head).

## The one change of method
Draw the body on a picture that already carries the card-size marks laid by code, then lay the marks again over the result; test the body's place against those marks with a tolerance in L (0.25 to 0.5 L), never against the old painted mark or a bare pixel count. AT116-1 was done this way and came within 7 px of passing. It would have avoided or passed 12 of the 19 (AT100-4 m8, AT116-1 x2, AT123-1 x2, AT126-1 x2, AT132-2 x2, AT151-1 m3, AT162-3 x2).

## Odd things
- AT136-1: the worse take is shown for the stone. Take 1 m2 and m3 were 1.06 and 0.93 (ceiling 0.891); take 2 fell to 0.18 to 0.42. STATED LANDED.json.
- AT162-3: the shown m1 (take 1) is at a smaller zoom than the shown m2 and m3 (take 2). MEASURED by eye.
- AT100-4 m8: the Round 5 m9 does not reach the lane's far end, so 'halfway between m7 and m9' has almost no length. MEASURED by eye only; not measured by code.
- AT96-2: pure tool setting; arithmetic in faults.jsonl.
- Proposed ruling needed for AT136-1: a rigid prop with a card size (the standing stone) may be placed by code at card size, like a mark. LR95 says code lays marks, never bodies; a stone is neither. UNKNOWN whether other strips have such props; not counted.

## Not done
- No by-code measurement of my own on AT116-1, AT132-2, AT151-1, AT162-3 (numbers are STATED from LANDED.json).
- AT156-2 m3 not opened at full size beside EN100-1.
- Blind replies (r6/blind/...) are not on this disk; not read.
- No competitor reading: every case here is a tool, test or method matter, not a design choice.
