# C2: danger colour at upright-phone cut size

MEASURED: **0 of 81 new shown cut-outs over 0.10%** after excluding only the card-named, visible active sources listed below. All 81 also pass the same scoped 0.10% test at full size. Nothing was recoloured, and no approved picture, source or verdict was changed.

| Bodies over 0.10%, after LR184(a) exclusions | Full-size share | Final share | Final cut size and plan L |
|---|---:|---:|---|
| None | | | |

### Unmasked readings that would otherwise be over the line

| Picture | Nominal scale and source | Final W × H | Unmasked | Scoped | Excluded part |
|---|---|---:|---:|---:|---|
| EN120-1 t2, Giant Dune Scorpion | 1.60 L across, LA4 boss card | 154 × 125 px | 16/8,506 (0.18810%) | 0/8,276 (0.00000%) | Named stinger bulb with its visible venom drops; not the brazier |
| EN130-3 t1, Thorn Archer | 0.70 L height, roster #16 and Light row in BALANCE-feel/LR200 | 61 × 67 px | 3/1,497 (0.20040%) | 0/1,477 (0.00000%) | Nocked thorn-arrow tip, LR199 |
| EN138-4 t2, Cinder Acolyte | 0.70 L height, roster #64 and Light row in BALANCE-feel/LR200 | 60 × 67 px | 34/1,690 (2.01183%) | 0/1,603 (0.00000%) | Raised-hand fire orb, LR199; hand and staff still counted |

MEASURED: The full table of set-aside parts also includes EN134-3's nocked arrowhead and EN145-6's three detached orange orbs; neither has an unmasked overage at the nominal final size. EN145-6's orb colour was not scored as a pass of a separate shot-colour test. The maximum scoped final reading is EN98-2_c, Giant Redcap Cutthroat: 1/15,171 (0.00659%), from 0/671,618 full-size, at 178 × 175 px (entry: 1.85 L longest side). This is below C2's 0.10% and is not a new verdict on that entry's distinct literal-zero criterion.

### Population, scale and proof

- **Population:** 131 supplied manifest rows, 89 marked pass and 42 marked fault. The 89 comprise 81 RGBA cut-outs, five opaque boards carrying four distinct unchanged Round 5 cut-outs, and three non-tests (two MO16 knight/mount-exempt boards and one SC9 gem plate). The four inherited sources, EN32-1, EN32-2, EN38-1 and EN38-2, were each measured once on their own cut-out; all 0.00000% full and final. Repeated board ledger rows point to the same reading and are not new tests or faults. The two-actor EN98-1 board makes 90 ledger rows for the 89 manifest passes.
- **Scale:** 96.4 px/L on the nominal upright phone; preserve aspect ratio and scale each individual tight alpha crop, not the board. Use regular plan height from the roster and class table, or the axis specified by a boss card or entry if given as span, length or another size; the JSON lists L, source, native axis/ruler and final pixel width/height for every measured row. Where a size is stated but the pose has no official tagged ruler, the ledger records the visible-axis proxy; Boggart excluding its dragged slab, Gold-Thief nose to tail without its sledge, and moth wingtip-to-wingtip are working picks, not asset registration approvals. The actual runtime texture import filter and exact subpixel placement are UNKNOWN.
- **Measure and tolerance:** `danger_check.py` measure: alpha >127 and CIELAB dE76 <20 from either #CD2449 or #E63962, limit ≤0.10%. Nominal resize is Pillow LANCZOS. The largest per-cut-out percentage-point change across BICUBIC, ±1 px final height and ±1 native pixel shifts in x/y is recorded as that cut-out's screening tolerance. No reading was a tie and no variant exceeded 0.10% after masking; largest scoped variant was 0.006592%. Box coordinates are recorded both before and after resize; the full report separates unmasked from scoped pixels.
- **Proof, run before the inventory:** A code-only mixed-pixel cut-out has 0/409,600 (0.000%) at full size but 960/9,216 (10.4167%) at 96 × 96 px; its solid counterpart has 0/9,216 (0.000%) at the same final size. Earlier unmodified Round 3 EN1-1 has 831/85,525 (0.97165%) at full size and is a failing control, not the Planner's post-recolour EN1-1 example. That example was not independently reproduced.

Re-run from the author workspace root: `OPENBLAS_NUM_THREADS=1 python3 -B r6/code/c2_game_danger_knight.py`. Use `--proof` to run the controls only. The original attachments supply `r6/tmp/D0038_knight_a/pp` and `r6/tmp/D0038_knight_a/c2`; the script uses the read-only game checkout for the canonical checker and four inherited cut-outs. Detailed results are in `C2_readings.json`.
