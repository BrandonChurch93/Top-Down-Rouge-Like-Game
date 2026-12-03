# MAP-READ-24-AT97-1_m2_c_t1 | 14:43:14 MST Wed Dec 02 2026

MEASURED: read-only byte binding, archive masks, box, pair intersection and fixed contact. STATED: reader tests are interpreted against their filed controls, not falsely rerun by me. UNKNOWN and eye reads are not approvals. Evidence: r6/marks/inbox/x_hba_P24_16_row24/HBA-P24-16 AT97-1_m2_c_t1.md; r6/marks/inbox/x_hba_P24_16_row24/HBA-P24-16 AT97-1_m2_c_t1.tsv; r6/kit/redraw/inbox/x_mail_dec2/MAIL-0232PM-horse_builder_a-HBA-P24-16-handin.txt; r6/marks/briefs/dec01_p24/HBA-P24-16_sent.txt; r6/kit/ROOT-PICKS-376-ON.md:137.

## Files and saved mail

| File | Bytes | SHA-256 | STATED saved mail | MEASURED comparison |
| --- | --- | --- | --- | --- |
| HBA-P24-16 AT97-1_m2_c_t1 sheet 200.png | 764171 | e0c08df9f1445a69d93aaf3009c356b87e71981d3e47366a1db229ea2907cf5a | 764171 B; e0c08df9f1445a69d93aaf3009c356b87e71981d3e47366a1db229ea2907cf5a (MAIL-0232PM-horse_builder_a-HBA-P24-16-handin.txt:40) | Saved attachment byte-identical; companion digest agrees |
| HBA-P24-16 AT97-1_m2_c_t1.md | 12597 | 8e069d0340dc8ea45a7219035675693c226edb27e64431ef0efb41bdf7d7cfed | 12597 B; 8e069d0340dc8ea45a7219035675693c226edb27e64431ef0efb41bdf7d7cfed (MAIL-0232PM-horse_builder_a-HBA-P24-16-handin.txt:37) | Saved attachment byte-identical; companion digest agrees |
| HBA-P24-16 AT97-1_m2_c_t1.tsv | 9457 | 5904dffd0bc8e34a428f6ca8b5e99add4943da24c93a84c3243dd36a79e28fdf | 9457 B; 5904dffd0bc8e34a428f6ca8b5e99add4943da24c93a84c3243dd36a79e28fdf (MAIL-0232PM-horse_builder_a-HBA-P24-16-handin.txt:38) | Saved attachment byte-identical; companion digest agrees |
| HBA-P24-16 FREEZE_controls.txt | 2437 | b72d4bc865675b0b71c190c6766b6046f47de00f112ef4cdb1d12ba04dbbc2f3 | 2437 B; b72d4bc865675b0b71c190c6766b6046f47de00f112ef4cdb1d12ba04dbbc2f3 (MAIL-0232PM-horse_builder_a-HBA-P24-16-handin.txt:42) | Saved attachment byte-identical; companion digest agrees |
| HBA-P24-16 controls.json | 8733 | 12196183f614bd920fd7440c1928f30a7e359297599af0052ab38ef2356ad624 | 8733 B; 12196183f614bd920fd7440c1928f30a7e359297599af0052ab38ef2356ad624 (MAIL-0232PM-horse_builder_a-HBA-P24-16-handin.txt:41) | Saved attachment byte-identical; companion digest agrees |
| HBA-P24-16-ir1-masks.zip | 17027 | 80ce503083754bc1b4ada9655a0fd689d649daa81f8fa6d734e2e977e0b6be79 | 17027 B; 80ce503083754bc1b4ada9655a0fd689d649daa81f8fa6d734e2e977e0b6be79 (MAIL-0232PM-horse_builder_a-HBA-P24-16-handin.txt:36) | Saved attachment byte-identical; companion digest agrees |
| SHA256SUMS | 1596 | 86d3d00f556d5186d428e07d03cb43c1a2e3e8b3fea33925943c8e1cedfe075b | 1596 B; 86d3d00f556d5186d428e07d03cb43c1a2e3e8b3fea33925943c8e1cedfe075b (MAIL-0232PM-horse_builder_a-HBA-P24-16-handin.txt:39) | Saved attachment byte-identical |

## The hand’s own tests

