# Tablet turns: when the old picture must go

One stock selection on the unmodified runtime at e71a5af83b21346c56ac2b0ba81e7ff2e577a8f8: **RED, 5 passed and 1 failed**. The failure was at first settlement, not an observed stale picture. No repeat, combined branch run, build, type check or browser test.

## What happened

- Normal failed at the original line 261. After reaching G697 and then awaiting draw, the app still reported zero turns and level_up, not one turn and pause. It never reached the normal reverse-turn assertion. This is not evidence of a cache defect.
- Controller passed during the outward turn. Takeover, loss, fault and destroy passed during the return turn. Each return case reached Pause at G697, lifted at G706 and observed the frozen return at G709. These five are pre-change guard rails. The base has no turn texture to release; passing does not prove release by a future implementation.
- The takeover case also passed its negative check. With the real second save page now the writer and the painter showing read-only Pause, a separate Pixi sprite borrowing a texture identified with the earlier writable Pause still showed Resume enabled and no Take over in the observer. The same direct-page assertion rejected that sprite. This checks the observer, not an injected failure in the game.

## Why the first case is different

The first case advanced the clock synchronously from G685 through G697. A change of family starts layout requests at resize (src/app/core.ts:4210–4221); while the files are coming the relay defers settlement to another step (3302–3311). The loader registers requests with the game (src/app/forms.ts:159–195, src/app/game.ts:362). Waiting at G697 for those requests does not itself step the relay. The cold-load explanation is consistent with the first failure and later passes, not a separate measured cause.

The only post-run test edit adds five lines before reach(696): wait via game.draw() after checking the first G685 presentation, then check G685, frozen state, unchanged turn count and the same picture again. Draw drains pending requests without advancing the clock (src/app/game.ts:3632–3652). No change to the onset, G697 deadline, reverse turn or negative witness. **That edit is unrun.** The normal control also requires actual capture on both turns, including the same Pause through G720 and release by G721. This is expected to distinguish a holding implementation from the base, but the original failure came earlier.

## Scope of the evidence

The test follows the earned paid hand in tablet-resume-10874: clock drive, 1024 × 768 coarse touch, DPR 1, 125% text, T621/G642, Reroll G649–650, left card down G684 then resize with no intervening step. It changes the window, not the canvas backing store. The mocked renderer resizes the backing only on the app's request. It tracks offscreen captures separately from onscreen submits and follows visible Pixi children and texture identity rather than assuming that painter.show was presented.

Controller Lost uses the core's signal and dismissal, not physical unplugging. Takeover uses two real saves on the in-memory browser and checks disabled Resume and Restart, live Leave and Take over on the same Pause. WebGL events reach the real context watch. A throwing disconnect event exercises the app's catch and fault plate. Destroy checks renderer shutdown without another submit. The world asset door, scene, painter and GPU are stand-ins. This does not measure pixels, floor art, physical device behavior or GPU memory.

## Receipts

Fresh dedicated x64 Linux, T5768 selection 16,464 files / 353,280,476 bytes, 14 public files. Pre/post seals identical except for the explicitly allowed untracked test outside the base index. Node 20.20.2, npm 10.8.2, npm ci exit 0 with the Vitest 5.1.2 engine warning. Stock serial command on tests/app/tablet-turn-invalidation-11180.test.ts only, exit 1 in 30,753 ms. Native JSON verified one file and six exact names, zero pending or todo; as-marked empty. No timeout. Stderr contains the normal assertion failure.

| SHA-256 input or output | Digest |
| --- | --- |
| Executed test | 3c79d88a5a5e35ff69f644fde82d2d62aadd18d31dde3ea09b607443b6ac31a6 |
| Test after readiness edit | dde57d07e63ef536093c13be13ae530ead424317f5ea62304fdf824a374210f4 |
| Pre/post seal output | 6fa3799faa8dc4fffe9f7dca7917bd708066186a51fa94210cb0568845ebf47a |
| Stdout | dfaec116d7f4cead29d035632379bbe82852e57a245d05fd0d8cc405a78ffcf7 |
| Stderr | 9ee604df4050db13681e1985ba145d53b3c889f1b9ca5aa7422088954793620b |
| Native JSON | 72ede8ba1bd3fb09959de25561e9fc05bd50655f0637869a3d399333522d7c96 |
| As-marked JSON | 318be916033f7e81fb2cfaced6c5a7604aedb7cb08b394c2706c82e5fa19d4b1 |
