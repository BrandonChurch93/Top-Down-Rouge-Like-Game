# ASK4 RECORD - the Land view painted again on the four shapes (LDA-REDRAW-24)

Written 17:01:10 MT, Tue Dec 1 2026, by look_developer_a. These are look references, not judged. They follow root's working picks 368-370 and Project Planner's ask 4 (P2C-180 (f)). This is not Brandon's rule and not an approval: only Brandon approves a look.

Labels: MEASURED (by a tool with its proof), seen (by eye, not measured), UNKNOWN.

## My own picks

- Method, an edit call with the default model (model left unset): the composed picture is image 1, "the layout to keep", and the Round 6 painting is image 2, "the paint only". Reason: pick 369's own example, and the same model as Round 6.
- No knight sheet passed in. Reason: the composed picture shows the same place, and fewer pictures keep the layout image dominant.
- Sideways phone: the guide was padded by code to 16:9 with flat black bands (2556x1438), and the bands were cut by code after. Reason: the tool's widest shape is 16:9, and Round 6 cut filler bands the same way.
- Each painting is a lossless WebP of the raw, or of the band-cut crop; the largest px difference after decoding is 0. Reason: pick 368 names .webp; lossless keeps the raw's pixels.
- Tolerance for a place, my own: within 8 px and an edge-match score of at least 0.3. Reason: about a tenth of a seal's width.

## Results

| Shape | Painting | Bytes | sha256 | Size | C1 | C2 | C3 | C4 | C5 |
|---|---|---|---|---|---|---|---|---|---|
| UI71-3_t1 | Rouge lite Game - Round 7 UI71-3_m1 Tiers - Clean - 853x1844.webp | 1891722 | 91ebd2520ab27818384ea10e4856d3577c7efdfbf3b15b433fc38319f635dabb | 853x1844 | MEASURED ok (OCR + crops; "no other word" seen) | places MEASURED ok; states seen ok; seal 4 see faults | MEASURED place ok; no cover seen | MEASURED ok | seen ok |
| UI71-2_t1 | Rouge lite Game - Round 7 UI71-2_m1 Tiers - Clean - 1448x1086.webp | 1937040 | d7c02074090b37895a0cef52a3d3775855fd97e7bad55558d8ddc668fe957947 | 1448x1086 | MEASURED ok (OCR + crops; "no other word" seen) | places MEASURED ok; states seen ok; seal 4 see faults | MEASURED place ok; no cover seen | MEASURED ok | seen ok |
| UI71-4_t1 | Rouge lite Game - Round 7 UI71-4_m1 Tiers - Clean - 1673x769.webp | 1631674 | e057b61ae4e38582fc65db39b9dd6c6e7879fd4a6d33c1f2d86ae4c469b4ade2 | 1673x769 | MEASURED ok (OCR + crops; "no other word" seen) | places MEASURED ok; states seen ok; seal 4 see faults | MEASURED place ok; no cover seen | MEASURED ok | seen ok |
| UI71-1_t1 | Rouge lite Game - Round 7 UI71-1_m1 Tiers - Clean - 1672x941.webp | 1927472 | dfcad7a3e08e2070305eaea251e87e26d2ede8dbe28816780093b9d2c16137e0 | 1672x941 | MEASURED ok (OCR + crops; "no other word" seen) | places MEASURED ok; states seen ok; seal 4 see faults | MEASURED place ok; no cover seen | MEASURED ok | seen ok |

Tools, each with its proof: tools/c1_words.py, tools/c24_places.py, tools/seal_size.py (all v1).

- c1_words.py proof: the Round 6 painting fails on every shape. The composed guide passes whole-screen on the upright phone and the iPad; on the sideways phone it misses 1,997, and on the computer BORDERLAND and 1,997, so there those words were read on crops.
- c24_places.py proof: the guide against itself passes; the guide moved 20 take-px fails.
- seal_size.py proof: discs of 101 and 91 px are read as 101 and 91.

## Faults, all shapes

