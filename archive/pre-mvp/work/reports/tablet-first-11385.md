# Y11385 / Y11397 — First card through a paid 150% tablet reroll

On the earned first hand a reroll replaces the offers, not the hand. The outgoing cards kept their lesson clearance but lost the plate for swap steps 0–7. The corrected app regression now observes one full FIRST_CARD and no CARD_TOOLS on all 33 paid frames in both motion settings. The unmodified historical test still expects the gap and fails twice. This is fallback evidence, not a joined-tree pass.

## Scope and provenance

The isolated copy retained local HEAD 1a0e534e1cee762d0ca3c88282d3484624f45a3c on agent/tablet-partners-11213. H11349.pins SHA256 3d7bfb3c56a0deb781d7217fe883ca2b27a51253ef2722cf0c5a7619b2ff7fdb supplied H1 23e6e254c1420c1453410fd80ad0472ea35b88de and H4 58ddbed9a5667adb3ec23e11d30cb55b9dce08e9. The latter full tree was not locally available. The approved fallback checked the seven H1/H4 records in order, including overlap preimages and five resulting files. Aggregate Git trees computed without publishing refs:

- H1+H4 fallback before work: a89d00929017fa2841895a252864dd175ad93e17.
- Corrected red, new test only: 8659badf41ae3069c15dbe7a332b1951ac50691a.
- Tested product and test before this report: d5a1be4020b91076ee970b729f5a2183fb8deb77.

Product lineage: level_up.ts 2973d7420df5888bcaf23c893c421c227dd26c76 → H1 3a626f992f5dcf21b85e0ff48e2b08f8f96b9811 → H4 a207b54591a61f605289beb0c7d9a4774a610371. The H4 preimage for this change is 136811 bytes, SHA256 5fdfcdbc41f8b1caaf14946296aab38917fe96d89d4aa88c71b4557c96de2fc1. The second overlap, tests/app/tablet-partners-base-11253.test.ts, went from absent to H1 3cd31cf629fd872bdd452bb6a1fc5b74ca774a48 to H4 dc62222375f7f7ceb18fa64ada396ca86a3281b2. It stays at H4, 22675 bytes, SHA256 ac90ce7a0afadbc4ac1e344618c910fe90a1bfb8c8d363ecaeb9b27bbc1eb119. Only its separate observer owner may revise it.

H2, H3, quiet 100% and successor observers were not overlaid. The common, unchanged hand-filigree.ts, hand-terrace.ts and g2/hand-tracery.ts blobs here were 099a5378eefd89e1b8adedbdfef91cd78d54429c, a70d39dc84e0ff01f75ccf5072e0f6ba4bd48891 and 6329caea27482ee758eceafdd6553debe5dc6213 respectively. These are not successor pins. No claim of combined compatibility or of fixing 100% is made.

## Change and limits

The existing binder selects the older rows until laysNew, while its lesson branch requires the current card array. The new fallback at the lesson branch uses the carried file only for the native 1024 × 768 one-pixel touch iPad at 150%, first hand op 2, spent reroll, outgoing swap, valid open pane, ordinary unheld offers and matching prior/current lesson. A scratch list takes the carried planner's actual drawn plate, not every due key or incoming row adjustment. Only a single plate with one visible keyed FIRST_CARD child is appended. Incoming, settle, choice, chain, detail, other layouts, award and credit paths are unchanged. See GAME-PLAN-exact-rules.md B4; LEAD-RULINGS.md LR493(7), LR497(3); SCREENS-run.md 885, 907.

Sorted tested delta, path / bytes / SHA256 / pre → post Git blob / lines:

