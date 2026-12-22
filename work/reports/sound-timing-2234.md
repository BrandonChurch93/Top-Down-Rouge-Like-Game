# Sound timing: the last fight and the sweep

STATED — `game-plan/SOUND.md` lines 1291, 1547 and 1704–1706 distinguish the last hit on a lord, the payout and Victory. The player sees the sweep start before Victory. The field clear during a warning is not a win.

MEASURED — On 7347e319, the unchanged `tests/sound/contract3.test.ts` ran 14 tests. Twelve passed, including the middle boss. The two new last-fight traces failed: R029 and S023 both fired at `runEnded`, even after a lord. The ordering comes from `src/sim/boss/index.ts` (the kill, then the ring falls) and `src/sim/boss/lords/frame.ts` (victory lock, the death delay, then the ring falls and the kill pays out). In `src/sim/field/index.ts`, `beginClear` starts settlement and `settle` ends it later.

PICK — Use one signal, `bossKilled.last`, only at the last payout. Its key distinguishes an ordinary boss from a lord. Keep the fight number marked as a lord's when the final blow itself says so, even without an earlier role. No timing is guessed from a level number or from a second clock.

| Fight | Final blow | Payout | End of settlement |
| --- | --- | --- | --- |
| Middle boss | S019 | Same event, no sweep | Run goes on |
| Last ordinary boss | S019 | Same event, R029 and S023 | No repeat |
| Lord | D007 and S022 | R029 only of these five cues | No repeat |

The generator in `tests/sound/gen/pairing-gen.ts` pairs R029 with any key of the new signal and S023 with `ordinary`. The runtime reads those two rows from `src/sound/pairing-ahead.json` over the data view. When the data owner takes the same rows and trigger, the next generation drops them. No data, settings, simulation, stored rides or hash files changed.

## Checks

MEASURED — The prescribed writer (`SOUND_PAIRING_WRITE=1` on `tests/sound/pairing.test.ts` alone) passed 9 tests and wrote exactly those two rows. The independent read without writers passed 118 tests in 10 files under `tests/sound/`: contract3, count, pairing, pairing-anew, stinger-moment, volumes, after-stinger, stinger-dip, told-from and small-changes. Both used local Vitest, one worker, no file parallelism and no filesystem module cache. Nothing skipped, marked to fail or left as a todo.

MEASURED — All 14 original trace-file cases passed. Of 1,356 cues, 1,275 have a rules trigger. The two first-level count rides sent 2,623 and 16,534 events and left no loops sounding. The six stingers covered 242 made moments in eight lands, each with an effect of its row. At every tested full-cap group the ordinary clear kept R029. Existing priority rules can still deny other companions such as D007 when higher groups fill the cap; no priority or voice rules changed.

UNKNOWN — How this sounds with supplied files. These checks count silent signals and exercise made voices, not a listening test, a full suite or the whole M10 gate.
