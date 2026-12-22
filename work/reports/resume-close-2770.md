# Y2770 · Resume Close

STATED: supplied stills 916 and 917 show a dark X on a dark box, also under the Abandon shade. KIT 85 (work/reports/kit_builder.md) calls for the existing light copy here, not on gold. This is a binding fix on trial/level-up-2741 at 2e7d3b18f01c4a97f7184fd1a29b87fba680a0da, not a new picture or a change to the carried layouts.

## Reach

MEASURED: 5,606 layout JSON files, 162 uses of icon.close. Every dark one is the single Close child of the panel on button.iconbox. The following counts are across computer, iPad, sideways phone and upright phone at 100%, 125% and 150% text unless noted.

- Resume: 66. Twelve each of panel, boss_note, focus_resume, incompatible and discard_prompt, plus three over_title on upright phone and three tile_name on sideways phone.
- Abandon: 24. Twelve each of abandon and focus_cancel. The twelve abandon_and_ride files have no such X.
- Gold tools: 72, unchanged. Banish Confirm has 48 and Level Up has 24 (Hold and Banish).

MEASURED: the shipped register's icon.close.light copies icon.close with icon.hold.light's ink. Both use the same file, size, frame and part edges. The pack entry is icon.close/whole, sheet 118, not a separate light PNG. The 3,154-byte kit/icon.close.png matches the sheet's SHA-256. The register supplies ink to the painter; the binder supplies no colour.

Resume.show changes only the named Close's icon when both box and original icon match, before the unreadable return. Abandon already calls it on the copy under its prompt; Save Notices has no matching Close. No new runtime import or cycle. No change to the box, control, input, focus, shade, save data or non-live carried file.

## Checks

MEASURED: installed locked dependencies with scripts, audit and funding disabled. Node 20.20.2, npm 10.8.2; Vitest 5.1.2 warned that it expects newer Node. The first startup did not run tests: showcase validation needed the 17 named judged replay files in the sparse checkout. Added those dependencies; no config change. All completed runs used one worker, no file parallelism or cache, default, JSON and as-marked reporters; no marked failures, skips or todos.

- 5edc7c644: new test on unchanged T code, 2 failed (all 66 Resume and 24 Abandon light marks missing), 1 passed (gold). After binding: 3 passed.
- The first four-file regression run passed 37 of 40. Three Resume tests expected the old dark icon in full-tree comparisons. The lead authorized updating only the four corresponding expectations (T lines 142, 226, 355 and 358), local helper and related description. The helper checks the raw panel, Close, box and dark icon on an independent clone and lightens only its expected icon. The actual output is compared in full.
- LR242 (5): the lead authorized a spoken-name alias. At e6dd7719d the bound light X returned null on both screens (2 failed, 1 passed). Appending the alias after the existing two entries kept menu.common.close without naming worded tools. Focused and spoken: 9 passed.
- b2fc9a7df: final five files, 43 passed, exit 0. The new test uses the suite's named file-reading limit. Its live bindings preserve original trees, compare every icon box including geometry, and check both the key and the spoken name. Private native reports, marked lists and logs retained.

Final command, with OUT set to a private JSON path:

```sh
node node_modules/.bin/vitest run tests/ui/resume-close-2770.test.ts tests/ui/binders/resume_panel.test.ts tests/ui/binders/abandon_confirm.test.ts tests/ui/binders/save_notices.test.ts tests/ui/spoken.test.ts --maxWorkers=1 --no-file-parallelism --fsModuleCache=false --no-cache --reporter=default --reporter=json --reporter=./tools/lib/as-marked-reporter.mjs --outputFile.json="$OUT"
```

UNKNOWN: rendered appearance after the change. No browser, build, kit rebuild, full suite or release in this check. The carried layouts are intentionally unchanged; check the live Resume and Abandon road, not an unbound layout still.
