# Reading a new card with the keyboard at Text 125%

On the first two tested PC level-ups, the three cards now show what each new item does without printing the full build details. Each keeps its name, artwork, number, kind, badges, five rank pips and partner portrait. The portrait has an EVO mark.

## What to try

Move between cards with the arrow keys. A single strip below the row names the focused card and shows its details. For Blight Curse, it explains the element, evolution partner and what Blight Veins does for the mount. For Troll's Heart, it shows both the health increase and healing rate. The other cards stay in place.

Tab to a tool and its help replaces the card reading. Shift+Tab back to the card to restore its details. The reading follows card focus, not the number being pressed. Choosing a card closes the strip before the first frame of the choice.

## What changed

The keyboard presentation in `src/app/hand-portico.ts` passes the already bound deal to `src/ui/binders/g2/hand-demand.ts`. The latter reserves the same space for every reading before consulting focus. It uses the game's own item data, words and width tables, including the mark from addendum 059. The extra lines belong to the strip under addendum 037, rules 2, 4 and 8. The existing lesson, tool help, flight, input rules and award logic remain with their original owners.

This is limited to the first two standard, unmodified three-card deals of new rank-one items with one partner each, on the dense non-touch PC keyboard layout at Text 125%. It does not change other layouts, pointer or controller presentation, redraws, held cards, upgrades or timing. A deal without the required hosts or measured room keeps its original presentation.

## What was checked

The focused check used 1280 × 720 at device scale 1.5, full motion, and two earned hands. The unchanged test first failed on extra face copy, missing partner marks, a first-hand New check on tool focus and missing individual readings. Its first run after the change passed. No existing test changed.

- Both initial draws had no strip. Once card focus settled, one named strip appeared. Real arrow movements reached all six cards. Both tool visits cleared the strip, showed help once and restored the card reading on return.
- All six effects fit within 539.5 backing pixels in one or two lines. The widest line measured 524.15. Each EVO mark measured 66.06 of 95. No extra face text was detected.
- The reading stayed closed on all 24 choice frames per hand. Digit 2 gave Blight Curse once in weapon slot 2 at simulation tick 555, input gate 585. Digit 1 gave Thunder Bell once in slot 3 at tick 1331, gate 1390.

The separate straight-through fractional-scale control used fewer inputs. At the same full-motion window its gate ticks were 577 and 1375. The row stayed horizontally centered to within half a backing pixel, with the first card starting at x 78 and the third ending at 1841.5. The first hand showed the card lesson during entry, both lessons at rest and while held, and neither during choice. The second showed neither. Each flight ended on step 23 at the same 60 × 60 box as the first combat frame.

The plan-value check and full TypeScript check passed. Native Vitest passed one focused case in `pc-demand-13857.test.ts` and 13 separate controls: six in `pc-fraction-13766.test.ts`, one in `pc-dense-hand-13707.test.ts` and six in `pc-125-mouse-13704.test.ts`. None were skipped, pending, expected failures or marked exceptions. These are submitted-frame checks on trial c92bc8b2, not a browser capture, physical-device test or claim about every possible deal.
