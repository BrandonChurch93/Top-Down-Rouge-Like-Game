# Rouge lite Game: K24 take 2, crest only

- **Margin, MEASURED PASS:** 18 px left and 19 px right in the frozen cutter, against its greater-than-zero line. Both are below the 48 px painting target. The holder's independent method measured 19 px on both sides.
- **Frozen check 3, MEASURED FAIL:** 353 visible key-hue pixels against 0.
- **Edge-way check 3, MEASURED FAIL:** 350 recovered; 3 remain against 0. Each remaining pixel is more than 2 px inside: raw (208,421) at 3.162 px, (209,421) at 3.606 px, and (1462,421) at 2.236 px. The deepest recovered pixel is 1.414 px. Two recovered pixels had alpha lowered and none had it raised.

MEASURED: after verifying the frozen order and controls, the replay selected only the existing `panel.crest:crest` item for the crest-only handover. Both cuts find one of one with no tiny islands. Green key (3,248,5) passes with 3/4 corner spread and 4/12 frame p99. Cut box [18,256,1653,685] is 1,635 × 429 px against 1,400 × 380 asked. Width/height is 3.811 against the asked 3.684, and whole scaling fills 96.67% of the asked box. The shape is a reading, not a fail. The separately stored take 1 nodes are untouched.

Both cuts return two compact OCR flags, “3” and “A”; the native probe crops show folds and edges of gold leaves, not printed glyphs. That visual reading does not erase the numeric flags. The whole piece clears 180 px, and no run, slice or check 11 applies. The edge recovery is experimental; root's stated retry condition is met because check 3 still fails.
