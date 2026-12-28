# Retry save: wait for the checkpoint

H7 (game-plan/GAME-PLAN-exact-rules.md:131), alongside G6:103 and H6:129. A probe can succeed even when the checkpoint cannot be saved. Retry now leaves `cannotSave` in place through the commit, including the alternate slot's readback. A successful probe and complete commit recover even when nothing needed writing. Ordinary commits still require a write to recover. Claim loss still takes precedence.

Measured on d28f3c52 plus the new tests, then with the fix, in tests/app/save/retry-why.test.ts alone: 12 passed and one failed, then 13 passed. Before the fix the status was `saved` at all three waits: a write about to reject, the next write and its readback. Afterward each gave `cannotSave`. Rejection kept the starting ride. The successful retry reopened at the new checkpoint. The store was in memory; this does not establish a visible flash.

By inspection only: a hiding during the write can leave a newer checkpoint pending without queuing another commit (`leave`). A probed Retry will not claim recovery with that or other dirty state outstanding. This test does not interleave a second checkpoint or exercise a real browser hiding.
