# World Map: composed against the references

World map layout writer, Mon Nov 30, 2026, 9:26 PM MT. Labels: MEASURED (seen by me on a sheet or read on a ruler crop), STATED (a named file says it), UNKNOWN. Nothing was rebuilt and nothing rendered for this file.

Letters: R a ruling says so; F a floor; C the plan corrects the painting's content; K the kit or the art lacks the piece; B to be rebuilt to the reference.

## Sheets (this folder; all 17 opened)

| Moment | Reference | Sheets |
| --- | --- | --- |
| `realm_save_a` | Round 6 UI70-1, UI70-2 take 2, UI70-3 take 2, UI70-4 take 2 | `realm_save_a_<shape>.jpg`, four shapes |
| `locked_land_tooltip` | the same four (they are painted with the Weald selected) | `locked_land_tooltip_<shape>.jpg`, four shapes |
| `fog_lifting` | Round 6 UI81-1 to UI81-4 `_m2_c` | `fog_lifting_<shape>.jpg`, four shapes |
| `fully_open` | Round 6 UI81-1 to UI81-4 `_m6_c` | `fully_open_<shape>.jpg`, four shapes |
| the picture Brandon chose | Round 4 UI12-1 take 2 (idea A, six lands) | `idea_a_vs_realm_save_a_computer.jpg` |

The UI70 files are not in the Round 6 clean folder on this machine. I used the copies in `art/cache/` (computer 1672 px wide, iPad 1280, phones 1280 on the long side). STATED in `art/art_index.json`: UI70-3 take 2 has a wrong shape (934 by 1684, ratio 0.5546 for 0.461), so every upright figure below is given twice: by the picture's width, then by its height.

No reference: `realm_save_b` carries UI70 (same build as `realm_save_a`); `scrolled` carries UI70-3 and UI70-4 (they show the start of the scroll only); `focus_land` carries UI70 with the focus ring added.

Ruler crops: `rule_UI70-*.jpg`. Error: plus or minus 3 pt on the computer, 2 pt elsewhere. Composed figures are from `out/world_map/locked_land_tooltip_<shape>_measures.json`.

## The short of it (MEASURED by eye, all sheets)

The reference is a painted realm that fills the screen, with small gold plaques on it. The composed screen is a dark page with a boxed grid of flat ground tiles under a grey wash, a thin pale line for a road, and a panel that on the computer is mostly a cropped floor picture. The feel of idea A (a wide painted country, clouds lying between the lands, the eye going down the road) is not there. On the phones the sizes are near the painted ones; on the computer and the iPad the words are about half.

## Arrangement

