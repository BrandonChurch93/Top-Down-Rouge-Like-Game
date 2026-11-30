# Rouge lite Game: K30 take 1, frozen cut

MEASURED: the frozen sheet fails. Checks 1 and 2 pass, with nine separate parts and no tiny islands. Both badge runs fail the ordered run-to-depth ratio, the pill fails the 180 px keyed size floor, and five cuts have visible key hue. Independently of the numeric cut, the six painted pip shapes come on riveted iron tiles, not as six standalone marks.

## Sheet and plates

The verified raw is 1,536 × 1,024 px. The cutter reads key (248,3,251), corner spread 3/4 and frame p99 10/12. Margins are 55 px left and right, 53 px top and 58 px bottom. The three vertical gaps are 31, 39 and 48 px. The five gaps between pip tiles are 16, 17, 15, 16 and 16 px. The contact line passes, but the smallest gaps miss the painter's 48 px target.

| Part | Cut size | Check 3, visible hue | Check 4, run/depth | Check 5, cap tone p90 | Checks 7/8 |
|---|---:|---:|---|---|---|
| Iron badge | 1,426 × 199 | 1, FAIL | 1,219/198 = 6.157 vs 6.644, FAIL | 7.292/10 dE, PASS; 103/104 px caps | Size passes; three native slices kept as diagnostics |
| Gold badge | 1,426 × 199 | 1, FAIL | 1,074/198 = 5.424 vs 6.644, FAIL | UNKNOWN; true cap endpoints not established | Size passes; no measured set |
| Dark pill | 1,163 × 165 | 0, PASS | 1,029/165 = 6.236 vs 4.984, PASS | 6.464/10 dE, PASS; 67/67 px caps | Size 165/180, FAIL; no delivered set |

All three pass the interior-mark count and OCR at zero. The frozen check 11 is UNKNOWN on the iron badge and dark pill because this cutter does not cover their phone cases; it is also UNKNOWN on the gold badge because there are no supported cap endpoints. Nothing was inferred from the lack of a phone lay. The dark pill has straight angled ends and end rivets rather than the rounded shape in the prompt.

## Pips in painted order

The six shapes and fill states are visually distinct and in the requested order. Every one is backed by an opaque square iron tile with a thin gold rim and four rivets. The actual tile crops are 223–225 × 232 px against the 180 × 180 px mark entry. None has a closed zero-alpha hole. The 1:1 proof and 36 px use strip show the backing stays attached. No silhouette was cut out of the iron by hand or by code.

| Painted pip | Frozen filename stem | Visible key hue | OCR flags |
|---|---|---:|---:|
| Filled diamond | pips.dot_filled | 0 | 0 |
| Empty diamond | pips.diamond_filled | 14 | 0 |
| Filled star | pips.diamond_empty | 0 | 0 |
| Empty star | pips.star_empty | 1 | 2 |
| Filled dot | pips.star_filled | 2 | 0 |
| Empty dot | pips.dot_empty | 0 | 0 |

The empty star's two compact hits, “x” and “b”, are the star outline and a corner of that outline in the probe windows. The numeric check 6 fail remains. The immutable frozen filenames are untouched; the crosswalk and byte-identical copies bind the verified painted identities separately. The keyed size floor clears on the tiles, not on any independently cut bare pip. No edge experiment or further take was run.
