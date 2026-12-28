# First upright pick: Lance and New

Start a fresh touch ride on LA1.1, seed 20261202, upright 393 × 852 CSS pixels at 3×, 100% text, full motion. At the first earned hand, hold Knight’s Lance for its details, release, then tap it again. Count choice frames from zero. At C12 the travelling Lance crossed the New word even though the badge count was correct.

The fix defers the single New pill and its word together when the independent flight crosses the pill. The card still fades normally. Neither the stationary picture nor the flight changes position, fit, timing or opacity.

Run `node node_modules/.bin/vitest run tests/app/portrait-flight-new-14985.test.ts --maxWorkers=1 --no-file-parallelism --fsModuleCache=false`. On the test-only revision the C12 check reported `["e","w"]` instead of `[]`. The submitted Lance and word changed from indices 58 and 43 to 56 and 58. Both still intersect at full opacity, but the word now paints last. Rest, C9 and C15 were unchanged. Reduced motion fades without a second picture, and the award waits until after all 24 choice frames.

Measurement note: the native image estimate of the label centre was (222, 1141.5); the submitted box centre is (222, 1143) in device pixels. The unchanged offsets sample (217.5, 1152) and (240.5, 1152), 1.5 pixels below the original reference points. Both still map inside the measured nontransparent source patches. This checks submitted order and two ink neighbourhoods, not a new browser capture or every pixel of the flight.

Plan and type checks passed. The focused test plus portrait Banish flight, calm Heart, second departure, pick labels and long press passed all 13 cases in six files.
