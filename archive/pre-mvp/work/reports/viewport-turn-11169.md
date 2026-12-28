# 052 · Physical turns during a paid hand

The canvas kept its old size while the core deferred layout. Turning 1024×768 to 768×1024 clipped 256 CSS pixels at the right; turning back clipped 256 at the foot. Recomposition without a fresh hand receipt could also replace the fitted cards.

## Choice

Capture the last eligible field, stick and interface together once per physical turn. Center the opaque picture inside the new safe area without cropping or enlarging it. Put only scene ground behind it. Repeated resizes reuse the original picture. Retire it when the layout actually changes, including small changes without Pause, or when a warning or changed screen takes priority. The picture accepts no taps and earns no lesson credit. The core still owns the view, freeze, focus and input guard.

## Evidence

On trial/phase2-11125, all three cases in tests/app/viewport/turn-11169.test.ts failed before the fix and passed unchanged afterward. They cover a round trip, repeated resize with asymmetric insets, and a small change without Pause. The base failed containment both ways and changed the forward hand. The fix preserved one page, three New labels, both lessons and 12 gear slots. A stale lift and Resume awarded nothing; a fresh Longbow pick granted one rank.

All 79 existing checks passed: tablet-resume-10874 (6), tablet-guard-11031 (6), turn-keeps-hand-focus (53), escape-at-window-settle (5), held-touch-pause (9). Plan and TypeScript checks passed. No data, rides, simulation or clock changes.

The test traces renderer submissions and Pixi transforms with a fake ground provider, not pixels. It includes draw-time refreshes and does not isolate status reads. Without ground, uncovered areas remain black. Verify real floor continuity and legibility in a browser. Mid-turn controller loss, context recovery, faults and destruction were not injected here.
