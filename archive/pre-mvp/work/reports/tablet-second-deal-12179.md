# One New on the second tablet deal

The paid opening led naturally to a second hand where two fresh cards each said New twice. The upgrade between them still needed its rank change. On the 1024 × 768 touch tablet at DPR 1 and 125% text, the extra words appeared during the rise and stayed at rest on the touch-only route.

## Reproduction

The first run of `tests/app/tablet-second-deal-12178.test.ts` failed all three cases on `455f202c32d0de92225bb8252f3d69f29c4f7943`. The same 18,791 bytes (SHA-256 `32835276d04262ffcf16810fc8d2a231a2ac4708ca3a267b63f3ae5266769a99`) ran on the corrected candidate based on `4180df276396f0ae3c9fdaca4024a23981eac3a7`, including the first-hand guard correction.

Reroll at gate 701, pick Iron Bulwark at 774, then no steering. The second deal at simulation tick 1398 offered Censer, Iron Bulwark rank 1 to 2 and Longbow. Counts below are per card per submitted frame, not distinct cards.

| Route | Submissions | Original extra interiors | Remaining | Rim labels retained |
| --- | ---: | ---: | ---: | ---: |
| Released F13 then touch, single steps | 52 | 38 | 0 | 46 |
| Released F13 then touch, batched | 19 | 11 | 0 | 19 |
| Touch only, single steps | 52 | 46 | 0 | 46 |

On single steps Censer first duplicated at 24 and Longbow at 34. Eight touch-only duplicates came from four rest submissions. All 111 original rim records matched, including position and opacity. The upgrade never said New. The logged clocks, weapon-two landing, rank markers and lesson records matched: mixed kept first-card credit with the tools tip due, while touch alone kept both credits without a tip.

## Scope and checks

The mixed and touch-only ordinary fallbacks now share a check after the existing lesson layout declines. On the standard second deal with rerolls exhausted, the check keeps unlit positions in order and requires a fresh identical binding. It removes only a proven duplicate rank label on a private copy, after checking both words on the same card for fit, location, opacity, clipping and later paint. If controls or any remaining paint differ, the caller gets its original page. No change to selection, receipts, lesson timing or input ownership.

Plan values and single-threaded TypeScript passed. Vitest passed 140 ordinary cases in 15 files: sealed second deal 3, first guard 11, mixed follow and replace 8, title and first swap 9, mixed redraw 9, marginalia 27, earned tools 27, dense entrance 2, first 2, returned guard 6, quiet 1, credit stage 32 and tablet New 3. None failed, skipped, marked or pending. Negative coverage included cancellation, foreign lifts, stale frames, replaced contacts and detached or ambiguous credit evidence.

The regression uses the live game loop and submitted composition with test rendering substitutes. It does not establish browser pixels on this candidate or separately inject every malformed badge. No claim is made for other text scales, densities, pressed details or later hands.