1. B. The map fills the whole screen edge to edge and runs under the header plates and the plaques (all four shapes, both rounds). Composed: a map window inside page margins on the dark floor, under a full header bar.
2. B. Each land is a place: a landmark in the middle (ruin and bridge, great tree, mire, pyramid, peaks, citadel, stones and arch, marble court), its flag standing on the ground beside the landmark, the road running through it. Composed: a flat tile; the flag is a square tile hung under the plaque's left end.
3. B. The knight stands on the road by the Keep's landmark, well below the plaque. Composed: beside the count, at the plaque's right end.
4. B. Computer: no side panel takes width from the map in the reference; the eight lands use the full 1920. Composed: a panel 420 wide and 906 high, 364 by 517 of it a cropped ground picture (my proposal 8). The panel itself is R (M37, LR414: a side panel on the computer); its size and the picture are mine.
5. B. iPad UI70-2: plaques in two rows of four, each one plate with the name on two lines, a rule and the count inside. Composed: one-line plaque with the count as a pill under it.
6. R. iPad and computer: the chained plate hanging from the selected land is not built (KIT-RULINGS point 4; M37: no plaque hangs from a land). The tip is a detail area.
7. B. iPad tip: a strip across the foot with a small ground picture at the left, the lock lines small at the far right. The plan asks `a large attached land tip` (`SCREENS-menus.md:497`); mine is not large and reads as a footer.
8. B. Sideways phone UI70-4: one row of lands, each a tall scene (plaque, count, flag on the ground, landmark, road across the middle), the pan bar lying on the map's foot. Composed: two rows in a brick (my proposal 5), which leaves no room for a scene; the bar under the map.
9. Near match. Sideways side panel: reference 216 by 307 pt, composed 260.5 by 301.
10. B. Sideways panel content: reference is the land name centred in gold, a gold rule, the two lock lines centred. Composed: name at the left, a ground picture, a count pill, small dim lines at the left.
11. Near match. Upright phone UI70-3: plaques one under the other in the middle, the flag under the plaque at the left, the bar at the right, the tip at the foot. Mine has the same order. Difference: the reference's knight is in the middle on the road (line 3).
12. B. Upright tip: reference is one plate with the two lock lines centred and large, nothing else. Composed: land name and count on a first row, the lines small and at the left with a small padlock.
13. R. The tip names the land and holds ENTER for an open land (RULINGS-7 TX5 `menu.map.enter`; M37: the lock line stands in place of the land's action). No reference shows ENTER or an open land's tip.
14. R. The wallet pill in the header (rule WL, M38). No reference has it.
15. R. Key legend at the foot on the computer (M25, LR402). No reference has it.
16. R. Back is an arrow without the word (RULINGS-3 line 70, as the lead cites it in M10). UI70 paints `BACK`; UI81 paints the arrow alone.
17. B, with the library. Header: the reference has two floating plates over the map, Back at the left and a centred title plate with the wax seal and laurels. Composed: a full bar, the title at the left, no crest (LR332 (6) L4, which LOOK.md says is to change).
18. F. Phones, UI81-3 and UI81-4 (`fog_lifting`, `fully_open`): all eight lands stand in one view, with plaques about 20 to 22 pt high. Floor: a tapped plaque is 52 pt high and a tapped flag 52 pt across with 8 pt gaps (`SCREENS-menus.md:479`, LR312). Eight sites of 52 + 8 + 52 need 896 pt before any gap between lands; the upright phone has 852. So the map scrolls and pans there, as UI70-3 and UI70-4 do and as line 497 says.
19. F. Plaque height: reference 59 px on the computer (floor 73), 40 pt on the sideways phone and 29 or 35 pt on the upright phone (floor 52). The plaques stay at the floor; the painted proportion (long and low) cannot be held. The iPad's 97 pt holds.
20. C. UI81 paints the same red sunburst flag on all eight lands and no knight. The plan: eight lord flags, never the sunburst on all eight (`SCREENS-menus.md:479`, 603; M36), and the knight is drawn (M35).
21. C. UI81 writes `0/10` under a land that is locked and shows it lit. The plan's content stands (counts and locks from the save); the lit, sun-rayed look of the newly opened Weald is the painting's and is wanted (line 34).

## Size and weight (capital heights in pt; computer in px of 1920)

| Thing | Computer ref / mine | iPad ref / mine | Upright ref (by width, by height) / mine | Sideways ref / mine |
| --- | --- | --- | --- | --- |
| Title `WORLD MAP` | 60 / 26.4 | 36 / 18.9 | 17.7, 21 / 18.9 | 22 / 18.9 |
| Title plate height | 101 / bar 120.5 | 64 / bar 98 | 47, 57 / bar 112 | 51 / bar 64 |
| Seal across | 120 / none | 76 / none | 39, 47 / none | 47 / none |
| Plaque, wide by high | 398 by 59 / 288 by 73 | 226 by 97 / 210.5 by 52 | 255 by 29, 306 by 35 / 210.5 by 52 | 192 by 40 / 210.5 by 52 |
| Land name on the plaque | 25 / 14.9 | 16 / 10.8 | 12, 14.6 / 10.8 | 12 / 10.8 |
| Count digits | 25 / 14.9 | 18 / 10.8 | 8.5, 10 / 10.8 | 11 / 10.8 |
| Flag: cloth, and with its pole | 69 by 83, 129 high / 73 box | UNKNOWN / 52 box | 30 by 33, 66 high / 52 box | 30 by 58, 70 high or more / 52 box |
| Knight, wide by high | about 103 by 116 (read on the sheet, plus or minus 10) / 89.5 by 61.5 | UNKNOWN / 64 by 44 | 69 by 53 / 64 by 44 | about 55 by 78 (sheet) / 64 by 44 |
| Lock line 1 | 22 (the retired chained plate) / 14.3 | UNKNOWN / 10 | 16.6, 20 / 10 | 13.3 / 10 |
| Lock line 2 | 20 / 14.3 | UNKNOWN / 10 | 11.6, 14 / 10 | 13 / 10 |
| Tip land name | none / 16.9 | none / 12.2 | none / 12.2 | 11.7 / 12.2 |

22. B. Computer and iPad: title, land names, counts and lock lines are about half the painted size (table). Phones: within 2 pt, except the lock lines.
23. B. Weight and colour of a land name: painted bold, gold, with a dark edge, open or locked. Composed: regular weight, cream; a locked name is greyed. The greying is the tool's (G2R-2 point 5: locked content greyed); the reference keeps a locked name gold and says locked with the padlock and the fog. For the lead to rule.
24. B. Lock lines: painted cream, bold, centred, line 1 the larger (16.6 to 20 pt capitals on the upright phone). Composed: `small_dim`, 10 pt capitals, at the left. They are the answer the player came for.
25. B. The knight on the computer is about half the painted height (61.5 against about 116); on the phones he is near in width and lower.
26. B. The flag is a banner on a pole about twice as high as its cloth is wide (computer 129 high). Composed: a 73 or 52 box holding a cut-out.
27. B. What the eye lands on: painted, the lit Keep and the knight, then the glowing plaque. Composed: the tip panel and ENTER; the map is the dimmest thing on the screen.

## Trim

28. B, K. The plaque: painted with a gold rim, cut corners and a dark leather face. Composed `plaque.land`: a plain dark plate with a thin pale edge (kit status `not judged`). Needs the piece redrawn or a gold-rimmed kind.
29. B, K. The count: painted as a small gold-rimmed plate with cut ends, joined to the plaque's lower rim. Composed: `pill.dark` hanging a few pt under the plaque. Needs a count plate piece, or the pill with a gold rim, laid over the rim.
30. K. The padlock: painted gold, about 0.6 of the plaque's height, at the plaque's left end (UI70) or hung outside it (UI81). Composed: `icon.padlock`, a placeholder, small and white.
31. K. The realm painting: none exists without the UI painted in (STATED `art/art_index.json`). Stand-in: the Round 3 ground paintings as tiles, with seams. Painter order stands, per shape, with the landmarks and the road.
32. B, K. Fog: painted as cloud banks lying between and over the locked lands, the landmarks showing through as grey shapes, the flags and plaques crisp. Composed: a flat grey wash at 0.86 that hides the ground. Needs the fog layer (white on black); until then my stand-in can be cloud-shaped and let the landmark read.
33. B, K. The road: painted sand-coloured, about 14 pt wide, winding through each land. Composed: a pale line 3 pt wide drawn by code. It belongs to the painting; the stand-in should be as wide and as warm.
34. B, K. Fog lifting (UI81 `_m2_c`): sun rays on the great tree, the cloud curling back from the Weald, the far lands still under cloud. Composed: the Weald's tile at half wash. Needs the lifted state of the fog layer.
35. K. Lord flags: stand-ins cut from UI70-1 with a pale box round them. Painter order stands (eight cut-outs with pole).
36. Match. Selected: a gold glow round the plaque, painted and composed (my proposal 11).
37. B. No frame is painted round the map or round a land. Composed: the window's edge and the tile seams read as a table.
38. B. Tip panel trim: painted with a gold rule under the land name and nothing else (sideways). Composed: adds a picture tile and a count pill.

## References that disagree with each other (for the lead; not counted)

- Second row on the computer: UI70-1 runs it right to left along the road (Frostpeak under Scorched Wastes); UI81-1 runs it left to right. Mine follows UI70-1.
- iPad: UI70-2 has four and four with two-line plaques; UI81-2 has three, three and two with one-line plaques.
- Phones: UI70 scrolls and pans with a tip; UI81 shows all eight with no tip (line 18).
- Padlock inside the plaque (UI70) or hung outside (UI81).
I carry UI70 for what stands where and UI81 for the look of fog lifting and of the open realm.

## Counts (38 lines)

B 23 (lines 1, 2, 3, 4, 5, 7, 8, 10, 12, 17, 22 to 29, 32, 33, 34, 37, 38; of them 28, 29, 32, 33, 34 are also K). R 5 (6, 13, 14, 15, 16). F 2 (18, 19). C 2 (20, 21). K alone 3 (30, 31, 35). Match or near 3 (9, 11, 36).

## How I would rebuild each B, and what I need

- 1, 37: the map as the screen's backdrop, full bleed, no window; header plates, plaques and the tip lie on it. Need: `chrome.header` in a kind without the bar (two plates over art); a scrolling or panning backdrop the tool accepts under chrome.
- 2, 26: a land site becomes plaque, count on its rim, then open ground; the flag on its pole stands at the landmark, at the painted height, with a touch box of 52 or more. Need: a rule that a tapped picture may be taller than wide.
- 3, 25: the knight at the painted size on the road beside the flag. Need: the size from G2R-13.
- 4, 10, 38: computer and sideways panel as painted on the sideways phone: name centred, gold rule, lock lines centred, or count and ENTER; as high as its content; no picture tile. I withdraw proposal 8.
- 5: iPad plaque as one plate, name on two lines, rule, count. Need: `plaque.land` in a tall kind.
- 7: iPad tip as a panel at the lower right over the map, the same content as line 10, not a footer.
- 8: sideways map back to one row; I withdraw proposal 5. The pan bar on the map's foot.
- 12, 24: lock lines centred, cream, bold, at the painted size. Need: a text role for them from G2R-13 (`small_dim` is wrong for them).
- 17: the library's new header.
- 22, 23: sizes and a bold gold name. Need: a `land name` role per shape, and the lead's word on a locked name staying gold.
- 27: follows from 1, 4 and 32.
- 28, 29: need the kit pieces (gold-rimmed plaque, count plate).
- 32, 33, 34: better stand-ins by code now (cloud shapes, a wide warm road, rays on the opened land); the painter's layers when they come.

## After G2R-13 Part 1 (added 10:22 PM MT, Mon Nov 30, 2026; no render, no rebuild yet)

The table above gives capital heights; a type size is the capital height divided by 0.676 (MEASURED from the font file). Sizes below are the table's names (point 7: upright, sideways, iPad, computer). I build with the names, not the numbers. Widths are MEASURED by me with `fonts/Vollkorn-wght.ttf` at weight 700.

### Each B line: the part and the size it will be built with

| Line | Built with | Point |
| --- | --- | --- |
| 1, 37 | The realm as the view's backdrop, full bleed, no window and no frame; Back and the title plate lie over it | 27 (Part 2 gives the head); 1 |
| 2, 26 | Site: plaque, count on its rim, then the land's ground; the flag on its pole at the landmark. Cloth 52 pt across on the phones and the iPad, 73 px on the computer (F: `SCREENS-menus.md:479`; painted 30 pt on the phones), the pole about twice that | 1 (F) |
| 3, 25 | Knight on the road beside the flag at the painted size (69 by 53 upright, about 55 by 78 sideways, about 103 by 116 computer; iPad UNKNOWN). In `OPEN.md` | none in Part 1 |
| 4, 10, 38 | Panel as high as its content: land name in `head` (24, 24, 40, 55), gold, centred; the library's rule under it; lock lines centred; count in `number`; ENTER as `main` (56/32, 52/28, 80/38, 102/56). No picture tile | 7, 13, 18 |
| 5 | iPad plaque, tall kind: name in `name` (26) on two lines, a hairline, count in `number` (24). `BORDERLAND` is 181 pt, so the plate is about 221 wide (painted 226) | 7 |
| 7 | iPad tip: in `OPEN.md` | none in Part 1 |
| 8 | Sideways map in one row; the pan bar on the map's foot | 2 (withdrawn stays withdrawn) |
| 12, 24 | Lock lines cream, Bold, centred; role in `OPEN.md` (I would take `label` 20, 18, 26, 32 for both lines) | 6, 7 |
| 17 | Back box 48, 48, 64, 72; title plate over the map with the seal; `title` 28, 28, 48, 72 by its steps. Its form with the wallet is in `OPEN.md` | 13, 23, 24, 27 |
| 22 | Land name `name` 18, 18, 26, 42; count `number` 18, 18, 24, 38; title `title`; all Vollkorn Bold | 6, 7 |
| 23 | Name bold and gold; a locked land in full colour with the padlock, not greyed. My question on it is struck | 6, 30 |
| 27 | Follows from 1, 4, 32 | |
| 28, 29 | K: `plaque.land` and `pill.dark` stand in, marked `STAND-IN`; the count laid over the plaque's lower rim. The gold-rimmed small plates are on the reference chat's list | 1, 44 |
| 32, 33, 34 | K: painter's layers. Until then stand-ins by code: cloud shapes that let the landmark read, a sand road about 14 pt wide, rays and curling cloud on the opened land | 1 |

MEASURED: `HIGHDAWN TERRACE` is 189 pt wide in `name` 18 (the phones' plaque about 253 wide; painted 255 by width on the upright phone), 272 at 26, 440 px at 42. On the computer four one-line plaques at 42 need more than 480 each: they do not fit across 1920, with or without the side panel. In `OPEN.md`.

### My proposals of 3:53 PM and 8:42 PM against point 2

- Fall: 3 (one site arrangement: the flag and the knight leave the plaque), 6 (the pan bar under the map: it goes on the map's foot), 12 (the sideways panel as wide as the longest lock line: it takes the painted 216 pt and the lines wrap as painted).
- Withdrawn, stay withdrawn: 5 (sideways brick), 8 (the panel's picture).
- Stand, no painting shows the case: 7 (a name takes a second line at a larger Text size; point 11), 10 (fully open by rule FX), 13 (a tap on a land in view does not move the map).
- Stands, as painted: 11 (gold glow on the selected plaque).
- In `OPEN.md`: 1 and 9 (a land is always selected; the newly opened land selected), 2 (the iPad's tip across the foot), 4 (the gold count as the current land's second sign).

### Questions struck (Part 1 answers them)

- A locked name greyed or gold: point 30, full colour with the padlock.
- Back with or without the word: point 23, the arrow alone (LR-K5).
- Whether the header changes: points 23 to 27.

### Computer plaque: both ways marked, neither built (lead, 10:24 PM MT; noted 10:24 PM MT)

STATED by the lead: the plaque's name on the computer does not hold at `name` 42; it gets a role of its own in Part 2, with question 4 of `OPEN.md`. Until Part 2 the lines below carry both ways.

| Line | Way A: the tall plaque, as on the iPad | Way B: one line, a map role of about 37 px |
| --- | --- | --- |
| 2, 26 (the site) | Plaque with the name on two lines, a hairline, the count inside; four over four | Plaque with the name on one line, about 398 px wide as painted, the count on its lower rim; four over four |
| 5 (the plaque) | The iPad's tall kind on both wide shapes. `BORDERLAND` is 292 px at 42 (MEASURED), so the plate is about 330 px wide | Tall kind on the iPad only; the computer's is one line |
| 22 (name size) | `name` 42, as the table has it | The new role; `HIGHDAWN TERRACE` is 388 px at 37 (MEASURED) |
| 4 (the panel, M37) | Fits beside four plates of about 330 px | Four plates of 398 px take 1592 of 1920 before any gap: the panel must lie over the map's right edge or the last column |
