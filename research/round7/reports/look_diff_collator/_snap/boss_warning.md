# boss_warning: the look against the references

Boss layout writer, Mon Nov 30, 2026, 9:40 PM MT. Composed pictures: Text size 100%, made 8:43 PM MT on the real kit pieces.
Labels: MEASURED (sheet opened by me, read on a pt ruler, about 1 to 2 pt of error; a word's size is read from the name's
width against the same name composed at a known size), STATED (a named file), UNKNOWN.
Letters: R a ruling says so; F a floor; C the plan corrects the painting; K the kit lacks the piece; B to be rebuilt.

## Sheets (MEASURED: all 8 whole sheets and the 4 zoom sheets opened)

- Only the Giant warning was ever painted, in Round 5: UI29 m3 on four shapes (upright: take 2), and the same banner under the
  first-boss lesson, UI53 m3. Round 6 UI64-1 m3 is not landed [wrong: see the correction near the foot] (STATED `list/screens_run.json`). The clean pictures are not in
  the Round 6 folder: I read them out of the plan repo at HEAD into `out/boss_warning/ref/` (8 files, 4.5 MB).
- Whole screen: `warning_giant_<shape>.jpg` (UI29) and `warning_giant_<shape>_ui53.jpg` (UI53), four shapes each.
- The banner only, enlarged: `zoom_<shape>.jpg`: UI29, UI53, composed, top to bottom.

## The sizes read (MEASURED; pt, computer in px; painted UI29, then composed)

| Thing | Upright | Sideways | iPad | Computer |
| --- | --- | --- | --- | --- |
| Banner, wide by high | 209 by 53, 250 by 52 | 259 by 46, 254 by 52 | 409 by 77, 322 by 59 | 700 by 108, 496 by 84 |
| Name, size | about 17.5, 16 | about 20, 16 | about 33, 22 | about 53, 31 |
| Kind word, size | about 16, 12 | about 14, 12 | about 23, 12 | about 35, 18 |

## Differences

Arrangement

