# Credits: reference against composed

Ending layout writer, 3:38 AM MT, Tue Dec 1, 2026. Written again after the render of 3:37 AM (the library's second stamp).
Labels: MEASURED (read by me on the sheets or in `out/credits/<moment>_<shape>_measures.json`), STATED (written in a named file), PROPOSAL (mine).
Letters: R ruling, F floor, C the plan corrects the painting's content, K the kit lacks the piece, B to be rebuilt to the reference.
Sizes: phones and iPad in pt, computer in px of 1920 by 1080, in the order upright, sideways, iPad, computer.

## Sheets. All nine opened by me.

| Moment | Shape | Reference | Sheet |
| --- | --- | --- | --- |
| first_viewing | upright phone | Round 5 UI46-3, picture m5 | `look/first_viewing_upright_phone.jpg` |
| first_viewing | sideways phone | Round 5 UI46-4, picture m5 | `look/first_viewing_sideways_phone.jpg` |
| first_viewing | iPad | Round 5 UI46-2, picture m5 | `look/first_viewing_ipad.jpg` |
| first_viewing | computer | Round 5 UI46-1, picture m5 | `look/first_viewing_computer.jpg` |
| from_settings, from_settings_paused, from_settings_seen | each shape | no reference | `look/later_viewings_<shape>.jpg` (the three grounds side by side, in that order) |
| first_viewing at Text size 100% and 150% | computer | no reference | `look/first_viewing_computer_100_150.jpg` |

The references are tiles cut from the Round 5 contact sheets (Round 6 drew no Credits), so they are small and soft.
Render: PASS on 16 pictures at Text size 100% (four moments, four shapes) and on the computer's first viewing at 150%. Count: PASS at 100%, 125%, 150%; longest strings, 0 misses on 16 layouts.

## Same as painted (MEASURED on the sheets)

- One framed panel holds everything: the seal on its top edge, CREDITS centred under it, the well, a foot band with WORLD MAP in the finale.
- The panel's box: the page on the upright phone (361 wide, top 82, foot 802); 562 by 324, 736 by 616, 1094 by 940 on the others, at the painted top and foot (`S.painted('credits_w')`, `('credits_top')`, `('credits_foot')`).
- WORLD MAP on the wide shapes at the painted width: 245, 389, 566 (`S.painted('credits_map_w')`).
- The finale stands on the painting in full light.

## Differences

- C1 [R] The painted BACK word button is gone; Back is the arrow box and the foot band holds WORLD MAP alone, centred (M78; block `campaign_ending 7`). On the upright phone WORLD MAP takes the band's width, 323 (painted 195 beside BACK).
- C2 [R] Back's place. Painted: inside the head on the upright phone, at the screen's top left on the computer, none on the sideways phone and the iPad. Composed: inside the head at its left on the title's line on all four, 48, 48, 56, 76 (SHARED S9; the library's `w.panel(head=, back=True)`).
- C3 [R] The head's word. Painted capitals 30, 32, 50 pt and 75 px. Composed: `display` 46, 60, 82 and `display2` 32 on the sideways phone (P2-18), capitals 31, 22, 41 and 55. The tables rule (Part 1 point 3).
- C4 [R] WORLD MAP's plate. Painted 46, 41, 75 pt and 99 px high. Composed: `main`, 56, 52, 80, 102.
- C5 [C] The scrollbar. Painted: a track with a thumb. Composed: none: the well is empty until the names come, and a thumb over nothing says there is more to read.
- C6 [R] Later viewings (no painting): the same panel without the foot band; the well takes its room; Back holds the focus where focus shows (M79). Grounds by P2-50: the menu landscape under black 60%; the stopped run under black 75% from Pause; the painting once the ending was seen.
- C7 [R] Computer: the key legend beside the panel at the foot's left (M25). At Text size 150% the side does not hold its longest line, so it takes a row under the panel and the panel's foot gives way (Part 1 point 48).
- C8 [K] The scrollwork flourish rules at the top and foot of the well. The kit's diamond rule stands. STAND-IN.
- C9 [K] The faint sun emblem in the middle of the empty well. Not drawn.
- C10 [K] The seal's star, the thin sprigs, the hammered amber face of the gold plate, the heavy riveted frame of the panel, the Back box's rim and its arrow. The kit's pieces stand.
- C11 [R] The head. Painted: a plate of its own with rivets (upright phone, computer), star rules beside the word (sideways phone). Composed: the head of the first form, straight on the panel, as Settings (SHARED N8; block `campaign_ending 5`). Split from C10 at 10:20 AM MT: the head's form is ruled, not a kit gap.

Counts: R 7, C 1, K 3, B 0, F 0.

## PROPOSALS in the module

- None left: the three were ruled by P2C-62 (d), (e), (f) (below) and the module's notes name the ruling.

## STAND-IN (one search of the module finds each)

- The sun emblem left out (C9). K. The flourish rules are the kit's `flourish.rule` since kit load 2 (C8 ended: the last section).
- The Ending painting and the menu landscape: marked grounds. Wait on the art.
- The well is an empty `w.Scroll`: the names are Brandon's to give.
- Cured by the second stamp: the four named values, Back in the head, the foot band.

## Ruled by the lead, P2C-62, 4:14 AM MT

- (d) The box is the painted one on every ground; N8 gives the head's form only.
- (e) From Pause the whole HUD lies under the dim for the page-tall panels (amends SHARED N2).
- (f) The two moments more stand.

## Part B, first half, 1:19 PM MT, Tue Dec 1, 2026 (the kit switch; no picture made yet, the sheets above are from before it)

