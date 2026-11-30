# DISK-FREED-3: Job 12 Part A deletions (painter_ab)

On root's word (Job 12). Rows written before the first deletion. Every row: made byte for byte by the Job 11 rerun, link count 1, neither path nor file name found by `rg -F` in any text or json file under r6/state/, r6/kit/, r6/pp/, r6/preview/, r6/tools/ or game/references/ (landed-build13-reader-baseline.json is in r6/state/). I also dropped any file whose name without extension appears as a whole word there (for example "look cut-outs for CO2-3"), every json output, and _bare_snow_donor.png, which the script reads back as a donor. Not searched, by standing rule: game/references/approved/, r6/kit/blind/, r6/state/keys/ and any .git folder. Labels: MEASURED unless marked.

Kept: build15-prep, relays-reviewed/, every report.json, every file the script does not make, every cited file, all scripts and inputs.

## r6/tk/AT185-1

- Rerun command: `python3 r6/tk/at185_lay.py  (from /home/user/workspace; for a proof run, a /dev/shm copy with OUT_DIR changed only)`
- Script: r6/tk/at185_lay.py, sha256 7e01e7490b1ce4f88428f672abcc4a270aa43abf9546a0358af1483474074c42. Kept copy r6/keep/rerun/at185_lay.py. Calls r6/tools/ground6.py (also game/research/round6/run-tools/ground6.py, same bytes), which imports r6/tools/lay6.py (also game/research/round6/run-tools/lay6.py, same bytes).
- Inputs and where each lives:
  - r5/clean/AT28-3_m1_t1.webp (716,432 B); also in game/ by identical bytes: `game/references/drafts/round-5/clean/Rouge lite Game - Round 5 AT28-3_m1 - Clean - 1672x941.webp`
  - r5/clean/AT28-3_m2_t1.webp (619,402 B); also in game/ by identical bytes: `game/references/drafts/round-5/clean/Rouge lite Game - Round 5 AT28-3_m2 - Clean - 1672x941.webp`
  - r5/clean/AT28-3_m3_t1.webp (628,580 B); also in game/ by identical bytes: `game/references/drafts/round-5/clean/Rouge lite Game - Round 5 AT28-3_m3 - Clean - 1672x941.webp`
  - r5/clean/AT28-5_m3_t2.webp (570,342 B); also in game/ by identical bytes: `game/references/drafts/round-5/clean/Rouge lite Game - Round 5 AT28-5_m3 take 2 - Clean - 1671x941.webp`
  - r6/clean/AT119-1_plate1_t1.webp (783,580 B); also in game/ by identical bytes: `game/references/drafts/round-6/clean/Rouge lite Game - Round 6 AT119-1_plate1 - Clean - 1672x941.webp`
  - r6/tk/in/AT185-1/takes/AT185-1_R2_t1.png (3,188,947 B); also in game/ by identical bytes: `game/references/drafts/round-6/extra/tell-keys/raw/Rouge lite Game - Round 6 AT185-1_R2 take 1 - Raw - 1671x941.png`
  - r6/tk/in/AT185-1/takes/AT185-1_R3_t1.png (3,226,753 B); also in game/ by identical bytes: `game/references/drafts/round-6/extra/tell-keys/raw/Rouge lite Game - Round 6 AT185-1_R3 take 1 - Raw - 1671x941.png`
  - r6/tk/in/AT185-1/takes/AT185-1_S1_t1.png (3,412,334 B); also in game/ by identical bytes: `game/references/drafts/round-6/extra/tell-keys/raw/Rouge lite Game - Round 6 AT185-1_S1 take 1 - Raw - 1672x941.png`
  - r6/tk/in/AT185-1/takes/AT185-1_S2_t1.png (3,366,809 B); also in game/ by identical bytes: `game/references/drafts/round-6/extra/tell-keys/raw/Rouge lite Game - Round 6 AT185-1_S2 take 1 - Raw - 1671x941.png`
  - r6/tk/in/AT185-1/takes/AT185-1_S4_t1.png (3,293,943 B); also in game/ by identical bytes: `game/references/drafts/round-6/extra/tell-keys/raw/Rouge lite Game - Round 6 AT185-1_S4 take 1 - Raw - 1671x941.png`
  - r6/tk/in/AT185-1/takes/AT185-1_W1_t1.png (3,371,971 B); also in game/ by identical bytes: `game/references/drafts/round-6/extra/tell-keys/raw/Rouge lite Game - Round 6 AT185-1_W1 take 1 - Raw - 1672x941.png`
  - r6/tk/in/AT185-1/takes/AT185-1_W2_t1.png (3,374,781 B); also in game/ by identical bytes: `game/references/drafts/round-6/extra/tell-keys/raw/Rouge lite Game - Round 6 AT185-1_W2 take 1 - Raw - 1672x941.png`
  - r6/tk/in/AT185-1/takes/AT185-1_W3_t1.png (3,335,949 B); also in game/ by identical bytes: `game/references/drafts/round-6/extra/tell-keys/raw/Rouge lite Game - Round 6 AT185-1_W3 take 1 - Raw - 1671x941.png`

Rows to delete: 14 files, 6,459,555 B.

| path | bytes | sha256 |
|---|---|---|
| r6/tk/AT185-1/AT185-1_S1_mask.png | 1,799 | fd3724d4a1bb147e0e4f8a315095f1fce6ea507c2b608918327d04dfd1e7c5d3 |
| r6/tk/AT185-1/AT185-1_S2_mask.png | 1,797 | 168bedf048183751d7f48bcb6622fe4dd7b77c8e6f358066a3818b8b64a945a6 |
| r6/tk/AT185-1/AT185-1_S4_mask.png | 1,797 | 10095b70f33693058c17c2628c306ef5d067f307b75d190efaaceeae72d87e40 |
| r6/tk/AT185-1/AT185-1_W1_mask.png | 1,799 | fd3724d4a1bb147e0e4f8a315095f1fce6ea507c2b608918327d04dfd1e7c5d3 |
| r6/tk/AT185-1/AT185-1_W2_mask.png | 1,799 | fd3724d4a1bb147e0e4f8a315095f1fce6ea507c2b608918327d04dfd1e7c5d3 |
| r6/tk/AT185-1/AT185-1_W3_mask.png | 1,797 | d1aafc28a78b2c3b1ee1c7c3afbd1328cbf76aff10bb0d116aae3c0f3e3aa27b |
| r6/tk/AT185-1/AT185-1_W4_hold_mask.png | 1,797 | d1aafc28a78b2c3b1ee1c7c3afbd1328cbf76aff10bb0d116aae3c0f3e3aa27b |
| r6/tk/AT185-1/AT185-1_W4_mask.png | 1,797 | d1aafc28a78b2c3b1ee1c7c3afbd1328cbf76aff10bb0d116aae3c0f3e3aa27b |
| r6/tk/AT185-1/AT185-1_m1_bare_moss.png | 3,358,570 | 9bc5915777c65b5717cca167e280ce39312260feb7d212283cd7a933977b48fc |
| r6/tk/AT185-1/_nomot_W2.png | 3,079,413 | 7f5c6bec318cf0b16d4f1e00830833782d2f46707c7d13d367395358b647da86 |
| r6/tk/AT185-1/_nomot_W2_mask.png | 1,799 | fd3724d4a1bb147e0e4f8a315095f1fce6ea507c2b608918327d04dfd1e7c5d3 |
| r6/tk/AT185-1/_nomot_W3_mask.png | 1,797 | d1aafc28a78b2c3b1ee1c7c3afbd1328cbf76aff10bb0d116aae3c0f3e3aa27b |
| r6/tk/AT185-1/_nomot_W4_hold_mask.png | 1,797 | d1aafc28a78b2c3b1ee1c7c3afbd1328cbf76aff10bb0d116aae3c0f3e3aa27b |
| r6/tk/AT185-1/_nomot_W4_mask.png | 1,797 | d1aafc28a78b2c3b1ee1c7c3afbd1328cbf76aff10bb0d116aae3c0f3e3aa27b |

