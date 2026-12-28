# Y2850 · Leave captions on landscape phones

At large text, the two descriptions could read as one sentence across the
columns. In particular, widening End to avoid a warning took room from Save.
The first row became crowded while the second row had room to spare.

## Reversible layout choice

In `src/ui/binders/g2/prompt-lines.ts`, reserve two measured spaces between
the caption rectangles at 125% and 150%. Measure Save at the sentence break
and End at the wallet limit. Move both buttons with their captions by the
smallest sufficient symmetric half-unit steps. Keep each file's button size,
frame inset and vertical rules. Only a blocked amount gets the additional
width; a third line still fits on the unblocked 150% owner prompt.

This is a binder choice, not a change to the carried layouts or text. The
centres stay fixed across amounts, ownership and warnings. In layout units,
Save / End are 296.5 / 555.5 at 125% and 270.5 / 581.5 at 150%. The 100%
layout and stacked descriptions retain their prior geometry.

At the wallet limit, the composed landscape reference gave these gaps in
pixels. The last two columns measure the two rows with text on both sides.

| Text and state | Two spaces | Box gap | Row 1 | Row 2 |
| --- | ---: | ---: | ---: | ---: |
| 100%, owner or takeover | 19.2 | 24 | 290.94 | 133.79 |
| 125%, owner or takeover | 24 | 24.75 | 158.23 | 51.67 |
| 150%, owner | 28.8 | 59.25 | 244.41 | 300.53 |
| 150%, takeover | 28.8 | 30.75 | 190.48 | 62.61 |

When storage refuses a write, the assurance remains hidden. Its button
keeps its place. The tests compare button faces, labels, hits, focus data,
cancel, seal, frame and safe bounds across the amount cases.

## Focused checks

- `tests/ui/binders/g2-banner-room.test.ts`: RED2 19/20, green 20/20.
- `tests/ui/binders/g2-prompt-lines.test.ts`: RED2 5/7, green 7/7.

RED1 is retained but does not count. A new assertion incorrectly required
two lines even where a third fits vertically. The corrected check uses the
original box and measured need, retaining the two-line check for blocked
growth and checking the legal rise and hit positions for normal growth.
RED2 passed 24/27 before the binder edit. Only spacing, sentence break and
base geometry failed. The same 27 tests then passed, with no skips.

These are composition checks, not native browser pictures or full-project
checks. No data, billing, persistence or stored-ride code changed; that
scope is not proof of save behaviour. No real saved ride was used.
