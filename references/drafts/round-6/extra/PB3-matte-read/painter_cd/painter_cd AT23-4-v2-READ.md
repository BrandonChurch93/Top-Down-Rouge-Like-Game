# PCD23-A: AT23-4 maker v2 mask read

MEASURED at 19:59:17 MST: both independent parent-only body traces and their registration table froze; see own/at23-4/FROZEN.txt and SHA256SUMS. Maker opened after the freeze. MEASURED at 20:00:47 MST: 2 fault, 0 passed, 0 not judged. Both stills stopped at the first qualifying 200% place.

- **AT23-4_m3_t1**: 1672×941; maker body 63,995 px, cue 1,197 px, paint 75,944 px. C fault: 47 high-chroma core pixels of the visible staying cyan arc in the paint mask, [773,336,783,347). Open AT23-4_m3_t1-cue-right.jpg.
- **AT23-4_m4_t1**: 1671×941; maker body 61,406 px, cue 0 px, paint 70,205 px. B fault: 77 pixels of the visible lower crimson rim held in the body matte, [1233,352,1255,356). The intervening cast shadow is floor. Open AT23-4_m4_t1-shadow.jpg.

Parent-only witness registration included m2 separately. STATED maker m5 and m1 shifts for m3 respectively (-0.0015,-0.1173) and (-0.1128,0.0425); MEASURED independent m5 (-0.125,0), m1 (-0.25,0.25), m2 (0,0). For m4 STATED maker m5 (-0.2031,0.0403) and m1 (-0.2339,0.1166); MEASURED m5 (-0.25,0), m1 (-0.375,0.25), m2 (-0.25,0). The registration differs; neither m2's glowing projection nor a position hidden by another pose is clean evidence. No unwitnessed total was inferred.

The six received mask files, manifest and metrics match the published hashes. UNKNOWN: four checksum-listed maker overlays are absent from this masks-only delivery, so their checks could not run. Remaining maker differences were not adjudicated under the stop rule. Replacement records and hashes are in decided/AT23-4-DECIDED.tsv; mixed edge pixels excluded from both masks total 726 and 1,050. Both await their third hand. No paint applied.
