# PEF-M4: AT168-2 Plate 1 (M4 Bolt Wall, LA6) New Take and Planner Sheet

## New Take and Sheet (MEASURED)

- New take: `/dev/shm/pef_m4/AT168-2_plate1_t1_M4_t1.webp` (sha256 `672137a0d3663f3136b5c55b8c3bad156a5e6ce716601c5d34e5777978e93dbd`)
- Record: `r6/out/pef_m4/AT168-2_plate1_t1_M4_t1.json`
- Script: `r6/out/pef_m4/lay_m4_at168.py`
- Tool: `r6/tools/mark_paint7_e3.py` (sha256 `27db28c6edf67fdd583373efcd9870908e93903e8470dcd55b6f418626cef62d`, untouched)
- Planner side-by-side sheet (Landed plate | E3 take | New M4 take, at 96.4 px/L 1:1 and phone size 393x365): `/dev/shm/pef_m4/Rouge lite Game - Round 6 AT168-2 Plate 1 M4 Bolt Wall Landed E3 and New - 4154x1854.png` (sha256 `17850775463f050cb4c19f3478bcb0b5594f07673e24fdf32f1e4a9bf9743c8e`)
- Every prior take (`r6/clean/AT168-2_plate1_t1.webp`, `/dev/shm/pef_e3/AT168-2_plate1_t1_E3_t1.webp`) preserved untouched.

## Loop Choice and Take Fault

- **Loop choice**: Odd loop (gap to the rider's left as the bow sees him, upper side `-32.7273 deg` to `-43.6364 deg`), chosen as default loop 1 per WD4 point 3 with slot 6 aimed along the Arbalester's `0 deg` facing line.
- **Fault recorded**: `NO_PAINTED_RIDER` — the clean plate `AT168-2_plate1` has no painted rider body (`r6/code/AT168-2_bolt_wall.py` line 75: "the rider is not pictured"; only `EN124-2_t2.webp` is on the plate). No body was drawn, moved, turned, or edited. Showing the rider riding toward the gap requires a drawn plate ordered by Project Planner.

## Measured Counts

- Scale: `80.0 px/L`, `squash = 1.0`, `arena_radius = 6.0 L` (`480 px`), `LA6` floor.
- Settings: `bolt_tie_paint = grouped`, `bolt_track_ghost_strength["LA6"] = 0.50` (BD9), `bolt_lit_surround_L = 0.025` (E1), `mark_paint_outset_L = 0.47` (M1), wall crop after painting (E4).
- Ten filled slot angles (deg; 12 slots over 120 deg, 10.9091 deg spacing; slots 9 and 10 empty):
  - Slot 1: `+54.5455`, Slot 2: `+43.6364`, Slot 3: `+32.7273`, Slot 4: `+21.8182`, Slot 5: `+10.9091`, Slot 6 (aimed at rider line): `0.0000`, Slot 7: `-10.9091`, Slot 8: `-21.8182`, Slot 11: `-54.5455`, Slot 12: `-65.4545`.
  - Empty gap slots: Slot 9 (`-32.7273`), Slot 10 (`-43.6364`).
- Rider distance from bow: `UNKNOWN` on clean plate (no painted rider); measured at WD4 nominal `4.50 L` and prior plate `5.25 L`:
  - At `4.50 L`: card-edge clear gap `2.2856 L` (>= 2.1 L PASS), painted-edge unpainted clear gap `1.4000 L` (`112.0 px` at `80 px/L`, >= 1.16 L PASS), ride to counted gap `2.2682 L`.
  - At `5.25 L`: card-edge clear gap `2.7082 L` (>= 2.1 L PASS), painted-edge unpainted clear gap `1.8406 L` (`147.25 px` at `80 px/L`, >= 1.16 L PASS), ride to counted gap `2.5467 L`.
- Visible lit pixels darkened: `0`.
- Pixels changed outside marks' footprints vs clean plate: `0`.

## Corrected Caption Words (for `AT168-2`, no "ride through a gap")

- Moment 1 name: `"Tell: Ten locked rays, one gap of two neighbouring slots"` (was `"Tell: Ten locked rays, two gaps"`).
- Plate note / projection: `"Mark projected onto the plate's ground: px per L 80, squash 1. Entry sets 480 px/6 L from the shared bow muzzle/ring centre and body 1.85 L. One gap of two neighbouring empty slots (slots 9 and 10, odd loop, bow's left), two lines over from slot 6 (aimed along the bow's 0 deg line; rider not pictured); card gap 2.29 L (1.40 L unpainted) at 4.5 L and 2.71 L (1.84 L unpainted) at 5.25 L; rays clipped at the 6 L ring wall."`
