# PEF-W5-r2 Report: Mark Preview State (`mark_paint7_w5r2.py`)

Measured clock: `2026-11-30 06:30:38 PM MST` (`America/Boise`).

## Tool SHA-256 (All Three Prior Tools Byte-for-Byte Untouched)

- `r6/tools/mark_paint7_bd7.py`: `364a16e5e864f1c2eca44ee4c28ab95602727d37b86c3f7c63accbe63abe44f7` (untouched)
- `r6/tools/mark_paint7_e3.py`: `27db28c6edf67fdd583373efcd9870908e93903e8470dcd55b6f418626cef62d` (untouched)
- `r6/tools/mark_paint7_w5.py`: `0884a3e6ec11be9034db786a5737d7207ef0c23e574bccdf2bb202cf109dbab4` (untouched)
- `r6/tools/mark_paint7_w5r2.py`: `1ba94f7cff8b0663aafdea6108eadc831ff93b175c53b682232743d9c4b365b6` (new)

## New Sheet and Record (First Sheet Untouched)

- First sheet (untouched): `/dev/shm/pef_w5/Rouge lite Game - Round 7 Mark Preview State R6 First Light and S4 Cross Swoop - 1823x2598.png` (`2a38bc300aadcadc476a74438a6f7653ea1909c508e6c0dc28ae2714e01c0ae4`)
- New r2 sheet: `/dev/shm/pef_w5r2/Rouge lite Game - Round 7 Mark Preview State R6 First Light and S4 Cross Swoop r2 - 1823x2598.png` (`26c5e9e29eb21f0fd2cae03b47817a25e632a8ff3ddece516dc1b67af5a90077`, visually inspected at 1:1)
- Sheet builder and record: `r6/out/pef_w5r2/build_w5r2_sheet.py`, `r6/out/pef_w5r2/W5R2-SHEET-RECORD.json`, `r6/out/pef_w5r2/W5R2-SHEET-PROOF.tsv`
- Full proof suite (28/28 PASS, 0 FAIL): `r6/out/pef_w5r2/proof_w5r2.py`, `r6/out/pef_w5r2/W5R2-PROOF.tsv`, `r6/out/pef_w5r2/W5R2-PROOF.json`
- Default danger rim RGB in tool (corrected from v1 report): dark `#240812`, pale `#FF9EB5`.

## WD2a Quote and Pick Where Silent (Line 2)

Verbatim from `r6/pp/in/repo_588d83e6/RULING-WIDTHS.md` (WD2a point 2):
> "`mark_preview_dash_L` = 0.30 L, `mark_preview_gap_L` = 0.20 L, measured along the outline of the live footprint (28.9 px and 19.3 px at 96.4 px per L). The run of dashes is fitted to each side so that a dash sits on every corner; on an arc the dashes follow the arc."

Where WD2a is silent (one-line pick for Planner):
- Short sides `< 0.40 L` are bridged solidly ON (no room for a legal 0.16 L gap), dead-zone sides `0.60–0.80 L` take one centered nominal 0.20 L gap with equal corner arms, and wall-cut open segments fit whole dashes and gaps cleanly to the visible run between wall cut and corner so no dash is sliced off-size at a wall.

## Per-Line Before and After Counts (MEASURED)

- **Line 1 (Live regression vs E3)**: Before (HBB) `0 px` diff; After (`proof_w5r2.py`) `0 px` diff across `42` live single and mixed-stack cases at both `96.4` and `32.13333 px/L`.
- **Line 2 (Dash 0.30 L, gap 0.20 L within +/-20%)**:
  - Before (HBB): `0/674` outside at `96.4 px/L`; `109/466` outside at `32.13333 px/L` (worst dash `1.13010 L`, worst gap `0.84025 L`).
  - After (`proof_w5r2.py`, 13 shapes including HBB's lane, lane-wallcut, triangle, rect, hex, disk, ring, cone, straight/curved Bolt, bevel5, shallow-bevel5, plus maker's shallow-bevel8.5): `0/802` outside at `96.4 px/L` (`dash [0.2558, 0.3521] L`, `gap [0.1763, 0.2347] L`); `0/798` outside at `32.13333 px/L` (`dash [0.2490, 0.3552] L`, `gap [0.1632, 0.2318] L`). Must-fails caught: HBB `0.47 L` gap (`18` out-of-band gaps), maker `0.12 L` dash (`44` out-of-band dashes).
