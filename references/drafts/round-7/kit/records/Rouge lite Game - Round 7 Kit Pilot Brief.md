# The kit pilot (Round 7): brief from root, 1:59 AM MT, Mon Nov 30, 2026

From Project Planner's mail received about 1:49 AM MT. Every decision in it is Project Planner's PROPOSAL and Brandon's to change. Nothing here is Brandon's approval of a picture. Label what you report MEASURED, STATED or UNKNOWN. Times in Mountain Time from `TZ=America/Boise date`. Plain words, no italics, no emojis, no exclamation points.

WHY. Screens are no longer painted whole. Code composes each screen from painted blank parts, the real typeface, and the painted art that exists. So the parts must be blank, flat, straight, cut clean, and long enough that nothing grained is ever stretched.

READ FIRST (all in the pack): `KIT-PARTS.md` (the line of each of your parts in section 1; section 5; section 6 whole), `KIT-RULINGS.md` (LR-K1, LR-K2), `RULINGS-3.md` (G22), `kit_parts.json`. The rulings govern over the order. Where they differ, follow the ruling and tell root.

THE FIVE PICTURES (paint sizes are what is asked; code measures what comes back and uses that):
- K13, canvas 1672 x 941, flat magenta #FF00FF: `button.gold` normal 1576 x 185 (plain middle 1465 long, each end cap about 55) above `button.iron` normal 1576 x 180 (plain middle 1475 long, each end cap about 50).
- K01, canvas 1536 x 1024, flat magenta: `panel.frame`, 1440 x 928, hollow. Iron band, thin gold inner line, one rivet at each corner, corners about 108 px, the four corners the same. Each straight edge plain along its whole length between the corners (top and bottom 1224 px, sides 712 px). The middle is the same flat magenta.
- K04, canvas 1536 x 1024, no key colour: `floor.iron`, the whole picture plain dark iron and leather, even light, no darker edges or corners, no seams, objects, frame or rivets.
- K05, canvas 1536 x 1024, no key colour: `floor.parchment`, the whole picture plain parchment, the same rules.
- K15, canvas 1536 x 1024, flat magenta: `tab` unselected (dark iron) and `tab` selected (gold-faced), the same piece twice, same size and outline, 1440 x 294 each (plain middle 1369 long, each end cap about 35); and two square pips, `pips` square_filled and square_empty, 180 x 180 each.

THE LOOK PICTURE, handed in every time: `Rouge lite Game - Round 4 UI17-1 - Clean - 1671x941.png` ("match this metal, gold line, rivets and wear; change nothing about the style"). Light from the upper left.

THE WORDS. Start from section 6, lines 1 to 11 and 13, and the model order for the gold button. Change them where a take shows they are needed, and write down exactly what you sent each time and what it did. Project Planner generated nothing: none of the words are tested, and your record of what worked is one of the pilot's results.

NEVER: a letter, number, symbol, heraldry or scratch that looks like writing; an icon; a pressed, disabled, locked or focused look; glow, rays, sparkles, dust; a cast shadow or floor outside a piece; tilt, curve, perspective, depth of field. No red heart vial anywhere (G21).

TAKES. One picture at a time. A call that fails or returns no picture is run again and is not a take. A take is judged only by the cutter's checks (section 6, "For the cutter", lines 1 to 7), never by taste. Two tries the same way at most (LR229). If the second fails the same check, do not paint a third the same way: change the method and say so. The methods the order names: split a crowded picture in two (K13 as two pictures, K15 as tabs and pips apart); for a plate, keep the best piece and let code rebuild its centre from the floor (G22, way 2). Keep every take.

THE CUT. knight_builder_a is writing the one cutter (`kitcut7.py`) with every section 6 check and tested controls. It is sent to you as soon as it exists. Until then run your own quick checks so you do not wait: the four corners are one flat colour and it is the key colour; the count of pieces after removing the key; no piece touches another or the edge and each keeps about 48 px of key around it; each plate's plain middle, measured; the two end caps against each other flipped; nothing that reads as a letter. Send each raw picture to root the minute it exists, with your readings. The readings that count are the cutter's.

SEND BACK, per picture and per take (as files, in one tar per picture):
- the raw picture exactly as the generator returned it, named `Rouge lite Game - Round 7 Kit K13 Take 1 Raw - 1672x941.png` (code, take and true size changed to suit);
- `K13_t1.txt`: the full words sent, what was handed in, the generator and its settings, the size asked and the size returned, failed calls, the time;
- your readings, and one line on what in the order's words did not work and what you changed.
Root files the pictures in the repo. You do not push.

WHO. look_developer_b: K13 and K15. look_developer_a: K01, K04 and K05. knight_builder_a: the cutter, the official cut of all five, and the two proofs by code. knight_builder_b: the cut of the 30 base weapon and relic icons from the passed Round 3 sheets.
