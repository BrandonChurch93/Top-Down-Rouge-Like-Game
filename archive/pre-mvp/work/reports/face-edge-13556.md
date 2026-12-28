# Face holds the last point inside the window · 13556

On trial 13522 (`2cb94fd4f5577db65bed3489464135bb6e6b8254`), dragging the mouse past the right edge could turn the next Greatsword cut by 38.3° even though the knight kept riding left. The window listener accepted exterior coordinates for combat. Leaving the canvas need not produce a leave on the document element.

## What changed

In `src/app/game.ts`, keep the physical mouse for hit tests and steering. Give Face its own last valid client point and canvas projection. Use it for travel, live baselines, controller-loss recovery and aim, including the separate dismissal lift. Refit the projection with the canvas. The view and the rider still determine the bearing on every step.

- Pick: use half-open CSS window bounds, not the canvas backing or a clamped edge. Zero is inside; width and height are outside. A host with no window retains the finite-sample behavior. No new setting.
- Pick: do not wait for leave, clear an active voice, or drop the event. A final valid move and leave before the same reading still count. Outside motion cannot supply a wake origin. Press and release bookkeeping still runs.
- Keep the existing rule 4 teller precedence, rule 5 used-reach memory, hand animation, simulation, steering and save code. No change to PointerVoice.

## Before and after

The new active app test uses the clock and real handlers at 960×540, DPR 1, default Face. Enter Ride, earn Blight Curse with Digit2 and Thunder Bell with Digit1, hold A through the second handoff. Move to (480,270), then (957,151), press there, drag to (964,151) and (964,485), release outside without a root leave, then return to (920,385). Steering stayed (−1000,0). The test projects the expected aim from the pre-step view and rider, independently of the listener.

| Reading | Before | After |
| --- | --- | --- |
| Held, first exterior move T1335 | (960,−279) | (959,−283) |
| New tell T1338, aim grid | (928,372) | (959,−283) |
| Tell center, carried into live cut T1345 | 1.166647 rad | 0.498444 rad |
| Current aim by T1345, not the locked cut | (928,372) | (959,−284) |
| Free move after same-step valid move and leave: x=960, y=540, x=−1, y=−1 | All four replaced aim | All four retained the valid point |
| Previously silent mouse, exterior T1334 then one pixel from origin | Woke and stayed awake | Silent until valid travel |
| Fresh inside move after the cut | Tracks pointer | Tracks pointer |

The change from −283 to −284 at T1342 distinguishes a retained point from a frozen direction. The test checks both the tell angle and the next live sector; it does not attribute an already running stroke to the new aim.

## Checks and limits

Plan check and TypeScript 7.0.2 passed before and after. One pre-change STOCK run failed all three new cases on the boundary assertions. One post-change STOCK run passed 123/123 in ten files: the unchanged three new cases, pointer-voice, face, face-bearing, mouse-steer, and Controller lost free-mouse, click-11901, early-11843, lift-11916 and mouse-cancel-12002. No marked failures, skips or todos. No test retries.

This is app-handler evidence with simulated DOM input and substituted rendering, not a new browser or hardware run. The earlier protected Chromium observation was on 13457, not this revision. The tick numbers above are from the app test. The adjacent tests cover existing recovery behavior, not every combination of exterior release, controller loss, rotation and resize. No full-suite or visual claim.
