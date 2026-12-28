# Y2553 · Lost pointer, fresh keyboard reading

On the first earned Level Up, an unreleased mouse contact could keep the keyboard detail hidden after Pause and explicit Resume. Focus still moved. The defect was not an accidental pick or a failure to fit the reading.

## Control and reproduction

Main remained at `40919ba5005996b1f85b0218f126c685e028b74e`; trial/level-up-2519 at `31bb572f09e4907db2416afd95c73fab38537253`. Use its direct child agent/ui-wide-2546 `ad0d201c880756891c45e5efa45463dadba40623` (tree `5907351eab81bee07559d5cbe276c4bcf9c02de0`) as the positive control. The earlier trial had a separate fit defect. Also discard any sparse run without the kit register: its fallback cannot establish this symptom.

Required on-disk Git blobs:

- `public/assets/ui/kit/register.json` — `26cc21468efec157fed6190c5272287eea6554a2`
- `public/assets/pictures/pack.json` — `a04a1178a9832eecd3ba993629c44c358e69bd58`
- `public/assets/items/pack.json` — `039638ff50b461275253a440cbffba3dc7cea3f0`

The test uses createAppGame in clock drive, its installed event listeners, the real core, in-memory save door, composition and submission. Node supplies EventTargets, 40 ms RAF steps, resource stand-ins and a non-GPU paint sink. It measures submitted text, not pixels. No injected hand, pointer set, mixed flag or forced resume.

1. From Title press Enter. Earn op 1, level 2, hand 1 at rest on unnamed 1920×1080 fine-pointer PC100. ArrowRight focuses card 1. Measure positive-alpha offered names drawn below the focused card: exactly `["Blight Curse"]`.
2. Send mouse down id 1 at (8,8) outside the canvas or on its empty corner. Do not send up. Pointerleave, ArrowLeft and same-size resize keep the reading absent while the contact is real.
3. Hold Digit2, then blur or hide. In hidden cases reopen the background checkpoint and compare the entire hand. Restore visibility/focus, check Pause, Escape to Resume. An early Digit1 cannot cross the renewed inputFrom guard. After the guard, repeat Digit2 and lift it; focus must not move.
4. Fresh ArrowRight moves focus to card 1. Sample before any pointer lift. In outside cases only, now send the missing up: even on the failing build this alone restores the name. Canvas cases never get an up. Check unchanged position, charges, deal apart from the guard, no prior pick, then exactly one position-1 pick on deliberate Digit2 and no nonzero steer.

RED `a7084cefd6ab73ea21803a907e13a28a9ca7332a` (test only): all four combinations reached line 204 with `[]` instead of `["Blight Curse"]`. The preceding assertions including delayed-up recovery passed. GREEN `b31cf464e9a91cb5669b79ead17903290db9b74b`: all four restored the name before any pointer lift. Frozen `tests/app/hand-blur-2553.test.ts` SHA-256 `1223c5652dd445e69451debc43f890f15afa5f79c9ef18be2abc83c4569afe00`.

## Why this boundary

Exact rules I6 (line 195) always clears stale input; I5 (193) still requires neutral and fresh action on controller loss. In game.ts the outside listener calls margin.down(event, null); canvas down supplies a point. Blur and hiding invoke the host's letGo. Previously it called margin.reset, which deliberately keeps pointer IDs and held key entries. Without up, the contact continued to disqualify fresh keyboard detail. This was not evidence that a live hold should be ignored during ordinary layout changes.

Only the existing host letGo now calls margin.letGo. It performs the same reset, then clears the private key and pointer collections. No synthesized lift, tap, receipt or handoff; needsRelease is not cleared. Full abandonment also covers existing context-loss and halt paths. Ordinary reset, pointerleave, resize, controller handling, submission rules, layout, simulation and save logic are unchanged.

## Fresh check

Use the pinned local Vitest, offline with isolated HOME, TMPDIR and cache, one command at a time. On the positive control run the first command; on the test-only commit run the second, then repeat unchanged on the repair. Run the remaining three subsets on the repair.

```bash
v() { node_modules/.bin/vitest run --maxWorkers=1 --no-file-parallelism "$@"; }
v tests/ui/hand-focus-clearance.test.ts tests/app/hand-wide-earned-detail.test.ts -t 'wide keys Text 100:|fits the earned keyboard reading'
v tests/app/hand-blur-2553.test.ts
v tests/app/{controller-lost-*,second-thumb*,thumb-wire,stick-anew,held-key-steers-after-a-hand,pause-resume-clears-old-input,mouse-steer,keys-kept}.test.ts
v tests/app/{away,context-lost,hand-pause,decision-taken-up-has-a-fresh-guard,decision-after-a-turn-has-a-fresh-guard,hand-save-earned-redraw,hand-porch-*,face-bearing,face,aim-ring,stick-look}.test.ts tests/ui/{hand-marginalia-stage,hand-terrace-stage,hand-focus-clearance}.test.ts
v tests/app/{hand-wide-earned-detail,hand-blur-2553}.test.ts
```

- 79447: 2 selected controls passed. 73741: 4 expected failures. 25743: 4 passed on repair.
- 66138: 332 passed in 17 files; 37968: 159 in 16; 64320: 71 in 2. These last three subsets total 562 in 35 files without counting repeated controls. Successful jobs drained with zero exits and ECHILD after five quiet seconds and final check.

Local headless regression evidence only. No hardware, browser, visual quality score, deployment or gate credit.
