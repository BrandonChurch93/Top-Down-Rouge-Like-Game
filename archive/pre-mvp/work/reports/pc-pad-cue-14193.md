# PC125 Xbox: show where the accepted weapon goes

MEASURED on the trial loop. The Xbox button labels and the award were correct even when every destination cue was missing. The same eight tests went from eight failures to eight passes. The 46 existing controls passed. This is evidence from submitted pages, not screenshots, browser timing or physical controller testing.

## Decision

STATED: 037 rules 6, 12 and 14 require the chosen icon to travel into its HUD slot, or just light the slot under Reduce Motion. A choice part, a ring around the rider or a later grant does not establish this.

The dense controller path compacted the faces and changed the legends. It had no accepted departure: liftOf excluded pad sources and the departing keyboard reading required the keys lesson. The independent PC150 presenter is not an input receipt for this hand.

Builder pick: let the same accepted-lift closure remember whether this was the controller confirm. Require the actual pad source, controller reading, Xbox bindings, a weapon, the dense PC125 geometry and the existing submitted-page, single-pick and contact guards. No ID matching. A connected pad, a lesson change or a key arriving during the choice cannot mint this receipt. Keep the same hand, chosen card, previous card identities, gate, layout, window, turns and submitted-picture retirement checks. Do not change device facts to get a keyboard cue.

In hand-portico, keep the current legends and compact faces. Share the existing pad rack check at the actual text size: twelve distinct matching pinned HUD hosts after the dim, not a borrowed PC150 panel. Reuse arcadeDeparture for the pulse offsets, art, gold stroke and seated tail, and layerPickFlight for the crossing. No change to the simulation, saves, schedule, lessons, tool actions, layout data, keyboard or pointer bindings. Outside the initial unqueued, new-item deals with the starter weapon and then two weapons, the new presentation declines. A relic selection, rank-up or fallback is not a new Xbox weapon cue. No additional grant or pip is made by the presenter.

## Submitted pictures and awards

MEASURED: 960 × 540 at DPR 2 and 1280 × 720 at DPR 1.5, both 1920 × 1080 backing, 125% text. Standard simulated Xbox from Title or Enter then D-pad Right on H1. Hold A across two reads, release; H2 starts at Bell. Mixed runs also send Shift after H2 C11; the lesson changes to keys, but the single accepted cue continues. The test uses the real clock loop, earned deals, bindings, UI composition and replay inputs, with browser, scene and renderer boundaries substituted as in pc-dense-pad-14122. It reads the page submitted at render. That older test checked the flight timer and grant but not this intervening ink.

| Pick | Held art x,y,w,h | Slot x,y,w,h | First HUD art x,y,w,h | Frozen tick / gate | Replay pick |
| --- | --- | --- | --- | --- | --- |
| H1 Blight Curse | 692,435,104.5,100 | W2 98,126,72,72 | 104,132,60,60 | 555 / 581 | position 1 at 581 |
| H2 Thunder Bell | 97.5,387.5,104.5,100 | W3 176,126,72,72 | 182,132,60,60 | 1331 / 1381 | position 0 at 1381 |

Red before product edits: 16 earned choices, all grants correct. Full motion had the card copy only, zero of 128 owed extra pictures C8–23. Calm had the fading card C0–8 only, zero of 192 owed slot strokes C0–23. All eight failed at the accumulated presentation assertion after both grants.

Green, same test bytes: all 384 choice submissions observed. Full motion has exactly one extra clear, bright contain-fit picture at alpha 1 on 128/128 required frames; every edge follows the smoothstep from held art to the actual next HUD. C22 is still traveling, C23 is settled even though the flight part is null. Calm has exactly one unobscured-by-clip gold stroke at the matching slot bounds, full element alpha and authored stroke alpha, 192/192; no extra art. All twelve slots and filled pip counts stand unchanged during choice. New counts follow visible faces. The next submit advances tick and gate once, adds just that rank-one weapon and its one filled pip, with no residual light or New. No extra picks, relics or charge changes. The red and green logged origins, source pictures, label counts, device sequence, picks and first HUD records compare equal apart from the added cues.

## Reproduction and receipts

