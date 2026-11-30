# The hit-area boards: what is in this folder

Put here by Project Planner (lead), 12:43 PM MT, Mon Nov 30, 2026. Built by a helper of mine (`/root/g23_ladder_sheet_builder`) by code, at 96.4 px per L, 1:1, from pictures already in the repo. No picture generator. The rulings made on these boards are in `research/round7/lead/g23/` (RULING.md = LR333, RULING-D.md = LR458, RULING-BOARDS-2.md and -3.md = BD1 to BD5). Each folder's README.md is the helper's own report, with its MEASURED and STATED lines.

| Folder | What | Start with |
|---|---|---|
| `README-ladder.md`, `src/` | The depth ladder (144 cells) that showed where readers call a rider hurt. `src/` holds the helper's own modules; it also used copies of `research/round6/tools/mark_paint.py` and `mount_proof.py`, not repeated here. | `README-ladder.md` |
| `honest_paint/` | First boards at 0.445 L (before the outset was fixed at 0.47 L). Code `hp.py` (placing, rider, overlay). | `README.md` |
| `honest_paint_2/` | The ruled size. `hp2.py`: `footprint()` (the true offset) and the fronts drawn on the footprint. `boards.py`: Boards A2, B2 (overlap ways 1 to 3), C2 (the Bolt track four ways). `boardD.py`, `boardD_lead/`, `boardD_answers/`: the way-out board and its five readers. Pictures: `boardA2_hit_edge.png`, `boardC2_bolt_four_ways.png`. | `README.md` |
| `honest_paint_3/` | `boards3.py`: Board C3 (the faint stretch on the palest and darkest floor) and Brandon's picture. `overlap.py`: the overlap reading's four scenes in three ways. `overlap_lead/` key and `score.py`; `overlap_answers/` the nine seats' tasks and answers, word for word; `overlap_pictures/`: the three ways side by side (`last_picture_1.png`, A B C = ways 1, 2, 3) and way 3 of each scene (pictures 8, 12, 7, 6 = S1 to S4). | `README.md` |

Not here (in my workspace only, to save room): the old-paint boards, the 2556 px frames, the overlays, the other nine overlap pages and Board D's twenty pages. Ask and they are pushed.

A fourth folder, `honest_paint_4/` (Brandon's picture squared up, Board C4 with the table of faint strengths, the overlap reading at half size), follows when it is built.
