# Addendum 006: the PACKS door wears its own icon

Dec 2, 2026, 11:34 PM MT. Written by the manager (the chat the kit calls Project Planner: addendum 001, The name).

One topic: which picture the door `PACKS` of Main draws in the proof build. The plan asked for a new kit piece and named a stand-in until one landed. One has landed, and this addendum gives it to the door. No layout, no plan file and no setting changes. Nothing of the showcase build changes: `packs` is off there and Main has three doors.

## The fact

- The plan's words. `game-plan/PACKS.md`, line 95: `Its icon is a new kit piece`, and then `Until one lands, the stand-in is the sealed letter`.
- The stand-in as it stands. `research/round7/compose/STAND-INS.md`, line 333, row `main_menu 181`. MEASURED by the manager on main 28a1ea6c: of the 219 layouts in `research/round7/compose/layouts/main_menu/`, 81 hold an element `door PACKS`, and each of the 81 names `icon.settings_tile.letter` on it with a note that says STAND-IN. By shape: 21 computer (`icon_h` 31.0, plate 258 by 96 px), 21 iPad (26.0, plate 146.5 by 80 pt), 21 sideways phone (16.5, plate 98.5 by 58.5 pt), 18 upright phone (18.0, plate 79.5 by 60 pt). No other element of those layouts names the letter.
- The piece. `references/kit/parts/redraw/icon.packs.png`: 135 by 132 px, 33,688 bytes, sha256 `56e941b9fa4dff2210b2926278dc76916be21ef1563bbb3c67659e940059f1b0` (MEASURED on the same main). It came with the reference chat's landing 28, commit fc3cbb68, Dec 2, 2026. Its rows are part `icon`, piece `packs`, under `redraw_parts` in `kit_parts_measured.json` and `kit_parts_status.json` of `references/kit/parts/`. Its status there is `not judged`.
- Whose pick. Brandon picked Take B, the tied bundle, out of three takes. STATED by the reference chat: its mail to the manager of Dec 2, 2026, 7:03 PM MT, and the piece's row in `kit_parts_status.json`, which stamps his words at 7:00 PM MT that day. The manager has not read his message in the original. The pick names the icon and approves no picture. Nothing under `references/approved/` changes, and only Brandon approves a look. The plan lists the piece among those that wait for his look (`game-plan/GAME-PLAN-systems.md`, line 640); that line stays.

## The rules

1. Where the build setting `packs` is on, the door `PACKS` of Main draws the kit piece `icon.packs`, the file above. Wherever a layout of Main names `icon.settings_tile.letter` on the element `door PACKS`, read `icon.packs`. Nothing else that names the letter changes.
2. On the two phones the piece is drawn at the layout's `icon_h`, 18 pt upright and 16.5 pt sideways. Every icon of that row has one height there, and the door's own height was counted from it (`research/round7/compose/look/main_menu/RULES.md`, rule 41 on line 142, and line 72).
3. On the iPad and the computer the layout's `icon_h`, 26.0 and 31.0, is the letter's height in the door's square and is not kept. The piece stands in that square as the coin, the horse and the book do (`RULES.md`, rule 16 on line 117; as code, `_btn_icon_h` in `research/round7/compose/dk/widgets.py`, lines 563 to 577, with `icon_w` in `research/round7/compose/dk/el.py`, lines 329 to 339). The square's side is half the plate's height, 40 pt and 48 px. A picture wider than high is as wide as the square and keeps its shape. For 135 by 132 that is 39.0 pt and 46.5 px high. MEASURED by the manager with the arithmetic of those lines, which also gives the letter's 26.0 and 31.0. Count the height from the piece's own size and the plate's height; type neither number. A plain fit, 39.1 and 46.9, is as good: it is under half a point away.
4. The door's box, plate, word and place stay the layout's. On the iPad and the computer the piece is as wide as the square, as the gold horse on `STABLE` is (`RULES.md`, lines 67 and 68), so the door holds it as counted. On the phones it is narrower than the letter was.
5. No file under `research/` or `game-plan/` is edited for this. Where the swap is made is the Builder's pick, and it is logged. One test of the proof build holds it: with `packs` on, the door draws `icon.packs` on the four shapes. Row `main_menu 181` of `STAND-INS.md` is ended by this addendum; the file stays as written.
6. When. With `screens-menus` in Phase 4 (`kit/08-BUILD-ORDER.md`, line 137), when the doors are drawn with the painted kit parts. Nothing of Phases 1 to 3 changes. The showcase build does not show this door (`kit/05-ARCHITECTURE.md`, line 161).
7. The interface review reads the pack pages in the proof build (`kit/05-ARCHITECTURE.md`, line 186), and Main with four doors exists only there. Name the piece in that review in one line, with its status.

## What is UNKNOWN

- How the bundle reads at 18 and 16.5 pt on the phones, and beside the three other icons at 39.0 and 46.5. No composed picture of Main shows it: the composed pictures show the letter. The reference chat's sheets of the three takes are in `references/drafts/round-7/kit/looks/icon-packs-takes/`; they are drafts and not composed screens.
