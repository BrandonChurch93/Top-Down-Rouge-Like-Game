# Level Up: card detail and the four tools

STATED first red: Y8552, `tests/ui/binders/hand-strip.test.ts:138`, A CARD IN FOCUS. On the computer at Text 150, four tool parents gained `hidden`. The test puts a synthetic hint and strip below real bound cards. That overlap is not evidence of a live layout fault.

Pick: exclude `isTool(el)` from D29's bare-line check. In `level_up.ts`, `roundTools` moves the painted pieces onto children and removes the parent's part. A parent can still carry words and fit inside the strip, but it is a button, not the hint. Card detail replaces the hint and leaves Reroll, Hold, Banish and Skip as bound, including dimmed or hidden states (037 rules 4, 5, 8; 038 rules 3, 7). No geometry, focus, press, projection or test edits.

MEASURED on Y2248 plus this source edit: stock Vitest once, 9 files, 298 passed, zero marked, skipped, todo or failed. The card-focus assertion passed. The strip test logged 36 strips across 12 files. Coverage: UI binders hand-strip, hand-detail and first-hand-lesson; UI hand-strip-room, level-strip-line, hand-tools-stage and hand-lesson-stage; app first-hand-lesson and tools-lesson-entrance-only.

Data set `0b511210bc4c021f6b069749c3f6e4e5be0a366255f32267ab5f7ac1630ef53a` unchanged. No stored ride moved or was regenerated. UNKNOWN: live appearance and play. Integrated checks and the player sheet remain with the lead; no build, browser, art judgment or replay sweep here.
