# Ride answers after close · 11416

On trial/phase2-11349 at a3ee283bd1662ef77101db977fbd28f7bca0c8e7 (tree a5055ed4dee407ac257a2aea5bda3d4364f47b7f), destroying the page during a marked Ride did not retire the press. A successful load then started a ride on the closed page. A failed load could instead put up a refusal.

## Evidence and repair

The clock test sends Enter on Title, checks the Ride mark before the door opens, advances another frame and waits for the work beside the real WorldBoot.ask. It closes the page before releasing the door. With the old code, success produced active state, one scene reset, one world begin, and both the run counter and in-memory rides moving from zero to one. Two missing-pack answers produced a refusal for LA1.1. Closing during the shorter kit wait still led to a door request, reset and run. On the early tool route, both fulfillment and rejection started a ride after close; after Back and a second press, the older answer started it before the new gate opened.

The existing generation check in game.ts:1141 could still pass after destroy. Core.landAnswer could call go, and begin counts a fresh run before onRun resets the scene and starts the world. The tool wait had no generation check at all. The page now retires its generation and clears the deferred asking at destruction. It does not open a new door after a closed page's kit settles. Early tool presses take and check the same generation as player presses. No change to Core, live kit error handling, Title loading, settings, save code or existing tests.

## Checks

Stock Vitest 5.1.2, one worker, no file parallelism or filesystem module cache, native JSON and as-marked reporter. Same tests/app/viewport/land-close-11416.test.ts both times (SHA256 007cf786950db7bc538e30721826e6900e44de19d5b4121b118466ffa412287c). The eight cases are clock success, missing, retry and live; closed short kit; early tool loaded, rejected and newer press.

- Before: exit 1 in 8958 ms, six assertion failures; live and retry passed. JSON SHA256 303e49b759eb0035b7f1bcc716a26a3274476c61defc75d2c19eb9f510f9d047.
- After: exit 0 in 9470 ms, 8/8. JSON SHA256 8c3f035769d75ab131b2f3e48bb117ca76d22ea30e9451cd29cba50bf0abbf2b.
- Controls together under tests/app, each .test.ts: viewport/turn-dispose-11294 (4), viewport/turn-restart-11292 (5), viewport/title-bars-11302 (6), world-ask (6), ride-last-bar (2). Exit 0 in 20919 ms, 23/23. JSON SHA256 ba587f0755146237ac20cc7ca4d8936a238b3aba73ea2bae1243d6dd764ac825.
- Membership matched. No skipped, todo, as-marked, timeout or unhandled failures. All three as-marked SHA256 318be916033f7e81fb2cfaced6c5a7604aedb7cb08b394c2706c82e5fa19d4b1.
- Node 20.20.2: tools/plan-values.mjs --check exit 0 in 59 ms, 336 bytes SHA256 450833f39f0d81eeb97d2b0d8df4896b84e8b7823134029d8960f256021b4725. TypeScript 7.0.2 tsc --noEmit --singleThreaded exit 0 in 33243 ms, empty streams. Successful checks had empty stderr.

## Limits

These are lifecycle checks with an in-memory save and simulated renderer, scene, kit and world door, not browser, hardware, visual or full-suite results. WorldDoor.enter promises not to reject: missing packs exercise real refusal; rejection is tested at the kit boundary. The two independent kit gates test ownership, not production download timing. Work already started can finish, including WorldBoot's internal second attempt. Closing prevents delivery to Core, not background I/O. The discarded core can still report its original pending ask; the test checks it never receives a late answer. Calling new controls after disposal is outside this check.
