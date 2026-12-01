# M5 c, kind b: the record line and the review-page tile for AT183-1 and AT184-1 (proposal)

painter_ab, from root's 3:36 PM mail, item 2a. Clock read 3:46:44 PM MT before writing. PROPOSAL only: nothing under game/ or rr6-deploy/ was changed. Root lands.

Script: r6/kit/out/pab36/m5c_tiles_AT183_AT184.py. It builds both changes on copies in /dev/shm, and it asserts that nothing else moves: the 1,565 picture entries of LANDED.json are unchanged, and in data6.js every tile other than these two is equal. Re-encoding the page data in its own form gives the file back byte for byte, and the changed span is one stretch of about 100 kB inside tellKeys.

## What the page shows now (MEASURED by sha256)

- The shown moments of both tiles are already the mark-free body takes. Each image's sha256 equals the `mark_free_base_sha256` of a hand-in row: AT183-1 W1, W2 t2, W3 t2, S2 and S3, and AT184-1 W1 t2 and W2.
- The marks on the page sit in the open tile's "Plates and checks" row (`extra`). There are five relays: AT183-1 W2_c, W3_c and W3_hold_c, and AT184-1 W1_c and R3_c.
- Four of the five are the old pictures of the 14. Their sha256 equals the hand-in `old_file` of AT183-1 W2_c_reviewed, W3_c_reviewed and W3_hold_c_reviewed, and of AT184-1 W1_c and W1_c_reviewed (the same bytes). Each also equals a file in the repo at extra/tell-keys/relays/.
- AT184-1 R3_c (sha 9f505a83c3c4…) is not one of the 14, and painter_ef's class file has no row for it. R3 comes after release. PROPOSAL: it stays as it is until a class file covers it (UNKNOWN).
- The `before` frame of each tile is a Round 5 picture: AT1-3_m1 and AT22-5_m1. STATED in ROUND6-tell-keys.json, both carry the old mark ("Its Cone is not to be copied"; "Its Bolt line ... not to be copied"). A Round 5 file is never changed. Root's call whether the page keeps those two frames as they are.

## LANDED.json (game/references/drafts/round-6/LANDED.json)

MEASURED: no picture entry exists for AT183-1 or AT184-1, so there is no entry to add a field to. PROPOSAL: one new top-level key, "m5c", after "retained". It holds one row per landed kind b picture, and no other byte of the file changes. The file is one line plus a final newline.

Before, the last 34 bytes of the line:

```
,"retained":{"MO16-1":["MO15-1"]}}
```

After:

