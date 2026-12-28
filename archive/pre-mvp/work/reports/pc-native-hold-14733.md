# Native PC150 first press — Y14733

On the retained 14731 test branch the first primary Face press now keeps the three native card badges and the first lesson. This is a live app-loop submission check with external rendering/world boundaries, not browser or pixel proof.

## Scope and reproduction

- Base agent/pc-plain-flight-14684 `ceeb9f1a92f419bc31c31d375d0383df8be6f4f4`; test-only `076768c14e1dd8eb25dea85c8ca119576aee0bd2`; fix `fdf95355a687d96f12c3023cbcba287058421769`. No 14626 import.
- Immutable test tests/app/pc-native-hold-14731.test.ts SHA256 `4090e9042c6ee70d180777196cf90eb2049df3c514b86d331beb35c308fa74b7`. Production src/app/hand-portico.ts SHA256 `061bddc3597b07dcd7fc3c1d3a8a74a736a21993eed54988d18cf55bbf1e2dce`; production-only full-index binary diff SHA256 `19bd64565cc28f3573cf6d544e2bb63e3989e8a9b6908ece02736a07cd7ddc8e`.
- Fresh earned hand, text 150, Face full motion, no pad, 960×540 CSS and backing at DPR1. Hover (480,309) directly from keys, no blank click. Only card:1 (Blight Curse) at the point. All three drawn/hit boxes kept at x 24/331.25/638.5, y 153.25, width 297.25, height 312.25.
- G579 hover: New 1/1/1, first instruction 1, tools 0. Original down0 G580 through down17 G597: 2/2/2, 0, 0. Fixed: 1/1/1, 1, 0 throughout; named face, portrait, controls, plate clearance and twelve native slots checked. No prior keyboard confirm.
- Valid lift: C0 G597 1/1/1 and no instruction; C13 and C23 one remaining face plus flyer. C0–23 no grant, replay or credit yet. Timed interpolation checked to the second weapon slot (52,66,30,30); HUD one pick position 1 at gate 597, one new rank-one weapon, first instruction only credited. Cancel and slide to another card grant nothing. Model gate numbers are not browser timestamps.
- A direct press had no fitted mouse receipt. The old fallback returned the undecorated page during synchronous lookups. Reuse the ordinary first native rim and lesson preparation only at eligible rest; register as ordinary, never a fitted landing. No demand trim, action, timing, input, hit-area, flight, assets or data changes.

## Measured checks

Node 20.20.2. Stock Vitest run, tests/app basenames below plus .test.ts, --maxWorkers=1 --no-file-parallelism --fsModuleCache=false, default/JSON/as-marked reporters. Original RED: pick failed only at down0 (New and Choose); cancel and slide passed. Green 3 + 41 + 26 + 37, no skips or marked cases. Plan tools/plan-values.mjs --check (336 B); TYPE node_modules/typescript/bin/tsc --noEmit --singleThreaded (empty streams).

- nativeRed: exit 1, 14.756 s, result.json SHA256 `1b810b1718d27f2144e7d03110555e8081eef5e125987472992c134688051ca2` — pc-native-hold-14731.
- nativeGreen: exit 0, 15.439 s, result.json SHA256 `4314312ad0101464c3f587ddd018f5c1a387ec54c8913ab1569f35ab88f246a9` — pc-native-hold-14731.
- adjacent: exit 0, 120.881 s, result.json SHA256 `fa7639cd5370279c2c1fed29119ece4b2e55f10a8688b617205ce218f7f79b40` — pc-dense-hand-13707, pc-dense-hand-14640, pc-dense-origin-14640, pc-first-labels-11835, pc-hover-14542, pc-mouse-flight-13530, pc-near-safety-11949, pc-repeat-entry-14442, pc-return-calm-13402, pc-return-default-13327, pc-return-large-13355, pc-return-large-calm-13420, tablet-refit-lance-11828.
- dense: exit 0, 49.578 s, result.json SHA256 `5034949a65d268243a154c9480d5925940ab8a0e928c02d60a8689803a28a5d9` — pc-held-reading-14649, pc-plain-reading-14656.
- controls: exit 0, 113.513 s, result.json SHA256 `8282f799a68165b8f55f754b07baa9826b85b620aff045652d73e2f0138758ee` — pc-demand-13857, pc-dense-key-14039, pc-dense-mouse-14040, pc-dense-pad-14122.
- plan: exit 0, 0.057 s, stdout SHA256 `450833f39f0d81eeb97d2b0d8df4896b84e8b7823134029d8960f256021b4725`.
- type: exit 0, 33.813 s, stdout SHA256 `e3b0c44298fc1c149afbf4c8996fb92427ae41e4649b934ca495991b7852b855`.

## Preserved boundaries

Y14726 stopped before tests on copied-index stat differences. Read-only checks proved identical objects and permission modes across the sparse inventory. Y14728 initial diagnostic RED included a mistaken dense strip expectation and a legacy secondary press entering choice; its post-inventory I/O guard stopped. Y14731 measured the actual native named face and retained primary, cancel and slide; its original post-RED I/O guard stopped (full avg10 1.12%). All stops and original evidence retained. Y14733 separately admitted that exact clean test commit, fixed 12 s quiet interval after each full inventory before the single post-inventory sample, unchanged thresholds. No rerun of the stopped RED.

The separate PC100 DPR1 characterization kept the badges and both instructions on down but flagged the rack and New at C0; unresolved and not admitted here. Check secondary and middle buttons on integration with 14626, then recheck the exact primary path on a protected real page. This base alone does not fix secondary activation.
