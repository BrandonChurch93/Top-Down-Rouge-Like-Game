# PAB42b: build 18 of the Round 6 review page

painter_ab, Mon Nov 30, 2026, finished 6:17 PM MT (clock). Made on top of PAB42; patches against build 17 (r6/state/deploy_raw_page_b17.json, whose 3,123 names equal rr6-deploy/, MEASURED; byte equality to what was deployed STATED from the mtimes). A count is not an approval. No game/, no Git, no Blender.

## 1. The top line (MEASURED, from the page run in node)

"Ground marks being removed (Brandon, Nov 30; which attacks: Project Planner's ruling MW1): 22 pictures done, 107 left. On this page (Round 6): 22 done, 45 left. Moving preview: 12 of its 12 rows draw no mark, 0 still do."

Source: r6/kit/out/pab42/ground_marks.tsv (4e61a940), edited at 6:14 PM MT; build 17's copy is in was_pab42/.

- Preview 12 done, 0 left. MEASURED by reading r6/preview/site clips.js (8b932203), clips_family.js (7ced1473) and clips_tk.js (47b4da41), all of 5:24 PM MT. AT1-1 and AT1-3 have noGroundMark. AT2-3 (lane), AT3-1 (cone) and AT22-5 (bolt before release) now have unmarked: true. In tk, the AT1-3 cone and the AT22-5 bolt have unmarked: true. That is 5 Round 5 rows, 5 Round 6 rows and 2 tk rows, as PCD19 counts them. The AT22-5 shard lines after release are still drawn. They are a land effect, not the List B row.
- Round 6 is 22 done and 45 left. That is PCD19's 18 done plus the 4 UI86 plate 1 rows, which count as done once take 3 is shown. 45 left on 17 Round 6 tiles; UI86-3 has none left. Round 5 is 0 done, 62 left (no change). Stills in all: 22 done, 107 left.

## 2. UI86 moment 6 takes and List B

- UI86-1_m6_t2, UI86-2_m6_t2 and UI86-4_m6_t2 are already on List B. MEASURED in r6/marks/out/MW-WHO-LIST-B.tsv, lines 122, 124 and 127 (row unit moment, MW1.3). I read the r6 copy, not game/. They are also in painter_ef's 111 still rows (r6/out/m5c/MW_labels/MW-LABELS-STILLS.tsv), so the earlier counts already had them in. No count changes from them.
- UI86-3_m6_t2 is not on List B. That agrees with knight_builder_a's measure. The t1 takes are not touched.
- The four plate1_t2 rows are on List B (lines 123, 125, 126 and 128). These are the 4 that become done.

## 3. What changes in the data (40 rows in PAB42b-changes.tsv)

- UI86-1 to UI86-4, extra[]: a new entry is put before the plate 1 entry. It has image assets6/shown/UI86-<n>_plate1_t3.webp, stamp "UI86-<n> plate 1, take 3, by code (P8-B1, no ground mark)", code UI86-<n>_plate1_t3 and captionExtra "no ground mark in the game", with the same name as take 2. It comes first, so it is the shown plate. The take 2 entry stays, with the same image, and only its stamp changes, to "UI86-<n> plate 1, take 2, by code (kept take; its panel 3 still shows the ground mark)".
- UI86-1, UI86-2 and UI86-4 label: "Ground mark being removed (Brandon, Nov 30). Moment 6 still shows a ground mark. Project Planner's ruling MW: this attack has none in the game. Repaint in work. Comparison plate 1 is now take 3: its panel 3 is cut by code from a take with no ground mark, words 'Full wind-up, no ground mark' (Project Planner's ruling, P8-B1). Take 2 stays beside it as a kept take and still shows the mark."
- UI86-3 label: "Moment 6 shows no ground mark. Comparison plate 1 is now take 3: its panel 3 is cut by code from a take with no ground mark, words 'Full wind-up, no ground mark' (Project Planner's ruling, P8-B1). Take 2 stays beside it as a kept take and still shows the mark. Project Planner's ruling MW: this attack has none in the game."
- The "has no mark" and "still shows" claims rest on knight_builder_a's B1 measure, not on my eye.
- The P8-A6 line goes on FX11-1 to FX11-9 and FX12-1 to FX12-6 (Round 6 faceLines label), on FX8-1 to FX8-6 (Round 5 marksWho), and in three C1 text files. Project Planner's words are kept whole, plus " (Project Planner's ruling, P8-A6.)" for house rule 21. The other wording, if root prefers it, is "...is in Project Planner's RULING-MARKS-WHO MW1..." without the suffix; I did not build that one.
- AT183-1 (tellKeys), face fault line (kind fault): "T5c: three of three blind readers place this picture after the one that follows it on the card". It is also added to orderReadings as "AT183-1 Change 2, the line packet (T5c)".
- AT184-1 (tellKeys), face note (kind label, not a bin), word for word as PAB43 (c). orderReadings: "AT184-1 Change 1, the line packet (T5c): T5c: passed 3 of 3".
- AT185-1 (tellKeys), orderReadings: "AT185-1 Change 2, the line packet (T5c): T5c: passed 3 of 3".
- Step missing notes go on the moment after the in-between, as captionExtra. These kept moments had none before.
- On AT184-1 the note sits on S2 = r5:AT22-5_m2: "T5c, in the packet W1, W2, AT22-5 m1, AT22-5 m2: 3 of 3 readers wrote that a step is missing between AT22-5 m1 and this picture. On this strip S1 stands between them; it was not in the packet. A step is missing judges nothing (Project Planner's ruling, RULINGS-7 B1)." MEASURED from the strip order: S1 does stand between them.
- On AT185-1 the note sits on S3 = r5:AT28-3_m2, with the same form for "between S2 and this picture". Nothing stands between them on the strip.
- groundMarks (from PAB42) holds the new counts.