```
,"retained":{"MO16-1":["MO15-1"]},"m5c":[{"tile":"AT183-1","pic":"AT183-1_S2_c","kind":"b","file":"extra/M5c/Rouge lite Game - Round 6 AT183-1_S2_c M5c no ground mark - By Code - 1672x941.webp","sha256":"60034fe48f9389fe0fef281fbf8a606cce48e5dbbe22d314ef4322e4e97434ab","old":null,"old_sha256":"96f7f43ae6b80567d243fc153ab538f04d95ddcb0e91b5ee33f2ef8bc0b2fdbb","made_by":"painter_ef","checked_by":["horse_builder_a","root"],"class_from":"MW-CLASS-painter_ef","caption_add":"no ground mark in the game","landed_in":"0edb751"},{"tile":"AT183-1","pic":"AT183-1_S3_c","kind":"b","file":"extra/M5c/Rouge lite Game - Round 6 AT183-1_S3_c M5c no ground mark - By Code - 1672x941.webp","sha256":"47ba73bf4ba60c573ca5f579e6abb9313324a296638813fae39bba22460fa019","old":null,"old_sha256":"1773c5c6e52d08e364eda771dfa93219234f65ee193dcc2187c41adfc147690a","made_by":"painter_ef","checked_by":["horse_builder_a","root"],"class_from":"MW-CLASS-painter_ef","caption_add":"no ground mark in the game","landed_in":"0edb751"},{"tile":"AT183-1","pic":"AT183-1_W1_c","kind":"b","file":"extra/M5c/Rouge lite Game - Round 6 AT183-1_W1_c M5c no ground mark - By Code - 1671x941.webp","sha256":"35c889cafef0af164b73c21c070893700d00590c1af673836a9540f8092b11c9","old":null,"old_sha256":"54a1732ece03bb6c7aa641d28d191db52f42a62f319e2ddd1a296e32042ed533","made_by":"painter_ef","checked_by":["horse_builder_a","root"],"class_from":"MW-CLASS-painter_ef","caption_add":"no ground mark in the game","landed_in":"0edb751"},{"tile":"AT183-1","pic":"AT183-1_W2_c","kind":"b","file":"extra/M5c/Rouge lite Game - Round 6 AT183-1_W2_c M5c no ground mark - By Code - 1671x941.webp","sha256":"0e00fb065028e77b6746780635044f087c5e72d63fe0828791432fd8aa670cce","old":null,"old_sha256":"b3459aa7b4034cdce80e963f69d7f3b4c7289c81858b1655c974891348f01481","made_by":"painter_ef","checked_by":["horse_builder_a","root"],"class_from":"MW-CLASS-painter_ef","caption_add":"no ground mark in the game","landed_in":"0edb751"},{"tile":"AT183-1","pic":"AT183-1_W2_c_reviewed","kind":"b","file":"extra/M5c/Rouge lite Game - Round 6 AT183-1_W2_c_reviewed M5c no ground mark - By Code - 1671x941.webp","sha256":"65a381623ddfebc9776247ae054b30abbfdeecb41c94149b4c702781d4cb5b40","old":"extra/tell-keys/relays/Rouge lite Game - Round 6 AT183-1_W2_c take 2 - By Code - 1671x941.png","old_sha256":"dfa923861609c64742e131c2e854971c20d8ee138476d09d135a62e36da4cb2f","made_by":"painter_ef","checked_by":["horse_builder_a","root"],"class_from":"MW-CLASS-painter_ef","caption_add":"no ground mark in the game","landed_in":"0edb751"},{"tile":"AT183-1","pic":"AT183-1_W3_c","kind":"b","file":"extra/M5c/Rouge lite Game - Round 6 AT183-1_W3_c M5c no ground mark - By Code - 1672x941.webp","sha256":"114d8059257ae9360c9015cc2d7dce301c59f2e63d77c793c655019177fd32a0","old":null,"old_sha256":"f46f910994255a969969a6a43584ecc072a4998f549da13c565ebbdee28974a3","made_by":"painter_ef","checked_by":["horse_builder_a","root"],"class_from":"MW-CLASS-painter_ef","caption_add":"no ground mark in the game","landed_in":"0edb751"},{"tile":"AT183-1","pic":"AT183-1_W3_c_reviewed","kind":"b","file":"extra/M5c/Rouge lite Game - Round 6 AT183-1_W3_c_reviewed M5c no ground mark - By Code - 1671x941.webp","sha256":"b167e865c0114b00bd24fbd5c9a73e056596acf193a553d581ad935167317599","old":"extra/tell-keys/relays/Rouge lite Game - Round 6 AT183-1_W3_c take 2 - By Code - 1671x941.png","old_sha256":"75c020f7a12052405a54e932fb71ce1247f06ee8d814bee51d2264efaa38912f","made_by":"painter_ef","checked_by":["horse_builder_a","root"],"class_from":"MW-CLASS-painter_ef","caption_add":"no ground mark in the game","landed_in":"0edb751"},{"tile":"AT183-1","pic":"AT183-1_W3_hold_c","kind":"b","file":"extra/M5c/Rouge lite Game - Round 6 AT183-1_W3_hold_c M5c no ground mark - By Code - 1672x941.webp","sha256":"114d8059257ae9360c9015cc2d7dce301c59f2e63d77c793c655019177fd32a0","old":null,"old_sha256":"af01e951f7e4f7a3517c709839acd7768eae748523927b1c28c475b755a4f980","made_by":"painter_ef","checked_by":["horse_builder_a","root"],"class_from":"MW-CLASS-painter_ef","caption_add":"no ground mark in the game","landed_in":"0edb751"},{"tile":"AT183-1","pic":"AT183-1_W3_hold_c_reviewed","kind":"b","file":"extra/M5c/Rouge lite Game - Round 6 AT183-1_W3_hold_c_reviewed M5c no ground mark - By Code - 1671x941.webp","sha256":"b167e865c0114b00bd24fbd5c9a73e056596acf193a553d581ad935167317599","old":"extra/tell-keys/relays/Rouge lite Game - Round 6 AT183-1_W3_hold_c take 2 - By Code - 1671x941.png","old_sha256":"1e996a4b0ccd297d02dc55586d008e4d723c0fed1c0f8f258b1c8aaa96bfd035","made_by":"painter_ef","checked_by":["horse_builder_a","root"],"class_from":"MW-CLASS-painter_ef","caption_add":"no ground mark in the game","landed_in":"0edb751"},{"tile":"AT184-1","pic":"AT184-1_W1_c","kind":"b","file":"extra/M5c/Rouge lite Game - Round 6 AT184-1_W1_c M5c no ground mark - By Code - 1670x941.webp","sha256":"85f7dd297c4392eb96e944e61463c657026b31428b1d311c005bcb4ba331e919","old":"extra/tell-keys/relays/Rouge lite Game - Round 6 AT184-1_W1_c take 2 - By Code - 1670x941.png","old_sha256":"acd177dbfe10aeaa40675ed4c1d5d940dbd711a59ef3c912ff5f1c27637593eb","made_by":"painter_ef","checked_by":["horse_builder_a","root"],"class_from":"MW-CLASS-painter_ef","caption_add":"no ground mark in the game","landed_in":"0edb751"},{"tile":"AT184-1","pic":"AT184-1_W1_c_reviewed","kind":"b","file":"extra/M5c/Rouge lite Game - Round 6 AT184-1_W1_c_reviewed M5c no ground mark - By Code - 1670x941.webp","sha256":"85f7dd297c4392eb96e944e61463c657026b31428b1d311c005bcb4ba331e919","old":"extra/tell-keys/relays/Rouge lite Game - Round 6 AT184-1_W1_c take 2 - By Code - 1670x941.png","old_sha256":"acd177dbfe10aeaa40675ed4c1d5d940dbd711a59ef3c912ff5f1c27637593eb","made_by":"painter_ef","checked_by":["horse_builder_a","root"],"class_from":"MW-CLASS-painter_ef","caption_add":"no ground mark in the game","landed_in":"0edb751"},{"tile":"AT184-1","pic":"AT184-1_W2_c","kind":"b","file":"extra/M5c/Rouge lite Game - Round 6 AT184-1_W2_c M5c no ground mark - By Code - 1670x941.webp","sha256":"5d7f8fffa0f34bf555028b1fecbd966eccf874427fbca9c35b4d393f68908a06","old":null,"old_sha256":"0a2f0a045157966ecf8010cb2689a92949bfe9038aaaba2060bd2a947033882e","made_by":"painter_ef","checked_by":["horse_builder_a","root"],"class_from":"MW-CLASS-painter_ef","caption_add":"no ground mark in the game","landed_in":"0edb751"},{"tile":"AT184-1","pic":"AT184-1_W3_c","kind":"b","file":"extra/M5c/Rouge lite Game - Round 6 AT184-1_W3_c M5c no ground mark - By Code - 1670x941.webp","sha256":"400d8e7ac4128e4d9e09277793524c6d25ce4a7db5c5346e4ff45af02d03264a","old":null,"old_sha256":"317201382da7bed42886a768cd31074fae9db6d2726eb976dbb1edae8fc344e6","made_by":"painter_ef","checked_by":["horse_builder_a","root"],"class_from":"MW-CLASS-painter_ef","caption_add":"no ground mark in the game","landed_in":"0edb751"},{"tile":"AT184-1","pic":"AT184-1_W3_hold_c","kind":"b","file":"extra/M5c/Rouge lite Game - Round 6 AT184-1_W3_hold_c M5c no ground mark - By Code - 1670x941.webp","sha256":"400d8e7ac4128e4d9e09277793524c6d25ce4a7db5c5346e4ff45af02d03264a","old":null,"old_sha256":"aff5a20d7169ed86958a2037713aea4f41b22596347bb12d79d5d521054823ab","made_by":"painter_ef","checked_by":["horse_builder_a","root"],"class_from":"MW-CLASS-painter_ef","caption_add":"no ground mark in the game","landed_in":"0edb751"}]}
```

