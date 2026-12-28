# A parked pointer on return from controller loss

Phase 2, Y11646. The test starts at trial/phase2-11634, 41945c39.
This is an app input change. No game data, aim rules, saved data or stored ride files changed.

## What failed

The previously covered 19 cases passed. Twelve additional cases include a change in display scale while the controller-loss screen owns input. Nine failed, including held input. At 1280 by 720 CSS pixels and a scale of 1.125, client point (320, 360) belongs at (360, 405) on the backing canvas. The old canvas point produced direction (-982, -190) rather than (-996, -90).

## What changed

Keep the last free mouse point in client coordinates as well as its current canvas projection. Project again against the current fit before the point is restored. Keep the rules for accepting and clearing mouse input. This does not grant aim to a click on a control.

## Evidence and limits

The author reports 31 passes for controller-lost-free-mouse after the fix, then 12, 16 and 86 adjacent passes (145 total), plan and type checks green. The test uses the supplied canvas and simulated inputs, not a physical controller or a physical change of monitor. The starting game.ts blob was dd5effec905f3dfe91f75572e854845a53018a4c; the mouse-only result is 08beac3848220c0fe7c2a1f74ef64f0be2acc405. Verify the independent pagehide change separately and together. A whole-suite and stored-ride gate is still required.
