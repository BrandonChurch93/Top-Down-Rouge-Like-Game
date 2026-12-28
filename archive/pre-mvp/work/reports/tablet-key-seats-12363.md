# First-hand tablet seats after steering — Y12363

The same 12 cases went from 6 passing to 12 passing. The six failures were presentation failures at 100% and 150%, not extra purchases. The frozen 125% file passed on both sides of this comparison. The final candidate passed 175 distinct cases in 24 files.

## Baseline and history

Base: trial/phase2-12333, 45544b35b03c6d8b8af4104e3eca054075014492, tree 48d27617ab25228d4778fca951da2fde9e0218af. The audit was a fresh private copy with the verified Y12312 first-hand change integrated in Y12341. Input hand-marginalia.ts blob b9460d905eb9f91cfb331427176defa517843e3d became 5d28409fece6c395dab1376e8c31a11f10719290 (81925 B, SHA256 e965511f7678883b586367615e7417097c25ecb0b814f75cfa173b38f1d3f995). No change to second-hand policy.

Y12341 stock → audit: frozen 125% regular and variable 0/2 → 2/2, native JSON SHA256 0eafba7591c52bc3cda207a435a4b9c9d9bce70577bc03ab4ce3797370f6aa19 → 75579b5a27b1eec706f7235c47c67481e55fe33feb7bf89a84f39f75b55ddd91. Original differential 3/9 → 8/9 mistook the stationary face plus copy at step 8 for two flights. Refined differential 4/9 → 9/9 characterized a wrong destination and missing seat as expected. Both remain separate historical evidence, not candidate tests or part of the passing total.

## Strict comparison

The preliminary six-case 100/150 audit was 0/6 (JSON 385c0f5fa2a9a3ba38853f3c2abc476830bc1d63223554f48ef1fa53ce5094bf). A separate expanded probe added 125% and three touch-only controls before production edits. Identical expanded file and names on both sides, native JSON SHA256:

- RED rc 1, 6 passed / 6 failed: cc1439515c0d845eb64b512772d6a35d1ade98493037e5b05343e673a41d1168.
- GREEN rc 0, 12 passed: f7857b9eb7d6913c67bc1baf761ef0d1dec89f57c461748894e7d680864275a3.
- Frozen Y12306 in this comparison: 2/2 → 2/2, 299eff2a0f2f5e1636bcf747bd7708aecd70ef14b8f834bbfc1c2802f9039551 → 6b8f0e6f26e4559e8f6531bf366b875973e0d21593a40c1e6a3b0371832ffcb7.

| Text | Tap, tool read, paid row read, touch-only (RED → GREEN) | First-rest New | Paid-rest New | Choice on audit |
| --- | --- | --- | --- | --- |
| 100% | fail/fail/fail/pass → all pass | 6 → 3 | 3 → 3 | Rack wrong or absent 153/153 submissions. Step 8 overlaps; 9–22 wrong path toward [239.5,221,50,50], step 23 no seat. |
| 125% | pass/pass/pass/pass → all pass | 3 → 3 | 3 → 3 | Correct flight and seat retained. |
| 150% | fail/fail/fail/pass → all pass | 8 → 4 | 4 → 4 | Three rows and a separate detail face. Both Bulwark portraits fade in place; no moving or seated copy at 8–23. |

Each failing tap had 54 duplicate-label submissions from entrance 24 through pre-press rest. The read cases failed accumulated pre-read presentation checks (lines 356 and 379), not the unspent checks. At each size a real long press through threshold plus three frames opens Reroll detail or paid card 0 detail. Release and four further frames return to rest without another action, charge, build change or lesson credit. The probe stops inspecting standard ink before detail opens.

At 1024×768 DPR1, KeyA down/up on the riding HUD at G=T300, no intervening touch, Reroll down G671, release G686, exactly one spend 1→0, paid row 0 pick G710. All 153 tap submissions per size checked; no second New inside a face, one rim New per exposed fresh face including the 150% pane. Both six-slot rows have x = 10 + 48j, j = 0…5, y = 104 or 154, size 44×44, full opacity and unclipped, with the sword at [14,108,36,36]. Hit and drawn rectangles and timing matched between runs.

