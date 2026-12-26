# Preserve Face aim when a dismissal ends during refit

On `37e8dee523b009b9a30303e1a89ec23681cc05d5`, the click guard also discarded the release position while Pause showed a borrowed picture. An identical mouse move after fitting then looked like fresh travel and redirected the next Greatsword cut. Face now records the matching dismissal’s lift without allowing a click. No delay or tolerance was added. Steer, Off, cancellation, combat rules, data and saved ride files are unchanged.

## Reproduction and controls

At 1280×720, use the right stick, return it to neutral and wake the mouse at (320,360). Exercise controller loss and pagehide in both orders. Dismiss the warning at (960,360), hold through Pause and change DPR from 1 to 1.125. Release at (960,180) during the borrowed picture without a final move. After fitting, repeat that position with zero movement, then resume with Escape.

Both orders failed before the fix. Both controls in each order passed: release after fitting with the echo, or release during borrowing without the echo. After the fix all six retained neutral steering, restored the projected left bearing and carried it through the first new wind-up and live cut. One real CSS pixel of travel then changed aim on the next step.

## Verification

Node 20.20.2, npm 10.8.2 and locked dependencies. The original lifecycle and controller tests passed 39/39 before the change. On the product change alone, `node tools/plan-values.mjs --check` and TypeScript 7.0.2 `--noEmit --singleThreaded` passed. Serial Vitest 5.1.2 runs passed the unchanged regression file (6), lifecycle and controller cases (39), cursor refits (16), steering, pointer and thumb cases (75), and DPR changes (12): 148 passes, no skips or expected failures.

These are synthetic events through the application listeners and clock with simulated display and asset boundaries. They do not establish how often hardware emits such an echo or cover the full suite.