## r6/tk/AT184-1

- Rerun command: `python3 r6/tk/at184_lay.py  (same way)`
- Script: r6/tk/at184_lay.py, sha256 bb9d2031ca8fee62a2766d95048156c0c78c8c980c6422a3e95c04e9d63156c6. Kept copy r6/keep/rerun/at184_lay.py. Same ground6.py and lay6.py as above. Only files this kept version makes byte for byte are listed; W1 files laid from take 2 are not touched.
- Inputs and where each lives:
  - r5/clean/AT22-5_m1_t1.webp (690,906 B); also in game/ by identical bytes: `game/references/drafts/round-5/clean/Rouge lite Game - Round 5 AT22-5_m1 - Clean - 1672x941.webp`
  - r5/clean/AT22-5_m2_t1.webp (587,308 B); also in game/ by identical bytes: `game/references/drafts/round-5/clean/Rouge lite Game - Round 5 AT22-5_m2 - Clean - 1671x941.webp`
  - r6/clean/AT114-3_m3_t1.webp (583,568 B); also in game/ by identical bytes: `game/references/drafts/round-6/clean/Rouge lite Game - Round 6 AT114-3_m3 - Clean - 1670x941.webp`
  - r6/tk/in/AT184-1/AT184-1_R1_t1.png (3,357,146 B); also in game/ by identical bytes: `game/references/drafts/round-6/extra/tell-keys/raw/Rouge lite Game - Round 6 AT184-1_R1 take 1 - Raw - 1670x942.png`
  - r6/tk/in/AT184-1/AT184-1_R2_t1.png (3,368,900 B); also in game/ by identical bytes: `game/references/drafts/round-6/extra/tell-keys/raw/Rouge lite Game - Round 6 AT184-1_R2 take 1 - Raw - 1670x942.png`
  - r6/tk/in/AT184-1/AT184-1_R3_t1.png (3,381,893 B); also in game/ by identical bytes: `game/references/drafts/round-6/extra/tell-keys/raw/Rouge lite Game - Round 6 AT184-1_R3 take 1 - Raw - 1670x942.png`
  - r6/tk/in/AT184-1/AT184-1_S1_t1.png (3,340,559 B); also in game/ by identical bytes: `game/references/drafts/round-6/extra/tell-keys/raw/Rouge lite Game - Round 6 AT184-1_S1 take 1 - Raw - 1670x941.png`
  - r6/tk/in/AT184-1/AT184-1_S3_t1.png (3,388,906 B); also in game/ by identical bytes: `game/references/drafts/round-6/extra/tell-keys/raw/Rouge lite Game - Round 6 AT184-1_S3 take 1 - Raw - 1670x941.png`
  - r6/tk/in/AT184-1/AT184-1_W2_t1.png (3,432,935 B); also in game/ by identical bytes: `game/references/drafts/round-6/extra/tell-keys/raw/Rouge lite Game - Round 6 AT184-1_W2 take 1 - Raw - 1671x941.png`
  - r6/tk/in/AT184-1/t2/AT184-1_W1_t2.png (3,426,904 B); also in game/ by identical bytes: `game/references/drafts/round-6/extra/tell-keys/raw/Rouge lite Game - Round 6 AT184-1_W1 take 2 - Raw - 1671x941.png`

Rows to delete: 13 files, 19,605,696 B.

| path | bytes | sha256 |
|---|---|---|
| r6/tk/AT184-1/AT184-1_W1_mask.png | 1,842 | cde708dc29f1e769aa1cda6de4d331c32131518da6ebe37140d98690d780862d |
| r6/tk/AT184-1/AT184-1_W2_mask.png | 1,842 | cde708dc29f1e769aa1cda6de4d331c32131518da6ebe37140d98690d780862d |
| r6/tk/AT184-1/AT184-1_W3_hold_mask.png | 1,842 | cde708dc29f1e769aa1cda6de4d331c32131518da6ebe37140d98690d780862d |
| r6/tk/AT184-1/AT184-1_W3_mask.png | 1,842 | cde708dc29f1e769aa1cda6de4d331c32131518da6ebe37140d98690d780862d |
| r6/tk/AT184-1/_nomot_W2.png | 3,242,505 | 6b80144327d9f6ad218597d622a8ce0247356c517281b0f4e10c30267cb25f6e |
| r6/tk/AT184-1/_nomot_W2_mask.png | 1,842 | cde708dc29f1e769aa1cda6de4d331c32131518da6ebe37140d98690d780862d |
| r6/tk/AT184-1/_nomot_W3_hold_mask.png | 1,842 | cde708dc29f1e769aa1cda6de4d331c32131518da6ebe37140d98690d780862d |
| r6/tk/AT184-1/_nomot_W3_mask.png | 1,842 | cde708dc29f1e769aa1cda6de4d331c32131518da6ebe37140d98690d780862d |
| r6/tk/AT184-1/_tk17_R1_floor.png | 3,265,761 | bed8e6989e5059c3b6b76fbe67bf5e34a8a89b464eb73d4b755bc36783ca33ff |
| r6/tk/AT184-1/_tk17_R2_floor.png | 3,269,628 | 30ab876acc35b301220bb2118abf260dfb35caddcc4e1be4aa6e1ff51c1571e5 |
| r6/tk/AT184-1/_tk17_R3_floor.png | 3,271,209 | 8102a55ca03f712f3f06d2168c441a32a35af55e099fa5461148465ce09e6697 |
| r6/tk/AT184-1/_tk17_S1_floor.png | 3,266,870 | 302b3b51ebd85a4f80f10658a454528bce53323f9c7bf20883e46e7f9b191afb |
| r6/tk/AT184-1/_tk17_S3_floor.png | 3,276,829 | fb48d2de13b2d606bfd7a5d0018a82e620fb441dd19f37783534e0f15b962e90 |

## r5/refs/cut3

