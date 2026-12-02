# Round 2 read by the Packs writer (`packs`, `pack_page`)

Written 9:03 PM MT, Dec 1, 2026. Pictures: `dk_compose/out/<module>/<moment>_<shape>.webp`, `_t125.webp`, `_t150.webp` (snapshot 8:10:00 PM MT, release 4, stamp 22). All 84 pictures a size were opened at the three sizes on reduced sheets and pairs, 8:38 PM to 8:58 PM MT (MEASURED: the writer's own looks).

## Round 1's cures (MEASURED by sight)
- `packs/restore_restored|restore_none|restore_failed_upright_phone_t125.webp`, `_t150.webp`: the answer stands on a row of its own over the button, one line, whole.
- `pack_page` iPad at 125% and 150%: the notice stands in bare room between the pack's line and the price place. Computer at 125% and 150%: over the picture's head. It lies on no name and no line.

## Faults by sight, ugly first
1. `pack_page/s08_waiting_approval_sideways_phone_t150.webp`, the pack's picture: the notice's four lines hide the picture whole but a strip at its foot. `s07_failed_sideways_phone_t150.webp`, `s08_waiting_approval_upright_phone_t125.webp`, `s08_waiting_approval_sideways_phone.webp`: the notice's foot runs through the stand-in's `SAMPLE`. The phones' place for the notice was taken as drawn (Project Planner, 7:42 PM MT). NEEDS HIS WORD at 150% on the sideways phone.
2. A list's foot at rest cuts letters of a card or a tile (no rule broken: P2C-186 (b) leaves a plate as it falls, a third or more showing). `packs/*_upright_phone_t150.webp` (five moments): 4.5 pt of `pack line b` show right over the answer's row and read as dots. `pack_page/*_sideways_phone_t125.webp`: the third row of tiles is cut through the names' second line. NEEDS HIS WORD.
3. End stop (not drawn in the set; MEASURED on `lead/farm/r2/layouts`): the window's top cut letters in 21 layouts. CURED, see below.
4. `pack_page/s08_waiting_approval_computer_t150.webp`: the three-line plate's foot reaches the stand-in's band. `pack_page/s05_bought_ipad_t150.webp`: one line in a plate measured for two (the library's measure).
5. `packs/*_ipad_t125.webp`: more bare ground between picture and name than at 150% (the rows grow to fill the window, P2C-161 (d)).
6. Turn caps: the computer's `[` `]` read as empty boxes when reduced; with a controller the caps stand under the marks on the upright phone and the computer and in the legend on the sideways phone and the iPad (the Store's helper; passed to the Store writer, 7:55 PM MT).

## Cure built now (needs neither release 5 nor stamp 23): the tail at the end stop
PROPOSAL of the Packs writer after Project Planner's mails of 7:45 PM and 8:36 PM MT. `packs.end_tail()`, called by both modules: where the end stop's top would cut a room of words, the content ends with bare ground, the least by half points that clears every room of words, less than a row. A picture, a mark and the stand-in's `SAMPLE` ask none.

| module | shape | size | layouts | tail, pt | window, pt | a third |
|---|---|---|---|---|---|---|
| `packs` | sideways phone, `store_not_reached` | 100%, 125%, 150% | 3 | 52 | 181 | 60.3 |
| `pack_page` | upright phone, `long_pack` | 100% | 1 | 37.5 | 249 | 83 |
| `pack_page` | sideways phone, 13 moments | 125% | 13 | 15 | 193 | 64.3 |
| `pack_page` | upright phone, `thing_in_focus`, `opened_with_controller` | 125% | 2 | 17 | 209 | 69.7 |
| `pack_page` | upright phone, the same two | 150% | 2 | 20 | 172 | 57.3 |

MEASURED 8:59 PM MT: count without render PASS at three sizes, 28 and 56 layouts, exit 0. 21 layouts differ from round 2, in the tail and the content's height alone (the scroll bar's thumb is a little shorter at rest). No room of words is cut at any end stop.
MEASURED 9:02 PM MT: two looks of the end stop through the slot, reduced copies beside this file as `END-STOP-*.jpg` (not in the set): `packs` sideways phone at 150% and `pack_page` sideways phone at 125%. No letters are cut. On the page the top row then shows its kind word alone (`WEAPON`, `ARMOUR`) under a cut picture. NEEDS HIS WORD: whether the tail should reach the row's foot (34 pt there).

md5 after the cure: `screens/packs.py` eaed5cd98cd04651e9d0b2066526a373, `screens/pack_page.py` a78d36625339e8cee8424cecd2f0353c.

## The live tree against round 2
MEASURED 8:55 PM MT, before the tail: the count on the live tree (text tools changed after the snapshot) gives the same `elements` as the farm's layouts in all 252 layouts (84 a size). No line turns differently.

