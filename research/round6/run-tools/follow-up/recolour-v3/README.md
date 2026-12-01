# TK12, the javelin heads of AT22-5 (m1, m2): version 3 beside versions 1 and 2

Filed by root, 4:04 PM MT, Tue Dec 1 2026 (clock read), for Project Planner, who rules by eye (his mail of 2:59 PM MT, Dec 1). Nothing here is approved; only Brandon approves a look. No generator was called for any file in this folder (STATED by painter_cd for its work; root made only the two PNG decodes).

## What the three versions are

- Version 1 (`../recolour/`): TK12's first recipe, "lightness kept"; painter_cd's words: "v1 preserved L* before RGB quantization".
- Version 2 (`../recolour-v2/`; its README is dated 5:47 AM MT, Mon Nov 30, 2026): painter_cd's words: "v2 remapped its distribution with 21 quantiles".
- Version 3 (this folder, Dec 1, painter_cd, order PCD-REDRAW-30): LR470's recipe as Project Planner words it in his mail of 11:04 AM MT, Dec 1: "The recoloured head takes hue and chroma from EN18-4's head, and its median L* is moved to EN18-4's head median, its own shading kept round that median." painter_cd's words for what the code does: "one constant L* offset over each head before mandatory [0,100] clipping". Version 3 is that recipe as measured by painter_cd; it is not a pick of root's.

## Where the full frames lie (the two to lay side by side)

| frame | version 2 (this folder) | version 3, for viewing (this folder) |
|---|---|---|
| m1 | `Rouge lite Game - Round 6 AT22-5 m1 Head Recolour v2 - 1672x941.png` | `Rouge lite Game - Round 7 AT22-5 m1 Head Recolour v3 Root PNG Decode For Viewing - 1672x941.png` |
| m2 | `Rouge lite Game - Round 6 AT22-5 m2 Head Recolour v2 - 1671x941.png` | `Rouge lite Game - Round 7 AT22-5 m2 Head Recolour v3 Root PNG Decode For Viewing - 1671x941.png` |

The head's box in each frame (left, top, right, bottom; the right and bottom edge not included): m1 [359, 282, 446, 318], m2 [1113, 420, 1207, 454]. The board `Rouge lite Game - Round 7 TK12 AT22-5 m1 m2 Head Recolour v1 v2 v3 Board - 1790x702.png` shows versions 1, 2 and 3 of both heads side by side.

painter_cd's lossless version 3 frames are the two `.jxl` files; `measurements_v3.json` carries their sha256. Each PNG decode is root's, made with ffmpeg's libjxl to 8-bit RGB; MEASURED by root: the sha256 of the decoded RGB bytes equals `output_rgb_sha256` in `measurements_v3.json` for both frames (m1 `22a97e773d47b68e1ce3f58d1207a5163a33af81f0accc4618d776b79fcbba14`, m2 `dd93fd770b325520bdda174a11a6adab903acd65a486ef0774877718d728824e`), and the PNG read back gives the same bytes. The two version 2 frames are byte for byte the inputs named in `measurements_v3.json` (MEASURED by root, sha256 and size).

## The head's median L*, a*, b* (STATED by painter_cd in `measurements_v3.json`; root read them and did not measure them again)

| frame | source (ice) | version 1 | version 2 | version 3 | EN18-4's head |
|---|---|---|---|---|---|
| m1 | 56.74, -3.51, -15.42 | 56.70, 21.06, 3.62 | 34.37, 28.84, 5.05 | 34.40, 27.00, 4.73 | 34.35, 29.03, 3.37 |
| m2 | 55.59, -3.36, -14.32 | 55.62, 20.31, 3.40 | 34.46, 28.85, 4.92 | 34.46, 27.00, 4.65 | 34.46, 28.93, 3.31 |

- The L* offset laid on each head: m1 -22.38, m2 -21.12. Pixels of the head whose L* met the [0, 100] limit: m1 372 of 1538, m2 377 of 1621. Pixels whose chroma was reduced to stay in gamut: m1 0, m2 11.
- Pixels changed outside the head's box: m1 0, m2 0; outside the head's mask: m1 0, m2 0.
- Version 3's median a*, b* less EN18-4's, by subtraction of the rows above: m1 -2.03, +1.36; m2 -1.93, +1.34.

## Files

- `tk12_v3.py`: painter_cd's code for version 3 and the board (sha256 in `measurements_v3.json`).
- `measurements_v3.json`: painter_cd's measures, inputs and outputs with sizes and sha256.
- The board, the two `.jxl` frames, the two PNG decodes, the two version 2 frames (their small comparison boards are in `../recolour-v2/`).
