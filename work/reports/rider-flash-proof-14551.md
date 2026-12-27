# Rider flash proof: what may change with the setting

Proof tools only, from 9d4eb29f6f251ed5f1da9197b41df14830aa5a68. No change to the game, painter, data, replay, thresholds, approved references, stored proof or historical sheets. No new capture or look judgment here. The historical painter check remains RED.

## MEASURED: the original failure

The preserved earlier capture held 72 PNGs and two ride records (15,601,490 bytes; receipt SHA256 55083a10f39fa0c2166a6403448d5c60cb17eafd524ba139d693edb752ad0341). The old still assembler stopped before writing: wide reduced today, step 5995, before the hit, was not the picture of the first row. The old motion reader made the same comparison. The test-first commit d3bbc3fec54b027bc6240d26bc17db86556f74c8 reproduces both refusals with a synthetic ambient change alone.

In copies of the real cuts, on versus reduced today at offsets -1 through +4 differed by these counts of RGB pixels:

| Window | Hit step | Before | Hit | +1 | +2 | +3 | +4 |
| --- | ---: | ---: | ---: | ---: | ---: | ---: | ---: |
| Wide | 5996 | 1904 | 12665 | 12123 | 12182 | 1387 | 4688 |
| Upright phone | 196 | 0 | 16285 | 16575 | 17983 | 0 | 0 |

Before the wide hit the same tick 5875, gallop-3, origin (820,401) and size 266 by 235 held across rows. The changed pixels were in [166,238) by [144,195) of that cut, visibly around sparks by the front hooves. The rounded luminance test counted only 1804. A flat cut cannot establish draw ownership. Within each setting every pair among today, A and B differed on each lit step and on no other step, both windows. This proves neither a new rider-only match nor the quality of any look.

## Picks and checks

- Keep whole PNG byte identity and exact decoded RGB equality outside the flash against today's picture in the same setting. All lit pairs must differ at every step. Count any nonzero channel difference, including one blue unit. Use one reader for stills and motion, before either writes. Verify source and PNG hashes, painter, replay, settings, selected pack lists, offer shares, cap, plan pulse, data colour, field, timing, geometry and row order.
- Compare the actual drawn pose, placement, lance and gait across every row. Outside the flash also compare ordered rider and mount frames, bounds and alpha. The page renders a second control with all other named leaves suppressed across the canvas. Anonymous shapes are enumerated and retained. This is a masked scene, not a pure rider extraction. Require identical masked PNG hashes; an anonymous effect could still fail this stricter control. Restore the layer switch and check the full picture in a finally block. Only the original full cuts go on the sheet.
- Only the exact historical JSON (SHA256 3d9a9388a1d73adf8829125d6184ee09b3921bfa3a408f272969b4ecc3e1c767) keeps the old pre-hit whole-scene comparison across settings. It does not bypass the painter check. Neither reader accepts old cuts as new evidence. Do not add controls after capture.

MEASURED: `python3 tests/world/rider/test_flash_proof.py -v` passed 11 tests using disposable synthetic inputs for both readers. Cases include a changed layer, missing masked draw, single blue unit, bad step, field, scale, source, PNG, pulse, row and one lit collision. A separate synthetic exercise of the capture function verified restoration after an exception and rejection of a changed restored scene. Node syntax check passed. No browser run. Both consumers refused unaltered copies of both earlier rides for missing provenance. The per-frame measurements above were separate diagnostics, not accepted proof.

The first legacy test copy omitted the Vite prerequisite pipeline/art/boot-list.mjs and failed at startup before collection. A separate complete sparse T control with the pick and five Git-pinned original proof files verified all sizes, hashes and identities. Running the revised `tests/world/rider/flash-offers-sheet.test.ts` against them gave 9 passes and 1 failure, no skips or todo. Both original windows name painter f207e8319bdbab96f64c610eb561f64ed48efe0cbf610843461d2882f05b4c97, not 90a55c2fa04ac41b99418531ba88901b840baaad9a6f0bbcddee22ae556a3a58. The old wide hit was 4384, not 5996. None of the 72 corresponding PNG hashes matched the historical record. The five originals were unchanged after the control.

## UNKNOWN until fresh proof

An independent protected capture is necessary. Use empty scratch and proof locations, the matching pack files and the stock commands in flash-offers.mjs and flash-offers.py. Motion also needs its own matching wing inputs. No wing assembly or full suite was run here.

The motion test's existing strict noise rule still matters. Applying its linear-light formula separately to the old scratch cuts gave wide reduced B about 0.057397 of today-on against the window's maximum noise 0.083624. That would fail even if draw controls passed. The phone minimum was 0.042154 against 0.010525. Do not substitute a lower per-mode noise or turn these diagnostics into a pass.
