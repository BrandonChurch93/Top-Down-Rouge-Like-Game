# DISK-PLAN-4 (Job 21)

painter_ab, Mon Nov 30 2026. Clock read 10:08:33 MT (TZ=America/Boise date). Text only: nothing was deleted, moved or linked, and no git was run. Labels: MEASURED, STATED, UNKNOWN. Scratch: /dev/shm/pab21/ (h.py, a.py, w.py).

## Headline (MEASURED)

- 3,934 of the 8,936 files in the nine holdings have a git blob sha1 that is in the tree of 1a721c2 (r6/state/head_tree_1a721c2.txt, 14,894 lines, STATED by root as origin/main).
- Deleting every in-tree file frees 0 B, and so does deleting only the ones not flagged. Every in-tree file that is not flagged is a hard link: its inode also sits under game/references (r5/clean 2,786 of 2,786 files, round2/out 28 of 28) or in another folder outside the holding (rr-deploy/r4 for the 72 rr-pagea rows). Bytes freed is counted as in plan 3: the blocks, and only when every link to the inode is on a listed row. A listed row is never the last link.
- This corrects DISK-PLAN-3.md. There I gave r5/clean as 1,519,341,568 B and round2/out as 101,740,544 B "counting each inode once". Those bytes are the same inodes as game/references/drafts/round-5/clean and round-2, so deleting the holding frees none of them.
- The only holdings with bytes of their own are the ones git does not hold: r6/tk (191,299,584 B on inodes held only there), r6/gen (186,548,224), r6/q7/eye (145,317,888), r6/preview (101,433,344) and r6/deliver-build13 (101,380,096). None of those files is in the tree, except 122,880 B in r6/tk, which is cited and flagged.
- rr6-deploy/assets6 was in plan 3's list. It was not walked, because rr6-deploy is never listed.

## Method

