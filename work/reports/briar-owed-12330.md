# Briar Snags: the last middle-boss line

At 45544b35b03c6d8b8af4104e3eca054075014492, B114 was reachable in play, but the four sound fixtures used stub enemies without landRuleEnded (boss/helpers.ts:61–65; src/sim/boss/index.ts:2734,2749–50). The ledger needed a ride, not a new sender. SOUND.md:697 names the patch warning, not the reservation that holds its site.

tests/sound/owed.test.ts:117 appends one real-module ride to the one Giant Briar Thrall row after all prior rides. All 120 fight tests stay in order, including the other 119 unchanged. Seed 1, LA2.2 fight 0, computer, start one tick before the fight with a standing rider and restore health before each step. Keep every event, including the approach. Over 5,400 fought ticks, each first-seen slow patch predicts a complete ordered attackBeat and one matching B114 signal. A second tell for a hidden hold cannot pass as another placement.

- Patches asked for: 2, 9, 21, 32, 46, 54, 64, 74, 88, 96, 106.
- Paired sites retained and silent: 3, 10, 22, 33, 47, 55, 65, 75, 89, 97, 107.
- The negative control at :424 omits only that body's Briar Snags tells from the ledger reader. Exactly B114 falls out of its own lines. The independent counter witness also saw the wildcard A055 once per patch; that land cue is not a boss-specific line.
- The Gloam Hound still asked for B611 at tick 386 and B347 at 400. All three logged observations matched between RED and GREEN.

## Checks

Baseline owed passed 134/134 with one outstanding line among 1,006 lines in 690 cues. With only the ride and removal control added, the sole RED at :532 was the stale listing: “LA2 Giant Briar Thrall: B114 attackBeat enemy_la2_giant_briar_thrall|Briar Snags|tell is asked for now.” Only then was that entry removed from tests/sound/owed.json. The note and empty bosses object remain; the write switch was never set.

PLAN exited 0 in 61 ms, 336 bytes SHA256 450833f39f0d81eeb97d2b0d8df4896b84e8b7823134029d8960f256021b4725. TYPE exited 0 in 32,838 ms with both streams empty. Owed passed 135/135: no outstanding lines for the 72 middle bosses. The original 134 test names remain in order. Giant-rule-tell 7, its real loop 1, briar-sites 2 and briar-snags sound witness 2 passed together. Sound count passed 16/16. No skipped, todo or as-marked cases. This is coverage of the selected event lines, not an audio or full-suite claim.

Native receipts: stage, exit, elapsed ms, passed, failed, membership SHA256 (sorted UTF-8 path, space, fullName, LF), JSON SHA256.

```
baseline 0 50219 134 0 abefc2e592e2e611e0422e0a6fca25520f5710101f0536306cc31adccfba7817 154de43f69200ffd9808cf1b77fe21932773db5e72860e0ef7b927b080a5e8a8
red 1 51115 134 1 bf17a8b7f62b933d5e8f3518cb113ffaec8978d8f80ca32f2c2b051095063e22 2c147cddb082b05c7eb072d1d206e0357c1ead3d0c550baf64ca8a5e998d3dad
green 0 51081 135 0 bf17a8b7f62b933d5e8f3518cb113ffaec8978d8f80ca32f2c2b051095063e22 1bfaae301862e40cbfbcc7c246bc07036f622430a0309af7c95a8e43786170fe
giant 0 6226 12 0 81e175aafc5d1c2e9a8871cd09f9370ab1e0c82884d0753f4bf8ae8838fd85f2 835b642f98e773c34ee064966e16d7be65708d353863dee51ca666d5e57fbae2
sound 0 61961 16 0 d0f3ecdd076982e7577f298155f454a3c0f18e073b7ac9e7366021f4ba77c796 a46a7cdd8cd5a18e47ee5e1fd54ed532995bc641cdf9fd523b0cfe902275d6c4
```

Final 163 unique passes in six files, membership SHA256 2eb65e503e0ba3b9478a47c1adb4da84f4a97296949d85ea3164c2d217ee7863. To reverse, restore both owed files together from the base above and omit this report. No production, trigger, budget, replay or shared fixture changes.