## After Project Planner's rulings of 9:31 PM and 9:43 PM MT (written 9:47 PM MT)
His words whole: `MAIL-lead-931PM.md`, `MAIL-lead-941PM.md`, `MAIL-lead-943PM.md` beside this file. Built 9:38 PM MT in the two modules; the tables above are as they stood at 9:03 PM MT.

(1) The notice in the picture's place (`pack_page.plan_notice()`): where the plate over the picture's head would hide more than half of the picture's box, the picture is not drawn while the notice stands and the plate is centred in the picture's room. MEASURED: six layouts, `s08_waiting_approval` and `s10_refunded` each: sideways phone 150% (83%), sideways phone 125% (54%), upright phone 150% (51%). Taken as the rule gives it.

(2) The foot at rest (`packs.rest_words()`): the foot never stands inside a line's room unless half of that line's capitals show; it moves up to the line's top.

| module | shape | size | layouts | the line | shown of the line, pt | of its capitals, pt | window, pt |
|---|---|---|---|---|---|---|---|
| `packs` | upright phone, five moments | 150% | 5 | `pack line b` | 4.5 | 0.7 of 14.2 | 568, not 572.5 |
| `packs` | upright phone, `focus_first_card` | 150% | 1 | `pack name b` | 3.5 | 0 of 16.2 (tall letters show) | 535, not 538.5 |
| `packs` | upright phone, `focus_first_card` | 125% | 1 | `pack line b` | 0.5 | 0 of 11.8 (nothing shows) | 544.5, not 545 |
| `packs` | sideways phone, `store_not_reached` | 100% | 1 | `pack line b` | 3.5 | 1.0 of 9.5 | 177.5, not 181 |
| `packs` | sideways phone, `store_not_reached` | 125% | 1 | `pack line b` | 3.5 | 0.4 of 11.8 | 177.5, not 181 |
| `pack_page` | sideways phone, 13 moments | 125% | 13 | the third row's names, second line | 9 | 5.4 of 13.5 | 184, not 193 |

The smaller move on the last line (a foot 1.5 pt lower) is not given by the page: MEASURED 9:45 PM MT, the design box is full and every gap and the frame's inset stand at the least gap of 8.

(3) The tail at the end stop, the row kept whole (`packs.end_tail()`):

| module | shape | size | layouts | tail, pt | the least, pt | row, pt | window, pt | a third |
|---|---|---|---|---|---|---|---|---|
| `packs` | sideways phone, `store_not_reached` | 100%, 125% | 2 | 48.5 | 48.5 | 106 | 177.5 | 59.2 |
| `packs` | sideways phone, `store_not_reached` | 150% | 1 | 52 | 52 | 106 | 181 | 60.3 |
| `pack_page` | upright phone, `long_pack` | 100% | 1 | 53 | 37.5 | 55 | 249 | 83 |
| `pack_page` | sideways phone, 13 moments | 125% | 13 | 25 | 6 | 68 | 184 | 61.3 |
| `pack_page` | upright phone, `thing_in_focus`, `opened_with_controller` | 125% | 2 | 17 | 17 | 52 | 209 | 69.7 |
| `pack_page` | upright phone, the same two | 150% | 2 | 43 | 20 | 53 | 172 | 57.3 |

