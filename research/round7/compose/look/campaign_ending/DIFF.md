# Campaign ending: reference against composed

Ending layout writer, 10:14 AM MT, Tue Dec 1, 2026. Written again after the render of 10:10 AM (the library's fifteenth stamp; the lettering set to its named width, P2C-62 (b)). First written 3:04 AM after the render of 2:50 AM.
Labels: MEASURED (read by me on the sheets or in `out/campaign_ending/ending_<shape>_measures.json`), STATED (written in a named file), PROPOSAL (mine).
Letters: R ruling, F floor, C the plan corrects the painting's content, K the kit lacks the piece, B to be rebuilt to the reference.
Sizes: phones and iPad in pt, computer in px of 1920 by 1080, in the order upright, sideways, iPad, computer.

## Sheets (reference left or top, composed right or bottom, one scale). All four opened by me.

| Moment | Shape | Reference | Sheet |
| --- | --- | --- | --- |
| ending | upright phone | Round 5 UI46-3, picture m4 | `look/ending_upright_phone.jpg` |
| ending | sideways phone | Round 5 UI46-4, picture m4 | `look/ending_sideways_phone.jpg` |
| ending | iPad | Round 5 UI46-2, picture m4 | `look/ending_ipad.jpg` |
| ending | computer | Round 5 UI46-1, picture m4 | `look/ending_computer.jpg` |

The references are tiles cut from the Round 5 contact sheets (Round 6 drew no Ending), so they are small and soft.
Render: PASS on the four shapes at Text size 100%. Count: PASS at 100%, 125%, 150%; longest strings, 0 misses on 4 layouts. No cure changes the arrangement at a larger Text size, so none is rendered.

## Same as painted (MEASURED on the sheets)

- Upright phone: the lettering at the top, CONTINUE at the foot, the same order and places. CONTINUE 353 by 64 (painted 353 by 63). The word 335 wide (painted about 336).
- Sideways phone: the lettering and CONTINUE as one group in the right half, the button under the divider. CONTINUE 318 by 56 (painted 318 by 65).
- iPad and computer: the lettering hangs from the top, CONTINUE centred at the foot at 457 by 88 and 713 by 140 (painted 457 by 93 and 713 by 123).

## Differences

- E1 [R] Back arrow. Painted: a gold arrow on an iron plate at the top left on all four. Composed: none. P2-51: the Ending draws no arrow; Escape, `B` and the device's Back return to the saved Victory.
- E2 [R] The word on the iPad and the computer. Painted: 556 pt and 914 px wide. Composed: 627 pt and 718 px, the word set at the size (90 and 103) that fills the Title's named width, 630 and 720 (SHARED S2; P2C-62 (a), (b)). The Round 5 widths are not taken.
- E3 [R] The word on the sideways phone. Painted about 381 wide. Composed 303, at size 43.5, the Title's 305. As E2.
- E4 [R] Computer: a key legend (`Enter` CONTINUE, `Esc` BACK) at the foot's left beside the button. Painted: none. M25 (LR402): key caps show when a keyboard is the device last used. Its place beside the button stands (P2C-62 (c)): the button keeps the painted foot line.
- E5 [F] iPad: the crest starts 40 pt down. Painted: the seal breaks the top frame. The lettering stays inside the design box.
- E6 [B] iPad and computer: CONTINUE stands at the foot of the page. Painted: about one plate higher, inside the frame (E7). It moves up if the frame comes.
- E7 [K] An iron frame with gold corner rivets round the whole screen on the iPad and the computer. The kit has no full-screen frame: `frame.page` when it lands (P2C-62 (h), P2C-96 (d)). STAND-IN: none is drawn.
- E8 [K] The seal's eight-point star (KG7), the thin sprigs of the crest, the hammered amber face of the gold plate. The kit's pieces stand.
- E9 [K] The dark bevel on the title's letters and the soft shade behind the group. The library's `title` style has a drop shadow only.
- E10 [K] The rule under the word. Painted: two blades as wide as the word with a star between. Composed: the kit's `divider`, scaled whole in a box as wide as the word, draws about 157 px of the 718 on the computer (MEASURED on the sheet).

Counts: R 4, F 1, B 1, K 4, C 0.

## STAND-IN (one search of the module finds each)

- The painting: `w.backdrop(S, owed='the Ending painting')`, a marked ground at the whole picture. Waits on the art: one clean plate per shape, no word on it (upright 1179 by 2556, sideways 2556 by 1179, iPad 2048 by 1536, computer 1920 by 1080).
- `frame.page` on the iPad and the computer: none drawn (E7); with it CONTINUE rises one plate (E6).
- Nothing else. The lettering is the library's by width (`w.lettering(..., width=S.lettering_title_w)`), the button `hero` at `S.hero_continue_w` by `S.hero_h`.

## PROPOSALS in the module

- None left: both were ruled (below) and the module's notes name the ruling.

## Ruled by the lead, P2C-62, 4:14 AM MT

- (a) The Title's lettering at the Title's named width stands (E2, E3); the Round 5 widths are not taken.
- (b) The library sets the word to fill its named width (its fifth stamp, `w.lettering(width=)`). Done: counted 10:09 AM (PASS at the three Text sizes, 0 misses on 4 layouts), rendered 10:10 AM (PASS on four), the four sheets made again and opened 10:12 AM. MEASURED: the word 334.5, 303.2, 627.2 pt and 717.8 px wide at sizes 48, 43.5, 90, 103; the crest 216, 163, 304 pt and 425 px wide; CONTINUE unchanged (353 by 64, 318 by 56, 457 by 88, 713 by 140).
- (c) The computer's legend beside CONTINUE stands (E4).
- (h) When `frame.page` lands the Ending wears it and CONTINUE rises one plate (E6, E7).

## Part B, first half, 1:17 PM MT, Tue Dec 1, 2026 (the kit switch; no picture made yet, the sheets above are of 10:10 AM)

- E6, corrected: a fault of mine. MEASURED on the Round 5 tiles m4: the painted button's gold face stands at 918 to 1,015 of 1,080 px (UI46-1) and at 653 to 722 of 768 pt (UI46-2), a plate of about 908 to 1,030 and a foot of about 735. The composed plates stand at 892 to 1,032 and 641 to 729. The painted button is not one plate higher. P2C-62 (h) quotes this line; PROPOSAL in the module: `CONTINUE` stays (`RISE = 0`).
- E7, now laid: `w.page_frame` on the iPad and the computer (rail 14 pt and 19.6 px, corner block 30 pt and 42 px), from `frame.page.corners.t2` and `frame.page.rails.t1`. Both pieces carry the status `fault`, so the frame is a STAND-IN (P2C-147 (o)). On the computer the crest's seal lies 8.6 px on the top rail, as painted; on the iPad the crest stays clear (E5 stands).
- E8, ended in the kit: 1.5 `panel.crest` (the sprig, with `seal` and `seal.star.wax`), 1.6 `seal` and its star, 2.1 `button.gold`. To be seen in the second half's picture.
- E10 stands: `divider` is the earlier piece, status `fault`; 2.11 has not landed.

## Part B, second half, closed in pass 2, 8:56 PM MT, Tue Dec 1, 2026 (read on round 2's pictures: drawn by the farm from the snapshot of 8:10:00 PM MT on the library's twenty-second stamp, at 100%, 125% and 150%; the four sheets made again from the 100% pictures, 8:45 PM MT, and opened by me)

- E4, more: the computer's legend stands on the library's dark ground, since it lies over the painting (P2C-183 (d)): one row at 100% and 125%, two rows at 150%, each on its own ground, clear of `CONTINUE` and inside the rails. Seen at the three sizes.
- E6, settled: no rise (P2C-162 (a)). `CONTINUE` stands where it stood: its plate at 892 to 1,032 px and 641 to 729 pt, inside the rails.
- E7, seen: the frame on the iPad and the computer, a corner block with one gold rivet at each corner, thin rails that meet the blocks with no gap; on the computer the crest's seal lies on the top rail, on the iPad it stands clear (E5 stands). The frame is ground (P2C-161 (c)); its two pieces carry the status `fault`, so it is a STAND-IN (P2C-147 (o)). Its key `page_frame` has landed: MEASURED in round 2's layouts, the frame says `"page_frame": true` with `bleed` and each corner and rail names its side.
- E8, ended, seen in the pictures: the sprigs of `panel.crest` at each side of the seal, the star on the wax (`seal`, `seal.star.wax`), the amber face of `button.gold`.
- E9 stands: the lettering's look is Brandon's to choose.
- E10 stands: `divider`, status `fault` (P2C-162 (f)); 2.11 has not landed.
- At 125% and 150% on the four shapes (round 2 draws them in whole): the phones and the iPad are as at 100%; on the computer nothing moves but the legend.

Counts now: R 5 (E6 by P2C-162 (a)), F 1, B 0, K 3 (E7, E9, E10 stand; E8 ended), C 0.

## Round 3 read, 2:04 AM MT, Wed Dec 2, 2026 (round 3's pictures: drawn by the farm from the snapshot of 1:09:12 AM MT on release 5 of the tool and stamp 23B, at 100%, 125% and 150%; all 12 opened by me on sheets under `/tmp`, deleted when read)

- The page frame's rails on the iPad and the computer (6 of 12 layouts moved by stamp 23): seen at full size and at 3 times, unbroken bars, no seam. The light edge of the top rail at the screen's top is the painting's light; the foot and the sides keep a dark outer edge.
- The legend on its ground: one row at 100% and 125%, two rows at 150%, clear of `CONTINUE`.
- No fault by sight. The 12 measures files say PASS, 0 misses. The counts above stand.

## Round 4 read, 6:33 AM MT, Wed Dec 2, 2026 (round 4's pictures, the last drawn: by the farm from the snapshot of 5:48:58 AM MT on release 6 of the tool and stamp 24b, at 100%, 125% and 150%; all 12 opened by me on sheets under `/tmp`, deleted when read)

- The rails on the iPad and the computer unbroken; the lettering and `CONTINUE` in one place at the three sizes; the legend one row at 100% and 125%, two rows at 150%, clear of `CONTINUE` and inside the rails.
- No fault by sight. No known item. The 12 measures files say PASS, 0 misses. The counts above stand.
