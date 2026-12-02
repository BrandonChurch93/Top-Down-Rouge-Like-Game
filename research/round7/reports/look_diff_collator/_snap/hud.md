# HUD (UI56): the look, reference against composed

HUD writer, Mon Nov 30, 2026, 9:33 PM MT. Labels: MEASURED, STATED, UNKNOWN, PROPOSAL.
Letters: R a ruling says so. F a floor cannot be held otherwise. C the plan corrects the painting's content.
K the kit lacks the piece. B to be rebuilt to the reference.

## Sheets (reference left or top, composed right or bottom, one scale)

All in `out/hud/look/`. Composed pictures are the 7:05 PM set at Text size 100%. All nine sheets opened.

| Sheet | Reference (Round 6 clean) | Why this reference |
| --- | --- | --- |
| `hud_lord_fight_upright_phone.jpg` | `UI56-1 take 2` | the moment's own reference |
| `hud_ready_mark_upright_phone.jpg` | `UI57-3_m1 take 2` | the moment's own reference (the lord Guarded, Phase 2 of 3) |
| `hud_wave_upright_phone.jpg` | `UI57-3_m2` | no waves reference; nearest upright HUD |
| `hud_wave_sideways_phone.jpg` | `UI57-4_m2` | same values as fixture A (Level 21, 79 / 100, 624, 2,504) |
| `hud_wave_ipad.jpg` | `UI57-2_m2` | same values as fixture A |
| `hud_wave_computer.jpg` | `UI57-1_m2` | same values as fixture A |
| `hud_lord_fight_sideways_phone.jpg` | `UI57-4_m2` | no lord reference on this shape; the Giant's bar stands in |
| `hud_lord_fight_ipad.jpg` | `UI57-2_m2` | the same |
| `hud_lord_fight_computer.jpg` | `UI57-1_m2` | the same |

UNKNOWN: Round 6 has no UI56 on the three wide shapes and no reference of a HUD in waves. UI57 m3 to m7 on each
shape (Dread, Runner, Twins) were opened as small contact sheets only; their HUD rows are the same as m2.

## Sizes read from the references

MEASURED by eye on crops at a known scale, reference over composed. Error about 1.5 pt (computer 2 px). Type
sizes are judged from digit and capital heights, so they are the weakest numbers here. The lead's measurers
will have better ones; where they differ, theirs stand. Composed sizes are STATED from my layout files.

| Part | Upright ref, mine | Sideways ref, mine | iPad ref, mine | Computer ref, mine |
| --- | --- | --- | --- | --- |
| Level word and health numerals | 14, 14 | 15.5 and 17, 14 | 21 and 24, 18 | 31 and 34, 25 |
| Clock numerals | 22, 22 | 28, 22 | 37, 28 | 60, 40 |
| Gold and kills numerals | 14.5, 14 | 16, 14 | 21, 18 | 36, 25 |
| Coin and skull icons | 17, 14 | 22, 14 | 29, 18 | 47, 25 |
| Gold and kills plate height | 21, 24 | 26, 24 | 37, 30 | 59, 40 |
| Seal across | 25, 30 | 31, 30 | 45, 40 | 71, 56 |
| Health bar, wide by high | 92 by 19, 171 by 20 | 108 by 20, 130 by 20 | 170 by 32, 200 by 26 | 260 by 50, 300 by 34 |
| Experience bar height with its rim | 12, 12 | 9.5, 12 | 17, 14 | 27, 16 |
| Slot | 24, 24 | 30, 24 | 44, 42 | 69, 62 |
| Pause box | 55, 48 | 55, 48 | 80, 48 | 73, 67 |
| Boss name | 14, 14 | 17, 14 | 25, 16 | 33, 22 |
| Boss bar height | 16.5, 16 | 14, 16 | 24, 20 | 36, 26 |

Read plainly: on the upright phone my sizes match the painting. On the three wide shapes the painting is 1.2 to
1.5 times mine. The largest gaps are the clock, the coin and skull icons, the Pause box on the iPad, and the
whole computer row.

## Arrangement

