# PC 150%: keep the submitted Xbox choice visible after a mouse press

The first-hand grant was correct. On the Y13761 candidate a fresh mouse press halfway through the Xbox choice removed the moving Blight Curse image, or the receiving outline with Reduce Motion. The fix keeps the picture of that choice through its last frame without treating the pad as the current input device.

## Baseline and experiment

The baseline is 3222d457783495a40f46f15c8c4177f73c93eb40 with the six Y13761 files, not the bare revision. See `work/reports/pc-pad-flight-13761.md` for the original two-hand ride. These new tests use the clock-driven app, a simulated standard Xbox pad and platform input events, and inspect submitted pages at 960 x 540, device scale 1 and 150% text. They exercise a real earned first hand in the app, not physical hardware, browser pixels, a GPU or durable disk storage.

`tests/app/pc-switch-13778.test.ts` was sealed before the change and run unchanged after it. Each row runs in full and reduced motion. A picks the second card after Right and neutral; the keyboard picks it with Digit2. The switch starts before C12 and releases before C13. C0 through C23 are the 24 choice submissions, not elapsed wall time.

| Route | Event during choice | Before | After |
| --- | --- | --- | --- |
| pad-still | No change | 2 pass | 2 pass |
| pad-key | ArrowRight | 2 pass | 2 pass |
| pad-mouse | Mouse down at (2, 2), then up | 2 fail | 2 pass |
| keys-still | No change | 2 pass | 2 pass |
| keys-attach | Connect neutral pad | 2 pass | 2 pass |
| keys-pad | Connect pad and press Right | 2 pass | 2 pass |

Both failures reached the HUD. Full motion lost the bright copy and showed two New labels for one visible card on C12-23. Reduced motion lost the gold slot outline on the same twelve steps. Neither failure skipped a step or lost a grant. A shortcut cap changing on keyboard-to-pad input is not itself a missing flight.

## Decision and limits

In `src/app/game.ts` the change adds a display predicate beside leavingPage, supplies submittedXbox at handPortico, and records the predicate only after a normal, rendered, visible first-hand Xbox pick at step zero on the leaving page. The predicate requires the same state, overlay, layout, window, before snapshot, chosen index, connected pad slot and ID, and visibility. Normal rendering clears it when the picture is absent, no longer composed or visible, or the moment is no longer choice. It is not a command, stored ride field or grant.

The mouse continuation requires byMouse and excludes physical contact, pick, rest, slide, drag, held gallery keys, lift sources, other taps and competing pointers. It does not test a special coordinate or hard-code C12. In `src/app/hand-portico.ts` the optional flag admits the pointer-owned mouse choice to the existing controller lesson picture. The PC 150%, scale-one full-pick layout, live lesson geometry, offer, focus, pause, review and card checks still apply. The new witness is first-hand only. The existing second-hand held-Xbox guard remains.

No input handlers, global last-device assignment, field aim, gameplay clocks, charges, rewards, persistence, or binders changed relative to Y13761. This does not address a mouse press before submission, keyboard presentation fixes, repeats, disconnection, other scales, or arbitrary mixed contacts.

## Submitted result and return to play

Of 342 switch trace rows, only the 24 pad-mouse rows on C12-23 changed. The differing fields were labels, caps, details, lit and strokes. Across the two motion settings every pad-mouse choice row matched pad-still apart from route, frame number and input events. All 288 choice steps had one submission and one read each, with no missing or repeated steps.

Full motion keeps the source at [341, 192.5, 52.25, 50]. The bright copy follows smoothstep from C8, reaches [290.307259, 170.310963, 48.347185, 46.491852] at C12 and lands at [52, 66, 30, 30] at C23, the first HUD's W2 art. Rectangles are [x, y, width, height]. Reduced motion fades the source without a moving copy and keeps the gold receiving stroke through C23.

`tests/app/pc-reroll-13780.test.ts` adds two post-change boundary cases, not two additional baseline failures. A new mouse press at the original Reroll center (398.1, 500.225) on C12 and release on C13 leave the same display intact. Both modes hold tick/gate 555/580 throughout choice, then show HUD 556/581 with one position-1 pick at gate 580, one rank-one Blight Curse alongside Greatsword, one first_card credit and one saved first_card entry. Reroll, banish, hold and redraw remain 1, 1, 1, 0. The first HUD has no face command. A fresh move to (805, 235) produces the expected side 1, x 985, y -172 and exactly one replay face event at gate 581 on the next frame.

## Verification and file chain

Plan values matched and single-threaded TypeScript no-emit passed. The candidate passed 105 tests with no failures, pending, todo or marked cases. These are separate groups, not the entire repository suite.

| Group | Passed / total | Result JSON SHA-256 |
| --- | --- | --- |
| Sealed switch before | 10 / 12 | 288c975268f765c5535169ca597198984f12ea88e5bf2db7894b7029eca289f9 |
| Same switch after | 12 / 12 | e894e121f6f7e3c15fd2b4f74d3c1c28fd5553e9b164dcffa675f021b2184791 |
| Original Y13761 | 2 / 2 | 1babf2da3af61a4eff43d4e66d1194a8df41b4a3f98f3f4c815cb726a23e706b |
| Four related controller files | 25 / 25 | affaa9e6da1ca3c1ec599687fa001afa7f37973576e4ddc5f6c9a8b20a91e0ba |
| Integrated 23 files | 64 / 64 | 6868b5c1f62103c80a688b00ddcd4760b8c08f4c8b41438aa435cdf5dfdc5b77 |
| Reroll boundary | 2 / 2 | e9ace4ac552459173de5dc1c922d556bfc72501a5320c68d2f66a957dfea3e3a |

The original two binders, test and report remain byte-identical. Only these four code and test blobs differ from Y13761; this report is separate.

| Path | Y13761 Git blob | Y13780 Git blob |
| --- | --- | --- |
| src/app/game.ts | 9b325d35c880bc2a66cb3b72fcb394aeb717fdee | 6935ef70191d5f1831a88fa00fb79d0c3778d65d |
| src/app/hand-portico.ts | cdd1c8a8b6052f8bc1dd77007c80dd1a7dee4aeb | 61ea910cc11f786673e9593fd9c57f014b386862 |
| tests/app/pc-switch-13778.test.ts | Added for baseline experiment | 3c7a9a1fef60c740ea7f8b45dcb45a8fe3752d70 |
| tests/app/pc-reroll-13780.test.ts | Not present | 5d58dd0268aece98a473c25cefa3660826e0f863 |
