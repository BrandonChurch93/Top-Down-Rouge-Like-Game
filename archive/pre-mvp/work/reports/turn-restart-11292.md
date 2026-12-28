# Restart before a window change settles · 11292

A confirmed Restart could start a second ride with the first ride's window even after the page had resized. The new HUD looked scaled down inside the correctly sized canvas and its visible Pause control ignored the first touch. On the repaired path the start matches a fresh ride in the latest window, and one touch opens Pause and saves that second ride. No further resize is needed.

## Reproduction and evidence

The new stock Vitest test drives the real app clock, event listeners, Pause controls, confirmation, core, simulation, save logic and layout pipeline. It substitutes the page and asset/render boundaries (as in turn-exit-11212), projects submitted controls through their actual layer matrices and taps the intersection of visible ink and hit box. This measures submissions and actions, not browser pixels or device hardware.

Start a first ride with touch at 1024×768, DPR 1, Text 125. Pause, tap Restart and wait for its confirm. Three independent failures on the unmodified trial:

- Tap the enabled confirm and resize to 393×852 before the next frame.
- Resize to 393×852, let four frozen frames pass, move from Cancel to Restart with ArrowDown and confirm with Enter.
- Tap the enabled confirm, resize to 393×852 and then 852×393 before stepping. The latest event wins on the fix.

In all three cases the old run ended by Restart on the next frame, with no extra field tick. Both canvas sizes (CSS and backing) were already correct, but the new core remained at 1024×768, cap ipad (ordinary 220, event 300) rather than phone (150, 220). Upright view width/height were 20.784610/15.588457 rather than 12.225003/26.503060. The page matrix still scaled by 0.3837890625 with y offset 278.625 upright, or 0.51171875 with x offset 164 sideways. Even after another 22 frames, the first projected HUD Pause touch left the HUD up and no Pause in the replay.

On green, both early and later samples have identity matrices, no borrowed picture, and the expected phone family. The new start, cap and initial simulation view match the corresponding fresh-window values. One receipt for Restart, two rides begun in total, fresh seed, firstRun false, same level/loadout, matching charges, revive count and weapon/relic item order. No old prompt, freeze, thaw, view or Pause in the new replay before input; one Pause afterward, with the new seed, cap and Pause menu in the checkpoint. Negative controls: no resize works throughout; Enter on Cancel keeps the original ride frozen through frame 12 and applies the ordinary turn on frame 13, once.

## Repair boundary

The restart prompt is a queued input. It can end the ride while the resize relay is pending. Previously begin cleared the relay before any new view could arrive, and the old window identity retained the page's temporary physical mapping. In src/app/core.ts, only the successful Restart branch of afterEnd now calls applyWindow(relay.spec) if pending, before reading the start view and cap. The prior ride has already ended, so applyWindow returns without emitting view, thaw, pause, or a turn count. Existing begin resets the relay. Existing onRun requests and waits for the new family's forms, retires the capture, and the normal fit sees the new window identity and cancels the old mapping. No changes to input order, rest length, ordinary resize, leave, result, or begin. A settled turn needs no extra handling.

This is not a test of permanently unavailable new-family layouts, real GPU output, physical devices, other end routes, or all controller combinations. The existing failed-load/retry controls ran unchanged. No build, typecheck, browser, or full suite here.

## Inputs and checks

- Trial cc92963b210c35e3a17351b0b626ef07694c287d, tree c1c79fa7a74bee1781b47f2fcacd2bbba9d8943d, single parent eab91384cc54ffa10319c3ab81037a6267963349. Fresh T5768 selection: 16,476 tracked files, 353,446,485 bytes at baseline. Verified raw commit, full tree, index, selected files and modes, 18 final delta IDs (12 selected), 4,489 test paths. Baseline bytes rechecked after controls with archived original core and modified core separately sealed.
- Node 20.20.2, npm 10.8.2 ci (only expected Vitest 5.1.2 engine warning). Dependencies and locks unchanged: 5,481 files, 7 symlinks excluding stock caches. Only ignored node_modules, no staged changes. Vitest groups used fresh isolated homes, 1 worker, no file parallelism or FS module cache, default + JSON + as-marked reporters, nice 10, timeout 440 s.
- Core 300832 B ba22952d46237f89e41233f4e3e6a733bfa2cd10 → 301105 B b63f9840f686af73f92245e6e2205fa9f18473ad (+4 lines); core-only full-index diff 1040 B SHA256 3af79c910cf39fa5ecb4cc966ba65bc0496201827174f4c548f61b78d2a2b69d.
- Initial new-test draft r (bc70ba0a52342fc0da5f05b6967ed79e92c6bb0e): 4 failed, 1 passed. Detected bad start/fit but overestimated elapsed simulation ticks in all restart cases, including no resize (13 not ≥15). Extended observation from 15 to 22 frames without lowering the tick threshold. No production edits between r and r2.
- Final test tests/app/viewport/turn-restart-11292.test.ts: 13955 B 764e13f7ab28b4d7297435c2daf4963368583e54, SHA256 e25c6310b84607108d1262b49998262bf6180f71bdb090d5f9efee7c8e5bfe1c. Unchanged between r2 (3 failed, 2 passed on original) and g (5 passed on repair).