- Rerun command: `python3 r5/tools/cut3_all.py`
- Script: r5/tools/cut3_all.py, sha256 2087be866a4b3ab7749bc590fa0af3e3a33432d998bf41a90ebc31abda48973c. Kept copy r6/keep/rerun/cut3_all.py. Imports r3/tools/pipeline.py (copy r6/keep/rerun/pipeline.py, sha256 d2b7733df4657ae489e879c9b914519414c3bf8ac458fe1d12039829fb2d2574); reads r3/spec/sheets.json (copy r6/keep/rerun/sheets.json) and r3/state/landed.json (copy r6/keep/rerun/landed.json).
- Inputs and where each lives:
  - r3/gen/CO1_t1.png (1,903,364 B); also in game/ by identical bytes: `game/references/drafts/round-3/clean/Rouge lite Game - Round 3 CO1 - Clean - 1672x941.png`
  - r3/gen/CO2_t1.png (1,627,839 B); also in game/ by identical bytes: `game/references/drafts/round-3/clean/Rouge lite Game - Round 3 CO2 - Clean - 1672x941.png`
  - r3/gen/CO3_t1.png (1,865,732 B); also in game/ by identical bytes: `game/references/drafts/round-3/clean/Rouge lite Game - Round 3 CO3 - Clean - 1672x941.png`
  - r3/gen/CO4_t1.png (1,586,406 B); also in game/ by identical bytes: `game/references/drafts/round-3/clean/Rouge lite Game - Round 3 CO4 - Clean - 1672x941.png`
  - r3/gen/CO5_t1.png (1,911,844 B); also in game/ by identical bytes: `game/references/drafts/round-3/clean/Rouge lite Game - Round 3 CO5 - Clean - 1672x941.png`
  - r3/gen/CO6_t1.png (1,910,885 B); also in game/ by identical bytes: `game/references/drafts/round-3/clean/Rouge lite Game - Round 3 CO6 - Clean - 1672x941.png`
  - r3/gen/CO7_t1.png (1,597,680 B); also in game/ by identical bytes: `game/references/drafts/round-3/clean/Rouge lite Game - Round 3 CO7 - Clean - 1672x941.png`
  - r3/gen/CO8_t1.png (1,796,230 B); also in game/ by identical bytes: `game/references/drafts/round-3/clean/Rouge lite Game - Round 3 CO8 - Clean - 1672x941.png`
  - r3/gen/EN10_t2.png (1,869,968 B); also in game/ by identical bytes: `game/references/drafts/round-3/clean/Rouge lite Game - Round 3 EN10 take 2 - Clean - 1672x941.png`
  - r3/gen/EN11_t1.png (1,423,447 B); also in game/ by identical bytes: `game/references/drafts/round-3/clean/Rouge lite Game - Round 3 EN11 - Clean - 1672x941.png`
  - r3/gen/EN12_t1.png (1,608,593 B); also in game/ by identical bytes: `game/references/drafts/round-3/clean/Rouge lite Game - Round 3 EN12 - Clean - 1672x941.png`
  - r3/gen/EN13_t1.png (1,719,221 B); also in game/ by identical bytes: `game/references/drafts/round-3/clean/Rouge lite Game - Round 3 EN13 - Clean - 1672x941.png`
  - r3/gen/EN14_t1.png (1,709,176 B); also in game/ by identical bytes: `game/references/drafts/round-3/clean/Rouge lite Game - Round 3 EN14 - Clean - 1672x941.png`
  - r3/gen/EN15_t1.png (1,820,745 B); also in game/ by identical bytes: `game/references/drafts/round-3/clean/Rouge lite Game - Round 3 EN15 - Clean - 1672x941.png`
  - r3/gen/EN16_t1.png (1,413,687 B); also in game/ by identical bytes: `game/references/drafts/round-3/clean/Rouge lite Game - Round 3 EN16 - Clean - 1672x941.png`
  - r3/gen/EN17_t1.png (1,548,392 B); also in game/ by identical bytes: `game/references/drafts/round-3/clean/Rouge lite Game - Round 3 EN17 - Clean - 1672x941.png`
  - r3/gen/EN18_t1.png (1,456,989 B); also in game/ by identical bytes: `game/references/drafts/round-3/clean/Rouge lite Game - Round 3 EN18 - Clean - 1672x941.png`
  - r3/gen/EN19_t1.png (1,546,752 B); also in game/ by identical bytes: `game/references/drafts/round-3/clean/Rouge lite Game - Round 3 EN19 - Clean - 1672x941.png`
  - r3/gen/EN1_t2.png (1,486,347 B); also in game/ by identical bytes: `game/references/drafts/round-3/clean/Rouge lite Game - Round 3 EN1 take 2 - Clean - 1672x941.png`
  - r3/gen/EN20_t1.png (1,553,301 B); also in game/ by identical bytes: `game/references/drafts/round-3/clean/Rouge lite Game - Round 3 EN20 - Clean - 1672x941.png`
  - r3/gen/EN21_t1.png (1,626,626 B); also in game/ by identical bytes: `game/references/drafts/round-3/clean/Rouge lite Game - Round 3 EN21 - Clean - 1672x941.png`
  - r3/gen/EN22_t1.png (2,030,250 B); also in game/ by identical bytes: `game/references/drafts/round-3/clean/Rouge lite Game - Round 3 EN22 - Clean - 1672x941.png`
  - r3/gen/EN23_t1.png (2,128,851 B); also in game/ by identical bytes: `game/references/drafts/round-3/clean/Rouge lite Game - Round 3 EN23 - Clean - 1672x941.png`
  - r3/gen/EN24_t1.png (1,472,299 B); also in game/ by identical bytes: `game/references/drafts/round-3/clean/Rouge lite Game - Round 3 EN24 - Clean - 1672x941.png`
  - r3/gen/EN25_t1.png (1,903,635 B); also in game/ by identical bytes: `game/references/drafts/round-3/clean/Rouge lite Game - Round 3 EN25 - Clean - 1672x941.png`
  - r3/gen/EN26_t2.png (2,062,154 B); also in game/ by identical bytes: `game/references/drafts/round-3/clean/Rouge lite Game - Round 3 EN26 take 2 - Clean - 1672x941.png`
  - r3/gen/EN27_t1.png (1,420,477 B); also in game/ by identical bytes: `game/references/drafts/round-3/clean/Rouge lite Game - Round 3 EN27 - Clean - 1672x941.png`
  - r3/gen/EN2_t1.png (1,491,699 B); also in game/ by identical bytes: `game/references/drafts/round-3/clean/Rouge lite Game - Round 3 EN2 - Clean - 1672x941.png`
  - r3/gen/EN3_t1.png (1,911,706 B); also in game/ by identical bytes: `game/references/drafts/round-3/clean/Rouge lite Game - Round 3 EN3 - Clean - 1672x941.png`
  - r3/gen/EN4_t1.png (1,881,223 B); also in game/ by identical bytes: `game/references/drafts/round-3/clean/Rouge lite Game - Round 3 EN4 - Clean - 1672x941.png`
  - r3/gen/EN5_t1.png (1,822,978 B); also in game/ by identical bytes: `game/references/drafts/round-3/clean/Rouge lite Game - Round 3 EN5 - Clean - 1672x941.png`
  - r3/gen/EN6_t2.png (1,343,995 B); also in game/ by identical bytes: `game/references/drafts/round-3/clean/Rouge lite Game - Round 3 EN6 take 2 - Clean - 1672x941.png`
  - r3/gen/EN7_t1.png (1,472,083 B); also in game/ by identical bytes: `game/references/drafts/round-3/clean/Rouge lite Game - Round 3 EN7 - Clean - 1672x941.png`
  - r3/gen/EN8_t1.png (1,578,746 B); also in game/ by identical bytes: `game/references/drafts/round-3/clean/Rouge lite Game - Round 3 EN8 - Clean - 1672x941.png`
  - r3/gen/EN9_t1.png (1,969,149 B); also in game/ by identical bytes: `game/references/drafts/round-3/clean/Rouge lite Game - Round 3 EN9 - Clean - 1672x941.png`
  - r3/gen/KN1_t1.png (1,202,725 B); also in game/ by identical bytes: `game/references/drafts/round-3/clean/Rouge lite Game - Round 3 KN1 - Clean - 1672x941.png`
  - r3/gen/KN2_t1.png (1,368,511 B); also in game/ by identical bytes: `game/references/drafts/round-3/clean/Rouge lite Game - Round 3 KN2 - Clean - 1672x941.png`
  - r3/gen/KN3_t1.png (1,459,068 B); also in game/ by identical bytes: `game/references/drafts/round-3/clean/Rouge lite Game - Round 3 KN3 - Clean - 1672x941.png`
  - r3/gen/KN4_t1.png (1,389,320 B); also in game/ by identical bytes: `game/references/drafts/round-3/clean/Rouge lite Game - Round 3 KN4 - Clean - 1672x941.png`
  - r3/gen/MO10_t1.png (956,300 B); also in game/ by identical bytes: `game/references/drafts/round-3/clean/Rouge lite Game - Round 3 MO10 - Clean - 1672x941.png`
  - r3/gen/MO11_t1.png (1,115,163 B); also in game/ by identical bytes: `game/references/drafts/round-3/clean/Rouge lite Game - Round 3 MO11 - Clean - 1672x941.png`
  - r3/gen/MO12_t1.png (1,004,306 B); also in game/ by identical bytes: `game/references/drafts/round-3/clean/Rouge lite Game - Round 3 MO12 - Clean - 1672x941.png`
  - r3/gen/MO13_t1.png (1,011,460 B); also in game/ by identical bytes: `game/references/drafts/round-3/clean/Rouge lite Game - Round 3 MO13 - Clean - 1672x941.png`
  - r3/gen/MO1_t1.png (1,812,101 B); also in game/ by identical bytes: `game/references/drafts/round-3/clean/Rouge lite Game - Round 3 MO1 - Clean - 1672x941.png`
  - r3/gen/MO2_t1.png (1,608,124 B); also in game/ by identical bytes: `game/references/drafts/round-3/clean/Rouge lite Game - Round 3 MO2 - Clean - 1672x941.png`
  - r3/gen/MO3_t1.png (864,240 B); also in game/ by identical bytes: `game/references/drafts/round-3/clean/Rouge lite Game - Round 3 MO3 - Clean - 1672x941.png`
  - r3/gen/MO4_t1.png (949,341 B); also in game/ by identical bytes: `game/references/drafts/round-3/clean/Rouge lite Game - Round 3 MO4 - Clean - 1672x941.png`
  - r3/gen/MO5_t1.png (1,084,288 B); also in game/ by identical bytes: `game/references/drafts/round-3/clean/Rouge lite Game - Round 3 MO5 - Clean - 1672x941.png`
  - r3/gen/MO6_t1.png (950,812 B); also in game/ by identical bytes: `game/references/drafts/round-3/clean/Rouge lite Game - Round 3 MO6 - Clean - 1672x941.png`
  - r3/gen/MO7_t1.png (1,050,882 B); also in game/ by identical bytes: `game/references/drafts/round-3/clean/Rouge lite Game - Round 3 MO7 - Clean - 1672x941.png`
  - r3/gen/MO8_t1.png (881,853 B); also in game/ by identical bytes: `game/references/drafts/round-3/clean/Rouge lite Game - Round 3 MO8 - Clean - 1672x941.png`
  - r3/gen/MO9_t1.png (950,261 B); also in game/ by identical bytes: `game/references/drafts/round-3/clean/Rouge lite Game - Round 3 MO9 - Clean - 1672x941.png`
  - r3/gen/MU1_t3.png (1,848,810 B); also in game/ by identical bytes: `game/references/drafts/round-3/clean/Rouge lite Game - Round 3 MU1 take 3 - Clean - 1672x941.png`
  - r3/gen/MU2_t1.png (1,804,190 B); also in game/ by identical bytes: `game/references/drafts/round-3/clean/Rouge lite Game - Round 3 MU2 - Clean - 1672x941.png`
  - r3/gen/MU3_t1.png (1,838,068 B); also in game/ by identical bytes: `game/references/drafts/round-3/clean/Rouge lite Game - Round 3 MU3 - Clean - 1672x941.png`
  - r3/gen/PA1_t1.png (1,596,342 B); also in game/ by identical bytes: `game/references/drafts/round-3/clean/Rouge lite Game - Round 3 PA1 - Clean - 1672x941.png`
  - r3/gen/PA2_t1.png (1,509,749 B); also in game/ by identical bytes: `game/references/drafts/round-3/clean/Rouge lite Game - Round 3 PA2 - Clean - 1672x941.png`
  - r3/gen/PA3_t1.png (635,589 B); also in game/ by identical bytes: `game/references/drafts/round-3/clean/Rouge lite Game - Round 3 PA3 - Clean - 1672x941.png`
  - r3/gen/PA4_t1.png (1,145,764 B); also in game/ by identical bytes: `game/references/drafts/round-3/clean/Rouge lite Game - Round 3 PA4 - Clean - 1672x941.png`
  - r3/gen/PR1_t1.png (1,937,883 B); also in game/ by identical bytes: `game/references/drafts/round-3/clean/Rouge lite Game - Round 3 PR1 - Clean - 1672x941.png`
  - r3/gen/PR2_t1.png (2,029,435 B); also in game/ by identical bytes: `game/references/drafts/round-3/clean/Rouge lite Game - Round 3 PR2 - Clean - 1672x941.png`
  - r3/gen/PR3_t1.png (2,021,987 B); also in game/ by identical bytes: `game/references/drafts/round-3/clean/Rouge lite Game - Round 3 PR3 - Clean - 1672x941.png`
  - r3/gen/PR4_t1.png (1,808,492 B); also in game/ by identical bytes: `game/references/drafts/round-3/clean/Rouge lite Game - Round 3 PR4 - Clean - 1672x941.png`
  - r3/gen/PR5_t1.png (1,595,632 B); also in game/ by identical bytes: `game/references/drafts/round-3/clean/Rouge lite Game - Round 3 PR5 - Clean - 1672x941.png`
  - r3/gen/PR6_t1.png (1,563,409 B); also in game/ by identical bytes: `game/references/drafts/round-3/clean/Rouge lite Game - Round 3 PR6 - Clean - 1672x941.png`
  - r3/gen/WE-EV1_t1.png (1,734,477 B); also in game/ by identical bytes: `game/references/drafts/round-3/clean/Rouge lite Game - Round 3 WE-EV1 - Clean - 1672x941.png`
  - r3/gen/WE-EV2_t2.png (1,960,998 B); also in game/ by identical bytes: `game/references/drafts/round-3/clean/Rouge lite Game - Round 3 WE-EV2 take 2 - Clean - 1672x941.png`
  - r3/gen/WE-EV3_t2.png (1,564,672 B); also in game/ by identical bytes: `game/references/drafts/round-3/clean/Rouge lite Game - Round 3 WE-EV3 take 2 - Clean - 1672x941.png`
  - r3/gen/WE-EV4_t1.png (974,654 B); also in game/ by identical bytes: `game/references/drafts/round-3/clean/Rouge lite Game - Round 3 WE-EV4 - Clean - 1672x941.png`
  - r3/gen/WE-EV5_t2.png (1,274,830 B); also in game/ by identical bytes: `game/references/drafts/round-3/clean/Rouge lite Game - Round 3 WE-EV5 take 2 - Clean - 1672x941.png`
  - r3/gen/WE-FU1_t1.png (1,095,615 B); also in game/ by identical bytes: `game/references/drafts/round-3/clean/Rouge lite Game - Round 3 WE-FU1 - Clean - 1672x941.png`
  - r3/gen/WE-FU2_t2.png (1,094,397 B); also in game/ by identical bytes: `game/references/drafts/round-3/clean/Rouge lite Game - Round 3 WE-FU2 - Clean - 1672x941.png`
  - r3/gen/WE1_t1.png (1,424,852 B); also in game/ by identical bytes: `game/references/drafts/round-3/clean/Rouge lite Game - Round 3 WE1 - Clean - 1672x941.png`
  - r3/gen/WE2_t1.png (1,836,166 B); also in game/ by identical bytes: `game/references/drafts/round-3/clean/Rouge lite Game - Round 3 WE2 - Clean - 1672x941.png`
  - r3/gen/WE3_t1.png (1,576,842 B); also in game/ by identical bytes: `game/references/drafts/round-3/clean/Rouge lite Game - Round 3 WE3 - Clean - 1672x941.png`
  - r3/gen/WE4_t1.png (618,491 B); also in game/ by identical bytes: `game/references/drafts/round-3/clean/Rouge lite Game - Round 3 WE4 - Clean - 1672x941.png`
  - r3/gen/WE5_t1.png (712,168 B); also in game/ by identical bytes: `game/references/drafts/round-3/clean/Rouge lite Game - Round 3 WE5 - Clean - 1672x941.png`

