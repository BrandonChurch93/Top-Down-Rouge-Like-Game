# Rouge lite Game: K01 take 3, both cuts

MEASURED: both cuts return **FAIL** on check 11, 12.582 dE against 2.0 at the top-left join. The experimental edge cut clears all seven original key-hue hits, each 1 px deep, with zero changes to alpha. The eight measured parts from each cut are included separately. STATED: this is the holder's one edit of K01 take 2.

- **Key and cut:** MEASURED raw 1,536 × 1,024 px; cut 1,440 × 918 at [48, 52, 1488, 970], unchanged from take 2. Measured magenta (251,13,251), corner spread 3.5/4 and frame p99 10/12. There is one piece, no tiny island, and a 48 px minimum margin. The hollow middle is 99.731% key against 99%. Native OCR returns zero hits.
- **Straight rails:** MEASURED top 1,209 px, bottom 1,192 px, left 722 px and right 721 px. Frozen take 2 was 977, 1,204, 481 and 719 px respectively. All four take 3 runs pass the ratio line, and all four have zero flagged rail marks.
- **Corners and joins:** MEASURED native bevel samples TL/TR 86 × 85; BL/BR 88 × 87 px. Painted corner acceptance stays UNKNOWN. The known phone-width check 11 falls from frozen take 2's 13.267 dE to 12.582 dE, still FAIL. The smallest actual phone frame remains UNKNOWN.
- **Edge-only delta:** MEASURED seven RGB pixels changed in the recovered cut at raw (144,54), (146,56), (148,58), (149,59), (1386,59), (150,60) and (117,903). Both cuts have identical alpha, bounding boxes and slice coordinates. The experimental copy is `kitcut7_edge.py`, SHA-256 `f88700a623563df87f8b33f045fe265ebf54b00cb9da7822552a7c9192fe567b`.

The raw, whole frames, four corners, four rails and the two phone-extreme traces are diagnostic only. Neither cut is approved; no frozen verdict was changed.