| No. | Shape | Reference | Composed | Letter |
| --- | --- | --- | --- | --- |
| A1 | touch shapes | HUD runs to the screen's edge (upright from y 5; sideways x 27 to 825) | inside the design box (upright from y 60; sideways x 59 to 793; iPad from y 32) | R: LR-U5 (1) and (3) |
| A2 | touch shapes | experience bar across the full width, Pause box under it | Pause box in the box's top right corner, the bar ends 8 pt before it | R: LR-U5 (4) on the upright phone, `S.pause_box` on the other two. The computer matches the reference |
| A3 | upright | clock on the level row, right of health | clock on the slot rows (y 110 to 138) | B |
| A4 | upright | health bar 92 pt, ends well before the clock | health bar 171 pt, runs to the Pause box | B (goes with A3) |
| A5 | upright | gold over kills beside the Pause box, on the level row and the next | gold over kills right of the slot rows, under the Pause box | F: the level row with its longest values (Level 199 +9, 9,999 / 9,999, 15:00, 9,999,999) would end at x 418 (plate to 146, then 4 + 101 + 6 + 55 + 6 + 100); the row ends at x 321. Kills under gold, right aligned, is LR35 |
| A6 | upright | boss name and bar right of the slots; the HUD's lowest edge is the Phase tag at y 140 (195 inside the box) | name, bar and under-row across the width under the slots; lowest edge y 250 | F: the longest name is 230.9 pt and needs 251 with its plate; the room right of the slots is 199 (x 178 to 377). LR11 asks for the painted place; my PROPOSAL of 2:18 PM is not ruled yet |
| A7 | upright | name plate, bar and tags touch: 57 pt high together | 24 + 6 + 16 + 8 + 28 = 82 pt | B |
| A8 | upright | Guarded and Phase side by side at the bar's right end | Guarded at the bar's left end, Phase at its right end | R: `SCREENS-run.md` line 942 and LR140 |
| A9 | upright | a small chest plate under the Phase tag | chest and arrow in a 32 pt box on the screen's right edge, at the chest's height | C: the plan's guide arrow stands on the screen's edge toward the chest (LR-K10 (4)) |
| A10 | wide shapes | gold and kills plates side by side, about 8 pt apart, against the Pause box | each plate right aligned in a room for its longest value: 35 pt apart sideways, 43 iPad, 59 computer | B |
| A11 | wide shapes | seal, level plate and health bar are one joined strip | level plate, a 4 to 6 pt gap, then the health bar | B |
| A12 | wide shapes | the name plate sits on the boss bar | 6 to 8 pt between plate and bar | B |
| A13 | wide shapes | name plate holds the name only (a Giant has no phases) | the lord's plate holds name and `Phase 1 of 3` | R: LR140 (phase words in the plate on the wide shapes) |
| A14 | iPad, computer | second slot row flattened (iPad 21 pt high) or cut off (computer) | two full rows of six | C: LR10, two rows of six. The painting is a fault here |
| A15 | all | no hit number | a sample hit number (164) by the lord | C: the state shows Damage numbers, big hits only, the plan's default; values are samples (my PROPOSAL 7) |

## Size and weight

