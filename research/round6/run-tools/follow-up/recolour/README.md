# Round 6 By-Code Recolours: TK12 Javelin Heads and Icons (knight_lance, quiver)

Prepared by look_developer_b for root review (nothing sent to Planner or Brandon, STATED).
All six source files and `game/research/round6/tools/danger_check.py` were verified byte-identical to `origin/main` commit `90f4974` before running (MEASURED).
No files in `game/` or `rr6-deploy/` were modified (MEASURED); all originals are preserved untouched alongside the recoloured outputs (STATED).
Duration: 13 min 11 s active recolour work, 14 min 46 s total wall time including the 1 min 35 s blind floor reading (MEASURED).
Take count: Take 1 passed every numerical and visual check for both jobs under LR229, so no recipe change or second take was needed (STATED).

## 1. TK12: AT22-5 m1 (W3) and m2 (S2) Javelin Head Recolour

Recipe (Take 1, STATED):
- Extract the tight head box around the ice-blue crystal spearhead.
- Separate exterior snow inside the rectangular box by 4-connected flood fill from the box borders stopping at the dark ink outline (`L* < 28`), and exclude warm wood-collar pixels at the leftmost four columns (`x < 4`, `a* > 2`, `b* > 4`).
- For every cool/blue crystal pixel inside the spearhead (`b* < 0`, `C* > 2`), keep CIELAB `L*` unchanged, set hue angle `h*` to the circular mean hue of `EN18-4` mid-lightness coloured crystal facets (`L* 25..70`, `C* > 15`: `9.61 deg`), scale chroma `C*` by the ratio of `EN18-4` mid-facet median chroma (`44.75`) to the moment's crystal median chroma (`m1: 28.56`, scale `1.5667`; `m2: 28.39`, scale `1.5762`), and clamp chroma strictly into the sRGB gamut at constant `(L*, h*)` via binary search.
- Write the full recoloured frame as a lossless PNG so pixels outside the head box remain bit-identical to the decoded source `.webp`.

Reference measurement on `EN18-4` head (`Rouge lite Game - Round 3 EN18 - Clean - 1672x941.png`, box `(429, 484, 506, 522)`, `77x38 px`, `1,798` opaque px, MEASURED):
- Coloured crystal (`C* > 15`, `n = 1,339`): circular mean hue `8.53 deg`, median chroma `38.09`, mean chroma `38.68`.
- Mid-lightness coloured crystal (`L* 25..70`, `C* > 15`, `n = 875`): circular mean hue `9.61 deg`, median chroma `44.75`, mean chroma `45.07`.
- LR199 danger-window pixels (`dE76 < 20` of `#CD2449` or `#E63962`): `237 px` (TK12 half-count floor at equal scale: `119 px`, MEASURED).

Per-moment results (all values MEASURED by reloading the saved lossless PNGs from disk against the decoded original `.webp` frames):

| Moment | Head box `(x0, y0, x1, y1)` | Box size | Before hue / `C_med` (`C* > 15`) | After hue / `C_med` / `C_mean` (`C* > 15`) | Lightness drift `|dL*|` med / max | Danger-window px (native / scaled to 77 px EN18-4 width) | Pixels changed inside / outside box |
|---|---|---|---|---|---|---|---|
| `AT22-5 m1` (W3, `1672x941`) | `(359, 282, 446, 318)` | `87x36 px` | `259.22 deg` / `28.56` (`0` win px) | `9.59 deg` / `37.56` / `39.01` | `0.051` / `0.226` | `229 px` / `181 px` (PASS vs `>= 119`) | `1,502` / `0` of `1,570,220` (`max_abs_diff = 0`) |
| `AT22-5 m2` (S2, `1671x941`) | `(1113, 420, 1207, 454)` | `94x34 px` | `256.71 deg` / `28.39` (`0` win px) | `9.58 deg` / `38.61` / `39.87` | `0.052` / `0.208` | `240 px` / `156 px` (PASS vs `>= 119`) | `1,571` / `0` of `1,569,215` (`max_abs_diff = 0`) |

Rest-of-frame danger-window count with the head box excluded (unchanged from original, MEASURED): `m1` holds `3,015 px` outside the box; `m2` holds `650 px` outside the box.

TK12 deliverables (House Rule 12 names, STATED):
- `Rouge lite Game - Round 6 AT22-5 m1 Head Recolour - 1672x941.png`
- `Rouge lite Game - Round 6 AT22-5 m1 Head Recolour 200pct Side by Side - 970x310.png`
- `Rouge lite Game - Round 6 AT22-5 m2 Head Recolour - 1671x941.png`
- `Rouge lite Game - Round 6 AT22-5 m2 Head Recolour 200pct Side by Side - 1012x306.png`

## 2. Icons: knight_lance and quiver (LR184 (b), (c), (e))

