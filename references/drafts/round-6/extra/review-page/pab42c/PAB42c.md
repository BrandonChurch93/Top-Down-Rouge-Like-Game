# PAB42c: four deltas on PAB42b (root's pick 120, after PCD22b)

painter_ab, Mon Nov 30, 2026, done 6:28 PM MT (clock). No game/, no Git. A count is not an approval.

## The four deltas

1. Top line, preview clause (app.js groundLine). It now reads: "Ground marks being removed (Brandon, Nov 30; which attacks: Project Planner's ruling MW1): 22 pictures done, 107 left. On this page (Round 6): 22 done, 45 left. Moving preview: the mark being removed is no longer drawn on any of its 12 listed clip rows; 0 left. Marks that stay under the ruling (elites, bosses, lords, Shatter Shards) are still drawn." If a row is ever left, the function says "no longer drawn on D of its N listed clip rows; L left." instead. MEASURED: rendered under the DOM stand-in, it equals the line made from r6/kit/out/pab42/ground_marks.tsv.
2. UI86-1..4 plate 1 take 2 (code UI86-<n>_plate1) get evidenceOnly: true; stamps are unchanged. MEASURED in the opened view: take 3 sits under "Plates and checks", and take 2 under "Earlier takes, unscored evidence".
3. T5c source. Each of the three new order rows (AT183-1, AT184-1, AT185-1) gets a field `source`: "T5c forms and scores: r6/packets/t5c/ (scored by root, and again by painter_ab in r6/kit/out/pab43/PAB43-T5c-SCORE.md)".
   - app.js shows it on the row as " Source: ...", in a new span with class order-source and no style.
   - When a tile has such a row, the old footer reads "Source of the rows without their own: r6/tk/t5/T5_results.json". Only these three tiles have orderReadings (MEASURED), so no other tile changes.
4. AT184-1 note, measured again (r6/kit/out/pab42c/tip_m2_again.py, PAB42c-tip-m2.json). I used the PAB43 blue rule on the kept copies rr6-deploy/assets6/tell/kept/AT22-5_m1.webp and _m2.webp, inside the packet's body mask.
   - m1: 599 blue px, the largest component 406 px at x367-435, y289-314.
   - m2: 4 blue px in all, the largest component 2 px.
   - Outside the mask the snow is blue too (about 60,000 px in each picture), so the whole picture says nothing.
   - By eye on a crop of m2, there is no javelin in the hand.
   - New note: "T5c: three blind readers saw the javelin head red on W1 and W2 and blue on AT22-5 m1. By count the head is crimson on W1 and W2; ice-blue on the kept m1; on the kept m2 too few blue pixels to say (4 px). The card (TK12) asks for the crimson head of EN18-4 and for the kept m1 and m2 to be recoloured by code; that recolour is not on the page yet."

## Place order for build 18 (this replaces PAB42b section 4, items 2 to 4)

1. The same four assets as PAB42b go to rr6-deploy/assets6/shown/UI86-{1,2,3,4}_plate1_t3.webp. Each is 462,392 B, sha256 e0f8797f66674b90a6b5a908817d978369969ac2aa06073e120b92b3586d6123, from /dev/shm/pab42b/assets6/shown/.
2. rr6-deploy/data6.js is replaced whole by /dev/shm/pab42c/data6.b18c.proposed.js (9,407,093 B, sha256 bb162691ca258eaa0112efbb04f725ced5f3d78f824637b4654e8ab2c4804db6).
3. r6/kit/out/pab42c/b18c-rr6-app.js.patch (65d1d999...) is applied with `patch -p1` from the parent of rr6-deploy, onto build 17's app.js (745e92cd). It gives app.js sha256 18b4e5da91d76a4adf97b4a4ec5c86549f7ab045844f2b8be18cac2a30bd3d36 (also at /dev/shm/pab42c/app6.b18c.js).
4. r6/kit/out/pab42c/b18c-rr6-index.html.patch (273581ef...) sets data6.js?v=bb162691ca and app.js?v=18b4e5da91. It gives index.html sha256 63e4627b7aa49cebd1509d1504fc4b68319e102cfedb88535d89bfca8399f7e1.
5. The C1 text files are as in PAB42b (be32bff7).
6. Round 5, optional and root's call: b18c-rr5-app.js.patch (7db1664e...) on build 17's rr5-deploy/app.js gives 6a08e35b, with the same preview clause. It goes with /dev/shm/pab42b/data5.b18.proposed.js (2c2b32bb), which PAB42c does not change.

style.css is not changed. PAB42b's b18-* patches are replaced by these b18c-* patches; do not apply both.

## Proof (PAB42c-proof.json, MEASURED)

- Reversing the changes gives PAB42b's data deep-equal, and gives the app back exactly.
- Pictures are unchanged from PAB42b. Tiles changed: UI86-1..4 only. Tell-key tiles changed: AT183-1, AT184-1 and AT185-1 only.
- All three patches apply to fresh copies of build 17 and give the expected bytes. node --check passes on both apps.
- The page runs under the DOM stand-in (r6/kit/out/pab42b/domstub.js; node, not a browser) with 0 errors. The rendered top line equals the tsv.
- UNKNOWN: looks in a real browser.
