# One New as each upright card arrives

Base: 4677843bf826e4666d302534f0b962833f999abe. On later hands the phone binder waited for an input-ready rest before checking whether the rank line repeated the rim tag. The stagger already has the incoming deal. Its visible faces need the same check before input opens.

In level_up.ts, phoneCaption now admits the ordinary upright entrance on later single hands, with three matching positions, no carried or fallback card, and no tool, focus, detail or pending choice. The existing fittedNewCaptions uses the moving rows in deal order, including the positions of hidden siblings. It hides only the duplicate rank New when the visible New badge fits. Owned rank changes, Found, Held, Mutation, input timing, lessons, gear and the HUD layers are not changed (037 rules 4, 6–7; 038; 056).

The new app test uses a fresh save, default run, clock drive and touch pointer events at 393 × 852, DPR 1, text 100%. It taps Ride and the first card (Knight's Lance), then steers with 21 moves and releases at the second hand. It reads rendered compositions, not an injected hand or a browser pixel capture. The stage, art and browser boundaries follow portrait-entrance-12720.

Before the edit the only assertion failure was the per-face label history. Censer, Iron Bulwark and Longbow each showed two New labels from steps 24, 29 and 34 respectively through 47, then one at rest. The same test after the edit counted one per visible face throughout and none before the first reveal. No seed override, reload or retry.

Plan values and single-threaded TypeScript passed. Separate stock Vitest runs: regression 1 failed before, 1 passed after; unchanged controls 17 passed (portrait-entrance-12720: 2, portrait-rest-12602: 3, hand-new-exit: 2, hand-caption-stage: 8, hand-clerestory-caption716-stage: 2). No marked failures, skips or todos. No data, replay or judged changes; no replay, production build or device check run here.
