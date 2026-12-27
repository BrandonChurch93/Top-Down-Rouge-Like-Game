# Computer pick continuity through device changes

On trial/phase2-13804 (c92bc8b2b2809fb5e1967fa37c359dc0c219c6fd, tree 9521e6dc1c7a245f47196f152c1f0f0957cfe987), the final candidate passed 97 assertions in 18 files. These checks observe submitted compositions, not physical pixels.

## Fault and scope

In the first two earned deals, a Digit2 pick followed by an empty mouse press or touch at choice step 12 lost the traveling copy and showed two New labels on the one remaining face. With Reduce Motion, the receiving stroke vanished. The selected item and single award remained correct. Conversely, Shift could give a pointer pick a keyboard-only cue.

Only the outgoing picture changes. An accepted key lift identifies the hand, chosen card, frozen gate, window and layout. A normal visible submission keeps that identity; a turn, blur, or failed picture retires it. The second deal can reuse its cached opening frame without assigning a new receipt. The existing authenticated Xbox departure stays separate. No change to input dispatch, pointer-up samples, bindings, device state, simulation, save data or award timing.

Coverage: computer 125% at 1280×720 CSS, DPR 1.5, and 150% at 960×540, DPR 1. Both motion settings, both hands, steady keyboard, empty mouse, touch, and pointer origin with and without Shift. The pointer controls preserve their own baseline, not a requirement to add a new flight or remove any pre-existing pointer-only duplicate. A named detail label is not a second rank on the card.

## Fail-first record

- Untouched: 13813 passed 6/8, 13814 passed 2/8, 13829 passed 6/20. The superseded private 13821 oracle expected opacity 1 after the dim began to lift. Its replacement changes only line 253 to follow chosen-card light (037 lines 104 and 138; hand-moment/parts.ts P13, 200–400 ms).
- First candidate passed the corrected 36 but failed 13778 Xbox A to ArrowRight: the simulation kept slotLit, yet the stroke was missing C12–23. The combined controls timed out at 440 s without final JSON. No credit for that run. The final change exempts only the matching submitted Xbox departure from the negative key-origin guard.

## Final checks

Pinned Node 20.20.2, offline locked install (Vitest engine warning), plan-values check and full single-threaded TypeScript clean. Four disjoint serial stock Vitest groups, one worker, no retries; all returned zero with empty stderr, no skips, todo or marked failures.

| Group | Passed | Elapsed | Result JSON SHA256 |
| --- | ---: | ---: | --- |
| 13778, 13813, 13814, 13829 | 48 | 129.086 s | 0a660c4307a69d710ec2519ad356ed61dfd9fd96f0dd0d716fc75c78a05f0fb1 |
| 13762 | 2 | 131.573 s | b50db8044c84b7b70218a48fdfd2e9d68174c8c8066344611985e679e5e0848c |
| 13772 | 4 | 153.376 s | c40ef835fab69260cf9a8df4fcb3b3da5af2c4f8afb67e8f36ebf8b0128d910c |
| 13766, 13530, 13780, 13761, 13760, 13704, 13707, 13584, 13585, 13556, 13355, 13420 | 43 | 194.526 s | 991547f411bae2f2c8fc3e00fd48b656d61a6c37fca4a171cbe19f3cef5f0e6a |

Across 1,728 recorded choice frames in 13814 and 13829, no pre-switch drift, award drift, or departure mismatch against the corresponding steady controls was found. Full keyboard flight C8–23 and calm stroke C0–23 survived the switch. In 13813, pointer samples matched untouched: first live sample without a prior position gave no bearing, second gave (-1,-996,87); after the empty click the next move gave (1,985,-172). Active and silent Face release controls passed.

The three-source full-index diff is +75/-14, SHA256 c75737d58356c80bfcb6ac9b70c7068c2acc31031f4b22a1099e052140694dab. Three new tests add 919 lines. Base index, locks, dependencies, data, integrated pins and 29 named heads rechecked. No browser, GPU, physical controller, full suite or combined-candidate verification.
