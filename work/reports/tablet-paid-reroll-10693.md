# Tablet: the first paid Reroll

The three replacement cards showed six New labels. The tools moved from two pairs outside the cards to a row in the middle, even without an early press. The fresh tap spent exactly one charge. The problem was how the same hand was drawn after payment.

## Reproduce

Run `node node_modules/.bin/vitest run tests/app/tablet-paid-reroll-10693.test.ts --maxWorkers=1 --no-file-parallelism --fsModuleCache=false` with Node 20.20.2 and Vitest 5.1.2. The test drives the app clock and touch listeners with the shared showcase seed, fresh in-memory saves and a submitted-scene sink. Use 1024 × 768 at 1×, Text 125%, full motion, flashing on and the 0.35 s input delay.

Compare an untouched deal with one where Reroll is held from entrance step 45 through rest and released. In both, press again at gate tick 649 and lift at 650. Follow swap and settle, inspect rest at 672 and 683, then hold the spent tool past the help threshold and lift.

## Decisions and evidence

- Before the repair, both routes lost the fitted layout. During swap the four tool x positions changed from 48.5, 132.5, 835.5 and 919.5 to 358, 442, 526 and 610. The ordinary face repeated the rim label inside the card.
- Reuse the first hand's measured fit only for a witnessed paid swap and its matching settle and rest. Keep the real motion and disabled controls. The strengthened test first failed during motion: a two-line limit rejected a replacement description. Allow a measured third line and use the spacing rule's minimum where needed, rather than special-casing an item.
- The next failure came during spent help. The real reason appeared, but cycling rays and pips invalidated the previous frame. For a matching disabled Reroll hold, check submitted geometry separately from paint freshness. Keep the live target checks, newly validated sheet, submission and lesson credit requirements.
- The same strengthened test then passed once (1/1, 16.98 s). Both routes matched. At rest each face had one rim New, no interior New and one filled pip out of five. All seven targets, the title, equipment and both lessons retained their positions. Holding showed the reason and help without moving the targets or lessons. Lifting restored the settled view without another action, charge or build change.

This covers the first three new, unheld replacements on that ride. It does not establish pixel appearance in a browser, other deals, other sizes or reduced motion. No gameplay data, input timing, save format or stored ride was changed. Existing stored rides were not replayed.
