# Rouge lite Game: K09 take 2, shared chip slices

MEASURED: **62 px left and 63 px right** works on both chips with the unchanged compositor's ordered own-run lay, which takes the painted run from its ends. This is one shared pair of native half-open lines, [62,1183), and the first full-window pass in ascending total cap depth. The same 1,121 px run is 5.389 / 5.364 of measured depth (unselected / selected), against 4.727. Checks 4, 5 and 7 pass on both. Worst is 1.932 dE, on the selected computer left.

| Named minimum use | Unselected L / R dE | Selected L / R dE |
|---|---:|---:|
| Both 56×32 pt phone orientations, at 3 px/pt | 0.631 / 0.751 | 1.331 / 1.504 |
| 56×36 pt iPad, at 2 px/pt | 0.743 / 0.846 | 1.342 / 1.386 |
| 78×45 px computer | 0.920 / 1.390 | 1.932 / 1.777 |

MEASURED: At 62/60 px the ornament-limited windows also pass, but the full computer window on unselected still records 5.111. The earlier check-11 comparator used a centre crop rather than the compositor's paired end samples. Under that comparator no shared pair passed both chips and all named size minima in the 9,453 integer pairs that retain the measured original cap ornaments and enough run. This means the old comparator result stays a fail, even though the actual own-run lay can be made to pass. STATED: The order gives size minima, not maxima, so this is not an all-width claim.

MEASURED: The 72.629 dE spike on the unselected starting phone lay is inside the right painted cap, not across the join. It is the jump from the near-black face into the thin gold inner rim at laid columns 158→159, band 2, rows [40,56). The cap starts at x=153. Shared opaque samples average RGB (24,4,2) then (176,103,15); the pair is about 20→18 native px from the right tip. The original adjacent join separately reads 3.234 dE. The 4× card marks the exact pair.
