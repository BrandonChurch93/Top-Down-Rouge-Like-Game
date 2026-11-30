# Review of r6/kit/orders/K30/ORDER.md by painter_ef

Read at: Mon Nov 30 07:14 MST 2026 (`TZ=America/Boise date`, MEASURED).
Checked against: `r6/kit/briefs/ORDER-REVIEW-CHECKLIST.txt` (items 1–10), `game/references/kit/kit_parts.json` (J:385–402 and part entries), `game/references/kit/KIT-PARTS.md` revision 3.2 (M:81, 98–99, 183, 326–336, 341, 349–362, 488–493, 500–502), and `game/references/drafts/round-6/LANDED.json`.

## Faults found

1. `ORDER.md:33` (Checklist item 2; `KIT-PARTS.md:334`, MEASURED):
   - What is wrong: Line 33 tells the look developer to "send only the quotation", and the quotation says only "Flat front view." It drops the rest of `M:334` ("edges straight and square to the picture; no tilt, no curve, no perspective, no depth of field") that line 23 states as required.
   - Words to put instead (replace `"Flat front view."` inside the line 33 quotation): `"Flat front view, like a scan; edges straight and square to the picture; no tilt, no curve, no perspective, no depth of field."`

2. `ORDER.md:37` (Checklist items 2 and 6, MEASURED):
   - What is wrong: The Take 2 edit quotation says `"Even only the failing plain middle all the way to both ends of its span."` Two issues: `"failing"` is a test-verdict word rather than a visual direction, and K30 has three separate run plates (rows 1, 2, and 3) so the quotation does not name which plate's middle to edit.
   - Words to put instead (replace the line 37 quotation): `"Even only the plain middle of the [top / second / third] plate all the way to both ends of its span. Keep its tone and rim line continuous so there is no mark to find twice. Change nothing else."` (with the look developer filling in the row position of the plate being edited).

## Checklist verification (items 1–10)

- Item 1 (Pieces): PASS (MEASURED directly against `kit_parts.json` and `KIT-PARTS.md` rev 3.2). All 9 IDs (`badge:iron`, `badge:gold`, `pill.dark:pill`, `pips:diamond_filled`, `diamond_empty`, `star_filled`, `star_empty`, `dot_filled`, `dot_empty`), asked sizes (`1340x180`, `1340x180`, `1130x190`, six `180x180`), plain runs (`1196`, `1196`, `947 px`), canvas (`1536x1024`), key (`#FF00FF`), and fill (`57%`) match.
- Item 2 (Words sent to generator): FAULT on lines 33 and 37 above (MEASURED). Otherwise PASS: no state words (`locked`, `cleared`, `selected`, `ready`), no control or device names, no letters/numerals/words/added symbols, no vial, no extra subject, all faces blank.
- Item 3 (Pass-ins): PASS (MEASURED). All 3 hard-linked files in `r6/kit/orders/K30/` exist under `game/references/`, are clean references (`UI58-1_m1` and `UI76-1_m1` are `shown: true, pass` in `LANDED.json`), SHA-256 hashes match byte-for-byte, `UI17-1` clean is included, no clean cut-outs exist in `game/references/`, and each row states what it controls.
- Item 4 (Key and layout): PASS (MEASURED). Flat `#FF00FF` with reason (line 9), nothing/no shadow on key, pieces not touching, >= 48 px gaps/margins, canvas named, arithmetic verified: `1340+96=1436 <= 1536`, `1130+96=1226 <= 1536`, `6*180+7*48=1416 <= 1536`, height `180+180+190+180+5*48=970 <= 1024`.
- Item 5 (Piece order): PASS (MEASURED, line 27). Full 9-piece order stated top to bottom, left to right, with instruction to report order as painted because the cutter takes identity from order, not size.
- Item 6 (Run pieces): PASS with line 37 fault above (MEASURED, lines 33 and 37). Take 1 asks for even tone end to end and no single mark found twice; Take 2 is one edit of Take 1; no third try the same way.
- Item 7 (Fixed pieces): PASS (MEASURED, lines 9 and 33). `1:1` width-to-height ratio stated for all six `180x180` pips.
- Item 8 (Look developer report): PASS (MEASURED, line 60). All 9 required report fields present.
- Item 9 (Attribution): PASS (MEASURED, lines 1, 25, 33, 37, 49–52, 58). Root's layout choice marked as working pick, not approval; drafter wordings and unknowns marked as PROPOSAL; spec rules cite file and line.
- Item 10 (Unknowns): PASS (MEASURED, lines 49–52). All unknowns explicitly labeled `UNKNOWN` with a `PROPOSAL` each.
