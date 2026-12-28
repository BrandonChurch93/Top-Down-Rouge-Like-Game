# PC100: the first deal at a one-pixel remainder

On a83ac1913eeb1b878561d59b31180264da186c5f, adding one pixel to either axis cost the settled keyboard hand both rows of gear and repeated New on every face. The two lessons were there throughout. A zero-alpha entrance sample would miss the repeated words.

## Why here

The full-block predicate is a valid guarantee that the hand and pinned HUD share coordinates. But the extra pixel can shift the centred block by one pixel while leaving the wave at the top left. Losing that guarantee stopped both ordinaryFirstGear and the smaller-PC caption pass; H10 had already retired the colliding strip. Neither the global window rule nor the lesson policy should change for this.

For this case only, ordinaryFirstGear can try a private candidate on a computer with no insets, DPR 1, scale from half to below one and at most one device pixel of unused extent per axis. This is a total, not a per-edge tolerance. Require the resident ordinary pick, presenter, first hand, first operation, keys, 100% text, settled input-ready cards, starter build and both due plates. Leave the exact route intact. No new allowance for a question, armed tool, redraw, entrance, Guild, Balcony or another hand.

Reuse the actual bound wave, including the starter and its pip, rather than drawing another strip. Require twelve distinct visible top-left slot homes from weapon and relic places 1 through 6. Check pinnedRect containment and preserve the existing gap: expand the design-space exclusion toward the near edges by the greater of the blockRect displacement and the far-pin displacement, converted back to design units. That covers the original and displaced positions in the recursive clearance check. Never shift a target.

Only on that candidate, fitOpeningRims uses the existing word, tag, clip and projected safe-box checks. Each successful row replacement hides only the redundant rank word. If even one original row remains, discard the whole candidate, including any fitted rows and both borrowed rows of gear. This keeps the two corrections together without making firstComputerCaption more permissive elsewhere. The design follows LR515 and 037:4,6; UI2-1 and UI3-1 informed the slot rows and card rims, not a new layout or asset.

## Reproduction and result

New test first, then identical bytes (SHA256 a20c5e7a2b8680349a56c38609a25fb24e29be4860a06da9418c754673982604). Run the natural Core ride from title with keyboard, seed 20261215, no steering or injected deal. In the six positive cases the first eligible rest was G825/T804, not an assumed fixed tick. Iron Bulwark, Knight Lance and relic_fletching were new. Entrance step zero logged zero positive-alpha New words. Counts below are composed items, not browser pixels.

| Window | Block origin | Before: New / slots / lessons | After |
| --- | --- | --- | --- |
| 960×540 and 1280×720 | 0,0 | 3 / 12 / 2 | 3 / 12 / 2 |
| 961×540 and 1281×720 | 1,0 | 6 / 0 / 2 | 3 / 12 / 2 |
| 960×541 and 1280×721 | 0,1 | 6 / 0 / 2 | 3 / 12 / 2 |

RED failed only the four neighbors: zero occupied wave homes, no Greatsword art or filled pip after the shade, and six visible New words. GREEN verifies all twelve actual pinned homes after the shade, starter art and one filled pip, safe and clip containment, separation from targets and lesson plates, one uncovered New in each rim and one line of each lesson. All control IDs, enabled/unseen flags, drawn boxes and hits match the detached stock binding; the seven visible card/tool hits equal their drawn boxes.

Nine whole-page comparisons to detached stock passed before and after: 944×531, 962×540, 960×542, 980×540, 1024×540, 961×540 with left inset 1, 1921×1080 at DPR 2, 961×540 at 125% and 960×541 at 150%. A stock match does not mean the larger text or wider gutters now have the same labels, lessons or gear as the six positive cases.

## Checks

Node 20.20.2, fresh locked install, stock Vitest single worker, no file parallelism or filesystem module cache, complete named files, no filters or retries. Native paths and assertion names checked; no marked, skipped, todo or timed-out cases. Only RED had stderr, the expected assertion failures. Native result JSON SHA256:

- RED pc-first-fit-11571: 11 passed, 4 failed, exit 1, a57fbfe3a015cd8b90deac1adcd642cd9df7c5675cd8a84b91ebe36c8be6a171.
- GREEN pc-first-fit-11571: 15 passed, exit 0, 7bb0f4db669f6150048defece8b62625a886f1cf4d5304e110a572fb6c58ab02.
- pc-first-gear-9680 and pc-live-new-9681: 4 and 5 passed, exit 0, 337aa14f41c8b54cf7cc044513ce0a53916d76c95e773c11d9ecc82682dfc480.
- Separate hand-wide-earned-detail: 83 passed, exit 0, 7d26fafb8130ad04268de354efc583b6238ed62be86e03a5a3fa1d4307bf5f16.

Plan-values check exited 0, 336 bytes, SHA256 450833f39f0d81eeb97d2b0d8df4896b84e8b7823134029d8960f256021b4725. Full TypeScript noEmit singleThreaded exited 0, both streams empty.

## Limits and existing rides

The change only selects presentation elements. It writes no simulation, save, replay, random stream, input or lesson-credit data. No migration is expected. An existing ride reaching the same eligible presentation can show the corrected rows and labels; replay or resume paths lacking the live presenter conditions retain stock. No dedicated saved-ride round trip or replay comparison at the new sizes was run. This tests binding and composition at discrete windows, not every seed, a live resize, GPU occlusion, submitted lesson credit, browser startup or a production build.