| Test | Had to show | Bin | Figures | File:lines |
| --- | --- | --- | --- | --- |
| C1 comparator | detect each planted pixel and reject identical diff | PROVED | equal 0; in selector (652,381) 1; outside (10,10) 1 | HBA-P24-16 AT97-1_m2_c_t1.md:36–37; FREEZE_controls.txt:4 |
| C2 Euclidean rule | match both historical selectors, not a square expansion | PROVED IN FILED SCOPE | d2 18066, d1 18057, 0 directional differences. This is pixel-exact mask reproduction, not bare-floor proof. | HBA-P24-16 AT97-1_m2_c_t1.md:39–43; FREEZE_controls.txt:5 |
| R registration | register exact floor, recover known shift, reject mirror | PROVED IN FILED SCOPE | 6/6 anchors all; max residual 0.225 and quiet MAE 1.211/255. Mail says ≤0.23 and ≤1.21; keep printed exact 1.211 as well. Self 0; plant (+3,−2) max component error 0.325 px, old-coordinate checks fail at 3.52/3.47/3.39/3.53; flipped inputs fail. BOX axes are not exactly equal. | HBA-P24-16 AT97-1_m2_c_t1.md:45–57; MAIL-0232PM-horse_builder_a-HBA-P24-16-handin.txt:11; FREEZE_controls.txt:6–7 |
| B3 | accept ≥0.95 of both clean floors and reject each planted negative to ≤0.01 | FAILED; JUDGES NOTHING | POS1 0.9996; POS2 0.898; NEG_body 0.000; NEG_shadow 0.006; NEG_mark 0.482; NEG_shared_shadow 0.475. Mark control mixed by own later eye; POS2/shared-shadow failures persist. | HBA-P24-16 AT97-1_m2_c_t1.md:59–64; MAIL-0232PM-horse_builder_a-HBA-P24-16-handin.txt:12; FREEZE_controls.txt:8–11 |
| a.–d. / DO 5 | judge an actual painted take | NOT RUN | Geometry/contact only; no take and risk note not run. | HBA-P24-16 AT97-1_m2_c_t1.md:136–148 |

## Masks on native grid 1100×619

| Mask | Member B | SHA-256 | px | Half-open box | 8-neighbour pieces | Reported count |
| --- | --- | --- | --- | --- | --- | --- |
| body_matte | 3328 | 6728b80acff5dc737a4c67a6701b5c5c7520fcff7d8d247c0a02c4eafcfcf89f | 29556 | [234,186,497,423) | 1 | 29556 px (MAIL-0232PM-horse_builder_a-HBA-P24-16-handin.txt:18) |
| staying_cue | 740 | 0babcc1875546ce44cf314c51a64bd0db4e1db8677446f63905daa0aa7ae3b27 | 0 | empty | 0 | 0 px (MAIL-0232PM-horse_builder_a-HBA-P24-16-handin.txt:19) |
| old_mark | 1481 | b5cecd5455c91c1ae365cba0fefba63439f3df9b0d8c4c07f5e9d92657b4c03b | 15077 | [403,341,665,410) | 8 | 15077 px (MAIL-0232PM-horse_builder_a-HBA-P24-16-handin.txt:20) |
| paint_fp | 1291 | 4e9f5157aed6bf8656a72ded43c76af7ec5096841e6f3fc9ff7aee6409eaabed | 13869 | [425,333,673,418) | 1 | 13869 px (MAIL-0232PM-horse_builder_a-HBA-P24-16-handin.txt:21) |
| unsupported_floor | 1677 | 284e53456093def4cfce5d138fef11cfb3d53b9e9f7c6faa93ff19f643320879 | 5397 | [400,333,515,418) | 9 | 5397 px (MAIL-0232PM-horse_builder_a-HBA-P24-16-handin.txt:22) |
| unresolved | 1293 | 151a739a6a5df08ab521d8ea82d0924e23eb62c26dbc214854152fe11c86de4c | 394 | [403,341,624,409) | 21 | No count in mail; report :85 says 394 |
| eligible_m7_t1 | 1297 | 90d970b016ce4f3440ee437e2fb6418bab8c45439ce0689c1b7d94025989c79a | 13719 | [425,333,673,418) | 1 | 13719 px (MAIL-0232PM-horse_builder_a-HBA-P24-16-handin.txt:25) |
| eligible_m8_t1 | 1240 | e00a6dea2cc6238ea6e7e7a5c6eaaef1870c6de2d66f29f2391331c095e29d71 | 3479 | [425,394,673,418) | 5 | 3479 px (MAIL-0232PM-horse_builder_a-HBA-P24-16-handin.txt:25) |
| eligible_m8_t2 | 1338 | 22b0035a12aafc6626d5fb2b34fbe2f009a11e60066e62fad0bfd2609d6b7afa | 13761 | [425,333,673,418) | 1 | 13761 px (MAIL-0232PM-horse_builder_a-HBA-P24-16-handin.txt:25) |
| eligible_m9_t1 | 1340 | 5c9207fea3b83605c0e4f71d3bf343ec0ae435bc1d2e8d7c117153fe178925a5 | 13586 | [425,333,673,418) | 1 | 13586 px (MAIL-0232PM-horse_builder_a-HBA-P24-16-handin.txt:25) |

