# M4: compare the states between checkpoints

The two plays used to agree even when Quick Chests changed for gate tick 60 alone. On `5a82475b41c422f71b3185cce36a00c9c3a8792d`, the only failure in `tests/capture/replay.test.ts` was the comparison at line 140: it returned true instead of false. The 16 controls passed.

## What changed

- Compare the contract's state hash immediately after each gate call, including in Pause. This sees a change that the next call undoes. Keep the checkpoint comparison, end, step count and final hash checks.
- Keep eight bytes per gate in blocks of 256 gates, allocated as the play advances. A weak map ties them to the live result, so no state copies or traces enter the replay or report. Compare whole blocks, then find the first different gate inside the first unequal block. Number the first completed gate 1, not world tick 1.
- Both `determinism` passes still load the rules afresh. The `replay --twice` proof collects the first trace while checking the file; the other play supplies the second. A live pair missing a trace is refused. A file has no step trace: checking it alone still proves only its checkpoints and end. Picture rates still check the result against the plain play, without tracing the extra runs.
- No change to play, pictures, simulation, stored rides, hash rules or data set (`0b511210bc4c021f6b069749c3f6e4e5be0a366255f32267ab5f7ac1630ef53a`). The player sees no change.

## Measured and still open

The full file `tests/capture/replay.test.ts` passed once with one worker, no file parallelism and the file system module cache off: 20 passed, none skipped, marked or pending. The original regression passed unchanged. New checks cover both plays through Pause, a difference at gate 599 after two full blocks, a shorter matching prefix, and the distinction between a file and a live play.

On the short stubs only, two plays of 600 gates made 1,202 calls to the state hash including the two final hashes. Time inside those calls totaled 100.65 ms (about 84 microseconds each, not the time for the whole proof). The full focused file took 30.80 seconds versus 4.74 seconds on red; the candidate also ran three more tests.

The stored-ride commands and the wider suite were not run here. A live run with many bodies can cost much more per gate: hashing traverses the state. The two-pass determinism command retains both sets of traces until comparison. Measure its time and peak memory on the full ride set before calling M4 green. This proof checks equality under the existing state hash, not fields it excludes.