- Seal 4's size, by red extent (MEASURED). Seal 4 is 1-3 px narrower and 5-8 px taller than seals 1-3 on every shape, larger in box area, and within 1 px of the guide's own seal 4 on every shape.
  - Upright phone: take 110x106 / 109x105 / 108x105 / seal 4 108x111; guide scaled 110x106 / 109x107 / 109x107 / 108x112.
  - The order says seal 4 is no smaller than 1 to 3. By width it is 1-3% smaller, by height and area larger. This is a possible fault left for the eye, and the upright guide's known fault is carried over.
- OCR could not read some big or stylised words on the whole screen: START on the upright phone, +200 on the iPad. Crops read them.
- Sideways phone: 0.35% wider than 2556:1179 after the band cut (1673x769).
- "No other word" is seen, not measured, on all four.
- No fault of fact under C1-C5 was found, so no second take was painted.

## Calls

### UI71-3_t1

THE CALL (MEASURED)
- Clock: before Tue Dec  1 16:45:51 MST 2026, after 16:46:21 MST. One call, no failed calls.
- Free disk before it (its own step): 1,519,542,272 B.
- Method, my pick: an edit call with the default model (model left unset, as in Round 6). Image 1, the composed picture, is "the layout to keep"; image 2, the Round 6 painting, is "the paint only". No knight sheet passed in: the composed picture shows the same place.
- aspect_ratio "9:16" asked, background "opaque".
- Pass-ins, in order:
  1) Dusk Knight - Land View Composed Level Open upright_phone - 1179x2556.webp, 52086d285800a74d4c4a3828b0504f78a512dc3dd0b4ea74ee32f9e521aeadc1
  2) Rouge lite Game - Round 6 UI71-3_m1_c take 2 upright phone - Clean - 794x1741.webp, 266954864304ddcac016146cce5dcc0724fe2f3c72d3cb9f24ff527653b13a2f
- Raw as returned: "raw - UI71-3_m1 Tiers take 1 - 853x1844.png", 853x1844 PNG, 2514592 B, sha256 5301cb9002e6d9ffbdced2e3a8d070800dd73d20668eed06b2de8c9338b0261b.
- Painting: "Rouge lite Game - Round 7 UI71-3_m1 Tiers - Clean - 853x1844.webp", 1891722 B, sha256 91ebd2520ab27818384ea10e4856d3577c7efdfbf3b15b433fc38319f635dabb. Lossless WebP of the raw (the largest px difference after decoding is 0). Not cut, scaled or retouched.
- Size ended with: 853x1844, 0.4626 w:h against 1179:2556 = 0.4613, about 2.6 px too wide at this height. No filler band cut.


Prompt, word for word:

```
Repaint a mobile game screen, an upright phone screen in a tall narrow portrait shape (width to height about 1 to 2.17), keeping the layout of Image 1 exactly and taking only the paint from Image 2.

The pictures handed in, and what each one controls:
- Image 1 is THE LAYOUT TO KEEP. It binds every place, size and word. Keep, in the same place and size and order: the header plate across the top with its Back button (a gold arrow pointing left, no word), the title "BORDERLAND" over "KEEP" on two lines, and the wallet with gold coins and "1,997"; the ten round level seals in two rows of five with the short dashed way between them; the knight on his small round base; the level panel in the lower half and its gold START button. Every seal, plate, panel, button, badge and line of type stays as Image 1 draws it.
- Image 2 is THE PAINT ONLY: a painting of this same screen. Take from it only the painted world behind the parts: the green-and-gold grass and stone road of the open ground, the ruined walls and arches, the grey fog lying over the far and locked part of the land, the soft light and painted finish. Do NOT take from Image 2 its winding route, the knight's place beside seal 4, its "BACK" word, its "3:30" or "7:00", or any of its layout.

The route, as Image 1 draws it:
- Lower row, left to right: seals 1, 2, 3, 4, 5. Seals 1, 2 and 3 are red wax seals with a gold tick, won. Seal 4 is the red seal, open and selected, with a soft golden ring of light round it, the same size as seals 1 to 3 or a touch larger, never smaller. Seal 5 is a dark iron seal with a lock and a small round fire badge at its upper right.
- The dashed way climbs from seal 5 at the right up to the upper row.
- Upper row, right to left: seals 6, 7, 8, 9, 10, all dark iron seals with a lock. Seal 8 has a small round badge with a gate at its upper right; seal 10 has a small round crown badge at its upper right.
- The fog lies over the locked upper row and seal 5. The won seals stand on clear sunlit ground.
- The knight in red and silver on his brown horse, on his small round base, stands just behind and above seal 4, between the two rows, exactly where Image 1 has him. He covers no part of any seal.

The level panel, as Image 1 draws it, every word letter by letter:
"LEVEL 4"
"FEATURED EVENT"
"Ring or wall"
"BOSSES"
"Brigand Quarrelmaster" "03:30"
"Giant Battering Rammer" "07:00"
"Battlement Gargoyle" "10:00"
"LENGTH 10:00"
"FIRST CLEAR REWARD", a small stack of gold coins, "+200"
"START" on the big gold button.

Seal numbers "1" to "10" as Image 1 has them. No other word, letter or number anywhere.

Never: a red heart vial or any health bottle; anything in a pink-red; new icons, symbols or heraldry; extra seals, routes or buttons; a pressed, disabled or focused look on any button; glow beyond the soft ring round seal 4; tilt or perspective of the screen. The screen fills the whole picture edge to edge, no device frame.
```

