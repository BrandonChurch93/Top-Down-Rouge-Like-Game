# Stock binding on the second earned phone hand

MEASURED, Dec 26, 2026 UTC. Base `trial/phase2-10151` at `a57165023004c140ab714abfaa9ad870fe72fbde`; test repair `459512e1e1b24f25c76f81a50456a163929c77dd`. Only the expectations inside `insetGlass.refresh` in `tests/app/hand-wide-earned-detail.test.ts` changed (+38/−4). The old test at line 2912 required the presenter to supply stock if and only if the phone was upright. The live presenter also supplies it when it successfully projects the second sideways deal into its entrance lanes.

## Why this is a test defect

`src/app/game.ts:1537–1541,1726` keeps the stock binding for the fitter and dresses the returned layout for display. The two roles are different. In `src/ui/bound.ts:86–101,124–145` the upright branch hands over the binding before fitting. The sideways branches hand it over only if the projected layout differs by identity from the original. At Text 100 the ordinary second-hand route at rest does not make that callback. At 125 and 150 the native density is eligible for the second entrance, not a blanket grant for rest or touch inspection (`src/ui/lay-transept125.ts:732–779`, `src/ui/lay-transept150.ts:310–353`). At 100 a last locked picture at gate equality needs an existing painted visit (`src/ui/second-window.ts:55–85,130–143`); a copied source does not qualify (`src/ui/lay-second-transept.ts:349–362`). The route can decline a fit and still needs the unmodified input (`src/app/hand-clerestory-route.ts:235–245,326–339`).

This preserves the distinction between paint and permission to pick in addendum 037, rules 6 and 9–12, the margins and inspection space of 038, the motion schedule of 044, and the sideways HUD and XP treatment of 057, rules 2–8. UI3-1 and UI17-1 are the approved look references, not a substitute for checking a rendered frame.

## What the test now rejects

In the repaired file at lines 2909–2948 the expected callback count comes from the fixture and its phase, not the returned file. The earned inset H2 entrance checks native density, touch, mode, offer, lesson history and input gate. The count is exactly one there or on upright, zero otherwise. The stock file must be a bound copy matching the independently rebound page with projection disabled. The sideways entrance must return a separate layout and elements, one heading plate and twelve visible gear slots. A foreign copy on the first beat must fall back without calling back. On upright entry or detail the unchanged page must retain stock identity. These extra lookups do not submit pictures.

The seven affected cases are the named and unnamed inset H2 contacts at each of 100, 125 and 150, plus the 125 shaded hint after both lessons with and without a window name. The complete runs still start at the locked entrance, exercise the seven read owners through press, hold and lift, require one fresh pick, and check charges and returned versus saved lesson credit at close (lines 4276–4535, 4540–4547 and 4673 onward). The first-hand and other negative controls were retained. No scenario, registration, timeout, setup or reporter was changed.

## Reproduction and evidence

Stock Linux x64 Node 20.20.2, npm 10.8.2, Vitest 5.1.2. Install from the pinned lock with `"$U/tool/bin/node" "$U/tool/lib/node_modules/npm/bin/npm-cli.js" ci --ignore-scripts --no-audit --no-fund --no-update-notifier`. npm warned about the Vitest engine. The first private static title reader stopped on parentheses in the parked-mouse conditional; after an inert check and authorized reader correction it expanded the loop titles. That was not a game run. There are 73 registration sites and 83 cases in the owning file, not 104. The three controls bring the four-file total to 98.

From `$U/repo`, with the private Node directory first on PATH, use a fresh private HOME, TMPDIR, XDG and npm cache per run, npm offline, one Rayon, Tokio and Rolldown thread, UV thread pool and malloc arena limit two. Here `U` is the private root and `D` the separate absolute red or green evidence directory. One invocation on each revision:

```sh
timeout -k 5 440 /usr/bin/nice -n 10 "$U/tool/bin/node" node_modules/.bin/vitest run \
  tests/app/hand-wide-earned-detail.test.ts tests/ui/landscape-arrival-9940.test.ts \
  tests/ui/level-row-10111.test.ts tests/ui/level-trio-10112.test.ts \
  --maxWorkers=1 --no-file-parallelism --fsModuleCache=false \
  --reporter=default --reporter=json --outputFile.json="$D/native.json" \
  --reporter="$U/repo/tools/lib/as-marked-reporter.mjs"
```

| Run | Direct time | Exit | Owner passed | Other files passed | Total passed / failed |
| --- | ---: | ---: | ---: | ---: | ---: |
| Original | 68.601 s | 1 | 76/83 | 6/6, 4/4, 5/5 | 91 / 7 |
| Repaired | 76.599 s | 0 | 83/83 | 6/6, 4/4, 5/5 | 98 / 0 |

All seven original stacks point to `refresh:2912:33`, “expected true to be false”. All seven finished green. Both reports matched the exact planned names and order within each file. Both had zero pending, todo, marked failures and snapshots. The native report SHA-256 values were `3bbdc5f4cd24ac3a9c251d7ccf042c2e836c832f7a7bbdaef299599587203baa` and `1b11c8d8d89f07edf3de15ed7e27d6d78d3295a9281b420c7c5855537d390ad2`; the shared title-map SHA-256 was `ad926876cf0cd1a7977c071575ef5f88fa9e66a7886dcb9f487556f602e88fe8`. The original and repaired test blobs are `e3e0d2b8e6597daf7de5299c1c22acaf9c6e40d3` and `73000b65222110d0d6725c8ca632d518987004b7`.

No production code, settings, data set, stored rides, save logic, input timing or assets changed. The 51 manifest-covered data files matched. These are four headless test files only, not a full suite, build, type check or visual judgment. The real browser sheet is still owed separately.
