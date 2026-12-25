# Live portrait teaching plates — Y9308

At 393 × 852, touch, 1×, zero insets and 150% text, the first earned hand now shows only `FIRST_CARD`. After the Knight's Lance pick the second shows only `CARD_TOOLS`. The result is for the ordinary fully risen hand with Reduce Motion off. It does not introduce a new credit path.

## Reproduction and cause

- Base: `aa7cc6ec819d448def951049edfd7f3a92b90857` over main `40919ba5005996b1f85b0218f126c685e028b74e`. Test-only red: `34a9653c150ec0d8bb897f60bc7aaecb47d0e8ff`. Solution and expanded test: `e1ebb80fd052d48e509f7a47a28bef3968dee51e`, tree `ec7e1881824f579220431e26e49468a6ee3c2d25`.
- New account, LA1.1, seed 20261202, normal time steps, real hand moment and gate. The red test reached both offers. Fourteen soft assertions failed: neither text nor plate at six expected looks (initial, Hold off, Banish off, Cancel, Lance reopened, next deal), plus two missing close credits. The old moment-free reference and the combat-slot audit do not by themselves test this.
- Screen 15 of `game-plan/SCREENS-run.md` and `lessonNow` in `src/ui/binders/teach_captions.ts` distinguish what is due from what fits. The first 150% portrait lesson file has only the card plate. The next has the tools plate. The ordinary shift produced no fit; `portraitFit` rejected a live moment and required reference density. The prediction in `handLessonLaid` is not a receipt: the submitted visible carried words feed `prepareHand`, and `handLessonsAfter` releases the keys on close.

## Why density and moment checks alone were insufficient

The first probe restored both captions and credits but lost the second combat HUD. From the heading divider to the count badges there are 542 points. With the usual upper anchor, the second stack including the tags and lower plate measured 538.5, leaving 1.75 per side. That fails the two-point minimum in `uprightGear`, which returns stock without its twelve slots.

The native 150% second teaching form ends its last card at 605.5, with the plate at 613. Aligning the measured three-row stack's foot there instead of 594.5 recovers 11 points without resizing it or moving the filed plate. The resulting 527.5-point stack leaves 7.25 per side and 7.5 between card and plate. The first plate stays above the cards; opening Blight after Cancel uses the existing form permutation and prices the actual body. The original file, line, stat, offer, button and collision checks remain. No generated lesson lane is added.

## Verification

Pinned Node 20.20.2 and npm 10.8.2, clean lock, scripts disabled. npm warned that Vitest 5.1.2 declares a newer Node engine. The pinned runtime ran the following complete files successfully, without a runtime substitution. All runs used Vitest with `--maxWorkers=1 --no-file-parallelism --fsModuleCache=false` and a 200-second process timeout. No filtered reruns are counted below.

- 104/104: `tests/app/first-hand-lesson-windows.test.ts` (101) and `tests/ui/portrait-live-lessons.test.ts` (3).
- 282/282: `tests/ui/binders/first-hand-lesson.test.ts` (45), `tests/app/first-hand-lesson.test.ts` (96), `tests/app/first-hand-lesson-strip.test.ts` (25), `tests/app/first-hand-lesson-chain.test.ts` (25), `tests/ui/hand-credit-stage.test.ts` (32), `tests/app/first-hand-pick-step-caption.test.ts` (49), `tests/ui/hand-submit-stage.test.ts` (10).
- `tsc --noEmit --singleThreaded`: exit 0, no diagnostics.

The new test uses the presenter's return, committed art and wells, measured lines, and actual composed controls. It checks the card and tool presses, hidden tip during Hold, Banish and Ask, restored tip after Cancel, one visible word set, intact type size, no label overlap, safe and centred stack, twelve combat slots and XP track. The visible surface submits repeatedly without premature credit. A hidden surface earns neither key. The separate calm case retains the existing unplated 1× fallback on both hands; this is not a claim that the calm case acquired teaching text.

This is composed draw-list and synchronous submission evidence, not a browser screenshot, raster inspection or GPU test. No build, full project gate, combined-branch trial, or new reference was made. The scope does not establish every offer, alternate second opening, transition, resize or device. The lead retains the integrated and visual checks.
