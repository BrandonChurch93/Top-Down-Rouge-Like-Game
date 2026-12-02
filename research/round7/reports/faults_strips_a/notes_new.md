# faults_strips_a, second task: seven undiagnosed attack pictures (Nov 30, 2026, about 12:45 AM MT)

Pictures, prompts and records read from origin/main (05bf07f) into /tmp/fsa. Round 5 originals by clean_copy.py. Contact sheets here: n1.jpg (AT108-3), n2.jpg (AT111-1), n3.jpg (AT152-3, AT96-3), n4.jpg (close crops). One line each in faults_new.jsonl.

## Verdicts
- AT111-1_m4: PASS under LR226 (6) (5.20) and on every tick. Class A.
- AT111-1_m5: place passes (3.37), but two faults the run did not record: the helpers are four-legged beasts, not Battering Rammers (prompt said 'giant', no cut-out passed), and the halberd head is above the crest. Class C; the halberd line of the test is itself wrong.
- AT108-3_m5, m10: pass (6) as written (4.84, 3.59), yet the body is about 1.9 times the strip's size on a new floor painting. Class C.
- AT152-3_m2_c, m3_c, AT96-3_m4_c: by code, so (6) does not apply; each fails LR226 (2), all or nothing. Class C; next step is LR226 (3) with a painted-back take.

## Where LR226 (6) is weak (MEASURED)
- On plain grass the 25 px blur cannot tell one floor painting from another. AT108-3_m5 reads 4.84 against a control of 2.81 (two Round 5 moments of the same strip); unblurred it reads 25.2 against 10.6. A different painting at a wrong body size passes.
- As written, the reviewer's tick on camera, zoom and floor layout is asked only when the number is over 9. Proposal: ask the tick every time, and add a size line: torso length within 15% of the Round 5 moment.
- My masks were hand boxes (centre of the frame, old marks by colour), not mattes; blur was PIL GaussianBlur radius 25. A proper run with mattes may move the numbers by a point or so. Under LR229 (1) the line still needs its two proofs.

## Where entries or tests are wrong
- AT111-1: 'halberd head below the helm crest' contradicts 'halberd butt on the ground'. Right line: one hand, butt on the ground, banner top higher than the halberd head.
- AT108-3 line (3): body height cannot be compared between a perch with raised wings and a level dive. Use torso length.
- AT111-1 says 'two Rammers' without naming the cut-out to pass in.

## Not done
- The Battering Rammer's cut-out was not opened; 'wrong body' rests on the cards' words and Round 5 m5.
- No matte-based measurement; body sizes on AT108-3 are by eye on the sheet.
- Whether Round 5 AT62-3 m4 has bare floor under m3's lance: UNKNOWN.
- Whether the double dash under the glob in AT96-3 is old paint or a laid mark: UNKNOWN (the run calls it old).
