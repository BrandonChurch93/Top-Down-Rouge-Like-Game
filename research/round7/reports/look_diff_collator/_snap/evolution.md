# Evolution: reference against composed (look review)

Writer: /root/evolve_layout_writer. Written 9:27 PM MT, Mon Nov 30, 2026.
Labels: MEASURED (by me, sheet open), STATED (a named file), UNKNOWN, PROPOSAL (mine).

Sheets (all 16 opened, 9:17 to 9:22 PM MT): `evolution_m{1,2,3,4}_{upright_phone,sideways_phone,ipad,computer}.jpg` in this folder.
References, Round 6 clean folder: upright `UI59-3_m1_c`, `UI59-3_m2 take 2`, `_m3 take 2`, `_m4 take 2`; sideways `UI59-4_m1..m4 take 2`; iPad `UI59-2_m1`, `_m2`, `_m3 take 2`, `_m4 take 2`; computer `UI59-1_m1`, `_m2 take 2`, `_m3`, `_m4`.
Composed: the run-6 pictures at Text size 100% (8:47 PM MT). Run 7 (more air in the ember frame) is still queued; it moves nothing below.
How measured: reference numbers read by eye on the sheet at the sheet's scale (upright 1.23 to 1.28 sheet px per pt, sideways 1.28, iPad 0.836, computer 0.515 per px of 1920), error about 4 pt (computer 8 px). Composed numbers from the layout built at 100% (MEASURED, about 9:21 PM MT, in my test tree, same module files). Banner numbers on the upright phone marked STATED are the lead's (plate 312, seal 52 lapping 23, capitals 25).
Letters: R ruling, F floor, C plan corrects content, K kit lacks the piece, B rebuild to the reference. `->` is how I would rebuild; `Need:` is what I ask of the library.

## Every moment

Arrangement
- E1. Upright, banner place. Reference: plate top at about 147 to 160 pt, under the HUD's slot rows, seal lapping up from it. Composed: plate top at 120 pt, over the HUD's slot rows. B. -> banner under the HUD's last row, the reveal between banner and Skip. Need: the y where the run HUD ends on each shape (`chrome.hud_foot(S)` or a like name).
- E2. Sideways, banner place. Reference: plate 69 to 131 pt from the top, under the clock, between the HUD's two blocks. Composed: 12 to 60 pt, over the clock row. B on moments 1 to 3 (same cure as E1). F on moment 4: with the plate ending at 131 pt and Continue 52 pt high above the 21 pt safe edge, 173 pt is left for the card; the card's words at the floors need about 207 pt (name 34, description 34, used 29, cue 37, gaps 24, frame 49). On moment 4 the plate stays high.
- E3. iPad and computer, place of the whole group. Reference: seal top at 86 pt (iPad), 120 px (computer); cards start at the plate's foot; the group fills the height down to Skip. Composed: crest top 99 pt (148 px), plate top 167 pt (241 px), the parts small in the middle, the lower third empty on moments 1 to 3. B. -> stage runs from the banner's foot to Skip's top; parts at the reference's sizes (E11, E21, E29).
- E4. New weapon's name under the banner on upright moment 1. Reference `UI59-3_m1_c`: none. Composed: shown. R (LR144: `Every UI24 moment names Sunderlance`).

Size and weight
- E5. Upright banner. Reference: plate 312 wide (STATED), about 80 high, capitals 25 (STATED), the word about 234 pt wide. Composed: plate 329 by 56, title 28 (capitals about 19), the word 160 pt wide. B. Need: the banner of G2R-13 at the measured sizes.
- E6. Sideways banner. Reference: plate 305 by 62, word 221 wide (about 38 pt). Composed: 360 by 48, word 186 (32 pt). B, as E5.
- E7. iPad banner. Reference: plate 401 by 102, word 293 wide (about 50 pt). Composed: 480 by 72, word 233 (40 pt). B, as E5.
- E8. Computer banner. Reference: plate 742 by 171, word 538 wide (about 92). Composed: 560 by 88, word 326 (56). B, as E5.
- E9. The new weapon's name under the banner. Reference: upright moment 2, a gold word about 30 pt between two flourish rules; sideways 26 to 28 pt; iPad a riveted iron name plate 287 by 38 with the word about 22 pt; computer plate 451 by 62, word about 34. Composed: a dark pill 119 by 28 with a 16 pt word (computer 171 by 40, 22). B. -> phones: the name in the title's second size between two `divider` halves; iPad and computer: the name on `plate.row`. Need: a `w.name_line(S, box, name)` that lays word and flourishes, and the size of this role in G2R-13.
- E10. Skip's word. Reference: about 22 pt on the upright phone (plate 108 by 50), sideways plate 102 by 44, iPad 165 by 60 with a 28 pt word, computer 262 by 95 with a 44 px word. Composed: 17 pt on 132 by 52 (computer 24 on 185 by 73). B. Need: `button2` size from G2R-13; `chrome.skip` follows.

