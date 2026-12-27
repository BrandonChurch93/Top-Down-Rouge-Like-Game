# Landscape: keep the still rays with LEVEL UP

On trial `e7df3ea09e5574c32c5549dc565e08d3814cdf57`, the first touch offer kept its heading but lost its rays at the first rest frame. Addendum 044, rule 4 requires still rays in the light of the words under Reduce Motion.

## Cause and change

The entrance marks the heading for the effects painter. The unkeyed rest in `src/ui/lay-transept.ts` instead returned plain text, so `handShowFrame` found no drawn words despite a fully lit title and a schedule calling for still rays. The touch choice carries that rest from the head plate onward.

For the native first touch hand with Reduce Motion and still rays, the rest now brackets just the title with the existing behind and over depths and names its words depth. The painter receives the actual title box and light through the choice fade. No clock, animation, mask, layout measurement, input or lesson rule changed.

## Measured

Test-only commit `4f0b08ebcecd901367cc2c90d681df40017e3f4c`: both cases in `tests/app/landscape-calm-rays-15091.test.ts` passed entrance and failed at R0, where the app reported no rays. Both passed unchanged after the fix. The app earned its first hand from Ride at 852 × 393, DPR 3, text 100%, zero insets:

- Standing: simulation tick 542, effective Flashing reduced.
- Steering: tick 456, six moves, Flashing off. The thumb stayed down through 32 rest checks and lifted before a separate pick.

The test checks entrance E0–23, rest R0–31 and choice C0–23. It compares the app's ray mesh positions, UVs and indices against the stationary fan at the words' light and unchanged box. There are no rays before the letters or from C12 onward, no sparks or pip pulse, and no flight. A fresh Lance tap gives one grant on return to the HUD and only the first-card lesson is credited among the two hand lessons.

Plan values and the full single-threaded TypeScript check passed. Focused controls passed: landscape opening 14897 (4), ride entry 15000 (27), hand-show (14) and level-up-show (13). Together with the two new cases: 60 passed, none skipped, marked or pending.

## Limits

This is app-loop evidence with renderer and scene stand-ins, not browser pixels or a hardware timing measurement. The tests inspect submitted depth order and real effects meshes, not physical layer seating. Full motion uses the same unmarked touch rest despite scheduling turning rays; this separate source finding is not fixed or visually verified here.