### UI71-2_t1

THE CALL (MEASURED)
- Clock: before Tue Dec  1 16:50:09 MST 2026, after 16:50:47 MST. One call, no failed calls.
- Free disk before it (its own step): 1,508,655,104 B.
- Method, the same as the upright phone: an edit with the default model. Image 1, the composed picture, is "the layout to keep"; image 2, the Round 6 painting, is "the paint only".
- aspect_ratio "4:3" asked, background "opaque".
- Pass-ins, in order:
  1) Dusk Knight - Land View Composed Level Open ipad - 2048x1536.webp, f2c1de7c1365245eb7e4e2c695b1fdd7b17808f00d4e2d1b97d7672fa77fc12b
  2) Rouge lite Game - Round 6 UI71-2_m1 take 1 iPad - Clean - 1448x1086.webp, b74059c9e49218108ca8640894304ba098a538b01d8e0596ef5dd0f0b4887baf
- Raw as returned: "raw - UI71-2_m1 Tiers take 1 - 1448x1086.png", 1448x1086 PNG, 2587374 B, sha256 eff27e8d6a69df6845e1410a31dd44a934e71171085081b4f1c5011b5aca3ec7.
- Painting: "Rouge lite Game - Round 7 UI71-2_m1 Tiers - Clean - 1448x1086.webp", 1937040 B, sha256 d7c02074090b37895a0cef52a3d3775855fd97e7bad55558d8ddc668fe957947. Lossless WebP of the raw (the largest px difference is 0). Not cut, scaled or retouched.
- Size ended with: 1448x1086 = 1.3333, 4:3. No filler band cut.


Prompt, word for word:

