# Second-thumb aim across changes of backing scale

## Finding

Addendum 064 rules 2, 5 and 7 require a bearing from the landing point, no aim before leaving the dead zone, retention on returning inside, and a ring and knob under the thumb. LR515(h) freezes play through the 200 ms rest. A second resize starts a fresh rest. It does not itself move a finger.

From Title → Ride on the default coarse 1024×768 iPad layout at DPR 1 with zero insets, steer right and land aim at (960,384). Change to DPR 1.125 at unchanged CSS size. Three held frames later, move the second thumb one CSS pixel left to (959,384). Before thaw, resize to 1000×768 at DPR 1. Through the next 12 gates, gameplay tick, rider position and health, attack number and old window identity stay fixed. No Pause is due.

Before repair the intermediate backing point (1078.875,432) was compared with the old anchor (960,384). Instead of a neutral one-pixel move the game recorded a face at gate 38 with grid bearing (927,374). At G51/T36 the rider still told right and down, and the rim-limited knob stood at (971.71875,388.731861). Moving before the first ownership reading gave the same fault at G46/T34. With a single scale change and no move, the aim stayed neutral but both circles remained at (960,384) instead of (1080,432).

## Repair and scope

- In src/app/game.ts measure each live aim point directly on the target canvas, not the held picture. Convert the point and target dead-zone radius into the last fitted backing's units. Multiple intermediate targets refer to the same source. The CSS canvas follows the page at backing size divided by device scale.
- In src/app/inputs/touch.ts keep a waiting aim candidate's current point in the same units. At settled fit convert the anchor and current point together exactly once, including a waiting point eligible to aim. Do not replay a move or recompute direction. The riding trail remains separate. A turn that requests Pause still retires contacts.
- No change to mouse handling, steering, thresholds, priority, clocks, simulation, replay format, existing tests or the wire. The mouse independently retains client position and reprojects on canvas resize. No inference of physical device behavior from these app tests.

After repair the round trip and queued route show (959,384), neutral with no face record. The single-scale case shows (1078.875,432) with anchor (1080,432). A stationary thumb stays neutral there. A move to x958 remains inside; x940 gives the first left direction. A previous left direction survives reentry. The diagonal gives (−0.8,0.6). The committed Greatsword attack retains [0,0]; the next opens at π. The tests also cover two settled fits, unchanged DPR, release, cancel, a large turn to Pause, independent ownership on lift and rightward steering.

## Separate steering finding

The first test input used x170→248 at y620. Its exact file (SHA256 5baa1c026580c7b7be6d99bcfb8adc8bed2605bed9d189ef1868cc4e8ba81c23) and failed output are preserved separately. Four routes also observed primary steering change from 1000 to 958 after fitting at DPR 1.125. The old 78 px offset divided by the new 81.45 px reach is about 0.958. This is a distinct primary-stick issue, not evidence that the rider's speed changed.

For the isolated aim test only the primary move and lift changed to x260. At sensitivity 1, 90 px exceeds all three reaches (72.4, 81.45, 70.703125) and is below all three chase distances (97.74, 109.9575, 95.44921875). No assertion changed. This version still failed seven cases solely on aim before the repair. The original x248 case must be checked separately with the primary repair; it is not claimed green here.

## Verification

Base a3ee283bd1662ef77101db977fbd28f7bca0c8e7, tree a5055ed4dee407ac257a2aea5bda3d4364f47b7f. Fresh sparse profile 16485 files, 353552433 bytes. Node 20.20.2, npm 10.8.2, pinned locks, expected Vitest 5.1.2 engine warning. Single worker, no file parallelism or filesystem module cache, default, JSON and as-marked reporters. Each selection ran once, limit 440 s. Native case names unique per file. The three new-test runs used the same eleven case names. No skipped, todo, expected or timed-out cases. Empty as-marked list throughout, SHA256 318be916033f7e81fb2cfaced6c5a7604aedb7cb08b394c2706c82e5fa19d4b1.

| Selection in order | Exit | Seconds | Pass / fail | Native JSON SHA256 |
|---|---:|---:|---:|---|
| Original x248 before | 1 | 12 | 4 / 7 | b74f9f4817a7e2234fc8d6d137f75745a0baffb36e4956adf950567c2202b76e |
| Isolated x260 before | 1 | 12 | 4 / 7 | fccbf4d0d47c3c17f883eb004101b927c009b9cc895111e7d07ab0a8ef666918 |
| Same x260 after | 0 | 13 | 11 / 0 | 111a8509f1ffb216268dfa5fb0fbd578c7141189dddcc80516cf154d59b6a811 |
| Cursor | 0 | 17 | 16 / 0 | e79a1b60e69484e2366815b667cecf52b7a6eea80f8c7772f2d87150e6aedc69 |
| Thumb | 0 | 15 | 16 / 0 | 7749971029468f3c7cde38dc1c9d55cc84bf693ff9d38204e8890cc0a2f327c1 |
| Controls | 0 | 9 | 75 / 0 | 4d950abb95e01bcae01c4c04d1e8fc8bffbc0bbc8d092b58378db2ac6b3b40e7 |

Selections under tests/app, each with suffix .test.ts:

- New: viewport/touch-scale-11414, isolated SHA256 6a05bef0218a9bf600f4f224a4674c2f258f13a105a35ab678550705e3a974dc.
- Cursor: viewport/turn-cursor-11293 (12), viewport/turn-cursor-invariants-11293 (4).
- Thumb: viewport/thumb-contact-11303 (7), viewport/turn-thumb-11303 (9).
- Controls: mouse-steer (4), pointer-upright (9), aim-knob-viewport (6), thumb-wire (56).

Plan values check exited 0 with 336 bytes, SHA256 450833f39f0d81eeb97d2b0d8df4896b84e8b7823134029d8960f256021b4725. TypeScript 7.0.2 no emit, single threaded, exited 0 in 36 s, both streams empty. Successful test and plan stderr empty.

App harness with real listeners, clock relay, rider, replay and submitted circle data; renderer, assets and browser boundaries doubled. No forced state, browser, build, full suite or pixel proof. The queued test covers a landing before its first reading, not every possible waiting-contact ordering. Fractional CSS layout offsets and page zoom on physical hardware remain unverified.