All 160 post-repair cases passed in 15 files. Verified native file and full assertion-name membership against the source cases. No skips, todos, timeouts or as-marked entries; all green stderr empty. Controls by group (Git blob, case count, name):

```
a b3b1d20c6317791b6c8cb78d8b0c49393bd140a3  6 turn-input-11211
a 2629b03e134bcec805f2a678f6ea70bac772a3e1  4 turn-exit-11212
b 48ea82367d3f3d62d4abf181923132ff3345333a  2 turn-retry-11220
b 2f11ecb306d4cfa6c55e739c870753e736ba5fd2  6 first-fit-11227
c 70589df43490012429860552c17a267c3edcd029  3 turn-shade-11226
d 391b14f1746eed5c396af0b59d1d9a41a97838c1  4 restart-begins
d d99c20a6cac48073bf6f2188ca57150a87e05db3  7 restart-confirm-opens-on-cancel
d 5edd3604c8c57c7e536c5654894f6e5c95eaa406 17 restart-first-chest
d 9281437a7467f585962d136f226f9ec67fa8402c  8 restart-loan-after-buy
d e60331ac9b67329e960119e904a446fd2ff815da 12 restart-uses-account
e f9a5b32fde983a8d3b36d3eb0c2f08e4fa938bad 28 pause-prompt-back-returns-to-row
e 12a75c80e0fbf7aeeda36748411ed2452c6b6ea2 10 pause-prompt-focus-kept
e 54e6a5cde3981ae9662860482f135a87c8ba1a15 40 pause-resume-clears-old-input
e c98d14385a1f49e100c3003466e73155106d57dd  8 self-pause
```

Each block below: group, exit, elapsed ms; then stdout, stderr and native JSON SHA256 in order (i = install, no JSON). Every Vitest as-marked JSON SHA256 was 318be916033f7e81fb2cfaced6c5a7604aedb7cb08b394c2706c82e5fa19d4b1.

```
i 0 2200
54733397a09314b23439867fd7994a462a01b8a4b8280d9efd8d773e58d7bdd9
8fe8a837a4eb526e676c0e492a28a1bada0bcd46a0b9b1d22b5dae1f8c34eb1c
r 1 13386
67911fcf2d073ac8405feb892b656375299212a7e09758d020867ff4f84ff7f3
021635bb021b49a24427a9a7e0c4e9080f0ff39e9b89cf0746a7bfe0c9ed3ed4
9d20d08a716fcd31304a1951edfe97e3291aff50cf1f33ed1b07ac294e17bf19
r2 1 13349
8dcf252f82bd262382c32593c3d4bde52e90e82989c92e2c15b6bf5312885cc6
ef74c25fb3b92fcb94e0ac8cfdf8a3d4dddfc88c5e7d2783bf78e4432910152b
90d6632040382be462bd9f7a3ee9c7fd821741d3f433c7eb842d22c229425236
g 0 13402
2d6cb42e409e942be494e1103f32b1345982d8b2b83665561f520afd5fc41880
e3b0c44298fc1c149afbf4c8996fb92427ae41e4649b934ca495991b7852b855
71c4881ee43e125e4faf4d1622ef348259c9a8a0343a943932a20e57bee90211
a 0 16522
09bdbd86614994661ea04ca8c239280ee38ebb0e266f318078505d6e108f5936
e3b0c44298fc1c149afbf4c8996fb92427ae41e4649b934ca495991b7852b855
89764d77fa50f1f3681d526ba3a6f95c9106892bb63367f9d432d0e81ee1adf5
b 0 13632
a895fcc3ddbc8a9d6229008b9992641068e5da8fe07b16652c899be63eebd1f2
e3b0c44298fc1c149afbf4c8996fb92427ae41e4649b934ca495991b7852b855
184f403c87eda734771e9c68187520bb5658cbf3f378969f8ef3b7476eb7c126
c 0 15007
3d1384a83f26837eadcaeb7e4b9c5839d5a9e33581986fc63c4143960cc770b2
e3b0c44298fc1c149afbf4c8996fb92427ae41e4649b934ca495991b7852b855
90909e75bab39cd25227a4c2cdf19845f33f9d29f45b9f4a71c5b997b0d178d6
d 0 13465
665698f3b212e51e63711707bebc65c35d7a3cf5a574c264db544888f7ebee16
e3b0c44298fc1c149afbf4c8996fb92427ae41e4649b934ca495991b7852b855
f6fbba39fa16341f0e958ffabff44f391b5d8be4f38c3ec73bd320fbd17a1349
e 0 15352
a3ce10571432764d7673db8f2eca3ace9b60157b1fd6328b338e082d4f8f7630
e3b0c44298fc1c149afbf4c8996fb92427ae41e4649b934ca495991b7852b855
0eff1ce7e53942fadeea9817ef64be1a3faaace138562eea49c8fac039d7a166
```
