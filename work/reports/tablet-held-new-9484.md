# Level Up: reading the Lance in the tablet pane — Y9484

MEASURED in the submitted headless page: holding the first Lance on the first earned hand now keeps one New badge on each of the three selectors and one on the right pane. The pane still shows the Lance, Holy, its gained pip and the held body. Lifting closes the reading without picking, charging or changing the open card.

## What changed

Base: 93e106aca7693a674c8130f2fdf0502a32b6c3ee. The earlier bound-page test covered the original face and its rank box, not the replacement interior submitted through the tablet route. A separate detail sheet is meant to say New when it explains a new card. Here there is no separate sheet: Cistern prepares Grotto from the rest binding, and PillarBay uses the selector's hidden rank as a type sample and builds a new line between the element and pips inside the same pane. Grotto's final copy dropped the second New only when the reference Bay plan qualified. A 1024 × 768 DPR1 window does not qualify for that reference plan.

- Pick under addenda 037 rule 4 and 052: keep all the information on demand, but let the visible badge say New once. Do not remove rank templates or change the layout calculation. The ordinary sheet, other rank changes and second-hand reader remain independent.
- Pick: preserve the existing reference presenter pass. On the other path, filter only the finished pane of the installed live touch reader, after validation. Require the held selector's hidden rank sample, the single regenerated New, matching words, the identical visible badge copied from that selector and its safe projected rectangle. If the proof fails, leave the reading alone. No change to selectors, pictures, hit targets, text keys, timing, input or lesson credit.

## Regression and scope

The new case in tests/ui/hand-bay-continuity-stage.test.ts earns the seeded hand at 150% Text on an unnamed touch window with zero reported insets, open index 0. It submits sealed pages through actual step-based long press and normal lift. Checks include ownership, the held pane body rather than a separate sheet, one unclipped fitted rim label per face, all composed New text, internal rank identities, Holy and the gained pip. It compares control geometry, lesson key, hand, level, build, charges, selection, replay inputs and lesson history. The failing assertion is last, after the lift checks.

| Submitted frame | Before: New labels / inside pane | After: New labels / inside pane |
| --- | --- | --- |
| Rest | 4 / 0 | 4 / 0 |
| Hold | 5 / 1 | 4 / 0 |
| Lift | 4 / 0 | 4 / 0 |

Inside means wholly inside the pane, not its crossing rim badge. Before the fix, the sole extra was card pane → bay rank change, keyed run.card.rank_new. The failing test commit is a11544bb99a39ce8dfb252e437c7b23218a2f764; the source commit is 974a0f8de622a44d4e0dc58fe9ebb19947ab9dd1. Test file SHA-256 in both: 6f116de1fd0b4c43f4653fecec4aa066ec37290f5c39710db304218b2c1115ab. Fixed src/ui/binders/g2/hand-grotto.ts SHA-256: 86bee9cf2776a809f475ff659c76949bdbb89dce1387427989d8ff1c4ce7547a.

Node 20.20.2, locked Vitest 5.1.2 with the existing engine warning, one worker, no file parallelism or filesystem module cache. One run per state, default, native JSON and as-marked reporters. No pending, skipped, todo, marked or snapshot cases.

| Run | Passed / failed | Native JSON bytes and SHA-256 |
| --- | --- | --- |
| Red, continuity only | 11 / 1 | 5638 · 472560b864e81e48207a4b8439a3c51e856b4fa59ea44ce69dbdd529b8e49859 |
| Green, eight files | 62 / 0 | 21825 · 6fabb251be331f7f7695744554b1040bc177ae14fa57f882499d58517eeadcf8 |

Green covers continuity 12, tablet-new-9455 3, Bay route 13, Cistern 7, Grotto 6, PillarBay 3, Dais 10 and hand-caption 8. This includes the original bound check, native-density reference read, direct readers, stale or disrupted contacts, release and second-hand cases. Scoped TypeScript passed with no output: installed tsc with --ignoreConfig, all compilerOptions from tsconfig.json including noEmit, --singleThreaded, src/env.d.ts, the changed binder and those eight tests. This was not a full project check.

## Evidence and limits

Pre/post seals for source, index, dependencies and runtime matched: red 7ccafc2337f4e565ec6ab7b21abbe65f91eaf6660019169a0f482e0fe1a260ee; green and TypeScript 40e5e3befe77dfba0852cad4e9f36e39619869a03d01a3a2052795ed9ab255fa. Raw JSON and marked pairs were packed and read back exactly. Compressed SHA-256: red 14e193092c5d4c2b277d8047b336ccd25c94f45b3f1e8190f7341822f7d561c4; green b06de68705020ceb9a4ff1204bbe8d761ec811220577b2f638ceb89d6140282e.

A private supervisor draft initially failed to parse before admission. Two private red postprocessors later exited 1: one expected a one-file results cache, the next indexed an assertion dictionary as a list. The cache retained two prior records byte-for-byte; replacing only the continuity record in the prior bytes reproduced the entire new cache. Only the added title failed. An independent reader checked matching and deliberately mismatched examples, then verified exact titles, ancestors, durations, statuses and package round trips against untouched native evidence. Both failures were retained. No test was replayed.

Data set 0b511210bc4c021f6b069749c3f6e4e5be0a366255f32267ab5f7ac1630ef53a unchanged. No stored ride moved. This is a composed-page measurement, not a browser, GPU, device or full-suite result. It does not assess other window-specific badge placement or approve final art.
