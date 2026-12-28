# First native Face release at PC100

On trial/phase2-14756 at c7249c1d4999959b5162ead956829249f3a11611, the first mouse press could retain the keyboard hand while held, then lose it on release. The launch gate required the mixed path for PC100, and the flight builder excluded non-dense PC100. That left the fallback picture in charge despite a successful pick.

## Reproduction and result

The new stock test earns hand one with Enter and no prior press, pad or steering. At CSS and backing 960×540, DPR1, scale 0.5, Face, full motion, it moves to (480,309) at G579/T555, allows three draws, holds the primary button G583–600 and releases without moving. The selected card is Blight Curse. Both lesson plates and a single New per face are present before release; the tips retire at choice, not on press.

- At 928e66f58a9bdc6bc87e854b314ca1154d906af7 the mouse failed at C0 and the keyboard fixture misidentified the surviving control at C9. Visible controls are renumbered after the fall.
- Test-only 2be1f40acda0e398d83d28e5a2094b3bdecc874b checks exact visible offer identities, extends PC125 and adds Steer characterization. Only PC100 mouse failed. C0 had 2/2/2 New and all twelve slots at y141.5. C22 traveler bounds were approximately (285.906,142.510,36.207,36.178); C23 had only stationary card art, not a seated traveler.
- At d1523746db67a91bbf0726c67d7dc19fe02639ce the same test bytes passed. C0 had 1/1/1 and six slots each at y63 and y103.5. C22 traveler bounds were (56.122,67.972,30.283,30.255). The C23 portrait at (52,66,30,30) matched the next submitted HUD icon exactly. Choice stayed G600/T555 for 24 draws, followed by one pick recorded for gate 600 and one rank-one weapon in slot two at G601/T556.

## Scope

In src/app/game.ts the PC100 launch also considers the keyboard-origin DPR1 full pick block. In src/app/hand-mouse-flight.ts only the native full-motion first hand from keys with a primary left press can take the new non-dense PC100 route. It requires drawn and hit rectangles to match and a left release, retaining the existing live checks, strip and cue exchange. No mixedPickBlock, input routing, award, timing, generated data or existing test changed.

The new suite compares the whole flight against the actual submitted HUD destination for initial non-dense keyboard, Face mouse and PC125 mouse. Reduced PC100 mouse checks no flight and the real HUD grant, not full-motion geometry. Secondary, cancel and slide do not pick; reroll spends a charge without picking. PC100 Steer set at rest characterizes the missing C23 seat, not success. PC150 Steer/Off from Settings are separate unresolved reports, not covered by this change. This is application draw-list evidence, not browser pixels or a claim about occlusion.

## Stock receipts

One worker, no file parallelism or filesystem module cache, default + JSON + as-marked reporters. The four green groups cover 127 tests in 22 files; red runs are excluded. The plan check used tools/plan-values.mjs --check; TYPE used node_modules/typescript/bin/tsc --noEmit --singleThreaded. Entries give bytes and SHA-256 of the raw outputs.

| Run | Passed | Exit | Seconds | JSON | Stdout |
|---|---:|---:|---:|---|---|
| nativeRed | 6/8 | 1 | 22.622 | 8314 3b75721f75065eadf2c9931179c9da4a640de4714f68466777dfdc4de04953ec | 27176 f7d24f55f06b2ac1b96eafdcc8f9a4ebd75c42446f6ac55a2ac382661469fdb4 |
| correctedRed | 8/9 | 1 | 23.944 | 8159 41e48d7d3e23194f127e78287ffcdb0bd79e6487ba5a64a6062d0806d10c6e81 | 27472 7d20a33b0a829381cc043835e26f26b1d88270a767b4e007b5cb6450f79966ea |
| nativeGreen | 9/9 | 0 | 23.551 | 2402 c047e1301a321b88def3528dc99af3b9a8c47254c5f45eb781b6447dee6ccfb8 | 26925 15bae611369d26d8accd3af2083326f5c1ca40ac5881bcdb6e8caf1896828e2a |
| first | 40/40 | 0 | 76.575 | 9302 39f62a6cbec85b8a2198c2e13e95e9e4b0e4e43c186921acc310fa9c4053a792 | 54336 cbdd2210124a8d80fa341a6f18d142e5852aec0cfd06dc4eb9ae4f94d1013dbd |
| adjacent | 41/41 | 0 | 122.252 | 13096 855c29a3761ed182e12fd72263ddb4742ed4a88db5df8649585e3ddbce5819b0 | 1030068 1bdf6eed8f58ed58f64ef6cc2512a3d492e8856ee29de819b765364ec374510a |
| controls | 37/37 | 0 | 116.905 | 9403 0f4ee016c9f00c74a7ccaf84a0b4b2c05d945ffb9c19b56d41e50fab69f73be6 | 291684 41b1e27f4a5fb03f4ada935556d1d53497c2880c61b04d9a6734637118204a34 |
| plan | checked | 0 | 0.058 | – | 336 450833f39f0d81eeb97d2b0d8df4896b84e8b7823134029d8960f256021b4725 |
| type | silent | 0 | 34.917 | – | 0 e3b0c44298fc1c149afbf4c8996fb92427ae41e4649b934ca495991b7852b855 |

### Exact green files

nativeGreen:

- tests/app/pc-native-release-14775.test.ts

first:

- tests/app/pc-native-hold-14731.test.ts
- tests/app/pc-hand-buttons-14626.test.ts
- tests/app/pc-plain-reading-14656.test.ts
- tests/app/pc-held-reading-14649.test.ts

adjacent:

- tests/app/pc-dense-hand-13707.test.ts
- tests/app/pc-dense-hand-14640.test.ts
- tests/app/pc-dense-origin-14640.test.ts
- tests/app/pc-first-labels-11835.test.ts
- tests/app/pc-hover-14542.test.ts
- tests/app/pc-mouse-flight-13530.test.ts
- tests/app/pc-near-safety-11949.test.ts
- tests/app/pc-repeat-entry-14442.test.ts
- tests/app/pc-return-calm-13402.test.ts
- tests/app/pc-return-default-13327.test.ts
- tests/app/pc-return-large-13355.test.ts
- tests/app/pc-return-large-calm-13420.test.ts
- tests/app/tablet-refit-lance-11828.test.ts

controls:

- tests/app/pc-demand-13857.test.ts
- tests/app/pc-dense-key-14039.test.ts
- tests/app/pc-dense-mouse-14040.test.ts
- tests/app/pc-dense-pad-14122.test.ts
