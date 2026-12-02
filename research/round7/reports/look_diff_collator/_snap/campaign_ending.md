# Campaign ending: reference against composed

Ending layout writer, 9:25 PM MT, Mon Nov 30, 2026. Not rebuilt yet: sizes come with G2R-13.
Labels: MEASURED (seen by me on the sheets below, all four opened), STATED (written in a named file), PROPOSAL (mine).
Letters: R ruling, F floor, C plan corrects the painting's content, K kit lacks the piece, B to be rebuilt to the reference.

## Sheets (reference left or top, composed right or bottom, one scale)

| Moment | Shape | Reference | Sheet |
| --- | --- | --- | --- |
| ending | upright phone | Round 5 UI46-3, picture m4 | `look/ending_upright_phone.jpg` |
| ending | sideways phone | Round 5 UI46-4, picture m4 | `look/ending_sideways_phone.jpg` |
| ending | iPad | Round 5 UI46-2, picture m4 | `look/ending_ipad.jpg` |
| ending | computer | Round 5 UI46-1, picture m4 | `look/ending_computer.jpg` |

STATED (`list/screens_menus.json`, campaign_ending, open): "Rests on Round 5 pictures only." No Round 6 clean picture of the Ending is on this machine; the four references are tiles cut from the Round 5 contact sheets (`tdr/references/drafts/round-5/... UI46-1..4`), so they are small and soft. Painted sizes below are STATED from `tdr_r6/research/round6/run-tools/sweep/boxes/UI46-<n>_m4.json`; mine are STATED from `out/campaign_ending/ending_<shape>_measures.json`. Phones and iPad in pt, computer in px of 1920 by 1080.

Not a look difference: the painting itself. It is owed art; a flat placeholder stands in its room on all four shapes.

## Arrangement

- E1 [R] Back arrow. Painted: a gold arrow on an iron plate at the top left on all four shapes (60 by 45, 66 by 45, 80 by 64 pt; 142 by 87 px). Composed: none. Ruled by the lead at 9:31 PM MT, Mon Nov 30, 2026: "the Ending draws no arrow, as Mount won (M74, LR451)"; Escape, controller `B` and the device's Back go back to Victory with the ending still pending. To stand as a numbered point of G2R-13; PROPOSAL of Project Planner until then.
- E2 [B] Sideways phone. Painted: crest, title, divider and CONTINUE are one group in the right half, centred in height, the button directly under the divider. Composed: the lettering at the top right, CONTINUE alone at the foot, about 195 pt of empty room between them (MEASURED off the sheet).
- E3 [B] Computer and iPad. Painted: the lettering hangs from the top edge, the seal breaking the frame (crest top about 15 px down on the computer, MEASURED off the sheet). Composed: the crest starts about 68 px down. CONTINUE's top edge stands at the same height in both (about 908 px); only its size differs (E8).
- E4 [R] Computer legend (`Enter` CONTINUE, `Esc` BACK) at the foot left. Painted: none. M25 (LR402): key caps show when a keyboard is the device last used.
- E5 [MATCH] Upright phone and iPad: title group at the top centre, CONTINUE centred at the foot, the painting between. Same order and places.

## Size and weight

- E6 [B] Title on the iPad and the computer. Painted capitals 64 pt and 106 px, the word 556 pt and 914 px wide. Composed capitals 27 pt and 37.9 px: less than half.
- E7 [B] Title on the phones. Painted capitals 38 (upright) and 43 (sideways). Composed 32.5 and 21.6. The sideways title is half the painted one.
- E8 [B] CONTINUE plate. Painted 353 by 63, 318 by 65, 457 by 93 pt, 713 by 123 px. Composed 361 by 56, 272 by 52, 320 by 56 pt, 448 by 78 px.
- E9 [B] CONTINUE word. Painted capitals 32, 31, 42 pt and 67 px: about half the plate's height. Composed 12.8 pt and 18.2 px: under a quarter. This is the largest gap on the screen.
- E10 [B] Divider under the title. Painted: about 0.7 of the title's width (about 230 of 336 pt upright, 275 of 381 sideways; MEASURED off the sheets). Composed: the kit piece at 119 pt, a third of the title.
- E11 [B] Crest. Painted: about 0.9 of the title's width (about 304 pt upright), low and thin. Composed: one fixed size (about 251 pt upright), heavier; on the computer it is wider than the small title.

