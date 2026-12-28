# Centre Leave descriptions on their buttons when the prompt widens (Y2838)

In the sideways phone layout, a seven-digit retained amount can require
another line where the crest cannot move up and the frame cannot move down.
The old bind widened the two explanations away from the gutter. This moved
their centres off the buttons even though the buttons stayed put.

## Change

In src/ui/binders/g2/prompt-lines.ts, keep the existing minimum End width
and frame extension. For blocked side-by-side descriptions only, centre
each box on its actual button. Search half-unit widths for the most room
Save can return to the gutter, capped by the End extension, without adding
a line or breaking an indivisible piece. The ordinary line breaker still
sets both explanations at full size. The first lines end in “Resume” and
“No” in these cases. No button, label, hit area or focus target moves.

At 150% under either warning, Save and End are 281 and 309 design units
wide, centred at 277 and 575, with 3 units between boxes. At 125% they are
234 and 257.5 wide, with 4.25 units between boxes under either warning and
6.25 without a warning. Storage refusal still hides the Save assurance;
another tab does not. No change to wording, amounts, save rules or the kit.

## Evidence

Ran only tests/ui/binders/g2-banner-room.test.ts and
tests/ui/binders/g2-prompt-lines.test.ts, once before and once after the
binder change. Before: 24 passed, 3 failed on the new centre and exact-box
checks. At 150% with storage refused and 9,999,999 retained, the composed
End explanation was 28.5 native pixels right of its button. At 125% with
another tab and 1,000,000 retained, the offsets were -23.25 for Save and
+23.25 for End.

After: the same 27 tests passed, none skipped. The checks cover all four
families and three text sizes, amounts around the seven-digit transition
through the maximum, centred boxes, full-size lines, panel fit, action
geometry and clearance from the warning and dimmed Pause head. This is
binder and composition evidence, not a built-page or full-suite retest.
