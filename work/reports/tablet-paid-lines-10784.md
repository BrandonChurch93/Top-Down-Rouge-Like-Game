# Tablet: two lines after a paid redraw

The first paid redraw puts Iron Bulwark on a 324 px card. Its usual 16 px inset on each side leaves 292 px. At Text 125% the best two-line split needs 303.683 px of advance. Moving the break alone cannot meet addendum 037 rule 4. Spending 6 px of spare padding on each side of the description gives it 304 px without changing the card or type.

## What the player sees

The clock-driven check follows the showcase ride through the real touch listeners at 1024 × 768, scale 1, full motion. Press Reroll at gate tick 649 and release at 650. The first hand spends one charge. At 672 and 683 the mounted pages agree on the same seven hit and draw boxes, both lessons, complete wording and 22.5 px bold type. Before the change, Iron Bulwark broke after “sends” and again after “shockwave”. Now only the first break remains.

| Offer | Body room | Submitted lines |
| --- | ---: | --- |
| Iron Bulwark | 304 | Blocks one hit, then sends / out a shockwave that pushes. |
| Longbow | 292 | Shoots the nearest foe / and pierces one. Chills. |
| Spiked Flail | 278 | A spiked ball whirls / round you. Rots. |

The slashes denote breaks, not printed characters. LR321(3), amended by LR481(1,3) and confirmed by LR478(c), allows spare padding down to the painted band plus a quarter of the scaled small pad, never under 8 pt. Here the register gives 6.23 × 14.125 / 11 = 7.999886 pt of band. The pad is 8 pt. Rounding up gives 16 pt normally and 10 pt at the floor. An 11 pt inset would leave just 302 pt.

Only the first body row of paid replacements tries narrower insets, one point at a time, and only if the ordinary measure exceeds two lines. The first complete fit wins. Keeping the old row height in the vertical calculation protects the comparison and partner positions. The first deal, tags, card widths, other rows and margins of addendum 038 stay put. The presenter keeps the old readable layout on an unresolved miss; that is not a two-line pass.

## Independent measure

Read the trial's Vollkorn variable font (Git blob ca6291a8c3e7b2d526fe68c4f29ee019ec295b45, 577864 bytes) separately outside the sparse checkout. Shape each unedited line with HarfBuzz 10.2.0, weight 700, lining and tabular figures, zero tracking, scale 1024 times the 1000 units per em. For each space, shape both halves separately and take the wider line. For ink bounds, union the positioned glyph extents on each line. This measures outlines, not a raster screenshot.

Breaking after “sends” minimizes both the greater advance (273.709 and 303.683 px) and the greater ink width (271.976 and 301.658 px). With the advance centred the second line needs 302.108 px of symmetric room. Breaking after “out” instead requires 313.264 px on the first line. The app's separate advance table gives 303.682 px for the best split's second line.

## Other descriptions

These are two-line width bounds across 18 weapon and 12 relic descriptions, not a claim that all are eligible on this ride or that a complete layout fits. Only the paid 125% route above was played.

- At 100%, all 30 can fit 292 px at 18 px.
- At 125%, Barding, Quiver, Iron Bulwark, Pyre Nova and Rime Glaive exceed 292 px by advance and by ink. At 278 px, Blight Curse and Knight's Lance also exceed both. Saint's Ray exceeds 278 px by advance only.
- At 150%, the separate tablet detail layout provides a 457 px body slot. All 30 have a two-line split within that width at 27 px. A hypothetical 292 px slot would fail 18 by advance. Neither the base nor the 150% presenter uses this paid fit.

## Open limits and checks

At the 304 px limit, Quiver (307.344), Pyre Nova (306.013) and Rime Glaive (307.369) still exceed two lines. At 290 px on the narrower card, Barding (295.070), Iron Bulwark (303.683) and Blight Curse (291.320) join them. Blight Curse has a centred ink bound of 289.835 but its advance is too wide. These are open width limits, not played hands. A possible split does not guarantee the game's breaker will choose it.

On trial 618d1f9a, the original test and the revised frame-aware test both failed only on line count. The revised test then passed, checking the least possible maximum line width, centred clearances, both short neighbours' full insets, no clipping and no fitting down. Plan values and single-threaded type checking passed. The paid redraw and choice pair passed 5 tests, the locked entry, entry and earned tools controls 30. No marks. No browser, pixel or combined post-redraw Choice proof is claimed.
