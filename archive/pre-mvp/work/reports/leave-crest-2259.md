# Pause: keep the seal clear of the save warning and the dimmed head

Phase 2, independent piece under addendum 052, based on trial/level-up-2199 at 9632b9c227abef9dfb0e3f6df2366c9a6459248e (tree b638c780794a806b510cfb2cf6c9e92ecaa8bcf6). This is a layout result, not a look approval or integration. All 172 approved manifest hashes matched and the file list agreed with config/showcase.json.

## Two failing tests first

The first red, 9c9f3119, is on the live-bound Leave page, not the unbound sample. Storage refused writes before Pause; for the second warning the other page took over only after the prompt opened. A page that already lost the claim leaves immediately instead. At 1,000,000 and 9,999,999 retained, both warnings on the sideways phone ended at pixel 204. The seal started at 156 (125%) and 144 (150%): eight overlaps in all. The short figures and the other three windows did not reproduce that fault.

The first repair, f4d600b1, cleared those warnings. A separate red, b466a4ab, measured the actual seal against the dimmed Pause word and rule, not a nominal header band. The same two long figures exposed another 13 files with a head collision (40 intersecting pairs, counting both figures and each word or rule separately). The second repair is 94d31268.

The amounts above are synthetic stress inputs to the UI fact endKeeps, not wallet balances or a claim of natural income. A separate control credited a chest through the field and read the core's own retained amount, floor(collected × gold_kept_on_death), at 75%. It was nonzero and less than collected. See game-plan/SCREENS-run.md, screen 22; GAME-PLAN-exact-rules.md G6 and H6; LEAD-RULINGS.md LR365; GAME-PLAN-text.md line 34.

## Choice and measurements

Only src/ui/binders/g2/prompt-lines.ts changes production behavior. For a retained amount needing another line, probe normal growth on a detached frame with the real layClear, without its downward cap. If it fits below the warning and inside the design box, retain the original path. Otherwise take the least symmetric half-unit extension that fits the full text height and widest unbreakable piece. A stacked description keeps its center; paired columns extend equally outward around the unchanged gutter. Move the frame's children by the opposite local offset so the head stays put. Do not move the controls, alter the warning or shorten the words. The normal final layClear still runs. If no such width exists, retain the normal growth path rather than conceal text.

At the exact maximum, the following are layout units. Both means each of storage and other_tab. Deficit is measured with the original width and the panel at the bottom limit.

| Prompt | Room | Family and scale | Deficit | Added on each side |
| --- | --- | --- | ---: | ---: |
| Leave | Both | Sideways 125% | 16 | 15.5 |
| Leave | Both | Sideways 150% | 20 | 19 |
| Leave | Calm | Sideways 125% | 15 | 13.5 |
| Leave | Both | Computer 150% | 8.5 | 18 |
| Leave | Both | iPad 125% | 18.5 | 9 |
| Leave | Both | iPad 150% | 23.5 | 9.5 |
| End | Both | Sideways 125% | 15.5 | 7.5 |
| Restart | Both | Sideways 100% | 3 | 5.5 |
| Restart | Both | Sideways 125% | 15.5 | 7.5 |

The maximum widened 17 of 108 Pause prompt files. At 999,999 every prompt retained the one-digit boxes. At the maximum, normal vertical growth still took place in 11 Leave, 13 End and 17 Restart files. The two sideways Leave crests under warnings now start at pixels 228 and 229.5, clearing 204 by 24 and 25.5 pixels. The page path in tests/app/helpers.ts includes roomUnderBanner, live bound, underBanner, underSaveBanner and compose. Four windows × three scales × three rooms × three prompts × five amounts gave 540 comparisons, including exact text with the nonbreaking space, text size, fit, clip, frame bounds, warning plates and unchanged drawn and hit boxes in widened layouts. Separate layout checks measure both descriptions and the actual seal, word and rule.

## Verification record

Stock root npm ci --ignore-scripts --no-audit --no-fund with private cache: 54 packages, exit 0. Node 20.20.2 / npm 10.8.2; Vitest 5.1.2 emitted an engine-range warning at install. No runtime substitution. Each Vitest run used node_modules/.bin/vitest run --maxWorkers=1 --no-file-parallelism, isolated environment, private home and temporary directory, offline npm, one thread per numeric worker pool. Names below are under tests/ui/binders/ with suffix .test.ts.

| Run | Result | Direct / adopted exit | Seconds through drain / cap |
| --- | --- | --- | --- |
| g2-banner-room, -t "bound Leave crest" | 3 pass, 1 intended red, 15 filtered | 1 / 0 | 13.49 / 170 |
| g2-banner-room + g2-prompt-lines | 25 pass | 0 / 0 | 10.03 / 180 |
| g2-banner-room with head check | 19 pass, 1 intended red | 1 / none | 10.38 / 180 |
| Expanded pair after second cure | 26 pass | 0 / 0 | 13.65 / 180 |
| Pair + gold-words-bound, words-with-gold, prompt-over-head, prompt-and-head-in-box | 39 pass, 1 expected failure | 0 / 0 | 19.79 / 240 |

The expected failure is unchanged: words-with-gold.test.ts:93 reports 134 raw words without room, not a pass on those raw samples. The bound checks passed. The existing head suite cleared all 66 original laps in 288 files. No skips or marker changes. Each test command reached ECHILD with five quiet checks and a final check. Final run minima: 15,487 MiB disk, 3,978 MiB shared memory, 4,703 MiB effective available memory, 27,929 spare PIDs, no memory/PID distress events. No full type check, whole suite, browser or replay run here.

No data, stored rides, carriers, art, text, wallet, input or save rules changed. Reversal is confined to the prompt-lines change and accompanying regression tests. The lead still needs the real player-view sheet: compare both warnings at 125% and 150% sideways, ordinary and long retained amounts, then the head cases above with visible dimmed title and divider. Geometry checks are not a substitute for that sheet.