Trim
- E11. Crest on the two phones. Reference: seal 52 lapping the plate by 23 (STATED), laurel sprigs each side, on both phones. Composed: plate alone on phones (my PROPOSAL 15, agreed with the chest writer). B. -> `crest=True` on every shape; on the sideways phone the seal laps the top edge. Need: the crest at 52 lapping 23 in `chrome.title_banner`; I tell the chest writer.
- E12. Crest size and seat, iPad and computer. Reference: seal about 62 pt (iPad), sprigs about 210 pt across, lapping the plate. Composed: `panel.crest` 300 by 80 (computer 420 by 110) standing wholly above the plate. B. Need: as E11.
- E13. Crest drawing. Reference: thin dark-gold sprigs, a star on the seal. Composed: fat pale leaves, a plain seal. K (`panel.crest`, `seal`; LOOK.md kit line, KG7).
- E14. Divider with a diamond under the title, inside the plate. Reference: every shape. Composed: none. B. -> the kit's `divider` under the word. Need: `chrome.title_banner` lays it.
- E15. Skip's plate. Reference: gold rim, dark face, no rivets. Composed: `button.iron` with rivets, 132 wide. R (G2R-5; G2R-9 point 3).
- E16. Skip's icon. Reference: two filled orange-gold arrow heads. Composed: two pale chevrons. K (the Skip icon's drawing).
- E17. A second Skip. Reference: a plain word or a pill at the top right or bottom right beside the plated Skip on 7 of 16 pictures (upright moments 2, 3; sideways 1, 2, 3; iPad 3; computer 2); on upright moment 1 the only Skip is a plain word at the top right. Composed: one plated Skip, bottom left. R (LR144: one Skip cue, bottom left).
- E18. Dim. Reference: field and HUD sharp, lightly darkened. Composed: black 60% and a blur. R (LR-K2 (4), `w.dim`).

## Moment 1 (both parts)

Arrangement
- E19. Tilt. Reference: each card turned about 8 degrees away from the other; upright left card high, right card low; other shapes side by side with the vortex between. Composed: same places, cards straight. B. -> `rotate` on each card group. Need: the layout checks to take a turned box by its outer bounds (UNKNOWN whether they do).
- E20. Spread, iPad and computer. Reference: card centres 449 pt apart (iPad), about 770 px (computer). Composed: 294 pt, 402 px. B, with E21.

Size and weight
- E21. Part card size. Upright: reference 148 by 186, composed 144 by 191.5, MATCH. Sideways: 154 by 184 against 144 by 191.5, MATCH. iPad: 227 by 275 against 144 by 191.5. Computer: 379 by 457 against 191.5 by 257. B on iPad and computer. -> the part card's width a named size per shape. Need: that size in G2R-13.
- E22. Name on a part card. Reference: one line, about 17 pt (`Knight's Lance` whole). Composed: 18 pt, broken in two lines, because the iron frame leaves 116 pt. B. -> a thin-rimmed card (E23) gives the name about 130 pt.

Trim
- E23. Part card's frame. Reference: parchment card, thin gold rim, notched corners, a glow. Composed: `card.frame.default` (iron frame, parchment well). B. -> `panel.parchment.frame` if its rim is thin enough. Need: a word from the library on which kit piece is the parchment card; if none, K.
- E24. Wax seal on each part card's top edge (about 28 pt). Reference: every shape. Composed: none. B. -> `seal` lapping the top edge by half. Need: none.
- E25. Name's trim. Reference: upright, ink on parchment with a small diamond divider; other shapes, a gold word on a dark ribbon across the card's foot. Composed: plain ink. B. -> `divider` under the ink name on the upright phone, `ribbon.caption` on the others. Need: `w.ribbon` taking a card's width.
- E26. Vortex. Reference: a gold swirl joining the cards, sparks. Composed: a placeholder box. K (art: vortex; in my placeholder list).

