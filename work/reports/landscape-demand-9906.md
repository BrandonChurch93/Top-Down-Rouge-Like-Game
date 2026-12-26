# Landscape, second earn: detail belongs to the held card

The Text 150 touch row for Level 3 (hand 2, operation 1, Charges) now shows the attack at rest and keeps the element and mount gain for the inspecting finger. This is the follow-up to `work/reports/landscape-caption-9823.md:11`, not a fix for the generic entrance. Base `23b07cd72b4242ddbecb07f3b768c6e778167835`; tests `c3ed061945a2dfe61b5d9b9331973b0d2d6f3268` (+258/−4); layout `13723a4a84d66942583214d0d833639b094e6c6c` (+5/−5).

## Why the row told too much

Addendum 037:128,130 (2d, 4) separates the short effect from details requested by a hold or focus. Merely opening a card does not qualify. Keep the EVO mark and art (059:29–31), name, kind, tags, rank and attack, the Charges instruction and HUD (057). Look references: kit/04-LOOK.md and approved UI3-1 and UI17-1. This check measured composed items, not a browser picture.

In `src/ui/lay-transept150.ts`, the sheet already required an owner (:593–625), but the uncut children bypassed it. The element passed on every non-inset card and the mount paragraph was always appended. Now :191 uses the existing per-card inspection flag (:485–491); :201–224 always measures, wraps and budgets the gain but appends it only for that owner. The pip offset, paragraph cursor, ink depth, width allowance (:466 onward) and bottom check still account for the held text even while empty. The attack keeps its ordinary path. The inset element already had this gate, its gain stays in the held pocket, and the first deal is unchanged. No new selector, duration, switch or state. No edits to generic presentation, other sizes, inputs, lesson credit, wording, stats, animation, game data, data set or stored rides.

## What changed in the checks

- In `tests/app/hand-sideways-large.test.ts` the Level 3 audit previously read the mount gain even on the passive base (:912 onward in the parent). The same audit now takes the actual held index (:837,940). The gain still has exactly one literal in its own card, fit 1, size 16.5 times scale and its top strictly below the 19.5 attack's foot. The told-line count, line height, cap rounding, tail and stricter of the two frame bands still leave at least one unit; the calculation now also covers the effect when it is the last visible row (:920–928). The former unconditional gain requirement moves to owner 2, for lift, slide and cancel. No title, input case, threshold, tag, art, HUD, tool, save, pick or malformed/contact control removed.
- The new count at :918 checks the entire picture for that owner's element, partner and applicable gain, and requires zero for other cards, tools, rest, releases and the tapped-open state. The diagnostic prefix for no owner is `undefined` (index −1, not a missing label). The prior held-field reads remain, with a new in-card element read. Only the next fresh tap picks.
- `tests/ui/landscape-demand-9906.test.ts` earns Level 2 then Level 3 with live offers, presents the reference inset and zero-inset DPR 3 fits plus the ordinary DPR 1 zero-inset projection. It checks the first lesson, then Censer, Iron Bulwark and Longbow; all three owners and Hold at half and full long-press time, lift, tap and real hand focus. A held offer gets its own element, partner and extra lines once; Longbow gets stage, named gain and benefit. The inset gain is outside the frame; uncut gain is inside after the attack, with the separate name in its sheet. The effect, pips and control rectangles stay put. Checks include safe fit and line widths, lesson, build, charges, replay inputs and saved state. Focus intentionally takes the ordinary pane, not the held-only sheet.
- `tests/app/hand-transept-second.test.ts:44,79,89,201–202,248,356` is Text **100**, not this route. Its on-card gain stays positive, byte-for-byte unchanged in both runs. Audit separately: `src/ui/bound.ts:127–129` → `src/ui/lay-second-transept.ts:164–177`. Text **125** likewise needs separate review: `tests/app/hand-transept-pair.test.ts:602–605` expects a gain including the name after the effect; `src/ui/lay-transept.ts:591` → `src/ui/lay-transept125.ts:233`. That suite was read, not run.

## Separate regression: opening and changeover

All three traces agreed on the following positive-alpha text matches in both runs. These are zero-based hand steps from the earned deal, not video timestamps. The test records each pre-step picture and submits its prepared frame; its match checks text and color alpha, not final pixel occlusion.

| Steps | Gate ticks | Matching detail in the generic picture |
| --- | --- | --- |
| 0–23 | 890 | Evolves with Troll's Heart |
| 24–28 | 890 through step 27, then 891 | same partner + Holy |
| 29–33 | 892–896 | same partner + Holy, Steel |
| 34–47 | 897–910 | same partner + Holy, Steel, Frost |

