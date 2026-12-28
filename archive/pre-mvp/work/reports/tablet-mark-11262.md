# One New mark per visible tablet card · Y11262

Base 1a0e534e1cee762d0ca3c88282d3484624f45a3c (tree 2e91a79a7070a4274b2624b36cfb17860014f6df). The only production changes are the call to firstTabletCaption in src/ui/binders/level_up.ts and that function. The candidate and first red remain separately retained. No commit or publication.

## What failed

A real clock-driven fresh ride in memory, seed 20261215, 1024×768 coarse touch, device scale 1, produced Iron Bulwark, Knight’s Lance and Fletching. Both Fletching partners are present. The opening accepted input from gate 493, first ready rest at 494. Reroll spent at 495, replacement input from 516 and ready rest at 517. Its Longbow and Lodestone are new; the Greatsword upgrade is not. There was one reroll replay event, no pick or premature award. The test dispatches pointer events to real hit targets and examines submitted compositions, with external rendering and storage boundaries replaced. Neither hand was forced.

Y11253, before product changes, was red in both motion modes at 100% and 150%, green twice at 125%. At 100% each rim duplicated an interior rank word on the way in, at rest and through a paid redraw. At 150% the opening was correct. Only the redraw duplicated the words on both new rows and the pane mirroring the open row. The pane is not a fourth choice.

The previous 11188 control required one interior word at 100%. With authorization the only change in that test replaces Number(pct === 100) with 0. The rim, diamond pips, boxes and both motion modes remain asserted. Before any production edit the new expectation failed twice, receiving [1,1,…] rather than [1,0,…]. The dedicated 11253 test additionally checks the pane, rank text, lessons, tools, pips and all paid phases. Strengthened red: 6 failed, 10 passed; only duplicate-label assertions failed. Test bytes then remained fixed.

## Why and how

The ordinary tablet caption guard distinguished a two-pixel reference from resized tablets but rejected the full design at one pixel per point without a pane. The paid motion was also outside its entrance/rest gate, and the 150% pane admitted only op 1. A second portrait can rule out a different projection, but reflow is not needed to fix the duplicate in the ordinary binder. The change does not replace native controls with the 125% split layout.

The added branch checks the live touch tablet at exact design dimensions, zero layout insets, device and layout scales of one, matching carried form, first single hand, pick mode, no focus, banishment, held cards, choice or flight. It accepts the 100% opener or a paid op 2 with spent reroll, validating swap provenance and the before array, or settle/rest without a swap. The separate 150% addition accepts only a paid deal and an integer open index into the actual drawn cards. The caller already selected outgoing versus incoming rows with laysNew. Applying the test to the simulation’s replacement throughout would misidentify the first eight frames.

After detail binding, the existing fittedNewCaptions checks the displayed row or open pane independently: new, non-loan offer, one visible matching rim, matching words and fitted dimensions inside the safe screen. Only the redundant interior rank_new becomes hidden. No badge is synthesized. Rank changes, pips, tool counts, details, controls and lesson ownership are not rewritten. The ordinary 150% opening, 125% path, reference density, resizes and other devices keep their existing routes.

## Results and limits

Both motion settings produced these positive-ink counts. The first eight paid frames show the old hand and the remaining 25 show the replacement through settle.

| Text | Opening rest before → after | Paid old before → after | Paid new and rest before → after |
|---|---|---|---|
| 100% | 6 → 3 | 6 → 3 | 4 → 2 |
| 125% | 3 → 3 | 3 → 3 | 2 → 2 |
| 150%, including pane | 4 → 4 | 8 → 4 | 6 → 3 |

All 24 recorded 11253 observations matched across strengthened red and fixed after excluding New text, its counts and interior flags. These records cover non-New rest text, portraits, pips, tools, card boxes, lesson plates, slot observations and transition summaries. On 100% the four tools retain x358/442/526/610, y617.5. Both lessons reappear at rest. The existing HUD slot count still changes from 12 to zero on replacement at 100%; old/new transition frames still show zero/one matched lesson plates while the pair flag remains true. Neither issue was treated as fixed. The 150% rest still shows one lesson and a separate open pane. No claim about a new paid layout, all possible seeds, or physical display quality. No browser, GPU, hardware, compiler, build, deployment or remote operations.

## Verification

Stock Node 20.20.2 with installed dependency seal, serial Vitest, maxWorkers=1, no file parallelism or fsModuleCache, default, JSON and as-marked reporters. Pre/post verify 16,472 selected files against the pinned candidate, with exact allowed deltas, unchanged index, runtime and dependency hashes. A stat-only diff showed three same-length kit binaries in the copied checkout; uncooked Git hashes matched HEAD for all three, full binary diff and status had no asset change, and the byte checks passed. Report written after tests.

- Fixed: 25/25 — tablet-partners-base-11253 (6), tablet-partners-11188 (10), tablet-mixed-11145 (9).
- Controls: 72/72 — hand-tablet-earned-tools (27), tablet-choice-10698 (3), tablet-entry-10345 (2), tablet-guard-11031 (6), tablet-paid-choice-10783 (2), hand-credit-stage (32). The credit stage is a sideways unit control, not tablet evidence; the app controls exercise actual submissions, credit, cancelled and fresh taps.
- Scale and reads: 63/63 — first-hand-pick-step-caption (49), hand-one-open-ipad (9), hand-cloister-caption-stage (1), scaled-tablet-9490 (1), tablet-new-9455 (3).

