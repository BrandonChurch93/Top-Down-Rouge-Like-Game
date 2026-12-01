# PEF-W5: Mark Preview State (WD2 / WD2a) — Tool, Proof, and Planner Sheet

## Tool and Diff

- New tool: `r6/tools/mark_paint7_w5.py` (extends `r6/tools/mark_paint7_e3.py`; neither `mark_paint7_bd7.py` nor `mark_paint7_e3.py` was edited).
- Diff against `r6/tools/mark_paint7_e3.py`: `r6/out/pef_w5/mark_paint7_w5.diff` (315 lines).
- Named settings added (WD2 / WD2a, `r6/pp/in/repo_588d83e6/RULING-WIDTHS.md`):
  - `mark_state` = `"live"` or `"preview"` (default `"live"`; invalid values raise `ValueError`).
  - `mark_preview_dash_L` = `0.30` (28.9 px at 96.4 px/L).
  - `mark_preview_gap_L` = `0.20` (19.3 px at 96.4 px/L).
  - `mark_preview_close_s` = `0.15` (dashes close into full edge over 0.15 s; nothing flashes).
- Preview rendering rules implemented:
  - Dashed outline at the live footprint (card shape grown by 0.47 L, clipped at walls after growing).
  - Each dash is a piece of the mark's own edge: 6 px dark outer (`#2A111A`) + 3 px pale inner (`#FFDCE8`) in `danger_mark_palette` (`palette="neutral"` raises `ValueError`).
  - Fitted to each side between detected corners so a dash sits squarely on every corner; on circular arcs, dashes follow the arc.
  - No wash, no front, no solid line; hollow ticks supported via `preview_ticks` and `make_chevron_ticks(..., hollow=True)`.
  - In `paint_overlap(...)`, preview marks paint after live marks so every preview dash and hollow tick lying on a live mark's wash is drawn at full strength (100% opaque).

## Proof Results (MEASURED — 8 / 8 PASS)

Full table in `r6/out/pef_w5/W5-PREVIEW-PROOF.tsv` and `r6/out/pef_w5/W5-PREVIEW-PROOF.json`:

- `W5-SETTINGS`: PASS (`mark_state=live`, `dash_L=0.30`, `gap_L=0.20`, `close_s=0.15`).
- `W5-LIVE-REGRESSION`: PASS (0 px different from `mark_paint7_e3.py` when `mark_state="live"`).
- `W5-NO-WASH-IN-PREVIEW`: PASS (0 px changed in preview interior core, 0 px overflow).
- `W5-DASH-ON-EVERY-CORNER`: PASS (4/4 corners covered on square test).
- `W5-FULL-STRENGTH-OVER-WASH`: PASS (1,809 dark + 1,005 pale preview dash px on S4 live wash, 0 px deviated from exact danger RGB).
- `W5-R6-REFUGE-CLEAR`: PASS (0 px changed inside R6 central refuge unpainted disk `r <= 1.00 L`).
- `W5-MUSTFAIL-NEUTRAL-PREVIEW`: PASS (`palette="neutral"` raises `ValueError`).
- `W5-MUSTFAIL-BAD-STATE`: PASS (invalid `mark_state` raises `ValueError`).

## Arena Radius and Floor Sources (STATED / UNKNOWN / PROPOSAL)

- **R6 First Light (The Dawn Archon, Highdawn Terrace)**:
  - Arena radius: `8 L` (`STATED`, `game/game-plan/ENEMIES-lords.md` line 27: "Radius is 8 L unless a card changes it"; Highdawn Terrace lines 650–662 do not change it).
  - Floor: `LA8 Highdawn Terrace` (`STATED` land match from `ENEMIES-lords.md` line 655; clean marble terrace image `rr5-deploy/r4/l/LA8.jpg` with top caption bar cropped off).
  - Central refuge: `1.5 L` card radius (`STATED`, `cards_R6_S4_for_W5.md` line 6), leaving `1.03 L` unpainted radius (`2.06 L` diameter) after the 0.47 L M1 grow.
- **S4 Cross Swoop (stronger Skylord)**:
  - Arena radius: `6 L` (`STATED`, `game/game-plan/ENEMIES-bosses.md` line 80: `boss_arena_radius_L = 6 L`).
  - Floor: `UNKNOWN` (S4 Cross Swoop is a shared boss card across multiple lands and names no single land floor). `PROPOSAL`: used `r3/refs/LA1_pick.jpg` (Borderland Keep, the standard Round 6 default floor).
  - Lanes: two 1.8 L wide Stampede lanes crossing at 90 degrees (`STATED`, `cards_R6_S4_for_W5.md` line 20), grown by 0.47 L to 2.74 L painted width and clipped at the 6 L wall.

## Planner Sheet

- `/dev/shm/pef_w5/Rouge lite Game - Round 7 Mark Preview State R6 First Light and S4 Cross Swoop - 1823x2598.png` (6,040,521 B, sha256 `2a38bc300aadcadc476a74438a6f7653ea1909c508e6c0dc28ae2714e01c0ae4`).
- Layout: R6 First Light at 96.4 px/L 1:1 (`1179x1179` upright phone viewport) + phone display size (`393x393`, 32.1 px/L) + full 8 L arena overview (`540x540`); S4 Cross Swoop at 96.4 px/L 1:1 (`1179x1179`, full 6 L boss arena) + phone display size (`393x393`, 32.1 px/L). No bodies drawn by code; plain geometric rider marker only. Visually inspected at 1:1.
