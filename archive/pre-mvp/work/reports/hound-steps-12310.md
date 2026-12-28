# Giant Gloam Hound: the step and the fade

MEASURED on cd6e04440bc58d2491eb27f455e8f776d8c7b3a1, Dec 26, 2026 UTC. The two lines were missing from the rides of the sound test, not from the game. The fixture has the real boss but not the enemies' land rule. The real boss tests already saw both senders. No sender, pairing, fixture, simulation, or existing assertion changed.

## One ride, two different ticks

In the existing fight test for LA7.2, fight 0, the plain Giant Gloam Hound, add one ride to the four fixture rides. There is no stronger fight of this card in the data. Use the real modules and the route of the two giant real-loop tests: computer, first ride loadout, firstRun false, seed 1, from one wave tick before the fight's data mark, earlier fights done, AwayRider far, restore rider health before each step. Keep all events in order for the normal owed and loop checks. Nothing runs at file read.

MEASURED in both red and green: 90 fight seconds, 5,400 fight ticks, body enemy_la7_giant_gloam_hound, id 1. These are simulation ticks from this start, not the level's wave time.

| SOUND.md | Independent observation | Exact ask |
| --- | --- | --- |
| B611, line 1184 | Entered the step; enemyBeat copyStep agreed | tick 386, once, bossBeat enemy_la7_giant_gloam_hound\|B611 |
| B347, line 930 | The previous live copy id ceased to stand | tick 400, once, bossBeat enemy_la7_giant_gloam_hound\|B347 |

The test compares ordered tick, id and body to the actual boss events and the requests through signalsOf and cuesOf. It does not prescribe the observed tick numbers. In askedOf, excluding each matching boss moment independently lost just its exact line and left the other requests intact. The step is not the fade; neither the regular carriers' L078 nor the pop-only A062 stands in for a boss moment. This measures cue requests, not audible playback.

## Evidence in execution order

Fresh T5768 checkout, 20 heads matched, raw commit/tree/index and selected bytes checked. Node 20.20.2, npm 10.8.2 ci with scripts off (expected Vitest 5.1.2 engine warning). Lock and hidden lock matched; 5,481 dependency files and seven bin links unchanged aside from ignored Vitest cache. Stock Vitest run, one worker, no file parallelism or FS module cache, default, JSON and as-marked reporters. Each stage ran once.

- Baseline, 56,361 ms, exit 0: 152/152. tests/sound/owed.test.ts 133 including 120 data fights; tests/sim/boss/giant-copy-fades and giant-step-key 8 and 6, their -real files 1 each, tests/sim/enemies/glamour.giant.loop 3 (all .test.ts). Four owed lines.
- Red, 49,788 ms, exit 1: owed alone, same original JSON. 133 passed, one failed. Only the existing stale-list assertion failed: exactly the two LA7 lines above were now asked for. The new isolation control passed.
- Removed only the LA7 entry. Plan-values --check passed, 61 ms, 336 bytes stdout, SHA256 450833f39f0d81eeb97d2b0d8df4896b84e8b7823134029d8960f256021b4725. TypeScript 7.0.2 --noEmit --singleThreaded passed, 32,630 ms, both streams empty.
- Green, 74,236 ms, exit 0: 173/173 across nine files. Baseline files with owed now 134, plus tests/sound/acts 4, glamour 7 and pairing 9. All baseline cases retained. Two lines left here out of 1,006: B114 and B668. No skipped, todo, marked or timed-out cases in any run. No full-suite claim.

## Reconciliation

The test change adds 84 lines only, after base lines 31, 109, 136 and 266. The JSON change deletes base lines 7–10 only. Merge by deleting the LA7 key, not by replacing the file: preserve independent B114 and B668 changes. No claim about a combined tree.

| File | Before → after, bytes / LF | Final SHA256 |
| --- | --- | --- |
| tests/sound/owed.test.ts | 22751 / 376 → 27335 / 460 | c9f499d9cc8616ccc00050441ab94cbd417038624e39a7967aa69bcf97ab5108 |
| tests/sound/owed.json | 728 / 15 → 579 / 11 | 385999936f0e7f98096cbea95e20134e4a0a68ac25c337515c0332c4801ad37c |

SHA256 of native JSON and of sorted lines (relative filename, space, fullName, LF), respectively:

- Baseline: d898dce987a47d57fcb873314f8341290ab0cecbd3464a9a028af09c6334fa81 / bb727fddb06ffd577fabc1c3db6aadf47f52fcb34b850b982b70fea214b8b134
- Red: 5a59c2cc234a09faf31e778a57ca5f7afef02cb203ae6c0372d819863a0974ac / abefc2e592e2e611e0422e0a6fca25520f5710101f0536306cc31adccfba7817
- Green: 487dfc3206b93c96ce1ee2bd8ca6aa5921a21e4d8dbc0abc43cad6aa68ce588c / c1112c6df94830b098c8cd6eca6f06f8192d0f96971b2929c7fb9adceba01437