1. R. The two lines: painted, the name above and the kind word under it. Composed: the kind word above the name. RULINGS-6 R12 (LR345): `the kind word on its own row above the name`. The ruling was made without this picture beside it: the lead may wish to see it again.
2. R. Upright: the painted banner stands right of the slots under the Gold box (x 170 to 379, y 77 to 130). Composed: centred under the slots (x 71 to 321, y 168 to 220), in the HUD's `warning` room. R1 (LR334) and LR-U5 fill the room right of the slots with the clock, Gold and Kills. It turns to B if the HUD's upright top row is rebuilt to its reference.
3. MATCH. Sideways, iPad, computer: centred under the clock.
4. R. Upright width, 250 against the painted 209: the swallow-tail ends of `banner.danger` take about 38 pt each (0.73 of the plate's height, read from the piece); the painted plate's cut corners take about 15. It follows difference 9.
4b. F. The longest name, `DREAD GOLD-THIEF ON A SAND STRIDER`, is 323 pt wide at 16 pt (`dk.measure.width`, style `heading`) and the upright design box is 361 pt: it takes two lines of 165 pt and the banner grows to 361 by 71 (STATED `layouts/boss_warning/warning_longest_name_upright_phone.json`). R12: the room grows, then the name wraps; never a smaller size.

Size and weight

5. B. The name: painted about 20 pt sideways (composed 16), 33 iPad (22), 53 px computer (31); upright 17.5 (16).
6. B. The kind word: painted about 14 to 16 pt on phones (composed 12), 23 iPad (12), 35 px computer (18). On the iPad the composed word is half the painted one.
7. B. The banner: painted 409 by 77 on the iPad and 700 by 108 px on the computer; composed 322 by 59 and 496 by 84. Phones are close.
8. B. Colour by weight: painted, the name is gold with a dark edge and the kind word cream. Composed: the name cream, the kind word small gold.

Trim

9. R. The plate: painted, a framed plate with cut corners, a thick gold rim, rivets at the ends and corners, a dark crimson patterned face. Composed: `banner.danger`, a flat red swallow-tail ribbon with a thin gold line. R12 names `banner.danger`. In the kit `button.danger` and `header.plate` have the painted shape (cut corners, rivets); a red one with a gold rim is a kit gap (K).
10. B. Two thin gold rules, tapering to a point, stand each side of the kind word. Composed: none. The kit's `divider` has a diamond in its middle; a half of it, or a rule by code, would do.
11. B. Edge tint: painted, a thin dark crimson line hugging the border. Composed: a wider, paler pink glow.
12. R. Level, health, gold and kills: painted `Level 21`, `79 / 100`, `624`, `2,504`. Composed: a dash each. R9 (LR342, LR102).

Not mine, seen on the same sheets: the entry marker (painted: a gold-rimmed tab with a chevron on the screen's edge; composed: the HUD's stand-in tile with `icon.boss_skull`), the clock without a pill, the enemies fading to ash (LR33, STATED `SCREENS-run.md:906`), the red danger marks in the field, the bright gold ring. These are the HUD's and the field's. The red marks matter to the first-boss lesson (`Red marks show where and when it will strike`): the painting shows them during the warning; my warning lays none.

## How I would rebuild each B, and what I need

- 5, 6, 7: sizes by role and the banner's height per shape from G2R-13. The plate's height then follows the two rows, as now. The longest name still goes to two lines on phones (difference 4).
- 8: the name in the gold display style the titles use, the kind word in cream. Need from the library: the gold title ink as a named style at the name's size.
- 10: a rule part each side of the kind word. Need: `w.rule(S, box, taper=True)` or a half of `divider`.
- 11: the tint by code: darker, 0.4 L deep in place of 0.75 L.
- 9, if the lead rules the painted plate over R12's ribbon: a red cut-corner plate. Need: `button.danger`'s face as a plate that takes no press, or a painted `plate.danger`.

## Moments and shapes with no painted reference

- `warning_boss`, `warning_dread`, `warning_runner`, `warning_lord`, `warning_longest_name`: never painted (R11: one layout filled by code). They carry the Giant's design on each shape, the words swapped.

## Correction and one more sheet (10:25 PM MT)

- I wrote above that Round 6 UI64-1 m3 is not landed. That was wrong: `references/drafts/round-6/clean/Rouge lite Game - Round 6 UI64-1_m3 take 2 - Clean - 852x1846.webp` is in the plan repo (not in the Round 6 folder of this machine; read into `out/boss_warning/ref/`). It shows the lord's warning on the upright phone. Sheets, both opened: `warning_lord_upright_phone_ui64.jpg`, `zoom_upright_ui64.jpg`.
- It has the Round 5 build: a red cut-corner plate with a gold rim and four rivets, right of the slots under the kills box; `CASTELLAN VANE` in gold on top; a cream word under it between two tapering gold rules. MEASURED by the upright run measurer (line 101): plate 43.4 by 221.4, name 19.1, second word 14.3.
- 13. C. The second word is `APPROACHES`. Composed: `LORD`. The plan has no such word (`GAME-PLAN-text.md` `run.boss.kind_*`); Round 5 painted the kind word.
- 14. Not mine: red danger marks and a boss inside a gold ring during the warning. `SCREENS-run.md` Screen 17: the boss enters at 3.0 s, so its marks cannot show before; C for the field.
- Counts now: B 6, R 4, K 1, C 1, F 1, MATCH 1.

## After G2R-13 Part 1 (10:25 PM MT): each B with its part and size

Part 1 names no warning role or plate. OPEN n is line n of `out/boss_warning/look/OPEN.md`. Every size comes from the library's named value.

- 5 (name). `name_l` 21, 21, 30, 46, Bold, capitals (points 6, 7, 9). OPEN 3.
- 6 (kind word). `section` 16, 16, 26, 39, cream. OPEN 3.
- 7 (banner size). As high as the two rows ask with the plate's own inset; as wide as the name asks, up to the design box, then two even lines (R12). No typed size.
- 8 (colour). The name in the gold treatment, the kind word in cream (point 1; both paintings).
- 10 (rules). The library's `w.section_head(S, box, words, form='rules')` for the kind word: a word between two hairlines (point 33). The painted taper is trim the kit lacks: K, small.
- 11 (edge tint). By code, thinner and deeper; follows `danger_mark_palette`.

Lines whose letter changes:

- 9 (the plate): R becomes K. R12 names the kit part `banner.danger`; the comparer lists that part DIFFERENT SHAPE, so point 44 has it painted again and it stands in meanwhile, marked `STAND-IN`.
- 4 (upright width): follows 9; it shrinks when the piece comes.
- 1 (line order): stays R until OPEN 1 is answered.
- 2 (upright place): stays R until the HUD's OPEN line 5 is answered.

My PROPOSALS under point 2:

- Fall: 7 (name 22 and 16: the table's sizes take over), 15 (the plate's own pad: the library's inset for a framed piece).
- Wait for the HUD's line 5: 8 (the banner under the slots on the upright phone).
- Stand, not about the look: 9 at the default palette matches the painting; 10, 11, 12 (fixtures and content); 13 (the longest-name proof R12 asks for).

Questions struck (Part 1 answers them): the gold title ink (point 6: one voice; the gold treatment exists); the tapering rule (point 33's `rules` form); the painted plate against R12's ribbon (point 44).