- Blob hash: sha1(b"blob <size>\0" + bytes) by hashlib for every regular file under the nine holdings, then looked up in the tree list. Pruned: .git and any path with key, keys, blind*, seat*, approved, packet or x_kbb (none were found in these holdings).
- Inodes and link counts: os.lstat. Other links were found in the plan-3 walk (/dev/shm/pab20/files.tsv).
- Deploy flag: rr5-deploy/index.html and rr-pagea/index.html (the only index files in those two folders) were parsed for src, href, poster, url() and quoted asset names, and the html, css, js and json they reference were followed in turn. A file referenced that way is flagged "deploy" with the referring file named.
- Cited flag: the text of r6/STATE.md, r6/state/**, r6/kit/** and every README* in the workspace and in game/ (919 files, 34,939,296 chars). Excluded from that text: key, blind, packet and seat paths, r6/kit/land2, DISK-PLAN-3/4 (my own manifests) and head_tree_*. "Cited by path" means the workspace path appears in the text. "Cited by name" means a file name of 10 or more characters appears. Both are flagged.
- Name flag: names with the word call, log, prompt, reply, form or key, and any .log file.
- Never listed: STAGE-PLAN-2C present and tar paths, and DISK-PLAN-3 rows (counted there, not twice). No 2C path falls in these holdings.
- Header only: for the ten largest not-in-tree files of each holding, code read the first 32 bytes to name the type. No picture was opened or viewed.

## Per holding (MEASURED)

| holding | files | bytes (sizes) | in tree | not in tree | in tree, listed | in tree, flagged | freed if in-tree listed rows deleted | bytes on inodes held only in this holding | files also linked under game/ |
|---|---:|---:|---:|---:|---:|---:|---:|---:|---:|
| r5/clean | 2,786 | 1,522,407,588 | 2,786 | 0 | 2,650 | 136 | 0 | 0 | 2,786 |
| rr5-deploy/r5 | 4,676 | 906,750,301 | 786 | 3,890 | 0 | 786 | 0 | 0 | 533 |
| rr-pagea/r4 | 503 | 217,315,823 | 219 | 284 | 72 | 147 | 0 | 0 | 219 |
| r6/tk | 291 | 354,256,175 | 115 | 176 | 0 | 115 | 0 | 191,299,584 | 99 |
| r6/gen | 105 | 230,037,312 | 0 | 105 | 0 | 0 | 0 | 186,548,224 | 0 |
| r6/q7/eye | 13 | 145,250,203 | 0 | 13 | 0 | 0 | 0 | 145,317,888 | 0 |
| round2/out | 28 | 101,692,631 | 28 | 0 | 28 | 0 | 0 | 0 | 28 |
| r6/preview | 528 | 104,261,591 | 0 | 528 | 0 | 0 | 0 | 101,433,344 | 0 |
| r6/deliver-build13 | 6 | 101,376,000 | 0 | 6 | 0 | 0 | 0 | 101,380,096 | 0 |
| total | 8,936 | 3,683,347,624 | 3,934 | 5,002 | 2,750 | 1,184 | 0 | 725,979,136 | 3,665 |

Flags by holding (a file can carry more than one):

| holding | deploy | cited by path | cited by name |
|---|---:|---:|---:|
| r5/clean | 0 | 61 | 75 |
| rr5-deploy/r5 | 4,415 | 81 | 2,114 |
| rr-pagea/r4 | 359 | 24 | 0 |
| r6/tk | 0 | 120 | 32 |
| r6/gen | 0 | 105 | 0 |
| r6/q7/eye | 0 | 0 | 12 |
| round2/out | 0 | 0 | 0 |
| r6/preview | 0 | 94 | 151 |
| r6/deliver-build13 | 0 | 6 | 0 |

Deploy needs (MEASURED): rr5-deploy/index.html, and the files it pulls in, references 4,415 of the 4,676 files in rr5-deploy/r5. rr-pagea/index.html references 359 of the 503 files in rr-pagea/r4. Each one is named row by row in the .tsv ("deploy: referenced by ...").

## Ten largest not in the tree, per holding

### r5/clean

None: every file is in the tree.

### rr5-deploy/r5

| path | bytes | header | flags |
|---|---:|---|---|
| `rr5-deploy/r5/m/UI54-4_m6.jpg` | 429,750 | JPEG | deploy: referenced by rr5-deploy/data5.js |
| `rr5-deploy/r5/m/UI46-1_m3.jpg` | 429,626 | JPEG | deploy: referenced by rr5-deploy/data5.js; cited by name |
| `rr5-deploy/r5/m/UI54-4_m4.jpg` | 429,573 | JPEG | deploy: referenced by rr5-deploy/data5.js |
| `rr5-deploy/r5/m/UI51-2_m1.jpg` | 429,401 | JPEG | deploy: referenced by rr5-deploy/data5.js |
| `rr5-deploy/r5/m/UI43-3_m3.jpg` | 429,275 | JPEG | deploy: referenced by rr5-deploy/data5.js; cited by name |
| `rr5-deploy/r5/m/UI29-2_m3.jpg` | 429,074 | JPEG | deploy: referenced by rr5-deploy/data5.js; cited by name |
| `rr5-deploy/r5/m/UI33-2_m1.jpg` | 428,870 | JPEG | deploy: referenced by rr5-deploy/data5.js |
| `rr5-deploy/r5/m/UI20-2_m4.jpg` | 428,618 | JPEG | deploy: referenced by rr5-deploy/data5.js |
| `rr5-deploy/r5/m/UI53-2_m3.jpg` | 428,418 | JPEG | deploy: referenced by rr5-deploy/data5.js; cited by name |
| `rr5-deploy/r5/m/UI36-4_m1.jpg` | 428,194 | JPEG | deploy: referenced by rr5-deploy/data5.js |

### rr-pagea/r4

| path | bytes | header | flags |
|---|---:|---|---|
| `rr-pagea/r4/l/FX4-7_m2.jpg` | 1,162,631 | JPEG | deploy: referenced by rr-pagea/data4.js |
| `rr-pagea/r4/l/FX4-7_m1.jpg` | 1,100,546 | JPEG | deploy: referenced by rr-pagea/data4.js |
| `rr-pagea/r4/l/FX5-2_m2.jpg` | 1,095,014 | JPEG | deploy: referenced by rr-pagea/data4.js |
| `rr-pagea/r4/l/FX4-5_m2.jpg` | 1,069,304 | JPEG | deploy: referenced by rr-pagea/data4.js |
| `rr-pagea/r4/l/FX5-2_m3.jpg` | 1,061,157 | JPEG | deploy: referenced by rr-pagea/data4.js |
| `rr-pagea/r4/l/FX4-7_m3.jpg` | 1,053,313 | JPEG | deploy: referenced by rr-pagea/data4.js |
| `rr-pagea/r4/l/FX5-6_m1.jpg` | 1,043,794 | JPEG | deploy: referenced by rr-pagea/data4.js |
| `rr-pagea/r4/l/FX5-2_m1.jpg` | 1,034,636 | JPEG | deploy: referenced by rr-pagea/data4.js |
| `rr-pagea/r4/l/FX5-4_m2.jpg` | 1,025,137 | JPEG | deploy: referenced by rr-pagea/data4.js |
| `rr-pagea/r4/l/FX5-6_m2.jpg` | 1,024,507 | JPEG | deploy: referenced by rr-pagea/data4.js |

### r6/tk

| path | bytes | header | flags |
|---|---:|---|---|
| `r6/tk/root_look/AT184-1_W1_t1_crop2x.png` | 9,139,209 | PNG 3342x1882 | - |
| `r6/tk/cu1/AT106-2_cu1_gust_plate.png` | 5,077,462 | PNG 2666x1714 | - |
| `r6/tk/root_look/AT184-1_W1_t1_crop2x_overlay.png` | 3,984,414 | PNG 3342x1882 | - |
| `r6/tk/AT185-1/_nomot_W4.png` | 3,300,074 | PNG 1671x941 | cited by path |
| `r6/tk/AT185-1/_nomot_W4_hold.png` | 3,300,074 | PNG 1671x941 | cited by path |
| `r6/tk/AT185-1/left/AT185-1_W4_left_c.png` | 3,297,946 | PNG 1671x941 | - |
| `r6/tk/AT185-1/left/AT185-1_W4_hold_left_c.png` | 3,297,489 | PNG 1671x941 | - |
| `r6/tk/AT185-1/AT185-1_W4_c.png` | 3,294,983 | PNG 1671x941 | - |
| `r6/tk/AT185-1/AT185-1_W4_hold_c.png` | 3,294,586 | PNG 1671x941 | - |
| `r6/tk/recolour/Rouge lite Game - Round 6 AT22-5 m1 Head Recolour - 1672x941.png` | 3,287,523 | PNG 1672x941 | cited by name |

### r6/gen

| path | bytes | header | flags |
|---|---:|---|---|
| `r6/gen/FX11-8_c_t1.png` | 3,400,896 | PNG 2358x1470 | cited by path |
| `r6/gen/FX13-3_m1_c_t2.png` | 3,272,920 | PNG 1179x2944 | cited by path |
| `r6/gen/FX13-3_m2_c_t2.png` | 3,272,920 | PNG 1179x2944 | cited by path |
| `r6/gen/FX13-3_m3_c_t2.png` | 3,272,920 | PNG 1179x2944 | cited by path |
| `r6/gen/FX11-9_c_t1.png` | 3,115,378 | PNG 2358x1470 | cited by path |
| `r6/gen/UI83-1_m2_t1.png` | 2,809,466 | PNG 852x1846 | cited by path |
| `r6/gen/UI83-1_m1_t2.png` | 2,765,391 | PNG 852x1846 | cited by path |
| `r6/gen/UI85-4_m1_t2.png` | 2,499,337 | PNG 1844x853 | cited by path |
| `r6/gen/FX13-5_m1_c_t1.png` | 2,490,783 | PNG 1179x2208 | cited by path |
| `r6/gen/FX13-5_m2_c_t1.png` | 2,490,783 | PNG 1179x2208 | cited by path |

### r6/q7/eye

| path | bytes | header | flags |
|---|---:|---|---|
| `r6/q7/eye/Rouge lite Game - Round 6 Mixed Body Check AT166-1 - 8065x1468.png` | 15,121,573 | PNG 8065x1468 | cited by name |
| `r6/q7/eye/Rouge lite Game - Round 6 Mixed Body Check AT122-1 - 8367x1214.png` | 14,495,998 | PNG 8367x1214 | cited by name |
| `r6/q7/eye/Rouge lite Game - Round 6 Mixed Body Check AT134-1 - 7856x1726.png` | 14,336,156 | PNG 7856x1726 | cited by name |
| `r6/q7/eye/Rouge lite Game - Round 6 Mixed Body Check AT127-3 - 8503x1131.png` | 14,065,974 | PNG 8503x1131 | cited by name |
| `r6/q7/eye/Rouge lite Game - Round 6 Mixed Body Check AT156-1 - 8143x1389.png` | 13,701,117 | PNG 8143x1389 | cited by name |
| `r6/q7/eye/Rouge lite Game - Round 6 Mixed Body Check AT166-2 - 6334x1502.png` | 11,626,101 | PNG 6334x1502 | cited by name |
| `r6/q7/eye/Rouge lite Game - Round 6 Mixed Body Check AT181-2 - 6246x1601.png` | 11,106,410 | PNG 6246x1601 | cited by name |
| `r6/q7/eye/Rouge lite Game - Round 6 Mixed Body Check AT172-2 - 6160x1726.png` | 10,969,945 | PNG 6160x1726 | cited by name |
| `r6/q7/eye/Rouge lite Game - Round 6 Mixed Body Check AT140-2 - 6671x1214.png` | 10,497,898 | PNG 6671x1214 | cited by name |
| `r6/q7/eye/Rouge lite Game - Round 6 Mixed Body Check AT181-5 - 6734x1174.png` | 9,928,937 | PNG 6734x1174 | cited by name |

### round2/out

None: every file is in the tree.

### r6/preview

| path | bytes | header | flags |
|---|---:|---|---|
| `r6/preview/hosted/hosted_phone_full_AT1-4_f40.png` | 5,693,634 | PNG 1179x2556 | - |
| `r6/preview/frames.csv` | 5,498,342 | text | cited by name |
| `r6/preview/hosted/hosted_phone_top_390x844.png` | 3,676,518 | PNG 1170x2532 | - |
| `r6/preview/hosted/hosted_phone_family_390x844.png` | 2,605,778 | PNG 1170x2532 | - |
| `r6/preview/hosted/hosted_phone_card1_390x844.png` | 1,220,061 | PNG 1170x2532 | - |
| `r6/preview/frames_tk.csv` | 1,031,333 | text | cited by name |
| `r6/preview/cut/r6/AT1-4/m5a.png` | 959,393 | PNG 1098x381 | - |
| `r6/preview/site/img/floor_LA2.webp` | 958,848 | WebP | cited by name |
| `r6/preview/cut/tk/AT28-5/S2.png` | 899,740 | PNG 1406x277 | - |
| `r6/preview/site/img/floor_LA5.webp` | 892,970 | WebP | cited by name |

### r6/deliver-build13

| path | bytes | header | flags |
|---|---:|---|---|
| `r6/deliver-build13/check12/b12_check_look_developer_b.tar` | 32,665,600 | binary, magic 2e2f2e2f | cited by path |
| `r6/deliver-build13/check12/b12_check_horse_builder_a.tar` | 23,951,360 | binary, magic 2e2f2e2f | cited by path |
| `r6/deliver-build13/check12/b12_check_horse_builder_b.tar` | 22,732,800 | binary, magic 2e2f2e2f | cited by path |
| `r6/deliver-build13/check/g1_check_horse_builder_a.tar` | 8,212,480 | binary, magic 2e2f2e2f | cited by path |
| `r6/deliver-build13/check/g2a_check_horse_builder_b.tar` | 7,178,240 | binary, magic 2e2f2e2f | cited by path |
| `r6/deliver-build13/check/g2b_check_knight_builder_a.tar` | 6,635,520 | binary, magic 2e2f2e2f | cited by path |

What they are, by name only: r6/tk holds tell-key work files: root_look crops and overlays, cu1 plates, AT184-1 and AT185-1 W-frame cuts and holds, recolours, relays, noise records and VERDICTS. r6/gen holds generated takes (_c_t2 and _c_t3 PNGs). r6/q7/eye holds Round 6 "Mixed Body Check" sheets, with no script kept (DISK-PROOF-3). r6/preview holds the preview site's images and frames. r6/deliver-build13 holds six Build 13 check tars. UNKNOWN: whether any of these is kept elsewhere, for example inside a tar in game/ or in an outside store.

## Disclosures

- Just after the clock read of 10:03:31 MT, a README search I ran listed the name game/references/approved/README.md, because my path filter did not catch it. Nothing under approved/ was opened, read or hashed. It is not in the text used for the cited flag (a.py prunes approved).
- The same listing showed README names under r6/inbox/pp_c and r6/build16-prep/landing/extra/tell-keys. Their text is in the cited corpus. Nothing from them is quoted here.

## Cumulative free on /, against both targets

Free now: 1,350,275,072 B (df -B1, read at 10:08:33 MT). That is under 1.4 GB. It is 5,865,472 B less than the 1,356,140,544 B at 10:00:06 MT; the cause is UNKNOWN, outside my writes, which are small text files.

| step | adds | free after | vs 1,590,951,994 | vs 1,739,329,719 |
|---|---:|---:|---:|---:|
| free now | 0 | 1,350,275,072 | -240,676,922 | -389,054,647 |
| + DISK-PLAN-3 sure rows | 34,697,216 | 1,384,972,288 | -205,979,706 | -354,357,431 |
| + DISK-PLAN-3 rows that need your eye | 79,724,544 | 1,464,696,832 | -126,255,162 | -274,632,887 |
| + DISK-PLAN-4 in-tree rows, r5/clean | 0 | 1,464,696,832 | -126,255,162 | -274,632,887 |
| + DISK-PLAN-4 in-tree rows, rr5-deploy/r5 | 0 | 1,464,696,832 | -126,255,162 | -274,632,887 |
| + DISK-PLAN-4 in-tree rows, rr-pagea/r4 | 0 | 1,464,696,832 | -126,255,162 | -274,632,887 |
| + DISK-PLAN-4 in-tree rows, r6/tk | 0 | 1,464,696,832 | -126,255,162 | -274,632,887 |
| + DISK-PLAN-4 in-tree rows, r6/gen | 0 | 1,464,696,832 | -126,255,162 | -274,632,887 |
| + DISK-PLAN-4 in-tree rows, r6/q7/eye | 0 | 1,464,696,832 | -126,255,162 | -274,632,887 |
| + DISK-PLAN-4 in-tree rows, round2/out | 0 | 1,464,696,832 | -126,255,162 | -274,632,887 |
| + DISK-PLAN-4 in-tree rows, r6/preview | 0 | 1,464,696,832 | -126,255,162 | -274,632,887 |
| + DISK-PLAN-4 in-tree rows, r6/deliver-build13 | 0 | 1,464,696,832 | -126,255,162 | -274,632,887 |
