# Keep the chosen icon in flight after a blank click

MEASURED on trial 40545f4e, red a880d443 and repair 63058f56. At 125% text on the dense computer layout, switching to the mouse after a keyboard pick could erase the moving icon without losing the award. Returning to the keys made the icon pop back into view. The same switch could remove a calm slot light or lend a late keyboard flight to a mouse or controller pick.

## Pick and limits

Use the existing dense PC125 geometry test in both places that consult `mixedPickBlock`: when a valid keyboard lift earns the proof and when an unproven choice must not borrow it. The extra DPR 1.5 equality excluded another exact fit. The shared predicate still requires the reference backing, computer family, no touch or insets, full safe block and one backing pixel per design unit. No fixture, card, device or step exception was added.

Only `src/app/game.ts` changed in production. Keep the lift, same-hand, gate, cards, live picture and retirement checks. Do not overwrite the current input device. In default Face the lesson remained keys even through the mouse click; the separate Steer lesson switch was not needed or changed. Mouse ownership is independent: the two negative tests compare the same non-key pick with and without late Shift, not a demand that valid pointer animation stay absent.

STATED scope: 037 rules 6, 12 and 14; 052 helper record. No changes to data, stored rides, simulation, saves, input timing, lessons, rails, badges or other tests. No replay migration. UNKNOWN beyond these checks: other device settings, other deals, complete-suite and replay outcomes, actual browser pixels or hardware after the fix. No visual judgment.

## One sheet: submitted frames

MEASURED with the clock-driven app loop and real hand composition. External renderer, field scene and browser surfaces are test doubles. Each sample required a new render submission. At 960 × 540 CSS, DPR 2, the backing is 1920 × 1080. Wait six rest submissions, hold Digit2 through 37 submissions, then lift. After C11 move to and press blank CSS (2,2); release and click after C12. In the return case press Shift after C16 and release after the first HUD. No steering. The C numbers below are choice steps, not milliseconds.

| H1 Blight Curse | Before, with Shift | After, with or without Shift: moving box x, y, width, height in backing pixels |
| --- | --- | --- |
| C0–7 | Source only | Source only |
| C8 | Launch | 692, 435, 104.5, 100 |
| C11 | In flight | 630.85, 403.49, 99.87, 95.84 |
| C12 | Missing | 588.86, 381.85, 96.69, 92.98 |
| C13 | Missing | 539.56, 356.44, 92.96, 89.63 |
| C14–15 | Missing | Both present, approaching slot |
| C16 | Missing | 368.64, 268.37, 80.03, 78 |
| C17 | Returns | 310.98, 238.66, 75.66, 74.08 |
| C22 | In flight | 111.49, 135.86, 60.57, 60.51 |
| C23 | Seated | 104, 132, 60, 60 |
| First HUD | Awarded | Same box, one filled pip and one rank-one award |

Without Shift the original gap lasted C12–23. H2 Iron Bulwark showed the same two gaps after an uninterrupted H1. With the fix each target hand at DPR 2 and 1.5 (1280 × 720 CSS) submitted one clear undarkened traveler at full alpha every C8–23. Its center approached the destination every step, ending exactly on the first HUD icon. H2 ends at (182,132), 60 × 60. The 12 slots and their prior pip counts stayed fixed during choice. The calm H1 test saw a stationary receiving-slot ring all 24 steps, no flight; previously DPR 2 lost that ring C12–16.

H1 held T555/G618 and H2 T1331/G1457 throughout choice; these are test-loop ticks, not a browser clock trace. Each first HUD advanced both by one with one new pick and unchanged charges. No face was laid at return. A fresh move to (820,310) or its proportional equivalent gave exactly one face input on the following step, side 1 and grid (999,54). The mouse and pad controls previously gained an extra traveler C17–23 only after Shift. After the change their art and ring records each matched their own no-Shift run.

## Checks

Fresh T5768 profile: 16,627 files, 355,614,768 bytes; verified tree, parents, index, integrated paths, runtime and dependency seals. Node 20.20.2, npm 10.8.2; expected Vitest 5.1.2 engine warning at install. The only extra dependency files after testing were two ignored Vitest cache files. No existing test or snapshot edited.

Stock Vitest ran explicit whole files with one worker, no file parallelism or FS module cache, default, JSON and as-marked reporters. Exact file and assertion membership checked. No expected failures, marked, skipped, pending, todo or timed-out tests. Hashes below are SHA256 of native JSON.

| Run | Exit | ms | Passed / failed | JSON bytes and hash |
| --- | ---: | ---: | --- | --- |
| Initial test draft | 1 | 43220 | 0 / 12 | 7708, 9870dad205040144a938e8273f54b5090bd9612696e3dbea02257ea7a5a8fab6 |
| Red, pc-dense-key-14039 | 1 | 43613 | 5 / 7 | 5817, 90c11400d584f6969a44dc4a370e17c4236aac2c4e86b293be1d36c68956d822 |
| Same test after fix | 0 | 42989 | 12 / 0 | 3483, ca88f1c9f1b829e72e0a2c0e6153e66674b3ae8b16f7bdaf46029f41d436e4f3 |
| Three control files | 0 | 142261 | 50 / 0 | 12629, 095f0f808ea8743399a8ecdb8a4b4f056ab837b76900cb823179c9a53f2455e0 |

The draft used client coordinates with backing dimensions in the aim oracle, stopping ten cases before flight checks. Corrected those units before committing the red test; the two non-key comparisons already failed independently. Controls: pc-empty-pick-13926 (2), pc-mixed-13829 (20), pc-pick-projection-13917 (28). Plan-values --check exited 0 in 99 ms, 336 bytes, SHA256 450833f39f0d81eeb97d2b0d8df4896b84e8b7823134029d8960f256021b4725. TypeScript 7.0.2 --noEmit --singleThreaded exited 0 in 35380 ms, both streams empty.
