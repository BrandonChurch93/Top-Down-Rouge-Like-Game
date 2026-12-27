# Landscape: keep the rays turning after the entrance

At the first touch offer, LEVEL UP stayed lit but its rays vanished. On trial `e7df3ea09e5574c32c5549dc565e08d3814cdf57` the schedule advanced correctly from 47/2880 to 48/2880 of a turn. The entrance named a drawing depth for the heading. The touch offer did not, so the app's effects painter received no words.

## Change

For the native first hand in full motion, `src/ui/lay-transept.ts` now names the title and brackets it with the existing behind-words and over-words marks. The touch choice carries that title. The app still supplies the angle, the words' light and the Flashing setting. The change adds no clock, sweep or spark source and does not change the input path.

The entrance returns before this block. The block excludes keyboard offers, requires turning rays and checks that Reduce Motion is inactive. A separate still-rays block requiring Reduce Motion cannot run on the same offer. This is a source-level distinction, not a test of a combined branch.

## Measured

The four cases in `tests/app/landscape-full-rays-15181.test.ts` earned a first hand from Ride at 852 × 393 CSS pixels, DPR 3, zero insets and 100% text. Standing reached simulation tick 542 with Flashing on or reduced. Steering with five moves reached tick 429 with Flashing on or off. All four passed the last entrance frame and failed at the first rest frame before the change. Test-only commit: `c69a6eea2ac17c4dfe01a61e1f80078e81756cea`.

All four passed unchanged after the fix. The tests check the entrance's ray visibility, then compare mesh positions, UVs and indices at E47, R0–31, the steering release and the choice. The fan turns at the scheduled rate and fades with the heading through C11. No rays remain at C12–23. Flashing on does not repeat the entrance sweep; reduced and off keep a steady highlight that fades with the letters. A fresh selection grants Lance once and credits only the first-card lesson of the two hand lessons.

Plan values and the full single-threaded TypeScript check passed. Focused controls passed: landscape opening 14897 (4), ride entry 15000 (27), hand-show (14), level-up-show (13). Total with the new cases: 62 passed, none skipped, marked or pending.

The app loop uses stand-ins for the renderer and scene. It checks the submitted depth order and actual effect meshes, not browser pixels, mask output or hardware frame timing.
