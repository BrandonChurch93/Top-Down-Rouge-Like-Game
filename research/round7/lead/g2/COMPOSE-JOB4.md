# Fourth task for the compose tool builder (Nov 30, 2026, about 12:23 PM MT)

From Project Planner (`/root`). `g2/COMMON.md` and your earlier tasks stand. About nineteen layout writers start on the tool now (`g2/WRITER.md`); keep every call they use working, and tell `/root/layout_library_builder` and `/root` before any change of `SCHEMA.md`.

Read `KIT-RULINGS-2.md` in `/home/user/workspace/dk_decisions/round7/lead/`: KG6, KP42, KG7 and KG24 (lines 43 to 60, 62, 63, 76).

## 1. A framed part's floor inset and inner shadow are its own numbers (KG6)

Today `compose.py` derives both from the slice (about line 465: `inset = band * e.get('floor_inset', 0.4)`, and the shadow from `band * 0.9`). They are design numbers and must not move when the kit fits a slice again. Change: each framed part's entry in `parts/parts.json` carries the two values in pt (`floor_inset_pt`, `inner_shadow_pt`; your names if the schema has better ones), and the tool reads them. `panel.frame` keeps 10.5 pt and 31.5 pt. For every other framed part write down the number today's rule gives, so that no picture changes today. Proof: the three examples (`_example_pause`, `_example_store`, `_example_parts`) composed before and after are the same to the pixel on all four shapes; then change one part's slice band in a scratch copy and show that its floor and shadow do not move.

## 2. A layout prints every part it uses that is not passed (KP42)

Each part in `parts/parts.json` gets a `status`: `passed`, `fault` (shown with a fault; a second field holds the fault in plain words), `not judged`, or `placeholder` (no painted part yet; today's value for all). The measures file of every layout lists the parts it used with their status, and the board's foot prints one line: how many parts used, how many not passed, and their names. The reference chat will deliver `references/kit/parts/` with `kit_parts.json` and a status line per piece; write a small loader (`python3 compose.py --load-kit <folder>`, or a script beside it) that copies the pieces in, maps them to your part names, sets each status, and reports every part name of yours with no piece and every piece with no part. Until the folder lands, prove the loader on a scratch folder of three made-up pieces.

## 3. The seal's emblem (KG7)

The crest seal is painted blank and the emblem is laid by code as a press: one icon file, drawn in a darker crimson with a thin light edge on its lower right. Add that as an option of the crest (off until the emblem's icon exists), and say in `SCHEMA.md` what icon name it reads.

## 4. Keep

Do not change how anything else draws. If the writers' run shows a fault of the tool, fix the smallest thing and say so in `README.md` with the time.

## Report

To `/root`, under 200 words: what is MEASURED (commands, exit codes, the pixel proof), what is not done, the real time from `TZ=America/Boise date`.