All 24 choice steps observed. The source [38,y,88,84] has y = 347.5 / 342.5 / 305 respectively. At 150% the pane [533,340,88,84] stays put, never the launch point. Portraits fade in place; one additional bright copy follows smoothstep from the row at 8 through 22 and seats at [62,108,36,36] at 23. No early grant or rank. First HUD G711/T622 matches that seat, exactly one Iron Bulwark rank 1 in weapon slot 2, one pick and no other spend. Only FIRST_CARD shown and persisted on this mixed path, no submitted pair. Touch-only direct row picks without KeyA had identical logged subsets across audit and candidate at all three sizes; their own submitted lesson policy applies.

## Production boundary

The steering proof retains size, layout, window, state, input, surface and loss identity. Only a submitted opening can carry a fresh enabled Reroll into a matching spend and independently submitted row tap. At 100% a freshly rebound matching layout replaces the sample strip and any single matching legacy copy together with bound HUD slots and the normal pick cue. At 150% the open first row and its pane share an ID, not a launch point. The separate bay path has no general mixed fallback or observer retirement. Invalid ownership returns no replacement. No timing, plan values, gameplay, input handling in the host, sizing or touch-only rule edits.

Only host hunk, src/app/game.ts:1886–87, original 294074 B blob f93ddfeebc271dbbea7c9ea4a23190bce1bf88e9. Fitted remains first.

```diff
-    const mixed = !fitted && supported && (pct === 100 || pct === 125) && tabletCommand().mixed
-      ? margin.liveChoice(laid, supported, keyOf, composePage) : null;
+    const mixed = !fitted && supported && (pct === 100 || pct === 125 || pct === 150) && tabletCommand().mixed
+      ? pct === 150 ? margin.bayChoice(laid, supported, keyOf, composePage)
+        : margin.liveChoice(laid, supported, keyOf, composePage) : null;
```

Candidate pins (bytes, SHA256, Git blob):

- src/app/game.ts: 294167, 837ad7eb2d9cb5c1bbc974e0ad41b9f012d621edf58ba4a98d4ff8806dd7687d, 5aec8897dedd8a2717d34b757ecba7aa17738c3d.
- src/app/hand-marginalia.ts: 84156, 1f07c22bac537d45a08177d7495a3c92237ea59b13a40a58c6709ed7b4784ac1, 22b08dda1ec6ca8942f647b924a4e88f07be143f. +49/−19 vs audit, +87/−23 vs stock.
- tests/app/tablet-key-seats-12363.test.ts: 23173, d54e0bf5b5e149da2e7b8dc259d05c39a3a66a0f54a839139bfb24583d7524d3, f82419bacac9d83aad6441ba3f7a0302d089c4ca.
- tests/app/tablet-key-redraw-12306.test.ts: 20318, 0c8932187d573f5d9ecc34c00c57fe9ff5dedb91ee01f7d4b7f0c432583aa8cf, 35a998651671baa10f20ca83a658830e8717efea.

## Verification and limits

PLAN --check rc 0, 336 B stdout SHA256 450833f39f0d81eeb97d2b0d8df4896b84e8b7823134029d8960f256021b4725, empty stderr. TYPE --noEmit --singleThreaded rc 0, both streams empty. Serial stock runs, no skips, todo or marked cases.

- X1/X2/C11/C12/C13/H8/H6/HM: 6/16/8/9/18/4/36/9 respectively, 106 in 18 files. Same sorted names SHA256 3901e6c879b084d36397af660e3327a591e405ab33a224615d4ec8f742b9458f.
- Adjacent: tablet-reroll-11695 3, hand-marginalia-stage 27, hand-bay-route-stage 13, hand-bay-continuity-stage 12. All 55 passed.
- Including strict 12 and frozen 2: 175 distinct passing names, sorted ledger SHA256 05dfe9e8c5f192cee293274278989667c5c2712a0ee23eaff38168e9f71f1211.

Submitted compositions with synthetic host events, not browser trust, GPU pixels, physical touch or a full suite. The new mixed probe does not establish G301 steering, immediate release timing, pane taps, other paid rows, arbitrary refits or other devices. Variable frames are covered here only by the frozen 125% test.