## Trim

- E12 [K] An iron frame with gold corner rivets round the whole screen on all four shapes. The kit has `panel.frame` for panels; no full-screen frame piece.
- E13 [K] The seal's eight-point star. Kit gap KG7 (`icon.emblem` is not in `parts/parts.json`); the seal is blank.
- E14 [K] The crest's sprigs. Painted: thin dark-gold sprigs with air between the leaves. Kit `panel.crest`: fat pale leaves.
- E15 [K] The gold face. Painted: hammered amber, darker at the edge, a thick bevelled rim. Kit `plate.pointed` gold: flat bright yellow, thin rim, a glow.
- E16 [none] The painted Back arrow piece: not wanted on this screen after E1's ruling. It stays a kit gap for the Credits (C17).
- E17 [B] Title ink. Painted: deep gold with a dark bevel and a soft dark plate behind the group so it reads on the sky. Composed: paler gold, a drop shadow only.

Counts: B 9, K 4, R 2, F 0, C 0, MATCH 1.

## How I would rebuild each B, and what I need

- E2: on the sideways phone, lay lettering and CONTINUE as one centred column in the right half, the button one gap under the divider, as painted. Need: nothing new; `w.lettering` then the lone button in the same column.
- E3: on the computer and the iPad, pin the lettering to the top edge (the seal over the frame once E12 exists); CONTINUE keeps its top edge and grows downward to the painted height; the legend keeps the foot left.
- E6, E7: title at the painted capital height per shape (LR232). Need: G2R-13's title-banner size per shape; a `w.lettering` that takes it.
- E8, E9: CONTINUE as the large main button kind: painted plate height and a word with capitals near half the plate. Need: G2R-13's button kinds (a "hero" main button) per shape.
- E10, E11: divider and crest sized from the title's width (divider about 0.7 of it, crest about 0.9). Need: `w.lettering` to scale both from the title, not from fixed kit sizes.
- E17: a soft dark scrim plate behind the title group, and the title's bevel. Need: a title style with the bevel from the library; the scrim I can lay.

Shapes or moments with no reference: none. All four shapes are painted.

## After G2R-13 Part 1 (10:20 PM MT): each B, its part and its size

Sizes are Part 1's named values (upright phone, sideways phone, iPad in pt; computer in px). I type none of them into the module (the lead's point 5 of 10:19 PM).

- E2: one centred column in the right half: head, then CONTINUE one gap under the divider. Head by E6; button by E8. No new part.
- E3: head pinned to the top edge on the iPad and the computer. No new part.
- E6, E7: the title. `display` by fit, 46, 34, 64, 77 (points 7, 8), unless Part 2 gives the Title's lettering its own size (point 27). OPEN 3.
- E8, E9: CONTINUE. `hero`, plate 64, 56, 88, 140 with the word at 44, 38, 56, 76 (point 13), the word set by the library's ladder (point 14), its room from rivet to rivet (point 15). Point 18: `hero` only where Part 2 names it; if it does not, `main` 56 / 32, 52 / 28, 80 / 38, 102 / 56. OPEN 4.
- E10: the divider under the word, laid by the lettering part at about 0.7 of the word (the digest's row 1a).
- E11: the seal 57, 43, 80, 97; the crest as wide as the word, give or take a tenth (point 21).
- E17: every word Vollkorn Bold (point 6). The dark shade behind the group stays mine to lay; Part 1 names no bevel.
- K lines (E12 to E15): the nearest piece stands, and the layout says `STAND-IN` (point 1). The crest is on the reference chat's first list (point 44).
- The head's form (free on the painting, no plate): OPEN 2.

My PROPOSALS in the module (point 2):
- 1, no Back arrow: ruled by the lead at 9:31 PM; it has no number in Part 1. OPEN 1.
- 2, the lettering at the top, and in a right column on the sideways phone: the top place is the painting's and stands. On the sideways phone the split (title up, button at the foot) falls: one group, as painted (E2).
- 3, CONTINUE as the lone `main` at `S.main_max_w`: falls. The painted plate and word are larger (E8, E9).

Questions struck: none were open but the Back arrow. What remains is in `OPEN.md` in this folder, lines 1 to 4.