```
Repaint a tablet game screen, an iPad screen held sideways in a 4:3 landscape shape, keeping the layout of Image 1 exactly and taking only the paint from Image 2.

The pictures handed in, and what each one controls:
- Image 1 is THE LAYOUT TO KEEP. It binds every place, size and word. Keep, in the same place and size and order: the header plate across the top with its Back button at the left (a gold arrow pointing left, no word), the small red seal beside it, the title "BORDERLAND KEEP" on one line, and the wallet at the right with gold coins and "1,997"; the ten round level seals in three rows with the short dashed way between them; the knight on his small round base; the level panel at the right and its gold START button. Every seal, plate, panel, button, badge and line of type stays as Image 1 draws it.
- Image 2 is THE PAINT ONLY: a painting of this same screen. Take from it only the painted world behind the parts: the green-and-gold grass and stone road of the open ground, the ruined walls and arches, the grey fog lying over the far and locked part of the land, the soft light and painted finish. Do NOT take from Image 2 its winding route, the knight's place beside seal 4, its "BACK" word, its "3:30" or "7:00", or any of its layout.

The route, as Image 1 draws it:
- Bottom row, left to right: seals 1, 2, 3, 4. Seals 1, 2 and 3 are red wax seals with a gold tick, won. Seal 4 is the red seal, open and selected, with a soft golden ring of light round it, the same size as seals 1 to 3 or a touch larger, never smaller.
- The dashed way rises from seal 4 to the middle row.
- Middle row, right to left: seals 5, 6, 7, dark iron seals with a lock. Seal 5 at the right has a small round fire badge at its upper right.
- The dashed way rises at the left from seal 7 to the top row.
- Top row, left to right: seals 8, 9, 10, dark iron seals with a lock. Seal 8 has a small round badge with a gate at its upper right; seal 10 has a small round crown badge at its upper right.
- The fog lies over the locked middle and top rows. The won seals stand on clear sunlit ground with ruins.
- The knight in red and silver on his brown horse, on his small round base, stands just behind and above seal 4, between seal 4 and seal 5, exactly where Image 1 has him. He covers no part of any seal.

The level panel, as Image 1 draws it, every word letter by letter:
"LEVEL 4"
"FEATURED EVENT"
"Ring or wall"
"BOSSES"
"Brigand Quarrelmaster" "03:30"
"Giant Battering Rammer" "07:00"
"Battlement Gargoyle" "10:00"
"LENGTH 10:00"
"FIRST CLEAR REWARD", a small stack of gold coins, "+200"
"START" on the big gold button.

Seal numbers "1" to "10" as Image 1 has them. No other word, letter or number anywhere.

Never: a red heart vial or any health bottle; anything in a pink-red; new icons, symbols or heraldry; extra seals, routes or buttons; a pressed, disabled or focused look on any button; glow beyond the soft ring round seal 4; tilt or perspective of the screen. The screen fills the whole picture edge to edge, no device frame.
```

### UI71-4_t1

THE CALL (MEASURED)
- Clock: before Tue Dec  1 16:54:10 MST 2026, after 16:54:45 MST. One call, no failed calls.
- Free disk before it (its own step): 1,493,389,312 B.
- Method. The tool's widest shape is 16:9, and the guide is 2556:1179 (2.168).
  - My pick: pad the guide by code to 16:9 with flat black bands (129 px above, 130 below: 2556x1438), and ask that the bands stay black, to be cut away.
  - Then cut the bands by code from the returned picture, as Round 6 did.
  - Then the same edit as the other shapes: the padded guide as the layout to keep, the Round 6 painting as the paint only. Default model, aspect_ratio "16:9", background "opaque".
- Pass-ins, in order:
  1) read/guide_sideways_padded_16x9 - 2556x1438.png, b3cbc3a4d66b98d14a445d20a9c0cb6f259963a546776a368fd54a3773173f9d. Made from "Dusk Knight - Land View Composed Level Open sideways_phone - 2556x1179.webp" (74406efb6e24b95a18b4ea292af51901554a18d5e1176e6ad25ac839379621db), pasted unscaled at y 129.
  2) Rouge lite Game - Round 6 UI71-4_m1 take 2 sideways phone - Clean - 1846x852.webp, 1ecdef4bccb09d4bcbb4cf08c439a65d76e199111a0c1438c7f87baf7cfe9b6b
- Raw as returned: "raw - UI71-4_m1 Tiers take 1 - 1673x940.png", 1673x940 PNG, 2263780 B, sha256 8109b83461d3a29cae0a2e896c2fd4374ed6eeffa8cfda50aadf5ec8ec03e269.
  - Black bands kept: rows 0-82 and 854-939 have a largest value of 2 above and 3 below.
  - Rows 83 and 853 are part-dark edge rows (row means 39.2 and 9.6). The screen is rows 84-852.
- Cut by code: rows 84-852 kept, full width. crop_rows84-852.png, 070ecb9a67e7f08f73f21ec3b04c8f9dff176389fabd9317dc2ea9c8c32f7bbe.
- Painting: "Rouge lite Game - Round 7 UI71-4_m1 Tiers - Clean - 1673x769.webp", 1631674 B, sha256 e057b61ae4e38582fc65db39b9dd6c6e7879fd4a6d33c1f2d86ae4c469b4ade2, lossless WebP of the crop (the largest px difference is 0). No scaling or retouch.
- Size ended with: 1673x769 = 2.1756, against 2556:1179 = 2.1679 (0.35% wide). Keeping rows 83 and 853 would give 2.170, with part-black edge rows.


