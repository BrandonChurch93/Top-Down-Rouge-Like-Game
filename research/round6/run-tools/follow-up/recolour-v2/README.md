# Round 6 By-Code Recolour Version 2: TK12 AT22-5 m1 and m2 Javelin Heads

Prepared for Planner's look in the next landing (written 5:47 AM MT, Mon Nov 30, 2026, STATED).
Neither version is final; both version 1 (`r6/tk/recolour/`) and version 2 (`r6/tk/recolour-v2/`) wait for Planner's look (STATED).
All figures below were re-measured directly from the saved lossless PNGs in `r6/tk/recolour/` and `r6/tk/recolour-v2/` against the read-only source frames (`game/references/drafts/round-5/clean/Rouge lite Game - Round 5 AT22-5_m1 - Clean - 1672x941.webp`, `...AT22-5_m2 - Clean - 1671x941.webp`) and `EN18-4` reference (`game/references/drafts/round-3/clean/Rouge lite Game - Round 3 EN18 - Clean - 1672x941.png`), and every measurement matched `measurements_v2.json` exactly (MEASURED).
No files in `game/` or `rr6-deploy/` were modified (MEASURED).

## 1. What Version 2 Changes Against Version 1

Version 1 kept the ice-blue crystal head's CIELAB lightness unchanged (`|dL*| <= 0.23`, median `L*` `56.70` on `m1` and `55.61` on `m2`, vs `EN18-4` median `L*` `34.35` / `34.46` at the same scale, MEASURED). Because the ice head was much lighter than `EN18-4`'s dark crimson crystal, version 1 read lighter and pinker than `EN18-4`'s head (STATED).

Version 2 matches the head's lightness distribution (median and quartile spread) and chroma-by-lightness envelope to `EN18-4`'s head scaled to the same width, while keeping facet shading and specular highlights (STATED). As a result, version 2 intentionally breaks C6's lightness-kept line (`|dL*|` inside the head mask: median `18.73`, max `31.35` on `m1`; median `16.16`, max `29.70` on `m2`, MEASURED).

## 2. Recipe in Plain Steps

Script: `r6/tk/recolour-v2/run_recolour_v2.py` (copied into this folder from `look_developer_b`, MEASURED).

- Cut the tight head box around the ice-blue spearhead (`m1`: `(359, 282, 446, 318)`, `87x36 px`; `m2`: `(1113, 420, 1207, 454)`, `94x34 px`).
- Build the interior head mask by 4-connected flood fill from the top, bottom, right, and outer-corner left edges (`y < 6` or `y > H - 6`), stopping at the dark ink outline (`L* < 28`), and excluding warm wood-collar pixels in the leftmost 4 columns (`x < 4`, `a* > 2`, `b* > 4`).
- Resize `EN18-4`'s opaque head crop (`(429, 484, 506, 522)`, `77x38 px`) with Lanczos to the same width as the moment's head box (`87x43 px` for `m1`; `94x46 px` for `m2`) so all reference targets are measured at the same scale.
- Map CIELAB `L*` across the head interior mask to `EN18-4`'s same-scale `L*` distribution using a monotone 21-point quantile lookup (`0, 5, ..., 100` percentiles), preserving facet order and highlights.
- For cool/blue crystal pixels (`b* < 0` and `C* > 2`), set hue angle `h*` to `EN18-4`'s same-scale mid-lightness (`L* 25..70`, `C* > 15`) circular mean (`9.84 deg` for `m1`, `9.77 deg` for `m2`), set chroma from `EN18-4`'s 10-bin chroma-by-lightness median envelope scaled by each pixel's relative saturation (`clip(C_src / C_src_bin_med, 0.55, 1.30) * 1.04`), and binary-search clamp chroma into the sRGB gamut at fixed `(L*, h*)`. Non-blue interior pixels keep mapped `L*` with `C* = 0`.
- Paste the recoloured head box back into the decoded source frame and save as a lossless PNG so every pixel outside the head box remains bit-identical to the source `.webp`.

## 3. Measurements: EN18-4 (Same Scale) vs Version 1 vs Version 2 (MEASURED)

`EN18-4` native reference (`(429, 484, 506, 522)`, `77x38 px`, `1,798` opaque px, MEASURED): `L*` median `34.59` (`p25 = 14.49`, `p75 = 54.19`, IQR `39.70`), `C* > 15` circular mean hue `8.53 deg` (mid-lightness `9.61 deg`), `C* > 15` chroma median `38.09` (mid-lightness `44.75`), LR199 danger-window pixels (`dE76 < 20` of `#CD2449` or `#E63962`) `237 px` (half-count floor at 77 px native width: `>= 119 px`).

### AT22-5 m1 (W3, `1672x941`, head box `(359, 282, 446, 318)`, `87x36 px`)

