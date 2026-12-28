# Let go on pagehide, even without a visibility change

Phase 2, Y11638. The author started on trial/phase2-11582, 2b39f16f. The affected game.ts preimage is identical on 41945c39. This edit is distinct from the client-point refit.

## What failed

Twelve baseline tests passed. In the isolated pagehide cases both thumbs were held at tick 35. At scales 1 and 1.125, Escape brought the two control discs back at tick 36 without fresh contact. Old leftward aim persisted at ticks 37 to 40.

## What changed

Release held inputs before sending the app away from the shared lifecycle watcher. Do not depend on a separate visibility notification. Preserve the single background action when both events arrive. This changes neither the two-thumb settings nor which way an already committed attack goes.

## Evidence and limits

The author measured two failures before and two passes after, six paired-event passes and 42 control passes. The pagehide-only game.ts is b64a1f0dea0ef0a1ced02d4def0a3f5fd9407278 from dd5effec905f3dfe91f75572e854845a53018a4c. The combined file must preserve the mouse refit as well. No changes to data or stored ride files. These are synthetic lifecycle, pointer and app-clock tests, not observations of physical browser suspension or proof of the full replay gate.
