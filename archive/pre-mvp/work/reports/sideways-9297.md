# First live landscape hand at 150% Text

The real 852 × 393 touch ride at 1× with no insets laid the heading at x = 714 instead of 426. Its right rail also left no combat readouts and only eight of the expected eighteen painted marks in the combat equipment boxes. The regression at bd19f3503 measured the composed page against a separately bound wave HUD. At the first rest, none of the sixteen expected combat marks appeared before the shade.

## Decisions

- Followed kit addenda 037, 038 and 057. The layout went up separately at 1c6171128 before the borrowed HUD was turned on. The approved UI3-1 groups a centered heading, offers and tools in that order. The new path shares the measured large landscape table rather than repairing the rail or changing an authored layout.
- Keep the current text sizes, reserve the native equipment and Pause bounds, and balance the card lane between lesson ink and tool counts. Check the attack line tails at the actual pixel scale. If the current offers, grips, caption or detail pockets do not fit, keep the original binding rather than publishing a partial page.
- Keep the pick instruction on the same framed backing. A floating instruction shifted down under the confirmation panel. Center the bound panel and its contents together instead of leaving it centered on the former rail's remaining area: its edge otherwise put a nineteenth mark over the equipment. The full-window question shade stays fixed.
- Bind the wave strip on a clone. The experience bar, current level, health, gold, kills and inert Pause are below the play shade; the twelve combat slots and their marks are above it. The clock is absent. The question covers that same hand with only Cancel and confirmation enabled.

## Verification and scope

The single-worker focused run passed all three cases (live 150%, live and driven 125%) in 2.80 s. The entire first-hand-lesson-windows file passed 102/102 in 18.54 s. The single-threaded no-emit TypeScript check passed in 36.205 s. Node 20.20.2 and npm 10.8.2 were private and stock; npm reported the Vitest 5.1.2 engine warning.

No stored ride changes. This is a presenter projection, not a new input or simulation step. The test follows arming Banish, opening and tapping the same offer again, the question, and Cancel. Prior replay inputs stay intact; the only appended inputs are the existing Banish and Cancel. The tick, build, charges, card statistics, loan and offers stay fixed. Driven mode, other sizes and the 3× reference keep their existing entry paths.

These are composition and type checks, not a visual verdict. The first still for the experience bar and the entrance light review under 057 remain separate. No browser, production build or deployment was run here.