Prompt, word for word:

```
Repaint a mobile game screen, a phone held sideways, keeping the layout of Image 1 exactly and taking only the paint from Image 2. Image 1 is the very wide phone screen with a flat black band above it and a flat black band below it. Keep both black bands exactly as they are, flat pure black from edge to edge, with nothing painted in them: they will be cut away. Paint only the screen between them.

The pictures handed in, and what each one controls:
- Image 1 is THE LAYOUT TO KEEP. It binds every place, size and word. Keep, in the same place and size and order: the header plate at the upper left with its Back button (a gold arrow pointing left, no word), the title "BORDERLAND KEEP" on one line, and the wallet with gold coins and "1,997"; the ten round level seals in two rows of five with the short dashed way between them; the knight on his small round base; the tall level panel at the right with its slim scroll bar at its right edge, and its gold START button. Every seal, plate, panel, button, badge and line of type stays as Image 1 draws it.
- Image 2 is THE PAINT ONLY: a painting of this same screen. Take from it only the painted world behind the parts: the green-and-gold grass and stone road of the open ground, the ruined walls and arches, the grey fog lying over the far and locked part of the land, the soft light and painted finish. Do NOT take from Image 2 its winding route, the knight's place beside seal 4, its "BACK" word, its "3:30" or "7:00", its "LENGTH" or reward lines, or any of its layout.

The route, as Image 1 draws it:
- Lower row, left to right: seals 1, 2, 3, 4, 5. Seals 1, 2 and 3 are red wax seals with a gold tick, won. Seal 4 is the red seal, open and selected, with a soft golden ring of light round it, the same size as seals 1 to 3 or a touch larger, never smaller. Seal 5 is a dark iron seal with a lock and a small round fire badge at its upper right.
- The dashed way climbs from seal 5 at the right up to the upper row.
- Upper row, right to left: seals 6, 7, 8, 9, 10, all dark iron seals with a lock. Seal 8 has a small round badge with a gate at its upper right; seal 10 has a small round crown badge at its upper right.
- The fog lies over the locked upper row and seal 5. The won seals stand on clear sunlit ground with ruins.
- The knight in red and silver on his brown horse, on his small round base, stands just behind and above seal 4, between the two rows, exactly where Image 1 has him. He covers no part of any seal.

The level panel, as Image 1 draws it, every word letter by letter and with the same line breaks:
"LEVEL 4"
"FEATURED EVENT"
"Ring or wall"
"BOSSES"
"Brigand" over "Quarrelmaster" on two lines, with "03:30" at the right
"Giant" over "Battering Rammer" on two lines, with "07:00" at the right
"Battlement Gargoyle" "10:00"
then the list ends, and below it "START" on the big gold button.

Seal numbers "1" to "10" as Image 1 has them. No other word, letter or number anywhere.

Never: a red heart vial or any health bottle; anything in a pink-red; new icons, symbols or heraldry; extra seals, routes or buttons; a pressed, disabled or focused look on any button; glow beyond the soft ring round seal 4; tilt or perspective of the screen; a device frame.
```

### UI71-1_t1

THE CALL (MEASURED)
- Clock: before Tue Dec  1 16:57:50 MST 2026, after 16:58:24 MST. One call, no failed calls.
- Free disk before it (its own step): 1,479,962,624 B.
- Method, the same as the other shapes: an edit with the default model. Image 1, the composed picture, is "the layout to keep"; image 2, the Round 6 painting, is "the paint only".
- aspect_ratio "16:9", background "opaque". The prompt is the upright phone's with four changes for this shape: the opening shape line, the header line, the panel's place, and "with ruins".
- Pass-ins, in order:
  1) Dusk Knight - Land View Composed Level Open computer - 1920x1080.webp, c2e08a9c267a45b34fd5737d665f40846a0f4502ed1a615ae9c4650b20debd93
  2) Rouge lite Game - Round 6 UI71-1_m1 take 1 computer - Clean - 1672x941.webp, d70de232fcd5086bcd953eae0058d1cd4b98719d92a168e0ea08ae9e0bd8a127