## Moment 2 (drawn together)

- E27. Arrangement. Tilt as E19. B.
- E28. Weapon card. Reference: full strength, cracked, shards flying. Composed: whole, at reduced strength. B for the strength (-> full strength, the flash over its inner edge); K for cracks and shards (art: flash, shards).
- E29. Size. As E21 (the same cards).
- E30. Trim. Names on dark riveted ribbons on every shape (as E25, B); relic card lit (composed: glow ring, MATCH); flash between (K, art: flash).

## Moment 3 (the new card)

Arrangement
- E31. Tilt. Reference: about 4 to 6 degrees on every shape. Composed: straight. B, as E19.
- E32. Where it came from. Reference: one line `Knight's Lance + Gilded Spurs` on a parchment strip, dark ink, about 14 pt. Composed: two lines on the dark face, each with a 17 pt cut-out, 14 pt dim. B. -> one line on a parchment strip, names from the catalogue with ` + ` between. Need: a ruling that ` + ` is a sign and needs no key (no key holds it; GAME-PLAN-text lines 211 to 214); a parchment strip piece (`plate.row` is iron; if none, K).

Size and weight
- E33. Card size. Upright 298 by 346 against 289 by 361, MATCH. Sideways about 215 by 219 against 289 by 227 (wider, so the name keeps its size): MATCH in height. iPad about 370 by 430 against 289 by 361. Computer about 600 by 660 against 386 by 486.5. B on iPad and computer. Need: the new card's size per shape.
- E34. Name. Reference: about 37 to 40 pt upright (218 pt wide), about 43 iPad, about 68 computer. Composed: 28, 28, 39. B. Need: the size of the role `card title, large` per shape.