No gain sentence matched in those 48 pictures. The projection callback was false throughout. At `src/ui/bound.ts:120–125`, `ordinaryTransept150` leaves hand 2's entrance alone (`lay-transept150.ts:320–326`); `src/ui/binders/level_up.ts:1100–1116` lays the open rows and binds the pane. The fitted path requires unlocked rest (`lay-transept150.ts:287–305`); the test only requests a fit there. Thus this is a different carrier, not a claim that the fitted row showed a detached partner. Regress the transition separately without turning this diagnostic into a requirement to leak text.

At step 47 (inputFrom 910), the DPR 1 drawn control boxes in pixels (x, y, width, height) were (59, 66.5, 320, 80.5), (59, 165.5, 320, 107), (59, 291.006, 320, 77.5) and (387, 66.5, 238, 302): a vertical list and side pane. The two DPR 3 traces had these coordinates times three before rounding. At the next picture, first unlocked rest at tick 911, the pane gives way to three horizontal cards:

| Presentation | Left edges | Top | Widths | Height |
| --- | --- | ---: | --- | ---: |
| DPR 1 ordinary | 25, 293.5, 562 | 151.126 | 259, 259, 265 | 151.646 |
| DPR 3 uncut | 75, 880.5, 1686 | 453.378 | 777, 777, 795 | 454.938 |
| DPR 3 inset | 204, 850.5, 1692 | 519.75 | 619.5, 814.5, 660 | 394.25 |

The change of shape and unsolicited opening text remain. At tick 911 the inset already had no matched detail; the other two lost Holy, Steel, Frost and “Your mount gains Frost Breath.” with this fix. No generalized fallback or animation change here.

## Native evidence

Private Node 20.20.2 and npm 10.8.2; stock Vitest 5.1.2 (declared engine warning at install). From the checkout, with U denoting the fresh private root and separate empty homes and temporary directories per run:

```sh
"$U/tool/bin/node" "$U/tool/lib/node_modules/npm/bin/npm-cli.js" ci --ignore-scripts --no-audit --no-fund --no-update-notifier
timeout -k 5 440 /usr/bin/nice -n 10 "$U/tool/bin/node" node_modules/.bin/vitest run tests/ui/landscape-demand-9906.test.ts tests/app/hand-sideways-large.test.ts tests/app/hand-transept-second.test.ts --maxWorkers=1 --no-file-parallelism --fsModuleCache=false --reporter=default --reporter=json --outputFile.json="$U/RED/run.json" --reporter="$U/repo/tools/lib/as-marked-reporter.mjs"
timeout -k 5 440 /usr/bin/nice -n 10 "$U/tool/bin/node" node_modules/.bin/vitest run tests/ui/landscape-demand-9906.test.ts tests/app/hand-sideways-large.test.ts tests/app/hand-transept-second.test.ts tests/ui/landscape-caption-9823.test.ts tests/ui/landscape-entrance-9772.test.ts --maxWorkers=1 --no-file-parallelism --fsModuleCache=false --reporter=default --reporter=json --outputFile.json="$U/GREEN/run.json" --reporter="$U/repo/tools/lib/as-marked-reporter.mjs"
```

- RED, 26 Dec UTC 00:02:42, exit 1, 24.60 s runner / 25.28 s wrapped. 20 passed, 3 failed of 23. Uncut and ordinary each reached the final empty-list check (:240) with 52 unwanted occurrences across passive, unrelated owner and released pictures. Sideways-large Level 3 :918 saw one instead of zero 41 times per fact (three elements and one gain, 164 soft failures). No other failing assertion. Inset and all seven Text 100 controls passed.
- GREEN, 00:04:16 UTC, exit 0, 31.33 s runner / 31.97 s wrapped. Same test bytes; 3 + 13 + 7 + 5 + 3 = 31 passed. No skips, todos, marks or snapshots in either run. JSON names, files and results matched the static forecast and observed cache records. No change in the 6,419-node dependency graph (6,264 value-reachable); no additional test invocation.
- During checkout the first guard counted executables in the full tree rather than the selected files. An authorized read-only recheck of the retained inventory separated 29 skipped from one selected executable, with no second checkout. No product run failed for that reason. Native output and per-step traces retained privately. No compiler, full suite, browser, screenshot, device or build proof here. A real browser sheet and independent entrance regression are still owed.
