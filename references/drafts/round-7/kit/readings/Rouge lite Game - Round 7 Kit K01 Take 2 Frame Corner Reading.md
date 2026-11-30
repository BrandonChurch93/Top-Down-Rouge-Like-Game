# Rouge lite Game: K01 take 2 frame corner

The two measures stop at different edges. Revision 5 kept the rev 4 inner-hole bevel as the cutter boundary. The outer painted corner blocks are longer across the frame and closer to the roughly 108 px in KIT-PARTS 3.2. They are not square 108 px cuts.

STATED: KIT-PARTS 3.2 orders a 1,440 × 928 px frame with corners about 108 px and calls for four matching corners and plain rails. It gives no tolerance or pixel rule for the 108 px. Knight Builder B reported 108, 108, 115 and 117 px across, and 102 and about 100 px down. Those are outer step ends, not inner-hole bevels.

MEASURED: the frozen cut is 1,440 × 918 px. Rev 4 used the first three open pixels on the inner bevel, which rev 5 retained in its corner comparison. The 88/87 px shorthand appears as the bottom-left pair; it is not all four corners. The existing rectangular slice uses the greater of the two inner readings along each side: left 88, top 87, right 88 and bottom 104 px.

| Corner | Frozen inner-hole cut, across × down | Outer step, across × down | Fitted crossing before rounding |
|---|---|---|---|
| TL | 86 × 85 px | 108 × 102 px | 107.81 × 101.60 px |
| TR | 86 × 87 px | 108 × 102 px | 107.36 × 101.70 px |
| BL | 88 × 87 px | 114 × 100 px | 113.26 × 99.53 px |
| BR | 88 × 104 px | 113 × 100 px | 112.48 × 99.83 px |

MEASURED method: reflect just the coordinate system for each corner and trace the first half-alpha crossing of the outside silhouette. Fit the straight portion of the sloping step between 3 px inward and 2 px shy of the rail. The end is where that fit meets the straight rail’s median inset (samples 130–174 from the end), rounded up to the first whole-pixel position. Thresholds 96, 128 and 160 all returned the same rounded results. The method measures shape, not the gold line or paint colour.

The two readings agree on the top blocks and the approximate depths. At bottom left our rule reads 114 px across, one less than the reported 115. At bottom right it reads 113 px rather than 117: the half-alpha edge already lies within 0.05 px of the flat rail by x113. The first integer alpha-128 sample at the next depth occurs at x117 and drops back at x118. That makes 117 a real pixel landmark, but not the only defensible place to end the step.

UNKNOWN: whether the larger crops count as matching painted corners, or which end rule Planner wants for delivery. Rev 5’s 48.88 dE low-pass maximum, 2.74% alpha mismatch and 0.396 band-depth spread were for the frozen inner measurements; they do not carry over to the outer cuts. PROPOSAL: name inner bevel and outer corner block separately if both readings are kept. No lock, artwork, or verdict changed.

Read from the frozen lossless cut (SHA-256 `76e62bd53bf0e810383763d0f18fe6550b2b22134d7c28f1a83025fe831f965b`).