For each row, `old` is the repo file whose sha256 equals the hand-in's old picture. It is null where the old picture is only on root's disk (r6/tk/…; its sha256 is in `old_sha256`). Every `sha256` was MEASURED on the file landed in 0edb751 and equals the hand-in's.

## Review page (rr6-deploy/data6.js, window.RR6_DATA.tellKeys.tiles)

Asset to add, for root to copy: `assets6/tell/m5c/<pic>_M0.webp`, the landed file named in each row, byte for byte. Four are needed (AT183-1 W2_c_reviewed, W3_c_reviewed and W3_hold_c_reviewed, and AT184-1 W1_c_reviewed). Their total is the sum of the four landed files.

### AT183-1 extra[0]

Before:

```
{"code": "AT183-1_W2_c", "image": "assets6/tell/relays/AT183-1_W2_c.png", "name": "W2: marks laid on take 2", "comparisonOnly": true}
```

After (image is a copy of `extra/M5c/Rouge lite Game - Round 6 AT183-1_W2_c_reviewed M5c no ground mark - By Code - 1671x941.webp`, sha256 65a381623ddfebc9776247ae054b30abbfdeecb41c94149b4c702781d4cb5b40):

```
{"code": "AT183-1_W2_c_reviewed_M0", "image": "assets6/tell/m5c/AT183-1_W2_c_reviewed_M0.webp", "name": "W2: take 2, its mark left out by code (M5 c)", "captionExtra": "no ground mark in the game", "comparisonOnly": true}
```

