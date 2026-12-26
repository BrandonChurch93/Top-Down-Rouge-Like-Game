# Tablet Bay submission proof · 12301

Private check on cd6e04440bc58d2491eb27f455e8f776d8c7b3a1. A successful render already has two visibility checks. The cue added a third in the same call, even before testing native eligibility on fitted pages.

## Ownership

- Fitted: hand-bay-route.ts:126–144,317–336 checks the mounted frame, visit, current proof and exact page returned between visible samples. Only an accepted presentation reaches the cue.
- Ordinary: hand-bay-cue.ts:190–210 observes hand-submit.ts:203–212. It requires before, identical draw and after; the original submitter still owns synchronous credit. Neither owner changed.
- Choice: reuse only that immediate visibility result. At acceptance (hand-bay-cue.ts:170–187) still require source, current frame, same mounted frame/page, no stale flag and eligibility. Held input and page stamp checks stay intact. Down uses live visibility again; the fitted input gate remains independent. No visibility cache, deferred credit or new input owner.

## Evidence

- A, unchanged hand-bay-continuity-stage: Y12287 original receipt (not rerun) 5 passed, 7 failed at 393 (three), 669, 735, 935 and 1058. Actual [true,true,true], expected [true,true]. Stock file SHA256 6f116de1fd0b4c43f4653fecec4aa066ec37290f5c39710db304218b2c1115ab.
- Y12293: TYPE and A/B passed; the first new fixture failed 4/8 at down. It treated the 2048×1536 DPR2 reference as eligible. Ordinary showed no cue probe and fitted showed only its landing probe in visible and late-hidden cases. This was a test error, not a reason to broaden eligibility.
- C, tablet-cue-surface-12292: earned hand, ordinary and fitted, eligible 1024×768 DPR1 zero insets plus explicit ineligible DPR2 controls. Each covers visible, lost during render, hidden before down and stale before down. Before patch: 7 pass, 9 fail at line 101 solely with [true,'render',true,true] instead of [true,'render',true] (both DPR1 owners and fitted DPR2 except loss). All lost renders and ordinary DPR2 passed. No retry.
- After patch: plan-values --check and TypeScript 7.0.2 --noEmit --singleThreaded passed. Serial stock A 12/12, B tablet-bay-cue-11306 15/15, C 16/16. Zero skips, todos or marked cases. C bytes and order identical before/after; A order matches original. No old test edited.
- C checks exact submission and down observations, no pick on down. A covers reads and fresh confirmations; B checks the selected pick and cue or reduced-motion light, with pause and no pick on turn. No change to simulation, data, replay or ride logic. No RIDE run, browser, device, visual, full-suite or acceptance claim.

SHA256 of relative path, space, fullName, LF in native order:

- A: bf87f547ff7ce3a1bab24a6c7a1ded07050dd166b170116e2569c632a3a18065
- B: 51edc5cab49dcb43332f4e21d2b38b4e11b1c91411a2b378a57a6f8c556dd597
- C: 163585af7a8ab1446369639c3d071c598e3d6d091139851e6a7c056c695b23c2
- All 43 after patch, byte sorted: ff7b21f50dfb345a2d7560db4e5bb2b363944de708cdde522c4acd90cf120394
