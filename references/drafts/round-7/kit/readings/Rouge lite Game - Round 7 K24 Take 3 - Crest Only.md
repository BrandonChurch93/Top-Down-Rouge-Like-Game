# Rouge lite Game: K24 take 3, crest only

- **Margin, MEASURED PASS:** the cutter reads 41 px left and 41 px right against its greater-than-zero line. This still misses both the cutter's printed 48 px clear target and the 96 px requested in the take 3 prompt. The holder's own box reads 41/42 px.
- **Frozen check 3, MEASURED FAIL:** 727 visible key-hue pixels against zero. The separate dark contour check passes at zero.
- **Edge-way check 3, MEASURED FAIL:** 667 recovered; 60 remain against zero, at depths from 2.236 to 6.403 px. Alpha was lowered on 10 samples, kept on the other 657, never raised and never made fully clear. The holder's 32 was a different stand-in, not the frozen or edge count.

The verified raw is 1,673 × 940 px, one pixel wider and one shorter than asked. The measured key is (3,248,6); the corner and frame lines pass at 2/4 and 3/12. Both cuts retain one of one pieces but fail the island line with two non-key components of 5 and 1 pixels. The crest box is [41,248,1632,692), 1,591 × 444 px, aspect 3.583 vs the order's 3.684. At contained scale it fills 97.26% of the 1,400 × 380 asked box. Shape is reported, not failed. Keyed short side passes at 444/180 px; no run, slice or check 11 applies.

The closed gaps survive both cuts. On the actual 4-connected zero-alpha mask, five of the holder's six sliver sites are single voids of 92–275 px. The sixth site near (515,505) has split into 19 and 27 px voids. There are also eleven one-pixel voids and one two-pixel void. All measurements and raw centroids are in the proof folder. Both cuts flag “g” and “4” in native gold leaf window crops; those windows show leaf folds and their gaps rather than lettering. The numeric OCR fail stands.

Both cutters fail the crest. The frozen verdict, separate edge experiment, raw and proof sheets stay distinct, and no take 1 node file was read or changed. No new picture was requested or made here.