MEASURED all pair overlaps, px. Old mark is an overlay/reference, and eligibility maps may overlap; disjointness claim applies to the five ownership masks only. Key is intentionally a union, not disjoint from holds.

| Mask | body_matte | staying_cue | old_mark | paint_fp | unsupported_floor | unresolved | eligible_m7_t1 | eligible_m8_t1 | eligible_m8_t2 | eligible_m9_t1 |
| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |
| body_matte | 29556 | 0 | 0 | 0 | 0 | 0 | 0 | 0 | 0 | 0 |
| staying_cue | 0 | 0 | 0 | 0 | 0 | 0 | 0 | 0 | 0 | 0 |
| old_mark | 0 | 0 | 15077 | 10403 | 4322 | 352 | 10257 | 1785 | 10312 | 10120 |
| paint_fp | 0 | 0 | 10403 | 13869 | 0 | 0 | 13719 | 3479 | 13761 | 13586 |
| unsupported_floor | 0 | 0 | 4322 | 0 | 5397 | 0 | 0 | 0 | 0 | 0 |
| unresolved | 0 | 0 | 352 | 0 | 0 | 394 | 0 | 0 | 0 | 0 |
| eligible_m7_t1 | 0 | 0 | 10257 | 13719 | 0 | 0 | 13719 | 3376 | 13660 | 13494 |
| eligible_m8_t1 | 0 | 0 | 1785 | 3479 | 0 | 0 | 3376 | 3479 | 3416 | 3218 |
| eligible_m8_t2 | 0 | 0 | 10312 | 13761 | 0 | 0 | 13660 | 3416 | 13761 | 13508 |
| eligible_m9_t1 | 0 | 0 | 10120 | 13586 | 0 | 0 | 13494 | 3218 | 13508 | 13586 |

## Admits, keeps apart, and root’s open facts

STATED resolver’s own mark negative [580,404,640,418) crossed the lane end at y=410; he calls it half lane and half plain floor, found after the run. r6/marks/inbox/x_hba_P24_16_row24/HBA-P24-16 AT97-1_m2_c_t1.md:59–64; r6/kit/redraw/inbox/x_mail_dec2/MAIL-0232PM-horse_builder_a-HBA-P24-16-handin.txt:12. It is not a pure mark positive-to-detect. B3 asked first for ≥95% bare in each clean control and ≤1% for each independent body, shadow, mark and all-witness shared-shadow negative (frozen file lines 8–11). No post-run fix, no second run on row 24. The 0.898 clean positive and 0.475 shared shadow fail even without using the mixed negative.

No proved footprint. Eye-only selector 13869 px [425,333,673,418); 1 pieces: 13869 px [425,333,673,418); unsupported 5397 px [400,333,515,418); 9 pieces: 5377 px [400,333,515,418); 7 px [474,405,478,407); 4 px [443,335,446,338); 3 px [496,379,497,382); 2 px [480,403,482,405); 1 px [405,361,406,362); 1 px [408,395,409,396); 1 px [480,401,481,402); 1 px [478,403,479,404); unresolved 394 px [403,341,624,409); 21 pieces: 79 px [446,365,469,382); 61 px [403,360,414,381); 57 px [405,381,414,402); 38 px [486,363,499,384); 27 px [429,357,444,360); 27 px [415,365,424,375); 18 px [426,347,433,359); 12 px [445,358,452,361); 12 px [404,404,410,409); 11 px [619,373,624,377); 10 px [477,358,485,363); 8 px [420,358,425,361); 7 px [470,379,475,382); 6 px [486,381,490,383); 5 px [611,376,613,379); 4 px [475,353,477,357); 3 px [471,341,473,343); 3 px [474,349,476,351); 3 px [454,361,455,364); 2 px [491,383,493,384); 1 px [571,377,572,378). Key 0 in the eye-selected fp by construction is not authority to write anything; legacy d2 absent from eye selector 4197 as stated. The eye-only contact is 269 px [425,341,625,410); 4 pieces: 225 px [425,341,516,410); 22 px [618,372,625,378); 14 px [610,375,614,380); 8 px [570,376,573,379). All 15077 old-mark px stay unless a later order proves actual supported floor. Root’s working pick 467, not an approval.
