# Addendum 053: a reserve the rules let go is told in one line

Dec 11, 2026, 9:02 PM MT. Written by the lead (the Builder, the build chat: addendum 026, point 2 (g)).

One topic: what the player is told when the rules themselves let go the item he kept with Hold. The exact rules say that a reserve which is no longer legal is released, its charge given back, and the player shown why. The game as built on `main` releases it and gives the charge back, and shows nothing: the kept card is simply not there on the next hand. This addendum lays the one line of words that says why, and says when and where it stands. It changes no rule of the cards, no charge, no draw, no setting and no number of a ride.

## The words

One row, new, in the form of `game-plan/GAME-PLAN-text.md`. The data builder lays the where-file's row for this heading and his reader takes the row from this table, so that no letter of it is typed in code.

| Key | Text | Status | Room | Fills |
|---|---|---|---|---|
| `run.card.hold_released` | `{item} is no longer a choice. Hold charge returned.` | PROPOSAL (the lead's ruling of Dec 11, 2026, 7:44 PM MT; addendum 053, rule 2) | 340/11/2 | The reason shown on the Level up hand that opens after the rules let go a reserve of Hold that was no longer legal (exact rules C3). `{item}` is the item let go, by the name its card bears. Longest: `{item}` `Black and white dye, quartered`. Two sentences, each with its full stop, as the text file's other prompt bodies have it |

The Room is the room of a tool's own reason (`run.card.tool_dim_hold` and its three sisters, lines 167 to 171 of the text file: 340/11/2), since the line stands in a tool's reason's place (rule 3). By the text file's own first gate (its section 1: characters a line = floor(0.95 x width / (size x k)), k 0.52 for mixed case) that room holds 56 characters a line. With the longest name the line is 75 characters and wraps to two lines, 53 and 21: it passes with both lines used. Computed by the cards builder and, apart, by the data builder (STATED by both, Dec 11, 2026), and once more by the lead at this writing. The gate is the first and not the last (the text file's line 30: the build measures real widths): the real typefaces are NOT MEASURED, and the screen's test measures them in the four windows, red first.

## The fact

- The plan's rule, `game-plan/GAME-PLAN-exact-rules.md`, line 37 (C3): "Validate after each committed change and just before that hand opens. If no longer legal, release and refund the charge, show why, and draw normally."
- As built on `main` (READ by the lead at `e6621f0f`: `checkHold` of `src/sim/cards/index.ts`, lines 42 to 49): the reserve is taken off and the charge comes back, and no event is sent, so no screen can show why. Kept as the keeper's row O3218.
- The text file holds no line for it: its rows of Hold are the badge `run.card.badge_held` and the dim reason `run.card.tool_dim_hold`.
- The lead's ruling of Dec 11, 2026, 7:44 PM MT (mails to floor reader 7, the keeper and the cards builder): the key and the words of the row above, a PROPOSAL; the event is the cards builder's; the screen's failing test follows the event.
- The row was first written into the plan's text file on the lead's order and taken out again by a plain revert: with it the check of the data (`node pipeline/data.mjs --check`) went exit 1, the plan's file being held at the plan's own commit (STATED by the data builder, Dec 11, 2026, 8:26 PM MT). No builder edits the planning record; a line of words the plan does not give is laid in an addendum (`pipeline/README.md`, "The words an addendum lays"). That order of the lead's was a fault of the lead's; this addendum is its mend.

## The rules

1. The event. When the rules let go a reserve because it is no longer legal (C3: after a committed change, or just before the following hand opens), they send one event, once for each release, in the step the reserve is taken off: the item let go and the Hold charges as the refund leaves them. No state is added and no draw is made for it.
2. The words. `run.card.hold_released`, as the row above has it, the blank filled with the name of the item let go.
3. Where and how long. The line stands on the first Level up hand that opens after the release, from its opening until a tool's own line takes its place or the hand closes. Its place is the place of a tool's reason (LR350 as LR493 and LR489 changed it; `game-plan/SCREENS-run.md`, line 1049): at the Hold tool, in the helper's place where the tool helper lines are drawn, and in the `tooltip` part where they are not. The screen's owner picks inside that. Where no hand opens after a release, nothing is shown.
4. Not for his own deed. Where the player himself picks the very item he kept (C3: "the player took the card instead of saving it") or banishes it, no event is sent and no line is shown: he knows why. The rule's "show why" is of the reserve that is "no longer legal" alone.
5. One at most. The rules keep at most one reserve (C3), so a hand shows at most one such line.
6. Nothing else moves. The release, the refund, the draw of the hand and every stored ride stay as they are; the event is read by the screen alone.

## What is UNKNOWN

- The real widths of the line in the four windows at the three Text sizes. The first gate passes (above); the screen's test says the rest.
- Whether a stored ride moves. STATED by the cards builder on his own head, Dec 11, 2026: 23 of 23 stored rides equal at every checkpoint. The landing's own trial says it for the round.
- Whether Brandon wants other words. The row is a PROPOSAL; his eye at play says it.