MEASURED 9:41 PM MT: count without render PASS at three sizes, 28 and 56 layouts, exit 0. 32 of the 252 layouts differ from round 2's (`packs` 1, 2 and 7 at 100%, 125% and 150%; `pack_page` 1, 15 and 6).
MEASURED 9:43 PM MT: two looks through the slot, opened, both pass the tool; reduced copies beside this file: `LOOK-notice_in_pictures_place_pack_page_s08_sideways_phone_t150.jpg` (the plate alone over the pack's name) and `LOOK-foot_at_rest_pack_page_s01_sideways_phone_t125.jpg` (`Riveted` and `Midnight` whole, no second line, 17 pt of bare ground under the window).

md5 now: `screens/packs.py` 2b22cfc5491c6e515eb72bab7230e0cd, `screens/pack_page.py` 29ecaa36d4184905cb0378b7e87be58b.

## Round 3's count: stamp 23, release 5 (written 11:56 PM MT)

The lead's words: `MAIL-lead-1002PM.md`, `MAIL-lead-1143PM.md` beside this file. MEASURED by count without render, 11:51 and 11:55 PM MT: `PASS` at 100%, 125%, 150%, 28 and 56 layouts, no MISS. The hand cure of section (2) above is out; the foot is the library's (`w.Scroll.settle()`, the note `FOOT ROSE`); the tails of section (3) are laid by `lst.tail()` on the settled windows.

| module | shape | size | layouts | room, pt | window, pt | note | 9:41 PM hand cure, pt |
|---|---|---|---|---|---|---|---|
| `packs` | upright phone, five moments | 150% | 5 | 572.5 | 570 | `FOOT ROSE 2.5` | 568 |
| `packs` | upright phone, `focus_first_card` | 150% | 1 | 538.5 | 537 | `FOOT ROSE 1.5` | 535 |
| `packs` | upright phone, `focus_first_card` | 125% | 1 | 545 | 545 | none | 544.5 |
| `packs` | sideways phone, `store_not_reached` | 100% | 1 | 181 | 178 | `FOOT ROSE 3` | 177.5 |
| `packs` | sideways phone, `store_not_reached` | 125% | 1 | 181 | 180 | `FOOT ROSE 1` | 177.5 |
| `packs` | iPad, six moments | 100% | 6 | 503 | 494 | `FOOT ROSE 2` after two turns (the stand-in's `SAMPLE`); cards 361, the cut card 118 of 361, under a third | 503 (no cure) |
| `pack_page` | sideways phone, 12 moments | 125% | 12 | 193 | 185.5 | `FOOT ROSE 7.5` | 184 |
| `pack_page` | sideways phone, `long_pack` | 125% | 1 | 193 | 186 | `FOOT ROSE 7` | 184 |

Tails on the settled windows: `packs` sideways phone `store_not_reached` 49 (100%), 51 (125%), 52 (150%); `pack_page` upright phone `long_pack` 100% 53; sideways phone 125% 26.5 (12 moments) and 27 (`long_pack`); upright phone, two moments, 17 (125%) and 43 (150%). Each under a third of its window.

Other moves against 9:41 PM, all the library's: a passing notice's plate is as high as the lines drawn (`s05_bought` on the sideways phone at 125% and 150%, the upright phone at 150%, the iPad at 150%; `s10_refunded` on both phones at 150%); `LT` and `RT` are one pair of caps on `key.wide` (`thing_in_focus` on both phones at 100%). Mine: the plate's stand in its room (top, foot, middle).

md5 now: `screens/packs.py` 6383794520d9ea6f311a5bd948f747a9, `screens/pack_page.py` 7a530de9783f5d71f3bb24ac806b2f76.

## Round 3's count again: STAMP 23B (written 12:54 AM MT, Wed Dec 2)

STATED by Project Planner at 12:51 AM MT and by the library builder at 12:52 AM MT (`MAIL-lead-1251AM.md`): round 3's snapshot was not taken; STAMP 23B (`dk/widgets.py` 9537e3225eba1e5a1b035a44063fa649) sets a head under a crest by its ink. MEASURED by me, 12:52 to 12:53 AM MT, count without render, the hold on:

| | 100% | 125% | 150% |
|---|---|---|---|
| `packs`, 28 layouts a size | PASS, MISS 0, `FOOT ROSE` 7, `NOT BOTH` 6 | PASS, MISS 0, `FOOT ROSE` 1 | PASS, MISS 0, `FOOT ROSE` 6 |
| `pack_page`, 56 layouts a size | PASS, MISS 0 | PASS, MISS 0, `FOOT ROSE` 13 | PASS, MISS 0 |

- Against stamp 23's ready layouts (252 compared): one moved, `pack_page` upright phone 150% `s10_refunded`, by my change and not by 23B. The half of rule (1) is judged by the plate as drawn (STATED 12:51 AM MT): 345 by 70 pt is 36% of the picture, so the picture is drawn again and the notice stands over its head. Five layouts leave the picture out: `s08_waiting_approval` sideways 125% (54%), sideways 150% (83%), upright 150% (51%); `s10_refunded` sideways 125% (54%), sideways 150% (64%).
- `NOT BOTH`: the six iPad layouts of `packs` at 100%, window 494 of room 503, cut card 118 of 361 pt, under a third. Stands for round 3 (STATED 12:51 AM MT); the stand-in's key comes in stamp 24.
- No head under a crest in either screen; no cure of mine was made for stamp 23's taller head, so none is taken back.
- UNKNOWN until the farm draws it: how `s10_refunded` on the upright phone at 150% looks with its picture back.

md5 now: `screens/packs.py` 6c4935348b855334b6348a982da96608, `screens/pack_page.py` 156915e0e1e110b4c1fc9c065bac1db4. Mailed to Project Planner 12:53 AM MT, line beginning `ready for round 3`.

## Round 3 read and its cures (written 2:24 AM MT, Wed Dec 2)

Whole in `ROUND3-READ.md` beside this file: all 252 pictures of round 3 opened by me, five faults by sight (F1 to F5), five notes (N1 to N5), four questions to Project Planner (Q1 to Q4), and what was built at 2:22 AM MT. In one line: F1 and F3 cured (5 layouts moved), F4 and F2 NOT SOLVED and said so in the layouts (14), F5 goes with the real pictures; count PASS at three sizes, MISS 0.

## Ready for round 4 (written 5:08 AM MT, Wed Dec 2)

Whole in `ROUND4-READY.md` beside this file: the count on stamp 24 and release 6 (PASS at three sizes, MISS 0), what came out of the modules, the 13 `LABEL ROSE` and the 14 `STUD AIR`.
