# PAB42d: one sentence on PAB42c (root's pick 122)

painter_ab, built 6:44 PM MT Mon Nov 30, 2026 (clock). Second hand: painter_cd reads this as PCD22d.

## The one change (MEASURED)

The last sentence of the top line, in app.js groundLine:

- old: "Marks that stay under the ruling (elites, bosses, lords, Shatter Shards) are still drawn."
- new: "Marks that stay under Project Planner's ruling (RULING-MARKS-WHO) are still drawn."

In the JS the string is now in double quotes, because the sentence holds an apostrophe.

Where the sentence is made:
- It is made only in app.js: line 42 of the Round 6 app and line 963 of the Round 5 app (optional).
- The old sentence occurs 0 times in data6 (bb162691) and 0 times in style.css. So data6 is not changed and stays /dev/shm/pab42c/data6.b18c.proposed.js.
- In index.html only the app.js cache key changes, from 18b4e5da91 to d6a4b648fa. The data6 key stays bb162691ca.

## New files

| file | sha256 | bytes |
|---|---|---|
| data6.js (unchanged from PAB42c) /dev/shm/pab42c/data6.b18c.proposed.js | bb162691ca258eaa0112efbb04f725ced5f3d78f824637b4654e8ab2c4804db6 | 9,407,093 |
| app.js (Round 6) /dev/shm/pab42d/app6.b18d.js | d6a4b648fafcd0b8bd8d5c44b2168611eb046ed3cf4d978a6a2fe5016de093de | 16,426 |
| index.html (after the patch) | b3f1d8f4e71bc2cafbd9c3b1916f9b0ca8349761922fede5ef472f743007c6be | |
| app.js (Round 5, optional) /dev/shm/pab42d/app5.b18d.js | bccf7c16cd34a9f747a619dad15d5470efde1c1d3c4990ed386fdb80584157c3 | 69,209 |

Patches against build 17. They replace the b18c set (and the b18 set); apply one set only.

| patch | sha256 (first 8) |
|---|---|
| b18d-rr6-app.js.patch | 001ec546 |
| b18d-rr6-index.html.patch | 12143fe7 |
| b18d-rr5-app.js.patch (optional) | 593fc1d5 |

## Place order (in full)

1. Copy four assets, each e0f8797f66674b90a6b5a908817d978369969ac2aa06073e120b92b3586d6123 (462,392 B), from /dev/shm/pab42b/assets6/shown/UI86-{1,2,3,4}_plate1_t3.webp to rr6-deploy/assets6/shown/ under the same names.
2. /dev/shm/pab42c/data6.b18c.proposed.js (bb162691) replaces rr6-deploy/data6.js whole.
3. Apply r6/kit/out/pab42d/b18d-rr6-app.js.patch to build 17's app.js with `patch -p1`, from the parent of rr6-deploy. The result is d6a4b648.
4. Apply r6/kit/out/pab42d/b18d-rr6-index.html.patch the same way. The result is b3f1d8f4.
5. The C1 text files as in PAB42b (be32bff7).
6. Optional, root's call (Round 5): b18d-rr5-app.js.patch, plus /dev/shm/pab42b/data5.b18.proposed.js (2c2b32bb).

style.css is not changed. Do not apply the b18 or b18c patches as well.

## Proof (PAB42d-proof.json, MEASURED)

- app6 against PAB42c's app6.b18c.js: the line count is the same and 1 line changed (line 42). The change is only the sentence, and it reverses exactly.
- app5: the same, at line 963.
- node --check passes on both.
- I rebuilt PAB42c's index.html from build 17 and got 63e4627b, which matches PAB42c. From it to the new index.html the only change is the app.js cache key.
- Between the b18c and b18d patch sets, only these lines differ:
  - the sentence line in each app patch;
  - the app.js script line in the index patch.
- All three patches apply to fresh copies of build 17 and give the bytes above.
- Under the DOM stand-in (r6/kit/out/pab42b/domstub.js), with data6 bb162691, the page has 0 errors.
- The top line is PAB42c's top line with only the sentence replaced. It reads: "Ground marks being removed (Brandon, Nov 30; which attacks: Project Planner's ruling MW1): 22 pictures done, 107 left. On this page (Round 6): 22 done, 45 left. Moving preview: the mark being removed is no longer drawn on any of its 12 listed clip rows; 0 left. Marks that stay under Project Planner's ruling (RULING-MARKS-WHO) are still drawn."
- UNKNOWN: how it looks in a real browser.

## Files

build_pab42d.py, PAB42d-proof.json, b18d-rr6-app.js.patch, b18d-rr6-index.html.patch, b18d-rr5-app.js.patch, and this file. Big files: /dev/shm/pab42d/ (app6.b18d.js, app5.b18d.js, apply_test/).