## 4. Files root places for build 18, in this order

1. Four assets, new names; none is in build 17 (MEASURED). Each is 462,392 B, sha256 e0f8797f66674b90a6b5a908817d978369969ac2aa06073e120b92b3586d6123, staged as /dev/shm/pab42b/assets6/shown/UI86-<n>_plate1_t3.webp (copied from /dev/shm/kba_b1/ "Rouge lite Game - Round 6 UI86-<n>_plate1 take 3 - Clean - 1292x336.webp").
   - rr6-deploy/assets6/shown/UI86-1_plate1_t3.webp
   - rr6-deploy/assets6/shown/UI86-2_plate1_t3.webp
   - rr6-deploy/assets6/shown/UI86-3_plate1_t3.webp
   - rr6-deploy/assets6/shown/UI86-4_plate1_t3.webp
2. rr6-deploy/data6.js gets the whole file /dev/shm/pab42b/data6.b18.proposed.js (9,406,569 B, sha256 d9b371b4b252ce67d01b59be9061b71f38ec675ea3ea65059bed6d619c9c5edd). It is too big for a patch.
3. r6/kit/out/pab42b/b18-rr6-app.js.patch (94e35de5; byte-equal to PAB42's rr6-app.js.patch). Apply it with `patch -p1` from the folder that holds rr6-deploy/. It makes app.js 3afc3660.
4. r6/kit/out/pab42b/b18-rr6-index.html.patch (45624f79): data6.js?v=d9b371b4b2, app.js?v=3afc3660fa. It makes index.html 857e0356.
5. The C1 lines (not on the page), one text, sha256 be32bff7. These replace PAB42's three files, which were all named MARKS-WHO.txt and so broke house rule 12.
   - /dev/shm/pab42b/c1/Rouge lite Game - Round 6 C1 plate - Marks Who.txt goes to game/references/drafts/round-6/extra/C1/plate/
   - ".. C1 diagnostic - Marks Who.txt" goes to .../C1/diagnostic/
   - ".. C1 blind - Marks Who.txt" goes to .../C1/blind/
6. Round 5, only if root rebuilds it: /dev/shm/pab42b/data5.b18.proposed.js (3,227,970 B, 2c2b32bb), with PAB42's rr5-app.js.patch. Under "never change a Round 5 file" this is root's call. The Round 6 page does not need it.

style.css is not changed.

## 5. Proof run (r6/kit/out/pab42b/PAB42b-proof.json, MEASURED)

- PAB42 reruns with its own proofs true: it reverses to build 17 deep-equal, its pictures are unchanged and it leaves tellKeys alone.
- Reversing just the PAB42b changes makes both data files deep-equal to PAB42's output.
- tellKeys tiles changed: only AT183-1, AT184-1 and AT185-1. The other tellKeys keys are equal.
- Picture paths: 8,943 become 8,947. The only paths added are the four t3 webp; none is removed. No assets6/ path is missing in build 17 + staged assets.
- Both patches apply with `patch -p1` to fresh copies of build 17's app.js and index.html, and give the expected bytes.
- The page opens: patched index.html + data6.b18 + patched app.js run in node under my DOM stand-in (domstub.js, not a browser; no jsdom here), with 0 errors.
- The rendered top line equals the line made from the tsv. The counts in the data equal the tsv (Round 6 and Round 5).
- Opening each tile in the stand-in shows the following. On UI86-1 to UI86-4, the t3 and t2 plates are both in the view and the new label is on the card. On AT183-1 the fault line is on the card and in the order list. AT184-1 shows the note, the pass and the step note. AT185-1 shows the pass and the step note. FX11-1 and FX12-6 carry the attributed line.
- UNKNOWN: how it looks in a real browser, and whether the long UI86 label is clipped on the tile face.

## 6. Files

r6/kit/out/pab42b/: PAB42b.md, build_pab42b.py (579920a5), domstub.js (445e7c76), PAB42b-changes.tsv (58d8a2dc), PAB42b-proof.json, b18-rr6-app.js.patch, b18-rr6-index.html.patch, was_pab42/ (copies of PAB42 files before the rerun). Rerun PAB42 (build_pab42.py) and then PAB42b: `python3 r6/kit/out/pab42/build_pab42.py && python3 r6/kit/out/pab42b/build_pab42b.py`.
