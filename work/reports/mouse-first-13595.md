# PC150: the first click can be the pick

At 960 × 540, DPR 1, Text 150%, Face and normal motion, press Enter on Title, earn the first hand, move to Blight Curse and click. No preliminary click is needed. The held picture now stays put while a separate copy travels from that picture to the second weapon slot.

## What failed

The app looked for a mouse-owned page **before** the down that changes ownership. A hover alone left the keys in charge. On the exact T13522 plus Y13553 baseline, the unedited first-click test showed one picture instead of two at every C8–23 submission on this path. The empty-click control already passed. It was the empty click, not the subsequent hover, that changed the layout.

The down now also admits the ordinary submitted hand left by the keyboard when no key, controller, other contact or pending lift competes. It does not change the device, aim, hits or acceptance. The ordinary mouse path still has to accept the same card at release. The helper checks the pointer, deal, selected item and exact submitted art again against the held and projected pictures. The normal opening and return use the existing native projection and depth rule. Only a fitted mouse opening needs the fitted departure. No fake input, new renderer or grant path.

## Observations

These are app submissions through the test renderer, not browser pixels. Each case used a fresh save and earned the deal. The accepted H1 pick was position 1; down and lift still showed rest, followed by choice at the next submit. All 24 choice frames held gate 579 and simulation tick 555. Both H1 paths had one stationary picture through C7 and a second bright picture at all 16 steps C8–23. Each had exactly one replay pick at 579 and one equipped Blight with one filled pip on the HUD at gate 580, tick 556.

| Case | Press (x, y) | Held origin (x, y) | C15 flyer (x, y) | C23 / HUD |
| --- | --- | --- | --- | --- |
| Direct Blight | 479.875, 309.375 | 341, 192.5 | 210.929, 135.566 | W2: 52, 66 |
| Empty click at 2, 2 then Blight | 479.875, 322.783 | 341, 245.833 | 210.929, 164.895 | W2: 52, 66 |

Both paths used their actual 52.25 × 50 origin and the smoothstep to the 30 × 30 HUD inset. The existing two-hand case also passed: Thunder Bell at position 0, gate 1378, tick 1331 had 16/16 copies from 33.75, 201.083 to W3 at 91, 66. That ride already used the mouse on H1. Neither selected test limits the first mouse press to H2; keyboard-to-mouse H2 is not independently proven. No claim for other devices or the full suite.

## Reproduction pins

T13522 `2cb94fd4f5577db65bed3489464135bb6e6b8254`, tree `2451048e25ec80de0b2d93c2a822ff32d7497b7b`, T5768 profile. Only the four Y13553 files from Mouse13575 SHA-256 `7acb0305c865a3f228c979727d97bf82d384cfa402cb7fb8e35f92ae35109ad7` plus the unchanged regression test before this fix. The only code changes here are the two app files below.

| File | Bytes | SHA-256 |
| --- | ---: | --- |
| src/app/game.ts | 298992 | `0566c052d5eb704162b39c4add3d9da43c4d9e39a8c76bd7836d441e9466b6ba` |
| src/app/hand-mouse-flight.ts | 6729 | `7380d600d44245b0369be97ac50014b7c65eae3670a0a68b4eaaafb2216d53e3` |
| tests/app/mouse-first-click-13585.test.ts | 12342 | `2f6b52ac0fdea7071468e7cdcc727a975319505c3f82abee2a92d45abde013a6` |
| tests/app/pc-mouse-flight-13530.test.ts | 24150 | `ad0940170cdbda38ee820a10230525a22712a36733fab1d96a1951921f5e2232` |

Node 20.20.2. Plan check exited 0 in 52 ms (336 bytes, SHA-256 `450833f39f0d81eeb97d2b0d8df4896b84e8b7823134029d8960f256021b4725`). Full TypeScript no-emit single-thread check exited 0 in 30474 ms with empty streams. One single-worker STOCK run of the two named files exited 0 in 16541 ms: 3/3 passed, no marked exceptions, skips, todos or timeouts. All three stderr streams empty.

| STOCK output | Bytes | SHA-256 |
| --- | ---: | --- |
| stdout | 138084 | `92fededead215b9c3790458b9ad8dbfbd52f2308d4601b67b1e0ee5f169603ba` |
| JSON | 1699 | `0a4ed7a1d0e0f1190764a82938287873f1615319bc7e696d489ddb4ee86bf1d1` |
| As marked | 21 | `318be916033f7e81fb2cfaced6c5a7604aedb7cb08b394c2706c82e5fa19d4b1` |
