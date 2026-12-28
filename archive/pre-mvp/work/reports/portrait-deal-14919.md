# Y14919 — First upright deal, native 3x

Red on b5246711b6a0bf78eb56fcccab97e060a16edfcd with only the test added
(4377c206cffc36165059ba7f0a7eed3bb357781b). No source or settings changes.
This is a composed-page app test at the renderer boundary, not visual signoff.
It uses the live clock, memory saves, actual touch events and earned XP from
Ride, not a forced overlay. See kit addenda 037 §§6–11,14–15, 038 and 056.

## Measured red

393 × 852 CSS pixels, DPR 3, 100% text, first touch deal, tick 619, 16 kills,
Lance / Blight / Troll's Heart. The last full E47 and reduced E23 both have
gateTick = inputFrom = 639; first rest has 640. In physical pixels:

| Submission | Slots | Title x,y,w,h | First lesson y | Card x | Card y |
|---|---:|---|---:|---|---|
| E47 | 0 | 358.5,430.5,462,96 | 559.5 | 105 each | 702,1210.5,1633.529 |
| E23 reduced | 0 | 358.5,430.5,462,96 | 559.5 | 105 each | 702,1210.5,1633.5 |
| First rest | 12 | 211.5,384,756,141 | 886.5 | 48,423,789 | 1047 each |

The reading rail appears only at rest at [48,1722,1083,292.5]. Field
pin/layer and lesson-home comparisons fail on all 48 and 24 entrance
steps. The rising-card comparison fails E24–47 and E6–23 respectively.
The comparison allows the scheduled last fraction of the third rise.
Title timing, clock fade, dim, New and tool masks passed. The missing
title before the scheduled start is not the layout failure.

E47 down and rest up produced neither a choice nor a read. The fresh
visible Lance tap picked exactly once and only FIRST_CARD was banked at
close. With the canvas never visible during the deal, an independent
core settlement banked neither lesson. A layout flag alone does not
demonstrate a granted action. The crossed touch starts at the entrance
Lance centre, not a claim that both versions already share that centre.

## Execution

Pinned Node 20.20.2; T5768; 73 named refs matched. Plan check rc 0, 336 B;
tsc --noEmit --singleThreaded rc 0, both streams empty. One stock Vitest
run, only tests/app/portrait-deal-14919.test.ts, one worker, file parallelism
and FS module cache disabled, default, JSON and as-marked reporters. Exit 1,
15 s; 2 paint failures, 2 passes, zero pending/todo/as-marked. No rerun.

| Retained output | Bytes | SHA-256 |
|---|---:|---|
| stdout | 4772 | 99915689a84cc124e6e7813b75ad6afb1f0cdbc8a1f13d5fa5391e831bc22ab7 |
| stderr | 12215 | 0c5a7faceb1af696be1d60fde38835a033a08482f08f8a67b3a16d02bef1112b |
| result.json | 4754 | b226e3c988b5ed1a5a645e6dbcadbfd7bfe24b3d7718d3da419da75bbce3c640 |
| as-marked | 21 | 318be916033f7e81fb2cfaced6c5a7604aedb7cb08b394c2706c82e5fa19d4b1 |

The first postcheck compared arrays across JavaScript realms and rejected
identical fingerprints. Same-realm verification passed before staging;
neither the type check nor the stock run was repeated.