MEASURED: local agent/pc-pad-cue-14193 based on 98a66fa1a05aa16521ae9615c1a8d4c5f6a31e6f, tree a0cf258762782140b5715186f570c9f89ef14ba8. Both ordered parents, raw commit, full tree, tests, T5768 raw/names/index, 87 integrated and 5 final Git IDs matched Tablet14143; 53 and 3 selected disk pins at admission. Full tally 87567/7612/5468/4633; T 16630/7612/5401/4633, 355672654 bytes. 44 named heads before and after stock: 3343 bytes SHA256 e34ce392757a8746beb84e3d4ebd3aa736c5a1e7a7333b07dae60931d4e0616f.

Official Node 20.20.2 archive and binary verified, npm 10.8.2 ci --ignore-scripts --no-audit --no-fund --no-update-notifier, expected Vitest 5.1.2 engine warning. Offline thereafter except head check. Eight effective CPUs. Admission 16669/19551 MiB RAM/disk; before red 15757/18625, green 15747/18618, plan 15744/18614, type 15743/18614, controls 15748/18610. No OOM. Fresh private stages, no retries or baseline writes.

Stock invocations in checkout order, with NODE pinned, STAGE separate per run and arguments below:

```sh
timeout -k 5 440 /usr/bin/nice -n 10 "$NODE" node_modules/.bin/vitest run "$@" --maxWorkers=1 --no-file-parallelism --fsModuleCache=false --reporter=default --reporter=json --outputFile.json="$STAGE/result.json" --reporter="$PWD/tools/lib/as-marked-reporter.mjs"
```

Red then green: tests/app/pc-pad-cue-14193.test.ts alone, 13086 bytes SHA256 560f2515323ebcfb7e0693f65a16b0e0d9572f01e5feb6c4b39137b58981fea5. Then pinned plan and type. Then controls under tests/app in argument order: pc-dense-pad-14122.test.ts 8, pc-key-backing-13814.test.ts 8, pc-dense-key-14039.test.ts 12, pc-dense-mouse-14040.test.ts 16, pc-pad-flight-13761.test.ts 2. Native files and assertion names checked; no marked exceptions, expected failures, skips, todo or timeouts.

| Run | Exit / elapsed ms | Result JSON bytes and SHA256 |
| --- | --- | --- |
| Red 0/8 | 1 / 31033 | 5125 9b38853ec6ad0887331c3c033d60c383fc3b58cc22d14ad6bf38c66c64a0c3ab |
| Green 8/8 | 0 / 30950 | 2397 6cf84e31777e0b339c86bfd366ca68e6f577e46457eb12b6b893585aea07e5aa |
| Controls 46/46 | 0 / 142239 | 11521 07ad7c49b56b301e2760de0ca5682262de2dbbb9675af9a463e3299e666e63ae |

Streams in bytes and SHA256:

- Red out 67229 0d12ae397a2c9b302c5bfdf2ee58a630c3b6c24e845cd01d6f219b19bd3cf69f; assertion stderr 6511 fe0745faa87fa6c4221d9768051b1b9ac949291cb1f639917427222d53f12d67.
- Green out 91441 3c76a76b7a67fb9ee9cc759e3f113097d10eac086c836b1d046075057add8317; controls out 464913 8712ed05130cfaf9b79b3ea8c83a5d66fde30db19a4404cc77e9e249a2617ede. Both errors empty.
- Nice 10 pinned node tools/plan-values.mjs --check (180s): exit 0, 56 ms, 336 450833f39f0d81eeb97d2b0d8df4896b84e8b7823134029d8960f256021b4725, stderr empty. Nice 10 pinned node node_modules/typescript/bin/tsc --noEmit --singleThreaded (7.0.2, 440s): exit 0, 32240 ms, both streams empty. Empty SHA256 e3b0c44298fc1c149afbf4c8996fb92427ae41e4649b934ca495991b7852b855.

Runtime, 5481 installed files and seven internal bin links, both locks, selected paths, blob bytes and modes checked against baseline separately from the declared delta. Baseline manifest 3753434 bytes SHA256 1845d5c90b9d0ae4ed117ec8ca3f7e7a66d2b0e0ce77a3f792a6d1c45658144d, equal through controls using original Git bytes at the two edited paths and recording new hashes separately. Only two ignored files added under node_modules/.vite/vitest: CACHEDIR.TAG and project results.json, produced by Vitest cli-api.9v9AxcPO.js, ignored by .gitignore:2. No tracked staging or remote writes.

UNKNOWN: rendered pixels, hardware, browser behavior on the patched build and unrun routes. No full suite, production build or replay sweep claimed.
