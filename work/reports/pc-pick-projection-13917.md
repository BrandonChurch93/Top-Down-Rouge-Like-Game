# Dense PC125: keep the visible card through a pick

On the first two earned deals, a mouse down could grow a card before the game read the hit. A click below the visible edge could then grant that card. A second defect moved the two falling cards by a fraction of their old height. Both came from projecting the compact faces after the native hand was bound.

## Evidence before the corrections

- Base `ac9e50b2`, new departure test only: 8 failed, 4 passed (33 s). The two unchosen rims drifted on C1–8. After a keyboard pick, late mouse or touch could disclose extra words from C12 until a key at C17. Pointer picks repeated New as a rank and a rim until a key or the fade removed it. This includes a reduced-motion defect before the faces disappear.
- With only the departure draft applied, the original 12 passed. All 16 added edge probes failed (62 s combined) before fixing press geometry. The 8 inside clicks had changed bounds; all 8 outside clicks awarded a card. These probes used fresh saves, both hands, both motion settings and 1280×720 at DPR 1.5 or 960×540 at DPR 2, each backed by 1920×1080. They are separate from the original stock finding.

## Working decisions and measures

Keep one compact layout for eligible keys and mouse readings at rest and during an accepted pick. Choosing the face by the last event was too late: down already changed the device. Use the existing dense block and deal checks rather than saving a second hit map or special-casing a coordinate. Focus still owns the detail strip, only at rest. The three short effects belong on the cards; the other lines do not. This follows 037 rules 4, 6, 12 and 14, without changing aim under 064/065, the reference art, or how the app accepts a lift.

The stock second-hand Thunder Bell at DPR 2 now stays at [78, 324.5, 574.5, 330.5] in backing pixels. The bottom is 655, not 825. Client (183,329) maps to (366,658): no focus, hit, pick or new gear. Client (183,327) maps to (366,654): card 0, no action while held, one pick on release.

Share the existing cubic fall fraction in `hand-parts.ts`. In `hand-demand.ts` subtract the trimmed height times that fraction from the moving parent, not just the badge. At C8, travel is 330.5 × (8/9)³ / 4 = 58.030178 backing pixels, not 87.879287. In the backing test the falling New rows land at y 407.530178 and 360.030178 on hands one and two respectively, alpha 0.297668. The chosen rim stays put. No change to pulse timing, alpha, layer order, input, slot ownership or grant code. In particular a pointer pick does not acquire a keyboard flight.

## Verification

On Node 20.20.2 run `node tools/plan-values.mjs --check` and `node node_modules/typescript/bin/tsc --noEmit --singleThreaded`. Both passed. Run each group below with `node node_modules/.bin/vitest run`, explicit `tests/app/<stem>.test.ts` paths, `--maxWorkers=1 --no-file-parallelism --fsModuleCache=false`, default and JSON reporters and `tools/lib/as-marked-reporter.mjs`, each with a fresh JSON destination.

| Test stems | Passed | Seconds |
| --- | ---: | ---: |
| pc-pick-projection-13917 | 28 | 62 |
| dense-hit-13762 | 2 | 134 |
| pc-key-backing-13814, pc-mixed-13829 | 28 | 104 |
| pc-125-mouse-13704, pc-demand-13857, pc-fraction-13766, pc-key-empty-13813, pc-dense-hand-13707 | 22 | 116 |
| pc-flash-calm-13487, pc-large-layer-13458, pc-mouse-flight-13530, pc-pad-flight-13761 | 6 | 48 |

All 86 passed, none skipped, marked, pending or timed out. The new test compares the visible rest rims with each choice step, checks the full or reduced cue appropriate to the origin and checks the replay and HUD award separately. The unchanged controls include both PC125 pointer versus Shift comparisons. No stock expectations or saved rides were edited. These are app submissions at the renderer boundary, not browser pixels, hardware measurements, a stored-ride run or a claim about non-dense mixed input.
