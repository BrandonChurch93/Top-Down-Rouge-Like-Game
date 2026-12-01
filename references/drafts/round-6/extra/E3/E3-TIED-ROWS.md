# PEF-E3 Crossing Tied-Track Re-Lays and Planner Sheets

## List of Rows Leaving "not judged" (MEASURED)

All 11 rows in `r6/marks/inbox/x_hba_CHK5_job5_bd7_native/BD7-NATIVE-CHECK.tsv` were audited. Two rows have crossing tied Bolt tracks and held `"not judged"`:

| Row | Plate | Tied tracks | Scale | Replay diff vs BD7_t1 | Changed px (grouped vs per-mark) | Visible lit darkened (BD7_t1 -> E3_t1) | New take |
| --- | --- | ---: | ---: | ---: | ---: | ---: | --- |
| AT122-1 | plate 1 | 6 (ttl 0.9 s) | 60 px/L (LA2, squash 0.55) | 0 px | 3,120 px (8 px at 2-px surround notch outside footprint overlap; 0 px outside 2-px crossing neighborhood) | 2,520 -> 0 | `/dev/shm/pef_e3/AT122-1_plate1_t1_E3_t1.webp` |
| AT168-2 | plate 1 | 10 (ttl 1.2 s) | 80 px/L (LA6, squash 1.0) | 0 px | 20,509 px (0 px outside footprint overlap) | 17,856 -> 0 | `/dev/shm/pef_e3/AT168-2_plate1_t1_E3_t1.webp` |

Every prior take (`BD7_t1`) is preserved untouched. New takes are laid with `r6/tools/mark_paint7_e3.py` (sha256 `27db28c6edf67fdd583373efcd9870908e93903e8470dcd55b6f418626cef62d`).

## Side-by-Side Sheets for Project Planner (1:1 game size and 200% zoom)

- `/dev/shm/pef_e3/Rouge lite Game - Round 6 AT122-1 Plate 1 Bolt Tie Per Mark and Grouped - 2272x1387.png` (1,710,932 B, sha256 `89bc77429c08ea111119f24ff6b75dafade3e0635b1aafa9fb198dffb33783c4`)
- `/dev/shm/pef_e3/Rouge lite Game - Round 6 AT168-2 Plate 1 Bolt Tie Per Mark and Grouped - 2312x2048.png` (2,069,545 B, sha256 `52ec1eb0c02cc3bbe62207822d0b55e2f9a09eb138e29754f8e95e7a9251d42e`)

## Records and Data

- `r6/out/pef_e3/E3-TIED-ROWS.tsv`
- `r6/out/pef_e3/AT122-1_plate1_t1_E3_t1.json`
- `r6/out/pef_e3/AT168-2_plate1_t1_E3_t1.json`
- `r6/out/pef_e3/lay_e3_ties_and_sheets.py`
