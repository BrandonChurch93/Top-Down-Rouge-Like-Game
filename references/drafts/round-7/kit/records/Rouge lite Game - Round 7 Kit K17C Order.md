DRAFT by painter_ab for root, Job 19 (Mon Nov 30 2026). Not sent. Root's working pick that this is a new picture, not an approval. painter_ef reviews it against r6/kit/briefs/ORDER-REVIEW-CHECKLIST.txt; root reads the words before anything goes to a look developer.

# K17C take 1: the escape track alone, drawn again

STATED sources: M = `game/references/kit/KIT-PARTS.md` revision 3.2; J = `game/references/kit/kit_parts.json`; L = `r6/kit/briefs/LESSONS-TAKE1.md`; C = `r6/kit/briefs/ORDER-REVIEW-CHECKLIST.txt`; T1 = `K17A_t1/K17A_t1.txt` inside `r6/kit/inbox/x_lda_K17A_t1/K17A_t1.tar`; R1 = Desk Note in `r6/kit/inbox/x_kba_K17A_t1_read/`; RB = Desk Note in `r6/kit/inbox/x_kba_K17A_t1_bounded/`; BR = `r6/BRIEF.md`. Part IDs, states, screens and cutter notes are not generator words.

## Why a new picture

- MEASURED by knight_builder_a (RB): "Stock stops at its 85.520 px support window, 0.085 x 708 px + 0.14 x 181 px: the outer cap candidate zone plus one pooling sigma. The stock candidates are 89/88 px; neither fits." With the cap widened to 92 px, check 5 passes at 6.845 dE and the run is 524 px against 366. But "18 of 124 fully opaque rows change end to end more than their own grain", and check 11 "reach[es] 16.173 dE against 2.000" at both phone uses.
- STATED by the take 1 painter (T1 line 51): "pointed arrow-like caps with notched shoulders, the gold line following the point, 91 and 90 px long against about 126. They are not small separate diamonds."
- STATED (BR line 69): "A change to a picture's shape, size or framing is always drawn again, never edited." So the second try is a new picture, K17C take 1, of this one piece alone.

## The piece's own lines, quoted

M line 78 (section 1, Bars):

> | `bar.escape.track` | Thin Runner escape bar frame: gold line channel with small diamond ends. | painted: normal | HUD Runner fight | 225 x 8; about 300 x 8; about 420 x 10; about 760 x 12<br>MEASURED by eye on UI57-1_m4, plus or minus 30%; width follows the boss bar (STATED) | scaled whole to its height; the end caps keep their shape; nothing is stretched. G22 way 3: the run is laid by code from the piece's own cross-section (the median colour of each row of its painted plain run), with the grain of `fill.goldleaf` multiplied in at low strength; the painted end caps are kept | 600 x 180 px. Run asked 3583 px; plain run 366 px; each end cap about 117 px. Run rule: G22 way 3. Cutter delivers: two end caps that match and 366 px of plain run, from which code reads the cross-section. | magenta #FF00FF | K17 | Round 6 UI57-1_m4 (escape bar); only with fill |

M line 450 (section 8 table):

> | `bar.escape.track` | track | K17 | 600 x 180 | 3, from the cross-section | 366 | 0.037 | two end caps that match and 366 px of plain run, from which code reads the cross-section | G22 way 3: the run is laid by code from the piece's own cross-section (the median colour of each row of its painted plain run), with the grain of `fill.goldleaf` multiplied in at low strength; the painted end caps are kept |