### AT183-1 extra[1]

Before:

```
{"code": "AT183-1_W3_c", "image": "assets6/tell/relays/AT183-1_W3_c.png", "name": "W3: marks laid on take 2", "comparisonOnly": true}
```

After (image is a copy of `extra/M5c/Rouge lite Game - Round 6 AT183-1_W3_c_reviewed M5c no ground mark - By Code - 1671x941.webp`, sha256 b167e865c0114b00bd24fbd5c9a73e056596acf193a553d581ad935167317599):

```
{"code": "AT183-1_W3_c_reviewed_M0", "image": "assets6/tell/m5c/AT183-1_W3_c_reviewed_M0.webp", "name": "W3: take 2, its mark left out by code (M5 c)", "captionExtra": "no ground mark in the game", "comparisonOnly": true}
```

### AT183-1 extra[2]

Before:

```
{"code": "AT183-1_W3_hold_c", "image": "assets6/tell/relays/AT183-1_W3_hold_c.png", "name": "W3_hold: marks laid on take 2", "comparisonOnly": true}
```

After (image is a copy of `extra/M5c/Rouge lite Game - Round 6 AT183-1_W3_hold_c_reviewed M5c no ground mark - By Code - 1671x941.webp`, sha256 b167e865c0114b00bd24fbd5c9a73e056596acf193a553d581ad935167317599):

```
{"code": "AT183-1_W3_hold_c_reviewed_M0", "image": "assets6/tell/m5c/AT183-1_W3_hold_c_reviewed_M0.webp", "name": "W3_hold: take 2, its mark left out by code (M5 c)", "captionExtra": "no ground mark in the game", "comparisonOnly": true}
```

### AT184-1 extra[1]: no change

```
{"code": "AT184-1_R3_c", "image": "assets6/tell/relays/AT184-1_R3_c.png", "name": "R3: marks laid on take 2", "comparisonOnly": true}
```

UNCHANGED: not one of the 14 (old sha 9f505a83c3c4).

### AT184-1 extra[2]

Before:

```
{"code": "AT184-1_W1_c", "image": "assets6/tell/relays/AT184-1_W1_c.png", "name": "W1: marks laid on take 2", "comparisonOnly": true}
```

After (image is a copy of `extra/M5c/Rouge lite Game - Round 6 AT184-1_W1_c_reviewed M5c no ground mark - By Code - 1670x941.webp`, sha256 85f7dd297c4392eb96e944e61463c657026b31428b1d311c005bcb4ba331e919):

