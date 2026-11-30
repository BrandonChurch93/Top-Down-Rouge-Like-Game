# Rouge lite Game: K03B take 1, node badge and timer flourish

MEASURED: The raw and holder hashes agree. Painted order fixes identities: left is node badge, right is timer flourish. The frozen cutter reads key (252,3,250), corner spread 3, outer-frame p99 10, two separate components with no specks, 280 px between them, and a minimum margin of 322 px. The left and right margins, 322 and 328, miss the prompt's 340 px; neither piece touches the canvas. There are zero exact grey samples or samples within 12 in all three channels of (128,128,128).

The returned frame is 1602×981 versus the stated 1672×941 guide. In native returned coordinates, the half-open boxes are [322,351,574,608] for the badge, [854,360,1274,601] for the flourish. In the guide frame these are [336.07,336.69,599.08,583.21] and [891.32,345.32,1329.67,576.49]. The guide intents were [396,350,636,590] and [908,362,1276,578]; the overlay was not handed over, so the comparison is to the holder's stated layout boxes. In native pixels the badge is about 2% taller than wide. Neither alpha-128 mask has a closed hole in either cut.

| Painted piece | Frozen size | R5 size | Bright / dark fringe, r4 → r5 | Frozen / r5 OCR hits |
|---|---:|---:|---|---:|
| Node badge | 252×257 | 251×255 | 0/0 → 0/0 | 0/0 |
| Timer flourish | 420×241 | 419×240 | 20/2 → 0/0 | 0/0 |

MEASURED: Both fixed pieces clear the 180 px floor. The frozen badge passes. The frozen flourish fails on key fringe, not OCR; r5 passes the cutter rows. The holder's raw line/brace-like OCR read is not confirmed on either cut, and the native pair shows the taper and points rather than a separate painted glyph. The badge's one unconfirmed block probe covered the entire disc, and there were zero recurrent or compact glyphs. Fixed pieces are scaled whole; Check 11 does not apply, and the timer flourish has no phone use in the entry.

MEASURED: The separate r5 contour cuts and recolours 416/546 pixels for the badge, 679/614 for the flourish. Some flourish removals had original alpha 255. The same-domain dark iron, parchment and mid green counts above 12 dE fall 364→194, 285→205, 250→202 for the badge and 640→344, 517→353, 493→346 for the flourish. A supplemental dark-ground composite test still detects four muted purple fringe samples on the r5 flourish versus 23 on r4. The strongest r5 example under that test is \[98,34,80\] at raw (957,486), shown at 4×. That screen is separate from the zero-hit cutter bands, and r5's numerical pass is not a clean-looking-edge verdict or approval.
