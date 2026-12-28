# Dense PC125 card order · Y14386

On trial/phase2-14304 at fd4f5f91d40867ba74af567f13c2ded7bf31fcd4, the four cards with Mutation put Weapon below the name; the other two put the kind on the rim. Neither follows kit addendum 037 rule 4. The old 14283 assertion pinned the former placement. Tests 13857 and 14122 treated the kind as a state tag, requiring its centre within 45 px of the rim. With the kind centred in the name column, its horizontal span intersects a ribbon. The minimum safe centre is 22.5 + 5.5 + 22.5 = 50.5. These are incompatible predicates.

## Change

Only src/ui/binders/g2/hand-demand.ts changes production, within the existing dense computer 125% gate. Use the bound New ribbon and name column, not the pulsing outer frame. Derive the gap by rounding half the clear space between well and name column up to a whole unit. Place the kind, partner and its measured mark (059), name and rank down that column. Leave state ribbons, large art, divider, effect, reading strip, timing, hit regions and travel math alone. No per-item cases, type reduction, layout-file changes or changes to 038 outer margins.

At 1920×1080 backing pixels, relative to the well minus (17.5,61), the column axis is x347. New and applicable Mutation remain centred on y0 with their original x and widths. Kind is 147×45 or 98×45 at y28.5. The 38×38 partner and 95×38 mark touch by design, centred together at y79.5 top (advance 66.058395 rounded up plus 28). Main well stays 108.5×104. Name is 420×49.5 at (137,123.5); five 30×30 pips start at (252,179) at 40 pitch. Row gaps are 6, rank-to-rule 7.5, minimum separate-box gap 5.5 between state ribbons.

The rule is y216.5, height 1. The effect starts at y230.5 in the layout, 539.5×76. A separate reduced keyboard DPR1.5 diagnostic measured all six original submissions. One line stayed y230.5. All five two-line effects were y233.875. At 32.5 px, the 1.1 line height gives 35.75; caps 22.0675 give 23 rows, baseUnder gives 26. The unchanged src/ui/strip-words.ts:1731–1758 centres the ink by 35.75/2 − 26 + 23/2 = 3.375. First baselines computed from the submitted boxes: H1 634 (two lines) and 652 (one), H2 587 (two). Rule clearances are 13 and 16.375, bottom clearances 24 and 20.625. Only the two-line expectation was corrected; the test pins the line count and both outcomes, with no tolerance change.

## Evidence

Stock Vitest 5.1.2, one worker, no file parallelism or filesystem module cache. Each row has its own native result.json. All cases matched their source titles and files; zero expected failures, as-marked, skipped, todo or timed out. Both red rows were assertion failures, not harness failures. All as-marked reports: 21 B, SHA256 318be916033f7e81fb2cfaced6c5a7604aedb7cb08b394c2706c82e5fa19d4b1.

| Stage | Result | Exit / elapsed seconds | JSON bytes | SHA256 |
|---|---|---|---:|---|
| Transferred K, HEAD 13857 and 14122 | 13 failed | 1 / 57 | 8507 | 87522ed11ed21ffd81ccedc16858fbe9081891f9c6ce3fdd8c07114c02a2c201 |
| Separate diagnostic, unchanged production | 1 passed | 0 / 12 | 944 | 9f7242feaa478d6ff6e08726027bb188077a0ebb358d51f76baca0b24e5397d9 |
| Final three tests, unchanged production | 13 failed | 1 / 58 | 8529 | 5f3a5e6d0f6e6169cda946df3f45a42ecf29830657e1056b1809f7bbbfb8f03e |
| Identical three tests, new header | 13 passed | 0 / 57 | 4136 | 43f270801e061afe036d072d0903dd96decdedb2fe72dbd821498b5a97a8094e |
| Five unchanged controls | 39 passed | 0 / 127 | 10134 | 5ca26f09c9c76c5754324e99bfc96a7645b89d0ce2def7aeee7413fd3a564c6d |

The final red measured the original kind at y103 or −22.5, title y43, pair y106.5, rank y158.5. K failed the band, order, rank and gutter checks in entrance, rest and choice across the six faces. The rule/effect check no longer failed. The keyboard and pad tests now require the exact interior kind plate and backing, order and spacing, retaining the rim check for every state ribbon.

K covers four two-hand routes: keyboard into mouse, keyboard, controller, controller reduced. 13857 covers keyboard demand; 14122 covers eight combinations of DPR 2/1.5, controller/keyboard-to-controller and both motion settings. Controls: pc-dense-key-14039 (12), pc-dense-mouse-14040 (16), pc-pad-cue-14193 (8), pc-idle-pad-pick-14288 (2), pc-dense-hand-13707 (1, PC150).

Across the three motion routes, all 96 traveler samples (C8–23 inclusive, two hands) checked raw and contain-fitted clearance against every visible plaque. Combined minima: H1 54.25 at C8, H2 28.33 at C17, versus 13 and 5.983704 before. Against the chosen face alone the fitted minima were 65.527778 at C8 and 33.388889 at C18. No traveler under reduced motion. Compared red and green logs: identical ribbon records, owner boxes, picks, origins, raw and fitted paths, and endpoints. From (692,435) and (97.5,387.5), 104.5×100, to HUD (104,132) and (182,132), 60×60. Choice C0–23 retains prior gear and input history; first HUD has exactly one grant. Entrance gates remain 48/24 steps. This is submitted geometry and app logic with renderer boundaries replaced, not a physical device, browser capture, pixel review or general proof for other deals.

Pinned Node 20.20.2, plan-values --check exit 0 (336 B stdout SHA256 450833f39f0d81eeb97d2b0d8df4896b84e8b7823134029d8960f256021b4725, empty stderr). Full TypeScript 7.0.2 --noEmit --singleThreaded exit 0 in 35 s, both streams empty. Private diagnostic included in typecheck, not proposed for integration.

## File seals and handoff

The original K transfer was 19590 B SHA256 9d53ef4af1a1a1da87365ebb98438bf1b2f34b9bcb2e32ee15479681d2771eff. Its full-index patch and native red remain separate. Final red and green used these identical test bytes:

| Path | Bytes | SHA256 |
|---|---:|---|
| tests/app/pc-kind-clear-14283.test.ts | 19797 | 970e0e1228d7f96a3da4e303adbb0c02fe6b2cf19fbfbe176dfeaf9859633b2b |
| tests/app/pc-demand-13857.test.ts | 20018 | 1b4bbe52334164f987d65f409b8ac4b43a91e4351f9c4c54601896c683852448 |
| tests/app/pc-dense-pad-14122.test.ts | 24068 | 364049b2e164bd60c8adf37fbf3980a68c29ea19652c37e737370678c8754378 |
| src/ui/binders/g2/hand-demand.ts | 7086 | 667966eb1d4a38e23798e57b83b14cc51a7527e3effbea4595d62f8422fa9830 |

Proposed transfer after separate approval: three-test full-index diff first (7925 B, SHA256 2031365e05d8b900906f1b44aee7813fa4bde97f44178d8290b7589a0854fee1), then production diff (4694 B, SHA256 3d8c052268310a8ada9080d74641c77e26d981fb2221d22349fdf7ba7d43b240) and this report. Exclude the private measurement test and runtime evidence. No commits or remote writes.
