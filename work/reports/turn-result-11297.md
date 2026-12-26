# Y11297 — FALL and resize at one gate

On cc92963b210c35e3a17351b0b626ef07694c287d (tree c1c79fa7a74bee1781b47f2fcacd2bbba9d8943d), the app logged FALL then freeze. FALL ended the run. The app's ended branch counts the death moment and result rise but never reaches the live window rest. Defeat stayed on the former layout; a later window on Defeat did not displace that pending destination at exit.

## Repair

In src/app/core.ts immediately after afterEnd (base line 3439), only if the same run still stands and a relay exists, take its latest spec, clear the relay and call applyWindow. The existing ended return in applyWindow precedes view, thaw, turn counting and pause. A later result resize lays directly; leaveRun no longer finds the old destination. A removed or replaced simulation fails the identity check. No new interface, start/restart changes, rules, input ordering, settlement or cap changes. One hunk, +7 lines, 300832 → 301146 bytes; ba22952d46237f89e41233f4e3e6a733bfa2cd10 → 6b4d16366d9caf334957612240f63389bec0523b.

## Proof and limits

The clock app uses a memory save with the single Revive purchase via changeAccount, a touch Ride, and one HP-zero fixture as in revive-guard-look. No injected prompt, end, event queue or relay. The real guard elapses; the test dispatches touch down/up on the shown FALL, then a window resize before the next animation frame. Touch Main and Settings check the exit. Events are synthetic EventTarget events, not browser-trusted gestures. The test replaces the display and asset boundaries; it does not prove natural combat, pixel output, network behavior, playback of an HP-edited run, or a live browser. No browser, build or compiler run.

Before repair, both cases left 1024×768 ipad pending at Defeat on a 393×852 canvas with scale 0.3837890625 and y 278.625. Without another resize, Main alone recovered. With a 1100×800 resize on Defeat the relay stayed pending and Main reverted to 393×852, including backing and CSS. After repair Defeat itself was fully upright, not pending; the later resize persisted through standing Main. Root transform was identity.

Additional coverage checks two resizes before one gate (last size and asymmetric safe area), FALL without resize and ordinary no-Revive death without resize. The standing layout identity, gate, replay, state hash and cap are checked through the result; no view/thaw/pause at the ending gate. The HUD belongs under the death moment, not in the result rise. The first cold cross-family death submission logged a previous composition (pause, rise, fall) before draw drained outstanding forms, even though the root was reset and no held sprite was reported. The remaining four logged pause alone. This is an unresolved first-paint boundary, not evidence of an active Revive or a pixel-level pass. After draining, the exact death countdown showed no FALL or Main control; Defeat then rose without pause or FALL.

## Verification

Fresh T5768 selection, Node 20.20.2, stock Vitest 5.1.2, serial Check11260 command with native JSON and as-marked. Pre/post inventory seals matched within each command. No skipped, todo, marked exceptions or timeouts. Only the intended red failed; all passing runs had empty stderr. The red and green used identical 9377-byte tests/app/viewport/turn-result-11297.test.ts (SHA256 406cf78e2ec2bfd5864e18a73cae2e6b935088a683c0d7c98dc8405c1d8ab529); additional coverage used the final 11511-byte file (SHA256 5e5493f26d9225b82442cbdf5f21895b191e61568952bf22c1c0055c668f23f3). Counts below are per selection, not additive across revisions.

| Selection | Exit and assertions | Native JSON bytes and SHA256 |
| --- | --- | --- |
| Baseline red | 1, 2 failed | 4057 7b28d0f4dbf83ce54069ce905b16c5acdb5fd7d253c9db18ca5769485fc94b37 |
| Same test green | 0, 2 passed | 1230 24969a01dbcb215f8ba21675cc11d4048fb90dd212487113a1a8c480f831adcb |
| Additional coverage | 0, 5 passed | 2058 0ca46276a977c681a94efeea9037c9b6285cd72f73cb1e031e828e36f22439b7 |
| 11212 / 11211 / 11227 / 11220 / 11226 | 0, 4 + 6 + 6 + 2 + 3 passed | 6469 df9dce8e7657853c438a0fa443ec7044057320451b74908b82705eb8a1fa3d29 |
| since-end / run-screens / death-moment / results-rise / revive-guard-look / forms | 0, 6 + 12 + 6 + 11 + 4 + 16 passed | 27785 8834d189774c6b2f016f09f246a5681202c2310f2da716401f0197402b2e0505 |
