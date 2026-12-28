# First sideways touch choice at native phone density

The submitted rest already held three columns and both rows of the combat rack. The departure required one backing pixel per point, so a phone with three lost the submitted picture at the first choice step. The award itself still worked.

## Scope

For the first sideways touch hand at 100%, keep the phone's reference density from the submitted rest. Check the backing dimensions against the point size times that density, require a single deal and recheck it through the choice. The existing window rule checks the safe and block rectangles separately: their left edges here are 48 and 177 backing pixels. The existing flight already converts between these anchors.

No entrance, grant, timeline, data or input change. The unnamed zero-inset window is distinct from the reference-inset phone. That control still uses the ordinary fallback, including its misplaced choice strip. The second hand, larger text and other device paths gain no new eligibility.

## Evidence

The app test earns the first hand from Ride and taps Lance at (214, 220.25) CSS points on an 852 by 393 viewport with a 2556 by 1179 backing. It observes composed submissions at the render boundary, not browser pixels or physical hardware.

- Before: both motion modes failed. Six New labels at choice step 0; weapon slot two centred at (418.5, 90) instead of (180, 219) across steps 0–23. The travelling copy was absent at step 23. One pick still granted Lance.
- After: columns centred at 642, 1278 and 1914 backing pixels retain one New per visible card. All twelve homes stay put. The bright copy leaves the submitted picture at step 8 and at step 23 exactly matches the first combat picture: (144, 183), 72 by 72. With reduced motion the ring holds (138, 177), 84 by 84, for all 24 steps without a flight. Both rides grant once.
- The first version of the new test compared a pulsing child's top edge as serialized text. A one-unit floating-point difference at steps 2 and 9 led to a test-only correction: compare exact centres and dimensions instead. No tolerance was added. A plain export could not validate sparse membership and supplied no test evidence. The corrected test failed on both motion modes in an independent sparse checkout without the source change, then passed all three cases with it.

Stock checks: 3 focused cases, 6 landscape cases, 26 fitted and sideways entrance cases, 15 transept cases and 10 portrait and flight controls passed. Plan values and the full single-threaded no-emit type check passed.
