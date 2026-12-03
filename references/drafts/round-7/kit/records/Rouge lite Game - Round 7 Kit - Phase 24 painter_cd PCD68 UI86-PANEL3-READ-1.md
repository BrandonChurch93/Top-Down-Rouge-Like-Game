# PCD68 Job 3 | UI86 shown plate 1 take 3, panel 3 only

MEASURED: opened and decoded all four shown plate files locally. They are byte-identical, 462392 B each, 1292 × 336 RGB, SHA-256 e0f8797f66674b90a6b5a908817d978369969ac2aa06073e120b92b3586d6123. This is one shared picture shown at four paths, not four separate visual findings. The local page manifest rr6-deploy/data6.js:1 is 9407201 B, SHA-256 c8dd8b83b3f0270b6308df3af9c8e8731080698782d847d0b3899445e19f7c01, stamped Nov 30, 2026, 7:33 PM MT.

| Phase 24 owner / alias | Local page selector (zero-based) | Shown path relative to rr6-deploy |
|---|---|---|
| 49 / 72 | tiles[472].extra[2] | assets6/shown/UI86-1_plate1_t3.webp |
| 51 / 73 | tiles[473].extra[2] | assets6/shown/UI86-2_plate1_t3.webp |
| 52 / 74 | tiles[474].extra[2] | assets6/shown/UI86-3_plate1_t3.webp |
| 54 / 75 | tiles[475].extra[2] | assets6/shown/UI86-4_plate1_t3.webp |

## Caption, letter for letter

STATED by eye, corroborated by OCR of the heading and caption box on each of the four files:

```text
3. Real hound
Full wind-up, no ground mark
```

MEASURED code/record: /dev/shm/kba_b1/Rouge lite Game - Round 6 UI86-3_plate1 take 3 - Clean - 1292x336.json:45–46 and its three corresponding UI86-1/2/4 records give previous caption Full warning and replacement caption Full wind-up, no ground mark. r6/marks/briefs/nov30_part8/replies/REPLY_kba_1.txt:6 orders that replacement and no other words. The page-label code repeats the phrase in r6/kit/out/pab42b/build_pab42b.py:46–47 and rr6-deploy/data6.js:1, tiles[472–475].faceLines[22,28,26,28] respectively. The separate web figure caption at extra[2].captionExtra is `no ground mark in the game` on all four; rr6-deploy/app.js:215 appends it. It is not lettering in the plate. The original drawing script for the raster caption was not located; the exact baked words are independently readable in the files named above.

## Five checks against the frozen entry test

The four Fae Glamour entries at f0b70ae6782ebb6bcd7849d721c440800853ef9c (ROUND6-ENTRIES data indices 253, 261, 269, 277) all require the same final beat: copy absent and full wind-up at new feet, shadow under the real body, no lane; step 0.22 s, full 0.72 s wind-up. The five lines below apply to each of the four panel 3s and consequently to their four aliases.

| Check | Panel 3 read for UI86-1 / UI86-2 / UI86-3 / UI86-4 |
|---|---|
| Copy absent | **Not ticked.** STATED: the large hound is surrounded by three smaller full hound forms and one cut off at the bottom; the crop does not identify their roles. The KBA records at line 43 state that a pale hound-shaped silhouette to the right of the native crop is excluded. Its exclusion from this crop is not proof that the copy was gone from the full step, or that any of the smaller forms is or is not the designated copy. UNKNOWN for the literal copy-absent test. |
| Real hound at its new feet | **Real hound visible; new position not ticked.** STATED: a large articulated Gloam Hound stands in the foreground. The working order calls these its new feet; no before/after foot placement or transition can be established from panel 3 alone. UNKNOWN whether the still depicts the first key after relocation. |
| Shadow under the real body | **Ticked visually.** STATED: a dark contact shadow reads directly under the main hound's body and feet. This is a local visual finding, not a reading of moving shadows. |
| No lane | **Ticked visually, within panel 3.** STATED: no ground lane, rim or strip is visible around the large hound or elsewhere in this crop. MEASURED: zero exact CD2449 and zero exact E63962 pixels in the panel image. Exact palette counts support, but do not replace, the visual read. |
| Caption gives the 0.22 s step and full 0.72 s wind-up | **Not ticked.** The raster caption says Full wind-up but supplies neither time and does not mention the step. The visible caption does match the exact short copy ordered by LR474 (1); the numeric times are in the entry test, not the plate. Actual timing is UNKNOWN from a still. |

MEASURED crop binding: all four panel image rectangles [866,74,1292,336) match pixel for pixel when rebuilt in memory from r6/clean/UI86-3_m6_t2.webp (536110 B, SHA-256 3b1a0e6dfe1a5bad51333d146d0d67fd0be41a8dd4773edac0fa2b13ca75aed3), crop [355,685,675,882), as named in each KBA record at lines 22–44. The 426 × 262 panel RGB SHA-256 is a3f2e67ef755ba57b40c2b87e01691ee7351aab84a98410a630a20d75de57190. No full frame or earlier panel was visually assessed and no current hosted state is asserted. No bin, asset, caption or deployment changed; root decides.
