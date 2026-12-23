# Gloam Hound warning order (O559, Y2913)

**MEASURED: RED on trial/phase2-2889, 3397e224360298177e785dc3714dd9da75d4db80.** A regular Gloam Hound that steps to its copy lets another start a Cut-in warning one tick after its own true tell, fourteen ticks too early. The same card without a step gives the full fifteen ticks.

## What the rider would see

Two Hounds stand on opposite halves of the rider's line. The first finishes its move to the copy and winds up. The other starts winding up almost at once instead of waiting a quarter second. This is a reading of the sim, not a picture or a device observation. Both real warnings still last their full 44 ticks.

## Why this bed

The rule is in game-plan/ENEMIES-behaviours.md:595–597, with StartGap at line 38 and the Cut-in at lines 129–132. The reservation covers the step; the normal gap runs from the actual tell. This case isolates clean arrival, not the held-step, lesson-cap case in glamour-reservation.test.ts. No Freeze, patched clock, synthetic tell, hand replacement or request to waive a failure.

- Use the existing driver, its ordinary fixture and the actual enemies move and clean-up at LA7.5. The rider stands still. The lower ID (1) thinks first; the source is 2. The rival's attack hold, not a stun, lets arrival grace run normally. Release it immediately after T, the source's first actual tell. Check its half, distance, readiness, empty place and absence of a competing copy. In the solo control it starts the very next tick.
- Both bodies are regular Pack Flankers on Cut-in, Hit. No lesson: the cap is 2, the land's WarningBudget is 3, and unmarked strikes count. There is room for another even while the first warns. A near source gives the plain control. Starting it farther away admits a formed copy and the actual step; it reserves at 82, stays in step at 82–95 and lands on that copy at 96.
- Read the lengths from the bed: step 14, gap 15, wind-up 44. Check the source's lock, deadline and transition to strike (plain 69, stepped 140). Read each rival tell start from the act, not from the reservation. The expected list of offsets is exactly [15]: no earlier tell, and no passing by missing or postponing the first legal one.

## Tick record

Each pair shows the absolute tick and rival state. The source is telling in every row. Its recorded began stays 25 in the plain bed and 82 in the stepped bed. A rival in move has no began; a telling rival has began 40 or 97 respectively.

| Offset | Plain T = 25 | Stepped T = 96 | Required rival |
|---:|---|---|---|
| 0 | 25 move | 96 move | move |
| 1 | 26 move | 97 tell | move |
| 2 | 27 move | 98 tell | move |
| 3 | 28 move | 99 tell | move |
| 4 | 29 move | 100 tell | move |
| 5 | 30 move | 101 tell | move |
| 6 | 31 move | 102 tell | move |
| 7 | 32 move | 103 tell | move |
| 8 | 33 move | 104 tell | move |
| 9 | 34 move | 105 tell | move |
| 10 | 35 move | 106 tell | move |
| 11 | 36 move | 107 tell | move |
| 12 | 37 move | 108 tell | move |
| 13 | 38 move | 109 tell | move |
| 14 | 39 move | 110 tell | move |
| 15 | 40 tell | 111 tell | tell |

At src/sim/enemies/index.ts:612 the reserved place returns true before the normal start update at 667–671. The next book is built from began (429–431), so tick 97 already clears the test at 623: 82 + 15, not 96 + 15. That accounts for the observed timing without a shorter tell, lost target or full card.

## Single-suite evidence

Only tests/sim/enemies/hound-queue-2913.test.ts ran, once with stock Vitest 5.1.2 on Node 20.20.2. One file, one describe group (two suite entries), three tests in order, no skips, todos, snapshots or marked failures. Direct exit 1; both adopted exits 0.

1. PASS — the released rival alone tells on the next tick.
2. PASS — a plain tell keeps the earlier Hound waiting for exactly StartGap.
3. FAIL — a tell after a clean step keeps the earlier Hound waiting for exactly StartGap. At 98:18, expect(starts).toEqual([gap]) received [1] instead of [15]. No other assertion failed.

SHA-256: suite 5521 B ac86986348907223bd465b757204e6dbf7cad3fea7c78d24d8f6ff58f3de9184; native JSON 2717 B a59d9d967f8273e8e4e90692357016fd8a54ed1435b0963882d802ad36da806e; empty asMarked sidecar 21 B 318be916033f7e81fb2cfaced6c5a7604aedb7cb08b394c2706c82e5fa19d4b1.

Only this test and report are new. No runtime, fixture, existing test, data set or stored ride changed. No replay, compiler, build, art, sound or browser work. The separate correction was absent from that red run.

## Separate diagnostic with the correction

**MEASURED: GREEN, one file over the same trial, not a join.** After review, only src/sim/enemies/index.ts was temporarily replaced by its Y2870 version (c694f5ed8df1f9324b1522e9b5202e7283030668, blob a788d792ea45cce01ff61e70aa31e21fe32231d8). The step now holds its role. After each body thinks, settleStep records the start if the step ended in a true tell. No import changed. The unchanged suite ran once more with the same command and fresh private scratch.

- The solo rival still began on the next tick. Plain began stayed 25; the rival waited through 39 and told at 40. The source struck at 69.
- The real step still occupied 82 through 95. In every row from tick 96 through 111 the source was telling and its began was **96**, not 82. The rival was moving with no began on 96 through 110, then telling with began 111. The source struck at 140. The only observed rival start was at offset 15, with the original cap, budget, class and wind-up.
- Same three titles in order, three passes, direct and adopted exits 0, no skips, todos, snapshots or marked failures. Native JSON 1780 B SHA-256 2666854de3d524ca4d5c44d7193ea5c4c32105ac6e555e33b6d94ee780da04dd; identical empty sidecar.

The original 191289 bytes were restored and checked against blob 30fae0243f8eeaf8e79d8290287d95f759ccc5b3. The index stayed untouched. The lead reports that Y2870 changes LA7.5 checkpoint 37. This diagnostic neither replayed that ride nor measured its checkpoint; it establishes only the warning order in this bed.
