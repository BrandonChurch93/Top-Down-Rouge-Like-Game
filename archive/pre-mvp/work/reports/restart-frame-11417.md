# Restart: a frame belongs to one ride

On trial a3ee283bd1662ef77101db977fbd28f7bca0c8e7 (tree a5055ed4dee407ac257a2aea5bda3d4364f47b7f), confirming Restart on a 50 ms frame spent two steps on the next ride before its land answered. A simultaneous tablet-to-phone resize was not necessary. This is a clock and ride-lifetime fault, not a test of how a blocked page looks.

## Cause and change

The clock checks land renewal and forms once per frame (src/app/game.ts, loop). On the first tick, afterEnd synchronously replaced the simulation and reset the scene. The rest of the old step still wrote UI facts and delivered the old scene tick. The accumulator loop admitted any non-null simulation, so two more steps crossed the reset.

In src/app/core.ts, settle still runs at runEnded. Only Restart defers afterEnd until the old step has delivered its events, including the one runEnded callback. Restart still consumes its own pending window. The frame now takes further ticks only on the simulation that owned it. No change to accumulator math, save format, replay encoder, land or layout loading, or other result routing.

## Clock reproduction and evidence

New tests/app/viewport/restart-frame-11417.test.ts uses the clock-driven game, touch events and the save test store, with a renderer stub, scene spy and controlled asset promises. Start on 1024 by 768 at 125%, pause and confirm Restart. Give the old ride 100 collected gold to distinguish its 75 kept from the new ride's own end estimate.

- 50 ms with a turn to 393 by 852, and 50 ms without a turn: before the change both delivered reset, old, fresh, fresh. Gate tick, world tick and replay steps were 2, 2, 2 despite the blocked renewal.
- 16.667 ms without a turn: reset then old, counters zero, but the fresh end estimate was 75. This catches a fix that only stops the frame loop.
- After the change all three delivered old then reset, once, with counters zero and no stale estimate. The notice still reported 75. The turn held a destination settings layout past the land answer; the other cases held renewal with forms ready. Through the drawing and clock-origin barriers the replay and state hash stayed unchanged. A subsequent 50.01 ms advanced all three counters to 3. Checks include replay seed, start, cap, empty opening inputs, later input kinds, saved start at gate zero, two rides and one Restart receipt.

## Verification

Fresh sparse T5768 checkout, Node 20.20.2, Vitest 5.1.2. One stock invocation per row, one worker, no file parallelism or FS module cache, default, JSON and as-marked reporters. No retries, skipped, pending, todo, marked or timed-out cases. Identical focus file and test names before and after. Native output seals below are SHA-256.

| Run | Files | Passed / total | Exit | Seconds | JSON |
| --- | ---: | ---: | ---: | ---: | --- |
| Focus before | 1 | 0 / 3 | 1 | 10.660 | 8b1f4ac4c7e703d58154793b3131f53f5ffc9adf76b8680dc97f4be241f79a2e |
| Focus after | 1 | 3 / 3 | 0 | 11.241 | b1df2612e6e80ce6f0dc2de930e2cf39903894765ea787febc38a6465d8bd621 |
| Controls | 8 | 68 / 68 | 0 | 28.644 | e370ae689dc07c6b6ad0e7878d5ea78dc8b52688463b0e2fc1cb1c8bf8cea979 |

Controls in argument order: tests/app/viewport/turn-restart-11292 (5), turn-result-11297 (5); tests/app/frame-clock (8), frame-cap (6), restart-begins (4), kept-notice (10), save-wiring (13); tests/sim/loop/accumulator (17). All names take the .test.ts suffix.

- Before stdout 1487 B 24c5a2df27551b598161f8f1b9471e2bd78541117e3ddc723ff60013bc82fb9e; assertion stderr 9415 B 895645a3dae06be09442adb30d117256d11d6d1d20def2eef394c9f500e25a9b.
- After stdout 1387 B 419e813c5954073205fda3b2a4cebfc874060934fe26c5bbfab46c96567ab9c4; controls stdout 11852 B 066a793aa16cd3844d647dce44e922871d229a79d9d931f3b413043e21af66ce. Both stderr empty.
- Each as-marked file 21 B 318be916033f7e81fb2cfaced6c5a7604aedb7cb08b394c2706c82e5fa19d4b1.
- tools/plan-values.mjs --check exit 0, 0.058 s, stdout 336 B 450833f39f0d81eeb97d2b0d8df4896b84e8b7823134029d8960f256021b4725, stderr empty. TypeScript 7.0.2 --noEmit --singleThreaded exit 0, 32.060 s, both streams empty.

## Change seals

Base selected 16,485 files, 353,552,433 bytes, 4,498 test files. Index stage listing SHA-256 8970221e2ef9d86944340185316952b80ad3f25727074236e8294bfca7f0be00. Installed dependencies excluding stock caches: 5,481 files and seven links.

- Core +12/-1: 301419 B fbd9002bef927ae41e76e2e14b7c29af0040e3ea867a3d52b2cac877e40b832c Git 39d699d96755d3b3fe464d005ebc755895377fe4 to 301980 B 7b5c23c6e0fb72510f35ba26c630ef9f24b636b79549d634b1d5ad9b48226982 Git 9d2721a9d5f43f16f3edbadf072720403486958a.
- New test +250/-0: 10899 B de826ab781b61973c8fbbe575e54f885043e863e67e6b1a749d7f62200b092b7 Git 0437d52f34ef3b4e891a620d8abcc7d5b687cc8c.

Targeted tests only. No browser, build, physical timing, visual quality or full-suite claim. The separate blocked warm-return behavior is outside this change.
