# 11226 · Continuity of the field during a held tablet turn

The old page is correctly darkened. The new stretch of the floor was not: the scene adds just a detached base behind a single opaque capture, while the veil belongs to UI composition. The stock test reproduced the mismatch at the renderer boundary on all 75 shaded submissions. With the repair the submitted colors and strengths matched on all 75, and 25 ordinary HUD submissions had no veil in either run. These are layer observations, not measured pixels.

## Source and repair

- In `src/ui/binders/level_up.ts`, `dimHand` sets the play dim's light from the hand moment's field share or the Level Up setting. In `src/ui/compose.ts`, the `el.dim` branch resolves the style and lays a whole-window rectangle. Its fill alpha is one minus the specified light when present, otherwise the style alpha. Pause uses the play style. The plain shape painter in `src/ui/paint.ts` multiplies fill alpha by item alpha.
- Only that dim branch tags the item with `DIM_LAYER`. An enumerable symbol follows object spreads, including the fade's alpha adjustment, without changing serialized keys. A geometric lookalike, HUD fill or other untagged shape cannot opt in. Symbol-aware object inspection can see the new property.
- `src/app/game.ts` keeps one reference to the last accepted submission's items, not a new scene or copy. Composition builds a fresh array; the cross-fade builds a new list or returns the incoming page. Normally this aliases the standing page. A prior UI list can remain reachable until submission replacement or retirement. No per-frame scan. The existing eligibility checks, context-loss handling and interruption priorities stay in force.
- `src/app/turn-picture.ts` scans once per capture. Each positive dim contributes one sprite using the shared white texture, tinted and faded from that exact item. Order is detached floor, submitted dims in page order, opaque captured picture. Each placement sizes the sprites to the physical canvas and hides them if there is no floor. No additional render pass, texture capture, readback or change to live play. The existing layer owns and destroys the sprites with its children; the borrowed white texture is not destroyed. The floor and owned capture retain their separate release paths.

## Regression and controls

The new test uses the app's clock-drive and touch conventions with mocked rendering, field and kit boundaries. It independently observes the source window fills, checks against the actual setting, moment or style, and inspects the visible output between floor and untinted front. It checks one capture per turn, settlement and disposal. Older geometry walks could pass with missing shade. The test was identical before and after the production edits.

| Actual route | Submitted alpha | Stock missing / held | Repaired mismatches / held |
|---|---:|---:|---:|
| Live HUD | no dim | 0 / 25 | 0 / 25 |
| Entrance in progress | 0.040000000000000036 | 25 / 25 | 0 / 25 |
| Paid reroll, Level Up, gate 684 | 0.6 | 25 / 25 | 0 / 25 |
| Pause, reverse turn, gate 708 | 0.75 | 25 / 25 | 0 / 25 |

Stock failed exactly the three shade checks across two cases; HUD passed. With the change, 46/46 ordinary tests passed across three isolated selections. No marked cases, skips or todos. Green stderr streams were empty.

| Selection | Exit | Elapsed ms | Native JSON bytes and SHA-256 |
|---|---:|---:|---|
| turn-shade-11226 stock 1/3 | 1 | 13109 | 2946 · a4f358ea52239c430033228300b5599ad6e13f9c9a8dc4282081d1d430e2bd49 |
| turn-shade-11226 repaired 3/3 | 0 | 13171 | 1449 · 9619f65274dd7c75522bbd9f50d79932d0bfc535086935a25b420db4b4f462d7 |
| turn-11169 3, turn-ground-11173 3, tablet-turn-invalidation-11180 6 | 0 | 39025 | 4058 · 7541b38e80694d289f6a9abfe64c2de6ed9b8ac10a1ab258381d35de9b48ac98 |
| controller-lost-underlay 22, cross-fade 5, level-banish-hand 4 | 0 | 11795 | 12769 · a5bdd7ac6d78d8a4358ad3a558481df1c390d8c0f17a4bb934824ad9a9a59dd0 |

## Reproduction boundary

Base bf9ca6bafb427ef5b99af9e746859e2687c1e4b1, tree 9d00bf09986bb6e06497315a70dc0d75abda9b96, local branch agent/turn-shade-11226. Retained NEW T5768 checkout, Node 20.20.2, Vitest 5.1.2, fresh private environments, offline, one worker, no file parallelism or filesystem module cache, 440 s timeout per run. Native, default and as-marked output retained; as-marked SHA-256 318be916033f7e81fb2cfaced6c5a7604aedb7cb08b394c2706c82e5fa19d4b1 on all four runs.

The base seal was rechecked before work and after each green group, accounting separately for approved changes by blob ID. Baseline: 16,470 selected files, 353,361,914 bytes; dependency inventory 5,481 files, 209,086,318 bytes, seven links excluding normal caches. Seal output SHA-256 2ffcb34f47d0d3e38c74ceb1a1a838b7a1f6b42919b146fe3e104e7e27de1498.

| Candidate file | Bytes | SHA-256 |
|---|---:|---|
| src/app/game.ts | 275023 | ac0b8fb8804c38c729c9574cc28de805db433606e22f0d9be00cc12fe01b514d |
| src/app/turn-picture.ts | 2617 | 16a12959f9258b6d16b957b09d8ac628c883f2c2ab97a770d9804cc841755d43 |
| src/ui/compose.ts | 179496 | da5ac9254089fa63b3aa96e3f06d9aae70e41bb0189a2a4513d42a81c6e1e1be |
| tests/app/viewport/turn-shade-11226.test.ts | 12512 | 90ad9836f97fbb2f6c3f0d5c030d02e88dc1ff8cb056b209c462f6a6d7c27b20 |

This is the isolated candidate, not a joined build. No type check, browser, GPU, device, production build, transfer or publication. A rendered comparison is still needed to judge the seam visually. To reverse independently, revert the three listed production diffs as a unit and remove the new regression and this report, retaining any neighboring work.