- Raw as returned: "raw - UI71-1_m1 Tiers take 1 - 1672x941.png", 1672x941 PNG, 2613110 B, sha256 38ce10d66d477ed8a91bddd64ca53affa2a84b276b6d19d82f34a3b944a16946.
- Painting: "Rouge lite Game - Round 7 UI71-1_m1 Tiers - Clean - 1672x941.webp", 1927472 B, sha256 dfcad7a3e08e2070305eaea251e87e26d2ede8dbe28816780093b9d2c16137e0, lossless WebP of the raw (the largest px difference is 0). Not cut, scaled or retouched.
- Size ended with: 1672x941 = 1.7768 against 16:9 = 1.7778. No band cut.


Prompt, word for word:

```
Repaint a computer game screen in a 16:9 landscape shape, keeping the layout of Image 1 exactly and taking only the paint from Image 2.

The pictures handed in, and what each one controls:
- Image 1 is THE LAYOUT TO KEEP. It binds every place, size and word. Keep, in the same place and size and order: the header plate at the upper left with its Back button (a gold arrow pointing left, no word), the small red seal beside it, the title "BORDERLAND KEEP" on one line, and the wallet with gold coins and "1,997"; the ten round level seals in two rows of five with the short dashed way between them; the knight on his small round base; the tall level panel at the right and its gold START button. Every seal, plate, panel, button, badge and line of type stays as Image 1 draws it.
- Image 2 is THE PAINT ONLY: a painting of this same screen. Take from it only the painted world behind the parts: the green-and-gold grass and stone road of the open ground, the ruined walls and arches, the grey fog lying over the far and locked part of the land, the soft light and painted finish. Do NOT take from Image 2 its winding route, the knight's place beside seal 4, its "BACK" word, its "3:30" or "7:00", or any of its layout.

The route, as Image 1 draws it:
- Lower row, left to right: seals 1, 2, 3, 4, 5. Seals 1, 2 and 3 are red wax seals with a gold tick, won. Seal 4 is the red seal, open and selected, with a soft golden ring of light round it, the same size as seals 1 to 3 or a touch larger, never smaller. Seal 5 is a dark iron seal with a lock and a small round fire badge at its upper right.
- The dashed way climbs from seal 5 at the right up to the upper row.
- Upper row, right to left: seals 6, 7, 8, 9, 10, all dark iron seals with a lock. Seal 8 has a small round badge with a gate at its upper right; seal 10 has a small round crown badge at its upper right.
- The fog lies over the locked upper row and seal 5. The won seals stand on clear sunlit ground with ruins.
- The knight in red and silver on his brown horse, on his small round base, stands just behind and above seal 4, between the two rows, exactly where Image 1 has him. He covers no part of any seal.

The level panel, as Image 1 draws it, every word letter by letter:
"LEVEL 4"
"FEATURED EVENT"
"Ring or wall"
"BOSSES"
"Brigand Quarrelmaster" "03:30"
"Giant Battering Rammer" "07:00"
"Battlement Gargoyle" "10:00"
"LENGTH 10:00"
"FIRST CLEAR REWARD", a small stack of gold coins, "+200"
"START" on the big gold button.

Seal numbers "1" to "10" as Image 1 has them. No other word, letter or number anywhere.

Never: a red heart vial or any health bottle; anything in a pink-red; new icons, symbols or heraldry; extra seals, routes or buttons; a pressed, disabled or focused look on any button; glow beyond the soft ring round seal 4; tilt or perspective of the screen. The screen fills the whole picture edge to edge, no device frame.
```

## Limits

- stamp.py not run.
- Raws kept as returned in r6/kit7/ASK4/<shape>_t1/.
- Free disk at writing: 1469722624 B, above my line of 1,300,000,000 B. It fell from 1,529,946,112 B at 16:45, more than my files add.