- Ended in the kit: the crest's sprigs (1.5 `panel.crest`), the seal's star (1.6 `seal` with `seal.star.wax`), `WORLD MAP`'s face (2.1 `button.gold`), the Back box and its arrow (3.2 `button.iconbox`, `icon.back`).
- Stand: the flourish rules (`divider`, status `fault`; O5 ordered by P2C-131 (a) 7, not landed); the sun emblem (art owed, no kit part); `panel.frame` (the earlier piece, status `fault`, its slice 29 pt now); the two paintings; the stopped run.
- No box moved: MEASURED on the 16 layouts built after the switch.

## Part B, second half, closed in pass 2, 8:56 PM MT, Tue Dec 1, 2026 (read on round 2's pictures: drawn by the farm from the snapshot of 8:10:00 PM MT on the library's twenty-second stamp, at 100%, 125% and 150%; the nine sheets made again from the 100% pictures, 8:45 PM MT, and opened by me)

- C10, ended, seen in the pictures: the sprigs, the star on the wax, the amber face of `WORLD MAP`, the Back box and its arrow (`button.iconbox`, `icon.back`). `panel.frame` stands, status `fault` (P2C-162 (f)): its corners with their rivets and the gold inner line are whole on the four shapes.
- Back's arrow (P2C-147 (h)): one dark face under the arrow, no darker square.
- C8, ended by kit load 2: the kit's `flourish.rule`, whole, at the well's top and foot on the four shapes (status `not judged`; P2C-131 (a) 7). `divider` is drawn no more on this screen. C9 stands: no sun emblem.
- C7, more: over the painting in full light (`first_viewing`, `from_settings_seen`) the computer's legend stands on the library's dark ground (P2C-183 (d)); on the two dimmed moments it stayed plain through round 2 (the lead's mail of 7:45 PM MT, Dec 1, 2026: `the Credits' two dimmed moments keep the plain legend, since it lies on the dim`). That word has fallen (the lead's mail of 11:43 PM MT, Dec 1, 2026: `the Credits' legend takes the library's dark ground on all three grounds, the painting, the menu's dim and the run's dim`): since 11:44 PM MT the legend stands on the dark ground in every moment. Seen in round 3 (the last section). At 150% in `first_viewing` it takes one row under the panel, as before.
- `from_settings_paused`: the HUD and the field show under the dim round the panel on the four shapes; the crest's seal lies over the HUD's top row, as a page-tall panel's does (P2C-62 (e)). P2C-188 (b) and P2C-192 (a) speak of the run's own overlays; the lead's mail of 7:39 PM MT, Dec 1, 2026: `Your PROPOSAL is taken: P2C-62 (e) stands.` and `No change to your module.`
- At 125% and 150% on the four shapes (round 2 draws them in whole): the phones and the iPad are as at 100%; on the computer the legend's words grow and its row with them; in `first_viewing` at 150% the legend takes its row under the panel and the panel's foot gives way (885 px high against 940; C7); nothing else moves.

Counts now: R 7, C 1, K 2 (C9 stands; of C10 `panel.frame` stands, the rest ended; C8 ended), B 0, F 0.

## Round 3 read, 2:04 AM MT, Wed Dec 2, 2026 (round 3's pictures: drawn by the farm from the snapshot of 1:09:12 AM MT on release 5 of the tool and stamp 23B, at 100%, 125% and 150%; all 48 opened by me on sheets under `/tmp`, deleted when read)

- The head (stamp 23B: the word under its crest by its ink): seen on the four shapes at the three sizes; the capitals are clear of the laurel and the diamond is clear of the word's foot. The well is less high by as much (RULES, Moments and counts).
- C7, seen: the computer's legend stands on the dark ground in the four moments at the three sizes, over the painting, the menu's dim and the run's dim, and reads over the dimmed run. In `first_viewing` its two rows stand on grounds of unlike width at 100% and 125% (P2C-183 (d): `as wide as its row asks`), in one row under the panel at 150%.
- A sight note, no check's: on the computer and the iPad the head's diamond rule and the well's top flourish stand 11 px and 10 pt apart (upright phone 11.5 pt, sideways phone 18 pt; MEASURED in round 3's layouts) and read as a doubled rule, the diamond over the flourish's middle piece. The first is the head's form (SHARED N8), the second the well's rule (P2C-131 (a) 7). Mailed to the lead at 2:04 AM MT, Dec 2, 2026, with a PROPOSAL of mine: the well keeps its foot flourish and drops the top one. His word, 2:57 AM MT: the head drops its rule and the well keeps both flourishes. Cured at 2:58 AM MT (RULES, ruling 27), counted, not drawn yet: round 4 draws it.
- No fault by sight in the module's lines. The 48 measures files say PASS, 0 misses. The counts above stand.

## Round 4 read, 6:33 AM MT, Wed Dec 2, 2026 (round 4's pictures, the last drawn: by the farm from the snapshot of 5:48:58 AM MT on release 6 of the tool and stamp 24b, at 100%, 125% and 150%; all 48 opened by me on sheets under `/tmp`, deleted when read)

- A fault, no check's, and I did not see it in round 3: in `first_viewing` the well's foot flourish stands 11 px over the foot band's hairline on the computer (9.5 pt on the iPad, 12.5 pt on the sideways phone, 11 pt on the upright phone; MEASURED in round 4's layouts, the same at the three sizes and the same in round 3's) and the two read as a doubled rule, on all 12 pictures of the moment. The hairline is faint beside the flourish. Nothing is built: it is the known item of this screen (RULES, Known items).
- The head without its rule (RULES, ruling 27), seen on the four shapes at the three sizes: the word, then the well's top flourish alone. On the sideways phone the flourish stands lower under the word than on the other shapes, clear of Back's box.
- The computer's legend on its dark ground in the four moments at the three sizes; in `first_viewing` in one row under the panel at 150%.
- The 48 measures files say PASS, 0 misses. The counts above stand.