- src/ui/binders/level_up.ts 139350 e97ed42eaec8cba99ed9dc62b83501b08c15dbeee107adb98c9510b7f006eff5 a207b54591a61f605289beb0c7d9a4774a610371 → 087f117ebdcce1eb35b6467297421e45605f16bd +36/-1; hunks -1196,7 +1196,8 and -1328,6 +1329,40.
- tests/app/tablet-first-11385.test.ts 12151 24052f60977d0453c57a9d5376b0f059fd5a042ed7da7c7f3feaa0d5ae90b383 absent → 8d6d05440a905bdf9f39df609f5b8396dd815a7a +235/-0.

This report alone follows validation. Its own seal and the including tree belong in the handoff, not recursively inside the report.

## App evidence

The initial setup incorrectly imposed paid geometry on opening rest. Both cases stopped before payment at line 158. Retained as invalid setup, not product evidence: fixture SHA256 faa0ed4162b675b5ed1e43fe38127ed112aa5e4be3aa2e873cde06071bebd435; result JSON f74a795a90b051761a38077bc548a13b3dc308cfb1df9ef1c10b86268d40c4a4. Y11397 authorized one corrected attempt. Its test bytes were identical before and after the product change.

Using real app clock and touch routing with renderer, scene, world boot and painter boundaries substituted, seed 20261215 earned hand one. Opening panel/line were [690,117.25,286,108] / [720,137.75,226,72]. Paid rest used [306.5,209,411,48] / [336.5,209,351,48]. The oracle checks positive submitted plate and text ink, full normalized wording, fit, line count, clip containment and exact geometry. It counts tools text independently; the pair latch alone cannot prove visibility.

- Corrected red: both cases failed solely at line 197. Swap 0–7 had no plate and no line. Swap 8–14 and settle 0–17 already matched paid rest. Result JSON SHA256 672def145dfa2ee3cb6a30c409dd1e7bc560a4a8b39785abf1c3b16070ca8c89.
- Fixed: 2/2, all 66 paid submissions matched. Three rows and the mirrored pane kept their positions and changed identity at the half; all four tool boxes and 12 HUD slot boxes stayed fixed. Reroll tick 495, input 516, rest 517; charge 1 → 0, op 1 → 2, no premature grant, gear or clock change. A Greatsword row tap opened the pane, a pane tap selected once, all 24 choice steps had no early credit or tools line, and HUD showed only FIRST_CARD credited. Result 2e295cd417a8171f3e0fe5940f0ed765ee4d0abe643347dde43517b3cf251cbb.
- Legacy 11253: 4 passed, 2 failed at 270:43, normal and reduced 150% only. Expected [] on outgoing; received [run.teach.first_card]. Neither failure discarded. Result f915bc6001e6a1debd39e9ca0bd40fcde94f07c483402b1738f631e38d19cfd1.
- Controls: 242/242 across first-hand-pick-step-caption (49), hand-one-open-ipad (9), hand-tablet-earned-tools (27), tablet-choice-10698 (3), tablet-entry-10345 (2), tablet-guard-11031 (6), tablet-mixed-11145 (9), tablet-paid-choice-10783 (2), tablet-partners-11188 (10), hand-cloister-caption-stage (1), hand-credit-stage (32), hand-lesson-stage (88), scaled-tablet-9490 (1), tablet-new-9455 (3). Result 669c3d5c233b0cc2844a9e73aa86346ed50d8adc56e7f0c4471a83370ea397b0. Later eligible tools are covered separately by hand-tablet-earned-tools, not by continuing this paid fixture beyond HUD.

Final tested total 248 passed, 2 historical failures, zero pending, todo or marks. Plan-values --check and tsc --noEmit --singleThreaded each ran once and exited 0. Serial stock Vitest used one worker, no file parallelism or fsModuleCache, default/JSON/as-marked reporters. Pre/post receipts matched for all seven commands, including the invalid setup. Fixed and control post receipt SHA256 853f1beafa47e2269258b6c4cef7c6e7965deaa96d4fafcef91026e04ca2b58a. Guards verified 16472 selected files, authorized overlays, index, runtime and dependencies. Product whitespace check passed. No network, staging, ref change, transfer, browser, GPU, hardware or pixel-render validation.
