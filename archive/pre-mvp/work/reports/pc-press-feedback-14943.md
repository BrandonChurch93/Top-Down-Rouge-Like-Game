# PC first-hand held feedback

On the first standard hand, a primary left mouse press now darkens only the
armed frame while the pointer is over that card. Fix `98604e9a` gives the
painter a copy with the kit's `pressed` state (brightness .88), not a new
position, timer or input path. The submitted page still owns hit testing,
receipts and flight. See `kit/02-SUBJECT.md:98`, LR239, LR491 and
`src/data/ui/styles.json:145–150`.

## Evidence

- The first launch could not find Git and collected nothing. The first
  collected RED (`20bd2b4e`, 12 failed, 3 passed) prescribed two bars.
  The corrected RED (`4086cb95`, 12 failed, 3 passed) instead checked the
  existing kit look. Only the held middle frame lacked that look.
- After the fix, unchanged `pc-press-feedback-14943` passed 15/15. The 12
  combinations of PC 100/125/150%, DPR 1/2 and full/reduced motion held
  for down plus 26 frames. Hit boxes, portrait, tick, card count and replay
  stayed fixed. Lift began choice at step 0, without pressed ink. Three
  controls checked right button, slide to another card, missed lift and cancel.
- Adjacent PC runs passed 40/40 and 45/46. At the first held sample,
  `pc-mouse-flight-13530` required the painted list to equal raw composition.
  Its sole reported difference was the intended frame state. The new check
  requires a unique unpressed source rim, exactly one pressed piece and
  strict equality of the entire list to a copy with that one change.
  Hover, hand two, flight, depth, identity and receipt checks are unchanged.
- Plan-value verification and single-threaded TypeScript no-emit passed.
  The final focused Vitest run passed **16/16**: the flight test (1) and
  held regression (15), no skips or retries. This was not a full-suite run.

## Ride and limits

PC150 Face recorded one pick per choice: Blight at position 1, gate 579
(W2), then Bell at position 0, gate 1378 (W3). The in-memory account added
`run.teach.first_card` and then `run.teach.first_card_tools` only after
their choices. No game data, save format, balance or replay contract changed.
These tests observe painter submissions and a memory save, not GPU pixels,
browser input or a persisted user ride.

To roll back the behavior and matching flight expectation, revert
`98604e9a`. That restores the known RED. To return the whole patch series
to baseline, revert the report, fix and both test commits newest first.