| No. | Shape | Difference (reference, then composed) | Letter |
| --- | --- | --- | --- |
| S1 | upright | Pause box 55, 48 | R: LR-U5 (4), x 329 to 377 |
| S2 | upright | coin and skull icons 17, 14: the painted icons fill their plates | B |
| S3 | upright | Guarded and Phase tags 18.6 high in regular weight, 28 high in bold | B (goes with A7) |
| S4 | sideways | slots 30, 24 | B |
| S5 | sideways | clock 28, 22 | B |
| S6 | sideways | level word 15.5 and health numerals 17, both 14 | B |
| S7 | sideways | gold and kills: numerals 16, 14; icons 22, 14; plates 26 high, 24 | B |
| S8 | sideways | Pause box 55, 48 | B (48 is the library's `S.pause_box`; LR223 tests it as this size or more) |
| S9 | sideways | boss name 17, 14 | B |
| S10 | iPad | clock 37, 28 | B |
| S11 | iPad | level word 21 and health numerals 24, both 18; health bar 32 high, 26 | B |
| S12 | iPad | gold and kills: numerals 21, 18; icons 29, 18; plates 37 high, 30 | B |
| S13 | iPad | Pause box 80, 48 | B |
| S14 | iPad | boss name 25, 16; plate 32 high, 30; bar 24 high, 20 | B |
| S15 | iPad | seal 45, 40; experience bar 17 with its rim, 14 | B |
| S16 | computer | clock 60, 40 | B |
| S17 | computer | level word 31 and health numerals 34, both 25; health bar 50 high, 34 | B |
| S18 | computer | gold and kills: numerals 36, 25; icons 47, 25; plates 59 high, 40 | B |
| S19 | computer | seal 71, 56; slots 69, 62; Pause box 73, 67; experience bar 27 with its rim, 16 | B |
| S20 | computer | boss name 33, 22; bar 36 high, 26 | B |
| S21 | all | level word in regular weight; mine bold | B |
| S22 | wide shapes | health bar shorter and higher in the painting; mine longer and lower (see the table) | B |

## Trim

| No. | Shape | Difference (reference, then composed) | Letter |
| --- | --- | --- | --- |
| T1 | all | seal carries a pale star; plain red wax | K: `seal` (KG7) |
| T2 | all | level plate is angled iron with a gold rim; a rounded `pill.dark` with a thin rim | K: no HUD level plate. `plate.pointed` is the nearest |
| T3 | all | health bar has a gold rim, a rivet at its tip, a glossy fill; iron track, flat fill, dark left point | K: `bar.health.track`, `bar.fill.red`. The dark point waits on G2R-8 |
| T4 | all | experience bar has a gold rim with arrow tips and a bright fill; iron track, flat blue | K: `bar.xp.track` (the tool's note: joins fail), `bar.fill.cyan` |
| T5 | all | clock is bare cream numerals with a dark outline; numerals on a dark gold-rimmed plate | B. My measure for the plate: bare numerals read 2.62 to 1 on bright grass |
| T6 | wide shapes | a gold four-point spark with a tail on each side of the clock, about 22 pt long sideways; none sideways, and on iPad and computer a faint thin spark in a 22 by 14 and 44 by 26 box | B for the size and the sideways phone; K for the piece: `timer.flourish` draws thin |
| T7 | all | gold and kills in angled gold-rimmed plates, both numbers white; rounded `pill.dark`, the gold number gold | K for the plate; B for the number's colour |
| T8 | all | slots have a bevelled bronze rim and rounded corners; flat thin iron squares | K: `slot` |
| T9 | all | rank shown as gold stars, earned ones only; five diamonds, filled and empty | K: the kit's rank pips are `pips.diamond` filled and empty (KIT-RULINGS point 1). UNKNOWN which row chose diamonds over stars |
| T10 | phones | the word READY on a tag, letters about 5 pt; a gold frame and a corner star, no word | R: LR142 |
| T11 | all | Pause box has a heavy gold rim and large cream bars; iron rim, smaller bars | K: `button.iconbox`; `icon.pause` is a placeholder |
| T12 | all | boss name plate has a gold rim and end rivets; `plate.pointed`, thin rim | K: `plate.pointed` |
| T13 | all | boss bar has a gold rim, pointed ends, a glossy fill; iron track, flat fill | K: `bar.boss.track` (the tool's note: joins fail) |
| T14 | upright | Guarded: a white lattice over the held fill; dark slanted stripes | B |
| T15 | upright | Guarded and Phase tags are gold-rimmed; thin-rimmed `plate.pointed` | K: `plate.pointed` |
| T16 | upright | chest marker is a gold-rimmed pointed plate; a dark rounded square | K: no marker plate; `button.iconbox` look is the nearest |
| T17 | all | painted ring of palisade and banners, ruins, a brook; a stand-in field and a line for the ring | K: art not painted (placeholder; not part of the HUD) |

## Counts

MEASURED by counting the rows above: 54 differences. By the first letter of each row: B 30, K 13, R 6, C 3,
F 2. Two rows carry two letters: T6 (B, and K for the piece) and T7 (K, and B for the number's colour).

## How I would rebuild each B, and what I need

1. Sizes on the three wide shapes (S4 to S20, S22): take the ruled sizes per role per shape from G2R-13 into my
   `_T` table and the `hud`, `hud_clock`, `hud_name` roles. I need from the library: the three HUD roles at the
   ruled sizes per shape; `S.pause_box` at the ruled size on sideways phone, iPad and computer.
2. Icons in the gold and kills plates (S2, S7, S12, S18): draw the icon at the plate's inner height, not at the
   word's height. Mine alone. The painted coin and skull are also orders to the painters (placeholders today).
3. Upright level row (A3, A4): health bar at the least width its longest value needs (101 pt), the clock after
   it on the same row. PROPOSAL, summed from my layout's numbers, not built: plate ends x 146, health 150 to 251, clock 257 to 312, Pause
   box 329. The clock's centre is then at x 285, 88 pt right of the middle (painted: 21 pt right). If the lead
   wants the clock nearer the middle, health gives way only by dropping the longest value. That is a ruling.
4. Upright boss block (A7, S3): plate on the bar, tags 20 pt high right under it, regular weight. Saves about
   20 pt of field. Mine alone. A6 stays F unless a long name may take two lines; that is a ruling too.
5. Gold and kills side by side (A10): kills against the Pause box, gold 8 pt left of it; gold moves when kills
   gains a digit. Mine alone.
6. One joined strip (A11, S21): level plate and health bar touch, level word in the ruled weight. I need a
   track whose left end is flat, or leave to lay the health bar's left point under the plate.
7. Name plate on the bar (A12): no gap on the wide shapes. Mine alone.
8. Clock without a plate (T5): I need from the library a numeral style with a dark outline and soft shadow, and
   from the tool builder a contrast check that reads numerals against their outline.
9. Clock ornaments (T6): both sides on the three wide shapes at the ruled length. I need a heavier
   `timer.flourish` from the kit; the piece as loaded stays faint at any size.
10. Gold number in white (T7) and the Guarded lattice (T14): the first is mine alone; the second needs a
    crossed hatch from the tool (it draws slanted stripes today).

## Shapes and moments with no reference

- Waves (`hud_wave`, the three damage number moments, `hud_mount_health_bar_off`, `hud_levelups_waiting`, the
  four stick moments): no painted waves HUD. They carry the top rows of UI57 m2 on each shape.
- The lord on the wide shapes (`hud_lord_fight`, `hud_ready_mark`, `hud_chest_arrow`, `hud_guide_arrows_off`):
  they carry the Giant's name plate and bar of UI57 m2, with the phase words in the plate (LR140) and Guarded
  under the bar.
- The stick: no reference on any shape; it stays as R5 and LR-K8 give it.

## What the composed HUD keeps that the painting lacks

Not differences to rebuild, for the reviewer: every word at 12 pt or more (the painted READY is about 5 pt on
phones); nothing outside the design box; two whole slot rows on every shape; rooms that hold the longest values.

## After G2R-13 Part 1 (added 10:23 PM MT; nothing above is changed)

Read: `RULINGS-G2.md` from "## G2R-13, Part 1", all of it. STATED: Part 1 names no HUD role, no HUD slot size, no
HUD plate and no Pause box size. So no B line of the HUD gets a ruled size from Part 1 alone. Below, each B line
has the table row I would build it with (point 7 unless said), and the number of its question in
`out/hud/look/OPEN.md` where it waits on Part 2. Sizes: upright phone, sideways phone, iPad, computer. Nothing is
typed into my module: a role's size is read from the library, a plate's and a bar's height come from their words.

### Letters that change

| Line | Was | Now | Why |
| --- | --- | --- | --- |
| S8 | B | R | Sideways Pause box 48: LR-U5 with LR-K4 (x 745 to 793, y 12 to 60). I named only `S.pause_box` before |
| S21 | B | R | The level word stays bold: point 6, every word Vollkorn Bold |
| S3 | B | B and R | The tags' height is rebuilt (20, not 28). Their bold weight stands: point 6 |
| S5 | B | B and R | Sideways clock: built in the phones' one size, not the painted 31: point 9 |

MEASURED by counting again: B 28, K 13, R 8, C 3, F 2 of 54.

### Each B line, the part and the size

| Line | Built with | Open |
| --- | --- | --- |
| A3 | upright clock on the level row, fixed at x 257 to 317; `head` 24 | 2, 4 |
| A4, S22 | health bar as wide as its longest value asks in its role (101 pt upright in `small`), as high as its numerals' line and pad | 1 |
| A7, S3 | upright boss block: name plate on the bar, tags right under it, 20 pt high, `small` Bold; 57 pt together | 5 |
| A10 | wide shapes: kills against the Pause box, gold `S.gap` left of it | none |
| A11 | level plate and health bar joined, no gap | 9 |
| A12 | wide shapes: name plate on the boss bar, no gap | none |
| S2, S7, S12, S18 (icons) | coin and skull at the plate's inner height, not the word's height | none |
| S4, S15, S19 (slots) | a named HUD slot: 24, 28, 44, 68. Point 32's sizes are the Level up strip's | 6 |
| S5, S10, S16 | clock in `head`: 24, 24, 40, 55 | 2 |
| S6, S11, S17 | level word `small` (14, 14, 18, 26); health numerals `value` (16, 22, 34 on the wide shapes), `small` upright | 1 |
| S7, S12, S18 (numerals, plates) | gold and kills numerals as health; plate height from the numerals' line and pad | 1 |
| S9, S14, S20 | boss name `value` (16, 22, 34) on the wide shapes, `small` upright; the bar's height follows the plate | 1 |
| S13, S19 (Pause) | `S.pause_box` as the library sets it; asked: point 13's Back box row, 64 and 72 | 7 |
| S15, S19 (seal, experience bar) | seal as high as the level row asks, lapping it as painted; the bar's height by the same share | none |
| T5 | clock bare, in an outlined numeral style; the plate stays as `STAND-IN` if the stamp brings no such style | 3 |
| T6 | sparks each side of the clock on the three wide shapes, as long as the clock is high; the piece is K (point 44) | 3 |
| T7 | gold number in the cream tone, as kills | none |
| T14 | crossed hatch when the tool has one; slanted stripes are the `STAND-IN` till then | none |

### My own PROPOSALS under point 2

| PROPOSAL in `screens/hud.py` | Stands or falls |
| --- | --- |
| 1, the HUD inside the design boxes beside the Pause box | Stands as R, not as mine: LR-U5, LR-K4, LR334. Part 1 does not name it |
| 2, HUD words 14, 18, 25 and the clock 22, 28, 40 | Falls. Roles from point 7 take its place (OPEN 1 and 2) |
| 3, the experience bar ends at the Pause box on touch shapes | Stands as R on the phones (LR-U5 fixes the box in the corner). On the iPad it falls unless Part 2 names it; the box's place there is the library's `S.pause_box`, not a ruling (OPEN 7) |
| 4, gold and kills each in a room for its longest value | Falls on the three wide shapes (A10). On the upright phone it is F (A5) |
| 5, slots 42 on iPad and 62 on computer | Falls (OPEN 6) |
| 6, the clock on a dark plate | Falls (OPEN 3) |
| 7, sample hit numbers | Falls on the two moments with a reference (`hud_lord_fight`, `hud_ready_mark`): the painting shows none, so none is drawn. Stands on the three damage number moments, which have no reference and exist to show the modes |
| 8, the stand-in field | Stands as K: no field without a painted HUD exists |
| Upright 1, the boss block across the width under the slots | Falls as a PROPOSAL; asked again as F in OPEN 5 |
| Upright 2, the clock between the slots and the gold | Falls. The clock goes to the level row (OPEN 4) |

### Questions struck

- "Level word in the ruled weight" (rebuild 6): answered by point 6, Bold.
- "Where the upright clock stands": the painting's row, by point 1; only its fixed place is still asked (OPEN 4).
- The run after G2R-8: answered by points 42 and 47. The bar change comes with the stamp, and the HUD renders
  fourth, with the boss. No run of mine before that.
- Ruled sizes for the three HUD roles and `S.pause_box`: not answered; they are OPEN 1, 2, 6 and 7.

### One change made now, no picture

Asked by the library builder at 10:22 PM MT for point 35: `hud.hud(S, st)` now also gives `.under` and `.over`.
MEASURED: the list itself is as before; `make.py hud --no-render --text-scale all` exit 0, fit check exit 0, 50
of 50 layout files byte for byte the same.
