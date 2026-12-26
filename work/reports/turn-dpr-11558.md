# Y11558 — density changes without a CSS resize

Local baseline: trial/phase2-11508 a83ac1913eeb1b878561d59b31180264da186c5f. Scope: game.ts and one new viewport regression. No existing tests, assets, rules or save code changed.

## Failure and remedy

At 1024 × 768 CSS pixels the page could keep a 1024 × 768 backing at DPR 1.125 instead of 1152 × 864. A window resize listener alone misses a change of density, and the return to 1 may not even notify a resolution query. A fixed window must not follow either change.

For page sizing, retain a resolution listener at the current DPR and replace it on change. Support a removable modern or legacy pair, ignore stale callbacks, and release on explicit sizing or destruction (also the failed-ready path). With no matchMedia, use maxTouchPoints for touch and the existing false motion default. Check the number before clock work, driven steps and draw; no extra frame request, media queries, inset reading or backing reset on stable frames. The actual change goes through the same page fit as resize, including the existing physical bridge, press retirement and LR515(h) policy. No second aim conversion or change to attack rules.

The first implementation deduplicated all identical sizes. It passed the 12 new tests and W but failed V1 retired card at turn-cursor-invariants-11293:147,169 (expected a pending window after text changes and same-width resize). Stopped there. Under the correction GO, only a density-originated fit can absorb one matching companion resize. Compare the exact pending target or applied window and all page values; the token expires on a stable check outside the bridge or text-size change. Ordinary same-size resize remains meaningful. A much later resize after expiration is treated as ordinary, not assumed to be the same event.

## Evidence

The unchanged 12-case test first ran on the baseline: 2 passed (fixed and explicit), 10 failed (eight stale backings including large, one absent query, one absent matchMedia exception). It then passed on both implementations. The final 1 → 1.125 → 1 path holds CSS size and maps the backing back to 1024 × 768, including a silent return during the first rest. Checks include both event orders, disposal, stable-frame counters and driven calls. In the live fixture the rider steers from (170,620) to (248,620); aim begins at (960,384). A one-pixel move during rest stays neutral. Twelve gates hold tick and position; the following step resumes with right steering and the aim disc at (959,384) times DPR. Moving to (940,384) faces left without retargeting the strike already in progress; the next attack faces left. At 1.25 the existing large-change Pause and contact retirement apply. Stock turn-primary-11423 uses x248; touch-scale-11414 uses x260. Both remained separate.

No migration or replay format change. New rides can now record the existing freeze/thaw inputs when previously the change went undetected: two pairs on a settled round trip, one on the pending return, no synthetic face in that interval. A large change can now pause. Existing saved rides and recorded inputs are not rewritten; no saved-ride reload or end-to-end replay run here. Renderer/scene and artwork are test boundaries, not real browser, GPU or device evidence.

## Local verification

Pinned Node 20.20.2, Vitest 5.1.2, serial stock runs, separate private outputs. Plan check 336 B SHA256 450833f39f0d81eeb97d2b0d8df4896b84e8b7823134029d8960f256021b4725 and full TS 7.0.2 noEmit singleThreaded (empty streams) exited zero on each implementation. The first W passed 45 and first V1 passed 15 of 16; failed results retained. Final runs all exited zero with empty stderr, no skipped, todo or marked cases. Expected file and assertion names matched; hashes below are SHA256 of native JSON and of sorted relative file + space + fullName + LF.

| Run | Passed | ms | JSON | Names |
|---|---:|---:|---|---|
| Baseline regression | 2/12 | 9315 | 56bd98234e8636bfa6d8f415cbbf7dff5888c3be98c774a98f11d769f4221fb3 | bf2b88a82d5ec271f08643a1b04fe7978c42b88ac7f2349682a098a961ceef38 |
| Final regression | 12/12 | 9489 | 18bfe1222924a3ed55e99f3c90006681a793edfcf1d99631f1b8d5f6ad1199b4 | bf2b88a82d5ec271f08643a1b04fe7978c42b88ac7f2349682a098a961ceef38 |
| W | 45/45 | 32779 | 89fb8c04bf9fd01a303876b93647fc931b8f9d933bef4893a3494f03dab70143 | fd96ff775ac11fe9f01e2bb1079492d3754a2fec68e868ee03c1345dd697eff5 |
| V1 | 16/16 | 15211 | 4e278d3ec6fd1a0d336eb3ad77a2188b59ec65d0cd46dc60edf63ae0c48676bc | 524cd999f14a6f369bd93d85f0098d852e1980c5ab67460c3f0492c4e7705161 |
| V2 | 16/16 | 13904 | 7c9ab3c8b68b1ebae278ab5c8b9465344041a387f1ce9b16ae96888bf8c925c2 | 08cdbc149c4ccb4f95946334b6b1f220a4c4a8302aee2ddfb2763253c10dfc31 |
| V3 | 26/26 | 26203 | d34ff1acd1031bae39160b1429d2deb15478711d8e4d916fd5ae3a85bf7e17a6 | 0ceb845567a871c250bf5ce1de2436082c7d73509fefbb7e0b71e82a603d71c6 |

All as-marked reports: 21 B, 318be916033f7e81fb2cfaced6c5a7604aedb7cb08b394c2706c82e5fa19d4b1. Final controls: 103 distinct in 17 files, names e750846af3030648ee8e5797a7160670c995dd2f7447d82fe30ef6823f7511d9. These are selected checks only, not a full suite or build.
