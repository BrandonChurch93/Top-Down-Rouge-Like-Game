# RIDE loading progress: 12004

On 11870 (e778bbd2301b6302905beb644507db7da7fc092f), frozen test 11986 passed only the unknown-size case. Both the known-size and retry cases stayed at two thirds while 10, 35 and 60 of 100 sheet bytes arrived. The loader reported the bytes, but WorldBoot.landParts returned only file counts.

## Decision

Keep each file's weight. Count answered files, including packet lists and failed answers, once. When the byte totals are valid and known, add half the outstanding file weight times the fraction of sheet bytes received. This leaves room for decoding even at the last byte. A large sheet cannot outweigh the rest of the wait.

Warm 0/0 stays 0/0. Completed counts, unknown or invalid totals, a zero byte budget and doors without counts retain their previous behavior. The adapter keeps no state across attempts. The existing press still prevents the display from moving backward when the list grows. No changes to requests, retries, bar layout, gameplay, timing or simulation.

## Verification

Node 20.20.2, TypeScript 7.0.2 and Vitest 5.1.2. Plan validation and type checking passed. All 281 cases in 16 files passed once on the fix: 3 frozen, 6 new guards, 46 sheet counts, 130 press and last-bar cases, and 96 world cases. No marked or omitted cases.

With one other answered task, one list and one sheet, the title guard showed 66%, 68%, 72%, 76% and 83% at 0%, 10%, 35%, 60% and 100% of bytes, then 100% after the file answered. With five files and half the bytes, two through five answers counted as 2.75, 3.5, 4.25 and 5.

These are focused tests with controlled streams, decoder and door responses, not a browser run, live-network measurement or full suite. The percentage estimates progress, not time remaining. Datasets and stored rides are unchanged; stored rides were not replayed.
