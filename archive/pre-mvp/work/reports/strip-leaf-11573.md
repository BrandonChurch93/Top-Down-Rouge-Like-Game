# Strip geometry: restore the boot script boundary · 11573

The stock boot test failed because the strip's runtime import of wholeBox brought the screens script and its dependencies back into the strip. Removing that import and keeping the same edge calculation private to the strip restored the boundary. The Level Up clearance condition and the box passed to the face reader are unchanged.

## Reproduction and repair

MEASURED on a fresh Boot10807 selection of a83ac1913eeb1b878561d59b31180264da186c5f (tree e9c7c9c65fc23e450a3e6573ff1830e35efc0dc2, sole parent b55dc7d498c7019df73fcbbb6bd3826481cfa210). The untouched scripts test passed 12 of 13. At tests/page/boot-mark-scripts.test.ts:340:62, strip~game-CEjVt8Ch.js had 24 disallowed reachable chunks, starting with screens~game-Dq4H85yb.js. Both the per-script and early static closure ceilings of 1,000,000 bytes already passed. The next two files were gated off until green.

The production grouping in pipeline/art/boot-list.mjs places strip-words.ts separately from other UI code. Although whole-px.ts itself only computes geometry, importing it at runtime crossed that grouping. No existing strip primitive applied the same four-edge rule. The repair removes one value import and mirrors the two constants and private function beside tailRow. Only JSON value imports and erased type imports remain. The caller, plate eligibility checks, tail clearance, expansion, BUY centering and other reward text work are untouched. No configuration, grouping, metadata, test, or budget changes.

## Equivalence

MEASURED: extracted the LEAST_PX declaration, whole declaration and wholeBox function (without export or surrounding comments) from the painter helper and the repaired strip, joined with LF. Both were byte-identical, 522 bytes, SHA256 f127e691facde60fa92a226fadf4359251aca56cad195f2875c369e522938015. The function returns nonfinite input unchanged. For finite input it rounds x, y, x + width and y + height independently with Math.round(v) + 0, subtracts the rounded near edges from the rounded far edges, and clamps each dimension to at least one pixel. It returns the original rectangle when all four comparisons match.

MEASURED with pinned Node, erasing only the two type annotation forms from the extracted declarations. For each x, y, width and height independently, used the same 28 values:

```
-Number.MAX_VALUE, -123.75, -3.5, -1.6, -1, -.75, -.5000000000000001,
-.5, -.49, -Number.MIN_VALUE, -0, 0, Number.MIN_VALUE, .1, .49, .5,
.51, .75, 1, 1.25, 1.5, 2, 4.625, 123.25, Number.MAX_VALUE, NaN, Infinity, -Infinity
```

All 614,656 frozen rectangles agreed field by field using Object.is and on reuse of the original object. There were 224,355 original-object returns and 389,664 results with at least one dimension equal to 1 (counts can overlap). Examples in x, y, width, height order:

- (0.49, −0.75, 1.49, 0) → (0, −1, 2, 1). Rounding width alone would incorrectly give 1.
- (−0.5, −3.5, 1.75, 0.125) → (+0, −3, 1, 1). Half ties round upward.
- (−1.51, 0.5, −2, 1) → (−2, 1, 1, 1). Negative extent clamps to one.
- (−0, 0, 1, 2) is returned by identity, including its original negative zero.

## Verification

MEASURED with Node 20.20.2, npm 10.8.2 and Vitest 5.1.2, serial stock commands with clean homes. Install passed with the known Vitest engine warning. The unchanged native file and full case names matched source declarations, with zero marked, skipped or todo cases. After the repair all 79 BOOT cases passed, including the static graph traversal and the same byte ceilings. Green stderr was empty throughout.

| Selection | Result | Elapsed ms | Native JSON SHA256 |
| --- | --- | ---: | --- |
| boot-mark-scripts on base | 12/13, exit 1 | 5019 | dc77b434d4018cebeb97ae5d45e7b174b8ea8b3f6a8327f2799f7a720c1c75e9 |
| boot-mark-scripts on repair | 13/13, exit 0 | 4967 | 7bb0064f480f4d91bcc1110af2c12028b9f43f644088fabd4a47a21127c943ff |
| boot-mark + boot-mark-words | 27/27 + 39/39, exit 0 | 1583 | 58f6aa27c5d80cb9b42b6a12d7f3dd329841f6afb522267db55985b165ac7bfe |

The unchanged script test checks the strip is counted by bytes in the first list, reachable from the game through screens but not from the early entry, depends on data and no other non-runtime code, and screens do not reach the game. Plan values check exited 0 in 61 ms with 336 stdout bytes (SHA256 450833f39f0d81eeb97d2b0d8df4896b84e8b7823134029d8960f256021b4725). TypeScript 7.0.2 --noEmit --singleThreaded exited 0 in 35,463 ms, both streams empty.

## Scope and limits

This changes only the module boundary of a rendering calculation. No rules, timings, input, seed, replay format, save data or migration change is expected; no saved run or replay was exercised here. Future changes to whole-px.ts must keep the local mirror in sync. UI3-1 was checked against the approved Git and byte pins as context, not a visual comparison. UNKNOWN here: rendered equivalence on devices, native strip checks and browser startup. No visual score, full suite or delivery claim.