Source cuts (isolated by 4-connected `alpha > 0` component so neighboring sheet icons are excluded, MEASURED):
- `knight_lance`: component 2 of `Rouge lite Game - Round 3 WE1 Icons - Clean - 1672x941.png`, bbox `(460, 120, 964, 795)`, size `504x675 px`.
- `quiver`: component 4 of `Rouge lite Game - Round 3 PA1 - Clean - 1672x941.png`, bbox `(94, 461, 539, 910)`, size `445x449 px`.

Remedy (Take 1, STATED): unmodified `game/research/round6/tools/danger_check.py --recolour` run both at full cut size and at `64 px` HUD slot interior cut size (per LR184 clause (c) and `KIT-PARTS.md` HUD slot sizing: upright/sideways phone `24 pt` / ~`72 px` outer / ~`64 px` interior, iPad `28 pt`, computer `36 px`).

Danger-colour readings before and after `--recolour` (line `0.10%`, all MEASURED by `danger_check.py`):

| Icon | Size tested | Body px | Before in window | Before share | After in window | After share | Changed px (mean / max dE76) | Verdict |
|---|---|---|---|---|---|---|---|---|
| `knight_lance` | Full cut `504x675` | `43,869` | `1,332` | `3.036%` | `0` | `0.000%` | `1,512` (`5.20` / `12.76`) | PASS |
| `knight_lance` | Full recolour downscaled to `64 px` (`48x64`) | `401` | — | — | `2` | `0.499%` | — | FAIL (confirms LR184 (c)) |
| `knight_lance` | HUD cut `64 px` (`48x64`, `--recolour` at cut size) | `401` | `7` | `1.746%` | `0` | `0.000%` | `10` (`3.38` / `8.02`) | PASS |
| `knight_lance` | HUD cuts `36 / 48 / 72 px` (`--recolour` at cut size) | `121 / 222 / 497` | `0 / 3 / 9` | `0.000% / 1.351% / 1.811%` | `0 / 0 / 0` | `0.000%` | `0 / 3 / 11` | PASS |
| `quiver` | Full cut `445x449` | `76,476` | `239` | `0.313%` | `0` | `0.000%` | `705` (`1.42` / `4.97`) | PASS |
| `quiver` | Full recolour downscaled to `64 px` (`63x64`) | `1,536` | — | — | `0` | `0.000%` | — | PASS |
| `quiver` | HUD cut `64 px` (`63x64`, `--recolour` at cut size) | `1,536` | `2` | `0.130%` | `0` | `0.000%` | `12` (`1.09` / `1.81`) | PASS |
| `quiver` | HUD cuts `36 / 48 / 72 px` (`--recolour` at cut size) | `495 / 884 / 1,948` | `0 / 0 / 0` | `0.000%` | `0 / 0 / 0` | `0.000%` | `3 / 5 / 13` | PASS |

LR184 clause (e) check (shown beside `KN1-1` and `WE1-2` crops in `Rouge lite Game - Round 6 Icons Clause E Weapon Match - 1284x374.png`, STATED by visual inspection):
- `knight_lance` still matches the weapon on the knight: the nudged pennant shifts by `5.20 dE76` mean at full size (`3.38 dE76` at `64 px` HUD cut) while staying deep crimson with its gold lion, matching the crimson pennant on the knight's in-play lance (`WE1-2`) and the knight's crimson livery and red-shafted lance (`KN1-1`); `quiver` is a `PA1` passive relic not drawn on `KN1-1`, and its oxblood leather shifts by only `1.42 dE76` mean (`1.09 dE76` at `64 px`), visually unchanged.

Icon deliverables (House Rule 12 names, STATED):
- `Rouge lite Game - Round 6 Knight Lance Icon Original - 504x675.png`
- `Rouge lite Game - Round 6 Knight Lance Icon Recolour - 504x675.png`
- `Rouge lite Game - Round 6 Knight Lance Icon HUD64 Original - 48x64.png`
- `Rouge lite Game - Round 6 Knight Lance Icon HUD64 Recolour - 48x64.png`
- `Rouge lite Game - Round 6 Knight Lance Icon Recolour 400pct Side by Side - 600x418.png`
- `Rouge lite Game - Round 6 Quiver Icon Original - 445x449.png`
- `Rouge lite Game - Round 6 Quiver Icon Recolour - 445x449.png`
- `Rouge lite Game - Round 6 Quiver Icon HUD64 Original - 63x64.png`
- `Rouge lite Game - Round 6 Quiver Icon HUD64 Recolour - 63x64.png`
- `Rouge lite Game - Round 6 Quiver Icon Recolour 400pct Side by Side - 600x418.png`
- `Rouge lite Game - Round 6 Icons Clause E Weapon Match - 1284x374.png`