```
{"code": "AT184-1_W1_c_reviewed_M0", "image": "assets6/tell/m5c/AT184-1_W1_c_reviewed_M0.webp", "name": "W1: take 2, its mark left out by code (M5 c)", "captionExtra": "no ground mark in the game", "comparisonOnly": true}
```

### Both tiles: two more lines

Before: the tile object has no `captionExtra` key, and `faceLines` ends with the last "change" line of the plan.

After: the tile gains `"captionExtra": "no ground mark in the game"`, which app.js prints under the moments in the open tile. `faceLines` gains one last line, which app.js prints on the tile face:

```
{"kind": "label", "text": "No ground mark in the game: a regular's Hook (RULING-MARKS-WHO MW7). The marks once laid on these keys are left out by code (M5 c, landing 22, commit 0edb751)."}
```

AT184-1 has the same line with "a regular's Single Bolt before release" in place of "a regular's Hook".

The old relays stay in the repo (extra/tell-keys/relays/) and in assets6 as files. Only the page stops showing them, because MW7 says a panel that showed such a mark is shown again without it. Root's call whether to keep them as a link marked "before M5 c".

## Labels

MEASURED: every sha256, the equalities, the five relays and the absence of a LANDED.json entry. STATED: MW7's words and the Round 5 marks. UNKNOWN: AT184-1 R3_c's class, and how the moving preview shows these keys (I did not read it). A count is not an approval.

## Final proposed page: all three changes (root's 3:51 PM calls)

Root accepted 2a and 2b. AT184-1 R3_c stays as it is. The two Round 5 "before" frames stay, and one line is added under each.

Script: r6/kit/out/pab36/data6_final.py. It writes /dev/shm/pab36/data6.final.proposed.js. That file is data6.family.proposed.js (2b, the ten family tiles), plus the 2a change on AT183-1 and AT184-1, plus this field on each of those two tiles' `before`:

```
"pick": {"label": "Round 5 picture, kept for comparison. Its ground mark is not in the game (RULING-MARKS-WHO MW7)"}
```

app.js (line 131) prints `before.pick.label` as a line under the Round 5 frame. With no `note`, the text prints exactly as written. The `before` round, code and image are unchanged, so the Round 5 file is not touched.

Assertions in the script, all MEASURED as passing:

- Every family tile equals 2b.
- Every tellKeys tile other than the two is equal to the deployed data6.js.
- On the two tiles, only before (pick added), captionExtra, extra and faceLines differ.
- All other top-level keys are equal.
- The tile counts are unchanged.
- The JSON body round-trips byte for byte.

MEASURED:

- data6.final.proposed.js: sha256 dbe1da34a3b3b68e18efdbc8af4624eac4a42744fbdea0835cd55ea07c13dbee, 9,394,924 B.
- Deployed rr6-deploy/data6.js: sha256 1dc0de0ea4771e3b1055137602ff28e1c2e0474d918162f694517fcf05165ce6, 9,386,742 B.

The changed spans are byte offsets, [start, end), from the first to the last differing byte inside each changed tile. Between the spans, every byte is equal to the deployed file (shifted by the growth before it).

| region | tile | deployed bytes | proposed bytes |
|---|---|---|---|
| tiles | FX11-1 | [9,097, 9,870) | [9,097, 10,573) |
| tiles | FX11-2 | [19,146, 19,915) | [19,849, 21,349) |
| tiles | FX11-3 | [28,705, 29,436) | [30,139, 31,601) |
| tiles | FX11-4 | [38,743, 39,482) | [40,908, 42,378) |
| tiles | FX11-5 | [48,347, 49,122) | [51,243, 52,749) |
| tiles | FX12-1 | [99,016, 99,898) | [102,643, 104,184) |
| tiles | FX12-2 | [111,655, 112,615) | [115,941, 117,572) |
| tiles | FX12-3 | [124,286, 125,204) | [129,243, 130,822) |
| tiles | FX12-5 | [149,839, 150,548) | [155,457, 156,945) |
| tiles | FX12-6 | [162,106, 162,871) | [168,503, 169,971) |
| tellKeys.tiles | AT183-1 | [9,225,110, 9,267,654) | [9,232,210, 9,275,372) |
| tellKeys.tiles | AT184-1 | [9,267,937, 9,327,881) | [9,275,655, 9,336,063) |
