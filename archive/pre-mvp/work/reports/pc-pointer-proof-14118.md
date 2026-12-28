# PC125 mouse choice: the lift owns the cue

The old pointer-origin assertion in `tests/app/pc-key-backing-13814.test.ts:259` treated the absence of any traveler or ring as proof that Shift had not borrowed a keyboard cue. That also accepted a missing mouse cue. Addendum 037, rules 6, 12 and 14, requires the accepted choice to show its own flight, or the receiving slot to light instead under Reduce Motion.

The original 14052 failure (Y14060) was confined to that negative check: both hands had one extra picture at C8–23 in full motion and one destination ring at C0–23 in calm motion. The held-to-HUD smoothstep matched the recorded full-motion rectangles to within 0.000001 backing pixel, including Bell on hand two. This was not evidence of an extra award.

## What the test now measures

All eight original case names and input sequences remain. Both pointer-origin cases compare their original cancel, fresh press, lift and C12 Shift sequence with the same mouse sequence without Shift. The test compares the held submission, all 24 choice submissions and the first HUD from independent games, including the chosen art, lights, slots, fill counts and visible New label boxes and opacity. Equal absence alone cannot pass.

At 1280 × 720 CSS, DPR 1.5, the submitted rectangles below are in 1920 × 1080 backing coordinates (x, y, width, height).

| Pick | Held and C8 | C23 and first HUD | Calm light |
| --- | --- | --- | --- |
| Blight Curse, W2 | 692, 435, 104.5, 100 | 104, 132, 60, 60 | 98, 126, 72, 72 |
| Thunder Bell, W3 | 97.5, 387.5, 104.5, 100 | 182, 132, 60, 60 | 176, 126, 72, 72 |

Full motion requires exactly one clear, bright, alpha-one traveler above the counted source from C8 through C23, including the retired flight's settled picture. Its position and size follow smoothstep from the held icon to the actual award; distance decreases and there are no slot rings. Calm requires a stationary fading source, no traveler and exactly one clear gold destination light throughout C0–23. New labels number three through C8 and then one in full motion or none in calm. The field and grants stay frozen until the HUD; each award arrives once at rank one, unfaded, with one filled pip and the recorded pick. No product, timing or fixture changes.

## Independent whole-file runs

The same updated test (19521 bytes, SHA256 `7cdce8714f3874cb88342c37780d93913a6cbc2349e0be8f282b344335600e2b`) ran under pinned Node 20.20.2, npm 10.8.2 and Vitest 5.1.2, one worker, no file parallelism or filesystem module cache. Each command ran once on its own trial. The two apps used separate fresh T5768 checkouts.

| Trial and whole files | Exit | Elapsed ms | Result | Native JSON bytes and SHA256 |
| --- | ---: | ---: | --- | --- |
| 40545f4e, backing | 1 | 35436 | 6 passed, 2 failed | 3253 `951b28d38406f0368b0efa7015df45aa4e094234d3c81058e8d7bbd8b02c43cc` |
| 36431587, backing | 0 | 35077 | 8 passed | 2423 `d56d4bfe02516b6881b4affff512753bc0882a6517d289e710c3e5d9e56820a0` |
| 36431587, dense key 14039 and dense mouse 14040 | 0 | 77441 | 12 + 16 passed | 6984 `ace883d49b25144aaca448bf4d612a1dd8f18c69486060402937e322a6235152` |
| 36431587, mixed 13829 and pick projection 13917 | 0 | 131242 | 20 + 28 passed | 12065 `d49be3337a6c535aaa5bdc8ce0b41f21fe7407cfdac831fa7db59a2535a0b4c7` |

On 13950, only the two pointer-origin cases failed. Neither hand showed any traveler at C8–23 or any calm destination light at C0–23, with or without Shift. On 14052 the paired pictures agreed and all 84 expected cases passed. No marked failures, skips, todos or timeouts occurred. The plan check passed in 58 ms (336 bytes); full TypeScript 7.0.2 no-emit single-threaded passed in 32548 ms with empty streams.

Both trials matched their named refs (38 and 41), trees, sparse indexes, pins, tracked bytes, dependency and runtime checks apart from the declared local test delta. Vitest generated its ignored cache tag and results. These are submitted-composition and game-state checks, not browser pixels, physical device measurements or a full-suite result.