160 unique passing file/case pairs, zero skips, todo or marks, empty stderr on all three final commands. Original red test SHA256 4e0d3f02fc159094bd98c1fbec389cbb9887a4db5f5848a39899d1c4dcccea56. Final SHA256:

- level_up.ts: 50f730d83456f39c98e16e628dc0b152187c5b81c71bf02c786098c75d853f91
- tablet-partners-11188.test.ts: e49bc69f916c9183a1cc7b81cda85bb2fb27946ab7bba4e2d9a210c00bdfec7c
- tablet-partners-base-11253.test.ts: 7f15fbfc1c79668d8da31e3f94038c5106ce062e3587a16a3b83fe6c0c60e055
- Native 100 production patch: e2fd96be58b802ade19787655c0cd55a08bb35c4d34c50eeb717a9d9aa156aff
- Dependent 150 pane extension: b282d27599841665becb79d7a5abce9ef7207be41b716857413d70bf31bb56b2

Run, exit code and duration in nanoseconds, then SHA256 by file:

```
red
1 19542624171 ns
32cff09295a1126a8d0976e0c781113d8a440b43c5f80fbe3a2e5e9e5de5c2b5  pre
32cff09295a1126a8d0976e0c781113d8a440b43c5f80fbe3a2e5e9e5de5c2b5  post
74d3cdad547fb32f228976acaf4d45c6694cdb3f4e59cf2779897f3716ba9759  result.json
318be916033f7e81fb2cfaced6c5a7604aedb7cb08b394c2706c82e5fa19d4b1  result.json.as-marked.json
2c8bf0ccfbf2e3dbc77c3073204c36b47c9652175abc4885a6b6c9125d87bfe6  stdout
7a92ecdcb8a3cd352216db7f4e2c776c9dc0b40967be47539e6edab4b71b1893  stderr
7fbdc8e482d6b02a0f17baa07b11f370f8d7086f7db9d925a70775d9c51fc877  exit
strengthened
1 39623453626 ns
8c68daa7fd67dda83af18ff017fa7cdf2bf48ef187b5008a9d9d874441aba6e8  pre
8c68daa7fd67dda83af18ff017fa7cdf2bf48ef187b5008a9d9d874441aba6e8  post
609bc4ae1dcb6691874634730a8357fb6a5c698a3b046805dbb018d45ee4a6eb  result.json
318be916033f7e81fb2cfaced6c5a7604aedb7cb08b394c2706c82e5fa19d4b1  result.json.as-marked.json
6eca3bd461c3165dab134fa202f5735ce53a10917a34f3f377942bbc8dad6afb  stdout
e8ff554376890dcf46cd5c6810138b556cf684ff371960515732ff053a81a2a5  stderr
d9caa6db0d11af7dc548cb84c31b8e72754d089f23f230f72a77b0deae992c90  exit
fixed
0 68174586700 ns
703a7faea6cfd6c4d01b44c74741ddcf9cd714f00919f48826b3eb85222dfded  pre
703a7faea6cfd6c4d01b44c74741ddcf9cd714f00919f48826b3eb85222dfded  post
a76d44005ae084726a6d9e40179466903055c3e8fc9660e449e47e517a20ced5  result.json
318be916033f7e81fb2cfaced6c5a7604aedb7cb08b394c2706c82e5fa19d4b1  result.json.as-marked.json
19962f3727316176998f8fbc545e26e7c7bdcf0a3b9de0cd19a78af0fc5b6ffc  stdout
e3b0c44298fc1c149afbf4c8996fb92427ae41e4649b934ca495991b7852b855  stderr
aa3af159bafbf130636f1f7136a95adc0d53d7678ae9142c051ee8b83e9e0445  exit
controls
0 74131383590 ns
703a7faea6cfd6c4d01b44c74741ddcf9cd714f00919f48826b3eb85222dfded  pre
703a7faea6cfd6c4d01b44c74741ddcf9cd714f00919f48826b3eb85222dfded  post
836ef9e48217ee37d5025152da7c308f01ccd2923021caad5d4db61965c76fdf  result.json
318be916033f7e81fb2cfaced6c5a7604aedb7cb08b394c2706c82e5fa19d4b1  result.json.as-marked.json
f24b3dd7fe0feb9a380dfcec97a8c11154f2019665b2d6c14644679b79b7bab5  stdout
e3b0c44298fc1c149afbf4c8996fb92427ae41e4649b934ca495991b7852b855  stderr
2cac09329669c66f638cf69a0a9a29e88f9bd08feaa71e21adf90c7645a68a3a  exit
scale
0 25600264836 ns
703a7faea6cfd6c4d01b44c74741ddcf9cd714f00919f48826b3eb85222dfded  pre
703a7faea6cfd6c4d01b44c74741ddcf9cd714f00919f48826b3eb85222dfded  post
3bd6cbad7c357ddf0d4787024c492b09ee4df95382a2e5238d389fefca29564a  result.json
318be916033f7e81fb2cfaced6c5a7604aedb7cb08b394c2706c82e5fa19d4b1  result.json.as-marked.json
78cf2a4a7f289ba28a5a4aefb0097fce3b1bcaa1fcb4064ca95ece149b87e7eb  stdout
e3b0c44298fc1c149afbf4c8996fb92427ae41e4649b934ca495991b7852b855  stderr
41e654b38ddfc3adf86104747855285cb3e4fa3a35946e8286eee76536dd2056  exit
```
