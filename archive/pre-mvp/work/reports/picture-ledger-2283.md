# Dusk Knight · Picture memory for the Level up tools

MEASURED on 22 December 2026, starting from `060e35e883465b0211e45a831d3d13037ffd6c31`. Only the generated ledger and this note change. No data set, stored ride, rule, player-facing picture, pack, code or test moves. There is no new player view to show.

## What moved

The parent ledger listed nine menu WebPs that are no longer present. The shipped `public/assets/ui/pack.json` marks their PNGs as `run`, consistent with `pipeline/art/ui_kit.mjs` (TOOLS_LAID and LAID_BY_CODE). I used that pack as authoritative. The two count badges, three round buttons and four tool icons each retain their old pixel dimensions, checked against the PNG headers. The light icon variants share files; they are not four more pictures.

| Files | Dimensions in pixels | Decoded bytes | Old kept WebP bytes |
| --- | --- | ---: | ---: |
| badge.count, badge.count.wide | 153 × 153, 399 × 153 | 337,824 | 96,678 |
| button.round.gold, iron, lit | 212 × 212 twice, 264 × 264 | 638,336 | 151,954 |
| icon.tool.banish, hold, reroll, skip | 212 × 212 each | 719,104 | 18,726 |

The 395,318 bytes of PNGs on disk are not a second retained menu copy. At four bytes per pixel, 1,695,264 bytes move from menus to base. The base grows from 148 to 157 counted files (81.1 to 82.8 MB), menus fall from 119 to 110 (110.6 to 108.9 MB), and kept menu files fall from 125 to 116 (14.8 to 14.5 MB). Removing 267,358 kept bytes adds a net 1,427,906 bytes to the lands' peak. The menus' sum loses only the kept bytes, from 297.0 to 296.7 MB; this sum is informational. MB here is decimal, figures rounded separately.

## Limits and assumptions

MEASURED by the ledger, using the prior page inputs below: 438 picture rows, six browser-owned pictures excluded. The largest row side is 2,048 px (addendum 028); the sheet ceiling in `game-plan/STORES.md:175` is 4,096 px. The peak with LA1.10 (123.0 MB, not the 184.5 MB whole land) moves from 290.0 to 291.4 MB against 300 MB. The 290 MB tripwire applies to played rows, not this peak.

The amount beside a land rises from 167.1 to 168.5 MB. The LA1 forecast rises from 300.0–300.8 to 301.4–302.3 MB, above the danger line; with flash made at draw it rises from 293.2–294.0 to 294.6–295.5 MB. LA4, LA5, LA7 and LA8 now forecast 177.2, 176.3, 175.9 and 176.1 MB respectively. These are projections, not the measured packs or a passing claim about future art. The played forecasts did not move.

STATED by the unchanged `pipeline/PICTURE-MEMORY.page.json` (SHA-256 `4936c10383bc9db33a8d6aeca26b5efc901d934eeeb6ac350b4c78a692a9d012`): the page was played on input fingerprint `f878d0de08c8c10a20001f0231df4989df4650a98c2d48c7dc788862507aca39`, with no uncommitted paths listed. The check reports current fingerprint prefix `803dd2295602`; src, public, config, vite.config.ts and pipeline/art/boot-list.mjs differ. This is the generator's informational SAID line. The record supplies 29,204,520 bytes shown and 9,834,540 in a ride as the largest page texture inputs. The historical iPad chest reading of 125,938,736 bytes beside the land gives 248.9 MB with LA1.10, excluding browser canvas buffers.

The same nine files leave each window's never-made menu allowance. Combining the old held readings with the revised allowances gives wide 224.2 → 222.5 MB (54 → 45 rows), iPad 240.8 → 239.1 (56 → 47), phone upright 236.8 → 235.1 (62 → 53), phone sideways 231.1 → 229.4 (57 → 48). UNKNOWN on the current page: no browser, played check, phone test or page-record write was performed here. These differences do not establish a reduction in actual usage.

## Reproduction

MEASURED: `node src/app/doorways/picture-memory.mjs --check` exited 1 with only the stale TSV fault. I ran `node src/app/doorways/picture-memory.mjs` once, then the same read-only check; both exited 0 with identical output. The regenerated TSV SHA-256 is `13cd8412e44979f12be65e0622c814e470ca55ef9ff50f223e6bf9b70a2a7562`.

Stock Vitest 5.1.2 on Node 20.20.2, one worker, no file parallelism or filesystem module cache: `tests/doorways/picture-forecast.test.ts` 13, `picture-memory.test.ts` 13 and `picture-memory-page.test.ts` 18. All 44 passed, none marked, skipped, pending, todo or failed. The first two compare the entire ledger with freshly computed text. No full-suite claim.
