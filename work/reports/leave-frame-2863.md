# Leave frame regression · Y2863

The old prompt-over-head check treated a wider panel as a failure of vertical movement. The Leave binder now reserves horizontal room for the two captions on a sideways phone at 125% and 150%. Only the test expectation changes. The player sees the same build as Y2851; the existing PAGE A/B evidence covers that view. No new visual check or runtime change here.

## What the check measures

Start with the carried panel and buttons, not the result of binding. Measure Save at the sentence break and End with the wallet limit (9,999,999) at the break after the fifth word. This is a width reservation, not the player's collected or retained gold. Use the full text sizes and round each required width up to the half-unit grid. Reserve two measured spaces between the centred rectangles. Each pair of outward half-steps adds one unit to the gap; take the first sufficient pair, then preserve the file's outer inset by allowing for Save's overhang, rounded up per side.

The independent check against the plain display face at weight 700 gave these layout units. The last column is the expected panel, not either action.

| Text | Room | Save / End widths | Two spaces | Button shift per side | Frame extension per side | Panel x / width |
| --- | --- | --- | --- | --- | --- | --- |
| 125% | Calm | 244 / 257.5 | 8 | 3.5 | 3.5 | 155.5 / 541 |
| 125% | Storage or other tab | 244 / 257.5 | 8 | 4.5 | 5.5 | 155.5 / 541 |
| 150% | All three | 292.5 / 309 | 9.6 | 6.5 | 8 | 105 / 642 |

The coverage assertion requires exactly the six carried filenames to need positive room. The storage file contributes the original assurance even though a storage-aware sibling hides it after layout. The stock helper in this test supplies no sibling; this is not a new test of visibility. The other 282 panels must keep their original x and width. Every panel must keep its height, and every original vertical movement, head, seal, containment and design-foot check still runs against the original file.

As a negative control by arithmetic, a half-step less on each button leaves 7.25 or 9.25 units between the captions, below 8 or 9.6. Reverting to the carried frame, shifting one edge by half a unit, or adding an extra symmetric step misses the expected x or width by more than the unchanged tolerance. A vertical shift on any no-lap row still fails independently. No runtime perturbation was executed.

## Measured on 96a386175abec10a43da7027638d7d8aea0a8b07

- Before: the single original file passed three of four cases. Its only failure at 195:322 listed the six Leave panels, all with zero lap and zero movement. The old combined check accepted 216 of 222 no-lap rows.
- After: the same four cases passed. All 222 no-lap rows stayed on their rows, all 66 initial overlaps cleared (59 involved the word), and none of 288 prompts fell outside the window. The smallest remaining window clearance was 22.5 units, unchanged.
- Separate stock cross-check: g2-banner-room passed 20 and g2-prompt-lines passed 7. Across the three runs there were no skips, todos, marked failures, snapshots or unhandled errors. Direct exits were 1, 0, 0 respectively; the one, two and one adopted processes all exited zero.

Each invocation used the named files only, Vitest 5.1.2 with one worker, no file parallelism or filesystem module cache, and the stock default, JSON and as-marked reporters. Node 20.20.2 and npm 10.8.2 were pinned; npm warned about the Vitest engine range. No test clock, fixture, layout, text, data or runner changed. These results are not a full-suite, type-check, device or release verdict.
