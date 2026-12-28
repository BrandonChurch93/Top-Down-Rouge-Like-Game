# Phone Banish: keep the element pill still

Base: `46c1a343379d63819488b8359affcff3ec78beb0`, T5768 selection. The unchanged
`tests/app/prompt-shade-whole.test.ts` went from 7/9 to 9/9. Both original
failures were on the first road at 150% text: Banish over Level Up, card:0,
Knight's Lance. Nothing unexpected crossed the shade. The Holy label stayed
still, but its backing lost one pixel at each end:

| Phone | Before opening (x, y, width, height) | Under Banish before repair |
| --- | --- | --- |
| Upright | 867, 546.5, 177, 92 | 867, 547.5, 177, 90 |
| Sideways | 930, 249.5, 177, 92 | 930, 250.5, 177, 90 |

The binder keeps the hand, but the composer passes the prompt's screen ID.
In `src/ui/strip-words.ts`, the one-row tail clearance in `capsOnPlates`
now accepts `banish_confirm` as well as `level_up`. All geometric conditions
remain intact. Across 48 Banish layouts, all 100 pale pills precede the
panel shade. No layout, control, hitbox, test, table or golden changed.

## Checks

- Prompt: 9/9 in 14,494 ms. Each of four windows completed seven roads at
  three scales. Both phones reached the live-control assertion and all six
  later roads at 150%. The counter advances only after that assertion.
- UI: 40/40 in 18,621 ms: element-pill-clear-of-tags 14, element-pill-fits
  13, hand-card-foot 13. Neither run marked or omitted any selected test.
- Plan values check passed (336 bytes). TypeScript 7.0.2 no-emit,
  single-threaded check passed with both streams empty.
- NOT RUN: `tests/ui/caps-on-plates.test.ts`. Pillow unavailable. Owed on
  a full selection with Pillow and the image codecs available.
- NOT RUN: `tests/world/sheets/kit-base-when.test.ts`. The sparse selection
  excludes `assets-src/ui-kit/BASE-TABLE.md`. Owed with the full selection.

These are composition and static checks, not browser or device evidence.
Prompt result JSON SHA256: `efadc4231162dc0021a68c7118cae7be7bbfc4870d44b56efb7554ca022905b0`.
UI result JSON SHA256: `c08842ddac7779175ae230fb5adafdda7d33566f1988d00745fc918382d57e41`.

Undo: remove the Banish comment and the added `|| kit.screen === 'banish_confirm'`
at the original line 2076. This returns source blob
`3855e61a2e4222590aedbfc6e95f89355d1b63d5` to
`037f09939b9d976fbd6064a092ddc980019e424b`.