- **Line 3 (Dash on every corner)**:
  - Before (HBB): `48/50` corners painted; 10 deg shallow bevel missed at both scales.
  - After (`proof_w5r2.py`): `28/28` corners painted at `96.4 px/L` and `28/28` at `32.13333 px/L` (including 10 deg `shallow-bevel5` and 8.5 deg `shallow-bevel8.5`; `0` missed). Must-fail caught: phase-shifted blank corner raises `ValueError`.
- **Line 4 (Exact edge, clean core, no bridged gaps, hollow ticks)**:
  - Before (HBB): `3` bridged gap places on triangle at `32.13333 px/L`; hollow chevron tick enclosed `0 px` of floor at both scales.
  - After (`proof_w5r2.py`): `0` bridged gaps across all 13 shapes at both scales (`n_comp == n_dash_runs` on every shape including triangle at `32.13333 px/L`); `0` core wash px; `0` off-RGB shapes; hollow chevron ticks at HBB's `arm_L = 0.25` enclose `62 px` untouched floor (`371 px` painted) at `96.4 px/L` and `84 px` untouched floor (`108 px` painted) at `32.13333 px/L` (`150 px` enclosed at `arm_L = 0.30, 96.4 px/L`). Must-fail caught: solid tick (`hollow=False`) encloses `0 px` floor.
- **Line 5 (Full strength over live wash)**: Before `0` off-colour; After `0` mismatched px across all 3 danger palettes (`default`, `red_green`, `blue_yellow`) at both scales.
- **Line 6 (Closes in 0.15 s)**:
  - Before (HBB): no time input; all four frames identical; `4,050 px` of live edge missing at `0.15 s`.
  - After (`proof_w5r2.py`, one input `time_since_strike_s` on `MarkLayers` / `paint_preview` / `paint_single`):
    - At `96.4 px/L`: painted px at `0.00, 0.05, 0.10, 0.15 s` = `[8800, 10974, 12988, 15040]` (strictly monotonic), `0 px` diff vs live edge at `0.15 s`, `0 px` wider, `0 px` brighter.
    - At `32.13333 px/L`: painted px at `0.00, 0.05, 0.10, 0.15 s` = `[2830, 3390, 4306, 4848]` (strictly monotonic), `0 px` diff vs live edge at `0.15 s`, `0 px` wider, `0 px` brighter.
    - Must-fail caught: `time_since_strike_s = -0.01` raises `ValueError`.
- **Line 7 (R6 refuge — open question with Planner, scene unchanged)**: `1.025031 L` (`98.813 px`) clear disk after `0.47 L` grow against Planner's `1.50 L` clear ask; stated directly on the r2 sheet.
- **Line 8 (S4 crossing)**: Same scene (`1.80 L` card / `2.74 L` grown, perpendicular at rider, first lane live, second preview with hollow ticks).
- **Line 9 (Must-refuse)**:
  - Before (HBB): neutral refused; wash ignored without refusal; blank bevel corner accepted.
  - After (`proof_w5r2.py`): `8/8` invalid preview calls explicitly raise `ValueError` (`neutral` on single & overlap, `opaque_core=True`, `paint_overlap(..., wash=1.0)` on preview-only, `progress > 0`, `preview_wash_alpha > 0`, non-empty `motion`, and blank-corner phase shift).

## UNKNOWN Items

- S4 Cross Swoop boss floor in card: `UNKNOWN` (`LA1_pick.jpg` shown as `PROPOSAL`, unchanged).
- R6 First Light refuge interpretation (`1.50 L` card vs `1.50 L` clear after `0.47 L` grow): open with Project Planner; scene unchanged and noted on the r2 sheet.