Trim
- E35. Seal on the card. Reference: about 46 pt with a star, lapping the top edge; on upright moment 3 with sprigs. Composed: 26 pt, plain. B for size (-> the banner seal's size); star K (KG7).
- E36. Divider with a diamond under the name. Composed: none. B. -> `divider`.
- E37. Name on a dark riveted ribbon (sideways, iPad, computer). Composed: on the face. B. -> `ribbon.caption` across the card.
- E38. Frame. Reference: red and gold frame with pointed corners that reach past the card, carved gold inner rim (upright moment 3: iron and gold). Composed: `card.frame.evolved`, a flat red band. K (`card.frame.evolved`).
- E39. Face. Reference: parchment on sideways, iPad and computer moment 3; dark on upright moment 3 and on every moment 4. Composed: dark everywhere. B. -> I would follow each picture; PROPOSAL instead: keep the dark face on moment 3 on every shape, so the card does not change its face as it comes to rest. I ask for a word.
- E40. Rays behind the card. Composed: a placeholder box. K (art: rays).

## Moment 4 (the resting card): the look Brandon praised

Arrangement
- E41. Upright, card and button. Reference: card 311 by 404 (about 250 to 654 pt), Continue 261 by 51 at about 693 to 743. Composed: card 341 by 503 (216 to 719), Continue 341 by 56 at 746 to 802. The composed card is 99 pt taller because its picture is 284 square; the painted picture is about 155 pt high and the words take the room. B. -> picture about 0.4 of the card's height; words at the reference's sizes (E46 to E48); card about 311 wide.
- E42. Sideways. Reference: an upright card 187 by 211, words about 10 pt, Continue 184 by 30. Composed: a wide card 561 by 215, picture at the left, words at the right, Continue 561 by 52. F: inside 187 pt (138 pt between the frame's bands) the words at the floors take about 215 pt (name 34, description 5 lines 85, used 3 lines 44, cue 52) and the stage is 245 pt; the painted button is under the 48 pt touch floor.
- E43. Skip on moment 4. Reference: Skip bottom left beside Continue on every shape. Composed: none (my PROPOSAL 9; R25 says `drawn on every reveal`). B unless PROPOSAL 9 is ruled.
- E44. The used line. Reference: on a parchment plaque, dark ink, about 13 pt, two lines. Composed: 12 pt dim on the dark face under a rule. B. -> the plaque of E32. Need: as E32.
- E45. The mount line. Reference: a gold-rimmed dark pill with a wing icon and gold words, one line. Composed: a 48 by 37 mount cut-out and 12 pt gold words, no pill. B for the pill (-> `pill.dark` holding cut-out and words). The cut-out in place of the wing: C if Screen 21's line holds here (`Put two distinct cut-outs next to the named stages`, SCREENS-run Screen 21); UNKNOWN for Screen 9, so I ask.

Size and weight
- E46. Name. Reference: about 33 pt upright, 37 iPad, 57 computer. Composed: 28, 28, 39. B.
- E47. Description. Reference: white, about 17 pt upright, 19 iPad, 27 computer, heavier. Composed: `small` 14 (computer 20), regular. B. Need: a card-body role at the reference's size and weight.
- E48. Continue. Reference: upright 261 by 51 with a word about 30 pt; iPad 319 by 56, word about 36; computer 511 by 90, word about 55. Composed: 341 by 56 with 19; 341 by 56 with 19; 458.5 by 78 with 27. B. Need: the main button's word size and height from G2R-13.
- E49. Picture. Reference: about 250 by 155 upright, about 215 by 140 iPad. Composed: 284 by 284, 284 by 174. B, with E41.
- E50. iPad and computer card. Reference: 329 by 431, 525 by 593. Composed: 341 by 393, 458.5 by 566.5. B (computer); iPad near.

Trim
- E51. Seal: about 46 pt with a star against 26 plain. B for size; star K (as E35).
- E52. Divider with a diamond under the name. Composed: none (a hair rule lower down). B. -> `divider`.
- E53. Frame: pointed corners and centre points top and bottom. K (as E38).
- E54. Spark bead on the right rim. Composed: not on moment 4 (only on `evolution_frame_loop`). B to show it at rest; the bead itself K (art: spark bead).
- E55. Soft rays behind the resting card. Composed: the frame's glow only. K (art: rays).
- E56. Continue's face. Reference: hammered amber, darker edge. Composed: flat yellow. K (`button.gold`; LOOK.md kit line).

## No reference

- `evolution_frame_loop`: no Round 6 picture. Round 4 `UI14-3` is a three-panel strip for the computer. I carry over `UI59` moment 4's card on each shape (E41 to E56) and show the bead at three places.

## Counts

Lines 56. A line that carries two letters is counted under each.
- B 43: E1, E2 (moments 1 to 3), E3, E5 to E12, E14, E19 to E25, E27 to E37, E39, E41, E43 to E52, E54.
- K 13: E13, E16, E26, E28, E30, E35, E38, E40, E51, E53, E54, E55, E56.
- R 4: E4, E15, E17, E18.
- F 2: E2 (moment 4), E42.
- C 0; one asked (E45).
- MATCH noted inside E21 (phones), E30 (the relic's light), E33 (phones).

## What I need (in one place)

1. Sizes by role per shape from G2R-13: title, the name under the banner, card title large, card body, main button word and height, `button2`, part card and new card widths.
2. The banner: crest on every shape (seal 52 lapping 23 on the upright phone), `divider` under the word, a height near the painted 80 pt.
3. The y where the run HUD ends on each shape, so the banner stands under it.
4. A parchment card with a thin rim, a parchment strip for a line of dark ink, a ribbon that takes a card's width: which kit pieces, or K.
5. Turned boxes (`rotate`) passing the layout checks by their outer bounds.
6. Words on three points: ` + ` as a sign (E32), Skip on moment 4 (E43), cut-out or wing on the mount line (E45), face of the moment 3 card (E39).

## Part 1 (G2R-13): what each B is built with

Written 10:22 PM MT, Mon Nov 30, 2026. Points are those of G2R-13 Part 1. Sizes are upright phone, sideways phone, iPad (pt), computer (px), by name from the tables; no number is typed into the module. O-numbers are lines of `out/evolve_fuse_choice/look/OPEN.md`.

Letters that change: E18 was R (LR-K2 (4)); point 34 re-rules it, so it is B and the library builds it (no blur; over live play the lighter working strength). E39 and E43 lose my PROPOSALS by point 2. Counts now: B 44, K 13, R 3, F 2.

Head
- E1, E2 (moments 1 to 3), E3. Point 35: the HUD's readouts are drawn above the dim, so the plate stands under the HUD's last row on the upright phone and under the clock, between the HUD's two blocks, on the sideways phone; the group fills down to Skip on iPad and computer. Place from the HUD's own boxes, not a typed number. E2 on moment 4 stays F: O12.
- E5 to E8. Point 20, second form: the library's one head part, an iron plate of its own with four rivets, the word in `display` by fit (46, 34, 64, 77; steps 1.0, 0.87, 0.74, 0.65, point 8). Point 21: plate 80, 62, 104, 172 high, up to 340, 305, 460, 742 wide, as wide as the word and its air ask. `EVOLUTION` holds at the first step on every shape (MEASURED 271 in 292, 200 in 265, 377 in 404, 454 in 662).
- E11, E12. Point 21: seal 57, 43, 80, 97 lapping the plate's top edge, on every shape; the crest as wide as the word, give or take a tenth. My PROPOSAL 15 (plate alone on the phones) falls by point 2.
- E14. The divider with a diamond: point 20 names it for the panel form; for the plate form I take the head part's own (`divider_under`) if the stamp gives it. Painted inside the plate on every shape.
- E9. The new weapon's name: `head` 24, 24, 40, 55, gold, in point 33's `rules` form. Open: O6.
- E10. Skip: `second`, plate 52, 52, 68, 96 with the word at 28, 28, 30, 45 (point 13 as corrected, correction 1; or `tool`, O13), stepped by the library (point 14), room rivet to rivet (point 15). No size passed.
- E17. A second Skip stays out: LR144 gives one plated Skip, bottom left (R, as written).

Moments 1 and 2
- E19, E27, E31. Tilt: the el key `rotate`, about 8 degrees on the parts and 4 to 6 on the new card, as painted. Part 1 gives no number: the angles are the painting's, held in one named pair in the module until the library names them.
- E20, E21, E29. Part card: iPad and computer take their own scale (point 12). No named width: O11.
- E22, E23. Point 29's picture tile: one thin rim, the picture to the rim less half of `S.pad_s`, no second frame; the name on one line in `name` 18, 18, 26, 42. STAND-IN `card.frame.default` until the kit has the parchment tile (point 44).
- E24. `seal` lapping each part card's top edge at half the small head seal (41, 36, 46, 64, point 21), from the library's name.
- E25, E30. Name's trim: `divider` under the ink name on the upright phone; `ribbon.caption` with the name in gold across the foot on the other shapes, as painted on each.
- E28. The weapon card at full strength (B); cracks and shards K.

Moment 3
- E32. One line in `small` 14, 14, 18, 26, ink on a parchment strip. Open: O7.
- E33. New card's size: O11.
- E34. Name: `display2` 32, 26, 44, 56 (steps 1.0, 0.87, 0.75, point 8). Open: O5.
- E35. Seal on the card: the small head seal 41, 36, 46, 64 (point 21). Star K.
- E36. `divider` under the name.
- E37. `ribbon.caption` across the card on sideways, iPad and computer.
- E39. Face: my PROPOSAL (dark on moment 3) falls by point 2; by point 3 the cluster is parchment (3 of 4 paintings). Open: O8.

Moment 4
- E41, E49. The card is built from the content at Part 1's sizes; the picture shrinks first so the card nears the painted 311 by 404. Width: O11.
- E43. My PROPOSAL 9 (no Skip at rest) falls by point 2: Skip is drawn as `second`, bottom left, unless Part 2 names the proposal. Open: O9.
- E44. `small`, ink, on the parchment strip of E32.
- E45. `pill.dark` (STAND-IN for the gold rim) holding the mount cut-out and the words in `small`, gold. My PROPOSAL 2 (48 pt cut-outs) falls where the painting shows another size. Open: O10.
- E46. Name: as E34.
- E47. Description: `body` 16, 16, 20, 28, Vollkorn Medium 500 on the dark face (point 6); stacked single lines at 1.1 pitch (point 10).
- E48. Continue: `main`, plate 56, 52, 80, 102 with the word at 32, 30, 38, 56 (point 13 as corrected); as wide as its word asks (point 16), not the card's width.
- E50. Resting card on iPad and computer: point 12; width O11.
- E51. Seal: as E35. E52. `divider` under the name.
- E54. The spark bead at rest: the placeholder stays on moment 4 (K for the bead).

PROPOSALS of mine that stand (they do not depart from the painting): rows level across the two part cards; the picture shrinks last at 125% and 150%; Skip on the dock's line; the extra ember air; the two additions at 150%.
