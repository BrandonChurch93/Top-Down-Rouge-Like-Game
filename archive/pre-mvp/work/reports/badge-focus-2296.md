# Level Up: what stands over the focus ring

Phase 2, Y2296. Test-only change from Y2248 `060e35e883465b0211e45a831d3d13037ffd6c31`. No production, data, assets or stored rides change.

STATED by the lead: Y8560, original card-fit blob `670b3625322f769c6da240a62741f25be3376862`, failed at line 194 on wide, iPad and upright phone. Sideways passed. The original test expected no button to have any child crossing its edge.

PICK: retain the card tests and check exactly which tool parts cross. Addendum 037:5 gives each tool a count, or the actual XP for Skip. Addendum 038:3 measures to those badges. In `src/ui/binders/level_up.ts`, `roundTools` puts counts on the upper right rim and centres Skip's payout across one tool pitch. The dimensions in `src/ui/lay-hand.inputs.json` put a count just beyond the computer control, not beyond the two larger rims. The helper's first sideways hand still uses the carried rail (057:4); this is not a verdict on the generated layout.

| First hand, default Text | Reroll, Hold and Banish | Skip |
| --- | --- | --- |
| Wide | Count backing and figure over the right edge | Wide backing and XP over both sides |
| iPad and upright phone | Backing and figure inside | Wide backing and XP over both sides |
| Sideways phone | Label with charges inside | Label and payout inside |

The screen first draws the pieces. `src/ui/compose.ts` collects only a control's own children overlapping its drawn box and reaching at least a pixel beyond it. `src/app/game.ts` hands that list to `Painter.show` in `src/ui/paint.ts` to redraw after the ring. The test locates the visible parts independently, checks the values against the ride's charges and C5 payout with the text key from GAME-PLAN-text line 162, checks both rectangles, and requires the original items exactly once in paint order or an empty list where nothing crosses. No artwork, browser or visual-quality judgement.

MEASURED: one offline Vitest slice, four files, 49 ordinary passes. No marks, skips, todos, failures or stderr. The control checks cover the four showcase windows at the first hand's default Text size; the unchanged card-fit checks still cover all families and Text sizes.

- `tests/app/card-fit.test.ts`: 29
- `tests/app/hand-tool-values.test.ts`: 2
- `tests/app/focus-ring.test.ts`: 5
- `tests/ui/hand-tools-stage.test.ts`: 13

The native run exited 0 in 57.3166 seconds. Report SHA256: `91a7fe1ddba6d57bbf42ac7cb566222fee50d278b52f5b64e8d3087c55541567`. No whole-suite result is claimed.