Rows to delete: 168 files, 46,138,531 B.

| path | bytes | sha256 |
|---|---|---|
| r5/refs/cut3/CO1-3.png | 281,899 | d68f8bfa6a9972dd4d4a41d47f06b0bb99bd00df5df92a5371ad2f0ccab654c0 |
| r5/refs/cut3/CO1-4.png | 301,655 | 705a6b912e9732d8760ae9f5d4364543af94d8d786aa3a169ef1c9d7b8cea582 |
| r5/refs/cut3/CO1-5.png | 305,243 | 908f053cfa60e96d0f7aa9b87c475260913c835aadaef6d910e1f57f7b75e6a2 |
| r5/refs/cut3/CO1-6.png | 296,263 | 53f4cdbc56f6093421352ebad46356b5a93ee6fd9f2e5a2d29c27c587407c17a |
| r5/refs/cut3/CO2-5.png | 266,903 | 9901c1176956da9deea5809c92a830ed18aca6952b419fc7b824abcd7a030d17 |
| r5/refs/cut3/CO3-2.png | 285,681 | 13c8253d6398686128b05046fe7facff862eacc04e7585073a8940da2cfdfbf5 |
| r5/refs/cut3/CO3-3.png | 288,756 | 47a8fdbc10d1e4633083558d151cba8529cb13a6fb7fc65dbe4af39d19eed68d |
| r5/refs/cut3/CO3-4.png | 291,079 | 123405710ddf5de776ac0f08999c62c0e57e8645a4fb8d7e5d13c784263ea573 |
| r5/refs/cut3/CO3-5.png | 286,795 | fbff02f314a7ee1ed7ab21395f3b6a73a4926eec675122269fd6f1c3a90261b4 |
| r5/refs/cut3/CO3-6.png | 286,777 | 2d8ba2cfe9af45cc86300b841553badd11b67fa6984fb9d8d05f4159e8e7e03f |
| r5/refs/cut3/CO4-1.png | 368,453 | a91759bbf152c5cb0a15beb4bb2116d9a7a21c23e24e064e94c1db3bcc51573c |
| r5/refs/cut3/CO4-2.png | 369,748 | a323bae55ab02967090d07825504593972c52cd6d07e4c719263f9907c36e2d2 |
| r5/refs/cut3/CO4-3.png | 368,114 | 26c40f18398c082d7c4615734ac2806705e329f7703c4c095fd629722f827bf8 |
| r5/refs/cut3/CO4-4.png | 371,183 | 3cb54a9a923603cf4006e2776ed794b42e67ef5f52562ec5221df8a440b8b942 |
| r5/refs/cut3/CO5-1.png | 301,420 | cf10349b7d0d81d5fa3af30846f95a3e2c16d028beb5552c63dd257235c15f8c |
| r5/refs/cut3/CO5-2.png | 264,184 | 7b52be5b2219790fb0ad99c5e65302839742033dae85c2b935839742b54642c0 |
| r5/refs/cut3/CO5-3.png | 274,685 | 8c48e38b13dfe099aa4018a26d2722d88ba687198b342786ef8c09d5ab88c27b |
| r5/refs/cut3/CO5-4.png | 318,254 | c7a7a3e84f58090c62f0e020ae1317917aad9b11243e722b48d6559fef229a6e |
| r5/refs/cut3/CO5-5.png | 263,548 | 6948cea877d08b4262ac19416ea970c1678971db95243bdc60b851fccf1b84d9 |
| r5/refs/cut3/CO5-6.png | 285,762 | 036df88b8bc29aa96282d90c3b2ebcb258f28aacd80ee0e3bacee6cee43106ed |
| r5/refs/cut3/CO6-1.png | 299,590 | 2f251f3c96ae5de5e763aaa9d16d56e1f74d71a4c5be23a5cca76ffb1b578b25 |
| r5/refs/cut3/CO6-2.png | 270,143 | 581bef27601f6b3ec33f26123e7a62ad54bcf927a78e9f6e029c316cf47b9346 |
| r5/refs/cut3/CO6-3.png | 281,583 | 31df8a2e96b2c8ec708807b143fc86320e32d719f0c98372d3a47121481d5b0d |
| r5/refs/cut3/CO6-4.png | 309,089 | 2dbed04b448c46b048ef49c3ac5e1ce036042573fc6cce8193c69ff6e3d8e0fe |
| r5/refs/cut3/CO6-5.png | 278,302 | 4791d377d0a82bc4d882b78d1c5477de56ae82878c62a26026e017b91295a85f |
| r5/refs/cut3/CO6-6.png | 286,802 | 3149b3f4d5870f37a1a7dbab2ac3f4b0a4c2ae26a55359203a9c63e81243aa61 |
| r5/refs/cut3/CO7-1.png | 242,315 | 63b7b8d106c3d33a943e4667e55c653e9af74d6d0b688b8def179b08e14e8879 |
| r5/refs/cut3/CO7-2.png | 241,269 | 9ffcfee84e10daa5fb07d33aba454fe98a57a481b3ad533ae2b0597e2124f9c9 |
| r5/refs/cut3/CO7-3.png | 228,024 | e08c4a3e7ae9a7d9f4eb694c36dfebadb58bf08ace7ee2aee54c0113523608ce |
| r5/refs/cut3/CO7-4.png | 251,129 | 897f00e7a24fd3868f7f0b53e57763a083baae5819106ace533a3e8364d0db4c |
| r5/refs/cut3/CO7-5.png | 233,803 | 0c9ee1e52d8fd68948d2f3c989ca17558a45958c9434cb89ccf1b80d9d043722 |
| r5/refs/cut3/CO7-6.png | 234,182 | 0ffad068e23db8b8af64b76af6b7cec8793d0a9690fead16a47764ccdeda0161 |
| r5/refs/cut3/CO8-1.png | 271,857 | 8830b63d4a605c8136edbe6ceaf9cf0b9ce607f84563a546fb67503322894fc4 |
| r5/refs/cut3/CO8-2.png | 276,838 | 52653953650e23cd190e78a53bc54231d03dd1a0c97798fb02a9ac53dc6e5db4 |
| r5/refs/cut3/CO8-3.png | 274,518 | b125094d74383930260e95bba536601b30de4e5e4f5ab8fe6b6bbc3ad4629f1a |
| r5/refs/cut3/CO8-4.png | 268,311 | 58a2e2c80215a405eca2e2eec05f9b89a6f03160d18d8c25b1a2c921534bfd19 |
| r5/refs/cut3/CO8-5.png | 279,470 | c80eadcb3358d519c27ed04039c90085d5699c0d2dd52aead71074b017b917db |
| r5/refs/cut3/CO8-6.png | 272,542 | 6d22d2d384b1508d0091c48a37225eecb12ab90efeec2a22a6b829ac25d8e77b |
| r5/refs/cut3/EN7-1.png | 252,646 | 114d607ef4d79a131b7154840c373f0413a7cfc43cb42119b79c2f05bc83e377 |
| r5/refs/cut3/EN7-2.png | 228,070 | 30d6004ab99203232e80c6dd3c2340ed5bf5dcd6f2df9f64a932639d70189f59 |
| r5/refs/cut3/EN7-3.png | 388,138 | a56ae56b7648407a6f564e14f7a2069a56fd8c27edc1a25f64f986ecbee7e267 |
| r5/refs/cut3/EN7-4.png | 207,395 | d0febc1173588379c896fbf9ca142f95b004fc438a9b123fcd29fecdd92c2642 |
| r5/refs/cut3/EN7-5.png | 230,052 | c6a6a49c949616a67fa06bdadd0ec8b5c53bfe330e250a1ca40321b580596b6c |
| r5/refs/cut3/EN8-1.png | 251,405 | 1599f8059b9f4b27b2cab62be9f2f7e4e3d13c16599efc2c6228d614eea0efd4 |
| r5/refs/cut3/EN8-2.png | 329,579 | cae4ceb6e84dda9132a3daf2ae684742777586090d280232f5d8046d962ff905 |
| r5/refs/cut3/EN8-3.png | 267,773 | 1885745f2df978accfb5a4448818e46908471ef7f045f0b07b9935acb8532a1f |
| r5/refs/cut3/EN8-4.png | 303,096 | 7c9c609a80ad30baec24a5ad8347906bb6a02e9dce4a16f1d118222310111bc8 |
| r5/refs/cut3/EN8-5.png | 227,197 | a3f373048da4cd897e4a3a1ef1e388699dcf18cbfbf3ed55e24eca54865bb5e6 |
| r5/refs/cut3/KN1-2.png | 242,361 | e78466c2ddadddc47e934cc8a2e389a6b3e9a76418a9b50c07ac927eacc068a7 |
| r5/refs/cut3/KN1-3.png | 388,118 | accb8da1fd729b715c10109abbeb48aff392703e72f5c8256f699651e792a60b |
| r5/refs/cut3/KN2-1.png | 467,128 | acf21372611aa25c613d12624eb4620b004aa780af0c77f526616e43770e61fa |
| r5/refs/cut3/KN2-2.png | 313,938 | eb3b66344aa3e7d96d352d828efa4879e90a54705c00607ecfa193b743ee0778 |
| r5/refs/cut3/KN2-3.png | 439,178 | 59dc0981d335da84ee6bc14575da174c5c6fac6105851a77d512ee90ee8dce59 |
| r5/refs/cut3/KN3-1.png | 497,104 | 8eec032173c37ad5b48b4b6d1394cf31ef13bae0786e0d1dba31c78a2617cd9a |
| r5/refs/cut3/KN3-2.png | 304,280 | 973933b46e4350b28778265ea226db1d328ce518cf049db73739540e8c49637a |
| r5/refs/cut3/KN3-3.png | 482,081 | 41c24d13d5bfebcafde979b4c1a91d311cbb34697878bbf88a7b134bb96a95f6 |
| r5/refs/cut3/KN4-2.png | 322,204 | d781f95342b46bb1ddddd05336a00b00a7635a26c485425e14e10e126e530248 |
| r5/refs/cut3/KN4-3.png | 428,970 | 74f1eb40fe2024393e66fe2589481e4c1ec1aa686b16fc7b3fb07618ef1457f4 |
| r5/refs/cut3/MO1-2.png | 262,956 | 3a1d129f6b753d6b849d7c7ae95de2a927e223b34a41b9b1a54325c987aa95d5 |
| r5/refs/cut3/MO1-3.png | 290,689 | ac3560b9f0c0d97a3b5066a98339d0701c1f76e7f29756d86041e82a7f1bea0c |
| r5/refs/cut3/MO1-4.png | 258,667 | 302f9ce21c766107f0ea6c7f046525c5d49d4453a5d4a3668dd42e98127e80b8 |
| r5/refs/cut3/MO1-5.png | 261,186 | a231067bdb1c12c2fbd61220563ca6e4eba97d556444434db02158573845df02 |
| r5/refs/cut3/MO10-1.png | 258,851 | 64c5651b658d9927b58999d7cf2bd979706a95e056ce7613e6f62587c3febfdc |
| r5/refs/cut3/MO10-2.png | 267,536 | e1f86a689e92e7e1d0f1ddbd92005ff303aa31e25ba333c55939ac97d68b138f |
| r5/refs/cut3/MO10-3.png | 285,561 | 56d03cc9235b8b72c1b045970be7a1f589480a4414b4e0401f3db9f45fdfdd5c |
| r5/refs/cut3/MO11-1.png | 318,534 | cbb155f19cfdb0a3119a3507773114254bc896da91107655896ca925ec10901a |
| r5/refs/cut3/MO11-2.png | 308,377 | d459019af69663740316c3756845b933f51f17a4b837116682978b24978f9f37 |
| r5/refs/cut3/MO11-3.png | 346,321 | 35e5633d19f3b0789f223fcd47de6ff11582404c67e59063ffb9224d6bbc64fc |
| r5/refs/cut3/MO12-1.png | 282,361 | eaad6d21059b4c5d873305a54c3fb107472c7795da61fa4f3ddd34c929e334e2 |
| r5/refs/cut3/MO12-2.png | 274,998 | 730e827ca35ddf855af7a857729e01677ed2596b97e8d2b66f614001cec32f7f |
| r5/refs/cut3/MO13-1.png | 283,547 | 31a0362e2060c39e723e682e6a1e76f616aebcf665668a43d2ee20571e590d6c |
| r5/refs/cut3/MO13-2.png | 316,034 | 1661511c6b9c430ce68017b1345902bacc7f0183022075b32f566e889dee8860 |
| r5/refs/cut3/MO13-3.png | 294,766 | 036bcd289db90ca811a7d428d54387371a77470eb2fcd4933764e253d068bf1f |
| r5/refs/cut3/MO2-1.png | 281,150 | 8cefff53e6e9360b76272927201f1b4efafcd3bc4a16aeff5bafd6435907479a |
| r5/refs/cut3/MO2-3.png | 260,441 | b090d13a6a1c9efafa6bbc0691a1f5dd721d8bd2b5d6ac2e806faf14156baa10 |
| r5/refs/cut3/MO2-4.png | 324,671 | edfbda188da3932512e92a083602fe603471f16aa750444c89c6175242ee1419 |
| r5/refs/cut3/MO2-5.png | 291,558 | f67a18c22d5ba407bcc04ac854b6b6a52fb5bcfdc891ac06f1810a55eaa4d13d |
| r5/refs/cut3/MO3-1.png | 240,387 | 157e9200be761cc1f0609947af9fe1071d033561851bc02ecaffd0d3b9467a1a |
| r5/refs/cut3/MO3-2.png | 261,741 | 9beae5cebfe66da6ce23e9fd8fc348b9a5427eac18fb82fa7f790f54bc89767a |
| r5/refs/cut3/MO3-3.png | 247,407 | bafa495fe63ee3097bf180efd2db495fa049be59a578f5eec422ab19b8614fb2 |
| r5/refs/cut3/MO4-2.png | 269,995 | 9145e6fbe55a3185709144da12e0dbac8cb1e6da6cb385349e3e558844ce6f6c |
| r5/refs/cut3/MO4-3.png | 282,555 | 9d285f22010c000f74afdcf14a8ae468123b9a85a80143466b1c9fe0cf034ccd |
| r5/refs/cut3/MO5-1.png | 319,150 | 110de449e976977271ee504fd2ecd870c3b537b369d0cfb5313a1966d4b1a39c |
| r5/refs/cut3/MO5-2.png | 279,880 | 6cacae6c8f14a994f5c639e324f6cd5be23f9feb29a3907d28803d04555c0543 |
| r5/refs/cut3/MO6-1.png | 268,984 | 39e7044f27d59c4cb329c4b0e20455f0795e835acacf485bd521ce4518ea6d81 |
| r5/refs/cut3/MO6-2.png | 292,607 | c3173bfc3278e0d7712242f32c9a8d244c3b208b72c30f4fce062c88514dc96b |
| r5/refs/cut3/MO6-3.png | 261,033 | 393d3b1796000a8470f868b966413535e8593ded61ad336509693fa7ed97250c |
| r5/refs/cut3/MO7-2.png | 306,616 | 8a88981a4c4656545b62aea4e500e7146f2afda0be4926ff03051b1ddb7afbf2 |
| r5/refs/cut3/MO7-3.png | 324,210 | 9c50fcdb34a2b20b27bf02c23874fdf2442f352d3fdf87087bdbdd9d3342f9ae |
| r5/refs/cut3/MO8-1.png | 236,110 | 034721a13fbc08661e04f105ad4104dc5336380f58555e6448ab0d160e138cfb |
| r5/refs/cut3/MO8-2.png | 239,818 | 2ccb7f53f604ab5a3c0bc4eae6400aefbf490ca6276aca72abe0cc13cee35a2b |
| r5/refs/cut3/MO8-3.png | 273,039 | feb32f781984b58f65baa539fcc1d8b49eae1955e5d1db9cc173aa357ddc4343 |
| r5/refs/cut3/MO9-1.png | 255,558 | 75e5fecd04dffa77c49d0bb1a7ca093d52aae75466aff0ee8d8e3fcd45dbae9a |
| r5/refs/cut3/MO9-2.png | 307,950 | 26284d3b069e859fb1362e24de6061cc26342844fa77fd6479e010e5b353b64a |
| r5/refs/cut3/MU1-1.png | 268,323 | f39e70fe7b4803c85535c39445c08ea65a3d8c3d86994960b948169593c84b99 |
| r5/refs/cut3/MU1-2.png | 269,996 | dcacf8833134245b5ada6635bf830c9227ed27b43e7d7b9955c68797b20df150 |
| r5/refs/cut3/MU1-3.png | 274,838 | 98c52a56b4deaa67a9810e94ec503c6c323c23fb9349d5113efd7e552fb1036f |
| r5/refs/cut3/MU1-4.png | 283,905 | 1c92bc6fad446433f07d5a71f9bb43862cbb3edc8cc1f8c78de3d82b492f35bc |
| r5/refs/cut3/MU1-5.png | 291,713 | 672f9e05612942800ba7768dadecba02689ae36e8619701711e17f5ae305793d |
| r5/refs/cut3/MU1-6.png | 299,602 | df7ee095905c88c857ba2a0e52f3cd3661b97405cc248bcab906f233239ce877 |
| r5/refs/cut3/MU2-1.png | 266,174 | a6d6fcf8865a78db3ac77335940b46e1c170674fac7d2372d51f7daee175d0ce |
| r5/refs/cut3/MU2-2.png | 283,061 | 09c0abdc0f5c556004a51df82b019674b3f2ac1d9dd6331142c6a3e72a23af4a |
| r5/refs/cut3/MU2-3.png | 294,849 | dc06551255cbff04e4a19d38e2ff7eb92607e35a21f447f9c32a9f5e37704e5a |
| r5/refs/cut3/MU2-4.png | 259,177 | 1c0ae828695fbeed5bc99aa9f804cef38e2c5f3bfb114924f1dfc186ea834b1d |
| r5/refs/cut3/MU2-5.png | 267,131 | b8f2c2025537fc39b0c9548ad1422ad73edf5956d76e938643a131d35c2f7e42 |
| r5/refs/cut3/MU2-6.png | 273,061 | f33ab636a2bd78be696a19777b62985e3ed95e69c4b416b587f60b2557c791f5 |
| r5/refs/cut3/MU3-1.png | 270,115 | 813746185f357d0f94e8d33a519f7c5febcab4d9152db9c7d54d7c3a7e93d0ee |
| r5/refs/cut3/MU3-2.png | 275,505 | 689cc94c8a35a97c45842f6fc095c3cdaae5e761e54b3858eda4580b3703c845 |
| r5/refs/cut3/MU3-3.png | 275,466 | fee6a8d6d16d20a43952c965ecc66f0bc0f325264a72824decedfa0bf5aeb39c |
| r5/refs/cut3/MU3-4.png | 274,354 | 6f46f29fd8eb561272f41a830a19872920ece06745b8c8bf6820c1a1b9f1e15d |
| r5/refs/cut3/MU3-5.png | 289,292 | 1c44f3d04ab37cf54280c640073845b22b9caa14d0c4def809ed18afdec1657c |
| r5/refs/cut3/MU3-6.png | 295,337 | 314e06a9aaa5b8de74bc05ddbeee8d08ae73b39e992bf4815dda6cb44a660066 |
| r5/refs/cut3/PA1-4.png | 210,840 | f68b9a01472c1867a0964954cf2a7b2a669ee9a112f90e9ab0a44e675a731876 |
| r5/refs/cut3/PA1-5.png | 212,714 | aa9726c9aefebf2e9b26ab08466149fcbaa710223d96f6590ffae5a2bd7ce715 |
| r5/refs/cut3/PA2-1.png | 164,348 | f55ee8ef588a20a947a36196ab53fef936fe2cf260389d8e06e7a201157ff474 |
| r5/refs/cut3/PA2-3.png | 293,374 | bcb9745d3cd4a59626168e441601f2a7d86602093a1e3142ee717c8e48eda596 |
| r5/refs/cut3/PA2-4.png | 278,056 | 2832850b902e459e1abaa9bb6b3a27ad4322ae4520c3119c8c68f0d53a3c1605 |
| r5/refs/cut3/PA2-5.png | 171,082 | a10132831fb3d53b62ac8b454cc9fa583c2eedf1b4f180124b167a0c947fed4f |
| r5/refs/cut3/PA2-6.png | 238,303 | af02e1dd571b1b842289538f958f531269beae814a588ca386613f5606b70aee |
| r5/refs/cut3/PA3-2.png | 115,454 | f4511ed66264898029b882ca86bba0033e4c0212353c88d014c838c1b54bfb59 |
| r5/refs/cut3/PA3-3.png | 183,528 | b8b4cf0d596fc25f6a2a6a9303f7b4bc1cbd944f23ee4dffe78146189c7b21a4 |
| r5/refs/cut3/PA4-1.png | 162,235 | 74fa43232d35ad9638d1c8e06f99f68e0ca43d88d957d90e36499e24e1e1590f |
| r5/refs/cut3/PA4-2.png | 195,089 | 12919e62ed3da9240576c8dc7483274f0c2f072b7a087cfa0df44642df8132fd |
| r5/refs/cut3/PA4-3.png | 172,966 | 4b705b644ef0a94c76f22fffdd390274f967b612762e362b4881490e90226d98 |
| r5/refs/cut3/PA4-4.png | 256,678 | 7a1ab4e3c689d42ef0f1d5c7a3c24f0cdeb49e0aa0d7be58cd1535f1a0a3b579 |
| r5/refs/cut3/PA4-5.png | 259,904 | 7b40c92f96a998164e0e065758f4684a8066c6e487e22cc9a78e677e541e9f1e |
| r5/refs/cut3/PR1-2.png | 158,886 | 5e1d9cb152bdc8158ab18a988a919b62d99b96333b193197038a1921544e82a6 |
| r5/refs/cut3/PR1-3.png | 447,109 | 0665aefb5322eacb5e5750db682aa7831bc89bfed56a7eb6e77b75c40ccb4b44 |
| r5/refs/cut3/PR1-4.png | 146,006 | 0696438c4656d57937323fe4d741207656bb770016d507959fe8f95c4a55c35d |
| r5/refs/cut3/PR1-5.png | 274,522 | 7924687f78b4431aaea16a2681fd388812dc7c71a907492f1fe4482107f308f5 |
| r5/refs/cut3/PR2-1.png | 427,769 | 0a15ad7a9e545b3a38ef1711a10d6882263439c88e0ba8577f1929cf417e0e2c |
| r5/refs/cut3/PR2-2.png | 286,315 | 7ba849f4377c0d5af710e8a3317fe461faa67449bde76cd60da220ab4b57d0d6 |
| r5/refs/cut3/PR2-3.png | 274,522 | 6feaf9975610faf78da755bfb7fe2ab1271a0a70f7dfbd78e9befcfc7789134a |
| r5/refs/cut3/PR2-4.png | 222,748 | 899e8e47a89ce01571cb0bf78e8757dc96d2ae9e0bba791bca674c2599971a8c |
| r5/refs/cut3/PR2-5.png | 267,459 | ef292acddbd1ac0a4f6934d861263ff6b7b8fe7d95d0e6f85754128e766f6fac |
| r5/refs/cut3/PR2-6.png | 241,103 | 1bea63be6f992705a1d8ef75d392d9759f346261374566f36ff1b3dc0d0ea9f7 |
| r5/refs/cut3/PR3-1.png | 314,918 | 11a0eb8eddb0d4f73199bec565c7ff83171ddab7b00c5d17314ccf9338d9a37f |
| r5/refs/cut3/PR3-2.png | 257,135 | 62049c94aaf9583a4b9b12f036d5b699e7cafc8199741eb9e295dcef9fdf5f4d |
| r5/refs/cut3/PR3-3.png | 334,143 | a3bea71227b5fa117b493f1360bbfe59756ea4d86ee70a0a253efa3a6da87712 |
| r5/refs/cut3/PR3-4.png | 290,526 | 5576c315fd8ff89553d3231fa36033ddc9aa2c3db6dd9e18a1098ec08c2ee943 |
| r5/refs/cut3/PR3-5.png | 193,898 | a84a06950d56befbd35687c8ad64a8cb856cf8b58eb8839c0a0d68d58cebcc4a |
| r5/refs/cut3/PR3-6.png | 235,893 | b31475110489fc79eaf8791cef461fd23f18d2fd755d6c5c4fea7bb0577ef09b |
| r5/refs/cut3/PR4-1.png | 270,194 | cf293afdc689b5055c8ddcbb3c3e8b2014147d44d1c0437a3c69fb07469998a0 |
| r5/refs/cut3/PR4-2.png | 186,776 | 96d418401928bf317d5eda91c132c7f51b23b464eb307849c58a8702d1193e08 |
| r5/refs/cut3/PR4-3.png | 335,333 | 2d927c72fa2a0e31fc193134884551718f0cfb0e8e2fb8ac299387404fc42fe8 |
| r5/refs/cut3/PR4-4.png | 296,127 | 2cd465984a0dad1ec3c6db310a6130fc231feb462ebb212ac3ae3c73c4483ef8 |
| r5/refs/cut3/PR4-5.png | 226,760 | 90bff13c2c273f2e8a1865f5f34947277a858d3e0e4e95878b7cd83920f389ff |
| r5/refs/cut3/PR4-6.png | 206,307 | 8dbcf7e650dacc258bab9e741641ef9a492a8af044433779dee2249089065cbe |
| r5/refs/cut3/PR5-1.png | 337,942 | d273721356e6d8d44e33355bf1a3cd71dab8613ce0bf0f46be53bdcbb3f169e3 |
| r5/refs/cut3/PR5-2.png | 155,583 | 4413916c86a34846e286dd4156634825a8298c630aa3033d3d4291cf63305f6d |
| r5/refs/cut3/PR5-3.png | 225,347 | 06af551537c8f85c2df582c689d9d9bcaea95cbdd15cc9e6e669846baf2ed66b |
| r5/refs/cut3/PR5-4.png | 219,949 | fc9e9430d753d7eee466fb632047f822b7d128225b2f15a3a3247ec831e09d12 |
| r5/refs/cut3/PR5-5.png | 197,121 | c967950731c5fd08b33976b2803b76799a690fff441911949c00a1fd3abf8faf |
| r5/refs/cut3/PR5-6.png | 226,711 | 58b3c093d5149612845f23c3350ac53d84755ffee153c97076731fef75905d58 |
| r5/refs/cut3/PR6-1.png | 243,508 | 34702f4f6f6337a04663ca8c60228e2c98fcf1dde604dfd89ff15f91deb95bb3 |
| r5/refs/cut3/PR6-2.png | 202,881 | f0ffaf9d886956689ddf2f1bd9143248c42fb47eb083722de5a6296b27e2d463 |
| r5/refs/cut3/PR6-3.png | 356,292 | 27efcbb147e60a004df66831fce329b28823963d96d22ce2c05b64ea502a1615 |
| r5/refs/cut3/PR6-4.png | 127,817 | 2075f48845448a5708ac95cf3387cfdcad26802dc74993b2d3591a671242f002 |
| r5/refs/cut3/PR6-5.png | 205,021 | 24a63ec42fb41ac26eb94e86d356b34e74296351ebf48d397882831b65a64131 |
| r5/refs/cut3/PR6-6.png | 225,080 | a53c350eb8bfb9f11450435feda45600234bda08178bf08d084e39e64177e30e |
| r5/refs/cut3/WE2-1.png | 419,901 | 29dbc444df7ac7d8dea9614050a3429dff004173d3a025ea1ff221eaf8f8b5e1 |
| r5/refs/cut3/WE2-2.png | 392,622 | 3dd416735ccc0a1d828c275eb59857ac4a6746344beca831b616f90b53681ecf |
| r5/refs/cut3/WE2-3.png | 389,645 | e6abed413038bd92cd19e4844a1f2259fe0b1906b7d6ba79fe2b116efd1b04d8 |
| r5/refs/cut3/WE4-1.png | 194,400 | 87e35769aaec36cc625ea2af0acf68843fa0b6e0554f55bea6c0b00e5cb23a9c |
| r5/refs/cut3/WE4-2.png | 158,213 | 134be7a09519beaa5e1ff9ce7b272f9cec1cc1a3515a1821d456d462f8c978ff |
| r5/refs/cut3/WE4-3.png | 142,865 | dbb6b0cd0d0195b6cf851600b8a781f01ac61e03966bda8b6ee2a99b90de148b |
| r5/refs/cut3/WE5-1.png | 180,600 | f7545b2e9a8c481aeefacfbf6a20339f315f978cad30862e4238e7470f526673 |
| r5/refs/cut3/WE5-2.png | 133,988 | e166968cb081063d3577a870b7faef941625abe74d40aa733ac42df7472c0c6e |

