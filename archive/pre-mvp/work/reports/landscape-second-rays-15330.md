# Second sideways Level Up: keep the rays at rest

On trial 15209 the heading stayed lit, but the rays went away on the first settled frame of the second offer. The earned app test lost the fan on all 73 sampled rests in each motion mode. With the change, the submitted fan matched the expected mesh on all 73 in each mode.

## Why the title lost its light

The first offer and the second do not share a rest layout. In `src/ui/lay-second-transept.ts`, `settle` makes a new title. The entrance uses `layPaint` and returns before the offer. The rest had no depth marks on its new title. In `src/app/hand-show.ts:62–77` the missing words depth makes the words box null. In `src/app/level-up-show.ts:224–230` that clears the rays, even when the schedule still supplies the turn.

After `secondOffer` accepts the geometry, place an empty behind-words mark, the words depth on the title, and an empty over-words mark. This uses the same ordering as the first offer without applying its first-hand predicate. Do not replay the entrance: `layPaint` would also add ring, travel and pip marks. The visit, visible-entrance witness, gate, inspection and input map remain with `src/ui/second-window.ts:87–177`. No new settings, thresholds, timing, dimensions, input handling, rider or simulation changes.

## What the regression proves

The existing 15181 and 15091 rides end after H1. The second-hand layout tests check offers and lesson credit, not the live fan mesh. The new test imports the app helpers and uses the external render and event boundaries of 15181. At 852 × 393 CSS, DPR 3, no insets, touch, 100% text, it starts a fresh in-memory ride, earns H1, taps Lance, steers toward gems with the core steer input as in the second-hand test, then earns Censer, Iron Bulwark and Longbow. It does not supply a hand or grant.

- Both forms have rays at the last entrance frame. Full motion checks the spark strike and a visible burst; Reduce Motion checks no sparks. The rules gate has opened by the first rest.
- From R0 through R72 inclusive, check the lit title, ordered marks enclosing only the letters, visible rear mesh positions, UVs and indices against the effects painter, and no new ring or sparks. Addendum 044 supplies a 48-second turn and 1.2-second pip breath via data. The test counts the entrance in both phases and checks null phases under Reduce Motion. The pip assertion is on the schedule, not a visible halo.
- Across those rests the gameplay tick stays fixed, seven hit and drawn rectangles stay put, twelve slots remain and the XP track is present. Only CARD_TOOLS of the two lessons is printed; FIRST_CARD alone is banked. Press does not grant. Release starts the Longbow choice, a second tap during choice adds no pick, and the first HUD has Greatsword, Lance and Longbow at rank one, two picks total and both lessons banked.

These are app submissions with synthetic events and a renderer boundary, not browser pixels, a physical device, or a measurement of frame pacing. No full 48-second revolution, visible pip halo, second-choice ray continuity, other window sizes, keyboard or controller behavior is claimed. The controls exercise the existing gate and failure paths; this is not a full suite.

## Local evidence

Base `3e85cd4fb71f92946dab84038b599b0d774affac`; test-only red commit `3677fc5f91932cefc29d94934a4ed2fcc7e584cc`. File identities below are bytes, Git blob and SHA-256.

- `tests/ui/landscape-second-rays-15330.test.ts`, new and unchanged between red and green: 13109, `83b815a9aaecf12876f557165f244a278ae4610a`, `c9678e34d45429c7ca8872bf6203ddc3b4198a38d867b1fd62faab76feefab36`.
- `src/ui/lay-second-transept.ts` before: 22935, `e8b0bd92a102651204d07727c737e78c5eaacb2b`, `7fcaacd5b97ffbaef67b20c16d4bec41f624f8f936886732ce759651816b8026`.
- Same path after: 23342, `792abafe7c8a9dfd748f3966673956cc49b82cd2`, `68215fe4b08f372a5c5bb37c4759ff5a13a0205001b752608f1b3b05778c4d91`.

Node 20.20.2, npm 10.8.2, Vitest 5.1.2 (engine warning on install). Stock single-worker run, no file parallelism or filesystem module cache, default, JSON and as-marked reporters. Each row ran once. Times are elapsed milliseconds. Stream and result hashes are SHA-256.

| Check | Exit / ms | stdout | stderr | JSON |
| --- | --- | --- | --- | --- |
| New test before, both cases failed only on missing fan | 1 / 15113 | 747 / 347d68be544bd8436fd582c9c01e3120cbcf03c3034afd5b439277f8486f9fe3 | 2655 / a96a09d075e670754d3493fbd357b47f5074d22066ebf3263aa2572d53baae3a | 1925 / 591a11db69d19059211b757baa34289e5c3439def2651e824ec18ea188b579a8 |
| Same test after, 2 passed | 0 / 14976 | 719 / a04968c2ead87f9d455f343d0cf724e66087e132a7490504b79583951f4e4b2b | empty | 1184 / e91e151a23457ac5c5dbdee17665f44b898ce4d8f10083d571f7c6daeedd6a57 |
| plan-values --check | 0 / 60 | 336 / 450833f39f0d81eeb97d2b0d8df4896b84e8b7823134029d8960f256021b4725 | empty | — |
| TypeScript 7.0.2 --noEmit --singleThreaded | 0 / 34701 | empty | empty | — |
| Controls, 13 passed | 0 / 28153 | 15845 / 4a55f54ebe5eec178d08a92f337ad1bca9e8d76a31710e56c950594f826aca9c | empty | 4343 / 574873b8506fb3dc1c6fafebb12e17a4797898f58cf5c1542765dd3fceb35605 |

Controls under `tests/app`: `hand-transept-second.test.ts` (7), `landscape-full-rays-15181.test.ts` (4), `landscape-calm-rays-15091.test.ts` (2). Exact file and case membership checked, zero skipped, todo, marked or timed out. Each as-marked receipt is 21 bytes, `318be916033f7e81fb2cfaced6c5a7604aedb7cb08b394c2706c82e5fa19d4b1`. Empty streams hash to `e3b0c44298fc1c149afbf4c8996fb92427ae41e4649b934ca495991b7852b855`.