M line 172 (K17's row in the picture table):

> | K17 | magenta #FF00FF | 1536 x 1024 | 54% | `bar.boss.dread:band` 630x210; `bar.boss.twin:divider` 230x290; `bar.escape.track:track` 600x180; `plate.row:row` 1200x340; `key.wide:cap` 720x190 |  |

Also binding: M line 21, "never under 180 px on the short side"; M line 330, "at least 48 px of the flat colour between pieces and at the picture's edge"; M line 431, "Way 3 ... The cutter delivers the two caps and a short plain run (360 px or twice the height, whichever is more)". MEASURED (painter_ab): J's entry for `bar.escape.track` agrees: paint_px [600, 180], run_ordered_px 366, "each end cap about 117 px", way 3, key magenta, picture K17.

## Inventory and fit

| Paint order | J piece ID | Asked here | Spec size | Cut and lay |
|---|---|---|---|---|
| 1, alone | `bar.escape.track:track` | 1520 x 230 px at x 76, y 355 on 1672 x 941 | 600 x 180 px (M:78, M:450) | Way 3 from the cross-section, `fill.goldleaf` grain; painted caps kept (M:78) |

Canvas 1672 x 941, opaque, flat magenta #FF00FF (M:78, M:172). Magenta is far from dark iron and gold (both low in blue-against-green). It is the spec's key for this piece. One piece, so there are no gaps between pieces.

MEASURED arithmetic: 76 + 1520 + 76 = 1672; 355 + 230 + 356 = 941. Least margin 76 px against 48 (layout_guide.py: "min margin 76").

Shape by geometry (the guide's `diamondbar`, MEASURED from the guide picture):
- A channel 134 px high, centred, runs from the centre of one end diamond to the centre of the other.
- Each end diamond is 96 px wide at the full 230 px height. It stands (230 - 134) / 2 = 48 px above and below the channel.
- The end, measured from the tip to the first column where the outline is the channel's 134 px, is 96 x (1 - 134 / (2 x 230)) = 68.03 px. MEASURED on the guide: 68 px left, 68 px right, run 1,384 px.

How the 68 px end was chosen:
- The geometry was checked on take 1. Take 1's guide (r6/kit/guides/K17A_t1_rev2.json) had bar 118, dw 126, height 204, which gives 126 x (1 - 118/408) = 89.56 px. Take 1 came back with 90/91 px ends (T1 line 51) and 89/88 px stock candidates (RB). So the painted end depth followed the guide's geometry within 2 px, even though the generator drew it as an arrow. MEASURED (sum) / STATED (T1, RB).
- Root's limit is 80 px or less at the painted height. With 10% room that is 72 px or less. 68 is the end that 96 px diamonds give on a 134/230 channel. The bar-to-height ratio is 0.583, close to take 1's 118/204 = 0.578.
- The cutter's stop is a formula, not a fixed number: 0.085 x width + 0.14 x height (RB). At 1520 x 230 it is 129.2 + 32.2 = 161.4 px. Root's 80 px and take 1's 85.520 px are both tighter, so the order holds the end to them.

## Room on every gate (MEASURED sums on the guide numbers)

| Gate | Asked | Line | Room |
|---|---|---|---|
| Cap stop, root's | 68 px end | 80 px | 80/68 = 1.176 (17.6%) |
| Cap stop, take 1's stock window | 68 px | 85.520 px | 1.258 |
| Cap stop, stock formula at 1520 x 230 | 68 px | 161.4 px | 2.37 |
| Check 4, run to height | 1384/230 = 6.017 | ordered 366/180 = 2.033 (RB uses this ratio) | 2.96 |
| Way 3 run (M:431) | 1384 px | max(360, 2 x 230) = 460 px | 3.01 |
| Check 7, short side (M:21) | 230 px | 180 px | 1.278 |
| Check 7 if it returns as short as take 1 (182/204 = 0.892) | 205 px | 180 px | 1.14 |
| Key margin (M:330) | 76 px | 48 px | 1.58 |

If the diamonds grow like small pieces do (L line 10, up to +15.7%), the end would be 68 x 1.157 = 78.7 px, still under 80. UNKNOWN: whether they will.

## Words to send

Words file: `r6/kit/briefs/K17C_t1_words.txt`, 2,739 bytes, ASCII only, sha256 07f69f02fab30e754cd7e39eaff354f40fa5862a96a90520ed6848f856da9ec7 (MEASURED). Send only what is in that file, as it is. It is built from L lines 14 to 19 (the K03A opening, ends by geometry, even metal, the edge, alone on the key), L line 11 (the guide sentence, singular), and K29 take 1's words for "Keep the brightness of the two ends close". What it asks for:
- a smooth, even middle from end to end, with fine grain only and no single mark that could be found twice (C point 6; M:331);
- the same gold-lined channel as take 1, from the take 1 crop;
- light from the upper left (L line 14);
- nothing behind or around the piece;
- blank.

## Pictures to hand in, in this order

| # | Picture | What it controls | Path | sha256 |
|---|---|---|---|---|
| 1 | Rouge lite Game - Round 4 UI17-1 - Clean - 1671x941.png | The kit's metal, gold line and upper-left light (L line 10). | `game/references/drafts/round-4/clean/Rouge lite Game - Round 4 UI17-1 - Clean - 1671x941.png` | `d3bcec1eb0ec4af48c7573f1dbca2bb40e9123b4689ef3d8a43cb9b1856d84af` (MEASURED, file exists) |
| 2 | Rouge lite Game - Round 7 Kit K17A Take 1 Escape Track Crop - 708x182.png | The look of the channel only: rim, thin gold line, dark well. Not its pointed ends (the words say to ignore them). | Root cuts it from the K17A take 1 raw, box [869, 612, 708, 182] (x 869..1576, y 612..793; T1 line 34), on its own magenta; the raw is `Rouge lite Game - Round 7 Kit K17A Take 1 Raw - 1672x941.png`, sha256 58bd5f5c5b5ee5fc6afbfafb9931b407c8d9bdb905c77d1b746caa346b202ede (T1 line 2). | UNKNOWN until root cuts it |
| 3 | Rouge lite Game - Round 7 Kit K17C Take 1 Layout Guide - 1672x941.png | The outline, size and place. | `r6/kit/guides/` (made with `r6/kit/tools/layout_guide.py` from `r6/kit/guides/K17C_t1.json`, sha256 1f06583217d315503c7cfb8fa4adc3a2a489ead599380f7030e2e1860129222b) | `d93baed75aba52d53ce4b2b3949794771487dc183aac767cbb2ddd9b9ac4a045` (MEASURED, 13,917 bytes) |

The whole K17A sheet is not handed in, and neither is UI57-1_m4: M:78 names m4 as the look, but root's order is the take 1 crop. A crop exists, so no whole sheet goes in (C point 3). STATED (root, Job 19).

Settings: the default model (model argument left out), aspect_ratio "16:9", background "opaque" (L line 12).

## Piece order and report

One piece: `bar.escape.track:track`. The look developer reports the piece count and the order as painted (C point 5). The send file asks for the full report of C point 8, plus the end depths, the channel height and the diamonds' height measured on the raw.

## Never

There is no letter, numeral, word, symbol, heraldry, vial, state word, control name or second piece in the words. There is no shadow, glow or floor on the key (L line 26). MEASURED (painter_ab, word search on K17C_t1_words.txt: no locked, cleared, selected, ready, escape, timer, button, health, disabled, pressed, focus). "vial" appears only in the never list, because UI17-1 shows one (L line 26).

## Every number in the words, and where it comes from

| Number in the words | Source or sum |
|---|---|
| 16:9, 1672 x 941 | Root's Job 19 mail ("one 16:9 canvas of 1672 x 941"); L lines 1 and 28 |
| #FF00FF | M:78, M:172 |
| 76 (left and right) | PROPOSAL: 1672 - 1520 = 152, halved; at least 48 (M:330); 76 is K29 take 1's Row 1 margin, which came back 74/75 (K29_t1.txt) |
| 355 (top), 356 (bottom) | 941 - 230 = 711, split 355/356 |
| 1520 x 230 at x 76, y 355 | The guide box, r6/kit/guides/K17C_t1.json |
| 134 (channel high) | The guide's `bar`; PROPOSAL: 230 x 118/204 = 133.0, rounded up so the ends come to 68 |
| 96 (diamond wide) | The guide's `dw`; PROPOSAL, gives a 68 px end |
| 230 (diamond full high) | The box height |
| 48 (above and below) | (230 - 134) / 2 |
| 68 (each end) | 96 x (1 - 134/460) = 68.03; MEASURED 68/68 on the guide |
| 1384 (plain middle) | 1520 - 2 x 68; MEASURED 1,384 on the guide |

## Choices the spec does not settle (each a PROPOSAL)

1. Paint size 1520 x 230, not M:78's 600 x 180. The run is as long as the canvas allows (root's order). The height is 230, not 220, so check 7 keeps 10% room even if it returns as short as take 1 (0.892). Code scales the piece whole to its height (M:78), so the asked size is not the used size (M:355, check 7).
2. End about 68 px at 230 px high, not M:78's "each end cap about 117 px" at 180. At 180 high the same shape would be 53 px. The 117 px of the spec is what the stock cutter cannot hold (RB). This follows root's 80 px limit.
3. "Small diamond ends" (M:78) drawn as a diamond 96 px wide at the piece's full height, centred on the channel's end. M does not give the diamond's height. A diamond the channel's height would make an arrow point again, like take 1.
4. The diamonds are dark iron with a thin gold line round their edge, not solid gold. The K17 order said "small gold diamond end caps". Iron ends keep the two ends close in tone, which helps check 5 under upper-left light (L line 33).
5. The look picture is the take 1 crop, not UI57-1_m4 (M:78 names m4). This is root's order. The words tell the painter to ignore the crop's pointed ends.
6. Margin 76 px, centred top to bottom. There are no other pieces, so the 100 px between pieces of L line 6 does not apply.

## Unknowns

- UNKNOWN: whether the generator draws separate diamonds or turns them into an arrow again. PROPOSAL: if it draws an arrow again, the record says so on the first line, and it goes to root, not to a second take the same way (M:361, two tries).
- UNKNOWN: whether the take 1 crop's pointed ends carry over into the shape despite the words. PROPOSAL: accept the risk, since the guide is the shape authority.
- UNKNOWN: check 10 and 11 on the new middle (take 1 had 18 of 124 drift rows and 16.173 dE). The words ask for the even middle; no take 2 the same way is planned here (C point 6: take 2 would be one edit of this take 1 that evens the middle).
- UNKNOWN: the crop's sha256 until root cuts it.