Total to delete: 195 files, 72,203,782 B.

## Held back from the candidates

- r6/tk/AT185-1/AT185-1_captions_timeline.json: json record, in doubt
- r6/tk/AT184-1/AT184-1_captions_timeline.json: json record, in doubt
- r6/tk/AT184-1/_bare_snow_donor.png: read back by script as donor input, in doubt
- r5/refs/cut3/CO1-1.png: stem named
- r5/refs/cut3/CO1-2.png: stem named
- r5/refs/cut3/CO2-1.png: stem named
- r5/refs/cut3/CO2-2.png: stem named
- r5/refs/cut3/CO2-3.png: stem named
- r5/refs/cut3/CO2-4.png: stem named
- r5/refs/cut3/CO3-1.png: stem named
- r5/refs/cut3/KN4-1.png: stem named
- r5/refs/cut3/PA1-1.png: stem named
- r5/refs/cut3/PA1-2.png: stem named
- r5/refs/cut3/PA1-3.png: stem named
- r5/refs/cut3/PA1-6.png: stem named
- r5/refs/cut3/PA2-2.png: stem named
- r5/refs/cut3/PA3-1.png: stem named
- r5/refs/cut3/PA3-4.png: stem named
- r5/refs/cut3/PR1-1.png: stem named
- r5/refs/cut3/PR1-6.png: stem named
- r5/refs/cut3/WE2-4.png: stem named
- r5/refs/cut3/WE3-2.png: stem named
- r5/refs/cut3/WE3-3.png: stem named
- r5/refs/cut3/WE3-4.png: stem named
- r5/refs/cut3/WE5-3.png: stem named
- 177 more files: path or file name cited (mostly r6/state/landed.json, the build13 baseline, the Round 4 and 5 READMEs and the tell-keys Lay Report records).

## Deletion and proof (MEASURED)

- Free disk before, df -B1 /home/user/workspace: 1,432,006,656 B (1,365.7 MiB) at 08:30:49 MT.
- Deleted 195 files, 72,203,782 B. Each was checked again just before removal: link count 1, size and sha256 equal to its row. None was refused.
- Free disk after: 1,504,612,352 B (1,434.9 MiB) at 08:30:50 MT; 1,504,546,816 B at 08:32:08 MT.
- Proof run: each kept script was copied to /dev/shm/pab12w/s/. Only its output line was changed, to /dev/shm/pab12/<name>/ (diff: one line each). The copies ran at 08:31:01, 08:31:20 and 08:31:35 MT, each with rc 0 (cut3: "cut-outs 336 secs 29 problems []").
- sha256 against the rows: AT185-1 14 of 14 the same, AT184-1 13 of 13, cut3 168 of 168. None differs and none is missing.
- /dev/shm/pab12 was removed at 08:32 MT.