Same-scale half-count danger-window floor: `>= 150 px` (half of `EN18-4` at 87 px width: `299 px`, rounded up); 77 px native-width floor: `>= 119 px` (MEASURED).

| Variant | Mask px | `L*` med (`p25` / `p75`, IQR) | Hue `C* > 15` (mid `L* 25..70`) | `C*` med (`C* > 15` / mid) | Danger-window px (native / at 77 px width) | Floor check | Pixels changed inside / outside box |
|---|---:|---|---|---|---|---|---|
| `EN18-4` at 87 px width (`87x43`) | `2,300` | `34.35` (`15.30` / `53.92`, `38.62`) | `8.71 deg` (`9.84 deg`) | `37.88` / `44.83` | `299 px` / `237 px` (native) | Reference | — |
| Version 1 (lightness kept) | `1,538` | `56.70` (`23.65` / `85.25`, `61.60`) | `9.59 deg` (`9.60 deg`) | `37.56` / `51.14` | `229 px` / `181 px` | PASS (`>= 150` and `>= 119`) | `1,502` / `0` of `1,570,220` (`max_abs = 0`) |
| Version 2 (lightness matched) | `1,538` | `34.37` (`15.26` / `53.99`, `38.73`) | `9.81 deg` (`9.81 deg`) | `39.22` / `45.60` | `206 px` / `162 px` | PASS (`>= 150` and `>= 119`) | `1,536` / `0` of `1,570,220` (`max_abs = 0`) |

Rest-of-frame danger-window count outside the head box (unchanged from source, MEASURED): `3,015 px`.

### AT22-5 m2 (S2, `1671x941`, head box `(1113, 420, 1207, 454)`, `94x34 px`)

Same-scale half-count danger-window floor: `>= 168 px` (half of `EN18-4` at 94 px width: `336 px`); 77 px native-width floor: `>= 119 px` (MEASURED).

| Variant | Mask px | `L*` med (`p25` / `p75`, IQR) | Hue `C* > 15` (mid `L* 25..70`) | `C*` med (`C* > 15` / mid) | Danger-window px (native / at 77 px width) | Floor check | Pixels changed inside / outside box |
|---|---:|---|---|---|---|---|---|
| `EN18-4` at 94 px width (`94x46`) | `2,651` | `34.46` (`15.41` / `54.35`, `38.94`) | `8.69 deg` (`9.77 deg`) | `38.28` / `44.43` | `336 px` / `237 px` (native) | Reference | — |
| Version 1 (lightness kept) | `1,621` | `55.61` (`23.64` / `84.05`, `60.41`) | `9.58 deg` (`9.58 deg`) | `38.61` / `51.44` | `240 px` / `156 px` | PASS (`>= 168` and `>= 119`) | `1,571` / `0` of `1,569,215` (`max_abs = 0`) |
| Version 2 (lightness matched) | `1,621` | `34.46` (`15.52` / `54.40`, `38.88`) | `9.76 deg` (`9.76 deg`) | `38.67` / `47.16` | `236 px` / `167 px` | PASS (`>= 168` and `>= 119`) | `1,620` / `0` of `1,569,215` (`max_abs = 0`) |

Rest-of-frame danger-window count outside the head box (unchanged from source, MEASURED): `650 px`.

## 4. Board Check (1:1 Visual Inspection, MEASURED)

Both 200% boards in this folder were inspected at 1:1. Each already carries all three heads at the same 200% scale, clearly labelled (`EN18-4 head (reference)`, `Version 1 (lightness kept)`, `Version 2 (lightness matched)`), with the disclaimer that neither version is final until Planner rules. No replacement boards were needed.

## 5. Folder Contents (MEASURED)

- `Rouge lite Game - Round 6 AT22-5 m1 Head Recolour v2 - 1672x941.png`
- `Rouge lite Game - Round 6 AT22-5 m1 Head Recolour v1 vs v2 200pct Board - 930x304.png`
- `Rouge lite Game - Round 6 AT22-5 m2 Head Recolour v2 - 1671x941.png`
- `Rouge lite Game - Round 6 AT22-5 m2 Head Recolour v1 vs v2 200pct Board - 972x300.png`
- `measurements_v2.json`
- `run_recolour_v2.py`
- `README.md`

## 6. What Is Filed in the Repo (root's note, STATED)

In the repo this folder (`research/round6/run-tools/follow-up/recolour-v2/`) holds the two 200% boards, `measurements_v2.json`, `run_recolour_v2.py` and this README. The two full frames of version 2 stay on the run's disk until Project Planner rules; the script makes them again from the Round 5 pictures already in the repo. Version 1 is filed beside it in `research/round6/run-tools/follow-up/recolour/`.
